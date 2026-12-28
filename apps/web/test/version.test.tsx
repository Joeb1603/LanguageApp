// @vitest-environment jsdom
// The version on the path screen, and loading a newer one from it (Joe, 2026-12-23).
import { act as ract, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { seeded } from '@toki/core';
import { App } from '../src/App';
import { Controller } from '../src/controller';
import { MemoryStorage } from '../src/storage/memory';
import { ProgressStore } from '../src/store';
import { AppContext } from '../src/ui/context';
import { STEPS } from '../src/ui/Tour';
import { FRESH_MS, LOAD_WAIT_MS, Updater } from '../src/update';
import { BUILD, describeBuild, fetchLatest, type Build } from '../src/version';

vi.mock('../src/speech', async (orig) => ({ ...(await orig<typeof import('../src/speech')>()), say: vi.fn(), stopSpeaking: vi.fn() }));

beforeAll(() => {
  window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never;
  Element.prototype.scrollTo ||= function () {};
});
afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const NEWER: Build = { id: 'abc', n: '#59', d: '2026-12-23' };
const setup = async (latest: Build | null, saving = true) => {
  const store = await ProgressStore.open(new MemoryStorage());
  // Memory counts as not saving; these tests stand in for a phone that does save.
  if (saving) Object.defineProperty(store, 'notSaving', { value: false });
  store.append([{ type: 'onboarded', t: 1 }]);
  await store.flush();
  const ctl = new Controller(store, seeded(3));
  const reload = vi.fn();
  const site = { latest };
  const up = new Updater(reload, async () => site.latest);
  up.attach(ctl);
  await ract(async () => void render(<App ctl={ctl} updater={up} />));
  return { ctl, reload, up, site };
};
const button = () => screen.queryByRole('button', { name: /update to/ });

describe('the version label', () => {
  it('names a build after its PR, or its commit on a branch', () => {
    expect(describeBuild('e17dae1b2ec2\n2026-12-22\nSounds start on the tap (#58)\n')).toEqual({ id: 'e17dae1b2ec2', n: '#58', d: '2026-12-22' });
    expect(describeBuild('e17dae1b2ec2\n2026-12-22\nFix #12 again').n).toBe('e17dae1');
  });
  it('shows the running version, with a tick when it is the newest', async () => {
    await setup(BUILD);
    expect(screen.getByTestId('version').textContent).toBe(`${BUILD.n} ✓${BUILD.d}`);
    expect(button()).toBeNull();
  });
  it('makes no claim when the site cannot be reached', async () => {
    const { up, site } = await setup(BUILD);
    site.latest = null;
    await ract(() => up.check());
    expect(screen.getByTestId('version').textContent).toBe(BUILD.n + BUILD.d);
  });
  it('asks the browser to look for an update on every check, so an app left open finds it', async () => {
    const { up, site } = await setup(BUILD);
    const update = vi.fn(async () => undefined);
    up.registered({ update, installing: null, waiting: null } as never, false);
    site.latest = NEWER;
    await ract(() => up.check());
    expect(update).toHaveBeenCalledOnce();
    expect(button()!.textContent).toContain('#59');
  });
  // Joe, 2026-12-27: a new version should catch the eye.
  it('puts the ✨ sin! badge on the update button, only ✨ until sin is learned', async () => {
    const { ctl } = await setup(NEWER);
    expect(button()!.querySelector('.nbdg')!.textContent).toBe('✨');
    ctl.store.append([{ type: 'answer', t: 2, lesson: 'x', step: 'type', word: 'sin', ok: true, typed: true, expected: 'sin', given: 'sin' }]);
    await ract(async () => ctl.refresh());
    expect(button()!.querySelector('.nbdg')!.textContent).toBe('✨ sin!');
    cleanup();
    await setup(BUILD);
    expect(document.querySelector('.ver .nbdg')).toBeNull();
  });
  it('loads the new version on a tap, once it has downloaded', async () => {
    const { up, reload } = await setup(NEWER);
    await ract(async () => void fireEvent.click(button()!));
    expect(reload).not.toHaveBeenCalled();
    expect(button()!.getAttribute('aria-busy')).toBe('true');
    await ract(() => up.updated());
    expect(reload).toHaveBeenCalledOnce();
  });
  it('reloads anyway when the download never reports back', async () => {
    const { reload } = await setup(NEWER);
    vi.useFakeTimers();
    await ract(async () => void fireEvent.click(button()!));
    await ract(() => vi.advanceTimersByTimeAsync(LOAD_WAIT_MS));
    expect(reload).toHaveBeenCalledOnce();
  });
  // Review, 2026-12-23: a reload before the download was done opened the old version again.
  it('keeps waiting while the new version is still downloading', async () => {
    const { up, reload } = await setup(NEWER);
    const w = Object.assign(new EventTarget(), { state: 'installing' });
    up.registered({ update: async () => undefined, installing: w, waiting: null } as never, false);
    vi.useFakeTimers();
    await ract(async () => void fireEvent.click(button()!));
    await ract(() => vi.advanceTimersByTimeAsync(LOAD_WAIT_MS * 3));
    expect(reload).not.toHaveBeenCalled();
    w.state = 'activated';
    await ract(async () => void w.dispatchEvent(new Event('statechange')));
    expect(reload).toHaveBeenCalledOnce();
  });
  // Codex, PR 60: on a slow connection the check itself can take longer than the wait.
  it('keeps waiting while the browser is still asking for the new version', async () => {
    const { up, reload } = await setup(NEWER);
    let answer = () => {};
    up.registered({ update: () => new Promise<void>((res) => (answer = res)), installing: null, waiting: null } as never, false);
    vi.useFakeTimers();
    await ract(async () => void fireEvent.click(button()!));
    await ract(() => vi.advanceTimersByTimeAsync(LOAD_WAIT_MS * 3));
    expect(reload).not.toHaveBeenCalled();
    answer();
    await ract(() => vi.advanceTimersByTimeAsync(LOAD_WAIT_MS));
    expect(reload).toHaveBeenCalledOnce();
  });
  it('a tap works with Settings open beside the path', async () => {
    const { ctl, up, reload } = await setup(NEWER);
    await ract(async () => ctl.act({ type: 'notes' }));
    await ract(async () => void fireEvent.click(button()!));
    await ract(() => up.updated());
    expect(reload).toHaveBeenCalledOnce();
  });
  it('never reloads by itself under someone already using the path', async () => {
    const { up, reload } = await setup(NEWER);
    const t = Date.now();
    vi.spyOn(Date, 'now').mockReturnValue(t + FRESH_MS + 1);
    await ract(() => up.updated());
    expect(reload).not.toHaveBeenCalled();
    expect(button()).not.toBeNull();
    await ract(() => up.resumed());
    expect(reload).toHaveBeenCalledOnce();
  });
  it('a tap loads it with a lesson left part way, but never once a lesson is open', async () => {
    const { ctl, up, reload } = await setup(NEWER);
    await ract(async () => ctl.act({ type: 'les', id: 'nimi-open' }));
    await ract(async () => ctl.act({ type: 'path' }));
    await ract(async () => void fireEvent.click(button()!));
    await ract(async () => ctl.act({ type: 'les', id: 'nimi-open' }));
    await ract(() => up.updated());
    expect(reload).not.toHaveBeenCalled();
    await ract(async () => ctl.act({ type: 'path' }));
    await ract(async () => void fireEvent.click(button()!));
    expect(reload).toHaveBeenCalledOnce();
  });
  it('offers no button while progress is not being saved, since reloading would lose it', async () => {
    await setup(NEWER, false);
    expect(button()).toBeNull();
    expect(screen.getByTestId('version').textContent).toContain(`${BUILD.n} → #59`);
  });
  // Joe, 2026-12-27: "Does the tutorial cover the update button?" It didn't.
  it("the tour's buttons page shows the real update button, even while nothing is saved yet", async () => {
    const store = await ProgressStore.open(new MemoryStorage());
    expect(store.notSaving).toBe(true);
    render(<AppContext.Provider value={new Controller(store, seeded(3))}>{STEPS.find((s) => s.h === 'The other buttons')!.body}</AppContext.Provider>);
    const b = document.querySelector('.tver[inert] button.ver.up')!;
    expect(b.textContent).toContain(`${BUILD.n} →#1`);
    // No toki pona on it before it's learned.
    expect(b.textContent).not.toContain('sin');
    expect(b.closest('li')!.textContent).toContain('Tap it to update');
  });
  it('reads version.json past every cache, and ignores a page sent in its place', async () => {
    const f = vi.fn(async () => new Response(JSON.stringify(NEWER)));
    vi.stubGlobal('fetch', f);
    expect(await fetchLatest()).toEqual(NEWER);
    expect(f).toHaveBeenCalledWith('/version.json', { cache: 'no-store' });
    vi.stubGlobal('fetch', async () => new Response('<!doctype html>'));
    expect(await fetchLatest()).toBeNull();
  });
});
