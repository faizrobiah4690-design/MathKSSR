import {
  ArrowLeft,
  Maximize2,
  Minimize2,
  RotateCcw,
  Sparkles,
  Star,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { pickText } from '../../i18n/ui';
import type { ArcadeDifficulty, ArcadeGameMeta, BilingualText } from '../../types/math';
import { PlayerAvatar } from './PlayerAvatar';

export interface ArcadeSummary {
  score: number;
  stars: 1 | 2 | 3;
  xpEarned: number;
  isNewBest: boolean;
  subtitle?: BilingualText;
  stats?: { label: BilingualText; value: string }[];
}

interface ArcadeGameShellProps {
  game: ArcadeGameMeta;
  difficulty: ArcadeDifficulty;
  onDifficultyChange: (d: ArcadeDifficulty) => void;
  score: number;
  roundLabel?: string;
  summary: ArcadeSummary | null;
  onReplay: () => void;
  immersive?: boolean;
  children: React.ReactNode;
}

const DIFFICULTIES: { id: ArcadeDifficulty; label: BilingualText }[] = [
  { id: 'easy', label: { bm: 'Mudah', en: 'Easy' } },
  { id: 'medium', label: { bm: 'Sederhana', en: 'Medium' } },
  { id: 'hard', label: { bm: 'Cabar', en: 'Hard' } },
];

export function ArcadeGameShell({
  game,
  difficulty,
  onDifficultyChange,
  score,
  roundLabel,
  summary,
  onReplay,
  immersive = false,
  children,
}: ArcadeGameShellProps) {
  const { lang, progress, setQuestSoundEnabled } = useApp();
  const shellRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const soundEnabled = progress.quest.soundEnabled;

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFullscreenChange);
    };
  }, []);

  const toggleFullscreen = () => {
    try {
      if (document.fullscreenElement) {
        void document.exitFullscreen?.();
      } else {
        void shellRef.current?.requestFullscreen?.();
      }
    } catch {
      // Fullscreen API unavailable or blocked in this environment
    }
  };

  return (
    <div
      ref={shellRef}
      className={`mx-auto w-full ${immersive ? 'max-w-6xl' : 'max-w-5xl'} space-y-4 ${
        isFullscreen ? 'min-h-screen overflow-y-auto bg-[var(--bg-canvas)] p-4 sm:p-6' : ''
      }`}
    >
      {/* Compact HUD */}
      <header className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 shadow-[var(--shadow-sm)] sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <a
              href="#/quest/arcade"
              className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2 text-xs font-bold text-[var(--text-primary)] transition-transform active:scale-95 hover:border-[var(--brand-primary)]"
            >
              <ArrowLeft aria-hidden="true" className="h-4 w-4" />
              <span className="hidden sm:inline">
                {lang === 'bm' ? 'Arkade' : 'Arcade'}
              </span>
            </a>
            <div className="min-w-0">
              <h1 className="truncate font-display text-base font-bold text-[var(--text-primary)] sm:text-xl">
                {pickText(game.title, lang)}
              </h1>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
                <span>{pickText(game.ageRange, lang)}</span>
                {roundLabel && (
                  <span className="rounded-full bg-[var(--brand-soft)] px-2 py-0.5 font-semibold text-[var(--brand-strong)]">
                    {roundLabel}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Difficulty segmented toggle */}
            <div
              role="radiogroup"
              aria-label={lang === 'bm' ? 'Tahap kesukaran' : 'Difficulty level'}
              className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-0.5"
            >
              {DIFFICULTIES.map((d) => {
                const active = difficulty === d.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onDifficultyChange(d.id)}
                    className={`min-h-[44px] rounded-lg px-2.5 py-2 text-xs font-bold transition-transform active:scale-95 ${
                      active
                        ? 'bg-[var(--brand-primary)] text-[var(--bg-surface)] shadow-[var(--shadow-sm)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {pickText(d.label, lang)}
                  </button>
                );
              })}
            </div>

            {/* Score pill */}
            <div className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--accent-amber-soft)] px-3 py-1.5 text-xs font-extrabold text-[var(--accent-amber)] tabular-nums">
              <Trophy aria-hidden="true" className="h-3.5 w-3.5" />
              <span>{score}</span>
            </div>

            {/* Sound button */}
            <button
              type="button"
              onClick={() => setQuestSoundEnabled(!soundEnabled)}
              aria-label={
                soundEnabled
                  ? lang === 'bm'
                    ? 'Senyapkan bunyi'
                    : 'Mute sound'
                  : lang === 'bm'
                    ? 'Aktifkan bunyi'
                    : 'Enable sound'
              }
              aria-pressed={soundEnabled}
              className="inline-flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] transition-transform active:scale-95 hover:border-[var(--brand-primary)]"
            >
              {soundEnabled ? (
                <Volume2 aria-hidden="true" className="h-4 w-4 text-[var(--brand-primary)]" />
              ) : (
                <VolumeX aria-hidden="true" className="h-4 w-4 text-[var(--text-secondary)]" />
              )}
            </button>

            {/* Fullscreen button */}
            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={
                isFullscreen
                  ? lang === 'bm'
                    ? 'Keluar skrin penuh'
                    : 'Exit fullscreen'
                  : lang === 'bm'
                    ? 'Skrin penuh'
                    : 'Fullscreen'
              }
              aria-pressed={isFullscreen}
              className="inline-flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] transition-transform active:scale-95 hover:border-[var(--brand-primary)]"
            >
              {isFullscreen ? (
                <Minimize2 aria-hidden="true" className="h-4 w-4" />
              ) : (
                <Maximize2 aria-hidden="true" className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Play Area or Summary */}
      {summary ? (
        <section
          aria-live="polite"
          className="quest-pop mx-auto max-w-xl rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-center shadow-[var(--shadow-md)] sm:p-8"
        >
          <div className="mx-auto mb-3 flex justify-center">
            <PlayerAvatar
              avatarId={progress.quest.avatarId}
              size={84}
              mood="cheer"
              crowned={summary.stars === 3}
            />
          </div>

          {summary.isNewBest && (
            <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-amber-soft)] px-3 py-1 text-xs font-extrabold text-[var(--accent-amber)]">
              <Trophy aria-hidden="true" className="h-3.5 w-3.5" />
              <span>{lang === 'bm' ? 'Rekod Baharu!' : 'New Best!'}</span>
            </div>
          )}

          <h2 className="font-display text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
            {summary.stars === 3
              ? lang === 'bm'
                ? 'Cemerlang Sekali!'
                : 'Outstanding!'
              : summary.stars === 2
                ? lang === 'bm'
                  ? 'Hebat! Teruskan Usaha'
                  : 'Great Job! Keep Going'
                : lang === 'bm'
                  ? 'Syabas, Cuba Lagi!'
                  : 'Well Tried! Play Again'}
          </h2>

          {summary.subtitle && (
            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
              {pickText(summary.subtitle, lang)}
            </p>
          )}

          <div
            role="img"
            aria-label={`${summary.stars}/3 ${lang === 'bm' ? 'bintang' : 'stars'}`}
            className="mt-4 inline-flex items-center gap-2"
          >
            {[1, 2, 3].map((n) => (
              <Star
                key={n}
                aria-hidden="true"
                className={`h-8 w-8 ${
                  n <= summary.stars
                    ? 'fill-[var(--accent-amber)] text-[var(--accent-amber)]'
                    : 'text-[var(--border-subtle)]'
                }`}
              />
            ))}
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3">
              <div className="text-xs font-semibold text-[var(--text-secondary)]">
                {lang === 'bm' ? 'Skor' : 'Score'}
              </div>
              <div className="mt-0.5 font-display text-2xl font-extrabold text-[var(--text-primary)] tabular-nums">
                {summary.score}
              </div>
            </div>
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--brand-soft)] p-3">
              <div className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-strong)]">
                <Sparkles aria-hidden="true" className="h-3.5 w-3.5" />
                <span>XP</span>
              </div>
              <div className="mt-0.5 font-display text-2xl font-extrabold text-[var(--brand-strong)] tabular-nums">
                +{summary.xpEarned}
              </div>
            </div>
          </div>

          {summary.stats && summary.stats.length > 0 && (
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {summary.stats.map((stat, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2"
                >
                  <div className="text-[11px] font-medium text-[var(--text-secondary)]">
                    {pickText(stat.label, lang)}
                  </div>
                  <div className="text-sm font-bold text-[var(--text-primary)] tabular-nums">
                    {stat.value}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={onReplay}
              className="quest-btn-3d inline-flex items-center justify-center gap-2 rounded-2xl border border-[var(--brand-strong)] bg-[var(--brand-primary)] px-6 py-3 text-sm font-extrabold text-[var(--bg-surface)]"
            >
              <RotateCcw aria-hidden="true" className="h-4 w-4" />
              <span>{lang === 'bm' ? 'Main Lagi' : 'Play Again'}</span>
            </button>
            <a
              href="#/quest/arcade"
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-6 py-3 text-sm font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
            >
              <ArrowLeft aria-hidden="true" className="h-4 w-4" />
              <span>{lang === 'bm' ? 'Kembali ke Arkade' : 'Back to Arcade'}</span>
            </a>
          </div>
        </section>
      ) : (
        <div
          className={`rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] ${
            immersive ? 'p-2 sm:p-3' : 'p-4 sm:p-5'
          } shadow-[var(--shadow-sm)]`}
        >
          {children}
        </div>
      )}
    </div>
  );
}
