import { CountryCode, CountryRates, ExchangeRates, RateSource } from "@/types"
import { seeded } from "./utils"

/**
 * Agregador multi-fuente (dolarapi / CriptoYa / er-api). En RN nativo el fetch
 * funciona; en RN Web puede haber CORS, por eso ante cualquier fallo usamos
 * valores demo para que la UI siempre muestre datos durante la review.
 */

async function safeJson(url: string): Promise<unknown | null> {
  try {
    const res = await fetch(url)
    if (!res.ok) return null
    return await res.json()
  } catch {
    return null
  }
}

async function criptoyaParallel(fiat: string): Promise<number | null> {
  const data = (await safeJson(`https://criptoya.com/api/usdt/${fiat}/1`)) as
    | Record<string, { totalBid?: number; bid?: number }>
    | null
  if (!data || typeof data !== "object") return null
  const vals: number[] = []
  for (const ex of Object.values(data)) {
    const v = ex?.totalBid ?? ex?.bid
    if (typeof v === "number" && v > 0) vals.push(v)
  }
  if (!vals.length) return null
  vals.sort((a, b) => a - b)
  const trimmed = vals.slice(1, -1).length ? vals.slice(1, -1) : vals
  return trimmed.reduce((s, v) => s + v, 0) / trimmed.length
}

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

function country(code: CountryCode, currency: string, name: string, flag: string, rates: RateSource[]): CountryRates {
  const official = rates.find((r) => r.kind === "oficial")?.sell
  const parallel = rates.length
    ? Math.max(...rates.filter((r) => r.kind !== "oficial").map((r) => r.sell), official ?? 0)
    : undefined
  return { code, currency, name, flag, rates, official, parallel }
}

/** Valores demo de respaldo (aprox. reales) si las APIs no responden. */
function demoRates(): ExchangeRates {
  const ars: RateSource[] = [
    { kind: "oficial", label: "Oficial", buy: 1390, sell: 1425, source: "demo" },
    { kind: "blue", label: "Blue", buy: 1460, sell: 1490, source: "demo" },
    { kind: "mep", label: "MEP / Bolsa", sell: 1470, source: "demo" },
    { kind: "ccl", label: "Contado con Liqui", sell: 1505, source: "demo" },
    { kind: "cripto", label: "Cripto", sell: 1498, source: "demo" },
  ]
  const bob: RateSource[] = [
    { kind: "oficial", label: "Oficial BCB", buy: 6.86, sell: 6.96, source: "BCB", note: "Tasa administrativa" },
    { kind: "paralelo", label: "Paralelo P2P", sell: 9.96, source: "demo", note: "Promedio de exchanges" },
    { kind: "referencial", label: "Referencial", sell: 9.3, source: "Estimado", note: "Aproximación de mercado" },
  ]
  return {
    countries: {
      BO: country("BO", "BOB", "Bolivia", "🇧🇴", bob),
      AR: country("AR", "ARS", "Argentina", "🇦🇷", ars),
      CO: country("CO", "COP", "Colombia", "🇨🇴", [
        { kind: "oficial", label: "Oficial", sell: 3950, source: "demo" },
        { kind: "paralelo", label: "Paralelo P2P", sell: 4010, source: "demo" },
      ]),
      MX: country("MX", "MXN", "México", "🇲🇽", [{ kind: "oficial", label: "Oficial", sell: 17.3, source: "demo" }]),
      BR: country("BR", "BRL", "Brasil", "🇧🇷", [{ kind: "oficial", label: "Oficial", sell: 5.01, source: "demo" }]),
      PE: country("PE", "PEN", "Perú", "🇵🇪", [
        { kind: "oficial", label: "Oficial", sell: 3.42, source: "demo" },
        { kind: "paralelo", label: "Paralelo P2P", sell: 3.46, source: "demo" },
      ]),
    },
    updatedAt: new Date().toISOString(),
  }
}

export async function fetchExchangeRates(): Promise<ExchangeRates> {
  const [ars, erRates, bobP2P, copP2P, penP2P] = await Promise.all([
    safeJson("https://dolarapi.com/v1/dolares"),
    safeJson("https://open.er-api.com/v6/latest/USD"),
    criptoyaParallel("bob"),
    criptoyaParallel("cop"),
    criptoyaParallel("pen"),
  ])

  // Si todo falló, devolver demo completo.
  if (!Array.isArray(ars) && !erRates && !bobP2P) return demoRates()

  const er = ((erRates as { rates?: Record<string, number> } | null)?.rates) ?? {}
  const fallback = demoRates().countries

  /* Argentina */
  let arsRates: RateSource[] = []
  if (Array.isArray(ars)) {
    const find = (k: string) =>
      (ars as { casa?: string; nombre?: string; compra: number; venta: number }[]).find(
        (r) => (r.casa ?? r.nombre ?? "").toLowerCase().includes(k)
      )
    const push = (k: string, kind: RateSource["kind"], label: string) => {
      const r = find(k)
      if (r) arsRates.push({ kind, label, buy: r.compra, sell: r.venta, source: "dolarapi.com" })
    }
    push("oficial", "oficial", "Oficial")
    push("blue", "blue", "Blue")
    push("bolsa", "mep", "MEP / Bolsa")
    push("contadoconliqui", "ccl", "Contado con Liqui")
    push("cripto", "cripto", "Cripto")
  }
  if (arsRates.length === 0) arsRates = fallback.AR.rates

  /* Bolivia */
  const bobRates: RateSource[] = [
    { kind: "oficial", label: "Oficial BCB", buy: 6.86, sell: 6.96, source: "BCB", note: "Tasa administrativa" },
  ]
  const bobParallel = bobP2P ?? fallback.BO.parallel ?? 9.96
  bobRates.push({ kind: "paralelo", label: "Paralelo P2P", sell: round2(bobParallel), source: bobP2P ? "CriptoYa" : "demo", note: "Promedio de exchanges" })
  bobRates.push({ kind: "referencial", label: "Referencial", sell: round2(6.96 + (bobParallel - 6.96) * 0.78), source: "Estimado", note: "Aproximación de mercado" })

  /* Colombia */
  const copRates: RateSource[] = []
  if (er.COP) copRates.push({ kind: "oficial", label: "Oficial", sell: round2(er.COP), source: "open.er-api.com" })
  if (copP2P) copRates.push({ kind: "paralelo", label: "Paralelo P2P", sell: round2(copP2P), source: "CriptoYa" })

  /* México / Brasil / Perú */
  const mxnRates: RateSource[] = er.MXN ? [{ kind: "oficial", label: "Oficial", sell: round2(er.MXN), source: "open.er-api.com" }] : fallback.MX.rates
  const brlRates: RateSource[] = er.BRL ? [{ kind: "oficial", label: "Oficial", sell: round2(er.BRL), source: "open.er-api.com" }] : fallback.BR.rates
  const penRates: RateSource[] = []
  if (er.PEN) penRates.push({ kind: "oficial", label: "Oficial", sell: round2(er.PEN), source: "open.er-api.com" })
  if (penP2P) penRates.push({ kind: "paralelo", label: "Paralelo P2P", sell: round2(penP2P), source: "CriptoYa" })

  const countries: Record<CountryCode, CountryRates> = {
    BO: country("BO", "BOB", "Bolivia", "🇧🇴", bobRates),
    AR: country("AR", "ARS", "Argentina", "🇦🇷", arsRates),
    CO: country("CO", "COP", "Colombia", "🇨🇴", copRates.length ? copRates : fallback.CO.rates),
    MX: country("MX", "MXN", "México", "🇲🇽", mxnRates),
    BR: country("BR", "BRL", "Brasil", "🇧🇷", brlRates),
    PE: country("PE", "PEN", "Perú", "🇵🇪", penRates.length ? penRates : fallback.PE.rates),
  }

  return { countries, updatedAt: new Date().toISOString() }
}

/** Histórico demo determinista de 30 días para una tasa (para los gráficos). */
export function buildRateHistory(current: number, seed: string, days = 30): { date: string; value: number }[] {
  const rng = seeded("rate-" + seed)
  const out: { date: string; value: number }[] = []
  let v = current
  const today = new Date()
  const tmp: number[] = []
  for (let i = 0; i < days; i++) {
    tmp.push(v)
    v = v * (1 - (rng() - 0.42) * 0.012)
  }
  tmp.reverse()
  for (let i = 0; i < days; i++) {
    const d = new Date(today)
    d.setDate(d.getDate() - (days - 1 - i))
    out.push({ date: d.toISOString().slice(0, 10), value: round2(tmp[i]) })
  }
  return out
}
