"use client"

import { useMemo, useState } from "react"
import { Check, Calculator } from "lucide-react"
import type { CountryRates } from "@/types"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn, fmtNum } from "@/lib/utils"

export function WithdrawalSimulator({ country }: { country: CountryRates }) {
  const [amount, setAmount] = useState("1000")
  const usd = parseFloat(amount) || 0

  const rows = useMemo(() => {
    const computed = country.rates.map((r) => ({
      label: r.label,
      source: r.source,
      rate: r.sell,
      receives: usd * r.sell,
    }))
    const best = Math.max(...computed.map((c) => c.receives), 0)
    return computed
      .map((c) => ({ ...c, diff: c.receives - best, isBest: c.receives === best && best > 0 }))
      .sort((a, b) => b.receives - a.receives)
  }, [country, usd])

  return (
    <Card className="gap-0 p-0">
      <div className="flex items-center gap-2 border-b border-border px-5 py-3.5">
        <Calculator className="h-4 w-4 text-teal" />
        <div>
          <h2 className="text-sm font-semibold text-text-primary">Simulador de retiro</h2>
          <p className="text-xs text-text-tertiary">Cuánto recibís en cada tasa</p>
        </div>
      </div>

      <div className="p-5">
        <div className="mb-4 max-w-xs">
          <Label className="mb-1.5 block text-xs text-text-secondary">Monto a retirar (USD)</Label>
          <Input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="bg-[var(--bg-tertiary)] font-mono text-lg"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[420px] text-sm">
            <thead>
              <tr className="border-b border-border text-left text-[11px] uppercase tracking-wide text-text-tertiary">
                <th className="py-2 pr-3 font-medium">Tasa</th>
                <th className="px-3 py-2 text-right font-medium">Recibís ({country.currency})</th>
                <th className="py-2 pl-3 text-right font-medium">vs mejor</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label} className={cn("border-b border-border/60", r.isBest && "bg-teal/[0.06]")}>
                  <td className="py-3 pr-3">
                    <div className="font-medium text-text-primary">{r.label}</div>
                    <div className="text-[11px] text-text-tertiary">@ {fmtNum(r.rate)}</div>
                  </td>
                  <td className="px-3 py-3 text-right font-mono font-semibold text-text-primary">{fmtNum(r.receives, 0)}</td>
                  <td className="py-3 pl-3 text-right">
                    {r.isBest ? (
                      <span className="inline-flex items-center gap-1 font-medium text-teal">
                        <Check className="h-3.5 w-3.5" /> Mejor
                      </span>
                    ) : (
                      <span className="font-mono text-negative">{fmtNum(r.diff, 0)}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Card>
  )
}
