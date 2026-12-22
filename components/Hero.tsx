"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import AnimatedNumber from "@/components/AnimatedNumber";
import { patternFor } from "@/components/Backdrop";
import Contours from "@/components/Contours";
import { Band, Rosette } from "@/components/Guilloche";
import OddsBar from "@/components/OddsBar";
import { bestQuote, buildLegs, fmtLevel, gbp, getMarket, payoutAt, totals, triggerText, mainStep } from "@/lib/markets";

const example = (id: string, tab: string, who: string, ask: string, ends: [string, string], amount: number, start: number) => {
  const m = getMarket(id)!;
  const lossAt = (x: number) => m.loss.at(amount, x);
  const legs = buildLegs(m, "single", 1, lossAt);
  return { m, axis: m.axis!, tab, who, ask, ends, start, lossAt, legs, cost: totals(legs).cost };
};

const EXAMPLES = [
  example("uk-july-rain", "Summer rain", `Café taking ${gbp(60000)} in a normal July`, "Drag to set July's rain", ["Dry", "Washout"], 60000, 130),
  example("gbpusd-120", "Weak pound", `Importer buying ${gbp(120000)} of stock in dollars`, "Drag to set GBP/USD", ["Weak pound", "Strong pound"], 120000, 1.18),
];

export default function Hero() {
  const [i, setI] = useState(0);
  const [levels, setLevels] = useState(EXAMPLES.map((e) => e.start));
  const e = EXAMPLES[i];
  const x = levels[i];
  const contour = patternFor(e.m.category) === "contour";
  const payout = payoutAt(e.axis, e.legs, x);
  const cells = [
    ["Without a hedge", -e.lossAt(x)],
    ["With this hedge", payout - e.lossAt(x) - e.cost],
  ] as const;
  const layer = (on: boolean) => `absolute inset-0 transition-opacity duration-700 ${on ? "opacity-100" : "opacity-0"}`;

  return (
    <section className="relative isolate">
      <div aria-hidden className="pointer-events-none absolute -bottom-12 -top-12 left-1/2 -z-10 w-screen -translate-x-1/2 overflow-hidden border-b border-line">
        <div className={layer(contour)}>
          <div className="clear-text h-full"><Contours paused={!contour} /></div>
        </div>
        <div className={layer(!contour)}>
          <div className="clear-text h-full">
            <Rosette className="absolute bottom-[-20px] left-1/2 w-[520px] -translate-x-[38%] md:bottom-auto md:top-1/2 md:w-[860px] md:-translate-x-[12%] md:-translate-y-1/2" />
          </div>
          <Band className="absolute inset-x-0 top-0 h-7 md:h-9" />
        </div>
      </div>

      <div className="rise grid items-center gap-12 md:grid-cols-[1fr_1.05fr] md:py-8">
        <div>
          <p className="text-sm text-fg2">For UK small and medium businesses</p>
          <h1 className="mt-4 text-[40px] font-medium leading-[1.06] tracking-[-0.02em] md:text-[56px] md:tracking-[-0.03em]">
            A payout when the weather, rates or the pound turn against you
          </h1>
          <p className="mt-6 max-w-[36rem] text-lg leading-7 text-fg2">
            Hedger matches your business risks to prediction-market contracts, routes your order to
            the best price, and settles in pounds or stablecoin.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/profile" className="btn">Check my risks <ArrowRight size={16} strokeWidth={1.5} /></Link>
            <Link href="/markets" className="btn-ghost">Browse contracts</Link>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-line bg-card p-5 shadow-[0_8px_24px_rgba(0,0,0,0.06)] md:p-6">
          <div className="grid grid-cols-2 gap-1 rounded-lg border border-line p-1 text-sm">
            {EXAMPLES.map((ex, k) => (
              <button key={ex.tab} type="button" aria-pressed={k === i} onClick={() => setI(k)}
                className={`h-9 rounded-md transition-colors ${k === i ? "bg-raised text-fg" : "text-fg2 hover:text-fg"}`}>
                {ex.tab}
              </button>
            ))}
          </div>
          <p className="mt-4 text-sm text-fg2">{e.who}</p>
          <p className="mt-1 text-xl font-medium leading-snug">{e.m.title}</p>
          <div className="mt-3"><OddsBar key={i} p={bestQuote(e.m).price} /></div>

          <div className="mt-6 flex items-baseline justify-between">
            <label htmlFor="hero-level" className="text-sm text-fg2">{e.ask}</label>
            <output htmlFor="hero-level" className="text-2xl font-medium">{fmtLevel(e.axis, x)}</output>
          </div>
          <input
            id="hero-level" key={e.m.id} type="range" min={e.axis.min} max={e.axis.max} step={e.axis.step} value={x}
            aria-valuetext={fmtLevel(e.axis, x)}
            onChange={(ev) => setLevels(levels.map((v, k) => (k === i ? +ev.target.value : v)))}
            className="mt-2 h-6 w-full accent-accent"
          />
          <div className="meta flex justify-between"><span>{e.ends[0]}</span><span>{e.ends[1]}</span></div>

          <div className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-4">
            {cells.map(([k, v], n) => (
              <div key={k}>
                <div className="text-sm text-fg2">{k}</div>
                <div className={`mt-1 text-2xl font-medium ${n ? "text-accent" : ""}`}>
                  <AnimatedNumber value={Math.round(v)} format={(a) => gbp(Math.round(a) || 0)} />
                </div>
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm text-fg2">
            {payout ? `Pays ${gbp(payout)}` : `Only pays ${triggerText(e.axis, mainStep(e.m)!)}`}. The hedge costs {gbp(e.cost)}
          </p>
          <Link href={`/hedge/${e.m.id}`} className="mt-4 inline-flex items-center gap-2 text-sm font-medium underline-offset-4 hover:underline">
            Size this for my business <ArrowRight size={16} strokeWidth={1.5} />
          </Link>
        </div>
      </div>
    </section>
  );
}
