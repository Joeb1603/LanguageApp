// @vitest-environment jsdom
// Joe, 2026-12-24: new lessons can land earlier on the path than where someone has got to.
import { cleanup, fireEvent, render } from '@testing-library/react';
import { PLACED, PATH_UNITS, UNITS, currentLesson, seeded, type ProgressEvent } from '@toki/core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/App';
import { Controller } from '../src/controller';
import { MemoryStorage } from '../src/storage/memory';
import { ProgressStore } from '../src/store';

const T = Date.UTC(2026, 11, 26);
const scrolled = vi.fn();
beforeEach(() => {
  localStorage.clear();
  scrolled.mockClear();
  Element.prototype.scrollTo = scrolled as never;
  window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener: () => {}, removeEventListener: () => {} })) as never;
});
afterEach(cleanup);

const pass = (unit: number, less: string[] = []): ProgressEvent => ({ type: 'unitPassed', t: T, unit, stars: {}, ls: UNITS[unit].ls.filter((id) => !less.includes(id)) });
/** Past units 1 to n of the path. lukin's lesson, in unit 5, stands in for one added since. */
const open = (n: number, less: string[] = ['lukin'], more: ProgressEvent[] = []) => {
  const evs = PATH_UNITS.slice(0, n).filter((j) => !UNITS[j].nt).map((j) => pass(j, less));
  const ctl = new Controller(new ProgressStore(new MemoryStorage(), [...evs, ...more]), seeded(3), () => T);
  return { ctl, ...render(<App ctl={ctl} />) };
};

describe('a lesson added behind the learner', () => {
  it('is marked new on the path, not ticked, with a way up to it beside what is next', () => {
    const { ctl, container } = open(7);
    const node = container.querySelector('.nw[data-id=lukin] .node')!;
    expect(node.classList.contains('nu')).toBe(true);
    expect(node.classList.contains('dn')).toBe(false);
    expect(node.querySelector('.nus')).toBeTruthy();
    const c = currentLesson(ctl.p)!;
    const up = container.querySelectorAll('.nuup');
    expect(up).toHaveLength(1);
    expect(up[0].closest('.nw')!.getAttribute('data-id')).toBe(c);
    scrolled.mockClear();
    fireEvent.click(up[0]);
    expect(scrolled).toHaveBeenCalledTimes(1);
    expect(ctl.scr).toBe('path');
    // Once the path has settled: it ignores taps for a moment after opening (Joe, 2026-12-25).
    const now = vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 1000);
    fireEvent.click(node);
    now.mockRestore();
    expect(ctl.run!.id).toBe('lukin');
  });
  it('shows at the end of a finished path too', () => {
    const { ctl, container } = open(PATH_UNITS.length);
    expect(currentLesson(ctl.p)).toBeNull();
    expect(container.querySelector('[data-testid=path-end] .nuup')).toBeTruthy();
  });
  it('nothing is marked for anyone else', () => {
    const { container } = open(7, []);
    expect(container.querySelector('.nuup, .node.nu')).toBeNull();
  });
  it('a placement quiz picked up again does not show a unit it never asked as passed', () => {
    const next = PLACED[6];
    const skipped = PLACED[4];
    const evs = PLACED.slice(0, 6).filter((j) => j !== skipped).map((j) => pass(j));
    const ctl = new Controller(new ProgressStore(new MemoryStorage(), [...evs, { type: 'placing', t: T, unit: next }]), seeded(3), () => T);
    expect(ctl.scr).toBe('mile');
    expect(ctl.placeRes[skipped]).toBeUndefined();
    const { container } = render(<App ctl={ctl} />);
    const parts = [...container.querySelectorAll('.mgrid span')].map((s) => s.className);
    expect(parts.slice(0, 7)).toEqual(['dn', 'dn', 'dn', 'dn', '', 'dn', 'cu']);
    expect(container.querySelector('.mcount')!.textContent).toBe(`5 / ${PLACED.length}`);
  });
});
