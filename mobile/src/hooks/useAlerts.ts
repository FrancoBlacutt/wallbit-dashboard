import { useEffect } from "react"
import { create } from "zustand"
import { Alert } from "@/types"
import { loadAlerts, saveAlerts } from "@/lib/alerts"

interface AlertStore {
  alerts: Alert[]
  initialized: boolean
  init: () => Promise<void>
  addAlert: (alert: Alert) => void
  removeAlert: (id: string) => void
  toggleAlert: (id: string) => void
}

export const useAlertStore = create<AlertStore>((set, get) => ({
  alerts: [],
  initialized: false,
  init: async () => {
    if (get().initialized) return
    const alerts = await loadAlerts()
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
    const alerts = get().alerts.map((a) => (a.id === id ? { ...a, active: !a.active } : a))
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
