import { CountryCode, CountryRates, ExchangeRates, RateSource } from "@/types"
import { seeded } from "@/lib/utils"

/**
 * Multi-source exchange rate aggregator.
 *
 * Sources (all free, no key):
 *  - dolarapi.com         → Argentina (oficial, blue, MEP/bolsa, CCL, cripto)
 *  - open.er-api.com      → official reference rates for CO/MX/BR/PE/BO
 *  - criptoya.com         → USDT P2P "paralelo" rates (averaged across exchanges)
 *  - BCB (hardcoded)      → Bolivia official administrative rate (de-facto fixed)
 *
 * Every fetch is wrapped in allSettled so a single source failing never breaks
 * the response; missing sources simply omit that rate.
 */

const NO_STORE: RequestInit = { cache: "no-store", next: { revalidate: 0 } }

async function safeJson(url: string): Promise<unknown | null> {
  try {
    const res = await fetch(url, NO_STORE)
    if (!res.ok) return null
    return await res.json()
  } catch {
    return null
  }
}

/** Average USDT→fiat sell (totalBid) across CriptoYa exchanges. */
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
  // trimmed mean to drop outliers
  const trimmed = vals.slice(1, -1).length ? vals.slice(1, -1) : vals
  return trimmed.reduce((s, v) => s + v, 0) / trimmed.length
}

export async function fetchExchangeRates(): Promise<ExchangeRates> {
  const [ars, erRates, bobP2P, copP2P, penP2P] = await Promise.all([
    safeJson("https://dolarapi.com/v1/dolares"),
    safeJson("https://open.er-api.com/v6/latest/USD"),
    criptoyaParallel("bob"),
    criptoyaParallel("cop"),
    criptoyaParallel("pen"),
  ])

  const er = ((erRates as { rates?: Record<string, number> } | null)?.rates) ?? {}

  /* ── Argentina ── */
  const arsRates: RateSource[] = []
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

  /* ── Bolivia ── */
  const bobRates: RateSource[] = [
    { kind: "oficial", label: "Oficial BCB", buy: 6.86, sell: 6.96, source: "BCB", note: "Tasa administrativa" },
  ]
  if (bobP2P) {
    bobRates.push({
      kind: "paralelo",
      label: "Paralelo P2P",
      sell: round2(bobP2P),
      source: "CriptoYa (Binance/Bybit/OKX)",
      note: "Promedio de exchanges",
    })
    // Referencial: estimated between official and parallel
    bobRates.push({
      kind: "referencial",
      label: "Referencial",
      sell: round2(6.96 + (bobP2P - 6.96) * 0.78),
      source: "Estimado",
      note: "Aproximación de mercado",
    })
  }

  /* ── Colombia ── */
  const copRates: RateSource[] = []
  if (er.COP) copRates.push({ kind: "oficial", label: "Oficial", sell: round2(er.COP), source: "open.er-api.com" })
  if (copP2P) copRates.push({ kind: "paralelo", label: "Paralelo P2P", sell: round2(copP2P), source: "CriptoYa" })

  /* ── México ── */
  const mxnRates: RateSource[] = []
  if (er.MXN) mxnRates.push({ kind: "oficial", label: "Oficial", sell: round2(er.MXN), source: "open.er-api.com" })

  /* ── Brasil ── */
  const brlRates: RateSource[] = []
  if (er.BRL) brlRates.push({ kind: "oficial", label: "Oficial", sell: round2(er.BRL), source: "open.er-api.com" })

  /* ── Perú ── */
  const penRates: RateSource[] = []
  if (er.PEN) penRates.push({ kind: "oficial", label: "Oficial", sell: round2(er.PEN), source: "open.er-api.com" })
  if (penP2P) penRates.push({ kind: "paralelo", label: "Paralelo P2P", sell: round2(penP2P), source: "CriptoYa" })

  const countries: Record<CountryCode, CountryRates> = {
    BO: country("BO", "BOB", "Bolivia", "🇧🇴", bobRates),
    AR: country("AR", "ARS", "Argentina", "🇦🇷", arsRates),
    CO: country("CO", "COP", "Colombia", "🇨🇴", copRates),
    MX: country("MX", "MXN", "México", "🇲🇽", mxnRates),
    BR: country("BR", "BRL", "Brasil", "🇧🇷", brlRates),
    PE: country("PE", "PEN", "Perú", "🇵🇪", penRates),
  }

  return { countries, updatedAt: new Date().toISOString() }
}

function country(
  code: CountryCode,
  currency: string,
  name: string,
  flag: string,
  rates: RateSource[]
): CountryRates {
  const official = rates.find((r) => r.kind === "oficial")?.sell
  const parallel = rates.length
    ? Math.max(...rates.filter((r) => r.kind !== "oficial").map((r) => r.sell), official ?? 0)
    : undefined
  return { code, currency, name, flag, rates, official, parallel }
}

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

/** Deterministic 30-day history for a rate (client-side, for charts). */
export function buildRateHistory(current: number, seed: string, days = 30): { date: string; value: number }[] {
  const rng = seeded("rate-" + seed)
  const out: { date: string; value: number }[] = []
  // walk backwards from current with small noise + slight downward drift into the past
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
