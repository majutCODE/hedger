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

export type Region =
  | "London"
  | "South East"
  | "South West"
  | "East of England"
  | "Midlands"
  | "North"
  | "Scotland"
  | "Wales"
  | "Northern Ireland";

// One trigger level on a numeric market, e.g. GBP/USD below 1.20
export interface Step {
  strike: number;
  ref?: number; // first level that pays, when it differs from the strike (Bank Rate moves in 0.25s)
  quotes: VenueQuote[];
}

// The measured figure a numeric market settles on
export interface Axis {
  label: string;
  unit: "dollars" | "euros" | "pct" | "pct2" | "usd" | "gbp" | "temp" | "share";
  min: number;
  max: number;
  step: number;
  start: number; // where the simulator opens
  direction: "above" | "below";
  inclusive?: boolean;
  main: number; // strike of the contract named in the title
  steps: Step[];
}

// Turns a figure the owner knows (payroll, dollar spend) into a loss
export interface LossModel {
  say: [string, string]; // the words either side of the amount in "We owe £300,000 on variable rates"
  share: number; // default input as a share of annual revenue
  note: string;
  at: (amount: number, level: number) => number;
}

export interface Market {
  id: string;
  title: string; // the exact contract
  when: string; // the same thing in plain words, to follow "if"
  category: Category;
  resolves: string;
  month: string; // YYYY-MM the answer is due, for ordering
  source: string;
  exposures: Exposure[];
  sectors: Sector[];
  regions?: Region[]; // where the event is measured; absent means UK-wide
  why: string; // plain-English reason an SME would hedge this
  quotes?: VenueQuote[]; // yes/no events only; numeric markets price each step
  loss: LossModel;
  axis?: Axis;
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
  { id: "weather", label: "bad weather" },
  { id: "rates", label: "higher interest rates" },
  { id: "fx", label: "a weak pound" },
  { id: "energy", label: "fuel and energy prices" },
  { id: "wages", label: "wage rises" },
  { id: "tax", label: "tax changes" },
];

export const REGIONS: Region[] = [
  "London",
  "South East",
  "South West",
  "East of England",
  "Midlands",
  "North",
  "Scotland",
  "Wales",
  "Northern Ireland",
];

const N = "Northgate Exchange";
const A = "Albion Predict";
const L = "Ledger Markets";
const q = (venue: string, price: number, liquidity: number): VenueQuote => ({ venue, price, liquidity });

const over = (x: number, from: number) => Math.max(0, x - from);

const rainLoss = (month: string, share: number): LossModel => ({
  say: [`In a normal ${month} we take`, ""],
  share,
  note: "Assumes every 10% of extra rain costs you 5% of takings",
  at: (amount, x) => amount * Math.min(1, over(x, 100) * 0.005),
});
const rainAxis = (label: string, main: number, steps: Step[]): Axis => ({
  label, unit: "share", min: 60, max: 200, step: 5, start: 115, direction: "above", main, steps,
});
const closure = (days: number): LossModel => ({
  say: ["On a normal day we take", ""],
  share: 1 / 360,
  note: `Assumes ${days} lost trading days`,
  at: (amount) => amount * days,
});

export const MARKETS: Market[] = [
  {
    id: "uk-july-rain",
    title: "UK July 2027 rainfall above 120% of average",
    when: "July rain passes 120% of average",
    category: "Weather",
    resolves: "5 Aug 2027",
    month: "2027-08",
    source: "Met Office monthly summary",
    exposures: ["weather"],
    sectors: ["Hospitality", "Events", "Retail", "Agriculture"],
    why: "A washout summer hits footfall, outdoor events and crop yields.",
    loss: rainLoss("July", 0.1),
    axis: rainAxis("July rain", 120, [
        { strike: 110, quotes: [q(N, 0.37, 150000), q(A, 0.36, 80000)] },
        { strike: 120, quotes: [q(N, 0.23, 180000), q(A, 0.22, 95000), q(L, 0.24, 60000)] },
        { strike: 140, quotes: [q(N, 0.09, 90000), q(L, 0.08, 40000)] },
      ]),
  },
  {
    id: "london-heatwave",
    title: "London reaches 32°C on any day, Jun to Aug 2027",
    when: "London reaches 32°C next summer",
    category: "Weather",
    resolves: "1 Sep 2027",
    month: "2027-09",
    source: "Met Office, Heathrow station",
    exposures: ["weather", "energy"],
    sectors: ["Construction", "Logistics", "Manufacturing", "Retail"],
    why: "Heat stops site work, spoils cold-chain stock and spikes cooling costs.",
    regions: ["London", "South East", "East of England"],
    loss: {
      say: ["In a normal summer week we take", ""],
      share: 0.02,
      note: "Assumes you lose 10% for each degree above 28°C",
      at: (amount, x) => amount * Math.min(1, over(x, 28) * 0.1),
    },
    axis: {
      label: "London's hottest day", unit: "temp", min: 24, max: 40, step: 0.5, start: 31, direction: "above", inclusive: true,
      main: 32,
      steps: [
        { strike: 30, quotes: [q(N, 0.68, 120000), q(A, 0.7, 60000)] },
        { strike: 32, quotes: [q(N, 0.41, 140000), q(A, 0.43, 70000)] },
        { strike: 35, quotes: [q(N, 0.14, 80000)] },
      ],
    },
  },
  {
    id: "named-storm-jan",
    title: "Named storm makes UK landfall in January 2027",
    when: "a named storm lands in January",
    category: "Weather",
    resolves: "1 Feb 2027",
    month: "2027-02",
    source: "Met Office storm naming list",
    exposures: ["weather"],
    sectors: ["Logistics", "Construction", "Events", "Property"],
    why: "Storms close roads and sites and damage property.",
    quotes: [
      { venue: "Albion Predict", price: 0.57, liquidity: 120000 },
      { venue: "Ledger Markets", price: 0.58, liquidity: 85000 },
    ],
    loss: closure(3),
  },
  {
    id: "midlands-freeze",
    title: "10+ days below -5°C in the Midlands, winter 2026/27",
    when: "the Midlands gets ten days below −5°C",
    category: "Weather",
    resolves: "1 Mar 2027",
    month: "2027-03",
    source: "Met Office, Coleshill station",
    exposures: ["weather", "energy"],
    sectors: ["Agriculture", "Logistics", "Construction"],
    why: "Hard frosts halt groundworks and push up heating and fuel spend.",
    quotes: [
      { venue: "Northgate Exchange", price: 0.17, liquidity: 50000 },
      { venue: "Ledger Markets", price: 0.16, liquidity: 40000 },
    ],
    regions: ["Midlands", "North"],
    loss: closure(10),
  },
  {
    id: "wales-feb-rain",
    title: "Wales February 2027 rainfall above 130% of average",
    when: "February rain in Wales passes 130% of average",
    category: "Weather",
    resolves: "5 Mar 2027",
    month: "2027-03",
    source: "Met Office monthly summary",
    exposures: ["weather"],
    sectors: ["Agriculture", "Construction", "Events", "Hospitality"],
    regions: ["Wales"],
    why: "Saturated ground stops site work and keeps visitors away.",
    loss: rainLoss("February", 0.08),
    axis: rainAxis("February rain in Wales", 130, [
        { strike: 130, quotes: [q(N, 0.24, 60000), q(A, 0.25, 45000)] },
        { strike: 150, quotes: [q(N, 0.11, 30000)] },
      ]),
  },
  {
    id: "sw-august-rain",
    title: "South West August 2027 rainfall above 120% of average",
    when: "August rain in the South West passes 120% of average",
    category: "Weather",
    resolves: "5 Sep 2027",
    month: "2027-09",
    source: "Met Office monthly summary",
    exposures: ["weather"],
    sectors: ["Hospitality", "Events", "Retail", "Agriculture"],
    regions: ["South West"],
    why: "A wet August empties campsites, beaches and beer gardens.",
    loss: rainLoss("August", 0.08),
    axis: rainAxis("August rain in the South West", 120, [
        { strike: 120, quotes: [q(A, 0.28, 85000), q(L, 0.27, 50000)] },
        { strike: 140, quotes: [q(A, 0.12, 40000)] },
      ]),
  },
  {
    id: "ni-jan-rain",
    title: "Northern Ireland January 2027 rainfall above 125% of average",
    when: "January rain in Northern Ireland passes 125% of average",
    category: "Weather",
    resolves: "5 Feb 2027",
    month: "2027-02",
    source: "Met Office monthly summary",
    exposures: ["weather"],
    sectors: ["Agriculture", "Construction", "Logistics"],
    regions: ["Northern Ireland"],
    why: "Waterlogged fields and sites delay work into spring.",
    loss: rainLoss("January", 0.08),
    axis: rainAxis("January rain in Northern Ireland", 125, [
        { strike: 125, quotes: [q(N, 0.21, 40000), q(L, 0.22, 25000)] },
        { strike: 145, quotes: [q(N, 0.09, 20000)] },
      ]),
  },
  {
    id: "scotland-gust",
    title: "90mph gust at a Scottish lowland station in January 2027",
    when: "a 90mph gust hits lowland Scotland in January",
    category: "Weather",
    resolves: "1 Feb 2027",
    month: "2027-02",
    source: "Met Office station observations",
    exposures: ["weather"],
    sectors: ["Logistics", "Construction", "Events", "Property"],
    regions: ["Scotland"],
    why: "High winds stop cranes, ferries and high-sided vehicles.",
    quotes: [q(A, 0.34, 70000), q(L, 0.35, 45000)],
    loss: closure(3),
  },
  {
    id: "north-flood",
    title: "Severe flood warning in Northern England by 31 March 2027",
    when: "the North gets a severe flood warning by the end of March",
    category: "Weather",
    resolves: "1 Apr 2027",
    month: "2027-04",
    source: "Environment Agency flood warnings",
    exposures: ["weather"],
    sectors: ["Property", "Retail", "Logistics", "Agriculture", "Hospitality"],
    regions: ["North"],
    why: "Flooding shuts high streets, depots and access roads.",
    quotes: [q(N, 0.38, 65000), q(A, 0.39, 50000)],
    loss: closure(5),
  },
  {
    id: "boe-rate-feb",
    title: "BoE Bank Rate above 4.00% after February 2027 MPC",
    when: "Bank Rate goes above 4%",
    category: "Rates & FX",
    resolves: "4 Feb 2027",
    month: "2027-02",
    source: "Bank of England MPC decision",
    exposures: ["rates"],
    sectors: ["Property", "Construction", "Retail", "Hospitality", "Manufacturing"],
    why: "Higher rates raise repayments on variable loans and asset finance.",
    loss: {
      say: ["We owe", "on variable rates"],
      share: 0.5,
      note: "One year of extra interest compared with Bank Rate at 4.00%",
      at: (amount, x) => amount * over(x, 4) * 0.01,
    },
    axis: {
      label: "Bank Rate", unit: "pct2", min: 3.5, max: 5, step: 0.25, start: 4.25, direction: "above",
      main: 4,
      steps: [
        { strike: 4, ref: 4.25, quotes: [q(N, 0.59, 400000), q(A, 0.58, 210000), q(L, 0.6, 150000)] },
        { strike: 4.25, ref: 4.5, quotes: [q(N, 0.05, 120000), q(A, 0.06, 60000)] },
      ],
    },
  },
  {
    id: "uk-cpi-mar",
    title: "UK CPI above 3.5% (YoY) in the March 2027 print",
    when: "March inflation comes in above 3.5%",
    category: "Rates & FX",
    resolves: "21 Apr 2027",
    month: "2027-04",
    source: "ONS consumer price inflation",
    exposures: ["rates", "energy", "wages"],
    sectors: ["Retail", "Hospitality", "Manufacturing", "Agriculture"],
    why: "Sticky inflation squeezes margins on fixed-price contracts.",
    loss: {
      say: ["We spend", "a year on things that rise with inflation"],
      share: 0.4,
      note: "Compared with a 3.0% rise already in your budget",
      at: (amount, x) => amount * over(x, 3) * 0.01,
    },
    axis: {
      label: "March inflation", unit: "pct", min: 2, max: 6, step: 0.1, start: 3.6, direction: "above",
      main: 3.5,
      steps: [
        { strike: 3.5, quotes: [q(N, 0.49, 260000), q(L, 0.48, 110000)] },
        { strike: 4, quotes: [q(N, 0.2, 140000), q(L, 0.21, 60000)] },
        { strike: 4.5, quotes: [q(N, 0.06, 70000)] },
      ],
    },
  },
  {
    id: "gbpusd-120",
    title: "GBP/USD below 1.20 on 31 March 2027",
    when: "the pound is below $1.20 at the end of March",
    category: "Rates & FX",
    resolves: "31 Mar 2027",
    month: "2027-03",
    source: "WM/Reuters 4pm London fix",
    exposures: ["fx"],
    sectors: ["Retail", "Manufacturing", "Hospitality"],
    why: "A weaker pound makes dollar-priced stock and components dearer.",
    loss: {
      say: ["We buy", "of stock a year in dollars"],
      share: 0.2,
      note: "Extra cost compared with a budget rate of 1.28",
      at: (amount, x) => amount * Math.max(0, 1.28 / x - 1),
    },
    axis: {
      label: "The pound", unit: "dollars", min: 1.05, max: 1.4, step: 0.01, start: 1.23, direction: "below",
      main: 1.2,
      steps: [
        { strike: 1.25, quotes: [q(N, 0.34, 420000), q(A, 0.33, 260000)] },
        { strike: 1.2, quotes: [q(N, 0.19, 500000), q(A, 0.2, 320000), q(L, 0.18, 90000)] },
        { strike: 1.15, quotes: [q(N, 0.07, 150000), q(L, 0.06, 50000)] },
      ],
    },
  },
  {
    id: "gbpeur-115",
    title: "GBP/EUR below 1.15 on 30 June 2027",
    when: "the pound is below €1.15 at the end of June",
    category: "Rates & FX",
    resolves: "30 Jun 2027",
    month: "2027-06",
    source: "WM/Reuters 4pm London fix",
    exposures: ["fx"],
    sectors: ["Retail", "Agriculture", "Manufacturing", "Hospitality"],
    why: "EU-sourced food, wine and parts cost more if sterling slides.",
    loss: {
      say: ["We buy", "of stock a year in euros"],
      share: 0.2,
      note: "Extra cost compared with a budget rate of 1.19",
      at: (amount, x) => amount * Math.max(0, 1.19 / x - 1),
    },
    axis: {
      label: "The pound", unit: "euros", min: 1, max: 1.3, step: 0.01, start: 1.17, direction: "below",
      main: 1.15,
      steps: [
        { strike: 1.15, quotes: [q(A, 0.24, 210000), q(L, 0.25, 75000)] },
        { strike: 1.12, quotes: [q(A, 0.13, 120000), q(L, 0.14, 50000)] },
        { strike: 1.08, quotes: [q(A, 0.04, 60000)] },
      ],
    },
  },
  {
    id: "brent-100",
    title: "Brent crude above $100 on 31 March 2027",
    when: "oil is above $100 a barrel at the end of March",
    category: "Rates & FX",
    resolves: "31 Mar 2027",
    month: "2027-03",
    source: "ICE Brent front-month settlement",
    exposures: ["energy"],
    sectors: ["Logistics", "Agriculture", "Manufacturing"],
    why: "Diesel and energy bills track oil prices closely.",
    loss: {
      say: ["We spend", "a year on fuel and energy"],
      share: 0.12,
      note: "Assumes half of any oil price rise above $85 reaches your bill",
      at: (amount, x) => amount * over(x / 85, 1) * 0.5,
    },
    axis: {
      label: "Oil", unit: "usd", min: 60, max: 140, step: 1, start: 96, direction: "above",
      main: 100,
      steps: [
        { strike: 90, quotes: [q(N, 0.3, 220000), q(L, 0.31, 90000)] },
        { strike: 100, quotes: [q(N, 0.12, 300000), q(L, 0.11, 120000)] },
        { strike: 115, quotes: [q(N, 0.04, 80000)] },
      ],
    },
  },
  {
    id: "nlw-2028",
    title: "National Living Wage set above £13.75 for April 2028",
    when: "the Living Wage is set above £13.75",
    category: "Politics & Policy",
    resolves: "Autumn Budget 2027",
    month: "2027-11",
    source: "HM Treasury / Low Pay Commission",
    exposures: ["wages"],
    sectors: ["Hospitality", "Retail", "Events", "Agriculture"],
    why: "A bigger-than-planned rise lifts the whole pay bill.",
    loss: {
      say: ["We pay", "a year in minimum wages"],
      share: 0.25,
      note: "Compared with a planned rise from £13.21 to £13.60",
      at: (amount, x) => amount * over(x / 13.6, 1),
    },
    axis: {
      label: "The Living Wage", unit: "gbp", min: 13.2, max: 15, step: 0.05, start: 13.7, direction: "above",
      main: 13.75,
      steps: [
        { strike: 13.75, quotes: [q(N, 0.46, 90000), q(A, 0.45, 60000)] },
        { strike: 14, quotes: [q(N, 0.21, 60000), q(A, 0.22, 40000)] },
        { strike: 14.25, quotes: [q(A, 0.08, 30000)] },
      ],
    },
  },
  {
    id: "employer-nic",
    title: "Employer NICs rate increased at Spring Statement 2027",
    when: "employer National Insurance goes up in the spring",
    category: "Politics & Policy",
    resolves: "Spring Statement 2027",
    month: "2027-03",
    source: "HM Treasury",
    exposures: ["wages", "tax"],
    sectors: ["Hospitality", "Retail", "Construction", "Manufacturing", "Logistics"],
    why: "Another NIC rise adds cost to every employee on payroll.",
    quotes: [
      { venue: "Albion Predict", price: 0.21, liquidity: 80000 },
      { venue: "Ledger Markets", price: 0.22, liquidity: 50000 },
    ],
    loss: {
      say: ["We pay", "a year in wages"],
      share: 0.3,
      note: "Assumes a 1 point rise, before the threshold and allowances",
      at: (amount) => amount * 0.01,
    },
  },
  {
    id: "business-rates",
    title: "Business rates multiplier raised in Autumn Budget 2027",
    when: "business rates go up in the autumn Budget",
    category: "Politics & Policy",
    resolves: "Autumn Budget 2027",
    month: "2027-11",
    source: "HM Treasury / VOA",
    exposures: ["tax"],
    sectors: ["Retail", "Hospitality", "Property"],
    why: "High-street premises carry the biggest rates bills.",
    quotes: [
      { venue: "Northgate Exchange", price: 0.33, liquidity: 70000 },
      { venue: "Albion Predict", price: 0.35, liquidity: 45000 },
    ],
    loss: {
      say: ["We pay", "a year in business rates"],
      share: 0.04,
      note: "Assumes your bill rises by 5%",
      at: (amount) => amount * 0.05,
    },
  },
];

export function getMarkets(): Market[] {
  return MARKETS;
}

export function getMarket(id: string): Market | undefined {
  return MARKETS.find((m) => m.id === id);
}

export function bestQuote(m: Market): VenueQuote {
  return headlineQuotes(m).reduce((a, b) => (b.price < a.price ? b : a));
}

export function totalLiquidity(m: Market): number {
  return headlineQuotes(m).reduce((s, q) => s + q.liquidity, 0);
}

type Fit = { sector?: string; region?: string; exposures: Exposure[] } | null;

// "the North", but "Scotland"
export const place = (r: string) => (/^(South|North$|Midlands|East)/.test(r) ? `the ${r}` : r);
export const places = (m: Market) => (m.regions ?? []).map(place).join(", ").replace(/, ([^,]*)$/, " and $1");

export const inRegion = (m: Market, region?: string) =>
  !m.regions || !region || m.regions.includes(region as Region);

export const isFit = (m: Market, p: Fit) =>
  !!p && inRegion(m, p.region) && m.exposures.some((e) => p.exposures.includes(e));

export function matchScore(m: Market, p: Fit): number {
  if (!p) return 0;
  if (!inRegion(m, p.region)) return -1; // measured somewhere else, so it cannot track this loss
  let s = m.exposures.filter((e) => p.exposures.includes(e)).length * 3;
  if (p.sector && m.sectors.includes(p.sector as Sector)) s += 2;
  if (s && m.regions) s += 2;
  return s;
}

// What £1,000 of payout costs, broker fee included
export const per1000 = (m: Market) => bestQuote(m).price * 1000 * (1 + PLATFORM_FEE);

// Every topic is printed in its own ink
export type Ink = "weather" | "money" | "policy";
export const inkOf = (m: Market): Ink =>
  m.category === "Weather" ? "weather" : m.category === "Rates & FX" ? "money" : "policy";

export const cap = (t: string) => t[0].toUpperCase() + t.slice(1);

// ---- Triggers ----

const num = (n: number, dp: number) => n.toLocaleString("en-GB", { minimumFractionDigits: dp, maximumFractionDigits: dp });

export function fmtLevel(a: Axis, x: number): string {
  switch (a.unit) {
    case "dollars": return "$" + num(x, 2);
    case "euros": return "€" + num(x, 2);
    case "pct": return num(x, 1) + "%";
    case "pct2": return num(x, 2) + "%";
    case "usd": return "$" + num(x, 0);
    case "gbp": return "£" + num(x, 2);
    case "temp": return num(x, x % 1 ? 1 : 0) + "°C";
    case "share": return num(x, 0) + "%";
  }
}

export const triggerText = (a: Axis, s: Step) =>
  a.inclusive ? `${fmtLevel(a, s.strike)} or more` : `${a.direction} ${fmtLevel(a, s.strike)}`;

const EPS = 1e-6; // slider steps carry floating point noise
export function pays(a: Axis, strike: number, x: number): boolean {
  if (a.direction === "below") return x < strike - EPS;
  return a.inclusive ? x > strike - EPS : x > strike + EPS;
}

// The step sold as the market's headline contract
export const mainStep = (m: Market) => m.axis?.steps.find((s) => s.strike === m.axis!.main);

export const headlineQuotes = (m: Market): VenueQuote[] => mainStep(m)?.quotes ?? m.quotes ?? [];

export const stepQuotes = (m: Market, strike: number | null): VenueQuote[] =>
  m.axis?.steps.find((s) => s.strike === strike)?.quotes ?? headlineQuotes(m);

// ---- Orders ----

export interface Fill {
  venue: string;
  price: number;
  contracts: number;
}

export interface Leg {
  strike: number | null; // null for yes/no events
  label: string;
  wanted: number;
  contracts: number; // what the venues can fill
  premium: number;
  fills: Fill[];
}

// Each contract pays £1. Take the cheapest venue first, then spill over to the next.
export function route(quotes: VenueQuote[], wanted: number): Pick<Leg, "wanted" | "contracts" | "premium" | "fills"> {
  const fills: Fill[] = [];
  let left = Math.max(0, Math.round(wanted));
  const total = left;
  for (const v of [...quotes].sort((a, b) => a.price - b.price)) {
    if (!left) break;
    const n = Math.min(left, Math.floor(v.liquidity / v.price));
    if (n > 0) fills.push({ venue: v.venue, price: v.price, contracts: n });
    left -= n;
  }
  return {
    wanted: total,
    contracts: total - left,
    premium: fills.reduce((s, f) => s + f.contracts * f.price, 0),
    fills,
  };
}

export type CoverMode = "single" | "stepped";

// Single: one trigger sized to the loss at that level.
// Stepped: each trigger tops the payout up to the loss at its own level.
export function buildLegs(m: Market, mode: CoverMode, coverage: number, lossAt: (x: number) => number): Leg[] {
  const main = mainStep(m);
  if (!m.axis || !main) return [{ strike: null, label: cap(m.when), ...route(headlineQuotes(m), lossAt(0) * coverage) }];
  const steps = mode === "single" ? [main] : m.axis.steps;
  let covered = 0;
  return steps.map((s) => {
    const target = lossAt(s.ref ?? s.strike) * coverage;
    const wanted = Math.max(0, target - covered);
    covered = Math.max(covered, target);
    return { strike: s.strike, label: `${m.axis!.label} ${triggerText(m.axis!, s)}`, ...route(s.quotes, wanted) };
  });
}

export function totals(legs: Pick<Leg, "contracts" | "premium">[]) {
  const premium = legs.reduce((s, l) => s + l.premium, 0);
  const fee = premium * PLATFORM_FEE;
  return { premium, fee, cost: premium + fee, maxPayout: legs.reduce((s, l) => s + l.contracts, 0) };
}

export const payoutAt = (a: Axis, legs: Leg[], x: number) =>
  legs.reduce((s, l) => s + (l.strike !== null && pays(a, l.strike, x) ? l.contracts : 0), 0);

// Mock 1p spread between buying and selling
export const sellPrice = (quotes: VenueQuote[]) =>
  Math.max(0.01, Math.min(...quotes.map((x) => x.price)) - 0.01);

export const DEFAULT_REVENUE = 600000;
export const defaultInput = (m: Market, revenue = DEFAULT_REVENUE) => {
  const v = revenue * m.loss.share;
  const unit = v > 20000 ? 1000 : 100;
  return Math.max(unit, Math.round(v / unit) * unit);
};

export const gbp = (n: number, dp = 0) =>
  (n < 0 ? "−" : "") + "£" + Math.abs(n).toLocaleString("en-GB", { minimumFractionDigits: dp, maximumFractionDigits: dp });
export const pct = (n: number) => Math.round(n * 100) + "%";
