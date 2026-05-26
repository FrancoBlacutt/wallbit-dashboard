import { Alert } from "@/types"

const STORAGE_KEY = "wallbit_alerts"

export function loadAlerts(): Alert[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function saveAlerts(alerts: Alert[]): void {
  if (typeof window === "undefined") return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(alerts))
}

export function createAlert(partial: Omit<Alert, "id" | "triggered" | "createdAt" | "active">): Alert {
  return {
    ...partial,
    id: crypto.randomUUID(),
    triggered: false,
    createdAt: new Date().toISOString(),
    active: true,
  }
}

export function evaluateAlerts(
  alerts: Alert[],
  data: {
    portfolioValue?: number
    assetPrices?: Record<string, number>
    exchangeRates?: Record<string, number>
  }
): { updated: Alert[]; triggered: Alert[] } {
  const triggered: Alert[] = []
  const updated = alerts.map((alert) => {
    if (!alert.active || alert.triggered) return alert

    let shouldTrigger = false

    switch (alert.type) {
      case "portfolio_drop": {
        const { portfolioValue } = data
        if (portfolioValue !== undefined && alert.baselineValue) {
          const drop = ((alert.baselineValue - portfolioValue) / alert.baselineValue) * 100
          shouldTrigger = drop >= alert.condition.threshold
        }
        break
      }
      case "price_target": {
        const { symbol, threshold, direction } = alert.condition
        if (symbol && data.assetPrices?.[symbol] !== undefined) {
          const price = data.assetPrices[symbol]
          shouldTrigger =
            direction === "above" ? price >= threshold : price <= threshold
        }
        break
      }
      case "exchange_rate": {
        const { currency, threshold, direction } = alert.condition
        if (currency && data.exchangeRates?.[currency] !== undefined) {
          const rate = data.exchangeRates[currency]
          shouldTrigger =
            direction === "above" ? rate >= threshold : rate <= threshold
        }
        break
      }
    }

    if (shouldTrigger) {
      const updated = { ...alert, triggered: true, triggeredAt: new Date().toISOString() }
      triggered.push(updated)
      return updated
    }

    return alert
  })

  return { updated, triggered }
}
