"use client"

import { PiggyBank, History } from "lucide-react"
import { ASSETS, positionValue, type BotState, type SuggestionSource } from "@/lib/bot"
import { Card } from "@/components/ui/card"
import { TickerLogo } from "@/components/ui/ticker-logo"
import { cn, fmtPct, fmtSignedUSD, fmtUSD, toneClass } from "@/lib/utils"

const SOURCE_LABEL: Record<SuggestionSource, string> = {
  dca: "DCA",
  oportunidad: "Oportunidad",
  sentimiento: "Sentimiento",
}

export function BotPositions({ state }: { state: BotState }) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Posiciones simuladas */}
      <Card className="gap-0 p-0">
        <div className="flex items-center gap-2 border-b border-border px-5 py-3.5">
          <PiggyBank className="h-4 w-4 text-teal" />
          <div>
            <h2 className="text-sm font-semibold text-text-primary">Posiciones del bot</h2>
            <p className="text-xs text-text-tertiary">Cartera construida por DCA (simulada)</p>
          </div>
        </div>

        {state.positions.length === 0 ? (
          <div className="py-10 text-center text-sm text-text-tertiary">
            Todavía no hay posiciones. Aprobá una sugerencia para empezar.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[420px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-[11px] uppercase tracking-wide text-text-tertiary">
                  <th className="px-5 py-2.5 font-medium">Activo</th>
                  <th className="px-3 py-2.5 text-right font-medium">Invertido</th>
                  <th className="px-3 py-2.5 text-right font-medium">Valor</th>
                  <th className="px-5 py-2.5 text-right font-medium">P&amp;L</th>
                </tr>
              </thead>
              <tbody>
                {state.positions.map((p) => {
                  const value = positionValue(p)
                  const plAbs = value - p.invested
                  const plPct = p.invested > 0 ? (plAbs / p.invested) * 100 : 0
                  return (
                    <tr key={p.symbol} className="border-b border-border/60">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2.5">
                          <TickerLogo symbol={p.symbol} size={28} />
                          <div>
                            <div className="font-mono text-sm font-semibold text-text-primary">{p.symbol}</div>
                            <div className="text-[11px] text-text-tertiary">{p.shares.toFixed(3)} · {ASSETS[p.symbol]?.type}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-right font-mono text-text-secondary">{fmtUSD(p.invested)}</td>
                      <td className="px-3 py-3 text-right font-mono text-text-primary">{fmtUSD(value)}</td>
                      <td className="px-5 py-3 text-right">
                        <div className={cn("font-mono text-sm font-medium", toneClass(plAbs))}>{fmtSignedUSD(plAbs)}</div>
                        <div className={cn("font-mono text-xs", toneClass(plAbs))}>{fmtPct(plPct)}</div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Historial */}
      <Card className="gap-0 p-0">
        <div className="flex items-center gap-2 border-b border-border px-5 py-3.5">
          <History className="h-4 w-4 text-text-tertiary" />
          <div>
            <h2 className="text-sm font-semibold text-text-primary">Historial de aportes</h2>
            <p className="text-xs text-text-tertiary">Compras DCA ejecutadas</p>
          </div>
        </div>

        {state.history.length === 0 ? (
          <div className="py-10 text-center text-sm text-text-tertiary">Sin movimientos todavía</div>
        ) : (
          <ul className="divide-y divide-border">
            {state.history.map((h) => (
              <li key={h.id} className="flex items-center gap-3 px-5 py-3">
                <TickerLogo symbol={h.symbol} size={26} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm text-text-primary">{h.symbol}</span>
                    <span className="text-[10px] text-text-tertiary">{SOURCE_LABEL[h.source]}</span>
                  </div>
                  <span className="text-[11px] text-text-tertiary">
                    {new Date(h.at).toLocaleString("es-AR")} · {h.shares.toFixed(3)} shares
                  </span>
                </div>
                <span className="font-mono text-sm font-medium text-positive">{fmtUSD(h.amount)}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
