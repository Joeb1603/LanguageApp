import type { ProgressEvent } from '@toki/core';
import type { EventStorage } from './types';

const DB = 'toki-pona';
const STORE = 'events';
const VERSION = 1;

const req = <T>(r: IDBRequest<T>) =>
  new Promise<T>((res, rej) => {
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });

const done = (tx: IDBTransaction) =>
  new Promise<void>((res, rej) => {
    tx.oncomplete = () => res();
    tx.onerror = () => rej(tx.error);
    tx.onabort = () => rej(tx.error || new Error('transaction aborted'));
  });

/** The progress log in IndexedDB: one record per event, keyed by an increasing number. */
export class IdbStorage implements EventStorage {
  readonly kind = 'indexeddb';
  private constructor(private db: IDBDatabase) {}

  static async open(factory: IDBFactory = indexedDB, name = DB): Promise<IdbStorage> {
    const r = factory.open(name, VERSION);
    r.onupgradeneeded = () => {
      if (!r.result.objectStoreNames.contains(STORE)) r.result.createObjectStore(STORE, { autoIncrement: true });
    };
    const db = await req(r);
    return new IdbStorage(db);
  }

  async load(): Promise<ProgressEvent[]> {
    const tx = this.db.transaction(STORE, 'readonly');
    return req(tx.objectStore(STORE).getAll() as IDBRequest<ProgressEvent[]>);
  }

  async append(events: ProgressEvent[]): Promise<void> {
    if (!events.length) return;
    const tx = this.db.transaction(STORE, 'readwrite');
    const s = tx.objectStore(STORE);
    for (const e of events) s.add(e);
    await done(tx);
  }

  async replaceAll(events: ProgressEvent[]): Promise<void> {
    const tx = this.db.transaction(STORE, 'readwrite');
    const s = tx.objectStore(STORE);
    s.clear();
    for (const e of events) s.add(e);
    await done(tx);
  }

  close() {
    this.db.close();
  }
}
