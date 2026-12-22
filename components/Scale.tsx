"use client";
import { fmtLevel, type Axis } from "@/lib/markets";

const HALF = 14; // half the needle's grab area, so ticks line up with the native slider

// A ruler with a needle. The bar along the top shows where the hedge pays.
export default function Scale({ axis, value, onChange, label, strikes }: {
  axis: Axis; value: number; onChange: (n: number) => void; label: string; strikes: number[];
}) {
  const steps = Math.round((axis.max - axis.min) / axis.step);
  const at = (v: number) => (v - axis.min) / (axis.max - axis.min);
  const left = (v: number) => `calc(${HALF}px + (100% - ${HALF * 2}px) * ${at(v)})`;
  const every = Math.max(1, Math.round(steps / 40));
  const ticks = Array.from({ length: Math.floor(steps / every) + 1 }, (_, i) => axis.min + i * every * axis.step);
  const first = axis.direction === "above" ? Math.min(...strikes) : Math.max(...strikes);
  const main = strikes.reduce<number[]>((kept, s) => (kept.every((o) => Math.abs(at(o) - at(s)) > 0.16) ? [...kept, s] : kept), []);
  const paysFrom = axis.direction === "above" ? { left: left(first), right: HALF } : { left: HALF, right: `calc(100% - ${left(first)})` };

  return (
    <div>
      <div className="relative h-20">
        <div aria-hidden className="absolute top-9 h-2 bg-current" style={paysFrom} />
        <div aria-hidden className="absolute inset-x-0 bottom-0 top-11">
          {ticks.map((t, i) => (
            <i key={i} className={`absolute top-0 w-px bg-current ${i % 5 === 0 ? "h-6 opacity-80" : "h-3 opacity-50"}`} style={{ left: left(t) }} />
          ))}
        </div>
        <input
          type="range"
          className="needle"
          aria-label={label}
          aria-valuetext={fmtLevel(axis, value)}
          min={0}
          max={steps}
          step={1}
          value={Math.round((value - axis.min) / axis.step)}
          onChange={(e) => onChange(+(axis.min + +e.target.value * axis.step).toFixed(4))}
        />
      </div>
      <div aria-hidden className="relative h-6 text-sm">
        {at(first) > 0.14 && <span className="absolute left-0">{fmtLevel(axis, axis.min)}</span>}
        {main.map((s) => (
          <span key={s} className="absolute -translate-x-1/2 whitespace-nowrap font-medium" style={{ left: left(s) }}>{fmtLevel(axis, s)}</span>
        ))}
        {main.every((s) => at(s) < 0.86) && <span className="absolute right-0">{fmtLevel(axis, axis.max)}</span>}
      </div>
    </div>
  );
}
