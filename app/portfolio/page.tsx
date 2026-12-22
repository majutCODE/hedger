"use client";
import Link from "next/link";
import { useState } from "react";
import AnimatedNumber from "@/components/AnimatedNumber";
import { Rosette } from "@/components/Guilloche";
import Note from "@/components/Note";
import { cap, gbp, getMarket, sellPrice, stepQuotes } from "@/lib/markets";
import { useStore, type Position } from "@/lib/store";

const date = (s: string) => new Date(s).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

export default function PortfolioPage() {
  const { state, loaded, reset, sellPosition, showExamples } = useStore();
  const [selling, setSelling] = useState<string | null>(null);
  if (!loaded) return <div className="min-h-screen" />;

  const row = (p: Position) => {
    const m = getMarket(p.marketId)!;
    const value = p.legs.reduce((s, l) => s + l.contracts * sellPrice(stepQuotes(m, l.strike)), 0);
    return { p, m, value, payout: p.legs.reduce((s, l) => s + l.contracts, 0) };
  };
  const open = state.positions.filter((p) => !p.closed).map(row).sort((a, b) => a.m.month.localeCompare(b.m.month));
  const closed = state.positions.filter((p) => p.closed).map(row);
  const examples = state.positions.some((p) => p.example);
  const sum = (f: (r: (typeof open)[number]) => number) => open.reduce((s, r) => s + f(r), 0);
  const money = (v: number) => <AnimatedNumber value={Math.round(v)} format={(n) => gbp(Math.round(n))} />;

  return (
    <>
      <div className="field relative isolate overflow-hidden">
        <Rosette className="absolute -right-[72%] -top-[30%] -z-10 w-[130%] text-white/45 md:-right-[8%] md:-top-[90%] md:w-[62%]" />
        <div className="wrap py-12 md:py-20">
          {open.length ? (
            <>
              <h1 className="display max-w-[15em]">If it all went wrong, {examples ? "this café" : (state.profile?.business ?? "you")} would be paid {money(sum((r) => r.payout))}</h1>
              <p className="mt-6 max-w-[36rem] text-lg">
                {open.length === 1 ? "One note" : `${open.length} notes`}, bought for {money(sum((r) => r.p.cost))}. Sold today, {open.length === 1 ? "it" : "they"} would fetch {money(sum((r) => r.value))}.
              </p>
            </>
          ) : (
            <>
              <h1 className="display max-w-[15em]">You have nothing covered yet</h1>
              <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
                <Link href="/markets" className="inline-flex min-h-12 items-center rounded-[4px] bg-white px-6 font-medium text-ink transition-colors hover:bg-tint">See the risks</Link>
                {!closed.length && <button className="link py-3" onClick={showExamples}>Look at an example first</button>}
              </div>
            </>
          )}
        </div>
      </div>

      <div className="wrap py-12 md:py-20">
        {examples && <p className="mb-8 text-lg">These are example notes for a café. Buying your first one replaces them.</p>}
        <div className="grid items-start gap-x-10 gap-y-14 lg:grid-cols-2">
          {open.map(({ p, m, value, payout }) => (
            <div key={p.id}>
              <Note m={m} to={p.example ? "Riverside Café" : (state.profile?.business ?? "your business")} legs={p.legs} amount={payout} cost={p.cost} />
              <div className="mt-4 flex items-baseline justify-between gap-x-6">
                <p>
                  Worth {gbp(value)} today, {Math.round(value) >= Math.round(p.cost) ? `up ${gbp(value - p.cost)}` : `down ${gbp(p.cost - value)}`}
                  <span className="block text-fg2">Bought {date(p.opened)} with {p.settlement === "GBP" ? "pounds" : "USDC"}, through {p.venues.join(" and ")}</span>
                </p>
                {selling === p.id ? (
                  <span className="flex shrink-0 flex-col gap-x-6 sm:flex-row">
                    <button className="link min-h-11 font-medium" onClick={() => { sellPosition(p.id, value); setSelling(null); }}>Sell for {gbp(value)}</button>
                    <button className="link min-h-11 text-fg2" onClick={() => setSelling(null)}>Keep it</button>
                  </span>
                ) : (
                  <button className="link min-h-11 shrink-0" aria-label={`Sell early: ${m.title}`} onClick={() => setSelling(p.id)}>Sell early</button>
                )}
              </div>
            </div>
          ))}
        </div>

        {closed.length > 0 && (
          <section className={open.length ? "mt-16" : ""}>
            <h2 className="text-2xl font-medium">Sold early</h2>
            <ul className="mt-4">
              {closed.map(({ p, m }) => (
                <li key={p.id} className="flex flex-wrap justify-between gap-x-6 gap-y-1 border-t border-line py-4">
                  <span>{cap(m.when)}</span>
                  <span className="text-fg2">Paid {gbp(p.cost)}, sold for {gbp(p.closed!.proceeds)} on {date(p.closed!.date)}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
        {state.positions.length > 0 && <button onClick={reset} className="link mt-12 py-2 text-fg2">Clear everything and start again</button>}
      </div>
    </>
  );
}
