/**
 * Slows a recording down without lowering its voice (Joe, 2026-12-29: "a slower button", a speaker with a tortoise).
 * Short overlapping pieces of it are laid out further apart, each taken from where it best carries on the wave of
 * the one before (WSOLA), so nothing warbles or clicks. Playing it slower instead would make the voice deep.
 */
const HOP = 0.02;
/** How far a piece may move to line up: one wave of a deep voice (100 Hz). */
const SEEK = 0.01;

export function stretch(d: Float32Array, rate: number, times: number): Float32Array {
  const hop = Math.round(HOP * rate);
  const seek = Math.round(SEEK * rate);
  const out = new Float32Array(Math.round(d.length * times));
  // Enough to line two pieces up, and quick on a phone: every few samples, then every one near the best.
  const skip = Math.max(1, Math.round(rate / 11025));
  const at = (i: number) => (i >= 0 && i < d.length ? d[i] : 0);
  /** How well a piece from `i` carries on from the one before, which went on to `next`. */
  const like = (i: number, next: number) => {
    let dot = 0;
    let sq = 1e-9;
    for (let j = 0; j < hop; j += skip) {
      const v = at(i + j);
      dot += v * at(next + j);
      sq += v * v;
    }
    return dot / Math.sqrt(sq);
  };
  let from = 0;
  for (let o = 0; o < out.length; o += hop) {
    const next = from + (o ? hop : 0);
    const want = Math.round(o / times);
    let best = want;
    if (o) {
      let top = like(want, next);
      const look = (i: number) => {
        const v = like(i, next);
        if (v > top) [top, best] = [v, i];
      };
      for (let i = want - seek; i <= want + seek; i += skip) look(i);
      for (let i = best - skip + 1, end = best + skip; i < end; i++) look(i);
    }
    // The piece before fades out as this one fades in.
    for (let j = 0; j < hop && o + j < out.length; j++) {
      const up = o ? 0.5 - 0.5 * Math.cos((Math.PI * j) / hop) : 1;
      out[o + j] = at(best + j) * up + (o ? at(next + j) * (1 - up) : 0);
    }
    from = best;
  }
  return out;
}
