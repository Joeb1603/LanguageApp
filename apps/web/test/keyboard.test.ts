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
  const size = (w: number, h: number) => {
    Object.defineProperty(document.documentElement, 'clientWidth', { configurable: true, value: w });
    Object.defineProperty(document.documentElement, 'clientHeight', { configurable: true, value: h });
    inView = h;
  };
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
    room = keyboardRoom(app, () => typing, () => (top = Math.max(top, still)));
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
    slide(475);
    vi.advanceTimersByTime(NONE_MS);
    expect(set).toHaveBeenCalledTimes(1);
  });

  it('is remembered the next time the app opens, for that size of page only', () => {
    room.opening();
    slide(475);
    vi.advanceTimersByTime(STILL_MS);
    const again = keyboardRoom(app, () => true, () => {});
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
    touch(0); // a computer: no keyboard to come
    room.opening();
    expect(kbh()).toBe('853px');
  });

  it('follows a keyboard that changes size, like the emoji one', () => {
    room.opening();
    slide(475);
    vi.advanceTimersByTime(STILL_MS);
    slide(435);
    vi.advanceTimersByTime(STILL_MS);
    expect(kbh()).toBe('435px');
  });

  it('is the whole page with a real keyboard connected, or one put away with the box still in use', () => {
    room.opening();
    vi.advanceTimersByTime(NONE_MS);
    expect(kbh()).toBe('853px');
    room.opening();
    slide(475);
    vi.advanceTimersByTime(STILL_MS);
    expect(kbh()).toBe('475px');
    slide(853);
    vi.advanceTimersByTime(STILL_MS);
    expect(kbh()).toBe('853px');
    expect(localStorage.getItem(KB_KEY)).toBe('420x853:475'); // the next question expects the keyboard again
  });

  // Code review, 2026-12-24: one slow keyboard made the next question open as if there was none.
  it('is still expected after a question it was slow for, but not after two in a row without one', () => {
    room.opening();
    slide(475);
    vi.advanceTimersByTime(NONE_MS);
    slide(853);
    room.opening();
    vi.advanceTimersByTime(NONE_MS); // nothing came
    expect(kbh()).toBe('853px');
    room.opening();
    expect(kbh()).toBe('475px');
    vi.advanceTimersByTime(NONE_MS);
    room.opening();
    expect(kbh()).toBe('853px'); // a real keyboard is connected
    slide(475); // and taken away again
    vi.advanceTimersByTime(NONE_MS);
    slide(853);
    room.opening();
    expect(kbh()).toBe('475px');
  });

  // Code review, 2026-12-24: it kept the height of the page as it was a second after the question opened.
  it('follows the page when it changes with no keyboard on screen', () => {
    size(812, 375);
    room.opening();
    vi.advanceTimersByTime(NONE_MS);
    expect(kbh()).toBe('375px');
    size(375, 753); // the phone is turned upright
    room.changed();
    vi.advanceTimersByTime(STILL_MS);
    expect(kbh()).toBe('753px');
  });

  it('is left alone when nothing is being typed', () => {
    typing = false;
    slide(475);
    vi.advanceTimersByTime(NONE_MS);
    expect(kbh()).toBe('');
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
});
