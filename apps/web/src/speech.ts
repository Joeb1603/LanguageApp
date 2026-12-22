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

/** The right-answer da-ding (public/audio/bell.mp3): played as the first clip, so the word follows it, never under it. */
const BELL = 'bell';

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
let decoding: Promise<void> | null = null;
/** Silence kept before and after each word inside a sentence: words follow on as in speech (the files keep a little more). */
const LEAD = 0.01;
const TAIL = 0.03;
const FADE = 0.005;

/** The word's samples and where its sound starts and ends (above -40 dB, in 10 ms windows). */
function edges(buf: AudioBuffer): Clip {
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
  return { data: d, rate, from: Math.max(0, first - Math.round(LEAD * rate)), to: Math.min(d.length, last + Math.round(TAIL * rate)) };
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
    [...RECORDED, BELL].map((w) =>
      fetch(url(w))
        .then((r) => {
          if (!r.ok) throw new Error(`${w}: ${r.status}`);
          return r.arrayBuffer();
        })
        .then((b) => new Promise<AudioBuffer>((ok, no) => c.decodeAudioData(b, ok, no)))
        .then((b) => void decoded.set(w, edges(b)))
        .catch(() => undefined), // that word's sentences use the chain instead
    ),
  ).then(() => {
    // Words that failed (offline before the app was cached) are tried again on the next sentence.
    if (decoded.size < RECORDED.size + 1) decoding = null;
  });
  return decoding;
}
if (typeof window !== 'undefined' && OAC) setTimeout(() => void prepareClips(), 1500);

/** A sentence's words joined into one 16-bit WAV, each starting as the one before ends; null until they're all decoded. */
export function joinedWav(ws: string[]): Blob | null {
  const cs = ws.map((w) => decoded.get(w));
  if (cs.some((x) => !x) || typeof Blob === 'undefined') {
    void prepareClips();
    return null;
  }
  const clips = cs as Clip[];
  const rate = clips[0].rate;
  if (clips.some((x) => x.rate !== rate)) return null;
  const n = clips.reduce((t, x) => t + x.to - x.from, 0);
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
  const fade = Math.round(FADE * rate);
  let at = 44;
  for (const x of clips) {
    const len = x.to - x.from;
    for (let i = 0; i < len; i++) {
      // A 5 ms fade in and out, so the joins never click.
      const g = Math.min(1, i / fade, (len - 1 - i) / fade);
      const v = Math.max(-1, Math.min(1, x.data[x.from + i] * g));
      out.setInt16(at, v * 0x7fff, true);
      at += 2;
    }
  }
  return new Blob([out.buffer], { type: 'audio/wav' });
}

let joinedUrl: { key: string; url: string } | null = null;
/** Set once a joined clip fails to play: this device gets the clip chain from then on. */
let badJoin = false;
function sentenceUrl(ws: string[]): string | null {
  const key = ws.join(' ');
  if (joinedUrl?.key === key) return joinedUrl.url;
  const b = typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function' ? joinedWav(ws) : null;
  if (!b) return null;
  if (joinedUrl) URL.revokeObjectURL(joinedUrl.url);
  joinedUrl = { key, url: URL.createObjectURL(b) };
  return joinedUrl.url;
}

function play(t: string, ws: string[], chain = false) {
  // One element, reused: iOS lets it keep playing the next clip once a tap has started it.
  el ??= new Audio();
  const a = el;
  const joined = ws.length > 1 && !chain && !badJoin ? sentenceUrl(ws) : null;
  queue = joined ? [] : ws.slice(1);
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
      tts(rest);
    };
    a.src = url(n);
    try {
      a.play()?.catch(fail);
    } catch {
      fail();
    }
  };
  a.src = joined ?? url(ws[0]);
  // Not loaded or blocked: say it with the device's voice instead, unless something newer has started.
  const failed = (e: unknown) => {
    if (mine !== turn) return;
    // Only the bell didn't load: the word still plays from its own recording.
    if (ws[0] === BELL && (e as { name?: string } | undefined)?.name !== 'NotAllowedError') play(t, ws.slice(1), chain);
    else tts(t);
  };
  try {
    const pr = a.play();
    if (pr)
      pr.then(
        () => (unlocked = true),
        (e: unknown) => {
          blocked(e);
          // A joined clip this device won't play (not a refusal to play at all): the words one by one instead.
          if (joined && mine === turn && (e as { name?: string } | undefined)?.name !== 'NotAllowedError') {
            badJoin = true;
            play(t, ws, true);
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
 * Reads a text out, after the da-ding if `bell` (a right answer). The bell
 * goes through the same element and joined clip as the words, so the mute button, the iPhone's silent switch and
 * Now Playing all treat it as they do a word (Joe, 2026-12-22).
 */
export function say(t: string, mute: boolean, bell = false) {
  if (mute) return;
  stopSpeaking();
  const mine = ++turn;
  const words = hasAudio ? clipsFor(t) : null;
  // A text only the device's voice can read goes without the bell: that voice has to start from the tap.
  const ws = bell && words ? [BELL, ...words] : words;
  const go = () => {
    if (mine !== turn) return; // something newer was said, or it was stopped
    if (ws) play(t, ws);
    else tts(t);
  };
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
  if (!el) return;
  try {
    el.pause();
  } catch {
    /* ignore */
  }
  release(el);
}
