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

let cachedVoices: SpeechSynthesisVoice[] = [];
let voicesListenerAttached = false;
let activeUtterance: SpeechSynthesisUtterance | null = null;
let pendingSpeakTimer: ReturnType<typeof setTimeout> | null = null;
let utteranceSeq = 0;

function refreshVoiceCache(): SpeechSynthesisVoice[] {
  if (!isTtsSupported()) return cachedVoices;
  try {
    const voices = window.speechSynthesis.getVoices();
    if (voices && voices.length > 0) {
      cachedVoices = voices;
    }
  } catch {
    // Ignore synthesis voice lookup errors
  }
  return cachedVoices;
}

function ensureVoicesInitialized(): void {
  if (!isTtsSupported()) return;
  refreshVoiceCache();
  if (voicesListenerAttached) return;
  try {
    const synth = window.speechSynthesis;
    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', () => {
        refreshVoiceCache();
      });
      voicesListenerAttached = true;
    } else if ('onvoiceschanged' in synth) {
      const prevHandler = synth.onvoiceschanged;
      synth.onvoiceschanged = function handleVoicesChanged(ev) {
        refreshVoiceCache();
        if (typeof prevHandler === 'function') {
          prevHandler.call(this, ev);
        }
      };
      voicesListenerAttached = true;
    }
  } catch {
    // Gracefully ignore listener errors
  }
}

export function stopSpeech(): void {
  utteranceSeq += 1;
  if (pendingSpeakTimer !== null) {
    clearTimeout(pendingSpeakTimer);
    pendingSpeakTimer = null;
  }
  if (activeUtterance) {
    activeUtterance.onend = null;
    activeUtterance.onerror = null;
    activeUtterance = null;
  }
  if (!isTtsSupported()) return;
  try {
    const synth = window.speechSynthesis;
    if (synth.speaking || synth.pending) {
      synth.cancel();
    }
  } catch {
    // Gracefully ignore synthesis errors
  }
}

function pickPreferredVoice(lang: Lang): SpeechSynthesisVoice | null {
  try {
    const voices = refreshVoiceCache();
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

export function speakText(
  text: string,
  lang: Lang,
  onEnd?: () => void,
  onError?: (reason: string) => void
): boolean {
  if (!isTtsSupported()) {
    onError?.('unsupported');
    return false;
  }
  const spoken = formatMathForSpeech(text, lang);
  if (!spoken) return false;

  ensureVoicesInitialized();

  const currentSeq = ++utteranceSeq;
  if (pendingSpeakTimer !== null) {
    clearTimeout(pendingSpeakTimer);
    pendingSpeakTimer = null;
  }

  try {
    const synth = window.speechSynthesis;
    const wasBusy = Boolean(synth.speaking || synth.pending);

    const dispatch = () => {
      if (currentSeq !== utteranceSeq) return;
      try {
        if (synth.paused) {
          synth.resume();
        }
        const utterance = new SpeechSynthesisUtterance(spoken);
        utterance.rate = 0.92;
        utterance.lang = lang === 'bm' ? 'ms-MY' : 'en-MY';
        const voice = pickPreferredVoice(lang);
        if (voice) {
          utterance.voice = voice;
        }
        // Hold a module-level reference so Chromium GC cannot drop the utterance mid-speech
        activeUtterance = utterance;

        utterance.onend = () => {
          if (currentSeq !== utteranceSeq) return;
          if (activeUtterance) {
    activeUtterance.onend = null;
    activeUtterance.onerror = null;
    activeUtterance = null;
  }
          onEnd?.();
        };
        utterance.onerror = (event: SpeechSynthesisErrorEvent) => {
          if (currentSeq !== utteranceSeq) return;
          if (activeUtterance) {
    activeUtterance.onend = null;
    activeUtterance.onerror = null;
    activeUtterance = null;
  }
          const reason = typeof event?.error === 'string' ? event.error : 'synthesis-error';
          if (reason !== 'canceled' && reason !== 'interrupted') {
            onError?.(reason);
          }
          onEnd?.();
        };
        synth.speak(utterance);
      } catch (err) {
        if (currentSeq !== utteranceSeq) return;
        if (activeUtterance) {
    activeUtterance.onend = null;
    activeUtterance.onerror = null;
    activeUtterance = null;
  }
        onError?.(err instanceof Error ? err.message : 'synthesis-error');
        onEnd?.();
      }
    };

    if (wasBusy) {
      if (activeUtterance) {
    activeUtterance.onend = null;
    activeUtterance.onerror = null;
    activeUtterance = null;
  }
      synth.cancel();
      pendingSpeakTimer = setTimeout(() => {
        pendingSpeakTimer = null;
        dispatch();
      }, 0);
    } else {
      dispatch();
    }

    return true;
  } catch (err) {
    if (activeUtterance) {
    activeUtterance.onend = null;
    activeUtterance.onerror = null;
    activeUtterance = null;
  }
    onError?.(err instanceof Error ? err.message : 'synthesis-error');
    onEnd?.();
    return false;
  }
}

// Warm up voices eagerly in supported browser environments
if (isTtsSupported()) {
  ensureVoicesInitialized();
}
