import type { Controller } from './controller';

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
 */
export class Updater {
  private ready = false;
  private app: App | null = null;
  constructor(private reload: () => void = () => location.reload()) {}

  /** The app has started; until then there is nothing to lose. */
  attach(app: App) {
    this.app = app;
  }

  /** A new version has been installed. */
  async updated() {
    this.ready = true;
    if (!this.app || this.app.runSerial === 0) await this.tryReload();
  }

  /** The app came back to the front. */
  async resumed() {
    if (this.ready) await this.tryReload();
  }

  private idle(): boolean {
    const a = this.app;
    return !a || (a.scr === 'path' && !a.notes && !a.hasPaused);
  }

  private async tryReload() {
    if (!this.idle()) return;
    if (this.app) {
      // Until nothing is left: flush only waits for what was queued when it was called (Codex, PR 49).
      const s = this.app.store;
      do await s.flush();
      while (s.unsaved && !s.notSaving);
      // Something couldn't be saved, or the learner has moved on meanwhile.
      if (s.notSaving || !this.idle()) return;
    }
    this.ready = false;
    this.reload();
  }
}
