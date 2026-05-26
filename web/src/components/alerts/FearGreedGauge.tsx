"use client"

import { Area, AreaChart, ResponsiveContainer, Tooltip, YAxis } from "recharts"
import { Quote } from "lucide-react"
import type { FearGreed } from "@/lib/market"
import { Card } from "@/components/ui/card"
import { Gauge } from "@/components/charts/Gauge"

function levelColor(v: number): string {
  if (v < 25) return "#EF4444"
  if (v < 45) return "#F59E0B"
  if (v < 55) return "#A0A0A8"
  if (v < 75) return "#22C55E"
  return "#00D4A8"
}

export function FearGreedGauge({ fng }: { fng: FearGreed }) {
  const color = levelColor(fng.value)

  return (
    <Card className="gap-0 p-0">
      <div className="border-b border-border px-5 py-3.5">
        <h2 className="text-sm font-semibold text-text-primary">Sentiment de mercado</h2>
        <p className="text-xs text-text-tertiary">Fear &amp; Greed Index · CNN</p>
      </div>

      <div className="grid grid-cols-1 gap-6 p-5 lg:grid-cols-[auto_1fr]">
        <div className="flex flex-col items-center">
          <Gauge
            value={fng.value / 100}
            size={200}
            color={color}
            label={
              <div className="text-center">
                <div className="font-mono text-4xl font-semibold" style={{ color }}>
                  {fng.value}
                </div>
                <div className="text-sm font-medium" style={{ color }}>
                  {fng.levelEs}
                </div>
              </div>
            }
          />
          <div className="mt-2 flex w-full max-w-[220px] justify-between font-mono text-[10px] text-text-tertiary">
            <span>0 · Miedo</span>
            <span>Codicia · 100</span>
          </div>
        </div>

        <div className="flex flex-col">
          <span className="mb-1 text-[11px] uppercase tracking-wide text-text-tertiary">Histórico 30 días</span>
          <div className="h-[120px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={fng.history} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="gFng" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={color} stopOpacity={0.3} />
                    <stop offset="100%" stopColor={color} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <YAxis domain={[0, 100]} hide />
                <Tooltip
                  contentStyle={{ background: "#1C1C20", border: "1px solid #26262C", borderRadius: 6, fontSize: 12 }}
                  labelStyle={{ color: "#A0A0A8" }}
                  formatter={(v) => [Number(v), "Índice"]}
                />
                <Area type="monotone" dataKey="value" stroke={color} strokeWidth={2} fill="url(#gFng)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 flex items-start gap-2 rounded-md border border-border bg-[var(--bg-tertiary)] px-3 py-2.5">
            <Quote className="mt-0.5 h-4 w-4 shrink-0 text-teal" />
            <div>
              <p className="text-xs leading-relaxed text-text-secondary">
                &ldquo;Tené miedo cuando los demás son codiciosos, y sé codicioso cuando los demás tienen miedo.&rdquo;
              </p>
              <p className="mt-1 text-[11px] text-text-tertiary">— Warren Buffett</p>
            </div>
          </div>
        </div>
      </div>
    </Card>
  )
}
