/**
 * Reads toki pona aloud. Words and sentences made only of recorded words play kala Asi's recordings
 * from Linku (CC BY-SA 4.0, public/audio, credited in Settings), one clip after another, so every word
 * sounds the same everywhere (Joe, 2026-12-19). Anything else (a name, a word with no recording) falls
 * back to the device's Italian voice, which is close to toki pona, or Spanish.
 */
const SS: SpeechSynthesis | undefined = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
let voice: SpeechSynthesisVoice | null = null;

/** Words with a recording in public/audio (a test checks each file exists and every word taught has one). */
export const RECORDED: ReadonlySet<string> = new Set(['a', 'ala', 'ale', 'e', 'en', 'ijo', 'ike', 'jan', 'kasi', 'kili', 'kule', 'la', 'lape', 'len', 'li', 'lili', 'luka', 'lukin', 'ma', 'mi', 'moku', 'mute', 'nanpa', 'nasin', 'nimi', 'o', 'open', 'pali', 'pana', 'pi', 'pona', 'seme', 'sin', 'sina', 'sitelen', 'sona', 'soweli', 'suli', 'suno', 'tawa', 'telo', 'toki', 'tomo', 'waso']);

function pickVoice() {
  try {
    const v = SS!.getVoices();
    voice = v.find((x) => /^it/i.test(x.lang)) || v.find((x) => /^es/i.test(x.lang)) || null;
  } catch {
    /* ignore */
  }
}

if (SS) {
  pickVoice();
  SS.addEventListener?.('voiceschanged', pickVoice);
}

const hasAudio = typeof Audio !== 'undefined';
export const canSpeak = !!SS || hasAudio;

/** The clips for a text, or null when any word has no recording (names keep their capital, so they fall back). */
export function clipsFor(t: string): string[] | null {
  const ws = t.replace(/_+/g, '').match(/[A-Za-z]+/g) ?? [];
  return ws.length && ws.every((w) => RECORDED.has(w)) ? ws : null;
}

const url = (w: string) => `${import.meta.env.BASE_URL}audio/${w}.mp3`;
let el: HTMLAudioElement | null = null;
let queue: string[] = [];
/** Bumped by every say and stop, so a play that fails late never speaks over a newer one (review, PR 34). */
let turn = 0;

function tts(t: string) {
  if (!SS) return;
  try {
    const u = new SpeechSynthesisUtterance(t.replace(/_+/g, '').trim());
    if (!voice) pickVoice();
    if (voice) u.voice = voice;
    u.lang = voice?.lang || 'it-IT';
    u.rate = 0.8;
    if (SS.speaking || SS.pending) SS.cancel();
    SS.speak(u);
  } catch {
    /* ignore */
  }
}

/**
 * Sentences play through Web Audio, every word decoded ahead and scheduled to start the moment the one
 * before ends. Chaining clips on one audio element left a pause on iPhones while each next file loaded
 * (Joe, 2026-12-21: "jan li moku" still too slow after the clips were trimmed). Single words, and any
 * sentence before Web Audio is running, still use the element below.
 */
type Ctx = AudioContext;
const AC: (new () => Ctx) | undefined =
  typeof window !== 'undefined' ? (window.AudioContext ?? (window as unknown as { webkitAudioContext?: new () => Ctx }).webkitAudioContext) : undefined;
let ctx: Ctx | null = null;
/** The part of each clip that holds the word: where it starts and how long it lasts, in seconds. */
type Clip = { buf: AudioBuffer; from: number; len: number };
const clips = new Map<string, Promise<Clip>>();
let sources: AudioBufferSourceNode[] = [];
/** Silence kept before and after each word inside a sentence: words follow on as in speech (the files keep a little more). */
const LEAD = 0.01;
const TAIL = 0.03;
const FADE = 0.005;

/** Starts Web Audio from a tap or key press; iPhones only let it run once one has started it. */
export function unlockAudio() {
  if (!AC) return;
  try {
    if (!ctx) {
      ctx = new AC();
      // Words ready before they're needed, so a sentence starts straight away (they're cached by the app already).
      for (const w of RECORDED) void load(ctx, w).catch(() => undefined);
    }
    if (ctx.state !== 'running') {
      void ctx.resume?.();
      // Older iPhones also want a sound started from the tap itself.
      const s = ctx.createBufferSource();
      s.buffer = ctx.createBuffer(1, 1, 22050);
      s.connect(ctx.destination);
      s.start(0);
    }
  } catch {
    /* ignore: the audio element still plays */
  }
}
if (typeof document !== 'undefined' && AC) {
  for (const ev of ['touchend', 'click', 'keydown']) document.addEventListener(ev, unlockAudio, { capture: true, passive: true });
  // Back from the background or a call: iPhones can leave the context stuck until it's resumed again.
  document.addEventListener('visibilitychange', () => {
    if (ctx && document.visibilityState === 'visible') void ctx.resume?.().catch(() => undefined);
  });
}

function edges(buf: AudioBuffer): Clip {
  const d = buf.getChannelData(0);
  const win = Math.max(1, Math.round(buf.sampleRate / 100));
  const floor = 0.01; // -40 dB, as scripts/trim-audio.mjs
  let first = -1;
  let last = -1;
  for (let i = 0; i < d.length; i += win) {
    const end = Math.min(i + win, d.length);
    let sum = 0;
    for (let j = i; j < end; j++) sum += d[j] * d[j];
    if (Math.sqrt(sum / (end - i)) > floor) {
      if (first < 0) first = i;
      last = end;
    }
  }
  if (first < 0) return { buf, from: 0, len: buf.duration };
  const from = Math.max(0, first / buf.sampleRate - LEAD);
  return { buf, from, len: Math.min(buf.duration, last / buf.sampleRate + TAIL) - from };
}

function load(c: Ctx, w: string): Promise<Clip> {
  let p = clips.get(w);
  if (!p) {
    p = fetch(url(w))
      .then((r) => {
        if (!r.ok) throw new Error(`${w}: ${r.status}`);
        return r.arrayBuffer();
      })
      .then((b) => new Promise<AudioBuffer>((ok, no) => c.decodeAudioData(b, ok, no)))
      .then(edges);
    // A failed load can be tried again later.
    p.catch(() => clips.delete(w));
    clips.set(w, p);
  }
  return p;
}

/** Plays a sentence's clips back to back; false when Web Audio isn't running, so the element plays it. */
function playJoined(t: string, ws: string[]): boolean {
  const c = ctx;
  if (!c || c.state !== 'running' || typeof fetch !== 'function') return false;
  const mine = turn;
  Promise.all(ws.map((w) => load(c, w))).then(
    (cs) => {
      if (mine !== turn) return;
      // Play through the silent switch, as the audio element does (Safari 16.4+). Only now that there's
      // something to play, so a muted app never stops the learner's own music.
      const session = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
      if (session) session.type = 'playback';
      let at = c.currentTime + 0.01;
      sources = cs.map((x) => {
        const s = c.createBufferSource();
        s.buffer = x.buf;
        // A 5 ms fade in and out, so the cuts between words never click.
        const g = c.createGain();
        g.gain.setValueAtTime(0, at);
        g.gain.linearRampToValueAtTime(1, at + FADE);
        g.gain.setValueAtTime(1, at + x.len - FADE);
        g.gain.linearRampToValueAtTime(0, at + x.len);
        s.connect(g);
        g.connect(c.destination);
        s.start(at, x.from, x.len);
        at += x.len;
        return s;
      });
    },
    () => mine === turn && play(t, ws),
  );
  return true;
}

function play(t: string, ws: string[]) {
  // One element, reused: iOS lets it keep playing the next clip once a tap has started it.
  el ??= new Audio();
  const a = el;
  queue = ws.slice(1);
  const mine = turn;
  a.onended = () => {
    const n = queue.shift();
    if (!n || mine !== turn) return;
    // A later clip that fails: the device voice says the rest, so the sentence isn't cut short (Codex, PR 34).
    const rest = [n, ...queue].join(' ');
    const fail = (e?: unknown) => {
      blocked(e);
      if (mine !== turn) return;
      queue = [];
      tts(rest);
    };
    a.src = url(n);
    try {
      a.play()?.catch(fail);
    } catch {
      fail();
    }
  };
  a.src = url(ws[0]);
  // Not loaded or blocked: say it with the device's voice instead, unless something newer has started.
  const fallback = () => mine === turn && tts(t);
  try {
    const pr = a.play();
    if (pr)
      pr.then(
        () => (unlocked = true),
        (e: unknown) => {
          blocked(e);
          fallback();
        },
      );
    else unlocked = true;
  } catch {
    fallback();
  }
}

/**
 * Once a clip has played, later clips start after the screen has updated. Starting a clip can hold up an
 * iPhone for a moment, so the tap's new screen didn't show; the next tap then landed on the question after
 * (Joe, 2026-12-21: "tapping it not responding, tapping again and it answered the next question").
 * The first clip still starts straight from the tap, which iPhones need to allow sound at all.
 */
let unlocked = false;
/** Sound blocked again (a call, Siri, the app in the background): the next clip starts from its tap. */
function blocked(e: unknown) {
  if ((e as { name?: string } | undefined)?.name === 'NotAllowedError') unlocked = false;
}
function afterPaint(f: () => void) {
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => setTimeout(f, 0));
  else setTimeout(f, 0);
}

export function say(t: string, mute: boolean) {
  if (mute) return;
  stopSpeaking();
  const mine = ++turn;
  const ws = hasAudio ? clipsFor(t) : null;
  const go = () => {
    if (mine !== turn) return; // something newer was said, or it was stopped
    if (ws) {
      if (!(ws.length > 1 && playJoined(t, ws))) play(t, ws);
    } else tts(t);
  };
  // Only recordings wait: the device voice must start from the tap on iPhones, and a played clip doesn't allow it.
  if (ws && unlocked) afterPaint(go);
  else go();
}

export function stopSpeaking() {
  turn++;
  SS?.cancel();
  queue = [];
  for (const x of sources) {
    try {
      x.stop();
    } catch {
      /* not started yet, or already ended */
    }
  }
  sources = [];
  try {
    el?.pause();
  } catch {
    /* ignore */
  }
}
