"use client"

import { useEffect } from "react"
import { create } from "zustand"
import { toast } from "sonner"
import { Alert } from "@/types"
import { loadAlerts, saveAlerts, evaluateAlerts } from "@/lib/alerts"

interface AlertStore {
  alerts: Alert[]
  initialized: boolean
  init: () => void
  addAlert: (alert: Alert) => void
  removeAlert: (id: string) => void
  toggleAlert: (id: string) => void
  setAlerts: (alerts: Alert[]) => void
}

export const useAlertStore = create<AlertStore>((set, get) => ({
  alerts: [],
  initialized: false,
  init: () => {
    if (get().initialized) return
    const alerts = loadAlerts()
    set({ alerts, initialized: true })
  },
  addAlert: (alert) => {
    const alerts = [...get().alerts, alert]
    set({ alerts })
    saveAlerts(alerts)
  },
  removeAlert: (id) => {
    const alerts = get().alerts.filter((a) => a.id !== id)
    set({ alerts })
    saveAlerts(alerts)
  },
  toggleAlert: (id) => {
    const alerts = get().alerts.map((a) =>
      a.id === id ? { ...a, active: !a.active } : a
    )
    set({ alerts })
    saveAlerts(alerts)
  },
  setAlerts: (alerts) => {
    set({ alerts })
    saveAlerts(alerts)
  },
}))

export function useAlerts() {
  const store = useAlertStore()

  useEffect(() => {
    store.init()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return store
}

// Hook to evaluate alerts against current data
export function useAlertEvaluator(data: {
  portfolioValue?: number
  assetPrices?: Record<string, number>
  exchangeRates?: Record<string, number>
}) {
  const { alerts, setAlerts } = useAlertStore()

  useEffect(() => {
    if (!alerts.length) return
    const { updated, triggered } = evaluateAlerts(alerts, data)
    if (triggered.length > 0) {
      setAlerts(updated)
      triggered.forEach((a) => {
        toast.warning(`🔔 Alerta: ${a.label}`, {
          description: `Condición cumplida el ${new Date(a.triggeredAt!).toLocaleString("es-AR")}`,
          duration: 8000,
        })
      })
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(data)])
}
