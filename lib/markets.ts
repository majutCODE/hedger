// Mock data layer. Swap these functions for live venue adapters later.

export type Category = "Weather" | "Rates & FX" | "Politics & Policy";
export type Exposure = "weather" | "rates" | "fx" | "energy" | "wages" | "tax";
export type Sector =
  | "Hospitality"
  | "Retail"
  | "Construction"
  | "Agriculture"
  | "Logistics"
  | "Manufacturing"
  | "Events"
  | "Property";

export interface VenueQuote {
  venue: string;
  price: number; // cost of a contract paying £1, i.e. implied probability
  liquidity: number; // £ available at this price
}

export interface Market {
  id: string;
  title: string;
  category: Category;
  resolves: string;
  source: string;
  exposures: Exposure[];
  sectors: Sector[];
  why: string; // plain-English reason an SME would hedge this
  quotes: VenueQuote[];
}

export const VENUES = ["Northgate Exchange", "Albion Predict", "Ledger Markets"];
export const PLATFORM_FEE = 0.015; // 1.5% broker fee on premium

export const SECTORS: Sector[] = [
  "Hospitality",
  "Retail",
  "Construction",
  "Agriculture",
  "Logistics",
  "Manufacturing",
  "Events",
  "Property",
];

export const EXPOSURES: { id: Exposure; label: string }[] = [
  { id: "weather", label: "Weather" },
  { id: "rates", label: "Interest rates / borrowing" },
  { id: "fx", label: "Imports priced in USD or EUR" },
  { id: "energy", label: "Energy and fuel costs" },
  { id: "wages", label: "Wage costs" },
  { id: "tax", label: "Tax and regulation changes" },
];

export const REGIONS = [
  "London",
  "South East",
  "South West",
  "Midlands",
  "North",
  "Scotland",
  "Wales",
  "Northern Ireland",
];

export const MARKETS: Market[] = [
  {
    id: "uk-july-rain",
    title: "UK July 2027 rainfall above 120% of average",
    category: "Weather",
    resolves: "5 Aug 2027",
    source: "Met Office monthly summary",
    exposures: ["weather"],
    sectors: ["Hospitality", "Events", "Retail", "Agriculture"],
    why: "A washout summer hits footfall, outdoor events and crop yields.",
    quotes: [
      { venue: "Northgate Exchange", price: 0.23, liquidity: 180000 },
      { venue: "Albion Predict", price: 0.22, liquidity: 95000 },
      { venue: "Ledger Markets", price: 0.24, liquidity: 60000 },
    ],
  },
  {
    id: "london-heatwave",
    title: "London reaches 32°C on any day, Jun to Aug 2027",
    category: "Weather",
    resolves: "1 Sep 2027",
    source: "Met Office, Heathrow station",
    exposures: ["weather", "energy"],
    sectors: ["Construction", "Logistics", "Manufacturing", "Retail"],
    why: "Heat stops site work, spoils cold-chain stock and spikes cooling costs.",
    quotes: [
      { venue: "Northgate Exchange", price: 0.41, liquidity: 140000 },
      { venue: "Albion Predict", price: 0.43, liquidity: 70000 },
    ],
  },
  {
    id: "named-storm-jan",
    title: "Named storm makes UK landfall in January 2027",
    category: "Weather",
    resolves: "1 Feb 2027",
    source: "Met Office storm naming list",
    exposures: ["weather"],
    sectors: ["Logistics", "Construction", "Events", "Property"],
    why: "Storms close roads and sites and damage property.",
    quotes: [
      { venue: "Albion Predict", price: 0.57, liquidity: 120000 },
      { venue: "Ledger Markets", price: 0.58, liquidity: 85000 },
    ],
  },
  {
    id: "midlands-freeze",
    title: "10+ days below -5°C in the Midlands, winter 2026/27",
    category: "Weather",
    resolves: "1 Mar 2027",
    source: "Met Office, Coleshill station",
    exposures: ["weather", "energy"],
    sectors: ["Agriculture", "Logistics", "Construction"],
    why: "Hard frosts halt groundworks and push up heating and fuel spend.",
    quotes: [
      { venue: "Northgate Exchange", price: 0.17, liquidity: 50000 },
      { venue: "Ledger Markets", price: 0.16, liquidity: 40000 },
    ],
  },
  {
    id: "boe-rate-feb",
    title: "BoE Bank Rate above 4.00% after February 2027 MPC",
    category: "Rates & FX",
    resolves: "5 Feb 2027",
    source: "Bank of England MPC decision",
    exposures: ["rates"],
    sectors: ["Property", "Construction", "Retail", "Hospitality", "Manufacturing"],
    why: "Higher rates raise repayments on variable loans and asset finance.",
    quotes: [
      { venue: "Northgate Exchange", price: 0.31, liquidity: 400000 },
      { venue: "Albion Predict", price: 0.3, liquidity: 210000 },
      { venue: "Ledger Markets", price: 0.32, liquidity: 150000 },
    ],
  },
  {
    id: "uk-cpi-mar",
    title: "UK CPI above 3.5% (YoY) in the March 2027 print",
    category: "Rates & FX",
    resolves: "21 Apr 2027",
    source: "ONS consumer price inflation",
    exposures: ["rates", "energy", "wages"],
    sectors: ["Retail", "Hospitality", "Manufacturing", "Agriculture"],
    why: "Sticky inflation squeezes margins on fixed-price contracts.",
    quotes: [
      { venue: "Northgate Exchange", price: 0.27, liquidity: 260000 },
      { venue: "Ledger Markets", price: 0.26, liquidity: 110000 },
    ],
  },
  {
    id: "gbpusd-120",
    title: "GBP/USD below 1.20 on 31 March 2027",
    category: "Rates & FX",
    resolves: "31 Mar 2027",
    source: "WM/Reuters 4pm London fix",
    exposures: ["fx"],
    sectors: ["Retail", "Manufacturing", "Hospitality"],
    why: "A weaker pound makes dollar-priced stock and components dearer.",
    quotes: [
      { venue: "Northgate Exchange", price: 0.19, liquidity: 500000 },
      { venue: "Albion Predict", price: 0.2, liquidity: 320000 },
      { venue: "Ledger Markets", price: 0.18, liquidity: 90000 },
    ],
  },
  {
    id: "gbpeur-110",
    title: "GBP/EUR below 1.10 on 30 June 2027",
    category: "Rates & FX",
    resolves: "30 Jun 2027",
    source: "WM/Reuters 4pm London fix",
    exposures: ["fx"],
    sectors: ["Retail", "Agriculture", "Manufacturing", "Hospitality"],
    why: "EU-sourced food, wine and parts cost more if sterling slides.",
    quotes: [
      { venue: "Albion Predict", price: 0.24, liquidity: 210000 },
      { venue: "Ledger Markets", price: 0.25, liquidity: 75000 },
    ],
  },
  {
    id: "brent-100",
    title: "Brent crude above $100 on 31 March 2027",
    category: "Rates & FX",
    resolves: "31 Mar 2027",
    source: "ICE Brent front-month settlement",
    exposures: ["energy"],
    sectors: ["Logistics", "Agriculture", "Manufacturing"],
    why: "Diesel and energy bills track oil prices closely.",
    quotes: [
      { venue: "Northgate Exchange", price: 0.12, liquidity: 300000 },
      { venue: "Ledger Markets", price: 0.11, liquidity: 120000 },
    ],
  },
  {
    id: "nlw-13",
    title: "National Living Wage set above £13.00 for April 2028",
    category: "Politics & Policy",
    resolves: "Autumn Budget 2027",
    source: "HM Treasury / Low Pay Commission",
    exposures: ["wages"],
    sectors: ["Hospitality", "Retail", "Events", "Agriculture"],
    why: "A bigger-than-planned rise lifts the whole pay bill.",
    quotes: [
      { venue: "Northgate Exchange", price: 0.46, liquidity: 90000 },
      { venue: "Albion Predict", price: 0.45, liquidity: 60000 },
    ],
  },
  {
    id: "employer-nic",
    title: "Employer NICs rate increased at Spring Statement 2027",
    category: "Politics & Policy",
    resolves: "Spring Statement 2027",
    source: "HM Treasury",
    exposures: ["wages", "tax"],
    sectors: ["Hospitality", "Retail", "Construction", "Manufacturing", "Logistics"],
    why: "Another NIC rise adds cost to every employee on payroll.",
    quotes: [
      { venue: "Albion Predict", price: 0.21, liquidity: 80000 },
      { venue: "Ledger Markets", price: 0.22, liquidity: 50000 },
    ],
  },
  {
    id: "business-rates",
    title: "Business rates multiplier raised in Autumn Budget 2027",
    category: "Politics & Policy",
    resolves: "Autumn Budget 2027",
    source: "HM Treasury / VOA",
    exposures: ["tax"],
    sectors: ["Retail", "Hospitality", "Property"],
    why: "High-street premises carry the biggest rates bills.",
    quotes: [
      { venue: "Northgate Exchange", price: 0.33, liquidity: 70000 },
      { venue: "Albion Predict", price: 0.35, liquidity: 45000 },
    ],
  },
];

export function getMarkets(): Market[] {
  return MARKETS;
}

export function getMarket(id: string): Market | undefined {
  return MARKETS.find((m) => m.id === id);
}

export function bestQuote(m: Market): VenueQuote {
  return m.quotes.reduce((a, b) => (b.price < a.price ? b : a));
}

export function totalLiquidity(m: Market): number {
  return m.quotes.reduce((s, q) => s + q.liquidity, 0);
}

export function matchScore(
  m: Market,
  p: { sector?: string; exposures: Exposure[] } | null
): number {
  if (!p) return 0;
  let s = 0;
  if (p.sector && m.sectors.includes(p.sector as Sector)) s += 2;
  s += m.exposures.filter((e) => p.exposures.includes(e)).length * 3;
  return s;
}

// Deterministic mock price history for sparklines
export function history(m: Market, points = 30): number[] {
  let seed = [...m.id].reduce((a, c) => a + c.charCodeAt(0), 0);
  const rnd = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const end = bestQuote(m).price;
  const out: number[] = [];
  let v = end + (rnd() - 0.5) * 0.12;
  for (let i = 0; i < points - 1; i++) {
    out.push(Math.min(0.97, Math.max(0.03, v)));
    v += (end - v) * 0.08 + (rnd() - 0.5) * 0.03;
  }
  out.push(end);
  return out;
}

export interface HedgeQuote {
  contracts: number;
  premium: number;
  fee: number;
  totalCost: number;
  payout: number;
}

// Binary contract pays £1 if the event happens. To protect `protect` pounds, buy that many contracts.
export function quoteHedge(price: number, protect: number): HedgeQuote {
  const contracts = Math.round(protect);
  const premium = contracts * price;
  const fee = premium * PLATFORM_FEE;
  return { contracts, premium, fee, totalCost: premium + fee, payout: contracts };
}

export const gbp = (n: number, dp = 0) =>
  "£" + n.toLocaleString("en-GB", { minimumFractionDigits: dp, maximumFractionDigits: dp });
export const pct = (n: number) => Math.round(n * 100) + "%";
