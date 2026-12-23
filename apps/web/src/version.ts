/** A build of the app: its commit, what to call it (the PR it came from, or the short commit on a branch) and its date. */
export interface Build {
  id: string;
  n: string;
  d: string;
}

/** From `git log -1 --format=%H%n%cs%n%s`. Squash merges end their subject with the PR number: "Fix it (#58)". */
export function describeBuild(log: string): Build {
  const [id, d, subject = ''] = log.trim().split('\n');
  return { id, n: subject.match(/\((#\d+)\)$/)?.[1] ?? id.slice(0, 7), d };
}

declare const __BUILD__: Build | undefined;
/** The build that's running. Filled in by vite.config.ts; tests have none. */
export const BUILD: Build = typeof __BUILD__ === 'undefined' ? { id: 'test', n: '#0', d: '2026-01-01' } : __BUILD__;

/** The newest build on the site, or null when it can't be told (offline, or an unexpected answer). */
export async function fetchLatest(): Promise<Build | null> {
  try {
    const r = await fetch('/version.json', { cache: 'no-store' });
    const b = r.ok ? ((await r.json()) as Partial<Build> | null) : null;
    return typeof b?.id === 'string' && typeof b.n === 'string' ? { id: b.id, n: b.n, d: String(b.d ?? '') } : null;
  } catch {
    return null;
  }
}
