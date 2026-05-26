"use client"

import { CalendarCheck, Clock, Flame, Repeat } from "lucide-react"
import type { InvestorHabits as Habits } from "@/lib/metrics"
import { Card } from "@/components/ui/card"
import { Gauge } from "@/components/charts/Gauge"

export function InvestorHabits({ h }: { h: Habits }) {
  const investedPct = Math.round(h.investedRatio * 100)
  return (
    <Card className="gap-0 p-0">
      <div className="border-b border-border px-5 py-3.5">
        <h2 className="text-sm font-semibold text-text-primary">Hábitos del inversor</h2>
        <p className="text-xs text-text-tertiary">Tu comportamiento de inversión</p>
      </div>

      <div className="grid grid-cols-2 gap-px bg-border">
        <Stat
          icon={<Flame className="h-4 w-4 text-warning" />}
          value={`${h.depositStreak} meses`}
          label="Racha de depósitos"
          hint="consecutivos"
        />
        <Stat
          icon={<Repeat className="h-4 w-4 text-info" />}
          value={h.avgTradesPerMonth.toFixed(1)}
          label="Operaciones / mes"
          hint="promedio"
        />
        <Stat
          icon={<Clock className="h-4 w-4 text-teal" />}
          value={`${h.avgHoldingDays} días`}
          label="Holding promedio"
          hint="por posición"
        />
        <Stat
          icon={<CalendarCheck className="h-4 w-4 text-positive" />}
          value="Constante"
          label="Disciplina"
          hint="aporte mensual"
        />
      </div>

      <div className="flex flex-col items-center px-5 py-4">
        <Gauge
          value={h.investedRatio}
          label={
            <div className="text-center">
              <div className="font-mono text-xl font-semibold text-text-primary">{investedPct}%</div>
              <div className="text-[10px] text-text-tertiary">invertido</div>
            </div>
          }
        />
        <div className="mt-1 flex w-full max-w-[200px] justify-between font-mono text-[10px] text-text-tertiary">
          <span>0% liquidez</span>
          <span>100% invertido</span>
        </div>
      </div>
    </Card>
  )
}

function Stat({ icon, value, label, hint }: { icon: React.ReactNode; value: string; label: string; hint: string }) {
  return (
    <div className="bg-card px-5 py-3.5">
      <div className="flex items-center gap-2">
        {icon}
        <span className="font-mono text-base font-semibold text-text-primary">{value}</span>
      </div>
      <div className="mt-1 text-xs text-text-secondary">{label}</div>
      <div className="text-[10px] text-text-tertiary">{hint}</div>
    </div>
  )
}
