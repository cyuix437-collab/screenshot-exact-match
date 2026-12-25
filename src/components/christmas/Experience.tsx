import { ChevronLeft, ChevronRight, Volume2, VolumeX } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ComponentType } from "react";

import musicAsset from "@/assets/scenes/christmas_lullaby.mp3.asset.json";
import { setSound, sfx } from "@/lib/sound";
import { cn } from "@/lib/utils";

import { ORDER, SparkleFrame, useSparkle, type SceneId, type SceneProps } from "./fx";
import { GlobeScene, PinScene, VillageScene } from "./scenes-a";
import {
  FinaleScene,
  GiftScene,
  LetterScene,
  NotesScene,
  PathScene,
  PresentsScene,
  SkyScene,
} from "./scenes-b";
import { Snow } from "./Snow";

const SCENES: Record<SceneId, ComponentType<SceneProps>> = {
  pin: PinScene,
  globe: GlobeScene,
  village: VillageScene,
  letter: LetterScene,
  presents: PresentsScene,
  notes: NotesScene,
  sky: SkyScene,
  path: PathScene,
  gift: GiftScene,
  finale: FinaleScene,
};

// Snow never stops; in these scenes she is indoors, so it thins to a few foreground flakes.
const INDOORS: SceneId[] = ["letter", "presents", "notes", "gift"];
const HEARTS_TO_FIND = 5;

function Film() {
  const burst = useSparkle();
  const [scene, setScene] = useState<SceneId>("pin");
  const [run, setRun] = useState(0);
  const [curtain, setCurtain] = useState(false);
  const [music, setMusic] = useState(false);
  const [heart, setHeart] = useState<{ id: number; left: number } | null>(null);
  const [found, setFound] = useState(0);
  const [secret, setSecret] = useState(false);
  const [inHouse, setInHouse] = useState(false);
  const busy = useRef(false);

  const go = useCallback((next: SceneId) => {
    if (busy.current) return;
    busy.current = true;
    sfx("whoosh");
    setCurtain(true);
    window.setTimeout(() => {
      setScene(next);
      if (next === "pin") setRun((r) => r + 1);
      window.setTimeout(() => {
        setCurtain(false);
        busy.current = false;
      }, 150);
    }, 900);
  }, []);

  // a tiny heart drifts by now and then, once she is inside
  useEffect(() => {
    if (scene === "pin") return;
    let id = 0;
    const spawn = () => setHeart({ id: ++id, left: 12 + Math.random() * 68 });
    const first = window.setTimeout(spawn, 7000);
    const every = window.setInterval(spawn, 19000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(every);
      setHeart(null);
    };
  }, [scene]);

  const index = ORDER.indexOf(scene);
  const Scene = SCENES[scene];
  const prev = index >= 3 ? ORDER[index - 1] : undefined;
  const next = index >= 2 && index < ORDER.length - 1 ? ORDER[index + 1] : undefined;

  return (
    <>
      <div key={`${scene}-${run}`} className="absolute inset-0">
        <Scene go={go} setIndoors={setInHouse} />
      </div>

      <Snow indoors={INDOORS.includes(scene) || inHouse} />

      {heart && !secret && (
        <button
          key={`${scene}-${heart.id}`}
          type="button"
          aria-label="a tiny heart"
          className="drift-heart z-30 grid size-11 cursor-pointer place-items-center text-lg text-glow"
          style={{ left: `${heart.left}%` }}
          onAnimationEnd={() => setHeart(null)}
          onClick={(e) => {
            burst(e.clientX, e.clientY, 12);
            sfx("sparkle");
            setHeart(null);
            if (found + 1 >= HEARTS_TO_FIND) {
              setFound(0);
              setSecret(true);
              sfx("chime");
            } else {
              setFound(found + 1);
            }
          }}
        >
          ♡
        </button>
      )}

      {prev && (
        <button
          type="button"
          aria-label="go back"
          className="glass absolute top-3 left-3 z-30 grid size-11 place-items-center rounded-full"
          onClick={() => go(prev)}
        >
          <ChevronLeft className="size-5" />
        </button>
      )}
      {next && (
        <div className="fade-in pointer-events-none absolute inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-30 flex justify-center">
          <button type="button" className="pill pointer-events-auto" onClick={() => go(next)}>
            continue <ChevronRight className="size-4" />
          </button>
        </div>
      )}

      {secret && (
        <button
          type="button"
          aria-label="close the secret message"
          className="fade-in absolute inset-0 z-[62] flex items-center justify-center bg-midnight-deep/70 px-8 backdrop-blur-sm"
          style={{ animationDuration: "0.8s" }}
          onClick={() => setSecret(false)}
        >
          <span className="glass rounded-2xl px-6 py-8 text-center font-script text-[1.9rem] leading-snug text-glow">
            you found all my hidden hearts ♡ the real one has been yours all along
          </span>
        </button>
      )}

      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 z-[44] bg-midnight-deep transition-opacity duration-[900ms] ease-in-out",
          curtain ? "opacity-100" : "opacity-0",
        )}
      />

      <button
        type="button"
        aria-label={music ? "turn music off" : "turn music on"}
        aria-pressed={music}
        className="glass absolute top-3 right-3 z-[65] grid size-11 place-items-center rounded-full"
        onClick={() => {
          const on = !music;
          setMusic(on);
          setSound(on, musicAsset.url);
          if (on) sfx("tap");
        }}
      >
        {music ? <Volume2 className="size-5 text-gold" /> : <VolumeX className="size-5" />}
      </button>
    </>
  );
}

export function Experience() {
  return (
    <main className="fixed inset-0 flex justify-center bg-background">
      <SparkleFrame>
        <Film />
      </SparkleFrame>
    </main>
  );
}
