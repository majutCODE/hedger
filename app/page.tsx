import Link from "next/link";
import { CloudRain, Landmark, Scale } from "lucide-react";
import Contours from "@/components/Contours";
import { Rosette } from "@/components/Guilloche";
import Hero from "@/components/Hero";
import RiskMap from "@/components/RiskMap";

const compare = [
  ["Business insurance", "Weather and policy shocks usually excluded, claims need a loss adjuster", "Pays on a published figure, like Met Office rainfall, with no claim to prove"],
  ["Parametric cover", "Also pays on a measured trigger, usually arranged through a broker for one type of risk", "Weather, rates, currency and policy in one place, priced on screen"],
  ["Bank FX and rate hedges", "Built for larger firms, with credit checks and minimum sizes", "Sized to the exposure you have, from a few hundred pounds"],
  ["Doing nothing", "One wet summer or rate rise can take the year's margin", "A known, capped cost for a defined outcome"],
];

const steps = [
  ["Profile your risk", "Sector, region and the costs that keep you up at night"],
  ["See matched contracts", "We scan venues for contracts tied to those risks"],
  ["Size the hedge", "Test each outcome, then choose how much loss to cover"],
  ["Get paid if it happens", "Payout settles in pounds or stablecoin"],
];

const cats = [
  { icon: CloudRain, t: "Weather", slug: "weather", d: "Summer rainfall, heatwaves, named storms, hard frosts" },
  { icon: Landmark, t: "Rates and FX", slug: "rates-fx", d: "Bank Rate, CPI, GBP/USD, GBP/EUR, Brent crude" },
  { icon: Scale, t: "Politics and policy", slug: "policy", d: "National Living Wage, employer NICs, business rates" },
];

export default function Home() {
  return (
    <div className="space-y-24">
      <Hero />

      <section className="relative isolate">
        <div aria-hidden className="fade-ends absolute -inset-y-12 left-1/2 -z-10 w-screen -translate-x-1/2 opacity-75">
          <div className="clear-left h-full"><Contours seed={913} /></div>
        </div>
        <h2 className="text-2xl font-medium">Risks where you trade</h2>
        <p className="mb-8 mt-2 text-fg2">Pick a region to see its local events and how likely each one is</p>
        <RiskMap />
      </section>

      <section>
        <h2 className="text-2xl font-medium">How it works</h2>
        <ol className="mt-8 grid gap-8 md:grid-cols-4">
          {steps.map(([t, d], i) => (
            <li key={t} className="border-t border-line pt-4">
              <span className="meta">0{i + 1}</span>
              <div className="mt-2 font-medium">{t}</div>
              <p className="mt-1 text-sm text-fg2">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2 className="text-2xl font-medium">What you have today, and what changes</h2>
        <div className="mt-8 overflow-hidden rounded-xl border border-line bg-card">
          <dl className="text-sm md:hidden">
            {compare.map(([a, b, c]) => (
              <div key={a} className="border-b border-line p-5 last:border-0">
                <dt className="font-medium">{a}</dt>
                <dd className="mt-2 text-fg2">Today: {b}</dd>
                <dd className="mt-2">With Hedger: {c}</dd>
              </div>
            ))}
          </dl>
          <table className="hidden w-full text-sm md:table">
            <thead className="text-left text-fg3">
              <tr className="border-b border-line">
                <th className="w-1/5 px-6 py-3 font-normal">Current option</th>
                <th className="px-6 py-3 font-normal">Today</th>
                <th className="px-6 py-3 font-normal">With Hedger</th>
              </tr>
            </thead>
            <tbody>
              {compare.map(([a, b, c]) => (
                <tr key={a} className="border-b border-line last:border-0">
                  <td className="px-6 py-4 font-medium">{a}</td>
                  <td className="px-6 py-4 text-fg2">{b}</td>
                  <td className="px-6 py-4">{c}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-medium">What you can hedge</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {cats.map(({ icon: Icon, t, d, slug }) => (
            <Link key={t} href={`/markets?type=${slug}`} className="card group relative isolate overflow-hidden transition-colors hover:border-[rgb(31_27_22/0.24)]">
              <div aria-hidden className="clear-left absolute inset-0 -z-10 opacity-50 transition-opacity duration-500 group-hover:opacity-100">
                {slug === "weather" ? <Contours seed={77} /> : <Rosette className="absolute -right-16 -top-16 w-56" />}
              </div>
              <Icon size={18} strokeWidth={1.5} className="text-fg3" />
              <div className="mt-4 font-medium">{t}</div>
              <p className="mt-1 text-sm text-fg2">{d}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
