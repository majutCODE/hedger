"use client";
import Link from "next/link";
import { useState } from "react";
import AnimatedNumber from "@/components/AnimatedNumber";
import Backdrop from "@/components/Backdrop";
import OddsBar from "@/components/OddsBar";
import { bestQuote, getMarket, gbp, sellPrice, stepQuotes } from "@/lib/markets";
import { useStore, type Position } from "@/lib/store";

const date = (s: string | number) =>
  new Date(s).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

const COLS = "md:grid-cols-[1fr_140px_100px_100px_100px_120px]";

export default function PortfolioPage() {
  const { state, loaded, reset, sellPosition, showExamples } = useStore();
  const [selling, setSelling] = useState<string | null>(null);
  if (!loaded) return <div className="min-h-[640px]" />;

  const row = (p: Position) => {
    const m = getMarket(p.marketId)!;
    const value = p.legs.reduce((s, l) => s + l.contracts * sellPrice(stepQuotes(m, l.strike)), 0);
    return { p, m, value, payout: p.legs.reduce((s, l) => s + l.contracts, 0) };
  };
  const open = state.positions.filter((p) => !p.closed).map(row);
  const closed = state.positions.filter((p) => p.closed).map(row);
  const examples = state.positions.some((p) => p.example);

  const cost = open.reduce((s, r) => s + r.p.cost, 0);
  const value = open.reduce((s, r) => s + r.value, 0);
  const change = Math.round(value) - Math.round(cost);
  const stats = [
    { label: "Highest payout", v: open.reduce((s, r) => s + r.payout, 0), f: (n: number) => gbp(n), accent: true },
    { label: "Premium paid", v: cost, f: (n: number) => gbp(n) },
    { label: "Value if sold today", v: value, f: (n: number) => gbp(n), sub: open.length ? `${change < 0 ? "" : "+"}${gbp(change)} vs paid` : "", pos: change >= 0 },
    { label: "Open hedges", v: open.length, f: (n: number) => String(Math.round(n)) },
  ];

  return (
    <div className="space-y-8">
      <Backdrop pattern="banknote" />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[32px] font-medium leading-tight">Portfolio</h1>
          <p className="mt-2 text-fg2">
            {examples ? "Example hedges for a café" : (state.profile?.business ?? "Your business")} · as of {date(Date.now())}
          </p>
        </div>
        <Link href="/markets" className="btn">Add a hedge</Link>
      </div>

      {!state.positions.length ? (
        <div className="card py-12 text-center">
          <p className="font-medium">No hedges yet</p>
          <p className="mt-1 text-fg2">Place one from the marketplace, or load an example to look around</p>
          <button className="btn-ghost mt-6" onClick={showExamples}>Show example portfolio</button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
            {stats.map((s) => (
              <div key={s.label} className="card">
                <div className="text-sm text-fg2">{s.label}</div>
                <div className={`mt-2 text-2xl font-medium leading-none md:text-[28px] ${s.accent ? "text-accent" : ""}`}>
                  <AnimatedNumber value={s.v} format={s.f} />
                </div>
                {s.sub && <div className={`meta mt-2 ${s.pos ? "!text-pos" : "!text-neg"}`}>{s.sub}</div>}
              </div>
            ))}
          </div>

          {open.length > 0 && (
            <div className="overflow-hidden rounded-xl border border-line bg-card">
              <div className={`hidden ${COLS} gap-4 border-b border-line px-6 py-3 text-sm text-fg3 md:grid`}>
                <span>Hedge</span><span>Chance now</span><span className="text-right">Paid</span><span className="text-right">Value now</span><span className="text-right">Payout</span><span />
              </div>
              {open.map(({ p, m, value, payout }) => (
                <div key={p.id} className={`grid grid-cols-3 gap-x-4 gap-y-3 border-b border-line px-5 py-4 last:border-0 ${COLS} md:items-center md:px-6`}>
                  <div className="col-span-3 md:col-span-1">
                    <div className="font-medium">{m.title}</div>
                    {p.legs.length > 1 && <p className="mt-1 text-sm text-fg2">Stepped cover, {p.legs.length} levels</p>}
                    <p className="meta mt-1">Opened {date(p.opened)} · {p.venues.join(", ")} · resolves {m.resolves} · settles in {p.settlement === "GBP" ? "GBP" : "USDC"}</p>
                  </div>
                  <div className="col-span-3 md:col-span-1"><OddsBar p={bestQuote(m).price} /></div>
                  {([["Paid", p.cost, ""], ["Value now", value, value >= p.cost ? "text-pos" : "text-neg"], ["Payout", payout, "text-accent"]] as const).map(([k, v, c]) => (
                    <div key={k} className="md:text-right">
                      <div className="text-xs text-fg3 md:hidden">{k}</div>
                      <span className={`font-mono text-sm ${c}`}>{gbp(v)}</span>
                    </div>
                  ))}
                  <div className="col-span-3 flex gap-4 text-sm md:col-span-1 md:flex-col md:items-end md:gap-1">
                    {selling === p.id ? (
                      <>
                        <button className="min-h-8 font-medium underline underline-offset-4" onClick={() => { sellPosition(p.id, value); setSelling(null); }}>Sell for {gbp(value)}</button>
                        <button className="min-h-8 text-fg2" onClick={() => setSelling(null)}>Keep it</button>
                      </>
                    ) : (
                      <button className="min-h-8 underline underline-offset-4" onClick={() => setSelling(p.id)} aria-label={`Sell ${m.title}`}>Sell early</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {closed.length > 0 && (
            <section>
              <h2 className="font-medium">Sold early</h2>
              <ul className="mt-3 rounded-xl border border-line bg-card">
                {closed.map(({ p, m }) => (
                  <li key={p.id} className="flex flex-wrap justify-between gap-2 border-b border-line px-5 py-4 text-sm last:border-0 md:px-6">
                    <span>{m.title}</span>
                    <span className="font-mono text-fg2">Paid {gbp(p.cost)}, sold for {gbp(p.closed!.proceeds)} on {date(p.closed!.date)}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
      <button onClick={reset} className="meta underline-offset-4 hover:underline">Reset demo data</button>
    </div>
  );
}
