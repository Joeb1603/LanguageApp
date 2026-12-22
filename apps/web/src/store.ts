import { applyEvent, isProgressEvent, replay, type Progress, type ProgressEvent } from '@toki/core';
import { StorageLost, type EventStorage } from './storage/types';

/** Holds the progress log in memory, derives progress from it, and writes new events through. */
export class ProgressStore {
  events: ProgressEvent[];
  progress: Progress;
  /** Set while some of the in-memory log is not saved; cleared once everything is. */
  saveError: unknown = null;
  /** Told when saving starts failing or works again, so the warning can show. */
  onSaveState: (() => void) | null = null;
  private queue: Promise<void> = Promise.resolve();
  /** Events in memory but not yet saved, oldest first. Kept until a write succeeds. */
  private pending: ProgressEvent[] = [];
  /** Saved storage no longer matches the log's start (a failed import): rewrite it all. */
  private rewrite = false;
  /** Bumped by every import, so an older import's write can't mark a newer one saved. */
  private generation = 0;

  constructor(readonly storage: EventStorage, events: ProgressEvent[]) {
    this.events = events;
    this.progress = replay(events);
  }

  static async open(storage: EventStorage): Promise<ProgressStore> {
    const evs = (await storage.load()).filter(isProgressEvent);
    return new ProgressStore(storage, evs);
  }

  /** What happens now won't be there next time: saving fails, or there's nowhere to save. */
  get notSaving(): boolean {
    return this.saveError !== null || this.storage.kind === 'memory';
  }

  /** Something logged isn't in storage yet (a write is running, waiting or failed). */
  get unsaved(): boolean {
    return this.pending.length > 0 || this.rewrite;
  }

  private setError(e: unknown) {
    const was = this.saveError !== null;
    this.saveError = e;
    if (was !== (e !== null)) this.onSaveState?.();
  }

  append(evs: ProgressEvent[]) {
    if (!evs.length) return;
    for (const e of evs) {
      this.events.push(e);
      applyEvent(this.progress, e);
    }
    this.pending.push(...evs);
    this.save();
  }

  /**
   * Replaces the whole log (importing a backup). Memory switches at once and the write
   * joins the same queue as appends, so anything logged afterwards is kept in both.
   * Resolves once the new log is saved; rejects if saving failed.
   */
  replaceAll(evs: ProgressEvent[]): Promise<void> {
    this.events = [...evs];
    this.progress = replay(this.events);
    this.pending = [];
    this.rewrite = true;
    this.generation++;
    this.save();
    return this.queue.then(() => {
      if (this.saveError) throw this.saveError;
    });
  }

  /**
   * Writes whatever is unsaved. A failed write keeps its events pending, so the next
   * write (after the next answer, or flush) retries them in order.
   */
  private save() {
    this.queue = this.queue.then(async () => {
      try {
        try {
          await this.write();
        } catch (err) {
          if (!(err instanceof StorageLost)) throw err;
          // The saved log is gone, but all of it is still in memory: save the whole of it again.
          this.rewrite = true;
          await this.write();
        }
        if (!this.pending.length && !this.rewrite) this.setError(null);
      } catch (err) {
        this.setError(err ?? new Error('saving failed'));
        console.error('Saving progress failed', err);
      }
    });
  }

  private async write() {
    const gen = this.generation;
    if (this.rewrite) {
      const all = [...this.events];
      const before = this.pending.length;
      await this.storage.replaceAll(all);
      // If another import happened meanwhile, its own rewrite is still needed.
      if (this.generation === gen) {
        this.rewrite = false;
        // Everything logged so far is in that write.
        this.pending.splice(0, before);
      }
    } else if (this.pending.length) {
      const batch = this.pending.slice();
      await this.storage.append(batch);
      // An import meanwhile reset pending and will rewrite everything anyway.
      if (this.generation === gen) this.pending.splice(0, batch.length);
    }
  }

  /** Tries to save anything unsaved; resolves once writing has finished. */
  flush() {
    if (this.pending.length || this.rewrite) this.save();
    return this.queue;
  }
}

export const BACKUP_FORMAT = 'toki-pona-progress';

export interface Backup {
  format: typeof BACKUP_FORMAT;
  version: 1;
  exportedAt: string;
  events: ProgressEvent[];
}

export function makeBackup(events: ProgressEvent[], now = new Date()): Backup {
  return { format: BACKUP_FORMAT, version: 1, exportedAt: now.toISOString(), events };
}

/** Reads a backup file's text. Throws a readable error if it isn't one. */
export function parseBackup(text: string): ProgressEvent[] {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('This file is not a progress backup (it is not JSON).');
  }
  const b = data as Partial<Backup>;
  if (!b || b.format !== BACKUP_FORMAT || !Array.isArray(b.events)) throw new Error('This file is not a toki pona progress backup.');
  if (b.version !== 1) throw new Error('This backup was made by a newer version of the app.');
  const bad = b.events.findIndex((e) => !isProgressEvent(e));
  if (bad >= 0) throw new Error(`This backup is damaged (entry ${bad + 1} is not valid).`);
  return b.events;
}
