import { PH } from './content';

/** A word reduced to its key: lowercase letters, digits and underscores only. */
export const clean = (w: string): string => w.toLowerCase().replace(/[^a-z0-9_]/g, '');

/** Normalises typed answers: lowercase, punctuation to spaces, single spaces. ali is ale's other spelling. */
export const norm = (s: string): string =>
  s.toLowerCase().replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim().replace(/\bali\b/g, 'ale');

/** Pronunciation spelling of a phrase; blanks (containing _) become ___, and a list keeps its commas. */
export const ph = (t: string): string =>
  t
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => (w.includes('_') ? '___' : (PH[clean(w)] || clean(w)) + (w.endsWith(',') ? ',' : '')))
    .join(' ');

/** A fill-in question with its blank filled in. */
export const full = (q: { q: string; a: string }): string => q.q.replace('_', q.a);
