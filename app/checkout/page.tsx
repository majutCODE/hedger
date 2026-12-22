"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Note from "@/components/Note";
import { gbp, getMarket, inkOf, totals, type Leg } from "@/lib/markets";
import { today, useStore, type DraftHedge, type Position } from "@/lib/store";

const GBP_USD = 1.28; // mock rate
const METHODS: { id: Position["settlement"]; name: string; from: string; back: string }[] = [
  { id: "GBP", name: "Pounds", from: "Business account ending 4821, by Faster Payments", back: "Payouts go back to the same account" },
  { id: "Stablecoin", name: "USDC", from: "Wallet 0x7a3f…c91e on Ethereum", back: `Payouts go back to the same wallet, at £1 = ${GBP_USD.toFixed(2)} USDC` },
];

export default function CheckoutPage() {
  const { state, loaded, addPosition } = useStore();
  const [method, setMethod] = useState<Position["settlement"]>("GBP");
  const [agree, setAgree] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [done, setDone] = useState<DraftHedge | null>(null); // kept after the saved draft is cleared
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  if (!loaded) return <div className="min-h-screen" />;
  const d = done ?? state.draft;
  const m = d && getMarket(d.marketId);
  if (!d || !m)
    return (
      <div className="wrap py-20">
        <h1 className="title">You haven&apos;t picked a note yet</h1>
        <Link href="/markets" className="btn mt-8">See the risks</Link>
      </div>
    );

  const legs: Leg[] = d.legs.filter((l) => l.contracts > 0);
  const t = totals(legs);
  const total = method === "GBP" ? gbp(t.cost, 2) : `${(t.cost * GBP_USD).toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDC`;

  const confirm = () => {
    setPlacing(true);
    timer.current = setTimeout(() => {
      setDone(d);
      addPosition({
        id: "pos-" + Date.now(),
        marketId: m.id,
        legs: legs.map(({ strike, label, contracts }) => ({ strike, label, contracts })),
        venues: [...new Set(legs.flatMap((l) => l.fills.map((f) => f.venue)))],
        cost: t.cost,
        settlement: method,
        opened: today(),
      });
      window.scrollTo({ top: 0 });
    }, 700);
  };

  return (
    <div data-ink={inkOf(m)} className="min-h-[calc(100svh-64px)] bg-[#eceeec]">
      <div className="wrap grid gap-12 py-10 md:py-20 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
        <div className="lg:order-1">
          <Note m={m} to={state.profile?.business ?? "your business"} legs={legs} amount={t.maxPayout} cost={t.cost}
            stamp={done ? `Bought ${new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}` : undefined} />
        </div>

        {done ? (
          <div role="status" className="lg:order-2">
            <h1 className="title">It&apos;s yours. If it happens, we pay you</h1>
            <p className="mt-4 text-lg text-fg2">There is nothing more to do. We check the published figure on the day and pay you if it was met. You can sell the note early if your plans change.</p>
            <Link href="/portfolio" className="btn mt-8">See my notes</Link>
            <p className="mt-6 text-fg2">This is a demo, so no payment was taken.</p>
          </div>
        ) : (
          <div className="lg:order-2">
            <h1 className="title">Pay {total}</h1>
            <fieldset className="mt-8">
              <legend className="sr-only">Pay with</legend>
              {METHODS.map((o) => (
                <label key={o.id} className="flex cursor-pointer gap-4 border-t border-line py-5">
                  <input type="radio" name="method" checked={method === o.id} onChange={() => setMethod(o.id)} className="mt-1 h-5 w-5 shrink-0 accent-ink" />
                  <span>
                    <span className="block text-lg font-medium">{o.name}</span>
                    <span className="block text-fg2">{o.from}. {o.back}.</span>
                  </span>
                </label>
              ))}
            </fieldset>
            <label className="flex cursor-pointer gap-4 border-y border-line py-5">
              <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-ink" />
              <span>I understand that if it doesn&apos;t happen, the note pays nothing and I don&apos;t get this money back</span>
            </label>
            <button className="btn mt-8 w-full text-lg" disabled={!agree || placing} onClick={confirm}>{placing ? "Buying the note" : "Buy the note"}</button>
            <p className="mt-6 text-fg2">
              This is a demo, so no payment is taken. A live account would first check your Companies House number, directors and source of funds.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
