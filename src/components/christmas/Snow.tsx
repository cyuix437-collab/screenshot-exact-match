import { useEffect, useRef } from "react";

type Flake = { x: number; y: number; r: number; v: number; sway: number; a: number };
type Heart = {
  x: number;
  y: number;
  /** size: bigger ones feel closer */
  s: number;
  vy: number;
  vx: number;
  sway: number;
  swayAmp: number;
  swaySpeed: number;
  a: number;
  glow: number;
  /** 0 = steady, otherwise how fast it fades in and out */
  pulse: number;
  age: number;
};

function heartPath(g: CanvasRenderingContext2D, x: number, y: number, s: number) {
  g.moveTo(x, y + s * 0.9);
  g.bezierCurveTo(x - s * 1.4, y - s * 0.1, x - s * 0.6, y - s * 1.2, x, y - s * 0.3);
  g.bezierCurveTo(x + s * 0.6, y - s * 1.2, x + s * 1.4, y - s * 0.1, x, y + s * 0.9);
}

/**
 * Delicate snowfall that never stops, mixed with softly glowing white hearts.
 * Indoors the snow thins to a few foreground flakes; the hearts stay.
 */
export function Snow({ indoors }: { indoors: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const indoorsRef = useRef(indoors);
  useEffect(() => {
    indoorsRef.current = indoors;
  }, [indoors]);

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

    const makeFlake = (anywhere: boolean): Flake => {
      const z = Math.random();
      return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : -8,
        r: 0.5 + z * 1.6,
        v: 14 + z * 34,
        sway: Math.random() * Math.PI * 2,
        a: 0.3 + z * 0.55,
      };
    };
    const makeHeart = (anywhere: boolean): Heart => {
      const z = Math.random();
      const rising = Math.random() < 0.4;
      const bright = Math.random() < 0.25;
      const speed = 7 + z * 15;
      return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : rising ? h + 12 : -12,
        s: 2.6 + z * 2.8,
        vy: rising ? -speed : speed,
        vx: (Math.random() - 0.5) * 12,
        sway: Math.random() * Math.PI * 2,
        swayAmp: 5 + Math.random() * 12,
        swaySpeed: 0.4 + Math.random() * 0.7,
        a: bright ? 1 : 0.5 + z * 0.35,
        glow: bright ? 12 : 5 + z * 4,
        pulse: Math.random() < 0.4 ? 0.5 + Math.random() * 0.6 : 0,
        age: anywhere ? 5 : 0,
      };
    };

    const total = reduce ? 30 : 120;
    const kept = Math.round(total * 0.3); // the flakes that stay in the foreground indoors
    const flakes = Array.from({ length: total }, () => makeFlake(true));
    const hearts = Array.from({ length: reduce ? 8 : 16 }, () => makeHeart(true));
    const color = getComputedStyle(cv).color;
    let outdoors = indoorsRef.current ? 0 : 1;
    let last = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const real = Math.min(0.05, (now - last) / 1000);
      const dt = real * (reduce ? 0.4 : 1);
      last = now;
      outdoors += ((indoorsRef.current ? 0 : 1) - outdoors) * Math.min(1, real * 1.5);
      g.clearRect(0, 0, w, h);
      g.fillStyle = color;
      g.shadowBlur = 0;
      flakes.forEach((f, i) => {
        f.y += f.v * dt;
        f.sway += dt * 0.8;
        f.x += Math.sin(f.sway) * 9 * dt + 3 * dt;
        if (f.y > h + 10 || f.x > w + 10) Object.assign(f, makeFlake(false));
        const alpha = f.a * (i < kept ? 1 : outdoors);
        if (alpha < 0.02) return;
        g.globalAlpha = alpha;
        g.beginPath();
        g.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        g.fill();
      });

      g.shadowColor = color;
      for (const p of hearts) {
        p.age += real;
        p.sway += dt * p.swaySpeed;
        p.y += p.vy * dt;
        p.x += (p.vx + Math.cos(p.sway) * p.swayAmp) * dt;
        if (p.y > h + 16 || p.y < -16 || p.x > w + 16 || p.x < -16) Object.assign(p, makeHeart(false));
        const fade = p.pulse ? 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(p.age * p.pulse)) : 1;
        g.globalAlpha = p.a * fade * Math.min(1, p.age / 1.5);
        g.shadowBlur = p.glow;
        g.beginPath();
        heartPath(g, p.x, p.y, p.s);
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
      data-testid="snow"
      className="pointer-events-none absolute inset-0 z-[45] h-full w-full text-ivory"
    />
  );
}
