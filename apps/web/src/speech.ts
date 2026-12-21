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
    if (ws) play(t, ws);
    else tts(t);
  };
  // Only recordings wait: the device voice must start from the tap on iPhones, and a played clip doesn't allow it.
  if (ws && unlocked) afterPaint(go);
  else go();
}

export function stopSpeaking() {
  turn++;
  SS?.cancel();
  queue = [];
  try {
    el?.pause();
  } catch {
    /* ignore */
  }
}
