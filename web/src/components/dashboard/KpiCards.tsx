"use client"

import { ArrowDownRight, ArrowUpRight, Info, Landmark, LineChart, Wallet } from "lucide-react"
import type { PortfolioSnapshot } from "@/lib/portfolio"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn, fmtPct, fmtSignedUSD, fmtUSD } from "@/lib/utils"

function HelpDot({ text }: { text: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button className="text-text-tertiary transition-colors hover:text-text-secondary" aria-label="Qué significa">
          <Info className="h-3.5 w-3.5" />
        </button>
      </TooltipTrigger>
      <TooltipContent>{text}</TooltipContent>
    </Tooltip>
  )
}

interface KpiProps {
  icon: React.ReactNode
  label: string
  help: string
  value: string
  changePct: number
  changeAbs?: string
  changeLabel: string
}

function Kpi({ icon, label, help, value, changePct, changeAbs, changeLabel }: KpiProps) {
  const up = changePct >= 0
  return (
    <div className="rounded-[10px] border border-border bg-card p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-medium text-text-secondary">{label}</span>
          <HelpDot text={help} />
        </div>
        <span className="text-text-tertiary">{icon}</span>
      </div>
      <div className="mt-3 font-mono text-2xl font-semibold tracking-tight text-text-primary tabular">{value}</div>
      <div className="mt-2 flex items-center gap-1.5">
        <span
          className={cn(
            "inline-flex items-center gap-0.5 rounded-sm px-1.5 py-0.5 text-xs font-medium",
            up ? "bg-positive/10 text-positive" : "bg-negative/10 text-negative"
          )}
        >
          {up ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
          {fmtPct(changePct)}
        </span>
        {changeAbs && <span className="font-mono text-xs text-text-tertiary">{changeAbs}</span>}
        <span className="ml-auto text-[11px] text-text-tertiary">{changeLabel}</span>
      </div>
    </div>
  )
}

export function KpiCards({ s, botValue = 0 }: { s: PortfolioSnapshot; botValue?: number }) {
  const checkingWeekPct = 1.4
  const checkingWeekAbs = s.checkingUSD * (checkingWeekPct / 100)
  const netWorth = s.netWorth + botValue
  const netWorthPct = ((netWorth - s.netWorthPrevMonth) / s.netWorthPrevMonth) * 100

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <Kpi
        icon={<Wallet className="h-4 w-4" />}
        label="Cuenta corriente"
        help="Plata disponible para invertir o retirar cuando quieras."
        value={fmtUSD(s.checkingUSD)}
        changePct={checkingWeekPct}
        changeAbs={fmtSignedUSD(checkingWeekAbs)}
        changeLabel="7 días"
      />
      <Kpi
        icon={<LineChart className="h-4 w-4" />}
        label="Portafolio acciones"
        help="Valor de mercado actual de las acciones que compraste vos."
        value={fmtUSD(s.equitiesValue)}
        changePct={s.equitiesDayPct}
        changeAbs={fmtSignedUSD(s.equitiesDayAbs)}
        changeLabel="hoy"
      />
      <Kpi
        icon={<Landmark className="h-4 w-4" />}
        label="Patrimonio total"
        help="La suma de todo: cuenta corriente + acciones + bot de inversión."
        value={fmtUSD(netWorth)}
        changePct={netWorthPct}
        changeAbs={fmtSignedUSD(netWorth - s.netWorthPrevMonth)}
        changeLabel="vs mes ant."
      />
    </div>
  )
}
