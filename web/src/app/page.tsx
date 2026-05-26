"use client"

import { usePortfolio } from "@/hooks/usePortfolio"
import { useBotValue } from "@/hooks/useBot"
import { useExchangeRates } from "@/hooks/useExchangeRates"
import { useAlertEvaluator } from "@/hooks/useAlerts"
import { DashboardHeader } from "@/components/dashboard/DashboardHeader"
import { KpiCards } from "@/components/dashboard/KpiCards"
import { Heatmap } from "@/components/dashboard/Heatmap"
import { PerformanceChart } from "@/components/dashboard/PerformanceChart"
import { PortfolioHealth } from "@/components/dashboard/PortfolioHealth"
import { PositionsTable } from "@/components/dashboard/PositionsTable"
import { SectorDonut } from "@/components/dashboard/SectorDonut"
import { InvestorHabits } from "@/components/dashboard/InvestorHabits"
import { TransactionHistory } from "@/components/dashboard/TransactionHistory"
import { Info } from "lucide-react"

export default function DashboardPage() {
  const { snapshot, health, habits } = usePortfolio()
  const botValue = useBotValue()
  const { data: ratesData } = useExchangeRates()

  // Feed the alert engine with current portfolio + rates
  const assetPrices = Object.fromEntries(snapshot.holdings.map((h) => [h.symbol, h.price]))
  const exchangeRateMap: Record<string, number> = {
    ARS_BLUE: ratesData?.countries.AR.rates.find((r) => r.kind === "blue")?.sell ?? 0,
    ARS_OFICIAL: ratesData?.countries.AR.official ?? 0,
    COP: ratesData?.countries.CO.official ?? 0,
    MXN: ratesData?.countries.MX.official ?? 0,
    BOB: ratesData?.countries.BO.parallel ?? 0,
    BRL: ratesData?.countries.BR.official ?? 0,
    PEN: ratesData?.countries.PE.official ?? 0,
  }
  useAlertEvaluator({
    portfolioValue: snapshot.equitiesValue,
    assetPrices,
    exchangeRates: exchangeRateMap,
  })

  return (
    <div className="px-6 pb-10">
      <DashboardHeader title="Dashboard" subtitle="Tu visión consolidada en tiempo real" />

      <div className="mb-4 flex items-center gap-2 rounded-md border border-info/25 bg-info/10 px-3 py-2 text-xs text-text-secondary">
        <Info className="h-3.5 w-3.5 shrink-0 text-info" />
        Datos de demostración: tu cuenta Wallbit aún no registra posiciones. Cuando operes, el dashboard se poblará con datos reales vía MCP.
      </div>

      <div className="space-y-6">
        {/* Row 1 — KPIs */}
        <KpiCards s={snapshot} botValue={botValue} />

        {/* Row 2 — Heatmap */}
        <Heatmap holdings={snapshot.holdings} />

        {/* Row 3 — Performance + Metrics */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <PerformanceChart holdings={snapshot.holdings} />
          </div>
          <PortfolioHealth h={health} />
        </div>

        {/* Row 4 — Positions */}
        <PositionsTable holdings={snapshot.holdings} />

        {/* Row 5 — Sector + Habits */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <SectorDonut holdings={snapshot.holdings} />
          <InvestorHabits h={habits} />
        </div>

        {/* Row 6 — Transactions */}
        <TransactionHistory />
      </div>
    </div>
  )
}
