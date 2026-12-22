/** What this device has already shown once, kept in localStorage apart from the progress log. */
export const SEEN_KEY = 'toki-pona-labels';
export const REVEAL_KEY = 'toki-pona-path-open';

/** After a full reset, the ✨ sin! labels and the path opening up are new again (review, 2026-12-22). */
export function forgetSeen() {
  try {
    localStorage.removeItem(SEEN_KEY);
    localStorage.removeItem(REVEAL_KEY);
  } catch {
    /* private mode: nothing was kept */
  }
}
