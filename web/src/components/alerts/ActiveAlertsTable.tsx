"use client"

import { useMemo } from "react"
import { Bell, Pencil, Play, Pause, Trash2 } from "lucide-react"
import type { Alert, AlertType } from "@/types"
import { useAlerts } from "@/hooks/useAlerts"
import { useAlertDialog } from "@/components/alerts/CreateAlertModal"
import { getPortfolioSnapshot } from "@/lib/portfolio"
import { getWatchlist } from "@/lib/market"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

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

export function ActiveAlertsTable() {
  const { alerts, toggleAlert, removeAlert, initialized } = useAlerts()
  const openDialog = useAlertDialog((s) => s.openDialog)

  const prices = useMemo(() => {
    const map: Record<string, number> = {}
    for (const h of getPortfolioSnapshot().holdings) map[h.symbol] = h.price
    for (const w of getWatchlist()) map[w.symbol] = w.price
    return map
  }, [])

  const rows = alerts.filter((a) => !a.triggered)

  function distance(a: Alert): { text: string; tone: string } {
    if (a.type === "price_target" && a.condition.symbol && prices[a.condition.symbol]) {
      const cur = prices[a.condition.symbol]
      const tgt = a.condition.threshold
      const pct = ((tgt - cur) / cur) * 100
      return { text: `${pct >= 0 ? "+" : ""}${pct.toFixed(1)}%`, tone: a.active ? "text-text-secondary" : "text-text-tertiary" }
    }
    return { text: "monitoreando", tone: "text-text-tertiary" }
  }

  return (
    <Card className="gap-0 p-0">
      <div className="border-b border-border px-5 py-3.5">
        <h2 className="text-sm font-semibold text-text-primary">Mis alertas activas</h2>
        <p className="text-xs text-text-tertiary">{rows.length} configuradas</p>
      </div>

      {!initialized ? (
        <div className="space-y-2 p-5">
          {[1, 2].map((i) => <div key={i} className="h-10 animate-pulse rounded-md bg-[var(--bg-tertiary)]" />)}
        </div>
      ) : rows.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-12 text-center">
          <Bell className="h-9 w-9 text-text-tertiary/40" />
          <p className="text-sm text-text-secondary">No tenés alertas activas</p>
          <p className="text-xs text-text-tertiary">Creá una con el botón &ldquo;Nueva alerta&rdquo;.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="border-b border-border text-left text-[11px] uppercase tracking-wide text-text-tertiary">
                <th className="px-5 py-2.5 font-medium">Tipo</th>
                <th className="px-3 py-2.5 font-medium">Ticker</th>
                <th className="px-3 py-2.5 font-medium">Condición</th>
                <th className="px-3 py-2.5 font-medium">Estado</th>
                <th className="px-3 py-2.5 text-right font-medium">Distancia</th>
                <th className="px-5 py-2.5 text-right font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((a) => {
                const d = distance(a)
                return (
                  <tr key={a.id} className="border-b border-border/60">
                    <td className="px-5 py-3">
                      <span className="rounded-sm bg-[var(--bg-tertiary)] px-2 py-0.5 text-xs text-text-secondary">
                        {TYPE_LABEL[a.type]}
                      </span>
                    </td>
                    <td className="px-3 py-3 font-mono text-text-primary">{a.condition.symbol ?? "—"}</td>
                    <td className="px-3 py-3 text-text-secondary">{a.label}</td>
                    <td className="px-3 py-3">
                      <span className={cn("inline-flex items-center gap-1.5 text-xs", a.active ? "text-positive" : "text-text-tertiary")}>
                        <span className={cn("h-1.5 w-1.5 rounded-full", a.active ? "bg-positive" : "bg-text-tertiary")} />
                        {a.active ? "Activa" : "Pausada"}
                      </span>
                    </td>
                    <td className={cn("px-3 py-3 text-right font-mono text-xs", d.tone)}>{d.text}</td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-1">
                        <IconBtn title={a.active ? "Pausar" : "Reanudar"} onClick={() => toggleAlert(a.id)}>
                          {a.active ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                        </IconBtn>
                        <IconBtn title="Editar" onClick={() => openDialog(a.condition.symbol)}>
                          <Pencil className="h-3.5 w-3.5" />
                        </IconBtn>
                        <IconBtn title="Eliminar" onClick={() => removeAlert(a.id)} danger>
                          <Trash2 className="h-3.5 w-3.5" />
                        </IconBtn>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  )
}

function IconBtn({ children, onClick, title, danger }: { children: React.ReactNode; onClick: () => void; title: string; danger?: boolean }) {
  return (
    <button
      title={title}
      onClick={onClick}
      className={cn(
        "grid h-7 w-7 place-items-center rounded-md border border-border text-text-tertiary transition-colors",
        danger ? "hover:border-negative/40 hover:text-negative" : "hover:border-border-emphasis hover:text-text-primary"
      )}
    >
      {children}
    </button>
  )
}
