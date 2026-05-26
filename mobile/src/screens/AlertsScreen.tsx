import React, { useMemo, useState } from "react"
import { ScrollView, View, StyleSheet, Pressable, useWindowDimensions } from "react-native"
import { Feather } from "@expo/vector-icons"
import { ScreenHeader } from "@/components/ScreenHeader"
import { Card, CardHeader, Txt, Pill, Button, Field, Segmented, Sheet, TickerLogo } from "@/ui"
import { Gauge, LineArea, Sparkline } from "@/charts"
import { getFearGreed, getOpportunities, getWatchlist, SPY_TOP, type Opportunity } from "@/lib/market"
import { createAlert } from "@/lib/alerts"
import { useAlerts } from "@/hooks/useAlerts"
import type { Alert, AlertChannel, AlertType } from "@/types"
import { colors, space, alpha, tone } from "@/theme/theme"
import { fmtUSD, fmtPct } from "@/lib/utils"

function fngColor(v: number) {
  if (v < 25) return colors.negative
  if (v < 45) return colors.warning
  if (v < 55) return colors.textSecondary
  if (v < 75) return colors.positive
  return colors.teal
}

export function AlertsScreen() {
  const fng = useMemo(() => getFearGreed(), [])
  const watch = useMemo(() => getWatchlist(), [])
  const ops = useMemo(() => getOpportunities(), [])
  const { width } = useWindowDimensions()
  const frameW = Math.min(width, 414)
  const chartW = frameW - space(4) * 2 - space(5) * 2
  const { alerts, toggleAlert, removeAlert } = useAlerts()
  const [createOpen, setCreateOpen] = useState(false)
  const [prefill, setPrefill] = useState<string | undefined>()

  const openCreate = (symbol?: string) => { setPrefill(symbol); setCreateOpen(true) }

  return (
    <View style={{ flex: 1 }}>
      <ScreenHeader title="Oportunidades" subtitle="Sentiment, watchlist y alertas" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={{ alignItems: "flex-end" }}>
          <Button title="Nueva alerta" icon="plus" onPress={() => openCreate()} />
        </View>

        {/* Fear & Greed */}
        <Card>
          <CardHeader title="Sentiment de mercado" subtitle="Fear & Greed Index" />
          <View style={{ alignItems: "center", paddingTop: space(4) }}>
            <Gauge value={fng.value / 100} size={200} color={fngColor(fng.value)} />
            <View style={{ alignItems: "center", marginTop: -space(8) }}>
              <Txt mono weight="semibold" color={fngColor(fng.value)} style={{ fontSize: 36 }}>{fng.value}</Txt>
              <Txt weight="medium" color={fngColor(fng.value)} style={{ fontSize: 14 }}>{fng.levelEs}</Txt>
            </View>
          </View>
          <View style={{ paddingHorizontal: space(4), paddingTop: space(2) }}>
            <Txt color={colors.textTertiary} style={{ fontSize: 11, marginBottom: 4 }}>Histórico 30 días</Txt>
            <LineArea width={chartW} height={90} series={[{ data: fng.history.map((h) => h.value), color: fngColor(fng.value), fill: true }]} />
          </View>
          <View style={styles.quote}>
            <Feather name="message-circle" size={14} color={colors.teal} />
            <View style={{ flex: 1, marginLeft: space(2) }}>
              <Txt color={colors.textSecondary} style={{ fontSize: 12, lineHeight: 18, fontStyle: "italic" }}>
                "Tené miedo cuando los demás son codiciosos, y sé codicioso cuando los demás tienen miedo."
              </Txt>
              <Txt color={colors.textTertiary} style={{ fontSize: 11, marginTop: 3 }}>— Warren Buffett</Txt>
            </View>
          </View>
        </Card>

        {/* Watchlist */}
        <Card>
          <CardHeader title="Watchlist" subtitle="Tickers que seguís · noticias" />
          {watch.map((w, i) => {
            const highlight = w.news[0]?.important && Math.abs(w.dayChangePct) > 3
            return (
              <View key={w.symbol} style={[styles.watchRow, i < watch.length - 1 && styles.divider, highlight && { borderLeftWidth: 2, borderLeftColor: colors.teal, backgroundColor: alpha(colors.teal, 0.04) }]}>
                <TickerLogo symbol={w.symbol} size={32} />
                <View style={{ flex: 1, marginLeft: space(3) }}>
                  <View style={styles.rowCenter}>
                    <Txt mono weight="semibold" style={{ fontSize: 13 }}>{w.symbol}</Txt>
                    <Txt mono color={tone(w.dayChangePct)} style={{ fontSize: 11, marginLeft: 8 }}>{fmtPct(w.dayChangePct)}</Txt>
                  </View>
                  <Txt color={colors.textSecondary} style={{ fontSize: 11, marginTop: 2 }} numberOfLines={1}>{w.news[0]?.headline}</Txt>
                  <Txt color={colors.textTertiary} style={{ fontSize: 10, marginTop: 1 }}>{w.news[0]?.source}</Txt>
                </View>
                <View style={{ alignItems: "flex-end", gap: 4 }}>
                  <Sparkline data={w.spark7d} width={50} height={20} />
                  <Pressable onPress={() => openCreate(w.symbol)} style={styles.miniBtn}>
                    <Feather name="bell" size={11} color={colors.teal} />
                  </Pressable>
                </View>
              </View>
            )
          })}
        </Card>

        {/* Detector de oportunidades */}
        <OpportunityDetector ops={ops} onAlert={openCreate} />

        {/* Mis alertas */}
        <Card>
          <CardHeader title="Mis alertas" subtitle={`${alerts.length} configuradas`} />
          {alerts.length === 0 ? (
            <Txt color={colors.textTertiary} style={{ fontSize: 13, textAlign: "center", padding: space(6) }}>
              No tenés alertas. Creá una con "Nueva alerta".
            </Txt>
          ) : (
            alerts.map((a, i) => (
              <View key={a.id} style={[styles.alertRow, i < alerts.length - 1 && styles.divider]}>
                <View style={{ flex: 1 }}>
                  <Txt style={{ fontSize: 13 }}>{a.label}</Txt>
                  <View style={[styles.rowCenter, { marginTop: 3, gap: 6 }]}>
                    {a.triggered ? <Pill label="Disparada" color={colors.warning} /> : a.active ? <Pill label="Activa" color={colors.positive} /> : <Pill label="Pausada" color={colors.textTertiary} />}
                  </View>
                </View>
                <Pressable onPress={() => toggleAlert(a.id)} hitSlop={6} style={styles.iconBtn}>
                  <Feather name={a.active ? "pause" : "play"} size={14} color={colors.textSecondary} />
                </Pressable>
                <Pressable onPress={() => removeAlert(a.id)} hitSlop={6} style={styles.iconBtn}>
                  <Feather name="trash-2" size={14} color={colors.textTertiary} />
                </Pressable>
              </View>
            ))
          )}
        </Card>

        <View style={{ height: space(4) }} />
      </ScrollView>

      <CreateAlertSheet open={createOpen} onClose={() => setCreateOpen(false)} prefill={prefill} />
    </View>
  )
}

function OpportunityDetector({ ops, onAlert }: { ops: ReturnType<typeof getOpportunities>; onAlert: (s: string) => void }) {
  const [tab, setTab] = useState<"drops" | "near52High" | "earnings">("drops")
  const items: Opportunity[] = ops[tab]
  return (
    <Card>
      <CardHeader title="Detector de oportunidades" subtitle="Señales del mercado" />
      <View style={{ padding: space(3), borderBottomWidth: 1, borderBottomColor: colors.border }}>
        <Segmented
          scroll value={tab} onChange={setTab}
          options={[{ value: "drops", label: "Caídas" }, { value: "near52High", label: "Cerca de máximo" }, { value: "earnings", label: "Earnings" }]}
        />
      </View>
      {items.map((o, i) => (
        <View key={o.symbol} style={[styles.watchRow, i < items.length - 1 && styles.divider]}>
          <TickerLogo symbol={o.symbol} size={28} />
          <View style={{ flex: 1, marginLeft: space(3) }}>
            <Txt mono weight="semibold" style={{ fontSize: 13 }}>{o.symbol}</Txt>
            <Txt color={colors.textTertiary} style={{ fontSize: 11 }}>{o.context}</Txt>
          </View>
          <Txt mono color={o.metricTone === "positive" ? colors.positive : o.metricTone === "negative" ? colors.negative : colors.textSecondary} style={{ fontSize: 12, marginRight: space(2) }}>
            {o.metric}
          </Txt>
          <Pressable onPress={() => onAlert(o.symbol)} style={styles.miniBtn}><Feather name="search" size={12} color={colors.teal} /></Pressable>
        </View>
      ))}
    </Card>
  )
}

/* ── Crear alerta (Sheet) ── */
const TYPES: { type: AlertType; label: string; icon: keyof typeof Feather.glyphMap }[] = [
  { type: "price_target", label: "Precio objetivo", icon: "target" },
  { type: "price_change", label: "Variación %", icon: "activity" },
  { type: "volume", label: "Volumen", icon: "bar-chart-2" },
  { type: "earnings", label: "Earnings", icon: "calendar" },
  { type: "ma_cross", label: "Media móvil", icon: "git-merge" },
  { type: "drawdown", label: "Caída máx.", icon: "trending-down" },
]
function CreateAlertSheet({ open, onClose, prefill }: { open: boolean; onClose: () => void; prefill?: string }) {
  const addAlert = useAlerts().addAlert
  const [type, setType] = useState<AlertType>("price_target")
  const [symbol, setSymbol] = useState("")
  const [threshold, setThreshold] = useState("")
  const [direction, setDirection] = useState<"above" | "below">("above")
  const [channel, setChannel] = useState<AlertChannel>("inapp")

  React.useEffect(() => { if (open && prefill) setSymbol(prefill) }, [open, prefill])

  const suggestions = useMemo(() => {
    const q = symbol.trim().toUpperCase()
    if (!q) return []
    return SPY_TOP.filter((t) => t.symbol.includes(q)).slice(0, 4)
  }, [symbol])

  const preview = buildLabel(type, symbol || "—", direction, threshold || "X")

  const submit = () => {
    const a: Alert = createAlert({
      type, label: preview, channel, cooldownMinutes: 60,
      condition: { symbol: symbol || undefined, threshold: parseFloat(threshold) || 0, direction },
    })
    addAlert(a)
    setSymbol(""); setThreshold(""); setType("price_target")
    onClose()
  }

  return (
    <Sheet open={open} onClose={onClose} title="Nueva alerta">
      <Txt color={colors.textSecondary} style={{ fontSize: 12, marginBottom: space(2) }}>Tipo de alerta</Txt>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space(2) }}>
        {TYPES.map((t) => {
          const active = type === t.type
          return (
            <Pressable key={t.type} onPress={() => setType(t.type)} style={[styles.typeChip, active && styles.typeChipActive]}>
              <Feather name={t.icon} size={14} color={active ? colors.teal : colors.textTertiary} />
              <Txt color={active ? colors.teal : colors.textSecondary} style={{ fontSize: 11, marginTop: 3 }}>{t.label}</Txt>
            </Pressable>
          )
        })}
      </View>

      <Txt color={colors.textSecondary} style={{ fontSize: 12, marginTop: space(4), marginBottom: space(2) }}>Ticker</Txt>
      <Field value={symbol} onChangeText={setSymbol} placeholder="AAPL, NVDA…" autoCapitalize="characters" />
      {suggestions.length > 0 ? (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space(2), marginTop: space(2) }}>
          {suggestions.map((s) => (
            <Pressable key={s.symbol} onPress={() => setSymbol(s.symbol)} style={styles.assetChip}>
              <Txt mono style={{ fontSize: 12 }}>{s.symbol}</Txt>
            </Pressable>
          ))}
        </View>
      ) : null}

      {(type === "price_target") ? (
        <View style={{ flexDirection: "row", gap: space(2), marginTop: space(3) }}>
          {(["above", "below"] as const).map((d) => (
            <Pressable key={d} onPress={() => setDirection(d)} style={[styles.dirChip, direction === d && styles.typeChipActive]}>
              <Txt color={direction === d ? colors.teal : colors.textSecondary} style={{ fontSize: 12 }}>{d === "above" ? "Sube a" : "Baja a"}</Txt>
            </Pressable>
          ))}
        </View>
      ) : null}

      <Txt color={colors.textSecondary} style={{ fontSize: 12, marginTop: space(3), marginBottom: space(2) }}>
        {type === "price_target" ? "Precio objetivo ($)" : type === "price_change" ? "Variación (%)" : type === "drawdown" ? "Caída (%)" : type === "volume" ? "Múltiplo (×)" : "Valor"}
      </Txt>
      <Field keyboardType="numeric" value={threshold} onChangeText={setThreshold} placeholder="210" />

      <Txt color={colors.textSecondary} style={{ fontSize: 12, marginTop: space(3), marginBottom: space(2) }}>Canal</Txt>
      <View style={{ flexDirection: "row", gap: space(2) }}>
        {(["inapp", "email", "both"] as const).map((c) => (
          <Pressable key={c} onPress={() => setChannel(c)} style={[styles.dirChip, { flex: 1 }, channel === c && styles.typeChipActive]}>
            <Txt color={channel === c ? colors.teal : colors.textSecondary} style={{ fontSize: 12 }}>{c === "inapp" ? "InApp" : c === "email" ? "Email" : "Ambos"}</Txt>
          </Pressable>
        ))}
      </View>

      <View style={styles.previewBox}>
        <Txt color={colors.textTertiary} style={{ fontSize: 10, textTransform: "uppercase" }}>Vista previa</Txt>
        <Txt style={{ fontSize: 14, marginTop: 2 }}>{preview}</Txt>
      </View>

      <Button title="Crear alerta" onPress={submit} style={{ marginTop: space(4) }} />
    </Sheet>
  )
}

function buildLabel(type: AlertType, s: string, direction: "above" | "below", t: string): string {
  switch (type) {
    case "price_target": return `${s} ${direction === "above" ? "sube a" : "baja a"} $${t}`
    case "price_change": return `${s} varía ${t}%`
    case "volume": return `${s} supera ${t}× su volumen`
    case "earnings": return `${s} reporta earnings`
    case "ma_cross": return `${s} cruza su media móvil`
    case "drawdown": return `${s} cae ${t}% desde su máximo`
    default: return `Alerta sobre ${s}`
  }
}

const styles = StyleSheet.create({
  scroll: { padding: space(4), gap: space(4) },
  rowCenter: { flexDirection: "row", alignItems: "center" },
  divider: { borderBottomWidth: 1, borderBottomColor: alpha(colors.border, 0.6) },
  quote: { flexDirection: "row", margin: space(4), marginTop: space(3), backgroundColor: colors.bgTertiary, borderRadius: 8, padding: space(3) },
  watchRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: space(5), paddingVertical: space(3) },
  miniBtn: { borderWidth: 1, borderColor: alpha(colors.teal, 0.3), borderRadius: 6, padding: space(1.5) },
  alertRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: space(5), paddingVertical: space(3) },
  iconBtn: { width: 30, height: 30, borderRadius: 6, borderWidth: 1, borderColor: colors.border, alignItems: "center", justifyContent: "center", marginLeft: space(2) },
  typeChip: { width: "31%", alignItems: "center", borderWidth: 1, borderColor: colors.border, borderRadius: 8, paddingVertical: space(2.5), backgroundColor: colors.bgTertiary },
  typeChipActive: { borderColor: alpha(colors.teal, 0.5), backgroundColor: alpha(colors.teal, 0.1) },
  dirChip: { alignItems: "center", borderWidth: 1, borderColor: colors.border, borderRadius: 6, paddingVertical: space(2), paddingHorizontal: space(3) },
  assetChip: { borderWidth: 1, borderColor: colors.border, borderRadius: 6, paddingHorizontal: space(3), paddingVertical: space(1.5), backgroundColor: colors.bgTertiary },
  previewBox: { marginTop: space(4), borderWidth: 1, borderColor: alpha(colors.teal, 0.3), backgroundColor: alpha(colors.teal, 0.06), borderRadius: 8, padding: space(3) },
})
