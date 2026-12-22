import Contours from "@/components/Contours";
import { Band, Rosette } from "@/components/Guilloche";
import type { Category } from "@/lib/markets";

export type Pattern = "contour" | "banknote";

// Weather gets map contours. Money and policy get banknote linework.
export const patternFor = (c?: Category): Pattern => (c === "Weather" ? "contour" : "banknote");

// Sits behind a page heading, strongest on the right where there is no text
export default function Backdrop({ pattern }: { pattern: Pattern }) {
  return (
    <div key={pattern} aria-hidden className="fade-in pointer-events-none absolute inset-x-0 top-16 -z-10 h-[340px] overflow-hidden">
      <div className="fade-down h-full">
        <div className="clear-left h-full">
          {pattern === "contour"
            ? <Contours seed={77} />
            : <Rosette className="absolute -top-56 right-[-240px] w-[520px] md:-top-52 md:right-[2%] md:w-[680px]" />}
        </div>
      </div>
      {pattern === "banknote" && <Band className="absolute inset-x-0 top-0 h-6 md:h-8" />}
    </div>
  );
}
