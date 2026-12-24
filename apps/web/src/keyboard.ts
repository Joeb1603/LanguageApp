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
/** What a keyboard usually leaves of the page, until it has been seen once: less with the phone on its side. */
const guess = ({ w, h }: { w: number; h: number }) => Math.round(h * (w > h ? 0.42 : 0.55));
/** The keyboard slides in: its size counts once it has stopped changing for this long. */
export const STILL_MS = 120;
/** With nothing up by now, there's no keyboard on screen (a real one is connected). */
export const NONE_MS = 1000;

const page = () => ({ w: document.documentElement.clientWidth, h: document.documentElement.clientHeight });

function remembered(key: string): number | null {
  try {
    const [k, px] = (localStorage.getItem(KB_KEY) ?? '').split(':');
    return k === key && +px > 0 ? +px : null;
  } catch {
    return null; // storage blocked: a guess, then the real size
  }
}

function remember(key: string, px: number) {
  try {
    localStorage.setItem(KB_KEY, `${key}:${px}`);
  } catch {
    /* storage blocked: guessed again next time */
  }
}

/**
 * Keeps --kbh on the app right. `typing`: the answer box is in use. `unscroll`: puts the page back at its top, so any
 * pan iOS made to show the box doesn't count as room. `lay`: lays the question out for a keyboard, or as usual when
 * there's none on screen (then the box belongs under the picture, not at the bottom of the page: code review).
 */
export function keyboardRoom(app: HTMLElement, { typing, unscroll, lay }: { typing: () => boolean; unscroll: () => void; lay: (keyboard: boolean) => void }) {
  /** The page as it was when the box took the focus: some browsers make the page itself shorter for their keyboard. */
  let at = page();
  let box: EventTarget | null = null;
  let last: number | null = null;
  let wasUp = false;
  /** Questions in a row that no keyboard came for. One may just be slow; after two, there isn't one. */
  let missed = 0;
  let still: ReturnType<typeof setTimeout> | undefined;
  let none: ReturnType<typeof setTimeout> | undefined;

  const touch = () => navigator.maxTouchPoints > 0;
  /** How much of the page is in view, whether a keyboard is why it isn't all, and which size of page it is. */
  const seen = () => {
    const vv = window.visualViewport;
    const { w, h } = page();
    const now = vv ? vv.height * (vv.scale || 1) : h;
    const full = at.w === w ? Math.max(at.h, h) : h;
    return { now, up: touch() && full - now > LEAST, key: `${w}x${full}` };
  };
  const show = (px: number) => {
    if (px !== last) app.style.setProperty('--kbh', `${(last = px)}px`);
  };
  const measure = (late: boolean) => {
    if (!typing() || !window.visualViewport) return;
    const { now, up, key } = seen();
    if (up) {
      unscroll();
      const px = Math.round(now - Math.max(0, app.getBoundingClientRect().top));
      remember(key, px);
      show(px);
      lay(true);
      wasUp = true;
      missed = 0;
    } else if (late || wasUp) {
      // None came, or it was put away with the box still in use (Android's back button). Otherwise it's on its way.
      if (!wasUp) missed++;
      lay(false);
    }
  };

  return {
    /** The answer box has just been given the focus: lay the question out for the keyboard that's about to open. */
    opening(to: EventTarget) {
      // The same box again with the keyboard still up (? gives the focus back): the page is still the one it opened on.
      if (to !== box || !wasUp || !seen().up) {
        wasUp = false;
        at = page();
      }
      box = to;
      show(remembered(seen().key) ?? guess(at));
      lay(touch() && missed < 2);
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
