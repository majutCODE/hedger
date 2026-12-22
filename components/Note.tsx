import type { ReactNode } from "react";
import AnimatedNumber from "@/components/AnimatedNumber";
import { Band } from "@/components/Guilloche";
import Pattern from "@/components/Pattern";
import { gbp, inkOf, type Leg, type Market } from "@/lib/markets";

// The product itself: a printed promise to pay, in the ink of its topic
export default function Note({ m, to, legs, amount, cost, stamp, children }: {
  m: Market;
  to: string;
  legs: Pick<Leg, "label" | "contracts">[];
  amount: number;
  cost: number;
  stamp?: string;
  children?: ReactNode;
}) {
  const ink = inkOf(m);
  const stepped = legs.length > 1;
  return (
    <article data-ink={ink} className="relative isolate flex flex-col overflow-hidden rounded-[3px] bg-tint shadow-[0_1px_2px_rgb(0_0_0/0.12),0_12px_32px_rgb(0_0_0/0.08)]">
      <div aria-hidden className="absolute inset-y-0 right-0 -z-10 w-3/5 text-ink opacity-60 [mask-image:linear-gradient(90deg,transparent,#000_55%)]">
        <Pattern ink={ink} seed={m.id.length * 31} rosette="-right-[55%] top-1/2 w-[160%] md:-right-1/4 md:w-[130%] -translate-y-1/2" />
      </div>
      <Band className="h-5 text-ink" />
      <div className="flex flex-1 flex-col px-5 pb-5 pt-4 md:px-7 md:pb-6">
        <div className="flex justify-between gap-4 text-sm text-ink">
          <span>Hedger note</span>
          <span className="text-right">Settled {m.resolves}</span>
        </div>
        <p className="mt-5 text-base">{stepped ? "Pays up to" : "Pays"}</p>
        <p className="font-note text-[56px] font-semibold leading-none text-ink [font-optical-sizing:none] [font-variation-settings:'opsz'_24] md:text-[72px]">
          <AnimatedNumber value={Math.round(amount)} format={(n) => gbp(Math.round(n))} />
        </p>
        <p className="mt-3 max-w-[22rem] text-lg leading-snug">to {to} if {m.when}</p>
        {stepped && (
          <ul className="mt-4 max-w-[20rem] text-sm">
            {legs.filter((l) => l.contracts > 0).map((l, i) => (
              <li key={l.label} className="flex justify-between gap-4 border-t border-ink/25 py-1.5">
                <span>{l.label}</span><span className="font-medium">{i ? "+" : ""}{gbp(l.contracts)}</span>
              </li>
            ))}
          </ul>
        )}
        <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-6 text-sm">
          <dt className="text-ink">Costs</dt><dd className="font-medium"><AnimatedNumber value={Math.round(cost)} format={(n) => gbp(Math.round(n))} /></dd>
          <dt className="text-ink">Decided by</dt><dd>{m.source}</dd>
        </dl>
        {children && <div className="mt-5">{children}</div>}
      </div>
      {stamp && (
        <p className="stamp mb-5 mr-5 self-end border-2 border-fg bg-tint px-3 py-1 text-lg font-medium md:absolute md:right-8 md:top-20 md:m-0">{stamp}</p>
      )}
    </article>
  );
}
