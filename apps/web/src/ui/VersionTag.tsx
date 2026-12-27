import { labelLearned } from '@toki/core';
import { useContext, useEffect, useSyncExternalStore } from 'react';
import { BUILD } from '../version';
import { Icon, NewBadge } from './common';
import { UpdaterContext, useApp } from './context';

/**
 * Which version is running, in the path's top bar, for now (Joe, 2026-12-23): the PR it came from and its date.
 * ✓ means it's the newest, no mark means that couldn't be checked, and a newer one turns it into a button that
 * loads it, with the ✨ sin! badge (Joe, 2026-12-27; only ✨ until sin is learned). Numbers and icons only: there's no English on the path.
 */
export function VersionTag() {
  const up = useContext(UpdaterContext);
  return up && <Tag up={up} />;
}

function Tag({ up }: { up: NonNullable<React.ContextType<typeof UpdaterContext>> }) {
  const s = useSyncExternalStore(up.subscribe, up.getState);
  // Reloading would lose progress that isn't being saved, so there's no button then: only the numbers.
  const { ctl, p } = useApp();
  const held = ctl.store.notSaving;
  // Every time the path opens; main.tsx also checks when the app comes back to the front.
  useEffect(() => void up.check(), [up]);
  if (s.newer && !held)
    return (
      <button className={`ver up${s.loading ? ' ld' : ''}`} aria-label={`version ${BUILD.n}, update to ${s.n ?? 'the new version'}`} aria-busy={s.loading} onClick={() => void up.load()}>
        <Icon n="redo" />
        <span>
          <small>{BUILD.n} →</small>
          {s.n && <b>{s.n}</b>}
        </span>
        {!s.loading && <NewBadge words={labelLearned(p, 'sin!')} />}
      </button>
    );
  return (
    <span className="ver" data-testid="version">
      <b>
        {BUILD.n}
        {s.newer && ` → ${s.n ?? ''}`}
        {s.newer === false && <span aria-label="latest version"> ✓</span>}
      </b>
      <small>{BUILD.d}</small>
    </span>
  );
}
