// Trims the silence around each word recording, so words read one after another in a sentence don't
// leave long gaps (Joe, 2026-12-21: "jan li moku" had too long a pause between words). Linku's clips
// carry about 0.3 s of silence at the end and some (e, en) up to 0.2 s at the start.
//
//   node scripts/trim-audio.mjs apps/web/public/audio/moku.mp3 [...more files]
//
// Keeps 20 ms before the word and 60 ms after it (where it falls below -40 dB, in 10 ms windows), fades
// the last 30 ms so the cut doesn't click, and writes the file back in place. Run it once on each new
// recording from lipu-linku/ijo (pitfall 59), not again on a trimmed one. Needs ffmpeg with libmp3lame.
import { execFileSync } from 'node:child_process';
import { renameSync } from 'node:fs';

const RATE = 44100;
const WIN = RATE / 100;
const FLOOR = 32768 * 10 ** (-40 / 20);
const LEAD = 0.02;
const TAIL = 0.06;
const FADE = 0.03;

/** Where the word starts and ends, in seconds. */
function edges(file) {
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-ac', '1', '-ar', String(RATE), '-f', 's16le', '-'], { maxBuffer: 1 << 26 });
  const pcm = new Int16Array(raw.buffer, raw.byteOffset, raw.length >> 1);
  let first = -1;
  let last = -1;
  for (let i = 0; i < pcm.length; i += WIN) {
    const end = Math.min(i + WIN, pcm.length);
    let sum = 0;
    for (let j = i; j < end; j++) sum += pcm[j] * pcm[j];
    if (Math.sqrt(sum / (end - i)) > FLOOR) {
      if (first < 0) first = i;
      last = end;
    }
  }
  if (first < 0) throw new Error(`${file}: no sound found`);
  return { from: first / RATE, to: last / RATE, length: pcm.length / RATE };
}

const files = process.argv.slice(2);
if (!files.length) {
  console.error('usage: node scripts/trim-audio.mjs <file.mp3>...');
  process.exit(1);
}
for (const f of files) {
  const e = edges(f);
  const start = Math.max(0, e.from - LEAD);
  const end = Math.min(e.length, e.to + TAIL);
  const filter = `atrim=start=${start.toFixed(3)}:end=${end.toFixed(3)},asetpts=PTS-STARTPTS,afade=t=out:st=${(end - start - FADE).toFixed(3)}:d=${FADE}`;
  const tmp = `${f}.tmp.mp3`;
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', f, '-af', filter, '-map_metadata', '-1', '-c:a', 'libmp3lame', '-q:a', '2', tmp]);
  renameSync(tmp, f);
  console.log(`${f}: ${e.length.toFixed(2)} s -> ${(end - start).toFixed(2)} s`);
}
