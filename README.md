# Hedger

Clickable prototype of an outcome-hedging hub for UK SMEs. Businesses profile their risks, see matched prediction-market contracts (weather, rates and FX, politics and policy), size a hedge, and check out in GBP or stablecoin. All data is mock; no orders or payments.

## Run

```bash
npm install
npm run dev
```

Deploys to Vercel as a standard Next.js app.

## Structure

- `lib/markets.ts` mock contracts, loss estimates, trigger levels, stepped cover and order routing. Swap these for live venue adapters.
- `lib/store.tsx` client state (profile, draft, notes) in localStorage.
- `lib/uk-map.ts` region outlines, simplified from Natural Earth (public domain).
- `app/` screens: home, `/markets`, `/hedge/[id]`, `/checkout`, `/portfolio`, `/profile`.

## Design

A hedge is a printed note (`components/Note.tsx`), used on every screen from sample to purchase to portfolio. Each topic has its own ink, set with `data-ink`: blue for weather, green for money, red for policy. Weather is drawn with contour lines and the rest with banknote linework. Forms are sentences with blanks (`components/Blanks.tsx`).

UI follows the [unslop](https://github.com/heydamir/unslop) guidance by Damir Sokolovsky (CC BY 4.0).
