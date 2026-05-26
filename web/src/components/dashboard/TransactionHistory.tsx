"use client"

import { useMemo, useState } from "react"
import { ArrowDownToLine, ArrowUpFromLine, Coins, ShoppingCart, Tag } from "lucide-react"
import { getDemoTransactions, TX_META, type TxType } from "@/lib/transactions"
import { Card } from "@/components/ui/card"
import { TickerLogo } from "@/components/ui/ticker-logo"
import { cn, fmtSignedUSD } from "@/lib/utils"

const ICONS: Record<TxType, { icon: React.ReactNode; bg: string }> = {
  deposit: { icon: <ArrowDownToLine className="h-3.5 w-3.5" />, bg: "bg-positive/15 text-positive" },
  withdrawal: { icon: <ArrowUpFromLine className="h-3.5 w-3.5" />, bg: "bg-negative/15 text-negative" },
  buy: { icon: <ShoppingCart className="h-3.5 w-3.5" />, bg: "bg-info/15 text-info" },
  sell: { icon: <Tag className="h-3.5 w-3.5" />, bg: "bg-warning/15 text-warning" },
  dividend: { icon: <Coins className="h-3.5 w-3.5" />, bg: "bg-teal/15 text-teal" },
}

const FILTERS: { value: TxType | "all"; label: string }[] = [
  { value: "all", label: "Todos" },
  { value: "deposit", label: "Depósitos" },
  { value: "withdrawal", label: "Retiros" },
  { value: "buy", label: "Compras" },
  { value: "sell", label: "Ventas" },
  { value: "dividend", label: "Dividendos" },
]

export function TransactionHistory() {
  const all = useMemo(() => getDemoTransactions(32), [])
  const [filter, setFilter] = useState<TxType | "all">("all")

  const rows = (filter === "all" ? all : all.filter((t) => t.type === filter)).slice(0, 20)

  return (
    <Card className="gap-0 p-0">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3.5">
        <div>
          <h2 className="text-sm font-semibold text-text-primary">Historial de transacciones</h2>
          <p className="text-xs text-text-tertiary">Últimos movimientos</p>
        </div>
        <div className="flex flex-wrap gap-1">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={cn(
                "rounded-sm px-2.5 py-1 text-xs font-medium transition-colors",
                filter === f.value
                  ? "bg-teal/15 text-teal"
                  : "text-text-tertiary hover:bg-[var(--bg-tertiary)] hover:text-text-secondary"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <ul className="divide-y divide-border">
        {rows.map((t) => {
          const meta = ICONS[t.type]
          const date = new Date(t.date)
          return (
            <li key={t.id} className="flex items-center gap-3 px-5 py-3">
              <span className={cn("grid h-8 w-8 place-items-center rounded-md", meta.bg)}>{meta.icon}</span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-text-primary">{TX_META[t.type].label}</span>
                  {t.symbol && (
                    <span className="flex items-center gap-1 font-mono text-xs text-text-secondary">
                      <TickerLogo symbol={t.symbol} size={16} />
                      {t.symbol}
                    </span>
                  )}
                </div>
                <span className="text-xs text-text-tertiary">
                  {date.toLocaleDateString("es-AR", { day: "2-digit", month: "short", year: "numeric" })}
                  {t.shares ? ` · ${t.shares} shares` : ""}
                </span>
              </div>
              <span className={cn("font-mono text-sm font-medium", t.amount >= 0 ? "text-positive" : "text-text-primary")}>
                {fmtSignedUSD(t.amount)}
              </span>
            </li>
          )
        })}
        {rows.length === 0 && (
          <li className="px-5 py-10 text-center text-sm text-text-tertiary">Sin transacciones de este tipo</li>
        )}
      </ul>
    </Card>
  )
}
