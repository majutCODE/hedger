"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Building2, Wallet, ShieldCheck } from "lucide-react";
import { getMarket, gbp, quoteHedge } from "@/lib/markets";
import { useStore } from "@/lib/store";

const GBP_USD = 1.27; // mock rate

export default function CheckoutPage() {
  const { state, addPosition } = useStore();
  const router = useRouter();
  const [method, setMethod] = useState<"GBP" | "Stablecoin">("GBP");
  const [agree, setAgree] = useState(false);
  const d = state.draft;
  const m = d && getMarket(d.marketId);

  if (!d || !m)
    return (
      <div className="card mx-auto max-w-lg text-center">
        <p className="text-fg2">Nothing to check out yet</p>
        <Link href="/markets" className="btn mt-4">Browse contracts</Link>
      </div>
    );

  const h = quoteHedge(d.price, d.exposure * d.coverage);
  const usdc = h.totalCost * GBP_USD;

  const confirm = () => {
    addPosition({
      ...d,
      id: "pos-" + Date.now(),
      contracts: h.contracts,
      cost: h.totalCost,
      settlement: method,
      opened: new Date().toISOString().slice(0, 10),
    });
    router.push("/portfolio");
  };

  const opt = (k: "GBP" | "Stablecoin", Icon: typeof Wallet, title: string, sub: string) => (
    <button
      onClick={() => setMethod(k)}
      className={`flex items-start gap-3 rounded-lg border p-4 text-left transition-colors ${method === k ? "border-accent bg-accent-soft" : "border-line hover:border-[rgb(31_27_22/0.24)]"}`}
    >
      <Icon size={18} strokeWidth={1.5} className="mt-0.5 text-fg2" />
      <span>
        <span className="block font-medium">{title}</span>
        <span className="block text-sm text-fg2">{sub}</span>
      </span>
    </button>
  );

  return (
    <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-[1fr_360px]">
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
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 accent-[#0f6b62]" />
            <span className="text-fg2">I understand this hedge can expire worthless and the premium is not refundable</span>
          </label>
        </div>
      </div>

      <aside className="card h-fit space-y-4 md:mt-[60px]">
        <p className="meta">Order summary</p>
        <p className="font-medium leading-snug">{m.title}</p>
        <dl className="space-y-2 border-t border-line pt-4 text-sm">
          <div className="flex justify-between"><dt className="text-fg2">Contracts</dt><dd className="font-mono">{h.contracts.toLocaleString("en-GB")}</dd></div>
          <div className="flex justify-between"><dt className="text-fg2">Routed to</dt><dd>{d.venue}</dd></div>
          <div className="flex justify-between"><dt className="text-fg2">Premium</dt><dd className="font-mono">{gbp(h.premium, 2)}</dd></div>
          <div className="flex justify-between"><dt className="text-fg2">Broker fee</dt><dd className="font-mono">{gbp(h.fee, 2)}</dd></div>
          <div className="flex justify-between"><dt className="text-fg2">Payout if it happens</dt><dd className="font-mono text-accent">{gbp(h.payout)}</dd></div>
        </dl>
        <div className="flex items-baseline justify-between border-t border-line pt-4">
          <span className="text-fg2">Total</span>
          <span className="text-2xl font-medium">
            {method === "GBP" ? gbp(h.totalCost, 2) : `${usdc.toLocaleString("en-GB", { maximumFractionDigits: 2, minimumFractionDigits: 2 })} USDC`}
          </span>
        </div>
        <button className="btn w-full" disabled={!agree} onClick={confirm}>Place hedge</button>
        <p className="meta">Demo only. No payment is taken</p>
      </aside>
    </div>
  );
}
