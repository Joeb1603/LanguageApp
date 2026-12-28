/**
 * Swiping sideways through a word's pictures with a thumb (Joe, 2026-12-27: "you don't get high enough for a 'clean'
 * swipe"). A thumb starts low, moves in an arc and flicks, so a swipe can start anywhere on the screen, not only on the
 * pictures, needn't be level, and a short quick one counts. Taps and scrolling keep working as they did.
 *
 * Touch events, not pointer events: the browser ends a pointer as soon as it takes a slanted swipe for scrolling.
 */

/** Less than this is still a tap. */
export const SLOP = 10;
/** On something to tap, a tap may slide a little and keep its click, so a swipe has to go further. */
export const BUTTON_SLOP = 30;
/** Let go this far along, it's a swipe however slow it was. */
export const FAR = 24;
/** Let go while moving at least this fast (px a ms), it's a swipe however short it was. */
const FLICK = 0.2;
/** How much of the way must be sideways: 0.45 is up to about 65° off level. On a page that scrolls, about 50°. */
const LEVEL = 0.45;
const LEVEL_SCROLLS = 0.8;

export interface Swipe {
  /** Whether a swipe may start here. */
  from: (target: Element) => boolean;
  start: () => void;
  /** How far the picture should have moved. */
  drag: (d: number) => void;
  /** Let go. by: 1 for the next picture, -1 for the one before, 0 to stay. */
  end: (by: -1 | 0 | 1) => void;
}

/** Whether anything from here up to the zone can be scrolled up and down. */
function scrolls(el: Element | null, zone: Element): boolean {
  for (; el; el = el === zone ? null : el.parentElement)
    if (el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(el).overflowY)) return true;
  return false;
}

/** Listens for swipes that start anywhere in `zone`. Returns what stops it. */
export function onSwipe(zone: HTMLElement, on: Swipe): () => void {
  let at: { id: number; x: number; y: number; slop: number; level: number; stop: boolean } | null = null;
  /** Where the swipe was taken up, so the picture moves off from its place without a jump. */
  let took: number | null = null;
  let trail: { x: number; t: number }[] = [];

  /** What the finger came down on. Once that's taken off the page (an answered question's box and buttons), the rest of
   * its touches no longer reach the zone, and the picture would stay where it was pulled to: so they're heard there too. */
  let held: Element | null = null;
  const off = (f: (e: TouchEvent) => void) => (e: Event) => {
    if (!zone.contains(e.target as Element)) f(e as TouchEvent);
  };
  const [goOff, upOff, lostOff] = [off((e) => go(e)), off((e) => up(e)), off(() => lost())];
  const hold = (el: Element | null) => {
    held?.removeEventListener('touchmove', goOff);
    held?.removeEventListener('touchend', upOff);
    held?.removeEventListener('touchcancel', lostOff);
    held = el;
    el?.addEventListener('touchmove', goOff, { passive: false });
    el?.addEventListener('touchend', upOff, { passive: false });
    el?.addEventListener('touchcancel', lostOff);
  };

  const drop = (by: -1 | 0 | 1) => {
    const was = took !== null;
    at = took = null;
    if (was) on.end(by);
  };
  const down = (e: TouchEvent) => {
    // A second finger: not a swipe.
    if (e.touches.length > 1) return drop(0);
    const el = e.target as Element;
    const box = el.closest('input');
    at = null;
    // In a box with something in it, a sideways finger moves the cursor.
    if (box?.value || !on.from(el)) return;
    const t = e.changedTouches[0];
    const stop = scrolls(el, zone);
    at = { id: t.identifier, x: t.clientX, y: t.clientY, slop: el.closest('button, [data-h], input') ? BUTTON_SLOP : SLOP, level: stop ? LEVEL_SCROLLS : LEVEL, stop };
    trail = [{ x: t.clientX, t: e.timeStamp }];
    hold(el);
  };
  const go = (e: TouchEvent) => {
    const t = at && [...e.changedTouches].find((x) => x.identifier === at!.id);
    if (!at || !t) return;
    const dx = t.clientX - at.x;
    const dy = t.clientY - at.y;
    trail = [...trail.filter((p) => e.timeStamp - p.t < 100), { x: t.clientX, t: e.timeStamp }];
    if (took === null) {
      if (Math.hypot(dx, dy) < SLOP) return;
      const across = Math.abs(dx) >= Math.abs(dy) * at.level;
      // The page is being scrolled: it's not a swipe any more, wherever it goes.
      if (!across && at.stop) return void (at = null);
      if (!across || Math.abs(dx) < at.slop) {
        // An arc that starts upwards: nothing here scrolls, so keep the browser from taking it.
        if (at.slop === SLOP && !at.stop && e.cancelable) e.preventDefault();
        return;
      }
      took = dx;
      // App.tsx: holding a button for its hint ends here.
      (e.target as Element).dispatchEvent(new Event('swipestart', { bubbles: true }));
      on.start();
    }
    if (e.cancelable) e.preventDefault();
    on.drag(dx - took);
  };
  const up = (e: TouchEvent) => {
    const t = at && [...e.changedTouches].find((x) => x.identifier === at!.id);
    if (!at || !t) return;
    if (took === null) return void (at = null);
    const out = Math.sign(took);
    // The end of a swipe is never a tap on what it started on.
    if (e.cancelable) e.preventDefault();
    const dx = t.clientX - at.x;
    const first = trail.find((p) => e.timeStamp - p.t < 100);
    const v = first ? (t.clientX - first.x) / Math.max(1, e.timeStamp - first.t) : 0;
    const fast = Math.abs(v) >= FLICK;
    const far = Math.abs(dx) >= FAR;
    // Flicked back the way it came, or back at its start: changed their mind. Only well past the start is it a swipe the other way.
    const back = (fast && v * dx < 0) || (dx * out <= 0 && !far);
    drop(!back && (far || fast) ? (dx < 0 ? 1 : -1) : 0);
  };
  const lost = () => drop(0);

  zone.addEventListener('touchstart', down, { passive: true });
  zone.addEventListener('touchmove', go, { passive: false });
  zone.addEventListener('touchend', up, { passive: false });
  zone.addEventListener('touchcancel', lost);
  return () => {
    zone.removeEventListener('touchstart', down);
    hold(null);
    zone.removeEventListener('touchmove', go);
    zone.removeEventListener('touchend', up);
    zone.removeEventListener('touchcancel', lost);
  };
}
