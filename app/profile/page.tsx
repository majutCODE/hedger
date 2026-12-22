"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Money, Pick, Text } from "@/components/Blanks";
import { Rosette } from "@/components/Guilloche";
import { cap, DEFAULT_REVENUE, EXPOSURES, getMarkets, isFit, place, REGIONS, SECTORS, type Exposure } from "@/lib/markets";
import { useStore } from "@/lib/store";

export default function ProfilePage() {
  const { loaded } = useStore();
  // Mount the form once saved answers are available, so a reload never blanks them
  return loaded ? <ProfileForm /> : <div className="min-h-screen" />;
}

function ProfileForm() {
  const { state, setProfile } = useStore();
  const router = useRouter();
  const p = state.profile;
  const [business, setBusiness] = useState(p?.business ?? "");
  const [sector, setSector] = useState<string>(p?.sector ?? "Hospitality");
  const [region, setRegion] = useState<string>(p?.region ?? "London");
  const [revenue, setRevenue] = useState(p?.revenue ?? DEFAULT_REVENUE);
  const [exposures, setExposures] = useState<Exposure[]>(p?.exposures ?? ["weather", "wages"]);

  const fits = getMarkets().filter((m) => isFit(m, { sector, region, exposures }));
  const toggle = (e: Exposure) =>
    setExposures((xs) => (xs.includes(e) ? xs.filter((x) => x !== e) : [...xs, e]));

  return (
    <form
      className="wrap relative isolate overflow-hidden pb-16 pt-10 md:pb-24 md:pt-20"
      onSubmit={(ev) => {
        ev.preventDefault();
        setProfile({ business: business.trim() || "My business", sector, region, revenue: revenue || DEFAULT_REVENUE, exposures });
        router.push("/markets?fits=1");
      }}
    >
      <Rosette className="absolute -right-64 -top-40 -z-10 w-[640px] text-wash opacity-70 max-md:hidden" />
      <h1 className="text-lg text-fg2">About your business</h1>
      <p className="mt-4 max-w-[22em] text-[clamp(28px,4vw,52px)] font-medium leading-[1.5] tracking-[-0.02em]">
        We are <Text label="Business name" value={business} placeholder="Riverside Café" onChange={setBusiness} />, in{" "}
        <Pick label="Sector" value={sector} onChange={setSector} options={SECTORS.map((s) => ({ value: s as string, label: s.toLowerCase() }))} />, based in{" "}
        <Pick label="Region" value={region} onChange={setRegion} options={REGIONS.map((r) => ({ value: r as string, label: place(r) }))} />. We take{" "}
        <Money label="Yearly revenue" value={revenue} onChange={setRevenue} /> a year.
      </p>

      <fieldset className="mt-12 md:mt-16">
        <legend className="text-lg text-fg2">Which of these would hurt? Pick any</legend>
        <div className="mt-4 flex max-w-[56rem] flex-wrap gap-x-8 gap-y-2">
          {EXPOSURES.map((e) => {
            const on = exposures.includes(e.id);
            return (
              <label key={e.id} className={`flex min-h-12 cursor-pointer items-center gap-3 text-[clamp(20px,2.2vw,28px)] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 ${on ? "font-medium" : "text-fg2"}`}>
                <input type="checkbox" checked={on} onChange={() => toggle(e.id)} className="sr-only" />
                <span aria-hidden className={`grid h-6 w-6 shrink-0 place-items-center rounded-[3px] border-2 ${on ? "border-ink bg-ink text-white" : "border-fg3"}`}>
                  {on && <svg viewBox="0 0 12 10" className="w-3"><path d="M1 5l3.5 3.5L11 1" fill="none" stroke="currentColor" strokeWidth="2" /></svg>}
                </span>
                {cap(e.label)}
              </label>
            );
          })}
        </div>
      </fieldset>

      <button className="btn mt-12 text-lg" disabled={!fits.length}>
        {fits.length ? `Show the ${fits.length} that fit` : "Pick at least one"}
      </button>
    </form>
  );
}
