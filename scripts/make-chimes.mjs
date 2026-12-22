// Makes the app's two chimes (Joe, 2026-12-22), into the folder given. Needs ffmpeg with libmp3lame.
//
//   node scripts/make-chimes.mjs apps/web/public/audio
//
// bell.mp3: the da-ding on a right answer, two bell notes, G5 then C6, 0.48 s.
// wood.mp3: on leaving a new word's card, two soft wooden notes, C5 then G5, 0.34 s.
// Both are quieter than the words.
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const RATE = 44100;
/** The second note starts this long after the first (seconds). */
const GAP = 0.11;
/** partials: times the note's pitch, loudness, and how fast it fades (seconds). peak: in dB. */
const CHIMES = {
  bell: { notes: [783.99, 1046.5], total: 0.48, peak: -9, partials: [[1, 1, 0.13], [2, 0.35, 0.08], [3, 0.15, 0.05], [5.4, 0.06, 0.02]] },
  wood: { notes: [523.25, 783.99], total: 0.34, peak: -7, partials: [[1, 1, 0.075], [3.93, 0.3, 0.02], [9.2, 0.08, 0.008]] },
};

function add(out, partials, pitch, from, gain) {
  const dur = out.length / RATE - from;
  const start = Math.round(from * RATE);
  for (let i = start; i < out.length; i++) {
    const t = (i - start) / RATE;
    const env = Math.min(1, t / 0.004, Math.max(0, (dur - t) / 0.03));
    for (const [m, a, d] of partials) out[i] += gain * env * a * Math.sin(2 * Math.PI * pitch * m * t) * Math.exp(-t / d);
  }
}

const dir = process.argv[2];
if (!dir) {
  console.error('usage: node scripts/make-chimes.mjs <folder>');
  process.exit(1);
}
for (const [name, { notes, total, peak, partials }] of Object.entries(CHIMES)) {
  const out = new Float32Array(Math.round(total * RATE));
  add(out, partials, notes[0], 0, 0.75);
  add(out, partials, notes[1], GAP, 1);
  const top = out.reduce((m, x) => Math.max(m, Math.abs(x)), 0);
  const pcm = Buffer.from(out.map((x) => (x / top) * 10 ** (peak / 20)).buffer);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'f32le', '-ar', String(RATE), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '96k', join(dir, `${name}.mp3`)], { input: pcm });
}
