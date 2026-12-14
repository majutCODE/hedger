import Link from "next/link";
import { ArrowRight, CloudRain, Landmark, Scale } from "lucide-react";
import OddsBar from "@/components/OddsBar";
import { getMarket, history, bestQuote, quoteHedge, gbp } from "@/lib/markets";

const compare = [
  ["Business insurance", "Weather and policy shocks usually excluded, claims need a loss adjuster", "Pays on a published figure, like Met Office rainfall, with no claim to prove"],
  ["Bank FX and rate hedges", "Built for larger firms, with credit checks and minimum sizes", "Sized to the exposure you have, from a few hundred pounds"],
  ["Doing nothing", "One wet summer or rate rise can take the year's margin", "A known, capped cost for a defined outcome"],
];

const steps = [
  ["Profile your risk", "Sector, region and the costs that keep you up at night"],
  ["See matched contracts", "We scan venues for contracts tied to those risks"],
  ["Size the hedge", "Choose how much loss to cover. We route to the best price"],
  ["Get paid if it happens", "Payout settles in pounds or stablecoin"],
];

const cats = [
  { icon: CloudRain, t: "Weather", d: "Summer rainfall, heatwaves, named storms, hard frosts" },
  { icon: Landmark, t: "Rates and FX", d: "Bank Rate, CPI, GBP/USD, GBP/EUR, Brent crude" },
  { icon: Scale, t: "Politics and policy", d: "National Living Wage, employer NICs, business rates" },
];

function Ticket() {
  const m = getMarket("uk-july-rain")!;
  const q = bestQuote(m);
  const h = quoteHedge(q.price, 25000);
  const data = history(m, 40);
  const w = 360, ht = 72;
  const min = Math.min(...data), max = Math.max(...data);
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${ht - ((v - min) / (max - min)) * (ht - 8) - 4}`).join(" ");
  return (
    <div className="rounded-2xl border border-line bg-card p-6 shadow-[0_8px_24px_rgba(0,0,0,0.06)]">
      <div className="flex items-center justify-between">
        <span className="meta">Hedge ticket · Riverside Café Ltd</span>
        <span className="meta">Resolves {m.resolves}</span>
      </div>
      <p className="mt-4 text-sm text-fg2">Pays if</p>
      <p className="mt-1 text-xl font-medium leading-snug">{m.title}</p>
      <div className="mt-4"><OddsBar p={q.price} /></div>
      <svg viewBox={`0 0 ${w} ${ht}`} className="mt-6 w-full" aria-hidden>
        <defs>
          <linearGradient id="fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#0f6b62" stopOpacity="0.14" />
            <stop offset="1" stopColor="#0f6b62" stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon points={`0,${ht} ${pts} ${w},${ht}`} fill="url(#fill)" />
        <polyline points={pts} fill="none" stroke="#0f6b62" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
      <div className="meta mt-1 flex justify-between"><span>40 days ago</span><span>Today {Math.round(q.price * 100)}%</span></div>
      <div className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-4">
        <div>
          <div className="text-sm text-fg2">You pay today</div>
          <div className="mt-1 text-2xl font-medium">{gbp(h.totalCost)}</div>
        </div>
        <div>
          <div className="text-sm text-fg2">Payout if wet</div>
          <div className="mt-1 text-2xl font-medium text-accent">{gbp(h.payout)}</div>
        </div>
      </div>
      <p className="meta mt-4">Best price via {q.venue}</p>
    </div>
  );
}

export default function Home() {
  return (
    <div className="space-y-24">
      <section className="rise grid items-center gap-12 md:grid-cols-[1fr_1.05fr] md:py-8">
        <div>
          <p className="text-sm text-fg2">For UK small and medium businesses</p>
          <h1 className="mt-4 text-[44px] font-medium leading-[1.06] tracking-[-0.02em] md:text-[56px] md:tracking-[-0.03em]">
            A payout when the weather, rates or the pound turn against you
          </h1>
          <p className="mt-6 max-w-[36rem] text-lg leading-7 text-fg2">
            Hedger matches your business risks to prediction-market contracts, routes your order to
            the best price, and settles in pounds or stablecoin.
          </p>
          <div className="mt-8 flex gap-3">
            <Link href="/profile" className="btn">Check my risks <ArrowRight size={16} strokeWidth={1.5} /></Link>
            <Link href="/markets" className="btn-ghost">Browse contracts</Link>
          </div>
        </div>
        <Ticket />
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
          <table className="w-full text-sm">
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
          {cats.map(({ icon: Icon, t, d }) => (
            <Link key={t} href="/markets" className="card group transition-colors hover:border-[rgb(31_27_22/0.24)]">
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
