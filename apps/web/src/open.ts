import { ProgressStore } from './store';
import { MemoryStorage } from './storage/memory';
import type { EventStorage } from './storage/types';

const SAVED_KEY = 'toki-pona-saved';

/**
 * Whether progress has ever been saved here, kept outside the database so it's known when that won't open.
 * `guess` is for learners from before this was kept.
 */
export function savedBefore(guess: boolean): boolean {
  try {
    const v = localStorage.getItem(SAVED_KEY);
    return v ? v === '1' : guess;
  } catch {
    return guess;
  }
}

/** Remembers whether there's saved progress to miss. A browser that can't save at all has none. */
export function noteSaved(s: ProgressStore) {
  if (s.storage instanceof MemoryStorage && s.storage.behind) return;
  const saved = !s.notSaving && s.events.length > 0;
  if (!saved && s.storage.kind !== 'memory') return;
  try {
    localStorage.setItem(SAVED_KEY, saved ? '1' : '0');
  } catch {
    /* private mode */
  }
}

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/**
 * Opens the saved progress, trying twice (iPhones can lose the connection to the database for a moment).
 * Null when it's there but can't be read: the app then says so (LoadFailed) rather than showing a blank page or
 * starting as if there were no progress (review, 2026-12-22).
 * `usedBefore`: progress has been saved on this device. Without that, a browser with no usable database just
 * keeps progress in memory, as there's nothing to miss.
 */
export async function openStore(open: () => Promise<EventStorage>, usedBefore: boolean, pause = 400): Promise<ProgressStore | null> {
  let opened = false;
  for (let i = 0; i < 2; i++) {
    if (i) await wait(pause);
    try {
      const s = await open();
      opened = true;
      return await ProgressStore.open(s);
    } catch (e) {
      console.error('Opening saved progress failed', e);
    }
  }
  return opened || usedBefore ? null : ProgressStore.open(new MemoryStorage());
}
