/**
 * How much of the app a phone's keyboard leaves in view (--kbh, in px from the app's top), so a typing question's
 * picture can fill it (Joe, 2026-12-24: "Images a bit small?", with a big gap above the keyboard).
 *
 * No browser says how big its keyboard will be, only what's left once it's up (visualViewport). That already leaves
 * out the bar iPhones float above their keyboard (^ v ✓): on Joe's iPhone it ends where the bar starts. So nothing
 * more is taken off for it.
 *
 * What was left is remembered, for this size of page: the next question is laid out right as it opens, not once the
 * keyboard has slid up.
 */
export const KB_KEY = 'toki-pona-keyboard';
/** Anything smaller that covers the page isn't a keyboard: a browser's toolbar, or an iPad's bar with a real keyboard. */
const LEAST = 100;
/**
 * With this much in view, a question's usual layout fits. The tallest takes 716: a collage in an app 560 wide, once the
 * labels are learned and with a review word's tag (code review).
 */
const PLENTY = 730;
/** What a keyboard usually leaves of the page, until it has been seen once: less with the phone on its side. */
const guess = ({ w, h }: { w: number; h: number }) => Math.round(h * (w > h ? 0.42 : 0.55));
/** The keyboard slides in: its size counts once it has stopped changing for this long. */
export const STILL_MS = 120;
/** With nothing up by now, there's no keyboard on screen (a real one is connected). */
export const NONE_MS = 1000;

const page = () => ({ w: document.documentElement.clientWidth, h: document.documentElement.clientHeight });

/** The sizes kept: px by page, the latest last. */
function kept(): [string, number][] {
  try {
    const all: unknown = JSON.parse(localStorage.getItem(KB_KEY) ?? '[]');
    return Array.isArray(all) ? all.filter((x) => Array.isArray(x) && typeof x[0] === 'string' && x[1] > 0) : [];
  } catch {
    return []; // storage blocked, or not ours: a guess, then the real size
  }
}
const remembered = (key: string) => kept().find(([k]) => k === key)?.[1] ?? null;

function remember(key: string, px: number) {
  if (remembered(key) === px) return;
  try {
    // Upright, on its side, split screen: a few is plenty.
    localStorage.setItem(KB_KEY, JSON.stringify([...kept().filter(([k]) => k !== key), [key, px]].slice(-6)));
  } catch {
    /* storage blocked: guessed again next time */
  }
}

/**
 * Keeps --kbh on the app right. `typing`: the answer box is in use. `unscroll`: puts the page back at its top, so any
 * pan iOS made to show the box doesn't count as room. `lay`: fits the question to --kbh, or lays it out as usual;
 * `came`: a keyboard has been up over this question.
 *
 * With no keyboard on screen the usual layout is right (fitted, the box would be at the very bottom of the page), unless
 * the page is short: split screen, say, or a browser that makes the page itself shorter for its keyboard. So those two
 * needn't be told apart (code review).
 */
export function keyboardRoom(app: HTMLElement, { typing, unscroll, lay }: { typing: () => boolean; unscroll: () => void; lay: (fitted: boolean, came: boolean) => void }) {
  /** The page as this question opened. */
  let at = page();
  /** This question's room has been measured: a keyboard came, or none did. */
  let measured = false;
  /** Questions in a row that no keyboard came for. One may just be slow; after two, there isn't one. */
  let missed = 0;
  /** One has been up over this question. */
  let came = false;
  /** What was in view when a question was last fitted. */
  let fitted: string | null = null;
  /** What was in view when a keyboard was last up. */
  let over: string | null = null;
  let last: number | null = null;
  let still: ReturnType<typeof setTimeout> | undefined;
  let none: ReturnType<typeof setTimeout> | undefined;

  const touch = () => navigator.maxTouchPoints > 0;
  const seen = () => {
    const vv = window.visualViewport;
    const { w, h } = page();
    const now = vv ? vv.height * (vv.scale || 1) : h;
    const full = at.w === w ? Math.max(at.h, h) : h;
    // `own`: the page itself is shorter than when the question opened.
    return { now, keyboard: touch() && full - now > LEAST, own: h < full, key: `${w}x${full}`, view: `${w}x${h}x${now}` };
  };
  const show = (px: number) => {
    if (px !== last) app.style.setProperty('--kbh', `${(last = px)}px`);
  };
  const fit = () => {
    unscroll();
    const { now, keyboard, own, key, view } = seen();
    // In a big window the app ends before the page does.
    const px = Math.min(Math.round(now - Math.max(0, app.getBoundingClientRect().top)), app.offsetHeight || Infinity);
    // A window made shorter still has its usual layout while that fits.
    const on = px < PLENTY || (keyboard && !own);
    // A page that gets shorter later in a question is split screen, not the size of a keyboard.
    if (on && keyboard && !(own && measured)) remember(key, px);
    if (keyboard) over = view;
    came ||= view === over;
    if (on) show(px);
    fitted = on ? view : null;
    lay(on, came);
  };
  const measure = (late: boolean) => {
    if (!typing() || !window.visualViewport) return;
    const { keyboard, view } = seen();
    if (!keyboard && !late && !measured) return; // still on its way up
    fit();
    if (keyboard) missed = 0;
    // Not when the page looks just as it did with one up, which a browser that shortens the page for it can't tell us.
    else if (!measured && view !== over) missed++;
    measured = true;
  };

  return {
    /** The answer box has just been given the focus: lay the question out for the keyboard that's about to open. */
    opening() {
      at = page();
      measured = came = false;
      const { key, view } = seen();
      if (!touch() || missed > 1) fit();
      else {
        // No guess while the last one hasn't gone: ? gives the box the focus back, and → can be quicker than the keyboard.
        const px = remembered(key) ?? (view === fitted ? null : guess(at));
        if (px) show(px);
        lay(true, came);
      }
      clearTimeout(none);
      none = setTimeout(() => measure(true), NONE_MS);
    },
    /** What's in view has changed size. */
    changed() {
      clearTimeout(still);
      still = setTimeout(() => measure(false), STILL_MS);
    },
    stop() {
      clearTimeout(still);
      clearTimeout(none);
    },
  };
}
