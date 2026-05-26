"use client"

import { useEffect, useState } from "react"
import { Bell, RefreshCw } from "lucide-react"
import { useQueryClient } from "@tanstack/react-query"
import { getMarketStatus, type MarketStatus } from "@/lib/market"
import { useAlerts } from "@/hooks/useAlerts"
import { cn } from "@/lib/utils"
import Link from "next/link"

export function DashboardHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  const qc = useQueryClient()
  const [status, setStatus] = useState<MarketStatus | null>(null)
  const [now, setNow] = useState<Date | null>(null)
  const [spinning, setSpinning] = useState(false)
  const { alerts } = useAlerts()
  const triggeredCount = alerts.filter((a) => a.triggered).length

  useEffect(() => {
    const tick = () => {
      setStatus(getMarketStatus())
      setNow(new Date())
    }
    tick()
    const id = setInterval(tick, 30_000)
    return () => clearInterval(id)
  }, [])

  const refresh = async () => {
    setSpinning(true)
    await qc.invalidateQueries()
    setTimeout(() => setSpinning(false), 600)
  }

  return (
    <header className="sticky top-0 z-30 -mx-6 mb-6 border-b border-border bg-background/85 px-6 py-4 backdrop-blur-md">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-text-primary">{title}</h1>
          {subtitle && <p className="mt-0.5 text-xs text-text-tertiary">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-3">
          {status && (
            <div className="hidden items-center gap-2 rounded-md border border-border bg-card px-3 py-1.5 sm:flex">
              <span
                className={cn(
                  "h-2 w-2 rounded-full",
                  status.open ? "bg-positive animate-pulse-dot" : "bg-text-tertiary"
                )}
              />
              <div className="leading-tight">
                <span className="block text-xs font-medium text-text-primary">{status.label}</span>
                <span className="block font-mono text-[10px] text-text-tertiary">
                  {status.nyTime} · {status.detail}
                </span>
              </div>
            </div>
          )}

          <div className="hidden text-right md:block">
            <span className="block text-[10px] uppercase tracking-wide text-text-tertiary">Actualizado</span>
            <span className="block font-mono text-xs text-text-secondary">
              {now ? now.toLocaleTimeString("es-AR") : "—"}
            </span>
          </div>

          <button
            onClick={refresh}
            className="grid h-9 w-9 place-items-center rounded-md border border-border bg-card text-text-secondary transition-colors hover:border-border-emphasis hover:text-text-primary"
            aria-label="Refrescar"
          >
            <RefreshCw className={cn("h-4 w-4", spinning && "animate-spin")} />
          </button>

          <Link
            href="/alerts"
            className="relative grid h-9 w-9 place-items-center rounded-md border border-border bg-card text-text-secondary transition-colors hover:border-border-emphasis hover:text-text-primary"
            aria-label="Alertas"
          >
            <Bell className="h-4 w-4" />
            {triggeredCount > 0 && (
              <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-warning px-1 text-[10px] font-semibold text-[#1a1205]">
                {triggeredCount}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  )
}
