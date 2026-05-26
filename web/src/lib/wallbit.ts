const WALLBIT_MCP_URL = "https://mcp.wallbit.io/mcp"

interface MCPResponse {
  jsonrpc: string
  id: number
  result?: {
    content?: Array<{ type: string; text: string }>
    [key: string]: unknown
  }
  error?: { code: number; message: string }
}

export async function callWallbitTool(
  name: string,
  args: Record<string, unknown> = {}
): Promise<unknown> {
  const apiKey = process.env.WALLBIT_API_KEY
  if (!apiKey) throw new Error("WALLBIT_API_KEY not set")

  const res = await fetch(WALLBIT_MCP_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json",
      "X-API-Key": apiKey,
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      method: "tools/call",
      params: { name, arguments: args },
      id: Date.now(),
    }),
    cache: "no-store",
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Wallbit API error ${res.status}: ${text}`)
  }

  const json: MCPResponse = await res.json()
  if (json.error) throw new Error(`MCP error: ${json.error.message}`)

  // MCP returns content as array of {type, text} — parse the text as JSON
  const content = json.result?.content
  if (Array.isArray(content) && content[0]?.text) {
    try {
      return JSON.parse(content[0].text)
    } catch {
      return content[0].text
    }
  }

  return json.result
}
