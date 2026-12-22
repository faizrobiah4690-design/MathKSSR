import { ArrowRight, CheckCircle2, Flame, Lightbulb, Timer, XCircle, Zap } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { generateKilatQuestion, type KilatQuestion } from '../../../data/logicGamesEngine';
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

type KilatMode = 'calm' | 'blitz';

const CALM_TOTAL = 10;
const BLITZ_SECONDS = 60;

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
  const [feedbackState, setFeedbackState] = useState<'idle' | 'correct' | 'retry' | 'wrong'>('idle');
  const [finished, setFinished] = useState(false);

  const advanceTimerRef = useRef<number | null>(null);
  const completedRef = useRef(false);
  const advancingRef = useRef(false);
  const endsAtRef = useRef<number>(0);
  const statsRef = useRef({ score: 0, correctCount: 0, answeredCount: 0, bestStreak: 0 });

  useEffect(() => {
    statsRef.current = { score, correctCount, answeredCount, bestStreak };
  }, [score, correctCount, answeredCount, bestStreak]);

  const clearAdvanceTimer = useCallback(() => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return clearAdvanceTimer;
  }, [clearAdvanceTimer]);

  const resetSession = useCallback(
    (nextMode: KilatMode) => {
      clearAdvanceTimer();
      completedRef.current = false;
      advancingRef.current = false;
      endsAtRef.current = nextMode === 'blitz' ? Date.now() + BLITZ_SECONDS * 1000 : 0;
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
    },
    [clearAdvanceTimer]
  );

  // Reset when difficulty or replay seed changes
  useEffect(() => {
    resetSession(mode);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [difficulty, seed]);

  const currentQuestion = useMemo(
    () => generateKilatQuestion(difficulty, seed, qIndex),
    [difficulty, seed, qIndex]
  );

  const finishGame = useCallback(
    (overrideStats?: { score: number; correctCount: number; answeredCount: number; bestStreak: number }) => {
      if (completedRef.current) return;
      completedRef.current = true;
      clearAdvanceTimer();
      setFinished(true);
      playStageVictory(soundEnabled);

      const finalStats = overrideStats ?? statsRef.current;
      const accuracy =
        finalStats.answeredCount > 0
          ? Math.round((finalStats.correctCount / finalStats.answeredCount) * 100)
          : 0;

      const stars: 1 | 2 | 3 =
        mode === 'blitz'
          ? finalStats.correctCount >= 12
            ? 3
            : finalStats.correctCount >= 6
              ? 2
              : 1
          : accuracy >= 90
            ? 3
            : accuracy >= 60
              ? 2
              : 1;

      onComplete({
        score: finalStats.score,
        stars,
        subtitle:
          mode === 'blitz'
            ? {
                bm: `Pecutan 60 saat tamat! ${finalStats.correctCount} jawapan tepat.`,
                en: `60-second blitz done! ${finalStats.correctCount} correct answers.`,
              }
            : {
                bm: `Mod Tenang selesai dengan ketepatan ${accuracy}%.`,
                en: `Calm sprint finished at ${accuracy}% accuracy.`,
              },
        stats: [
          {
            label: { bm: 'Tepat', en: 'Correct' },
            value:
              mode === 'calm'
                ? `${finalStats.correctCount}/${CALM_TOTAL}`
                : `${finalStats.correctCount}`,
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
    [clearAdvanceTimer, mode, onComplete, soundEnabled]
  );

  // Blitz countdown timer (deadline-based to avoid interval drift)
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
  }, [mode, finished]);

  useEffect(() => {
    if (mode === 'blitz' && timeLeft === 0 && !finished) {
      finishGame();
    }
  }, [mode, timeLeft, finished, finishGame]);

  // Report HUD score & round label
  useEffect(() => {
    const label =
      mode === 'calm'
        ? `${Math.min(qIndex + 1, CALM_TOTAL)}/${CALM_TOTAL}`
        : `${timeLeft}s`;
    onScoreChange(score, label);
  }, [score, mode, qIndex, timeLeft, onScoreChange]);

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
    setQIndex((prev) => prev + 1);
  }, [clearAdvanceTimer, finishGame, mode]);

  const handleAnswer = useCallback(
    (optionIdx: number) => {
      if (finished || advancingRef.current) return;
      if (feedbackState === 'correct' || feedbackState === 'wrong') return;
      if (disabledWrongIdxs.includes(optionIdx)) return;

      const isRight = optionIdx === currentQuestion.correctIndex;
      setSelectedIdx(optionIdx);

      // Calm Mode: 1st wrong answer disables that option, shows a Strategy Hint, allows 1 retry!
      if (mode === 'calm' && !isRight && disabledWrongIdxs.length === 0) {
        setDisabledWrongIdxs([optionIdx]);
        setFeedbackState('retry');
        setStreak(0);
        playGentleNudge(soundEnabled);
        return;
      }

      setFeedbackState(isRight ? 'correct' : 'wrong');

      const nextAnswered = answeredCount + 1;
      let nextCorrect = correctCount;
      let nextStreak = streak;
      let nextBestStreak = bestStreak;
      let nextScore = score;

      if (isRight) {
        nextCorrect += 1;
        nextStreak += 1;
        nextBestStreak = Math.max(bestStreak, nextStreak);
        const mult = getMultiplier(nextStreak);
        nextScore += 10 * mult;
        playCorrectChime(soundEnabled);
      } else {
        nextStreak = 0;
        playGentleNudge(soundEnabled);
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
      };
      statsRef.current = snapshot;

      // Calm Mode: on 2nd wrong attempt, DO NOT auto-advance — wait for manual Next button!
      if (mode === 'calm' && !isRight) {
        return;
      }

      clearAdvanceTimer();
      advancingRef.current = true;
      const delayMs = isRight ? 520 : 1050;
      advanceTimerRef.current = window.setTimeout(() => {
        advanceTimerRef.current = null;
        advancingRef.current = false;
        if (mode === 'calm' && nextAnswered >= CALM_TOTAL) {
          finishGame(snapshot);
          return;
        }
        setSelectedIdx(null);
        setDisabledWrongIdxs([]);
        setFeedbackState('idle');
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
      mode,
      soundEnabled,
      finishGame,
    ]
  );

  // Keyboard shortcuts 1-4
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (finished) return;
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
      if (mode === 'calm' && feedbackState === 'wrong' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        handleNextCalm();
        return;
      }
      if (feedbackState !== 'idle' && feedbackState !== 'retry') return;
      if (e.key === '1' || e.key === '2' || e.key === '3' || e.key === '4') {
        e.preventDefault();
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < currentQuestion.options.length && !disabledWrongIdxs.includes(idx)) {
          handleAnswer(idx);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [finished, feedbackState, mode, disabledWrongIdxs, currentQuestion.options.length, handleAnswer, handleNextCalm]);

  const multiplier = getMultiplier(streak);
  const progressRatio =
    mode === 'calm'
      ? Math.min(1, answeredCount / CALM_TOTAL)
      : Math.max(0, Math.min(1, timeLeft / BLITZ_SECONDS));

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-sm)] sm:p-6">
        {/* Mode Toggle & Status Row */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div
            role="radiogroup"
            aria-label={lang === 'bm' ? 'Mod permainan Kilat Sifir' : 'Mental Math Sprint mode'}
            className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-1"
          >
            <button
              type="button"
              role="radio"
              aria-checked={mode === 'calm'}
              onClick={() => {
                playPopSound(soundEnabled);
                resetSession('calm');
              }}
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-transform active:scale-95 ${
                mode === 'calm'
                  ? 'bg-[var(--brand-primary)] text-[var(--bg-surface)] shadow-[var(--shadow-sm)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5" />
              <span>{lang === 'bm' ? 'Mod Tenang (10)' : 'Calm (10 Qs)'}</span>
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
                  ? 'Cabaran Laju (Pilihan selepas tepat)'
                  : 'Speed Challenge (Optional after accuracy)'
              }
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-transform active:scale-95 ${
                mode === 'blitz'
                  ? 'bg-[var(--accent-amber)] text-[var(--bg-surface)] shadow-[var(--shadow-sm)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Timer aria-hidden="true" className="h-3.5 w-3.5" />
              <span>
                {lang === 'bm' ? 'Cabaran Laju' : 'Speed Challenge'}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs font-extrabold tabular-nums">
            {mode === 'blitz' ? (
              <span
                className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 ${
                  timeLeft <= 10
                    ? 'border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                }`}
              >
                <Timer aria-hidden="true" className="h-3.5 w-3.5" />
                <span>{timeLeft}s</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-1 text-[var(--text-primary)]">
                {lang === 'bm'
                  ? `Soalan ${Math.min(answeredCount + 1, CALM_TOTAL)}/${CALM_TOTAL}`
                  : `Q ${Math.min(answeredCount + 1, CALM_TOTAL)}/${CALM_TOTAL}`}
              </span>
            )}

            <span
              className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 transition-transform ${
                multiplier >= 2
                  ? 'border-[#d97706] bg-[var(--accent-amber-soft)] text-[var(--accent-amber)] shadow-[0_2px_8px_rgba(217,119,6,0.22)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              {multiplier >= 2 ? (
                <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0" aria-hidden="true">
                  <defs>
                    <linearGradient id="kilat-streak-gold" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#fef08a" />
                      <stop offset="50%" stopColor="#f59e0b" />
                      <stop offset="100%" stopColor="#b45309" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M11.2 1.5C11.5 5 15.5 6.8 15.5 11.2c0 3.3-2.5 6-5.5 6s-5.5-2.6-5.5-5.8c0-2.3 1.4-4 2.5-5.1-.2 1.6.4 2.5 1.3 2.8-.2-2.7 1.1-5.6 2.9-7.6Z"
                    fill="url(#kilat-streak-gold)"
                    stroke="#78350f"
                    strokeWidth="1"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M10.4 9.2c.8 1.2 2.1 2 2.1 3.7 0 1.4-1.1 2.4-2.5 2.4s-2.4-1-2.4-2.3c0-1.2.8-2.2 1.4-2.9.2.6.6 1 1.1 1 .1-.7.2-1.3.3-1.9Z"
                    fill="#fef9c3"
                    opacity="0.9"
                  />
                </svg>
              ) : (
                <Flame aria-hidden="true" className="h-3.5 w-3.5" />
              )}
              <span>x{multiplier}</span>
            </span>
          </div>
        </div>

        {/* GPU-composited progress / timer bar using transform: scaleX */}
        <div className="mb-5 h-2.5 w-full overflow-hidden rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)]">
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

        {/* Elevated Glossy Arcade Question Card */}
        <div
          key={currentQuestion.id}
          style={{
            backgroundImage:
              'linear-gradient(160deg, var(--bg-surface) 0%, var(--bg-subtle) 100%)',
            boxShadow:
              'inset 0 1.5px 0 rgba(255,255,255,0.45), 0 8px 20px rgba(15,23,42,0.1)',
          }}
          className="quest-playmat quest-pop rounded-2xl border-2 border-[var(--border-subtle)] p-5 text-center sm:p-7"
        >
          <div className="mb-3 flex items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-bold text-[var(--brand-strong)]">
              <Zap aria-hidden="true" className="h-3.5 w-3.5 text-[var(--accent-amber)]" />
              {pickText(CATEGORY_LABELS[currentQuestion.category], lang)}
            </span>
            {streak >= 2 && (
              <span className="quest-pop inline-flex items-center gap-1 rounded-full border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] px-2.5 py-1 text-xs font-extrabold text-[var(--accent-amber)] tabular-nums">
                {streak} {lang === 'bm' ? 'berturut-turut!' : 'streak!'}
              </span>
            )}
          </div>

          <div className="mb-2 flex items-center justify-center gap-3">
            <PlayerAvatar
              avatarId={avatarId}
              size={44}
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

        {/* 4 Chunky Answer Tiles */}
        <div className="mt-4 grid grid-cols-2 gap-3">
          {currentQuestion.options.map((opt, idx) => {
            const isSelected = selectedIdx === idx;
            const isCorrect = idx === currentQuestion.correctIndex;
            const isDisabledWrong = disabledWrongIdxs.includes(idx);
            const showCorrect =
              (feedbackState === 'correct' || feedbackState === 'wrong') && isCorrect;
            const showWrong =
              (feedbackState === 'wrong' && isSelected && !isCorrect) || isDisabledWrong;
            const tileDisabled =
              finished ||
              isDisabledWrong ||
              feedbackState === 'correct' ||
              feedbackState === 'wrong';

            let borderClass = 'border-[var(--border-subtle)] border-b-[var(--brand-primary)]';
            let bgColor = 'var(--bg-subtle)';
            let textColor = 'var(--text-primary)';

            if (showCorrect) {
              borderClass = 'border-[var(--brand-primary)] border-b-[var(--brand-strong)]';
              bgColor = 'var(--brand-soft)';
              textColor = 'var(--brand-strong)';
            } else if (showWrong) {
              borderClass = 'border-[var(--danger)] border-b-[var(--danger)]';
              bgColor = 'var(--danger-soft)';
              textColor = 'var(--danger)';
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
                  boxShadow:
                    'inset 0 1.5px 0 rgba(255,255,255,0.38), 0 4px 10px rgba(15,23,42,0.08)',
                }}
                className={`quest-btn-3d relative flex min-h-[68px] min-w-0 items-center justify-center rounded-2xl border-2 border-b-[4px] px-4 py-3 font-display text-2xl font-extrabold tabular-nums transition-transform hover:-translate-y-0.5 disabled:cursor-default sm:min-h-[76px] sm:text-3xl ${borderClass} ${
                  showWrong ? 'quest-nudge opacity-60 line-through' : ''
                }`}
              >
                <span className="absolute top-2 left-2.5 inline-flex h-5 w-5 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[10px] font-bold text-[var(--text-secondary)]">
                  {idx + 1}
                </span>
                <span className="truncate">{opt}</span>
                {showCorrect && (
                  <CheckCircle2
                    aria-hidden="true"
                    className="absolute right-3 h-5 w-5 shrink-0 text-[var(--brand-primary)]"
                  />
                )}
                {showWrong && (
                  <XCircle
                    aria-hidden="true"
                    className="absolute right-3 h-5 w-5 shrink-0 text-[var(--danger)]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Feedback Line & Calm Strategy Hint */}
        <div className="mt-3 flex min-h-[48px] flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between text-xs sm:text-sm">
          {feedbackState === 'correct' && (
            <p className="quest-pop font-bold text-[var(--brand-strong)]">
              {lang === 'bm'
                ? `Tepat! +${10 * multiplier} mata (${pickText(currentQuestion.explanation, lang)})`
                : `Correct! +${10 * multiplier} pts (${pickText(currentQuestion.explanation, lang)})`}
            </p>
          )}
          {feedbackState === 'retry' && (
            <div className="quest-pop flex w-full items-start gap-2 rounded-xl border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] px-3.5 py-2.5 text-[var(--text-primary)]">
              <Lightbulb aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-amber)]" />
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
                  className="quest-btn-3d inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[var(--brand-primary)] border-b-[var(--brand-strong)] bg-[var(--brand-primary)] px-4 py-2 text-xs font-extrabold text-[var(--bg-surface)] sm:text-sm"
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
          {feedbackState === 'idle' && (
            <p className="text-[var(--text-secondary)]">
              {lang === 'bm'
                ? 'Tip: Tekan kekunci 1 hingga 4 untuk memilih jawapan.'
                : 'Tip: Press keys 1 to 4 to choose an answer.'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
