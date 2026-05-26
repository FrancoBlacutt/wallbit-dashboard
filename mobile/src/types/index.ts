// ── Wallbit domain types (portado desde la web) ──

export interface CheckingBalance {
  available?: number
  currency?: string
  [key: string]: unknown
}

export interface StockPosition {
  symbol: string
  shares?: number
  quantity?: number
  current_price?: number
  average_price?: number
  market_value?: number
  unrealized_pl?: number
  unrealized_pl_percent?: number
  [key: string]: unknown
}

export interface Transaction {
  id: string
  type?: string
  symbol?: string
  amount?: number
  shares?: number
  price?: number
  status?: string
  created_at?: string
  date?: string
  [key: string]: unknown
}

// ── Exchange rate types ──
export type CountryCode = "BO" | "AR" | "CO" | "MX" | "BR" | "PE"

export type RateKind =
  | "oficial"
  | "referencial"
  | "paralelo"
  | "blue"
  | "mep"
  | "ccl"
  | "cripto"

export interface RateSource {
  kind: RateKind
  label: string
  sell: number
  buy?: number
  source: string
  note?: string
}

export interface CountryRates {
  code: CountryCode
  currency: string
  name: string
  flag: string
  rates: RateSource[]
  official?: number
  parallel?: number
}

export interface ExchangeRates {
  countries: Record<CountryCode, CountryRates>
  updatedAt: string
}

// ── Alert types ──
export type AlertType =
  | "price_target"
  | "price_change"
  | "volume"
  | "earnings"
  | "ma_cross"
  | "drawdown"
  | "portfolio_drop"
  | "exchange_rate"

export type AlertChannel = "inapp" | "email" | "both"

export interface AlertCondition {
  symbol?: string
  threshold: number
  direction?: "above" | "below"
  currency?: string
  percentage?: number
  window?: "session" | "week" | "month"
  ma?: 50 | 200
  currentValue?: number
}

export interface Alert {
  id: string
  type: AlertType
  label: string
  condition: AlertCondition
  baselineValue?: number
  channel: AlertChannel
  cooldownMinutes: number
  lastChecked?: string
  triggered: boolean
  triggeredAt?: string
  acted?: boolean
  createdAt: string
  active: boolean
}
