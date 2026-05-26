import type { Holding, PortfolioSnapshot } from "@/lib/portfolio"
import { buildPerformanceSeries, sectorBreakdown } from "@/lib/portfolio"

/** Daily simple returns from a price/value series. */
function returns(series: number[]): number[] {
  const r: number[] = []
  for (let i = 1; i < series.length; i++) r.push(series[i] / series[i - 1] - 1)
  return r
}

function mean(xs: number[]): number {
  return xs.reduce((s, x) => s + x, 0) / (xs.length || 1)
}

function std(xs: number[]): number {
  if (xs.length < 2) return 0
  const m = mean(xs)
  const v = xs.reduce((s, x) => s + (x - m) ** 2, 0) / (xs.length - 1)
  return Math.sqrt(v)
}

export interface ProMetrics {
  sharpe: number
  beta: number
  maxDrawdown: number // negative %
  volatility: number // annualized %
  winRate: number // % of positions in profit
}

const TRADING_DAYS = 252
const RISK_FREE = 0.045 // annual

export function computeMetrics(holdings: Holding[]): ProMetrics {
  const series = buildPerformanceSeries(holdings, "1A")
  const portfolio = series.map((p) => p.portfolio)
  const spx = series.map((p) => p.spx)

  const rp = returns(portfolio)
  const rb = returns(spx)

  // Annualized volatility
  const volatility = std(rp) * Math.sqrt(TRADING_DAYS) * 100

  // Sharpe ratio (annualized, excess over risk-free)
  const annReturn = mean(rp) * TRADING_DAYS
  const annVol = std(rp) * Math.sqrt(TRADING_DAYS)
  const sharpe = annVol === 0 ? 0 : (annReturn - RISK_FREE) / annVol

  // Beta vs SPY = cov(rp, rb) / var(rb)
  const mp = mean(rp)
  const mb = mean(rb)
  let cov = 0
  let varb = 0
  const n = Math.min(rp.length, rb.length)
  for (let i = 0; i < n; i++) {
    cov += (rp[i] - mp) * (rb[i] - mb)
    varb += (rb[i] - mb) ** 2
  }
  const beta = varb === 0 ? 0 : cov / varb

  // Max drawdown on the portfolio value path
  let peak = portfolio[0] ?? 100
  let maxDd = 0
  for (const v of portfolio) {
    if (v > peak) peak = v
    const dd = (v - peak) / peak
    if (dd < maxDd) maxDd = dd
  }
  const maxDrawdown = maxDd * 100

  // Win rate = share of positions currently in profit
  const winners = holdings.filter((h) => h.plAbs > 0).length
  const winRate = holdings.length ? (winners / holdings.length) * 100 : 0

  return {
    sharpe: Math.round(sharpe * 100) / 100,
    beta: Math.round(beta * 100) / 100,
    maxDrawdown: Math.round(maxDrawdown * 10) / 10,
    volatility: Math.round(volatility * 10) / 10,
    winRate: Math.round(winRate),
  }
}

export const METRIC_TOOLTIPS: Record<keyof ProMetrics, { label: string; help: string }> = {
  sharpe: {
    label: "Sharpe Ratio",
    help: "Rendimiento ajustado por riesgo. Mide cuánta ganancia obtenés por cada unidad de volatilidad. >1 es bueno, >2 excelente.",
  },
  beta: {
    label: "Beta (vs SPY)",
    help: "Sensibilidad de tu portafolio frente al S&P 500. Beta 1 = se mueve igual al mercado; >1 más volátil; <1 más defensivo.",
  },
  maxDrawdown: {
    label: "Max Drawdown",
    help: "La mayor caída desde un pico hasta un valle en el período. Indica la peor pérdida que hubieras soportado.",
  },
  volatility: {
    label: "Volatilidad anual.",
    help: "Cuánto fluctúa el valor de tu portafolio en un año. Mayor volatilidad implica mayor riesgo y oscilaciones.",
  },
  winRate: {
    label: "Win rate",
    help: "Porcentaje de tus posiciones que actualmente están en ganancia respecto a su precio de compra.",
  },
}

export interface InvestorHabits {
  depositStreak: number // consecutive months with deposits
  investedRatio: number // 0..1 invested vs liquidity
  avgTradesPerMonth: number
  avgHoldingDays: number
}

export function computeHabits(investedRatio: number): InvestorHabits {
  return {
    depositStreak: 7,
    investedRatio,
    avgTradesPerMonth: 4.2,
    avgHoldingDays: 138,
  }
}

/* ─────────── Plain-language portfolio health (para usuarios no expertos) ─────────── */

export type HealthLevel = "good" | "warn" | "bad"

export interface HealthItem {
  level: HealthLevel
  value: string
  detail: string
  help: string
}

export interface PortfolioHealth {
  risk: HealthItem
  diversification: HealthItem
  totalGain: HealthItem
  winners: HealthItem
  best: { symbol: string; pct: number }
  worst: { symbol: string; pct: number }
}

export function computeHealth(snapshot: PortfolioSnapshot): PortfolioHealth {
  const { holdings } = snapshot
  const m = computeMetrics(holdings)

  // Nivel de riesgo a partir de la volatilidad anualizada (+ matiz por beta)
  let risk: HealthItem
  if (m.volatility < 12) {
    risk = { level: "good", value: "Bajo", detail: "Tu cartera se mueve poco; oscilaciones suaves.", help: "El riesgo refleja cuánto sube y baja el valor de tu cartera. Más bajo = más estable." }
  } else if (m.volatility <= 22) {
    risk = { level: "warn", value: "Medio", detail: "Variaciones normales para una cartera de acciones.", help: "El riesgo refleja cuánto sube y baja el valor de tu cartera. Medio es lo típico en acciones." }
  } else {
    risk = { level: "bad", value: "Alto", detail: "Puede subir y bajar fuerte; esperá vaivenes.", help: "El riesgo refleja cuánto sube y baja el valor de tu cartera. Alto = movimientos grandes." }
  }

  // Diversificación a partir de sectores y concentración (>40%)
  const sectors = sectorBreakdown(holdings)
  const top = sectors[0]
  let diversification: HealthItem
  if (top && top.pct > 40) {
    diversification = { level: "bad", value: "Concentrada", detail: `${top.sector} es el ${top.pct.toFixed(0)}% de tu cartera.`, help: "Diversificar es repartir tu plata en distintos sectores para no depender de uno solo." }
  } else if (sectors.length < 4) {
    diversification = { level: "warn", value: "Mejorable", detail: `Estás en ${sectors.length} sectores; sumar más reduce el riesgo.`, help: "Diversificar es repartir tu plata en distintos sectores para no depender de uno solo." }
  } else {
    diversification = { level: "good", value: "Buena", detail: `Repartida en ${sectors.length} sectores distintos.`, help: "Diversificar es repartir tu plata en distintos sectores para no depender de uno solo." }
  }

  // Ganancia total
  const gainPct = snapshot.equitiesPlPct
  const totalGain: HealthItem = {
    level: gainPct >= 0 ? "good" : "bad",
    value: `${gainPct >= 0 ? "+" : ""}${gainPct.toFixed(1)}%`,
    detail: gainPct >= 0
      ? "Tu cartera vale más de lo que invertiste."
      : "Por ahora vale menos de lo que invertiste.",
    help: "Compara el valor actual de tus acciones contra lo que pagaste por ellas.",
  }

  // Posiciones en ganancia
  const winnersN = holdings.filter((h) => h.plAbs > 0).length
  const winners: HealthItem = {
    level: winnersN / holdings.length >= 0.6 ? "good" : winnersN / holdings.length >= 0.4 ? "warn" : "bad",
    value: `${winnersN} de ${holdings.length}`,
    detail: "posiciones están en ganancia hoy.",
    help: "Cuántas de tus acciones valen hoy más de lo que pagaste.",
  }

  // Mejor / peor
  const sortedByPl = [...holdings].sort((a, b) => b.plPct - a.plPct)
  const best = { symbol: sortedByPl[0].symbol, pct: sortedByPl[0].plPct }
  const worst = { symbol: sortedByPl[sortedByPl.length - 1].symbol, pct: sortedByPl[sortedByPl.length - 1].plPct }

  return { risk, diversification, totalGain, winners, best, worst }
}
