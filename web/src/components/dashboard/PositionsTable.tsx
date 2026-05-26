"use client"

import { useState } from "react"
import { ArrowDownRight, ArrowUpRight } from "lucide-react"
import type { Holding } from "@/lib/portfolio"
import { SECTOR_COLORS } from "@/lib/portfolio"
import { Card } from "@/components/ui/card"
import { Sparkline } from "@/components/charts/Sparkline"
import { TickerLogo } from "@/components/ui/ticker-logo"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { cn, fmtPct, fmtSignedUSD, fmtUSD, toneClass } from "@/lib/utils"

function ChangeBadge({ pct }: { pct: number }) {
  const up = pct >= 0
  return (
    <span className={cn("inline-flex items-center gap-0.5 font-mono text-xs font-medium", up ? "text-positive" : "text-negative")}>
      {up ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
      {fmtPct(pct)}
    </span>
  )
}

export function PositionsTable({ holdings }: { holdings: Holding[] }) {
  const [selected, setSelected] = useState<Holding | null>(null)

  return (
    <>
      <Card className="gap-0 p-0">
        <div className="border-b border-border px-5 py-3.5">
          <h2 className="text-sm font-semibold text-text-primary">Posiciones</h2>
          <p className="text-xs text-text-tertiary">{holdings.length} activos en cartera</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-sm">
            <thead>
              <tr className="border-b border-border text-left text-[11px] uppercase tracking-wide text-text-tertiary">
                <th className="px-5 py-2.5 font-medium">Activo</th>
                <th className="px-3 py-2.5 text-right font-medium">Shares</th>
                <th className="px-3 py-2.5 text-right font-medium">Precio</th>
                <th className="px-3 py-2.5 text-right font-medium">Valor</th>
                <th className="px-3 py-2.5 text-right font-medium">Día</th>
                <th className="px-3 py-2.5 text-center font-medium">30 días</th>
                <th className="px-3 py-2.5 text-right font-medium">P&amp;L total</th>
                <th className="px-5 py-2.5 text-right font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {holdings.map((h) => (
                <tr key={h.symbol} className="border-b border-border/60 transition-colors hover:bg-[var(--bg-tertiary)]/50">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <TickerLogo symbol={h.symbol} />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-sm font-semibold text-text-primary">{h.symbol}</span>
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ background: SECTOR_COLORS[h.sector] }}
                            title={h.sector}
                          />
                        </div>
                        <span className="block max-w-[160px] truncate text-xs text-text-tertiary">{h.name}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-right font-mono text-text-secondary">{h.shares}</td>
                  <td className="px-3 py-3 text-right font-mono text-text-primary">{fmtUSD(h.price)}</td>
                  <td className="px-3 py-3 text-right font-mono text-text-primary">{fmtUSD(h.marketValue)}</td>
                  <td className="px-3 py-3 text-right">
                    <ChangeBadge pct={h.dayChangePct} />
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex justify-center">
                      <Sparkline data={h.history.slice(-30)} />
                    </div>
                  </td>
                  <td className="px-3 py-3 text-right">
                    <div className={cn("font-mono text-sm font-medium", toneClass(h.plAbs))}>
                      {fmtSignedUSD(h.plAbs)}
                    </div>
                    <div className={cn("font-mono text-xs", toneClass(h.plAbs))}>{fmtPct(h.plPct)}</div>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => setSelected(h)}
                      className="rounded-md border border-border px-2.5 py-1 text-xs text-text-secondary transition-colors hover:border-teal/40 hover:text-teal"
                    >
                      Ver detalle
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="border-border bg-card elevated sm:max-w-xl">
          {selected && <PositionDetail h={selected} />}
        </DialogContent>
      </Dialog>
    </>
  )
}

function PositionDetail({ h }: { h: Holding }) {
  const stats: { label: string; value: string; tone?: number }[] = [
    { label: "Precio actual", value: fmtUSD(h.price) },
    { label: "Precio prom. compra", value: fmtUSD(h.avgPrice) },
    { label: "Variación día", value: fmtPct(h.dayChangePct), tone: h.dayChangePct },
    { label: "Shares", value: String(h.shares) },
    { label: "Valor de mercado", value: fmtUSD(h.marketValue) },
    { label: "Costo total", value: fmtUSD(h.costBasis) },
    { label: "P&L total", value: `${fmtSignedUSD(h.plAbs)} (${fmtPct(h.plPct)})`, tone: h.plAbs },
    { label: "Máximo 52s", value: fmtUSD(h.high52) },
    { label: "Mínimo 52s", value: fmtUSD(h.low52) },
    { label: "Peso en cartera", value: `${(h.weight * 100).toFixed(1)}%` },
  ]
  return (
    <>
      <DialogHeader>
        <DialogTitle className="flex items-center gap-3">
          <TickerLogo symbol={h.symbol} size={40} />
          <div>
            <span className="font-mono text-text-primary">{h.symbol}</span>
            <span className="block text-sm font-normal text-text-tertiary">{h.name} · {h.sector}</span>
          </div>
        </DialogTitle>
      </DialogHeader>

      <div className="rounded-md border border-border bg-[var(--bg-tertiary)] p-3">
        <Sparkline data={h.history.slice(-90)} width={520} height={70} fill />
        <p className="mt-1 text-center text-[10px] text-text-tertiary">Últimos 90 días</p>
      </div>

      <div className="grid grid-cols-2 gap-x-6 gap-y-2.5">
        {stats.map((s) => (
          <div key={s.label} className="flex items-center justify-between border-b border-border/50 py-1.5">
            <span className="text-xs text-text-secondary">{s.label}</span>
            <span className={cn("font-mono text-sm", s.tone !== undefined ? toneClass(s.tone) : "text-text-primary")}>
              {s.value}
            </span>
          </div>
        ))}
      </div>
    </>
  )
}
