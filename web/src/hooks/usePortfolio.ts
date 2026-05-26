"use client"

import { useMemo } from "react"
import { getPortfolioSnapshot } from "@/lib/portfolio"
import { computeMetrics, computeHabits, computeHealth } from "@/lib/metrics"

/**
 * Memoized portfolio snapshot + derived metrics.
 * Deterministic demo data (the connected Wallbit account has no positions yet).
 */
export function usePortfolio() {
  return useMemo(() => {
    const snapshot = getPortfolioSnapshot()
    const metrics = computeMetrics(snapshot.holdings)
    const health = computeHealth(snapshot)
    const investedRatio =
      snapshot.equitiesValue / (snapshot.equitiesValue + snapshot.checkingUSD)
    const habits = computeHabits(investedRatio)
    return { snapshot, metrics, health, habits, isDemo: true }
  }, [])
}
