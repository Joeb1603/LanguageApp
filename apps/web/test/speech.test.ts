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
