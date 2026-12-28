import {
  ArrowRight,
  CheckCircle2,
  Flame,
  Lightbulb,
  Scissors,
  Shield,
  Skull,
  Sparkles,
  Timer,
  XCircle,
  Zap,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  generateKilatBossWave,
  generateKilatQuestion,
  type KilatQuestion,
} from '../../../data/logicGamesEngine';
import type { ArcadeStageFxHandle } from '../../../games/shared/arcadeCanvasEngine';
import { pickText } from '../../../i18n/ui';
import { balancedCorrectPositions, shuffleMcqOptions } from '../../../utils/answerShuffle';
import type {
  ArcadeDifficulty,
  AvatarId,
  BilingualText,
  Lang,
} from '../../../types/math';
import {
  playBossHit,
  playBossTelegraph,
  playComboChime,
  playFeverIgnite,
  playGentleNudge,
  playPopSound,
  playShieldBlock,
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

type KilatMode = 'calm' | 'blitz' | 'boss';

const CALM_TOTAL = 10;
const BLITZ_SECONDS = 60;
const CALM_BOSS_HP = 3;

const CATEGORY_LABELS: Record<KilatQuestion['category'], BilingualText> = {
  add: { bm: 'Tambah', en: 'Addition' },
  sub: { bm: 'Tolak', en: 'Subtraction' },
  mul: { bm: 'Sifir Darab', en: 'Multiplication' },
  div: { bm: 'Bahagi Tepat', en: 'Division' },
  bodmas: { bm: 'KUDABATAK', en: 'BODMAS' },
  percent: { bm: 'Peratus', en: 'Percentage' },
  square: { bm: 'Kuasa Dua', en: 'Square' },
};

const STRATEGY_HINTS: Record<KilatQuestion['category'], BilingualText> = {
  add: {
    bm: 'Strategi: Buat 10 dahulu, kemudian tambah baki nombor.',
    en: 'Strategy: Make 10 first, then add the leftover amount.',
  },
  sub: {
    bm: 'Strategi: Buat 10 dahulu atau kira naik dari nombor kecil ke nombor besar.',
    en: 'Strategy: Make 10 first or count up from the smaller number.',
  },
  mul: {
    bm: 'Strategi: Pecah sifir kepada 5× + baki (cth: 7×6 = 5×6 + 2×6).',
    en: 'Strategy: Split the times table into 5× + the rest (e.g. 7×6 = 5×6 + 2×6).',
  },
  div: {
    bm: 'Strategi: Fikir sifir terbalik — apakah nombor × pembahagi memberi nilai ini?',
    en: 'Strategy: Think multiplication in reverse — what × divisor equals this?',
  },
  bodmas: {
    bm: 'Strategi: Selesaikan Darab/Bahagi dahulu sebelum Tambah/Tolak.',
    en: 'Strategy: Solve Multiply/Divide first before Add/Subtract.',
  },
  percent: {
    bm: 'Strategi: Cari 10% dahulu (bahagi 10), kemudian darab mengikut peratus.',
    en: 'Strategy: Find 10% first (divide by 10), then scale up.',
  },
  square: {
    bm: 'Strategi: Kuasa dua bermaksud darab nombor dengan dirinya sendiri.',
    en: 'Strategy: Squaring means multiplying the number by itself.',
  },
};

function getMultiplier(streak: number): number {
  if (streak >= 6) return 4;
  if (streak >= 4) return 3;
  if (streak >= 2) return 2;
  return 1;
}

function getFeverLabel(mult: number, lang: Lang): string {
  if (mult >= 4) return 'x4 KILAT!';
  if (mult === 3) return lang === 'bm' ? 'x3 BARA!' : 'x3 BLAZE!';
  if (mult === 2) return 'x2';
  return 'x1';
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function KilatSifirGame({
  difficulty,
  seed,
  soundEnabled,
  avatarId,
  lang,
  onScoreChange,
  onComplete,
}: ArcadeGameProps) {
  const [mode, setMode] = useState<KilatMode>('calm');
  const [qIndex, setQIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [timeLeft, setTimeLeft] = useState(BLITZ_SECONDS);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [disabledWrongIdxs, setDisabledWrongIdxs] = useState<number[]>([]);
  const [feedbackState, setFeedbackState] = useState<
    'idle' | 'correct' | 'retry' | 'wrong'
  >('idle');
  const [finished, setFinished] = useState(false);

  // Power-ups (1-use per run)
  const [fiftyUsed, setFiftyUsed] = useState(false);
  const [shieldUsed, setShieldUsed] = useState(false);
  const [shieldActive, setShieldActive] = useState(false);
  const [hintUsed, setHintUsed] = useState(false);
  const [showStrategyTip, setShowStrategyTip] = useState(false);
  const [shieldSavedNotice, setShieldSavedNotice] = useState(false);

  // Boss Rush / Wave state
  const [bossHp, setBossHp] = useState(CALM_BOSS_HP);
  const [bossChargeLeft, setBossChargeLeft] = useState(14);
  const [bossHitPulse, setBossHitPulse] = useState(false);
  const [bossStrikePulse, setBossStrikePulse] = useState(false);

  const fxRef = useRef<ArcadeStageFxHandle | null>(null);
  const advanceTimerRef = useRef<number | null>(null);
  const pulseTimerRef = useRef<number | null>(null);
  const shieldNoticeTimerRef = useRef<number | null>(null);
  const completedRef = useRef(false);
  const advancingRef = useRef(false);
  const endsAtRef = useRef<number>(0);
  const bossChargeEndsAtRef = useRef<number>(0);
  const lastTelegraphWarnRef = useRef<boolean>(false);
  const statsRef = useRef({
    score: 0,
    correctCount: 0,
    answeredCount: 0,
    bestStreak: 0,
    bossHp: CALM_BOSS_HP,
  });

  const bossProfile = useMemo(
    () => generateKilatBossWave(difficulty, seed),
    [difficulty, seed]
  );

  const activeBossMaxHp = mode === 'boss' ? bossProfile.bossHp : CALM_BOSS_HP;
  const totalCalmOrBoss =
    mode === 'boss' ? bossProfile.questions.length : CALM_TOTAL;

  // Wave derivation for Calm & Boss Rush
  const waveNumber: 1 | 2 | 3 =
    mode === 'boss'
      ? qIndex < 2
        ? 1
        : qIndex < 4
          ? 2
          : 3
      : mode === 'calm'
        ? answeredCount < 3
          ? 1
          : answeredCount < 7
            ? 2
            : 3
        : 1;

  const isBossWave = (mode === 'boss' || mode === 'calm') && waveNumber === 3;
  const bossTelegraph =
    !finished &&
    (bossStrikePulse || (mode === 'boss' && isBossWave && bossChargeLeft <= 4));

  useEffect(() => {
    statsRef.current = {
      score,
      correctCount,
      answeredCount,
      bestStreak,
      bossHp,
    };
  }, [score, correctCount, answeredCount, bestStreak, bossHp]);

  const clearAdvanceTimer = useCallback(() => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  }, []);

  const clearPulseTimers = useCallback(() => {
    if (pulseTimerRef.current !== null) {
      window.clearTimeout(pulseTimerRef.current);
      pulseTimerRef.current = null;
    }
    if (shieldNoticeTimerRef.current !== null) {
      window.clearTimeout(shieldNoticeTimerRef.current);
      shieldNoticeTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearAdvanceTimer();
      clearPulseTimers();
    };
  }, [clearAdvanceTimer, clearPulseTimers]);

  const resetSession = useCallback(
    (nextMode: KilatMode) => {
      clearAdvanceTimer();
      clearPulseTimers();
      completedRef.current = false;
      advancingRef.current = false;
      lastTelegraphWarnRef.current = false;
      endsAtRef.current =
        nextMode === 'blitz' ? Date.now() + BLITZ_SECONDS * 1000 : 0;
      bossChargeEndsAtRef.current = 0;

      const initBossHp =
        nextMode === 'boss' ? bossProfile.bossHp : CALM_BOSS_HP;
      setMode(nextMode);
      setQIndex(0);
      setScore(0);
      setStreak(0);
      setBestStreak(0);
      setCorrectCount(0);
      setAnsweredCount(0);
      setTimeLeft(BLITZ_SECONDS);
      setSelectedIdx(null);
      setDisabledWrongIdxs([]);
      setFeedbackState('idle');
      setFinished(false);
      setFiftyUsed(false);
      setShieldUsed(false);
      setShieldActive(false);
      setHintUsed(false);
      setShowStrategyTip(false);
      setShieldSavedNotice(false);
      setBossHp(initBossHp);
      setBossChargeLeft(bossProfile.chargeSeconds);
      setBossHitPulse(false);
      setBossStrikePulse(false);
      statsRef.current = {
        score: 0,
        correctCount: 0,
        answeredCount: 0,
        bestStreak: 0,
        bossHp: initBossHp,
      };
    },
    [bossProfile.bossHp, bossProfile.chargeSeconds, clearAdvanceTimer, clearPulseTimers]
  );

  // Reset when difficulty or replay seed changes
  useEffect(() => {
    resetSession(mode);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [difficulty, seed]);

  const currentQuestion: KilatQuestion = useMemo(() => {
    if (mode === 'boss') {
      const idx = Math.min(qIndex, bossProfile.questions.length - 1);
      return bossProfile.questions[idx]!;
    }
    const generated = generateKilatQuestion(difficulty, seed, qIndex);
    const positions = balancedCorrectPositions(
      Array(64).fill(generated.options.length),
      `kilat-blitz:${difficulty}:${seed}`,
    );
    return shuffleMcqOptions(generated, `kilat-blitz:${difficulty}:${seed}`, positions[qIndex % positions.length]);
  }, [mode, qIndex, bossProfile.questions, difficulty, seed]);

  const finishGame = useCallback(
    (overrideStats?: {
      score: number;
      correctCount: number;
      answeredCount: number;
      bestStreak: number;
      bossHp: number;
    }) => {
      if (completedRef.current) return;
      completedRef.current = true;
      clearAdvanceTimer();
      clearPulseTimers();
      setFinished(true);
      playStageVictory(soundEnabled);

      const finalStats = overrideStats ?? statsRef.current;
      const accuracy =
        finalStats.answeredCount > 0
          ? Math.round(
              (finalStats.correctCount / finalStats.answeredCount) * 100
            )
          : 0;

      const bossDefeated = finalStats.bossHp <= 0;
      const stars: 1 | 2 | 3 =
        mode === 'blitz'
          ? finalStats.correctCount >= 12
            ? 3
            : finalStats.correctCount >= 6
              ? 2
              : 1
          : mode === 'boss'
            ? bossDefeated && accuracy >= 80
              ? 3
              : bossDefeated || finalStats.correctCount >= 5
                ? 2
                : 1
            : accuracy >= 90
              ? 3
              : accuracy >= 60
                ? 2
                : 1;

      if (!prefersReducedMotion()) {
        fxRef.current?.shockwave(0.5, 0.35, '#f59e0b');
        fxRef.current?.burst(0.5, 0.35, '#fbbf24', 24, 'confetti');
      }

      onComplete({
        score: finalStats.score + (mode === 'boss' && bossDefeated ? 50 : 0),
        stars,
        subtitle:
          mode === 'blitz'
            ? {
                bm: `Pecutan 60 saat tamat! ${finalStats.correctCount} jawapan tepat.`,
                en: `60-second blitz done! ${finalStats.correctCount} correct answers.`,
              }
            : mode === 'boss'
              ? bossDefeated
                ? {
                    bm: `${bossProfile.bossName.bm} berjaya ditewaskan! Menara Petir ditakluk!`,
                    en: `${bossProfile.bossName.en} defeated! Lightning Tower conquered!`,
                  }
                : {
                    bm: `Pertarungan tamat! Baki HP Boss: ${Math.max(0, finalStats.bossHp)}. Cuba sekali lagi!`,
                    en: `Battle ended! Boss HP left: ${Math.max(0, finalStats.bossHp)}. Try again!`,
                  }
              : {
                  bm: `Mod Tenang selesai dengan ketepatan ${accuracy}%.`,
                  en: `Calm sprint finished at ${accuracy}% accuracy.`,
                },
        stats: [
          {
            label: { bm: 'Tepat', en: 'Correct' },
            value:
              mode === 'blitz'
                ? `${finalStats.correctCount}`
                : `${finalStats.correctCount}/${finalStats.answeredCount}`,
          },
          {
            label: { bm: 'Ketepatan', en: 'Accuracy' },
            value: `${accuracy}%`,
          },
          {
            label: { bm: 'Kombo Terbaik', en: 'Best Streak' },
            value: `${finalStats.bestStreak}×`,
          },
        ],
      });
    },
    [bossProfile.bossName, clearAdvanceTimer, clearPulseTimers, mode, onComplete, soundEnabled]
  );

  // Blitz countdown timer (deadline-based)
  useEffect(() => {
    if (mode !== 'blitz' || finished) return;
    if (endsAtRef.current === 0) {
      endsAtRef.current = Date.now() + timeLeft * 1000;
    }
    const tick = () => {
      const rem = Math.max(0, Math.ceil((endsAtRef.current - Date.now()) / 1000));
      setTimeLeft(rem);
      if (rem <= 0) {
        window.clearInterval(id);
      }
    };
    const id = window.setInterval(tick, 250);
    tick();
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, finished]);

  useEffect(() => {
    if (mode === 'blitz' && timeLeft === 0 && !finished) {
      finishGame();
    }
  }, [mode, timeLeft, finished, finishGame]);

  // Boss Rush charge countdown during Boss Wave (deadline-based)
  useEffect(() => {
    if (mode !== 'boss' || !isBossWave || finished) return;
    bossChargeEndsAtRef.current = Date.now() + bossProfile.chargeSeconds * 1000;
    lastTelegraphWarnRef.current = false;
    setBossChargeLeft(bossProfile.chargeSeconds);

    const id = window.setInterval(() => {
      const rem = Math.max(
        0,
        Math.ceil((bossChargeEndsAtRef.current - Date.now()) / 1000)
      );
      setBossChargeLeft(rem);
      if (rem <= 4 && rem > 0 && !lastTelegraphWarnRef.current) {
        lastTelegraphWarnRef.current = true;
        playBossTelegraph(soundEnabled);
      }
      if (rem <= 0) {
        // Boss discharges lightning warning — resets charge timer & triggers telegraph pulse
        bossChargeEndsAtRef.current = Date.now() + bossProfile.chargeSeconds * 1000;
        lastTelegraphWarnRef.current = false;
        setBossChargeLeft(bossProfile.chargeSeconds);
        setBossStrikePulse(true);
        if (!prefersReducedMotion()) {
          fxRef.current?.shake(0.3);
          fxRef.current?.shockwave(0.5, 0.25, '#ef4444');
        }
        playBossTelegraph(soundEnabled);
        if (pulseTimerRef.current !== null) {
          window.clearTimeout(pulseTimerRef.current);
        }
        pulseTimerRef.current = window.setTimeout(() => {
          setBossStrikePulse(false);
        }, 700);
        if (shieldActive) {
          setShieldActive(false);
          setShieldSavedNotice(true);
          playShieldBlock(soundEnabled);
          fxRef.current?.floatText(
            0.5,
            0.42,
            lang === 'bm' ? 'Perisai Tahan!' : 'Shield Block!',
            '#0ea5e9'
          );
          if (shieldNoticeTimerRef.current !== null) {
            window.clearTimeout(shieldNoticeTimerRef.current);
          }
          shieldNoticeTimerRef.current = window.setTimeout(() => {
            setShieldSavedNotice(false);
          }, 1400);
        } else {
          setStreak(0);
        }
      }
    }, 250);

    return () => window.clearInterval(id);
  }, [
    mode,
    isBossWave,
    finished,
    qIndex,
    bossProfile.chargeSeconds,
    soundEnabled,
    shieldActive,
    lang,
  ]);

  // Report HUD score & round label
  useEffect(() => {
    const label =
      mode === 'blitz'
        ? `${timeLeft}s`
        : mode === 'boss'
          ? isBossWave
            ? `HP ${bossHp}/${activeBossMaxHp}`
            : `W${waveNumber} ${qIndex + 1}/${totalCalmOrBoss}`
          : `${Math.min(qIndex + 1, CALM_TOTAL)}/${CALM_TOTAL}`;
    onScoreChange(score, label);
  }, [
    score,
    mode,
    qIndex,
    timeLeft,
    isBossWave,
    bossHp,
    activeBossMaxHp,
    waveNumber,
    totalCalmOrBoss,
    onScoreChange,
  ]);

  const handleNextCalm = useCallback(() => {
    clearAdvanceTimer();
    advancingRef.current = false;
    if (mode === 'calm' && statsRef.current.answeredCount >= CALM_TOTAL) {
      finishGame(statsRef.current);
      return;
    }
    setSelectedIdx(null);
    setDisabledWrongIdxs([]);
    setFeedbackState('idle');
    setShowStrategyTip(false);
    setQIndex((prev) => prev + 1);
  }, [clearAdvanceTimer, finishGame, mode]);

  const handleUseFifty = useCallback(() => {
    if (
      finished ||
      fiftyUsed ||
      feedbackState === 'correct' ||
      feedbackState === 'wrong'
    ) {
      return;
    }
    const wrongIndices = currentQuestion.options
      .map((_, i) => i)
      .filter(
        (i) =>
          i !== currentQuestion.correctIndex && !disabledWrongIdxs.includes(i)
      );
    const toDisable = wrongIndices.slice(0, Math.min(2, Math.max(0, wrongIndices.length - 0)));
    if (toDisable.length === 0) return;
    setFiftyUsed(true);
    setDisabledWrongIdxs((prev) => Array.from(new Set([...prev, ...toDisable])));
    playPopSound(soundEnabled);
    fxRef.current?.burst(0.5, 0.7, '#38bdf8', 10, 'spark');
    fxRef.current?.floatText(0.5, 0.62, '50:50!', '#0284c7');
  }, [
    finished,
    fiftyUsed,
    feedbackState,
    currentQuestion.options,
    currentQuestion.correctIndex,
    disabledWrongIdxs,
    soundEnabled,
  ]);

  const handleUseShield = useCallback(() => {
    if (finished || shieldUsed) return;
    setShieldUsed(true);
    setShieldActive(true);
    playShieldBlock(soundEnabled);
    fxRef.current?.shockwave(0.5, 0.45, '#0ea5e9');
    fxRef.current?.floatText(
      0.5,
      0.38,
      lang === 'bm' ? 'Perisai Aktif!' : 'Shield Up!',
      '#0284c7'
    );
  }, [finished, shieldUsed, soundEnabled, lang]);

  const handleUseHint = useCallback(() => {
    if (finished || hintUsed) return;
    setHintUsed(true);
    setShowStrategyTip(true);
    playPopSound(soundEnabled);
    fxRef.current?.burst(0.5, 0.5, '#f59e0b', 10, 'star');
  }, [finished, hintUsed, soundEnabled]);

  const handleAnswer = useCallback(
    (optionIdx: number) => {
      if (finished || advancingRef.current) return;
      if (feedbackState === 'correct' || feedbackState === 'wrong') return;
      if (disabledWrongIdxs.includes(optionIdx)) return;

      const isRight = optionIdx === currentQuestion.correctIndex;
      setSelectedIdx(optionIdx);

      // Calm Mode: 1st wrong answer disables that option, shows Strategy Tip, allows zero-penalty retry!
      if (mode === 'calm' && !isRight && disabledWrongIdxs.length === 0) {
        setDisabledWrongIdxs([optionIdx]);
        setFeedbackState('retry');
        if (shieldActive) {
          setShieldActive(false);
          setShieldSavedNotice(true);
          playShieldBlock(soundEnabled);
          fxRef.current?.shockwave(0.5, 0.5, '#0ea5e9');
          fxRef.current?.floatText(
            0.5,
            0.42,
            lang === 'bm' ? 'Kombo Diselamatkan!' : 'Combo Saved!',
            '#0284c7'
          );
          if (shieldNoticeTimerRef.current !== null) {
            window.clearTimeout(shieldNoticeTimerRef.current);
          }
          shieldNoticeTimerRef.current = window.setTimeout(() => {
            setShieldSavedNotice(false);
          }, 1500);
        } else {
          setStreak(0);
          playGentleNudge(soundEnabled);
        }
        return;
      }

      setFeedbackState(isRight ? 'correct' : 'wrong');

      const nextAnswered = answeredCount + 1;
      let nextCorrect = correctCount;
      let nextStreak = streak;
      let nextBestStreak = bestStreak;
      let nextScore = score;
      let nextBossHp = bossHp;

      if (isRight) {
        nextCorrect += 1;
        nextStreak += 1;
        nextBestStreak = Math.max(bestStreak, nextStreak);
        const mult = getMultiplier(nextStreak);
        const pts = 10 * mult;
        nextScore += pts;

        const normX = optionIdx % 2 === 0 ? 0.3 : 0.7;
        const normY = optionIdx < 2 ? 0.62 : 0.8;

        if (nextStreak === 3 || nextStreak === 6) {
          playFeverIgnite(soundEnabled);
          if (!prefersReducedMotion()) {
            fxRef.current?.shockwave(0.5, 0.45, '#f59e0b');
            fxRef.current?.burst(0.5, 0.45, '#f59e0b', 18, 'star');
            fxRef.current?.floatText(
              0.5,
              0.3,
              nextStreak >= 6 ? 'x4 KILAT!' : lang === 'bm' ? 'FEVER AKTIF!' : 'FEVER ON!',
              '#d97706'
            );
          }
        } else {
          playComboChime(nextStreak, soundEnabled, normX === 0.3 ? -0.3 : 0.3);
        }

        if (!prefersReducedMotion()) {
          fxRef.current?.burst(normX, normY, '#10b981', 12, 'spark');
          fxRef.current?.floatText(normX, normY - 0.08, `+${pts}`, '#059669');
        }

        // Boss damage during Wave 3
        if (isBossWave && bossHp > 0) {
          nextBossHp = Math.max(0, bossHp - 1);
          setBossHp(nextBossHp);
          setBossHitPulse(true);
          playBossHit(soundEnabled);
          if (!prefersReducedMotion()) {
            fxRef.current?.shockwave(0.5, 0.24, '#f59e0b');
            fxRef.current?.shake(0.28);
            fxRef.current?.floatText(0.5, 0.18, '-1 HP', '#dc2626');
          }
          if (pulseTimerRef.current !== null) {
            window.clearTimeout(pulseTimerRef.current);
          }
          pulseTimerRef.current = window.setTimeout(() => {
            setBossHitPulse(false);
          }, 420);
        }
      } else {
        // Wrong answer
        if (shieldActive) {
          setShieldActive(false);
          setShieldSavedNotice(true);
          playShieldBlock(soundEnabled);
          fxRef.current?.shockwave(0.5, 0.5, '#0ea5e9');
          fxRef.current?.floatText(
            0.5,
            0.4,
            lang === 'bm' ? 'Perisai Tahan Kombo!' : 'Shield Saved Streak!',
            '#0284c7'
          );
          if (shieldNoticeTimerRef.current !== null) {
            window.clearTimeout(shieldNoticeTimerRef.current);
          }
          shieldNoticeTimerRef.current = window.setTimeout(() => {
            setShieldSavedNotice(false);
          }, 1500);
        } else {
          nextStreak = 0;
          if (isBossWave) {
            setBossStrikePulse(true);
            playBossTelegraph(soundEnabled);
            if (!prefersReducedMotion()) {
              fxRef.current?.shake(0.35);
            }
            if (pulseTimerRef.current !== null) {
              window.clearTimeout(pulseTimerRef.current);
            }
            pulseTimerRef.current = window.setTimeout(() => {
              setBossStrikePulse(false);
            }, 600);
          } else {
            playGentleNudge(soundEnabled);
            if (!prefersReducedMotion()) {
              fxRef.current?.shake(0.22);
            }
          }
        }
      }

      setAnsweredCount(nextAnswered);
      setCorrectCount(nextCorrect);
      setStreak(nextStreak);
      setBestStreak(nextBestStreak);
      setScore(nextScore);

      const snapshot = {
        score: nextScore,
        correctCount: nextCorrect,
        answeredCount: nextAnswered,
        bestStreak: nextBestStreak,
        bossHp: nextBossHp,
      };
      statsRef.current = snapshot;

      // Calm Mode: on 2nd wrong attempt, wait for manual Next button
      if (mode === 'calm' && !isRight) {
        return;
      }

      clearAdvanceTimer();
      advancingRef.current = true;
      const delayMs = isRight ? 540 : 1050;
      advanceTimerRef.current = window.setTimeout(() => {
        advanceTimerRef.current = null;
        advancingRef.current = false;
        if (mode === 'calm' && nextAnswered >= CALM_TOTAL) {
          finishGame(snapshot);
          return;
        }
        if (
          mode === 'boss' &&
          (nextBossHp <= 0 || qIndex + 1 >= bossProfile.questions.length)
        ) {
          finishGame(snapshot);
          return;
        }
        setSelectedIdx(null);
        setDisabledWrongIdxs([]);
        setFeedbackState('idle');
        setShowStrategyTip(false);
        setQIndex((prev) => prev + 1);
      }, delayMs);
    },
    [
      finished,
      feedbackState,
      disabledWrongIdxs,
      currentQuestion.correctIndex,
      answeredCount,
      correctCount,
      streak,
      bestStreak,
      score,
      bossHp,
      mode,
      isBossWave,
      shieldActive,
      soundEnabled,
      lang,
      qIndex,
      bossProfile.questions.length,
      clearAdvanceTimer,
      finishGame,
    ]
  );

  // Keyboard shortcuts 1-4 (modifier & focus guarded)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (finished) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.tagName === 'BUTTON' ||
          target.tagName === 'A' ||
          target.getAttribute('role') === 'radio' ||
          target.getAttribute('role') === 'button' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (
        mode === 'calm' &&
        feedbackState === 'wrong' &&
        (e.key === 'Enter' || e.key === ' ')
      ) {
        e.preventDefault();
        handleNextCalm();
        return;
      }
      if (feedbackState !== 'idle' && feedbackState !== 'retry') return;
      if (e.key === '1' || e.key === '2' || e.key === '3' || e.key === '4') {
        e.preventDefault();
        const idx = Number(e.key) - 1;
        if (
          idx >= 0 &&
          idx < currentQuestion.options.length &&
          !disabledWrongIdxs.includes(idx)
        ) {
          handleAnswer(idx);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    finished,
    feedbackState,
    mode,
    disabledWrongIdxs,
    currentQuestion.options.length,
    handleAnswer,
    handleNextCalm,
  ]);

  const multiplier = getMultiplier(streak);
  const progressRatio =
    mode === 'calm'
      ? Math.min(1, answeredCount / CALM_TOTAL)
      : mode === 'boss'
        ? Math.min(1, (qIndex + (feedbackState !== 'idle' ? 1 : 0)) / totalCalmOrBoss)
        : Math.max(0, Math.min(1, timeLeft / BLITZ_SECONDS));

  const feverFillPct = Math.min(100, Math.round((Math.min(streak, 6) / 6) * 100));
  const waveTitle =
    waveNumber === 1
      ? mode === 'boss'
        ? pickText(bossProfile.wave1Label, lang)
        : lang === 'bm'
          ? 'Gelombang 1: Pemanas'
          : 'Wave 1: Warm-Up'
      : waveNumber === 2
        ? mode === 'boss'
          ? pickText(bossProfile.wave2Label, lang)
          : lang === 'bm'
            ? 'Gelombang 2: Ribut Kombo'
            : 'Wave 2: Combo Storm'
        : pickText(bossProfile.bossName, lang);

  return (
    <div className="space-y-4">
      {/* Organic Rounded Living Stage */}
      <div className="relative overflow-hidden rounded-[26px] shadow-[var(--shadow-md)]">
        <LivingStageCanvas
          theme="lightning-dojo"
          fever={streak >= 3}
          danger={bossTelegraph}
          fxRef={fxRef}
        />

        <div className="relative z-10 p-3.5 sm:p-5">
          {/* Mode Selector & Fever Status Row */}
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div
              role="radiogroup"
              aria-label={
                lang === 'bm'
                  ? 'Mod permainan Kilat Sifir'
                  : 'Mental Math Sprint mode'
              }
              className="inline-flex flex-wrap gap-1 rounded-2xl bg-[var(--bg-surface)]/90 p-1 backdrop-blur-sm shadow-[var(--shadow-sm)]"
            >
              <button
                type="button"
                role="radio"
                aria-checked={mode === 'calm'}
                onClick={() => {
                  playPopSound(soundEnabled);
                  resetSession('calm');
                }}
                className={`inline-flex min-h-[44px] items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-bold transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] sm:px-3 ${
                  mode === 'calm'
                    ? 'bg-[var(--brand-primary)] text-[var(--bg-surface)] shadow-[var(--shadow-sm)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                <span>{lang === 'bm' ? 'Tenang' : 'Calm'}</span>
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={mode === 'blitz'}
                onClick={() => {
                  playPopSound(soundEnabled);
                  resetSession('blitz');
                }}
                aria-label={
                  lang === 'bm'
                    ? 'Cabaran Laju 60 saat'
                    : '60s Speed Challenge'
                }
                className={`inline-flex min-h-[44px] items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-bold transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-amber)] sm:px-3 ${
                  mode === 'blitz'
                    ? 'bg-[var(--accent-amber)] text-[var(--bg-surface)] shadow-[var(--shadow-sm)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Timer aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                <span>{lang === 'bm' ? 'Laju 60s' : '60s Blitz'}</span>
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={mode === 'boss'}
                onClick={() => {
                  playPopSound(soundEnabled);
                  resetSession('boss');
                }}
                className={`inline-flex min-h-[44px] items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-bold transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--danger)] sm:px-3 ${
                  mode === 'boss'
                    ? 'bg-[var(--danger)] text-[var(--bg-surface)] shadow-[var(--shadow-sm)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Skull aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                <span>{lang === 'bm' ? 'Menara Boss' : 'Boss Rush'}</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5 text-xs font-extrabold tabular-nums">
              {mode === 'blitz' ? (
                <span
                  className={`inline-flex min-h-[36px] items-center gap-1 rounded-xl px-2.5 py-1 backdrop-blur-sm ${
                    timeLeft <= 10
                      ? 'bg-[var(--danger)] text-[var(--bg-surface)]'
                      : 'bg-[var(--bg-surface)]/92 text-[var(--text-primary)]'
                  }`}
                >
                  <Timer aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>{timeLeft}s</span>
                </span>
              ) : (
                <span className="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-[var(--bg-surface)]/92 px-2.5 py-1 text-[var(--text-primary)] backdrop-blur-sm">
                  {mode === 'boss'
                    ? `${Math.min(qIndex + 1, totalCalmOrBoss)}/${totalCalmOrBoss}`
                    : `${Math.min(answeredCount + 1, CALM_TOTAL)}/${CALM_TOTAL}`}
                </span>
              )}

              <span
                className={`inline-flex min-h-[36px] items-center gap-1 rounded-xl px-2.5 py-1 backdrop-blur-sm transition-transform ${
                  multiplier >= 4
                    ? 'bg-[var(--accent-amber)] text-[var(--bg-surface)] shadow-[0_2px_12px_rgba(245,158,11,0.45)]'
                    : multiplier >= 2
                      ? 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                      : 'bg-[var(--bg-surface)]/92 text-[var(--text-secondary)]'
                }`}
              >
                <Flame aria-hidden="true" className="h-3.5 w-3.5" />
                <span>{getFeverLabel(multiplier, lang)}</span>
              </span>
            </div>
          </div>

          {/* Wave / Boss HP Header & Fever Meter */}
          <div className="mb-3 space-y-2 rounded-2xl bg-[var(--bg-surface)]/88 px-3.5 py-2.5 backdrop-blur-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
              <div className="flex items-center gap-1.5 text-[var(--text-primary)]">
                {isBossWave ? (
                  <Skull
                    aria-hidden="true"
                    className={`h-4 w-4 text-[var(--danger)] ${
                      bossTelegraph ? 'motion-safe:animate-pulse' : ''
                    }`}
                  />
                ) : (
                  <Zap
                    aria-hidden="true"
                    className="h-4 w-4 text-[var(--accent-amber)]"
                  />
                )}
                <span className="truncate">{waveTitle}</span>
              </div>

              {isBossWave ? (
                <div className="flex items-center gap-2 tabular-nums">
                  {mode === 'boss' && (
                    <span
                      className={`rounded-lg px-2 py-0.5 text-[11px] font-extrabold ${
                        bossChargeLeft <= 4
                          ? 'bg-[var(--danger)] text-[var(--bg-surface)] motion-safe:animate-pulse'
                          : 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                      }`}
                    >
                      {lang === 'bm'
                        ? `Cas Petir ${bossChargeLeft}s`
                        : `Zap ${bossChargeLeft}s`}
                    </span>
                  )}
                  <span className="text-[var(--danger)]">
                    HP {bossHp}/{activeBossMaxHp}
                  </span>
                </div>
              ) : (
                <span className="text-[11px] text-[var(--text-secondary)] tabular-nums">
                  {lang === 'bm' ? 'Bara Kombo' : 'Fever'} {feverFillPct}%
                </span>
              )}
            </div>

            {isBossWave ? (
              <div
                className={`h-3 w-full overflow-hidden rounded-full bg-[var(--danger-soft)] ${
                  bossHitPulse ? 'quest-shield-hit' : ''
                }`}
              >
                <div
                  className="h-full w-full origin-left rounded-full bg-[var(--danger)] transition-transform duration-300 ease-out"
                  style={{
                    transform: `scaleX(${Math.max(0, Math.min(1, bossHp / Math.max(1, activeBossMaxHp)))})`,
                  }}
                />
              </div>
            ) : (
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                <div
                  className="h-full w-full origin-left rounded-full transition-transform duration-300 ease-out"
                  style={{
                    transform: `scaleX(${progressRatio})`,
                    backgroundColor:
                      mode === 'blitz' && timeLeft <= 10
                        ? 'var(--danger)'
                        : mode === 'blitz'
                          ? 'var(--accent-amber)'
                          : 'var(--brand-primary)',
                  }}
                />
              </div>
            )}

            {/* Mini Fever Charge Track */}
            <div className="flex items-center gap-2">
              <Sparkles
                aria-hidden="true"
                className={`h-3.5 w-3.5 shrink-0 ${
                  streak >= 3
                    ? 'text-[var(--accent-amber)]'
                    : 'text-[var(--text-secondary)]'
                }`}
              />
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                <div
                  className="h-full w-full origin-left rounded-full transition-transform duration-300 ease-out"
                  style={{
                    transform: `scaleX(${feverFillPct / 100})`,
                    backgroundColor:
                      streak >= 6
                        ? '#f59e0b'
                        : streak >= 3
                          ? '#d97706'
                          : 'var(--brand-primary)',
                  }}
                />
              </div>
              <span className="text-[10px] font-extrabold text-[var(--text-secondary)] tabular-nums">
                {streak >= 6 ? 'MAX' : `${streak}/6`}
              </span>
            </div>
          </div>

          {/* Question Display (clean frosted surface, no boxy nested borders) */}
          <div
            key={currentQuestion.id}
            className={`rounded-[22px] bg-[var(--bg-surface)]/92 p-4 text-center backdrop-blur-sm shadow-[var(--shadow-sm)] sm:p-6 ${
              bossTelegraph ? 'ring-2 ring-[var(--danger)]' : ''
            }`}
          >
            <div className="mb-2 flex flex-wrap items-center justify-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--brand-soft)] px-3 py-1 text-xs font-bold text-[var(--brand-strong)]">
                <Zap
                  aria-hidden="true"
                  className="h-3.5 w-3.5 text-[var(--accent-amber)]"
                />
                {pickText(CATEGORY_LABELS[currentQuestion.category], lang)}
              </span>
              {shieldActive && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--brand-soft)] px-2.5 py-1 text-xs font-extrabold text-[var(--brand-strong)]">
                  <Shield aria-hidden="true" className="h-3.5 w-3.5" />
                  {lang === 'bm' ? 'Perisai Sedia' : 'Shield Ready'}
                </span>
              )}
              {streak >= 2 && (
                <span className="quest-pop inline-flex items-center gap-1 rounded-full bg-[var(--accent-amber-soft)] px-2.5 py-1 text-xs font-extrabold text-[var(--accent-amber)] tabular-nums">
                  {streak} {lang === 'bm' ? 'berturut-turut!' : 'streak!'}
                </span>
              )}
            </div>

            <div className="mb-2 flex items-center justify-center gap-3">
              <PlayerAvatar
                avatarId={avatarId}
                size={46}
                mood={
                  feedbackState === 'correct'
                    ? 'cheer'
                    : feedbackState === 'wrong'
                      ? 'coach'
                      : 'think'
                }
                crowned={streak >= 3}
              />
              <p className="font-display text-3xl font-extrabold tracking-tight text-[var(--text-primary)] tabular-nums sm:text-5xl">
                {currentQuestion.expression}
              </p>
            </div>
            <p className="text-xs font-medium text-[var(--text-secondary)] sm:text-sm">
              {pickText(currentQuestion.prompt, lang)}
            </p>
          </div>

          {/* 3 One-Time Power-Ups Bar */}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              disabled={
                finished ||
                fiftyUsed ||
                feedbackState === 'correct' ||
                feedbackState === 'wrong'
              }
              onClick={handleUseFifty}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[var(--bg-surface)]/92 px-3 py-2 text-xs font-extrabold text-[var(--text-primary)] shadow-[var(--shadow-sm)] backdrop-blur-sm transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] disabled:opacity-45"
            >
              <Scissors aria-hidden="true" className="h-3.5 w-3.5 text-[var(--brand-primary)]" />
              <span>50:50</span>
            </button>

            <button
              type="button"
              disabled={finished || shieldUsed}
              onClick={handleUseShield}
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold shadow-[var(--shadow-sm)] backdrop-blur-sm transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] disabled:opacity-45 ${
                shieldActive
                  ? 'bg-[var(--brand-primary)] text-[var(--bg-surface)]'
                  : 'bg-[var(--bg-surface)]/92 text-[var(--text-primary)]'
              }`}
            >
              <Shield
                aria-hidden="true"
                className={`h-3.5 w-3.5 ${
                  shieldActive
                    ? 'text-[var(--bg-surface)]'
                    : 'text-[var(--brand-primary)]'
                }`}
              />
              <span>{lang === 'bm' ? 'Perisai' : 'Shield'}</span>
            </button>

            <button
              type="button"
              disabled={finished || hintUsed}
              onClick={handleUseHint}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[var(--bg-surface)]/92 px-3 py-2 text-xs font-extrabold text-[var(--text-primary)] shadow-[var(--shadow-sm)] backdrop-blur-sm transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-amber)] disabled:opacity-45"
            >
              <Lightbulb aria-hidden="true" className="h-3.5 w-3.5 text-[var(--accent-amber)]" />
              <span>{lang === 'bm' ? 'Petunjuk Strategi' : 'Strategy Tip'}</span>
            </button>
          </div>

          {showStrategyTip && feedbackState === 'idle' && (
            <div className="quest-pop mt-2.5 flex items-start gap-2 rounded-xl bg-[var(--accent-amber-soft)] px-3.5 py-2 text-xs font-bold text-[var(--text-primary)] shadow-[var(--shadow-sm)]">
              <Lightbulb aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-amber)]" />
              <span>{pickText(STRATEGY_HINTS[currentQuestion.category], lang)}</span>
            </div>
          )}

          {/* 4 Chunky Answer Tiles */}
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:gap-3">
            {currentQuestion.options.map((opt, idx) => {
              const isSelected = selectedIdx === idx;
              const isCorrect = idx === currentQuestion.correctIndex;
              const isDisabledWrong = disabledWrongIdxs.includes(idx);
              const showCorrect =
                (feedbackState === 'correct' || feedbackState === 'wrong') &&
                isCorrect;
              const showWrong =
                (feedbackState === 'wrong' && isSelected && !isCorrect) ||
                isDisabledWrong;
              const tileDisabled =
                finished ||
                isDisabledWrong ||
                feedbackState === 'correct' ||
                feedbackState === 'wrong';

              let bgColor = 'var(--bg-surface)';
              let textColor = 'var(--text-primary)';
              let bottomColor = 'var(--brand-primary)';

              if (showCorrect) {
                bgColor = 'var(--brand-soft)';
                textColor = 'var(--brand-strong)';
                bottomColor = 'var(--brand-strong)';
              } else if (showWrong) {
                bgColor = 'var(--danger-soft)';
                textColor = 'var(--danger)';
                bottomColor = 'var(--danger)';
              }

              return (
                <button
                  key={`${currentQuestion.id}-${idx}`}
                  type="button"
                  disabled={tileDisabled}
                  onClick={() => handleAnswer(idx)}
                  style={{
                    backgroundColor: bgColor,
                    color: textColor,
                    borderBottomColor: bottomColor,
                    boxShadow:
                      'inset 0 1.5px 0 rgba(255,255,255,0.38), 0 4px 12px rgba(15,23,42,0.14)',
                  }}
                  className={`quest-btn-3d relative flex min-h-[68px] min-w-0 items-center justify-center rounded-2xl border-b-[4px] px-4 py-3 font-display text-2xl font-extrabold tabular-nums transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] disabled:cursor-default sm:min-h-[76px] sm:text-3xl ${
                    showWrong ? 'quest-nudge opacity-55 line-through' : ''
                  }`}
                >
                  <span className="absolute top-2 left-2.5 inline-flex h-5 w-5 items-center justify-center rounded-md bg-[var(--bg-subtle)] text-[10px] font-bold text-[var(--text-secondary)]">
                    {idx + 1}
                  </span>
                  <span className="truncate">{opt}</span>
                  {showCorrect && (
                    <CheckCircle2
                      aria-hidden="true"
                      className="absolute right-2.5 h-5 w-5 shrink-0 text-[var(--brand-primary)]"
                    />
                  )}
                  {showWrong && (
                    <XCircle
                      aria-hidden="true"
                      className="absolute right-2.5 h-5 w-5 shrink-0 text-[var(--danger)]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Feedback Line */}
          <div className="mt-3 flex min-h-[48px] flex-col gap-2 rounded-2xl bg-[var(--bg-surface)]/90 px-3.5 py-2.5 text-xs backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between sm:text-sm">
            {shieldSavedNotice && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--brand-soft)] px-2.5 py-1 text-xs font-extrabold text-[var(--brand-strong)]">
                <Shield aria-hidden="true" className="h-3.5 w-3.5" />
                {lang === 'bm' ? 'Perisai Kombo melindungi anda!' : 'Shield saved your combo!'}
              </span>
            )}
            {feedbackState === 'correct' && (
              <p className="quest-pop font-bold text-[var(--brand-strong)]">
                {lang === 'bm'
                  ? `Tepat! +${10 * multiplier} mata (${pickText(currentQuestion.explanation, lang)})`
                  : `Correct! +${10 * multiplier} pts (${pickText(currentQuestion.explanation, lang)})`}
              </p>
            )}
            {feedbackState === 'retry' && (
              <div className="quest-pop flex w-full items-start gap-2 text-[var(--text-primary)]">
                <Lightbulb
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-amber)]"
                />
                <div className="space-y-0.5">
                  <div className="font-extrabold text-[var(--accent-amber)]">
                    {lang === 'bm'
                      ? 'Cuba sekali lagi! Jawapan belum didedahkan.'
                      : 'Try once more! The answer is still hidden.'}
                  </div>
                  <p className="text-xs leading-relaxed">
                    {pickText(STRATEGY_HINTS[currentQuestion.category], lang)}
                  </p>
                </div>
              </div>
            )}
            {feedbackState === 'wrong' && (
              <>
                <p className="quest-pop font-bold text-[var(--danger)]">
                  {lang === 'bm'
                    ? `Penerangan: ${pickText(currentQuestion.explanation, lang)}`
                    : `Explanation: ${pickText(currentQuestion.explanation, lang)}`}
                </p>
                {mode === 'calm' && (
                  <button
                    type="button"
                    onClick={handleNextCalm}
                    className="quest-btn-3d inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-xs font-extrabold text-[var(--bg-surface)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-strong)] sm:text-sm"
                  >
                    <span>
                      {answeredCount >= CALM_TOTAL
                        ? lang === 'bm'
                          ? 'Lihat Keputusan'
                          : 'See Results'
                        : lang === 'bm'
                          ? 'Soalan Seterusnya'
                          : 'Next Question'}
                    </span>
                    <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </button>
                )}
              </>
            )}
            {feedbackState === 'idle' && !shieldSavedNotice && (
              <p className="text-[var(--text-secondary)]">
                {lang === 'bm'
                  ? 'Tip: Tekan kekunci 1–4 untuk jawapan pantas atau guna kuasa bantuan.'
                  : 'Tip: Press keys 1–4 for fast picks or use a one-time power-up.'}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
