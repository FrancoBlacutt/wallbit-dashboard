"use client"

import { Bot, Info } from "lucide-react"
import { RISK_PROFILES, botTotals, type BotConfig, type BotState } from "@/lib/bot"
import { Card } from "@/components/ui/card"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn, fmtPct, fmtSignedUSD, fmtUSD, toneClass } from "@/lib/utils"

export function BotStatusCard({
  config,
  state,
  onToggle,
}: {
  config: BotConfig
  state: BotState
  onToggle: () => void
}) {
  const profile = RISK_PROFILES[config.riskProfile]
  const totals = botTotals(state)

  return (
    <Card className="gap-0 p-0">
      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-teal/15 text-teal">
          <Bot className="h-5 w-5" />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-text-primary">Bot de Inversión Automática (DCA)</h2>
            <Tooltip>
              <TooltipTrigger asChild>
                <button className="text-text-tertiary hover:text-text-secondary" aria-label="Qué es DCA">
                  <Info className="h-3.5 w-3.5" />
                </button>
              </TooltipTrigger>
              <TooltipContent>
                DCA (Dollar Cost Averaging) = invertir de a poco y de forma constante en vez de todo de golpe.
                Reduce el riesgo de entrar en mal momento y te saca la decisión de encima.
              </TooltipContent>
            </Tooltip>
          </div>
          <p className="mt-1 text-sm leading-relaxed text-text-secondary">
            Cada vez que entra un pago, el bot te <span className="text-text-primary">sugiere</span> invertir un
            % en tu canasta diversificada. Vos aprobás con un clic — sin pensarlo demasiado, guiado por las
            señales del mercado.
          </p>
        </div>

        <button
          onClick={onToggle}
          className={cn(
            "shrink-0 rounded-md border px-3 py-1.5 text-sm font-medium transition-colors",
            config.enabled
              ? "border-positive/40 bg-positive/10 text-positive"
              : "border-border bg-[var(--bg-tertiary)] text-text-secondary hover:text-text-primary"
          )}
        >
          {config.enabled ? "● Activo" : "○ Pausado"}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-px border-t border-border bg-border sm:grid-cols-4">
        <Stat label="Perfil" value={profile.label} hint={`Riesgo ${profile.riskLabel.toLowerCase()}`} />
        <Stat label="Por aporte" value={`${config.dcaPercent}%`} hint="de cada pago" />
        <Stat label="Capital invertido" value={fmtUSD(totals.invested)} hint="simulado" />
        <Stat
          label="Rendimiento"
          value={fmtPct(totals.plPct)}
          hint={fmtSignedUSD(totals.plAbs)}
          tone={totals.plAbs}
        />
      </div>
    </Card>
  )
}

function Stat({ label, value, hint, tone }: { label: string; value: string; hint: string; tone?: number }) {
  return (
    <div className="bg-card px-5 py-3.5">
      <div className="text-[11px] text-text-tertiary">{label}</div>
      <div className={cn("mt-0.5 font-mono text-base font-semibold", tone !== undefined ? toneClass(tone) : "text-text-primary")}>
        {value}
      </div>
      <div className="text-[10px] text-text-tertiary">{hint}</div>
    </div>
  )
}
