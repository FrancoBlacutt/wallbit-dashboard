"use client"

import { Info, ShieldCheck, PieChart, TrendingUp, CheckCircle2, ArrowUpRight, ArrowDownRight } from "lucide-react"
import type { HealthItem, PortfolioHealth as Health, HealthLevel } from "@/lib/metrics"
import { Card } from "@/components/ui/card"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn, fmtPct } from "@/lib/utils"

const LEVEL_TONE: Record<HealthLevel, string> = {
  good: "text-positive",
  warn: "text-warning",
  bad: "text-negative",
}
const LEVEL_BADGE: Record<HealthLevel, string> = {
  good: "bg-positive/10 text-positive",
  warn: "bg-warning/10 text-warning",
  bad: "bg-negative/10 text-negative",
}

function Row({ icon, title, item }: { icon: React.ReactNode; title: string; item: HealthItem }) {
  return (
    <div className="flex items-start gap-3 px-5 py-3.5">
      <span className="mt-0.5 text-text-tertiary">{icon}</span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span className="text-sm text-text-secondary">{title}</span>
          <Tooltip>
            <TooltipTrigger asChild>
              <button className="text-text-tertiary transition-colors hover:text-text-secondary" aria-label="Qué significa">
                <Info className="h-3.5 w-3.5" />
              </button>
            </TooltipTrigger>
            <TooltipContent>{item.help}</TooltipContent>
          </Tooltip>
        </div>
        <p className="mt-0.5 text-xs text-text-tertiary">{item.detail}</p>
      </div>
      <span className={cn("shrink-0 rounded-sm px-2 py-0.5 text-sm font-semibold", LEVEL_BADGE[item.level])}>
        {item.value}
      </span>
    </div>
  )
}

export function PortfolioHealth({ h }: { h: Health }) {
  return (
    <Card className="gap-0 p-0">
      <div className="border-b border-border px-5 py-3.5">
        <h2 className="text-sm font-semibold text-text-primary">Salud de tu portafolio</h2>
        <p className="text-xs text-text-tertiary">Lo importante, en palabras simples</p>
      </div>

      <div className="divide-y divide-border">
        <Row icon={<ShieldCheck className="h-4 w-4" />} title="Nivel de riesgo" item={h.risk} />
        <Row icon={<PieChart className="h-4 w-4" />} title="Diversificación" item={h.diversification} />
        <Row icon={<TrendingUp className="h-4 w-4" />} title="Ganancia total" item={h.totalGain} />
        <Row icon={<CheckCircle2 className="h-4 w-4" />} title="Posiciones en verde" item={h.winners} />
      </div>

      {/* Mejor / peor posición */}
      <div className="grid grid-cols-2 gap-px border-t border-border bg-border">
        <div className="bg-card px-5 py-3">
          <span className="text-[11px] text-text-tertiary">Mejor posición</span>
          <div className="mt-0.5 flex items-center gap-1.5">
            <span className="font-mono text-sm font-semibold text-text-primary">{h.best.symbol}</span>
            <span className={cn("flex items-center gap-0.5 font-mono text-xs", LEVEL_TONE[h.best.pct >= 0 ? "good" : "bad"])}>
              <ArrowUpRight className="h-3 w-3" />{fmtPct(h.best.pct)}
            </span>
          </div>
        </div>
        <div className="bg-card px-5 py-3">
          <span className="text-[11px] text-text-tertiary">Peor posición</span>
          <div className="mt-0.5 flex items-center gap-1.5">
            <span className="font-mono text-sm font-semibold text-text-primary">{h.worst.symbol}</span>
            <span className={cn("flex items-center gap-0.5 font-mono text-xs", LEVEL_TONE[h.worst.pct >= 0 ? "good" : "bad"])}>
              <ArrowDownRight className="h-3 w-3" />{fmtPct(h.worst.pct)}
            </span>
          </div>
        </div>
      </div>
    </Card>
  )
}
