// Quiet, synthesised sound effects plus the optional background music.
// Nothing plays until the visitor turns sound on with the music button.
export type Sfx = "tap" | "chime" | "error" | "whoosh" | "globe" | "door" | "paper" | "unwrap" | "sparkle";

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let enabled = false;
let music: HTMLAudioElement | null = null;

function audio(): { c: AudioContext; out: GainNode } | null {
  if (typeof window === "undefined") return null;
  if (!ctx || !master) {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
    master = ctx.createGain();
    master.gain.value = 0.55;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return { c: ctx, out: master };
}

function bell(c: AudioContext, out: GainNode, freq: number, at: number, dur = 1.4, vol = 0.07) {
  for (const [mult, v] of [
    [1, vol],
    [2.01, vol * 0.35],
    [3.02, vol * 0.12],
  ] as const) {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = "sine";
    o.frequency.value = freq * mult;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(v, at + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g).connect(out);
    o.start(at);
    o.stop(at + dur + 0.05);
  }
}

function hush(c: AudioContext, out: GainNode, at: number, dur: number, vol: number, from: number, to: number) {
  const len = Math.max(1, Math.floor(c.sampleRate * dur));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = "bandpass";
  f.Q.value = 0.8;
  f.frequency.setValueAtTime(from, at);
  f.frequency.exponentialRampToValueAtTime(to, at + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(vol, at + dur * 0.35);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  src.connect(f).connect(g).connect(out);
  src.start(at);
  src.stop(at + dur + 0.05);
}

export function sfx(kind: Sfx) {
  if (!enabled) return;
  const a = audio();
  if (!a) return;
  const { c, out } = a;
  const t = c.currentTime + 0.01;
  switch (kind) {
    case "tap":
      bell(c, out, 1318.5, t, 0.5, 0.035);
      break;
    case "chime":
      [783.99, 987.77, 1174.66, 1567.98].forEach((f, i) => bell(c, out, f, t + i * 0.13, 1.8, 0.06));
      break;
    case "error":
      bell(c, out, 329.63, t, 0.5, 0.05);
      bell(c, out, 293.66, t + 0.16, 0.7, 0.05);
      break;
    case "whoosh":
      hush(c, out, t, 1.1, 0.035, 300, 1800);
      break;
    case "globe":
      hush(c, out, t, 2.4, 0.03, 900, 4200);
      for (let i = 0; i < 9; i++) bell(c, out, 1400 + Math.random() * 1800, t + i * 0.22, 1.1, 0.025);
      break;
    case "door":
      bell(c, out, 130.81, t, 0.9, 0.09);
      hush(c, out, t, 0.9, 0.03, 200, 700);
      bell(c, out, 1046.5, t + 0.5, 1.4, 0.04);
      break;
    case "paper":
      hush(c, out, t, 0.35, 0.05, 2500, 6000);
      hush(c, out, t + 0.4, 0.5, 0.04, 3000, 1500);
      break;
    case "unwrap":
      hush(c, out, t, 0.7, 0.045, 1800, 5200);
      [1046.5, 1318.5, 1567.98].forEach((f, i) => bell(c, out, f, t + 0.5 + i * 0.16, 1.6, 0.045));
      break;
    case "sparkle":
      [1975.5, 2349.3, 2637].forEach((f, i) => bell(c, out, f, t + i * 0.07, 0.8, 0.025));
      break;
  }
}

export function setSound(on: boolean, musicUrl: string) {
  enabled = on;
  if (typeof window === "undefined") return;
  if (on) {
    audio();
    if (!music) {
      music = new Audio(musicUrl);
      music.loop = true;
      music.volume = 0.3;
    }
    void music.play().catch(() => undefined);
  } else {
    music?.pause();
  }
}
