import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import '@fontsource/fredoka/latin-500.css';
import '@fontsource/fredoka/latin-600.css';
import '@fontsource/nunito/latin-400.css';
import '@fontsource/nunito/latin-600.css';
import '@fontsource/nunito/latin-700.css';
import '@fontsource/nunito/latin-800.css';
import './styles.css';
import { App } from './App';
import { Controller } from './controller';
import { noteSaved, openStore, savedBefore } from './open';
import { IdbStorage } from './storage/idb';
import { MemoryStorage } from './storage/memory';
import { canSpeak } from './speech';
import { ProgressStore } from './store';
import { LoadFailed } from './ui/LoadFailed';
import { Updater } from './update';

async function main() {
  // Ask the browser not to evict our data under storage pressure. Installed PWAs and
  // engaged sites are usually granted this; it's harmless if refused.
  navigator.storage?.persist?.().catch(() => undefined);
  const updater = new Updater();
  const first = !navigator.serviceWorker?.controller;
  registerSW({
    immediate: true,
    onNeedReload: () => void updater.updated(),
    onRegisteredSW: (_url, reg) => {
      if (reg) updater.registered(reg, first);
    },
  });
  // Keep Chrome's install offer so the tour's Home Screen step can show an "Install now" button.
  // Chrome's own offer is left alone (no preventDefault), so it still appears as usual.
  addEventListener('beforeinstallprompt', (e) => {
    (window as Window & { tpInstall?: Event }).tpInstall = e;
    dispatchEvent(new Event('tp-install'));
  });
  addEventListener('appinstalled', () => {
    (window as Window & { tpInstall?: Event }).tpInstall = undefined;
    dispatchEvent(new Event('tp-install'));
  });

  // New learners start with the short English tour, once.
  const TOUR_KEY = 'toki-pona-tour';
  const seen = (() => {
    try {
      return !!localStorage.getItem(TOUR_KEY);
    } catch {
      return false; // storage blocked: show the tour, at worst again next time
    }
  })();
  const root = createRoot(document.getElementById('root')!);
  const store =
    (await openStore(() => IdbStorage.open(), savedBefore(seen))) ??
    (await new Promise<ProgressStore>((res) =>
      root.render(<LoadFailed onRetry={() => location.reload()} onSkip={() => void ProgressStore.open(new MemoryStorage([], true)).then(res)} />),
    ));
  noteSaved(store);
  const ctl = new Controller(store, Math.random, Date.now, {
    canHear: canSpeak,
    onTourDone: () => {
      try {
        localStorage.setItem(TOUR_KEY, '1');
      } catch {
        /* private mode: the tour may show again next time */
      }
    },
  });
  // Write anything pending before the page goes away.
  addEventListener('pagehide', () => void store.flush());
  // Try anything unsaved again when the app comes back, and move to a new version if one is waiting.
  document.addEventListener('visibilitychange', () => {
    void store.flush().then(() => noteSaved(store));
    if (document.visibilityState === 'visible') {
      void updater.resumed();
      void updater.check();
    }
  });
  updater.attach(ctl);

  root.render(
    <StrictMode>
      <App ctl={ctl} updater={updater} />
    </StrictMode>,
  );
}

main();

if (import.meta.env.DEV) {
  // Screen audit for checking changes in the browser (see CLAUDE.md, "Before a PR").
  void import('./dev/audit').then(({ audit }) => Object.assign(window, { __audit: audit }));
}
