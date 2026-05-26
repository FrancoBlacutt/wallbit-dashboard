"use client"

import { useMemo, useState } from "react"
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import type { CountryRates } from "@/types"
import { buildRateHistory } from "@/lib/exchange-rates"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

const LINE_COLORS = ["#00D4A8", "#3B82F6", "#F59E0B", "#A855F7", "#EF4444"]

export function RateHistory({ country }: { country: CountryRates }) {
  const series = useMemo(() => {
    const perRate = country.rates.map((r) => ({
      key: r.kind,
      label: r.label,
      history: buildRateHistory(r.sell, country.currency + r.kind),
    }))
    const len = perRate[0]?.history.length ?? 0
    const rows: Record<string, number | string>[] = []
    for (let i = 0; i < len; i++) {
      const row: Record<string, number | string> = { date: perRate[0].history[i].date }
      for (const p of perRate) row[p.key] = p.history[i].value
      rows.push(row)
    }
    return { rows, perRate }
  }, [country])

  const [hidden, setHidden] = useState<Set<string>>(new Set())
  const toggle = (k: string) => {
    setHidden((prev) => {
      const next = new Set(prev)
      if (next.has(k)) next.delete(k)
      else next.add(k)
      return next
    })
  }

  return (
    <Card className="gap-0 p-0">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3.5">
        <div>
          <h2 className="text-sm font-semibold text-text-primary">Histórico 30 días</h2>
          <p className="text-xs text-text-tertiary">{country.name} · evolución por tasa</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {series.perRate.map((p, i) => (
            <button
              key={p.key}
              onClick={() => toggle(p.key)}
              className={cn(
                "flex items-center gap-1.5 rounded-sm px-2 py-1 text-[11px] transition-opacity",
                hidden.has(p.key) ? "opacity-40" : "opacity-100"
              )}
            >
              <span className="h-2 w-2 rounded-full" style={{ background: LINE_COLORS[i % LINE_COLORS.length] }} />
              <span className="text-text-secondary">{p.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="h-[260px] w-full px-2 py-3">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={series.rows} margin={{ top: 8, right: 16, left: -6, bottom: 0 }}>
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
              domain={["auto", "auto"]}
              axisLine={false}
              tickLine={false}
              width={48}
            />
            <Tooltip
              contentStyle={{ background: "#1C1C20", border: "1px solid #26262C", borderRadius: 6, fontSize: 12, fontFamily: "var(--font-jetbrains)" }}
              labelStyle={{ color: "#A0A0A8" }}
            />
            {series.perRate.map((p, i) => {
              if (hidden.has(p.key)) return null
              const color = LINE_COLORS[i % LINE_COLORS.length]
              return (
                <Line
                  key={p.key}
                  type="monotone"
                  dataKey={p.key}
                  name={p.label}
                  stroke={color}
                  strokeWidth={1.8}
                  dot={false}
                  isAnimationActive={false}
                />
              )
            })}
            {series.perRate.flatMap((p, i) => {
              if (hidden.has(p.key)) return []
              const color = LINE_COLORS[i % LINE_COLORS.length]
              const vals = p.history.map((h) => h.value)
              const maxV = Math.max(...vals)
              const minV = Math.min(...vals)
              const maxIdx = vals.indexOf(maxV)
              const minIdx = vals.indexOf(minV)
              return [
                <ReferenceDot key={`${p.key}-max`} x={series.rows[maxIdx]?.date as string} y={maxV} r={3} fill={color} stroke="#0A0A0B" />,
                <ReferenceDot key={`${p.key}-min`} x={series.rows[minIdx]?.date as string} y={minV} r={3} fill="#0A0A0B" stroke={color} />,
              ]
            })}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}
