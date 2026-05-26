import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** $1,234.56 */
export function fmtUSD(n: number | undefined | null, decimals = 2): string {
  if (n === undefined || n === null || Number.isNaN(n)) return "—"
  return n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}

/** 1,234.56 (no symbol) */
export function fmtNum(n: number | undefined | null, decimals = 2): string {
  if (n === undefined || n === null || Number.isNaN(n)) return "—"
  return n.toLocaleString("es-AR", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}

/** +2.34% / -1.10% with explicit sign */
export function fmtPct(n: number | undefined | null, decimals = 2): string {
  if (n === undefined || n === null || Number.isNaN(n)) return "—"
  const sign = n > 0 ? "+" : ""
  return `${sign}${n.toFixed(decimals)}%`
}

export function fmtSignedUSD(n: number | undefined | null, decimals = 2): string {
  if (n === undefined || n === null || Number.isNaN(n)) return "—"
  const sign = n > 0 ? "+" : n < 0 ? "-" : ""
  return `${sign}${fmtUSD(Math.abs(n), decimals)}`
}

export function fmtCompact(n: number | undefined | null): string {
  if (n === undefined || n === null || Number.isNaN(n)) return "—"
  return n.toLocaleString("en-US", { notation: "compact", maximumFractionDigits: 2 })
}

/** Tone helper: returns a tailwind text-* class based on sign */
export function toneClass(n: number | undefined | null): string {
  if (n === undefined || n === null || n === 0) return "text-text-secondary"
  return n > 0 ? "text-positive" : "text-negative"
}

/** Deterministic seeded RNG (mulberry32) — stable demo data across renders */
export function seeded(seedStr: string): () => number {
  let h = 1779033703 ^ seedStr.length
  for (let i = 0; i < seedStr.length; i++) {
    h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353)
    h = (h << 13) | (h >>> 19)
  }
  let a = h >>> 0
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
