# Wallbit Mobile (Expo / React Native)

App móvil del dashboard financiero Wallbit. Parte del monorepo
[`wallbit-dashboard`](../README.md).

**Demo (web preview):** https://wallbit-mobile.vercel.app

> El código es **React Native nativo** (integrable a iOS/Android). Corre en navegador vía
> **React Native Web** para facilitar la revisión, mostrándose dentro de un marco de teléfono.

## Stack
- Expo (SDK 56) · React Native · React Native Web · TypeScript
- `react-native-svg` (gráficos a medida) · Zustand + AsyncStorage · TanStack Query
- Fuentes Inter + JetBrains Mono · íconos `@expo/vector-icons`

## Correr en local
```bash
npm install
npx expo start --web         # navegador → http://localhost:8081
npx expo start               # QR para Expo Go (celular)
npx expo export --platform web   # build estático en dist/
```

## Estructura
```
App.tsx              # entry: fuentes, QueryClient, tab bar, marco de teléfono (web)
src/
├── screens/         # Dashboard, Bot, Alerts, Exchange
├── components/      # bloques compartidos (ScreenHeader…)
├── ui/              # primitivas RN (Card, Txt, Button, Field, Sheet, InfoChip…)
├── charts/          # Sparkline, Gauge, LineArea, Donut, Treemap (react-native-svg)
├── hooks/           # usePortfolio, useBot, useAlerts, useExchangeRates
├── lib/             # lógica de negocio (espejo de la web, adaptada a móvil)
├── theme/           # paleta y tipografía Wallbit
└── types/
```
