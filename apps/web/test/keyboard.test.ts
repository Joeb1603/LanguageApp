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
  const lay = (on: boolean) => (laid = on);
  const size = (w: number, h: number) => {
    Object.defineProperty(document.documentElement, 'clientWidth', { configurable: true, value: w });
    Object.defineProperty(document.documentElement, 'clientHeight', { configurable: true, value: h });
    inView = h;
  };
  /** Another question, with a box of its own. */
  const open = () => room.opening((box = new EventTarget()));
  let box: EventTarget;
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
    open();
    slide(475);
    vi.advanceTimersByTime(STILL_MS);
    expect(kbh()).toBe('475px');
  });

  it('is measured from the top of the app', () => {
    top = still = 160; // an iPad: the app is in the middle of the page
    size(820, 1180);
    open();
    top = 100; // iOS pans the page to show the box (code review, 2026-12-24)
    slide(780);
    vi.advanceTimersByTime(STILL_MS);
    expect(kbh()).toBe('620px');
  });

  it("doesn't move the picture as the keyboard slides up, once it has been seen", () => {
    open();
    slide(475);
    vi.advanceTimersByTime(NONE_MS);
    slide(853); // answered: the keyboard goes
    vi.advanceTimersByTime(STILL_MS);
    const set = vi.spyOn(app.style, 'setProperty');
    open();
    expect(kbh()).toBe('475px'); // right from the start
    expect(laid).toBe(true);
    slide(475);
    vi.advanceTimersByTime(NONE_MS);
    expect(set).not.toHaveBeenCalled();
    expect(laid).toBe(true);
  });

  it('is remembered the next time the app opens, for that size of page only', () => {
    open();
    slide(475);
    vi.advanceTimersByTime(STILL_MS);
    const again = keyboardRoom(app, { typing: () => true, unscroll: () => {}, lay });
    again.opening(new EventTarget());
    expect(kbh()).toBe('475px');
    size(420, 707); // the same phone, in a browser page
    again.opening(new EventTarget());
    expect(kbh()).not.toBe('475px');
    again.stop();
  });

  it('starts from a guess on the first question ever, never the whole page', () => {
    open();
    expect(parseInt(kbh(), 10)).toBeGreaterThan(853 * 0.4);
    expect(parseInt(kbh(), 10)).toBeLessThan(853 * 0.65);
    expect(laid).toBe(true);
    touch(0); // a computer: no keyboard to come
    open();
    expect(laid).toBe(false);
  });

  it('follows a keyboard that changes size, like the emoji one', () => {
    open();
    slide(475);
    vi.advanceTimersByTime(STILL_MS);
    slide(435);
    vi.advanceTimersByTime(STILL_MS);
    expect(kbh()).toBe('435px');
  });

  // Code review, 2026-12-24: filling the whole page put the box at the very bottom of it, far below the picture.
  it('goes back to the usual layout with no keyboard on screen, or one put away with the box still in use', () => {
    open();
    vi.advanceTimersByTime(NONE_MS); // a real keyboard is connected
    expect(laid).toBe(false);
    open();
    slide(475);
    vi.advanceTimersByTime(STILL_MS);
    expect([laid, kbh()]).toEqual([true, '475px']);
    slide(853); // Android's back button
    vi.advanceTimersByTime(STILL_MS);
    expect(laid).toBe(false);
    slide(475); // the box is tapped again
    vi.advanceTimersByTime(STILL_MS);
    expect([laid, kbh()]).toEqual([true, '475px']);
    expect(localStorage.getItem(KB_KEY)).toBe('420x853:475');
  });

  // Code review, 2026-12-24: one slow keyboard made the next question open as if there was none.
  it('is still expected after a question it was slow for, but not after two in a row without one', () => {
    open();
    slide(475);
    vi.advanceTimersByTime(NONE_MS);
    slide(853);
    open();
    vi.advanceTimersByTime(NONE_MS); // nothing came
    expect(laid).toBe(false);
    open();
    expect([laid, kbh()]).toEqual([true, '475px']);
    vi.advanceTimersByTime(NONE_MS);
    open();
    expect(laid).toBe(false); // a real keyboard is connected
    slide(475); // and taken away again
    vi.advanceTimersByTime(NONE_MS);
    slide(853);
    open();
    expect([laid, kbh()]).toEqual([true, '475px']);
  });

  // Code review, 2026-12-24: a page made shorter was taken for one with a keyboard up, until the app was reloaded.
  it("isn't mistaken for a page made shorter, like split screen", () => {
    open();
    slide(475);
    vi.advanceTimersByTime(NONE_MS);
    slide(853);
    localStorage.clear();
    size(420, 420);
    open();
    vi.advanceTimersByTime(NONE_MS);
    expect(laid).toBe(false);
    expect(localStorage.getItem(KB_KEY)).toBe(null);
  });

  it('is measured where the browser makes the page itself shorter for its keyboard', () => {
    open();
    size(420, 475);
    room.changed();
    vi.advanceTimersByTime(STILL_MS);
    expect([laid, kbh()]).toEqual([true, '475px']);
    // Code review, 2026-12-24: ? gives the box the focus again, and the short page was taken for the whole one.
    room.opening(box);
    expect([laid, kbh()]).toEqual([true, '475px']);
    vi.advanceTimersByTime(NONE_MS);
    expect([laid, kbh()]).toEqual([true, '475px']);
    size(420, 853);
    open();
    expect(kbh()).toBe('475px');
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
    open();
    slide(475);
    vi.advanceTimersByTime(STILL_MS);
    expect(kbh()).toBe('475px');
    vi.restoreAllMocks();
  });
});
