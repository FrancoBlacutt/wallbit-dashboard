import React, { useMemo, useState } from "react"
import { ScrollView, View, StyleSheet, Pressable } from "react-native"
import { Feather } from "@expo/vector-icons"
import { ScreenHeader } from "@/components/ScreenHeader"
import { Card, CardHeader, Txt, Pill, Button, Field, InfoChip, TickerLogo } from "@/ui"
import { Donut } from "@/charts"
import { useBot } from "@/hooks/useBot"
import {
  ASSETS, RISK_PROFILES, botTotals, generateSuggestions, positionValue,
  type BotConfig, type RiskKey, type Suggestion, type SuggestionSource,
} from "@/lib/bot"
import { colors, space, alpha, tone } from "@/theme/theme"
import { fmtUSD, fmtPct, fmtSignedUSD } from "@/lib/utils"

const DONUT_COLORS = ["#00D4A8", "#3B82F6", "#F59E0B", "#A855F7", "#14B8A6", "#EF4444"]

export function BotScreen() {
  const { config, state, initialized, applyRiskProfile, saveConfig, toggleEnabled, approveSuggestion } = useBot()

  if (!initialized) {
    return (
      <View style={{ flex: 1 }}>
        <ScreenHeader title="Bot de Inversión" subtitle="DCA semi-automático" />
        <View style={{ padding: space(4), gap: space(4) }}>
          {[1, 2, 3].map((i) => <View key={i} style={{ height: 120, borderRadius: 10, backgroundColor: colors.card }} />)}
        </View>
      </View>
    )
  }

  return (
    <View style={{ flex: 1 }}>
      <ScreenHeader title="Bot de Inversión" subtitle="DCA semi-automático" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.banner}>
          <Feather name="info" size={13} color={colors.info} />
          <Txt color={colors.textSecondary} style={{ fontSize: 11, flex: 1, lineHeight: 16 }}>
            Modo simulado (paper): las inversiones no usan plata real.
          </Txt>
        </View>

        <StatusCard config={config} state={state} onToggle={toggleEnabled} />
        <ConfigCard config={config} onApplyProfile={applyRiskProfile} onSave={saveConfig} />
        <SuggestionsCard config={config} onApprove={approveSuggestion} />
        <PositionsCard state={state} />
        <View style={{ height: space(4) }} />
      </ScrollView>
    </View>
  )
}

/* ── Status ── */
function StatusCard({ config, state, onToggle }: { config: BotConfig; state: ReturnType<typeof useBot>["state"]; onToggle: () => void }) {
  const profile = RISK_PROFILES[config.riskProfile]
  const totals = botTotals(state)
  return (
    <Card style={{ padding: space(4) }}>
      <View style={[styles.rowCenter, { justifyContent: "space-between" }]}>
        <View style={styles.rowCenter}>
          <View style={styles.botIcon}><Feather name="cpu" size={18} color={colors.teal} /></View>
          <View style={{ marginLeft: space(3), flex: 1 }}>
            <View style={styles.rowCenter}>
              <Txt weight="semibold" style={{ fontSize: 14 }}>Bot DCA</Txt>
              <View style={{ marginLeft: 5 }}><InfoChip text="DCA (Dollar Cost Averaging) = invertir de a poco y constante en vez de todo de golpe. Reduce el riesgo de entrar en mal momento." /></View>
            </View>
            <Txt color={colors.textTertiary} style={{ fontSize: 11 }}>Te sugiere; vos aprobás</Txt>
          </View>
        </View>
        <Pressable onPress={onToggle} style={[styles.toggle, { borderColor: config.enabled ? alpha(colors.positive, 0.4) : colors.border, backgroundColor: config.enabled ? alpha(colors.positive, 0.1) : colors.bgTertiary }]}>
          <Txt weight="medium" color={config.enabled ? colors.positive : colors.textSecondary} style={{ fontSize: 12 }}>{config.enabled ? "● Activo" : "○ Pausado"}</Txt>
        </Pressable>
      </View>
      <View style={styles.statGrid}>
        <Stat label="Perfil" value={profile.label} />
        <Stat label="Por aporte" value={`${config.dcaPercent}%`} />
        <Stat label="Invertido" value={fmtUSD(totals.invested)} />
        <Stat label="Rendimiento" value={fmtPct(totals.plPct)} tn={totals.plAbs} />
      </View>
    </Card>
  )
}
function Stat({ label, value, tn }: { label: string; value: string; tn?: number }) {
  return (
    <View style={{ width: "50%", paddingVertical: space(2) }}>
      <Txt color={colors.textTertiary} style={{ fontSize: 11 }}>{label}</Txt>
      <Txt mono weight="semibold" color={tn !== undefined ? tone(tn) : colors.text} style={{ fontSize: 15, marginTop: 2 }}>{value}</Txt>
    </View>
  )
}

/* ── Configuración ── */
function ConfigCard({ config, onApplyProfile, onSave }: { config: BotConfig; onApplyProfile: (k: RiskKey) => void; onSave: (c: BotConfig) => void }) {
  const [draft, setDraft] = useState<BotConfig>(config)
  // re-sync cuando cambia el perfil desde afuera
  React.useEffect(() => setDraft(config), [config])

  const total = draft.basket.reduce((s, b) => s + b.targetPct, 0)
  const profile = RISK_PROFILES[draft.riskProfile]
  const donut = draft.basket.map((b, i) => ({ value: b.targetPct, color: DONUT_COLORS[i % DONUT_COLORS.length] }))
  const available = Object.values(ASSETS).filter((a) => !draft.basket.some((b) => b.symbol === a.symbol))

  const setWeight = (symbol: string, delta: number) =>
    setDraft((d) => ({ ...d, basket: d.basket.map((b) => (b.symbol === symbol ? { ...b, targetPct: Math.max(0, b.targetPct + delta) } : b)) }))
  const removeItem = (symbol: string) => setDraft((d) => ({ ...d, basket: d.basket.filter((b) => b.symbol !== symbol) }))
  const addItem = (symbol: string) => setDraft((d) => ({ ...d, basket: [...d.basket, { symbol, targetPct: 10 }] }))
  const [adding, setAdding] = useState(false)

  return (
    <Card>
      <CardHeader title="Configuración del plan" subtitle="Cómo querés que invierta por vos" />
      <View style={{ padding: space(4), gap: space(4) }}>
        {/* Perfil */}
        <View>
          <Label text="Perfil de riesgo" help="A mayor riesgo, mayor ganancia esperada pero más vaivenes. Cambiarlo reinicia la canasta sugerida." />
          <View style={{ gap: space(2), marginTop: space(2) }}>
            {(Object.keys(RISK_PROFILES) as RiskKey[]).map((k) => {
              const p = RISK_PROFILES[k]
              const active = draft.riskProfile === k
              return (
                <Pressable key={k} onPress={() => onApplyProfile(k)} style={[styles.profile, active && styles.profileActive]}>
                  <View style={[styles.rowCenter, { justifyContent: "space-between" }]}>
                    <Txt weight="medium" color={active ? colors.teal : colors.text} style={{ fontSize: 14 }}>{p.label}</Txt>
                    <Txt color={colors.textTertiary} style={{ fontSize: 10 }}>Riesgo {p.riskLabel}</Txt>
                  </View>
                  <Txt color={colors.textTertiary} style={{ fontSize: 11, marginTop: 3 }}>{p.description}</Txt>
                  <Txt mono color={colors.positive} style={{ fontSize: 11, marginTop: 4 }}>+{p.expectedReturn[0]}–{p.expectedReturn[1]}% anual est.</Txt>
                </Pressable>
              )
            })}
          </View>
        </View>

        {/* DCA % */}
        <View>
          <Label text="Invertir por pago" help="El bot toma este % de cada ingreso y lo destina a tu canasta. El resto queda líquido." />
          <View style={{ flexDirection: "row", gap: space(2), marginTop: space(2) }}>
            {[10, 20, 30, 40, 50].map((p) => {
              const active = draft.dcaPercent === p
              return (
                <Pressable key={p} onPress={() => setDraft((d) => ({ ...d, dcaPercent: p }))} style={[styles.chip, active && styles.chipActive]}>
                  <Txt mono weight="medium" color={active ? colors.teal : colors.textSecondary} style={{ fontSize: 13 }}>{p}%</Txt>
                </Pressable>
              )
            })}
          </View>
        </View>

        {/* Canasta */}
        <View>
          <View style={[styles.rowCenter, { justifyContent: "space-between" }]}>
            <Label text="Diversificación" help="En qué activos reparte tu aporte y con qué peso. Los pesos deben sumar 100%." />
            <Txt mono color={total === 100 ? colors.positive : colors.warning} style={{ fontSize: 12 }}>suma {total}%</Txt>
          </View>
          <View style={{ alignItems: "center", marginTop: space(2) }}>
            <Donut size={110} thickness={18} data={donut} />
          </View>
          <View style={{ marginTop: space(2), gap: space(2) }}>
            {draft.basket.map((b, i) => (
              <View key={b.symbol} style={styles.rowCenter}>
                <View style={{ width: 10, height: 10, borderRadius: 2, backgroundColor: DONUT_COLORS[i % DONUT_COLORS.length], marginRight: 8 }} />
                <TickerLogo symbol={b.symbol} size={22} />
                <Txt mono style={{ fontSize: 13, marginLeft: 8, flex: 1 }}>{b.symbol}</Txt>
                <Stepper value={b.targetPct} onMinus={() => setWeight(b.symbol, -5)} onPlus={() => setWeight(b.symbol, 5)} />
                <Pressable onPress={() => removeItem(b.symbol)} hitSlop={6} style={{ marginLeft: 8 }}>
                  <Feather name="x" size={16} color={colors.textTertiary} />
                </Pressable>
              </View>
            ))}
            {available.length > 0 ? (
              adding ? (
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space(2), marginTop: space(1) }}>
                  {available.map((a) => (
                    <Pressable key={a.symbol} onPress={() => { addItem(a.symbol); setAdding(false) }} style={styles.assetChip}>
                      <Txt mono style={{ fontSize: 12 }}>{a.symbol}</Txt>
                    </Pressable>
                  ))}
                </View>
              ) : (
                <Pressable onPress={() => setAdding(true)} style={styles.addBtn}>
                  <Feather name="plus" size={14} color={colors.textSecondary} />
                  <Txt color={colors.textSecondary} style={{ fontSize: 12, marginLeft: 4 }}>Agregar activo</Txt>
                </Pressable>
              )
            ) : null}
          </View>
        </View>

        {/* Reglas */}
        <View style={{ flexDirection: "row", gap: space(3) }}>
          <View style={{ flex: 1 }}>
            <Label text="Stop-loss %" help="Si una posición pierde este %, el bot sugiere venderla para cortar la pérdida." />
            <Field keyboardType="numeric" value={String(draft.stopLossPct)} onChangeText={(t) => setDraft((d) => ({ ...d, stopLossPct: parseInt(t) || 0 }))} style={{ marginTop: space(2) }} />
          </View>
          <View style={{ flex: 1 }}>
            <Label text="Take-profit %" help="Si una posición gana este %, el bot sugiere tomar ganancia. Vacío = sin usar." />
            <Field keyboardType="numeric" placeholder="—" value={draft.takeProfitPct ? String(draft.takeProfitPct) : ""} onChangeText={(t) => setDraft((d) => ({ ...d, takeProfitPct: t ? parseInt(t) : undefined }))} style={{ marginTop: space(2) }} />
          </View>
        </View>

        <View style={[styles.rowCenter, { justifyContent: "space-between", borderTopWidth: 1, borderTopColor: colors.border, paddingTop: space(3) }]}>
          <Txt color={colors.textTertiary} style={{ fontSize: 11, flex: 1 }}>
            Ganancia esperada <Txt mono color={colors.positive} style={{ fontSize: 11 }}>+{profile.expectedReturn[0]}–{profile.expectedReturn[1]}%/año</Txt>
          </Txt>
          <Button title="Guardar plan" icon="save" onPress={() => { if (total === 100) onSave(draft) }} />
        </View>
      </View>
    </Card>
  )
}

function Label({ text, help }: { text: string; help: string }) {
  return (
    <View style={styles.rowCenter}>
      <Txt color={colors.textSecondary} style={{ fontSize: 12 }}>{text}</Txt>
      <View style={{ marginLeft: 5 }}><InfoChip text={help} /></View>
    </View>
  )
}
function Stepper({ value, onMinus, onPlus }: { value: number; onMinus: () => void; onPlus: () => void }) {
  return (
    <View style={styles.stepper}>
      <Pressable onPress={onMinus} hitSlop={6} style={styles.stepBtn}><Feather name="minus" size={13} color={colors.textSecondary} /></Pressable>
      <Txt mono style={{ fontSize: 13, width: 36, textAlign: "center" }}>{value}%</Txt>
      <Pressable onPress={onPlus} hitSlop={6} style={styles.stepBtn}><Feather name="plus" size={13} color={colors.textSecondary} /></Pressable>
    </View>
  )
}

/* ── Sugerencias ── */
const SRC_BADGE: Record<SuggestionSource, { label: string; color: string }> = {
  dca: { label: "DCA", color: colors.teal },
  oportunidad: { label: "Oportunidad", color: colors.warning },
  sentimiento: { label: "Sentimiento", color: colors.info },
}
function SuggestionsCard({ config, onApprove }: { config: BotConfig; onApprove: (s: Suggestion) => void }) {
  const [amount, setAmount] = useState("1000")
  const [list, setList] = useState<Suggestion[]>([])
  const [generated, setGenerated] = useState(false)
  const generate = () => { setList(generateSuggestions(config, parseFloat(amount) || 0)); setGenerated(true) }
  const approve = (s: Suggestion) => { onApprove(s); setList((p) => p.filter((x) => x.id !== s.id)) }
  const dismiss = (id: string) => setList((p) => p.filter((x) => x.id !== id))

  return (
    <Card>
      <CardHeader title="Sugerencias inteligentes" subtitle="Aprobás vos. Ajustadas al mercado de hoy." />
      <View style={{ padding: space(4), borderBottomWidth: 1, borderBottomColor: colors.border }}>
        <Label text="Simular llegada de un pago (USD)" help="El bot invierte el % configurado de este pago, repartido en tu canasta." />
        <View style={{ flexDirection: "row", gap: space(2), marginTop: space(2) }}>
          <Field keyboardType="numeric" value={amount} onChangeText={setAmount} style={{ flex: 1 }} />
          <Button title="Generar" icon="zap" onPress={generate} />
        </View>
      </View>
      {list.length === 0 ? (
        <Txt color={colors.textTertiary} style={{ fontSize: 13, textAlign: "center", padding: space(6) }}>
          {generated ? "No hay sugerencias pendientes. ¡Aprobaste todas!" : "Simulá un pago para ver las sugerencias."}
        </Txt>
      ) : (
        list.map((s, i) => {
          const b = SRC_BADGE[s.source]
          return (
            <View key={s.id} style={[styles.sugRow, i < list.length - 1 && styles.divider]}>
              <TickerLogo symbol={s.symbol} size={32} />
              <View style={{ flex: 1, marginLeft: space(3) }}>
                <View style={[styles.rowCenter, { justifyContent: "space-between" }]}>
                  <View style={styles.rowCenter}>
                    <Txt mono weight="semibold" style={{ fontSize: 14 }}>{s.symbol}</Txt>
                    <View style={{ marginLeft: 6 }}><Pill label={b.label} color={b.color} /></View>
                  </View>
                  <Txt mono weight="semibold" style={{ fontSize: 14 }}>{fmtUSD(s.amountUSD)}</Txt>
                </View>
                <Txt color={colors.textSecondary} style={{ fontSize: 12, marginTop: 4, lineHeight: 17 }}>{s.reason}</Txt>
                <View style={{ flexDirection: "row", gap: space(2), marginTop: space(2) }}>
                  <Pressable onPress={() => approve(s)} style={styles.approveBtn}><Feather name="check" size={13} color={colors.teal} /><Txt color={colors.teal} weight="medium" style={{ fontSize: 12, marginLeft: 4 }}>Aprobar</Txt></Pressable>
                  <Pressable onPress={() => dismiss(s.id)} style={styles.dismissBtn}><Feather name="x" size={13} color={colors.textSecondary} /><Txt color={colors.textSecondary} style={{ fontSize: 12, marginLeft: 4 }}>Descartar</Txt></Pressable>
                </View>
              </View>
            </View>
          )
        })
      )}
    </Card>
  )
}

/* ── Posiciones del bot ── */
function PositionsCard({ state }: { state: ReturnType<typeof useBot>["state"] }) {
  return (
    <Card>
      <CardHeader title="Posiciones del bot" subtitle="Cartera construida por DCA (simulada)" />
      {state.positions.length === 0 ? (
        <Txt color={colors.textTertiary} style={{ fontSize: 13, textAlign: "center", padding: space(6) }}>
          Aprobá una sugerencia para empezar.
        </Txt>
      ) : (
        state.positions.map((p, i) => {
          const value = positionValue(p)
          const plAbs = value - p.invested
          const plPct = p.invested > 0 ? (plAbs / p.invested) * 100 : 0
          return (
            <View key={p.symbol} style={[styles.posRow, i < state.positions.length - 1 && styles.divider]}>
              <TickerLogo symbol={p.symbol} size={30} />
              <View style={{ flex: 1, marginLeft: space(3) }}>
                <Txt mono weight="semibold" style={{ fontSize: 13 }}>{p.symbol}</Txt>
                <Txt color={colors.textTertiary} style={{ fontSize: 11 }}>{p.shares.toFixed(3)} · {ASSETS[p.symbol]?.type}</Txt>
              </View>
              <View style={{ alignItems: "flex-end" }}>
                <Txt mono style={{ fontSize: 13 }}>{fmtUSD(value)}</Txt>
                <Txt mono color={tone(plAbs)} style={{ fontSize: 11 }}>{fmtSignedUSD(plAbs)} ({fmtPct(plPct)})</Txt>
              </View>
            </View>
          )
        })
      )}
      {state.history.length > 0 ? (
        <View style={{ borderTopWidth: 1, borderTopColor: colors.border, paddingHorizontal: space(5), paddingVertical: space(3) }}>
          <Txt color={colors.textTertiary} style={{ fontSize: 11 }}>{state.history.length} aportes ejecutados</Txt>
        </View>
      ) : null}
    </Card>
  )
}

const styles = StyleSheet.create({
  scroll: { padding: space(4), gap: space(4) },
  banner: {
    flexDirection: "row", alignItems: "center", gap: space(2),
    backgroundColor: alpha(colors.info, 0.1), borderWidth: 1, borderColor: alpha(colors.info, 0.25),
    borderRadius: 6, padding: space(2.5),
  },
  rowCenter: { flexDirection: "row", alignItems: "center" },
  divider: { borderBottomWidth: 1, borderBottomColor: alpha(colors.border, 0.6) },
  botIcon: { width: 40, height: 40, borderRadius: 10, backgroundColor: alpha(colors.teal, 0.15), alignItems: "center", justifyContent: "center" },
  toggle: { borderWidth: 1, borderRadius: 6, paddingHorizontal: space(3), paddingVertical: space(1.5) },
  statGrid: { flexDirection: "row", flexWrap: "wrap", marginTop: space(3), borderTopWidth: 1, borderTopColor: colors.border, paddingTop: space(2) },
  profile: { borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: space(3), backgroundColor: colors.bgTertiary },
  profileActive: { borderColor: alpha(colors.teal, 0.5), backgroundColor: alpha(colors.teal, 0.1) },
  chip: { flex: 1, alignItems: "center", paddingVertical: space(2), borderRadius: 6, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.bgTertiary },
  chipActive: { borderColor: alpha(colors.teal, 0.5), backgroundColor: alpha(colors.teal, 0.1) },
  stepper: { flexDirection: "row", alignItems: "center", borderWidth: 1, borderColor: colors.border, borderRadius: 6 },
  stepBtn: { paddingHorizontal: space(2), paddingVertical: space(1.5) },
  assetChip: { borderWidth: 1, borderColor: colors.border, borderRadius: 6, paddingHorizontal: space(3), paddingVertical: space(1.5), backgroundColor: colors.bgTertiary },
  addBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: colors.border, borderStyle: "dashed", borderRadius: 6, paddingVertical: space(2), marginTop: space(1) },
  sugRow: { flexDirection: "row", padding: space(4) },
  approveBtn: { flexDirection: "row", alignItems: "center", backgroundColor: alpha(colors.teal, 0.15), borderRadius: 6, paddingHorizontal: space(2.5), paddingVertical: space(1.5) },
  dismissBtn: { flexDirection: "row", alignItems: "center", borderWidth: 1, borderColor: colors.border, borderRadius: 6, paddingHorizontal: space(2.5), paddingVertical: space(1.5) },
  posRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: space(5), paddingVertical: space(3) },
})
