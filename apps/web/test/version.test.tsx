// @vitest-environment jsdom
// The version on the path screen, and loading a newer one from it (Joe, 2026-12-23).
import { act as ract, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { seeded } from '@toki/core';
import { App } from '../src/App';
import { Controller } from '../src/controller';
import { MemoryStorage } from '../src/storage/memory';
import { ProgressStore } from '../src/store';
import { LOAD_WAIT_MS, Updater } from '../src/update';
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
    up.lookForUpdate = vi.fn(async () => undefined);
    site.latest = NEWER;
    await ract(() => up.check());
    expect(up.lookForUpdate).toHaveBeenCalledOnce();
    expect(button()!.textContent).toContain('#59');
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
  it('reads version.json past every cache, and ignores a page sent in its place', async () => {
    const f = vi.fn(async () => new Response(JSON.stringify(NEWER)));
    vi.stubGlobal('fetch', f);
    expect(await fetchLatest()).toEqual(NEWER);
    expect(f).toHaveBeenCalledWith('/version.json', { cache: 'no-store' });
    vi.stubGlobal('fetch', async () => new Response('<!doctype html>'));
    expect(await fetchLatest()).toBeNull();
  });
});
