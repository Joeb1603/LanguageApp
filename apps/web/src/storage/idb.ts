import type { ProgressEvent } from '@toki/core';
import { StorageLost, type EventStorage } from './types';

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
  /** The open connection, or null once it's gone (reopened on the next use). */
  private db: IDBDatabase | null = null;
  /** The database has been open in this session, so finding none later means it was deleted. */
  private had = false;
  private constructor(
    private factory: IDBFactory,
    private name: string,
  ) {}

  static async open(factory: IDBFactory = indexedDB, name = DB): Promise<IdbStorage> {
    const s = new IdbStorage(factory, name);
    await s.connect();
    return s;
  }

  private async connect(): Promise<IDBDatabase> {
    if (this.db) return this.db;
    const r = this.factory.open(this.name, VERSION);
    let made = false;
    r.onupgradeneeded = () => {
      made = true;
      if (!r.result.objectStoreNames.contains(STORE)) r.result.createObjectStore(STORE, { autoIncrement: true });
    };
    const db = await req(r);
    const gone = () => {
      if (this.db === db) this.db = null;
    };
    db.onclose = gone;
    // Another tab needs the database to itself (a later version of the app): let go, and reopen when needed.
    db.onversionchange = () => {
      db.close();
      gone();
    };
    this.db = db;
    const lost = made && this.had;
    this.had = true;
    // Saving only the newest events into an empty database would look fine and lose the rest (review, PR 49).
    if (lost) throw new StorageLost('the saved log was deleted');
    return db;
  }

  /**
   * Runs `f` on the database, and once more on a new connection if that fails. iPhones can drop the connection
   * while the app is in the background; every later save then failed until the app was reopened (review, 2026-12-22).
   */
  private async run<T>(f: (db: IDBDatabase) => Promise<T>): Promise<T> {
    try {
      return await f(await this.connect());
    } catch (e) {
      if (e instanceof StorageLost) throw e;
      this.close();
      return f(await this.connect());
    }
  }

  load(): Promise<ProgressEvent[]> {
    return this.run((db) => req(db.transaction(STORE, 'readonly').objectStore(STORE).getAll() as IDBRequest<ProgressEvent[]>));
  }

  async append(events: ProgressEvent[]): Promise<void> {
    if (!events.length) return;
    await this.run((db) => {
      const tx = db.transaction(STORE, 'readwrite');
      const s = tx.objectStore(STORE);
      for (const e of events) s.add(e);
      return done(tx);
    });
  }

  async replaceAll(events: ProgressEvent[]): Promise<void> {
    await this.run((db) => {
      const tx = db.transaction(STORE, 'readwrite');
      const s = tx.objectStore(STORE);
      s.clear();
      for (const e of events) s.add(e);
      return done(tx);
    });
  }

  close() {
    this.db?.close();
    this.db = null;
  }
}
