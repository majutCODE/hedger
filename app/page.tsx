import Link from "next/link";
import { ArrowRight, CloudRain, Landmark, Scale } from "lucide-react";
import HeroTicket from "@/components/HeroTicket";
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
      <section className="rise grid items-center gap-12 md:grid-cols-[1fr_1.05fr] md:py-8">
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
        <HeroTicket />
      </section>

      <section>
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
            <Link key={t} href={`/markets?type=${slug}`} className="card group transition-colors hover:border-[rgb(31_27_22/0.24)]">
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
