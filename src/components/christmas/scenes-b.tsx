import { useMemo, useState, type CSSProperties } from "react";

import finalImg from "@/assets/scenes/final.jpg.asset.json";
import interiorImg from "@/assets/scenes/interior.jpg.asset.json";
import lastTreeImg from "@/assets/scenes/lasttree.jpg.asset.json";
import pathImg from "@/assets/scenes/path.jpg.asset.json";
import presentsImg from "@/assets/scenes/presents.jpg.asset.json";
import { letters, type Letter } from "@/lib/letters";
import { sfx } from "@/lib/sound";
import { cn } from "@/lib/utils";

import { Gift, Glint, LetterPaper, Stage, useAfter, useSparkle, type GiftState, type SceneProps } from "./fx";

/* ---------------------------- the letter ---------------------------- */

export function LetterScene(_: SceneProps) {
  const after = useAfter();
  const [step, setStep] = useState<"closed" | "broken" | "open" | "out">("closed");
  const [reading, setReading] = useState(false);

  const tap = () => {
    if (step === "closed") {
      sfx("paper");
      setStep("broken");
      after(800, () => setStep("open"));
      after(1800, () => {
        setStep("out");
        sfx("paper");
      });
      after(3100, () => {
        setReading(true);
        sfx("chime");
      });
    } else if (step === "out" && !reading) {
      sfx("paper");
      setReading(true);
    }
  };

  return (
    <>
      <Stage src={interiorImg.url} />
      <div className="absolute inset-0 z-10 flex flex-col items-center justify-center pt-[16cqh]">
        <p
          className={cn(
            "breathe mb-9 px-6 text-center font-script text-[2rem] leading-tight text-glow transition-opacity duration-700",
            step !== "closed" && "!opacity-0",
          )}
        >
          there's a letter for you, baby ♡
        </p>
        <button
          type="button"
          aria-label="the envelope"
          className="envelope cursor-pointer"
          data-broken={step !== "closed"}
          data-open={step === "open" || step === "out"}
          data-out={step === "out"}
          onClick={tap}
        >
          <span className="env-back" />
          <span className="env-letter" />
          <span className="env-front">
            <span className="absolute inset-x-0 bottom-[12%] text-center font-script text-xl text-ink">
              to my baby ♡
            </span>
          </span>
          <span className="env-flap" />
          <span className="seal">
            <span className="seal-half l">♡</span>
            <span className="seal-half r">♡</span>
          </span>
        </button>
      </div>
      {reading && <LetterPaper letter={letters.main} onClose={() => setReading(false)} />}
    </>
  );
}

/* --------------------------- three presents -------------------------- */

type PresentKey = "missMe" | "reassurance" | "future";
type Present = {
  key: PresentKey;
  label: string;
  letter: Letter;
  anim: "flip" | "lift" | "float";
  openMs: number;
  size: string;
  vars: Record<string, string>;
  charm?: boolean;
  aura?: boolean;
};

const GOLD_RIBBON = { "--ribbon": "var(--gold)", "--ribbon-dark": "oklch(0.66 0.12 78)" };

// Shown left to right; the evergreen one sits in the middle, a little larger.
const PRESENTS: Present[] = [
  {
    key: "missMe",
    label: "when you miss me",
    letter: letters.missMe,
    anim: "flip",
    openMs: 1900,
    size: "w-[25cqw]",
    vars: { "--wrap": "var(--crimson)", "--wrap-dark": "var(--crimson-deep)", ...GOLD_RIBBON },
    charm: true,
  },
  {
    key: "future",
    label: "our future together",
    letter: letters.future,
    anim: "float",
    openMs: 3400,
    size: "w-[33cqw]",
    vars: {
      "--wrap": "var(--evergreen)",
      "--wrap-dark": "var(--evergreen-deep)",
      "--aura": "var(--gold)",
      ...GOLD_RIBBON,
    },
    aura: true,
  },
  {
    key: "reassurance",
    label: "when you need reassurance",
    letter: letters.reassurance,
    anim: "lift",
    openMs: 1900,
    size: "w-[25cqw]",
    vars: {
      "--wrap": "var(--ivory)",
      "--wrap-dark": "var(--paper-shade)",
      "--ribbon": "oklch(0.55 0.17 25)",
      "--ribbon-dark": "var(--crimson)",
      "--aura": "var(--gold-soft)",
    },
    aura: true,
  },
];

const giftFont: CSSProperties = { fontSize: "clamp(7px, 2.3cqw, 12px)" };

export function PresentsScene(_: SceneProps) {
  const after = useAfter();
  const burst = useSparkle();
  const [opened, setOpened] = useState<PresentKey[]>([]);
  const [opening, setOpening] = useState<PresentKey | null>(null);
  const [reading, setReading] = useState<PresentKey | null>(null);

  const tap = (p: Present, el: HTMLElement) => {
    if (opening || reading) return;
    if (opened.includes(p.key)) {
      sfx("paper");
      setReading(p.key);
      return;
    }
    setOpening(p.key);
    sfx("unwrap");
    if (p.key === "future") {
      const r = el.getBoundingClientRect();
      for (let i = 0; i < 6; i++) {
        after(500 + i * 420, () => burst(r.left + r.width / 2, r.top + r.height * 0.35, 12));
      }
    }
    after(p.openMs, () => {
      setOpened((o) => [...o, p.key]);
      setOpening(null);
      setReading(p.key);
      sfx("paper");
    });
  };

  const current = PRESENTS.find((p) => p.key === reading);

  return (
    <>
      <Stage src={presentsImg.url}>
        <Glint label="the christmas tree" style={{ left: "12%", top: "4%", width: "76%", height: "50%" }} />
      </Stage>
      <div className="scrim-top pointer-events-none absolute inset-x-0 top-0 h-1/3" />
      <div className="scrim-bottom pointer-events-none absolute inset-x-0 bottom-0 h-1/2" />
      <p className="fade-up pointer-events-none absolute inset-x-0 top-[9cqh] z-10 px-6 text-center font-script text-[2rem] leading-tight text-glow">
        three little presents, just for you ♡
      </p>
      <div className="absolute inset-x-0 bottom-[12cqh] z-10 flex items-start justify-center gap-[4cqw] px-2">
        {PRESENTS.map((p, i) => {
          const state: GiftState =
            opening === p.key ? "opening" : opened.includes(p.key) ? "opened" : "closed";
          return (
            <div
              key={p.key}
              className={cn("fade-up flex flex-col items-center", p.key !== "future" && "mt-[5cqw]")}
              style={{ animationDelay: `${0.5 + i * 0.3}s` }}
            >
              <div style={giftFont}>
                <Gift
                  label={`present: ${p.label}`}
                  state={state}
                  anim={p.anim}
                  vars={p.vars}
                  className={p.size}
                  {...(p.charm ? { charm: true } : {})}
                  {...(p.aura ? { aura: true } : {})}
                  onClick={(e) => tap(p, e.currentTarget)}
                />
              </div>
              <span className="gift-tag mt-2 w-[27cqw] text-center text-[1.15rem]">{p.label}</span>
            </div>
          );
        })}
      </div>
      {current && (
        <LetterPaper key={current.key} letter={current.letter} onClose={() => setReading(null)} />
      )}
    </>
  );
}

/* ----------------------- little things i love ------------------------ */

const NOTES = [
  "the way you make me smile without even trying",
  "your little habits",
  "the way you talk to me",
  "your laugh",
  "how you make ordinary days feel special",
  "simply being you",
];
const NOTE_TILT = [-4, 3, 2, -3, -2, 4];

export function NotesScene(_: SceneProps) {
  return (
    <div className="bokeh-bg absolute inset-0 overflow-y-auto">
      <div className="flex min-h-full flex-col items-center justify-center px-6 pt-16 pb-24">
        <h2 className="fade-up text-center font-script text-[2.3rem] leading-tight text-glow">
          little things i love about you ♡
        </h2>
        <div className="mt-8 grid w-full grid-cols-2 gap-x-4 gap-y-5">
          {NOTES.map((note, i) => {
            const delay = `${0.6 + i * 0.4}s`;
            return (
              <div
                key={note}
                className="note flex min-h-[6.2rem] flex-col items-center justify-center px-3 py-3 text-center"
                style={
                  { "--r": `${NOTE_TILT[i] ?? 0}deg`, animationDelay: `${delay}, ${delay}` } as CSSProperties
                }
              >
                <span className="text-[1.3rem] leading-[1.15]">{note}</span>
                <span className="mt-1 text-sm text-crimson">♡</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* --------------------------- our constellation ----------------------- */

const POINTS: [number, number][] = [
  [20, 68],
  [34, 50],
  [49, 61],
  [64, 37],
  [80, 24],
];

export function SkyScene(_: SceneProps) {
  const burst = useSparkle();
  const [revealed, setRevealed] = useState(false);
  const stars = useMemo(() => {
    // a small fixed-seed generator so the sky is the same on every visit
    let seed = 520;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    return Array.from({ length: 80 }, () => ({
      left: rand() * 100,
      top: rand() * 100,
      size: 1 + rand() * 1.6,
      delay: rand() * 4,
    }));
  }, []);
  const ends = [
    { point: POINTS[0], name: "me", delay: "0s" },
    { point: POINTS[POINTS.length - 1], name: "you", delay: "1.5s" },
  ];

  return (
    <div className="night-sky absolute inset-0">
      {stars.map((s, i) => (
        <span
          key={i}
          className="tiny-star"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: s.size,
            height: s.size,
            animationDelay: `${s.delay}s`,
          }}
        />
      ))}
      {/* a square patch of sky, so the lines and stars always line up */}
      <button
        type="button"
        aria-label="our constellation"
        className="absolute top-[18cqh] left-1/2 z-10 aspect-square w-[min(100cqw,52cqh)] -translate-x-1/2 cursor-pointer"
        onClick={(e) => {
          burst(e.clientX, e.clientY, 14);
          if (!revealed) sfx("chime");
          setRevealed(true);
        }}
      >
        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden>
          <polyline
            className="constellation-line"
            pathLength={1}
            points={POINTS.map((p) => p.join(",")).join(" ")}
          />
        </svg>
        {POINTS.slice(1, -1).map(([x, y]) => (
          <span key={`${x}-${y}`} className="mid-star" style={{ left: `${x}%`, top: `${y}%` }} />
        ))}
        {ends.map(({ point, name, delay }) =>
          point ? (
            <span key={name}>
              <span
                className="big-star"
                style={{ left: `${point[0]}%`, top: `${point[1]}%`, animationDelay: delay }}
              />
              <span
                className="absolute -translate-x-1/2 font-script text-xl text-gold-soft"
                style={{ left: `${point[0]}%`, top: `${point[1] + 5}%` }}
              >
                {name}
              </span>
            </span>
          ) : null,
        )}
      </button>
      <div className="pointer-events-none absolute inset-x-0 top-[70cqh] z-10 px-8 text-center">
        {revealed ? (
          <p className="fade-up font-script text-[2rem] leading-tight text-glow" style={{ animationDuration: "2.4s" }}>
            no matter how far apart we are, we're still looking at the same sky ♡
          </p>
        ) : (
          <p className="breathe font-script text-2xl text-gold-soft">tap our stars ♡</p>
        )}
      </div>
    </div>
  );
}

/* ------------------------------ the path ----------------------------- */

export function PathScene(_: SceneProps) {
  return (
    <>
      <Stage src={pathImg.url} />
      <div className="scrim-top pointer-events-none absolute inset-x-0 top-0 h-3/5" />
      <div className="absolute inset-x-0 top-[12cqh] z-10 flex flex-col items-center px-7 text-center">
        <h2 className="fade-up font-script text-[2.6rem] leading-tight text-glow" style={{ animationDuration: "2s" }}>
          our story isn't finished yet ♡
        </h2>
        <p
          className="fade-up mt-5 max-w-[19rem] text-[1.3rem] leading-relaxed text-shade"
          style={{ animationDelay: "1.6s", animationDuration: "2s" }}
        >
          there are still so many places to go, memories to make, and little moments waiting for us
        </p>
      </div>
    </>
  );
}

/* --------------------------- the final present ----------------------- */

const LAST_GIFT = {
  "--wrap": "var(--crimson)",
  "--wrap-dark": "var(--crimson-deep)",
  "--aura": "var(--gold)",
  ...GOLD_RIBBON,
};

export function GiftScene(_: SceneProps) {
  const after = useAfter();
  const burst = useSparkle();
  const [state, setState] = useState<GiftState>("closed");

  return (
    <>
      <Stage src={lastTreeImg.url}>
        <Glint label="the christmas tree" style={{ left: "14%", top: "2%", width: "72%", height: "46%" }} />
      </Stage>
      <div
        className={cn(
          "pointer-events-none absolute inset-0 bg-midnight-deep/70 transition-opacity duration-[2500ms]",
          state === "opened" ? "opacity-100" : "opacity-0",
        )}
      />
      <p
        className={cn(
          "breathe pointer-events-none absolute inset-x-0 bottom-[41cqh] z-10 text-center font-script text-[1.9rem] text-glow transition-opacity duration-700",
          state !== "closed" && "!opacity-0",
        )}
      >
        one last present ♡
      </p>
      <div className="absolute inset-x-0 bottom-[14cqh] z-10 flex justify-center" style={{ fontSize: "clamp(10px, 3cqw, 16px)" }}>
        <Gift
          label="the final present"
          state={state}
          anim="float"
          vars={LAST_GIFT}
          aura
          className="w-[42cqw]"
          onClick={(e) => {
            if (state !== "closed") return;
            setState("opening");
            sfx("unwrap");
            const r = e.currentTarget.getBoundingClientRect();
            for (let i = 0; i < 6; i++) {
              after(500 + i * 420, () => burst(r.left + r.width / 2, r.top + r.height * 0.35, 12));
            }
            after(3200, () => {
              setState("opened");
              sfx("chime");
            });
          }}
        />
      </div>
      {state === "opened" && (
        <div className="pointer-events-none absolute inset-x-0 top-[11cqh] z-10 flex flex-col items-center px-7 text-center">
          <h2 className="fade-up font-script text-[2.7rem] leading-tight text-glow" style={{ animationDuration: "3s" }}>
            merry christmas, my baby ♡
          </h2>
          <p
            className="fade-up mt-5 max-w-[20rem] text-[1.3rem] leading-relaxed text-shade"
            style={{ animationDelay: "2.4s", animationDuration: "3s" }}
          >
            i love you so so much, and i'm grateful for every little moment we've shared. here's to us, and to
            everything still waiting for us ♡
          </p>
        </div>
      )}
    </>
  );
}

/* -------------------------------- finale ----------------------------- */

export function FinaleScene({ go }: SceneProps) {
  return (
    <>
      <Stage src={finalImg.url}>
        <Glint label="the christmas trees" style={{ left: "5%", top: "50%", width: "90%", height: "30%" }} />
      </Stage>
      <div className="scrim-top pointer-events-none absolute inset-x-0 top-0 h-3/5" />
      <div className="scrim-bottom pointer-events-none absolute inset-x-0 bottom-0 h-1/3" />
      <div className="pointer-events-none absolute inset-x-0 top-[14cqh] z-10 px-7 text-center">
        <h2 className="fade-up font-script text-[2.7rem] leading-tight text-glow" style={{ animationDuration: "3s" }}>
          my favorite part of christmas is having you in my life ♡
        </h2>
      </div>
      <div className="fade-up absolute inset-x-0 bottom-[7cqh] z-30 flex justify-center" style={{ animationDelay: "3s" }}>
        <button type="button" className="pill pill-solid" onClick={() => go("pin")}>
          experience our christmas again
        </button>
      </div>
    </>
  );
}
