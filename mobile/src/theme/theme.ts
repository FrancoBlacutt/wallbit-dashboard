// Identidad visual Wallbit como constantes JS (paridad con la web).

export const colors = {
  bg: "#0A0A0B",
  bgSecondary: "#131316",
  card: "#131316",
  bgTertiary: "#1C1C20",
  border: "#26262C",
  borderEmphasis: "#3A3A42",

  text: "#F5F5F7",
  textSecondary: "#A0A0A8",
  textTertiary: "#6B6B73",

  teal: "#00D4A8",
  tealHover: "#00B894",
  tealDark: "#06241d",

  positive: "#22C55E",
  negative: "#EF4444",
  warning: "#F59E0B",
  info: "#3B82F6",
  purple: "#A855F7",
}

export const radius = {
  sm: 4,
  md: 6,
  lg: 10,
  xl: 14,
  pill: 999,
}

export const space = (n: number) => n * 4

export const fonts = {
  sans: "Inter_400Regular",
  sansMedium: "Inter_500Medium",
  sansSemibold: "Inter_600SemiBold",
  sansBold: "Inter_700Bold",
  mono: "JetBrainsMono_400Regular",
  monoMedium: "JetBrainsMono_500Medium",
  monoSemibold: "JetBrainsMono_600SemiBold",
}

/** Color por tono numérico (ganancia/pérdida). */
export function tone(n: number | undefined | null): string {
  if (n === undefined || n === null || n === 0) return colors.textSecondary
  return n > 0 ? colors.positive : colors.negative
}

/** Color "alpha" rápido para fondos translúcidos sobre dark. */
export function alpha(hex: string, a: number): string {
  const h = hex.replace("#", "")
  const r = parseInt(h.slice(0, 2), 16)
  const g = parseInt(h.slice(2, 4), 16)
  const b = parseInt(h.slice(4, 6), 16)
  return `rgba(${r},${g},${b},${a})`
}
