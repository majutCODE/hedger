"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Money, Pick } from "@/components/Blanks";
import Note from "@/components/Note";
import Pattern from "@/components/Pattern";
import Simulator, { Ledger } from "@/components/Simulator";
import {
  bestQuote, buildLegs, cap, defaultInput, fmtLevel, gbp, getMarket, inkOf, inRegion, mainStep, pct, place, places, PLATFORM_FEE, totals,
  type CoverMode, type Market,
} from "@/lib/markets";
import { useStore } from "@/lib/store";

export default function HedgePage() {
  const { id } = useParams<{ id: string }>();
  const { loaded } = useStore();
  const m = getMarket(id);
  if (!m) return <p className="wrap py-20 text-xl">We don&apos;t have that one. <Link href="/markets" className="link">See all the risks</Link></p>;
  // Defaults come from the saved profile, so wait for it
  return loaded ? <HedgeBuilder key={m.id} m={m} /> : <div className="min-h-screen" />;
}

const SHARES = [
  { value: "1", label: "all of it" },
  { value: "0.75", label: "three quarters of it" },
  { value: "0.5", label: "half of it" },
  { value: "0.25", label: "a quarter of it" },
];

function HedgeBuilder({ m }: { m: Market }) {
  const router = useRouter();
  const { state, setDraft } = useStore();
  const profile = state.profile;
  const main = mainStep(m);
  const at = main ? (main.ref ?? main.strike) : 0;
  const ink = inkOf(m);

  const [amount, setAmount] = useState(() => defaultInput(m, profile?.revenue));
  const [override, setOverride] = useState<number | null>(null);
  const [share, setShare] = useState("1");
  const [mode, setMode] = useState<CoverMode>("single");

  // The owner can replace our estimate; the shape of the loss curve stays the same
  const loss = override ?? Math.round(m.loss.at(amount, at));
  const unit = m.loss.at(1, at);
  const lossAt = (x: number) => (loss * m.loss.at(1, x)) / unit;

  const legs = buildLegs(m, mode, +share, lossAt);
  const t = totals(legs);
  const wanted = legs.reduce((s, l) => s + l.wanted, 0);
  const [pre, post] = m.loss.say;

  return (
    <div data-ink={ink}>
      <div className="field relative isolate overflow-hidden">
        <div aria-hidden className="absolute inset-0 -z-10 text-white/45">
          <Pattern ink={ink} seed={m.id.length * 13} rosette="-right-[72%] -top-[30%] w-[130%] md:-right-[8%] md:-top-[70%] md:w-[62%]" />
        </div>
        <div className="wrap py-10 md:py-16">
          <h1 className="display max-w-[14em]">What if {m.when}?</h1>
          <p className="mt-5 max-w-[36rem] text-lg">{m.why} The market puts the chance at {pct(bestQuote(m).price)}.</p>
        </div>
      </div>

      <div className="wrap grid gap-12 py-12 md:py-20 lg:grid-cols-[minmax(0,1fr)_440px] lg:gap-20">
        <div>
          <p className="sentence">
            {pre} <Money label={`${pre} … ${post}`.trim()} value={amount} onChange={(n) => { setAmount(n); setOverride(null); }} />{post && ` ${post}`}, so we would lose about{" "}
            <Money label="Your loss" value={loss} onChange={setOverride} />{m.axis ? ` at ${fmtLevel(m.axis, at)}` : ""}
          </p>
          <p className="sentence mt-4">
            Cover <Pick label="Share to cover" value={share} options={SHARES} onChange={setShare} />
            {m.axis && m.axis.steps.length > 1 && (
              <>, paid{" "}
                <Pick label="Type of cover" value={mode} onChange={setMode}
                  options={[{ value: "single", label: "all at once" }, { value: "stepped", label: "in steps as it gets worse" }]} />
              </>
            )}
          </p>
          <p className="mt-8 max-w-[36rem] text-fg2">
            {override === null ? `Our estimate. ${m.loss.note}. Type over it if you know better.` : "Using your own figure for the loss."}
          </p>
          {profile && !inRegion(m, profile.region) && (
            <p className="mt-4 max-w-[36rem] font-medium">This is measured in {places(m)} and you are in {place(profile.region)}, so it may not track your losses.</p>
          )}
          <p className="mt-8 border-t border-line pt-4 text-fg2">The exact contract: {m.title}, settled {m.resolves}.</p>
        </div>

        <aside>
          <Note m={m} to={profile?.business ?? "your business"} legs={legs} amount={t.maxPayout} cost={t.cost}>
            <button className="btn w-full text-lg" disabled={t.maxPayout < 1}
              onClick={() => { setDraft({ marketId: m.id, legs }); router.push("/checkout"); }}>
              Buy this note for {gbp(t.cost)}
            </button>
          </Note>
          {wanted > t.maxPayout && (
            <p role="status" className="mt-4 font-medium">You asked for {gbp(wanted)}. Venues can only fill {gbp(t.maxPayout)} today, so the note stops there.</p>
          )}
          <details className="mt-4 text-[15px]">
            <summary className="link w-fit cursor-pointer py-2">Where the price comes from</summary>
            <table className="mt-2 w-full">
              <tbody>
                {legs.flatMap((l) => l.fills.map((f) => (
                  <tr key={l.label + f.venue} className="border-t border-line align-top">
                    <td className="py-2 pr-4">{f.venue}{legs.length > 1 && <span className="block text-fg2">{l.label}</span>}</td>
                    <td className="py-2 text-right">{f.contracts.toLocaleString("en-GB")} at {Math.round(f.price * 100)}p</td>
                  </tr>
                )))}
                <tr className="border-t border-line"><td className="py-2">Our fee, {(PLATFORM_FEE * 100).toFixed(1)}%</td><td className="py-2 text-right">{gbp(t.fee, 2)}</td></tr>
              </tbody>
            </table>
          </details>
        </aside>
      </div>

      <section className="border-t border-line">
        <div className="wrap py-12 md:py-20">
          <h2 className="title mb-10">{m.axis ? `Try it at a different ${m.axis.unit === "temp" ? "temperature" : m.axis.unit === "share" ? "rainfall" : "level"}` : "Either way, here is where you stand"}</h2>
          {m.axis ? <Simulator axis={m.axis} legs={legs} cost={t.cost} lossAt={lossAt} /> : (
            <div className="grid gap-12 md:grid-cols-2 md:gap-20">
              <div>
                <h3 className="text-xl font-medium">{cap("it happens")}</h3>
                <Ledger rows={[["You lose", -loss], ["The note pays", t.maxPayout], ["The note cost", -t.cost]]} total={t.maxPayout - loss - t.cost} />
                <p className="mt-2 text-fg2">Without the note you would end up at {gbp(-loss)}</p>
              </div>
              <div>
                <h3 className="text-xl font-medium">{cap("it doesn't")}</h3>
                <Ledger rows={[["You lose", 0], ["The note pays", 0], ["The note cost", -t.cost]]} total={-t.cost} />
                <p className="mt-2 text-fg2">The note expires and you keep trading</p>
              </div>
            </div>
          )}
          <p className="mt-10 max-w-[40rem] text-fg2">The note follows the published figure. What you actually lose could be more or less than this.</p>
        </div>
      </section>
    </div>
  );
}
