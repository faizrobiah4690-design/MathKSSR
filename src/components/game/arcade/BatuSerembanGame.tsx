import {
  CheckCircle2,
  Clock,
  Flame,
  Hand,
  HeartHandshake,
  RotateCcw,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  BATU_SEREMBAN_STAGES,
  evaluateCatchTiming,
  type BatuSerembanStage,
  type BatuSerembanTimingResult,
} from '../../../data/heritageGamesEngine';
import type { ArcadeStageFxHandle } from '../../../games/shared/arcadeCanvasEngine';
import { pickText } from '../../../i18n/ui';
import type { ArcadeDifficulty, AvatarId, BilingualText, Lang } from '../../../types/math';
import {
  playCaptureBoom,
  playComboChime,
  playCorrectChime,
  playGentleNudge,
  playPopSound,
  playStageVictory,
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

type RoundPhase = 'ready' | 'airborne' | 'catchReady' | 'caught' | 'missed' | 'stageClear' | 'allClear';

interface StoneVisual {
  id: number;
  fill: string;
  stroke: string;
  accent: string;
  xPct: number;
  yPct: number;
  rotateDeg: number;
}

interface CatchPopupState {
  result: BatuSerembanTimingResult;
  points: number;
  multiplier: number;
  label: string;
}

const GROUND_STONE_PALETTES = [
  { fill: '#0f766e', stroke: '#134e4a', accent: '#99f6e4' },
  { fill: '#b45309', stroke: '#78350f', accent: '#fde68a' },
  { fill: '#be123c', stroke: '#881337', accent: '#fecdd3' },
  { fill: '#1d4ed8', stroke: '#1e3a8a', accent: '#bfdbfe' },
];

const TOSS_DURATION_MS: Record<ArcadeDifficulty, number> = {
  easy: 5200,
  medium: 3800,
  hard: 2900,
};

function getStreakMultiplier(streak: number): number {
  if (streak >= 4) return 2;
  if (streak >= 2) return 1.5;
  return 1;
}

function createRng(seed: number): () => number {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function layoutGroundStones(stageSeed: number): StoneVisual[] {
  const rng = createRng(stageSeed);
  const anchors = [
    { x: 24, y: 28 },
    { x: 76, y: 26 },
    { x: 26, y: 74 },
    { x: 74, y: 72 },
  ];
  return anchors.map((anchor, idx) => {
    const palette = GROUND_STONE_PALETTES[idx % GROUND_STONE_PALETTES.length]!;
    return {
      id: idx,
      fill: palette.fill,
      stroke: palette.stroke,
      accent: palette.accent,
      xPct: anchor.x + Math.round((rng() - 0.5) * 8),
      yPct: anchor.y + Math.round((rng() - 0.5) * 6),
      rotateDeg: Math.round((rng() - 0.5) * 26),
    };
  });
}

function ClothPouchSvg({
  fill,
  stroke,
  accent,
  size = 54,
  isMother = false,
}: {
  fill: string;
  stroke: string;
  accent: string;
  size?: number;
  isMother?: boolean;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const patId = `batik-${uid}`;
  const shadeId = `pouch-shade-${uid}`;
  const clipId = `pouch-clip-${uid}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden="true"
      className="shrink-0"
    >
      <defs>
        <pattern id={patId} width="14" height="14" patternUnits="userSpaceOnUse">
          <rect width="14" height="14" fill={fill} />
          <circle cx="7" cy="7" r="3.6" fill="none" stroke={accent} strokeWidth="0.9" opacity="0.55" />
          <circle cx="7" cy="3.2" r="1.4" fill={accent} opacity="0.52" />
          <circle cx="7" cy="10.8" r="1.4" fill={accent} opacity="0.52" />
          <circle cx="3.2" cy="7" r="1.4" fill={accent} opacity="0.52" />
          <circle cx="10.8" cy="7" r="1.4" fill={accent} opacity="0.52" />
          <circle cx="0" cy="0" r="1.1" fill={accent} opacity="0.45" />
          <circle cx="14" cy="0" r="1.1" fill={accent} opacity="0.45" />
          <circle cx="0" cy="14" r="1.1" fill={accent} opacity="0.45" />
          <circle cx="14" cy="14" r="1.1" fill={accent} opacity="0.45" />
          <circle cx="7" cy="7" r="1" fill="#fef3c7" opacity="0.72" />
        </pattern>
        <radialGradient id={shadeId} cx="36%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.28" />
          <stop offset="52%" stopColor="#ffffff" stopOpacity="0.02" />
          <stop offset="100%" stopColor="#1c0d04" stopOpacity="0.44" />
        </radialGradient>
        <clipPath id={clipId}>
          <path d="M32 7 L56 50 Q58 55 52 56 L12 56 Q6 55 8 50 Z" />
        </clipPath>
      </defs>
      <ellipse cx="32" cy="58" rx="22" ry="4" fill="rgba(42,24,8,0.28)" />
      <path
        d="M32 7 L56 50 Q58 55 52 56 L12 56 Q6 55 8 50 Z"
        fill={`url(#${patId})`}
        stroke={stroke}
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <g clipPath={`url(#${clipId})`}>
        <rect x="0" y="0" width="64" height="64" fill={`url(#${shadeId})`} />
        <path d="M29 12 L13 49" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" opacity="0.18" />
      </g>
      <path
        d="M32 12 L51.5 49 Q52.5 52 49 52.5 L15 52.5 Q11.5 52 12.5 49 Z"
        fill="none"
        stroke="#fef3c7"
        strokeWidth="1.3"
        strokeDasharray="2.5 3.2"
        opacity="0.78"
      />
      <path
        d="M32 12 L32 52"
        stroke={accent}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeDasharray="3 4"
        opacity="0.82"
      />
      <path
        d="M19 37 L45 37"
        stroke={accent}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeDasharray="3 4"
        opacity="0.75"
      />
      <polygon
        points="32,26 40,36.5 32,47 24,36.5"
        fill={isMother ? '#fef3c7' : accent}
        stroke={stroke}
        strokeWidth="1.2"
        opacity={isMother ? '0.96' : '0.88'}
      />
      <polygon
        points="32,30.5 36.2,36.5 32,42.5 27.8,36.5"
        fill={fill}
        opacity="0.92"
      />
      {isMother && (
        <>
          <circle cx="32" cy="36.5" r="3.4" fill="#d97706" stroke="#fef3c7" strokeWidth="1" />
          <circle cx="32" cy="7" r="2.8" fill="#fef3c7" stroke={stroke} strokeWidth="1.2" />
        </>
      )}
    </svg>
  );
}

function formatLiveEquation(stage: BatuSerembanStage, completedGroupCount: number): string {
  const left = stage.groups
    .map((val, idx) => (idx < completedGroupCount ? String(val) : '?'))
    .join(' + ');
  return `${left} = 4`;
}

export function BatuSerembanGame({
  difficulty,
  seed,
  soundEnabled,
  avatarId,
  lang,
  onScoreChange,
  onComplete,
}: ArcadeGameProps) {
  const [calmMode, setCalmMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  });

  const [stageIndex, setStageIndex] = useState(0);
  const [groupStep, setGroupStep] = useState(0);
  const [phase, setPhase] = useState<RoundPhase>('ready');
  const [collectedIds, setCollectedIds] = useState<number[]>([]);
  const [pickedThisToss, setPickedThisToss] = useState<number[]>([]);
  const [airProgress, setAirProgress] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [cleanCatches, setCleanCatches] = useState(0);
  const [perfectCatches, setPerfectCatches] = useState(0);
  const [misses, setMisses] = useState(0);
  const [catchPopup, setCatchPopup] = useState<CatchPopupState | null>(null);
  const [feedback, setFeedback] = useState<BilingualText>({
    bm: 'Tekan Lambung Buah Ibu atau kekunci Space untuk bermula!',
    en: 'Tap Toss Mother Stone or press Space to begin!',
  });

  const fxRef = useRef<ArcadeStageFxHandle | null>(null);
  const rafRef = useRef<number | null>(null);
  const tossStartRef = useRef<number>(0);
  const airProgressRef = useRef<number>(0);
  const timersRef = useRef<number[]>([]);
  const completedRef = useRef(false);
  const catchLockRef = useRef(false);
  const mountedRef = useRef(true);
  const phaseRef = useRef<RoundPhase>('ready');
  const streakRef = useRef(0);
  const onScoreChangeRef = useRef(onScoreChange);
  const calmModeRef = useRef(calmMode);

  useEffect(() => {
    onScoreChangeRef.current = onScoreChange;
  }, [onScoreChange]);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    streakRef.current = streak;
  }, [streak]);

  useEffect(() => {
    calmModeRef.current = calmMode;
  }, [calmMode]);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  const stopRaf = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((item) => item !== id);
      if (mountedRef.current) fn();
    }, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stopRaf();
      clearTimers();
    };
  }, [clearTimers, stopRaf]);

  const stage: BatuSerembanStage =
    BATU_SEREMBAN_STAGES[stageIndex] ?? BATU_SEREMBAN_STAGES[0]!;
  const requiredCount = stage.groups[groupStep] ?? 1;
  const stones = useMemo(
    () => layoutGroundStones(seed + (stageIndex + 1) * 73),
    [seed, stageIndex]
  );

  const resetGame = useCallback(() => {
    stopRaf();
    clearTimers();
    completedRef.current = false;
    catchLockRef.current = false;
    airProgressRef.current = 0;
    streakRef.current = 0;
    setStageIndex(0);
    setGroupStep(0);
    setPhase('ready');
    setCollectedIds([]);
    setPickedThisToss([]);
    setAirProgress(0);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setCleanCatches(0);
    setPerfectCatches(0);
    setMisses(0);
    setCatchPopup(null);
    setFeedback({
      bm: 'Tekan Lambung Buah Ibu atau kekunci Space untuk bermula!',
      en: 'Tap Toss Mother Stone or press Space to begin!',
    });
    onScoreChangeRef.current(0, '1/5');
  }, [clearTimers, stopRaf]);

  const prevInitRef = useRef<{ difficulty: ArcadeDifficulty; seed: number }>({ difficulty, seed });
  useEffect(() => {
    if (
      prevInitRef.current.difficulty !== difficulty ||
      prevInitRef.current.seed !== seed
    ) {
      prevInitRef.current = { difficulty, seed };
      resetGame();
    }
  }, [difficulty, seed, resetGame]);

  const handleMiss = useCallback(() => {
    stopRaf();
    clearTimers();
    catchLockRef.current = false;
    playGentleNudge(soundEnabled);
    streakRef.current = 0;
    setStreak(0);
    setMisses((m) => m + 1);
    setPickedThisToss([]);
    airProgressRef.current = 0;
    setAirProgress(0);
    setCatchPopup({
      result: 'miss',
      points: 0,
      multiplier: 1,
      label: lang === 'bm' ? 'Terlepas!' : 'Missed!',
    });
    setPhase('missed');
    setFeedback({
      bm: 'Buah ibu terlepas! Jangan risau, cuba lambung semula.',
      en: 'The mother stone slipped past! No worries, toss again.',
    });
    schedule(() => {
      setCatchPopup(null);
      setPhase('ready');
    }, 950);
  }, [clearTimers, lang, schedule, soundEnabled, stopRaf]);

  const completeCatch = useCallback(
    (selectedIds: number[], timingProgress: number) => {
      if (catchLockRef.current) return;
      catchLockRef.current = true;
      stopRaf();
      clearTimers();

      const timing = calmModeRef.current
        ? evaluateCatchTiming(0.77)
        : evaluateCatchTiming(timingProgress);

      if (timing.result === 'miss') {
        catchLockRef.current = false;
        handleMiss();
        return;
      }

      const prevStreak = streakRef.current;
      const nextStreak =
        timing.result === 'perfect' || timing.result === 'great'
          ? prevStreak + 1
          : Math.max(prevStreak, 1);
      const multiplier = getStreakMultiplier(nextStreak);
      const stageBonus = stage.isBonusCatch ? 15 : 0;
      const earned = Math.round((timing.bonusPoints + stageBonus) * multiplier);
      const nextScore = score + earned;

      streakRef.current = nextStreak;
      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
      if (timing.result === 'perfect') {
        setPerfectCatches((p) => p + 1);
      }

      const popupLabel =
        timing.result === 'perfect'
          ? lang === 'bm'
            ? `SEMPURNA! +${earned}`
            : `PERFECT! +${earned}`
          : timing.result === 'great'
            ? lang === 'bm'
              ? `HEBAT! +${earned}`
              : `GREAT! +${earned}`
            : lang === 'bm'
              ? `SELAMAT +${earned}`
              : `SAFE +${earned}`;

      if (timing.result === 'perfect') {
        playCaptureBoom(soundEnabled);
        playComboChime(nextStreak, soundEnabled);
        fxRef.current?.shockwave(0.5, 0.56, '#fde047');
        fxRef.current?.burst(0.5, 0.56, '#fbbf24', 22, 'star');
        if (!calmModeRef.current) {
          fxRef.current?.shake(0.32);
        }
        fxRef.current?.floatText(0.5, 0.36, popupLabel, '#fde047');
      } else if (timing.result === 'great') {
        playComboChime(nextStreak, soundEnabled);
        fxRef.current?.shockwave(0.5, 0.56, '#34d399');
        fxRef.current?.burst(0.5, 0.56, '#6ee7b7', 14, 'star');
        fxRef.current?.floatText(0.5, 0.36, popupLabel, '#6ee7b7');
      } else {
        playCorrectChime(soundEnabled);
        fxRef.current?.burst(0.5, 0.56, '#93c5fd', 9, 'spark');
        fxRef.current?.floatText(0.5, 0.36, popupLabel, '#bae6fd');
      }

      setCatchPopup({
        result: timing.result,
        points: earned,
        multiplier,
        label: popupLabel,
      });

      const nextCollected = [...collectedIds, ...selectedIds];
      const nextGroupStep = groupStep + 1;
      const isStageDone = nextGroupStep >= stage.groups.length;

      setCollectedIds(nextCollected);
      setPickedThisToss([]);
      airProgressRef.current = 0;
      setAirProgress(0);
      setScore(nextScore);
      setCleanCatches((c) => c + 1);
      onScoreChange(nextScore, `${stage.stageNumber}/5`);

      if (!isStageDone) {
        setGroupStep(nextGroupStep);
        setPhase('caught');
        const nextReq = stage.groups[nextGroupStep] ?? 1;
        setFeedback({
          bm: `${popupLabel}${multiplier > 1 ? ` (×${multiplier})` : ''}! Seterusnya kutip ${nextReq} batu.`,
          en: `${popupLabel}${multiplier > 1 ? ` (×${multiplier})` : ''}! Next pick ${nextReq} stone${nextReq > 1 ? 's' : ''}.`,
        });
        schedule(() => {
          catchLockRef.current = false;
          setCatchPopup(null);
          setPhase('ready');
        }, 780);
        return;
      }

      // Stage completed!
      setGroupStep(stage.groups.length);
      fxRef.current?.burst(0.5, 0.45, '#fde047', 20, 'confetti');

      if (stageIndex < BATU_SEREMBAN_STAGES.length - 1) {
        setPhase('stageClear');
        setFeedback({
          bm: `${stage.title.bm} selesai! Ikatan nombor: ${stage.equation}`,
          en: `${stage.title.en} cleared! Number bond: ${stage.equation}`,
        });
        schedule(() => {
          catchLockRef.current = false;
          setCatchPopup(null);
          const nextIdx = stageIndex + 1;
          setStageIndex(nextIdx);
          setGroupStep(0);
          setCollectedIds([]);
          setPickedThisToss([]);
          setPhase('ready');
          onScoreChange(nextScore, `${nextIdx + 1}/5`);
          const nextStage = BATU_SEREMBAN_STAGES[nextIdx]!;
          setFeedback({
            bm: `Peringkat ${nextStage.stageNumber}: ${nextStage.title.bm}. Lambung buah ibu!`,
            en: `Stage ${nextStage.stageNumber}: ${nextStage.title.en}. Toss the mother stone!`,
          });
        }, 1250);
      } else {
        setPhase('allClear');
        playStageVictory(soundEnabled);
        fxRef.current?.burst(0.5, 0.4, '#fde047', 28, 'confetti');
        setFeedback({
          bm: 'Tahniah! Semua 5 peringkat Batu Seremban selesai!',
          en: 'Hooray! All 5 Batu Seremban stages cleared!',
        });
        if (!completedRef.current) {
          completedRef.current = true;
          const nextPerfect = perfectCatches + (timing.result === 'perfect' ? 1 : 0);
          const stars: 1 | 2 | 3 = misses === 0 ? 3 : misses <= 2 ? 2 : 1;
          onComplete({
            score: nextScore,
            stars,
            subtitle: {
              bm: 'Lincah dan tepat mengira ikatan nombor 4!',
              en: 'Quick and accurate with number bonds of 4!',
            },
            stats: [
              {
                label: { bm: 'Peringkat', en: 'Stages' },
                value: '5/5',
              },
              {
                label: { bm: 'Tangkap Sempurna', en: 'Perfect Catches' },
                value: String(nextPerfect),
              },
              {
                label: { bm: 'Kombo Terbaik', en: 'Best Streak' },
                value: `×${getStreakMultiplier(Math.max(bestStreak, nextStreak))}`,
              },
            ],
          });
        }
      }
    },
    [
      bestStreak,
      clearTimers,
      collectedIds,
      groupStep,
      handleMiss,
      lang,
      misses,
      onComplete,
      onScoreChange,
      perfectCatches,
      schedule,
      score,
      soundEnabled,
      stage,
      stageIndex,
      stopRaf,
    ]
  );

  const startToss = useCallback(() => {
    if (phaseRef.current !== 'ready') return;
    stopRaf();
    clearTimers();
    catchLockRef.current = false;
    setCatchPopup(null);
    playPopSound(soundEnabled);
    fxRef.current?.burst(0.5, 0.52, '#fef08a', 10, 'spark');
    setPickedThisToss([]);
    airProgressRef.current = 0.02;
    setAirProgress(0.02);
    setPhase('airborne');
    setFeedback({
      bm: `Kutip ${requiredCount} batu sekarang, kemudian tangkap buah ibu di cincin emas!`,
      en: `Pick ${requiredCount} stone${requiredCount > 1 ? 's' : ''} now, then catch inside the gold ring!`,
    });

    if (calmModeRef.current) {
      airProgressRef.current = 0.77;
      setAirProgress(0.77);
      return;
    }

    const duration = TOSS_DURATION_MS[difficulty];
    tossStartRef.current = Date.now();

    const tick = () => {
      if (!mountedRef.current) return;
      const elapsed = Date.now() - tossStartRef.current;
      const p = Math.min(1, elapsed / duration);
      airProgressRef.current = p;
      setAirProgress(p);

      if (p >= 1) {
        rafRef.current = null;
        if (phaseRef.current === 'airborne' || phaseRef.current === 'catchReady') {
          handleMiss();
        }
        return;
      }
      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
  }, [clearTimers, difficulty, handleMiss, requiredCount, soundEnabled, stopRaf]);

  const handleCatchClick = useCallback(() => {
    if (phaseRef.current === 'catchReady' && pickedThisToss.length === requiredCount) {
      completeCatch(pickedThisToss, airProgressRef.current);
    }
  }, [completeCatch, pickedThisToss, requiredCount]);

  // Freeze cleanly at sweet spot if user activates Calm Mode mid-toss
  useEffect(() => {
    if (calmMode && (phase === 'airborne' || phase === 'catchReady')) {
      stopRaf();
      airProgressRef.current = 0.77;
      setAirProgress(0.77);
    }
  }, [calmMode, phase, stopRaf]);

  // Spacebar shortcut for Toss / Catch with full input & modifier guards
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'Space') return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.tagName === 'BUTTON' ||
          target.tagName === 'A' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (phaseRef.current === 'ready') {
        e.preventDefault();
        startToss();
      } else if (phaseRef.current === 'catchReady') {
        e.preventDefault();
        handleCatchClick();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleCatchClick, startToss]);

  // Keep game calm/safe on tab blur
  useEffect(() => {
    const onBlur = () => {
      // No held keys/drags to stick; ensure focus ring behaves cleanly
      if (phaseRef.current === 'missed') {
        setCatchPopup(null);
      }
    };
    window.addEventListener('blur', onBlur);
    return () => window.removeEventListener('blur', onBlur);
  }, []);

  const handlePickStone = (stone: StoneVisual) => {
    if (phaseRef.current !== 'airborne') return;
    if (collectedIds.includes(stone.id) || pickedThisToss.includes(stone.id)) return;

    const nextPicked = [...pickedThisToss, stone.id];
    playPopSound(soundEnabled);
    fxRef.current?.burst(
      stone.xPct / 100,
      0.42 + (stone.yPct / 100) * 0.48,
      stone.accent,
      9,
      'spark'
    );
    setPickedThisToss(nextPicked);

    if (nextPicked.length === requiredCount) {
      phaseRef.current = 'catchReady';
      setPhase('catchReady');
      setFeedback({
        bm: calmModeRef.current
          ? 'Cukup! Tekan Tangkap sekarang!'
          : 'Cukup! Tekan Tangkap (atau Space) ketika buah ibu masuk cincin emas!',
        en: calmModeRef.current
          ? 'Exact group! Tap Catch now!'
          : 'Exact group! Tap Catch (or Space) inside the gold ring!',
      });
    }
  };

  // Parabolic arc height using ONLY GPU transform: translateY(...)
  const arcLiftPx = useMemo(() => {
    if (
      phase === 'ready' ||
      phase === 'caught' ||
      phase === 'missed' ||
      phase === 'stageClear' ||
      phase === 'allClear'
    ) {
      return 0;
    }
    const normalized = Math.sin(Math.min(1, Math.max(0, airProgress)) * Math.PI);
    return Math.round(normalized * 96);
  }, [airProgress, phase]);

  // Ground shadow scales down softly as mother stone rises
  const shadowScale = useMemo(() => {
    if (phase !== 'airborne' && phase !== 'catchReady') return 1;
    const heightRatio = Math.sin(Math.min(1, Math.max(0, airProgress)) * Math.PI);
    return Number((1 - heightRatio * 0.48).toFixed(2));
  }, [airProgress, phase]);

  const liveTiming = useMemo(() => {
    if (calmMode) return evaluateCatchTiming(0.77);
    return evaluateCatchTiming(airProgress);
  }, [airProgress, calmMode]);

  const remainingPct = Math.max(0, Math.round((1 - airProgress) * 100));
  const multiplier = getStreakMultiplier(streak);
  const completedSum = stage.groups.slice(0, groupStep).reduce((acc, n) => acc + n, 0);
  const isAirborneState = phase === 'airborne' || phase === 'catchReady';
  const ringScale = isAirborneState
    ? Number((1.65 - Math.min(1, airProgress) * 0.72).toFixed(2))
    : 1;

  // Render visual stone-by-stone group bar
  const renderNumberBondBar = () => {
    let runningStoneIdx = 0;
    return (
      <div className="flex flex-wrap items-center gap-1.5" aria-hidden="true">
        {stage.groups.map((grpSize, grpIdx) => {
          const isBanked = grpIdx < groupStep || phase === 'stageClear' || phase === 'allClear';
          const isCurrent = grpIdx === groupStep && phase !== 'stageClear' && phase !== 'allClear';
          const startIdx = runningStoneIdx;
          runningStoneIdx += grpSize;

          return (
            <div key={grpIdx} className="flex items-center gap-1.5">
              {grpIdx > 0 && (
                <span className="font-display text-sm font-extrabold text-[var(--text-secondary)]">
                  +
                </span>
              )}
              <div
                className={`flex items-center gap-1 rounded-xl border px-2 py-1 transition-[border-color,background-color] ${
                  isBanked
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]'
                    : isCurrent
                      ? 'border-[var(--accent-amber)] bg-[var(--accent-amber-soft)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)]'
                }`}
              >
                {Array.from({ length: grpSize }).map((_, slotIdx) => {
                  const palette =
                    GROUND_STONE_PALETTES[(startIdx + slotIdx) % GROUND_STONE_PALETTES.length]!;
                  const lit = isBanked || (isCurrent && slotIdx < pickedThisToss.length);
                  return (
                    <span
                      key={slotIdx}
                      className={`inline-flex h-4 w-4 items-center justify-center rounded-full border transition-transform ${
                        lit ? 'scale-110' : 'opacity-30'
                      }`}
                      style={{
                        backgroundColor: lit ? palette.fill : 'transparent',
                        borderColor: lit ? palette.stroke : 'var(--border-strong)',
                      }}
                    >
                      {lit && (
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: palette.accent }}
                        />
                      )}
                    </span>
                  );
                })}
                <span className="ml-0.5 font-display text-xs font-extrabold tabular-nums text-[var(--text-primary)]">
                  {grpSize}
                </span>
              </div>
            </div>
          );
        })}
        <span className="font-display text-sm font-extrabold text-[var(--text-secondary)]">=</span>
        <span className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-1 font-display text-sm font-extrabold tabular-nums text-[var(--brand-strong)]">
          4
        </span>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Stage Strip & Calm Mode Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 shadow-[var(--shadow-sm)] sm:p-3">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          {BATU_SEREMBAN_STAGES.map((st, idx) => {
            const done = idx < stageIndex || phase === 'allClear';
            const active = idx === stageIndex && phase !== 'allClear';
            return (
              <span
                key={st.id}
                className={`inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[11px] font-bold ${
                  done
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                    : active
                      ? 'border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                {done && <CheckCircle2 aria-hidden="true" className="h-3 w-3" />}
                <span>{st.stageNumber}</span>
              </span>
            );
          })}
          <span className="ml-1 truncate font-display text-sm font-bold text-[var(--text-primary)]">
            {pickText(stage.title, lang)}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {streak >= 2 && (
            <span className="inline-flex items-center gap-1 rounded-full border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] px-2.5 py-1 text-xs font-extrabold tabular-nums text-[var(--accent-amber)]">
              <Flame aria-hidden="true" className="h-3.5 w-3.5" />
              <span>×{multiplier}</span>
            </span>
          )}

          <button
            type="button"
            aria-pressed={calmMode}
            onClick={() => setCalmMode((c) => !c)}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-bold transition-transform focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] active:scale-95 ${
              calmMode
                ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <HeartHandshake aria-hidden="true" className="h-3.5 w-3.5" />
            <span>{lang === 'bm' ? 'Mod Tenang' : 'Calm Untimed'}</span>
          </button>

          <button
            type="button"
            onClick={resetGame}
            aria-label={lang === 'bm' ? 'Ulang permainan Batu Seremban' : 'Restart Batu Seremban'}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-2 text-xs font-bold text-[var(--text-primary)] transition-transform hover:border-[var(--brand-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] active:scale-95"
          >
            <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{lang === 'bm' ? 'Ulang' : 'Reset'}</span>
          </button>
        </div>
      </div>

      {/* Visual Number-Bond Live Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 shadow-[var(--shadow-sm)]">
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex items-center gap-2.5">
            <PlayerAvatar
              avatarId={avatarId}
              size={34}
              mood={phase === 'stageClear' || phase === 'allClear' || phase === 'caught' ? 'cheer' : 'think'}
            />
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                {lang === 'bm' ? 'Ikatan Nombor' : 'Number Bond'}
              </div>
              <div className="font-display text-sm font-extrabold tabular-nums text-[var(--text-primary)]">
                {formatLiveEquation(stage, groupStep)}
              </div>
            </div>
          </div>
          {renderNumberBondBar()}
        </div>

        <div className="flex items-center gap-2">
          <div className="rounded-xl border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] px-3 py-1.5 text-center">
            <div className="text-[10px] font-bold uppercase tracking-wide text-[var(--accent-amber)]">
              {lang === 'bm' ? 'Kutip' : 'Pick'}
            </div>
            <div className="font-display text-base font-extrabold tabular-nums text-[var(--text-primary)]">
              {phase === 'stageClear' || phase === 'allClear'
                ? '4/4'
                : `${pickedThisToss.length}/${requiredCount}`}
            </div>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1.5 text-center">
            <div className="text-[10px] font-bold uppercase tracking-wide text-[var(--text-secondary)]">
              {lang === 'bm' ? 'Terkumpul' : 'Banked'}
            </div>
            <div className="font-display text-base font-extrabold tabular-nums text-[var(--brand-strong)]">
              {completedSum}/4
            </div>
          </div>
        </div>
      </div>

      {/* Organic Woven Pandan/Mengkuang Craft Stage with LivingStageCanvas */}
      <section
        aria-label={lang === 'bm' ? 'Tikar Batu Seremban' : 'Batu Seremban Playmat'}
        style={{
          backgroundColor: '#e9d3a3',
          backgroundImage: [
            'repeating-linear-gradient(45deg, rgba(166,120,52,0.16) 0px, rgba(166,120,52,0.16) 8px, transparent 8px, transparent 16px)',
            'repeating-linear-gradient(-45deg, rgba(255,244,214,0.34) 0px, rgba(255,244,214,0.34) 8px, transparent 8px, transparent 16px)',
            'radial-gradient(ellipse at 50% 42%, #f4e4bd 0%, #dfc287 74%, #c79f5a 100%)',
          ].join(','),
          boxShadow: 'inset 0 4px 14px rgba(92,58,18,0.22), 0 10px 24px rgba(42,24,8,0.16)',
        }}
        className="relative overflow-hidden rounded-[26px] border-2 border-[#b78947]/85 p-3 sm:p-5"
      >
        <LivingStageCanvas theme="tikar" fever={streak >= 2} fxRef={fxRef} />

        {/* Subtle woven border accents */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-2 z-0 h-1.5 border-y border-[#9d3c28]/40 bg-[#b91c1c]/12"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-2 z-0 h-1.5 border-y border-[#9d3c28]/40 bg-[#b91c1c]/12"
        />

        <div className="relative z-10 space-y-3">
          {/* Instruction + Feedback Bar */}
          <div
            role="status"
            aria-live="polite"
            className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[var(--bg-surface)]/92 px-3 py-2 text-xs font-semibold text-[var(--text-primary)] shadow-[var(--shadow-sm)] backdrop-blur-[2px]"
          >
            <span className="flex min-w-0 items-center gap-1.5">
              {phase === 'allClear' ? (
                <Trophy aria-hidden="true" className="h-4 w-4 shrink-0 text-[var(--accent-amber)]" />
              ) : (
                <Sparkles aria-hidden="true" className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" />
              )}
              <span className="min-w-0 break-words">{pickText(feedback, lang)}</span>
            </span>
            {!calmMode && isAirborneState && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--accent-amber-soft)] px-2 py-0.5 font-bold tabular-nums text-[var(--accent-amber)]">
                <Clock aria-hidden="true" className="h-3 w-3" />
                {remainingPct}%
              </span>
            )}
          </div>

          {/* Open Woven Play Area (no inner boxed card) */}
          <div className="relative h-[290px] w-full sm:h-[320px]">
            {/* Concentric Golden Catch Timing Ring & Ground Shadow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-[118px] flex flex-col items-center justify-center"
            >
              {/* Sweet-spot outer target ring */}
              <div
                className={`relative flex h-24 w-24 items-center justify-center rounded-full border-2 transition-colors ${
                  isAirborneState && liveTiming.result === 'perfect'
                    ? 'border-[#f59e0b] bg-[#fef08a]/35 shadow-[0_0_24px_rgba(245,158,11,0.55)]'
                    : isAirborneState && liveTiming.result === 'great'
                      ? 'border-[#10b981] bg-[#a7f3d0]/25'
                      : isAirborneState
                        ? 'border-[#92400e]/45 bg-transparent'
                        : 'border-dashed border-[#92400e]/30'
                }`}
              >
                {/* Animated shrinking timing ring */}
                {isAirborneState && !calmMode && (
                  <span
                    className={`absolute inset-0 rounded-full border-[3px] ${
                      liveTiming.result === 'perfect'
                        ? 'border-[#d97706]'
                        : liveTiming.result === 'great'
                          ? 'border-[#059669]'
                          : 'border-[#78350f]/60'
                    }`}
                    style={{
                      transform: `scale(${ringScale})`,
                      opacity: Math.max(0.25, 1 - Math.abs(airProgress - 0.77)),
                    }}
                  />
                )}
                {/* Ground shadow scaled by mother stone height */}
                <span
                  className="h-4 w-12 rounded-full bg-[#3f2008]/35 transition-transform duration-75"
                  style={{
                    transform: `scale(${shadowScale})`,
                    opacity: 0.25 + shadowScale * 0.45,
                  }}
                />
              </div>

              {catchPopup && (
                <span
                  className={`mt-1 rounded-full px-3 py-0.5 font-display text-xs font-extrabold shadow-sm ${
                    catchPopup.result === 'perfect'
                      ? 'bg-[#78350f] text-[#fef08a]'
                      : catchPopup.result === 'great'
                        ? 'bg-[#065f46] text-[#a7f3d0]'
                        : catchPopup.result === 'safe'
                          ? 'bg-[#1e3a8a] text-[#bfdbfe]'
                          : 'bg-[#7f1d1d] text-[#fecaca]'
                  }`}
                >
                  {catchPopup.label}
                </span>
              )}
            </div>

            {/* Sky Zone for Mother Stone (Buah Ibu) */}
            <div className="pointer-events-none absolute inset-x-0 top-2 flex justify-center">
              <div
                className="flex flex-col items-center"
                style={{
                  transform: `translateY(${100 - arcLiftPx}px)`,
                }}
              >
                <ClothPouchSvg
                  fill="#d97706"
                  stroke="#78350f"
                  accent="#fef3c7"
                  size={isAirborneState ? 62 : 54}
                  isMother
                />
                <span className="mt-0.5 rounded-full border border-[#b45309]/40 bg-[var(--bg-surface)]/95 px-2.5 py-0.5 text-[10px] font-bold text-[var(--accent-amber)] shadow-[var(--shadow-sm)]">
                  {lang === 'bm' ? 'Buah Ibu' : 'Mother'}
                </span>
              </div>
            </div>

            {/* Ground Zone Stones (4 playable batik pouches) */}
            <div className="absolute inset-x-0 bottom-0 h-[180px]">
              {stones.map((stone) => {
                const isCollected = collectedIds.includes(stone.id);
                const isPicked = pickedThisToss.includes(stone.id);
                const canPick = phase === 'airborne' && !isCollected && !isPicked;

                return (
                  <button
                    key={stone.id}
                    type="button"
                    disabled={!canPick}
                    onClick={() => handlePickStone(stone)}
                    aria-label={
                      lang === 'bm'
                        ? `Batu ${stone.id + 1}${isCollected ? ' (sudah dikutip)' : isPicked ? ' (dipilih)' : ''}`
                        : `Stone ${stone.id + 1}${isCollected ? ' (collected)' : isPicked ? ' (selected)' : ''}`
                    }
                    style={{
                      left: `${stone.xPct}%`,
                      top: `${stone.yPct}%`,
                      transform: `translate(-50%, -50%) rotate(${isPicked ? 0 : stone.rotateDeg}deg) scale(${isPicked ? 1.14 : 1})`,
                    }}
                    className={`absolute flex min-h-[56px] min-w-[56px] flex-col items-center justify-center rounded-2xl p-1 transition-transform focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#78350f] ${
                      isCollected
                        ? 'pointer-events-none opacity-20'
                        : isPicked
                          ? 'opacity-95 ring-2 ring-[var(--brand-primary)] ring-offset-2 ring-offset-[var(--bg-surface)]'
                          : canPick
                            ? 'cursor-pointer hover:scale-110 active:scale-95'
                            : 'cursor-default opacity-85'
                    }`}
                  >
                    <ClothPouchSvg
                      fill={stone.fill}
                      stroke={stone.stroke}
                      accent={stone.accent}
                      size={48}
                    />
                    {isPicked && (
                      <span className="absolute -right-1 -top-1 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[var(--brand-primary)] text-[10px] font-bold text-[var(--bg-surface)]">
                        {pickedThisToss.indexOf(stone.id) + 1}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sweet-Spot Timing Meter Bar (only in timed mode) */}
          {!calmMode && isAirborneState && (
            <div className="relative h-3.5 w-full overflow-hidden rounded-full bg-[#3f230e]/35">
              {/* Safe zone: 40% - 96% */}
              <div
                aria-hidden="true"
                className="absolute inset-y-0 bg-[#38bdf8]/55"
                style={{ left: '40%', width: '56%' }}
              />
              {/* Great zone: 55% - 92% */}
              <div
                aria-hidden="true"
                className="absolute inset-y-0 bg-[#34d399]/75"
                style={{ left: '55%', width: '37%' }}
              />
              {/* Perfect gold sweet spot: 68% - 86% */}
              <div
                aria-hidden="true"
                className="absolute inset-y-0 bg-[#fbbf24]"
                style={{ left: '68%', width: '18%' }}
              />
              {/* Live marker needle */}
              <div
                aria-hidden="true"
                className="absolute inset-y-0 w-1.5 -translate-x-1/2 rounded-full bg-[#fefce8] shadow-[0_0_6px_rgba(0,0,0,0.65)]"
                style={{ left: `${Math.min(100, Math.max(0, airProgress * 100))}%` }}
              />
            </div>
          )}

          {/* Primary Action Button */}
          <div className="flex justify-center">
            {phase === 'ready' && (
              <button
                type="button"
                onClick={startToss}
                className="inline-flex min-h-[48px] w-full max-w-xs items-center justify-center gap-2 rounded-2xl border-2 border-[var(--brand-strong)] bg-[var(--brand-primary)] px-5 py-3 font-display text-sm font-extrabold text-[var(--bg-surface)] shadow-[var(--shadow-sm)] transition-transform hover:scale-[1.02] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#78350f] active:scale-95 sm:text-base"
              >
                <Hand aria-hidden="true" className="h-5 w-5" />
                <span>{lang === 'bm' ? 'Lambung Buah Ibu' : 'Toss Mother Stone'}</span>
              </button>
            )}

            {phase === 'catchReady' && (
              <button
                type="button"
                onClick={handleCatchClick}
                className={`inline-flex min-h-[48px] w-full max-w-xs items-center justify-center gap-2 rounded-2xl border-2 px-5 py-3 font-display text-sm font-extrabold shadow-[var(--shadow-md)] transition-transform hover:scale-[1.03] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#78350f] active:scale-95 sm:text-base ${
                  liveTiming.result === 'perfect'
                    ? 'border-[#b45309] bg-[#fef08a] text-[#78350f]'
                    : liveTiming.result === 'great'
                      ? 'border-[#047857] bg-[#a7f3d0] text-[#064e3b]'
                      : 'border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                }`}
              >
                <Hand aria-hidden="true" className="h-5 w-5" />
                <span>
                  {liveTiming.result === 'perfect'
                    ? lang === 'bm'
                      ? 'SEMPURNA! Tangkap (+25)'
                      : 'PERFECT! Catch (+25)'
                    : liveTiming.result === 'great'
                      ? lang === 'bm'
                        ? 'HEBAT! Tangkap (+15)'
                        : 'GREAT! Catch (+15)'
                      : lang === 'bm'
                        ? 'Tangkap!'
                        : 'Catch!'}
                </span>
              </button>
            )}

            {phase === 'airborne' && (
              <div className="rounded-2xl bg-[var(--bg-surface)]/92 px-4 py-2.5 text-center text-xs font-bold text-[var(--text-primary)] shadow-[var(--shadow-sm)]">
                {lang === 'bm'
                  ? `Ketik ${requiredCount - pickedThisToss.length} batu lagi di atas tikar!`
                  : `Tap ${requiredCount - pickedThisToss.length} more stone${requiredCount - pickedThisToss.length === 1 ? '' : 's'} on the mat!`}
              </div>
            )}

            {(phase === 'caught' || phase === 'missed' || phase === 'stageClear') && (
              <div className="rounded-2xl bg-[var(--bg-surface)]/92 px-4 py-2.5 text-center text-xs font-bold text-[var(--brand-strong)] shadow-[var(--shadow-sm)]">
                {phase === 'stageClear'
                  ? lang === 'bm'
                    ? `Hebat! ${stage.equation}`
                    : `Awesome! ${stage.equation}`
                  : phase === 'caught'
                    ? lang === 'bm'
                      ? 'Bersedia untuk lambungan seterusnya...'
                      : 'Getting ready for the next toss...'
                    : lang === 'bm'
                      ? 'Cuba lagi dengan tenang...'
                      : 'Resetting gently...'}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Compact Stats & Stage Guide */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
        <p className="min-w-0 flex-1 leading-relaxed">{pickText(stage.instruction, lang)}</p>
        <div className="flex shrink-0 items-center gap-2 font-semibold tabular-nums">
          <span>
            {lang === 'bm' ? 'Tangkap:' : 'Catches:'} {cleanCatches}
          </span>
          <span>·</span>
          <span>
            {lang === 'bm' ? 'Sempurna:' : 'Perfect:'} {perfectCatches}
          </span>
        </div>
      </div>
    </div>
  );
}
