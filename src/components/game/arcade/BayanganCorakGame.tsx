import { CheckCircle2, Flame, HelpCircle, Sparkles } from 'lucide-react';
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  type BayanganOption,
  type BayanganShapeId,
  type BayanganTone,
  generateBayanganRounds,
} from '../../../data/earlyGamesEngine';
import { pickText } from '../../../i18n/ui';
import type { BilingualText } from '../../../types/math';
import {
  playCorrectChime,
  playGentleNudge,
  playStageVictory,
} from '../../../utils/sound';
import type { ArcadeGameProps } from './KiraEpalGame';

function toneColors(tone: BayanganTone = 'brand'): {
  fill: string;
  light: string;
  dark: string;
  soft: string;
  stroke: string;
} {
  if (tone === 'amber') {
    return {
      fill: '#d97706',
      light: '#fcd34d',
      dark: '#92400e',
      soft: '#fef3c7',
      stroke: '#78350f',
    };
  }
  if (tone === 'danger') {
    return {
      fill: '#dc2626',
      light: '#fca5a5',
      dark: '#991b1b',
      soft: '#fee2e2',
      stroke: '#7f1d1d',
    };
  }
  if (tone === 'neutral') {
    return {
      fill: '#475569',
      light: '#cbd5e1',
      dark: '#1e293b',
      soft: '#e2e8f0',
      stroke: '#0f172a',
    };
  }
  return {
    fill: '#0d9488',
    light: '#5eead4',
    dark: '#115e59',
    soft: '#ccfbf1',
    stroke: '#134e4a',
  };
}

function ShapeSvg({
  shape,
  tone = 'brand',
  silhouette = false,
  size = 56,
  scale = 1,
}: {
  shape: BayanganShapeId;
  tone?: BayanganTone;
  silhouette?: boolean;
  size?: number;
  scale?: number;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const palette = toneColors(tone);
  const gradId = `tile-g-${uid}`;
  const topGradId = `tile-t-${uid}`;
  const sideGradId = `tile-s-${uid}`;
  const fill = silhouette ? 'var(--text-primary)' : `url(#${gradId})`;
  const stroke = silhouette ? 'var(--text-primary)' : palette.stroke;
  const strokeW = silhouette ? 0 : 1.9;

  const renderShape = () => {
    switch (shape) {
      case 'circle':
        return (
          <g>
            <circle cx="32" cy="32" r="22" fill={fill} stroke={stroke} strokeWidth={strokeW} />
            {!silhouette && (
              <ellipse cx="25" cy="22" rx="8" ry="4.5" fill="#ffffff" opacity="0.34" transform="rotate(-26 25 22)" />
            )}
          </g>
        );
      case 'triangle':
        return (
          <g>
            <polygon
              points="32,8 56,52 8,52"
              fill={fill}
              stroke={stroke}
              strokeWidth={strokeW}
              strokeLinejoin="round"
            />
            {!silhouette && (
              <path d="M31 15 L18 46" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" opacity="0.28" />
            )}
          </g>
        );
      case 'square':
        return (
          <g>
            <rect
              x="11"
              y="11"
              width="42"
              height="42"
              rx="7"
              fill={fill}
              stroke={stroke}
              strokeWidth={strokeW}
            />
            {!silhouette && (
              <rect
                x="15"
                y="15"
                width="34"
                height="34"
                rx="4.5"
                fill="none"
                stroke="#ffffff"
                strokeWidth="1.4"
                opacity="0.3"
              />
            )}
          </g>
        );
      case 'pentagon':
        return (
          <g>
            <polygon
              points="32,7 56,25 47,54 17,54 8,25"
              fill={fill}
              stroke={stroke}
              strokeWidth={strokeW}
              strokeLinejoin="round"
            />
            {!silhouette && (
              <polygon
                points="32,12 50,26 43,49 21,49 14,26"
                fill="none"
                stroke="#ffffff"
                strokeWidth="1.2"
                opacity="0.26"
              />
            )}
          </g>
        );
      case 'hexagon':
        return (
          <g>
            <polygon
              points="32,7 54,19 54,45 32,57 10,45 10,19"
              fill={fill}
              stroke={stroke}
              strokeWidth={strokeW}
              strokeLinejoin="round"
            />
            {!silhouette && (
              <polygon
                points="32,12 49,22 49,42 32,52 15,42 15,22"
                fill="none"
                stroke="#ffffff"
                strokeWidth="1.2"
                opacity="0.26"
              />
            )}
          </g>
        );
      case 'star':
        return (
          <g>
            <polygon
              points="32,6 39,23 58,24 43,36 48,55 32,45 16,55 21,36 6,24 25,23"
              fill={fill}
              stroke={stroke}
              strokeWidth={strokeW}
              strokeLinejoin="round"
            />
            {!silhouette && (
              <ellipse cx="27" cy="25" rx="6" ry="3.2" fill="#ffffff" opacity="0.3" transform="rotate(-24 27 25)" />
            )}
          </g>
        );
      case 'crescent':
        return (
          <g>
            <path
              d="M40 10 A22 22 0 1 0 40 54 A16 16 0 1 1 40 10 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth={strokeW}
              strokeLinejoin="round"
            />
            {!silhouette && (
              <path
                d="M27 16 A18 18 0 0 0 17 34"
                fill="none"
                stroke="#ffffff"
                strokeWidth="2.4"
                strokeLinecap="round"
                opacity="0.32"
              />
            )}
          </g>
        );
      case 'cube':
        if (silhouette) {
          return (
            <polygon
              points="32,8 54,19 54,45 32,56 10,45 10,19"
              fill={fill}
            />
          );
        }
        return (
          <g>
            {/* Top face — sunlit lacquer */}
            <polygon
              points="32,8 54,19 32,30 10,19"
              fill={`url(#${topGradId})`}
              stroke={stroke}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {/* Left face — warm midtone */}
            <polygon
              points="10,19 32,30 32,56 10,45"
              fill={`url(#${gradId})`}
              stroke={stroke}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {/* Right face — deep shaded wood */}
            <polygon
              points="54,19 32,30 32,56 54,45"
              fill={`url(#${sideGradId})`}
              stroke={stroke}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <line x1="32" y1="30" x2="32" y2="55" stroke="#ffffff" strokeWidth="1" opacity="0.28" />
          </g>
        );
      case 'cylinder':
        if (silhouette) {
          return (
            <path
              d="M14 16 A18 8 0 0 1 50 16 V48 A18 8 0 0 1 14 48 Z"
              fill={fill}
            />
          );
        }
        return (
          <g>
            <path
              d="M14 16 V48 A18 8 0 0 0 50 48 V16 Z"
              fill={`url(#${sideGradId})`}
              stroke={stroke}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <rect x="20" y="21" width="5" height="29" rx="2.5" fill="#ffffff" opacity="0.26" />
            <ellipse
              cx="32"
              cy="16"
              rx="18"
              ry="8"
              fill={`url(#${topGradId})`}
              stroke={stroke}
              strokeWidth="1.8"
            />
          </g>
        );
      case 'cone':
        if (silhouette) {
          return (
            <path
              d="M32 7 L54 48 A22 7 0 0 1 10 48 Z"
              fill={fill}
            />
          );
        }
        return (
          <g>
            <path
              d="M32 7 L54 48 A22 7 0 0 1 10 48 Z"
              fill={`url(#${gradId})`}
              stroke={stroke}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path
              d="M32 9 L26 48 L15 47 Z"
              fill="#ffffff"
              opacity="0.22"
            />
            <ellipse
              cx="32"
              cy="48"
              rx="22"
              ry="7"
              fill={`url(#${topGradId})`}
              stroke={stroke}
              strokeWidth="1.8"
            />
          </g>
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={`shrink-0 select-none ${silhouette ? '' : 'drop-shadow-[0_3px_4px_rgba(15,23,42,0.22)]'}`}
      style={scale !== 1 ? { transform: `scale(${scale})` } : undefined}
      aria-hidden="true"
    >
      {!silhouette && (
        <defs>
          <radialGradient id={gradId} cx="32%" cy="26%" r="76%">
            <stop offset="0%" stopColor={palette.light} />
            <stop offset="52%" stopColor={palette.fill} />
            <stop offset="100%" stopColor={palette.dark} />
          </radialGradient>
          <linearGradient id={topGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
            <stop offset="28%" stopColor={palette.soft} />
            <stop offset="100%" stopColor={palette.light} />
          </linearGradient>
          <linearGradient id={sideGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={palette.fill} />
            <stop offset="45%" stopColor={palette.dark} />
            <stop offset="100%" stopColor={palette.stroke} />
          </linearGradient>
        </defs>
      )}
      {renderShape()}
    </svg>
  );
}

function renderOptionContent(opt: BayanganOption, size = 56) {
  if (opt.kind === 'number') {
    return (
      <span className="font-display text-2xl font-extrabold text-[var(--text-primary)] tabular-nums sm:text-3xl">
        {opt.numberValue}
      </span>
    );
  }
  return (
    <ShapeSvg
      shape={opt.shape ?? 'circle'}
      tone={opt.tone ?? 'brand'}
      size={size}
      scale={opt.scale ?? 1}
    />
  );
}

export function BayanganCorakGame({
  difficulty,
  seed,
  soundEnabled,
  lang,
  onScoreChange,
  onComplete,
}: ArcadeGameProps) {
  const rounds = useMemo(
    () => generateBayanganRounds(difficulty, seed),
    [difficulty, seed]
  );

  const [roundIdx, setRoundIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [totalMistakes, setTotalMistakes] = useState(0);
  const [roundMistakes, setRoundMistakes] = useState(0);
  const [wrongIdx, setWrongIdx] = useState<number | null>(null);
  const [selectedCorrectIdx, setSelectedCorrectIdx] = useState<number | null>(
    null
  );
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<{
    kind: 'success' | 'nudge';
    text: BilingualText;
  } | null>(null);
  const [locked, setLocked] = useState(false);

  const timerRef = useRef<number | null>(null);
  const currentRound = rounds[roundIdx] ?? rounds[0];

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearTimer();
  }, [clearTimer]);

  useEffect(() => {
    clearTimer();
    setRoundIdx(0);
    setScore(0);
    setCombo(0);
    setBestCombo(0);
    setTotalMistakes(0);
    setRoundMistakes(0);
    setWrongIdx(null);
    setSelectedCorrectIdx(null);
    setShowHint(false);
    setFeedback(null);
    setLocked(false);
  }, [difficulty, seed, clearTimer]);

  useEffect(() => {
    onScoreChange(score, `${roundIdx + 1}/${rounds.length}`);
  }, [score, roundIdx, rounds.length, onScoreChange]);

  const handleChoose = (idx: number) => {
    if (locked || !currentRound) return;

    if (idx === currentRound.correctIndex) {
      const nextCombo = roundMistakes === 0 ? combo + 1 : 0;
      const comboBonus = nextCombo >= 2 ? 5 : 0;
      const earned = (roundMistakes === 0 ? 15 : 8) + comboBonus;
      const nextScore = score + earned;
      const nextBestCombo = Math.max(bestCombo, nextCombo);

      setScore(nextScore);
      setCombo(nextCombo);
      setBestCombo(nextBestCombo);
      setSelectedCorrectIdx(idx);
      setWrongIdx(null);
      setLocked(true);
      setFeedback({
        kind: 'success',
        text: {
          bm: `Betul! Hebat sekali (+${earned} mata).`,
          en: `Correct! Great eye (+${earned} pts).`,
        },
      });
      playCorrectChime(soundEnabled);

      timerRef.current = window.setTimeout(() => {
        if (roundIdx + 1 >= rounds.length) {
          const stars: 1 | 2 | 3 =
            totalMistakes === 0 ? 3 : totalMistakes <= 2 ? 2 : 1;
          playStageVictory(soundEnabled);
          onComplete({
            score: nextScore,
            stars,
            subtitle: {
              bm: 'Mata tajam! Semua bayangan dan corak diselesaikan.',
              en: 'Sharp eyes! All shadows and patterns solved.',
            },
            stats: [
              {
                label: { bm: 'Kombo Terbaik', en: 'Best Combo' },
                value: `x${nextBestCombo}`,
              },
              {
                label: { bm: 'Cubaan Semula', en: 'Retries' },
                value: String(totalMistakes),
              },
            ],
          });
        } else {
          setRoundIdx((prev) => prev + 1);
          setRoundMistakes(0);
          setWrongIdx(null);
          setSelectedCorrectIdx(null);
          setShowHint(false);
          setFeedback(null);
          setLocked(false);
        }
      }, 900);
      return;
    }

    setWrongIdx(idx);
    setCombo(0);
    setRoundMistakes((prev) => prev + 1);
    setTotalMistakes((prev) => prev + 1);
    playGentleNudge(soundEnabled);
    setFeedback({
      kind: 'nudge',
      text: currentRound.hint,
    });
  };

  if (!currentRound) return null;

  const categoryBadge: BilingualText =
    currentRound.category === 'shadow'
      ? { bm: 'Padan Bayangan', en: 'Shadow Match' }
      : currentRound.category === 'pattern'
        ? { bm: 'Lengkapkan Corak', en: 'Pattern Puzzle' }
        : { bm: 'Cari Yang Ganjil', en: 'Odd One Out' };

  return (
    <div className="space-y-4">
      {/* Round Header */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-sm)] sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[var(--brand-soft)] px-3 py-1 text-xs font-extrabold text-[var(--brand-strong)]">
              {pickText(categoryBadge, lang)}
            </span>
            {combo >= 2 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-amber-soft)] px-2.5 py-1 text-xs font-extrabold text-[var(--accent-amber)] tabular-nums">
                <Flame aria-hidden="true" className="h-3.5 w-3.5" />
                <span>x{combo}</span>
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowHint((prev) => !prev)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2 text-xs font-bold text-[var(--text-primary)] transition-transform active:scale-95"
          >
            <HelpCircle aria-hidden="true" className="h-4 w-4 text-[var(--accent-amber)]" />
            <span>{lang === 'bm' ? 'Petunjuk' : 'Hint'}</span>
          </button>
        </div>

        <h2 className="mt-3 font-display text-lg font-bold text-[var(--text-primary)] sm:text-xl">
          {pickText(currentRound.prompt, lang)}
        </h2>

        {showHint && (
          <p className="mt-2 rounded-xl bg-[var(--accent-amber-soft)] px-3 py-2 text-xs font-semibold text-[var(--accent-amber)]">
            {pickText(currentRound.hint, lang)}
          </p>
        )}
      </section>

      {/* Visual Puzzle Stage (Shadow or Pattern) */}
      {currentRound.category === 'shadow' && currentRound.shadowShape && (
        <section className="flex flex-col items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-6">
          <div className="flex h-28 w-28 items-center justify-center rounded-2xl border-2 border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-sm)] sm:h-32 sm:w-32">
            <ShapeSvg shape={currentRound.shadowShape} silhouette size={84} />
          </div>
          <p className="mt-2 text-xs font-bold text-[var(--text-secondary)]">
            {lang === 'bm' ? 'Bayangan misteri' : 'Mystery shadow'}
          </p>
        </section>
      )}

      {currentRound.category === 'pattern' && currentRound.patternSlots && (
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 sm:p-5">
          <div className="grid grid-cols-5 gap-2 sm:gap-3">
            {currentRound.patternSlots.map((slot, sIdx) => (
              <div
                key={`slot-${sIdx}`}
                className={`flex aspect-square min-w-0 items-center justify-center rounded-xl border-2 bg-[var(--bg-surface)] p-1 shadow-[var(--shadow-sm)] sm:rounded-2xl sm:p-2 ${
                  slot === null
                    ? 'border-dashed border-[var(--accent-amber)] bg-[var(--accent-amber-soft)]'
                    : 'border-[var(--border-subtle)]'
                }`}
              >
                {slot === null ? (
                  <span className="font-display text-2xl font-extrabold text-[var(--accent-amber)] sm:text-3xl">
                    ?
                  </span>
                ) : (
                  <div className="flex items-center justify-center">
                    {renderOptionContent(slot, 42)}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 4 Touch-Friendly Choice Buttons */}
      <section
        aria-label={lang === 'bm' ? 'Pilihan jawapan' : 'Answer choices'}
        className="grid grid-cols-2 gap-3 sm:grid-cols-4"
      >
        {currentRound.options.map((opt, idx) => {
          const isCorrect = selectedCorrectIdx === idx;
          const isWrong = wrongIdx === idx;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleChoose(idx)}
              disabled={locked}
              className={`flex min-h-[112px] flex-col items-center justify-center gap-2 rounded-2xl border-2 border-b-[4px] p-3 shadow-[var(--shadow-md)] transition-transform hover:-translate-y-0.5 active:scale-95 disabled:opacity-90 sm:min-h-[128px] ${
                isCorrect
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]'
                  : isWrong
                    ? 'border-[var(--accent-amber)] bg-[var(--accent-amber-soft)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--brand-primary)]'
              }`}
            >
              {renderOptionContent(opt, 58)}
              {currentRound.category !== 'odd-one-out' && opt.kind === 'shape' && (
                <span className="text-center text-xs font-bold text-[var(--text-secondary)]">
                  {pickText(opt.label, lang)}
                </span>
              )}
              {currentRound.category === 'odd-one-out' && (
                <span className="text-xs font-bold text-[var(--text-secondary)]">
                  {lang === 'bm' ? `Pilihan ${idx + 1}` : `Choice ${idx + 1}`}
                </span>
              )}
            </button>
          );
        })}
      </section>

      {/* Feedback Banner */}
      {feedback && (
        <div
          role="status"
          aria-live="polite"
          className={`flex items-center gap-2 rounded-2xl border px-4 py-3 text-sm font-bold ${
            feedback.kind === 'success'
              ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]'
              : 'border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
          }`}
        >
          {feedback.kind === 'success' ? (
            <CheckCircle2 aria-hidden="true" className="h-5 w-5 shrink-0" />
          ) : (
            <Sparkles aria-hidden="true" className="h-5 w-5 shrink-0" />
          )}
          <span>{pickText(feedback.text, lang)}</span>
        </div>
      )}
    </div>
  );
}
