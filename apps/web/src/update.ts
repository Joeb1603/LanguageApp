import type { Controller } from './controller';
import { BUILD, fetchLatest, type Build } from './version';

/** How long a tap on the update button waits for the new version to finish downloading before reloading anyway. */
export const LOAD_WAIT_MS = 10_000;

/** What the updater needs from the app, so tests can stand in for it. */
type App = Pick<Controller, 'scr' | 'notes' | 'hasPaused' | 'runSerial' | 'store'>;

/**
 * Reloads into a new version only when that loses nothing (review, 2026-12-22: the app reloaded itself as soon
 * as an update had downloaded, in the middle of a lesson or the placement quiz, whose answers were lost).
 * The new version is already installed by then, so the next launch gets it whatever happens here.
 *
 * Straight after opening the app, on the path, it reloads at once. Later on it waits until the app is brought
 * back to the front on the path: reloading as someone walks out of a lesson would cut off the path opening up
 * and the ✨ sin! labels. Never with anything unsaved.
 *
 * The path's version label (VersionTag) shows what this knows, and its button loads the new version on request.
 */
export class Updater {
  private ready = false;
  private app: App | null = null;
  /** Asks the browser to look for a new version; set once the service worker is registered. */
  lookForUpdate: (() => Promise<unknown>) | null = null;
  /** What the version label shows: is there a newer version (null: can't tell), what it's called, is it being loaded. */
  state: { newer: boolean | null; n?: string; loading: boolean } = { newer: null, loading: false };
  private latest: Build | null = null;
  private listeners = new Set<() => void>();
  private checks = 0;
  private installed: (() => void) | null = null;
  constructor(
    private reload: () => void = () => location.reload(),
    private getLatest: () => Promise<Build | null> = fetchLatest,
  ) {}

  subscribe = (f: () => void) => {
    this.listeners.add(f);
    return () => void this.listeners.delete(f);
  };
  getState = () => this.state;

  private show(loading = this.state.loading) {
    const differs = this.latest ? this.latest.id !== BUILD.id : null;
    this.state = { newer: this.ready || differs, n: differs ? this.latest!.n : undefined, loading };
    this.listeners.forEach((f) => f());
  }

  /** Asks the site for its newest version. An app that stays open never looks by itself (Joe, 2026-12-23). */
  async check() {
    const n = ++this.checks;
    this.lookForUpdate?.().catch(() => undefined); // offline: the next check tries again
    const latest = await this.getLatest();
    if (n !== this.checks) return; // a later check answers instead
    this.latest = latest;
    this.show();
  }

  /** The learner tapped the update button: load the new version, once it has downloaded. */
  async load() {
    if (this.state.loading) return;
    this.show(true);
    if (!this.ready) {
      this.lookForUpdate?.().catch(() => undefined);
      await new Promise<void>((res) => {
        this.installed = res;
        setTimeout(res, LOAD_WAIT_MS);
      });
      this.installed = null;
    }
    await this.tryReload(true);
    this.show(false);
  }

  /** The app has started; until then there is nothing to lose. */
  attach(app: App) {
    this.app = app;
  }

  /** A new version has been installed. */
  async updated() {
    this.ready = true;
    this.show();
    // A tap is waiting for it, and reloads itself.
    if (this.installed) return this.installed();
    if (!this.app || this.app.runSerial === 0) await this.tryReload();
  }

  /** The app came back to the front. */
  async resumed() {
    if (this.ready) await this.tryReload();
  }

  /** `asked`: the learner tapped the button, so a lesson left part way doesn't hold it up. */
  private idle(asked: boolean): boolean {
    const a = this.app;
    return !a || (a.scr === 'path' && !a.notes && (asked || !a.hasPaused));
  }

  private async tryReload(asked = false) {
    if (!this.idle(asked)) return;
    if (this.app) {
      // Until nothing is left: flush only waits for what was queued when it was called (Codex, PR 49).
      const s = this.app.store;
      do await s.flush();
      while (s.unsaved && !s.notSaving);
      // Something couldn't be saved, or the learner has moved on meanwhile.
      if (s.notSaving || !this.idle(asked)) return;
    }
    this.ready = false;
    this.reload();
  }
}
