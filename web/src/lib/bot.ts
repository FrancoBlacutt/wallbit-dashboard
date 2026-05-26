import { getFearGreed, getOpportunities } from "@/lib/market"

/**
 * Bot de Inversión Automática (DCA) — capa de datos.
 *
 * Modo SIMULADO (paper): aprobar una sugerencia crea una posición simulada, sin
 * tocar plata real. `executeReal()` queda como stub documentado para conectar el
 * tool `create_trade` del MCP de Wallbit cuando la cuenta tenga saldo.
 */

export type AssetType = "ETF" | "Acción"

export interface BotAsset {
  symbol: string
  name: string
  type: AssetType
  price: number
}

/** Universo de activos disponibles para la canasta (precios demo). */
export const ASSETS: Record<string, BotAsset> = {
  VOO: { symbol: "VOO", name: "Vanguard S&P 500", type: "ETF", price: 512.4 },
  QQQ: { symbol: "QQQ", name: "Invesco Nasdaq 100", type: "ETF", price: 478.9 },
  VTI: { symbol: "VTI", name: "Vanguard Total Market", type: "ETF", price: 276.3 },
  VXUS: { symbol: "VXUS", name: "Vanguard Internacional", type: "ETF", price: 64.2 },
  SCHD: { symbol: "SCHD", name: "Schwab Dividendos", type: "ETF", price: 27.8 },
  BND: { symbol: "BND", name: "Vanguard Bonos Total", type: "ETF", price: 72.5 },
  AAPL: { symbol: "AAPL", name: "Apple Inc.", type: "Acción", price: 203.4 },
  MSFT: { symbol: "MSFT", name: "Microsoft Corp.", type: "Acción", price: 438.1 },
  NVDA: { symbol: "NVDA", name: "NVIDIA Corp.", type: "Acción", price: 127.2 },
}

export interface BasketItem {
  symbol: string
  targetPct: number
}

export type RiskKey = "conservador" | "moderado" | "agresivo"

export interface RiskProfile {
  key: RiskKey
  label: string
  description: string
  riskLabel: "Bajo" | "Medio" | "Alto"
  expectedReturn: [number, number] // % anual estimado
  stopLossDefault: number
  basket: BasketItem[]
}

export const RISK_PROFILES: Record<RiskKey, RiskProfile> = {
  conservador: {
    key: "conservador",
    label: "Conservador",
    description: "Prioriza estabilidad. Más bonos y dividendos, menos vaivenes.",
    riskLabel: "Bajo",
    expectedReturn: [4, 6],
    stopLossDefault: 8,
    basket: [
      { symbol: "BND", targetPct: 40 },
      { symbol: "SCHD", targetPct: 30 },
      { symbol: "VTI", targetPct: 30 },
    ],
  },
  moderado: {
    key: "moderado",
    label: "Moderado",
    description: "Equilibrio entre crecimiento y estabilidad. El más elegido.",
    riskLabel: "Medio",
    expectedReturn: [7, 10],
    stopLossDefault: 12,
    basket: [
      { symbol: "VOO", targetPct: 45 },
      { symbol: "VXUS", targetPct: 25 },
      { symbol: "BND", targetPct: 20 },
      { symbol: "SCHD", targetPct: 10 },
    ],
  },
  agresivo: {
    key: "agresivo",
    label: "Agresivo",
    description: "Busca máximo crecimiento. Más acciones tecnológicas, más volatilidad.",
    riskLabel: "Alto",
    expectedReturn: [10, 15],
    stopLossDefault: 18,
    basket: [
      { symbol: "QQQ", targetPct: 35 },
      { symbol: "VOO", targetPct: 25 },
      { symbol: "NVDA", targetPct: 20 },
      { symbol: "AAPL", targetPct: 20 },
    ],
  },
}

export interface BotConfig {
  enabled: boolean
  riskProfile: RiskKey
  dcaPercent: number // % de cada pago a invertir
  basket: BasketItem[]
  stopLossPct: number
  takeProfitPct?: number
}

export interface BotPosition {
  symbol: string
  shares: number
  invested: number // USD aportado (costo)
  avgPrice: number
}

export interface BotExecution {
  id: string
  symbol: string
  amount: number
  shares: number
  source: SuggestionSource
  at: string
}

export interface BotState {
  positions: BotPosition[]
  history: BotExecution[]
}

export type SuggestionSource = "dca" | "sentimiento" | "oportunidad"

export interface Suggestion {
  id: string
  symbol: string
  name: string
  amountUSD: number
  shares: number
  reason: string
  source: SuggestionSource
}

export function defaultConfig(): BotConfig {
  const p = RISK_PROFILES.moderado
  return {
    enabled: false,
    riskProfile: "moderado",
    dcaPercent: 30,
    basket: p.basket.map((b) => ({ ...b })),
    stopLossPct: p.stopLossDefault,
    takeProfitPct: undefined,
  }
}

export function emptyState(): BotState {
  return { positions: [], history: [] }
}

/* ───────────────────────── Motor de sugerencias ───────────────────────── */

/**
 * Genera sugerencias semi-automáticas a partir de un pago entrante.
 * Reparte `paymentAmount * dcaPercent%` según la canasta, y ajusta los motivos
 * con señales del Fear & Greed y del Centro de Oportunidades (caídas del día).
 */
export function generateSuggestions(config: BotConfig, paymentAmount: number): Suggestion[] {
  const invest = (paymentAmount * config.dcaPercent) / 100
  if (invest <= 0 || config.basket.length === 0) return []

  const fng = getFearGreed()
  const drops = getOpportunities().drops
  const dropMap = new Map(drops.map((d) => [d.symbol, d.metric]))

  const totalPct = config.basket.reduce((s, b) => s + b.targetPct, 0) || 1

  return config.basket.map((item, i) => {
    const asset = ASSETS[item.symbol]
    const price = asset?.price ?? 100
    let amount = (invest * item.targetPct) / totalPct

    let source: SuggestionSource = "dca"
    let reason = `Aporte DCA: ${item.targetPct}% de tu plan hacia ${item.symbol}.`

    // Tilt por oportunidad (si el símbolo cayó hoy)
    if (dropMap.has(item.symbol)) {
      source = "oportunidad"
      amount = amount * 1.15
      reason = `${item.symbol} cayó ${dropMap.get(item.symbol)} hoy — buena entrada para tu aporte (DCA reforzado).`
    } else if (fng.value < 25 && asset?.type === "Acción") {
      source = "sentimiento"
      amount = amount * 1.1
      reason = `Miedo extremo en el mercado (F&G ${fng.value}). Buen momento para reforzar renta variable como ${item.symbol}.`
    } else if (fng.value > 75 && asset?.type === "ETF" && item.symbol === "BND") {
      source = "sentimiento"
      reason = `Codicia extrema (F&G ${fng.value}). Mantener algo de bonos (${item.symbol}) suma cautela.`
    }

    const shares = Math.round((amount / price) * 1000) / 1000
    return {
      id: `${item.symbol}-${i}-${Date.now()}`,
      symbol: item.symbol,
      name: asset?.name ?? item.symbol,
      amountUSD: Math.round(amount * 100) / 100,
      shares,
      reason,
      source,
    }
  })
}

/** Aplica una compra simulada al estado (promedia si ya existe la posición). */
export function simulateBuy(state: BotState, s: Suggestion): BotState {
  const price = ASSETS[s.symbol]?.price ?? s.amountUSD / (s.shares || 1)
  const positions = [...state.positions]
  const idx = positions.findIndex((p) => p.symbol === s.symbol)
  if (idx >= 0) {
    const p = positions[idx]
    const shares = p.shares + s.shares
    const invested = p.invested + s.amountUSD
    positions[idx] = { ...p, shares, invested, avgPrice: invested / shares }
  } else {
    positions.push({ symbol: s.symbol, shares: s.shares, invested: s.amountUSD, avgPrice: price })
  }
  const exec: BotExecution = {
    id: s.id,
    symbol: s.symbol,
    amount: s.amountUSD,
    shares: s.shares,
    source: s.source,
    at: new Date().toISOString(),
  }
  return { positions, history: [exec, ...state.history].slice(0, 50) }
}

/** Valor de mercado actual (simulado) de una posición. */
export function positionValue(p: BotPosition): number {
  const price = ASSETS[p.symbol]?.price ?? p.avgPrice
  return price * p.shares
}

export function botTotals(state: BotState): { invested: number; value: number; plAbs: number; plPct: number } {
  const invested = state.positions.reduce((s, p) => s + p.invested, 0)
  const value = state.positions.reduce((s, p) => s + positionValue(p), 0)
  const plAbs = value - invested
  const plPct = invested > 0 ? (plAbs / invested) * 100 : 0
  return { invested, value, plAbs, plPct }
}

/* ───────────────────────── Persistencia (localStorage) ───────────────────────── */

const STORAGE_KEY = "wallbit_bot"

interface Persisted {
  config: BotConfig
  state: BotState
}

export function loadBot(): Persisted {
  if (typeof window === "undefined") return { config: defaultConfig(), state: emptyState() }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { config: defaultConfig(), state: emptyState() }
    const parsed = JSON.parse(raw) as Partial<Persisted>
    return {
      config: { ...defaultConfig(), ...parsed.config },
      state: { ...emptyState(), ...parsed.state },
    }
  } catch {
    return { config: defaultConfig(), state: emptyState() }
  }
}

export function saveBot(data: Persisted): void {
  if (typeof window === "undefined") return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

/* ───────────────────────── Ejecución real (futuro) ───────────────────────── */

/**
 * STUB — ejecución real vía MCP de Wallbit. Hoy no se usa (modo simulado).
 * Para activarla: crear `POST /api/wallbit/trade` que llame a `callWallbitTool("create_trade", {...})`
 * y reemplazar `simulateBuy` por una llamada a este endpoint cuando la cuenta tenga saldo.
 */
export async function executeReal(s: Suggestion): Promise<void> {
  void s
  throw new Error("Ejecución real deshabilitada (modo simulado).")
}
