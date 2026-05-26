import { NextResponse } from "next/server"
import { fetchExchangeRates } from "@/lib/exchange-rates"

export async function GET() {
  try {
    const rates = await fetchExchangeRates()
    return NextResponse.json(rates)
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
