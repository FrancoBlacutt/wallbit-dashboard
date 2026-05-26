"use client"

import { ResponsiveContainer, Treemap } from "recharts"
import type { Holding } from "@/lib/portfolio"
import { Card } from "@/components/ui/card"

/** Map a day-change % to a TradingView-style heat color. */
function heatColor(pct: number): string {
  const clamp = Math.max(-3, Math.min(3, pct)) / 3 // -1..1
  if (clamp >= 0) {
    // green ramp: light → strong
    const t = clamp
    const r = Math.round(34 + (1 - t) * 20)
    const g = Math.round(120 + t * 80)
    const b = Math.round(80 + (1 - t) * 10)
    return `rgb(${r},${g},${b})`
  }
  const t = -clamp
  const r = Math.round(160 + t * 80)
  const g = Math.round(60 * (1 - t) + 30)
  const b = Math.round(60 * (1 - t) + 40)
  return `rgb(${r},${g},${b})`
}

interface CellProps {
  x?: number
  y?: number
  width?: number
  height?: number
  name?: string
  change?: number
  price?: number
}

function Cell(props: CellProps) {
  const { x = 0, y = 0, width = 0, height = 0, name, change = 0, price = 0 } = props
  if (width <= 0 || height <= 0) return null
  const showText = width > 54 && height > 34
  const showDetail = width > 70 && height > 52
  return (
    <g>
      <rect
        x={x + 1}
        y={y + 1}
        width={Math.max(0, width - 2)}
        height={Math.max(0, height - 2)}
        rx={4}
        fill={heatColor(change)}
        stroke="#0A0A0B"
        strokeWidth={1}
      />
      {showText && (
        <>
          <text x={x + 8} y={y + 19} fill="#fff" fontSize={13} fontWeight={600} fontFamily="var(--font-jetbrains)">
            {name}
          </text>
          <text x={x + 8} y={y + 34} fill="rgba(255,255,255,0.92)" fontSize={11} fontFamily="var(--font-jetbrains)">
            {change >= 0 ? "+" : ""}
            {change.toFixed(2)}%
          </text>
          {showDetail && (
            <text x={x + 8} y={y + 49} fill="rgba(255,255,255,0.72)" fontSize={10} fontFamily="var(--font-jetbrains)">
              ${price.toFixed(2)}
            </text>
          )}
        </>
      )}
    </g>
  )
}

export function Heatmap({ holdings }: { holdings: Holding[] }) {
  const data = holdings.map((h) => ({
    name: h.symbol,
    size: h.marketValue,
    change: h.dayChangePct,
    price: h.price,
  }))

  return (
    <Card className="gap-0 overflow-hidden p-0">
      <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
        <div>
          <h2 className="text-sm font-semibold text-text-primary">Mapa de calor del portafolio</h2>
          <p className="text-xs text-text-tertiary">Tamaño = peso · Color = variación del día</p>
        </div>
        <div className="hidden items-center gap-3 text-[10px] text-text-tertiary sm:flex">
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: heatColor(-3) }} /> -3%
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: heatColor(0) }} /> 0%
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: heatColor(3) }} /> +3%
          </span>
        </div>
      </div>
      <div className="h-[260px] w-full p-2">
        <ResponsiveContainer width="100%" height="100%">
          <Treemap
            data={data}
            dataKey="size"
            stroke="#0A0A0B"
            isAnimationActive={false}
            content={<Cell />}
          />
        </ResponsiveContainer>
      </div>
    </Card>
  )
}
