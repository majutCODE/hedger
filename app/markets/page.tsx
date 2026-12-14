"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import OddsBar from "@/components/OddsBar";
import Sparkline from "@/components/Sparkline";
import { bestQuote, getMarkets, gbp, history, matchScore, totalLiquidity, type Category } from "@/lib/markets";
import { useStore } from "@/lib/store";

const CATS: ("All" | Category)[] = ["All", "Weather", "Rates & FX", "Politics & Policy"];

export default function MarketsPage() {
  const { state } = useStore();
  const profile = state.profile;
  const [cat, setCat] = useState<(typeof CATS)[number]>("All");

  const markets = useMemo(() => {
    const list = getMarkets().filter((m) => cat === "All" || m.category === cat);
    return [...list].sort((a, b) => matchScore(b, profile) - matchScore(a, profile));
  }, [cat, profile]);

  return (
    <div className="space-y-8">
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

      <div className="flex gap-1 rounded-lg border border-line bg-card p-1 text-sm w-fit">
        {CATS.map((c) => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className={`h-8 rounded-md px-3 transition-colors ${cat === c ? "bg-raised text-fg" : "text-fg2 hover:text-fg"}`}
          >
            {c.replace("&", "and")}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-xl border border-line bg-card">
        <div className="hidden grid-cols-[1fr_150px_130px_110px_120px] gap-4 border-b border-line px-6 py-3 text-sm text-fg3 md:grid">
          <span>Pays £1 per contract if</span>
          <span>Implied chance</span>
          <span>30-day price</span>
          <span className="text-right">Liquidity</span>
          <span />
        </div>
        {markets.map((m) => {
          const q = bestQuote(m);
          const fit = matchScore(m, profile) >= 3;
          return (
            <Link
              key={m.id}
              href={`/hedge/${m.id}`}
              className="grid grid-cols-1 gap-3 border-b border-line px-6 py-4 transition-colors last:border-0 hover:bg-page md:grid-cols-[1fr_150px_130px_110px_120px] md:items-center md:gap-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  {fit && <span className="h-1.5 w-1.5 rounded-full bg-accent" title="Matches your profile" />}
                  <span className="font-medium">{m.title}</span>
                </div>
                <p className="mt-1 text-sm text-fg2">{m.why}</p>
                <p className="meta mt-1">{m.category.replace("&", "and")} · resolves {m.resolves} · {m.source}</p>
              </div>
              <OddsBar p={q.price} />
              <Sparkline data={history(m)} />
              <span className="font-mono text-sm text-fg2 md:text-right">{gbp(totalLiquidity(m) / 1000)}k</span>
              <span className="flex items-center justify-end gap-1 text-sm text-fg2">
                Build hedge <ArrowRight size={16} strokeWidth={1.5} />
              </span>
            </Link>
          );
        })}
      </div>
      {profile && (
        <p className="meta flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" /> Matches your sector or selected exposures
        </p>
      )}
    </div>
  );
}
