"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import Backdrop from "@/components/Backdrop";
import { EXPOSURES, DEFAULT_REVENUE, REGIONS, SECTORS, type Exposure } from "@/lib/markets";
import { useStore } from "@/lib/store";

export default function ProfilePage() {
  const { loaded } = useStore();
  // Mount the form once saved answers are available, so a reload never blanks them
  return loaded ? <ProfileForm /> : <div className="min-h-[640px]" />;
}

function ProfileForm() {
  const { state, setProfile } = useStore();
  const router = useRouter();
  const p = state.profile;
  const [business, setBusiness] = useState(p?.business ?? "");
  const [sector, setSector] = useState(p?.sector ?? "Hospitality");
  const [region, setRegion] = useState(p?.region ?? "London");
  const [revenue, setRevenue] = useState(p?.revenue ?? DEFAULT_REVENUE);
  const [exposures, setExposures] = useState<Exposure[]>(p?.exposures ?? ["weather", "wages"]);

  const toggle = (e: Exposure) =>
    setExposures((xs) => (xs.includes(e) ? xs.filter((x) => x !== e) : [...xs, e]));

  const submit = () => {
    setProfile({ business: business || "My business", sector, region, revenue, exposures });
    router.push("/markets");
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Backdrop pattern="banknote" />
      <div>
        <h1 className="text-[32px] font-medium leading-tight">Risk profile</h1>
        <p className="mt-2 text-fg2">We use this to rank the contracts that fit your business</p>
      </div>
      <div className="card space-y-6">
        <div>
          <label htmlFor="business" className="label">Business name</label>
          <input id="business" className="input" value={business} onChange={(e) => setBusiness(e.target.value)} placeholder="e.g. Riverside Café Ltd" />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="sector" className="label">Sector</label>
            <select id="sector" className="input" value={sector} onChange={(e) => setSector(e.target.value)}>
              {SECTORS.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="region" className="label">Region</label>
            <select id="region" className="input" value={region} onChange={(e) => setRegion(e.target.value)}>
              {REGIONS.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label htmlFor="revenue" className="label flex justify-between"><span>Annual revenue</span><span className="font-mono text-fg">£{revenue.toLocaleString("en-GB")}</span></label>
          <input id="revenue" type="range" min={100000} max={10000000} step={50000} value={revenue} onChange={(e) => setRevenue(+e.target.value)} className="w-full accent-accent" />
        </div>
        <fieldset>
          <legend className="label">What could hurt your margins?</legend>
          <div className="grid gap-2 md:grid-cols-2">
            {EXPOSURES.map((e) => (
              <button
                key={e.id}
                type="button"
                aria-pressed={exposures.includes(e.id)}
                onClick={() => toggle(e.id)}
                className={`flex h-10 items-center gap-2 rounded-lg border px-3 text-left text-sm transition-colors ${exposures.includes(e.id) ? "border-accent bg-accent-soft text-fg" : "border-line text-fg2 hover:text-fg"}`}
              >
                <span className="flex w-4 justify-center">{exposures.includes(e.id) && <Check size={16} strokeWidth={1.5} className="text-accent" />}</span>
                {e.label}
              </button>
            ))}
          </div>
        </fieldset>
        <button className="btn w-full" onClick={submit} disabled={!exposures.length}>
          Show matching hedges
        </button>
      </div>
    </div>
  );
}
