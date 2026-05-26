"use client"

import { useEffect, useMemo, useState } from "react"
import { create } from "zustand"
import {
  Activity,
  BarChart3,
  Bell,
  CalendarClock,
  GitFork,
  Plus,
  Target,
  TrendingDown,
} from "lucide-react"
import { toast } from "sonner"
import type { Alert, AlertChannel, AlertType } from "@/types"
import { createAlert } from "@/lib/alerts"
import { useAlertStore } from "@/hooks/useAlerts"
import { SPY_TOP } from "@/lib/market"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

/* Shared store so other components can open the modal pre-filled */
interface DialogState {
  open: boolean
  prefillSymbol?: string
  openDialog: (symbol?: string) => void
  setOpen: (o: boolean) => void
}
export const useAlertDialog = create<DialogState>((set) => ({
  open: false,
  prefillSymbol: undefined,
  openDialog: (symbol) => set({ open: true, prefillSymbol: symbol }),
  setOpen: (o) => set({ open: o }),
}))

const TYPES: { type: AlertType; label: string; icon: React.ReactNode; needsSymbol: boolean; desc: string }[] = [
  { type: "price_target", label: "Precio objetivo", icon: <Target className="h-4 w-4" />, needsSymbol: true, desc: "Sube/baja a X" },
  { type: "price_change", label: "Variación %", icon: <Activity className="h-4 w-4" />, needsSymbol: true, desc: "Sesión, semana o mes" },
  { type: "volume", label: "Volumen anormal", icon: <BarChart3 className="h-4 w-4" />, needsSymbol: true, desc: ">X× el promedio" },
  { type: "earnings", label: "Earnings próximos", icon: <CalendarClock className="h-4 w-4" />, needsSymbol: true, desc: "Reporte de resultados" },
  { type: "ma_cross", label: "Cruce de media móvil", icon: <GitFork className="h-4 w-4" />, needsSymbol: true, desc: "MA 50 o 200" },
  { type: "drawdown", label: "Caída desde máximo", icon: <TrendingDown className="h-4 w-4" />, needsSymbol: true, desc: "Drawdown del 52w high" },
]

const CHANNELS: { value: AlertChannel; label: string }[] = [
  { value: "inapp", label: "InApp" },
  { value: "email", label: "Email" },
  { value: "both", label: "Ambos" },
]

export function CreateAlertModal() {
  const { open, prefillSymbol, openDialog, setOpen } = useAlertDialog()
  const addAlert = useAlertStore((s) => s.addAlert)

  const [type, setType] = useState<AlertType>("price_target")
  const [symbol, setSymbol] = useState("")
  const [query, setQuery] = useState("")
  const [direction, setDirection] = useState<"above" | "below">("above")
  const [threshold, setThreshold] = useState("")
  const [win, setWin] = useState<"session" | "week" | "month">("session")
  const [ma, setMa] = useState<50 | 200>(50)
  const [channel, setChannel] = useState<AlertChannel>("inapp")
  const [cooldown, setCooldown] = useState(60)

  useEffect(() => {
    if (open && prefillSymbol) {
      setSymbol(prefillSymbol)
      setQuery(prefillSymbol)
    }
  }, [open, prefillSymbol])

  const suggestions = useMemo(() => {
    const q = query.trim().toUpperCase()
    if (!q) return []
    return SPY_TOP.filter((t) => t.symbol.includes(q) || t.name.toUpperCase().includes(q)).slice(0, 6)
  }, [query])

  const meta = TYPES.find((t) => t.type === type)!
  const preview = useMemo(
    () => buildLabel(type, symbol, direction, threshold, win, ma),
    [type, symbol, direction, threshold, win, ma]
  )

  const reset = () => {
    setType("price_target"); setSymbol(""); setQuery(""); setDirection("above")
    setThreshold(""); setWin("session"); setMa(50); setChannel("inapp"); setCooldown(60)
  }

  const submit = () => {
    if (meta.needsSymbol && !symbol) {
      toast.error("Seleccioná un ticker")
      return
    }
    const thr = parseFloat(threshold) || 0
    const alert: Alert = createAlert({
      type,
      label: preview,
      channel,
      cooldownMinutes: cooldown,
      condition: {
        symbol: symbol || undefined,
        threshold: thr,
        direction,
        window: type === "price_change" ? win : undefined,
        ma: type === "ma_cross" ? ma : undefined,
      },
    })
    addAlert(alert)
    toast.success("Alerta creada", { description: preview })
    reset()
    setOpen(false)
  }

  return (
    <>
      <Button onClick={() => openDialog()} className="gap-1.5 bg-teal text-[#06241d] hover:bg-teal-hover">
        <Plus className="h-4 w-4" /> Nueva alerta
      </Button>

      <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) reset() }}>
        <DialogContent className="border-border bg-card elevated sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-text-primary">
              <Bell className="h-4 w-4 text-teal" /> Nueva alerta
            </DialogTitle>
          </DialogHeader>

          <div className="max-h-[68vh] space-y-4 overflow-y-auto pr-1">
            {/* Type selector */}
            <div>
              <Label className="mb-2 block text-xs text-text-secondary">Tipo de alerta</Label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {TYPES.map((t) => (
                  <button
                    key={t.type}
                    type="button"
                    onClick={() => setType(t.type)}
                    className={cn(
                      "flex flex-col items-start gap-1 rounded-md border p-2.5 text-left transition-colors",
                      type === t.type
                        ? "border-teal/50 bg-teal/10"
                        : "border-border bg-[var(--bg-tertiary)] hover:border-border-emphasis"
                    )}
                  >
                    <span className={cn(type === t.type ? "text-teal" : "text-text-tertiary")}>{t.icon}</span>
                    <span className="text-xs font-medium text-text-primary">{t.label}</span>
                    <span className="text-[10px] text-text-tertiary">{t.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Ticker autocomplete */}
            {meta.needsSymbol && (
              <div className="relative">
                <Label className="mb-1.5 block text-xs text-text-secondary">Ticker</Label>
                <Input
                  value={query}
                  onChange={(e) => { setQuery(e.target.value); setSymbol("") }}
                  placeholder="Buscar AAPL, NVDA…"
                  className="bg-[var(--bg-tertiary)] font-mono"
                />
                {suggestions.length > 0 && !symbol && (
                  <ul className="absolute z-10 mt-1 w-full overflow-hidden rounded-md border border-border bg-[var(--bg-tertiary)] elevated">
                    {suggestions.map((s) => (
                      <li key={s.symbol}>
                        <button
                          type="button"
                          onClick={() => { setSymbol(s.symbol); setQuery(s.symbol) }}
                          className="flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-background"
                        >
                          <span className="font-mono font-medium text-text-primary">{s.symbol}</span>
                          <span className="truncate text-xs text-text-tertiary">{s.name}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* Type-specific numeric inputs */}
            {(type === "price_target" || type === "drawdown" || type === "volume" || type === "price_change") && (
              <div className="grid grid-cols-2 gap-3">
                {type === "price_target" && (
                  <div>
                    <Label className="mb-1.5 block text-xs text-text-secondary">Dirección</Label>
                    <div className="flex gap-1.5">
                      {(["above", "below"] as const).map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => setDirection(d)}
                          className={cn(
                            "flex-1 rounded-md border px-2 py-1.5 text-xs transition-colors",
                            direction === d ? "border-teal/50 bg-teal/10 text-teal" : "border-border text-text-secondary"
                          )}
                        >
                          {d === "above" ? "Sube a" : "Baja a"}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                <div className={cn(type !== "price_target" && "col-span-2")}>
                  <Label className="mb-1.5 block text-xs text-text-secondary">
                    {type === "price_target" ? "Precio objetivo ($)" :
                     type === "price_change" ? "Variación (%)" :
                     type === "volume" ? "Múltiplo (×)" : "Caída (%)"}
                  </Label>
                  <Input
                    type="number"
                    value={threshold}
                    onChange={(e) => setThreshold(e.target.value)}
                    placeholder={type === "price_target" ? "210.00" : type === "volume" ? "3" : "5"}
                    className="bg-[var(--bg-tertiary)] font-mono"
                  />
                </div>
              </div>
            )}

            {type === "price_change" && (
              <div>
                <Label className="mb-1.5 block text-xs text-text-secondary">Ventana</Label>
                <div className="flex gap-1.5">
                  {(["session", "week", "month"] as const).map((w) => (
                    <button key={w} type="button" onClick={() => setWin(w)}
                      className={cn("flex-1 rounded-md border px-2 py-1.5 text-xs transition-colors",
                        win === w ? "border-teal/50 bg-teal/10 text-teal" : "border-border text-text-secondary")}>
                      {w === "session" ? "Sesión" : w === "week" ? "Semana" : "Mes"}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {type === "ma_cross" && (
              <div>
                <Label className="mb-1.5 block text-xs text-text-secondary">Media móvil</Label>
                <div className="flex gap-1.5">
                  {([50, 200] as const).map((m) => (
                    <button key={m} type="button" onClick={() => setMa(m)}
                      className={cn("flex-1 rounded-md border px-2 py-1.5 text-xs transition-colors",
                        ma === m ? "border-teal/50 bg-teal/10 text-teal" : "border-border text-text-secondary")}>
                      MA {m}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Channel + cooldown */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="mb-1.5 block text-xs text-text-secondary">Canal</Label>
                <div className="flex gap-1.5">
                  {CHANNELS.map((c) => (
                    <button key={c.value} type="button" onClick={() => setChannel(c.value)}
                      className={cn("flex-1 rounded-md border px-2 py-1.5 text-xs transition-colors",
                        channel === c.value ? "border-teal/50 bg-teal/10 text-teal" : "border-border text-text-secondary")}>
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <Label className="mb-1.5 block text-xs text-text-secondary">Cooldown (min)</Label>
                <Input type="number" value={cooldown} onChange={(e) => setCooldown(parseInt(e.target.value) || 0)}
                  className="bg-[var(--bg-tertiary)] font-mono" />
              </div>
            </div>

            {/* Preview */}
            <div className="rounded-md border border-teal/30 bg-teal/5 px-3 py-2.5">
              <span className="text-[10px] uppercase tracking-wide text-text-tertiary">Vista previa</span>
              <p className="mt-0.5 text-sm text-text-primary">{preview}</p>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => { reset(); setOpen(false) }}>Cancelar</Button>
            <Button onClick={submit} className="bg-teal text-[#06241d] hover:bg-teal-hover">Crear alerta</Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

function buildLabel(
  type: AlertType,
  symbol: string,
  direction: "above" | "below",
  threshold: string,
  win: "session" | "week" | "month",
  ma: 50 | 200
): string {
  const s = symbol || "—"
  const t = threshold || "X"
  const w = win === "session" ? "en la sesión" : win === "week" ? "en la semana" : "en el mes"
  switch (type) {
    case "price_target": return `${s} ${direction === "above" ? "sube a" : "baja a"} $${t}`
    case "price_change": return `${s} varía ${t}% ${w}`
    case "volume": return `${s} supera ${t}× su volumen promedio`
    case "earnings": return `${s} reporta earnings próximamente`
    case "ma_cross": return `${s} cruza su media móvil de ${ma} días`
    case "drawdown": return `${s} cae ${t}% desde su máximo de 52 semanas`
    default: return `Alerta sobre ${s}`
  }
}
