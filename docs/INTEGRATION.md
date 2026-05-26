# Integración con Wallbit (producción)

Este proyecto está pensado para integrarse a la plataforma Wallbit. Hoy funciona con **datos demo**
y la ejecución del bot es **simulada**. Esta guía describe cómo conectar los datos y la operación
reales de forma segura.

## 1. MCP de Wallbit

Wallbit expone un servidor MCP (`https://mcp.wallbit.io/mcp`, JSON-RPC 2.0) con herramientas:

| Tool | Uso |
|------|-----|
| `get_checking_balance` | Saldo de cuenta corriente |
| `get_stocks_balance` | Posiciones de acciones |
| `list_transactions` | Historial de movimientos |
| `get_asset` | Info de un activo por símbolo |
| `create_trade` | Crear orden de compra/venta |

### Seguridad de la API key
La API key **nunca** debe vivir en el cliente. En la web ya se usa el patrón correcto: las
**API routes de Next.js** (`web/src/app/api/wallbit/*`) actúan de proxy y leen la key desde el
entorno del servidor (`web/src/lib/wallbit.ts` → `callWallbitTool`).

```
Cliente → /api/wallbit/* (servidor Next) → MCP Wallbit (header X-API-Key)
```

Para la app móvil, las llamadas reales deben pasar por **el mismo backend** (o las API routes de la
web), no directamente desde el dispositivo.

## 2. Reemplazar datos demo por reales

- **Portafolio**: hoy `lib/portfolio.ts` genera datos deterministas. Para datos reales, mapear la
  respuesta de `get_stocks_balance` / `get_checking_balance` al tipo `Holding` / `PortfolioSnapshot`.
- **Transacciones**: reemplazar `getDemoTransactions()` por `list_transactions`.
- **Bot (ejecución real)**: en `lib/bot.ts` existe el stub `executeReal(suggestion)`. Para activarlo:
  1. Crear `POST /api/wallbit/trade` que llame `callWallbitTool("create_trade", { symbol, direction, order_type, amount })`.
  2. Al aprobar una sugerencia, invocar ese endpoint en lugar de `simulateBuy`.
  3. Requiere saldo disponible en la cuenta.

## 3. Variables de entorno

La web lee la key desde una variable de entorno del servidor (definida en `web/.env.local` en local,
o en el panel de variables del hosting en producción). El nombre de la variable es `WALLBIT_API_KEY`.

El demo funciona **sin** esta variable (usa datos demo y APIs públicas de cotización).
