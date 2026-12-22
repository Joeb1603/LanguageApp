import { ProgressStore } from './store';
import { MemoryStorage } from './storage/memory';
import type { EventStorage } from './storage/types';

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/**
 * Opens the saved progress, trying twice (iPhones can lose the connection to the database for a moment).
 * Null when it's there but can't be read: the app then says so (LoadFailed) rather than showing a blank page or
 * starting as if there were no progress (review, 2026-12-22).
 * `usedBefore`: this device has been used for lessons. Without that, a browser with no usable database just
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
