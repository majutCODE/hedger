"use client";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import AnimatedNumber from "@/components/AnimatedNumber";
import { fmtLevel, gbp, payoutAt, pays, type Axis, type Leg } from "@/lib/markets";

const H = 220;
const PAD = { t: 26, r: 8, b: 26, l: 8 };

// Net position across every outcome, with a level the reader can drag.
export default function Simulator({ axis, legs, cost, lossAt }: { axis: Axis; legs: Leg[]; cost: number; lossAt: (x: number) => number }) {
  const [x, setX] = useState(axis.start);
  const [w, setW] = useState(600);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(Math.max(240, e.contentRect.width)));
    if (box.current) ro.observe(box.current);
    return () => ro.disconnect();
  }, []);

  const steps = Math.round((axis.max - axis.min) / axis.step);
  const levels = Array.from({ length: steps + 1 }, (_, i) => +(axis.min + i * axis.step).toFixed(4));
  const strikes = legs.map((l) => l.strike!);
  const net = (v: number) => payoutAt(axis, legs, v) - lossAt(v) - cost;

  // Two points either side of each trigger draw the payout as a clean vertical step
  const d = axis.step / 1000;
  const xs = [...levels, ...strikes.flatMap((s) => [s - d, s + d])]
    .filter((v) => v >= axis.min && v <= axis.max)
    .sort((a, b) => a - b);
  const lo = Math.min(-1, ...xs.map((v) => Math.min(net(v), -lossAt(v))));
  const hi = Math.max(0, ...xs.map(net));
  const X = (v: number) => PAD.l + ((v - axis.min) / (axis.max - axis.min)) * (w - PAD.l - PAD.r);
  const Y = (v: number) => PAD.t + ((hi - v) / (hi - lo)) * (H - PAD.t - PAD.b);
  const line = (f: (v: number) => number) => xs.map((v) => `${X(v).toFixed(1)},${Y(f(v)).toFixed(1)}`).join(" ");

  const inGap = (v: number) => lossAt(v) > 0 && payoutAt(axis, legs, v) === 0;
  const gap = xs.filter(inGap);

  // Drop axis labels that would collide, keeping the ends
  const ticks = [axis.min, axis.max];
  for (const s of strikes) if (ticks.every((t) => Math.abs(X(t) - X(s)) > 46)) ticks.push(s);

  const loss = lossAt(x);
  const payout = payoutAt(axis, legs, x);
  const fmt = (v: number) => fmtLevel(axis, v);
  const next = strikes.filter((s) => !pays(axis, s, x)).sort((a, b) => (axis.direction === "above" ? a - b : b - a))[0];

  const verdict =
    payout > 0
      ? `This hedge pays ${gbp(payout)}. ${net(x) >= -loss ? `You are ${gbp(net(x) + loss)} better off than without it.` : `It costs you ${gbp(-(net(x) + loss))} more than going without.`}`
      : loss > 0
        ? `You lose ${gbp(loss)} and this hedge pays nothing. It only pays ${axis.inclusive ? "from" : axis.direction} ${fmt(next)}.`
        : `No loss to cover. Your only cost is the ${gbp(cost)} you paid for the hedge.`;

  const drag = (e: PointerEvent<SVGSVGElement>) => {
    if (e.type === "pointermove" && !e.buttons) return;
    if (e.type === "pointerdown") e.currentTarget.setPointerCapture(e.pointerId);
    const px = e.clientX - e.currentTarget.getBoundingClientRect().left;
    const v = axis.min + ((px - PAD.l) / (w - PAD.l - PAD.r)) * (axis.max - axis.min);
    setX(levels[Math.min(steps, Math.max(0, Math.round((v - axis.min) / axis.step)))]);
  };

  const readout = [
    ["Loss", -loss],
    ["Payout", payout],
    ["Hedge cost", -cost],
    ["Net position", net(x)],
  ] as const;

  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor="sim-level" className="text-sm text-fg2">If {axis.label} is</label>
        <output htmlFor="sim-level" className="text-2xl font-medium">{fmt(x)}</output>
      </div>
      <input
        id="sim-level"
        type="range"
        min={0}
        max={steps}
        step={1}
        value={Math.round((x - axis.min) / axis.step)}
        aria-valuetext={fmt(x)}
        onChange={(e) => setX(levels[+e.target.value])}
        className="mt-3 h-6 w-full accent-accent"
      />

      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-4 md:grid-cols-4">
        {readout.map(([k, v]) => (
          <div key={k}>
            <dt className="text-sm text-fg2">{k}</dt>
            <dd className={`mt-1 text-xl font-medium ${k === "Payout" && v > 0 ? "text-accent" : ""}`}>
              <AnimatedNumber value={Math.round(v)} format={(n) => gbp(Math.round(n) || 0)} />
            </dd>
          </div>
        ))}
      </dl>

      <p aria-live="polite" className={`mt-4 rounded-lg px-4 py-3 text-sm ${payout > 0 ? "bg-accent-soft" : "bg-raised"}`}>{verdict}</p>

      <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-fg2">
        <span className="flex items-center gap-2"><i className="h-0.5 w-4 bg-accent" />With hedge</span>
        <span className="flex items-center gap-2"><i className="h-0.5 w-4 bg-[#8f8577]" />Unhedged</span>
        {gap.length > 1 && <span className="flex items-center gap-2"><i className="h-3 w-4 rounded-[2px] bg-raised" />Loss with no payout</span>}
      </div>
      <div ref={box} className="mt-2">
        <svg
          width="100%"
          height={H}
          viewBox={`0 0 ${w} ${H}`}
          className="cursor-ew-resize touch-pan-y select-none"
          onPointerDown={drag}
          onPointerMove={drag}
          role="img"
          aria-label={`Net position by ${axis.label}. ${verdict}`}
        >
          {gap.length > 1 && (
            <rect x={X(gap[0])} width={X(gap[gap.length - 1]) - X(gap[0])} y={PAD.t} height={H - PAD.t - PAD.b} className="fill-raised" />
          )}
          <line x1={PAD.l} x2={w - PAD.r} y1={Y(0)} y2={Y(0)} className="stroke-line" />
          <text x={PAD.l} y={Y(0) - 6} className="fill-fg3 font-mono text-[11px]">£0</text>
          {strikes.map((s) => (
            <line key={s} x1={X(s)} x2={X(s)} y1={H - PAD.b} y2={H - PAD.b + 6} className="stroke-fg3" />
          ))}
          {ticks.map((t) => (
            <text key={t} x={X(t)} y={H - 6} textAnchor={t === axis.min ? "start" : t === axis.max ? "end" : "middle"} className="fill-fg3 font-mono text-[11px]">
              {fmt(t)}
            </text>
          ))}
          <polyline points={line((v) => -lossAt(v))} fill="none" className="stroke-[#8f8577]" strokeWidth="2" strokeLinejoin="round" />
          <polyline points={line(net)} fill="none" className="stroke-accent" strokeWidth="2" strokeLinejoin="round" />
          <line x1={X(x)} x2={X(x)} y1={PAD.t - 4} y2={H - PAD.b} className="stroke-fg" />
          <text x={Math.min(w - 24, Math.max(24, X(x)))} y={14} textAnchor="middle" className="fill-fg font-mono text-[11px]">{fmt(x)}</text>
          <circle cx={X(x)} cy={Y(-loss)} r="5" className="fill-[#8f8577] stroke-card" strokeWidth="2" />
          <circle cx={X(x)} cy={Y(net(x))} r="5" className="fill-accent stroke-card" strokeWidth="2" />
        </svg>
      </div>
    </div>
  );
}
