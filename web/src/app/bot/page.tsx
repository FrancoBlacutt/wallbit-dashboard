"use client"

import { DashboardHeader } from "@/components/dashboard/DashboardHeader"
import { BotStatusCard } from "@/components/bot/BotStatusCard"
import { BotConfig } from "@/components/bot/BotConfig"
import { Suggestions } from "@/components/bot/Suggestions"
import { BotPositions } from "@/components/bot/BotPositions"
import { useBot } from "@/hooks/useBot"
import { Info } from "lucide-react"

export default function BotPage() {
  const { config, state, initialized, applyRiskProfile, saveConfig, toggleEnabled, approveSuggestion } = useBot()

  if (!initialized) {
    return (
      <div className="px-6 pb-10">
        <DashboardHeader title="Bot de Inversión" subtitle="DCA automático y semi-asistido" />
        <div className="space-y-6">
          {[1, 2, 3].map((i) => <div key={i} className="h-40 animate-pulse rounded-[10px] bg-card" />)}
        </div>
      </div>
    )
  }

  return (
    <div className="px-6 pb-10">
      <DashboardHeader title="Bot de Inversión" subtitle="DCA automático y semi-asistido" />

      <div className="mb-4 flex items-center gap-2 rounded-md border border-info/25 bg-info/10 px-3 py-2 text-xs text-text-secondary">
        <Info className="h-3.5 w-3.5 shrink-0 text-info" />
        Modo simulado (paper): las inversiones no usan plata real. Ideal para probar tu estrategia sin riesgo.
      </div>

      <div className="space-y-6">
        <BotStatusCard config={config} state={state} onToggle={toggleEnabled} />

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <BotConfig config={config} onApplyProfile={applyRiskProfile} onSave={saveConfig} />
          <Suggestions config={config} onApprove={approveSuggestion} />
        </div>

        <BotPositions state={state} />
      </div>
    </div>
  )
}
