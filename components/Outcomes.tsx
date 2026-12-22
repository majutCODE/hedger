import AnimatedNumber from "@/components/AnimatedNumber";
import { gbp } from "@/lib/markets";

// Yes/no events have two outcomes, so show both side by side
export default function Outcomes({ loss, payout, cost }: { loss: number; payout: number; cost: number }) {
  const rows = [
    { label: "Event happens", without: -loss, with: -loss + payout - cost },
    { label: "Event does not happen", without: 0, with: -cost },
  ];
  const span = Math.max(loss, cost, 1);
  const bar = (v: number, strong: boolean) => (
    <div className="flex h-6 items-center">
      <div className="relative h-full flex-1 overflow-hidden rounded-[4px] bg-raised">
        <div
          className={`absolute inset-0 origin-right rounded-[4px] transition-transform duration-300 ${strong ? "bg-accent" : "bg-fg3/50"}`}
          style={{ transform: `scaleX(${Math.min(1, Math.abs(v) / span)})` }}
        />
      </div>
      <span className="w-24 text-right font-mono text-sm">
        <AnimatedNumber value={Math.round(v)} format={(n) => gbp(Math.round(n) || 0)} />
      </span>
    </div>
  );
  return (
    <div className="space-y-6">
      {rows.map((r) => (
        <div key={r.label}>
          <div className="mb-2 text-sm font-medium">{r.label}</div>
          <div className="grid grid-cols-[80px_1fr] items-center gap-x-4 gap-y-2 text-sm text-fg2">
            <span>Unhedged</span>{bar(r.without, false)}
            <span>With hedge</span>{bar(r.with, true)}
          </div>
        </div>
      ))}
    </div>
  );
}
