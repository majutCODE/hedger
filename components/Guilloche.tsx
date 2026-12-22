"use client";
import { useEffect, useRef } from "react";

const TAU = Math.PI * 2;

// Each canvas is drawn once. CSS then turns or slides it, so the motion costs no script time.
function useDrawing(draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ro = new ResizeObserver(() => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(devicePixelRatio, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      const ctx = canvas.getContext("2d")!;
      ctx.scale(dpr, dpr);
      ctx.strokeStyle = getComputedStyle(canvas).color;
      draw(ctx, w, h);
    });
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [draw]);
  return ref;
}

interface RingSpec {
  size: number; // share of the rosette's diameter
  mid: number; // radii as a share of this ring's own radius
  swing: number;
  petals: number;
  strands: number;
  seconds: number; // for one full turn
}

const RINGS: RingSpec[] = [
  { size: 1, mid: 0.9, swing: 0.09, petals: 24, strands: 8, seconds: 420 },
  { size: 0.82, mid: 0.83, swing: 0.16, petals: 12, strands: 14, seconds: -340 },
  { size: 0.56, mid: 0.76, swing: 0.22, petals: 18, strands: 8, seconds: 300 },
  { size: 0.32, mid: 0.62, swing: 0.36, petals: 8, strands: 12, seconds: -260 },
];
const DRAW = RINGS.map((s) => (ctx: CanvasRenderingContext2D, w: number) => {
  const R = w / 2;
  ctx.lineWidth = 0.8;
  ctx.globalAlpha = 0.42;
  for (let i = 0; i < s.strands; i++) {
    ctx.beginPath();
    for (let j = 0; j <= 720; j++) {
      const t = (j / 720) * TAU;
      const r = R * (s.mid + s.swing * Math.sin(s.petals * t + (i / s.strands) * TAU));
      ctx.lineTo(R + r * Math.cos(t), R + r * Math.sin(t));
    }
    ctx.stroke();
  }
});

function Ring({ spec, draw }: { spec: RingSpec; draw: (typeof DRAW)[number] }) {
  const ref = useDrawing(draw);
  const inset = `${((1 - spec.size) / 2) * 100}%`;
  return (
    <canvas
      ref={ref}
      className="turn absolute"
      style={{
        left: inset, top: inset, width: `${spec.size * 100}%`, height: `${spec.size * 100}%`,
        animationDuration: `${Math.abs(spec.seconds)}s`,
        animationDirection: spec.seconds < 0 ? "reverse" : "normal",
      }}
    />
  );
}

// Banknote rosette: nested rings turning against each other
export function Rosette({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`pointer-events-none aspect-square text-accent ${className}`}>
      {RINGS.map((s, i) => <Ring key={i} spec={s} draw={DRAW[i]} />)}
    </div>
  );
}

const PERIOD = 480; // the weave repeats at this width, matching the slide distance in globals.css

const weave = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
  ctx.lineWidth = 0.7;
  ctx.globalAlpha = 0.5;
  for (const dir of [1, -1])
    for (let k = 0; k < 14; k++) {
      const ph = (k / 14) * Math.PI;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 3) {
        const t = (x / PERIOD) * TAU * 4;
        const env = 0.62 + 0.38 * Math.cos(t / 2);
        ctx.lineTo(x, h / 2 + dir * (h / 2 - 2) * env * Math.sin(t + ph) * Math.cos(ph + (t / 4) * dir));
      }
      ctx.stroke();
    }
};

// Woven security border
export function Band({ className = "" }: { className?: string }) {
  const ref = useDrawing(weave);
  return (
    <div aria-hidden className={`pointer-events-none overflow-hidden text-accent ${className}`}>
      <canvas ref={ref} className="slide block h-full w-[calc(100%+480px)] max-w-none" />
    </div>
  );
}
