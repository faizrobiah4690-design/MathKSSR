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
  const speakingRef = useRef(false);
  speakingRef.current = speaking;

  const supported = isTtsSupported();
  const isBm = lang === 'bm';

  useEffect(() => {
    return () => {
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
  }, [text, lang]);

  const handleClick = () => {
    if (!supported) return;
    if (speaking) {
      stopSpeech();
      setSpeaking(false);
      return;
    }
    const ok = speakText(text, lang, () => {
      setSpeaking(false);
    });
    if (ok) {
      setSpeaking(true);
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
  );
}
