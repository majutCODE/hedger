"use client";
import { useEffect, useRef, useState } from "react";

// Counts to a new value instead of jumping. Screen readers get the final value only.
export default function AnimatedNumber({ value, format, ms = 260 }: { value: number; format: (n: number) => string; ms?: number }) {
  const [shown, setShown] = useState(value);
  const current = useRef(value);

  useEffect(() => {
    const from = current.current;
    if (from === value) return;
    const duration = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : ms;
    const t0 = performance.now();
    let raf = requestAnimationFrame(function frame(t) {
      const k = duration ? Math.min(1, Math.max(0, (t - t0) / duration)) : 1;
      current.current = k === 1 ? value : from + (value - from) * (1 - (1 - k) ** 3);
      setShown(current.current);
      if (k < 1) raf = requestAnimationFrame(frame);
    });
    return () => cancelAnimationFrame(raf);
  }, [value, ms]);

  return (
    <>
      <span aria-hidden>{format(shown)}</span>
      <span className="sr-only">{format(value)}</span>
    </>
  );
}
