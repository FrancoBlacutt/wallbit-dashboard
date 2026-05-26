import { seeded } from "@/lib/utils"

export type TxType = "deposit" | "withdrawal" | "buy" | "sell" | "dividend"

export interface DemoTx {
  id: string
  type: TxType
  symbol?: string
  shares?: number
  amount: number // USD, signed (+ in, - out)
  date: string // ISO
}

const SYMBOLS = ["AAPL", "MSFT", "NVDA", "GOOGL", "AMZN", "TSLA", "JPM", "V", "JNJ", "XOM", "CAT"]

export function getDemoTransactions(count = 32): DemoTx[] {
  const rng = seeded("tx-history-v2")
  const txs: DemoTx[] = []
  const now = new Date()

  for (let i = 0; i < count; i++) {
    const d = new Date(now)
    d.setDate(d.getDate() - Math.floor(i * (1.3 + rng())))
    d.setHours(9 + Math.floor(rng() * 7), Math.floor(rng() * 60))

    const roll = rng()
    let tx: DemoTx
    if (roll < 0.18) {
      tx = { id: `tx${i}`, type: "deposit", amount: Math.round((500 + rng() * 4500) * 100) / 100, date: d.toISOString() }
    } else if (roll < 0.26) {
      tx = { id: `tx${i}`, type: "withdrawal", amount: -Math.round((300 + rng() * 2000) * 100) / 100, date: d.toISOString() }
    } else if (roll < 0.4) {
      const sym = SYMBOLS[Math.floor(rng() * SYMBOLS.length)]
      tx = { id: `tx${i}`, type: "dividend", symbol: sym, amount: Math.round((5 + rng() * 80) * 100) / 100, date: d.toISOString() }
    } else {
      const sym = SYMBOLS[Math.floor(rng() * SYMBOLS.length)]
      const shares = 1 + Math.floor(rng() * 12)
      const price = 80 + rng() * 350
      const amt = Math.round(shares * price * 100) / 100
      const isBuy = rng() < 0.62
      tx = {
        id: `tx${i}`,
        type: isBuy ? "buy" : "sell",
        symbol: sym,
        shares,
        amount: isBuy ? -amt : amt,
        date: d.toISOString(),
      }
    }
    txs.push(tx)
  }
  return txs.sort((a, b) => +new Date(b.date) - +new Date(a.date))
}

export const TX_META: Record<TxType, { label: string; }> = {
  deposit: { label: "Depósito" },
  withdrawal: { label: "Retiro" },
  buy: { label: "Compra" },
  sell: { label: "Venta" },
  dividend: { label: "Dividendo" },
}
