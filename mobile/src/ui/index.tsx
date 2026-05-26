import React, { useState } from "react"
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TextProps,
  View,
  ViewProps,
} from "react-native"
import { Feather } from "@expo/vector-icons"
import { alpha, colors, fonts, radius, space } from "@/theme/theme"

/* ── Card ── */
export function Card({ style, ...props }: ViewProps) {
  return <View style={[styles.card, style]} {...props} />
}

export function CardHeader({ title, subtitle, right }: { title: string; subtitle?: string; right?: React.ReactNode }) {
  return (
    <View style={styles.cardHeader}>
      <View style={{ flex: 1 }}>
        <Txt weight="semibold" style={{ fontSize: 14 }}>{title}</Txt>
        {subtitle ? <Txt color={colors.textTertiary} style={{ fontSize: 12, marginTop: 2 }}>{subtitle}</Txt> : null}
      </View>
      {right}
    </View>
  )
}

/* ── Txt ── */
type TxtProps = TextProps & {
  weight?: "regular" | "medium" | "semibold" | "bold"
  mono?: boolean
  color?: string
}
export function Txt({ weight = "regular", mono, color = colors.text, style, ...props }: TxtProps) {
  const family = mono
    ? weight === "semibold" ? fonts.monoSemibold : weight === "medium" ? fonts.monoMedium : fonts.mono
    : weight === "bold" ? fonts.sansBold : weight === "semibold" ? fonts.sansSemibold : weight === "medium" ? fonts.sansMedium : fonts.sans
  return <Text style={[{ fontFamily: family, color }, style]} {...props} />
}

/* ── Pill / Badge ── */
export function Pill({ label, color = colors.textSecondary, bg, icon }: { label: string; color?: string; bg?: string; icon?: keyof typeof Feather.glyphMap }) {
  return (
    <View style={[styles.pill, { backgroundColor: bg ?? alpha(color, 0.12) }]}>
      {icon ? <Feather name={icon} size={11} color={color} style={{ marginRight: 3 }} /> : null}
      <Txt mono weight="medium" color={color} style={{ fontSize: 11 }}>{label}</Txt>
    </View>
  )
}

/* ── Button ── */
export function Button({
  title,
  onPress,
  variant = "primary",
  icon,
  style,
}: {
  title: string
  onPress?: () => void
  variant?: "primary" | "ghost" | "outline"
  icon?: keyof typeof Feather.glyphMap
  style?: ViewProps["style"]
}) {
  const bg = variant === "primary" ? colors.teal : variant === "outline" ? "transparent" : "transparent"
  const fg = variant === "primary" ? colors.tealDark : colors.textSecondary
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg, opacity: pressed ? 0.85 : 1, borderWidth: variant === "outline" ? 1 : 0, borderColor: colors.border },
        style,
      ]}
    >
      {icon ? <Feather name={icon} size={15} color={fg} style={{ marginRight: 6 }} /> : null}
      <Txt weight="semibold" color={fg} style={{ fontSize: 13 }}>{title}</Txt>
    </Pressable>
  )
}

/* ── Field (TextInput) ── */
export function Field({ style, ...props }: TextInputProps) {
  return (
    <TextInput
      placeholderTextColor={colors.textTertiary}
      style={[styles.field, style]}
      {...props}
    />
  )
}

/* ── Segmented control / tabs ── */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  scroll,
}: {
  options: { value: T; label: string }[]
  value: T
  onChange: (v: T) => void
  scroll?: boolean
}) {
  const inner = options.map((o) => {
    const active = o.value === value
    return (
      <Pressable key={o.value} onPress={() => onChange(o.value)} style={[styles.segItem, active && styles.segItemActive]}>
        <Txt weight="medium" color={active ? colors.teal : colors.textSecondary} style={{ fontSize: 12 }}>{o.label}</Txt>
      </Pressable>
    )
  })
  if (scroll) {
    return <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.segRow}>{inner}</ScrollView>
  }
  return <View style={styles.segRow}>{inner}</View>
}

/* ── InfoChip (reemplaza tooltip: tap → modal con explicación) ── */
export function InfoChip({ text }: { text: string }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Pressable onPress={() => setOpen(true)} hitSlop={8}>
        <Feather name="info" size={13} color={colors.textTertiary} />
      </Pressable>
      <Sheet open={open} onClose={() => setOpen(false)} title="¿Qué significa?">
        <Txt color={colors.textSecondary} style={{ fontSize: 14, lineHeight: 21 }}>{text}</Txt>
      </Sheet>
    </>
  )
}

/* ── Sheet (bottom sheet modal, reemplaza Dialog) ── */
export function Sheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean
  onClose: () => void
  title?: string
  children: React.ReactNode
}) {
  return (
    <Modal visible={open} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.sheetBackdrop} onPress={onClose} />
      <View style={styles.sheet}>
        <View style={styles.sheetHandle} />
        {title ? (
          <View style={styles.sheetHeader}>
            <Txt weight="semibold" style={{ fontSize: 16 }}>{title}</Txt>
            <Pressable onPress={onClose} hitSlop={8}>
              <Feather name="x" size={20} color={colors.textSecondary} />
            </Pressable>
          </View>
        ) : null}
        <ScrollView contentContainerStyle={{ paddingBottom: space(6) }}>{children}</ScrollView>
      </View>
    </Modal>
  )
}

/* ── TickerLogo (monograma) ── */
const TICKER_BG: Record<string, string> = {
  AAPL: "#A2AAAD", MSFT: "#00A4EF", NVDA: "#76B900", GOOGL: "#4285F4", AMZN: "#FF9900",
  TSLA: "#E82127", JPM: "#117ACA", V: "#1A1F71", JNJ: "#D51900", UNH: "#002677",
  XOM: "#ED1C2E", CAT: "#FFCD11", AMD: "#ED1C24", INTC: "#0071C5", META: "#0866FF",
  PYPL: "#003087", SBUX: "#00704A", NKE: "#111111", CRM: "#00A1E0", NFLX: "#E50914",
  VOO: "#8B1A1A", QQQ: "#00b5e2", VTI: "#96151D", VXUS: "#5B8DEF", SCHD: "#0A4DA1", BND: "#7A7A7A",
}
export function TickerLogo({ symbol, size = 32 }: { symbol: string; size?: number }) {
  const bg = TICKER_BG[symbol] ?? colors.borderEmphasis
  return (
    <View style={{ width: size, height: size, borderRadius: radius.md, backgroundColor: bg, alignItems: "center", justifyContent: "center" }}>
      <Txt mono weight="semibold" color="#fff" style={{ fontSize: size * 0.34 }}>{symbol.slice(0, 2)}</Txt>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: space(5),
    paddingVertical: space(3.5),
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: space(2),
    paddingVertical: space(1),
    borderRadius: radius.sm,
    alignSelf: "flex-start",
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: space(4),
    paddingVertical: space(2.5),
    borderRadius: radius.md,
  },
  field: {
    backgroundColor: colors.bgTertiary,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: space(3),
    paddingVertical: space(2.5),
    color: colors.text,
    fontFamily: fonts.mono,
    fontSize: 15,
  },
  segRow: {
    flexDirection: "row",
    gap: space(1),
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 3,
  },
  segItem: {
    paddingHorizontal: space(3),
    paddingVertical: space(1.5),
    borderRadius: radius.sm,
  },
  segItemActive: {
    backgroundColor: alpha(colors.teal, 0.15),
  },
  sheetBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
  },
  sheet: {
    backgroundColor: colors.card,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: space(5),
    paddingBottom: space(4),
    maxHeight: "85%",
  },
  sheetHandle: {
    alignSelf: "center",
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.borderEmphasis,
    marginTop: space(2),
    marginBottom: space(3),
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: space(4),
  },
})
