import { Alert } from "@/types"
import { loadJSON, saveJSON } from "./storage"
import { uid } from "./utils"

const STORAGE_KEY = "wallbit_alerts"

export async function loadAlerts(): Promise<Alert[]> {
  return loadJSON<Alert[]>(STORAGE_KEY, [])
}

export async function saveAlerts(alerts: Alert[]): Promise<void> {
  await saveJSON(STORAGE_KEY, alerts)
}

export function createAlert(
  partial: Omit<Alert, "id" | "triggered" | "createdAt" | "active">
): Alert {
  return {
    ...partial,
    id: uid(),
    triggered: false,
    createdAt: new Date().toISOString(),
    active: true,
  }
}
