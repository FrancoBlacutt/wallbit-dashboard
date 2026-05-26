"use client"

import { useState } from "react"
import { useExchangeRates } from "@/hooks/useExchangeRates"
import { DashboardHeader } from "@/components/dashboard/DashboardHeader"
import { RateCard } from "@/components/exchange/RateCard"
import { RateHistory } from "@/components/exchange/RateHistory"
import { WithdrawalSimulator } from "@/components/exchange/WithdrawalSimulator"
import { Recommendation } from "@/components/exchange/Recommendation"
import { Card } from "@/components/ui/card"
import type { CountryCode } from "@/types"
import { cn, fmtNum } from "@/lib/utils"

const ORDER: CountryCode[] = ["BO", "AR", "CO", "MX", "BR", "PE"]
const FLAGS: Record<CountryCode, { flag: string; name: string }> = {
  BO: { flag: "🇧🇴", name: "Bolivia" },
  AR: { flag: "🇦🇷", name: "Argentina" },
  CO: { flag: "🇨🇴", name: "Colombia" },
  MX: { flag: "🇲🇽", name: "México" },
  BR: { flag: "🇧🇷", name: "Brasil" },
  PE: { flag: "🇵🇪", name: "Perú" },
}

export default function ExchangePage() {
  const { data, isLoading } = useExchangeRates()
  const [code, setCode] = useState<CountryCode>("BO")

  const country = data?.countries[code]
  const brecha =
    country?.official && country?.parallel && country.parallel !== country.official
      ? ((country.parallel - country.official) / country.official) * 100
      : null

  return (
    <div className="px-6 pb-10">
      <DashboardHeader title="Tipo de cambio" subtitle="Multi-fuente · oficial, referencial y paralelo P2P" />

      {/* Sticky country tabs */}
      <div className="sticky top-[73px] z-20 -mx-6 mb-6 border-b border-border bg-background/85 px-6 py-2 backdrop-blur-md">
        <div className="flex gap-1 overflow-x-auto">
          {ORDER.map((c) => (
            <button
              key={c}
              onClick={() => setCode(c)}
              className={cn(
                "flex items-center gap-2 whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                code === c ? "bg-teal/15 text-teal" : "text-text-secondary hover:bg-[var(--bg-tertiary)] hover:text-text-primary"
              )}
            >
              <span>{FLAGS[c].flag}</span>
              {FLAGS[c].name}
            </button>
          ))}
        </div>
      </div>

      {isLoading || !country ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-44 animate-pulse rounded-[10px] bg-card" />
          ))}
        </div>
      ) : country.rates.length === 0 ? (
        <Card className="p-8 text-center text-sm text-text-tertiary">
          No hay cotizaciones disponibles para {FLAGS[code].name} en este momento.
        </Card>
      ) : (
        <div className="space-y-6">
          {/* Brecha summary */}
          {brecha !== null && (
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-[10px] border border-border bg-card px-5 py-4">
              <div>
                <span className="text-xs text-text-tertiary">Brecha cambiaria (oficial vs paralelo)</span>
                <div className={cn("font-mono text-2xl font-semibold", brecha > 20 ? "text-warning" : "text-text-primary")}>
                  +{brecha.toFixed(1)}%
                </div>
              </div>
              <div className="h-8 w-px bg-border" />
              <div className="text-xs text-text-secondary">
                Oficial <span className="font-mono text-text-primary">{fmtNum(country.official)}</span> · Paralelo{" "}
                <span className="font-mono text-teal">{fmtNum(country.parallel)}</span> {country.currency}
              </div>
            </div>
          )}

          {/* Rate cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {country.rates.map((r) => (
              <RateCard key={r.kind} rate={r} official={country.official} currency={country.currency} />
            ))}
          </div>

          <Recommendation country={country} />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <WithdrawalSimulator country={country} />
            <RateHistory country={country} />
          </div>
        </div>
      )}
    </div>
  )
}
