"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Check } from "lucide-react";
import OddsBar from "@/components/OddsBar";
import { bestQuote, getMarket, gbp, PLATFORM_FEE, quoteHedge } from "@/lib/markets";
import { useStore } from "@/lib/store";

function Payoff({ loss, payout, cost }: { loss: number; payout: number; cost: number }) {
  // Main moment: two scenarios side by side, unhedged vs hedged result
  const rows = [
    { label: "Event happens", without: -loss, with: -loss + payout - cost },
    { label: "Event does not happen", without: 0, with: -cost },
  ];
  const span = Math.max(loss, 1);
  const bar = (v: number, strong: boolean) => (
    <div className="flex h-6 items-center">
      <div className="relative h-full flex-1 rounded-[4px] bg-raised">
        <div
          className={`absolute right-0 top-0 h-full rounded-[4px] ${strong ? "bg-accent" : "bg-fg3/50"}`}
          style={{ width: `${Math.min(100, (Math.abs(v) / span) * 100)}%` }}
        />
      </div>
      <span className="w-24 text-right font-mono text-sm">{v < 0 ? "−" : ""}{gbp(Math.abs(v))}</span>
    </div>
  );
  return (
    <div className="space-y-6">
      {rows.map((r) => (
        <div key={r.label}>
          <div className="mb-2 text-sm font-medium">{r.label}</div>
          <div className="grid grid-cols-[110px_1fr] items-center gap-x-4 gap-y-2 text-sm text-fg2">
            <span>Unhedged</span>{bar(r.without, false)}
            <span>With hedge</span>{bar(r.with, true)}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function HedgeBuilder() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { state, setDraft } = useStore();
  const m = getMarket(id);
  const [exposure, setExposure] = useState(25000);
  const [coverage, setCoverage] = useState(1);
  if (!m) return <p>Contract not found. <Link href="/markets" className="underline">Back to marketplace</Link></p>;

  const q = bestQuote(m);
  const h = quoteHedge(q.price, exposure * coverage);
  const revenue = state.profile?.revenue;

  const go = () => {
    setDraft({ marketId: m.id, exposure, coverage, price: q.price, venue: q.venue });
    router.push("/checkout");
  };

  return (
    <div className="space-y-8">
      <Link href="/markets" className="inline-flex items-center gap-2 text-sm text-fg2 hover:text-fg">
        <ArrowLeft size={16} strokeWidth={1.5} /> Marketplace
      </Link>
      <div>
        <p className="meta">{m.category.replace("&", "and")} · resolves {m.resolves}</p>
        <h1 className="mt-2 max-w-3xl text-[32px] font-medium leading-tight">{m.title}</h1>
        <p className="mt-2 text-fg2">{m.why} Settles on {m.source}.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-[1fr_380px]">
        <div className="card space-y-8">
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <label className="label flex justify-between">
                <span>Loss to your business if it happens</span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-fg3">£</span>
                <input
                  type="number"
                  className="input pl-7 font-mono"
                  value={exposure}
                  min={500}
                  step={500}
                  onChange={(e) => setExposure(Math.max(0, +e.target.value))}
                />
              </div>
              {revenue ? <p className="meta mt-2">{((exposure / revenue) * 100).toFixed(1)}% of annual revenue</p> : null}
            </div>
            <div>
              <label className="label flex justify-between">
                <span>Share to protect</span>
                <span className="font-mono text-fg">{Math.round(coverage * 100)}%</span>
              </label>
              <input
                type="range" min={0.1} max={1} step={0.05} value={coverage}
                onChange={(e) => setCoverage(+e.target.value)}
                className="mt-3 w-full accent-[#0f6b62]"
              />
            </div>
          </div>
          <div className="border-t border-line pt-6">
            <h2 className="mb-6 font-medium">Your result in each case</h2>
            <Payoff loss={exposure} payout={h.payout} cost={h.totalCost} />
          </div>
        </div>

        <aside className="card h-fit space-y-6">
          <div>
            <div className="text-sm text-fg2">Cost today</div>
            <div className="mt-1 text-[32px] font-medium leading-none">{gbp(h.totalCost)}</div>
          </div>
          <div>
            <div className="text-sm text-fg2">Payout if it happens</div>
            <div className="mt-1 text-[32px] font-medium leading-none text-accent">{gbp(h.payout)}</div>
          </div>
          <dl className="space-y-2 border-t border-line pt-4 text-sm">
            <div className="flex justify-between"><dt className="text-fg2">Contracts</dt><dd className="font-mono">{h.contracts.toLocaleString("en-GB")}</dd></div>
            <div className="flex justify-between"><dt className="text-fg2">Price per contract</dt><dd className="font-mono">£{q.price.toFixed(2)}</dd></div>
            <div className="flex justify-between"><dt className="text-fg2">Premium</dt><dd className="font-mono">{gbp(h.premium, 2)}</dd></div>
            <div className="flex justify-between"><dt className="text-fg2">Broker fee {(PLATFORM_FEE * 100).toFixed(1)}%</dt><dd className="font-mono">{gbp(h.fee, 2)}</dd></div>
            <div className="flex justify-between"><dt className="text-fg2">Payout to cost</dt><dd className="font-mono">{(h.payout / Math.max(h.totalCost, 1)).toFixed(1)}×</dd></div>
          </dl>
          <div className="border-t border-line pt-4">
            <div className="mb-2 text-sm text-fg2">Venue routing</div>
            <ul className="space-y-2 text-sm">
              {[...m.quotes].sort((a, b) => a.price - b.price).map((v) => (
                <li key={v.venue} className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <span className="flex w-4 justify-center">{v.venue === q.venue && <Check size={16} strokeWidth={1.5} className="text-accent" />}</span>
                    <span className={v.venue === q.venue ? "text-fg" : "text-fg2"}>{v.venue}</span>
                  </span>
                  <span className="font-mono text-fg2">£{v.price.toFixed(2)}</span>
                </li>
              ))}
            </ul>
          </div>
          <OddsBar p={q.price} />
          <button className="btn w-full" onClick={go} disabled={h.contracts < 1}>Continue to checkout</button>
        </aside>
      </div>
    </div>
  );
}
