import { CheckCircle2, Flame, Timer, XCircle, Zap } from 'lucide-react';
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
  const [feedbackState, setFeedbackState] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [finished, setFinished] = useState(false);

  const advanceTimerRef = useRef<number | null>(null);
  const completedRef = useRef(false);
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
      setMode(nextMode);
      setQIndex(0);
      setScore(0);
      setStreak(0);
      setBestStreak(0);
      setCorrectCount(0);
      setAnsweredCount(0);
      setTimeLeft(BLITZ_SECONDS);
      setSelectedIdx(null);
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

  // Blitz countdown timer
  useEffect(() => {
    if (mode !== 'blitz' || finished) return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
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

  const handleAnswer = useCallback(
    (optionIdx: number) => {
      if (finished || feedbackState !== 'idle') return;
      const isRight = optionIdx === currentQuestion.correctIndex;
      setSelectedIdx(optionIdx);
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

      const delayMs = isRight ? 420 : 1050;
      advanceTimerRef.current = window.setTimeout(() => {
        if (mode === 'calm' && nextAnswered >= CALM_TOTAL) {
          finishGame(snapshot);
          return;
        }
        setSelectedIdx(null);
        setFeedbackState('idle');
        setQIndex((prev) => prev + 1);
      }, delayMs);
    },
    [
      finished,
      feedbackState,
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
      if (finished || feedbackState !== 'idle') return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === '1' || e.key === '2' || e.key === '3' || e.key === '4') {
        e.preventDefault();
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < currentQuestion.options.length) {
          handleAnswer(idx);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [finished, feedbackState, currentQuestion.options.length, handleAnswer]);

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
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-transform active:scale-95 ${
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
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-transform active:scale-95 ${
                mode === 'blitz'
                  ? 'bg-[var(--accent-amber)] text-[var(--bg-surface)] shadow-[var(--shadow-sm)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Timer aria-hidden="true" className="h-3.5 w-3.5" />
              <span>{lang === 'bm' ? 'Cabaran 60 Saat' : '60s Blitz'}</span>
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
                  ? 'border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              <Flame aria-hidden="true" className="h-3.5 w-3.5" />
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

        {/* Question Card */}
        <div
          key={currentQuestion.id}
          className="quest-playmat quest-pop rounded-2xl border border-[var(--border-subtle)] p-5 text-center sm:p-7"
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
            const showCorrect = feedbackState !== 'idle' && isCorrect;
            const showWrong = feedbackState === 'wrong' && isSelected && !isCorrect;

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
                disabled={finished || feedbackState !== 'idle'}
                onClick={() => handleAnswer(idx)}
                style={{ backgroundColor: bgColor, color: textColor }}
                className={`quest-btn-3d relative flex min-h-[68px] min-w-0 items-center justify-center rounded-2xl border px-4 py-3 font-display text-2xl font-extrabold tabular-nums disabled:cursor-default sm:min-h-[76px] sm:text-3xl ${borderClass} ${
                  showWrong ? 'quest-nudge' : ''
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

        {/* Feedback Line */}
        <div className="mt-3 flex min-h-[42px] items-center justify-between gap-2 text-xs sm:text-sm">
          {feedbackState === 'correct' && (
            <p className="quest-pop font-bold text-[var(--brand-strong)]">
              {lang === 'bm'
                ? `Tepat! +${10 * multiplier} mata (${pickText(currentQuestion.explanation, lang)})`
                : `Correct! +${10 * multiplier} pts (${pickText(currentQuestion.explanation, lang)})`}
            </p>
          )}
          {feedbackState === 'wrong' && (
            <p className="quest-pop font-bold text-[var(--danger)]">
              {lang === 'bm'
                ? `Hampir! Jawapan: ${pickText(currentQuestion.explanation, lang)}`
                : `Almost! Answer: ${pickText(currentQuestion.explanation, lang)}`}
            </p>
          )}
          {feedbackState === 'idle' && (
            <p className="text-[var(--text-secondary)]">
              {lang === 'bm'
                ? 'Tip: Tekan kekunci 1 hingga 4 untuk jawab lebih pantas.'
                : 'Tip: Press keys 1 to 4 for faster answers.'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
