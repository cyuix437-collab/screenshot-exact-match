import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

import type { Letter } from "@/lib/letters";
import { sfx } from "@/lib/sound";
import { cn } from "@/lib/utils";

export const ORDER = [
  "pin",
  "globe",
  "village",
  "letter",
  "presents",
  "notes",
  "sky",
  "path",
  "gift",
  "finale",
] as const;
export type SceneId = (typeof ORDER)[number];
export type SceneProps = {
  go: (id: SceneId) => void;
  /** tell the film she has stepped inside a house, so the snow thins to the foreground */
  setIndoors: (on: boolean) => void;
};

/** setTimeout that is cancelled when the scene goes away. */
export function useAfter() {
  const ids = useRef<number[]>([]);
  useEffect(() => () => ids.current.forEach((id) => window.clearTimeout(id)), []);
  return useCallback((ms: number, fn: () => void) => {
    ids.current.push(window.setTimeout(fn, ms));
  }, []);
}

type Burst = (clientX: number, clientY: number, count?: number) => void;
const SparkleContext = createContext<Burst>(() => undefined);
export const useSparkle = () => useContext(SparkleContext);

type Particle = { id: number; x: number; y: number; dx: number; dy: number };

/** The portrait frame the whole film plays in, with a layer for golden sparkles. */
export function SparkleFrame({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const seq = useRef(0);
  const [parts, setParts] = useState<Particle[]>([]);

  const burst = useCallback<Burst>((cx, cy, count = 10) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const made: Particle[] = Array.from({ length: count }, () => {
      const angle = Math.random() * Math.PI * 2;
      const dist = 24 + Math.random() * 64;
      return {
        id: seq.current++,
        x: cx - rect.left,
        y: cy - rect.top,
        dx: Math.cos(angle) * dist,
        dy: Math.sin(angle) * dist - 18,
      };
    });
    const ids = new Set(made.map((m) => m.id));
    setParts((p) => [...p, ...made]);
    window.setTimeout(() => setParts((p) => p.filter((q) => !ids.has(q.id))), 1050);
  }, []);

  return (
    <SparkleContext.Provider value={burst}>
      <div
        ref={ref}
        className="frame relative h-dvh w-full max-w-[520px] overflow-hidden bg-midnight-deep text-ivory"
      >
        {children}
        <div className="pointer-events-none absolute inset-0 z-[70]">
          {parts.map((p) => (
            <span
              key={p.id}
              className="sparkle"
              style={{ left: p.x, top: p.y, "--dx": `${p.dx}px`, "--dy": `${p.dy}px` } as CSSProperties}
            />
          ))}
        </div>
      </div>
    </SparkleContext.Provider>
  );
}

/** A full-bleed picture; children are placed in percentages of the picture itself. */
export function Stage({
  src,
  children,
  innerStyle,
  innerClassName,
  priority,
  still,
}: {
  src: string;
  children?: ReactNode;
  innerStyle?: CSSProperties | undefined;
  innerClassName?: string;
  priority?: boolean;
  still?: boolean;
}) {
  return (
    <div className="stage">
      <div className={cn("stage-inner", innerClassName)} style={innerStyle}>
        <img
          src={src}
          alt=""
          draggable={false}
          fetchPriority={priority ? "high" : "auto"}
          className={cn("absolute inset-0 h-full w-full object-cover select-none", !still && "kenburns")}
        />
        {children}
      </div>
    </div>
  );
}

/** An invisible spot on a decoration that glows with sparkles when tapped. */
export function Glint({ label, style }: { label: string; style: CSSProperties }) {
  const burst = useSparkle();
  return (
    <button
      type="button"
      aria-label={label}
      className="absolute cursor-pointer"
      style={style}
      onClick={(e) => {
        burst(e.clientX, e.clientY, 16);
        sfx("sparkle");
      }}
    />
  );
}

export function LetterPaper({
  letter,
  onClose,
  closeLabel = "fold the letter ♡",
}: {
  letter: Letter;
  onClose: () => void;
  closeLabel?: string;
}) {
  return (
    <div
      className="fade-in absolute inset-0 z-[46] flex items-center justify-center bg-midnight-deep/75 backdrop-blur-sm"
      style={{ animationDuration: "0.7s" }}
    >
      <article className="letter-paper flex max-h-[86%] w-[88%] flex-col">
        <div className="overflow-y-auto overscroll-contain px-6 pt-7 pb-6">
          <h2 className="letter-line font-script text-[2.1rem] leading-tight text-crimson">
            {letter.heading}
          </h2>
          {letter.paragraphs.map((p, i) => (
            <p
              key={i}
              className="letter-line mt-4 text-[1.16rem] leading-[1.6] font-medium"
              style={{ animationDelay: `${1 + Math.min(i, 6) * 0.7}s` }}
            >
              {p}
            </p>
          ))}
          <div className="mt-7 flex justify-center">
            <button type="button" className="pill pill-solid" onClick={onClose}>
              {closeLabel}
            </button>
          </div>
        </div>
      </article>
    </div>
  );
}

export type GiftState = "closed" | "opening" | "opened";

export function Gift({
  label,
  state,
  anim,
  vars,
  charm,
  aura,
  className,
  onClick,
}: {
  label: string;
  state: GiftState;
  anim: "flip" | "lift" | "float";
  vars: Record<string, string>;
  charm?: boolean;
  aura?: boolean;
  className?: string;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      className={cn("gift cursor-pointer", className)}
      data-state={state}
      data-anim={anim}
      style={vars as CSSProperties}
      onClick={onClick}
    >
      {aura && <span className="gift-aura" />}
      <span className="gift-box">
        <span className="gift-light" />
      </span>
      <span className="gift-lid" />
      <span className="gift-bow" />
      {charm && <span className="gift-charm">♥</span>}
    </button>
  );
}
