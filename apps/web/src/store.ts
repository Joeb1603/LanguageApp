import { applyEvent, isProgressEvent, replay, type Progress, type ProgressEvent } from '@toki/core';
import type { EventStorage } from './storage/types';

/** Holds the progress log in memory, derives progress from it, and writes new events through. */
export class ProgressStore {
  events: ProgressEvent[];
  progress: Progress;
  /** The last write error, if saving failed. */
  saveError: unknown = null;
  private queue: Promise<void> = Promise.resolve();

  constructor(readonly storage: EventStorage, events: ProgressEvent[]) {
    this.events = events;
    this.progress = replay(events);
  }

  static async open(storage: EventStorage): Promise<ProgressStore> {
    const evs = (await storage.load()).filter(isProgressEvent);
    return new ProgressStore(storage, evs);
  }

  append(evs: ProgressEvent[]) {
    if (!evs.length) return;
    for (const e of evs) {
      this.events.push(e);
      applyEvent(this.progress, e);
    }
    this.queue = this.queue
      .then(() => this.storage.append(evs))
      .then(
        () => {
          this.saveError = null;
        },
        (err) => {
          this.saveError = err;
          console.error('Saving progress failed', err);
        },
      );
  }

  /**
   * Replaces the whole log (importing a backup). Memory switches at once and the write
   * joins the same queue as appends, so anything logged afterwards is kept in both.
   */
  replaceAll(evs: ProgressEvent[]): Promise<void> {
    this.events = [...evs];
    this.progress = replay(this.events);
    const write = this.queue.then(() => this.storage.replaceAll(evs));
    this.queue = write.then(
      () => {
        this.saveError = null;
      },
      (err) => {
        this.saveError = err;
        console.error('Saving imported progress failed', err);
      },
    );
    return write;
  }

  /** Resolves once every pending write has finished. */
  flush() {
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
