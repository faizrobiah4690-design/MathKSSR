import { CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  type MemoryCardData,
  generateMemoryDeck,
} from '../../../data/earlyGamesEngine';
import type { BilingualText } from '../../../types/math';
import {
  playCardFlip,
  playCorrectChime,
  playGentleNudge,
  playStageVictory,
} from '../../../utils/sound';
import type { ArcadeGameProps } from './KiraEpalGame';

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
  const dots = DOT_LAYOUTS[Math.max(1, Math.min(10, count))] ?? DOT_LAYOUTS[1];
  const radius = count >= 10 ? 4.4 : count >= 8 ? 4.8 : 5.6;
  return (
    <svg
      viewBox="0 0 64 64"
      className="h-12 w-12 shrink-0 sm:h-14 sm:w-14"
      aria-hidden="true"
    >
      {dots.map(([cx, cy], idx) => (
        <circle
          key={idx}
          cx={cx}
          cy={cy}
          r={radius}
          fill="var(--brand-primary)"
          stroke="var(--brand-strong)"
          strokeWidth="1.2"
        />
      ))}
    </svg>
  );
}

function CardBackArt() {
  return (
    <svg
      viewBox="0 0 64 64"
      className="h-10 w-10 text-[var(--brand-primary)] opacity-85 sm:h-12 sm:w-12"
      aria-hidden="true"
    >
      <rect
        x="10"
        y="10"
        width="44"
        height="44"
        rx="10"
        fill="none"
        stroke="var(--brand-primary)"
        strokeWidth="2"
        strokeDasharray="4 4"
      />
      <polygon
        points="32,18 46,32 32,46 18,32"
        fill="var(--brand-primary)"
        opacity="0.22"
        stroke="var(--brand-primary)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="32" r="4" fill="var(--brand-primary)" />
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
          ? 'text-sm sm:text-lg'
          : card.kind === 'percent'
            ? 'text-sm sm:text-lg'
            : 'text-xl sm:text-2xl'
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
  const [shuffleSalt, setShuffleSalt] = useState(0);
  const deck = useMemo(
    () => generateMemoryDeck(difficulty, seed + shuffleSalt * 131),
    [difficulty, seed, shuffleSalt]
  );
  const totalPairs = deck.length / 2;

  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [score, setScore] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [lastStatus, setLastStatus] = useState<BilingualText | null>(null);

  const mismatchTimerRef = useRef<number | null>(null);
  const completeTimerRef = useRef<number | null>(null);
  const lockedRef = useRef(false);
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
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  useEffect(() => {
    clearTimers();
    lockedRef.current = false;
    flippedRef.current = [];
    setFlippedIds([]);
    setMatchedPairIds([]);
    setMoves(0);
    setScore(0);
    setIsLocked(false);
    setLastStatus(null);
  }, [deck, clearTimers]);

  useEffect(() => {
    onScoreChange(score, `${matchedPairIds.length}/${totalPairs}`);
  }, [score, matchedPairIds.length, totalPairs, onScoreChange]);

  const handleCardTap = (card: MemoryCardData) => {
    if (isLocked || lockedRef.current) return;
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
      const nextMatched = [...matchedPairIds, card.pairId];
      const bonus = nextMoves <= totalPairs + 3 ? 20 : 15;
      const nextScore = score + bonus;
      setMatchedPairIds(nextMatched);
      flippedRef.current = [];
      setFlippedIds([]);
      setScore(nextScore);
      setLastStatus({
        bm: `Padanan ditemui! (${nextMatched.length}/${totalPairs})`,
        en: `Match found! (${nextMatched.length}/${totalPairs})`,
      });
      playCorrectChime(soundEnabled);

      if (nextMatched.length >= totalPairs) {
        lockedRef.current = true;
        setIsLocked(true);
        const stars: 1 | 2 | 3 =
          nextMoves <= totalPairs + 4
            ? 3
            : nextMoves <= totalPairs + 9
              ? 2
              : 1;
        if (completeTimerRef.current !== null) {
          window.clearTimeout(completeTimerRef.current);
        }
        completeTimerRef.current = window.setTimeout(() => {
          playStageVictory(soundEnabled);
          onComplete({
            score: nextScore,
            stars,
            subtitle: {
              bm: `Semua ${totalPairs} pasangan berjaya dipadankan dalam ${nextMoves} langkah!`,
              en: `All ${totalPairs} pairs matched in ${nextMoves} moves!`,
            },
            stats: [
              {
                label: { bm: 'Jumlah Langkah', en: 'Total Moves' },
                value: String(nextMoves),
              },
              {
                label: { bm: 'Pasangan', en: 'Pairs' },
                value: `${totalPairs}/${totalPairs}`,
              },
            ],
          });
        }, 650);
      }
      return;
    }

    // Mismatch: lock clicks for 650ms reveal, then flip back cleanly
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
    setShuffleSalt((prev) => prev + 1);
  };

  const gridColsClass =
    difficulty === 'easy'
      ? 'grid-cols-3 sm:grid-cols-4'
      : 'grid-cols-4';

  const ruleText: BilingualText =
    difficulty === 'easy'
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

  return (
    <div className="space-y-4">
      {/* Compact Stats & Prompt Bar */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 shadow-[var(--shadow-sm)] sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <h2 className="font-display text-base font-bold text-[var(--text-primary)] sm:text-lg">
              {lang === 'bm' ? ruleText.bm : ruleText.en}
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              {lastStatus
                ? lang === 'bm'
                  ? lastStatus.bm
                  : lastStatus.en
                : lang === 'bm'
                  ? 'Ketuk dua kad untuk mencari pasangan.'
                  : 'Tap two cards to find a matching pair.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-xl bg-[var(--bg-subtle)] px-2.5 py-1 text-xs font-bold text-[var(--text-primary)] tabular-nums">
              {lang === 'bm' ? 'Langkah:' : 'Moves:'} {moves}
            </span>
            <span className="rounded-xl bg-[var(--brand-soft)] px-2.5 py-1 text-xs font-bold text-[var(--brand-strong)] tabular-nums">
              {matchedPairIds.length}/{totalPairs}
            </span>
            <button
              type="button"
              onClick={handleRestartBoard}
              aria-label={lang === 'bm' ? 'Kocok semula' : 'Shuffle again'}
              className="inline-flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] transition-transform active:scale-95"
            >
              <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Responsive Card Grid (zero overflow at 390px) */}
      <section
        aria-label={lang === 'bm' ? 'Papan kad memori' : 'Memory card grid'}
        className={`grid gap-2 sm:gap-3 ${gridColsClass}`}
      >
        {deck.map((card, idx) => {
          const isMatched = matchedPairIds.includes(card.pairId);
          const isFlipped = flippedIds.includes(card.id) || isMatched;

          return (
            <button
              key={card.id}
              type="button"
              onClick={() => handleCardTap(card)}
              disabled={isMatched || isLocked}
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
              className={`relative flex aspect-[4/5] min-w-0 flex-col items-center justify-center rounded-xl border-2 p-1.5 shadow-[var(--shadow-sm)] transition-transform active:scale-95 sm:aspect-square sm:rounded-2xl sm:p-2 ${
                isMatched
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]'
                  : isFlipped
                    ? 'border-[var(--accent-amber)] bg-[var(--bg-surface)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] hover:border-[var(--brand-primary)]'
              }`}
            >
              {isMatched && (
                <CheckCircle2
                  aria-hidden="true"
                  className="absolute right-1 top-1 h-4 w-4 text-[var(--brand-primary)] sm:right-2 sm:top-2"
                />
              )}
              {isFlipped ? renderCardFace(card) : <CardBackArt />}
            </button>
          );
        })}
      </section>

      {matchedPairIds.length === totalPairs && (
        <div
          role="status"
          className="flex items-center justify-center gap-2 rounded-2xl border border-[var(--brand-primary)] bg-[var(--brand-soft)] px-4 py-3 text-sm font-bold text-[var(--brand-strong)]"
        >
          <Sparkles aria-hidden="true" className="h-5 w-5 shrink-0" />
          <span>
            {lang === 'bm'
              ? 'Tahniah! Semua pasangan ditemui!'
              : 'Hooray! All pairs matched!'}
          </span>
        </div>
      )}
    </div>
  );
}
