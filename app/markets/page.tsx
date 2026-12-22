"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Pick } from "@/components/Blanks";
import Pattern from "@/components/Pattern";
import { bestQuote, cap, gbp, getMarkets, inkOf, inRegion, isFit, pct, per1000, place, places, REGIONS, totalLiquidity, type Ink } from "@/lib/markets";
import { useStore } from "@/lib/store";

const TYPES = [
  { value: "", label: "anything" },
  { value: "weather", label: "the weather" },
  { value: "money", label: "money" },
  { value: "policy", label: "policy" },
];
const OLD: Record<string, string> = { "rates-fx": "money" }; // links shared before the redesign

const monthName = (m: string) => new Date(`${m}-01T12:00`).toLocaleDateString("en-GB", { month: "long" });

export default function MarketsPage() {
  return <Suspense fallback={<div className="min-h-screen" />}><Markets /></Suspense>;
}

function Markets() {
  const { state } = useStore();
  const profile = state.profile;
  const params = useSearchParams();
  const router = useRouter();
  const raw = params.get("type") ?? "";
  const type = TYPES.find((t) => t.value === (OLD[raw] ?? raw))?.value ?? "";
  const region = REGIONS.find((r) => r === params.get("region")) ?? "";
  const fitsOnly = !!profile && params.get("fits") === "1";

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    router.replace(`/markets${next.size ? `?${next}` : ""}`, { scroll: false });
  };

  const list = getMarkets().filter((m) => (!type || inkOf(m) === type) && inRegion(m, region) && (!fitsOnly || isFit(m, profile)));
  const months = [...new Set(list.map((m) => m.month))].sort();
  const ink = (type || (region ? "weather" : "money")) as Ink;

  return (
    <>
      <div data-ink={ink} className="field relative isolate overflow-hidden">
        <div aria-hidden key={ink} className="rise absolute inset-0 -z-10 text-white/45">
          <Pattern ink={ink} seed={77} rosette="-right-[72%] -top-[60%] w-[130%] md:-right-[5%] md:-top-[90%] md:w-[60%]" />
        </div>
        <div className="wrap py-12 md:py-20">
          <h1 className="display max-w-[14em]">What could cost you money in 2027</h1>
        </div>
      </div>

      <div className="wrap pb-16 pt-8 md:pb-24 md:pt-12">
        <div data-ink={ink} className="flex flex-wrap items-baseline justify-between gap-x-10 gap-y-4">
          <p className="sentence">
            Show me <Pick label="Type of risk" value={type} options={TYPES} onChange={(v) => set("type", v)} /> that could hit{" "}
            <Pick label="Region" value={region} onChange={(v) => set("region", v)}
              options={[{ value: "", label: "anywhere in the UK" }, ...REGIONS.map((r) => ({ value: r, label: place(r) }))]} />
          </p>
          {profile ? (
            <label className="flex min-h-11 cursor-pointer items-center gap-3">
              <input type="checkbox" checked={fitsOnly} onChange={(e) => set("fits", e.target.checked ? "1" : "")} className="h-5 w-5 accent-ink" />
              Only what fits {profile.business}
            </label>
          ) : (
            <Link href="/profile" className="link">Tell us about your business to see what fits</Link>
          )}
        </div>

        {!list.length && <p className="mt-12 text-xl">Nothing matches. <button className="link" onClick={() => router.replace("/markets")}>Show everything</button></p>}

        {months.map((mo) => (
          <section key={mo} className="mt-12 grid gap-x-12 md:mt-16 md:grid-cols-[180px_minmax(0,1fr)]">
            <h2 className="pb-3 text-2xl font-medium tracking-[-0.01em] md:sticky md:top-6 md:self-start md:pt-5">{monthName(mo)}</h2>
            <ul>
              {list.filter((m) => m.month === mo).map((m) => {
                const elsewhere = profile && !inRegion(m, profile.region);
                return (
                  <li key={m.id} data-ink={inkOf(m)} className="border-t border-line">
                    <Link href={`/hedge/${m.id}`} className="group grid grid-cols-[76px_minmax(0,1fr)] gap-x-4 py-6 md:grid-cols-[120px_minmax(0,1fr)_170px] md:gap-x-8">
                      <span className="text-4xl font-medium leading-none tracking-[-0.03em] text-ink md:text-5xl">{pct(bestQuote(m).price)}</span>
                      <span>
                        <span className="block text-xl leading-snug decoration-ink decoration-2 underline-offset-4 group-hover:underline md:text-2xl">{cap(m.when)}</span>
                        <span className="mt-1 block text-fg2">{m.why}</span>
                        {elsewhere && <span className="mt-1 block text-fg2">Measured in {places(m)}, so it may not track your losses.</span>}
                        {!fitsOnly && isFit(m, profile) && <span className="mt-1 block font-medium text-ink">Fits {profile!.business}</span>}
                      </span>
                      <span className="col-start-2 mt-3 text-fg2 md:col-start-3 md:mt-0 md:text-right">
                        <span className="text-fg">{gbp(per1000(m))} buys £1,000</span>
                        <span className="block text-sm">{gbp(totalLiquidity(m) / 1000)}k on offer</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
        <p className="mt-12 max-w-[40rem] text-fg2">The percentage is the chance implied by the best price across three venues. Months are when the answer is due.</p>
      </div>
    </>
  );
}
