import { NextRequest, NextResponse } from "next/server"
import { callWallbitTool } from "@/lib/wallbit"

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const page = Number(searchParams.get("page") ?? 1)
    const limit = Number(searchParams.get("limit") ?? 10)
    const status = searchParams.get("status") ?? undefined

    const data = await callWallbitTool("list_transactions", {
      page,
      limit,
      ...(status ? { status } : {}),
    })
    return NextResponse.json(data)
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
