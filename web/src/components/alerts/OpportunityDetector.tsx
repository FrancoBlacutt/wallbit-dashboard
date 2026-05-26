"use client"

import { useMemo, useState } from "react"
import { CalendarClock, Search, TrendingDown, TrendingUp } from "lucide-react"
import { getOpportunities, type Opportunity } from "@/lib/market"
import { Card } from "@/components/ui/card"
import { TickerLogo } from "@/components/ui/ticker-logo"
import { useAlertDialog } from "@/components/alerts/CreateAlertModal"
import { cn } from "@/lib/utils"

type Tab = "drops" | "near52High" | "earnings"

const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: "drops", label: "Caídas del día", icon: <TrendingDown className="h-3.5 w-3.5" /> },
  { id: "near52High", label: "Cerca de 52w high", icon: <TrendingUp className="h-3.5 w-3.5" /> },
  { id: "earnings", label: "Próximos earnings", icon: <CalendarClock className="h-3.5 w-3.5" /> },
]

export function OpportunityDetector() {
  const data = useMemo(() => getOpportunities(), [])
  const [tab, setTab] = useState<Tab>("drops")
  const openDialog = useAlertDialog((s) => s.openDialog)
  const items: Opportunity[] = data[tab]

  return (
    <Card className="gap-0 p-0">
      <div className="border-b border-border px-5 py-3.5">
        <h2 className="text-sm font-semibold text-text-primary">Detector de oportunidades</h2>
        <p className="text-xs text-text-tertiary">Señales automáticas del mercado</p>
      </div>

      <div className="flex gap-1 border-b border-border px-3 py-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
              tab === t.id ? "bg-teal/15 text-teal" : "text-text-tertiary hover:bg-[var(--bg-tertiary)] hover:text-text-secondary"
            )}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      <ul className="divide-y divide-border">
        {items.map((o) => (
          <li key={o.symbol} className="flex items-center gap-3 px-5 py-3">
            <TickerLogo symbol={o.symbol} size={28} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm font-semibold text-text-primary">{o.symbol}</span>
                <span className="truncate text-xs text-text-tertiary">{o.name}</span>
              </div>
              <span className="text-[11px] text-text-tertiary">{o.context}</span>
            </div>
            <span
              className={cn(
                "font-mono text-xs font-medium",
                o.metricTone === "positive" && "text-positive",
                o.metricTone === "negative" && "text-negative",
                o.metricTone === "neutral" && "text-text-secondary"
              )}
            >
              {o.metric}
            </span>
            <button
              onClick={() => openDialog(o.symbol)}
              className="flex items-center gap-1 rounded-md border border-border px-2 py-1 text-[11px] text-text-secondary transition-colors hover:border-teal/40 hover:text-teal"
            >
              <Search className="h-3 w-3" /> Investigar
            </button>
          </li>
        ))}
      </ul>
    </Card>
  )
}
