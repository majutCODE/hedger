"use client";
import Link from "next/link";
import { useState } from "react";
import { Pick } from "@/components/Blanks";
import { bestQuote, cap, gbp, getMarkets, pct, per1000, place, REGIONS, type Region } from "@/lib/markets";
import { useStore } from "@/lib/store";
import { LABELS, MAP_VIEWBOX, REGION_PATHS } from "@/lib/uk-map";

const local = (r: Region) =>
  getMarkets()
    .filter((m) => m.regions?.includes(r))
    .sort((a, b) => bestQuote(b).price - bestQuote(a).price);
const chance = (r: Region) => Math.max(0, ...local(r).map((m) => bestQuote(m).price));

// The UK drawn like a forecast, with the chance of the likeliest bad weather printed on each region
export default function Outlook() {
  const { state } = useStore();
  const [picked, setPicked] = useState<Region | null>(null);
  const region = picked ?? REGIONS.find((r) => r === state.profile?.region) ?? "North";
  const wide = getMarkets().filter((m) => !m.regions).length;

  return (
    <div data-ink="weather" className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
      <svg viewBox={MAP_VIEWBOX} className="mx-auto max-h-[680px] w-full" role="group" aria-label="Chance of bad weather by region">
        {REGION_PATHS.map(({ region: r, d }) => (
          <path
            key={r}
            d={d}
            onClick={() => setPicked(r)}
            strokeLinejoin="round"
            className={`cursor-pointer stroke-page stroke-[1.5] transition-[fill] duration-200 ${r === region ? "fill-ink" : "fill-wash hover:fill-ink/60"}`}
          >
            <title>{r}</title>
          </path>
        ))}
        {REGIONS.map((r) => {
          const { x, y, from } = LABELS[r];
          return (
            <g key={r} onClick={() => setPicked(r)} className="cursor-pointer">
              {from && <line x1={from[0]} y1={from[1]} x2={x} y2={y - 11} className="stroke-fg" strokeWidth="0.75" />}
              <text x={x} y={y} textAnchor="middle" dominantBaseline="central" className={`text-[13px] font-medium ${r === region && !from ? "fill-white" : "fill-fg"}`}>
                {pct(chance(r))}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="lg:pt-16">
        <h2 className="title">
          This is what the weather could do in <Pick label="Region" value={region} options={REGIONS.map((r) => ({ value: r, label: place(r) }))} onChange={setPicked} />
        </h2>
        <ul key={region} className="rise mt-8" aria-live="polite">
          {local(region).map((m) => (
            <li key={m.id} className="border-t border-line">
              <Link href={`/hedge/${m.id}`} className="group grid grid-cols-[88px_1fr] gap-4 py-5">
                <span className="text-4xl font-medium tracking-[-0.02em] text-ink">{pct(bestQuote(m).price)}</span>
                <span>
                  <span className="block text-lg leading-snug underline-offset-4 group-hover:underline">{cap(m.when)}</span>
                  <span className="mt-1 block text-fg2">{m.why} Every £1,000 of cover costs {gbp(per1000(m))}.</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="border-t border-line pt-5">
          <Link className="link" href={`/markets?region=${encodeURIComponent(region)}`}>See {wide} more that cover the whole UK</Link>
        </p>
      </div>
    </div>
  );
}
