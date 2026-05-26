import { NextResponse } from "next/server"
import { callWallbitTool } from "@/lib/wallbit"

export async function GET() {
  try {
    const [checking, stocks] = await Promise.all([
      callWallbitTool("get_checking_balance"),
      callWallbitTool("get_stocks_balance"),
    ])
    return NextResponse.json({ checking, stocks })
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
