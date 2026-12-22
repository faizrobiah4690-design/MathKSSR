import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Crown,
  Monitor,
  Timer,
  X,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { generateArenaOxQuestions } from '../../../data/logicGamesEngine';
import { pickText } from '../../../i18n/ui';
import type { ArcadeDifficulty, AvatarId, BilingualText, Lang } from '../../../types/math';
import {
  playAvatarStep,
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

const MAX_HEARTS = 3;
const ROUND_SECONDS = 15;

export function ArenaOxGame({
  difficulty,
  seed,
  soundEnabled,
  avatarId,
  lang,
  onScoreChange,
  onComplete,
}: ArcadeGameProps) {
  const questions = useMemo(
    () => generateArenaOxQuestions(difficulty, seed),
    [difficulty, seed]
  );

  const [roundIdx, setRoundIdx] = useState(0);
  const [hearts, setHearts] = useState(MAX_HEARTS);
  const [heartHit, setHeartHit] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [position, setPosition] = useState<'center' | 'O' | 'X'>('center');
  const [answered, setAnswered] = useState(false);
  const [wasCorrect, setWasCorrect] = useState<boolean | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [smartboardMode, setSmartboardMode] = useState(false);
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);

  const heartTimerRef = useRef<number | null>(null);
  const completedRef = useRef(false);
  const answeredRef = useRef(false);
  const roundEndsAtRef = useRef<number>(Date.now() + ROUND_SECONDS * 1000);

  const clearTimers = useCallback(() => {
    if (heartTimerRef.current !== null) {
      window.clearTimeout(heartTimerRef.current);
      heartTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return clearTimers;
  }, [clearTimers]);

  // Reset on difficulty or replay seed change
  useEffect(() => {
    clearTimers();
    completedRef.current = false;
    answeredRef.current = false;
    roundEndsAtRef.current = Date.now() + ROUND_SECONDS * 1000;
    setRoundIdx(0);
    setHearts(MAX_HEARTS);
    setHeartHit(false);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setCorrectCount(0);
    setPosition('center');
    setAnswered(false);
    setWasCorrect(null);
    setTimedOut(false);
    setTimeLeft(ROUND_SECONDS);
  }, [questions, clearTimers]);

  const currentQuestion = questions[roundIdx] ?? questions[0];
  const isFinalStep =
    answered && (hearts <= 0 || roundIdx >= questions.length - 1);

  useEffect(() => {
    onScoreChange(score, `${roundIdx + 1}/${questions.length}`);
  }, [score, roundIdx, questions.length, onScoreChange]);

  const submitChoice = useCallback(
    (choice: 'O' | 'X' | 'timeout') => {
      if (answered || answeredRef.current || !currentQuestion) return;
      answeredRef.current = true;
      setAnswered(true);

      if (choice === 'timeout') {
        setTimedOut(true);
        setWasCorrect(false);
        setStreak(0);
        setHearts((prev) => Math.max(0, prev - 1));
        setHeartHit(true);
        clearTimers();
        heartTimerRef.current = window.setTimeout(() => setHeartHit(false), 360);
        playGentleNudge(soundEnabled);
        return;
      }

      setPosition(choice);
      playAvatarStep(soundEnabled);

      const pickedTrue = choice === 'O';
      const right = pickedTrue === currentQuestion.isTrue;
      setWasCorrect(right);

      if (right) {
        const nextStreak = streak + 1;
        setStreak(nextStreak);
        setBestStreak((prev) => Math.max(prev, nextStreak));
        setCorrectCount((prev) => prev + 1);
        const bonus = nextStreak >= 3 ? 15 : 10;
        setScore((prev) => prev + bonus);
        playCorrectChime(soundEnabled);
      } else {
        setStreak(0);
        setHearts((prev) => Math.max(0, prev - 1));
        setHeartHit(true);
        clearTimers();
        heartTimerRef.current = window.setTimeout(() => setHeartHit(false), 360);
        playGentleNudge(soundEnabled);
      }
    },
    [answered, currentQuestion, streak, soundEnabled, clearTimers]
  );

  // Per-round gentle countdown timer (deadline-based) when Smartboard Untimed mode is OFF
  useEffect(() => {
    if (smartboardMode || answered) return;
    roundEndsAtRef.current = Date.now() + ROUND_SECONDS * 1000;
    const tick = () => {
      const rem = Math.max(0, Math.ceil((roundEndsAtRef.current - Date.now()) / 1000));
      setTimeLeft(rem);
      if (rem <= 0) {
        window.clearInterval(id);
      }
    };
    const id = window.setInterval(tick, 250);
    tick();
    return () => window.clearInterval(id);
  }, [smartboardMode, answered, roundIdx]);

  useEffect(() => {
    if (!smartboardMode && !answered && timeLeft === 0) {
      submitChoice('timeout');
    }
  }, [smartboardMode, answered, timeLeft, submitChoice]);

  const handleNext = useCallback(() => {
    if (!answered || !answeredRef.current) return;
    if (isFinalStep) {
      if (completedRef.current) return;
      completedRef.current = true;
      playStageVictory(soundEnabled);
      const survived = hearts > 0;
      const stars: 1 | 2 | 3 =
        survived && correctCount >= 7
          ? 3
          : correctCount >= 5
            ? 2
            : 1;

      onComplete({
        score: score + (survived ? hearts * 10 : 0),
        stars,
        subtitle: survived
          ? {
              bm: 'Tahniah! Anda berjaya bertahan sehingga pusingan akhir Arena OX.',
              en: 'Bravo! You survived to the final round of the OX Arena.',
            }
          : {
              bm: 'Cuba lagi! Setiap penjelasan membantu ingatan Matematik menjadi lebih kuat.',
              en: 'Try again! Every explanation sharpens your math instincts.',
            },
        stats: [
          {
            label: { bm: 'Betul', en: 'Correct' },
            value: `${correctCount}/${questions.length}`,
          },
          {
            label: { bm: 'Nyawa Baki', en: 'Hearts Left' },
            value: `${hearts}/${MAX_HEARTS}`,
          },
          {
            label: { bm: 'Kombo Terbaik', en: 'Best Streak' },
            value: `${bestStreak}×`,
          },
        ],
      });
      return;
    }

    playPopSound(soundEnabled);
    answeredRef.current = false;
    roundEndsAtRef.current = Date.now() + ROUND_SECONDS * 1000;
    setRoundIdx((prev) => prev + 1);
    setPosition('center');
    setAnswered(false);
    setWasCorrect(null);
    setTimedOut(false);
    setTimeLeft(ROUND_SECONDS);
  }, [
    answered,
    isFinalStep,
    soundEnabled,
    hearts,
    correctCount,
    questions.length,
    score,
    bestStreak,
    onComplete,
  ]);

  // Keyboard shortcuts: ArrowLeft/A for O, ArrowRight/D for X, Enter/Space for Next
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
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

      if (!answered) {
        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
          e.preventDefault();
          submitChoice('O');
        } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
          e.preventDefault();
          submitChoice('X');
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [answered, submitChoice, handleNext]);

  const avatarTranslate =
    position === 'O'
      ? 'translateX(-25%)'
      : position === 'X'
        ? 'translateX(25%)'
        : 'translateX(0%)';

  const avatarMood = answered
    ? wasCorrect
      ? 'cheer'
      : 'coach'
    : streak >= 3
      ? 'cheer'
      : 'think';

  const crowned = streak >= 3;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-sm)] sm:p-5">
        {/* Top Arena HUD: Hearts, Crown Streak & Smartboard Mode */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div
              role="img"
              className={`inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-1.5 ${
                heartHit ? 'quest-shield-hit' : ''
              }`}
              aria-label={
                lang === 'bm'
                  ? `${hearts} daripada ${MAX_HEARTS} nyawa`
                  : `${hearts} of ${MAX_HEARTS} hearts`
              }
            >
              {Array.from({ length: MAX_HEARTS }, (_, i) => {
                const active = i < hearts;
                return (
                  <svg
                    key={i}
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    className={`h-5 w-5 transition-transform ${active ? 'scale-100 drop-shadow-[0_1px_2px_rgba(185,28,28,0.45)]' : 'scale-90 opacity-40'}`}
                  >
                    {active && (
                      <defs>
                        <radialGradient id={`ox-heart-${i}`} cx="35%" cy="30%" r="72%">
                          <stop offset="0%" stopColor="#fca5a5" />
                          <stop offset="45%" stopColor="#ef4444" />
                          <stop offset="100%" stopColor="#991b1b" />
                        </radialGradient>
                      </defs>
                    )}
                    <path
                      d="M12 20.6C12 20.6 3.5 15.2 3.5 8.8A4.7 4.7 0 0 1 12 6.1a4.7 4.7 0 0 1 8.5 2.7c0 6.4-8.5 11.8-8.5 11.8Z"
                      fill={active ? `url(#ox-heart-${i})` : 'var(--bg-surface)'}
                      stroke={active ? '#7f1d1d' : 'var(--border-subtle)'}
                      strokeWidth="1.6"
                      strokeLinejoin="round"
                    />
                    {active && (
                      <ellipse cx="8.2" cy="8.4" rx="1.6" ry="1" fill="#ffffff" opacity="0.72" transform="rotate(-30 8.2 8.4)" />
                    )}
                  </svg>
                );
              })}
            </div>

            {crowned && (
              <span className="quest-pop inline-flex items-center gap-1 rounded-xl border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] px-2.5 py-1 text-xs font-extrabold text-[var(--accent-amber)]">
                <Crown aria-hidden="true" className="h-3.5 w-3.5" />
                <span>{lang === 'bm' ? 'Mahkota Emas!' : 'Golden Crown!'}</span>
              </span>
            )}
          </div>

          <button
            type="button"
            aria-pressed={smartboardMode}
            onClick={() => {
              playPopSound(soundEnabled);
              roundEndsAtRef.current = Date.now() + ROUND_SECONDS * 1000;
              setSmartboardMode((prev) => !prev);
              setTimeLeft(ROUND_SECONDS);
            }}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-transform active:scale-95 ${
              smartboardMode
                ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Monitor aria-hidden="true" className="h-3.5 w-3.5" />
            <span>
              {smartboardMode
                ? lang === 'bm'
                  ? 'Papan Pintar: Tanpa Masa'
                  : 'Smartboard: Untimed'
                : lang === 'bm'
                  ? 'Mod Papan Pintar'
                  : 'Smartboard Mode'}
            </span>
          </button>
        </div>

        {/* Gentle Timer Bar (hidden when Smartboard Untimed mode is active) */}
        {!smartboardMode && (
          <div className="mb-4 flex items-center gap-2">
            <Timer
              aria-hidden="true"
              className={`h-4 w-4 shrink-0 ${
                timeLeft <= 5 ? 'text-[var(--danger)]' : 'text-[var(--text-secondary)]'
              }`}
            />
            <div className="h-2.5 flex-1 overflow-hidden rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)]">
              <div
                className="h-full w-full origin-left rounded-full transition-transform duration-300 ease-out"
                style={{
                  transform: `scaleX(${Math.max(0, Math.min(1, timeLeft / ROUND_SECONDS))})`,
                  backgroundColor: timeLeft <= 5 ? 'var(--danger)' : 'var(--brand-primary)',
                }}
              />
            </div>
            <span className="w-7 text-right text-xs font-extrabold text-[var(--text-secondary)] tabular-nums">
              {timeLeft}s
            </span>
          </div>
        )}

        {/* Question Banner */}
        <div
          key={currentQuestion.id}
          className="quest-pop mb-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 text-center sm:p-5"
        >
          <div className="mb-2 flex flex-wrap items-center justify-center gap-2">
            <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--brand-strong)]">
              {pickText(currentQuestion.topic, lang)}
            </span>
            <span className="text-[11px] font-bold text-[var(--text-secondary)] tabular-nums">
              {lang === 'bm'
                ? `Pusingan ${roundIdx + 1} / ${questions.length}`
                : `Round ${roundIdx + 1} / ${questions.length}`}
            </span>
          </div>
          <p className="font-display text-lg font-extrabold text-[var(--text-primary)] sm:text-2xl">
            {pickText(currentQuestion.statement, lang)}
          </p>
          {currentQuestion.mathExpr && (
            <p className="mt-2 inline-block rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 font-display text-base font-extrabold text-[var(--brand-strong)] tabular-nums sm:text-lg">
              {currentQuestion.mathExpr}
            </p>
          )}
        </div>

        {/* 2D Split OX Arena Floor */}
        <div className="relative overflow-hidden rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] shadow-[var(--shadow-sm)]">
          <div className="grid min-h-[196px] grid-cols-2 sm:min-h-[220px]">
            {/* Left Pad: O (BETUL / TRUE) */}
            <div className="relative flex">
              <button
                type="button"
                disabled={answered}
                onClick={() => submitChoice('O')}
                aria-label={lang === 'bm' ? 'Pilih O Betul (Kekunci A atau Kiri)' : 'Choose O True (A or Left key)'}
                className={`group relative flex w-full flex-col items-center justify-start gap-1 border-r-2 border-dashed border-[var(--border-subtle)] p-4 pt-5 transition-transform active:scale-[0.99] disabled:cursor-default ${
                  answered && currentQuestion.isTrue
                    ? 'ring-4 ring-inset ring-[var(--brand-primary)]'
                    : ''
                }`}
                style={{
                  backgroundColor:
                    answered && position === 'O' && !currentQuestion.isTrue
                      ? 'var(--danger-soft)'
                      : 'var(--brand-soft)',
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    background:
                      'radial-gradient(circle at 32% 28%, #5eead4 0%, #0d9488 55%, #115e59 100%)',
                    boxShadow:
                      'inset 0 2px 3px rgba(255,255,255,0.45), 0 4px 10px rgba(15,118,110,0.32)',
                  }}
                  className="inline-flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#134e4a] sm:h-16 sm:w-16"
                >
                  <Circle
                    aria-hidden="true"
                    className="h-8 w-8 stroke-[3.5] text-[#f0fdfa] sm:h-10 sm:w-10"
                  />
                </span>
                <span className="font-display text-sm font-extrabold tracking-wide text-[var(--brand-strong)] sm:text-base">
                  {lang === 'bm' ? 'BETUL' : 'TRUE'}
                </span>
              </button>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-[108px] left-1/2 hidden -translate-x-1/2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--text-secondary)] sm:inline-block"
              >
                A / ←
              </span>
            </div>

            {/* Right Pad: X (SALAH / FALSE) */}
            <div className="relative flex">
              <button
                type="button"
                disabled={answered}
                onClick={() => submitChoice('X')}
                aria-label={lang === 'bm' ? 'Pilih X Salah (Kekunci D atau Kanan)' : 'Choose X False (D or Right key)'}
                className={`group relative flex w-full flex-col items-center justify-start gap-1 p-4 pt-5 transition-transform active:scale-[0.99] disabled:cursor-default ${
                  answered && !currentQuestion.isTrue
                    ? 'ring-4 ring-inset ring-[var(--accent-amber)]'
                    : ''
                }`}
                style={{
                  backgroundColor:
                    answered && position === 'X' && currentQuestion.isTrue
                      ? 'var(--danger-soft)'
                      : 'var(--accent-amber-soft)',
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    background:
                      'radial-gradient(circle at 32% 28%, #fde68a 0%, #d97706 55%, #92400e 100%)',
                    boxShadow:
                      'inset 0 2px 3px rgba(255,255,255,0.45), 0 4px 10px rgba(180,83,9,0.32)',
                  }}
                  className="inline-flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#78350f] sm:h-16 sm:w-16"
                >
                  <X
                    aria-hidden="true"
                    className="h-8 w-8 stroke-[3.5] text-[#fffbeb] sm:h-10 sm:w-10"
                  />
                </span>
                <span className="font-display text-sm font-extrabold tracking-wide text-[var(--accent-amber)] sm:text-base">
                  {lang === 'bm' ? 'SALAH' : 'FALSE'}
                </span>
              </button>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-[108px] left-1/2 hidden -translate-x-1/2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--text-secondary)] sm:inline-block"
              >
                D / →
              </span>
            </div>
          </div>

          {/* Center floor marker + Moving Player Avatar Overlay */}
          <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center">
            <div
              className="flex w-full justify-center transition-transform duration-300 ease-out"
              style={{ transform: avatarTranslate }}
            >
              <div
                className={`relative flex flex-col items-center rounded-2xl p-1.5 ${
                  crowned ? 'ring-2 ring-[var(--accent-amber)] bg-[var(--bg-surface)]' : ''
                }`}
              >
                <PlayerAvatar
                  avatarId={avatarId}
                  size={60}
                  mood={avatarMood}
                  crowned={crowned}
                />
                <span className="mt-0.5 h-1.5 w-10 rounded-full bg-[var(--text-primary)] opacity-15" />
              </div>
            </div>
          </div>
        </div>

        {/* Feedback Explanation & Next Button */}
        {answered ? (
          <div
            className={`quest-pop mt-4 space-y-3 rounded-2xl border p-4 ${
              wasCorrect
                ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]'
                : 'border-[var(--danger)] bg-[var(--danger-soft)]'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {wasCorrect ? (
                <CheckCircle2
                  aria-hidden="true"
                  className="mt-0.5 h-5 w-5 shrink-0 text-[var(--brand-primary)]"
                />
              ) : (
                <XCircle
                  aria-hidden="true"
                  className="mt-0.5 h-5 w-5 shrink-0 text-[var(--danger)]"
                />
              )}
              <div className="min-w-0">
                <p
                  className={`text-sm font-extrabold ${
                    wasCorrect ? 'text-[var(--brand-strong)]' : 'text-[var(--danger)]'
                  }`}
                >
                  {wasCorrect
                    ? lang === 'bm'
                      ? streak >= 3
                        ? 'Hebat! Kombo Mahkota Emas (+15 mata)'
                        : 'Tepat sekali! (+10 mata)'
                      : streak >= 3
                        ? 'Awesome! Golden Crown Combo (+15 pts)'
                        : 'Spot on! (+10 pts)'
                    : timedOut
                      ? lang === 'bm'
                        ? 'Masa tamat! 1 nyawa hilang.'
                        : 'Time up! 1 heart lost.'
                      : lang === 'bm'
                        ? 'Kurang tepat! 1 nyawa hilang.'
                        : 'Not quite! 1 heart lost.'}
                </p>
                <p className="mt-1 text-xs font-medium text-[var(--text-primary)] sm:text-sm">
                  {pickText(currentQuestion.explanation, lang)}
                </p>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleNext}
                className="quest-btn-3d inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--brand-primary)] border-b-[var(--brand-strong)] bg-[var(--brand-primary)] px-4 py-2 text-xs font-extrabold text-[var(--bg-surface)] sm:text-sm"
              >
                <span>
                  {isFinalStep
                    ? lang === 'bm'
                      ? 'Lihat Keputusan'
                      : 'See Results'
                    : !wasCorrect
                      ? lang === 'bm'
                        ? 'Teruskan'
                        : 'Continue'
                      : lang === 'bm'
                        ? 'Pusingan Seterusnya'
                        : 'Next Round'}
                </span>
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : (
          <p className="mt-3 text-center text-xs text-[var(--text-secondary)]">
            {lang === 'bm'
              ? 'Klik/ketik zon O (Betul) atau X (Salah), atau guna kekunci ←/→ (A/D).'
              : 'Click/tap the O (True) or X (False) zone, or use ←/→ (A/D) keys.'}
          </p>
        )}
      </div>
    </div>
  );
}
