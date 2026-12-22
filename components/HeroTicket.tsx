"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import AnimatedNumber from "@/components/AnimatedNumber";
import OddsBar from "@/components/OddsBar";
import { bestQuote, buildLegs, fmtLevel, gbp, getMarket, payoutAt, totals } from "@/lib/markets";

const m = getMarket("uk-july-rain")!;
const axis = m.axis!;
const TAKINGS = 60000;
const lossAt = (x: number) => m.loss.at(TAKINGS, x);
const legs = buildLegs(m, "single", 1, lossAt);
const { cost } = totals(legs);

export default function HeroTicket() {
  const [rain, setRain] = useState(130);
  const payout = payoutAt(axis, legs, rain);
  const cells = [
    ["Without a hedge", -lossAt(rain)],
    ["With this hedge", payout - lossAt(rain) - cost],
  ] as const;

  return (
    <div className="rounded-2xl border border-line bg-card p-5 shadow-[0_8px_24px_rgba(0,0,0,0.06)] md:p-6">
      <p className="meta">Example · café taking {gbp(TAKINGS)} in a normal July</p>
      <p className="mt-4 text-xl font-medium leading-snug">{m.title}</p>
      <div className="mt-3"><OddsBar p={bestQuote(m).price} /></div>

      <div className="mt-6 flex items-baseline justify-between">
        <label htmlFor="hero-rain" className="text-sm text-fg2">Drag to set July&apos;s rain</label>
        <output htmlFor="hero-rain" className="text-2xl font-medium">{fmtLevel(axis, rain)}</output>
      </div>
      <input
        id="hero-rain" type="range" min={axis.min} max={axis.max} step={axis.step} value={rain}
        aria-valuetext={`${rain}% of average`}
        onChange={(e) => setRain(+e.target.value)}
        className="mt-2 h-6 w-full accent-accent"
      />
      <div className="meta flex justify-between"><span>Dry</span><span>Washout</span></div>

      <div className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-4">
        {cells.map(([k, v], i) => (
          <div key={k}>
            <div className="text-sm text-fg2">{k}</div>
            <div className={`mt-1 text-2xl font-medium ${i ? "text-accent" : ""}`}>
              <AnimatedNumber value={Math.round(v)} format={(n) => gbp(Math.round(n) || 0)} />
            </div>
          </div>
        ))}
      </div>
      <p className="mt-4 text-sm text-fg2">
        {payout ? `Pays ${gbp(payout)}` : "No payout at or below 120%"}. The hedge costs {gbp(cost)}
      </p>
      <Link href={`/hedge/${m.id}`} className="mt-4 inline-flex items-center gap-2 text-sm font-medium underline-offset-4 hover:underline">
        Size this for my business <ArrowRight size={16} strokeWidth={1.5} />
      </Link>
    </div>
  );
}
