import { Square, Volume2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { Lang } from '../types/math';
import { isTtsSupported, speakText, stopSpeech } from '../utils/tts';

interface SpeakButtonProps {
  text: string;
  lang: Lang;
  className?: string;
  compact?: boolean;
}

export function SpeakButton({ text, lang, className = '', compact = false }: SpeakButtonProps) {
  const [speaking, setSpeaking] = useState(false);
  const [errorNote, setErrorNote] = useState(false);
  const speakingRef = useRef(false);
  const errorTimerRef = useRef<number | null>(null);
  speakingRef.current = speaking;

  const supported = isTtsSupported();
  const isBm = lang === 'bm';

  const clearErrorTimer = () => {
    if (errorTimerRef.current !== null) {
      window.clearTimeout(errorTimerRef.current);
      errorTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearErrorTimer();
      if (speakingRef.current) {
        stopSpeech();
      }
    };
  }, []);

  useEffect(() => {
    if (speakingRef.current) {
      stopSpeech();
      setSpeaking(false);
    }
    clearErrorTimer();
    setErrorNote(false);
  }, [text, lang]);

  const showUnavailableNote = () => {
    clearErrorTimer();
    setErrorNote(true);
    errorTimerRef.current = window.setTimeout(() => {
      errorTimerRef.current = null;
      setErrorNote(false);
    }, 4000);
  };

  const handleClick = () => {
    if (!supported) {
      showUnavailableNote();
      return;
    }
    if (speaking) {
      stopSpeech();
      setSpeaking(false);
      return;
    }
    clearErrorTimer();
    setErrorNote(false);
    const ok = speakText(
      text,
      lang,
      () => {
        setSpeaking(false);
      },
      () => {
        setSpeaking(false);
        showUnavailableNote();
      }
    );
    if (ok) {
      setSpeaking(true);
    } else {
      showUnavailableNote();
    }
  };

  const label = speaking
    ? isBm
      ? 'Henti'
      : 'Stop'
    : isBm
      ? 'Baca kuat'
      : 'Read aloud';

  const ariaLabel = speaking
    ? isBm
      ? 'Hentikan bacaan kuat'
      : 'Stop reading aloud'
    : isBm
      ? 'Baca kuat'
      : 'Read aloud';

  return (
    <span className="inline-flex min-w-0 flex-wrap items-center gap-1.5">
      <button
        type="button"
        onClick={handleClick}
        disabled={!supported}
        aria-pressed={speaking}
        aria-label={ariaLabel}
        title={
          supported
            ? ariaLabel
            : isBm
              ? 'Bacaan suara tidak disokong oleh pelayar ini'
              : 'Speech playback is not supported in this browser'
        }
        className={`inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
          speaking
            ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--bg-surface)]'
            : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:border-[var(--brand-primary)] hover:text-[var(--brand-strong)]'
        } disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      >
        {speaking ? (
          <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
        ) : (
          <Volume2 className="h-4 w-4" aria-hidden="true" />
        )}
        {!compact && <span>{label}</span>}
      </button>
      {errorNote && (
        <span
          role="status"
          aria-live="polite"
          className="text-[11px] font-semibold leading-snug text-[var(--accent-amber)]"
        >
          {isBm
            ? 'Audio suara peranti tidak tersedia pada pelayar ini'
            : 'Device speech voice is unavailable in this browser'}
        </span>
      )}
    </span>
  );
}
