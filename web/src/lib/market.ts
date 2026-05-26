import { seeded } from "@/lib/utils"

/* ───────────────────────── Market open status (NYSE) ───────────────────────── */

export interface MarketStatus {
  open: boolean
  label: string
  detail: string
  nyTime: string
}

export function getMarketStatus(now: Date = new Date()): MarketStatus {
  // Get NY local time parts
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now)

  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ""
  const weekday = get("weekday")
  const hour = parseInt(get("hour"), 10)
  const minute = parseInt(get("minute"), 10)
  const mins = hour * 60 + minute
  const isWeekday = !["Sat", "Sun"].includes(weekday)
  const openMins = 9 * 60 + 30
  const closeMins = 16 * 60
  const open = isWeekday && mins >= openMins && mins < closeMins

  const nyTime = new Intl.DateTimeFormat("es-AR", {
    timeZone: "America/New_York",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(now)

  let detail: string
  if (!isWeekday) detail = "Fin de semana"
  else if (open) detail = "Cierra a las 16:00 ET"
  else if (mins < openMins) detail = "Abre a las 9:30 ET"
  else detail = "Cerró a las 16:00 ET"

  return {
    open,
    label: open ? "Mercado abierto" : "Mercado cerrado",
    detail,
    nyTime: `${nyTime} ET`,
  }
}

/* ───────────────────────── Fear & Greed Index ───────────────────────── */

export type FngLevel = "Extreme Fear" | "Fear" | "Neutral" | "Greed" | "Extreme Greed"

export interface FearGreed {
  value: number // 0..100
  level: FngLevel
  levelEs: string
  history: { date: string; value: number }[]
}

function fngLevel(v: number): { level: FngLevel; levelEs: string } {
  if (v < 25) return { level: "Extreme Fear", levelEs: "Miedo extremo" }
  if (v < 45) return { level: "Fear", levelEs: "Miedo" }
  if (v < 55) return { level: "Neutral", levelEs: "Neutral" }
  if (v < 75) return { level: "Greed", levelEs: "Codicia" }
  return { level: "Extreme Greed", levelEs: "Codicia extrema" }
}

export function getFearGreed(): FearGreed {
  const rng = seeded("fng-30d-v2")
  const history: { date: string; value: number }[] = []
  let v = 38
  const today = new Date()
  for (let i = 29; i >= 0; i--) {
    v += (rng() - 0.48) * 9
    v = Math.max(8, Math.min(92, v))
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    history.push({ date: d.toISOString().slice(0, 10), value: Math.round(v) })
  }
  const value = history[history.length - 1].value
  return { value, ...fngLevel(value), history }
}

/* ───────────────────────── Watchlist + news ───────────────────────── */

export interface NewsItem {
  headline: string
  source: string
  datetime: string
  important: boolean
}

export interface WatchItem {
  symbol: string
  name: string
  price: number
  dayChangePct: number
  spark7d: number[]
  news: NewsItem[]
}

const WATCH_DEFS: { symbol: string; name: string; base: number; headline: string; source: string; important: boolean }[] = [
  { symbol: "AAPL", name: "Apple Inc.", base: 203.4, headline: "Apple presenta nuevos chips de IA para iPhone", source: "Reuters", important: false },
  { symbol: "NVDA", name: "NVIDIA Corp.", base: 127.2, headline: "NVIDIA supera expectativas: ingresos por data center +112%", source: "Bloomberg", important: true },
  { symbol: "TSLA", name: "Tesla Inc.", base: 214.1, headline: "Tesla recorta precios en Europa ante menor demanda", source: "CNBC", important: true },
  { symbol: "AMD", name: "Adv. Micro Devices", base: 138.9, headline: "AMD anuncia roadmap de GPUs MI400 para 2026", source: "Finnhub", important: false },
  { symbol: "META", name: "Meta Platforms", base: 488.6, headline: "Meta amplía inversión en infraestructura de IA", source: "WSJ", important: false },
]

export function getWatchlist(): WatchItem[] {
  return WATCH_DEFS.map((d) => {
    const rng = seeded("watch-" + d.symbol)
    const spark7d: number[] = []
    let p = d.base * (0.97 + rng() * 0.04)
    for (let i = 0; i < 7; i++) {
      p = p * (1 + (rng() - 0.5) * 0.03)
      spark7d.push(Math.round(p * 100) / 100)
    }
    const price = spark7d[spark7d.length - 1]
    const dayChangePct = (price / spark7d[spark7d.length - 2] - 1) * 100
    const now = new Date()
    now.setHours(now.getHours() - Math.floor(rng() * 8))
    return {
      symbol: d.symbol,
      name: d.name,
      price,
      dayChangePct,
      spark7d,
      news: [
        { headline: d.headline, source: d.source, datetime: now.toISOString(), important: d.important },
      ],
    }
  })
}

/* ───────────────────────── Opportunity detectors ───────────────────────── */

export interface Opportunity {
  symbol: string
  name: string
  metric: string
  metricTone: "positive" | "negative" | "neutral"
  context: string
}

export function getOpportunities(): {
  drops: Opportunity[]
  near52High: Opportunity[]
  earnings: Opportunity[]
} {
  const drops: Opportunity[] = [
    { symbol: "INTC", name: "Intel Corp.", metric: "-8.4%", metricTone: "negative", context: "Recorte de guidance trimestral" },
    { symbol: "PYPL", name: "PayPal Holdings", metric: "-6.7%", metricTone: "negative", context: "Resultados por debajo de lo esperado" },
    { symbol: "SBUX", name: "Starbucks Corp.", metric: "-5.9%", metricTone: "negative", context: "Caída de ventas comparables en China" },
    { symbol: "NKE", name: "Nike Inc.", metric: "-5.2%", metricTone: "negative", context: "Inventarios elevados" },
  ]
  const near52High: Opportunity[] = [
    { symbol: "NVDA", name: "NVIDIA Corp.", metric: "0.6% del máximo", metricTone: "positive", context: "Máximo histórico de 52 semanas" },
    { symbol: "JPM", name: "JPMorgan Chase", metric: "1.1% del máximo", metricTone: "positive", context: "Cerca de máximo anual" },
    { symbol: "V", name: "Visa Inc.", metric: "1.8% del máximo", metricTone: "positive", context: "Tendencia alcista sostenida" },
  ]
  const earnings: Opportunity[] = [
    { symbol: "AAPL", name: "Apple Inc.", metric: "Mié 28 may", metricTone: "neutral", context: "Reporta after-market" },
    { symbol: "AMZN", name: "Amazon.com", metric: "Jue 29 may", metricTone: "neutral", context: "Reporta after-market" },
    { symbol: "CRM", name: "Salesforce", metric: "Vie 30 may", metricTone: "neutral", context: "Reporta after-market" },
  ]
  return { drops, near52High, earnings }
}

/** Top-100-ish tickers used for the alert autocomplete (subset). */
export const SPY_TOP: { symbol: string; name: string }[] = [
  { symbol: "AAPL", name: "Apple Inc." },
  { symbol: "MSFT", name: "Microsoft Corp." },
  { symbol: "NVDA", name: "NVIDIA Corp." },
  { symbol: "GOOGL", name: "Alphabet Inc." },
  { symbol: "AMZN", name: "Amazon.com Inc." },
  { symbol: "META", name: "Meta Platforms" },
  { symbol: "TSLA", name: "Tesla Inc." },
  { symbol: "BRK.B", name: "Berkshire Hathaway" },
  { symbol: "JPM", name: "JPMorgan Chase" },
  { symbol: "V", name: "Visa Inc." },
  { symbol: "JNJ", name: "Johnson & Johnson" },
  { symbol: "UNH", name: "UnitedHealth Group" },
  { symbol: "XOM", name: "Exxon Mobil" },
  { symbol: "CAT", name: "Caterpillar Inc." },
  { symbol: "AMD", name: "Adv. Micro Devices" },
  { symbol: "INTC", name: "Intel Corp." },
  { symbol: "PYPL", name: "PayPal Holdings" },
  { symbol: "SBUX", name: "Starbucks Corp." },
  { symbol: "NKE", name: "Nike Inc." },
  { symbol: "CRM", name: "Salesforce" },
  { symbol: "DIS", name: "Walt Disney Co." },
  { symbol: "KO", name: "Coca-Cola Co." },
  { symbol: "PEP", name: "PepsiCo Inc." },
  { symbol: "WMT", name: "Walmart Inc." },
  { symbol: "BAC", name: "Bank of America" },
  { symbol: "MA", name: "Mastercard Inc." },
  { symbol: "HD", name: "Home Depot" },
  { symbol: "PFE", name: "Pfizer Inc." },
  { symbol: "NFLX", name: "Netflix Inc." },
  { symbol: "ADBE", name: "Adobe Inc." },
]
