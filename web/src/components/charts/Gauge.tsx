"use client"

interface GaugeProps {
  /** 0..1 fraction of the arc to fill */
  value: number
  size?: number
  /** color of the filled arc */
  color?: string
  trackColor?: string
  /** center label */
  label?: React.ReactNode
  thickness?: number
}

/** Semicircular gauge (180°). */
export function Gauge({
  value,
  size = 160,
  color = "var(--brand-teal)",
  trackColor = "var(--bg-tertiary)",
  label,
  thickness = 12,
}: GaugeProps) {
  const v = Math.max(0, Math.min(1, value))
  const r = (size - thickness) / 2
  const cx = size / 2
  const cy = size / 2
  const circumference = Math.PI * r // half circle

  const polar = (frac: number) => {
    const angle = Math.PI - frac * Math.PI // 180° → 0°
    return [cx + r * Math.cos(angle), cy - r * Math.sin(angle)] as const
  }
  const [sx, sy] = polar(0)
  const [ex, ey] = polar(1)
  const track = `M ${sx} ${sy} A ${r} ${r} 0 0 1 ${ex} ${ey}`

  return (
    <div className="relative" style={{ width: size, height: size / 2 + thickness }}>
      <svg width={size} height={size / 2 + thickness} viewBox={`0 0 ${size} ${size / 2 + thickness}`}>
        <path d={track} fill="none" stroke={trackColor} strokeWidth={thickness} strokeLinecap="round" />
        <path
          d={track}
          fill="none"
          stroke={color}
          strokeWidth={thickness}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - v)}
        />
      </svg>
      {label && (
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-center justify-end pb-0.5">
          {label}
        </div>
      )}
    </div>
  )
}
