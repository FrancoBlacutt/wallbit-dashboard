"use client"

import { useMemo, useState } from "react"
import { DashboardHeader } from "@/components/dashboard/DashboardHeader"
import { FearGreedGauge } from "@/components/alerts/FearGreedGauge"
import { Watchlist } from "@/components/alerts/Watchlist"
import { OpportunityDetector } from "@/components/alerts/OpportunityDetector"
import { ActiveAlertsTable } from "@/components/alerts/ActiveAlertsTable"
import { AlertHistory } from "@/components/alerts/AlertHistory"
import { CreateAlertModal } from "@/components/alerts/CreateAlertModal"
import { getFearGreed } from "@/lib/market"
import { cn } from "@/lib/utils"

export default function AlertsPage() {
  const fng = useMemo(() => getFearGreed(), [])
  const [view, setView] = useState<"active" | "history">("active")

  return (
    <div className="px-6 pb-10">
      <DashboardHeader title="Centro de Oportunidades" subtitle="Sentiment, watchlist y alertas inteligentes" />

      <div className="mb-6 flex items-center justify-between">
        <div className="inline-flex rounded-md border border-border bg-card p-0.5">
          {(["active", "history"] as const).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={cn(
                "rounded-[5px] px-3 py-1.5 text-xs font-medium transition-colors",
                view === v ? "bg-teal/15 text-teal" : "text-text-secondary hover:text-text-primary"
              )}
            >
              {v === "active" ? "Alertas activas" : "Historial"}
            </button>
          ))}
        </div>
        <CreateAlertModal />
      </div>

      <div className="space-y-6">
        <FearGreedGauge fng={fng} />

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <Watchlist />
          <OpportunityDetector />
        </div>

        {view === "active" ? <ActiveAlertsTable /> : <AlertHistory />}
      </div>
    </div>
  )
}
