import { cn } from "@/lib/utils"

const PALETTE: Record<string, string> = {
  AAPL: "#A2AAAD", MSFT: "#00A4EF", NVDA: "#76B900", GOOGL: "#4285F4",
  AMZN: "#FF9900", TSLA: "#E82127", JPM: "#117ACA", V: "#1A1F71",
  JNJ: "#D51900", UNH: "#002677", XOM: "#ED1C2E", CAT: "#FFCD11",
  AMD: "#ED1C24", INTC: "#0071C5", META: "#0866FF", PYPL: "#003087",
  SBUX: "#00704A", NKE: "#111111", CRM: "#00A1E0", NFLX: "#E50914",
}

export function TickerLogo({ symbol, size = 32 }: { symbol: string; size?: number }) {
  const bg = PALETTE[symbol] ?? "#3A3A42"
  return (
    <span
      className={cn("inline-grid shrink-0 place-items-center rounded-md font-mono font-semibold text-white")}
      style={{ width: size, height: size, background: bg, fontSize: size * 0.34 }}
      aria-hidden
    >
      {symbol.slice(0, 2)}
    </span>
  )
}
