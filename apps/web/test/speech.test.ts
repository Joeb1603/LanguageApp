// Joe, 2026-12-21: a tap sometimes seemed to do nothing, and the next tap answered the question after.
// Starting a recording can hold up an iPhone before the tap's new screen shows, so once sound is allowed,
// clips start after the screen has updated. The first still starts from the tap, which iPhones need.
import { afterEach, describe, expect, it, vi } from 'vitest';

class FakeAudio {
  static played: string[] = [];
  src = '';
  onended: (() => void) | null = null;
  removeAttribute(k: string) {
    if (k === 'src') this.src = '';
  }
  load() {}
  play() {
    FakeAudio.played.push(this.src.split('/').pop()!);
    return Promise.resolve();
  }
  pause() {}
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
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

function fakeDecoder() {
  // Each clip: 0.1 s of silence, 0.4 s of word, 0.3 s of silence (as Linku's untrimmed ones were), at 1000 Hz.
  class Off {
    decodeAudioData(b: ArrayBuffer, ok: (x: unknown) => void) {
      const d = new Float32Array(800);
      d.fill(0.5, 100, 500);
      void b;
      ok({ sampleRate: 1000, getChannelData: () => d });
    }
  }
  vi.stubGlobal('window', { OfflineAudioContext: Off });
  vi.stubGlobal('fetch', () => Promise.resolve({ ok: true, arrayBuffer: () => Promise.resolve(new ArrayBuffer(1)) }));
  const blobs: Blob[] = [];
  vi.spyOn(URL, 'createObjectURL').mockImplementation((b) => (blobs.push(b as Blob), `blob:${blobs.length}`));
  vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined);
  return blobs;
}

// Joe, 2026-12-21: "jan li moku" still had long gaps after the clips were trimmed: chaining a clip per word
// waited for each next file to load on an iPhone. Then live Web Audio was silent on his iPhone. Now each
// sentence's words are decoded ahead and joined into one clip, played by the same element as single words.
describe('sentences as one joined clip', () => {
  it('play a sentence as one clip, each word straight after the one before', async () => {
    FakeAudio.played = [];
    vi.stubGlobal('Audio', FakeAudio);
    const blobs = fakeDecoder();
    const { say, prepareClips } = await import('../src/speech');
    await prepareClips();
    say('jan li moku', false);
    expect(FakeAudio.played).toEqual(['blob:1']); // one clip, from the tap
    // Each word keeps 10 ms before and 30 ms after its sound: 3 × 0.44 s at 1000 Hz, 16-bit, after a 44-byte header.
    expect(blobs[0].size).toBe(44 + 3 * 440 * 2);
  });

  it('play single words from their own file', async () => {
    FakeAudio.played = [];
    vi.stubGlobal('Audio', FakeAudio);
    fakeDecoder();
    const { say, prepareClips } = await import('../src/speech');
    await prepareClips();
    say('suno', false);
    expect(FakeAudio.played).toEqual(['suno.mp3']);
  });

  it('fall back to the words one by one when a joined clip will not play', async () => {
    const played: string[] = [];
    class A extends FakeAudio {
      play() {
        played.push(this.src.split('/').pop()!);
        if (this.src.startsWith('blob:')) return Promise.reject(Object.assign(new Error('no'), { name: 'NotSupportedError' }));
        return Promise.resolve();
      }
    }
    vi.stubGlobal('Audio', A);
    fakeDecoder();
    const { say, prepareClips } = await import('../src/speech');
    await prepareClips();
    say('jan li moku', false);
    await Promise.resolve();
    await Promise.resolve();
    expect(played).toEqual(['blob:1', 'jan.mp3']);
  });

  it('chain the words while they are still being decoded', async () => {
    FakeAudio.played = [];
    vi.stubGlobal('Audio', FakeAudio);
    fakeDecoder();
    const { say } = await import('../src/speech');
    say('jan li moku', false);
    expect(FakeAudio.played).toEqual(['jan.mp3']);
  });
});

// Joe, 2026-12-21: "the audio is playing as music". A finished clip left in the audio element kept the app
// in the iPhone's Now Playing on the lock screen, with a play button. The element lets go of it once done.
describe('Now Playing on iPhone', () => {
  it('lets go of the clip once a word or sentence has finished, or is stopped', async () => {
    let last: FakeAudio | null = null;
    class A extends FakeAudio {
      constructor() {
        super();
        last = this;
      }
    }
    vi.stubGlobal('Audio', A);
    const { say, stopSpeaking } = await import('../src/speech');
    say('jan li moku', false);
    const a = last as unknown as FakeAudio;
    expect(a.src).toContain('jan.mp3');
    a.onended!(); // li
    a.onended!(); // moku
    expect(a.src).toContain('moku.mp3');
    a.onended!(); // done
    expect(a.src).toBe('');
    say('suno', false);
    expect(a.src).toContain('suno.mp3');
    stopSpeaking();
    expect(a.src).toBe('');
  });
});

// Joe, 2026-12-22: "a da ding when you get an answer right". It must not talk over the word, must follow the
// mute button, and must use the words' own audio element (live Web Audio is silent on iPhones, pitfall 69).
describe('the right-answer da-ding', () => {
  it('plays before the word, and lets go of its clip after', async () => {
    let last: FakeAudio | null = null;
    class A extends FakeAudio {
      constructor() {
        super();
        last = this;
      }
    }
    FakeAudio.played = [];
    vi.stubGlobal('Audio', A);
    const { say } = await import('../src/speech');
    say('suno', false, 'bell');
    const a = last as unknown as FakeAudio;
    expect(FakeAudio.played).toEqual(['bell.mp3']);
    a.onended!();
    expect(FakeAudio.played).toEqual(['bell.mp3', 'suno.mp3']);
    a.onended!();
    expect(a.src).toBe(''); // out of the iPhone's Now Playing (pitfall 71)
  });

  it('still plays the word from its recording when only the bell fails to load (review)', async () => {
    const played: string[] = [];
    class A extends FakeAudio {
      play() {
        played.push(this.src.split('/').pop()!);
        if (this.src.endsWith('bell.mp3')) return Promise.reject(Object.assign(new Error('no'), { name: 'NotSupportedError' }));
        return Promise.resolve();
      }
    }
    vi.stubGlobal('Audio', A);
    const { say } = await import('../src/speech');
    say('suno', false, 'bell');
    await Promise.resolve();
    await Promise.resolve();
    expect(played).toEqual(['bell.mp3', 'suno.mp3']);
  });

  it('is silent when muted', async () => {
    FakeAudio.played = [];
    vi.stubGlobal('Audio', FakeAudio);
    const { say } = await import('../src/speech');
    say('suno', true, 'bell');
    expect(FakeAudio.played).toEqual([]);
  });

  // Joe, 2026-12-22: the soft wood sound on a new word's sona! button.
  it('the new-word sound plays before the next word, or alone', async () => {
    let last: FakeAudio | null = null;
    class A extends FakeAudio {
      constructor() {
        super();
        last = this;
      }
    }
    FakeAudio.played = [];
    vi.stubGlobal('Audio', A);
    const { say } = await import('../src/speech');
    say('', false, 'wood');
    const a = last as unknown as FakeAudio;
    expect(FakeAudio.played).toEqual(['wood.mp3']);
    a.onended!();
    expect(a.src).toBe('');
    say('suno', false, 'wood');
    a.onended!();
    expect(FakeAudio.played).toEqual(['wood.mp3', 'wood.mp3', 'suno.mp3']);
    FakeAudio.played = [];
    say('', true, 'wood');
    expect(FakeAudio.played).toEqual([]);
  });
});

// Joe, 2026-12-22: the da-ding and the word blocks started late, a word played on over the next question, and the
// player was still on the lock screen. Decoded clips now play live (Web Audio), from the tap, on phones that let
// a page say it plays media; the audio element is the fallback.
describe('live sound', () => {
  const nodes: { start: number; stop: number; len: number }[] = [];
  const ctxs: FakeCtx[] = [];
  let first: 'running' | 'suspended' = 'running';
  let resumes = true;
  class FakeCtx {
    state: string = first;
    currentTime = 0;
    destination = {};
    constructor() {
      ctxs.push(this);
    }
    resume() {
      return Promise.resolve().then(() => void (resumes && (this.state = 'running')));
    }
    // Like the real one, it goes on saying 'running' until its pause has gone through.
    suspend() {
      return Promise.resolve().then(() => void (this.state = 'suspended'));
    }
    createBuffer(_: number, length: number) {
      return { length, duration: length / 1000, copyToChannel() {} };
    }
    createGain() {
      return { gain: { setValueAtTime() {}, linearRampToValueAtTime() {} }, connect: (x: unknown) => x };
    }
    createBufferSource() {
      const n = { start: 0, stop: 0, len: 0 };
      nodes.push(n);
      return {
        set buffer(b: { length: number }) {
          n.len = b.length;
        },
        connect: (x: unknown) => x,
        start: () => n.start++,
        stop: () => n.stop++,
      };
    }
  }
  async function live(navigator?: object) {
    nodes.length = ctxs.length = 0;
    FakeAudio.played = [];
    vi.stubGlobal('Audio', FakeAudio);
    vi.stubGlobal('AudioContext', FakeCtx);
    if (navigator) vi.stubGlobal('navigator', navigator);
    fakeDecoder();
    const m = await import('../src/speech');
    await m.prepareClips();
    return m;
  }
  afterEach(() => {
    first = 'running';
    resumes = true;
  });

  it('starts in the tap itself, chime and words as one sound with no gaps, without loading a clip', async () => {
    const { say } = await live();
    say('jan li moku', false, 'bell');
    expect(FakeAudio.played).toEqual([]);
    expect(nodes.length).toBe(1);
    expect(nodes[0].start).toBe(1);
    // Words keep 10 ms before and 30 ms after, as in the joined clip (pitfall 69); the chime starts at once.
    expect(nodes[0].len).toBe(430 + 3 * 440);
    say('jan', false); // a word block
    expect(nodes[0].stop).toBe(1);
    expect(nodes[1].start).toBe(1);
  });

  it('moving on stops the da-ding and the word waiting behind it', async () => {
    const { say, stopSpeaking } = await live();
    say('jan', false, 'bell');
    stopSpeaking();
    expect(nodes.map((n) => n.stop)).toEqual([1]);
    expect(FakeAudio.played).toEqual([]);
  });

  it('lets go of the phone when the app is hidden or muted, and wakes on the next press', async () => {
    const audioSession = { type: 'auto' };
    const { say, restAudio, wakeAudio } = await live({ userAgent: 'iPhone', audioSession });
    wakeAudio();
    expect(ctxs.length).toBe(0); // nothing is held until something is said
    say('suno', false);
    expect(audioSession.type).toBe('playback'); // or the silent switch mutes it (pitfall 69)
    const tick = () => Promise.resolve().then(() => undefined);
    restAudio();
    await tick();
    expect([ctxs[0].state, audioSession.type]).toEqual(['suspended', 'auto']);
    wakeAudio();
    await tick();
    expect([ctxs[0].state, audioSession.type]).toEqual(['running', 'playback']);
    // Back at once, while it still says 'running' (review): it wakes all the same.
    restAudio();
    wakeAudio();
    await tick();
    expect([ctxs[0].state, audioSession.type]).toEqual(['running', 'playback']);
    // A sound while muted (the tour's speaker demo) doesn't make later presses take the phone's sound (review).
    restAudio();
    await tick();
    wakeAudio(true);
    await tick();
    expect(audioSession.type).toBe('auto');
    restAudio(true);
    wakeAudio();
    await tick();
    expect([ctxs[0].state, audioSession.type]).toEqual(['suspended', 'auto']); // muted: other apps' music is left alone
  });

  it('lets go after a quiet spell, but not between questions (review)', async () => {
    const audioSession = { type: 'auto' };
    const { say, wakeAudio } = await live({ userAgent: 'iPhone', audioSession });
    vi.useFakeTimers();
    say('suno', false);
    await vi.advanceTimersByTimeAsync(15_000);
    say('jan', false);
    await vi.advanceTimersByTimeAsync(15_000);
    expect([ctxs[0].state, audioSession.type]).toEqual(['running', 'playback']);
    await vi.advanceTimersByTimeAsync(6_000);
    expect([ctxs[0].state, audioSession.type]).toEqual(['suspended', 'auto']);
    // A press that says nothing (Settings, scrolling the path) wakes it, but not for good (Codex, PR 58).
    wakeAudio();
    await vi.advanceTimersByTimeAsync(1_000);
    expect(ctxs[0].state).toBe('running');
    await vi.advanceTimersByTimeAsync(20_000);
    expect([ctxs[0].state, audioSession.type]).toEqual(['suspended', 'auto']);
    say('telo', false);
    await vi.advanceTimersByTimeAsync(500);
    expect([ctxs[0].state, audioSession.type]).toEqual(['running', 'playback']);
    expect(FakeAudio.played).toEqual([]);
  });

  // Joe, 2026-12-23: the right-answer sound was late on one type of question and quick on another. After 20
  // quiet seconds the phone's sound had been let go of, and waking it held up the next da-ding.
  it('stays ready through a lesson, however long a question takes', async () => {
    const audioSession = { type: 'auto' };
    const { say, holdAudio, readyAudio, restAudio } = await live({ userAgent: 'iPhone', audioSession });
    vi.useFakeTimers();
    holdAudio(true);
    readyAudio(); // opening the lesson starts it up, before there's anything to say
    expect([ctxs.length, audioSession.type, nodes.length]).toEqual([1, 'playback', 0]);
    say('suno', false);
    await vi.advanceTimersByTimeAsync(120_000);
    expect([ctxs[0].state, audioSession.type]).toEqual(['running', 'playback']);
    holdAudio(false); // back on the path: let go after the usual quiet spell
    await vi.advanceTimersByTimeAsync(21_000);
    expect([ctxs[0].state, audioSession.type]).toEqual(['suspended', 'auto']);
    holdAudio(true);
    say('suno', false);
    restAudio(); // the phone is locked mid-lesson: let go all the same (pitfall 105)
    await vi.advanceTimersByTimeAsync(0);
    expect([ctxs[0].state, audioSession.type]).toEqual(['suspended', 'auto']);
  });

  it('keeps the audio element on an iPhone that would mute it', async () => {
    const { say } = await live({ userAgent: 'iPhone' });
    say('suno', false);
    expect(nodes.length).toBe(0);
    expect(FakeAudio.played).toEqual(['suno.mp3']);
  });

  it('plays through the audio element when live sound does not start, and does not wait for it twice', async () => {
    first = 'suspended';
    resumes = false;
    const { say, stopSpeaking } = await live();
    vi.useFakeTimers();
    say('suno', false);
    stopSpeaking();
    await vi.advanceTimersByTimeAsync(500);
    expect(FakeAudio.played).toEqual([]); // moved on: nothing comes in late
    say('suno', false);
    await vi.advanceTimersByTimeAsync(500);
    expect(FakeAudio.played).toEqual(['suno.mp3']);
    say('jan', false);
    await vi.advanceTimersByTimeAsync(50);
    expect(FakeAudio.played).toEqual(['suno.mp3', 'jan.mp3']);
  });

  it('a clip still starting when the learner moves on is stopped once it starts', async () => {
    let started = () => {};
    const pauses: number[] = [];
    class A extends FakeAudio {
      play() {
        return new Promise<undefined>((ok) => (started = () => ok(undefined)));
      }
      pause() {
        pauses.push(1);
      }
    }
    vi.stubGlobal('Audio', A);
    const { say, stopSpeaking } = await import('../src/speech');
    say('suno', false);
    stopSpeaking();
    const n = pauses.length;
    started();
    await Promise.resolve();
    await Promise.resolve();
    expect(pauses.length).toBe(n + 1);
  });
});

// Joe, 2026-12-29: "Have a slower button for speaking lessons. Speaker with tortoise or something".
describe('the tortoise', () => {
  it('slows a recording down without lowering its voice', async () => {
    const { stretch } = await import('../src/slow');
    const rate = 8000;
    const hz = 150;
    const d = Float32Array.from({ length: rate / 2 }, (_, i) => Math.sin((2 * Math.PI * hz * i) / rate));
    const out = stretch(d, rate, 1.6);
    expect(out.length).toBe(d.length * 1.6);
    // Same number of waves a second, and no jump bigger than the wave's own steps, which would click.
    const mid = out.subarray(400, out.length - 400);
    let ups = 0;
    let jump = 0;
    for (let i = 1; i < mid.length; i++) {
      if (mid[i - 1] < 0 && mid[i] >= 0) ups++;
      jump = Math.max(jump, Math.abs(mid[i] - mid[i - 1]));
    }
    expect(Math.abs(ups / (mid.length / rate) - hz)).toBeLessThan(5);
    expect(jump).toBeLessThan(((2 * Math.PI * hz) / rate) * 1.5);
    expect(Math.max(...mid)).toBeLessThan(1.1);
  });

  it('plays a sentence and a single word as one slow clip, with a pause between words', async () => {
    FakeAudio.played = [];
    vi.stubGlobal('Audio', FakeAudio);
    const blobs = fakeDecoder();
    const { say, prepareClips } = await import('../src/speech');
    await prepareClips();
    say('jan li moku', false, undefined, true);
    // Each word is 440 samples at 1000 Hz (as above), 1.6 times as long, with 120 ms between two of them.
    expect(blobs[0].size).toBe(44 + (3 * 704 + 2 * 120) * 2);
    // The same sentence at its own speed isn't mixed up with it.
    say('jan li moku', false);
    expect(blobs[1].size).toBe(44 + 3 * 440 * 2);
    say('jan', false, undefined, true);
    expect(blobs[2].size).toBe(44 + 704 * 2);
  });

  it('slows the clips themselves until the words are decoded, and goes back to normal after', async () => {
    let last: { defaultPlaybackRate?: number } | null = null;
    vi.stubGlobal('Audio', class extends FakeAudio {
      constructor() {
        super();
        last = this as object;
      }
    });
    const { say } = await import('../src/speech');
    say('jan li moku', false, undefined, true);
    expect(last!.defaultPlaybackRate).toBeCloseTo(1 / 1.6);
    say('jan li moku', false);
    expect(last!.defaultPlaybackRate).toBe(1);
  });
});
