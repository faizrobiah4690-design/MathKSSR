import type { Lang } from '../types/math';

export function formatMathForSpeech(text: string, lang: Lang): string {
  const isBm = lang === 'bm';
  let out = text;

  // Mixed numbers: mixed(w, a, b)
  out = out.replace(/mixed\(\s*([^,)]+)\s*,\s*([^,)]+)\s*,\s*([^,)]+)\s*\)/gi, (_, w, a, b) =>
    isBm
      ? `${String(w).trim()} dan ${String(a).trim()} per ${String(b).trim()}`
      : `${String(w).trim()} and ${String(a).trim()} over ${String(b).trim()}`
  );

  // Fractions: frac(a, b)
  out = out.replace(/frac\(\s*([^,)]+)\s*,\s*([^,)]+)\s*\)/gi, (_, a, b) =>
    isBm
      ? `${String(a).trim()} per ${String(b).trim()}`
      : `${String(a).trim()} over ${String(b).trim()}`
  );

  // Superscripts: sup(b, e)
  out = out.replace(/sup\(\s*([^,)]+)\s*,\s*([^,)]+)\s*\)/gi, (_, b, e) =>
    isBm
      ? `${String(b).trim()} kuasa ${String(e).trim()}`
      : `${String(b).trim()} to the power of ${String(e).trim()}`
  );

  // Math symbols
  out = out
    .replace(/×/g, isBm ? ' darab ' : ' times ')
    .replace(/÷/g, isBm ? ' bahagi ' : ' divided by ')
    .replace(/−/g, isBm ? ' tolak ' : ' minus ')
    .replace(/=/g, isBm ? ' sama dengan ' : ' equals ')
    .replace(/\+/g, isBm ? ' tambah ' : ' plus ');

  return out.replace(/\s+/g, ' ').trim();
}

export function isTtsSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.speechSynthesis !== 'undefined' &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

export function stopSpeech(): void {
  if (!isTtsSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Gracefully ignore synthesis errors
  }
}

function pickPreferredVoice(lang: Lang): SpeechSynthesisVoice | null {
  try {
    const voices = window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return null;
    const prefs =
      lang === 'bm'
        ? ['ms-my', 'ms']
        : ['en-my', 'en-gb', 'en-us', 'en'];
    for (const pref of prefs) {
      const exact = voices.find((v) => v.lang.toLowerCase() === pref);
      if (exact) return exact;
      const prefix = voices.find((v) => v.lang.toLowerCase().startsWith(pref));
      if (prefix) return prefix;
    }
    return null;
  } catch {
    return null;
  }
}

export function speakText(text: string, lang: Lang, onEnd?: () => void): boolean {
  if (!isTtsSupported()) return false;
  const spoken = formatMathForSpeech(text, lang);
  if (!spoken) return false;

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(spoken);
    utterance.rate = 0.92;
    utterance.lang = lang === 'bm' ? 'ms-MY' : 'en-MY';
    const voice = pickPreferredVoice(lang);
    if (voice) {
      utterance.voice = voice;
    }
    utterance.onend = () => {
      onEnd?.();
    };
    utterance.onerror = () => {
      onEnd?.();
    };
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    onEnd?.();
    return false;
  }
}
