import React, { useMemo, useState } from "react"
import { ScrollView, View, StyleSheet, Pressable, useWindowDimensions } from "react-native"
import { Feather } from "@expo/vector-icons"
import { ScreenHeader } from "@/components/ScreenHeader"
import { Card, CardHeader, Txt, Pill, InfoChip, Segmented, Sheet, TickerLogo } from "@/ui"
import { Sparkline, LineArea, Donut, Treemap, heatColor } from "@/charts"
import { usePortfolio } from "@/hooks/usePortfolio"
import { useBotValue } from "@/hooks/useBot"
import { buildPerformanceSeries, sectorBreakdown, TIMEFRAMES, type Holding, type Timeframe } from "@/lib/portfolio"
import type { HealthItem, HealthLevel, PortfolioHealth } from "@/lib/metrics"
import { getDemoTransactions, TX_META, type TxType } from "@/lib/transactions"
import { colors, space, alpha, tone, fonts } from "@/theme/theme"
import { fmtUSD, fmtPct, fmtSignedUSD, fmtNum } from "@/lib/utils"

export function DashboardScreen() {
  const { snapshot, health, habits } = usePortfolio()
  const botValue = useBotValue()
  const { width } = useWindowDimensions()
  const frameW = Math.min(width, 414)
  const chartW = frameW - space(4) * 2 - space(5) * 2

  return (
    <View style={{ flex: 1 }}>
      <ScreenHeader title="Dashboard" subtitle="Tu visión consolidada" showMarket />
      <ScrollView contentContainerStyle={styles.scroll}>
        <DemoBanner />
        <Kpis snapshot={snapshot} botValue={botValue} />
        <Heatmap holdings={snapshot.holdings} chartW={chartW} />
        <Performance holdings={snapshot.holdings} chartW={chartW} />
        <Health h={health} />
        <Positions holdings={snapshot.holdings} chartW={chartW} />
        <Sectors holdings={snapshot.holdings} />
        <Habits investedRatio={habits.investedRatio} habits={habits} />
        <Transactions />
        <View style={{ height: space(4) }} />
      </ScrollView>
    </View>
  )
}

function DemoBanner() {
  return (
    <View style={styles.banner}>
      <Feather name="info" size={13} color={colors.info} />
      <Txt color={colors.textSecondary} style={{ fontSize: 11, flex: 1, lineHeight: 16 }}>
        Datos de demostración: tu cuenta Wallbit aún no registra posiciones.
      </Txt>
    </View>
  )
}

/* ── KPIs ── */
function Kpis({ snapshot, botValue }: { snapshot: ReturnType<typeof usePortfolio>["snapshot"]; botValue: number }) {
  const netWorth = snapshot.netWorth + botValue
  const netPct = ((netWorth - snapshot.netWorthPrevMonth) / snapshot.netWorthPrevMonth) * 100
  return (
    <View style={{ gap: space(3) }}>
      <Card style={{ padding: space(4) }}>
        <View style={styles.rowBetween}>
          <View style={styles.rowCenter}>
            <Txt color={colors.textSecondary} style={{ fontSize: 12 }}>Patrimonio total</Txt>
            <View style={{ marginLeft: 6 }}><InfoChip text="La suma de todo: cuenta corriente + acciones + bot de inversión." /></View>
          </View>
          <Feather name="home" size={15} color={colors.textTertiary} />
        </View>
        <Txt mono weight="semibold" style={{ fontSize: 30, marginTop: space(2) }}>{fmtUSD(netWorth)}</Txt>
        <View style={[styles.rowCenter, { marginTop: space(2) }]}>
          <Pill label={fmtPct(netPct)} color={netPct >= 0 ? colors.positive : colors.negative} icon={netPct >= 0 ? "arrow-up-right" : "arrow-down-right"} />
          <Txt color={colors.textTertiary} style={{ fontSize: 11, marginLeft: 8 }}>vs mes anterior</Txt>
        </View>
      </Card>

      <View style={{ flexDirection: "row", gap: space(3) }}>
        <MiniKpi
          label="Cuenta corriente" icon="credit-card" value={fmtUSD(snapshot.checkingUSD)}
          pct={1.4} help="Plata disponible para invertir o retirar cuando quieras."
        />
        <MiniKpi
          label="Acciones" icon="trending-up" value={fmtUSD(snapshot.equitiesValue)}
          pct={snapshot.equitiesDayPct} help="Valor de mercado actual de las acciones que compraste vos."
        />
      </View>
    </View>
  )
}

function MiniKpi({ label, icon, value, pct, help }: { label: string; icon: keyof typeof Feather.glyphMap; value: string; pct: number; help: string }) {
  return (
    <Card style={{ flex: 1, padding: space(3.5) }}>
      <View style={styles.rowBetween}>
        <View style={styles.rowCenter}>
          <Txt color={colors.textSecondary} style={{ fontSize: 11 }}>{label}</Txt>
          <View style={{ marginLeft: 4 }}><InfoChip text={help} /></View>
        </View>
        <Feather name={icon} size={13} color={colors.textTertiary} />
      </View>
      <Txt mono weight="semibold" style={{ fontSize: 18, marginTop: space(2) }}>{value}</Txt>
      <View style={{ marginTop: space(1.5) }}>
        <Pill label={fmtPct(pct)} color={pct >= 0 ? colors.positive : colors.negative} icon={pct >= 0 ? "arrow-up-right" : "arrow-down-right"} />
      </View>
    </Card>
  )
}

/* ── Heatmap ── */
function Heatmap({ holdings, chartW }: { holdings: Holding[]; chartW: number }) {
  const cells = holdings.map((h) => ({
    label: h.symbol,
    size: h.marketValue,
    color: heatColor(h.dayChangePct),
    sub: `${h.dayChangePct >= 0 ? "+" : ""}${h.dayChangePct.toFixed(2)}%`,
    sub2: `$${h.price.toFixed(2)}`,
  }))
  return (
    <Card>
      <CardHeader title="Mapa de calor" subtitle="Tamaño = peso · Color = variación del día" />
      <View style={{ padding: space(2) }}>
        <Treemap cells={cells} width={chartW} height={200} />
      </View>
    </Card>
  )
}

/* ── Performance vs S&P ── */
function Performance({ holdings, chartW }: { holdings: Holding[]; chartW: number }) {
  const [tf, setTf] = useState<Timeframe>("3M")
  const series = useMemo(() => buildPerformanceSeries(holdings, tf), [holdings, tf])
  const last = series[series.length - 1]
  const portRet = last ? last.portfolio - 100 : 0
  const spxRet = last ? last.spx - 100 : 0
  return (
    <Card>
      <CardHeader title="Performance vs S&P 500" subtitle="Base 100 al inicio" />
      <View style={{ paddingHorizontal: space(3), paddingTop: space(3) }}>
        <Segmented scroll options={TIMEFRAMES.map((t) => ({ value: t, label: t }))} value={tf} onChange={setTf} />
        <View style={[styles.rowCenter, { marginTop: space(3), gap: space(4) }]}>
          <Legend color={colors.teal} label="Portafolio" value={fmtPct(portRet)} valueColor={portRet >= 0 ? colors.positive : colors.negative} />
          <Legend color={colors.textTertiary} label="S&P 500" value={fmtPct(spxRet)} valueColor={spxRet >= 0 ? colors.positive : colors.negative} />
        </View>
        <View style={{ marginTop: space(2) }}>
          <LineArea
            width={chartW}
            height={180}
            series={[
              { data: series.map((p) => p.spx), color: colors.textTertiary, dashed: true },
              { data: series.map((p) => p.portfolio), color: colors.teal, fill: true },
            ]}
          />
        </View>
      </View>
    </Card>
  )
}

function Legend({ color, label, value, valueColor }: { color: string; label: string; value: string; valueColor: string }) {
  return (
    <View style={styles.rowCenter}>
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color, marginRight: 5 }} />
      <Txt color={colors.textSecondary} style={{ fontSize: 12, marginRight: 4 }}>{label}</Txt>
      <Txt mono weight="medium" color={valueColor} style={{ fontSize: 12 }}>{value}</Txt>
    </View>
  )
}

/* ── Salud del portafolio ── */
const LEVEL_BG: Record<HealthLevel, { bg: string; fg: string }> = {
  good: { bg: alpha(colors.positive, 0.1), fg: colors.positive },
  warn: { bg: alpha(colors.warning, 0.1), fg: colors.warning },
  bad: { bg: alpha(colors.negative, 0.1), fg: colors.negative },
}
function Health({ h }: { h: PortfolioHealth }) {
  const rows: { icon: keyof typeof Feather.glyphMap; title: string; item: HealthItem }[] = [
    { icon: "shield", title: "Nivel de riesgo", item: h.risk },
    { icon: "pie-chart", title: "Diversificación", item: h.diversification },
    { icon: "trending-up", title: "Ganancia total", item: h.totalGain },
    { icon: "check-circle", title: "Posiciones en verde", item: h.winners },
  ]
  return (
    <Card>
      <CardHeader title="Salud de tu portafolio" subtitle="Lo importante, en palabras simples" />
      {rows.map((r, i) => (
        <View key={r.title} style={[styles.healthRow, i < rows.length - 1 && styles.divider]}>
          <Feather name={r.icon} size={16} color={colors.textTertiary} style={{ marginTop: 2 }} />
          <View style={{ flex: 1, marginLeft: space(3) }}>
            <View style={styles.rowCenter}>
              <Txt color={colors.textSecondary} style={{ fontSize: 13 }}>{r.title}</Txt>
              <View style={{ marginLeft: 5 }}><InfoChip text={r.item.help} /></View>
            </View>
            <Txt color={colors.textTertiary} style={{ fontSize: 11, marginTop: 2 }}>{r.item.detail}</Txt>
          </View>
          <View style={[styles.healthBadge, { backgroundColor: LEVEL_BG[r.item.level].bg }]}>
            <Txt weight="semibold" color={LEVEL_BG[r.item.level].fg} style={{ fontSize: 13 }}>{r.item.value}</Txt>
          </View>
        </View>
      ))}
      <View style={[styles.rowBetween, { padding: space(4), borderTopWidth: 1, borderTopColor: colors.border }]}>
        <BestWorst label="Mejor posición" symbol={h.best.symbol} pct={h.best.pct} />
        <BestWorst label="Peor posición" symbol={h.worst.symbol} pct={h.worst.pct} />
      </View>
    </Card>
  )
}
function BestWorst({ label, symbol, pct }: { label: string; symbol: string; pct: number }) {
  return (
    <View>
      <Txt color={colors.textTertiary} style={{ fontSize: 11 }}>{label}</Txt>
      <View style={[styles.rowCenter, { marginTop: 2, gap: 6 }]}>
        <Txt mono weight="semibold" style={{ fontSize: 13 }}>{symbol}</Txt>
        <Txt mono color={tone(pct)} style={{ fontSize: 12 }}>{fmtPct(pct)}</Txt>
      </View>
    </View>
  )
}

/* ── Posiciones ── */
function Positions({ holdings, chartW }: { holdings: Holding[]; chartW: number }) {
  const [sel, setSel] = useState<Holding | null>(null)
  return (
    <Card>
      <CardHeader title="Posiciones" subtitle={`${holdings.length} activos en cartera`} />
      {holdings.map((h, i) => (
        <Pressable key={h.symbol} onPress={() => setSel(h)} style={[styles.posRow, i < holdings.length - 1 && styles.divider]}>
          <TickerLogo symbol={h.symbol} size={32} />
          <View style={{ flex: 1, marginLeft: space(3) }}>
            <Txt mono weight="semibold" style={{ fontSize: 14 }}>{h.symbol}</Txt>
            <Txt color={colors.textTertiary} style={{ fontSize: 11 }}>{h.shares} · {fmtUSD(h.price)}</Txt>
          </View>
          <Sparkline data={h.history.slice(-30)} width={56} height={24} />
          <View style={{ alignItems: "flex-end", marginLeft: space(3), width: 84 }}>
            <Txt mono weight="medium" color={tone(h.plAbs)} style={{ fontSize: 13 }}>{fmtSignedUSD(h.plAbs)}</Txt>
            <Txt mono color={tone(h.plAbs)} style={{ fontSize: 11 }}>{fmtPct(h.plPct)}</Txt>
          </View>
        </Pressable>
      ))}

      <Sheet open={!!sel} onClose={() => setSel(null)} title={sel?.symbol}>
        {sel ? <PositionDetail h={sel} chartW={chartW} /> : null}
      </Sheet>
    </Card>
  )
}
function PositionDetail({ h, chartW }: { h: Holding; chartW: number }) {
  const stats: { label: string; value: string; tn?: number }[] = [
    { label: "Precio actual", value: fmtUSD(h.price) },
    { label: "Precio prom. compra", value: fmtUSD(h.avgPrice) },
    { label: "Variación día", value: fmtPct(h.dayChangePct), tn: h.dayChangePct },
    { label: "Shares", value: String(h.shares) },
    { label: "Valor de mercado", value: fmtUSD(h.marketValue) },
    { label: "Costo total", value: fmtUSD(h.costBasis) },
    { label: "P&L total", value: `${fmtSignedUSD(h.plAbs)} (${fmtPct(h.plPct)})`, tn: h.plAbs },
    { label: "Máximo 52s", value: fmtUSD(h.high52) },
    { label: "Mínimo 52s", value: fmtUSD(h.low52) },
    { label: "Peso en cartera", value: `${(h.weight * 100).toFixed(1)}%` },
  ]
  return (
    <View>
      <View style={[styles.rowCenter, { marginBottom: space(3) }]}>
        <TickerLogo symbol={h.symbol} size={40} />
        <View style={{ marginLeft: space(3) }}>
          <Txt mono weight="semibold" style={{ fontSize: 16 }}>{h.symbol}</Txt>
          <Txt color={colors.textTertiary} style={{ fontSize: 12 }}>{h.name} · {h.sector}</Txt>
        </View>
      </View>
      <View style={{ backgroundColor: colors.bgTertiary, borderRadius: 8, padding: space(2), marginBottom: space(3) }}>
        <Sparkline data={h.history.slice(-90)} width={chartW - space(4)} height={64} color={colors.teal} fill />
        <Txt color={colors.textTertiary} style={{ fontSize: 10, textAlign: "center", marginTop: 4 }}>Últimos 90 días</Txt>
      </View>
      {stats.map((s) => (
        <View key={s.label} style={[styles.rowBetween, styles.detailRow]}>
          <Txt color={colors.textSecondary} style={{ fontSize: 13 }}>{s.label}</Txt>
          <Txt mono color={s.tn !== undefined ? tone(s.tn) : colors.text} style={{ fontSize: 13 }}>{s.value}</Txt>
        </View>
      ))}
    </View>
  )
}

/* ── Sectores ── */
function Sectors({ holdings }: { holdings: Holding[] }) {
  const data = sectorBreakdown(holdings)
  const concentrated = data.filter((d) => d.pct > 40)
  return (
    <Card>
      <CardHeader title="Diversificación por sector" />
      <View style={{ flexDirection: "row", alignItems: "center", padding: space(4), gap: space(4) }}>
        <Donut
          size={120}
          thickness={20}
          data={data.map((d) => ({ value: d.value, color: d.color }))}
          center={<View style={{ alignItems: "center" }}><Txt mono weight="semibold" style={{ fontSize: 14 }}>{data.length}</Txt><Txt color={colors.textTertiary} style={{ fontSize: 9 }}>sectores</Txt></View>}
        />
        <View style={{ flex: 1, gap: space(1.5) }}>
          {data.map((d) => (
            <View key={d.sector} style={styles.rowCenter}>
              <View style={{ width: 10, height: 10, borderRadius: 2, backgroundColor: d.color, marginRight: 6 }} />
              <Txt color={colors.textSecondary} style={{ fontSize: 12, flex: 1 }}>{d.sector}</Txt>
              <Txt mono style={{ fontSize: 12 }}>{d.pct.toFixed(1)}%</Txt>
            </View>
          ))}
        </View>
      </View>
      {concentrated.length > 0 ? (
        <View style={styles.warnBox}>
          <Feather name="alert-triangle" size={14} color={colors.warning} />
          <Txt color={colors.textSecondary} style={{ fontSize: 11, flex: 1, lineHeight: 16 }}>
            <Txt color={colors.warning} weight="medium" style={{ fontSize: 11 }}>Concentración alta: </Txt>
            {concentrated.map((c) => `${c.sector} (${c.pct.toFixed(0)}%)`).join(", ")} supera el 40%. Considerá diversificar.
          </Txt>
        </View>
      ) : null}
    </Card>
  )
}

/* ── Hábitos ── */
function Habits({ investedRatio, habits }: { investedRatio: number; habits: { depositStreak: number; avgTradesPerMonth: number; avgHoldingDays: number } }) {
  const items: { icon: keyof typeof Feather.glyphMap; value: string; label: string }[] = [
    { icon: "zap", value: `${habits.depositStreak} meses`, label: "Racha de depósitos" },
    { icon: "repeat", value: habits.avgTradesPerMonth.toFixed(1), label: "Operaciones / mes" },
    { icon: "clock", value: `${habits.avgHoldingDays} días`, label: "Holding promedio" },
    { icon: "check-circle", value: "Constante", label: "Disciplina" },
  ]
  return (
    <Card>
      <CardHeader title="Hábitos del inversor" />
      <View style={styles.habitGrid}>
        {items.map((it) => (
          <View key={it.label} style={styles.habitCell}>
            <Feather name={it.icon} size={15} color={colors.teal} />
            <Txt mono weight="semibold" style={{ fontSize: 15, marginTop: 4 }}>{it.value}</Txt>
            <Txt color={colors.textTertiary} style={{ fontSize: 11 }}>{it.label}</Txt>
          </View>
        ))}
      </View>
      <View style={{ alignItems: "center", padding: space(4) }}>
        <View style={styles.ratioBar}>
          <View style={{ width: `${Math.round(investedRatio * 100)}%`, height: "100%", backgroundColor: colors.teal, borderRadius: 999 }} />
        </View>
        <Txt color={colors.textTertiary} style={{ fontSize: 11, marginTop: 6 }}>
          {Math.round(investedRatio * 100)}% invertido · {100 - Math.round(investedRatio * 100)}% líquido
        </Txt>
      </View>
    </Card>
  )
}

/* ── Transacciones ── */
const TX_ICON: Record<TxType, { icon: keyof typeof Feather.glyphMap; color: string }> = {
  deposit: { icon: "arrow-down-circle", color: colors.positive },
  withdrawal: { icon: "arrow-up-circle", color: colors.negative },
  buy: { icon: "shopping-cart", color: colors.info },
  sell: { icon: "tag", color: colors.warning },
  dividend: { icon: "gift", color: colors.teal },
}
function Transactions() {
  const all = useMemo(() => getDemoTransactions(28), [])
  const [filter, setFilter] = useState<TxType | "all">("all")
  const rows = (filter === "all" ? all : all.filter((t) => t.type === filter)).slice(0, 12)
  return (
    <Card>
      <CardHeader title="Transacciones" subtitle="Últimos movimientos" />
      <View style={{ paddingHorizontal: space(3), paddingTop: space(3) }}>
        <Segmented
          scroll
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: "Todos" }, { value: "deposit", label: "Depósitos" },
            { value: "buy", label: "Compras" }, { value: "sell", label: "Ventas" },
            { value: "dividend", label: "Dividendos" }, { value: "withdrawal", label: "Retiros" },
          ]}
        />
      </View>
      <View style={{ marginTop: space(2) }}>
        {rows.map((t, i) => {
          const m = TX_ICON[t.type]
          return (
            <View key={t.id} style={[styles.txRow, i < rows.length - 1 && styles.divider]}>
              <View style={[styles.txIcon, { backgroundColor: alpha(m.color, 0.15) }]}>
                <Feather name={m.icon} size={15} color={m.color} />
              </View>
              <View style={{ flex: 1, marginLeft: space(3) }}>
                <Txt weight="medium" style={{ fontSize: 13 }}>{TX_META[t.type].label}{t.symbol ? ` · ${t.symbol}` : ""}</Txt>
                <Txt color={colors.textTertiary} style={{ fontSize: 11 }}>
                  {new Date(t.date).toLocaleDateString("es-AR", { day: "2-digit", month: "short" })}{t.shares ? ` · ${t.shares} shares` : ""}
                </Txt>
              </View>
              <Txt mono weight="medium" color={t.amount >= 0 ? colors.positive : colors.text} style={{ fontSize: 13 }}>{fmtSignedUSD(t.amount)}</Txt>
            </View>
          )
        })}
      </View>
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
  rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  rowCenter: { flexDirection: "row", alignItems: "center" },
  divider: { borderBottomWidth: 1, borderBottomColor: alpha(colors.border, 0.6) },
  healthRow: { flexDirection: "row", alignItems: "flex-start", paddingHorizontal: space(5), paddingVertical: space(3.5) },
  healthBadge: { borderRadius: 4, paddingHorizontal: space(2), paddingVertical: space(1) },
  posRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: space(5), paddingVertical: space(3) },
  detailRow: { paddingVertical: space(2), borderBottomWidth: 1, borderBottomColor: alpha(colors.border, 0.5) },
  warnBox: {
    flexDirection: "row", alignItems: "flex-start", gap: space(2), margin: space(4), marginTop: 0,
    backgroundColor: alpha(colors.warning, 0.1), borderWidth: 1, borderColor: alpha(colors.warning, 0.3),
    borderRadius: 6, padding: space(2.5),
  },
  habitGrid: { flexDirection: "row", flexWrap: "wrap" },
  habitCell: { width: "50%", padding: space(4), borderColor: colors.border, borderRightWidth: 1, borderBottomWidth: 1 },
  ratioBar: { width: "100%", height: 8, borderRadius: 999, backgroundColor: colors.bgTertiary, overflow: "hidden" },
  txRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: space(5), paddingVertical: space(2.5) },
  txIcon: { width: 32, height: 32, borderRadius: 6, alignItems: "center", justifyContent: "center" },
})
