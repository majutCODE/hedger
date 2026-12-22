"use client";
import Link from "next/link";
import { useState } from "react";
import AnimatedNumber from "@/components/AnimatedNumber";
import Contours from "@/components/Contours";
import { Rosette } from "@/components/Guilloche";
import Scale from "@/components/Scale";
import { buildLegs, fmtLevel, gbp, getMarket, inkOf, payoutAt, totals } from "@/lib/markets";

const example = (id: string, tab: string, subject: string, who: string, amount: number, start: number, basis: string) => {
  const m = getMarket(id)!;
  const lossAt = (x: number) => m.loss.at(amount, x);
  const legs = buildLegs(m, "single", 1, lossAt);
  return { m, axis: m.axis!, ink: inkOf(m), tab, subject, who, start, basis, lossAt, legs, cost: totals(legs).cost };
};

const EXAMPLES = [
  example("uk-july-rain", "A wet July", "July rain at", "this café", 60000, 130, "A café that takes £60,000 in a normal July, losing 5% for every 10% of extra rain."),
  example("gbpusd-120", "A weak pound", "A pound at", "this importer", 120000, 1.18, "An importer that buys £120,000 of stock a year in dollars, budgeted at $1.28."),
  example("nlw-2028", "A wage rise", "A Living Wage of", "this pub", 150000, 14, "A pub that pays £150,000 a year in minimum wages and has budgeted for £13.60."),
];

export default function Hero() {
  const [i, setI] = useState(0);
  const [levels, setLevels] = useState(EXAMPLES.map((e) => e.start));
  const e = EXAMPLES[i], x = levels[i];
  const loss = e.lossAt(x);
  const after = loss + e.cost - payoutAt(e.axis, e.legs, x);
  const money = (v: number) => <AnimatedNumber value={Math.round(v)} format={(n) => gbp(Math.round(n) || 0)} />;
  const weather = e.ink === "weather";

  return (
    <section data-ink={e.ink} className="field relative isolate overflow-hidden">
      <div aria-hidden className={`absolute inset-0 -z-10 transition-opacity duration-700 ${weather ? "opacity-50" : "opacity-0"}`}>
        <Contours paused={!weather} />
      </div>
      <div aria-hidden className={`absolute inset-0 -z-10 transition-opacity duration-700 ${weather ? "opacity-0" : "opacity-45"}`}>
        <Rosette className="absolute -right-[70%] top-[22%] w-[150%] md:-right-[12%] md:-top-[20%] md:w-[72%]" />
      </div>

      <div className="wrap flex min-h-[calc(100svh-64px)] flex-col justify-between gap-10 pb-8 pt-8 md:max-h-[900px] md:pb-12 md:pt-12">
        <div role="group" aria-label="Example" className="flex flex-wrap gap-x-4 gap-y-1 text-base md:gap-x-6 md:text-lg">
          {EXAMPLES.map((ex, k) => (
            <button key={ex.tab} type="button" aria-pressed={k === i} onClick={() => setI(k)}
              className={`min-h-11 underline-offset-8 transition-opacity ${k === i ? "font-medium underline decoration-2" : "opacity-75 hover:opacity-100"}`}>
              {ex.tab}
            </button>
          ))}
        </div>

        <h1 className="display max-w-[17em]">
          {e.subject} {fmtLevel(e.axis, x)} costs {e.who} {money(loss)}. With a hedge, {money(after)}
        </h1>

        <div>
          <Scale key={e.m.id} axis={e.axis} value={x} strikes={[e.axis.main]} label={e.axis.label}
            onChange={(v) => setLevels(levels.map((l, k) => (k === i ? v : l)))} />
          <p className="mt-3 text-[15px]">Drag the needle. The hedge pays anywhere under the thick bar. {e.basis}</p>
        </div>

        <div className="flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-white/40 pt-6">
          <p className="max-w-[34rem] flex-1 basis-72 text-lg leading-snug">
            Hedger finds contracts that pay your business when the weather, the pound or a new law goes against it
          </p>
          <Link href="/profile" className="inline-flex min-h-12 items-center rounded-[4px] bg-white px-6 font-medium text-ink transition-colors hover:bg-tint">Find mine</Link>
          <Link href="/markets" className="link py-3">See all the risks</Link>
        </div>
      </div>
    </section>
  );
}
