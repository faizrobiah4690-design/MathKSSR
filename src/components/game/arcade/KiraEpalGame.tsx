import { CheckCircle2, Crown, HelpCircle, RotateCcw, Sparkles, Flame, FastForward, AlertTriangle } from 'lucide-react';
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  generateKiraEpalBossOrder,
  generateKiraEpalRounds,
} from '../../../data/earlyGamesEngine';
import type { ArcadeStageFxHandle } from '../../../games/shared/arcadeCanvasEngine';
import { pickText } from '../../../i18n/ui';
import type { ArcadeDifficulty, AvatarId, BilingualText, Lang } from '../../../types/math';
import {
  playBossTelegraph,
  playComboChime,
  playCompleteSparkle,
  playCorrectChime,
  playFeverIgnite,
  playGentleNudge,
  playPopSound,
  playRankFanfare,
  playStageVictory,
  playStepNote,
} from '../../../utils/sound';
import { PlayerAvatar } from '../PlayerAvatar';
import { LivingStageCanvas } from './LivingStageCanvas';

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

interface OrchardApple {
  id: number;
  golden: boolean;
  value: number;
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
  golden = false,
  badgeValue,
}: {
  x: number;
  y: number;
  radius?: number;
  golden?: boolean;
  badgeValue?: number;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const bodyId = `apple-${uid}`;
  const leafId = `leaf-${uid}`;
  const r = radius;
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
          {golden ? (
            <>
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="38%" stopColor="#f59e0b" />
              <stop offset="78%" stopColor="#b45309" />
              <stop offset="100%" stopColor="#78350f" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#ff7b72" />
              <stop offset="38%" stopColor="#e53935" />
              <stop offset="78%" stopColor="#b71c1c" />
              <stop offset="100%" stopColor="#7f1d1d" />
            </>
          )}
        </radialGradient>
        <linearGradient id={leafId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={golden ? '#fef9c3' : '#86efac'} />
          <stop offset="55%" stopColor={golden ? '#eab308' : '#16a34a'} />
          <stop offset="100%" stopColor={golden ? '#854d0e' : '#14532d'} />
        </linearGradient>
      </defs>
      {golden && (
        <circle
          cx="0"
          cy="0"
          r={r * 1.28}
          fill="#fef08a"
          opacity="0.32"
        />
      )}
      <ellipse cx="0" cy={r * 0.96} rx={r * 0.56} ry={r * 0.18} fill="rgba(40,12,8,0.28)" />
      <path
        d={d}
        fill={`url(#${bodyId})`}
        stroke={golden ? '#78350f' : '#7f1d1d'}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d={`M${r * 0.25} ${r * 0.66} Q${r * 0.65} ${r * 0.52} ${r * 0.74} ${r * 0.08}`}
        fill="none"
        stroke={golden ? '#fde68a' : '#fca5a5'}
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.55"
      />
      <ellipse
        cx={-r * 0.36}
        cy={-r * 0.22}
        rx={r * 0.24}
        ry={r * 0.34}
        fill="#ffffff"
        opacity="0.62"
        transform={`rotate(-22 ${-r * 0.36} ${-r * 0.22})`}
      />
      <circle cx={-r * 0.22} cy={r * 0.22} r={r * 0.11} fill="#ffffff" opacity="0.55" />
      {golden && (
        <path
          d={`M${r * 0.72} ${-r * 0.72} l2 -5 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 z`}
          fill="#fef9c3"
          stroke="#d97706"
          strokeWidth="0.6"
        />
      )}
      <path
        d={`M0 ${-r * 0.64} Q${r * 0.12} ${-r * 1.12} ${r * 0.26} ${-r * 1.24}`}
        stroke="#6d4c2f"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d={`M${r * 0.1} ${-r * 0.92} Q${r * 0.68} ${-r * 1.32} ${r * 0.88} ${-r * 0.86} Q${r * 0.44} ${-r * 0.62} ${r * 0.1} ${-r * 0.92} Z`}
        fill={`url(#${leafId})`}
        stroke={golden ? '#713f12' : '#14532d'}
        strokeWidth="0.9"
      />
      {typeof badgeValue === 'number' && badgeValue > 1 && (
        <g transform={`translate(${r * 0.46}, ${r * 0.45})`}>
          <circle cx="0" cy="0" r="8.2" fill="#fef3c7" stroke="#b45309" strokeWidth="1.2" />
          <text
            x="0"
            y="3.1"
            textAnchor="middle"
            fontSize="8.5"
            fontWeight="900"
            fill="#92400e"
          >
            {`×${badgeValue}`}
          </text>
        </g>
      )}
    </g>
  );
}

function SquirrelPeek() {
  return (
    <svg
      viewBox="0 0 64 56"
      className="h-12 w-14 shrink-0 arcade-boss-telegraph"
      aria-hidden="true"
    >
      {/* Fluffy curled tail */}
      <path
        d="M44 46 C58 42 60 22 48 14 C40 9 34 18 40 26 C44 31 40 38 36 42"
        fill="#d97706"
        stroke="#78350f"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Body */}
      <ellipse cx="28" cy="39" rx="13" ry="12" fill="#ea580c" stroke="#78350f" strokeWidth="1.8" />
      <ellipse cx="26" cy="41" rx="7" ry="7" fill="#fed7aa" />
      {/* Head */}
      <circle cx="24" cy="22" r="11" fill="#ea580c" stroke="#78350f" strokeWidth="1.8" />
      {/* Ears */}
      <path d="M16 14 L13 4 L21 11 Z" fill="#c2410c" stroke="#78350f" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M29 12 L34 3 L34 14 Z" fill="#c2410c" stroke="#78350f" strokeWidth="1.5" strokeLinejoin="round" />
      {/* Eyes & nose */}
      <circle cx="20" cy="21" r="2.2" fill="#1e293b" />
      <circle cx="20.7" cy="20.2" r="0.7" fill="#ffffff" />
      <circle cx="28" cy="21" r="2.2" fill="#1e293b" />
      <circle cx="28.7" cy="20.2" r="0.7" fill="#ffffff" />
      <ellipse cx="24" cy="25.5" rx="2.5" ry="1.8" fill="#451a03" />
      {/* Cheeky grin */}
      <path d="M21 28 Q24 31 27 28" fill="none" stroke="#451a03" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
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
  const bossOrder = useMemo(
    () => generateKiraEpalBossOrder(difficulty, seed),
    [difficulty, seed]
  );

  const [roundIdx, setRoundIdx] = useState(0);
  const [inBossOrder, setInBossOrder] = useState(false);
  const [treeApples, setTreeApples] = useState<OrchardApple[]>([]);
  const [basketApples, setBasketApples] = useState<OrchardApple[]>([]);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [totalMistakes, setTotalMistakes] = useState(0);
  const [roundMistakes, setRoundMistakes] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [squirrelAlert, setSquirrelAlert] = useState(false);
  const [feedback, setFeedback] = useState<{
    kind: 'success' | 'nudge' | 'royal';
    text: BilingualText;
  } | null>(null);
  const [locked, setLocked] = useState(false);

  const fxRef = useRef<ArcadeStageFxHandle | null>(null);
  const timerRef = useRef<number | null>(null);
  const squirrelDeadlineRef = useRef<number>(0);
  const squirrelIntervalRef = useRef<number | null>(null);
  const squirrelPlayedRef = useRef<boolean>(false);
  const lockedRef = useRef<boolean>(false);

  const currentRound = rounds[roundIdx] ?? rounds[0];
  const svgUid = useId().replace(/[^a-zA-Z0-9_-]/g, '');

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const clearSquirrelTimer = useCallback(() => {
    if (squirrelIntervalRef.current !== null) {
      window.clearInterval(squirrelIntervalRef.current);
      squirrelIntervalRef.current = null;
    }
  }, []);

  const armSquirrelTimer = useCallback(() => {
    clearSquirrelTimer();
    setSquirrelAlert(false);
    squirrelPlayedRef.current = false;
    if (difficulty === 'easy') return;
    const delayMs = difficulty === 'hard' ? 8500 : 11500;
    squirrelDeadlineRef.current = Date.now() + delayMs;
    squirrelIntervalRef.current = window.setInterval(() => {
      if (lockedRef.current) return;
      if (Date.now() >= squirrelDeadlineRef.current) {
        clearSquirrelTimer();
        setSquirrelAlert(true);
        if (!squirrelPlayedRef.current) {
          squirrelPlayedRef.current = true;
          playBossTelegraph(soundEnabled);
          fxRef.current?.shake(0.28);
        }
      }
    }, 350);
  }, [difficulty, soundEnabled, clearSquirrelTimer]);

  useEffect(() => {
    return () => {
      clearTimer();
      clearSquirrelTimer();
    };
  }, [clearTimer, clearSquirrelTimer]);

  const buildRoundApples = useCallback(
    (roundIndex: number) => {
      const r = rounds[roundIndex] ?? rounds[0];
      const goldenSlotIdx = r.treeApples >= 3 ? (roundIndex * 2 + 1) % r.treeApples : -1;
      const startTree: OrchardApple[] = Array.from({ length: r.treeApples }, (_, i) => ({
        id: i + 1,
        golden: i === goldenSlotIdx,
        value: 1,
      }));
      const startBasket: OrchardApple[] = Array.from(
        { length: r.startingInBasket },
        (_, i) => ({
          id: 100 + i + 1,
          golden: false,
          value: 1,
        })
      );
      return { startTree, startBasket };
    },
    [rounds]
  );

  const buildBossApples = useCallback(() => {
    const extraNormal = Math.min(3, Math.max(2, 12 - bossOrder.normalCount - bossOrder.goldenCount));
    const totalNormal = Math.min(
      TREE_APPLE_SLOTS.length - Math.min(bossOrder.goldenCount + 1, 5),
      bossOrder.normalCount + Math.min(2, extraNormal)
    );
    const totalGolden = Math.min(
      TREE_APPLE_SLOTS.length - totalNormal,
      bossOrder.goldenCount + 1
    );
    const list: OrchardApple[] = [];
    for (let i = 0; i < totalNormal; i += 1) {
      list.push({ id: 500 + i, golden: false, value: 1 });
    }
    for (let i = 0; i < totalGolden; i += 1) {
      list.push({ id: 800 + i, golden: true, value: bossOrder.goldenValue });
    }
    return list;
  }, [bossOrder]);

  // Initialize apples when round / seed / difficulty / boss stage changes
  useEffect(() => {
    clearTimer();
    lockedRef.current = false;
    setLocked(false);
    setRoundMistakes(0);
    setShowHint(false);
    setFeedback(null);

    if (inBossOrder) {
      setTreeApples(buildBossApples());
      setBasketApples([]);
    } else {
      const { startTree, startBasket } = buildRoundApples(roundIdx);
      setTreeApples(startTree);
      setBasketApples(startBasket);
    }
    armSquirrelTimer();
  }, [inBossOrder, roundIdx, buildRoundApples, buildBossApples, clearTimer, armSquirrelTimer]);

  // Reset entire run on difficulty or seed change
  useEffect(() => {
    setRoundIdx(0);
    setInBossOrder(false);
    setScore(0);
    setCombo(0);
    setBestCombo(0);
    setTotalMistakes(0);
  }, [difficulty, seed]);

  // Sync HUD score & round label
  useEffect(() => {
    onScoreChange(
      score,
      inBossOrder
        ? lang === 'bm'
          ? 'Raja'
          : 'King'
        : `${roundIdx + 1}/${rounds.length}`
    );
  }, [score, roundIdx, rounds.length, inBossOrder, lang, onScoreChange]);

  const finishGame = useCallback(
    (finalScore: number, completedBoss: boolean) => {
      clearSquirrelTimer();
      const stars: 1 | 2 | 3 =
        totalMistakes === 0 ? 3 : totalMistakes <= 2 ? 2 : 1;
      playStageVictory(soundEnabled);
      if (completedBoss) {
        playRankFanfare('S', soundEnabled);
      }
      fxRef.current?.burst(0.5, 0.35, '#f59e0b', 24, 'confetti');
      fxRef.current?.shockwave(0.5, 0.4, '#10b981');
      onComplete({
        score: finalScore,
        stars,
        subtitle: completedBoss
          ? {
              bm: 'Pesanan Raja Dusun disempurnakan dengan cemerlang!',
              en: "Orchard King's Royal Order fulfilled brilliantly!",
            }
          : {
              bm: 'Semua bakul epal siap dikira dengan tepat!',
              en: 'Every apple basket counted accurately!',
            },
        stats: [
          {
            label: { bm: 'Pusingan', en: 'Rounds' },
            value: `${rounds.length}/${rounds.length}${completedBoss ? ' + Raja' : ''}`,
          },
          {
            label: { bm: 'Kombo Terbaik', en: 'Best Combo' },
            value: `x${Math.max(1, bestCombo)}`,
          },
          {
            label: { bm: 'Cubaan Semula', en: 'Retries' },
            value: String(totalMistakes),
          },
        ],
      });
    },
    [clearSquirrelTimer, totalMistakes, soundEnabled, onComplete, rounds.length, bestCombo]
  );

  const handlePickFromTree = (apple: OrchardApple) => {
    if (lockedRef.current || basketApples.length >= BASKET_APPLE_SLOTS.length) return;
    setFeedback(null);
    if (squirrelAlert) {
      setSquirrelAlert(false);
    }
    setTreeApples((prev) => prev.filter((item) => item.id !== apple.id));
    setBasketApples((prev) => [...prev, apple]);

    if (apple.golden) {
      playCompleteSparkle(soundEnabled);
      fxRef.current?.burst(0.35, 0.45, '#f59e0b', 16, 'star');
      fxRef.current?.floatText(
        0.5,
        0.38,
        inBossOrder && apple.value > 1
          ? `+${apple.value} EMAS!`
          : lang === 'bm'
            ? 'EPAL EMAS!'
            : 'GOLDEN!',
        '#d97706'
      );
    } else {
      playStepNote(basketApples.length, soundEnabled);
      fxRef.current?.burst(0.35, 0.5, '#ef4444', 6, 'petal');
    }
  };

  const handleReturnFromBasket = (apple: OrchardApple) => {
    if (lockedRef.current || treeApples.length >= TREE_APPLE_SLOTS.length) return;
    setFeedback(null);
    setBasketApples((prev) => prev.filter((item) => item.id !== apple.id));
    setTreeApples((prev) => [...prev, apple]);
    playPopSound(soundEnabled);
  };

  const handleResetRound = () => {
    if (lockedRef.current) return;
    if (inBossOrder) {
      setTreeApples(buildBossApples());
      setBasketApples([]);
    } else {
      const { startTree, startBasket } = buildRoundApples(roundIdx);
      setTreeApples(startTree);
      setBasketApples(startBasket);
    }
    setFeedback(null);
    armSquirrelTimer();
    playPopSound(soundEnabled);
  };

  const handleSkipBoss = () => {
    if (lockedRef.current) return;
    lockedRef.current = true;
    setLocked(true);
    clearTimer();
    finishGame(score, false);
  };

  const handleCheck = () => {
    if (lockedRef.current || !currentRound) return;

    if (inBossOrder) {
      const normalCount = basketApples.filter((a) => !a.golden).length;
      const goldenCount = basketApples.filter((a) => a.golden).length;
      const totalVal = basketApples.reduce((sum, a) => sum + a.value, 0);

      if (
        normalCount === bossOrder.normalCount &&
        goldenCount === bossOrder.goldenCount &&
        totalVal === bossOrder.targetTotal
      ) {
        const earned = roundMistakes === 0 ? 40 : 25;
        const nextScore = score + earned;
        setScore(nextScore);
        lockedRef.current = true;
        setLocked(true);
        clearSquirrelTimer();
        setSquirrelAlert(false);
        setFeedback({
          kind: 'royal',
          text: {
            bm: `Daulat Tuanku! Pesanan Raja Dusun tepat ${totalVal} mata nilai (+${earned} mata bonus)!`,
            en: `Royal triumph! Orchard King's Order matched ${totalVal} (+${earned} bonus pts)!`,
          },
        });
        playCorrectChime(soundEnabled);
        fxRef.current?.shockwave(0.5, 0.45, '#f59e0b');
        fxRef.current?.burst(0.5, 0.42, '#fbbf24', 22, 'star');
        fxRef.current?.floatText(0.5, 0.3, `RAJA +${earned}!`, '#d97706');

        timerRef.current = window.setTimeout(() => {
          finishGame(nextScore, true);
        }, 1150);
        return;
      }

      setRoundMistakes((prev) => prev + 1);
      setTotalMistakes((prev) => prev + 1);
      setCombo(0);
      playGentleNudge(soundEnabled);
      fxRef.current?.shake(0.2);

      const partsBm: string[] = [];
      const partsEn: string[] = [];
      if (normalCount < bossOrder.normalCount) {
        partsBm.push(`tambah ${bossOrder.normalCount - normalCount} epal merah`);
        partsEn.push(`add ${bossOrder.normalCount - normalCount} red apple(s)`);
      } else if (normalCount > bossOrder.normalCount) {
        partsBm.push(`keluarkan ${normalCount - bossOrder.normalCount} epal merah`);
        partsEn.push(`remove ${normalCount - bossOrder.normalCount} red apple(s)`);
      }
      if (goldenCount < bossOrder.goldenCount) {
        partsBm.push(`tambah ${bossOrder.goldenCount - goldenCount} epal emas`);
        partsEn.push(`add ${bossOrder.goldenCount - goldenCount} golden apple(s)`);
      } else if (goldenCount > bossOrder.goldenCount) {
        partsBm.push(`keluarkan ${goldenCount - bossOrder.goldenCount} epal emas`);
        partsEn.push(`remove ${goldenCount - bossOrder.goldenCount} golden apple(s)`);
      }
      setFeedback({
        kind: 'nudge',
        text: {
          bm: `Hampir tepat! Cuba ${partsBm.join(' dan ')}.`,
          en: `Almost there! Try to ${partsEn.join(' and ')}.`,
        },
      });
      return;
    }

    const count = basketApples.length;
    const target = currentRound.targetTotal;

    if (count === target) {
      const nextCombo = roundMistakes === 0 ? combo + 1 : 0;
      const comboBonus = nextCombo >= 2 ? Math.min(12, nextCombo * 4) : 0;
      const goldenSparkleBonus = basketApples.some((a) => a.golden) ? 5 : 0;
      const earned = (roundMistakes === 0 ? 20 : 12) + comboBonus + goldenSparkleBonus;
      const nextScore = score + earned;
      const nextBest = Math.max(bestCombo, nextCombo);

      setScore(nextScore);
      setCombo(nextCombo);
      setBestCombo(nextBest);
      lockedRef.current = true;
      setLocked(true);
      clearSquirrelTimer();
      setSquirrelAlert(false);

      const bonusLabelBm =
        nextCombo >= 2
          ? ` • Kombo x${nextCombo}!`
          : goldenSparkleBonus > 0
            ? ' • Epal Emas +5!'
            : '';
      const bonusLabelEn =
        nextCombo >= 2
          ? ` • Combo x${nextCombo}!`
          : goldenSparkleBonus > 0
            ? ' • Golden +5!'
            : '';

      setFeedback({
        kind: 'success',
        text: {
          bm: `Syabas! Tepat ${target} biji epal di dalam bakul (+${earned} mata${bonusLabelBm}).`,
          en: `Well done! Exactly ${target} apples in the basket (+${earned} pts${bonusLabelEn}).`,
        },
      });

      if (nextCombo === 2) {
        playFeverIgnite(soundEnabled);
      } else {
        playComboChime(nextCombo, soundEnabled);
      }
      fxRef.current?.shockwave(0.55, 0.5, nextCombo >= 2 ? '#f59e0b' : '#10b981');
      fxRef.current?.burst(0.65, 0.45, nextCombo >= 2 ? '#fbbf24' : '#34d399', 16, 'star');
      fxRef.current?.floatText(
        0.55,
        0.34,
        nextCombo >= 2 ? `+${earned} x${nextCombo}!` : `+${earned}`,
        nextCombo >= 2 ? '#d97706' : '#059669'
      );

      timerRef.current = window.setTimeout(() => {
        if (roundIdx + 1 >= rounds.length) {
          setInBossOrder(true);
        } else {
          setRoundIdx((prev) => prev + 1);
        }
      }, 1050);
      return;
    }

    setCombo(0);
    setRoundMistakes((prev) => prev + 1);
    setTotalMistakes((prev) => prev + 1);
    playGentleNudge(soundEnabled);
    fxRef.current?.shake(0.2);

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

  const showCount = feedback !== null || inBossOrder;
  const tenFrameCapacity = Math.max(10, Math.ceil(basketApples.length / 5) * 5);
  const frameGroups = Math.ceil(tenFrameCapacity / 10);

  return (
    <div className="relative overflow-hidden rounded-[26px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 shadow-[var(--shadow-md)] sm:p-5">
      <LivingStageCanvas
        theme="orchard"
        fever={combo >= 2}
        danger={squirrelAlert}
        fxRef={fxRef}
      />

      <div className="relative z-10 space-y-4">
        {/* Header / Prompt Bar */}
        <section className="rounded-3xl bg-[var(--bg-surface)]/85 px-4 py-3 backdrop-blur-sm sm:px-5 sm:py-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <PlayerAvatar
                avatarId={avatarId}
                size={46}
                crowned={inBossOrder}
                mood={
                  feedback?.kind === 'success' || feedback?.kind === 'royal'
                    ? 'cheer'
                    : squirrelAlert || feedback?.kind === 'nudge'
                      ? 'coach'
                      : 'cheer'
                }
              />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider ${
                      inBossOrder
                        ? 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                        : 'bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                    }`}
                  >
                    {inBossOrder && <Crown aria-hidden="true" className="h-3.5 w-3.5" />}
                    {inBossOrder
                      ? pickText(bossOrder.title, lang)
                      : lang === 'bm'
                        ? `Pusingan ${roundIdx + 1}/${rounds.length}`
                        : `Round ${roundIdx + 1}/${rounds.length}`}
                  </span>
                  {combo >= 2 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-amber-soft)] px-2.5 py-0.5 text-[11px] font-extrabold text-[var(--accent-amber)] tabular-nums arcade-fever-pulse">
                      <Flame aria-hidden="true" className="h-3.5 w-3.5" />
                      <span>x{combo}</span>
                    </span>
                  )}
                </div>
                <h2 className="mt-1 font-display text-base font-bold text-[var(--text-primary)] sm:text-lg">
                  {pickText(inBossOrder ? bossOrder.prompt : currentRound.prompt, lang)}
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowHint((prev) => !prev)}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-2xl bg-[var(--bg-subtle)] px-3.5 py-2 text-xs font-bold text-[var(--text-primary)] shadow-[var(--shadow-sm)] transition-transform active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--brand-primary)]"
            >
              <HelpCircle aria-hidden="true" className="h-4 w-4 text-[var(--accent-amber)]" />
              <span>{lang === 'bm' ? 'Petunjuk' : 'Hint'}</span>
            </button>
          </div>

          {showHint && (
            <p className="mt-3 rounded-2xl bg-[var(--accent-amber-soft)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-amber)]">
              {pickText(inBossOrder ? bossOrder.hint : currentRound.hint, lang)}
            </p>
          )}

          {squirrelAlert && (
            <div
              role="status"
              aria-live="polite"
              className="mt-3 flex items-center gap-2.5 rounded-2xl bg-[var(--danger-soft)] px-3 py-2 text-xs font-extrabold text-[var(--danger)]"
            >
              <SquirrelPeek />
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1">
                  <AlertTriangle aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    {lang === 'bm'
                      ? 'Tupai nakal sedang mengintai! Cepat kira epal sebelum ia mengusik.'
                      : 'Cheeky squirrel spotted! Count your apples quickly before it peeks.'}
                  </span>
                </p>
              </div>
            </div>
          )}

          {inBossOrder && (
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-extrabold tabular-nums">
              <span className="rounded-full bg-[var(--bg-subtle)] px-3 py-1 text-[var(--text-primary)]">
                {lang === 'bm' ? 'Epal merah' : 'Red'}:{' '}
                {basketApples.filter((a) => !a.golden).length}/{bossOrder.normalCount}
              </span>
              <span className="rounded-full bg-[var(--accent-amber-soft)] px-3 py-1 text-[var(--accent-amber)]">
                {lang === 'bm' ? 'Epal emas' : 'Golden'}:{' '}
                {basketApples.filter((a) => a.golden).length}/{bossOrder.goldenCount}
                {bossOrder.goldenValue > 1 ? ` (×${bossOrder.goldenValue})` : ''}
              </span>
              <span className="rounded-full bg-[var(--brand-soft)] px-3 py-1 text-[var(--brand-strong)]">
                {lang === 'bm' ? 'Jumlah nilai' : 'Value'}:{' '}
                {basketApples.reduce((s, a) => s + a.value, 0)}/{bossOrder.targetTotal}
              </span>
            </div>
          )}
        </section>

        {/* Orchard Play Stage: Tree + Basket */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
          {/* Interactive Apple Tree */}
          <section className="flex flex-col items-center rounded-3xl bg-[var(--bg-surface)]/80 p-3 backdrop-blur-sm sm:p-4">
            <div className="mb-2 flex w-full items-center justify-between px-1">
              <span className="text-xs font-bold text-[var(--text-secondary)]">
                {lang === 'bm'
                  ? 'Pokok Epal (Ketuk untuk petik)'
                  : 'Apple Tree (Tap to pick)'}
              </span>
              <span className="rounded-full bg-[var(--brand-soft)] px-2.5 py-0.5 text-xs font-extrabold text-[var(--brand-strong)] tabular-nums">
                {showCount ? treeApples.length : '?'}
              </span>
            </div>
            <svg
              viewBox="0 0 360 230"
              className="h-auto w-full max-w-[360px] select-none overflow-hidden rounded-2xl shadow-[var(--shadow-sm)]"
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
              <rect x="0" y="0" width="360" height="230" fill={`url(#sky-${svgUid})`} />
              <circle cx="54" cy="40" r="46" fill={`url(#sun-${svgUid})`} />
              <circle cx="54" cy="40" r="16" fill="#fef08a" opacity="0.9" />
              <g fill="#ffffff" opacity="0.72">
                <ellipse cx="298" cy="42" rx="28" ry="11" />
                <ellipse cx="316" cy="36" rx="18" ry="10" />
                <ellipse cx="280" cy="44" rx="16" ry="8" />
                <ellipse cx="102" cy="32" rx="19" ry="7" />
              </g>
              <path d="M0 196 Q90 164 190 192 T360 184 V230 H0 Z" fill="#bbf7d0" />
              <path d="M0 206 Q110 180 220 202 T360 196 V230 H0 Z" fill={`url(#meadow-${svgUid})`} />
              <ellipse cx="180" cy="214" rx="88" ry="10" fill="rgba(20,83,45,0.28)" />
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
              <circle cx="110" cy="128" r="46" fill={`url(#leafdark-${svgUid})`} />
              <circle cx="250" cy="128" r="46" fill={`url(#leafdark-${svgUid})`} />
              <circle cx="180" cy="136" r="52" fill={`url(#leafdark-${svgUid})`} />
              <circle cx="116" cy="116" r="44" fill={`url(#leafpuff-${svgUid})`} />
              <circle cx="244" cy="118" r="44" fill={`url(#leafpuff-${svgUid})`} />
              <circle cx="180" cy="82" r="56" fill={`url(#leafpuff-${svgUid})`} />
              <circle cx="152" cy="108" r="44" fill={`url(#leafpuff-${svgUid})`} />
              <circle cx="212" cy="108" r="42" fill={`url(#leafpuff-${svgUid})`} />
              <ellipse cx="146" cy="54" rx="22" ry="9" fill="#bbf7d0" opacity="0.42" transform="rotate(-14 146 54)" />
              <ellipse cx="206" cy="58" rx="18" ry="8" fill="#dcfce7" opacity="0.34" transform="rotate(12 206 58)" />
              <ellipse cx="102" cy="96" rx="14" ry="6" fill="#bbf7d0" opacity="0.28" transform="rotate(-24 102 96)" />
              <ellipse cx="252" cy="98" rx="13" ry="6" fill="#dcfce7" opacity="0.26" transform="rotate(20 252 98)" />

              {treeApples.map((apple, idx) => {
                const slot = TREE_APPLE_SLOTS[idx];
                if (!slot) return null;
                return (
                  <g
                    key={apple.id}
                    role="button"
                    tabIndex={locked ? -1 : 0}
                    aria-label={
                      lang === 'bm'
                        ? apple.golden
                          ? 'Petik epal emas'
                          : 'Petik epal'
                        : apple.golden
                          ? 'Pick golden apple'
                          : 'Pick apple'
                    }
                    onClick={() => handlePickFromTree(apple)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handlePickFromTree(apple);
                      }
                    }}
                    className="cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--brand-primary)]"
                  >
                    <AppleGlyph
                      x={slot.x}
                      y={slot.y}
                      radius={16}
                      golden={apple.golden}
                      badgeValue={inBossOrder && apple.golden ? apple.value : undefined}
                    />
                  </g>
                );
              })}
            </svg>
          </section>

          {/* Interactive Woven Basket + Ten-Frame Counter Strip */}
          <section className="flex flex-col items-center justify-between rounded-3xl bg-[var(--bg-surface)]/80 p-3 backdrop-blur-sm sm:p-4">
            <div className="mb-2 flex w-full items-center justify-between px-1">
              <span className="text-xs font-bold text-[var(--text-secondary)]">
                {lang === 'bm'
                  ? 'Bakul (Ketuk epal untuk pulang)'
                  : 'Basket (Tap apple to return)'}
              </span>
              <span className="rounded-full bg-[var(--accent-amber-soft)] px-2.5 py-0.5 text-xs font-extrabold text-[var(--accent-amber)] tabular-nums">
                {showCount ? basketApples.length : '?'}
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
              <ellipse cx="160" cy="144" rx="108" ry="8" fill="rgba(56,30,10,0.2)" />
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
              <ellipse cx="160" cy="84" rx="98" ry="12" fill="#5b3413" opacity="0.65" />

              {basketApples.map((apple, idx) => {
                const slot = BASKET_APPLE_SLOTS[idx];
                if (!slot) return null;
                return (
                  <g
                    key={apple.id}
                    role="button"
                    tabIndex={locked ? -1 : 0}
                    aria-label={
                      lang === 'bm'
                        ? apple.golden
                          ? 'Keluarkan epal emas dari bakul'
                          : 'Keluarkan epal dari bakul'
                        : apple.golden
                          ? 'Return golden apple from basket'
                          : 'Return apple from basket'
                    }
                    onClick={() => handleReturnFromBasket(apple)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleReturnFromBasket(apple);
                      }
                    }}
                    className="cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--brand-primary)]"
                  >
                    <AppleGlyph
                      x={slot.x + 6}
                      y={slot.y + 8}
                      radius={14.5}
                      golden={apple.golden}
                      badgeValue={inBossOrder && apple.golden ? apple.value : undefined}
                    />
                  </g>
                );
              })}

              <path
                d="M58 84 H262 L238 140 Q160 146 82 140 Z"
                fill={`url(#rattan-${svgUid})`}
                stroke="#6b3b12"
                strokeWidth="2.8"
                strokeLinejoin="round"
              />
              <path
                d="M58 84 H262 L238 140 Q160 146 82 140 Z"
                fill={`url(#basket-shade-${svgUid})`}
                pointerEvents="none"
              />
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

            {/* Interactive Ten-Frame Counter Strip (groups picked apples in 5s & 10s) */}
            <div
              className="mt-2 w-full rounded-2xl bg-[var(--bg-subtle)]/90 px-2.5 py-2"
              aria-label={
                lang === 'bm'
                  ? 'Bingkai sepuluh untuk mengira secara berkumpulan 5 dan 10'
                  : 'Ten-frame strip grouping apples in 5s and 10s'
              }
            >
              <div className="mb-1 flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-[var(--text-secondary)]">
                <span>{lang === 'bm' ? 'Bingkai 10 (Kumpulan 5)' : 'Ten-Frame (Groups of 5)'}</span>
                {showCount && (
                  <span className="tabular-nums text-[var(--brand-primary)]">
                    {basketApples.length}
                    {!inBossOrder && (currentRound.mode === 'count' || currentRound.mode === 'make-target')
                      ? ` / ${currentRound.targetTotal}`
                      : ''}
                  </span>
                )}
              </div>
              <div className="space-y-1.5" aria-hidden="true">
                {Array.from({ length: frameGroups }, (_, gIdx) => {
                  const start = gIdx * 10;
                  return (
                    <div
                      key={gIdx}
                      className="grid grid-cols-5 gap-1 rounded-xl bg-[var(--bg-surface)] p-1.5"
                    >
                      {Array.from({ length: 10 }, (_, cellIdx) => {
                        const apple = basketApples[start + cellIdx];
                        return (
                          <div
                            key={cellIdx}
                            className={`flex h-5 items-center justify-center rounded-md transition-colors ${
                              apple
                                ? apple.golden
                                  ? 'bg-[var(--accent-amber-soft)] ring-1 ring-[var(--accent-amber)]'
                                  : 'bg-[var(--danger-soft)] ring-1 ring-[#e53935]'
                                : 'bg-[var(--bg-subtle)]'
                            }`}
                          >
                            {apple && (
                              <span
                                className={`h-3 w-3 rounded-full shadow-sm ${
                                  apple.golden ? 'bg-[#f59e0b]' : 'bg-[#e53935]'
                                }`}
                              />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </div>

        {/* Feedback Banner */}
        {feedback && (
          <div
            role="status"
            aria-live="polite"
            className={`flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold shadow-[var(--shadow-sm)] ${
              feedback.kind === 'royal'
                ? 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)] ring-2 ring-[var(--accent-amber)]'
                : feedback.kind === 'success'
                  ? 'bg-[var(--brand-soft)] text-[var(--brand-strong)] ring-1 ring-[var(--brand-primary)]'
                  : 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)] ring-1 ring-[var(--accent-amber)]'
            }`}
          >
            {feedback.kind === 'royal' ? (
              <Crown aria-hidden="true" className="h-5 w-5 shrink-0" />
            ) : feedback.kind === 'success' ? (
              <CheckCircle2 aria-hidden="true" className="h-5 w-5 shrink-0" />
            ) : (
              <Sparkles aria-hidden="true" className="h-5 w-5 shrink-0" />
            )}
            <span>{pickText(feedback.text, lang)}</span>
          </div>
        )}

        {/* Action Bar */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={handleResetRound}
            disabled={locked}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-bold text-[var(--text-primary)] shadow-[var(--shadow-sm)] transition-transform active:scale-95 disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--brand-primary)]"
          >
            <RotateCcw aria-hidden="true" className="h-4 w-4" />
            <span>{lang === 'bm' ? 'Ulang Pusingan' : 'Reset Round'}</span>
          </button>

          {inBossOrder && (
            <button
              type="button"
              onClick={handleSkipBoss}
              disabled={locked}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-[var(--bg-subtle)] px-4 py-2.5 text-sm font-bold text-[var(--text-secondary)] shadow-[var(--shadow-sm)] transition-transform active:scale-95 disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--brand-primary)]"
            >
              <FastForward aria-hidden="true" className="h-4 w-4" />
              <span>{lang === 'bm' ? 'Langkau Bonus' : 'Skip Bonus'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleCheck}
            disabled={locked}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border-b-[4px] border-[var(--brand-strong)] bg-[var(--brand-primary)] px-6 py-2.5 text-sm font-extrabold text-[var(--bg-surface)] shadow-[var(--shadow-md)] transition-transform hover:-translate-y-0.5 active:scale-95 disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent-amber)]"
          >
            {inBossOrder ? (
              <Crown aria-hidden="true" className="h-4 w-4" />
            ) : (
              <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
            )}
            <span>{lang === 'bm' ? 'Semak Jawapan' : 'Check Answer'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
