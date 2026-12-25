import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

type Flake = { x: number; y: number; r: number; v: number; sway: number; a: number; heart: boolean };

/** Delicate snowfall, with the occasional tiny white heart among the flakes. */
export function Snow({ active }: { active: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const g = cv?.getContext("2d");
    if (!cv || !g) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    const resize = () => {
      w = cv.clientWidth;
      h = cv.clientHeight;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(cv);

    const make = (anywhere: boolean): Flake => {
      const z = Math.random();
      return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : -8,
        r: 0.5 + z * 1.5,
        v: 14 + z * 32,
        sway: Math.random() * Math.PI * 2,
        a: 0.3 + z * 0.55,
        heart: Math.random() < 0.03,
      };
    };
    const flakes = Array.from({ length: reduce ? 30 : 110 }, () => make(true));
    const color = getComputedStyle(cv).color;
    let last = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000) * (reduce ? 0.4 : 1);
      last = now;
      g.clearRect(0, 0, w, h);
      g.fillStyle = color;
      for (const f of flakes) {
        f.y += f.v * dt;
        f.sway += dt * 0.8;
        f.x += Math.sin(f.sway) * 9 * dt + 3 * dt;
        if (f.y > h + 10 || f.x > w + 10) Object.assign(f, make(false));
        g.globalAlpha = f.a;
        g.beginPath();
        if (f.heart) {
          const s = 3.2;
          g.moveTo(f.x, f.y + s * 0.9);
          g.bezierCurveTo(f.x - s * 1.4, f.y - s * 0.1, f.x - s * 0.6, f.y - s * 1.2, f.x, f.y - s * 0.3);
          g.bezierCurveTo(f.x + s * 0.6, f.y - s * 1.2, f.x + s * 1.4, f.y - s * 0.1, f.x, f.y + s * 0.9);
        } else {
          g.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        }
        g.fill();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 z-20 h-full w-full text-ivory transition-opacity duration-1000",
        active ? "opacity-100" : "opacity-0",
      )}
    />
  );
}
