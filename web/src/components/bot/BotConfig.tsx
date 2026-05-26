"use client"

import { useEffect, useMemo, useState } from "react"
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts"
import { Info, Plus, Save, X } from "lucide-react"
import { toast } from "sonner"
import { ASSETS, RISK_PROFILES, type BotConfig as Config, type RiskKey } from "@/lib/bot"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { TickerLogo } from "@/components/ui/ticker-logo"
import { cn } from "@/lib/utils"

const DONUT_COLORS = ["#00D4A8", "#3B82F6", "#F59E0B", "#A855F7", "#14B8A6", "#EF4444"]

function Help({ text }: { text: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button className="text-text-tertiary hover:text-text-secondary" aria-label="info">
          <Info className="h-3.5 w-3.5" />
        </button>
      </TooltipTrigger>
      <TooltipContent>{text}</TooltipContent>
    </Tooltip>
  )
}

export function BotConfig({
  config,
  onApplyProfile,
  onSave,
}: {
  config: Config
  onApplyProfile: (key: RiskKey) => void
  onSave: (config: Config) => void
}) {
  const [draft, setDraft] = useState<Config>(config)
  useEffect(() => setDraft(config), [config])

  const totalPct = draft.basket.reduce((s, b) => s + b.targetPct, 0)
  const profile = RISK_PROFILES[draft.riskProfile]

  const donut = useMemo(
    () => draft.basket.map((b, i) => ({ name: b.symbol, value: b.targetPct, color: DONUT_COLORS[i % DONUT_COLORS.length] })),
    [draft.basket]
  )

  const available = Object.values(ASSETS).filter((a) => !draft.basket.some((b) => b.symbol === a.symbol))

  const setWeight = (symbol: string, pct: number) =>
    setDraft((d) => ({ ...d, basket: d.basket.map((b) => (b.symbol === symbol ? { ...b, targetPct: pct } : b)) }))
  const removeItem = (symbol: string) =>
    setDraft((d) => ({ ...d, basket: d.basket.filter((b) => b.symbol !== symbol) }))
  const addItem = (symbol: string) =>
    setDraft((d) => ({ ...d, basket: [...d.basket, { symbol, targetPct: 10 }] }))

  const save = () => {
    if (totalPct !== 100) {
      toast.error("La canasta debe sumar 100%", { description: `Ahora suma ${totalPct}%.` })
      return
    }
    onSave(draft)
    toast.success("Configuración guardada", { description: "Tu plan de inversión quedó activo." })
  }

  return (
    <Card className="gap-0 p-0">
      <div className="border-b border-border px-5 py-3.5">
        <h2 className="text-sm font-semibold text-text-primary">Configuración del plan</h2>
        <p className="text-xs text-text-tertiary">Definí cómo querés que invierta el bot por vos</p>
      </div>

      <div className="space-y-5 p-5">
        {/* Perfil de riesgo */}
        <div>
          <div className="mb-2 flex items-center gap-1.5">
            <Label className="text-xs text-text-secondary">Perfil de riesgo</Label>
            <Help text="Define cuánto riesgo tolerás. A mayor riesgo, mayor ganancia esperada pero también más vaivenes. Cambiarlo reinicia la canasta sugerida." />
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {(Object.keys(RISK_PROFILES) as RiskKey[]).map((k) => {
              const p = RISK_PROFILES[k]
              const active = draft.riskProfile === k
              return (
                <button
                  key={k}
                  onClick={() => onApplyProfile(k)}
                  className={cn(
                    "rounded-md border p-3 text-left transition-colors",
                    active ? "border-teal/50 bg-teal/10" : "border-border bg-[var(--bg-tertiary)] hover:border-border-emphasis"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className={cn("text-sm font-medium", active ? "text-teal" : "text-text-primary")}>{p.label}</span>
                    <span className="text-[10px] text-text-tertiary">Riesgo {p.riskLabel}</span>
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-text-tertiary">{p.description}</p>
                  <p className="mt-1.5 font-mono text-xs text-positive">+{p.expectedReturn[0]}–{p.expectedReturn[1]}% anual est.</p>
                </button>
              )
            })}
          </div>
        </div>

        {/* DCA % */}
        <div>
          <div className="mb-2 flex items-center gap-1.5">
            <Label className="text-xs text-text-secondary">Cada vez que entra un pago, invertir…</Label>
            <Help text="El bot toma este % de cada ingreso (sueldo, cobro) y lo destina a tu canasta. El resto queda como liquidez." />
          </div>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={draft.dcaPercent}
              onChange={(e) => setDraft((d) => ({ ...d, dcaPercent: parseInt(e.target.value) }))}
              className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-[var(--bg-tertiary)] accent-teal"
            />
            <span className="w-14 text-right font-mono text-lg font-semibold text-text-primary">{draft.dcaPercent}%</span>
          </div>
        </div>

        {/* Canasta / diversificación */}
        <div>
          <div className="mb-2 flex items-center gap-1.5">
            <Label className="text-xs text-text-secondary">Diversificación (canasta)</Label>
            <Help text="En qué activos reparte tu aporte y con qué peso. Diversificar baja el riesgo. Los pesos deben sumar 100%." />
            <span className={cn("ml-auto font-mono text-xs", totalPct === 100 ? "text-positive" : "text-warning")}>
              suma {totalPct}%
            </span>
          </div>

          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="relative h-[130px] w-[130px] shrink-0 self-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={donut} dataKey="value" nameKey="name" innerRadius={42} outerRadius={62} paddingAngle={2} stroke="none" isAnimationActive={false}>
                    {donut.map((d) => <Cell key={d.name} fill={d.color} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>

            <ul className="flex-1 space-y-2">
              {draft.basket.map((b, i) => {
                const asset = ASSETS[b.symbol]
                return (
                  <li key={b.symbol} className="flex items-center gap-2.5">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ background: DONUT_COLORS[i % DONUT_COLORS.length] }} />
                    <TickerLogo symbol={b.symbol} size={22} />
                    <div className="min-w-0 flex-1">
                      <span className="font-mono text-sm text-text-primary">{b.symbol}</span>
                      <span className="ml-1.5 text-[10px] text-text-tertiary">{asset?.type}</span>
                    </div>
                    <Input
                      type="number"
                      value={b.targetPct}
                      onChange={(e) => setWeight(b.symbol, parseInt(e.target.value) || 0)}
                      className="h-7 w-16 bg-[var(--bg-tertiary)] text-right font-mono text-sm"
                    />
                    <span className="text-xs text-text-tertiary">%</span>
                    <button onClick={() => removeItem(b.symbol)} className="text-text-tertiary hover:text-negative" aria-label="Quitar">
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </li>
                )
              })}

              {available.length > 0 && (
                <li className="pt-1">
                  <select
                    value=""
                    onChange={(e) => e.target.value && addItem(e.target.value)}
                    className="w-full rounded-md border border-border bg-[var(--bg-tertiary)] px-2.5 py-1.5 text-xs text-text-secondary"
                  >
                    <option value="">+ Agregar activo…</option>
                    {available.map((a) => (
                      <option key={a.symbol} value={a.symbol}>{a.symbol} — {a.name}</option>
                    ))}
                  </select>
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Reglas de salida */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <div className="mb-1.5 flex items-center gap-1.5">
              <Label className="text-xs text-text-secondary">Stop-loss (cerrar si cae)</Label>
              <Help text="Si una posición pierde este %, el bot sugiere venderla para cortar la pérdida." />
            </div>
            <div className="flex items-center gap-2">
              <Input type="number" value={draft.stopLossPct} onChange={(e) => setDraft((d) => ({ ...d, stopLossPct: parseInt(e.target.value) || 0 }))} className="bg-[var(--bg-tertiary)] font-mono" />
              <span className="text-sm text-text-tertiary">%</span>
            </div>
          </div>
          <div>
            <div className="mb-1.5 flex items-center gap-1.5">
              <Label className="text-xs text-text-secondary">Take-profit (opcional)</Label>
              <Help text="Si una posición gana este %, el bot sugiere tomar la ganancia. Dejalo vacío para no usarlo." />
            </div>
            <div className="flex items-center gap-2">
              <Input
                type="number"
                value={draft.takeProfitPct ?? ""}
                placeholder="—"
                onChange={(e) => setDraft((d) => ({ ...d, takeProfitPct: e.target.value ? parseInt(e.target.value) : undefined }))}
                className="bg-[var(--bg-tertiary)] font-mono"
              />
              <span className="text-sm text-text-tertiary">%</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-border pt-4">
          <span className="text-xs text-text-tertiary">
            Ganancia esperada: <span className="font-mono text-positive">+{profile.expectedReturn[0]}–{profile.expectedReturn[1]}% anual</span>
          </span>
          <Button onClick={save} className="gap-1.5 bg-teal text-[#06241d] hover:bg-teal-hover">
            <Save className="h-4 w-4" /> Guardar plan
          </Button>
        </div>
      </div>
    </Card>
  )
}
