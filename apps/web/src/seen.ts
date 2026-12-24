/** What this device has already shown once, kept in localStorage apart from the progress log. */
export const SEEN_KEY = 'toki-pona-labels';
export const REVEAL_KEY = 'toki-pona-path-open';

/**
 * The step a first run of the tour has reached, by name (`stepId`; a new version may have moved the steps). In
 * sessionStorage: it lives through a page refresh, but opening the app afresh still starts the tour from the
 * beginning, as nothing from getting started is kept until it's finished.
 */
export const TOUR_AT_KEY = 'toki-pona-tour-at';

export function tourReached(): string | null {
  try {
    return sessionStorage.getItem(TOUR_AT_KEY);
  } catch {
    return null; // storage blocked: from the start
  }
}

export function noteTourAt(id: string) {
  try {
    sessionStorage.setItem(TOUR_AT_KEY, id);
  } catch {
    /* storage blocked: a refresh starts the tour again */
  }
}

/** Getting started is finished, or begins again: the next first run starts at the beginning. */
export function forgetTourAt() {
  try {
    sessionStorage.removeItem(TOUR_AT_KEY);
  } catch {
    /* storage blocked: nothing was kept */
  }
}

/** After a full reset, the ✨ sin! labels, the path opening up and the tour are new again (review, 2026-12-22). */
export function forgetSeen() {
  forgetTourAt();
  try {
    localStorage.removeItem(SEEN_KEY);
    localStorage.removeItem(REVEAL_KEY);
  } catch {
    /* private mode: nothing was kept */
  }
}
