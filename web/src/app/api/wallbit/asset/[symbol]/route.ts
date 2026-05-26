import { NextRequest, NextResponse } from "next/server"
import { callWallbitTool } from "@/lib/wallbit"

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ symbol: string }> }
) {
  try {
    const { symbol } = await params
    const data = await callWallbitTool("get_asset", { symbol: symbol.toUpperCase() })
    return NextResponse.json(data)
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
