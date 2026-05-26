"use client"

interface SparklineProps {
  data: number[]
  width?: number
  height?: number
  className?: string
  /** override stroke; defaults to green/red based on trend */
  color?: string
  fill?: boolean
}

export function Sparkline({ data, width = 88, height = 28, color, fill = false }: SparklineProps) {
  if (!data || data.length < 2) {
    return <div style={{ width, height }} />
  }
  const min = Math.min(...data)
  const max = Math.max(...data)
  const range = max - min || 1
  const stepX = width / (data.length - 1)

  const points = data.map((v, i) => {
    const x = i * stepX
    const y = height - ((v - min) / range) * (height - 2) - 1
    return [x, y] as const
  })

  const path = points.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ")
  const up = data[data.length - 1] >= data[0]
  const stroke = color ?? (up ? "var(--positive)" : "var(--negative)")
  const areaPath = `${path} L${width},${height} L0,${height} Z`

  return (
    <svg width={width} height={height} className="overflow-visible">
      {fill && <path d={areaPath} fill={stroke} opacity={0.08} />}
      <path d={path} fill="none" stroke={stroke} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
