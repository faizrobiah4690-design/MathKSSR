import {
  ArrowLeft,
  ArrowRight,
  Award,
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
import { computeMedalRank, getNextDifficulty } from '../../utils/arcadeHook';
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
  onEscalateDifficulty?: () => void;
  immersive?: boolean;
  children: React.ReactNode;
}

const DIFFICULTIES: { id: ArcadeDifficulty; label: BilingualText }[] = [
  { id: 'easy', label: { bm: 'Mudah', en: 'Easy' } },
  { id: 'medium', label: { bm: 'Sederhana', en: 'Medium' } },
  { id: 'hard', label: { bm: 'Cabar', en: 'Hard' } },
];

const MEDAL_STYLES: Record<'S' | 'A' | 'B', { badge: string; label: BilingualText }> = {
  S: {
    badge: 'border-amber-400 bg-gradient-to-br from-amber-300 via-yellow-400 to-amber-500 text-slate-950 shadow-[0_8px_24px_rgba(245,158,11,0.35)]',
    label: { bm: 'Pingat S · Unggul', en: 'Rank S · Supreme' },
  },
  A: {
    badge: 'border-[var(--brand-strong)] bg-[var(--brand-primary)] text-[var(--bg-surface)] shadow-[0_8px_20px_rgba(13,148,136,0.28)]',
    label: { bm: 'Pingat A · Hebat', en: 'Rank A · Great' },
  },
  B: {
    badge: 'border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]',
    label: { bm: 'Pingat B · Bagus', en: 'Rank B · Solid' },
  },
};

export function ArcadeGameShell({
  game,
  difficulty,
  onDifficultyChange,
  score,
  roundLabel,
  summary,
  onReplay,
  onEscalateDifficulty,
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

  const nextDifficulty = getNextDifficulty(difficulty);
  const escalateLabel =
    nextDifficulty === 'medium'
      ? lang === 'bm'
        ? 'Naik ke Tahap Sederhana →'
        : 'Level Up to Medium →'
      : nextDifficulty === 'hard'
        ? lang === 'bm'
          ? 'Cabar Tahap Sukar →'
          : 'Challenge Hard Mode →'
        : null;

  const medalRank = summary ? computeMedalRank(summary.stars, summary.score, difficulty) : null;

  return (
    <div
      ref={shellRef}
      className={`mx-auto w-full min-w-0 ${immersive ? 'max-w-6xl' : 'max-w-5xl'} space-y-3 sm:space-y-4 ${
        isFullscreen ? 'min-h-screen overflow-y-auto bg-[var(--bg-canvas)] p-3 sm:p-6' : ''
      }`}
    >
      {/* Floating Top HUD Pill */}
      <header className="rounded-[22px] border border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 px-3 py-2.5 shadow-[var(--shadow-sm)] backdrop-blur-sm sm:px-4 sm:py-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
          <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
            <a
              href="#/quest/arcade"
              aria-label={lang === 'bm' ? 'Kembali ke Arkade' : 'Back to Arcade'}
              className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2 text-xs font-bold text-[var(--text-primary)] transition-transform active:scale-95 hover:border-[var(--brand-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]"
            >
              <ArrowLeft aria-hidden="true" className="h-4 w-4" />
              <span className="hidden sm:inline">
                {lang === 'bm' ? 'Arkade' : 'Arcade'}
              </span>
            </a>
            <div className="min-w-0">
              <h1 className="truncate font-display text-base font-extrabold tracking-tight text-[var(--text-primary)] sm:text-xl">
                {pickText(game.title, lang)}
              </h1>
              <div className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                <span className="truncate">{pickText(game.ageRange, lang)}</span>
                {roundLabel && (
                  <span className="inline-flex items-center rounded-full bg-[var(--brand-soft)] px-2.5 py-0.5 text-[11px] font-extrabold text-[var(--brand-strong)]">
                    {roundLabel}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex w-full flex-wrap items-center justify-between gap-2 sm:w-auto sm:justify-end">
            {/* Difficulty segmented toggle */}
            <div
              role="radiogroup"
              aria-label={lang === 'bm' ? 'Tahap kesukaran' : 'Difficulty level'}
              className="inline-flex min-w-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-0.5"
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
                    className={`min-h-[44px] rounded-[14px] px-2.5 py-2 text-xs font-extrabold transition-transform active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--brand-primary)] sm:px-3 ${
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

            <div className="flex items-center gap-1.5 sm:gap-2">
              {/* Animated Score counter pill */}
              <div
                aria-label={`${lang === 'bm' ? 'Skor' : 'Score'}: ${score}`}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-[var(--accent-amber)]/35 bg-[var(--accent-amber-soft)] px-3 py-1.5 text-sm font-black text-[var(--accent-amber)] tabular-nums"
              >
                <Trophy aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span key={score} className={score > 0 ? 'quest-pop inline-block' : 'inline-block'}>
                  {score}
                </span>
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
                className="inline-flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] transition-transform active:scale-95 hover:border-[var(--brand-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]"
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
                className="inline-flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] transition-transform active:scale-95 hover:border-[var(--brand-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]"
              >
                {isFullscreen ? (
                  <Minimize2 aria-hidden="true" className="h-4 w-4" />
                ) : (
                  <Maximize2 aria-hidden="true" className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Play Viewport or Victory Trophy Podium */}
      {summary && medalRank ? (
        <section
          aria-live="polite"
          className="quest-pop arcade-stage-frame mx-auto max-w-xl rounded-[28px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-center shadow-[var(--shadow-md)] sm:p-8"
        >
          {/* Decorative top glow strip */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-2 bg-gradient-to-r from-[var(--brand-primary)] via-[var(--accent-amber)] to-[var(--brand-primary)]"
          />

          {/* Rank Medal + Avatar Podium */}
          <div className="mx-auto mb-4 flex items-center justify-center gap-4">
            <PlayerAvatar
              avatarId={progress.quest.avatarId}
              size={84}
              mood="cheer"
              crowned={summary.stars === 3}
            />
            <div
              role="img"
              aria-label={pickText(MEDAL_STYLES[medalRank].label, lang)}
              className={`arcade-float-slow flex h-20 w-20 flex-col items-center justify-center rounded-full border-2 ${MEDAL_STYLES[medalRank].badge}`}
            >
              <span className="font-display text-3xl font-black leading-none">{medalRank}</span>
              <span className="mt-0.5 text-[10px] font-black uppercase tracking-wider opacity-90">
                {lang === 'bm' ? 'Pingat' : 'Rank'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--brand-soft)] px-3 py-1 text-xs font-extrabold text-[var(--brand-strong)]">
              <Award aria-hidden="true" className="h-3.5 w-3.5" />
              <span>{pickText(MEDAL_STYLES[medalRank].label, lang)}</span>
            </span>
            {summary.isNewBest && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-amber-soft)] px-3 py-1 text-xs font-extrabold text-[var(--accent-amber)]">
                <Trophy aria-hidden="true" className="h-3.5 w-3.5" />
                <span>{lang === 'bm' ? 'Rekod Baharu!' : 'New Best!'}</span>
              </span>
            )}
          </div>

          <h2 className="mt-3 font-display text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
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

          {/* Star burst */}
          <div
            role="img"
            aria-label={`${summary.stars}/3 ${lang === 'bm' ? 'bintang' : 'stars'}`}
            className="mt-4 inline-flex items-center gap-2.5"
          >
            {[1, 2, 3].map((n) => (
              <Star
                key={n}
                aria-hidden="true"
                className={`h-9 w-9 transition-transform ${
                  n <= summary.stars
                    ? 'scale-105 fill-[var(--accent-amber)] text-[var(--accent-amber)] drop-shadow-sm'
                    : 'text-[var(--border-subtle)]'
                }`}
              />
            ))}
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-[var(--bg-subtle)] p-3.5">
              <div className="text-xs font-semibold text-[var(--text-secondary)]">
                {lang === 'bm' ? 'Skor' : 'Score'}
              </div>
              <div className="mt-0.5 font-display text-2xl font-extrabold text-[var(--text-primary)] tabular-nums">
                {summary.score}
              </div>
            </div>
            <div className="rounded-2xl bg-[var(--brand-soft)] p-3.5">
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
                  className="rounded-2xl bg-[var(--bg-canvas)] px-3 py-2.5"
                >
                  <div className="text-[11px] font-medium text-[var(--text-secondary)]">
                    {pickText(stat.label, lang)}
                  </div>
                  <div className="text-sm font-extrabold text-[var(--text-primary)] tabular-nums">
                    {stat.value}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-6 flex flex-col items-stretch justify-center gap-2.5">
            {nextDifficulty && onEscalateDifficulty && escalateLabel && (
              <button
                type="button"
                onClick={onEscalateDifficulty}
                className="quest-btn-3d inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-[var(--brand-strong)] bg-[var(--brand-primary)] px-6 py-3 text-sm font-extrabold text-[var(--bg-surface)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]"
              >
                <span>{escalateLabel.replace(/\s*→$/, '')}</span>
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </button>
            )}

            <div className="flex flex-col justify-center gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={onReplay}
                className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-2xl px-6 py-3 text-sm font-extrabold transition-transform active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] ${
                  nextDifficulty && onEscalateDifficulty
                    ? 'border border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)] hover:opacity-90'
                    : 'quest-btn-3d border border-[var(--brand-strong)] bg-[var(--brand-primary)] text-[var(--bg-surface)]'
                }`}
              >
                <RotateCcw aria-hidden="true" className="h-4 w-4" />
                <span>{lang === 'bm' ? 'Main Lagi' : 'Play Again'}</span>
              </button>
              <a
                href="#/quest/arcade"
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-6 py-3 text-sm font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]"
              >
                <ArrowLeft aria-hidden="true" className="h-4 w-4" />
                <span>{lang === 'bm' ? 'Kembali ke Arkade' : 'Back to Arcade'}</span>
              </a>
            </div>
          </div>
        </section>
      ) : (
        <div
          className={`arcade-stage-frame rounded-[28px] shadow-[var(--shadow-sm)] ${
            immersive ? 'p-1 sm:p-2' : 'p-2.5 sm:p-4'
          }`}
        >
          {children}
        </div>
      )}
    </div>
  );
}
