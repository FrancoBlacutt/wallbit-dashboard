import { useMemo } from "react"
import { getPortfolioSnapshot } from "@/lib/portfolio"
import { computeHabits, computeHealth } from "@/lib/metrics"

export function usePortfolio() {
  return useMemo(() => {
    const snapshot = getPortfolioSnapshot()
    const health = computeHealth(snapshot)
    const investedRatio = snapshot.equitiesValue / (snapshot.equitiesValue + snapshot.checkingUSD)
    const habits = computeHabits(investedRatio)
    return { snapshot, health, habits }
  }, [])
}
