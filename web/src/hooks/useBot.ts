"use client"

import { useEffect } from "react"
import { create } from "zustand"
import {
  BotConfig,
  BotState,
  RISK_PROFILES,
  RiskKey,
  Suggestion,
  botTotals,
  defaultConfig,
  emptyState,
  loadBot,
  saveBot,
  simulateBuy,
} from "@/lib/bot"

interface BotStore {
  config: BotConfig
  state: BotState
  initialized: boolean
  init: () => void
  saveConfig: (config: BotConfig) => void
  applyRiskProfile: (key: RiskKey) => void
  toggleEnabled: () => void
  approveSuggestion: (s: Suggestion) => void
}

export const useBotStore = create<BotStore>((set, get) => ({
  config: defaultConfig(),
  state: emptyState(),
  initialized: false,
  init: () => {
    if (get().initialized) return
    const { config, state } = loadBot()
    set({ config, state, initialized: true })
  },
  saveConfig: (config) => {
    set({ config })
    saveBot({ config, state: get().state })
  },
  applyRiskProfile: (key) => {
    const profile = RISK_PROFILES[key]
    const config: BotConfig = {
      ...get().config,
      riskProfile: key,
      basket: profile.basket.map((b) => ({ ...b })),
      stopLossPct: profile.stopLossDefault,
    }
    set({ config })
    saveBot({ config, state: get().state })
  },
  toggleEnabled: () => {
    const config = { ...get().config, enabled: !get().config.enabled }
    set({ config })
    saveBot({ config, state: get().state })
  },
  approveSuggestion: (s) => {
    const state = simulateBuy(get().state, s)
    set({ state })
    saveBot({ config: get().config, state })
  },
}))

export function useBot() {
  const store = useBotStore()
  useEffect(() => {
    store.init()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return store
}

/** Valor de mercado simulado del bot (para el patrimonio del dashboard). */
export function useBotValue(): number {
  const state = useBotStore((s) => s.state)
  return botTotals(state).value
}
