"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Building2, Wallet, ShieldCheck } from "lucide-react";
import Backdrop, { patternFor, type Pattern } from "@/components/Backdrop";
import { getMarket, gbp, totals, type Leg } from "@/lib/markets";
import { today, useStore } from "@/lib/store";

const GBP_USD = 1.28; // mock rate

export default function CheckoutPage() {
  const { state, loaded, addPosition } = useStore();
  const [method, setMethod] = useState<"GBP" | "Stablecoin">("GBP");
  const [agree, setAgree] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [done, setDone] = useState<{ title: string; payout: number; cost: number; stepped: boolean; pattern: Pattern } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const d = state.draft;
  const m = d && getMarket(d.marketId);

  if (!loaded) return <div className="min-h-[640px]" />;

  if (done)
    return (
      <>
        <Backdrop pattern={done.pattern} />
        <div className="card rise mx-auto max-w-lg text-center" role="status">
          <svg viewBox="0 0 48 48" className="mx-auto h-12 w-12" aria-hidden>
            <circle cx="24" cy="24" r="23" className="fill-accent-soft" />
            <path d="M15 25l6 6 12-13" pathLength={1} fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="draw stroke-accent" />
          </svg>
          <h1 className="mt-4 text-2xl font-medium">Hedge placed</h1>
          <p className="mt-2 text-fg2">{done.title}</p>
          <p className="mt-4">
            {done.stepped ? "Pays up to " : "Pays "}<span className="font-medium text-accent">{gbp(done.payout)}</span> for {gbp(done.cost, 2)}
          </p>
          <Link href="/portfolio" className="btn mt-6">View portfolio</Link>
          <p className="meta mt-4">Demo only. No payment was taken</p>
        </div>
      </>
    );

  if (!d || !m)
    return (
      <div className="card mx-auto max-w-lg text-center">
        <p className="text-fg2">Nothing to check out yet</p>
        <Link href="/markets" className="btn mt-4">Browse contracts</Link>
      </div>
    );

  const legs: Leg[] = d.legs.filter((l) => l.contracts > 0);
  const t = totals(legs);
  const usdc = t.cost * GBP_USD;
  const venues = [...new Set(legs.flatMap((l) => l.fills.map((f) => f.venue)))];

  const confirm = () => {
    setPlacing(true);
    timer.current = setTimeout(() => {
      addPosition({
        id: "pos-" + Date.now(),
        marketId: m.id,
        legs: legs.map(({ strike, label, contracts }) => ({ strike, label, contracts })),
        venues,
        cost: t.cost,
        settlement: method,
        opened: today(),
      });
      setDone({ title: m.title, payout: t.maxPayout, cost: t.cost, stepped: legs.length > 1, pattern: patternFor(m.category) });
      window.scrollTo({ top: 0 });
    }, 700);
  };

  const opt = (k: "GBP" | "Stablecoin", Icon: typeof Wallet, title: string, sub: string) => (
    <button
      onClick={() => setMethod(k)}
      aria-pressed={method === k}
      className={`flex items-start gap-3 rounded-lg border p-4 text-left transition-colors ${method === k ? "border-accent bg-accent-soft" : "border-line hover:border-[rgb(31_27_22/0.24)]"}`}
    >
      <Icon size={18} strokeWidth={1.5} className="mt-0.5 shrink-0 text-fg2" />
      <span>
        <span className="block font-medium">{title}</span>
        <span className="block text-sm text-fg2">{sub}</span>
      </span>
    </button>
  );

  return (
    <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-[1fr_360px]">
      <Backdrop pattern={patternFor(m.category)} />
      <div className="space-y-6">
        <h1 className="text-[32px] font-medium leading-tight">Checkout</h1>
        <div className="card space-y-4">
          <h2 className="font-medium">Pay and settle in</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {opt("GBP", Building2, "Pounds sterling", "Open Banking or Faster Payments. Payouts to your business account")}
            {opt("Stablecoin", Wallet, "Stablecoin", "USDC to a verified business wallet. Payouts on-chain")}
          </div>
          {method === "GBP" ? (
            <div className="rounded-lg bg-raised p-4 text-sm">
              <div className="flex justify-between"><span className="text-fg2">Pay from</span><span>Business current account ···· 4821</span></div>
              <div className="mt-2 flex justify-between"><span className="text-fg2">Arrives</span><span>Instantly via Faster Payments</span></div>
            </div>
          ) : (
            <div className="rounded-lg bg-raised p-4 text-sm">
              <div className="flex justify-between"><span className="text-fg2">Network</span><span>Ethereum mainnet</span></div>
              <div className="mt-2 flex justify-between"><span className="text-fg2">Wallet</span><span className="font-mono">0x7a3f…c91e</span></div>
              <div className="mt-2 flex justify-between"><span className="text-fg2">Rate</span><span className="font-mono">£1 = {GBP_USD.toFixed(2)} USDC</span></div>
            </div>
          )}
        </div>
        <div className="card space-y-3">
          <h2 className="flex items-center gap-2 font-medium"><ShieldCheck size={18} strokeWidth={1.5} className="text-fg3" /> Business verification</h2>
          <p className="text-sm text-fg2">
            Live accounts complete KYB once: Companies House number, directors and source of funds.
            Skipped in this prototype.
          </p>
          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 accent-accent" />
            <span className="text-fg2">I understand this hedge can expire worthless and the premium is not refundable</span>
          </label>
        </div>
      </div>

      <aside className="card h-fit space-y-4 md:mt-[60px]">
        <p className="meta">Order summary</p>
        <p className="font-medium leading-snug">{m.title}</p>
        <dl className="space-y-2 border-t border-line pt-4 text-sm">
          {legs.length > 1 && legs.map((l) => (
            <div key={l.label} className="flex justify-between gap-4"><dt className="text-fg2">{l.label}</dt><dd className="font-mono">+{gbp(l.contracts)}</dd></div>
          ))}
          <div className="flex justify-between gap-4"><dt className="text-fg2">Routed to</dt><dd className="text-right">{venues.join(", ")}</dd></div>
          <div className="flex justify-between"><dt className="text-fg2">Premium</dt><dd className="font-mono">{gbp(t.premium, 2)}</dd></div>
          <div className="flex justify-between"><dt className="text-fg2">Broker fee</dt><dd className="font-mono">{gbp(t.fee, 2)}</dd></div>
          <div className="flex justify-between"><dt className="text-fg2">{legs.length > 1 ? "Highest payout" : "Payout if it happens"}</dt><dd className="font-mono text-accent">{gbp(t.maxPayout)}</dd></div>
        </dl>
        <div className="flex items-baseline justify-between border-t border-line pt-4">
          <span className="text-fg2">Total</span>
          <span className="text-2xl font-medium">
            {method === "GBP" ? gbp(t.cost, 2) : `${usdc.toLocaleString("en-GB", { maximumFractionDigits: 2, minimumFractionDigits: 2 })} USDC`}
          </span>
        </div>
        <button className="btn w-full" disabled={!agree || placing} onClick={confirm}>{placing ? "Placing hedge" : "Place hedge"}</button>
        <p className="meta">Demo only. No payment is taken</p>
      </aside>
    </div>
  );
}
