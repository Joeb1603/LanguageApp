import type { ProgressEvent } from '@toki/core';
import type { EventStorage } from './types';

/** Keeps the log in memory only. Used in tests and when IndexedDB is unavailable. */
export class MemoryStorage implements EventStorage {
  readonly kind = 'memory';
  private events: ProgressEvent[];
  /** behind: saved progress exists on the device but couldn't be read, and the learner carried on without it. */
  constructor(
    initial: ProgressEvent[] = [],
    readonly behind = false,
  ) {
    this.events = structuredClone(initial);
  }
  async load() {
    return structuredClone(this.events);
  }
  async append(events: ProgressEvent[]) {
    this.events.push(...structuredClone(events));
  }
  async replaceAll(events: ProgressEvent[]) {
    this.events = structuredClone(events);
  }
}
