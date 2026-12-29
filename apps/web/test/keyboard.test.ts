// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { KB_KEY, NONE_MS, STILL_MS, keyboardRoom } from '../src/keyboard';

// Joe, 2026-12-24: "Images a bit small?", with a screenshot from an iPhone: the picture at its smallest, and a big gap
// between ? and ✓ and the keyboard. The numbers are that phone's: 420 wide, and its keyboard with its bar takes 378.
describe('the room a keyboard leaves', () => {
  let app: HTMLElement;
  let inView: number;
  let top = 0;
  /** Where the app's top is with the page not panned. */
  let still = 0;
  let room: ReturnType<typeof keyboardRoom>;
  let typing = true;
  /** Whether the question is laid out for a keyboard. */
  let laid = false;
  /** Whether one was up over this question. */
  let came = false;
  const lay = (on: boolean, c: boolean) => {
    laid = on;
    came = c;
  };
  const size = (w: number, h: number) => {
    Object.defineProperty(document.documentElement, 'clientWidth', { configurable: true, value: w });
    Object.defineProperty(document.documentElement, 'clientHeight', { configurable: true, value: h });
    inView = h;
  };
  const saved = () => JSON.parse(localStorage.getItem(KB_KEY) ?? '[]');
  const kbh = () => app.style.getPropertyValue('--kbh');
  /** The keyboard slides to where it leaves this much, a step at a time. */
  const slide = (to: number) => {
    const from = inView;
    for (let i = 1; i <= 5; i++) {
      inView = from + ((to - from) * i) / 5;
      room.changed();
      vi.advanceTimersByTime(40);
    }
  };

  const touch = (n: number) => Object.defineProperty(navigator, 'maxTouchPoints', { configurable: true, value: n });

  beforeEach(() => {
    vi.useFakeTimers();
    touch(5);
    localStorage.clear();
    app = document.createElement('div');
    app.getBoundingClientRect = () => ({ top }) as DOMRect;
    top = still = 0;
    typing = true;
    size(420, 853);
    vi.stubGlobal('visualViewport', {
      get height() {
        return inView;
      },
      scale: 1,
    });
    laid = false;
    room = keyboardRoom(app, { typing: () => typing, unscroll: () => (top = Math.max(top, still)), lay });
  });
  afterEach(() => {
    room.stop();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("is all that's in view, with nothing more taken off for the iPhone's bar", () => {
    room.opening();
    slide(475);
    vi.advanceTimersByTime(STILL_MS);
    expect(kbh()).toBe('475px');
  });

  it('is measured from the top of the app', () => {
    top = still = 160; // an iPad: the app is in the middle of the page
    size(820, 1180);
    room.opening();
    top = 100; // iOS pans the page to show the box (code review, 2026-12-24)
    slide(780);
    vi.advanceTimersByTime(STILL_MS);
    expect(kbh()).toBe('620px');
  });

  it("doesn't move the picture as the keyboard slides up, once it has been seen", () => {
    room.opening();
    slide(475);
    vi.advanceTimersByTime(NONE_MS);
    slide(853); // answered: the keyboard goes
    vi.advanceTimersByTime(STILL_MS);
    const set = vi.spyOn(app.style, 'setProperty');
    room.opening();
    expect(kbh()).toBe('475px'); // right from the start
    expect(laid).toBe(true);
    slide(475);
    vi.advanceTimersByTime(NONE_MS);
    expect(set).not.toHaveBeenCalled();
    expect(laid).toBe(true);
  });

  it('is remembered the next time the app opens, for that size of page only', () => {
    room.opening();
    slide(475);
    vi.advanceTimersByTime(STILL_MS);
    const again = keyboardRoom(app, { typing: () => true, unscroll: () => {}, lay });
    again.opening();
    expect(kbh()).toBe('475px');
    size(420, 707); // the same phone, in a browser page
    again.opening();
    expect(kbh()).not.toBe('475px');
    again.stop();
  });

  it('starts from a guess on the first question ever, never the whole page', () => {
    room.opening();
    expect(parseInt(kbh(), 10)).toBeGreaterThan(853 * 0.4);
    expect(parseInt(kbh(), 10)).toBeLessThan(853 * 0.65);
    expect(laid).toBe(true);
    touch(0); // a computer: no keyboard to come
    room.opening();
    expect(laid).toBe(false);
  });

  it("doesn't move anything when the next question opens before the keyboard has gone", () => {
    room.opening();
    slide(475);
    vi.advanceTimersByTime(NONE_MS);
    room.opening(); // a quick →
    const out: boolean[] = [];
    slide(853); // it goes, stays away a moment and comes back
    vi.advanceTimersByTime(STILL_MS);
    out.push(laid);
    slide(475);
    vi.advanceTimersByTime(STILL_MS);
    out.push(laid);
    expect(out).toEqual([true, true]);
    expect(kbh()).toBe('475px');
  });

  it('follows a keyboard that changes size, like the emoji one', () => {
    room.opening();
    slide(475);
    vi.advanceTimersByTime(STILL_MS);
    slide(435);
    vi.advanceTimersByTime(STILL_MS);
    expect(kbh()).toBe('435px');
  });

  // Code review, 2026-12-24: filling the whole page put the box at the very bottom of it, far below the picture.
  it('goes back to the usual layout with no keyboard on screen, or one put away with the box still in use', () => {
    room.opening();
    vi.advanceTimersByTime(NONE_MS); // a real keyboard is connected
    expect(laid).toBe(false);
    room.opening();
    slide(475);
    vi.advanceTimersByTime(STILL_MS);
    expect([laid, kbh()]).toEqual([true, '475px']);
    slide(853); // Android's back button
    vi.advanceTimersByTime(STILL_MS);
    expect(laid).toBe(false);
    slide(475); // the box is tapped again
    vi.advanceTimersByTime(STILL_MS);
    expect([laid, kbh()]).toEqual([true, '475px']);
    expect(saved()).toEqual([['420x853', 475]]);
  });

  // Code review, 2026-12-24: one slow keyboard made the next question open as if there was none.
  it('is still expected after a question it was slow for, but not after two in a row without one', () => {
    room.opening();
    slide(475);
    vi.advanceTimersByTime(NONE_MS);
    slide(853);
    room.opening();
    vi.advanceTimersByTime(NONE_MS); // nothing came
    expect(laid).toBe(false);
    room.opening();
    expect([laid, kbh()]).toEqual([true, '475px']);
    vi.advanceTimersByTime(NONE_MS);
    room.opening();
    expect(laid).toBe(false); // a real keyboard is connected
    slide(475); // and taken away again
    vi.advanceTimersByTime(NONE_MS);
    slide(853);
    room.opening();
    expect([laid, kbh()]).toEqual([true, '475px']);
  });

  // Code review, 2026-12-24: after split screen, the app went on thinking a keyboard was up.
  it('is a short page itself, like split screen, and forgotten once the page is whole again', () => {
    room.opening();
    slide(475);
    vi.advanceTimersByTime(NONE_MS);
    slide(853);
    vi.advanceTimersByTime(STILL_MS); // put away
    size(420, 420); // split screen, in the middle of a question
    room.changed();
    vi.advanceTimersByTime(STILL_MS);
    expect([laid, kbh()]).toEqual([true, '420px']);
    expect(saved()).toEqual([['420x853', 475]]); // not the keyboard's size (code review, 2026-12-24)
    room.opening();
    vi.advanceTimersByTime(NONE_MS);
    expect([laid, kbh()]).toEqual([true, '420px']);
    size(420, 853);
    room.changed();
    vi.advanceTimersByTime(STILL_MS);
    expect(laid).toBe(false);
  });

  // Code review, 2026-12-24: the next question was laid out for the whole short page, then jumped.
  it('is still expected on a short page after the keyboard was put away', () => {
    size(360, 560);
    room.opening();
    slide(300);
    vi.advanceTimersByTime(NONE_MS);
    slide(560);
    vi.advanceTimersByTime(STILL_MS);
    expect([laid, kbh()]).toEqual([true, '560px']);
    room.opening();
    expect([laid, kbh()]).toEqual([true, '300px']);
  });

  // Code review, 2026-12-24: only the last page's was kept, so turning the phone and back made the next question jump.
  it('is remembered for the phone upright and on its side', () => {
    const type = (w: number, h: number, left: number) => {
      size(w, h);
      room.opening();
      slide(left);
      vi.advanceTimersByTime(NONE_MS);
    };
    type(420, 853, 475);
    type(853, 420, 175);
    size(420, 853);
    room.opening();
    expect(kbh()).toBe('475px');
    size(853, 420);
    room.opening();
    expect(kbh()).toBe('175px');
    localStorage.setItem(KB_KEY, '{"not":"ours"}');
    size(420, 853);
    room.opening();
    expect(kbh()).toBe('469px'); // a guess
  });

  // Code review, 2026-12-24: each question opened small, for a keyboard that never came, then grew a second later.
  it('is not expected on a short page either, after two questions in a row without one', () => {
    size(375, 553);
    room.opening();
    slide(293);
    vi.advanceTimersByTime(NONE_MS);
    slide(498); // a real keyboard is connected, which leaves only its bar
    for (let i = 0; i < 2; i++) {
      room.opening();
      vi.advanceTimersByTime(NONE_MS);
    }
    room.opening();
    expect([laid, kbh()]).toEqual([true, '498px']);
  });

  // Code review, 2026-12-24: the box went to the bottom of the window, far below the picture.
  it("isn't a window made shorter with plenty of room left", () => {
    size(900, 1100);
    room.opening();
    size(900, 900);
    room.changed();
    vi.advanceTimersByTime(NONE_MS);
    expect(laid).toBe(false);
    expect(saved()).toEqual([]);
  });

  // Code review, 2026-12-24: jo's ? and ✓ were off the bottom.
  it('needs enough for the tallest question before the usual layout, in the app and not just the page', () => {
    touch(0);
    size(420, 610);
    room.opening();
    expect([laid, kbh()]).toEqual([true, '610px']);
    size(560, 716); // a review word, with its tag and every label learned
    room.opening();
    expect([laid, kbh()]).toEqual([true, '716px']);
    size(800, 700); // a computer: the app stops short of the window's edge
    top = still = 24;
    Object.defineProperty(app, 'offsetHeight', { configurable: true, value: 652 });
    room.opening();
    expect([laid, kbh()]).toEqual([true, '652px']);
    size(800, 800);
    Object.defineProperty(app, 'offsetHeight', { configurable: true, value: 752 });
    room.opening();
    expect(laid).toBe(false);
  });

  it('is measured where the browser makes the page itself shorter for its keyboard', () => {
    room.opening();
    size(420, 475);
    room.changed();
    vi.advanceTimersByTime(STILL_MS);
    expect([laid, kbh()]).toEqual([true, '475px']);
    // Code review, 2026-12-24: ? gives the box the focus again, and a quick → opens the next question before the
    // keyboard has gone. The short page was taken for the whole one.
    room.opening();
    expect([laid, kbh()]).toEqual([true, '475px']);
    vi.advanceTimersByTime(NONE_MS);
    expect([laid, kbh()]).toEqual([true, '475px']);
    // Nor did those two count as questions no keyboard came for (code review, 2026-12-24).
    room.opening();
    vi.advanceTimersByTime(NONE_MS);
    size(420, 853);
    room.opening();
    expect([laid, kbh()]).toEqual([true, '475px']);
  });

  it('is left alone when nothing is being typed', () => {
    typing = false;
    slide(475);
    vi.advanceTimersByTime(NONE_MS);
    expect([laid, kbh()]).toEqual([false, '']);
  });

  it('works with storage blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    room.opening();
    slide(475);
    vi.advanceTimersByTime(STILL_MS);
    expect(kbh()).toBe('475px');
    vi.restoreAllMocks();
  });

  // Joe, 2026-12-29, and Claude review: only a question that had a keyboard over it keeps its picture that size.
  it('says whether a keyboard was up when it lays a question out as usual', () => {
    room.opening();
    slide(475);
    vi.advanceTimersByTime(NONE_MS);
    slide(853); // put away, with the box still in use
    vi.advanceTimersByTime(STILL_MS);
    expect([laid, came]).toEqual([false, true]);
    room.opening();
    vi.advanceTimersByTime(NONE_MS); // a real keyboard
    expect([laid, came]).toEqual([false, false]);
  });
});
