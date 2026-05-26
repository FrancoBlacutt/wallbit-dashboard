// Wallbit types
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

export interface StocksBalance {
  positions?: StockPosition[]
  total_value?: number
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
  direction?: string
  [key: string]: unknown
}

export interface TransactionsResponse {
  data?: Transaction[]
  total?: number
  page?: number
  limit?: number
  [key: string]: unknown
}

export interface Asset {
  symbol: string
  name?: string
  price?: number
  change?: number
  change_percent?: number
  [key: string]: unknown
}

// Exchange rate types
export interface DolarRate {
  nombre: string
  compra: number
  venta: number
  moneda?: string
}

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
  /** units of local currency per 1 USD (sell side) */
  sell: number
  /** optional buy side */
  buy?: number
  /** human source label, e.g. "BCB", "CriptoYa P2P", "dolarapi.com" */
  source: string
  note?: string
}

export interface CountryRates {
  code: CountryCode
  currency: string
  name: string
  flag: string
  rates: RateSource[]
  /** convenience: the administrative/official rate */
  official?: number
  /** convenience: the best (highest) parallel/market rate for withdrawals */
  parallel?: number
}

export interface ExchangeRates {
  countries: Record<CountryCode, CountryRates>
  updatedAt: string
}

// Alert types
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
  currency?: "ARS_BLUE" | "ARS_OFICIAL" | "COP" | "MXN" | "BOB" | "BRL" | "PEN"
  percentage?: number
  /** for price_change: timeframe of the variation */
  window?: "session" | "week" | "month"
  /** for ma_cross: which moving average */
  ma?: 50 | 200
  /** current observed value, used to compute distance-to-target */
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
  /** whether the user acted on a triggered alert (history) */
  acted?: boolean
  createdAt: string
  active: boolean
}
