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
import { IdbStorage } from './storage/idb';
import { MemoryStorage } from './storage/memory';
import type { EventStorage } from './storage/types';
import { ProgressStore } from './store';

async function openStorage(): Promise<EventStorage> {
  try {
    return await IdbStorage.open();
  } catch (e) {
    console.warn('IndexedDB unavailable; progress will not be kept', e);
    return new MemoryStorage();
  }
}

async function main() {
  // Ask the browser not to evict our data under storage pressure. Installed PWAs and
  // engaged sites are usually granted this; it's harmless if refused.
  navigator.storage?.persist?.().catch(() => undefined);
  registerSW({ immediate: true });

  const store = await ProgressStore.open(await openStorage());
  const ctl = new Controller(store);
  // Write anything pending before the page goes away.
  addEventListener('pagehide', () => void store.flush());

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App ctl={ctl} />
    </StrictMode>,
  );
}

main();
