import React from "react"
import { View } from "react-native"
import Svg, { Circle, G, Path, Polyline, Rect, Line as SvgLine, Text as SvgText } from "react-native-svg"
import { colors, fonts } from "@/theme/theme"

/* ── Sparkline ── */
export function Sparkline({ data, width = 88, height = 28, color, fill }: { data: number[]; width?: number; height?: number; color?: string; fill?: boolean }) {
  if (!data || data.length < 2) return <View style={{ width, height }} />
  const min = Math.min(...data)
  const max = Math.max(...data)
  const range = max - min || 1
  const stepX = width / (data.length - 1)
  const pts = data.map((v, i) => `${(i * stepX).toFixed(1)},${(height - ((v - min) / range) * (height - 2) - 1).toFixed(1)}`)
  const up = data[data.length - 1] >= data[0]
  const stroke = color ?? (up ? colors.positive : colors.negative)
  return (
    <Svg width={width} height={height}>
      {fill ? <Path d={`M${pts.join(" L")} L${width},${height} L0,${height} Z`} fill={stroke} opacity={0.08} /> : null}
      <Polyline points={pts.join(" ")} fill="none" stroke={stroke} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
    </Svg>
  )
}

/* ── Gauge (semicircular) ── */
export function Gauge({ value, size = 160, color = colors.teal, thickness = 12 }: { value: number; size?: number; color?: string; thickness?: number }) {
  const v = Math.max(0, Math.min(1, value))
  const r = (size - thickness) / 2
  const cx = size / 2
  const cy = size / 2
  const polar = (frac: number) => {
    const angle = Math.PI - frac * Math.PI
    return [cx + r * Math.cos(angle), cy - r * Math.sin(angle)] as const
  }
  const [sx, sy] = polar(0)
  const [ex, ey] = polar(1)
  const [vx, vy] = polar(v)
  const track = `M ${sx} ${sy} A ${r} ${r} 0 0 1 ${ex} ${ey}`
  const prog = `M ${sx} ${sy} A ${r} ${r} 0 0 1 ${vx} ${vy}`
  return (
    <Svg width={size} height={size / 2 + thickness}>
      <Path d={track} fill="none" stroke={colors.bgTertiary} strokeWidth={thickness} strokeLinecap="round" />
      <Path d={prog} fill="none" stroke={color} strokeWidth={thickness} strokeLinecap="round" />
    </Svg>
  )
}

/* ── LineArea (1 o 2 series) ── */
export interface LineSeries {
  data: number[]
  color: string
  dashed?: boolean
  fill?: boolean
}
export function LineArea({ series, width, height = 200 }: { series: LineSeries[]; width: number; height?: number }) {
  const all = series.flatMap((s) => s.data)
  if (all.length === 0) return <View style={{ width, height }} />
  const min = Math.min(...all)
  const max = Math.max(...all)
  const range = max - min || 1
  const pad = 6
  const w = width - pad * 2
  const h = height - pad * 2
  const toPts = (data: number[]) =>
    data.map((v, i) => `${(pad + (i / (data.length - 1)) * w).toFixed(1)},${(pad + h - ((v - min) / range) * h).toFixed(1)}`)
  return (
    <Svg width={width} height={height}>
      {[0.25, 0.5, 0.75].map((g) => (
        <SvgLine key={g} x1={pad} y1={pad + h * g} x2={pad + w} y2={pad + h * g} stroke={colors.border} strokeWidth={0.5} />
      ))}
      {series.map((s, i) => {
        const pts = toPts(s.data)
        return (
          <G key={i}>
            {s.fill ? <Path d={`M${pts.join(" L")} L${pad + w},${pad + h} L${pad},${pad + h} Z`} fill={s.color} opacity={0.12} /> : null}
            <Polyline
              points={pts.join(" ")}
              fill="none"
              stroke={s.color}
              strokeWidth={2}
              strokeDasharray={s.dashed ? "4 3" : undefined}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          </G>
        )
      })}
    </Svg>
  )
}

/* ── Donut ── */
export interface DonutSlice {
  value: number
  color: string
}
export function Donut({ data, size = 140, thickness = 22, center }: { data: DonutSlice[]; size?: number; thickness?: number; center?: React.ReactNode }) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1
  const r = (size - thickness) / 2
  const cx = size / 2
  const cy = size / 2
  const circ = 2 * Math.PI * r
  let offset = 0
  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <Svg width={size} height={size} style={{ position: "absolute" }}>
        <G rotation={-90} origin={`${cx}, ${cy}`}>
          {data.map((d, i) => {
            const frac = d.value / total
            const dash = frac * circ
            const el = (
              <Circle
                key={i}
                cx={cx}
                cy={cy}
                r={r}
                fill="none"
                stroke={d.color}
                strokeWidth={thickness}
                strokeDasharray={`${dash} ${circ - dash}`}
                strokeDashoffset={-offset}
              />
            )
            offset += dash
            return el
          })}
        </G>
      </Svg>
      {center}
    </View>
  )
}

/* ── Treemap (slice-and-dice simple, ordenado por tamaño) ── */
export interface TreeCell {
  label: string
  size: number
  color: string
  sub?: string
  sub2?: string
}
export function Treemap({ cells, width, height = 240 }: { cells: TreeCell[]; width: number; height?: number }) {
  // layout slice-and-dice: filas proporcionales, alternando orientación
  const total = cells.reduce((s, c) => s + c.size, 0) || 1
  const rects: { x: number; y: number; w: number; h: number; c: TreeCell }[] = []
  // agrupar en filas para que se parezca a un treemap (squarify simplificado)
  const sorted = [...cells].sort((a, b) => b.size - a.size)
  let y = 0
  let i = 0
  const rowsTarget = Math.ceil(Math.sqrt(sorted.length))
  const perRow = Math.ceil(sorted.length / rowsTarget)
  while (i < sorted.length) {
    const row = sorted.slice(i, i + perRow)
    const rowSum = row.reduce((s, c) => s + c.size, 0)
    const rowH = (rowSum / total) * height
    let x = 0
    for (const c of row) {
      const w = (c.size / rowSum) * width
      rects.push({ x, y, w, h: rowH, c })
      x += w
    }
    y += rowH
    i += perRow
  }
  return (
    <Svg width={width} height={height}>
      {rects.map((r, idx) => {
        const showText = r.w > 50 && r.h > 30
        const showSub = r.w > 64 && r.h > 46
        return (
          <G key={idx}>
            <Rect x={r.x + 1} y={r.y + 1} width={Math.max(0, r.w - 2)} height={Math.max(0, r.h - 2)} rx={4} fill={r.c.color} />
            {showText ? (
              <SvgText x={r.x + 7} y={r.y + 17} fill="#fff" fontSize={12} fontFamily={fonts.monoSemibold}>{r.c.label}</SvgText>
            ) : null}
            {showText && r.c.sub ? (
              <SvgText x={r.x + 7} y={r.y + 31} fill="rgba(255,255,255,0.9)" fontSize={10} fontFamily={fonts.mono}>{r.c.sub}</SvgText>
            ) : null}
            {showSub && r.c.sub2 ? (
              <SvgText x={r.x + 7} y={r.y + 44} fill="rgba(255,255,255,0.7)" fontSize={9} fontFamily={fonts.mono}>{r.c.sub2}</SvgText>
            ) : null}
          </G>
        )
      })}
    </Svg>
  )
}

/** Color de heatmap por variación %. */
export function heatColor(pct: number): string {
  const clamp = Math.max(-3, Math.min(3, pct)) / 3
  if (clamp >= 0) {
    const t = clamp
    return `rgb(${Math.round(34 + (1 - t) * 20)},${Math.round(120 + t * 80)},${Math.round(80 + (1 - t) * 10)})`
  }
  const t = -clamp
  return `rgb(${Math.round(160 + t * 80)},${Math.round(60 * (1 - t) + 30)},${Math.round(60 * (1 - t) + 40)})`
}
