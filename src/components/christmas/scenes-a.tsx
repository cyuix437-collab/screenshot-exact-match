import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ChevronLeft, Delete, Snowflake } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import entranceImg from "@/assets/scenes/entrance.jpg.asset.json";
import globeImg from "@/assets/scenes/globe.jpg.asset.json";
import pinImg from "@/assets/scenes/pin.jpg.asset.json";
import villageImg from "@/assets/scenes/village.jpg.asset.json";
import { houses, type House } from "@/lib/houses";
import { checkPin } from "@/lib/pin.functions";
import { sfx } from "@/lib/sound";
import { cn } from "@/lib/utils";

import { Glint, Stage, useAfter, useSparkle, type SceneProps } from "./fx";

// The walk into the village plays once per visit; coming back from a later scene lands on the viewpoint.
let walkedIn = false;

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "back"] as const;

export function PinScene({ go }: SceneProps) {
  const verify = useServerFn(checkPin);
  const check = useMutation({ mutationFn: (pin: string) => verify({ data: { pin } }) });
  const after = useAfter();
  const [digits, setDigits] = useState("");
  const [status, setStatus] = useState<"idle" | "checking" | "wrong" | "open">("idle");

  const fail = () => {
    setStatus("wrong");
    sfx("error");
    after(800, () => {
      setDigits("");
      setStatus("idle");
    });
  };

  const press = (key: string) => {
    if (status !== "idle") return;
    if (key === "back") {
      setDigits((d) => d.slice(0, -1));
      return;
    }
    sfx("tap");
    const next = (digits + key).slice(0, 3);
    setDigits(next);
    if (next.length < 3) return;
    setStatus("checking");
    check.mutate(next, {
      onSuccess: (result) => {
        if (!result.ok) return fail();
        setStatus("open");
        sfx("chime");
        after(1300, () => go("globe"));
      },
      onError: fail,
    });
  };

  useEffect(() => {
    walkedIn = false;
  }, []);

  const pressRef = useRef(press);
  useEffect(() => {
    pressRef.current = press;
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) pressRef.current(e.key);
      else if (e.key === "Backspace") pressRef.current("back");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <Stage src={pinImg.url} priority>
        <Glint label="the christmas tree" style={{ left: "20%", top: "42%", width: "60%", height: "30%" }} />
      </Stage>
      <div className="scrim-top pointer-events-none absolute inset-x-0 top-0 h-1/2" />
      <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center px-6 pt-[11cqh] pb-5">
        <h1 className="fade-up font-script text-[2.7rem] leading-none text-glow">merry christmas ♡</h1>
        <p
          className="fade-up mt-3 text-base tracking-[0.22em] text-gold-soft text-shade"
          style={{ animationDelay: "0.6s" }}
        >
          enter our little number
        </p>
        <div
          role="group"
          aria-label="pin"
          className="fade-up mt-6"
          style={{ animationDelay: "1s" }}
        >
          <div className={cn("flex gap-3", status === "wrong" && "shake")}>
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                data-testid={`pin-box-${i}`}
                className="pin-box"
                data-filled={digits[i] !== undefined}
                data-open={status === "open"}
              >
                {digits[i] ?? ""}
              </div>
            ))}
          </div>
        </div>
        <div
          className="fade-up pointer-events-auto mt-auto grid grid-cols-3 gap-x-6 gap-y-2.5"
          style={{ animationDelay: "1.4s" }}
        >
          {KEYS.map((k) =>
            k === "" ? (
              <span key="blank" />
            ) : (
              <button
                key={k}
                type="button"
                className="key grid place-items-center"
                aria-label={k === "back" ? "delete" : `digit ${k}`}
                onClick={() => press(k)}
              >
                {k === "back" ? <Delete className="size-5" /> : k}
              </button>
            ),
          )}
        </div>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */

function GlobeSnow({ fast }: { fast: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const fastRef = useRef(fast);
  useEffect(() => {
    fastRef.current = fast;
  }, [fast]);

  useEffect(() => {
    const cv = ref.current;
    const g = cv?.getContext("2d");
    if (!cv || !g) return;
    const size = 260;
    cv.width = size;
    cv.height = size;
    const flakes = Array.from({ length: 90 }, () => ({
      x: Math.random() * 2 - 1,
      y: Math.random() * 2 - 1,
      r: 0.6 + Math.random() * 1.3,
      v: 0.05 + Math.random() * 0.09,
    }));
    const color = getComputedStyle(cv).color;
    let spin = 0;
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      spin += ((fastRef.current ? 3.2 : 0) - spin) * dt * 1.6;
      g.clearRect(0, 0, size, size);
      g.fillStyle = color;
      for (const f of flakes) {
        const a = spin * dt * (0.6 + f.v * 6);
        const x = f.x * Math.cos(a) - f.y * Math.sin(a);
        const y = f.x * Math.sin(a) + f.y * Math.cos(a);
        f.x = x;
        f.y = y + f.v * dt * (spin > 0.4 ? 0.3 : 1);
        if (f.y > 1) {
          f.y = -1;
          f.x = Math.random() * 2 - 1;
        }
        g.globalAlpha = 0.85;
        g.beginPath();
        g.arc((f.x * 0.5 + 0.5) * size, (f.y * 0.5 + 0.5) * size, f.r, 0, Math.PI * 2);
        g.fill();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return <canvas ref={ref} aria-hidden className="h-full w-full rounded-full text-ivory" />;
}

const GLOBE_CENTRE = "49.6% 38.5%";

export function GlobeScene({ go }: SceneProps) {
  const after = useAfter();
  const burst = useSparkle();
  const [phase, setPhase] = useState<"idle" | "swirl" | "zoom">("idle");

  return (
    <>
      <Stage
        src={globeImg.url}
        still
        innerStyle={{
          transformOrigin: GLOBE_CENTRE,
          transform: phase === "zoom" ? "scale(3.8)" : "scale(1)",
          transition: "transform 3.2s cubic-bezier(0.65, 0, 0.3, 1)",
        }}
      >
        <button
          type="button"
          aria-label="the snow globe"
          className="absolute cursor-pointer overflow-hidden rounded-full"
          style={{
            left: "49.6%",
            top: "38.5%",
            width: "82%",
            aspectRatio: "1",
            transform: "translate(-50%, -50%)",
          }}
          onClick={(e) => {
            if (phase !== "idle") return;
            setPhase("swirl");
            sfx("globe");
            burst(e.clientX, e.clientY, 18);
            after(1500, () => setPhase("zoom"));
            after(3700, () => go("village"));
          }}
        >
          <GlobeSnow fast={phase !== "idle"} />
        </button>
      </Stage>
      <div className="scrim-bottom pointer-events-none absolute inset-x-0 bottom-0 h-1/3" />
      <p
        className={cn(
          "breathe pointer-events-none absolute inset-x-0 bottom-[9cqh] z-10 text-center font-script text-[2rem] text-glow transition-opacity duration-700",
          phase !== "idle" && "!opacity-0",
        )}
      >
        tap the snow globe ♡
      </p>
    </>
  );
}

/* ------------------------------------------------------------------ */

const TILT = [-2.5, 2, -1.5];
const FRAME_TOP = 14;

/** Where each frame hangs on the room's bare wall, in percentages of the interior picture. */
function framePlaces(count: number, wall: number) {
  if (count === 2) {
    const w = 30;
    return [
      { left: wall - w - 2, top: FRAME_TOP + 4, width: w },
      { left: wall + 2, top: FRAME_TOP + 4, width: w },
    ];
  }
  const w = 29;
  return [
    { left: wall - w - 1.5, top: FRAME_TOP, width: w },
    { left: wall + 1.5, top: FRAME_TOP, width: w },
    { left: wall - w / 2, top: FRAME_TOP + 19, width: w },
  ];
}

function Gallery({ house, onClose }: { house: House; onClose: () => void }) {
  const [zoomed, setZoomed] = useState<string | null>(null);
  const places = framePlaces(house.photos.length, house.wall);

  return (
    <>
      <div className="absolute inset-0 z-40 overflow-hidden bg-midnight-deep">
        <Stage src={house.interior} still>
          {house.photos.map((src, i) => {
            const at = places[i];
            if (!at) return null;
            return (
              <button
                key={src}
                type="button"
                aria-label={`photo ${i + 1}`}
                onClick={() => {
                  sfx("tap");
                  setZoomed(src);
                }}
                className="photo-frame cursor-zoom-in"
                style={{
                  left: `${at.left}%`,
                  top: `${at.top}%`,
                  width: `${at.width}%`,
                  transform: `rotate(${TILT[i] ?? 0}deg)`,
                  animationDelay: `${1.1 + i * 0.3}s`,
                }}
              >
                <img src={src} alt="a memory of us" className="aspect-[3/4] w-full object-cover object-top" />
              </button>
            );
          })}
          {house.photos.length === 0 && (
            <div
              className="photo-frame"
              style={{ left: `${house.wall - 24}%`, top: `${FRAME_TOP}%`, width: "48%", animationDelay: "1.1s" }}
            >
              <div className="flex aspect-[3/4] w-full flex-col items-center justify-center bg-paper px-3 text-center text-ink">
                <Snowflake className="breathe size-8 text-crimson" strokeWidth={1} />
                <p className="mt-3 font-script text-[1.35rem] leading-snug">
                  this little house is still waiting for our next memory ♡
                </p>
              </div>
            </div>
          )}
        </Stage>
        <div className="scrim-top pointer-events-none absolute inset-x-0 top-0 h-[16%]" />
        <h2 className="fade-up pointer-events-none absolute inset-x-14 top-3 text-center font-script text-[1.8rem] leading-[2.75rem] whitespace-nowrap text-glow">
          a little piece of us ♡
        </h2>
        <div className="absolute inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] flex justify-center">
          <button type="button" className="pill" onClick={onClose}>
            <ChevronLeft className="size-4" /> back to the village
          </button>
        </div>
        <div className="door-l" />
        <div className="door-r" />
      </div>
      {zoomed && (
        <button
          type="button"
          aria-label="close photo"
          className="fade-in absolute inset-0 z-[48] flex cursor-zoom-out items-center justify-center bg-midnight-deep/88 p-5 backdrop-blur-sm"
          style={{ animationDuration: "0.5s" }}
          onClick={() => setZoomed(null)}
        >
          <img src={zoomed} alt="a memory of us, enlarged" className="photo-zoom max-h-full max-w-full object-contain" />
        </button>
      )}
    </>
  );
}

export function VillageScene({ setIndoors }: SceneProps) {
  const after = useAfter();
  const [phase, setPhase] = useState<"walk" | "arrive" | "view">(walkedIn ? "view" : "walk");
  const [entering, setEntering] = useState<House | null>(null);
  const [open, setOpen] = useState<House | null>(null);
  const [visited, setVisited] = useState<number[]>([]);

  // walk in through the entrance, then settle on the viewpoint over all six houses
  useEffect(() => {
    if (walkedIn) return;
    const arrive = window.setTimeout(() => setPhase("arrive"), 4700);
    const settle = window.setTimeout(() => {
      walkedIn = true;
      setPhase("view");
    }, 7000);
    return () => {
      window.clearTimeout(arrive);
      window.clearTimeout(settle);
    };
  }, []);

  useEffect(() => {
    setIndoors(open !== null);
    return () => setIndoors(false);
  }, [open, setIndoors]);

  const enter = (house: House) => {
    if (phase !== "view" || entering || open) return;
    sfx("door");
    setEntering(house);
    after(1300, () => {
      setOpen(house);
      setVisited((v) => (v.includes(house.id) ? v : [...v, house.id]));
      setEntering(null);
    });
  };

  return (
    <>
      {phase !== "view" && <Stage src={entranceImg.url} still priority innerClassName="walk-in" />}
      <div
        data-testid="viewpoint"
        data-ready={phase === "view"}
        className={cn(
          "absolute inset-0 transition-opacity duration-[2200ms] ease-in-out",
          phase === "walk" ? "pointer-events-none opacity-0" : "opacity-100",
        )}
      >
        <Stage
          src={villageImg.url}
          still
          innerStyle={
            entering
              ? {
                  transformOrigin: `${entering.x}% ${entering.bottom - 3}%`,
                  transform: "scale(3.6)",
                  transition: "transform 1.35s cubic-bezier(0.6, 0, 0.3, 1)",
                }
              : {
                  transformOrigin: "50% 60%",
                  transform: phase === "walk" ? "scale(1.25)" : "scale(1)",
                  transition: phase === "arrive" ? "transform 2.6s cubic-bezier(0.2, 0.6, 0.3, 1)" : undefined,
                }
          }
        >
          {houses.map((h, i) => (
            <button
              key={h.id}
              type="button"
              aria-label={`house ${h.id}`}
              className="house cursor-pointer"
              style={{
                left: `${h.x}%`,
                bottom: `${100 - h.bottom}%`,
                width: `${h.width}%`,
                animationDelay: `${0.3 + i * 0.18}s`,
              }}
              onClick={() => enter(h)}
            >
              <img src={h.image} alt="" draggable={false} className="block w-full select-none" />
              {visited.includes(h.id) && (
                <span className="fade-in absolute -top-1 left-1/2 -translate-x-1/2 text-sm text-gold-soft text-glow">
                  ♡
                </span>
              )}
            </button>
          ))}
        </Stage>
      </div>
      <div
        className={cn(
          "pointer-events-none absolute inset-0 z-10 bg-gold-soft transition-opacity duration-[1200ms] ease-in",
          entering ? "opacity-90" : "opacity-0 duration-0",
        )}
      />
      {phase !== "view" ? (
        <p
          key="welcome"
          className={cn(
            "fade-up pointer-events-none absolute inset-x-8 top-[9cqh] z-10 text-center font-script text-[2.1rem] leading-tight text-glow transition-opacity duration-1000",
            phase === "arrive" && "!opacity-0",
          )}
          style={{ animationDelay: "0.8s" }}
        >
          welcome to our little christmas town ♡
        </p>
      ) : (
        <p
          key="choose"
          className="fade-up pointer-events-none absolute inset-x-8 top-[7cqh] z-10 text-center font-script text-[1.8rem] leading-tight text-glow"
        >
          take a little walk and choose a house to explore
        </p>
      )}
      {open && <Gallery key={open.id} house={open} onClose={() => setOpen(null)} />}
    </>
  );
}
