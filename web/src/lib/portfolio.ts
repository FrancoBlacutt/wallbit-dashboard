import { seeded } from "@/lib/utils"

/**
 * Portfolio data layer.
 *
 * The connected Wallbit account is currently empty, so this module produces a
 * realistic, DETERMINISTIC demo portfolio (seeded RNG -> stable across renders)
 * to drive the dashboard. When real Wallbit positions exist they can be mapped
 * into the same `Holding` shape via `computePortfolio`.
 */

export type Sector =
  | "Tecnología"
  | "Salud"
  | "Financiero"
  | "Consumo"
  | "Energía"
  | "Industrial"
  | "Comunicación"

export interface RawHolding {
  symbol: string
  name: string
  sector: Sector
  shares: number
  avgPrice: number
  /** annualized volatility used to synthesize the price path */
  vol: number
  /** total 1y drift (fraction) used to synthesize the price path */
  drift: number
}

export interface Holding extends RawHolding {
  price: number
  prevClose: number
  dayChangePct: number
  dayChangeAbs: number
  high52: number
  low52: number
  /** position in the 52w range, 0..1 */
  range52Pos: number
  history: number[] // ~252 daily closes (1y)
  marketValue: number
  costBasis: number
  plAbs: number
  plPct: number
  weight: number // 0..1 of equities market value
}

export const SECTOR_COLORS: Record<Sector, string> = {
  Tecnología: "#00D4A8",
  Salud: "#3B82F6",
  Financiero: "#F59E0B",
  Consumo: "#A855F7",
  Energía: "#EF4444",
  Industrial: "#14B8A6",
  Comunicación: "#8B5CF6",
}

const TRADING_DAYS = 252

const RAW: RawHolding[] = [
  { symbol: "AAPL", name: "Apple Inc.", sector: "Tecnología", shares: 42, avgPrice: 168.4, vol: 0.24, drift: 0.21 },
  { symbol: "MSFT", name: "Microsoft Corp.", sector: "Tecnología", shares: 18, avgPrice: 372.1, vol: 0.22, drift: 0.18 },
  { symbol: "NVDA", name: "NVIDIA Corp.", sector: "Tecnología", shares: 60, avgPrice: 78.5, vol: 0.46, drift: 0.62 },
  { symbol: "GOOGL", name: "Alphabet Inc.", sector: "Comunicación", shares: 30, avgPrice: 142.7, vol: 0.27, drift: 0.16 },
  { symbol: "AMZN", name: "Amazon.com Inc.", sector: "Consumo", shares: 25, avgPrice: 158.2, vol: 0.3, drift: 0.22 },
  { symbol: "TSLA", name: "Tesla Inc.", sector: "Consumo", shares: 20, avgPrice: 242.6, vol: 0.55, drift: -0.12 },
  { symbol: "JPM", name: "JPMorgan Chase", sector: "Financiero", shares: 28, avgPrice: 188.3, vol: 0.21, drift: 0.19 },
  { symbol: "V", name: "Visa Inc.", sector: "Financiero", shares: 16, avgPrice: 268.9, vol: 0.18, drift: 0.13 },
  { symbol: "JNJ", name: "Johnson & Johnson", sector: "Salud", shares: 22, avgPrice: 156.1, vol: 0.15, drift: 0.04 },
  { symbol: "UNH", name: "UnitedHealth Group", sector: "Salud", shares: 6, avgPrice: 512.4, vol: 0.26, drift: -0.08 },
  { symbol: "XOM", name: "Exxon Mobil", sector: "Energía", shares: 34, avgPrice: 108.7, vol: 0.23, drift: 0.07 },
  { symbol: "CAT", name: "Caterpillar Inc.", sector: "Industrial", shares: 9, avgPrice: 322.5, vol: 0.25, drift: 0.15 },
]

/** Build a deterministic 1-year daily price path ending near today's price. */
function synthHistory(h: RawHolding): number[] {
  const rng = seeded(h.symbol + "v2")
  const start = h.avgPrice * (0.82 + rng() * 0.12)
  const end = h.avgPrice * (1 + h.drift)
  const dailyVol = h.vol / Math.sqrt(TRADING_DAYS)
  const series: number[] = []
  let price = start
  for (let i = 0; i < TRADING_DAYS; i++) {
    const t = i / (TRADING_DAYS - 1)
    // log-linear target so the path lands close to `end`
    const target = start * Math.pow(end / start, t)
    const shock = (rng() - 0.5) * 2 * dailyVol
    // mean-revert toward the target trend, then apply daily shock
    price = price * (1 + shock) * (1 + (target / price - 1) * 0.08)
    series.push(Math.max(1, price))
  }
  // pin the last point exactly to `end` for clean P&L
  series[series.length - 1] = end
  return series.map((p) => Math.round(p * 100) / 100)
}

/** Derive a full Holding (prices, P&L, 52w range, weight) from a raw holding. */
export function computePortfolio(raws: RawHolding[] = RAW): {
  holdings: Holding[]
  equitiesValue: number
  costBasis: number
} {
  const enriched = raws.map((h): Omit<Holding, "weight"> => {
    const history = synthHistory(h)
    const price = history[history.length - 1]
    const prevClose = history[history.length - 2]
    const dayChangeAbs = price - prevClose
    const dayChangePct = (dayChangeAbs / prevClose) * 100
    const high52 = Math.max(...history)
    const low52 = Math.min(...history)
    const range52Pos = high52 === low52 ? 0.5 : (price - low52) / (high52 - low52)
    const marketValue = price * h.shares
    const costBasis = h.avgPrice * h.shares
    const plAbs = marketValue - costBasis
    const plPct = (plAbs / costBasis) * 100
    return {
      ...h,
      price,
      prevClose,
      dayChangeAbs,
      dayChangePct,
      high52,
      low52,
      range52Pos,
      history,
      marketValue,
      costBasis,
      plAbs,
      plPct,
    }
  })

  const equitiesValue = enriched.reduce((s, h) => s + h.marketValue, 0)
  const costBasis = enriched.reduce((s, h) => s + h.costBasis, 0)
  const holdings = enriched
    .map((h) => ({ ...h, weight: h.marketValue / equitiesValue }))
    .sort((a, b) => b.marketValue - a.marketValue)

  return { holdings, equitiesValue, costBasis }
}

export interface PortfolioSnapshot {
  holdings: Holding[]
  equitiesValue: number
  costBasis: number
  equitiesPlAbs: number
  equitiesPlPct: number
  equitiesDayAbs: number
  equitiesDayPct: number
  /** synthetic balances to populate KPI cards */
  checkingUSD: number
  netWorth: number
  netWorthPrevMonth: number
}

export function getPortfolioSnapshot(): PortfolioSnapshot {
  const { holdings, equitiesValue, costBasis } = computePortfolio()
  const equitiesPlAbs = equitiesValue - costBasis
  const equitiesPlPct = (equitiesPlAbs / costBasis) * 100
  const equitiesDayAbs = holdings.reduce((s, h) => s + h.dayChangeAbs * h.shares, 0)
  const prevValue = equitiesValue - equitiesDayAbs
  const equitiesDayPct = (equitiesDayAbs / prevValue) * 100

  const checkingUSD = 8420.55

  const netWorth = equitiesValue + checkingUSD
  const netWorthPrevMonth = netWorth * 0.963

  return {
    holdings,
    equitiesValue,
    costBasis,
    equitiesPlAbs,
    equitiesPlPct,
    equitiesDayAbs,
    equitiesDayPct,
    checkingUSD,
    netWorth,
    netWorthPrevMonth,
  }
}

export type Timeframe = "1D" | "1S" | "1M" | "3M" | "6M" | "YTD" | "1A" | "ALL"

export const TIMEFRAMES: Timeframe[] = ["1D", "1S", "1M", "3M", "6M", "YTD", "1A", "ALL"]

const TF_DAYS: Record<Timeframe, number> = {
  "1D": 2,
  "1S": 6,
  "1M": 22,
  "3M": 66,
  "6M": 132,
  YTD: 100,
  "1A": 252,
  ALL: 252,
}

export interface PerfPoint {
  date: string
  portfolio: number // normalized to 100 at series start
  spx: number
}

/**
 * Build normalized (base 100) performance series for the portfolio vs S&P 500
 * for a given timeframe. Portfolio path = weighted sum of holding histories.
 */
export function buildPerformanceSeries(holdings: Holding[], tf: Timeframe): PerfPoint[] {
  const n = Math.min(TF_DAYS[tf], TRADING_DAYS)
  const len = holdings[0]?.history.length ?? TRADING_DAYS
  const startIdx = Math.max(0, len - n)

  // Portfolio value path (weighted by shares)
  const portfolioPath: number[] = []
  for (let i = startIdx; i < len; i++) {
    let v = 0
    for (const h of holdings) v += h.history[i] * h.shares
    portfolioPath.push(v)
  }

  // Synthetic S&P 500 path
  const rng = seeded("SPX-benchmark")
  const spxPath: number[] = []
  let spx = 100
  for (let i = 0; i < len; i++) {
    const shock = (rng() - 0.5) * 2 * (0.14 / Math.sqrt(TRADING_DAYS))
    spx = spx * (1 + shock) * (1 + 0.0003) // slight upward drift
    spxPath.push(spx)
  }
  const spxSlice = spxPath.slice(startIdx)

  const p0 = portfolioPath[0]
  const s0 = spxSlice[0]
  const today = new Date()

  return portfolioPath.map((p, i) => {
    const daysAgo = portfolioPath.length - 1 - i
    const d = new Date(today)
    d.setDate(d.getDate() - daysAgo)
    return {
      date: d.toISOString().slice(0, 10),
      portfolio: Math.round((p / p0) * 100 * 100) / 100,
      spx: Math.round((spxSlice[i] / s0) * 100 * 100) / 100,
    }
  })
}

/** Sector breakdown with totals and % weights. */
export function sectorBreakdown(holdings: Holding[]) {
  const map = new Map<Sector, number>()
  let total = 0
  for (const h of holdings) {
    map.set(h.sector, (map.get(h.sector) ?? 0) + h.marketValue)
    total += h.marketValue
  }
  return Array.from(map.entries())
    .map(([sector, value]) => ({
      sector,
      value,
      pct: (value / total) * 100,
      color: SECTOR_COLORS[sector],
    }))
    .sort((a, b) => b.value - a.value)
}
