"use client";
import Note from "@/components/Note";
import { buildLegs, getMarket, totals } from "@/lib/markets";

const m = getMarket("gbpusd-120")!;
const legs = buildLegs(m, "single", 1, (x) => m.loss.at(120000, x));
const t = totals(legs);

export default function SampleNote() {
  return <Note m={m} to="your business" legs={legs} amount={t.maxPayout} cost={t.cost} />;
}
