"use client"

import { useMemo } from "react"
import { ArrowDownRight, ArrowUpRight, BellPlus, ExternalLink, Newspaper } from "lucide-react"
import { getWatchlist } from "@/lib/market"
import { Card } from "@/components/ui/card"
import { TickerLogo } from "@/components/ui/ticker-logo"
import { Sparkline } from "@/components/charts/Sparkline"
import { useAlertDialog } from "@/components/alerts/CreateAlertModal"
import { cn, fmtPct, fmtUSD } from "@/lib/utils"

function timeAgo(iso: string): string {
  const diff = Date.now() - +new Date(iso)
  const h = Math.floor(diff / 3_600_000)
  if (h < 1) return "hace minutos"
  if (h < 24) return `hace ${h} h`
  return `hace ${Math.floor(h / 24)} d`
}

export function Watchlist() {
  const items = useMemo(() => getWatchlist(), [])
  const openDialog = useAlertDialog((s) => s.openDialog)

  return (
    <Card className="gap-0 p-0">
      <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
        <div>
          <h2 className="text-sm font-semibold text-text-primary">Watchlist</h2>
          <p className="text-xs text-text-tertiary">Tickers que seguís · noticias vía Finnhub</p>
        </div>
        <Newspaper className="h-4 w-4 text-text-tertiary" />
      </div>

      <ul className="divide-y divide-border">
        {items.map((w) => {
          const news = w.news[0]
          const highlight = news?.important && Math.abs(w.dayChangePct) > 3
          const up = w.dayChangePct >= 0
          return (
            <li
              key={w.symbol}
              className={cn(
                "flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center",
                highlight && "border-l-2 border-l-teal bg-teal/[0.04]"
              )}
            >
              <div className="flex items-center gap-3 sm:w-44">
                <TickerLogo symbol={w.symbol} />
                <div>
                  <div className="font-mono text-sm font-semibold text-text-primary">{w.symbol}</div>
                  <div className="font-mono text-xs text-text-secondary">{fmtUSD(w.price)}</div>
                </div>
                <span className={cn("ml-auto flex items-center gap-0.5 font-mono text-xs font-medium sm:ml-0", up ? "text-positive" : "text-negative")}>
                  {up ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                  {fmtPct(w.dayChangePct)}
                </span>
              </div>

              <div className="hidden sm:block">
                <Sparkline data={w.spark7d} width={70} height={26} />
              </div>

              {news && (
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs text-text-primary">{news.headline}</p>
                  <p className="text-[11px] text-text-tertiary">
                    {news.source} · {timeAgo(news.datetime)}
                    {news.important && <span className="ml-1.5 text-teal">● relevante</span>}
                  </p>
                </div>
              )}

              <div className="flex items-center gap-1.5">
                <button className="flex items-center gap-1 rounded-md border border-border px-2 py-1 text-[11px] text-text-secondary transition-colors hover:border-border-emphasis hover:text-text-primary">
                  <ExternalLink className="h-3 w-3" /> Noticias
                </button>
                <button
                  onClick={() => openDialog(w.symbol)}
                  className="flex items-center gap-1 rounded-md border border-teal/30 px-2 py-1 text-[11px] text-teal transition-colors hover:bg-teal/10"
                >
                  <BellPlus className="h-3 w-3" /> Alerta
                </button>
              </div>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}
