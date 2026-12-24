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
 * What a keyboard usually leaves of the page, until it has been seen once: less with the phone on its side, and all of
 * it where there's no touch screen, so no keyboard to come.
 */
const guess = ({ w, h }: { w: number; h: number }) => Math.round(h * (!navigator.maxTouchPoints ? 1 : w > h ? 0.42 : 0.55));
/** The keyboard slides in: its size counts once it has stopped changing for this long. */
export const STILL_MS = 120;
/** With nothing up by now, there's no keyboard on screen (a real one is connected). */
export const NONE_MS = 1000;

const page = () => ({ w: document.documentElement.clientWidth, h: document.documentElement.clientHeight });
const pageKey = () => `${page().w}x${page().h}`;

function remembered(): number | null {
  try {
    const [k, px] = (localStorage.getItem(KB_KEY) ?? '').split(':');
    return k === pageKey() && +px > 0 ? +px : null;
  } catch {
    return null; // storage blocked: a guess, then the real size
  }
}

function remember(px: number) {
  try {
    localStorage.setItem(KB_KEY, `${pageKey()}:${px}`);
  } catch {
    /* storage blocked: guessed again next time */
  }
}

/**
 * Keeps --kbh on the app right. `typing`: the answer box is in use. `unscroll`: puts the page back at its top, so any
 * pan iOS made to show the box doesn't count as room.
 */
export function keyboardRoom(app: HTMLElement, typing: () => boolean, unscroll: () => void) {
  // The tallest the page has been in view at each width, so a keyboard can be told from a page that's just short.
  const tallest = new Map<number, number>();
  let last: number | null = null;
  let wasUp = false;
  /** The question has been laid out with no keyboard, since none came. */
  let without = false;
  /** Questions in a row that no keyboard came for. One may just be slow; after two, there isn't one. */
  let missed = 0;
  let still: ReturnType<typeof setTimeout> | undefined;
  let none: ReturnType<typeof setTimeout> | undefined;

  const seen = () => {
    const vv = window.visualViewport;
    const { w, h } = page();
    const now = vv ? vv.height * (vv.scale || 1) : h;
    const most = Math.max(tallest.get(w) ?? 0, now, h);
    tallest.set(w, most);
    return { now, up: most - now > LEAST };
  };
  const room = (now: number) => Math.round(now - Math.max(0, app.getBoundingClientRect().top));
  const show = (px: number) => app.style.setProperty('--kbh', `${(last = px)}px`);
  const measure = (late: boolean) => {
    if (!typing() || !window.visualViewport) return;
    const { now, up } = seen();
    // Still on its way up. (Once it has been up, down again means put away, with the box still in use: Android's back button.)
    if (!up && !late && !wasUp && !without) return;
    unscroll();
    const px = room(now);
    // Only a keyboard's size is worth remembering, not that one was missing or put away.
    if (up) remember(px);
    if (up) missed = 0;
    else if (late && !wasUp) missed++;
    wasUp ||= up;
    without = !wasUp;
    if (px !== last) show(px);
  };

  return {
    /** The answer box has just been given the focus: lay the question out for the keyboard that's about to open. */
    opening() {
      wasUp = without = false;
      const { now } = seen();
      show(missed > 1 ? room(now) : (remembered() ?? guess(page())));
      clearTimeout(none);
      none = setTimeout(() => measure(true), NONE_MS);
    },
    /** What's in view has changed size. */
    changed() {
      seen();
      clearTimeout(still);
      still = setTimeout(() => measure(false), STILL_MS);
    },
    stop() {
      clearTimeout(still);
      clearTimeout(none);
    },
  };
}
