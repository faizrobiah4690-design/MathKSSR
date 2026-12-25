import { CheckCircle2, Flame, Gem, Lamp, RotateCcw, Sparkles } from 'lucide-react';
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  type MemoryCardData,
  generateMemoryBonusStage,
  generateMemoryDeck,
} from '../../../data/earlyGamesEngine';
import type { ArcadeStageFxHandle } from '../../../games/shared/arcadeCanvasEngine';
import type { BilingualText } from '../../../types/math';
import {
  playCardFlip,
  playComboChime,
  playCompleteSparkle,
  playFeverIgnite,
  playGentleNudge,
  playRankFanfare,
  playStageVictory,
} from '../../../utils/sound';
import type { ArcadeGameProps } from './KiraEpalGame';
import { LivingStageCanvas } from './LivingStageCanvas';

// Clean 1..10 dot array positions inside a 64x64 viewBox
const DOT_LAYOUTS: Record<number, readonly [number, number][]> = {
  1: [[32, 32]],
  2: [
    [20, 20],
    [44, 44],
  ],
  3: [
    [18, 18],
    [32, 32],
    [46, 46],
  ],
  4: [
    [20, 20],
    [44, 20],
    [20, 44],
    [44, 44],
  ],
  5: [
    [18, 18],
    [46, 18],
    [32, 32],
    [18, 46],
    [46, 46],
  ],
  6: [
    [20, 16],
    [44, 16],
    [20, 32],
    [44, 32],
    [20, 48],
    [44, 48],
  ],
  7: [
    [18, 16],
    [32, 16],
    [46, 16],
    [32, 32],
    [18, 48],
    [32, 48],
    [46, 48],
  ],
  8: [
    [14, 22],
    [26, 22],
    [38, 22],
    [50, 22],
    [14, 42],
    [26, 42],
    [38, 42],
    [50, 42],
  ],
  9: [
    [16, 16],
    [32, 16],
    [48, 16],
    [16, 32],
    [32, 32],
    [48, 32],
    [16, 48],
    [32, 48],
    [48, 48],
  ],
  10: [
    [10, 22],
    [21, 22],
    [32, 22],
    [43, 22],
    [54, 22],
    [10, 42],
    [21, 42],
    [32, 42],
    [43, 42],
    [54, 42],
  ],
};

function DotArraySvg({ count }: { count: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const dots = DOT_LAYOUTS[Math.max(1, Math.min(10, count))] ?? DOT_LAYOUTS[1];
  const radius = count >= 10 ? 4.5 : count >= 8 ? 5 : 5.8;
  return (
    <svg
      viewBox="0 0 64 64"
      className="h-11 w-11 shrink-0 sm:h-14 sm:w-14 drop-shadow-[0_1px_2px_rgba(15,23,42,0.2)]"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`dot-g-${uid}`} cx="34%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#5eead4" />
          <stop offset="48%" stopColor="#0d9488" />
          <stop offset="100%" stopColor="#115e59" />
        </radialGradient>
      </defs>
      {dots.map(([cx, cy], idx) => (
        <g key={idx}>
          <circle
            cx={cx}
            cy={cy}
            r={radius}
            fill={`url(#dot-g-${uid})`}
            stroke="#134e4a"
            strokeWidth="0.9"
          />
          <circle
            cx={cx - radius * 0.28}
            cy={cy - radius * 0.3}
            r={radius * 0.26}
            fill="#ffffff"
            opacity="0.72"
          />
        </g>
      ))}
    </svg>
  );
}

function CardBackArt({ bonus = false }: { bonus?: boolean }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const patId = `songket-${uid}`;
  const mainStroke = bonus ? '#b45309' : '#0f766e';
  const accent = bonus ? '#fbbf24' : '#d97706';
  return (
    <svg
      viewBox="0 0 64 64"
      className="h-full w-full max-h-[68px] max-w-[68px]"
      aria-hidden="true"
    >
      <defs>
        <pattern id={patId} width="12" height="12" patternUnits="userSpaceOnUse">
          <rect width="12" height="12" fill="none" />
          <polygon points="6,1 11,6 6,11 1,6" fill="none" stroke={accent} strokeWidth="0.75" opacity="0.45" />
          <circle cx="6" cy="6" r="1" fill={accent} opacity="0.5" />
        </pattern>
      </defs>
      <rect
        x="4"
        y="4"
        width="56"
        height="56"
        rx="10"
        fill={`url(#${patId})`}
        stroke={mainStroke}
        strokeWidth="1.6"
        opacity="0.9"
      />
      <rect
        x="9"
        y="9"
        width="46"
        height="46"
        rx="7"
        fill="none"
        stroke={accent}
        strokeWidth="1.2"
        strokeDasharray="3 3"
        opacity="0.75"
      />
      <polygon
        points="32,16 48,32 32,48 16,32"
        fill={mainStroke}
        fillOpacity="0.18"
        stroke={mainStroke}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <polygon
        points="32,20 44,32 32,44 20,32"
        fill="none"
        stroke={accent}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <polygon
        points="32,18 35,29 46,32 35,35 32,46 29,35 18,32 29,29"
        fill={accent}
        opacity="0.85"
      />
      <circle cx="32" cy="32" r="3.2" fill="#fef3c7" stroke={mainStroke} strokeWidth="1" />
    </svg>
  );
}

function renderCardFace(card: MemoryCardData) {
  if (card.kind === 'dots' && card.dotCount) {
    return <DotArraySvg count={card.dotCount} />;
  }
  if (card.kind === 'fraction' && card.fraction) {
    return (
      <span className="inline-flex flex-col items-center leading-none font-display font-extrabold text-[var(--text-primary)] tabular-nums">
        <span className="text-base sm:text-xl">{card.fraction.num}</span>
        <span className="my-0.5 h-0.5 w-6 rounded-full bg-[var(--text-primary)] sm:w-7" />
        <span className="text-base sm:text-xl">{card.fraction.den}</span>
      </span>
    );
  }
  return (
    <span
      className={`text-center font-display font-extrabold text-[var(--text-primary)] tabular-nums leading-tight ${
        card.kind === 'expr'
          ? 'text-[11px] sm:text-sm'
          : card.kind === 'percent'
            ? 'text-xs sm:text-base'
            : 'text-base sm:text-xl'
      }`}
    >
      {card.label}
    </span>
  );
}

export function MemoriMathGame({
  difficulty,
  seed,
  soundEnabled,
  lang,
  onScoreChange,
  onComplete,
}: ArcadeGameProps) {
  const [stage, setStage] = useState<1 | 2>(1);
  const [shuffleSalt, setShuffleSalt] = useState(0);

  const stage1Deck = useMemo(
    () => generateMemoryDeck(difficulty, seed + shuffleSalt * 131),
    [difficulty, seed, shuffleSalt]
  );
  const stage2Deck = useMemo(
    () => generateMemoryBonusStage(difficulty, seed + shuffleSalt * 197),
    [difficulty, seed, shuffleSalt]
  );
  const deck = stage === 1 ? stage1Deck : stage2Deck;
  const totalPairs = deck.length / 2;

  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [stage1Score, setStage1Score] = useState(0);
  const [stage1Moves, setStage1Moves] = useState(0);
  const [stageScore, setStageScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [peekUsed, setPeekUsed] = useState(false);
  const [isPeeking, setIsPeeking] = useState(false);
  const [stage1Cleared, setStage1Cleared] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [lastStatus, setLastStatus] = useState<BilingualText | null>(null);

  const fxRef = useRef<ArcadeStageFxHandle | null>(null);
  const mismatchTimerRef = useRef<number | null>(null);
  const completeTimerRef = useRef<number | null>(null);
  const peekTimerRef = useRef<number | null>(null);
  const lockedRef = useRef(false);
  const peekRef = useRef(false);
  const flippedRef = useRef<string[]>([]);

  const clearTimers = useCallback(() => {
    if (mismatchTimerRef.current !== null) {
      window.clearTimeout(mismatchTimerRef.current);
      mismatchTimerRef.current = null;
    }
    if (completeTimerRef.current !== null) {
      window.clearTimeout(completeTimerRef.current);
      completeTimerRef.current = null;
    }
    if (peekTimerRef.current !== null) {
      window.clearTimeout(peekTimerRef.current);
      peekTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  // Reset full run on difficulty / seed change
  useEffect(() => {
    clearTimers();
    setStage(1);
    setStage1Score(0);
    setStage1Moves(0);
    setStage1Cleared(false);
    setBestStreak(0);
  }, [difficulty, seed, clearTimers]);

  // Reset board state when deck or stage changes
  useEffect(() => {
    clearTimers();
    lockedRef.current = false;
    peekRef.current = false;
    flippedRef.current = [];
    setFlippedIds([]);
    setMatchedPairIds([]);
    setMoves(0);
    setStageScore(0);
    setStreak(0);
    setPeekUsed(false);
    setIsPeeking(false);
    setIsLocked(false);
    setLastStatus(null);
  }, [deck, stage, clearTimers]);

  const totalScore = stage === 1 ? stageScore : stage1Score + stageScore;
  const comboMult = Math.min(4, Math.max(1, streak));

  useEffect(() => {
    onScoreChange(
      totalScore,
      stage === 2
        ? `${lang === 'bm' ? 'T2' : 'S2'} ${matchedPairIds.length}/${totalPairs}`
        : `${matchedPairIds.length}/${totalPairs}`
    );
  }, [totalScore, stage, matchedPairIds.length, totalPairs, lang, onScoreChange]);

  const finishAll = useCallback(
    (finalScore: number, completedStage2: boolean, finalMoves: number) => {
      const targetMoves = stage1Deck.length / 2 + (completedStage2 ? stage2Deck.length / 2 : 0) + 4;
      const stars: 1 | 2 | 3 =
        finalMoves <= targetMoves
          ? 3
          : finalMoves <= targetMoves + 6
            ? 2
            : 1;
      playStageVictory(soundEnabled);
      if (completedStage2) {
        playRankFanfare('S', soundEnabled);
      }
      fxRef.current?.burst(0.5, 0.35, '#fbbf24', 24, 'confetti');
      onComplete({
        score: finalScore,
        stars,
        subtitle: completedStage2
          ? {
              bm: `Bilik Khazanah ditawan! Tahap 1 & Peti Khazanah tamat dalam ${finalMoves} langkah.`,
              en: `Treasure Vault conquered! Stage 1 & Bonus Chest cleared in ${finalMoves} moves.`,
            }
          : {
              bm: `Semua ${stage1Deck.length / 2} pasangan berjaya dipadankan dalam ${finalMoves} langkah!`,
              en: `All ${stage1Deck.length / 2} pairs matched in ${finalMoves} moves!`,
            },
        stats: [
          {
            label: { bm: 'Jumlah Langkah', en: 'Total Moves' },
            value: String(finalMoves),
          },
          {
            label: { bm: 'Kombo Terbaik', en: 'Best Combo' },
            value: `x${Math.min(4, Math.max(1, bestStreak))}`,
          },
          {
            label: { bm: 'Tahap', en: 'Stages' },
            value: completedStage2 ? '2/2' : '1/2',
          },
        ],
      });
    },
    [stage1Deck.length, stage2Deck.length, soundEnabled, onComplete, bestStreak]
  );

  const handlePeekLantern = () => {
    if (peekUsed || isLocked || lockedRef.current || peekRef.current) return;
    if (matchedPairIds.length >= totalPairs) return;

    setPeekUsed(true);
    setIsPeeking(true);
    peekRef.current = true;
    playFeverIgnite(soundEnabled);
    fxRef.current?.shockwave(0.5, 0.5, '#fbbf24');
    fxRef.current?.floatText(
      0.5,
      0.24,
      lang === 'bm' ? 'TANGLUNG PENGINTIP!' : 'PEEK LANTERN!',
      '#d97706'
    );
    setLastStatus({
      bm: 'Tanglung menyala! Hafal pasangan selama 1.8 saat.',
      en: 'Lantern lit! Memorize the pairs for 1.8 seconds.',
    });

    if (peekTimerRef.current !== null) {
      window.clearTimeout(peekTimerRef.current);
    }
    peekTimerRef.current = window.setTimeout(() => {
      peekTimerRef.current = null;
      peekRef.current = false;
      setIsPeeking(false);
    }, 1800);
  };

  const handleEnterStage2 = () => {
    clearTimers();
    setStage(2);
    setStage1Cleared(false);
    playCompleteSparkle(soundEnabled);
    fxRef.current?.burst(0.5, 0.4, '#f59e0b', 20, 'star');
  };

  const handleCardTap = (card: MemoryCardData, cardIdx: number) => {
    if (isLocked || lockedRef.current || peekRef.current) return;
    if (matchedPairIds.includes(card.pairId)) return;
    if (flippedRef.current.includes(card.id)) return;

    playCardFlip(soundEnabled);
    const nextFlipped = [...flippedRef.current, card.id];
    flippedRef.current = nextFlipped;
    setFlippedIds(nextFlipped);

    if (nextFlipped.length < 2) {
      return;
    }

    const firstCard = deck.find((c) => c.id === nextFlipped[0]);
    if (!firstCard) return;

    const nextMoves = moves + 1;
    setMoves(nextMoves);

    if (firstCard.pairId === card.pairId) {
      const nextStreak = streak + 1;
      const mult = Math.min(4, nextStreak);
      const earned = 10 * mult;
      const nextStageScore = stageScore + earned;
      const nextMatched = [...matchedPairIds, card.pairId];
      const nextBest = Math.max(bestStreak, nextStreak);

      setStreak(nextStreak);
      setBestStreak(nextBest);
      setMatchedPairIds(nextMatched);
      flippedRef.current = [];
      setFlippedIds([]);
      setStageScore(nextStageScore);

      const cols = difficulty === 'easy' && stage === 1 ? 4 : 4;
      const normX = 0.16 + ((cardIdx % cols) / Math.max(1, cols - 1)) * 0.68;
      const normY = 0.35 + (Math.floor(cardIdx / cols) / 4) * 0.45;

      fxRef.current?.burst(normX, normY, '#f59e0b', 18, 'star');
      fxRef.current?.shockwave(normX, normY, mult >= 2 ? '#fbbf24' : '#14b8a6');
      fxRef.current?.floatText(
        normX,
        Math.max(0.18, normY - 0.08),
        mult >= 2 ? `+${earned} KOMBO x${mult}!` : `+${earned}`,
        mult >= 2 ? '#d97706' : '#0d9488'
      );

      if (nextStreak === 2) {
        playFeverIgnite(soundEnabled);
      } else {
        playComboChime(nextStreak, soundEnabled);
      }

      setLastStatus({
        bm:
          mult >= 2
            ? `Padanan ditemui! Kombo x${mult} (+${earned} mata).`
            : `Padanan ditemui! (${nextMatched.length}/${totalPairs})`,
        en:
          mult >= 2
            ? `Match found! Combo x${mult} (+${earned} pts).`
            : `Match found! (${nextMatched.length}/${totalPairs})`,
      });

      if (nextMatched.length >= totalPairs) {
        lockedRef.current = true;
        setIsLocked(true);
        if (completeTimerRef.current !== null) {
          window.clearTimeout(completeTimerRef.current);
        }
        if (stage === 1) {
          completeTimerRef.current = window.setTimeout(() => {
            setStage1Score(nextStageScore);
            setStage1Moves(nextMoves);
            setStage1Cleared(true);
            playCompleteSparkle(soundEnabled);
            fxRef.current?.burst(0.5, 0.38, '#fbbf24', 22, 'star');
          }, 600);
        } else {
          const combinedScore = stage1Score + nextStageScore;
          const combinedMoves = stage1Moves + nextMoves;
          completeTimerRef.current = window.setTimeout(() => {
            finishAll(combinedScore, true, combinedMoves);
          }, 700);
        }
      }
      return;
    }

    // Mismatch: reset combo streak and reveal briefly for 650ms
    setStreak(0);
    lockedRef.current = true;
    setIsLocked(true);
    setLastStatus({
      bm: 'Belum sepadan. Cuba ingat kedudukan kad ini!',
      en: 'Not a pair yet. Remember where these cards are!',
    });
    playGentleNudge(soundEnabled);

    if (mismatchTimerRef.current !== null) {
      window.clearTimeout(mismatchTimerRef.current);
    }
    mismatchTimerRef.current = window.setTimeout(() => {
      mismatchTimerRef.current = null;
      flippedRef.current = [];
      lockedRef.current = false;
      setFlippedIds([]);
      setIsLocked(false);
    }, 650);
  };

  const handleRestartBoard = () => {
    clearTimers();
    setStage1Cleared(false);
    setShuffleSalt((prev) => prev + 1);
  };

  const gridColsClass =
    difficulty === 'easy' && stage === 1
      ? 'grid-cols-3 sm:grid-cols-4'
      : stage === 2
        ? 'grid-cols-3 sm:grid-cols-4'
        : 'grid-cols-4';

  const ruleText: BilingualText =
    stage === 2
      ? {
          bm: 'Tahap 2: Peti Khazanah — padankan pecahan, geometri & fakta pantas!',
          en: 'Stage 2: Treasure Chest — match fractions, geometry & mental facts!',
        }
      : difficulty === 'easy'
        ? {
            bm: 'Padankan bilangan titik dengan angka yang sama.',
            en: 'Match each dot array with its number.',
          }
        : difficulty === 'medium'
          ? {
              bm: 'Padankan ayat matematik dengan jawapannya.',
              en: 'Match each math expression with its answer.',
            }
          : {
              bm: 'Padankan pecahan dengan perpuluhan atau peratus setara.',
              en: 'Match each fraction with its equal decimal or percentage.',
            };

  const overallPairs = stage1Deck.length / 2 + stage2Deck.length / 2;
  const completedOverallPairs =
    stage === 1
      ? matchedPairIds.length
      : stage1Deck.length / 2 + matchedPairIds.length;
  const progressPct = Math.round((completedOverallPairs / Math.max(1, overallPairs)) * 100);

  return (
    <div className="relative overflow-hidden rounded-[26px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 shadow-[var(--shadow-md)] sm:p-5">
      <LivingStageCanvas
        theme="vault"
        fever={streak >= 2 || stage === 2}
        fxRef={fxRef}
      />

      <div className="relative z-10 space-y-4">
        {/* Treasure Header & Controls */}
        <section className="rounded-3xl bg-[var(--bg-surface)]/85 p-3.5 backdrop-blur-sm sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider ${
                    stage === 2
                      ? 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                      : 'bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                  }`}
                >
                  <Gem aria-hidden="true" className="h-3 w-3" />
                  <span>
                    {stage === 2
                      ? lang === 'bm'
                        ? 'Tahap 2: Peti Khazanah'
                        : 'Stage 2: Treasure Chest'
                      : lang === 'bm'
                        ? 'Tahap 1: Bilik Khazanah'
                        : 'Stage 1: Vault Hall'}
                  </span>
                </span>
                {streak >= 2 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-amber-soft)] px-2.5 py-0.5 text-[11px] font-extrabold text-[var(--accent-amber)] tabular-nums arcade-fever-pulse">
                    <Flame aria-hidden="true" className="h-3 w-3" />
                    <span>x{comboMult}</span>
                  </span>
                )}
              </div>
              <h2 className="mt-1 font-display text-base font-bold text-[var(--text-primary)] sm:text-lg">
                {lang === 'bm' ? ruleText.bm : ruleText.en}
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                {lastStatus
                  ? lang === 'bm'
                    ? lastStatus.bm
                    : lastStatus.en
                  : lang === 'bm'
                    ? 'Ketuk dua kad berturut-turut untuk bina kombo hingga x4!'
                    : 'Match pairs in a row to climb your combo up to x4!'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handlePeekLantern}
                disabled={peekUsed || isLocked || isPeeking || matchedPairIds.length >= totalPairs}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border-b-[3px] border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] px-3 py-2 text-xs font-extrabold text-[var(--accent-amber)] shadow-[var(--shadow-sm)] transition-transform active:scale-95 disabled:opacity-45 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--brand-primary)]"
              >
                <Lamp aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>
                  {lang === 'bm'
                    ? peekUsed
                      ? 'Tanglung Digunakan'
                      : 'Tanglung Pengintip'
                    : peekUsed
                      ? 'Lantern Used'
                      : 'Peek Lantern'}
                </span>
              </button>

              <span className="rounded-xl bg-[var(--bg-subtle)] px-2.5 py-2 text-xs font-bold text-[var(--text-primary)] tabular-nums">
                {lang === 'bm' ? 'Langkah:' : 'Moves:'} {moves}
              </span>

              <button
                type="button"
                onClick={handleRestartBoard}
                aria-label={lang === 'bm' ? 'Kocok semula' : 'Shuffle again'}
                className="inline-flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-2xl bg-[var(--bg-subtle)] text-[var(--text-primary)] shadow-[var(--shadow-sm)] transition-transform active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--brand-primary)]"
              >
                <RotateCcw aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Treasure Progress Bar (Stage 1 -> Stage 2) */}
          <div className="mt-3">
            <div className="mb-1 flex items-center justify-between text-[11px] font-bold text-[var(--text-secondary)]">
              <span>{lang === 'bm' ? 'Kemajuan Peti Khazanah' : 'Treasure Vault Progress'}</span>
              <span className="tabular-nums text-[var(--brand-primary)]">
                {completedOverallPairs}/{overallPairs}
              </span>
            </div>
            <div
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progressPct}
              aria-label={lang === 'bm' ? 'Kemajuan peti khazanah' : 'Treasure vault progress'}
              className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]"
            >
              <div
                className="h-full rounded-full transition-[width] duration-300"
                style={{
                  width: `${progressPct}%`,
                  background: 'linear-gradient(90deg, var(--brand-primary), #f59e0b)',
                }}
              />
            </div>
          </div>
        </section>

        {/* True 3D Flip Card Grid (zero overflow at 390px) */}
        <section
          aria-label={lang === 'bm' ? 'Papan kad memori' : 'Memory card grid'}
          className={`grid gap-2 sm:gap-3 ${gridColsClass}`}
        >
          {deck.map((card, idx) => {
            const isMatched = matchedPairIds.includes(card.pairId);
            const isFlipped = flippedIds.includes(card.id) || isMatched || isPeeking;

            return (
              <button
                key={card.id}
                type="button"
                onClick={() => handleCardTap(card, idx)}
                disabled={isMatched || isLocked || isPeeking}
                aria-pressed={isFlipped}
                aria-label={
                  isFlipped
                    ? card.kind === 'dots'
                      ? lang === 'bm'
                        ? `${card.dotCount} titik`
                        : `${card.dotCount} dots`
                      : card.label
                    : lang === 'bm'
                      ? `Kad ${idx + 1} tertutup`
                      : `Card ${idx + 1} face down`
                }
                className="arcade-card-3d relative aspect-[4/5] min-h-[44px] min-w-0 rounded-2xl transition-transform hover:-translate-y-0.5 active:scale-95 disabled:cursor-default sm:aspect-square focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--brand-primary)]"
              >
                <div
                  className="arcade-card-inner"
                  data-flipped={isFlipped ? 'true' : 'false'}
                >
                  {/* Closed face (songket card back) */}
                  <div
                    aria-hidden={isFlipped}
                    className={`arcade-card-face flex flex-col items-center justify-center rounded-2xl border-b-[4px] p-1.5 shadow-[var(--shadow-md)] sm:p-2 ${
                      isFlipped ? 'invisible pointer-events-none' : ''
                    } ${
                      stage === 2
                        ? 'border-[#b45309] bg-[#fef3c7]/90 dark:bg-[#451a03]/80'
                        : 'border-[#0f766e]/60 bg-[var(--bg-subtle)]'
                    }`}
                  >
                    <CardBackArt bonus={stage === 2} />
                  </div>

                  {/* Revealed face (rotated 180deg so it appears when inner flips) */}
                  <div
                    aria-hidden={!isFlipped}
                    className={`arcade-card-face arcade-card-back flex flex-col items-center justify-center rounded-2xl border-2 border-b-[4px] p-1.5 shadow-[var(--shadow-md)] sm:p-2 ${
                      !isFlipped ? 'invisible pointer-events-none' : ''
                    } ${
                      isMatched
                        ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]'
                        : isPeeking
                          ? 'border-[var(--accent-amber)] bg-[var(--accent-amber-soft)]'
                          : 'border-[var(--accent-amber)] bg-[var(--bg-surface)]'
                    }`}
                  >
                    {isMatched && (
                      <CheckCircle2
                        aria-hidden="true"
                        className="absolute right-1 top-1 h-4 w-4 text-[var(--brand-primary)] sm:right-2 sm:top-2"
                      />
                    )}
                    {isFlipped ? renderCardFace(card) : null}
                  </div>
                </div>
              </button>
            );
          })}
        </section>

        {/* Stage 1 Cleared -> Stage 2 Peti Khazanah Progression Gate */}
        {stage === 1 && stage1Cleared && (
          <div
            role="status"
            aria-live="polite"
            className="flex flex-col items-center justify-between gap-3 rounded-3xl bg-[var(--accent-amber-soft)] p-4 text-center shadow-[var(--shadow-md)] ring-2 ring-[var(--accent-amber)] sm:flex-row sm:text-left"
          >
            <div className="flex items-center gap-2.5 text-sm font-extrabold text-[var(--accent-amber)]">
              <Gem aria-hidden="true" className="h-6 w-6 shrink-0" />
              <span>
                {lang === 'bm'
                  ? 'Tahap 1 selesai! Sedia buka Peti Khazanah (Tahap 2)?'
                  : 'Stage 1 cleared! Ready to unlock the Treasure Chest (Stage 2)?'}
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => finishAll(stage1Score, false, stage1Moves)}
                className="inline-flex min-h-[44px] items-center rounded-2xl bg-[var(--bg-surface)] px-4 py-2 text-xs font-bold text-[var(--text-primary)] shadow-[var(--shadow-sm)] transition-transform active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--brand-primary)]"
              >
                {lang === 'bm' ? 'Tamat Sekarang' : 'Finish Now'}
              </button>
              <button
                type="button"
                onClick={handleEnterStage2}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border-b-[4px] border-[var(--brand-strong)] bg-[var(--brand-primary)] px-5 py-2 text-xs font-extrabold text-[var(--bg-surface)] shadow-[var(--shadow-md)] transition-transform hover:-translate-y-0.5 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent-amber)]"
              >
                <Sparkles aria-hidden="true" className="h-4 w-4" />
                <span>{lang === 'bm' ? 'Buka Peti Khazanah' : 'Open Treasure Chest'}</span>
              </button>
            </div>
          </div>
        )}

        {stage === 2 && matchedPairIds.length === totalPairs && (
          <div
            role="status"
            className="flex items-center justify-center gap-2 rounded-2xl border border-[var(--brand-primary)] bg-[var(--brand-soft)] px-4 py-3 text-sm font-bold text-[var(--brand-strong)]"
          >
            <Sparkles aria-hidden="true" className="h-5 w-5 shrink-0" />
            <span>
              {lang === 'bm'
                ? 'Tahniah! Semua Peti Khazanah berjaya dibuka!'
                : 'Hooray! The entire Treasure Vault is unlocked!'}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
