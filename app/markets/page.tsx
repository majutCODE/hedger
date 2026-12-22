"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { ArrowRight, X } from "lucide-react";
import Backdrop, { patternFor } from "@/components/Backdrop";
import OddsBar from "@/components/OddsBar";
import Sparkline from "@/components/Sparkline";
import { bestQuote, getMarkets, gbp, history, inRegion, isFit, matchScore, REGIONS, totalLiquidity, type Category } from "@/lib/markets";
import { useStore } from "@/lib/store";

const CATS: { slug: string; label: string; category?: Category }[] = [
  { slug: "", label: "All" },
  { slug: "weather", label: "Weather", category: "Weather" },
  { slug: "rates-fx", label: "Rates and FX", category: "Rates & FX" },
  { slug: "policy", label: "Policy", category: "Politics & Policy" },
];

export default function MarketsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <Markets />
    </Suspense>
  );
}

function Markets() {
  const { state } = useStore();
  const profile = state.profile;
  const params = useSearchParams();
  const router = useRouter();
  const cat = CATS.find((c) => c.slug === params.get("type")) ?? CATS[0];
  const region = REGIONS.find((r) => r === params.get("region"));

  const setFilter = (key: "type" | "region", value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    router.replace(`/markets${next.size ? `?${next}` : ""}`, { scroll: false });
  };

  const markets = getMarkets()
    .filter((m) => (!cat.category || m.category === cat.category) && inRegion(m, region))
    .sort((a, b) => matchScore(b, profile) - matchScore(a, profile));

  return (
    <div className="space-y-8">
      <Backdrop pattern={region && !cat.category ? "contour" : patternFor(cat.category)} />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[32px] font-medium leading-tight">Hedge marketplace</h1>
          <p className="mt-2 text-fg2">
            {profile
              ? `Ranked for ${profile.business}, ${profile.sector.toLowerCase()} in ${profile.region}`
              : "Prices aggregated across three venues. Add a risk profile to rank them for you"}
          </p>
        </div>
        {!profile && <Link href="/profile" className="btn-ghost">Add risk profile</Link>}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex w-fit gap-1 rounded-lg border border-line bg-card p-1 text-sm">
          {CATS.map((c) => (
            <button
              key={c.slug}
              onClick={() => setFilter("type", c.slug)}
              aria-pressed={cat === c}
              className={`h-8 whitespace-nowrap rounded-md px-3 transition-colors ${cat === c ? "bg-raised text-fg" : "text-fg2 hover:text-fg"}`}
            >
              {c.label}
            </button>
          ))}
        </div>
        {region && (
          <button onClick={() => setFilter("region", "")} aria-label={`Clear region ${region}`} className="flex h-10 items-center gap-2 rounded-lg border border-line bg-card px-3 text-sm">
            {region} <X size={16} strokeWidth={1.5} className="text-fg3" />
          </button>
        )}
      </div>

      <div className="overflow-hidden rounded-xl border border-line bg-card">
        <div className="hidden grid-cols-[1fr_150px_130px_110px_120px] gap-4 border-b border-line px-6 py-3 text-sm text-fg3 md:grid">
          <span>Pays £1 per contract if</span>
          <span>Implied chance</span>
          <span>30-day price</span>
          <span className="text-right">Available</span>
          <span />
        </div>
        {markets.map((m) => {
          const q = bestQuote(m);
          const fit = isFit(m, profile);
          const elsewhere = profile && !inRegion(m, profile.region);
          return (
            <Link
              key={m.id}
              href={`/hedge/${m.id}`}
              className="grid grid-cols-1 gap-3 border-b border-line px-6 py-4 transition-colors last:border-0 hover:bg-page md:grid-cols-[1fr_150px_130px_110px_120px] md:items-center md:gap-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  {fit && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" role="img" aria-label="Matches your profile" />}
                  <span className="font-medium">{m.title}</span>
                </div>
                <p className="mt-1 text-sm text-fg2">{m.why}</p>
                <p className="meta mt-1">{m.category.replace("&", "and")} · resolves {m.resolves} · {m.source}</p>
                {elsewhere && <p className="mt-1 text-sm text-fg3">Measured in {m.regions!.join(", ")}, so it may not track your losses</p>}
              </div>
              <OddsBar p={q.price} />
              <span className="hidden md:block"><Sparkline data={history(m)} /></span>
              <span className="font-mono text-sm text-fg2 md:text-right"><span className="font-sans md:hidden">Available </span>{gbp(totalLiquidity(m) / 1000)}k</span>
              <span className="flex items-center justify-end gap-1 text-sm text-fg2">
                Build hedge <ArrowRight size={16} strokeWidth={1.5} />
              </span>
            </Link>
          );
        })}
      </div>
      {profile && (
        <p className="meta flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" /> Covers a risk you picked, measured where you trade
        </p>
      )}
    </div>
  );
}
