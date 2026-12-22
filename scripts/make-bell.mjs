// Makes the da-ding played on a right answer (Joe, 2026-12-22: picked "bright bell" from two sounds).
//
//   node scripts/make-bell.mjs apps/web/public/audio/bell.mp3
//
// Two short bell notes, G5 then C6, 0.48 s in all and quieter than the words. Needs ffmpeg with libmp3lame.
import { execFileSync } from 'node:child_process';

const RATE = 44100;
const TOTAL = 0.48;
const GAP = 0.11;
const PEAK = 10 ** (-9 / 20);
/** Each partial: times the note's pitch, loudness, and how fast it fades (seconds). */
const PARTIALS = [
  [1, 1, 0.13],
  [2, 0.35, 0.08],
  [3, 0.15, 0.05],
  [5.4, 0.06, 0.02],
];

function add(out, pitch, from, gain) {
  const dur = TOTAL - from;
  const start = Math.round(from * RATE);
  for (let i = start; i < out.length; i++) {
    const t = (i - start) / RATE;
    const env = Math.min(1, t / 0.004, Math.max(0, (dur - t) / 0.03));
    for (const [m, a, d] of PARTIALS) out[i] += gain * env * a * Math.sin(2 * Math.PI * pitch * m * t) * Math.exp(-t / d);
  }
}

const file = process.argv[2];
if (!file) {
  console.error('usage: node scripts/make-bell.mjs <file.mp3>');
  process.exit(1);
}
const out = new Float32Array(Math.round(TOTAL * RATE));
add(out, 783.99, 0, 0.75);
add(out, 1046.5, GAP, 1);
const top = out.reduce((m, x) => Math.max(m, Math.abs(x)), 0);
const pcm = Buffer.from(out.map((x) => (x / top) * PEAK).buffer);
execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'f32le', '-ar', String(RATE), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '96k', file], { input: pcm });
