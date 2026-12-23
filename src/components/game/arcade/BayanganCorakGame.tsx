import { CheckCircle2, Flame, HelpCircle, Lock, Sparkles, Star } from 'lucide-react';
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  type BayanganOption,
  type BayanganShapeId,
  type BayanganTone,
  generateBayanganRounds,
  generateBayanganVaultChallenge,
} from '../../../data/earlyGamesEngine';
import type { ArcadeStageFxHandle } from '../../../games/shared/arcadeCanvasEngine';
import { pickText } from '../../../i18n/ui';
import type { BilingualText } from '../../../types/math';
import {
  playCaptureBoom,
  playComboChime,
  playFeverIgnite,
  playGentleNudge,
  playRankFanfare,
  playStageVictory,
} from '../../../utils/sound';
import type { ArcadeGameProps } from './KiraEpalGame';
import { LivingStageCanvas } from './LivingStageCanvas';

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
            <polygon points="32,8 54,19 54,45 32,56 10,45 10,19" fill={fill} />
          );
        }
        return (
          <g>
            <polygon points="32,8 54,19 32,30 10,19" fill={`url(#${topGradId})`} stroke={stroke} strokeWidth="1.8" strokeLinejoin="round" />
            <polygon points="10,19 32,30 32,56 10,45" fill={`url(#${gradId})`} stroke={stroke} strokeWidth="1.8" strokeLinejoin="round" />
            <polygon points="54,19 32,30 32,56 54,45" fill={`url(#${sideGradId})`} stroke={stroke} strokeWidth="1.8" strokeLinejoin="round" />
            <line x1="32" y1="30" x2="32" y2="55" stroke="#ffffff" strokeWidth="1" opacity="0.28" />
          </g>
        );
      case 'cylinder':
        if (silhouette) {
          return (
            <path d="M14 16 A18 8 0 0 1 50 16 V48 A18 8 0 0 1 14 48 Z" fill={fill} />
          );
        }
        return (
          <g>
            <path d="M14 16 V48 A18 8 0 0 0 50 48 V16 Z" fill={`url(#${sideGradId})`} stroke={stroke} strokeWidth="1.8" strokeLinejoin="round" />
            <rect x="20" y="21" width="5" height="29" rx="2.5" fill="#ffffff" opacity="0.26" />
            <ellipse cx="32" cy="16" rx="18" ry="8" fill={`url(#${topGradId})`} stroke={stroke} strokeWidth="1.8" />
          </g>
        );
      case 'cone':
        if (silhouette) {
          return (
            <path d="M32 7 L54 48 A22 7 0 0 1 10 48 Z" fill={fill} />
          );
        }
        return (
          <g>
            <path d="M32 7 L54 48 A22 7 0 0 1 10 48 Z" fill={`url(#${gradId})`} stroke={stroke} strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M32 9 L26 48 L15 47 Z" fill="#ffffff" opacity="0.22" />
            <ellipse cx="32" cy="48" rx="22" ry="7" fill={`url(#${topGradId})`} stroke={stroke} strokeWidth="1.8" />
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

function renderOptionContent(opt: BayanganOption, size = 56, compactBadge = false) {
  if (opt.kind === 'number') {
    return (
      <span className="font-display text-2xl font-extrabold text-[var(--text-primary)] tabular-nums sm:text-3xl">
        {opt.numberValue}
      </span>
    );
  }
  return (
    <div className="flex flex-col items-center gap-1">
      <ShapeSvg
        shape={opt.shape ?? 'circle'}
        tone={opt.tone ?? 'brand'}
        size={size}
        scale={opt.scale ?? 1}
      />
      {typeof opt.numberValue === 'number' && (
        <span
          className={`rounded-full bg-[var(--bg-subtle)] font-display font-extrabold text-[var(--text-primary)] tabular-nums ring-1 ring-[var(--border-subtle)] ${
            compactBadge ? 'px-1.5 py-0.5 text-[10px]' : 'px-2.5 py-0.5 text-xs'
          }`}
        >
          {opt.numberValue}
        </span>
      )}
    </div>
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
  const vaultRound = useMemo(
    () => generateBayanganVaultChallenge(difficulty, seed),
    [difficulty, seed]
  );

  const totalSteps = rounds.length + 1;
  const [stepIdx, setStepIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [totalMistakes, setTotalMistakes] = useState(0);
  const [roundMistakes, setRoundMistakes] = useState(0);
  const [wrongIdx, setWrongIdx] = useState<number | null>(null);
  const [selectedCorrectIdx, setSelectedCorrectIdx] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<{
    kind: 'success' | 'nudge' | 'vault';
    text: BilingualText;
  } | null>(null);
  const [locked, setLocked] = useState(false);

  const fxRef = useRef<ArcadeStageFxHandle | null>(null);
  const timerRef = useRef<number | null>(null);
  const lockedRef = useRef(false);

  const isVaultAct = stepIdx >= rounds.length;
  const currentRegular = !isVaultAct ? rounds[stepIdx] ?? rounds[0] : null;
  const activePrompt = isVaultAct ? vaultRound.prompt : currentRegular!.prompt;
  const activeHint = isVaultAct ? vaultRound.hint : currentRegular!.hint;
  const activeOptions = isVaultAct ? vaultRound.options : currentRegular!.options;
  const activeCorrectIdx = isVaultAct ? vaultRound.correctIndex : currentRegular!.correctIndex;

  // Act 1 (rounds 0..2), Act 2 (rounds 3..5), Act 3 (Crystal Lock finale)
  const currentAct: 1 | 2 | 3 = isVaultAct ? 3 : stepIdx < 3 ? 1 : 2;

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
    lockedRef.current = false;
    setStepIdx(0);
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
    onScoreChange(
      score,
      isVaultAct
        ? lang === 'bm'
          ? 'Kunci'
          : 'Vault'
        : `${stepIdx + 1}/${totalSteps}`
    );
  }, [score, stepIdx, totalSteps, isVaultAct, lang, onScoreChange]);

  const handleChoose = (idx: number) => {
    if (lockedRef.current) return;

    if (idx === activeCorrectIdx) {
      const nextCombo = roundMistakes === 0 ? combo + 1 : 0;
      const comboBonus = nextCombo >= 2 ? 5 : 0;
      const earned = isVaultAct
        ? roundMistakes === 0
          ? 35
          : 20
        : (roundMistakes === 0 ? 15 : 8) + comboBonus;
      const nextScore = score + earned;
      const nextBestCombo = Math.max(bestCombo, nextCombo);

      setScore(nextScore);
      setCombo(nextCombo);
      setBestCombo(nextBestCombo);
      setSelectedCorrectIdx(idx);
      setWrongIdx(null);
      lockedRef.current = true;
      setLocked(true);

      const normX = 0.2 + (idx % 4) * 0.2;
      if (isVaultAct) {
        playCaptureBoom(soundEnabled);
        playRankFanfare('S', soundEnabled);
        fxRef.current?.shockwave(0.5, 0.42, '#fbbf24');
        fxRef.current?.burst(0.5, 0.4, '#fcd34d', 24, 'star');
        fxRef.current?.floatText(0.5, 0.28, `TERBUKA +${earned}!`, '#f59e0b');
        setFeedback({
          kind: 'vault',
          text: {
            bm: `Kunci Kristal terbuka! Bonus Balai Cerap (+${earned} mata).`,
            en: `Crystal Lock unlocked! Observatory bonus (+${earned} pts).`,
          },
        });
      } else {
        if (nextCombo === 2) {
          playFeverIgnite(soundEnabled);
        } else {
          playComboChime(nextCombo, soundEnabled);
        }
        fxRef.current?.shockwave(normX, 0.65, nextCombo >= 2 ? '#f59e0b' : '#38bdf8');
        fxRef.current?.burst(normX, 0.62, nextCombo >= 2 ? '#fde047' : '#7dd3fc', 14, 'star');
        fxRef.current?.floatText(
          0.5,
          0.32,
          nextCombo >= 2 ? `+${earned} x${nextCombo}!` : `+${earned}`,
          nextCombo >= 2 ? '#f59e0b' : '#0ea5e9'
        );
        setFeedback({
          kind: 'success',
          text: {
            bm: `Betul! Hebat sekali (+${earned} mata).`,
            en: `Correct! Great eye (+${earned} pts).`,
          },
        });
      }

      timerRef.current = window.setTimeout(() => {
        if (isVaultAct) {
          const stars: 1 | 2 | 3 =
            totalMistakes === 0 ? 3 : totalMistakes <= 2 ? 2 : 1;
          playStageVictory(soundEnabled);
          onComplete({
            score: nextScore,
            stars,
            subtitle: {
              bm: 'Balai Cerap bersinar! Semua bayangan, corak & Kunci Kristal berjaya.',
              en: 'Observatory glows! Shadows, patterns, and Crystal Lock solved.',
            },
            stats: [
              {
                label: { bm: 'Kombo Terbaik', en: 'Best Combo' },
                value: `x${Math.max(1, nextBestCombo)}`,
              },
              {
                label: { bm: 'Babak', en: 'Acts' },
                value: '3/3',
              },
              {
                label: { bm: 'Cubaan Semula', en: 'Retries' },
                value: String(totalMistakes),
              },
            ],
          });
        } else {
          lockedRef.current = false;
          setStepIdx((prev) => prev + 1);
          setRoundMistakes(0);
          setWrongIdx(null);
          setSelectedCorrectIdx(null);
          setShowHint(false);
          setFeedback(null);
          setLocked(false);
        }
      }, isVaultAct ? 1100 : 900);
      return;
    }

    setWrongIdx(idx);
    setCombo(0);
    setRoundMistakes((prev) => prev + 1);
    setTotalMistakes((prev) => prev + 1);
    playGentleNudge(soundEnabled);
    fxRef.current?.shake(0.2);
    setFeedback({
      kind: 'nudge',
      text: activeHint,
    });
  };

  const categoryBadge: BilingualText = isVaultAct
    ? vaultRound.ruleLabel
    : currentRegular!.category === 'shadow'
      ? { bm: 'Padan Bayangan', en: 'Shadow Match' }
      : currentRegular!.category === 'pattern'
        ? { bm: 'Lengkapkan Corak', en: 'Pattern Puzzle' }
        : { bm: 'Cari Yang Ganjil', en: 'Odd One Out' };

  const acts: { num: 1 | 2 | 3; label: BilingualText }[] = [
    { num: 1, label: { bm: 'Bayangan', en: 'Shadow' } },
    { num: 2, label: { bm: 'Corak', en: 'Pattern' } },
    { num: 3, label: { bm: 'Kunci Kristal', en: 'Crystal Lock' } },
  ];

  return (
    <div className="relative overflow-hidden rounded-[26px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 shadow-[var(--shadow-md)] sm:p-5">
      <LivingStageCanvas
        theme="observatory"
        fever={combo >= 2 || isVaultAct}
        fxRef={fxRef}
      />

      <div className="relative z-10 space-y-4">
        {/* 3-Act Progression HUD */}
        <nav
          aria-label={lang === 'bm' ? 'Kemajuan 3 babak' : '3-act progression'}
          className="flex flex-wrap items-center justify-center gap-1.5 rounded-3xl bg-[var(--bg-surface)]/85 px-3 py-2 backdrop-blur-sm sm:gap-2"
        >
          {acts.map((act) => {
            const isDone = currentAct > act.num;
            const isActive = currentAct === act.num;
            return (
              <div
                key={act.num}
                aria-current={isActive ? 'step' : undefined}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-extrabold transition-colors sm:text-xs ${
                  isActive
                    ? act.num === 3
                      ? 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)] ring-1 ring-[var(--accent-amber)]'
                      : 'bg-[var(--brand-primary)] text-[var(--bg-surface)]'
                    : isDone
                      ? 'bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                      : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                {act.num === 3 ? (
                  <Lock aria-hidden="true" className="h-3 w-3" />
                ) : isDone ? (
                  <CheckCircle2 aria-hidden="true" className="h-3 w-3" />
                ) : (
                  <Star aria-hidden="true" className="h-3 w-3" />
                )}
                <span>
                  {act.num}. {pickText(act.label, lang)}
                </span>
              </div>
            );
          })}
        </nav>

        {/* Round Header */}
        <section className="rounded-3xl bg-[var(--bg-surface)]/85 p-4 backdrop-blur-sm sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                  isVaultAct
                    ? 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                    : 'bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                }`}
              >
                {pickText(categoryBadge, lang)}
              </span>
              {combo >= 2 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-amber-soft)] px-2.5 py-1 text-xs font-extrabold text-[var(--accent-amber)] tabular-nums arcade-fever-pulse">
                  <Flame aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>x{combo}</span>
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowHint((prev) => !prev)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl bg-[var(--bg-subtle)] px-3.5 py-2 text-xs font-bold text-[var(--text-primary)] shadow-[var(--shadow-sm)] transition-transform active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--brand-primary)]"
            >
              <HelpCircle aria-hidden="true" className="h-4 w-4 text-[var(--accent-amber)]" />
              <span>{lang === 'bm' ? 'Petunjuk' : 'Hint'}</span>
            </button>
          </div>

          <h2 className="mt-3 font-display text-lg font-bold text-[var(--text-primary)] sm:text-xl">
            {pickText(activePrompt, lang)}
          </h2>

          {showHint && (
            <p className="mt-2 rounded-2xl bg-[var(--accent-amber-soft)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-amber)]">
              {pickText(activeHint, lang)}
            </p>
          )}
        </section>

        {/* Celestial Magic Lantern Stage for Shadow */}
        {!isVaultAct && currentRegular?.category === 'shadow' && currentRegular.shadowShape && (
          <section className="flex flex-col items-center justify-center py-3 sm:py-5">
            <div
              className="relative flex h-44 w-44 items-center justify-center rounded-full shadow-[0_0_48px_rgba(56,189,248,0.35)] sm:h-52 sm:w-52"
              style={{
                background:
                  'radial-gradient(circle at 42% 34%, rgba(254,249,195,0.95) 0%, rgba(186,230,253,0.72) 48%, rgba(15,23,42,0.16) 100%)',
              }}
            >
              {/* Orbiting celestial ring */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-3 rounded-full border-2 border-dashed border-[var(--brand-primary)]/45 arcade-float-slow"
              />
              {/* Shimmer scan arc */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-2 rounded-full border border-[var(--accent-amber)]/50"
              />
              {/* Twinkling corner stars */}
              <Sparkles
                aria-hidden="true"
                className="pointer-events-none absolute left-4 top-5 h-4 w-4 text-[var(--accent-amber)]"
              />
              <Star
                aria-hidden="true"
                className="pointer-events-none absolute bottom-6 right-5 h-3.5 w-3.5 fill-[var(--accent-amber)] text-[var(--accent-amber)]"
              />
              <div className="flex h-28 w-28 items-center justify-center rounded-full bg-[var(--bg-surface)]/85 shadow-inner sm:h-32 sm:w-32">
                <ShapeSvg shape={currentRegular.shadowShape} silhouette size={84} />
              </div>
            </div>
            <p className="mt-4 rounded-full bg-[var(--bg-surface)]/80 px-3.5 py-1 text-xs font-extrabold text-[var(--text-secondary)]">
              {lang === 'bm' ? 'Lentera Bayangan Balai Cerap' : 'Observatory Lantern Shadow'}
            </p>
          </section>
        )}

        {/* Pattern Sequence Stage (Regular or Act 3 Crystal Lock) */}
        {(isVaultAct || (currentRegular?.category === 'pattern' && currentRegular.patternSlots)) && (
          <section className="rounded-3xl bg-[var(--bg-surface)]/80 p-3 backdrop-blur-sm sm:p-5">
            {isVaultAct && (
              <p className="mb-2.5 flex items-center justify-center gap-1.5 text-xs font-extrabold text-[var(--accent-amber)]">
                <Lock aria-hidden="true" className="h-3.5 w-3.5" />
                <span>{pickText(vaultRound.title, lang)}</span>
              </p>
            )}
            <div className="grid grid-cols-5 gap-1.5 sm:gap-3">
              {(isVaultAct ? vaultRound.sequence : currentRegular!.patternSlots!).map((slot, sIdx) => (
                <div
                  key={`slot-${sIdx}`}
                  className={`flex aspect-square min-w-0 items-center justify-center rounded-2xl p-1 shadow-[var(--shadow-sm)] sm:rounded-3xl sm:p-2 ${
                    slot === null
                      ? 'border-2 border-dashed border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] arcade-fever-pulse'
                      : 'bg-[var(--bg-surface)] ring-1 ring-[var(--border-subtle)]'
                  }`}
                >
                  {slot === null ? (
                    <span className="font-display text-2xl font-extrabold text-[var(--accent-amber)] sm:text-3xl">
                      ?
                    </span>
                  ) : (
                    <div className="flex items-center justify-center">
                      {renderOptionContent(slot, isVaultAct ? 34 : 42, isVaultAct)}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 4 Sculptural Rounded Choice Medallions */}
        <section
          aria-label={lang === 'bm' ? 'Pilihan jawapan' : 'Answer choices'}
          className="grid grid-cols-2 gap-3 sm:grid-cols-4"
        >
          {activeOptions.map((opt, idx) => {
            const isCorrect = selectedCorrectIdx === idx;
            const isWrong = wrongIdx === idx;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleChoose(idx)}
                disabled={locked}
                className={`flex min-h-[116px] flex-col items-center justify-center gap-2 rounded-3xl border-b-[5px] p-3 shadow-[var(--shadow-md)] transition-transform hover:-translate-y-1 active:translate-y-0.5 active:scale-95 disabled:opacity-90 sm:min-h-[134px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--brand-primary)] ${
                  isCorrect
                    ? 'border-[var(--brand-strong)] bg-[var(--brand-soft)] ring-2 ring-[var(--brand-primary)]'
                    : isWrong
                      ? 'border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] ring-2 ring-[var(--accent-amber)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 hover:border-[var(--brand-primary)]'
                }`}
              >
                {renderOptionContent(opt, isVaultAct ? 50 : 58)}
                {!isVaultAct && currentRegular?.category !== 'odd-one-out' && opt.kind === 'shape' && (
                  <span className="text-center text-xs font-bold text-[var(--text-secondary)]">
                    {pickText(opt.label, lang)}
                  </span>
                )}
                {!isVaultAct && currentRegular?.category === 'odd-one-out' && (
                  <span className="text-xs font-bold text-[var(--text-secondary)]">
                    {lang === 'bm' ? `Pilihan ${idx + 1}` : `Choice ${idx + 1}`}
                  </span>
                )}
                {isVaultAct && (
                  <span className="sr-only">{pickText(opt.label, lang)}</span>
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
            className={`flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold shadow-[var(--shadow-sm)] ${
              feedback.kind === 'vault'
                ? 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)] ring-2 ring-[var(--accent-amber)]'
                : feedback.kind === 'success'
                  ? 'bg-[var(--brand-soft)] text-[var(--brand-strong)] ring-1 ring-[var(--brand-primary)]'
                  : 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)] ring-1 ring-[var(--accent-amber)]'
            }`}
          >
            {feedback.kind === 'vault' ? (
              <Lock aria-hidden="true" className="h-5 w-5 shrink-0" />
            ) : feedback.kind === 'success' ? (
              <CheckCircle2 aria-hidden="true" className="h-5 w-5 shrink-0" />
            ) : (
              <Sparkles aria-hidden="true" className="h-5 w-5 shrink-0" />
            )}
            <span>{pickText(feedback.text, lang)}</span>
          </div>
        )}
      </div>
    </div>
  );
}
