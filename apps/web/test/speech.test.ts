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

// Joe, 2026-12-21: "jan li moku" still had long gaps after the clips were trimmed: chaining a clip per word
// waited for each next file to load on an iPhone. Then live Web Audio was silent on his iPhone. Now each
// sentence's words are decoded ahead and joined into one clip, played by the same element as single words.
describe('sentences as one joined clip', () => {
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
    say('suno', false, true);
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
    say('suno', false, true);
    await Promise.resolve();
    await Promise.resolve();
    expect(played).toEqual(['bell.mp3', 'suno.mp3']);
  });

  it('is silent when muted', async () => {
    FakeAudio.played = [];
    vi.stubGlobal('Audio', FakeAudio);
    const { say } = await import('../src/speech');
    say('suno', true, true);
    expect(FakeAudio.played).toEqual([]);
  });
});
