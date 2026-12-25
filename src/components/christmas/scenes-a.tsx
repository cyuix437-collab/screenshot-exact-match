import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ChevronLeft, Delete, Snowflake } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";

import globeImg from "@/assets/scenes/globe.jpg.asset.json";
import pinImg from "@/assets/scenes/pin.jpg.asset.json";
import villageImg from "@/assets/scenes/village.jpg.asset.json";
import { houses, type House } from "@/lib/houses";
import { checkPin } from "@/lib/pin.functions";
import { sfx } from "@/lib/sound";
import { cn } from "@/lib/utils";

import { Glint, Stage, useAfter, useSparkle, type SceneProps } from "./fx";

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

const TILT = [-3, 2.5, -1.5];

function Gallery({ house, onClose }: { house: House; onClose: () => void }) {
  const [zoomed, setZoomed] = useState<string | null>(null);
  const three = house.photos.length === 3;

  return (
    <>
      <div
        className="world absolute inset-0 z-40 overflow-x-hidden overflow-y-auto"
        style={{ "--world": house.world } as CSSProperties}
      >
        <div className="door-l" />
        <div className="door-r" />
        <div className="flex min-h-full flex-col items-center px-6 pt-14 pb-7">
          <img src={house.image} alt="" className="w-24" />
          <h2 className="mt-1 text-center font-script text-[2.2rem] leading-tight text-glow">
            a little piece of us ♡
          </h2>
          {house.photos.length > 0 ? (
            <div className="mt-7 grid w-full grid-cols-2 gap-4">
              {house.photos.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  aria-label={`photo ${i + 1}`}
                  onClick={() => {
                    sfx("tap");
                    setZoomed(src);
                  }}
                  className={cn(
                    "polaroid cursor-zoom-in",
                    three && i === 2 && "col-span-2 mx-auto w-[calc(50%-0.5rem)]",
                  )}
                  style={{ transform: `rotate(${TILT[i] ?? 0}deg)`, animationDelay: `${1 + i * 0.3}s` }}
                >
                  <img src={src} alt="a memory of us" className="aspect-[3/4] w-full object-cover object-top" />
                </button>
              ))}
            </div>
          ) : (
            <div
              className="glass fade-up mt-10 flex w-full flex-col items-center rounded-2xl px-6 py-12 text-center"
              style={{ animationDelay: "1s" }}
            >
              <Snowflake className="breathe size-10 text-gold-soft" strokeWidth={1} />
              <p className="mt-5 font-script text-2xl leading-snug">
                this little house is still waiting for our next memory ♡
              </p>
            </div>
          )}
          <div className="mt-auto pt-9">
            <button type="button" className="pill" onClick={onClose}>
              <ChevronLeft className="size-4" /> back to the village
            </button>
          </div>
        </div>
      </div>
      {zoomed && (
        <button
          type="button"
          aria-label="close photo"
          className="fade-in absolute inset-0 z-50 flex cursor-zoom-out items-center justify-center bg-midnight-deep/92 p-4 backdrop-blur-sm"
          style={{ animationDuration: "0.5s" }}
          onClick={() => setZoomed(null)}
        >
          <img
            src={zoomed}
            alt="a memory of us, enlarged"
            className="max-h-full max-w-full rounded-md object-contain shadow-2xl"
          />
        </button>
      )}
    </>
  );
}

export function VillageScene(_: SceneProps) {
  const after = useAfter();
  const [entering, setEntering] = useState<House | null>(null);
  const [open, setOpen] = useState<House | null>(null);
  const [visited, setVisited] = useState<number[]>([]);

  const enter = (house: House) => {
    if (entering || open) return;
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
            : undefined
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
      <div
        className={cn(
          "pointer-events-none absolute inset-0 z-10 bg-gold-soft transition-opacity duration-[1200ms] ease-in",
          entering ? "opacity-90" : "opacity-0 duration-0",
        )}
      />
      <p className="breathe pointer-events-none absolute inset-x-0 top-[8cqh] z-10 text-center font-script text-[1.9rem] text-glow">
        tap a little house ♡
      </p>
      {open && <Gallery key={open.id} house={open} onClose={() => setOpen(null)} />}
    </>
  );
}
