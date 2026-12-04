/** "Read to me" with the browser's built-in voice (no download, works offline on iPad). */
export const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;

function utterance(text: string): SpeechSynthesisUtterance {
  const u = new SpeechSynthesisUtterance(text.replace(/−/g, ' minus ').replace(/\+/g, ' plus '));
  u.lang = 'en-US';
  u.rate = 0.9;
  const voice = window.speechSynthesis
    .getVoices()
    .find((v) => v.lang === 'en-US' && /Samantha|Google US English|Jenny|Aria/i.test(v.name));
  if (voice) u.voice = voice;
  return u;
}

export function speak(text: string) {
  if (!canSpeak) return;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance(text));
}

/** Speaks and resolves when done (or after a time limit, since some browsers never say "done"). */
export function speakAsync(text: string): Promise<void> {
  if (!canSpeak || !text.trim()) return Promise.resolve();
  return new Promise((resolve) => {
    const u = utterance(text);
    const limit = setTimeout(resolve, 1500 + text.length * 90);
    const done = () => {
      clearTimeout(limit);
      resolve();
    };
    u.onend = done;
    u.onerror = done;
    window.speechSynthesis.speak(u);
  });
}

/** iPhone and iPad only allow speech after a tap: call this inside a tap handler. */
export function primeSpeech() {
  if (!canSpeak) return;
  const u = new SpeechSynthesisUtterance(' ');
  u.volume = 0;
  window.speechSynthesis.speak(u);
}

export function stopSpeaking() {
  if (canSpeak) window.speechSynthesis.cancel();
}
