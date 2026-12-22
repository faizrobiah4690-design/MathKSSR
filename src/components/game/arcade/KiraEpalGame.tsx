import { CheckCircle2, HelpCircle, RotateCcw, Sparkles } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { generateKiraEpalRounds } from '../../../data/earlyGamesEngine';
import { pickText } from '../../../i18n/ui';
import type { ArcadeDifficulty, AvatarId, BilingualText, Lang } from '../../../types/math';
import {
  playCorrectChime,
  playGentleNudge,
  playPopSound,
  playStageVictory,
  playStepNote,
} from '../../../utils/sound';
import { PlayerAvatar } from '../PlayerAvatar';

export interface ArcadeGameProps {
  difficulty: ArcadeDifficulty;
  seed: number;
  soundEnabled: boolean;
  avatarId: AvatarId;
  lang: Lang;
  onScoreChange: (score: number, roundLabel?: string) => void;
  onComplete: (result: {
    score: number;
    stars: 1 | 2 | 3;
    subtitle?: BilingualText;
    stats?: { label: BilingualText; value: string }[];
  }) => void;
}

// 12 natural positions inside the SVG tree canopy (viewBox 0 0 360 230)
const TREE_APPLE_SLOTS: readonly { x: number; y: number }[] = [
  { x: 118, y: 84 },
  { x: 162, y: 58 },
  { x: 208, y: 64 },
  { x: 248, y: 92 },
  { x: 96, y: 120 },
  { x: 142, y: 106 },
  { x: 186, y: 98 },
  { x: 228, y: 118 },
  { x: 268, y: 124 },
  { x: 124, y: 144 },
  { x: 174, y: 136 },
  { x: 220, y: 146 },
];

// Up to 15 apple positions inside the woven basket SVG (viewBox 0 0 320 140)
const BASKET_APPLE_SLOTS: readonly { x: number; y: number }[] = [
  { x: 90, y: 74 },
  { x: 122, y: 74 },
  { x: 154, y: 74 },
  { x: 186, y: 74 },
  { x: 218, y: 74 },
  { x: 106, y: 52 },
  { x: 138, y: 52 },
  { x: 170, y: 52 },
  { x: 202, y: 52 },
  { x: 122, y: 31 },
  { x: 154, y: 31 },
  { x: 186, y: 31 },
  { x: 76, y: 54 },
  { x: 234, y: 54 },
  { x: 154, y: 14 },
];

function AppleGlyph({
  x,
  y,
  radius = 15,
}: {
  x: number;
  y: number;
  radius?: number;
}) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Apple body */}
      <circle
        cx="0"
        cy="2"
        r={radius}
        fill="var(--danger)"
        stroke="var(--text-primary)"
        strokeWidth="1.6"
      />
      {/* Highlight */}
      <ellipse
        cx={-radius * 0.34}
        cy={-radius * 0.22}
        rx={radius * 0.24}
        ry={radius * 0.34}
        fill="var(--bg-surface)"
        opacity="0.45"
      />
      {/* Stem */}
      <path
        d={`M0 ${-radius + 3} Q2 ${-radius - 5} 4 ${-radius - 6}`}
        stroke="var(--accent-amber)"
        strokeWidth="2.4"
        strokeLinecap="round"
        fill="none"
      />
      {/* Leaf */}
      <path
        d={`M2 ${-radius - 1} Q11 ${-radius - 7} 13 ${-radius + 1} Q6 ${-radius + 4} 2 ${-radius - 1} Z`}
        fill="var(--brand-primary)"
        stroke="var(--brand-strong)"
        strokeWidth="1"
      />
    </g>
  );
}

export function KiraEpalGame({
  difficulty,
  seed,
  soundEnabled,
  avatarId,
  lang,
  onScoreChange,
  onComplete,
}: ArcadeGameProps) {
  const rounds = useMemo(
    () => generateKiraEpalRounds(difficulty, seed),
    [difficulty, seed]
  );

  const [roundIdx, setRoundIdx] = useState(0);
  const [treeIds, setTreeIds] = useState<number[]>([]);
  const [basketIds, setBasketIds] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const [totalMistakes, setTotalMistakes] = useState(0);
  const [roundMistakes, setRoundMistakes] = useState(0);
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

  // Initialize apples when round / seed / difficulty changes
  useEffect(() => {
    clearTimer();
    const r = rounds[roundIdx] ?? rounds[0];
    const startTree = Array.from({ length: r.treeApples }, (_, i) => i + 1);
    const startBasket = Array.from(
      { length: r.startingInBasket },
      (_, i) => 100 + i + 1
    );
    setTreeIds(startTree);
    setBasketIds(startBasket);
    setRoundMistakes(0);
    setShowHint(false);
    setFeedback(null);
    setLocked(false);
  }, [rounds, roundIdx, clearTimer]);

  // Reset entire run on difficulty or seed change
  useEffect(() => {
    setRoundIdx(0);
    setScore(0);
    setTotalMistakes(0);
  }, [difficulty, seed]);

  // Sync HUD score & round label
  useEffect(() => {
    onScoreChange(score, `${roundIdx + 1}/${rounds.length}`);
  }, [score, roundIdx, rounds.length, onScoreChange]);

  const handlePickFromTree = (appleId: number) => {
    if (locked || basketIds.length >= BASKET_APPLE_SLOTS.length) return;
    setFeedback(null);
    setTreeIds((prev) => prev.filter((id) => id !== appleId));
    playStepNote(basketIds.length, soundEnabled);
    setBasketIds((prev) => [...prev, appleId]);
  };

  const handleReturnFromBasket = (appleId: number) => {
    if (locked || treeIds.length >= TREE_APPLE_SLOTS.length) return;
    setFeedback(null);
    setBasketIds((prev) => prev.filter((id) => id !== appleId));
    setTreeIds((prev) => [...prev, appleId]);
    playPopSound(soundEnabled);
  };

  const handleResetRound = () => {
    if (locked) return;
    const r = currentRound;
    setTreeIds(Array.from({ length: r.treeApples }, (_, i) => i + 1));
    setBasketIds(
      Array.from({ length: r.startingInBasket }, (_, i) => 100 + i + 1)
    );
    setFeedback(null);
    playPopSound(soundEnabled);
  };

  const handleCheck = () => {
    if (locked || !currentRound) return;
    const count = basketIds.length;
    const target = currentRound.targetTotal;

    if (count === target) {
      const earned = roundMistakes === 0 ? 20 : 12;
      const nextScore = score + earned;
      setScore(nextScore);
      setLocked(true);
      setFeedback({
        kind: 'success',
        text: {
          bm: `Syabas! Tepat ${target} biji epal di dalam bakul (+${earned} mata).`,
          en: `Well done! Exactly ${target} apples in the basket (+${earned} pts).`,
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
              bm: 'Semua bakul epal siap dikira dengan tepat!',
              en: 'Every apple basket counted accurately!',
            },
            stats: [
              {
                label: { bm: 'Pusingan', en: 'Rounds' },
                value: `${rounds.length}/${rounds.length}`,
              },
              {
                label: { bm: 'Cubaan Semak Semula', en: 'Gentle Retries' },
                value: String(totalMistakes),
              },
            ],
          });
        } else {
          setRoundIdx((prev) => prev + 1);
        }
      }, 1050);
      return;
    }

    setRoundMistakes((prev) => prev + 1);
    setTotalMistakes((prev) => prev + 1);
    playGentleNudge(soundEnabled);

    const isWordMode =
      currentRound.mode === 'word-add' || currentRound.mode === 'word-sub';

    if (count < target) {
      const diff = target - count;
      setFeedback({
        kind: 'nudge',
        text: isWordMode
          ? {
              bm: 'Hampir tepat! Cuba tambah sedikit lagi epal ke dalam bakul.',
              en: 'Almost there! Try adding a few more apples into the basket.',
            }
          : {
              bm: `Sekarang ada ${count} epal. Tambah ${diff} biji lagi supaya cukup ${target}.`,
              en: `There are ${count} apples now. Add ${diff} more to reach ${target}.`,
            },
      });
    } else {
      const diff = count - target;
      setFeedback({
        kind: 'nudge',
        text: isWordMode
          ? {
              bm: 'Terlalu banyak sedikit! Ketuk epal di dalam bakul untuk mengeluarkannya.',
              en: 'A little too many! Tap apples inside the basket to take some out.',
            }
          : {
              bm: `Sekarang ada ${count} epal. Ketuk ${diff} biji di dalam bakul untuk memulangkannya.`,
              en: `There are ${count} apples now. Tap ${diff} inside the basket to return them.`,
            },
      });
    }
  };

  if (!currentRound) return null;

  const showCount = feedback !== null;

  return (
    <div className="space-y-4">
      {/* Prompt Card */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-sm)] sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <PlayerAvatar
              avatarId={avatarId}
              size={44}
              mood={
                feedback?.kind === 'success'
                  ? 'cheer'
                  : feedback?.kind === 'nudge'
                    ? 'coach'
                    : 'cheer'
              }
            />
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)]">
                {lang === 'bm'
                  ? `Pusingan ${roundIdx + 1} daripada ${rounds.length}`
                  : `Round ${roundIdx + 1} of ${rounds.length}`}
              </p>
              <h2 className="font-display text-base font-bold text-[var(--text-primary)] sm:text-lg">
                {pickText(currentRound.prompt, lang)}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowHint((prev) => !prev)}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2 text-xs font-bold text-[var(--text-primary)] transition-transform active:scale-95 hover:border-[var(--accent-amber)]"
          >
            <HelpCircle aria-hidden="true" className="h-4 w-4 text-[var(--accent-amber)]" />
            <span>{lang === 'bm' ? 'Petunjuk' : 'Hint'}</span>
          </button>
        </div>

        {showHint && (
          <p className="mt-3 rounded-xl bg-[var(--accent-amber-soft)] px-3 py-2 text-xs font-semibold text-[var(--accent-amber)]">
            {pickText(currentRound.hint, lang)}
          </p>
        )}
      </section>

      {/* Orchard Play Stage: Tree + Basket */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Interactive Apple Tree */}
        <section className="flex flex-col items-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 shadow-[var(--shadow-sm)] sm:p-4">
          <div className="mb-2 flex w-full items-center justify-between px-1">
            <span className="text-xs font-bold text-[var(--text-secondary)]">
              {lang === 'bm'
                ? 'Pokok Epal (Ketuk untuk petik)'
                : 'Apple Tree (Tap to pick)'}
            </span>
            <span className="rounded-full bg-[var(--brand-soft)] px-2.5 py-0.5 text-xs font-extrabold text-[var(--brand-strong)] tabular-nums">
              {showCount ? treeIds.length : '?'}
            </span>
          </div>
          <svg
            viewBox="0 0 360 230"
            className="h-auto w-full max-w-[360px] select-none"
            role="group"
            aria-label={
              lang === 'bm' ? 'Pokok epal interaktif' : 'Interactive apple tree'
            }
          >
            {/* Soft meadow hill */}
            <ellipse cx="180" cy="218" rx="150" ry="18" fill="var(--brand-soft)" />
            {/* Trunk */}
            <path
              d="M162 214 Q166 170 160 142 H200 Q194 170 198 214 Z"
              fill="var(--accent-amber)"
              stroke="var(--text-primary)"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M174 205 Q176 184 174 166"
              stroke="var(--accent-amber-soft)"
              strokeWidth="2.5"
              strokeLinecap="round"
              opacity="0.55"
            />
            {/* Lush layered canopy */}
            <circle cx="115" cy="122" r="46" fill="var(--brand-primary)" opacity="0.92" />
            <circle cx="245" cy="124" r="46" fill="var(--brand-primary)" opacity="0.92" />
            <circle cx="180" cy="86" r="56" fill="var(--brand-primary)" />
            <circle cx="145" cy="116" r="48" fill="var(--brand-strong)" opacity="0.22" />
            <circle cx="215" cy="116" r="48" fill="var(--brand-strong)" opacity="0.22" />
            <circle cx="180" cy="118" r="52" fill="var(--brand-primary)" />
            {/* Subtle highlight puffs */}
            <ellipse cx="155" cy="54" rx="22" ry="10" fill="var(--bg-surface)" opacity="0.16" />
            <ellipse cx="212" cy="70" rx="16" ry="7" fill="var(--bg-surface)" opacity="0.14" />

            {/* Apples on the tree */}
            {treeIds.map((appleId, idx) => {
              const slot = TREE_APPLE_SLOTS[idx];
              if (!slot) return null;
              return (
                <g
                  key={appleId}
                  role="button"
                  tabIndex={locked ? -1 : 0}
                  aria-label={lang === 'bm' ? 'Petik epal' : 'Pick apple'}
                  onClick={() => handlePickFromTree(appleId)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handlePickFromTree(appleId);
                    }
                  }}
                  className="cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--brand-primary)]"
                >
                  <AppleGlyph x={slot.x} y={slot.y} radius={16} />
                </g>
              );
            })}
          </svg>
        </section>

        {/* Interactive Woven Basket */}
        <section className="flex flex-col items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 shadow-[var(--shadow-sm)] sm:p-4">
          <div className="mb-2 flex w-full items-center justify-between px-1">
            <span className="text-xs font-bold text-[var(--text-secondary)]">
              {lang === 'bm'
                ? 'Bakul (Ketuk epal untuk pulang)'
                : 'Basket (Tap apple to return)'}
            </span>
            <span className="rounded-full bg-[var(--accent-amber-soft)] px-2.5 py-0.5 text-xs font-extrabold text-[var(--accent-amber)] tabular-nums">
              {showCount ? basketIds.length : '?'}
            </span>
          </div>

          <svg
            viewBox="0 0 320 155"
            className="h-auto w-full max-w-[340px] select-none"
            role="group"
            aria-label={
              lang === 'bm'
                ? 'Bakul epal interaktif'
                : 'Interactive apple basket'
            }
          >
            {/* Ground shadow */}
            <ellipse cx="160" cy="144" rx="108" ry="9" fill="var(--bg-subtle)" />
            {/* Basket handle */}
            <path
              d="M72 86 Q160 -2 248 86"
              fill="none"
              stroke="var(--accent-amber)"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <path
              d="M72 86 Q160 -2 248 86"
              fill="none"
              stroke="var(--text-primary)"
              strokeWidth="1.5"
              opacity="0.35"
            />

            {/* Apples seated inside the basket behind front rim */}
            {basketIds.map((appleId, idx) => {
              const slot = BASKET_APPLE_SLOTS[idx];
              if (!slot) return null;
              return (
                <g
                  key={appleId}
                  role="button"
                  tabIndex={locked ? -1 : 0}
                  aria-label={
                    lang === 'bm'
                      ? 'Keluarkan epal dari bakul'
                      : 'Return apple from basket'
                  }
                  onClick={() => handleReturnFromBasket(appleId)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleReturnFromBasket(appleId);
                    }
                  }}
                  className="cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--brand-primary)]"
                >
                  <AppleGlyph x={slot.x + 6} y={slot.y + 8} radius={14.5} />
                </g>
              );
            })}

            {/* Woven basket front body */}
            <path
              d="M58 84 H262 L238 140 H82 Z"
              fill="var(--accent-amber-soft)"
              stroke="var(--accent-amber)"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            {/* Horizontal weave lines */}
            <line x1="64" y1="102" x2="256" y2="102" stroke="var(--accent-amber)" strokeWidth="2" opacity="0.55" />
            <line x1="72" y1="121" x2="248" y2="121" stroke="var(--accent-amber)" strokeWidth="2" opacity="0.55" />
            {/* Vertical weave lines */}
            <line x1="104" y1="84" x2="112" y2="140" stroke="var(--accent-amber)" strokeWidth="2" opacity="0.45" />
            <line x1="140" y1="84" x2="144" y2="140" stroke="var(--accent-amber)" strokeWidth="2" opacity="0.45" />
            <line x1="180" y1="84" x2="176" y2="140" stroke="var(--accent-amber)" strokeWidth="2" opacity="0.45" />
            <line x1="216" y1="84" x2="208" y2="140" stroke="var(--accent-amber)" strokeWidth="2" opacity="0.45" />
            {/* Rim */}
            <rect
              x="52"
              y="78"
              width="216"
              height="12"
              rx="6"
              fill="var(--accent-amber)"
              stroke="var(--text-primary)"
              strokeWidth="1.5"
            />
          </svg>

          {/* Count readout — hidden until Check Answer */}
          <div className="mt-2 flex min-h-[44px] w-full items-center justify-center gap-3 rounded-xl bg-[var(--bg-subtle)] px-3 py-2 text-center">
            {showCount ? (
              <>
                <span className="text-xs font-bold text-[var(--text-secondary)]">
                  {lang === 'bm' ? 'Dalam bakul:' : 'In basket:'}
                </span>
                <span className="font-display text-2xl font-extrabold text-[var(--text-primary)] tabular-nums">
                  {basketIds.length}
                </span>
                {currentRound.mode === 'count' || currentRound.mode === 'make-target' ? (
                  <span className="text-xs font-bold text-[var(--brand-primary)] tabular-nums">
                    / {currentRound.targetTotal}
                  </span>
                ) : null}
              </>
            ) : (
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                {lang === 'bm'
                  ? 'Kira epal di dalam bakul, kemudian tekan Semak Jawapan.'
                  : 'Count the apples in the basket, then tap Check Answer.'}
              </span>
            )}
          </div>
        </section>
      </div>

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

      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={handleResetRound}
          disabled={locked}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-bold text-[var(--text-primary)] shadow-[var(--shadow-sm)] transition-transform active:scale-95 disabled:opacity-50"
        >
          <RotateCcw aria-hidden="true" className="h-4 w-4" />
          <span>{lang === 'bm' ? 'Ulang Pusingan' : 'Reset Round'}</span>
        </button>

        <button
          type="button"
          onClick={handleCheck}
          disabled={locked}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-6 py-2.5 text-sm font-extrabold text-[var(--bg-surface)] shadow-[var(--shadow-sm)] transition-transform active:scale-95 hover:bg-[var(--brand-strong)] disabled:opacity-60"
        >
          <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
          <span>{lang === 'bm' ? 'Semak Jawapan' : 'Check Answer'}</span>
        </button>
      </div>
    </div>
  );
}
