import Contours from "@/components/Contours";
import { Rosette } from "@/components/Guilloche";
import type { Ink } from "@/lib/markets";

// Weather is drawn as a forecast chart. Money and policy are drawn as security printing.
export default function Pattern({ ink, seed = 41, rosette = "", paused }: { ink: Ink; seed?: number; rosette?: string; paused?: boolean }) {
  return ink === "weather" ? <Contours seed={seed} paused={paused} /> : <Rosette className={`absolute ${rosette}`} />;
}
