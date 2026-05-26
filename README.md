# Wallbit — Dashboard financiero + App móvil

Proyecto de **dashboard financiero personal** para usuarios de Wallbit que cobran en USD y
necesitan una visión consolidada de sus finanzas, con alertas inteligentes, un bot de inversión
automática (DCA) y seguimiento multi-fuente del tipo de cambio.

El repositorio contiene **dos aplicaciones que comparten la misma lógica de negocio**:

| App | Carpeta | Stack | Demo online |
|-----|---------|-------|-------------|
| **Web** | [`web/`](./web) | Next.js 16 · React 19 · Tailwind v4 · Recharts | https://wallbit-web.vercel.app |
| **Móvil** | [`mobile/`](./mobile) | Expo · React Native · react-native-svg | https://wallbit-mobile.vercel.app |

> La móvil corre con **React Native Web** para poder revisarse en el navegador (marco de teléfono
> centrado), pero el código es **React Native nativo** listo para integrarse a una app iOS/Android.

---

## ✨ Funcionalidades

### 1. Dashboard
- **KPIs**: patrimonio total, cuenta corriente y portafolio de acciones (con explicaciones ⓘ).
- **Mapa de calor** del portafolio (treemap: tamaño = peso, color = variación del día).
- **Performance vs S&P 500** normalizado a base 100, con timeframes (1D…ALL).
- **Salud del portafolio** en lenguaje simple para no expertos: nivel de riesgo, diversificación,
  ganancia total, posiciones en verde, mejor/peor posición (cada métrica con su explicación).
- **Posiciones** con sparkline de 30 días y detalle expandible (precio, P&L, máx/mín 52 semanas).
- **Diversificación por sector** (donut) con alerta automática de concentración > 40%.
- **Hábitos del inversor** (racha de depósitos, ratio invertido/líquido, frecuencia, holding).
- **Historial de transacciones** con filtros por tipo.

### 2. Bot de Inversión Automática (DCA)
- **Dollar Cost Averaging semi-automático**: cuando entra un pago, el bot **sugiere** invertir un %
  en una canasta diversificada; el usuario **aprueba con un clic**.
- **Configurable**: perfil de riesgo (Conservador / Moderado / Agresivo), % por aporte, canasta de
  ETFs/acciones con pesos, stop-loss y take-profit, ganancia esperada.
- **Sugerencias inteligentes** ajustadas por el Centro de Oportunidades (caídas del día) y el
  Fear & Greed Index.
- **Modo simulado (paper)**: no toca dinero real; deja un stub documentado para conectar
  `create_trade` del MCP de Wallbit al integrarse.

### 3. Centro de Oportunidades (alertas inteligentes)
- **Fear & Greed Index** (gauge + histórico 30 días + cita de Buffett).
- **Watchlist** con noticias por ticker (se destaca movimiento relevante + noticia del día).
- **Detector de oportunidades**: caídas del día, cerca de máximo de 52 semanas, próximos earnings.
- **Alertas personalizadas**: precio objetivo, variación %, volumen, earnings, cruce de media móvil,
  drawdown — con autocompletado de ticker, canal (InApp/Email) y cooldown.

### 4. Tipo de cambio multi-fuente
- Tabs por país: 🇧🇴 Bolivia · 🇦🇷 Argentina · 🇨🇴 Colombia · 🇲🇽 México · 🇧🇷 Brasil · 🇵🇪 Perú.
- Tasas oficiales, referenciales y **paralelo P2P** (CriptoYa), con **brecha cambiaria** y tendencia.
- **Simulador de retiro** (cuánto recibís en cada tasa) e **histórico de 30 días** por tasa.
- **Recomendación inteligente** de cuándo conviene retirar a moneda local.

---

## 🧱 Arquitectura

Ambas apps comparten la misma **capa de lógica** (TypeScript puro), portada a cada plataforma:

```
web/src/lib  ──┐
               ├─►  portfolio.ts   (portafolio demo determinista + series)
mobile/src/lib ┘    metrics.ts     (riesgo/diversificación → "Salud del portafolio")
                    market.ts      (estado NYSE, Fear & Greed, watchlist, oportunidades)
                    bot.ts         (perfiles de riesgo, motor de sugerencias DCA, simulación)
                    exchange-rates (dolarapi + CriptoYa + er-api, con fallback demo)
                    transactions / utils (formatters, RNG sembrado)
```

- **Web**: UI con Tailwind v4 + componentes shadcn-style, gráficos con Recharts, estado con
  Zustand + persistencia en `localStorage`, datos con TanStack Query. API routes de Next.js
  hacen de proxy al MCP de Wallbit (JSON-RPC) y a las APIs de cotización.
- **Móvil**: UI con primitivas React Native + `react-native-svg` (charts hechos a medida:
  Sparkline, Gauge, LineArea, Donut, Treemap). Persistencia con AsyncStorage. Navegación por tabs.

### Datos
- Portafolio y bot usan **datos demo deterministas** (la cuenta Wallbit de prueba está en $0),
  de modo que la UI siempre se ve poblada y estable.
- Tipo de cambio: **datos en vivo** (dolarapi / CriptoYa / open.er-api) con fallback demo.
- La integración real con Wallbit (saldos y `create_trade`) se hace detrás de un backend con la
  API key; **nunca se expone en el cliente** (ver [`docs/INTEGRATION.md`](./docs/INTEGRATION.md)).

---

## 🚀 Cómo correr

### Web
```bash
cd web
npm install
npm run dev      # http://localhost:3000
```
Opcional (solo para datos reales de Wallbit): crear `web/.env.local` con `WALLBIT_API_KEY=...`.
El demo funciona sin la key.

### Móvil
```bash
cd mobile
npm install
npx expo start --web     # http://localhost:8081 (navegador)
# o `npx expo start` y escanear el QR con Expo Go en el celular
```

---

## 📂 Estructura

```
wallbit-dashboard/
├── web/                 # App web (Next.js)
│   └── src/{app,components,hooks,lib,types}
├── mobile/              # App móvil (Expo / React Native)
│   ├── App.tsx
│   └── src/{screens,components,ui,charts,hooks,lib,theme,types}
├── docs/
│   └── INTEGRATION.md   # Cómo conectar el MCP de Wallbit (saldos + create_trade)
└── README.md
```

---

## 📝 Notas para la revisión
- Los links de demo de arriba son públicos y persistentes.
- El objetivo es validar UX/UI y funcionalidad; la integración a producción (auth, saldos reales,
  ejecución de órdenes) se documenta en `docs/INTEGRATION.md` y queda fuera de este alcance.
