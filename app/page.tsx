import Link from "next/link";
import Hero from "@/components/Hero";
import Outlook from "@/components/Outlook";
import SampleNote from "@/components/SampleNote";
import { buildLegs, cap, gbp, getMarket, getMarkets, inkOf, totals, type Ink } from "@/lib/markets";

const m = getMarket("gbpusd-120")!;
const legs = buildLegs(m, "single", 1, (x) => m.loss.at(120000, x));
const t = totals(legs);

const reading = [
  ["The amount", `You choose it, to match what the event would cost you. This importer would pay about ${gbp(t.maxPayout)} more for its stock.`],
  ["The trigger", "One published figure on one date. If it is met you are paid in full, and there is no claim to argue."],
  ["The cost", "You pay it once, on the day you buy. It is the most you can lose, and you can sell the note early."],
  ["The source", "A body neither side controls, such as the Met Office, the Bank of England or HM Treasury."],
];

const today = [
  ["Your insurance", "Covers damage. A quiet till after three weeks of rain is usually your problem.", "Pays on the rainfall figure, whether or not anything broke."],
  ["Parametric cover", "Also pays on a measured trigger, but usually through a broker and for one kind of risk.", "Weather, currency, rates and policy, priced on the page."],
  ["Your bank", "Sells currency and rate hedges to larger firms, with credit checks and minimum sizes.", "Starts at whatever you stand to lose, even a few hundred pounds."],
  ["Doing nothing", "Costs nothing in a good year. A bad one can take the season's profit.", "A known cost, paid up front."],
];

const groups: [Ink, string][] = [["weather", "Weather"], ["money", "Money"], ["policy", "Policy"]];

export default function Home() {
  return (
    <>
      <Hero />

      <section className="wrap py-16 md:py-24"><Outlook /></section>

      <section className="bg-[#eceeec]">
        <div className="wrap grid gap-10 py-16 md:py-24 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
          <div className="lg:sticky lg:top-10 lg:self-start">
            <SampleNote />
          </div>
          <div>
            <h2 className="title">What you are buying is a promise, and it fits on one note</h2>
            <dl className="mt-8">
              {reading.map(([k, v]) => (
                <div key={k} className="border-t border-line py-5">
                  <dt className="text-lg font-medium">{k}</dt>
                  <dd className="mt-1 max-w-[34rem] text-fg2">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="wrap py-16 md:py-24">
        <h2 className="title max-w-[18em]">You have probably been covering this yourself</h2>
        <div className="mt-10 hidden grid-cols-[1fr_1.4fr_1.4fr] gap-x-12 pb-3 text-fg2 md:grid" aria-hidden>
          <span /><span>What you have now</span><span>With a note</span>
        </div>
        <dl>
          {today.map(([k, now, then]) => (
            <div key={k} className="grid gap-x-12 gap-y-2 border-t border-line py-6 md:grid-cols-[1fr_1.4fr_1.4fr]">
              <dt className="text-xl font-medium">{k}</dt>
              <dd className="text-fg2">{now}</dd>
              <dd className="font-medium"><span className="font-normal text-fg2 md:hidden">With a note: </span>{then}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="wrap pb-16 md:pb-24">
        <h2 className="title">{getMarkets().length} things you can cover today</h2>
        <div className="mt-10 grid gap-10 md:grid-cols-[1.25fr_1fr_0.8fr] md:gap-0">
          {groups.map(([ink, name]) => (
            <div key={ink} data-ink={ink} className="md:pr-10">
              <h3 className="border-t-[6px] border-ink pt-3 text-xl font-medium text-ink">{name}</h3>
              <ul className="mt-4 space-y-3">
                {getMarkets().filter((x) => inkOf(x) === ink).map((x) => (
                  <li key={x.id}><Link href={`/hedge/${x.id}`} className="leading-snug underline-offset-4 hover:underline">{cap(x.when)}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
