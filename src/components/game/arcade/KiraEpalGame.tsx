import { CheckCircle2, HelpCircle, RotateCcw, Sparkles } from 'lucide-react';
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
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
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const bodyId = `apple-${uid}`;
  const leafId = `leaf-${uid}`;
  const r = radius;
  // Authentic plump apple silhouette with top & bottom gentle lobes
  const d = `M0 ${-r * 0.68}
    C${r * 0.42} ${-r * 1.05} ${r * 1.08} ${-r * 0.62} ${r * 1.0} ${r * 0.14}
    C${r * 0.94} ${r * 0.72} ${r * 0.44} ${r * 1.06} ${r * 0.08} ${r * 0.88}
    C${-r * 0.04} ${r * 0.83} ${-r * 0.04} ${r * 0.83} ${-r * 0.12} ${r * 0.88}
    C${-r * 0.48} ${r * 1.06} ${-r * 0.96} ${r * 0.72} ${-r * 1.0} ${r * 0.14}
    C${-r * 1.08} ${-r * 0.62} ${-r * 0.42} ${-r * 1.05} 0 ${-r * 0.68} Z`;
  return (
    <g transform={`translate(${x}, ${y})`}>
      <defs>
        <radialGradient id={bodyId} cx="34%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#ff7b72" />
          <stop offset="38%" stopColor="#e53935" />
          <stop offset="78%" stopColor="#b71c1c" />
          <stop offset="100%" stopColor="#7f1d1d" />
        </radialGradient>
        <linearGradient id={leafId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#86efac" />
          <stop offset="55%" stopColor="#16a34a" />
          <stop offset="100%" stopColor="#14532d" />
        </linearGradient>
      </defs>
      {/* Subtle grounded/canopy shadow */}
      <ellipse cx="0" cy={r * 0.96} rx={r * 0.56} ry={r * 0.18} fill="rgba(40,12,8,0.28)" />
      {/* Plump glossy apple body */}
      <path d={d} fill={`url(#${bodyId})`} stroke="#7f1d1d" strokeWidth="1.2" strokeLinejoin="round" />
      {/* Warm bounce rim light at bottom-right */}
      <path
        d={`M${r * 0.25} ${r * 0.66} Q${r * 0.65} ${r * 0.52} ${r * 0.74} ${r * 0.08}`}
        fill="none"
        stroke="#fca5a5"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.45"
      />
      {/* Crisp specular dewdrop highlight */}
      <ellipse
        cx={-r * 0.36}
        cy={-r * 0.22}
        rx={r * 0.24}
        ry={r * 0.34}
        fill="#ffffff"
        opacity="0.58"
        transform={`rotate(-22 ${-r * 0.36} ${-r * 0.22})`}
      />
      <circle cx={-r * 0.22} cy={r * 0.22} r={r * 0.11} fill="#ffffff" opacity="0.55" />
      {/* Woody curved stem */}
      <path
        d={`M0 ${-r * 0.64} Q${r * 0.12} ${-r * 1.12} ${r * 0.26} ${-r * 1.24}`}
        stroke="#6d4c2f"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />
      {/* Curved veined green leaf */}
      <path
        d={`M${r * 0.1} ${-r * 0.92} Q${r * 0.68} ${-r * 1.32} ${r * 0.88} ${-r * 0.86} Q${r * 0.44} ${-r * 0.62} ${r * 0.1} ${-r * 0.92} Z`}
        fill={`url(#${leafId})`}
        stroke="#14532d"
        strokeWidth="0.9"
      />
      <path
        d={`M${r * 0.18} ${-r * 0.92} Q${r * 0.48} ${-r * 1.0} ${r * 0.72} ${-r * 0.88}`}
        stroke="#dcfce7"
        strokeWidth="0.8"
        fill="none"
        opacity="0.7"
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
  const svgUid = useId().replace(/[^a-zA-Z0-9_-]/g, '');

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
            className="h-auto w-full max-w-[360px] select-none overflow-hidden rounded-xl border border-[var(--border-subtle)]"
            role="group"
            aria-label={
              lang === 'bm' ? 'Pokok epal interaktif' : 'Interactive apple tree'
            }
          >
            <defs>
              <linearGradient id={`sky-${svgUid}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#bae6fd" />
                <stop offset="55%" stopColor="#e0f2fe" />
                <stop offset="100%" stopColor="#fef9c3" />
              </linearGradient>
              <radialGradient id={`sun-${svgUid}`} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#fef08a" stopOpacity="0.95" />
                <stop offset="65%" stopColor="#fde047" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#fde047" stopOpacity="0" />
              </radialGradient>
              <linearGradient id={`meadow-${svgUid}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#86efac" />
                <stop offset="100%" stopColor="#22c55e" />
              </linearGradient>
              <linearGradient id={`trunk-${svgUid}`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#5b3417" />
                <stop offset="42%" stopColor="#8f5728" />
                <stop offset="100%" stopColor="#4a2810" />
              </linearGradient>
              <radialGradient id={`leafpuff-${svgUid}`} cx="36%" cy="28%" r="72%">
                <stop offset="0%" stopColor="#4ade80" />
                <stop offset="52%" stopColor="#16a34a" />
                <stop offset="100%" stopColor="#14532d" />
              </radialGradient>
              <radialGradient id={`leafdark-${svgUid}`} cx="50%" cy="40%" r="65%">
                <stop offset="0%" stopColor="#15803d" />
                <stop offset="100%" stopColor="#0f3d21" />
              </radialGradient>
            </defs>
            {/* Layered sunlit orchard sky */}
            <rect x="0" y="0" width="360" height="230" fill={`url(#sky-${svgUid})`} />
            <circle cx="54" cy="40" r="46" fill={`url(#sun-${svgUid})`} />
            <circle cx="54" cy="40" r="16" fill="#fef08a" opacity="0.9" />
            {/* Soft clouds */}
            <g fill="#ffffff" opacity="0.72">
              <ellipse cx="298" cy="42" rx="28" ry="11" />
              <ellipse cx="316" cy="36" rx="18" ry="10" />
              <ellipse cx="280" cy="44" rx="16" ry="8" />
              <ellipse cx="102" cy="32" rx="19" ry="7" />
            </g>
            {/* Distant rolling orchard hills */}
            <path d="M0 196 Q90 164 190 192 T360 184 V230 H0 Z" fill="#bbf7d0" />
            <path d="M0 206 Q110 180 220 202 T360 196 V230 H0 Z" fill={`url(#meadow-${svgUid})`} />
            {/* Ground shadow under tree */}
            <ellipse cx="180" cy="214" rx="88" ry="10" fill="rgba(20,83,45,0.28)" />
            {/* Bark Trunk with curved roots */}
            <path
              d="M150 216 Q165 204 162 142 H198 Q195 204 210 216 Q192 211 180 215 Q168 211 150 216 Z"
              fill={`url(#trunk-${svgUid})`}
              stroke="#3b1f0b"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path
              d="M172 206 Q175 180 173 158 M187 202 Q184 182 186 164"
              stroke="#c78b50"
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0.45"
              fill="none"
            />
            {/* Shaded rear canopy clusters */}
            <circle cx="110" cy="128" r="46" fill={`url(#leafdark-${svgUid})`} />
            <circle cx="250" cy="128" r="46" fill={`url(#leafdark-${svgUid})`} />
            <circle cx="180" cy="136" r="52" fill={`url(#leafdark-${svgUid})`} />
            {/* Sunlit mid & top foliage puffs */}
            <circle cx="116" cy="116" r="44" fill={`url(#leafpuff-${svgUid})`} />
            <circle cx="244" cy="118" r="44" fill={`url(#leafpuff-${svgUid})`} />
            <circle cx="180" cy="82" r="56" fill={`url(#leafpuff-${svgUid})`} />
            <circle cx="152" cy="108" r="44" fill={`url(#leafpuff-${svgUid})`} />
            <circle cx="212" cy="108" r="42" fill={`url(#leafpuff-${svgUid})`} />
            {/* Dappled sunlit leaf highlight clusters */}
            <ellipse cx="146" cy="54" rx="22" ry="9" fill="#bbf7d0" opacity="0.42" transform="rotate(-14 146 54)" />
            <ellipse cx="206" cy="58" rx="18" ry="8" fill="#dcfce7" opacity="0.34" transform="rotate(12 206 58)" />
            <ellipse cx="102" cy="96" rx="14" ry="6" fill="#bbf7d0" opacity="0.28" transform="rotate(-24 102 96)" />
            <ellipse cx="252" cy="98" rx="13" ry="6" fill="#dcfce7" opacity="0.26" transform="rotate(20 252 98)" />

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
            <defs>
              <pattern id={`rattan-${svgUid}`} width="20" height="16" patternUnits="userSpaceOnUse">
                <rect width="20" height="16" fill="#d9a15b" />
                <rect x="0" y="0" width="10" height="8" rx="2" fill="#e6b775" stroke="#8a541d" strokeWidth="0.9" />
                <rect x="10" y="0" width="10" height="8" rx="2" fill="#c78942" stroke="#8a541d" strokeWidth="0.9" />
                <rect x="-5" y="8" width="10" height="8" rx="2" fill="#c78942" stroke="#8a541d" strokeWidth="0.9" />
                <rect x="5" y="8" width="10" height="8" rx="2" fill="#e6b775" stroke="#8a541d" strokeWidth="0.9" />
                <rect x="15" y="8" width="10" height="8" rx="2" fill="#c78942" stroke="#8a541d" strokeWidth="0.9" />
              </pattern>
              <linearGradient id={`basket-shade-${svgUid}`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#4a280b" stopOpacity="0.42" />
                <stop offset="30%" stopColor="#ffffff" stopOpacity="0.14" />
                <stop offset="72%" stopColor="#ffffff" stopOpacity="0.02" />
                <stop offset="100%" stopColor="#3d1e07" stopOpacity="0.48" />
              </linearGradient>
              <linearGradient id={`rim-${svgUid}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f1ca8b" />
                <stop offset="50%" stopColor="#c5843c" />
                <stop offset="100%" stopColor="#7a4515" />
              </linearGradient>
            </defs>
            {/* Ground shadow */}
            <ellipse cx="160" cy="144" rx="108" ry="8" fill="rgba(56,30,10,0.2)" />
            {/* Twisted rattan handle */}
            <path
              d="M72 86 Q160 -4 248 86"
              fill="none"
              stroke="#8c531b"
              strokeWidth="10"
              strokeLinecap="round"
            />
            <path
              d="M72 86 Q160 -4 248 86"
              fill="none"
              stroke="#e5b46e"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray="10 6"
            />
            {/* Interior dark basket back */}
            <ellipse cx="160" cy="84" rx="98" ry="12" fill="#5b3413" opacity="0.65" />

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

            {/* Woven rattan basket front body */}
            <path
              d="M58 84 H262 L238 140 Q160 146 82 140 Z"
              fill={`url(#rattan-${svgUid})`}
              stroke="#6b3b12"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            {/* Cylindrical volume shading over weave */}
            <path
              d="M58 84 H262 L238 140 Q160 146 82 140 Z"
              fill={`url(#basket-shade-${svgUid})`}
              pointerEvents="none"
            />
            {/* Braided rattan rim */}
            <rect
              x="51"
              y="77"
              width="218"
              height="13"
              rx="6.5"
              fill={`url(#rim-${svgUid})`}
              stroke="#5b310e"
              strokeWidth="1.6"
            />
            <line x1="64" y1="83.5" x2="256" y2="83.5" stroke="#fef3c7" strokeWidth="1.2" strokeDasharray="8 6" opacity="0.55" />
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
