import { CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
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
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const dots = DOT_LAYOUTS[Math.max(1, Math.min(10, count))] ?? DOT_LAYOUTS[1];
  const radius = count >= 10 ? 4.5 : count >= 8 ? 5 : 5.8;
  return (
    <svg
      viewBox="0 0 64 64"
      className="h-12 w-12 shrink-0 sm:h-14 sm:w-14 drop-shadow-[0_1px_2px_rgba(15,23,42,0.2)]"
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

function CardBackArt() {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const patId = `songket-${uid}`;
  return (
    <svg
      viewBox="0 0 64 64"
      className="h-full w-full max-h-[68px] max-w-[68px]"
      aria-hidden="true"
    >
      <defs>
        {/* Malaysian songket-inspired gold-on-emerald geometric weave */}
        <pattern id={patId} width="12" height="12" patternUnits="userSpaceOnUse">
          <rect width="12" height="12" fill="none" />
          <polygon points="6,1 11,6 6,11 1,6" fill="none" stroke="#d97706" strokeWidth="0.75" opacity="0.45" />
          <circle cx="6" cy="6" r="1" fill="#f59e0b" opacity="0.5" />
        </pattern>
      </defs>
      <rect
        x="4"
        y="4"
        width="56"
        height="56"
        rx="10"
        fill={`url(#${patId})`}
        stroke="#0f766e"
        strokeWidth="1.6"
        opacity="0.88"
      />
      <rect
        x="9"
        y="9"
        width="46"
        height="46"
        rx="7"
        fill="none"
        stroke="#d97706"
        strokeWidth="1.2"
        strokeDasharray="3 3"
        opacity="0.75"
      />
      {/* Central songket bunga pecah lapan motif */}
      <polygon
        points="32,16 48,32 32,48 16,32"
        fill="#0f766e"
        fillOpacity="0.18"
        stroke="#0f766e"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <polygon
        points="32,20 44,32 32,44 20,32"
        fill="none"
        stroke="#d97706"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <polygon
        points="32,18 35,29 46,32 35,35 32,46 29,35 18,32 29,29"
        fill="#d97706"
        opacity="0.8"
      />
      <circle cx="32" cy="32" r="3.2" fill="#fef3c7" stroke="#0f766e" strokeWidth="1" />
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
              className={`relative flex aspect-[4/5] min-w-0 flex-col items-center justify-center rounded-xl border-2 border-b-[4px] p-1.5 shadow-[var(--shadow-md)] transition-transform hover:-translate-y-0.5 active:scale-95 sm:aspect-square sm:rounded-2xl sm:p-2 ${
                isMatched
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]'
                  : isFlipped
                    ? 'border-[var(--accent-amber)] bg-[var(--bg-surface)]'
                    : 'border-[#0f766e]/40 bg-[var(--bg-subtle)] hover:border-[var(--brand-primary)]'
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
