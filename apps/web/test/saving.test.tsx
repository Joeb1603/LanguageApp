// @vitest-environment jsdom
// Code review, 2026-12-22: ways progress or an answer could be lost.
import { act as ract, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { IDBFactory } from 'fake-indexeddb';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { PATH_UNITS, currentLesson, replay, seeded, type ProgressEvent } from '@toki/core';
import { App } from '../src/App';
import { Controller } from '../src/controller';
import { noteSaved, openStore, savedBefore } from '../src/open';
import { IdbStorage } from '../src/storage/idb';
import { MemoryStorage } from '../src/storage/memory';
import { ProgressStore } from '../src/store';
import { GO_SETTLE_MS, IDK_SETTLE_MS } from '../src/ui/Lesson';
import { LoadFailed } from '../src/ui/LoadFailed';
import { Updater } from '../src/update';

vi.mock('../src/speech', async (orig) => ({ ...(await orig<typeof import('../src/speech')>()), say: vi.fn(), stopSpeaking: vi.fn() }));

beforeAll(() => {
  window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never;
  Element.prototype.scrollTo ||= function () {};
});
afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.restoreAllMocks();
});

const ev = (word: string): ProgressEvent => ({
  type: 'answer', t: 1, lesson: 'nimi-open', step: 'type', word, ok: true, typed: true, expected: word, given: word,
});
const quiet = () => vi.spyOn(console, 'error').mockImplementation(() => {});
const connection = (s: IdbStorage) => (s as unknown as { db: IDBDatabase }).db;

describe('a dropped database connection', () => {
  it('is reopened, so later answers are still saved, once each', async () => {
    const f = new IDBFactory();
    const idb = await IdbStorage.open(f, 't');
    const s = await ProgressStore.open(idb);
    s.append([ev('telo')]);
    await s.flush();
    connection(idb).close(); // as iOS does in the background
    s.append([ev('jan')]);
    s.append([ev('kili')]);
    await s.flush();
    expect(s.saveError).toBeNull();
    const again = await ProgressStore.open(await IdbStorage.open(f, 't'));
    expect(again.events.map((e) => e.type === 'answer' && e.word)).toEqual(['telo', 'jan', 'kili']);
  });
  // Review, PR 49: with the database deleted (site data cleared), only the newest answer was saved.
  it('a deleted database is saved again in full, not just the newest answer', async () => {
    const f = new IDBFactory();
    const idb = await IdbStorage.open(f, 't');
    const s = await ProgressStore.open(idb);
    s.append([ev('telo'), ev('jan')]);
    await s.flush();
    await new Promise((r) => (f.deleteDatabase('t').onsuccess = r));
    s.append([ev('kili')]);
    await s.flush();
    expect(s.saveError).toBeNull();
    expect(await (await IdbStorage.open(f, 't')).load()).toHaveLength(3);
  });
  it('an import survives it too', async () => {
    const f = new IDBFactory();
    const idb = await IdbStorage.open(f, 't');
    const s = await ProgressStore.open(idb);
    connection(idb).close();
    await s.replaceAll([ev('kili')]);
    expect(await (await IdbStorage.open(f, 't')).load()).toHaveLength(1);
  });
});

describe('progress that is not being saved', () => {
  it('shows a ! on the path and says so at the top of Settings, until saving works again', async () => {
    quiet();
    const idb = await IdbStorage.open(new IDBFactory(), 't');
    const real = idb.append.bind(idb);
    let fail = true;
    idb.append = async (e) => {
      if (fail) throw new Error('busy');
      return real(e);
    };
    const store = await ProgressStore.open(idb);
    const ctl = new Controller(store, seeded(3));
    ctl.act({ type: 'new' });
    render(<App ctl={ctl} />);
    await ract(async () => {
      ctl.act({ type: 'path' });
      await store.flush();
    });
    expect(document.querySelector('.ibw')).toBeTruthy();
    expect(document.querySelector('#notes .nosave')!.textContent).toContain("isn't being saved");
    fail = false;
    await ract(async () => void (await store.flush()));
    expect(document.querySelector('.ibw')).toBeNull();
    expect(document.querySelector('.nosave')).toBeNull();
  });
});

describe('saved progress that cannot be read', () => {
  const broken = async () => {
    const m = new MemoryStorage();
    m.load = async () => {
      throw new Error('lost');
    };
    return m;
  };
  it('is tried again', async () => {
    quiet();
    let n = 0;
    const s = await openStore(async () => (n++ ? new MemoryStorage([ev('telo')]) : broken()), true, 0);
    expect(s!.events).toHaveLength(1);
  });
  it('is not passed off as a fresh start', async () => {
    quiet();
    expect(await openStore(broken, false, 0)).toBeNull();
    const never = async () => {
      throw new Error('no database');
    };
    expect(await openStore(never, true, 0)).toBeNull();
    // Nothing to miss on a device that has never been used: in memory, as before.
    expect((await openStore(never, false, 0))!.storage.kind).toBe('memory');
  });
  it('knows whether there is saved progress to miss', async () => {
    // From before this was kept: go by the tour having been seen.
    expect(savedBefore(true)).toBe(true);
    expect(savedBefore(false)).toBe(false);
    // A browser that can't save never has any, tour or not.
    noteSaved(await ProgressStore.open(new MemoryStorage()));
    expect(savedBefore(true)).toBe(false);
    const s = await ProgressStore.open(await IdbStorage.open(new IDBFactory(), 't'));
    noteSaved(s);
    expect(savedBefore(true)).toBe(false);
    s.append([ev('telo')]);
    await s.flush();
    noteSaved(s);
    expect(savedBefore(false)).toBe(true);
    // Carrying on without it doesn't mean there is none.
    noteSaved(await ProgressStore.open(new MemoryStorage([], true)));
    expect(savedBefore(false)).toBe(true);
  });
  it('carrying on without it never suggests a backup that would replace it', async () => {
    const ctl = new Controller(await ProgressStore.open(new MemoryStorage([], true)), seeded(3));
    render(<App ctl={ctl} />);
    const t = document.querySelector('.nosave')!.textContent!;
    expect(t).toContain("couldn't be opened");
    expect(t).not.toMatch(/backup/i);
  });
  it('says so, with a way to try again and a way on', () => {
    const retry = vi.fn();
    const skip = vi.fn();
    render(<LoadFailed onRetry={retry} onSkip={skip} />);
    expect(screen.getByRole('alert').textContent).toContain("should still be on this device");
    fireEvent.click(screen.getByText('Try again'));
    fireEvent.click(screen.getByText('Carry on without it'));
    expect(retry).toHaveBeenCalledOnce();
    expect(skip).toHaveBeenCalledOnce();
  });
});

describe('a new version of the app', () => {
  const setup = async () => {
    const store = await ProgressStore.open(await IdbStorage.open(new IDBFactory(), 't'));
    store.append([{ type: 'onboarded', t: 1 }]);
    const ctl = new Controller(store, seeded(3));
    const reload = vi.fn();
    const up = new Updater(reload);
    up.attach(ctl);
    return { ctl, reload, up, store };
  };
  it('loads at once when the app has just been opened on the path', async () => {
    const { up, reload } = await setup();
    await up.updated();
    expect(reload).toHaveBeenCalledOnce();
  });
  it('never interrupts a lesson, and waits for the app to be reopened on the path', async () => {
    const { ctl, up, reload } = await setup();
    ctl.act({ type: 'les', id: 'nimi-open' });
    await up.updated();
    await up.resumed();
    expect(reload).not.toHaveBeenCalled();
    // Left part way with ✕, it's waiting to be picked up: a reload would lose its place (review, 2026-12-22).
    ctl.act({ type: 'path' });
    await up.resumed();
    expect(reload).not.toHaveBeenCalled();
    ctl.act({ type: 'les', id: 'nimi-open' });
    while (ctl.scr === 'les') {
      const st = ctl.run!.step!;
      if (st.t === 'pick') ctl.act({ type: 'answer', kind: 'opt', value: st.k });
      else if (st.t === 'type') ctl.act({ type: 'answer', kind: 'chk', value: st.a });
      ctl.act({ type: 'go' });
    }
    ctl.act({ type: 'path' });
    expect(reload).not.toHaveBeenCalled();
    await up.resumed();
    expect(reload).toHaveBeenCalledOnce();
  });
  it('never interrupts the tour or the first placement quiz', async () => {
    const store = await ProgressStore.open(await IdbStorage.open(new IDBFactory(), 't'));
    const ctl = new Controller(store, seeded(3));
    const reload = vi.fn();
    const up = new Updater(reload);
    up.attach(ctl);
    await up.updated();
    ctl.act({ type: 'tourDone', then: 'test' });
    await up.resumed();
    expect(reload).not.toHaveBeenCalled();
  });
  it('waits for something logged while it was saving', async () => {
    const { up, reload, store, ctl } = await setup();
    await store.flush();
    const real = store.storage.append.bind(store.storage);
    let saved = 0;
    store.storage.append = async (e) => {
      // The learner taps TOH-kee while the first write runs.
      if (!saved) ctl.act({ type: 'phon' });
      await new Promise((r) => setTimeout(r, 5));
      await real(e);
      saved += e.length;
    };
    ctl.act({ type: 'mute' });
    reload.mockImplementation(() => expect(store.unsaved).toBe(false));
    await up.updated();
    expect(reload).toHaveBeenCalledOnce();
    expect(saved).toBe(2);
  });
  it('waits while anything is unsaved', async () => {
    quiet();
    const { up, reload, store } = await setup();
    await store.flush();
    store.storage.append = async () => {
      throw new Error('busy');
    };
    store.append([ev('telo')]);
    await up.updated();
    expect(reload).not.toHaveBeenCalled();
  });
});

describe("an answer panel's →", () => {
  it('ignores the second tap of a double tap on ?', async () => {
    const store = await ProgressStore.open(new MemoryStorage([{ type: 'onboarded', t: 1 }]));
    const ctl = new Controller(store, seeded(3));
    ctl.act({ type: 'les', id: 'nimi-open' });
    while (ctl.run!.step!.t !== 'pick') ctl.act({ type: 'go' });
    const now = vi.spyOn(Date, 'now');
    const t0 = 1e12;
    now.mockReturnValue(t0);
    render(<App ctl={ctl} />);
    const i = ctl.run!.i;
    now.mockReturnValue(t0 + IDK_SETTLE_MS);
    fireEvent.click(document.querySelector('.act .q')!);
    const go = () => fireEvent.click(document.querySelector('.sheet > .btn')!);
    now.mockReturnValue(t0 + IDK_SETTLE_MS + 150);
    go();
    expect(ctl.run!.i).toBe(i);
    expect(ctl.run!.fb).not.toBeNull();
    now.mockReturnValue(t0 + IDK_SETTLE_MS + GO_SETTLE_MS);
    go();
    expect(ctl.run!.i).toBe(i + 1);
  });
});

describe('after a first placement quiz', () => {
  // Pitfall 43 again: the path-opening reveal skipped the scroll to the current lesson.
  it('the path goes to the current lesson instead of playing its reveal', async () => {
    const store = await ProgressStore.open(new MemoryStorage());
    const ctl = new Controller(store, seeded(3));
    ctl.act({ type: 'test' });
    let guard = 0;
    while (ctl.scr !== 'res' && ++guard < 200) {
      if (ctl.scr === 'mile') ctl.act({ type: 'placeOn' });
      const st = ctl.run!.step!;
      if (ctl.run!.place === PATH_UNITS[0] && st.t === 'type') ctl.act({ type: 'answer', kind: 'chk', value: st.a });
      else ctl.act({ type: 'answer', kind: 'idk' });
      ctl.act({ type: 'go' });
    }
    expect(ctl.placeRes[PATH_UNITS[0]]).toBe(true);
    expect(currentLesson(replay(store.events))).toBe('o-open');
    render(<App ctl={ctl} />);
    ract(() => ctl.act({ type: 'path' }));
    expect(document.querySelector('.pathb')).toBeTruthy();
    expect(document.querySelector('.pcol.reveal')).toBeNull();
    expect(ctl.revealing).toBe(false);
  });
});
