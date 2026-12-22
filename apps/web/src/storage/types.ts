import type { ProgressEvent } from '@toki/core';

/** The saved log was deleted while the app was open (site data cleared): what's in memory is all there is. */
export class StorageLost extends Error {}

/**
 * Where the progress log lives. The app only ever appends; replaceAll is for importing
 * a backup. Swap the implementation (IndexedDB today, a sync backend later) without
 * touching the rest of the app.
 */
export interface EventStorage {
  readonly kind: string;
  load(): Promise<ProgressEvent[]>;
  append(events: ProgressEvent[]): Promise<void>;
  replaceAll(events: ProgressEvent[]): Promise<void>;
}
