# Wallbit Web (Next.js)

App web del dashboard financiero Wallbit. Parte del monorepo
[`wallbit-dashboard`](../README.md).

**Demo:** https://wallbit-web.vercel.app

## Stack
- Next.js 16 (App Router) · React 19 · TypeScript
- Tailwind CSS v4 + componentes shadcn-style
- Recharts (gráficos) · Zustand (estado) · TanStack Query (fetching)

## Correr en local
```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # build de producción
```

## Variables de entorno (opcional)
Solo para datos reales de Wallbit. El demo funciona sin esto.
```
# .env.local
WALLBIT_API_KEY=<tu-api-key>
```

## Estructura
```
src/
├── app/            # rutas (/, /bot, /alerts, /exchange) + API routes
├── components/     # UI por sección (dashboard, bot, alerts, exchange) + ui/ primitivas
├── hooks/          # usePortfolio, useBot, useAlerts, useExchangeRates
├── lib/            # lógica de negocio (portfolio, metrics, market, bot, exchange-rates)
└── types/
```

Ver [`../docs/INTEGRATION.md`](../docs/INTEGRATION.md) para conectar el MCP de Wallbit.
