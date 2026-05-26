"use client"

import { useMemo } from "react"
import { Lightbulb } from "lucide-react"
import type { CountryRates } from "@/types"
import { buildRateHistory } from "@/lib/exchange-rates"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

export function Recommendation({ country }: { country: CountryRates }) {
  const analysis = useMemo(() => {
    // Use the best market/parallel rate (or official if none) for the recommendation
    const target = country.rates.find((r) => r.kind !== "oficial") ?? country.rates[0]
    if (!target) return null
    const hist = buildRateHistory(target.sell, country.currency + target.kind)
    const vals = hist.map((h) => h.value)
    const max = Math.max(...vals)
    const min = Math.min(...vals)
    const cur = vals[vals.length - 1]
    const pctOfRange = max === min ? 1 : (cur - min) / (max - min)

    let tone: "good" | "neutral" | "wait"
    let text: string
    if (pctOfRange >= 0.8) {
      tone = "good"
      text = `El ${target.label.toLowerCase()} está cerca de su nivel más alto de los últimos 30 días (${(pctOfRange * 100).toFixed(0)}% del rango). Buen momento para retirar a ${country.currency} si lo necesitás.`
    } else if (pctOfRange <= 0.3) {
      tone = "wait"
      text = `El ${target.label.toLowerCase()} está en la parte baja del rango de 30 días (${(pctOfRange * 100).toFixed(0)}%). Si podés esperar, convendría aguardar una mejor cotización.`
    } else {
      tone = "neutral"
      text = `El ${target.label.toLowerCase()} se encuentra en una zona media de su rango de 30 días (${(pctOfRange * 100).toFixed(0)}%). No hay una señal clara para acelerar o postergar el retiro.`
    }
    return { tone, text, target: target.label }
  }, [country])

  if (!analysis) return null

  const styles = {
    good: "border-teal/30 bg-teal/10 text-teal",
    neutral: "border-info/25 bg-info/10 text-info",
    wait: "border-warning/30 bg-warning/10 text-warning",
  }[analysis.tone]

  return (
    <Card className={cn("gap-0 border p-0", styles.split(" ")[0])}>
      <div className="flex items-start gap-3 p-5">
        <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-md", styles)}>
          <Lightbulb className="h-4 w-4" />
        </span>
        <div>
          <h2 className="text-sm font-semibold text-text-primary">Recomendación inteligente</h2>
          <p className="mt-1 text-sm leading-relaxed text-text-secondary">{analysis.text}</p>
        </div>
      </div>
    </Card>
  )
}
