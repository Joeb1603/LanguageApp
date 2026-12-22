/**
 * The settings panel (the mockup's notes panel). It sits outside the immersive lessons,
 * so it uses plain English for things like backups.
 */
import { useEffect, useRef, useState } from 'react';
import { MemoryStorage } from '../storage/memory';
import { makeBackup, parseBackup } from '../store';
import { useApp } from './context';

function useStorageInfo(open: boolean) {
  const [info, setInfo] = useState<{ persisted?: boolean; usage?: number }>({});
  useEffect(() => {
    let live = true;
    (async () => {
      const persisted = await navigator.storage?.persisted?.().catch(() => undefined);
      const est = await navigator.storage?.estimate?.().catch(() => undefined);
      if (live) setInfo({ persisted, usage: est?.usage });
    })();
    return () => {
      live = false;
    };
  }, [open]);
  return info;
}

export function Settings({ open }: { open: boolean }) {
  const { ctl, act } = useApp();
  const file = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const info = useStorageInfo(open);
  const store = ctl.store;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') act({ type: 'notes' });
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  });

  const exportFile = () => {
    const blob = new Blob([JSON.stringify(makeBackup(store.events), null, 1)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `toki-pona-progress-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    setMsg(`Exported ${store.events.length} entries.`);
  };

  const importFile = async (f: File) => {
    try {
      const evs = parseBackup(await f.text());
      if (!confirm(`Replace your progress on this device with this backup (${evs.length} entries)?`)) return;
      // Memory switches to the backup at once, so leave any lesson in progress now,
      // even if saving the backup then fails (it is retried with the next save).
      const saved = store.replaceAll(evs);
      ctl.refresh(true);
      try {
        await saved;
        setMsg('Progress imported.');
      } catch {
        setMsg('Progress imported, but saving it on this device failed. It will be retried; export a backup to be safe.');
      }
    } catch (e) {
      setMsg(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <aside id="notes" className={open ? 'open' : undefined} aria-hidden={!open}>
      <button className="ib x" aria-label="Close" onClick={() => act({ type: 'notes' })}>
        ✕
      </button>
      <h2>Settings</h2>
      {/* At the top: the ! on the path's i button leads here. */}
      {store.notSaving && (
        <p className="nosave" role="alert">
          <b>Your progress isn't being saved.</b>{' '}
          {store.saveError !== null
            ? "The app keeps trying. Export a backup below now, so you don't lose it if the app closes."
            : store.storage instanceof MemoryStorage && store.storage.behind
              ? // No backup here: importing it later would replace the progress that couldn't be opened (review, PR 49).
                "Your saved progress couldn't be opened, so what you do now is gone when you close the app. Close it fully and reopen it to try again."
              : "The app can't use this device's storage, so what you do now is gone when you close it. Export a backup to keep it."}
        </p>
      )}
      <button className="btn" style={{ marginBottom: 12 }} onClick={() => act({ type: 'tour' })}>
        Show the tour again
      </button>
      <button className="btn" style={{ marginBottom: 12 }} onClick={() => act({ type: 'test' })}>
        Take the placement test
      </button>
      <ol>
        <li>
          <b>Your progress</b> is saved on this device only, as a history of your answers. No account is needed.
          {info.persisted === false && ' Your browser may clear it if space runs low, so export a backup now and then.'}
          {info.persisted === true && ' Your browser has agreed to keep it.'}
        </li>
        <li>
          <b>Backups.</b> Export saves a backup of your whole history. Import restores a backup instead of merging it with existing progress.
        </li>
        <li>
          <b>Moving from Safari to the Home Screen app on iPhone?</b> Your progress stays in Safari unless you move it. Tap <b>Export</b> in
          Safari, then open the Home Screen app and tap <b>Import</b> in Settings. (A new app opens on the tour: skip it, answer No, then close the lesson to reach the <b>i</b> button.) Import replaces any progress already in the Home Screen app.
        </li>
        <li>
          <b>Tap any underlined word</b> for a picture hint and its sound. On buttons, press and hold.
        </li>
        <li>
          <b>Pronunciation.</b> The speaker plays recordings of each word by kala Asi, from{' '}
          <a href="https://linku.la" target="_blank" rel="noreferrer">
            Linku
          </a>{' '}
          (
          <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">
            CC BY-SA 4.0
          </a>
          ). A word with no recording yet uses your device's Italian voice, which is close to toki pona. Switch the second
          spelling line with the TOH-kee toggle on the path.
        </li>
      </ol>
      {msg && <small role="status">{msg}</small>}
      <div className="row" style={{ marginBottom: 10 }}>
        <button className="btn gh" onClick={exportFile}>
          Export
        </button>
        <button className="btn gh" onClick={() => file.current?.click()}>
          Import
        </button>
      </div>
      <input
        ref={file}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (f) importFile(f);
        }}
      />
      <button
        className="btn gh"
        onClick={() => {
          if (confirm('Reset all progress on this device? Export a backup first if you might want it back.')) act({ type: 'reset' });
        }}
      >
        Reset progress
      </button>
      <small style={{ marginTop: 14 }}>
        Storage: {store.storage.kind === 'indexeddb' ? 'this device' : 'this tab only (storage is unavailable)'} · {store.events.length} entries
      </small>
    </aside>
  );
}
