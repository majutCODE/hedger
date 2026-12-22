"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import AnimatedNumber from "@/components/AnimatedNumber";
import Backdrop, { patternFor } from "@/components/Backdrop";
import OddsBar from "@/components/OddsBar";
import Outcomes from "@/components/Outcomes";
import Simulator from "@/components/Simulator";
import {
  bestQuote, buildLegs, defaultInput, fmtLevel, gbp, getMarket, inRegion, mainStep, PLATFORM_FEE, totals,
  type CoverMode, type Market,
} from "@/lib/markets";
import { useStore } from "@/lib/store";

export default function HedgePage() {
  const { id } = useParams<{ id: string }>();
  const { loaded } = useStore();
  const m = getMarket(id);
  if (!m) return <p>Contract not found. <Link href="/markets" className="underline">Back to marketplace</Link></p>;
  // Defaults come from the saved profile, so wait for it
  return loaded ? <HedgeBuilder key={m.id} m={m} /> : <div className="min-h-screen" />;
}

function Money({ id, label, value, onChange, note }: { id: string; label: string; value: number; onChange: (n: number) => void; note?: string }) {
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-fg3">£</span>
        <input
          id={id}
          inputMode="numeric"
          className="input pl-7 font-mono"
          value={value ? value.toLocaleString("en-GB") : ""}
          placeholder="0"
          onChange={(e) => onChange(Math.min(1e9, +e.target.value.replace(/\D/g, "")))}
        />
      </div>
      {note && <p className="mt-2 text-xs text-fg3">{note}</p>}
    </div>
  );
}

function HedgeBuilder({ m }: { m: Market }) {
  const router = useRouter();
  const { state, setDraft } = useStore();
  const profile = state.profile;
  const main = mainStep(m);
  const at = main ? (main.ref ?? main.strike) : 0;

  const [amount, setAmount] = useState(() => defaultInput(m, profile?.revenue));
  const [override, setOverride] = useState<number | null>(null);
  const [coverage, setCoverage] = useState(1);
  const [mode, setMode] = useState<CoverMode>("single");

  // The owner can replace our estimate; the shape of the loss curve stays the same
  const estimate = m.loss.at(amount, at);
  const loss = override ?? Math.round(estimate);
  const unit = m.loss.at(1, at);
  const lossAt = (x: number) => (loss * m.loss.at(1, x)) / unit;

  const legs = buildLegs(m, mode, coverage, lossAt);
  const t = totals(legs);
  const wanted = legs.reduce((s, l) => s + l.wanted, 0);
  const short = wanted - t.maxPayout;
  const stepped = m.axis && m.axis.steps.length > 1;

  const go = () => {
    setDraft({ marketId: m.id, legs });
    router.push("/checkout");
  };

  return (
    <div className="space-y-8">
      <Backdrop pattern={patternFor(m.category)} />
      <Link href="/markets" className="inline-flex items-center gap-2 text-sm text-fg2 hover:text-fg">
        <ArrowLeft size={16} strokeWidth={1.5} /> Marketplace
      </Link>
      <div>
        <p className="meta">{m.category.replace("&", "and")} · resolves {m.resolves}</p>
        <h1 className="mt-2 max-w-3xl text-[28px] font-medium leading-tight md:text-[32px]">{m.title}</h1>
        <p className="mt-2 text-fg2">{m.why} Settles on {m.source}.</p>
        {profile && !inRegion(m, profile.region) && (
          <p className="mt-4 w-fit rounded-lg bg-raised px-4 py-3 text-sm">
            This is measured in {m.regions!.join(", ")}. You trade in {profile.region}, so it may not track your losses.
          </p>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <section className="card space-y-6">
            <h2 className="font-medium">Your exposure</h2>
            <div className="grid gap-6 md:grid-cols-2">
              <Money id="amount" label={m.loss.input} value={amount} onChange={(n) => { setAmount(n); setOverride(null); }} note={m.loss.note} />
              <Money
                id="loss"
                label={m.axis ? `Your loss at ${fmtLevel(m.axis, at)}` : "Your loss if it happens"}
                value={loss}
                onChange={setOverride}
                note={override === null ? "Our estimate. Change it if you know better" : "Your own figure"}
              />
            </div>
            <div className="grid gap-6 border-t border-line pt-6 md:grid-cols-2">
              {stepped && (
                <fieldset>
                  <legend className="label">Type of cover</legend>
                  <div className="grid grid-cols-2 gap-1 rounded-lg border border-line p-1 text-sm">
                    {([["single", "One trigger"], ["stepped", "Stepped"]] as const).map(([k, l]) => (
                      <button key={k} type="button" aria-pressed={mode === k} onClick={() => setMode(k)}
                        className={`h-8 rounded-md transition-colors ${mode === k ? "bg-raised text-fg" : "text-fg2 hover:text-fg"}`}>
                        {l}
                      </button>
                    ))}
                  </div>
                  <p className="mt-2 text-xs text-fg3">
                    {mode === "single" ? "All or nothing at one level" : `Payout grows across ${m.axis!.steps.length} levels as your loss grows`}
                  </p>
                </fieldset>
              )}
              <div>
                <label htmlFor="coverage" className="label flex justify-between">
                  <span>Share to protect</span><span className="font-mono text-fg">{Math.round(coverage * 100)}%</span>
                </label>
                <input id="coverage" type="range" min={0.1} max={1} step={0.05} value={coverage}
                  onChange={(e) => setCoverage(+e.target.value)} className="mt-2 h-6 w-full accent-accent" />
              </div>
            </div>
          </section>

          <section className="card">
            <h2 className="mb-6 font-medium">{m.axis ? "Test an outcome" : "Your result in each case"}</h2>
            {m.axis
              ? <Simulator axis={m.axis} legs={legs} cost={t.cost} lossAt={lossAt} />
              : <Outcomes loss={loss} payout={t.maxPayout} cost={t.cost} />}
            <p className="mt-6 border-t border-line pt-4 text-sm text-fg2">
              The payout follows the published figure. Your actual loss can be larger or smaller.
            </p>
          </section>
        </div>

        <aside className="card h-fit space-y-6 md:sticky md:top-6">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-1 md:gap-6">
            <div>
              <div className="text-sm text-fg2">Cost today</div>
              <div className="mt-1 text-[28px] font-medium leading-none md:text-[32px]"><AnimatedNumber value={t.cost} format={(n) => gbp(n)} /></div>
            </div>
            <div>
              <div className="text-sm text-fg2">{mode === "stepped" ? "Highest payout" : "Payout if it happens"}</div>
              <div className="mt-1 text-[28px] font-medium leading-none text-accent md:text-[32px]"><AnimatedNumber value={t.maxPayout} format={(n) => gbp(n)} /></div>
            </div>
          </div>
          {short > 0 && (
            <p role="status" className="rounded-lg bg-raised px-4 py-3 text-sm">
              You asked for {gbp(wanted)} of cover. Venues can fill {gbp(t.maxPayout)} right now, so we capped the order.
            </p>
          )}
          <div className="border-t border-line pt-4">
            <div className="mb-3 text-sm text-fg2">Your order, cheapest venue first</div>
            <ul className="space-y-4 text-sm">
              {legs.map((l) => (
                <li key={l.label}>
                  <div className="font-medium">{l.label}</div>
                  <ul className="mt-1 space-y-1">
                    {l.fills.map((f) => (
                      <li key={f.venue} className="flex justify-between gap-4 text-fg2">
                        <span>{f.venue}</span>
                        <span className="font-mono">{f.contracts.toLocaleString("en-GB")} × £{f.price.toFixed(2)}</span>
                      </li>
                    ))}
                    {!l.fills.length && <li className="text-fg3">Nothing to cover at this level</li>}
                  </ul>
                </li>
              ))}
            </ul>
          </div>
          <dl className="space-y-2 border-t border-line pt-4 text-sm">
            <div className="flex justify-between"><dt className="text-fg2">Premium</dt><dd className="font-mono">{gbp(t.premium, 2)}</dd></div>
            <div className="flex justify-between"><dt className="text-fg2">Broker fee {(PLATFORM_FEE * 100).toFixed(1)}%</dt><dd className="font-mono">{gbp(t.fee, 2)}</dd></div>
            <div className="flex items-center justify-between"><dt className="text-fg2">Implied chance</dt><dd><OddsBar p={bestQuote(m).price} /></dd></div>
          </dl>
          <button className="btn w-full" onClick={go} disabled={t.maxPayout < 1}>Continue to checkout</button>
        </aside>
      </div>
    </div>
  );
}
