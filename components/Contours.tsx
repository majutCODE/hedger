"use client";
import { useEffect, useRef } from "react";

const CELL = 14; // px between samples
const FRAME = 1000 / 20; // the drift is slow enough that 20fps reads as smooth
const LEVELS = 20;
const TAU = Math.PI * 2;

// Weather-map contour lines over a field of slowly wandering hills and hollows
export default function Contours({ seed = 41, paused = false, className = "" }: { seed?: number; paused?: boolean; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const color = getComputedStyle(canvas).color;
    let w = 0, h = 0, cols = 0, rows = 0;
    let field = new Float32Array(0);
    let hills: { x: number; y: number; r: number; a: number; drift: number; speed: number; phase: number }[] = [];
    let raf = 0, last = 0, visible = false;

    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(devicePixelRatio, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(w / CELL) + 1;
      rows = Math.ceil(h / CELL) + 1;
      field = new Float32Array(cols * rows);
      let s = seed;
      const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
      const scale = Math.min(1, Math.max(0.35, h / 400));
      hills = Array.from({ length: Math.min(28, Math.round((w * h) / (42000 * scale * scale)) + 5) }, () => ({
        x: rnd() * w,
        y: rnd() * h,
        r: (80 + rnd() * 150) * scale,
        a: (rnd() < 0.35 ? -1 : 1) * (0.4 + rnd()),
        drift: (14 + rnd() * 16) * scale,
        speed: TAU / (45 + rnd() * 35), // one loop every 45 to 80 seconds
        phase: rnd() * TAU,
      }));
      draw(last / 1000);
    };

    const draw = (t: number) => {
      field.fill(0);
      for (const k of hills) {
        const cx = k.x + Math.cos(t * k.speed + k.phase) * k.drift;
        const cy = k.y + Math.sin(t * k.speed + k.phase) * k.drift;
        const reach = k.r * 2.6;
        const i0 = Math.max(0, Math.floor((cx - reach) / CELL)), i1 = Math.min(cols - 1, Math.ceil((cx + reach) / CELL));
        const j0 = Math.max(0, Math.floor((cy - reach) / CELL)), j1 = Math.min(rows - 1, Math.ceil((cy + reach) / CELL));
        for (let j = j0; j <= j1; j++)
          for (let i = i0; i <= i1; i++) {
            const dx = i * CELL - cx, dy = j * CELL - cy;
            field[j * cols + i] += k.a * Math.exp(-(dx * dx + dy * dy) / (1.5 * k.r * k.r));
          }
      }

      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = color;
      ctx.lineCap = "round";
      // Fixed levels, so lines glide instead of jumping when the extremes change
      for (const major of [false, true]) {
        ctx.beginPath();
        for (let l = 0; l < LEVELS; l++) if ((l % 5 === 2) === major) trace(-1.2 + (3.4 * (l + 0.5)) / LEVELS);
        ctx.lineWidth = major ? 1.6 : 0.9;
        ctx.globalAlpha = major ? 0.55 : 0.34;
        ctx.stroke();
      }
    };

    // Marching squares: join the points where a level crosses each cell edge
    const trace = (v: number) => {
      const p = [0, 0, 0, 0, 0, 0, 0, 0];
      for (let j = 0; j < rows - 1; j++)
        for (let i = 0; i < cols - 1; i++) {
          const o = j * cols + i;
          const a = field[o] - v, b = field[o + 1] - v, c = field[o + cols + 1] - v, d = field[o + cols] - v;
          let n = 0;
          if (a > 0 !== b > 0) { p[n++] = i + a / (a - b); p[n++] = j; }
          if (b > 0 !== c > 0) { p[n++] = i + 1; p[n++] = j + b / (b - c); }
          if (c > 0 !== d > 0) { p[n++] = i + d / (d - c); p[n++] = j + 1; }
          if (d > 0 !== a > 0) { p[n++] = i; p[n++] = j + a / (a - d); }
          for (let q = 0; q < n; q += 4) {
            ctx.moveTo(p[q] * CELL, p[q + 1] * CELL);
            ctx.lineTo(p[q + 2] * CELL, p[q + 3] * CELL);
          }
        }
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (now - last < FRAME) return;
      last = now;
      draw(now / 1000);
    };
    const sync = () => {
      cancelAnimationFrame(raf);
      if (visible && !paused && !still.matches) raf = requestAnimationFrame(frame);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); });
    io.observe(canvas);
    still.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      still.removeEventListener("change", sync);
    };
  }, [seed, paused]);

  return <canvas ref={ref} aria-hidden className={`pointer-events-none block h-full w-full text-accent ${className}`} />;
}
