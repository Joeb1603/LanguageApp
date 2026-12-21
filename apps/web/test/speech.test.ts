// Joe, 2026-12-21: a tap sometimes seemed to do nothing, and the next tap answered the question after.
// Starting a recording can hold up an iPhone before the tap's new screen shows, so once sound is allowed,
// clips start after the screen has updated. The first still starts from the tap, which iPhones need.
import { afterEach, describe, expect, it, vi } from 'vitest';

class FakeAudio {
  static played: string[] = [];
  src = '';
  onended: (() => void) | null = null;
  play() {
    FakeAudio.played.push(this.src.split('/').pop()!);
    return Promise.resolve();
  }
  pause() {}
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.resetModules();
});

describe('word recordings and taps', () => {
  it('start the first clip from the tap, and later ones only after the screen has updated', async () => {
    vi.useFakeTimers();
    FakeAudio.played = [];
    vi.stubGlobal('Audio', FakeAudio);
    vi.stubGlobal('requestAnimationFrame', (f: () => void) => setTimeout(f, 16));
    const { say } = await import('../src/speech');

    say('suno', false);
    expect(FakeAudio.played).toEqual(['suno.mp3']);
    await vi.advanceTimersByTimeAsync(0); // the clip has played: sound is allowed now

    say('telo', false);
    expect(FakeAudio.played).toEqual(['suno.mp3']); // not yet: the screen updates first
    await vi.advanceTimersByTimeAsync(20);
    expect(FakeAudio.played).toEqual(['suno.mp3', 'telo.mp3']);
  });

  it('drop a waiting clip when something newer is said, or when muted', async () => {
    vi.useFakeTimers();
    FakeAudio.played = [];
    vi.stubGlobal('Audio', FakeAudio);
    vi.stubGlobal('requestAnimationFrame', (f: () => void) => setTimeout(f, 16));
    const { say, stopSpeaking } = await import('../src/speech');
    say('suno', false);
    await vi.advanceTimersByTimeAsync(0);

    say('telo', false);
    say('jan', false);
    await vi.advanceTimersByTimeAsync(20);
    expect(FakeAudio.played).toEqual(['suno.mp3', 'jan.mp3']);

    say('moku', false);
    stopSpeaking();
    await vi.advanceTimersByTimeAsync(20);
    expect(FakeAudio.played).toEqual(['suno.mp3', 'jan.mp3']);
  });
});

describe('word recordings blocked again', () => {
  it('start from the tap again once iOS takes sound back', async () => {
    vi.useFakeTimers();
    let block = false;
    const played: string[] = [];
    class A extends FakeAudio {
      play() {
        if (block) return Promise.reject(Object.assign(new Error('no'), { name: 'NotAllowedError' }));
        played.push(this.src.split('/').pop()!);
        return Promise.resolve();
      }
    }
    vi.stubGlobal('Audio', A);
    vi.stubGlobal('requestAnimationFrame', (f: () => void) => setTimeout(f, 16));
    const { say } = await import('../src/speech');
    say('suno', false);
    await vi.advanceTimersByTimeAsync(0);
    block = true;
    say('telo', false);
    await vi.advanceTimersByTimeAsync(20); // refused
    block = false;
    say('jan', false);
    expect(played).toEqual(['suno.mp3', 'jan.mp3']); // straight from the tap
  });
});

describe('a sentence cut off by iOS taking sound back', () => {
  it('lets the next clip start from its tap (Codex, PR 40)', async () => {
    vi.useFakeTimers();
    let block = false;
    const played: string[] = [];
    let last: { onended: (() => void) | null } | null = null;
    class A extends FakeAudio {
      constructor() {
        super();
        last = this;
      }
      play() {
        if (block) return Promise.reject(Object.assign(new Error('no'), { name: 'NotAllowedError' }));
        played.push(this.src.split('/').pop()!);
        return Promise.resolve();
      }
    }
    vi.stubGlobal('Audio', A);
    vi.stubGlobal('requestAnimationFrame', (f: () => void) => setTimeout(f, 16));
    const { say } = await import('../src/speech');
    say('jan li moku', false);
    await vi.advanceTimersByTimeAsync(0);
    block = true;
    last!.onended!(); // "li" is refused mid-sentence
    await vi.advanceTimersByTimeAsync(0);
    block = false;
    say('telo', false);
    expect(played).toEqual(['jan.mp3', 'telo.mp3']); // straight from the tap
  });
});

// Joe, 2026-12-21: "jan li moku" still had long gaps after the clips were trimmed. Chaining clips on one
// audio element waited for each next file to load on an iPhone, so sentences now play through Web Audio,
// each word scheduled to start the moment the one before ends.
describe('sentences through Web Audio', () => {
  type Started = { w: string; at: number; from: number; len: number; stopped: boolean };
  function fakeWebAudio(state = 'running') {
    const started: Started[] = [];
    const rate = 1000;
    class Ctx {
      state = state;
      currentTime = 5;
      destination = {};
      resume() {
        this.state = 'running';
        return Promise.resolve();
      }
      createBuffer() {
        return {};
      }
      createGain() {
        const gain = { setValueAtTime() {}, linearRampToValueAtTime() {} };
        return { gain, connect() {} };
      }
      createBufferSource() {
        const n: { buffer: { w?: string } | null; connect(): void; start(at: number, from?: number, len?: number): void; stop(): void } = {
          buffer: null,
          connect() {},
          start(at, from = 0, len = 0) {
            if (n.buffer?.w) started.push({ w: n.buffer.w, at, from, len, stopped: false });
          },
          stop() {
            const s = started.find((x) => x.w === n.buffer?.w);
            if (s) s.stopped = true;
          },
        };
        return n;
      }
      // Each clip: 0.1 s of silence, 0.4 s of word, 0.3 s of silence (as Linku's untrimmed ones were).
      decodeAudioData(b: ArrayBuffer, ok: (x: unknown) => void) {
        const w = new TextDecoder().decode(b);
        const d = new Float32Array(800);
        d.fill(0.5, 100, 500);
        ok({ w, sampleRate: rate, duration: 0.8, getChannelData: () => d });
      }
    }
    vi.stubGlobal('window', { AudioContext: Ctx });
    vi.stubGlobal('fetch', (u: string) => {
      const w = u.split('/').pop()!.replace('.mp3', '');
      return Promise.resolve({ ok: true, arrayBuffer: () => Promise.resolve(new TextEncoder().encode(w).buffer) });
    });
    return started;
  }

  it('play each word as the one before ends, with no gap but the word edges', async () => {
    FakeAudio.played = [];
    vi.stubGlobal('Audio', FakeAudio);
    const started = fakeWebAudio();
    const { say, unlockAudio } = await import('../src/speech');
    unlockAudio(); // the learner's first tap
    say('jan li moku', false);
    await vi.waitFor(() => expect(started).toHaveLength(3));
    expect(FakeAudio.played).toEqual([]); // not the element
    expect(started.map((x) => x.w)).toEqual(['jan', 'li', 'moku']);
    for (const x of started) {
      expect(x.from).toBeCloseTo(0.09); // 10 ms before the word
      expect(x.len).toBeCloseTo(0.44); // the word and 30 ms after it
    }
    // Back to back: each starts exactly where the one before ends.
    expect(started[1].at).toBeCloseTo(started[0].at + started[0].len);
    expect(started[2].at).toBeCloseTo(started[1].at + started[1].len);
  });

  it('stop when moving on', async () => {
    vi.stubGlobal('Audio', FakeAudio);
    const started = fakeWebAudio();
    const { say, stopSpeaking, unlockAudio } = await import('../src/speech');
    unlockAudio();
    say('jan li moku', false);
    await vi.waitFor(() => expect(started).toHaveLength(3));
    stopSpeaking();
    expect(started.every((x) => x.stopped)).toBe(true);
  });

  it('fall back to the audio element before a tap has started Web Audio', async () => {
    FakeAudio.played = [];
    vi.stubGlobal('Audio', FakeAudio);
    const started = fakeWebAudio('suspended');
    const { say } = await import('../src/speech');
    say('jan li moku', false);
    expect(FakeAudio.played).toEqual(['jan.mp3']);
    expect(started).toEqual([]);
  });
});
