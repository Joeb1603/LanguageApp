/**
 * Reads toki pona aloud with the device's Italian voice (close to toki pona's sounds),
 * falling back to Spanish.
 */
const SS: SpeechSynthesis | undefined = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
let voice: SpeechSynthesisVoice | null = null;

function pickVoice() {
  try {
    const v = SS!.getVoices();
    voice = v.find((x) => /^it/i.test(x.lang)) || v.find((x) => /^es/i.test(x.lang)) || null;
  } catch {
    /* ignore */
  }
}

if (SS) {
  pickVoice();
  SS.addEventListener?.('voiceschanged', pickVoice);
}

export const canSpeak = !!SS;

export function say(t: string, mute: boolean) {
  if (!SS || mute) return;
  try {
    const u = new SpeechSynthesisUtterance(t.replace(/_+/g, '').trim());
    if (!voice) pickVoice();
    if (voice) u.voice = voice;
    u.lang = voice?.lang || 'it-IT';
    u.rate = 0.8;
    if (SS.speaking || SS.pending) SS.cancel();
    SS.speak(u);
  } catch {
    /* ignore */
  }
}

export function stopSpeaking() {
  SS?.cancel();
}
