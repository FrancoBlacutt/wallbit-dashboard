"use client"

import { useMemo } from "react"
import { Minus, TrendingDown, TrendingUp } from "lucide-react"
import type { RateSource } from "@/types"
import { buildRateHistory } from "@/lib/exchange-rates"
import { Sparkline } from "@/components/charts/Sparkline"
import { cn, fmtNum } from "@/lib/utils"

const KIND_STYLES: Record<string, string> = {
  oficial: "text-text-secondary",
  referencial: "text-info",
  paralelo: "text-teal",
  blue: "text-teal",
  mep: "text-info",
  ccl: "text-warning",
  cripto: "text-[#A855F7]",
}

function Trend({ label, pct }: { label: string; pct: number }) {
  const up = pct > 0.05
  const down = pct < -0.05
  return (
    <div className="flex flex-col items-center">
      <span className="text-[10px] text-text-tertiary">{label}</span>
      <span className={cn("flex items-center gap-0.5 font-mono text-xs", up ? "text-positive" : down ? "text-negative" : "text-text-secondary")}>
        {up ? <TrendingUp className="h-3 w-3" /> : down ? <TrendingDown className="h-3 w-3" /> : <Minus className="h-3 w-3" />}
        {pct >= 0 ? "+" : ""}{pct.toFixed(1)}%
      </span>
    </div>
  )
}

export function RateCard({
  rate,
  official,
  currency,
}: {
  rate: RateSource
  official?: number
  currency: string
}) {
  const history = useMemo(() => buildRateHistory(rate.sell, currency + rate.kind), [rate.sell, rate.kind, currency])
  const series = history.map((h) => h.value)

  const last = series[series.length - 1]
  const d1 = series.length > 1 ? (last / series[series.length - 2] - 1) * 100 : 0
  const d7 = series.length > 7 ? (last / series[series.length - 8] - 1) * 100 : 0
  const d30 = series.length > 1 ? (last / series[0] - 1) * 100 : 0

  const brecha = official && rate.kind !== "oficial" ? ((rate.sell - official) / official) * 100 : null

  return (
    <div className="rounded-[10px] border border-border bg-card p-4">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className={cn("text-sm font-semibold", KIND_STYLES[rate.kind] ?? "text-text-primary")}>{rate.label}</span>
          </div>
          <span className="text-[11px] text-text-tertiary">{rate.source}</span>
        </div>
        {brecha !== null && (
          <span className="rounded-sm bg-[var(--bg-tertiary)] px-2 py-0.5 font-mono text-[11px] text-text-secondary">
            brecha {brecha >= 0 ? "+" : ""}{brecha.toFixed(1)}%
          </span>
        )}
      </div>

      <div className="mt-3 flex items-end justify-between gap-2">
        <div>
          <div className="font-mono text-2xl font-semibold text-text-primary tabular">{fmtNum(rate.sell)}</div>
          {rate.buy !== undefined && (
            <div className="font-mono text-xs text-text-tertiary">compra {fmtNum(rate.buy)}</div>
          )}
          {rate.note && <div className="mt-0.5 text-[11px] text-text-tertiary">{rate.note}</div>}
        </div>
        <Sparkline data={series} width={84} height={32} color="var(--brand-teal)" fill />
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2 border-t border-border pt-3">
        <Trend label="24h" pct={d1} />
        <Trend label="7d" pct={d7} />
        <Trend label="30d" pct={d30} />
      </div>
    </div>
  )
}
