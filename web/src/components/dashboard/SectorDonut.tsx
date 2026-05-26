"use client"

import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts"
import { AlertTriangle } from "lucide-react"
import type { Holding } from "@/lib/portfolio"
import { sectorBreakdown } from "@/lib/portfolio"
import { Card } from "@/components/ui/card"
import { fmtUSD } from "@/lib/utils"

const CONCENTRATION_LIMIT = 40

export function SectorDonut({ holdings }: { holdings: Holding[] }) {
  const data = sectorBreakdown(holdings)
  const concentrated = data.filter((d) => d.pct > CONCENTRATION_LIMIT)

  return (
    <Card className="gap-0 p-0">
      <div className="border-b border-border px-5 py-3.5">
        <h2 className="text-sm font-semibold text-text-primary">Diversificación por sector</h2>
        <p className="text-xs text-text-tertiary">Distribución del valor de mercado</p>
      </div>

      <div className="flex flex-col items-center gap-4 p-5 sm:flex-row">
        <div className="relative h-[150px] w-[150px] shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="sector"
                innerRadius={48}
                outerRadius={72}
                paddingAngle={2}
                stroke="none"
                isAnimationActive={false}
              >
                {data.map((d) => (
                  <Cell key={d.sector} fill={d.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 grid place-items-center">
            <div className="text-center">
              <div className="font-mono text-sm font-semibold text-text-primary">{data.length}</div>
              <div className="text-[10px] text-text-tertiary">sectores</div>
            </div>
          </div>
        </div>

        <ul className="w-full space-y-2">
          {data.map((d) => (
            <li key={d.sector} className="flex items-center gap-2 text-sm">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ background: d.color }} />
              <span className="text-text-secondary">{d.sector}</span>
              <span className="ml-auto font-mono text-text-primary">{d.pct.toFixed(1)}%</span>
              <span className="hidden font-mono text-xs text-text-tertiary sm:inline">{fmtUSD(d.value, 0)}</span>
            </li>
          ))}
        </ul>
      </div>

      {concentrated.length > 0 && (
        <div className="mx-5 mb-5 flex items-start gap-2 rounded-md border border-warning/30 bg-warning/10 px-3 py-2.5">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
          <p className="text-xs text-text-secondary">
            <span className="font-medium text-warning">Concentración alta:</span>{" "}
            {concentrated.map((c) => `${c.sector} (${c.pct.toFixed(0)}%)`).join(", ")} supera el {CONCENTRATION_LIMIT}%.
            Considerá diversificar para reducir el riesgo específico.
          </p>
        </div>
      )}
    </Card>
  )
}
