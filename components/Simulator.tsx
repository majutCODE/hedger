"use client";
import { useEffect, useRef, useState } from "react";
import AnimatedNumber from "@/components/AnimatedNumber";
import Scale from "@/components/Scale";
import { fmtLevel, gbp, payoutAt, type Axis, type Leg } from "@/lib/markets";

const H = 260;
const PAD = { t: 24, b: 8, x: 14 }; // x matches the ruler's inset, so the needle and chart line up

// Drag the ruler and the chart below shows where you end up, with and without the note
export default function Simulator({ axis, legs, cost, lossAt }: { axis: Axis; legs: Leg[]; cost: number; lossAt: (x: number) => number }) {
  const [x, setX] = useState(axis.start);
  const [w, setW] = useState(800);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(Math.max(260, e.contentRect.width)));
    if (box.current) ro.observe(box.current);
    return () => ro.disconnect();
  }, []);

  const strikes = legs.map((l) => l.strike!);
  const net = (v: number) => payoutAt(axis, legs, v) - lossAt(v) - cost;
  const steps = Math.round((axis.max - axis.min) / axis.step);
  // Two points either side of each trigger draw the payout as a clean vertical step
  const d = axis.step / 1000;
  const xs = [...Array.from({ length: steps + 1 }, (_, i) => axis.min + i * axis.step), ...strikes.flatMap((s) => [s - d, s + d])]
    .filter((v) => v >= axis.min && v <= axis.max + d)
    .sort((a, b) => a - b);
  const lo = Math.min(-1, ...xs.map((v) => Math.min(net(v), -lossAt(v))));
  const hi = Math.max(0, ...xs.map(net));
  const X = (v: number) => PAD.x + ((v - axis.min) / (axis.max - axis.min)) * (w - PAD.x * 2);
  const Y = (v: number) => PAD.t + ((hi - v) / (hi - lo)) * (H - PAD.t - PAD.b);
  const points = (f: (v: number) => number) => xs.map((v) => `${X(v).toFixed(1)},${Y(f(v)).toFixed(1)}`);
  const hedged = points(net), bare = points((v) => -lossAt(v));
  const gap = xs.filter((v) => lossAt(v) > 0 && payoutAt(axis, legs, v) === 0);

  const loss = lossAt(x), payout = payoutAt(axis, legs, x);
  const better = Math.round(net(x) + loss);
  const verdict = payout > 0
    ? better >= 0 ? `The note leaves you ${gbp(better)} better off` : `The note pays, but costs ${gbp(-better)} more than it returns`
    : loss > 0 ? "You lose money here and the note pays nothing" : "Nothing goes wrong, and you are out the cost of the note";

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-16">
      <div className="min-w-0">
        <Scale axis={axis} value={x} onChange={setX} label={axis.label} strikes={strikes} />
        <div className="mt-4 flex gap-x-6 text-[15px]">
          <span className="flex items-center gap-2"><i className="h-[3px] w-5 bg-ink" />With the note</span>
          <span className="flex items-center gap-2"><i className="h-0.5 w-5 bg-fg3" />Without</span>
        </div>
        <div ref={box} className="mt-2">
          <svg width="100%" height={H} viewBox={`0 0 ${w} ${H}`} role="img" aria-label={`Where you end up at each level of ${axis.label}. At ${fmtLevel(axis, x)}: ${verdict}`}>
            {gap.length > 1 && (
              <>
                <rect x={X(gap[0])} width={X(gap[gap.length - 1]) - X(gap[0])} y={0} height={H} className="fill-tint" />
                {X(gap[gap.length - 1]) - X(gap[0]) > 84 && (
                  <text x={(X(gap[0]) + X(gap[gap.length - 1])) / 2} y={H - 14} textAnchor="middle" className="fill-fg2 text-[13px]">Not covered</text>
                )}
              </>
            )}
            <line x1={PAD.x} x2={w - PAD.x} y1={Y(0)} y2={Y(0)} className="stroke-line" />
            <text x={axis.direction === "above" ? PAD.x : w - PAD.x} y={Y(0) - 7} textAnchor={axis.direction === "above" ? "start" : "end"} className="fill-fg2 text-[13px]">No loss</text>
            <polygon points={[...hedged, ...[...bare].reverse()].join(" ")} className="fill-ink/10" />
            <polyline points={bare.join(" ")} fill="none" strokeWidth="2" strokeLinejoin="round" className="stroke-fg3" />
            <polyline points={hedged.join(" ")} fill="none" strokeWidth="3" strokeLinejoin="round" className="stroke-ink" />
            <line x1={X(x)} x2={X(x)} y1={0} y2={H} className="stroke-fg" strokeWidth="2" />
            <circle cx={X(x)} cy={Y(-loss)} r="5" strokeWidth="2" className="fill-fg3 stroke-page" />
            <circle cx={X(x)} cy={Y(net(x))} r="6" strokeWidth="2" className="fill-ink stroke-page" />
          </svg>
        </div>
      </div>

      <div>
        <p className="text-fg2">{axis.label} at</p>
        <p className="mt-1 text-5xl font-medium tracking-[-0.02em]">{fmtLevel(axis, x)}</p>
        <Ledger rows={[["You lose", -loss], ["The note pays", payout], ["The note cost", -cost]]} total={net(x)} />
        <p aria-live="polite" className="mt-4 text-fg2">{verdict}</p>
      </div>
    </div>
  );
}

export function Ledger({ rows, total }: { rows: [string, number][]; total: number }) {
  const cell = (v: number) => <AnimatedNumber value={Math.round(v)} format={(n) => gbp(Math.round(n) || 0)} />;
  return (
    <dl className="mt-6">
      {rows.map(([k, v]) => (
        <div key={k} className="flex justify-between gap-4 border-t border-line py-2">
          <dt className="text-fg2">{k}</dt><dd>{cell(v)}</dd>
        </div>
      ))}
      <div className="flex items-baseline justify-between gap-4 border-t-2 border-fg py-3 font-medium">
        <dt>You end up</dt><dd className="text-2xl">{cell(total)}</dd>
      </div>
    </dl>
  );
}
