"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import OddsBar from "@/components/OddsBar";
import { bestQuote, getMarkets, pct, REGIONS, type Region } from "@/lib/markets";
import { useStore } from "@/lib/store";
import { MAP_VIEWBOX, REGION_PATHS } from "@/lib/uk-map";

const local = (r: Region) =>
  getMarkets()
    .filter((m) => m.regions?.includes(r))
    .sort((a, b) => bestQuote(b).price - bestQuote(a).price);

// One hue, light to dark, by the likeliest local event
const BINS = [
  { upTo: 0.25, fill: "#cfe3df", label: "Under 25%" },
  { upTo: 0.35, fill: "#94c0b9", label: "25 to 35%" },
  { upTo: 1, fill: "#4d958c", label: "Over 35%" },
];
const top = (r: Region) => Math.max(0, ...local(r).map((m) => bestQuote(m).price));
const fill = (r: Region) => BINS.find((b) => top(r) < b.upTo)!.fill;

export default function RiskMap() {
  const { state } = useStore();
  const [picked, setPicked] = useState<Region | null>(null);
  const region = picked ?? (REGIONS.find((r) => r === state.profile?.region) || "Scotland");
  const list = local(region);
  const wide = getMarkets().filter((m) => !m.regions).length;
  // Draw the selected region last so its outline sits on top
  const paths = [...REGION_PATHS].sort((a, b) => +(a.region === region) - +(b.region === region));

  return (
    <div className="grid gap-8 rounded-xl border border-line bg-card p-5 md:grid-cols-[minmax(0,320px)_1fr] md:gap-12 md:p-8">
      <div>
        <svg viewBox={MAP_VIEWBOX} className="mx-auto max-h-[420px] w-full" role="group" aria-label="Map of UK regions">
          {paths.map(({ region: r, d }) => (
            <path
              key={r}
              d={d}
              fill={fill(r)}
              onClick={() => setPicked(r)}
              strokeLinejoin="round"
              className={`cursor-pointer transition-[fill,stroke,opacity] duration-200 hover:opacity-80 ${r === region ? "stroke-fg stroke-[1.75]" : "stroke-card stroke-[1.5]"}`}
            >
              <title>{`${r}, likeliest local event ${pct(top(r))}`}</title>
            </path>
          ))}
        </svg>
        <div className="mt-4 text-sm text-fg2">Chance of the likeliest local event</div>
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
          {BINS.map((b) => (
            <li key={b.label} className="meta flex items-center gap-2">
              <i className="h-3 w-3 rounded-[2px]" style={{ background: b.fill }} />{b.label}
            </li>
          ))}
        </ul>
      </div>

      <div>
        <label htmlFor="map-region" className="label">Region</label>
        <select id="map-region" className="input" value={region} onChange={(e) => setPicked(e.target.value as Region)}>
          {REGIONS.map((r) => <option key={r}>{r}</option>)}
        </select>
        <div key={region} className="rise" aria-live="polite">
          <h3 className="mt-6 font-medium">{list.length === 1 ? "1 local event" : `${list.length} local events`} you can hedge</h3>
          <ul className="mt-2">
            {list.map((m) => (
              <li key={m.id} className="border-b border-line">
                <Link href={`/hedge/${m.id}`} className="group flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4">
                  <span className="min-w-0 flex-1 basis-64">
                    <span className="block font-medium underline-offset-4 group-hover:underline">{m.title}</span>
                    <span className="mt-1 block text-sm text-fg2">{m.why}</span>
                  </span>
                  <OddsBar p={bestQuote(m).price} />
                </Link>
              </li>
            ))}
          </ul>
          <Link href={`/markets?region=${encodeURIComponent(region)}`} className="btn-ghost mt-6">
            See all {list.length + wide} hedges <ArrowRight size={16} strokeWidth={1.5} />
          </Link>
        </div>
      </div>
    </div>
  );
}
