# Hedger

Clickable prototype of an outcome-hedging hub for UK SMEs. Businesses profile their risks, see matched prediction-market contracts (weather, rates and FX, politics and policy), size a hedge, and check out in GBP or stablecoin. All data is mock; no orders or payments.

## Run

```bash
npm install
npm run dev
```

Deploys to Vercel as a standard Next.js app.

## Structure

- `lib/markets.ts` mock venue data and pricing. Swap these functions for live venue adapters.
- `lib/markets.ts` also holds the loss estimates, trigger levels, stepped cover and order routing across venues.
- `lib/store.tsx` client state (profile, draft hedge, positions) in localStorage.
- `lib/uk-map.ts` region outlines, simplified from Natural Earth (public domain).
- `components/Simulator.tsx` drag an outcome and see loss, payout and net position.
- `components/Backdrop.tsx` moving patterns: contours for weather and the map, banknote linework for money and policy.
- `components/RiskMap.tsx` UK map of local events.
- `app/` screens: landing, `/profile`, `/markets`, `/hedge/[id]`, `/checkout`, `/portfolio`.

UI follows the [unslop](https://github.com/heydamir/unslop) guidance by Damir Sokolovsky (CC BY 4.0).
