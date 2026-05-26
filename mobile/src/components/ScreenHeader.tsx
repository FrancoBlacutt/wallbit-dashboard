import React, { useEffect, useState } from "react"
import { View, StyleSheet } from "react-native"
import { getMarketStatus, type MarketStatus } from "@/lib/market"
import { Txt } from "@/ui"
import { colors, space } from "@/theme/theme"

export function ScreenHeader({ title, subtitle, showMarket }: { title: string; subtitle?: string; showMarket?: boolean }) {
  const [status, setStatus] = useState<MarketStatus | null>(null)
  useEffect(() => {
    if (!showMarket) return
    const tick = () => setStatus(getMarketStatus())
    tick()
    const id = setInterval(tick, 30_000)
    return () => clearInterval(id)
  }, [showMarket])

  return (
    <View style={styles.header}>
      <View style={{ flex: 1 }}>
        <Txt weight="semibold" style={{ fontSize: 20 }}>{title}</Txt>
        {subtitle ? <Txt color={colors.textTertiary} style={{ fontSize: 12, marginTop: 2 }}>{subtitle}</Txt> : null}
      </View>
      {showMarket && status ? (
        <View style={styles.market}>
          <View style={[styles.dot, { backgroundColor: status.open ? colors.positive : colors.textTertiary }]} />
          <View>
            <Txt weight="medium" style={{ fontSize: 11 }}>{status.open ? "Abierto" : "Cerrado"}</Txt>
            <Txt mono color={colors.textTertiary} style={{ fontSize: 9 }}>{status.nyTime}</Txt>
          </View>
        </View>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: space(5),
    paddingVertical: space(4),
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.bg,
  },
  market: {
    flexDirection: "row",
    alignItems: "center",
    gap: space(2),
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 6,
    paddingHorizontal: space(2.5),
    paddingVertical: space(1.5),
    backgroundColor: colors.card,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
})
