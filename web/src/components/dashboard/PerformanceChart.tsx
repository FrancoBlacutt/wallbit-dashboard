"use client"

import { useMemo, useState } from "react"
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { buildPerformanceSeries, TIMEFRAMES, type Holding, type Timeframe } from "@/lib/portfolio"
import { Card } from "@/components/ui/card"
import { cn, fmtPct } from "@/lib/utils"

export function PerformanceChart({ holdings }: { holdings: Holding[] }) {
  const [tf, setTf] = useState<Timeframe>("3M")
  const series = useMemo(() => buildPerformanceSeries(holdings, tf), [holdings, tf])

  const last = series[series.length - 1]
  const portReturn = last ? last.portfolio - 100 : 0
  const spxReturn = last ? last.spx - 100 : 0
  const outperform = portReturn - spxReturn

  return (
    <Card className="gap-0 p-0">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-5 py-3.5">
        <div>
          <h2 className="text-sm font-semibold text-text-primary">Performance vs S&amp;P 500</h2>
          <p className="text-xs text-text-tertiary">Base 100 al inicio del período</p>
        </div>
        <div className="flex flex-wrap gap-1">
          {TIMEFRAMES.map((t) => (
            <button
              key={t}
              onClick={() => setTf(t)}
              className={cn(
                "rounded-sm px-2 py-1 font-mono text-[11px] font-medium transition-colors",
                tf === t
                  ? "bg-teal/15 text-teal"
                  : "text-text-tertiary hover:bg-[var(--bg-tertiary)] hover:text-text-secondary"
              )}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-4 px-5 pt-4 text-xs">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-teal" />
          <span className="text-text-secondary">Tu portafolio</span>
          <span className={cn("font-mono font-medium", portReturn >= 0 ? "text-positive" : "text-negative")}>
            {fmtPct(portReturn)}
          </span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-text-tertiary" />
          <span className="text-text-secondary">S&amp;P 500</span>
          <span className={cn("font-mono font-medium", spxReturn >= 0 ? "text-positive" : "text-negative")}>
            {fmtPct(spxReturn)}
          </span>
        </span>
        <span className="ml-auto hidden sm:inline">
          <span className="text-text-tertiary">Alpha </span>
          <span className={cn("font-mono font-medium", outperform >= 0 ? "text-positive" : "text-negative")}>
            {fmtPct(outperform)}
          </span>
        </span>
      </div>

      <div className="h-[240px] w-full px-2 py-3">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={series} margin={{ top: 6, right: 12, left: -8, bottom: 0 }}>
            <defs>
              <linearGradient id="gPort" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#00D4A8" stopOpacity={0.25} />
                <stop offset="100%" stopColor="#00D4A8" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#26262C" vertical={false} />
            <XAxis
              dataKey="date"
              tick={{ fill: "#6B6B73", fontSize: 10, fontFamily: "var(--font-jetbrains)" }}
              tickFormatter={(d: string) => d.slice(5)}
              minTickGap={40}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "#6B6B73", fontSize: 10, fontFamily: "var(--font-jetbrains)" }}
              domain={["dataMin - 2", "dataMax + 2"]}
              axisLine={false}
              tickLine={false}
              width={40}
            />
            <Tooltip
              contentStyle={{
                background: "#1C1C20",
                border: "1px solid #26262C",
                borderRadius: 6,
                fontSize: 12,
                fontFamily: "var(--font-jetbrains)",
              }}
              labelStyle={{ color: "#A0A0A8" }}
              formatter={(v, name) => [Number(v).toFixed(2), name === "portfolio" ? "Portafolio" : "S&P 500"]}
            />
            <Legend wrapperStyle={{ display: "none" }} />
            <Area
              type="monotone"
              dataKey="spx"
              stroke="#6B6B73"
              strokeWidth={1.5}
              fill="none"
              dot={false}
              strokeDasharray="4 3"
            />
            <Area
              type="monotone"
              dataKey="portfolio"
              stroke="#00D4A8"
              strokeWidth={2}
              fill="url(#gPort)"
              dot={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}
