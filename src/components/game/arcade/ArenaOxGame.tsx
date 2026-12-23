import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Crown,
  Flame,
  Monitor,
  Shield,
  Skull,
  Swords,
  Timer,
  X,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  generateArenaOxBossQuestion,
  generateArenaOxQuestions,
  generateArenaOxStageMeta,
} from '../../../data/logicGamesEngine';
import type { ArcadeStageFxHandle } from '../../../games/shared/arcadeCanvasEngine';
import { pickText } from '../../../i18n/ui';
import type {
  ArcadeDifficulty,
  AvatarId,
  BilingualText,
  Lang,
} from '../../../types/math';
import {
  playAvatarStep,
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

const MAX_HEARTS = 3;
const ROUND_SECONDS = 15;

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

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
  const stageMeta = useMemo(
    () => generateArenaOxStageMeta(difficulty, seed),
    [difficulty, seed]
  );
  const bossQuestion = useMemo(
    () => generateArenaOxBossQuestion(difficulty, seed),
    [difficulty, seed]
  );

  const [roundIdx, setRoundIdx] = useState(0);
  const [bossPhase, setBossPhase] = useState(false);
  const [bossPlayed, setBossPlayed] = useState(false);
  const [hearts, setHearts] = useState(MAX_HEARTS);
  const [heartHit, setHeartHit] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [shieldActive, setShieldActive] = useState(false);
  const [shieldConsumedThisRound, setShieldConsumedThisRound] = useState(false);
  const [doubleBet, setDoubleBet] = useState(false);
  const [lastEarnedPoints, setLastEarnedPoints] = useState(0);
  const [position, setPosition] = useState<'center' | 'O' | 'X'>('center');
  const [rivalPos, setRivalPos] = useState<'center' | 'O' | 'X'>('center');
  const [answered, setAnswered] = useState(false);
  const [wasCorrect, setWasCorrect] = useState<boolean | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [smartboardMode, setSmartboardMode] = useState(false);
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);

  const fxRef = useRef<ArcadeStageFxHandle | null>(null);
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
    setBossPhase(false);
    setBossPlayed(false);
    setHearts(MAX_HEARTS);
    setHeartHit(false);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setCorrectCount(0);
    setShieldActive(false);
    setShieldConsumedThisRound(false);
    setDoubleBet(false);
    setLastEarnedPoints(0);
    setPosition('center');
    setRivalPos('center');
    setAnswered(false);
    setWasCorrect(null);
    setTimedOut(false);
    setTimeLeft(ROUND_SECONDS);
  }, [questions, clearTimers]);

  const currentQuestion = bossPhase
    ? bossQuestion
    : questions[roundIdx] ?? questions[0];

  const canOfferBonusBoss =
    answered &&
    !bossPhase &&
    !bossPlayed &&
    hearts > 0 &&
    roundIdx >= questions.length - 1;

  const isFinalStep =
    answered &&
    (hearts <= 0 || bossPhase || (roundIdx >= questions.length - 1 && bossPlayed));

  const rivalAvatarId: AvatarId =
    stageMeta.stageNumber === 1
      ? 'kancil'
      : stageMeta.stageNumber === 2
        ? 'harimau'
        : 'enggang';

  useEffect(() => {
    onScoreChange(
      score,
      bossPhase ? 'BOSS' : `${roundIdx + 1}/${questions.length}`
    );
  }, [score, bossPhase, roundIdx, questions.length, onScoreChange]);

  const pickRivalSide = useCallback(
    (isTrue: boolean, idx: number): 'O' | 'X' => {
      const hash = ((seed + idx * 31 + stageMeta.stageNumber * 17) % 100 + 100) % 100;
      const rivalRight = hash < stageMeta.rival.accuracyPct;
      if (rivalRight) return isTrue ? 'O' : 'X';
      return isTrue ? 'X' : 'O';
    },
    [seed, stageMeta.rival.accuracyPct, stageMeta.stageNumber]
  );

  const submitChoice = useCallback(
    (choice: 'O' | 'X' | 'timeout') => {
      if (answered || answeredRef.current || !currentQuestion) return;
      answeredRef.current = true;
      setAnswered(true);
      setShieldConsumedThisRound(false);
      setRivalPos(pickRivalSide(currentQuestion.isTrue, bossPhase ? 99 : roundIdx));

      const rightSide: 'O' | 'X' = currentQuestion.isTrue ? 'O' : 'X';
      const rightNormX = rightSide === 'O' ? 0.25 : 0.75;

      if (choice === 'timeout') {
        setTimedOut(true);
        setWasCorrect(false);
        setLastEarnedPoints(0);
        if (shieldActive) {
          setShieldActive(false);
          setShieldConsumedThisRound(true);
          playShieldBlock(soundEnabled);
          fxRef.current?.shockwave(0.5, 0.55, '#0ea5e9');
          fxRef.current?.floatText(
            0.5,
            0.42,
            lang === 'bm' ? 'Perisai Tahan!' : 'Shield Block!',
            '#0284c7'
          );
        } else {
          setStreak(0);
          setHearts((prev) => Math.max(0, prev - 1));
          setHeartHit(true);
          clearTimers();
          heartTimerRef.current = window.setTimeout(() => setHeartHit(false), 360);
          playBossTelegraph(soundEnabled);
          if (!prefersReducedMotion()) {
            fxRef.current?.shake(0.45);
          }
        }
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
        const base = bossPhase ? 25 : nextStreak >= 3 ? 15 : 10;
        const pts = doubleBet ? base * 2 : base;
        setLastEarnedPoints(pts);
        setScore((prev) => prev + pts);

        // Reaching 3× streak grants Perisai Kombo!
        if (nextStreak === 3 && !shieldActive) {
          setShieldActive(true);
          playFeverIgnite(soundEnabled);
          if (!prefersReducedMotion()) {
            fxRef.current?.shockwave(0.5, 0.45, '#0ea5e9');
            fxRef.current?.floatText(
              0.5,
              0.28,
              lang === 'bm' ? 'PERISAI KOMBO!' : 'COMBO SHIELD!',
              '#0284c7'
            );
          }
        } else {
          playComboChime(nextStreak, soundEnabled, choice === 'O' ? -0.35 : 0.35);
        }

        if (!prefersReducedMotion()) {
          fxRef.current?.burst(rightNormX, 0.62, '#fbbf24', 18, 'star');
          fxRef.current?.shockwave(rightNormX, 0.62, '#10b981');
          fxRef.current?.floatText(rightNormX, 0.48, `+${pts}`, '#059669');
        }
      } else {
        setLastEarnedPoints(0);
        const wrongNormX = choice === 'O' ? 0.25 : 0.75;
        if (shieldActive) {
          setShieldActive(false);
          setShieldConsumedThisRound(true);
          playShieldBlock(soundEnabled);
          if (!prefersReducedMotion()) {
            fxRef.current?.shockwave(wrongNormX, 0.62, '#0ea5e9');
            fxRef.current?.floatText(
              wrongNormX,
              0.46,
              lang === 'bm' ? 'Perisai Tahan!' : 'Shield Block!',
              '#0284c7'
            );
          }
        } else {
          setStreak(0);
          setHearts((prev) => Math.max(0, prev - 1));
          setHeartHit(true);
          clearTimers();
          heartTimerRef.current = window.setTimeout(() => setHeartHit(false), 360);
          playGentleNudge(soundEnabled);
          if (!prefersReducedMotion()) {
            fxRef.current?.shockwave(wrongNormX, 0.62, '#ef4444');
            fxRef.current?.shake(0.45);
          }
        }
      }
    },
    [
      answered,
      currentQuestion,
      pickRivalSide,
      bossPhase,
      roundIdx,
      shieldActive,
      streak,
      doubleBet,
      soundEnabled,
      lang,
      clearTimers,
    ]
  );

  // Per-round deadline countdown when Smartboard Untimed mode is OFF
  useEffect(() => {
    if (smartboardMode || answered) return;
    roundEndsAtRef.current = Date.now() + ROUND_SECONDS * 1000;
    const tick = () => {
      const rem = Math.max(
        0,
        Math.ceil((roundEndsAtRef.current - Date.now()) / 1000)
      );
      setTimeLeft(rem);
      if (rem <= 0) {
        window.clearInterval(id);
      }
    };
    const id = window.setInterval(tick, 250);
    tick();
    return () => window.clearInterval(id);
  }, [smartboardMode, answered, roundIdx, bossPhase]);

  useEffect(() => {
    if (!smartboardMode && !answered && timeLeft === 0) {
      submitChoice('timeout');
    }
  }, [smartboardMode, answered, timeLeft, submitChoice]);

  const finishArena = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    playStageVictory(soundEnabled);
    const survived = hearts > 0;
    const stars: 1 | 2 | 3 =
      survived && correctCount >= 7 ? 3 : correctCount >= 5 ? 2 : 1;

    if (!prefersReducedMotion()) {
      fxRef.current?.burst(0.5, 0.4, '#fbbf24', 24, 'confetti');
      fxRef.current?.shockwave(0.5, 0.4, '#f59e0b');
    }

    onComplete({
      score: score + (survived ? hearts * 10 : 0),
      stars,
      subtitle: survived
        ? {
            bm: `Tahniah! Anda mara sebagai juara ${stageMeta.stageLabel.bm} Arena OX!`,
            en: `Bravo! You cleared the ${stageMeta.stageLabel.en} stage of Arena OX!`,
          }
        : {
            bm: 'Cuba lagi! Setiap penjelasan membantu ingatan Matematik menjadi lebih kuat.',
            en: 'Try again! Every explanation sharpens your math instincts.',
          },
      stats: [
        {
          label: { bm: 'Betul', en: 'Correct' },
          value: `${correctCount}/${questions.length + (bossPlayed ? 1 : 0)}`,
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
  }, [
    soundEnabled,
    hearts,
    correctCount,
    score,
    stageMeta.stageLabel,
    questions.length,
    bossPlayed,
    bestStreak,
    onComplete,
  ]);

  const startBonusBoss = useCallback(() => {
    if (!canOfferBonusBoss) return;
    playBossTelegraph(soundEnabled);
    answeredRef.current = false;
    roundEndsAtRef.current = Date.now() + ROUND_SECONDS * 1000;
    setBossPhase(true);
    setBossPlayed(true);
    setPosition('center');
    setRivalPos('center');
    setAnswered(false);
    setWasCorrect(null);
    setTimedOut(false);
    setDoubleBet(false);
    setShieldConsumedThisRound(false);
    setTimeLeft(ROUND_SECONDS);
  }, [canOfferBonusBoss, soundEnabled]);

  const handleNext = useCallback(() => {
    if (!answered || !answeredRef.current) return;
    if (isFinalStep || canOfferBonusBoss) {
      finishArena();
      return;
    }

    playPopSound(soundEnabled);
    answeredRef.current = false;
    roundEndsAtRef.current = Date.now() + ROUND_SECONDS * 1000;
    setRoundIdx((prev) => prev + 1);
    setPosition('center');
    setRivalPos('center');
    setAnswered(false);
    setWasCorrect(null);
    setTimedOut(false);
    setDoubleBet(false);
    setShieldConsumedThisRound(false);
    setTimeLeft(ROUND_SECONDS);
  }, [answered, isFinalStep, canOfferBonusBoss, finishArena, soundEnabled]);

  // Keyboard shortcuts: ArrowLeft/A for O, ArrowRight/D for X, Enter/Space for Next (modifier & focus guarded)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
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

  const rivalTranslate =
    rivalPos === 'O'
      ? 'translateX(-25%)'
      : rivalPos === 'X'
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
      <div className="relative overflow-hidden rounded-[26px] shadow-[var(--shadow-md)]">
        <LivingStageCanvas
          theme="coliseum"
          fever={streak >= 3}
          danger={bossPhase || (!smartboardMode && timeLeft <= 5)}
          fxRef={fxRef}
        />

        <div className="relative z-10 p-3.5 sm:p-5">
          {/* Tournament Stage Progression Bar */}
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[var(--bg-surface)]/90 px-3 py-2 backdrop-blur-sm">
            <div className="flex flex-wrap items-center gap-1.5">
              {stageMeta.stages.map((st) => {
                const isCurrent = st.stageNumber === stageMeta.stageNumber;
                const isCleared = st.stageNumber < stageMeta.stageNumber;
                return (
                  <span
                    key={st.stageNumber}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                      isCurrent
                        ? 'bg-[var(--brand-primary)] text-[var(--bg-surface)]'
                        : isCleared
                          ? 'bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                          : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    <Swords aria-hidden="true" className="h-3 w-3 shrink-0" />
                    <span>{pickText(st.label, lang)}</span>
                  </span>
                );
              })}
            </div>
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--text-secondary)]">
              <span className="truncate font-extrabold text-[var(--text-primary)]">
                {pickText(stageMeta.rival.name, lang)}
              </span>
              <span className="rounded-md bg-[var(--accent-amber-soft)] px-1.5 py-0.5 text-[var(--accent-amber)] tabular-nums">
                {stageMeta.rival.accuracyPct}%
              </span>
            </div>
          </div>

          {/* Top Arena HUD: Hearts, Shield, Double Bet & Smartboard Toggle */}
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <div
                role="img"
                className={`inline-flex min-h-[44px] items-center gap-1 rounded-xl bg-[var(--bg-surface)]/92 px-2.5 py-1.5 backdrop-blur-sm ${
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
                      className={`h-5 w-5 transition-transform ${
                        active
                          ? 'scale-100 drop-shadow-[0_1px_2px_rgba(185,28,28,0.45)]'
                          : 'scale-90 opacity-40'
                      }`}
                    >
                      {active && (
                        <defs>
                          <radialGradient
                            id={`ox-heart-${i}`}
                            cx="35%"
                            cy="30%"
                            r="72%"
                          >
                            <stop offset="0%" stopColor="#fca5a5" />
                            <stop offset="45%" stopColor="#ef4444" />
                            <stop offset="100%" stopColor="#991b1b" />
                          </radialGradient>
                        </defs>
                      )}
                      <path
                        d="M12 20.6C12 20.6 3.5 15.2 3.5 8.8A4.7 4.7 0 0 1 12 6.1a4.7 4.7 0 0 1 8.5 2.7c0 6.4-8.5 11.8-8.5 11.8Z"
                        fill={
                          active
                            ? `url(#ox-heart-${i})`
                            : 'var(--bg-subtle)'
                        }
                        stroke={active ? '#7f1d1d' : 'var(--border-subtle)'}
                        strokeWidth="1.6"
                        strokeLinejoin="round"
                      />
                    </svg>
                  );
                })}
              </div>

              {shieldActive && (
                <span className="quest-pop inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-[var(--brand-soft)] px-2.5 py-1 text-xs font-extrabold text-[var(--brand-strong)] shadow-[var(--shadow-sm)]">
                  <Shield aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>{lang === 'bm' ? 'Perisai Kombo' : 'Combo Shield'}</span>
                </span>
              )}

              {crowned && (
                <span className="quest-pop inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-[var(--accent-amber-soft)] px-2.5 py-1 text-xs font-extrabold text-[var(--accent-amber)] shadow-[var(--shadow-sm)]">
                  <Crown aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>{lang === 'bm' ? 'Mahkota Emas!' : 'Golden Crown!'}</span>
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {/* Risk-Reward 2x Toggle */}
              <button
                type="button"
                aria-pressed={doubleBet}
                disabled={answered}
                onClick={() => {
                  playPopSound(soundEnabled);
                  setDoubleBet((prev) => !prev);
                }}
                className={`inline-flex min-h-[44px] items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-extrabold shadow-[var(--shadow-sm)] backdrop-blur-sm transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-amber)] disabled:opacity-50 ${
                  doubleBet
                    ? 'bg-[var(--accent-amber)] text-[var(--bg-surface)]'
                    : 'bg-[var(--bg-surface)]/92 text-[var(--text-primary)]'
                }`}
              >
                <Flame aria-hidden="true" className="h-3.5 w-3.5" />
                <span>{lang === 'bm' ? 'Taruhan 2×' : 'Double 2×'}</span>
              </button>

              <button
                type="button"
                aria-pressed={smartboardMode}
                onClick={() => {
                  playPopSound(soundEnabled);
                  roundEndsAtRef.current = Date.now() + ROUND_SECONDS * 1000;
                  setSmartboardMode((prev) => !prev);
                  setTimeLeft(ROUND_SECONDS);
                }}
                className={`inline-flex min-h-[44px] items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-bold shadow-[var(--shadow-sm)] backdrop-blur-sm transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] ${
                  smartboardMode
                    ? 'bg-[var(--brand-primary)] text-[var(--bg-surface)]'
                    : 'bg-[var(--bg-surface)]/92 text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Monitor aria-hidden="true" className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">
                  {smartboardMode
                    ? lang === 'bm'
                      ? 'Tanpa Masa'
                      : 'Untimed'
                    : lang === 'bm'
                      ? 'Papan Pintar'
                      : 'Smartboard'}
                </span>
              </button>
            </div>
          </div>

          {/* Gentle Timer Bar */}
          {!smartboardMode && (
            <div className="mb-3 flex items-center gap-2 rounded-xl bg-[var(--bg-surface)]/85 px-3 py-1.5 backdrop-blur-sm">
              <Timer
                aria-hidden="true"
                className={`h-4 w-4 shrink-0 ${
                  timeLeft <= 5
                    ? 'text-[var(--danger)]'
                    : 'text-[var(--text-secondary)]'
                }`}
              />
              <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                <div
                  className="h-full w-full origin-left rounded-full transition-transform duration-300 ease-out"
                  style={{
                    transform: `scaleX(${Math.max(0, Math.min(1, timeLeft / ROUND_SECONDS))})`,
                    backgroundColor:
                      timeLeft <= 5 ? 'var(--danger)' : 'var(--brand-primary)',
                  }}
                />
              </div>
              <span className="w-7 text-right text-xs font-extrabold text-[var(--text-primary)] tabular-nums">
                {timeLeft}s
              </span>
            </div>
          )}

          {/* Question Banner */}
          <div
            key={currentQuestion.id}
            className={`quest-pop mb-3 rounded-[22px] bg-[var(--bg-surface)]/94 p-4 text-center shadow-[var(--shadow-sm)] backdrop-blur-sm sm:p-5 ${
              bossPhase ? 'ring-2 ring-[var(--danger)]' : ''
            }`}
          >
            <div className="mb-2 flex flex-wrap items-center justify-center gap-2">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  bossPhase
                    ? 'bg-[var(--danger)] text-[var(--bg-surface)]'
                    : 'bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                }`}
              >
                {bossPhase && <Skull aria-hidden="true" className="h-3 w-3" />}
                {pickText(currentQuestion.topic, lang)}
              </span>
              <span className="text-[11px] font-bold text-[var(--text-secondary)] tabular-nums">
                {bossPhase
                  ? lang === 'bm'
                    ? 'Pusingan Bonus Boss!'
                    : 'Bonus Boss Round!'
                  : lang === 'bm'
                    ? `Pusingan ${roundIdx + 1} / ${questions.length}`
                    : `Round ${roundIdx + 1} / ${questions.length}`}
              </span>
              {doubleBet && !answered && (
                <span className="rounded-full bg-[var(--accent-amber)] px-2 py-0.5 text-[10px] font-extrabold text-[var(--bg-surface)]">
                  2× {lang === 'bm' ? 'AKTIF' : 'ON'}
                </span>
              )}
            </div>
            <p className="font-display text-lg font-extrabold text-[var(--text-primary)] sm:text-2xl">
              {pickText(currentQuestion.statement, lang)}
            </p>
            {currentQuestion.mathExpr && (
              <p className="mt-2 inline-block rounded-xl bg-[var(--bg-subtle)] px-3 py-1 font-display text-base font-extrabold text-[var(--brand-strong)] tabular-nums sm:text-lg">
                {currentQuestion.mathExpr}
              </p>
            )}
          </div>

          {/* Animated Coliseum Floor: Emerald Sanctuary (O) & Crimson Trapdoor (X) */}
          <div className="relative overflow-hidden rounded-[22px] shadow-[var(--shadow-md)]">
            <div className="grid min-h-[212px] grid-cols-2 sm:min-h-[234px]">
              {/* Left Pad: O (BETUL / TRUE) — Emerald Sanctuary */}
              <div className="relative flex">
                <button
                  type="button"
                  disabled={answered}
                  onClick={() => submitChoice('O')}
                  aria-label={
                    lang === 'bm'
                      ? 'Pilih O Betul (Kekunci A atau Kiri)'
                      : 'Choose O True (A or Left key)'
                  }
                  className={`group relative flex w-full flex-col items-center justify-start gap-1.5 p-4 pt-5 transition-transform active:scale-[0.99] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--brand-primary)] disabled:cursor-default ${
                    answered && currentQuestion.isTrue
                      ? 'ring-4 ring-inset ring-[#10b981]'
                      : answered && position === 'O' && !currentQuestion.isTrue
                        ? 'ring-4 ring-inset ring-[var(--danger)]'
                        : ''
                  }`}
                  style={{
                    background:
                      answered && position === 'O' && !currentQuestion.isTrue
                        ? 'linear-gradient(160deg, rgba(254,226,226,0.95) 0%, rgba(252,165,165,0.9) 100%)'
                        : 'linear-gradient(160deg, rgba(209,250,229,0.94) 0%, rgba(110,231,183,0.88) 100%)',
                  }}
                >
                  <span
                    aria-hidden="true"
                    style={{
                      background:
                        'radial-gradient(circle at 32% 28%, #5eead4 0%, #0d9488 55%, #115e59 100%)',
                      boxShadow:
                        'inset 0 2px 3px rgba(255,255,255,0.45), 0 4px 12px rgba(15,118,110,0.38)',
                    }}
                    className="inline-flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#134e4a] sm:h-16 sm:w-16"
                  >
                    <Circle
                      aria-hidden="true"
                      className="h-8 w-8 stroke-[3.5] text-[#f0fdfa] sm:h-10 sm:w-10"
                    />
                  </span>
                  <span className="font-display text-sm font-extrabold tracking-wide text-[#064e3b] sm:text-base">
                    {lang === 'bm' ? 'BETUL' : 'TRUE'}
                  </span>
                </button>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[112px] left-1/2 hidden -translate-x-1/2 rounded-md bg-[#064e3b]/80 px-1.5 py-0.5 text-[10px] font-bold text-[#ecfdf5] sm:inline-block"
                >
                  A / ←
                </span>
              </div>

              {/* Right Pad: X (SALAH / FALSE) — Crimson Trapdoor */}
              <div className="relative flex">
                <button
                  type="button"
                  disabled={answered}
                  onClick={() => submitChoice('X')}
                  aria-label={
                    lang === 'bm'
                      ? 'Pilih X Salah (Kekunci D atau Kanan)'
                      : 'Choose X False (D or Right key)'
                  }
                  className={`group relative flex w-full flex-col items-center justify-start gap-1.5 p-4 pt-5 transition-transform active:scale-[0.99] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--danger)] disabled:cursor-default ${
                    answered && !currentQuestion.isTrue
                      ? 'ring-4 ring-inset ring-[#f59e0b]'
                      : answered && position === 'X' && currentQuestion.isTrue
                        ? 'ring-4 ring-inset ring-[var(--danger)]'
                        : ''
                  }`}
                  style={{
                    background:
                      answered && position === 'X' && currentQuestion.isTrue
                        ? 'linear-gradient(160deg, rgba(254,226,226,0.95) 0%, rgba(252,165,165,0.9) 100%)'
                        : 'linear-gradient(160deg, rgba(254,226,226,0.92) 0%, rgba(254,215,170,0.9) 100%)',
                  }}
                >
                  <span
                    aria-hidden="true"
                    style={{
                      background:
                        'radial-gradient(circle at 32% 28%, #fca5a5 0%, #dc2626 55%, #991b1b 100%)',
                      boxShadow:
                        'inset 0 2px 3px rgba(255,255,255,0.45), 0 4px 12px rgba(153,27,27,0.36)',
                    }}
                    className="inline-flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#7f1d1d] sm:h-16 sm:w-16"
                  >
                    <X
                      aria-hidden="true"
                      className="h-8 w-8 stroke-[3.5] text-[#fef2f2] sm:h-10 sm:w-10"
                    />
                  </span>
                  <span className="font-display text-sm font-extrabold tracking-wide text-[#7f1d1d] sm:text-base">
                    {lang === 'bm' ? 'SALAH' : 'FALSE'}
                  </span>
                </button>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[112px] left-1/2 hidden -translate-x-1/2 rounded-md bg-[#7f1d1d]/80 px-1.5 py-0.5 text-[10px] font-bold text-[#fef2f2] sm:inline-block"
                >
                  D / →
                </span>
              </div>
            </div>

            {/* Rival Indicator & Player Avatar Overlay */}
            <div className="pointer-events-none absolute inset-x-0 bottom-3 flex flex-col items-center gap-1">
              <div
                className="flex w-full justify-center transition-transform duration-300 ease-out"
                style={{ transform: rivalTranslate }}
              >
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-surface)]/92 px-2 py-0.5 text-[10px] font-extrabold text-[var(--text-primary)] shadow-[var(--shadow-sm)]">
                  <PlayerAvatar
                    avatarId={rivalAvatarId}
                    size={18}
                    mood={answered ? 'cheer' : 'think'}
                  />
                  <span>{pickText(stageMeta.rival.name, lang).replace(/^Rival\s+/, '')}</span>
                </span>
              </div>
              <div
                className="flex w-full justify-center transition-transform duration-300 ease-out"
                style={{ transform: avatarTranslate }}
              >
                <div
                  className={`relative flex flex-col items-center rounded-2xl p-1 ${
                    crowned
                      ? 'bg-[var(--bg-surface)]/95 ring-2 ring-[var(--accent-amber)]'
                      : shieldActive
                        ? 'bg-[var(--bg-surface)]/90 ring-2 ring-[#0ea5e9]'
                        : ''
                  }`}
                >
                  <PlayerAvatar
                    avatarId={avatarId}
                    size={54}
                    mood={avatarMood}
                    crowned={crowned}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Feedback Explanation & Action Buttons */}
          {answered ? (
            <div
              className={`quest-pop mt-3 space-y-3 rounded-2xl p-4 shadow-[var(--shadow-sm)] backdrop-blur-sm ${
                wasCorrect
                  ? 'bg-[var(--brand-soft)]/95'
                  : 'bg-[var(--danger-soft)]/95'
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
                      wasCorrect
                        ? 'text-[var(--brand-strong)]'
                        : 'text-[var(--danger)]'
                    }`}
                  >
                    {wasCorrect
                      ? lang === 'bm'
                        ? streak >= 3
                          ? `Hebat! Kombo Mahkota Emas (+${lastEarnedPoints} mata)`
                          : `Tepat sekali! (+${lastEarnedPoints} mata)`
                        : streak >= 3
                          ? `Awesome! Golden Crown Combo (+${lastEarnedPoints} pts)`
                          : `Spot on! (+${lastEarnedPoints} pts)`
                      : shieldConsumedThisRound
                        ? lang === 'bm'
                          ? 'Kurang tepat! Perisai Kombo menyerap serangan — nyawa selamat!'
                          : 'Not quite! Combo Shield blocked the hit — heart saved!'
                        : timedOut
                          ? lang === 'bm'
                            ? 'Kurang tepat! Masa tamat, 1 nyawa hilang.'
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

              <div className="flex flex-wrap justify-end gap-2">
                {canOfferBonusBoss && (
                  <button
                    type="button"
                    onClick={startBonusBoss}
                    className="quest-btn-3d inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[var(--danger)] px-4 py-2 text-xs font-extrabold text-[var(--bg-surface)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--danger)] sm:text-sm"
                  >
                    <Skull aria-hidden="true" className="h-4 w-4" />
                    <span>
                      {lang === 'bm' ? 'Pusingan Bonus Boss!' : 'Bonus Boss Round!'}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleNext}
                  className="quest-btn-3d inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-xs font-extrabold text-[var(--bg-surface)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-strong)] sm:text-sm"
                >
                  <span>
                    {isFinalStep || canOfferBonusBoss
                      ? lang === 'bm'
                        ? 'Lihat Keputusan'
                        : 'See Results'
                      : lang === 'bm'
                        ? 'Pusingan Seterusnya'
                        : 'Next Round'}
                  </span>
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : (
            <p className="mt-3 rounded-xl bg-[var(--bg-surface)]/85 px-3 py-2 text-center text-xs font-medium text-[var(--text-secondary)] backdrop-blur-sm">
              {pickText(stageMeta.rival.taunt, lang)}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
