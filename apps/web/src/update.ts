import type { Controller } from './controller';
import { BUILD, fetchLatest, type Build } from './version';

/** How often a tap on the update button checks that the new version is still downloading; if it isn't, it reloads anyway. */
export const LOAD_WAIT_MS = 1_000;
/** How long after the app is opened or brought to the front it may still reload by itself. Later, someone is using it. */
export const FRESH_MS = 10_000;

/** What the updater uses of the service worker's registration. */
type Registration = Pick<ServiceWorkerRegistration, 'update' | 'installing' | 'waiting' | 'active'>;

/** What the updater needs from the app, so tests can stand in for it. */
type App = Pick<Controller, 'scr' | 'notes' | 'hasPaused' | 'runSerial' | 'store'>;

declare global {
  interface Window {
    /** index.html's repair. `go` is asked, once everything has downloaded, if it may reload; `other`: only for a different version. */
    tpMend?: (go: () => boolean | Promise<boolean>, other?: boolean) => Promise<boolean>;
  }
}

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
  private reg: Registration | null = null;
  /** Checks still running: until one answers, the registration doesn't show a new version as installing (Codex, PR 60). */
  private looking = 0;
  /** When the app was last opened or brought to the front. */
  private front = Date.now();
  /** What the version label shows: is there a newer version (null: can't tell), what it's called, is it being loaded. */
  state: { newer: boolean | null; n?: string; loading: boolean } = { newer: null, loading: false };
  private latest: Build | null = null;
  private listeners = new Set<() => void>();
  private checks = 0;
  private installed: (() => void) | null = null;
  constructor(
    private reload: () => void = () => location.reload(),
    private getLatest: () => Promise<Build | null> = fetchLatest,
    /** Fetches the app afresh from the site and opens it (index.html); false if it can't. */
    private mend: (go: () => Promise<boolean>) => Promise<boolean> = async (go) => (await window.tpMend?.(go, true)) ?? false,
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

  /** The service worker is registered. `first`: this visit is the one installing the app, so there's nothing to update. */
  registered(reg: Registration, first: boolean) {
    this.reg = reg;
    // A new version already downloading when the page opened: the plugin only reports ones that start later.
    const w = reg.installing ?? reg.waiting;
    if (w && !first) w.addEventListener('statechange', () => w.state === 'activated' && void this.updated());
  }

  /** Asks the browser to download a new version if there is one. Offline, the next check tries again. */
  private look() {
    if (!this.reg) return;
    this.looking++;
    this.reg
      .update()
      .catch(() => undefined)
      .finally(() => this.looking--);
  }

  /** Asks the site for its newest version. An app that stays open never looks by itself (Joe, 2026-12-23). */
  async check() {
    const n = ++this.checks;
    this.look();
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
      this.look();
      // Reloading while it's still downloading would only open the old version again (review, 2026-12-23).
      do
        await new Promise<void>((res) => {
          this.installed = res;
          setTimeout(res, LOAD_WAIT_MS);
        });
      while (!this.ready && (this.looking || this.reg?.installing || this.reg?.waiting || this.reg?.active?.state === 'activating'));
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
    if (!this.app || (this.app.runSerial === 0 && Date.now() - this.front < FRESH_MS)) await this.tryReload();
  }

  /** The app came back to the front. */
  async resumed() {
    this.front = Date.now();
    if (this.ready) await this.tryReload();
  }

  /** `asked`: the learner tapped the button, so a lesson left part way, or Settings open beside the path, doesn't hold it up. */
  private idle(asked: boolean): boolean {
    const a = this.app;
    return !a || (a.scr === 'path' && (asked || (!a.notes && !a.hasPaused)));
  }

  /** Everything is saved and the learner is still on the path. */
  private async clear(asked: boolean): Promise<boolean> {
    if (!this.idle(asked)) return false;
    if (this.app) {
      // Until nothing is left: flush only waits for what was queued when it was called (Codex, PR 49).
      const s = this.app.store;
      do await s.flush();
      while (s.unsaved && !s.notSaving);
      // Something couldn't be saved, or the learner has moved on meanwhile.
      if (s.notSaving || !this.idle(asked)) return false;
    }
    return true;
  }

  private async tryReload(asked = false) {
    if (!(await this.clear(asked))) return;
    // Asked for, but nothing was downloaded (the update failed, or saved an old page in the middle of a deploy): opening the
    // saved copy again would change nothing, so get the app afresh (Joe, 2026-12-23).
    if (asked && !this.ready && ((await this.mend(() => this.clear(true))) || !(await this.clear(true)))) return;
    this.ready = false;
    this.reload();
  }
}
