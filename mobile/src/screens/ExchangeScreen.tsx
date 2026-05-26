import React, { useMemo, useState } from "react"
import { ScrollView, View, StyleSheet, Pressable, useWindowDimensions, ActivityIndicator } from "react-native"
import { Feather } from "@expo/vector-icons"
import { ScreenHeader } from "@/components/ScreenHeader"
import { Card, CardHeader, Txt, Pill, Field } from "@/ui"
import { Sparkline, LineArea } from "@/charts"
import { useExchangeRates } from "@/hooks/useExchangeRates"
import { buildRateHistory } from "@/lib/exchange-rates"
import type { CountryCode, CountryRates, RateSource } from "@/types"
import { colors, space, alpha, tone } from "@/theme/theme"
import { fmtNum } from "@/lib/utils"

const ORDER: CountryCode[] = ["BO", "AR", "CO", "MX", "BR", "PE"]
const FLAGS: Record<CountryCode, string> = { BO: "🇧🇴", AR: "🇦🇷", CO: "🇨🇴", MX: "🇲🇽", BR: "🇧🇷", PE: "🇵🇪" }
const LINE_COLORS = ["#00D4A8", "#3B82F6", "#F59E0B", "#A855F7", "#EF4444"]

export function ExchangeScreen() {
  const { data, isLoading } = useExchangeRates()
  const [code, setCode] = useState<CountryCode>("BO")
  const { width } = useWindowDimensions()
  const frameW = Math.min(width, 414)
  const chartW = frameW - space(4) * 2 - space(5) * 2

  const country = data?.countries[code]

  return (
    <View style={{ flex: 1 }}>
      <ScreenHeader title="Tipo de cambio" subtitle="Multi-fuente · oficial y paralelo P2P" />

      <View style={styles.tabs}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space(2), paddingHorizontal: space(4) }}>
          {ORDER.map((c) => {
            const active = c === code
            return (
              <Pressable key={c} onPress={() => setCode(c)} style={[styles.tab, active && styles.tabActive]}>
                <Txt style={{ fontSize: 15 }}>{FLAGS[c]}</Txt>
                <Txt weight="medium" color={active ? colors.teal : colors.textSecondary} style={{ fontSize: 13, marginLeft: 6 }}>
                  {data?.countries[c].name ?? c}
                </Txt>
              </Pressable>
            )
          })}
        </ScrollView>
      </View>

      {isLoading || !country ? (
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <ActivityIndicator color={colors.teal} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scroll}>
          <Brecha country={country} />
          {country.rates.map((r) => (
            <RateCard key={r.kind} rate={r} official={country.official} currency={country.currency} />
          ))}
          <Recommendation country={country} />
          <Simulator country={country} />
          <History country={country} chartW={chartW} />
          <View style={{ height: space(4) }} />
        </ScrollView>
      )}
    </View>
  )
}

function Brecha({ country }: { country: CountryRates }) {
  if (!country.official || !country.parallel || country.parallel === country.official) return null
  const brecha = ((country.parallel - country.official) / country.official) * 100
  return (
    <Card style={{ padding: space(4) }}>
      <Txt color={colors.textTertiary} style={{ fontSize: 11 }}>Brecha cambiaria (oficial vs paralelo)</Txt>
      <Txt mono weight="semibold" color={brecha > 20 ? colors.warning : colors.text} style={{ fontSize: 26, marginTop: 2 }}>+{brecha.toFixed(1)}%</Txt>
      <Txt color={colors.textSecondary} style={{ fontSize: 12, marginTop: 4 }}>
        Oficial <Txt mono style={{ fontSize: 12 }}>{fmtNum(country.official)}</Txt> · Paralelo <Txt mono color={colors.teal} style={{ fontSize: 12 }}>{fmtNum(country.parallel)}</Txt> {country.currency}
      </Txt>
    </Card>
  )
}

function RateCard({ rate, official, currency }: { rate: RateSource; official?: number; currency: string }) {
  const hist = useMemo(() => buildRateHistory(rate.sell, currency + rate.kind), [rate.sell, rate.kind, currency])
  const series = hist.map((h) => h.value)
  const d30 = series.length > 1 ? (series[series.length - 1] / series[0] - 1) * 100 : 0
  const brecha = official && rate.kind !== "oficial" ? ((rate.sell - official) / official) * 100 : null
  return (
    <Card style={{ padding: space(4) }}>
      <View style={[styles.rowCenter, { justifyContent: "space-between" }]}>
        <View>
          <Txt weight="semibold" color={rate.kind === "oficial" ? colors.textSecondary : colors.teal} style={{ fontSize: 14 }}>{rate.label}</Txt>
          <Txt color={colors.textTertiary} style={{ fontSize: 11 }}>{rate.source}</Txt>
        </View>
        {brecha !== null ? <Pill label={`brecha +${brecha.toFixed(1)}%`} color={colors.textSecondary} bg={colors.bgTertiary} /> : null}
      </View>
      <View style={[styles.rowCenter, { justifyContent: "space-between", marginTop: space(3) }]}>
        <View>
          <Txt mono weight="semibold" style={{ fontSize: 24 }}>{fmtNum(rate.sell)}</Txt>
          {rate.buy !== undefined ? <Txt mono color={colors.textTertiary} style={{ fontSize: 11 }}>compra {fmtNum(rate.buy)}</Txt> : null}
          {rate.note ? <Txt color={colors.textTertiary} style={{ fontSize: 10, marginTop: 2 }}>{rate.note}</Txt> : null}
        </View>
        <View style={{ alignItems: "flex-end" }}>
          <Sparkline data={series} width={84} height={32} color={colors.teal} fill />
          <Txt mono color={tone(d30)} style={{ fontSize: 11, marginTop: 2 }}>30d {d30 >= 0 ? "+" : ""}{d30.toFixed(1)}%</Txt>
        </View>
      </View>
    </Card>
  )
}

function Recommendation({ country }: { country: CountryRates }) {
  const target = country.rates.find((r) => r.kind !== "oficial") ?? country.rates[0]
  if (!target) return null
  const hist = buildRateHistory(target.sell, country.currency + target.kind)
  const vals = hist.map((h) => h.value)
  const max = Math.max(...vals); const min = Math.min(...vals); const cur = vals[vals.length - 1]
  const pos = max === min ? 1 : (cur - min) / (max - min)
  let text: string; let color: string; let icon: keyof typeof Feather.glyphMap
  if (pos >= 0.8) { text = `El ${target.label.toLowerCase()} está cerca de su nivel más alto de los últimos 30 días. Buen momento para retirar a ${country.currency}.`; color = colors.teal; icon = "trending-up" }
  else if (pos <= 0.3) { text = `El ${target.label.toLowerCase()} está en la parte baja del rango de 30 días. Si podés esperar, conviene aguardar mejor cotización.`; color = colors.warning; icon = "clock" }
  else { text = `El ${target.label.toLowerCase()} está en zona media de su rango de 30 días. No hay señal clara para acelerar o postergar.`; color = colors.info; icon = "info" }
  return (
    <Card style={{ padding: space(4), flexDirection: "row", gap: space(3), borderColor: alpha(color, 0.3) }}>
      <View style={{ width: 36, height: 36, borderRadius: 8, backgroundColor: alpha(color, 0.12), alignItems: "center", justifyContent: "center" }}>
        <Feather name={icon} size={16} color={color} />
      </View>
      <View style={{ flex: 1 }}>
        <Txt weight="semibold" style={{ fontSize: 13 }}>Recomendación inteligente</Txt>
        <Txt color={colors.textSecondary} style={{ fontSize: 13, marginTop: 4, lineHeight: 19 }}>{text}</Txt>
      </View>
    </Card>
  )
}

function Simulator({ country }: { country: CountryRates }) {
  const [amount, setAmount] = useState("1000")
  const usd = parseFloat(amount) || 0
  const rows = useMemo(() => {
    const computed = country.rates.map((r) => ({ label: r.label, rate: r.sell, receives: usd * r.sell }))
    const best = Math.max(...computed.map((c) => c.receives), 0)
    return computed.map((c) => ({ ...c, diff: c.receives - best, best: c.receives === best && best > 0 })).sort((a, b) => b.receives - a.receives)
  }, [country, usd])
  return (
    <Card>
      <CardHeader title="Simulador de retiro" subtitle="Cuánto recibís en cada tasa" />
      <View style={{ padding: space(4) }}>
        <Txt color={colors.textSecondary} style={{ fontSize: 12, marginBottom: space(2) }}>Monto a retirar (USD)</Txt>
        <Field keyboardType="numeric" value={amount} onChangeText={setAmount} />
        <View style={{ marginTop: space(3), gap: space(2) }}>
          {rows.map((r) => (
            <View key={r.label} style={[styles.rowCenter, { justifyContent: "space-between", paddingVertical: space(2), borderBottomWidth: 1, borderBottomColor: alpha(colors.border, 0.6) }, r.best && { backgroundColor: alpha(colors.teal, 0.06), borderRadius: 6, paddingHorizontal: space(2) }]}>
              <View>
                <Txt style={{ fontSize: 13 }}>{r.label}</Txt>
                <Txt color={colors.textTertiary} style={{ fontSize: 10 }}>@ {fmtNum(r.rate)}</Txt>
              </View>
              <View style={{ alignItems: "flex-end" }}>
                <Txt mono weight="semibold" style={{ fontSize: 14 }}>{fmtNum(r.receives, 0)} {country.currency}</Txt>
                {r.best ? <Txt color={colors.teal} weight="medium" style={{ fontSize: 11 }}>✓ Mejor</Txt> : <Txt mono color={colors.negative} style={{ fontSize: 11 }}>{fmtNum(r.diff, 0)}</Txt>}
              </View>
            </View>
          ))}
        </View>
      </View>
    </Card>
  )
}

function History({ country, chartW }: { country: CountryRates; chartW: number }) {
  const series = country.rates.map((r, i) => ({
    label: r.label,
    color: LINE_COLORS[i % LINE_COLORS.length],
    data: buildRateHistory(r.sell, country.currency + r.kind).map((h) => h.value),
  }))
  return (
    <Card>
      <CardHeader title="Histórico 30 días" subtitle={`${country.name} · evolución por tasa`} />
      <View style={{ padding: space(4) }}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space(3), marginBottom: space(2) }}>
          {series.map((s) => (
            <View key={s.label} style={styles.rowCenter}>
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: s.color, marginRight: 5 }} />
              <Txt color={colors.textSecondary} style={{ fontSize: 11 }}>{s.label}</Txt>
            </View>
          ))}
        </View>
        <LineArea width={chartW} height={180} series={series.map((s) => ({ data: s.data, color: s.color }))} />
      </View>
    </Card>
  )
}

const styles = StyleSheet.create({
  scroll: { padding: space(4), gap: space(4) },
  rowCenter: { flexDirection: "row", alignItems: "center" },
  tabs: { paddingVertical: space(2), borderBottomWidth: 1, borderBottomColor: colors.border, backgroundColor: colors.bg },
  tab: { flexDirection: "row", alignItems: "center", paddingHorizontal: space(3), paddingVertical: space(1.5), borderRadius: 6 },
  tabActive: { backgroundColor: alpha(colors.teal, 0.15) },
})
