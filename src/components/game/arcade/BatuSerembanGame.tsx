import {
  CheckCircle2,
  Clock,
  Hand,
  HeartHandshake,
  RotateCcw,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BATU_SEREMBAN_STAGES,
  type BatuSerembanStage,
} from '../../../data/heritageGamesEngine';
import { pickText } from '../../../i18n/ui';
import type { ArcadeDifficulty, AvatarId, BilingualText, Lang } from '../../../types/math';
import {
  playCorrectChime,
  playGentleNudge,
  playPopSound,
  playStageVictory,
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

const GROUND_STONE_PALETTES = [
  { fill: 'var(--brand-primary)', stroke: 'var(--brand-strong)', accent: 'var(--brand-soft)' },
  { fill: 'var(--accent-amber)', stroke: 'var(--text-primary)', accent: 'var(--accent-amber-soft)' },
  { fill: 'var(--brand-strong)', stroke: 'var(--brand-primary)', accent: 'var(--brand-soft)' },
  { fill: 'var(--accent-amber-soft)', stroke: 'var(--accent-amber)', accent: 'var(--brand-primary)' },
];

const TOSS_DURATION_MS: Record<ArcadeDifficulty, number> = {
  easy: 4500,
  medium: 3200,
  hard: 2400,
};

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
  // Four balanced quadrants on the woven mat so buttons never overlap on 390px mobile
  const anchors = [
    { x: 24, y: 26 },
    { x: 74, y: 24 },
    { x: 28, y: 76 },
    { x: 72, y: 74 },
  ];
  return anchors.map((anchor, idx) => {
    const palette = GROUND_STONE_PALETTES[idx % GROUND_STONE_PALETTES.length]!;
    return {
      id: idx,
      fill: palette.fill,
      stroke: palette.stroke,
      accent: palette.accent,
      xPct: anchor.x + Math.round((rng() - 0.5) * 10),
      yPct: anchor.y + Math.round((rng() - 0.5) * 8),
      rotateDeg: Math.round((rng() - 0.5) * 28),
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
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden="true"
      className="shrink-0"
    >
      {/* Triangular traditional sewn cloth pouch (buah) */}
      <path
        d="M32 7 L56 50 Q58 55 52 56 L12 56 Q6 55 8 50 Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Traditional stitched seam lines */}
      <path
        d="M32 10 L32 54"
        stroke={accent}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeDasharray="3 4"
        opacity="0.8"
      />
      <path
        d="M19 36 L45 36"
        stroke={accent}
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="3 4"
        opacity="0.7"
      />
      {/* Central diamond motif */}
      <polygon
        points="32,26 39,36 32,46 25,36"
        fill={accent}
        opacity={isMother ? '0.95' : '0.8'}
      />
      {isMother && (
        <circle cx="32" cy="36" r="3.5" fill={stroke} />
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
  const [airProgress, setAirProgress] = useState(0); // 0 -> 1
  const [score, setScore] = useState(0);
  const [cleanCatches, setCleanCatches] = useState(0);
  const [misses, setMisses] = useState(0);
  const [feedback, setFeedback] = useState<BilingualText>({
    bm: 'Tekan Lambung Buah Ibu atau kekunci Space untuk bermula!',
    en: 'Tap Toss Mother Stone or press Space to begin!',
  });

  const rafRef = useRef<number | null>(null);
  const tossStartRef = useRef<number>(0);
  const timersRef = useRef<number[]>([]);
  const completedRef = useRef(false);
  const mountedRef = useRef(true);
  const phaseRef = useRef<RoundPhase>('ready');
  const onScoreChangeRef = useRef(onScoreChange);

  useEffect(() => {
    onScoreChangeRef.current = onScoreChange;
  }, [onScoreChange]);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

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
    setStageIndex(0);
    setGroupStep(0);
    setPhase('ready');
    setCollectedIds([]);
    setPickedThisToss([]);
    setAirProgress(0);
    setScore(0);
    setCleanCatches(0);
    setMisses(0);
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

  const completeCatch = useCallback(
    (selectedIds: number[]) => {
      stopRaf();
      clearTimers();

      const nextCollected = [...collectedIds, ...selectedIds];
      const nextGroupStep = groupStep + 1;
      const isStageDone = nextGroupStep >= stage.groups.length;
      const roundPts = stage.isBonusCatch ? 35 : 20;
      const speedBonus = !calmMode && airProgress < 0.72 ? 10 : 5;
      const earned = roundPts + speedBonus;
      const nextScore = score + earned;

      playCorrectChime(soundEnabled);
      setCollectedIds(nextCollected);
      setPickedThisToss([]);
      setAirProgress(0);
      setScore(nextScore);
      setCleanCatches((c) => c + 1);
      onScoreChange(nextScore, `${stage.stageNumber}/5`);

      if (!isStageDone) {
        setGroupStep(nextGroupStep);
        setPhase('caught');
        const nextReq = stage.groups[nextGroupStep] ?? 1;
        setFeedback({
          bm: `Tangkap tepat! +${earned} mata. Seterusnya kutip ${nextReq} batu.`,
          en: `Clean catch! +${earned} pts. Next pick ${nextReq} stone${nextReq > 1 ? 's' : ''}.`,
        });
        schedule(() => {
          setPhase('ready');
        }, 700);
        return;
      }

      // Stage completed!
      setGroupStep(stage.groups.length);
      if (stageIndex < BATU_SEREMBAN_STAGES.length - 1) {
        setPhase('stageClear');
        setFeedback({
          bm: `${stage.title.bm} selesai! Ikatan nombor: ${stage.equation}`,
          en: `${stage.title.en} cleared! Number bond: ${stage.equation}`,
        });
        schedule(() => {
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
        setFeedback({
          bm: 'Tahniah! Semua 5 peringkat Batu Seremban selesai!',
          en: 'Hooray! All 5 Batu Seremban stages cleared!',
        });
        if (!completedRef.current) {
          completedRef.current = true;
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
                label: { bm: 'Tangkap Tepat', en: 'Clean Catches' },
                value: String(cleanCatches + 1),
              },
              {
                label: { bm: 'Mod Tenang', en: 'Calm Mode' },
                value: calmMode
                  ? lang === 'bm'
                    ? 'Ya'
                    : 'On'
                  : lang === 'bm'
                    ? 'Tidak'
                    : 'Off',
              },
            ],
          });
        }
      }
    },
    [
      airProgress,
      calmMode,
      cleanCatches,
      clearTimers,
      collectedIds,
      groupStep,
      lang,
      misses,
      onComplete,
      onScoreChange,
      schedule,
      score,
      soundEnabled,
      stage,
      stageIndex,
      stopRaf,
    ]
  );

  const handleMiss = useCallback(() => {
    stopRaf();
    clearTimers();
    playGentleNudge(soundEnabled);
    setMisses((m) => m + 1);
    setPickedThisToss([]);
    setAirProgress(0);
    setPhase('missed');
    setFeedback({
      bm: 'Buah ibu jatuh dahulu! Jangan risau, cuba lambung semula.',
      en: 'The mother stone landed first! No worries, toss again.',
    });
    schedule(() => {
      setPhase('ready');
    }, 900);
  }, [clearTimers, schedule, soundEnabled, stopRaf]);

  const startToss = useCallback(() => {
    if (phaseRef.current !== 'ready') return;
    stopRaf();
    clearTimers();
    playPopSound(soundEnabled);
    setPickedThisToss([]);
    setAirProgress(0.02);
    setPhase('airborne');
    setFeedback({
      bm: `Kutip ${requiredCount} batu sekarang, kemudian tangkap buah ibu!`,
      en: `Pick ${requiredCount} stone${requiredCount > 1 ? 's' : ''} now, then catch the mother stone!`,
    });

    if (calmMode) {
      // Gentle resting arc at peak height in untimed calm mode
      setAirProgress(0.48);
      return;
    }

    const duration = TOSS_DURATION_MS[difficulty];
    tossStartRef.current = performance.now();

    const tick = (now: number) => {
      if (!mountedRef.current) return;
      const elapsed = now - tossStartRef.current;
      const p = Math.min(1, elapsed / duration);
      setAirProgress(p);

      if (p >= 1) {
        rafRef.current = null;
        if (phaseRef.current === 'airborne') {
          handleMiss();
        }
        return;
      }
      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
  }, [calmMode, clearTimers, difficulty, handleMiss, requiredCount, soundEnabled, stopRaf]);

  const handleCatchClick = useCallback(() => {
    if (phaseRef.current === 'catchReady' && pickedThisToss.length === requiredCount) {
      completeCatch(pickedThisToss);
    }
  }, [completeCatch, pickedThisToss, requiredCount]);

  // Cancel active RAF if user turns on Calm Mode mid-toss
  useEffect(() => {
    if (calmMode && phase === 'airborne') {
      stopRaf();
      setAirProgress(0.48);
    }
  }, [calmMode, phase, stopRaf]);

  // Spacebar shortcut for Toss / Catch
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'Space') return;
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

  const handlePickStone = (stoneId: number) => {
    if (phaseRef.current !== 'airborne') return;
    if (collectedIds.includes(stoneId) || pickedThisToss.includes(stoneId)) return;

    const nextPicked = [...pickedThisToss, stoneId];
    playPopSound(soundEnabled);
    setPickedThisToss(nextPicked);

    if (nextPicked.length === requiredCount) {
      phaseRef.current = 'catchReady';
      stopRaf();
      setPhase('catchReady');
      setFeedback({
        bm: 'Cukup! Tekan Tangkap sekarang!',
        en: 'Exact group! Tap Catch now!',
      });
      // Auto-catch cleanly after a short beat so learners are never penalized after picking right
      schedule(() => {
        if (phaseRef.current === 'catchReady') {
          completeCatch(nextPicked);
        }
      }, calmMode ? 850 : 650);
    }
  };

  // Parabolic arc height using ONLY GPU transform: translateY(...)
  const arcLiftPx = useMemo(() => {
    if (phase === 'ready' || phase === 'caught' || phase === 'missed' || phase === 'stageClear' || phase === 'allClear') {
      return 0;
    }
    const normalized = Math.sin(Math.min(1, Math.max(0, airProgress)) * Math.PI);
    return Math.round(normalized * 92);
  }, [airProgress, phase]);

  const remainingPct = Math.max(0, Math.round((1 - airProgress) * 100));
  const completedGroups = stage.groups.slice(0, groupStep);
  const completedSum = completedGroups.reduce((acc, n) => acc + n, 0);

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
          <button
            type="button"
            aria-pressed={calmMode}
            onClick={() => setCalmMode((c) => !c)}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-bold transition-transform active:scale-95 ${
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
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-2 text-xs font-bold text-[var(--text-primary)] transition-transform active:scale-95 hover:border-[var(--brand-primary)]"
          >
            <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{lang === 'bm' ? 'Ulang' : 'Reset'}</span>
          </button>
        </div>
      </div>

      {/* Live Number Bond (Ikatan Nombor) Card */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 shadow-[var(--shadow-sm)]">
        <div className="flex min-w-0 items-center gap-2.5">
          <PlayerAvatar
            avatarId={avatarId}
            size={36}
            mood={phase === 'stageClear' || phase === 'allClear' || phase === 'caught' ? 'cheer' : 'think'}
          />
          <div className="min-w-0">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              {lang === 'bm' ? 'Ikatan Nombor' : 'Number Bond'}
            </div>
            <div className="font-display text-lg font-extrabold tabular-nums text-[var(--text-primary)]">
              {formatLiveEquation(stage, groupStep)}
            </div>
          </div>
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

      {/* Interactive Woven Dot Playmat */}
      <section
        aria-label={lang === 'bm' ? 'Tikar Batu Seremban' : 'Batu Seremban Playmat'}
        className="relative overflow-hidden rounded-[28px] border-2 border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 shadow-[var(--shadow-md)] sm:p-5"
      >
        {/* Instruction + Feedback Bar */}
        <div
          role="status"
          aria-live="polite"
          className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)]"
        >
          <span className="flex min-w-0 items-center gap-1.5">
            {phase === 'allClear' ? (
              <Trophy aria-hidden="true" className="h-4 w-4 shrink-0 text-[var(--accent-amber)]" />
            ) : (
              <Sparkles aria-hidden="true" className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" />
            )}
            <span className="min-w-0 break-words">{pickText(feedback, lang)}</span>
          </span>
          {!calmMode && (phase === 'airborne' || phase === 'catchReady') && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--accent-amber-soft)] px-2 py-0.5 font-bold tabular-nums text-[var(--accent-amber)]">
              <Clock aria-hidden="true" className="h-3 w-3" />
              {remainingPct}%
            </span>
          )}
        </div>

        {/* Woven Dot Playmat Canvas */}
        <div
          className="relative h-[280px] w-full overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] sm:h-[310px]"
          style={{
            backgroundImage: 'radial-gradient(var(--border-subtle) 1.5px, transparent 1.5px)',
            backgroundSize: '18px 18px',
          }}
        >
          {/* Sky Zone for Mother Stone (Buah Ibu) */}
          <div className="pointer-events-none absolute inset-x-0 top-3 flex justify-center">
            <div
              className="flex flex-col items-center transition-opacity duration-200"
              style={{
                transform: `translateY(${100 - arcLiftPx}px)`,
              }}
            >
              <ClothPouchSvg
                fill="var(--accent-amber)"
                stroke="var(--text-primary)"
                accent="var(--accent-amber-soft)"
                size={phase === 'airborne' || phase === 'catchReady' ? 60 : 52}
                isMother
              />
              <span className="mt-0.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 text-[10px] font-bold text-[var(--accent-amber)] shadow-[var(--shadow-sm)]">
                {lang === 'bm' ? 'Buah Ibu' : 'Mother'}
              </span>
            </div>
          </div>

          {/* Ground Zone Stones (4 playable pouches) */}
          <div className="absolute inset-x-0 bottom-0 h-[175px]">
            {stones.map((stone) => {
              const isCollected = collectedIds.includes(stone.id);
              const isPicked = pickedThisToss.includes(stone.id);
              const canPick = phase === 'airborne' && !isCollected && !isPicked;

              return (
                <button
                  key={stone.id}
                  type="button"
                  disabled={!canPick}
                  onClick={() => handlePickStone(stone.id)}
                  aria-label={
                    lang === 'bm'
                      ? `Batu ${stone.id + 1}${isCollected ? ' (sudah dikutip)' : isPicked ? ' (dipilih)' : ''}`
                      : `Stone ${stone.id + 1}${isCollected ? ' (collected)' : isPicked ? ' (selected)' : ''}`
                  }
                  style={{
                    left: `${stone.xPct}%`,
                    top: `${stone.yPct}%`,
                    transform: `translate(-50%, -50%) rotate(${isPicked ? 0 : stone.rotateDeg}deg) scale(${isPicked ? 1.15 : 1})`,
                  }}
                  className={`absolute flex flex-col items-center justify-center rounded-2xl p-1 transition-transform ${
                    isCollected
                      ? 'pointer-events-none opacity-20'
                      : isPicked
                        ? 'opacity-90 ring-2 ring-[var(--brand-primary)] ring-offset-2 ring-offset-[var(--bg-surface)]'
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

        {/* Gentle Timer Bar (only when not calm mode) */}
        {!calmMode && (phase === 'airborne' || phase === 'catchReady') && (
          <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-surface)]">
            <div
              className="h-full origin-left bg-[var(--accent-amber)] transition-transform duration-75"
              style={{ transform: `scaleX(${Math.max(0, 1 - airProgress)})` }}
            />
          </div>
        )}

        {/* Primary Action Button */}
        <div className="mt-3 flex justify-center">
          {phase === 'ready' && (
            <button
              type="button"
              onClick={startToss}
              className="inline-flex w-full max-w-xs items-center justify-center gap-2 rounded-2xl border-2 border-[var(--brand-strong)] bg-[var(--brand-primary)] px-5 py-3 font-display text-sm font-extrabold text-[var(--bg-surface)] shadow-[var(--shadow-sm)] transition-transform hover:scale-[1.02] active:scale-95 sm:text-base"
            >
              <Hand aria-hidden="true" className="h-5 w-5" />
              <span>
                {lang === 'bm' ? 'Lambung Buah Ibu' : 'Toss Mother Stone'}
              </span>
            </button>
          )}

          {phase === 'catchReady' && (
            <button
              type="button"
              onClick={handleCatchClick}
              className="inline-flex w-full max-w-xs items-center justify-center gap-2 rounded-2xl border-2 border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] px-5 py-3 font-display text-sm font-extrabold text-[var(--accent-amber)] shadow-[var(--shadow-md)] transition-transform hover:scale-[1.03] active:scale-95 sm:text-base"
            >
              <Hand aria-hidden="true" className="h-5 w-5" />
              <span>{lang === 'bm' ? 'Tangkap!' : 'Catch!'}</span>
            </button>
          )}

          {phase === 'airborne' && (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-center text-xs font-bold text-[var(--text-primary)]">
              {lang === 'bm'
                ? `Ketik ${requiredCount - pickedThisToss.length} batu lagi di atas tikar!`
                : `Tap ${requiredCount - pickedThisToss.length} more stone${requiredCount - pickedThisToss.length === 1 ? '' : 's'} on the mat!`}
            </div>
          )}

          {(phase === 'caught' || phase === 'missed' || phase === 'stageClear') && (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-center text-xs font-bold text-[var(--brand-strong)]">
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
      </section>

      {/* Stage Guide */}
      <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
        {pickText(stage.instruction, lang)}
      </p>
    </div>
  );
}
