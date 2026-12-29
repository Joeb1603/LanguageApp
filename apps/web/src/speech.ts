/**
 * Reads toki pona aloud. Words and sentences made only of recorded words play kala Asi's recordings
 * from Linku (CC BY-SA 4.0, public/audio, credited in Settings), one clip after another, so every word
 * sounds the same everywhere (Joe, 2026-12-19). Anything else (a name, a word with no recording) falls
 * back to the device's Italian voice, which is close to toki pona, or Spanish.
 */
import { stretch } from './slow';

const SS: SpeechSynthesis | undefined = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
let voice: SpeechSynthesisVoice | null = null;

/** Words with a recording in public/audio (a test checks each file exists and every word taught has one). */
export const RECORDED: ReadonlySet<string> = new Set(['a', 'akesi', 'ala', 'alasa', 'ale', 'anpa', 'ante', 'anu', 'awen', 'e', 'en', 'esun', 'ijo', 'ike', 'ilo', 'insa', 'jaki', 'jan', 'jelo', 'jo', 'kala', 'kalama', 'kama', 'kasi', 'ken', 'kepeken', 'kili', 'kiwen', 'ko', 'kon', 'kule', 'kulupu', 'kute', 'la', 'lape', 'laso', 'lawa', 'len', 'lete', 'li', 'lili', 'linja', 'lipu', 'loje', 'lon', 'luka', 'lukin', 'lupa', 'ma', 'mama', 'mani', 'meli', 'mi', 'mije', 'moku', 'moli', 'monsi', 'mu', 'mun', 'musi', 'mute', 'nanpa', 'nasa', 'nasin', 'nena', 'ni', 'nimi', 'noka', 'o', 'olin', 'ona', 'open', 'pakala', 'pali', 'palisa', 'pan', 'pana', 'pi', 'pilin', 'pimeja', 'pini', 'pipi', 'poka', 'poki', 'pona', 'pu', 'sama', 'seli', 'selo', 'seme', 'sewi', 'sijelo', 'sike', 'sin', 'sina', 'sinpin', 'sitelen', 'sona', 'soweli', 'suli', 'suno', 'supa', 'suwi', 'tan', 'taso', 'tawa', 'telo', 'tenpo', 'toki', 'tomo', 'tu', 'uta', 'utala', 'walo', 'wan', 'waso', 'wawa', 'weka', 'wile']);

/**
 * The chimes in public/audio: bell on a right answer, wood on learning a new word. Each plays as the first clip,
 * so a word follows it, never under it.
 */
const CHIMES = ['bell', 'wood'] as const;
export type Chime = (typeof CHIMES)[number];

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

function tts(t: string, slow = false) {
  if (!SS || !t) return;
  try {
    const u = new SpeechSynthesisUtterance(t.replace(/_+/g, '').trim());
    if (!voice) pickVoice();
    if (voice) u.voice = voice;
    u.lang = voice?.lang || 'it-IT';
    u.rate = slow ? 0.8 / SLOW : 0.8;
    if (SS.speaking || SS.pending) SS.cancel();
    SS.speak(u);
  } catch {
    /* ignore */
  }
}

/**
 * Sentences play as one joined clip, through the same audio element as single words. Chaining a clip per
 * word left a pause on iPhones while each next file loaded (Joe, 2026-12-21: "jan li moku" too slow).
 * Playing them live through Web Audio fixed the gaps but was silent on Joe's iPhone (iOS mutes Web Audio
 * with the silent switch, and needs it started from a tap), so instead every word is decoded ahead of
 * time and a sentence's words are joined into one WAV, which the element plays like any word.
 */
type Clip = { data: Float32Array; rate: number; from: number; to: number };
const OAC: (new (ch: number, len: number, rate: number) => BaseAudioContext) | undefined =
  typeof window !== 'undefined'
    ? (window.OfflineAudioContext ?? (window as unknown as { webkitOfflineAudioContext?: new (ch: number, len: number, rate: number) => BaseAudioContext }).webkitOfflineAudioContext)
    : undefined;
const decoded = new Map<string, Clip>();
/** Words slowed down, each made the first time it's asked for. */
const slowed = new Map<string, Clip>();
/** The tortoise button: each word takes this many times as long, with a pause between words. */
const SLOW = 1.6;
const SLOW_GAP = 0.12;
let decoding: Promise<void> | null = null;
/** Silence kept before and after each word inside a sentence: words follow on as in speech (the files keep a little more). */
const LEAD = 0.01;
const TAIL = 0.03;
const FADE = 0.005;

function slowClip(w: string): Clip | undefined {
  const c = decoded.get(w);
  if (!c || slowed.has(w)) return slowed.get(w);
  const data = stretch(c.data.subarray(c.from, c.to), c.rate, SLOW);
  slowed.set(w, { data, rate: c.rate, from: 0, to: data.length });
  return slowed.get(w);
}

/** The word's samples and where its sound starts and ends (above -40 dB, in 10 ms windows). A chime starts at once. */
function edges(buf: AudioBuffer, lead = LEAD): Clip {
  const d = buf.getChannelData(0);
  const rate = buf.sampleRate;
  const win = Math.max(1, Math.round(rate / 100));
  let first = -1;
  let last = -1;
  for (let i = 0; i < d.length; i += win) {
    const end = Math.min(i + win, d.length);
    let sum = 0;
    for (let j = i; j < end; j++) sum += d[j] * d[j];
    if (Math.sqrt(sum / (end - i)) > 0.01) {
      if (first < 0) first = i;
      last = end;
    }
  }
  if (first < 0) return { data: d, rate, from: 0, to: d.length };
  return { data: d, rate, from: Math.max(0, first - Math.round(lead * rate)), to: Math.min(d.length, last + Math.round(TAIL * rate)) };
}

/** Decodes every recording once, in the background (they're cached by the app already). */
export function prepareClips(): Promise<void> {
  if (decoding) return decoding;
  if (!OAC || typeof fetch !== 'function') return Promise.resolve();
  let c: BaseAudioContext;
  try {
    c = new OAC(1, 1, 44100);
  } catch {
    return Promise.resolve();
  }
  decoding = Promise.all(
    [...RECORDED, ...CHIMES].map((w) =>
      fetch(url(w))
        .then((r) => {
          if (!r.ok) throw new Error(`${w}: ${r.status}`);
          return r.arrayBuffer();
        })
        .then((b) => new Promise<AudioBuffer>((ok, no) => c.decodeAudioData(b, ok, no)))
        .then((b) => void decoded.set(w, edges(b, (CHIMES as readonly string[]).includes(w) ? 0 : LEAD)))
        .catch(() => undefined), // that word's sentences use the chain instead
    ),
  ).then(() => {
    // Words that failed (offline before the app was cached) are tried again on the next sentence.
    if (decoded.size < RECORDED.size + CHIMES.length) decoding = null;
  });
  return decoding;
}
if (typeof window !== 'undefined' && OAC) setTimeout(() => void prepareClips(), 300);

/** The words' samples joined, each starting as the one before ends; null until they're all decoded. */
function joined(ws: string[], slow = false): { data: Float32Array<ArrayBuffer>; rate: number } | null {
  const cs = ws.map((w) => (slow ? slowClip(w) : decoded.get(w)));
  if (cs.some((x) => !x)) {
    void prepareClips();
    return null;
  }
  const clips = cs as Clip[];
  const rate = clips[0].rate;
  if (clips.some((x) => x.rate !== rate)) return null;
  const gap = slow ? Math.round(SLOW_GAP * rate) : 0;
  const data = new Float32Array(clips.reduce((t, x) => t + x.to - x.from, gap * (clips.length - 1)));
  const fade = Math.round(FADE * rate);
  let at = 0;
  for (const x of clips) {
    const len = x.to - x.from;
    // A 5 ms fade in and out, so the joins never click.
    for (let i = 0; i < len; i++) data[at++] = x.data[x.from + i] * Math.min(1, i / fade, (len - 1 - i) / fade);
    at += gap;
  }
  return { data, rate };
}

/** The same as one 16-bit WAV, for the audio element. */
export function joinedWav(ws: string[], slow = false): Blob | null {
  const j = typeof Blob === 'undefined' ? null : joined(ws, slow);
  if (!j) return null;
  const { data, rate } = j;
  const n = data.length;
  const out = new DataView(new ArrayBuffer(44 + n * 2));
  const str = (at: number, v: string) => [...v].forEach((ch, i) => out.setUint8(at + i, ch.charCodeAt(0)));
  str(0, 'RIFF');
  out.setUint32(4, 36 + n * 2, true);
  str(8, 'WAVEfmt ');
  out.setUint32(16, 16, true);
  out.setUint16(20, 1, true); // PCM
  out.setUint16(22, 1, true); // mono
  out.setUint32(24, rate, true);
  out.setUint32(28, rate * 2, true);
  out.setUint16(32, 2, true);
  out.setUint16(34, 16, true);
  str(36, 'data');
  out.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) out.setInt16(44 + i * 2, Math.max(-1, Math.min(1, data[i])) * 0x7fff, true);
  return new Blob([out.buffer], { type: 'audio/wav' });
}

let joinedUrl: { key: string; url: string } | null = null;
/** Set once a joined clip fails to play: this device gets the clip chain from then on. */
let badJoin = false;
function sentenceUrl(ws: string[], slow: boolean): string | null {
  const key = ws.join(' ') + (slow ? ' slow' : '');
  if (joinedUrl?.key === key) return joinedUrl.url;
  const b = typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function' ? joinedWav(ws, slow) : null;
  if (!b) return null;
  if (joinedUrl) URL.revokeObjectURL(joinedUrl.url);
  joinedUrl = { key, url: URL.createObjectURL(b) };
  return joinedUrl.url;
}

/**
 * Live sound (Web Audio): starts on the tap and stops dead, where the audio element has to load each clip first
 * (Joe, 2026-12-22: the bell and the word blocks started late, and a word played on into the next question). It
 * was silent on Joe's iPhone before (PR 44) because iPhones treat it as a sound effect the silent switch mutes;
 * a page that says it plays media (audioSession 'playback', iOS 16.4+) isn't muted. An iPhone without that
 * keeps the audio element, and so does anything whose clips aren't decoded yet.
 */
const nav = typeof navigator === 'undefined' ? undefined : (navigator as Navigator & { audioSession?: { type: string } });
const IPHONE = !!nav && (/iPhone|iPad|iPod/.test(nav.userAgent) || (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1));
const canLive = typeof AudioContext !== 'undefined' && (!IPHONE || !!nav?.audioSession);
let ctx: AudioContext | null = null;
let live: { src: AudioBufferSourceNode; gain: GainNode } | null = null;
/** Sound is wanted: something has been said since the app was last muted. */
let wanted = false;
/** How long a tap's sound waits for the phone to start live sound before the audio element plays it instead. */
const LIVE_WAIT_MS = 400;
/** Live sound didn't start last time: don't wait for it again unless it's running. */
let stuck = false;
/** Paused by `restAudio`. The context itself still says 'running' until its pause goes through. */
let resting = false;
/** With nothing said for this long, the phone's sound is let go of, so other apps can have it back. */
const IDLE_MS = 20_000;
let idle: ReturnType<typeof setTimeout> | undefined;
/** A lesson or the tour is on screen: a sound may be due at any tap, so a quiet spell doesn't let go. */
let held = false;

function session(type: 'playback' | 'auto') {
  try {
    if (nav?.audioSession && nav.audioSession.type !== type) nav.audioSession.type = type;
  } catch {
    /* ignore */
  }
}

/** Starts live sound again if the phone or `restAudio` paused it. On every press and typed letter, so it's running by the time a tap needs it. */
export function wakeAudio(muted = false) {
  if (!ctx || !wanted || muted || (ctx.state === 'running' && !resting)) return;
  resting = false;
  restLater(0); // a press that says nothing mustn't keep it either (Codex, PR 58)
  session('playback');
  ctx.resume().catch(() => undefined);
}

/**
 * Lets go of the phone's sound: when the app leaves the screen, when it's muted, and after a quiet spell outside lessons. A page still holding it is
 * shown on the iPhone's lock screen as a music player (Joe, 2026-12-21 and 22); one that has paused its own isn't.
 */
export function restAudio(muted = false) {
  stopSpeaking();
  if (muted) wanted = false;
  letGo();
}

/** Lets go once the sound now playing (`secs` long) has ended and nothing else has been said for a while. */
function restLater(secs: number) {
  clearTimeout(idle);
  if (!held) idle = setTimeout(letGo, secs * 1000 + IDLE_MS);
}

/**
 * Keeps sound ready while a lesson or the tour is on screen. Waking the phone's sound takes a moment, so after
 * 20 quiet seconds on a question its da-ding came late (Joe, 2026-12-23), worst when typing: the phone's
 * keyboard gives no press to wake it on.
 */
export function holdAudio(on: boolean) {
  held = on;
  if (ctx && !resting) restLater(0);
}

function letGo() {
  clearTimeout(idle);
  resting = true;
  ctx?.suspend().catch(() => undefined);
  session('auto');
}

function context(): AudioContext {
  wanted = true;
  if (!ctx) session('playback');
  return (ctx ??= new AudioContext({ latencyHint: 'interactive' }));
}

/** Starts live sound up ahead of the first thing to say. From a tap, which phones need. */
export function readyAudio() {
  if (!canLive) return;
  try {
    context();
    wakeAudio();
  } catch {
    /* ignore */
  }
}

/** Plays the clips live, from this very tap. False if it can't: not decoded yet, or no live sound here. */
function playLive(ws: string[], slow: boolean, instead: () => void): boolean {
  const j = canLive ? joined(ws, slow) : null;
  if (!j) return false;
  try {
    const c = context();
    const sure = c.state === 'running' && !resting;
    wakeAudio();
    if (sure) stuck = false;
    else if (stuck && c.state !== 'running') return false;
    const buf = c.createBuffer(1, j.data.length, j.rate);
    buf.copyToChannel(j.data, 0);
    const src = c.createBufferSource();
    const gain = c.createGain();
    src.buffer = buf;
    src.connect(gain).connect(c.destination);
    src.start();
    live = { src, gain };
    const mine = turn;
    restLater(buf.duration);
    if (!sure)
      setTimeout(() => {
        if (mine !== turn || c.state === 'running') return;
        stuck = true;
        stopLive();
        instead();
      }, LIVE_WAIT_MS);
    return true;
  } catch {
    stopLive();
    return false;
  }
}

function stopLive() {
  if (!live) return;
  const { src, gain } = live;
  live = null;
  try {
    // A 10 ms fade, so cutting a word off doesn't click.
    const now = ctx!.currentTime;
    gain.gain.setValueAtTime(1, now);
    gain.gain.linearRampToValueAtTime(0, now + 0.01);
    src.stop(now + 0.01);
  } catch {
    /* ignore */
  }
}

function play(t: string, ws: string[], slow: boolean, chain = false) {
  // One element, reused: iOS lets it keep playing the next clip once a tap has started it.
  el ??= new Audio();
  const a = el;
  const wav = (ws.length > 1 || slow) && !chain && !badJoin ? sentenceUrl(ws, slow) : null;
  // Not decoded yet: the element itself slows the recordings down, which keeps the voice as it is too. A new clip
  // goes back to the default rate, so that's the one to set.
  a.defaultPlaybackRate = a.playbackRate = slow && !wav ? 1 / SLOW : 1;
  queue = wav ? [] : ws.slice(1);
  const mine = turn;
  a.onended = () => {
    const n = queue.shift();
    if (!n || mine !== turn) {
      if (!n && mine === turn) release(a);
      return;
    }
    // A later clip that fails: the device voice says the rest, so the sentence isn't cut short (Codex, PR 34).
    const rest = [n, ...queue].join(' ');
    const fail = (e?: unknown) => {
      blocked(e);
      if (mine !== turn) return;
      queue = [];
      tts(rest, slow);
    };
    a.src = url(n);
    try {
      a.play()?.catch(fail);
    } catch {
      fail();
    }
  };
  a.src = wav ?? url(ws[0]);
  // Not loaded or blocked: say it with the device's voice instead, unless something newer has started.
  const failed = (e: unknown) => {
    if (mine !== turn) return;
    // Only the chime didn't load: the word still plays from its own recording.
    if (ws.length > 1 && (CHIMES as readonly string[]).includes(ws[0]) && (e as { name?: string } | undefined)?.name !== 'NotAllowedError') play(t, ws.slice(1), slow, chain);
    else tts(t, slow);
  };
  try {
    const pr = a.play();
    if (pr)
      pr.then(
        () => {
          unlocked = true;
          // Stopped while it was still starting, with nothing said since: a slow phone could start it after the
          // stop, over the next question (Joe, 2026-12-22).
          if (mine !== turn && !a.src) a.pause();
        },
        (e: unknown) => {
          blocked(e);
          // A joined clip this device won't play (not a refusal to play at all): the words one by one instead.
          if (wav && mine === turn && (e as { name?: string } | undefined)?.name !== 'NotAllowedError') {
            badJoin = true;
            play(t, ws, slow, true);
          } else failed(e);
        },
      );
    else unlocked = true;
  } catch (e) {
    failed(e);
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

/**
 * Reads a text out, after a chime if one is given; with no text, the chime plays alone. The chime is joined to
 * the words and played the same way, so the mute button, the iPhone's silent switch and Now Playing all treat
 * it as they do a word (Joe, 2026-12-22). slow: the tortoise button on listening questions.
 */
export function say(t: string, mute: boolean, chime?: Chime, slow = false) {
  if (mute) return;
  stopSpeaking();
  const mine = ++turn;
  const words = hasAudio ? clipsFor(t) : null;
  // A text only the device's voice can read goes without the chime: that voice has to start from the tap.
  const ws = chime && hasAudio && (words || !t) ? [chime, ...(words ?? [])] : words;
  const go = () => {
    if (mine !== turn) return; // something newer was said, or it was stopped
    if (ws) play(t, ws, slow);
    else tts(t, slow);
  };
  if (ws && playLive(ws, slow, go)) return;
  // Only recordings wait: the device voice must start from the tap on iPhones, and a played clip doesn't allow it.
  if (ws && unlocked) afterPaint(go);
  else go();
}

/**
 * Lets go of the finished clip. An audio element that still holds its clip stays in the iPhone's Now Playing
 * (lock screen and Control Centre) as if it were music, with a play button (Joe, 2026-12-21: "playing as
 * music"). Emptying it takes it out. The element itself is kept, so iOS still lets it play from later taps.
 */
function release(a: HTMLAudioElement) {
  try {
    a.removeAttribute('src');
    a.load();
  } catch {
    /* ignore */
  }
}

export function stopSpeaking() {
  turn++;
  SS?.cancel();
  queue = [];
  stopLive();
  if (!el) return;
  try {
    el.pause();
  } catch {
    /* ignore */
  }
  release(el);
}
