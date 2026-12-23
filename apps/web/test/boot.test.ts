// @vitest-environment jsdom
// Joe, 2026-12-23: updating while a deploy was going live saved a web page as the app's code, and the app was a blank
// purple screen however often it was reopened.
import { existsSync, readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryStorage } from '../src/storage/memory';
import { ProgressStore } from '../src/store';
import { LOAD_WAIT_MS, Updater } from '../src/update';

const file = (p: string) => readFileSync(p, 'utf8'); // from apps/web, where the tests run
const script = file('index.html').match(/<script>([\s\S]*?)<\/script>/)![1];

describe('a file that is missing in the middle of a deploy', () => {
  it('is answered with a 404, and no answer for it is kept for long', () => {
    expect(existsSync('public/404.html')).toBe(true);
    expect(file('public/_headers')).not.toMatch(/immutable|max-age=[1-9]/);
  });
  it('is always downloaded from the site when an update installs, and 404.html is not one of the files', () => {
    const cfg = file('vite.config.ts');
    expect(cfg).toContain('dontCacheBustURLsMatching: /(?!)/');
    expect(cfg).toMatch(/globIgnores: .*'404\.html'/);
  });
});

describe('an app that does not start', () => {
  const PAGE = '<script type="module" src="/assets/index-a.js"></script><link href="/assets/index-a.css">';
  let site: (url: string) => Response;
  const dropped = vi.fn(async () => true);
  const unregister = vi.fn(async () => true);
  const settle = () => new Promise((r) => setTimeout(r, 20));
  const listeners: [string, EventListener][] = [];
  const boot = () => {
    // Listeners added by the page's script are taken off again after each test.
    const add = (t: string, f: EventListener, o?: boolean) => {
      listeners.push([t, f]);
      window.addEventListener(t, f, o);
    };
    new Function('addEventListener', script)(add);
  };
  const breakScript = () => {
    const s = document.createElement('script');
    s.type = 'text/plain';
    document.head.append(s);
    s.dispatchEvent(new Event('error'));
  };
  const good = (url: string) =>
    /\.js/.test(url)
      ? new Response('1', { headers: { 'content-type': 'text/javascript' } })
      : /\.css/.test(url)
        ? new Response('a{}', { headers: { 'content-type': 'text/css' } })
        : new Response(PAGE);
  beforeEach(() => {
    document.body.innerHTML = '<div id="root"></div>';
    sessionStorage.clear();
    dropped.mockClear();
    unregister.mockClear();
    site = good;
    vi.spyOn(console, 'error').mockImplementation(() => {}); // jsdom can't reload
    vi.stubGlobal('fetch', async (u: string) => site(u));
    vi.stubGlobal('caches', { keys: async () => ['precache'], delete: dropped });
    Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: { getRegistrations: async () => [{ unregister }] } });
    boot();
  });
  afterEach(() => {
    listeners.splice(0).forEach(([t, f]) => window.removeEventListener(t, f, true));
    delete (navigator as { serviceWorker?: unknown }).serviceWorker;
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('drops the broken copy once the site has a whole one', async () => {
    breakScript();
    await settle();
    expect(dropped).toHaveBeenCalledWith('precache');
    expect(unregister).toHaveBeenCalledOnce();
    expect(document.getElementById('mend')).toBeNull();
  });
  it('keeps the saved copy and says so when the site sends a page instead of the code', async () => {
    site = (u) => (/\.js/.test(u) ? new Response(PAGE, { headers: { 'content-type': 'text/html' } }) : good(u));
    breakScript();
    await settle();
    expect(dropped).not.toHaveBeenCalled();
    expect(document.getElementById('mend')!.textContent).toContain("don't delete the app");
  });
  it('keeps the saved copy offline', async () => {
    site = () => {
      throw new TypeError('offline');
    };
    expect(await window.tpMend!(() => true)).toBe(false);
    expect(dropped).not.toHaveBeenCalled();
  });
  it('keeps the saved copy when a download breaks off after its headers', async () => {
    const cut = () => new ReadableStream({ start: (c) => c.error(new TypeError('gone')) });
    site = (u) => (/\.js/.test(u) ? new Response(cut(), { headers: { 'content-type': 'text/javascript' } }) : good(u));
    expect(await window.tpMend!(() => true)).toBe(false);
    expect(dropped).not.toHaveBeenCalled();
  });
  it('mends a page whose files never finish loading, without waiting for the load event', async () => {
    vi.useFakeTimers();
    boot();
    await vi.advanceTimersByTimeAsync(15_000);
    vi.useRealTimers();
    await settle();
    expect(dropped).toHaveBeenCalled();
  });
  it('tries by itself once, then leaves it to the button', async () => {
    sessionStorage.setItem('toki-pona-mended', String(Date.now()));
    breakScript();
    await settle();
    expect(dropped).not.toHaveBeenCalled();
    expect(document.querySelector('#mend button')).not.toBeNull();
  });
  // Review, PR 68.
  it('takes the service worker away before its files', async () => {
    unregister.mockRejectedValueOnce(new Error('no'));
    expect(await window.tpMend!(() => true)).toBe(false);
    expect(dropped).not.toHaveBeenCalled();
  });
  it('drops nothing once the app has started or the learner has moved on, or for the version already running', async () => {
    expect(await window.tpMend!(() => false)).toBe(false);
    const here = document.createElement('script');
    here.type = 'text/plain';
    here.setAttribute('src', '/assets/index-a.js');
    document.head.append(here);
    expect(await window.tpMend!(() => true, true)).toBe(false);
    here.remove();
    expect(dropped).not.toHaveBeenCalled();
  });
  it('also replaces the copy in the browser cache, under its plain name', async () => {
    const asked: string[] = [];
    site = (u) => (asked.push(u), good(u));
    await window.tpMend!(() => true);
    expect(asked).toContain('/assets/index-a.js');
    expect(asked).toContain('/assets/index-a.css');
  });
  it('takes its message away if the app was only slow', async () => {
    sessionStorage.setItem('toki-pona-mended', String(Date.now()));
    breakScript();
    expect(document.getElementById('mend')).not.toBeNull();
    document.getElementById('root')!.append(document.createElement('div'));
    await settle();
    expect(document.getElementById('mend')).toBeNull();
  });
  it('leaves an app that has started alone', async () => {
    document.getElementById('root')!.append(document.createElement('div'));
    breakScript();
    await settle();
    expect(dropped).not.toHaveBeenCalled();
    expect(document.getElementById('mend')).toBeNull();
  });
});

describe('a tap on the update button with nothing downloaded', () => {
  const tap = async (mended: boolean) => {
    const reload = vi.fn();
    const mend = vi.fn(async () => mended);
    const up = new Updater(reload, async () => null, mend);
    const store = await ProgressStore.open(new MemoryStorage());
    Object.defineProperty(store, 'notSaving', { value: false });
    up.attach({ scr: 'path', notes: false, hasPaused: false, runSerial: 1, store });
    vi.useFakeTimers();
    const done = up.load();
    await vi.advanceTimersByTimeAsync(LOAD_WAIT_MS);
    await done;
    vi.useRealTimers();
    return { reload, mend };
  };
  it('gets the app afresh instead of opening the old copy again', async () => {
    const { reload, mend } = await tap(true);
    expect(mend).toHaveBeenCalledOnce();
    expect(reload).not.toHaveBeenCalled();
  });
  it('never reloads a lesson started while it was downloading', async () => {
    const reload = vi.fn();
    const store = await ProgressStore.open(new MemoryStorage());
    Object.defineProperty(store, 'notSaving', { value: false });
    const app = { scr: 'path' as 'path' | 'les', notes: false, hasPaused: false, runSerial: 1, store };
    const go = vi.fn();
    const up = new Updater(reload, async () => null, async (ok) => {
      app.scr = 'les';
      go(await ok());
      return false;
    });
    up.attach(app);
    await up.load();
    expect(go).toHaveBeenCalledWith(false);
    expect(reload).not.toHaveBeenCalled();
  });
  it('opens the old copy when the site cannot be reached', async () => {
    expect((await tap(false)).reload).toHaveBeenCalledOnce();
  });
});
