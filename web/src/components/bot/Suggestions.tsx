"use client"

import { useState } from "react"
import { Check, Sparkles, Wand2, X } from "lucide-react"
import { toast } from "sonner"
import { generateSuggestions, type BotConfig, type Suggestion, type SuggestionSource } from "@/lib/bot"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { TickerLogo } from "@/components/ui/ticker-logo"
import { cn, fmtUSD } from "@/lib/utils"

const SOURCE_BADGE: Record<SuggestionSource, { label: string; cls: string }> = {
  dca: { label: "DCA", cls: "bg-teal/15 text-teal" },
  oportunidad: { label: "Oportunidad", cls: "bg-warning/15 text-warning" },
  sentimiento: { label: "Sentimiento", cls: "bg-info/15 text-info" },
}

export function Suggestions({
  config,
  onApprove,
}: {
  config: BotConfig
  onApprove: (s: Suggestion) => void
}) {
  const [amount, setAmount] = useState("1000")
  const [list, setList] = useState<Suggestion[]>([])
  const [generated, setGenerated] = useState(false)

  const generate = () => {
    const pay = parseFloat(amount) || 0
    if (pay <= 0) {
      toast.error("Ingresá un monto de pago válido")
      return
    }
    setList(generateSuggestions(config, pay))
    setGenerated(true)
  }

  const approve = (s: Suggestion) => {
    onApprove(s)
    setList((prev) => prev.filter((x) => x.id !== s.id))
    toast.success(`Invertido ${fmtUSD(s.amountUSD)} en ${s.symbol}`, { description: "Compra simulada registrada." })
  }
  const dismiss = (id: string) => setList((prev) => prev.filter((x) => x.id !== id))

  const totalSuggested = list.reduce((s, x) => s + x.amountUSD, 0)

  return (
    <Card className="gap-0 p-0">
      <div className="flex items-center gap-2 border-b border-border px-5 py-3.5">
        <Sparkles className="h-4 w-4 text-teal" />
        <div>
          <h2 className="text-sm font-semibold text-text-primary">Sugerencias inteligentes</h2>
          <p className="text-xs text-text-tertiary">Aprobás vos. Ajustadas por el mercado de hoy.</p>
        </div>
      </div>

      <div className="border-b border-border p-5">
        <Label className="mb-1.5 block text-xs text-text-secondary">Simular llegada de un pago (USD)</Label>
        <div className="flex gap-2">
          <Input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="bg-[var(--bg-tertiary)] font-mono"
            placeholder="1000"
          />
          <Button onClick={generate} className="shrink-0 gap-1.5 bg-teal text-[#06241d] hover:bg-teal-hover">
            <Wand2 className="h-4 w-4" /> Generar
          </Button>
        </div>
        <p className="mt-1.5 text-[11px] text-text-tertiary">
          El bot invertirá el <span className="text-text-secondary">{config.dcaPercent}%</span> de este pago
          ({fmtUSD(((parseFloat(amount) || 0) * config.dcaPercent) / 100)}) repartido en tu canasta.
        </p>
      </div>

      {list.length === 0 ? (
        <div className="py-10 text-center text-sm text-text-tertiary">
          {generated ? "No hay sugerencias pendientes. ¡Aprobaste todas!" : "Simulá un pago para ver las sugerencias del bot."}
        </div>
      ) : (
        <>
          <ul className="divide-y divide-border">
            {list.map((s) => {
              const badge = SOURCE_BADGE[s.source]
              return (
                <li key={s.id} className="flex items-start gap-3 px-5 py-3.5">
                  <TickerLogo symbol={s.symbol} size={32} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-semibold text-text-primary">{s.symbol}</span>
                      <span className={cn("rounded-sm px-1.5 py-0.5 text-[10px] font-medium", badge.cls)}>{badge.label}</span>
                      <span className="ml-auto font-mono text-sm font-semibold text-text-primary">{fmtUSD(s.amountUSD)}</span>
                    </div>
                    <p className="mt-1 text-xs leading-snug text-text-secondary">{s.reason}</p>
                    <div className="mt-2 flex gap-2">
                      <button
                        onClick={() => approve(s)}
                        className="flex items-center gap-1 rounded-md bg-teal/15 px-2.5 py-1 text-xs font-medium text-teal transition-colors hover:bg-teal/25"
                      >
                        <Check className="h-3.5 w-3.5" /> Aprobar
                      </button>
                      <button
                        onClick={() => dismiss(s.id)}
                        className="flex items-center gap-1 rounded-md border border-border px-2.5 py-1 text-xs text-text-secondary transition-colors hover:border-border-emphasis hover:text-text-primary"
                      >
                        <X className="h-3.5 w-3.5" /> Descartar
                      </button>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
          <div className="flex items-center justify-between border-t border-border px-5 py-3 text-xs">
            <span className="text-text-tertiary">{list.length} sugerencias pendientes</span>
            <span className="font-mono text-text-secondary">Total: {fmtUSD(totalSuggested)}</span>
          </div>
        </>
      )}
    </Card>
  )
}
