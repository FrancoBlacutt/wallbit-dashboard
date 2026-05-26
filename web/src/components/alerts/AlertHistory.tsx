"use client"

import { CheckCircle2, CircleSlash, History } from "lucide-react"
import type { AlertType } from "@/types"
import { useAlerts } from "@/hooks/useAlerts"
import { Card } from "@/components/ui/card"

const TYPE_LABEL: Record<AlertType, string> = {
  price_target: "Precio objetivo",
  price_change: "Variación %",
  volume: "Volumen",
  earnings: "Earnings",
  ma_cross: "Cruce MA",
  drawdown: "Drawdown",
  portfolio_drop: "Caída portafolio",
  exchange_rate: "Tipo de cambio",
}

export function AlertHistory() {
  const { alerts } = useAlerts()
  const triggered = alerts
    .filter((a) => a.triggered)
    .sort((a, b) => +new Date(b.triggeredAt ?? 0) - +new Date(a.triggeredAt ?? 0))

  return (
    <Card className="gap-0 p-0">
      <div className="flex items-center gap-2 border-b border-border px-5 py-3.5">
        <History className="h-4 w-4 text-text-tertiary" />
        <div>
          <h2 className="text-sm font-semibold text-text-primary">Historial de alertas disparadas</h2>
          <p className="text-xs text-text-tertiary">{triggered.length} eventos</p>
        </div>
      </div>

      {triggered.length === 0 ? (
        <div className="py-10 text-center text-sm text-text-tertiary">Todavía no se disparó ninguna alerta</div>
      ) : (
        <ul className="divide-y divide-border">
          {triggered.map((a) => (
            <li key={a.id} className="flex items-center gap-3 px-5 py-3">
              <span className="grid h-8 w-8 place-items-center rounded-md bg-warning/15 text-warning">
                <CheckCircle2 className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-text-primary">{a.label}</p>
                <p className="text-[11px] text-text-tertiary">
                  {TYPE_LABEL[a.type]} ·{" "}
                  {a.triggeredAt ? new Date(a.triggeredAt).toLocaleString("es-AR") : "—"}
                </p>
              </div>
              {a.acted ? (
                <span className="flex items-center gap-1 text-xs text-positive"><CheckCircle2 className="h-3.5 w-3.5" /> Actuada</span>
              ) : (
                <span className="flex items-center gap-1 text-xs text-text-tertiary"><CircleSlash className="h-3.5 w-3.5" /> Sin actuar</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
