"use client";
import Link from "next/link";
import OddsBar from "@/components/OddsBar";
import { bestQuote, getMarket, gbp } from "@/lib/markets";
import { useStore } from "@/lib/store";

export default function PortfolioPage() {
  const { state, reset } = useStore();
  const rows = state.positions
    .map((p) => {
      const m = getMarket(p.marketId)!;
      const now = bestQuote(m).price;
      return { p, m, now, value: p.contracts * now, payout: p.contracts };
    })
    .filter((r) => r.m);

  const cost = rows.reduce((s, r) => s + r.p.cost, 0);
  const value = rows.reduce((s, r) => s + r.value, 0);
  const protectedAmt = rows.reduce((s, r) => s + r.payout, 0);
  const change = value - cost;

  const stats = [
    { label: "Protection in force", v: gbp(protectedAmt), accent: true },
    { label: "Premium paid", v: gbp(cost) },
    { label: "Value if sold today", v: gbp(value), sub: `${change >= 0 ? "+" : "−"}${gbp(Math.abs(change))} vs premium paid`, pos: change >= 0 },
    { label: "Open hedges", v: String(rows.length) },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[32px] font-medium leading-tight">Portfolio</h1>
          <p className="mt-2 text-fg2">{state.profile?.business ?? "Riverside Café Ltd"} · as of 14 December 2026</p>
        </div>
        <Link href="/markets" className="btn">Add a hedge</Link>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="card">
            <div className="text-sm text-fg2">{s.label}</div>
            <div className={`mt-2 text-[28px] font-medium leading-none ${s.accent ? "text-accent" : ""}`}>{s.v}</div>
            {s.sub && <div className={`meta mt-2 ${s.pos ? "!text-pos" : "!text-neg"}`}>{s.sub}</div>}
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-xl border border-line bg-card">
        <div className="hidden grid-cols-[1fr_140px_110px_110px_110px_100px] gap-4 border-b border-line px-6 py-3 text-sm text-fg3 md:grid">
          <span>Hedge</span><span>Chance now</span><span className="text-right">Paid</span><span className="text-right">Value now</span><span className="text-right">Payout</span><span className="text-right">Settles in</span>
        </div>
        {rows.map(({ p, m, now, value }) => (
          <div key={p.id} className="grid grid-cols-1 gap-2 border-b border-line px-6 py-4 last:border-0 md:grid-cols-[1fr_140px_110px_110px_110px_100px] md:items-center md:gap-4">
            <div>
              <div className="font-medium">{m.title}</div>
              <p className="meta mt-1">Opened {new Date(p.opened).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })} · {p.venue} · resolves {m.resolves}</p>
            </div>
            <OddsBar p={now} />
            <span className="font-mono text-sm md:text-right">{gbp(p.cost)}</span>
            <span className={`font-mono text-sm md:text-right ${value >= p.cost ? "text-pos" : "text-neg"}`}>{gbp(value)}</span>
            <span className="font-mono text-sm text-accent md:text-right">{gbp(p.contracts)}</span>
            <span className="text-sm text-fg2 md:text-right">{p.settlement === "GBP" ? "GBP" : "USDC"}</span>
          </div>
        ))}
        {!rows.length && <p className="px-6 py-8 text-fg2">No hedges yet</p>}
      </div>
      <button onClick={reset} className="meta underline-offset-4 hover:underline">Reset demo data</button>
    </div>
  );
}
