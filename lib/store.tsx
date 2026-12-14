"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Exposure } from "./markets";

export interface Profile {
  business: string;
  sector: string;
  region: string;
  revenue: number;
  exposures: Exposure[];
}

export interface DraftHedge {
  marketId: string;
  exposure: number; // £ the business could lose if the event happens
  coverage: number; // 0..1 share of exposure to protect
  price: number;
  venue: string;
}

export interface Position extends DraftHedge {
  id: string;
  contracts: number;
  cost: number;
  settlement: "GBP" | "Stablecoin";
  opened: string;
}

interface State {
  profile: Profile | null;
  draft: DraftHedge | null;
  positions: Position[];
}

const SEED: Position[] = [
  {
    id: "demo-1",
    marketId: "boe-rate-feb",
    exposure: 40000,
    coverage: 0.75,
    price: 0.27,
    venue: "Northgate Exchange",
    contracts: 30000,
    cost: 8221.5,
    settlement: "GBP",
    opened: "2026-11-02",
  },
  {
    id: "demo-2",
    marketId: "uk-july-rain",
    exposure: 25000,
    coverage: 1,
    price: 0.2,
    venue: "Albion Predict",
    contracts: 25000,
    cost: 5075,
    settlement: "Stablecoin",
    opened: "2026-10-18",
  },
];

const KEY = "hedger-state-v1";

const Ctx = createContext<{
  state: State;
  setProfile: (p: Profile) => void;
  setDraft: (d: DraftHedge | null) => void;
  addPosition: (p: Position) => void;
  reset: () => void;
} | null>(null);

const initial: State = { profile: null, draft: null, positions: SEED };

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(initial);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setState(JSON.parse(raw));
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(KEY, JSON.stringify(state));
  }, [state, loaded]);

  return (
    <Ctx.Provider
      value={{
        state,
        setProfile: (profile) => setState((s) => ({ ...s, profile })),
        setDraft: (draft) => setState((s) => ({ ...s, draft })),
        addPosition: (p) =>
          setState((s) => ({ ...s, positions: [p, ...s.positions], draft: null })),
        reset: () => setState(initial),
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
