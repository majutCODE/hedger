"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { getMarket, type Exposure, type Leg } from "./markets";

export interface Profile {
  business: string;
  sector: string;
  region: string;
  revenue: number;
  exposures: Exposure[];
}

export interface DraftHedge {
  marketId: string;
  legs: Leg[];
}

export interface Position {
  id: string;
  marketId: string;
  legs: Pick<Leg, "strike" | "label" | "contracts">[];
  venues: string[];
  cost: number;
  settlement: "GBP" | "Stablecoin";
  opened: string;
  example?: boolean;
  closed?: { date: string; proceeds: number };
}

interface State {
  profile: Profile | null;
  draft: DraftHedge | null;
  positions: Position[];
}

const EXAMPLES: Position[] = [
  {
    id: "example-1",
    marketId: "boe-rate-feb",
    legs: [{ strike: 4, label: "Bank Rate above 4.00%", contracts: 30000 }],
    venues: ["Northgate Exchange"],
    cost: 8221.5,
    settlement: "GBP",
    opened: "2026-11-02",
    example: true,
  },
  {
    id: "example-2",
    marketId: "uk-july-rain",
    legs: [{ strike: 120, label: "July rainfall above 120%", contracts: 25000 }],
    venues: ["Albion Predict"],
    cost: 5075,
    settlement: "Stablecoin",
    opened: "2026-10-18",
    example: true,
  },
];

const KEY = "hedger-state-v2";
const OLD_KEY = "hedger-state-v1";

const initial: State = { profile: null, draft: null, positions: [] };

// v1 seeded example hedges for everyone and stored one trigger per hedge
function load(): State {
  const raw = localStorage.getItem(KEY);
  if (raw) {
    const s = JSON.parse(raw) as State;
    return { ...s, positions: s.positions.filter((p) => getMarket(p.marketId)) };
  }
  const old = JSON.parse(localStorage.getItem(OLD_KEY) ?? "null");
  if (!old) return initial;
  const positions: Position[] = (old.positions ?? []).flatMap(
    (p: { id: string; marketId: string; contracts: number; venue: string; cost: number; settlement: Position["settlement"]; opened: string }) => {
      const m = getMarket(p.marketId);
      if (!m || p.id.startsWith("demo-")) return [];
      const strike = m.axis?.main ?? null;
      return [{
        id: p.id, marketId: p.marketId, cost: p.cost, settlement: p.settlement, opened: p.opened,
        venues: [p.venue], legs: [{ strike, label: m.title, contracts: p.contracts }],
      }];
    }
  );
  return { profile: old.profile ?? null, draft: null, positions };
}

export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const Ctx = createContext<{
  state: State;
  loaded: boolean; // false until saved state has been read in the browser
  setProfile: (p: Profile) => void;
  setDraft: (d: DraftHedge | null) => void;
  addPosition: (p: Position) => void;
  sellPosition: (id: string, proceeds: number) => void;
  showExamples: () => void;
  reset: () => void;
} | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(initial);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      setState(load());
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {}
  }, [state, loaded]);

  return (
    <Ctx.Provider
      value={{
        state,
        loaded,
        setProfile: (profile) => setState((s) => ({ ...s, profile })),
        setDraft: (draft) => setState((s) => ({ ...s, draft })),
        // A first real hedge replaces the examples
        addPosition: (p) =>
          setState((s) => ({ ...s, positions: [p, ...s.positions.filter((x) => !x.example)], draft: null })),
        sellPosition: (id, proceeds) =>
          setState((s) => ({
            ...s,
            positions: s.positions.map((p) => (p.id === id ? { ...p, closed: { date: today(), proceeds } } : p)),
          })),
        showExamples: () => setState((s) => ({ ...s, positions: EXAMPLES })),
        reset: () => {
          try { localStorage.removeItem(OLD_KEY); } catch {}
          setState(initial);
        },
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useStore() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useStore outside provider");
  return c;
}
