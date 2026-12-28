import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  HeartHandshake,
  HelpCircle,
  Lightbulb,
  Loader2,
  Play,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Star,
  Timer,
  Trophy,
} from 'lucide-react';
import React, { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { getBlueprintGameById } from '../../../data/blueprintGamesCatalog';
import {
  type BlueprintQuestion,
  type EngineSubmitPayload,
  generateBlueprintQuestion,
  generateRescueMiniLesson,
  shuffleBlueprintQuestion,
} from '../../../data/blueprintQuestionGen';
import { getSkillById } from '../../../data/skillGraph';
import type { BilingualText, GameLevelId, MasteryStatus } from '../../../types/math';
import { getSessionNextStep, pickAdaptiveGameLevel } from '../../../utils/adaptiveLearning';
import { balancedCorrectPositions } from '../../../utils/answerShuffle';
import { ERROR_TYPE_LABELS, getAccuracyPercent } from '../../../utils/masteryEngine';
import { MathExpr } from '../../MathExpr';
import { CikguKiraMascot } from '../CikguKiraMascot';
import { FoundationCoach } from '../FoundationCoach';
import { playGameHaptic } from '../../../utils/gameFeel';
import { playCompleteSparkle, playCorrectChime, playGentleNudge, playPopSound, playStageVictory } from '../../../utils/sound';

const EnginesAView = lazy(() =>
  import('./EnginesA').then((m) => ({ default: m.EnginesAView }))
);
const EnginesBView = lazy(() =>
  import('./EnginesB').then((m) => ({ default: m.EnginesBView }))
);

export interface MasteryGameRunnerProps {
  gameId: string;
  onExitHref?: string;
  embedded?: boolean;
  onMissionComplete?: (stats: { correct: number; total: number }) => void;
}

const LEVEL_META: Record<GameLevelId, BilingualText> = {
  1: { bm: 'L1 Kenal', en: 'L1 Explore' },
  2: { bm: 'L2 Cuba', en: 'L2 Try' },
  3: { bm: 'L3 Yakin', en: 'L3 Confident' },
  4: { bm: 'L4 Transfer', en: 'L4 Transfer' },
  5: { bm: 'L5 Boss', en: 'L5 Boss' },
};

const HINT_TIER_LABELS: [BilingualText, BilingualText, BilingualText] = [
  { bm: 'Visual', en: 'Visual' },
  { bm: 'Langkah', en: 'Step Hint' },
  { bm: 'Contoh Selesai', en: 'Worked Example' },
];

const STATUS_META: Record<MasteryStatus, { dot: string; label: BilingualText }> = {
  unassessed: { dot: '⚪', label: { bm: 'Belum Diuji', en: 'Unassessed' } },
  red: { dot: '🔴', label: { bm: 'Perlu Bimbingan', en: 'Needs Support' } },
  yellow: { dot: '🟡', label: { bm: 'Hampir Kuasai', en: 'Building Up' } },
  green: { dot: '🟢', label: { bm: 'Kuasai Mantap', en: 'Mastered' } },
};

const ENGINE_A_IDS = new Set(['E1', 'E2', 'E3', 'E4', 'E5']);


function makeFreshSeed(): number {
  return Math.floor(Math.random() * 900_000) + 1000;
}

export const MasteryGameRunner: React.FC<MasteryGameRunnerProps> = ({
  gameId,
  onExitHref = '#/quest/mastery-games',
  embedded = false,
  onMissionComplete,
}) => {
  const {
    progress,
    lang,
    recordSkillAttempt,
    saveActiveSession,
    clearActiveSession,
    recordLearningEvent,
  } = useApp();

  const game = useMemo(() => getBlueprintGameById(gameId), [gameId]);
  const totalQuestions = embedded ? 4 : 6;
  const sessionKey = game ? `blueprint:${game.gameId}` : '';

  const skillRec = game ? progress.skillMastery[game.skillId] : undefined;
  const skillAccuracy = skillRec ? getAccuracyPercent(skillRec) : 0;
  const skillStatus: MasteryStatus = skillRec?.status ?? 'unassessed';
  const skillNode = game ? getSkillById(game.skillId) : undefined;
  const soundEnabled = progress.quest.soundEnabled;
  const speedModeUnlocked = skillAccuracy >= 80 && (skillRec?.attempts ?? 0) > 0;

  // Initialize session state (restore saved session when not embedded)
  const savedSession = !embedded && sessionKey ? progress.activeSessions[sessionKey] : undefined;

  const [seed, setSeed] = useState<number>(() => savedSession?.seed ?? makeFreshSeed());
  const [qIndex, setQIndex] = useState<number>(() =>
    savedSession ? Math.min(savedSession.qIndex, totalQuestions - 1) : 0
  );
  const [level, setLevel] = useState<GameLevelId>(() =>
    savedSession?.level ?? pickAdaptiveGameLevel(skillRec, skillStatus)
  );
  const [questionLevel, setQuestionLevel] = useState<GameLevelId>(() => savedSession?.level ?? pickAdaptiveGameLevel(skillRec, skillStatus));
  const [correctCount, setCorrectCount] = useState<number>(() => savedSession?.correctCount ?? 0);
  const [hintsUsedTotal, setHintsUsedTotal] = useState<number>(() => savedSession?.hintsUsed ?? 0);
  const [score, setScore] = useState<number>(() => savedSession?.score ?? 0);
  const [resumedBanner, setResumedBanner] = useState<boolean>(Boolean(savedSession && savedSession.qIndex > 0));

  // Per-question state
  const [hintLevel, setHintLevel] = useState<0 | 1 | 2 | 3>(0);
  const [retryToken, setRetryToken] = useState(0);
  const [consecutiveFirstTryCorrect, setConsecutiveFirstTryCorrect] = useState(0);
  const [consecutiveWrong, setConsecutiveWrong] = useState(0);
  const [fullHintsUsedInSession, setFullHintsUsedInSession] = useState(0);
  const [hadWrongThisQ, setHadWrongThisQ] = useState(false);
  const [rapidWrongCount, setRapidWrongCount] = useState(0);
  const [questionSolved, setQuestionSolved] = useState(false);
  const [wrongFeedback, setWrongFeedback] = useState<EngineSubmitPayload | null>(null);
  const [rewardToast, setRewardToast] = useState<BilingualText | null>(null);
  const [levelNotice, setLevelNotice] = useState<BilingualText | null>(null);
  const [speedMode, setSpeedMode] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [finished, setFinished] = useState(false);

  // Anti-guessing & Rescue Mode state
  const [antiGuessModal, setAntiGuessModal] = useState(false);
  const [rescueMode, setRescueMode] = useState<'none' | 'lesson' | 'warmup'>('none');
  const [rescueDoneThisQ, setRescueDoneThisQ] = useState(false);
  const [rescueFillPicked, setRescueFillPicked] = useState<number | null>(null);
  const [rescueFillCorrect, setRescueFillCorrect] = useState(false);
  const [warmupSeedOffset, setWarmupSeedOffset] = useState(0);
  const [warmupFeedback, setWarmupFeedback] = useState<BilingualText | null>(null);

  const qStartRef = useRef<number>(Date.now());
  const sessionLoggedRef = useRef<string | null>(null);

  useEffect(() => {
    if (!game) return;
    if (sessionLoggedRef.current !== `${game.gameId}-${seed}`) {
      sessionLoggedRef.current = `${game.gameId}-${seed}`;
      recordLearningEvent({
        type: 'game_started',
        skillId: game.skillId,
        gameId: game.gameId,
        level,
      });
    }
  }, [game, seed, level, recordLearningEvent]);

  // Reset per-question timer when advancing
  useEffect(() => {
    qStartRef.current = Date.now();
    setElapsedSec(0);
  }, [qIndex, seed, rescueMode]);

  // Optional gentle speed-mode timer (unlocked only >= 80% accuracy)
  useEffect(() => {
    if (!speedMode || finished || questionSolved || rescueMode !== 'none') return;
    const id = window.setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - qStartRef.current) / 1000));
    }, 500);
    return () => window.clearInterval(id);
  }, [speedMode, finished, questionSolved, rescueMode]);

  // Balanced correct-answer letters for the whole session (no guessable rhythm).
  const answerPositions = useMemo(
    () => balancedCorrectPositions(Array(totalQuestions).fill(4), `mastery:${gameId}:${seed}`),
    [gameId, seed, totalQuestions],
  );

  const currentQuestion: BlueprintQuestion | null = useMemo(() => {
    if (!game) return null;
    const generated = generateBlueprintQuestion(game, questionLevel, seed, qIndex, false);
    return shuffleBlueprintQuestion(
      generated,
      `mastery:${game.gameId}:${seed}`,
      answerPositions[qIndex] ?? null,
    );
  }, [game, questionLevel, seed, qIndex, answerPositions]);

  const warmupQuestion: BlueprintQuestion | null = useMemo(() => {
    if (!game || rescueMode !== 'warmup') return null;
    const warmupLevel = Math.max(1, level - 1) as GameLevelId;
    const generated = generateBlueprintQuestion(game, warmupLevel, seed + 77 + warmupSeedOffset, qIndex, true);
    return shuffleBlueprintQuestion(generated, `mastery-warmup:${game.gameId}:${seed + warmupSeedOffset}`);
  }, [game, rescueMode, level, seed, qIndex, warmupSeedOffset]);

  const miniLesson = useMemo(() => {
    if (!currentQuestion) return null;
    return generateRescueMiniLesson(currentQuestion, lang);
  }, [currentQuestion, lang]);

  // Persist active session after meaningful progress
  const persistProgress = useCallback(
    (nextIndex: number, nextScore: number, nextCorrect: number, nextHints: number, nextLevel: GameLevelId) => {
      if (embedded || !game || nextIndex >= totalQuestions) return;
      saveActiveSession({
        id: sessionKey,
        kind: 'blueprint',
        itemId: game.gameId,
        title: game.title,
        qIndex: nextIndex,
        totalQuestions,
        score: nextScore,
        level: nextLevel,
        correctCount: nextCorrect,
        hintsUsed: nextHints,
        seed,
        updatedAt: new Date().toISOString(),
      });
    },
    [embedded, game, saveActiveSession, sessionKey, totalQuestions, seed]
  );

  const openRescueMode = useCallback(() => {
    if (!game) return;
    setRescueMode('lesson');
    setRescueFillPicked(null);
    setRescueFillCorrect(false);
    setRescueDoneThisQ(true);
    setAntiGuessModal(false);
    recordLearningEvent({
      type: 'rescue_entered',
      skillId: game.skillId,
      gameId: game.gameId,
      level,
    });
  }, [game, level, recordLearningEvent]);

  const handleRequestHint = () => {
    if (!game || !currentQuestion || questionSolved || hintLevel >= 3) return;
    const nextHint = (hintLevel + 1) as 1 | 2 | 3;
    setHintLevel(nextHint);
    playPopSound(soundEnabled);
    playGameHaptic('hint', soundEnabled);
    setHintsUsedTotal((prev) => prev + 1);
    recordLearningEvent({
      type: 'hint_used',
      skillId: game.skillId,
      gameId: game.gameId,
      level,
      hintLevel: nextHint,
    });
    if (nextHint === 3) {
      const nextFullHints = fullHintsUsedInSession + 1;
      setFullHintsUsedInSession(nextFullHints);
      if (nextFullHints >= 2 && !rescueDoneThisQ) {
        openRescueMode();
      }
    }
  };

  const handleMainAnswer = (payload: EngineSubmitPayload) => {
    if (!game || !currentQuestion || questionSolved) return;
    const durationMs = Math.max(0, Date.now() - qStartRef.current);

    if (payload.correct) {
      playCorrectChime(soundEnabled);
      playGameHaptic('correct', soundEnabled);
      const isCorrection = hadWrongThisQ;
      const isFirstTryNoFullHint = !hadWrongThisQ && hintLevel < 2;
      const res = recordSkillAttempt({
        skillId: game.skillId,
        questionId: currentQuestion.id,
        correct: true,
        hintLevel,
        isWordProblem: currentQuestion.isWordProblem,
        isBoss: currentQuestion.isBoss,
        durationMs,
        usedVisualStrategy: payload.usedVisualStrategy || hintLevel >= 1,
        wasCorrection: isCorrection,
      });

      recordLearningEvent({
        type: isCorrection ? 'correction_completed' : 'question_answered',
        skillId: game.skillId,
        gameId: game.gameId,
        level,
        correct: true,
        hintLevel,
        durationMs,
      });
      if (res.leveledUpToGreen) {
        recordLearningEvent({ type: 'skill_mastered', skillId: game.skillId, gameId: game.gameId });
      }
      if (currentQuestion.isBoss) {
        recordLearningEvent({
          type: 'boss_attempted',
          skillId: game.skillId,
          gameId: game.gameId,
          level,
          correct: true,
        });
      }

      if (isCorrection) {
        setRewardToast({
          bm: 'Bintang Betulkan diraih! Bagus kerana mencuba hingga berjaya.',
          en: 'Correction Star earned! Awesome job fixing that mistake.',
        });
      } else if (payload.usedVisualStrategy || hintLevel >= 1) {
        setRewardToast({
          bm: 'Bintang Strategi diraih! Guna visual membantu faham lebih dalam.',
          en: 'Strategy Star earned! Visual thinking builds deep mastery.',
        });
      } else {
        setRewardToast(null);
      }

      const nextCorrect = correctCount + 1;
      const nextScore = score + (isFirstTryNoFullHint ? 20 : 12);
      setCorrectCount(nextCorrect);
      setScore(nextScore);
      setQuestionSolved(true);
      setWrongFeedback(null);
      setConsecutiveWrong(0);
      setRapidWrongCount(0);

      let nextLevel = level;
      if (isFirstTryNoFullHint) {
        const nextStreak = consecutiveFirstTryCorrect + 1;
        if (nextStreak >= 2 && level < 5) {
          nextLevel = (level + 1) as GameLevelId;
          setLevel(nextLevel);
          setConsecutiveFirstTryCorrect(0);
          setLevelNotice({
            bm: `Naik tahap ke ${LEVEL_META[nextLevel].bm}!`,
            en: `Levelled up to ${LEVEL_META[nextLevel].en}!`,
          });
          recordLearningEvent({
            type: 'level_up',
            skillId: game.skillId,
            gameId: game.gameId,
            level: nextLevel,
          });
        } else {
          setConsecutiveFirstTryCorrect(nextStreak);
        }
      } else {
        setConsecutiveFirstTryCorrect(0);
      }

      persistProgress(qIndex + 1, nextScore, nextCorrect, hintsUsedTotal, nextLevel);
      return;
    }

    // Wrong answer path: gentle cue, never a harsh buzzer.
    playGentleNudge(soundEnabled);
    playGameHaptic('retry', soundEnabled);
    const isTooFast = durationMs < 1800;
    const nextRapid = isTooFast ? rapidWrongCount + 1 : 0;
    const effectiveErrorType = nextRapid >= 2 ? 'guessing' : payload.errorType ?? 'careless_calc';

    recordSkillAttempt({
      skillId: game.skillId,
      questionId: currentQuestion.id,
      correct: false,
      hintLevel,
      isWordProblem: currentQuestion.isWordProblem,
      isBoss: currentQuestion.isBoss,
      errorType: effectiveErrorType,
      durationMs,
      usedVisualStrategy: payload.usedVisualStrategy,
    });
    recordLearningEvent({
      type: 'question_answered',
      skillId: game.skillId,
      gameId: game.gameId,
      level,
      correct: false,
      errorType: effectiveErrorType,
      hintLevel,
      durationMs,
    });
    recordLearningEvent({
      type: 'feedback_viewed',
      skillId: game.skillId,
      gameId: game.gameId,
      level,
      errorType: effectiveErrorType,
    });

    setHadWrongThisQ(true);
    setConsecutiveFirstTryCorrect(0);
    setWrongFeedback({ ...payload, errorType: effectiveErrorType });
    setRapidWrongCount(nextRapid);

    const nextConsecWrong = consecutiveWrong + 1;
    setConsecutiveWrong(nextConsecWrong);

    // Anti-guessing guard (<1800ms & 2 rapid wrongs)
    if (nextRapid >= 2) {
      setAntiGuessModal(true);
      return;
    }

    // Step down gently & enter Rescue Mode on 2 consecutive wrongs
    if (nextConsecWrong >= 2) {
      if (level > 1) {
        const downLevel = (level - 1) as GameLevelId;
        setLevel(downLevel);
        setLevelNotice({
          bm: `Kita turun sekejap ke ${LEVEL_META[downLevel].bm} supaya lebih mudah.`,
          en: `Stepping gently to ${LEVEL_META[downLevel].en} to build confidence.`,
        });
        recordLearningEvent({
          type: 'level_down',
          skillId: game.skillId,
          gameId: game.gameId,
          level: downLevel,
        });
      }
      if (!rescueDoneThisQ) {
        openRescueMode();
      }
    }
  };

  const handleWarmupAnswer = (payload: EngineSubmitPayload) => {
    if (!payload.correct) {
      playGentleNudge(soundEnabled);
      playGameHaptic('retry', soundEnabled);
      setWarmupFeedback(
        payload.wrongExplanation ?? {
          bm: 'Hampir tepat. Lihat petunjuk langkahnya, kemudian cuba sekali lagi.',
          en: 'Almost there. Look at the step hint, then try once more.',
        }
      );
      return;
    }
    playCompleteSparkle(soundEnabled);
    playGameHaptic('correct', soundEnabled);
    setWarmupFeedback(null);
    setRescueMode('none');
    setWrongFeedback(null);
    setRetryToken((t) => t + 1);
  };

  const handleAdvanceNext = () => {
    if (!game) return;
    if (qIndex + 1 >= totalQuestions) {
      playStageVictory(soundEnabled);
      playGameHaptic('complete', soundEnabled);
      setFinished(true);
      if (!embedded) {
        clearActiveSession(sessionKey);
      }
      if (onMissionComplete) {
        onMissionComplete({ correct: correctCount, total: totalQuestions });
      }
      return;
    }
    setQuestionLevel(level);
    setQIndex((prev) => prev + 1);
    setHintLevel(0);
    setHadWrongThisQ(false);
    setQuestionSolved(false);
    setWrongFeedback(null);
    setRewardToast(null);
    setLevelNotice(null);
    setRescueMode('none');
    setRescueDoneThisQ(false);
    setAntiGuessModal(false);
    setRapidWrongCount(0);
    setResumedBanner(false);
  };

  const handleRestartNewNumbers = () => {
    if (!game) return;
    if (!embedded) {
      clearActiveSession(sessionKey);
    }
    setSeed(makeFreshSeed());
    setQuestionLevel(level);
    setQIndex(0);
    setCorrectCount(0);
    setHintsUsedTotal(0);
    setScore(0);
    setHintLevel(0);
    setHadWrongThisQ(false);
    setQuestionSolved(false);
    setWrongFeedback(null);
    setRewardToast(null);
    setLevelNotice(null);
    setConsecutiveFirstTryCorrect(0);
    setConsecutiveWrong(0);
    setFullHintsUsedInSession(0);
    setRapidWrongCount(0);
    setRescueMode('none');
    setRescueDoneThisQ(false);
    setAntiGuessModal(false);
    setResumedBanner(false);
    setFinished(false);
  };

  // Fallback for unknown gameId
  if (!game || !currentQuestion) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-center space-y-4">
        <ShieldAlert className="mx-auto h-10 w-10 text-[var(--accent-amber)]" />
        <h2 className="font-display text-xl font-extrabold text-[var(--text-primary)]">
          {lang === 'bm' ? 'Permainan tidak ditemui' : 'Game not found'}
        </h2>
        <p className="text-sm text-[var(--text-secondary)]">
          {lang === 'bm'
            ? `ID permainan "${gameId}" tiada dalam katalog.`
            : `Game ID "${gameId}" was not found in the catalog.`}
        </p>
        <a
          href={onExitHref}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 py-2.5 text-sm font-bold text-[var(--bg-canvas)]"
        >
          <ArrowLeft className="h-4 w-4" />
          {lang === 'bm' ? 'Kembali ke Senarai Permainan' : 'Back to Games'}
        </a>
      </div>
    );
  }

  const prereqSkillId = game.prerequisiteSkills[0];
  const prereqSkill = prereqSkillId ? getSkillById(prereqSkillId) : undefined;
  const accuracyPct = Math.round((correctCount / Math.max(1, totalQuestions)) * 100);
  const sessionNextStep = getSessionNextStep({
    correct: correctCount,
    total: totalQuestions,
    hintsUsed: hintsUsedTotal,
    skillTitle: skillNode?.title ?? game.title,
    prerequisiteTitle: prereqSkill?.title,
  });
  const currentStatusMeta = STATUS_META[skillStatus];

  const renderEngine = (q: BlueprintQuestion, onAns: (p: EngineSubmitPayload) => void, keySuffix: string) => {
    const props = {
      question: q,
      lang,
      hintLevel,
      disabled: q === currentQuestion && (questionSolved || antiGuessModal),
      onAnswer: onAns,
    };
    return (
      <Suspense
        fallback={
          <div
            role="status"
            aria-live="polite"
            className="flex min-h-[180px] flex-col items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-6 text-center"
          >
            <Loader2
              aria-hidden="true"
              className="h-6 w-6 animate-spin text-[var(--brand-primary)]"
            />
            <span className="text-xs font-bold text-[var(--text-secondary)]">
              {lang === 'bm' ? 'Memuatkan aktiviti…' : 'Loading activity…'}
            </span>
          </div>
        }
      >
        {ENGINE_A_IDS.has(q.engine) ? (
          <EnginesAView key={`${q.id}-${keySuffix}`} {...props} />
        ) : (
          <EnginesBView key={`${q.id}-${keySuffix}`} {...props} />
        )}
      </Suspense>
    );
  };

  // Victory Summary Screen
  if (finished) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 text-center space-y-6 shadow-sm">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--brand-soft)] text-[var(--brand-primary)]">
          <Trophy className="h-9 w-9" />
        </div>
        <div className="space-y-1.5">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
            {lang === 'bm' ? 'Syabas! Sesi Tamat' : 'Well Done! Session Complete'}
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            {game.title[lang]} · {skillNode?.title[lang]}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3">
            <div className="text-xs font-bold text-[var(--text-secondary)]">
              {lang === 'bm' ? 'Ketepatan' : 'Accuracy'}
            </div>
            <div className="mt-1 font-display text-2xl font-extrabold text-[var(--brand-strong)] tabular-nums">
              {accuracyPct}%
            </div>
            <div className="text-xs text-[var(--text-secondary)] tabular-nums">
              {correctCount}/{totalQuestions}
            </div>
          </div>
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3">
            <div className="text-xs font-bold text-[var(--text-secondary)]">
              {lang === 'bm' ? 'Tahap Dicapai' : 'Level Reached'}
            </div>
            <div className="mt-1 font-display text-lg sm:text-xl font-extrabold text-[var(--text-primary)]">
              {LEVEL_META[level][lang]}
            </div>
          </div>
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3">
            <div className="text-xs font-bold text-[var(--text-secondary)]">
              {lang === 'bm' ? 'Status Kemahiran' : 'Skill Status'}
            </div>
            <div className="mt-1 text-base font-extrabold text-[var(--text-primary)]">
              {currentStatusMeta.dot} {currentStatusMeta.label[lang]}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-bold text-[var(--text-secondary)]">
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--brand-soft)] px-3 py-1.5 text-[var(--brand-strong)]">
            <Star className="h-3.5 w-3.5" />
            {lang === 'bm'
              ? `Bintang Strategi: ${progress.strategyStars}`
              : `Strategy Stars: ${progress.strategyStars}`}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-amber-soft)] px-3 py-1.5 text-[var(--accent-amber)]">
            <Award className="h-3.5 w-3.5" />
            {lang === 'bm'
              ? `Bintang Betulkan: ${progress.correctionStars}`
              : `Correction Stars: ${progress.correctionStars}`}
          </span>
        </div>

        <div className="rounded-2xl border border-[var(--brand-primary)] bg-[var(--brand-soft)] p-4 text-left">
          <div className="font-display text-base font-extrabold text-[var(--brand-strong)]">
            {sessionNextStep.title[lang]}
          </div>
          <p className="mt-1 text-sm text-[var(--text-primary)]">{sessionNextStep.reason[lang]}</p>
          {sessionNextStep.action === 'review-prerequisite' && prereqSkill && (
            <a href={`#/quest/mastery-games/${prereqSkill.primaryGameId}`} className="mt-3 inline-flex min-h-[44px] items-center rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-sm font-bold text-[var(--bg-canvas)]">
              {lang === 'bm' ? 'Ulang Asas Sekarang' : 'Review Basics Now'}
            </a>
          )}
        </div>

        {!embedded && (
          <div className="flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={handleRestartNewNumbers}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 py-2.5 text-sm font-bold text-[var(--bg-canvas)] hover:bg-[var(--brand-strong)]"
            >
              <RefreshCw className="h-4 w-4" />
              {lang === 'bm' ? 'Main Lagi (Nombor Baharu)' : 'Play Again (New Numbers)'}
            </button>
            <a
              href="#/mastery"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-5 py-2.5 text-sm font-bold text-[var(--text-primary)]"
            >
              {lang === 'bm' ? 'Lihat Penguasaan' : 'View Mastery'}
            </a>
            <a
              href={onExitHref}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-2.5 text-sm font-bold text-[var(--text-secondary)]"
            >
              <ArrowLeft className="h-4 w-4" />
              {lang === 'bm' ? 'Semua Permainan' : 'All Games'}
            </a>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="game-mobile-safe mx-auto max-w-3xl space-y-4">
      {/* Header bar */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            {!embedded && (
              <a
                href={onExitHref}
                className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)]"
                aria-label={lang === 'bm' ? 'Kembali' : 'Back'}
              >
                <ArrowLeft className="h-4 w-4" />
              </a>
            )}
            <CikguKiraMascot mood={questionSolved ? 'cheer' : wrongFeedback || rescueMode !== 'none' ? 'coach' : 'think'} size={46} />
            <div className="min-w-0">
              <h2 className="truncate font-display text-lg sm:text-xl font-extrabold text-[var(--text-primary)]">
                {game.title[lang]}
              </h2>
              <div className="text-xs font-medium text-[var(--text-secondary)]">
                {currentStatusMeta.dot} {skillNode?.title[lang]} ·{' '}
                {lang === 'bm'
                  ? `Soalan ${qIndex + 1}/${totalQuestions}`
                  : `Question ${qIndex + 1}/${totalQuestions}`}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Adaptive L1-L5 Pill */}
            <span className="rounded-full border border-[var(--brand-primary)] bg-[var(--brand-soft)] px-3 py-1.5 text-xs font-extrabold text-[var(--brand-strong)]">
              {LEVEL_META[level][lang]}
            </span>

            {/* Opt-in Cabaran Laju unlocked only >= 80% accuracy */}
            {speedModeUnlocked && (
              <button
                type="button"
                onClick={() => setSpeedMode((s) => !s)}
                className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 text-xs font-bold ${
                  speedMode
                    ? 'border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                <Timer className="h-3.5 w-3.5" />
                {speedMode
                  ? `${elapsedSec}s`
                  : lang === 'bm'
                    ? 'Cabaran Laju'
                    : 'Speed Mode'}
              </button>
            )}
          </div>
        </div>

        {/* Progress bar */}
        <div className="space-y-1">
          <div className="game-progress-track h-3 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]" role="progressbar" aria-label={lang === 'bm' ? 'Kemajuan soalan' : 'Question progress'} aria-valuemin={0} aria-valuemax={totalQuestions} aria-valuenow={Math.min(totalQuestions, qIndex + (questionSolved ? 1 : 0))}>
            <div
              className="game-progress-fill h-full rounded-full bg-[var(--brand-primary)]"
              style={{
                width: `${Math.round(((qIndex + (questionSolved ? 1 : 0)) / totalQuestions) * 100)}%`,
              }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] font-bold text-[var(--text-secondary)]">
            <span>
              {lang === 'bm'
                ? `Penguasaan: ${skillAccuracy}%`
                : `Mastery: ${skillAccuracy}%`}
            </span>
            <span className="tabular-nums">
              {lang === 'bm' ? `Skor ${score}` : `Score ${score}`}
            </span>
          </div>
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {Array.from({ length: totalQuestions }).map((_, i) => (
              <span key={i} className={`h-2 flex-1 rounded-full ${i < qIndex || (i === qIndex && questionSolved) ? 'bg-[var(--brand-primary)]' : i === qIndex ? 'bg-[var(--accent-amber)]' : 'bg-[var(--border-subtle)]'}`} />
            ))}
          </div>
          <p className="sr-only" role="status" aria-live="polite">
            {questionSolved ? (lang === 'bm' ? 'Jawapan betul. Baca penerangan, kemudian teruskan.' : 'Correct answer. Read the explanation, then continue.') : wrongFeedback ? (lang === 'bm' ? 'Belum tepat. Baca petunjuk dan cuba lagi.' : 'Not quite yet. Read the hint and try again.') : (lang === 'bm' ? `Soalan ${qIndex + 1} daripada ${totalQuestions}.` : `Question ${qIndex + 1} of ${totalQuestions}.`)}
          </p>
        </div>
      </div>

      {resumedBanner && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--brand-primary)] bg-[var(--brand-soft)] px-4 py-2.5 text-xs font-bold text-[var(--brand-strong)]">
          <span className="inline-flex items-center gap-1.5">
            <Play className="h-3.5 w-3.5" />
            {lang === 'bm'
              ? `Sesi disambung dari soalan ${qIndex + 1}.`
              : `Resumed session at question ${qIndex + 1}.`}
          </span>
          <button
            type="button"
            onClick={handleRestartNewNumbers}
            className="min-h-[44px] inline-flex items-center px-2 underline"
          >
            {lang === 'bm' ? 'Mula semula' : 'Restart'}
          </button>
        </div>
      )}

      {levelNotice && (
        <div className="rounded-xl border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] px-4 py-2.5 text-xs font-bold text-[var(--accent-amber)]">
          <Sparkles className="mr-1.5 inline h-3.5 w-3.5" />
          {levelNotice[lang]}
        </div>
      )}

      {/* Rescue Mode Panel */}
      {rescueMode === 'lesson' && miniLesson && (
        <div className="rounded-2xl border-2 border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] p-5 space-y-4">
          <div className="flex items-start gap-3">
            <HeartHandshake className="mt-0.5 h-6 w-6 shrink-0 text-[var(--accent-amber)]" />
            <div className="space-y-1">
              <h3 className="font-display text-lg font-extrabold text-[var(--text-primary)]">
                {lang === 'bm'
                  ? 'Tak apa. Kita pecahkan soalan ini jadi langkah kecil.'
                  : "It's okay. Let's break this question into small steps."}
              </h3>
              <p className="text-xs font-semibold text-[var(--text-secondary)]">
                {miniLesson.title[lang]}
              </p>
            </div>
          </div>

          <FoundationCoach lang={lang} skillId={currentQuestion.skillId} promptMath={currentQuestion.promptMath} />

          <ol className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-sm text-[var(--text-primary)]">
            {miniLesson.workedSteps.map((st, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--brand-soft)] text-xs font-extrabold text-[var(--brand-strong)]">
                  {idx + 1}
                </span>
                <span className="pt-0.5">
                  <MathExpr expr={st[lang]} />
                </span>
              </li>
            ))}
          </ol>

          <div className="space-y-2">
            <div className="text-sm font-bold text-[var(--text-primary)]">
              <MathExpr expr={miniLesson.fillPrompt[lang]} />
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {rescueFillPicked !== null && !rescueFillCorrect && (
                <p role="status" className="rounded-xl bg-[var(--bg-surface)] px-3 py-2 text-xs font-bold text-[var(--text-primary)]">
                  {lang === 'bm'
                    ? 'Hampir tepat. Baca langkah di atas sekali lagi, kemudian pilih jawapan yang sepadan.'
                    : 'Almost there. Read the steps above once more, then choose the matching answer.'}
                </p>
              )}
              {miniLesson.fillOptions.map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setRescueFillPicked(idx);
                    if (opt.correct) setRescueFillCorrect(true);
                  }}
                  className={`min-h-[46px] rounded-xl border px-4 py-2 text-left text-sm font-bold ${
                    rescueFillPicked === idx
                      ? opt.correct
                        ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                        : 'border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                  }`}
                >
                  <MathExpr expr={opt.label[lang]} />
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {rescueFillCorrect && (
              <button
                type="button"
                onClick={() => {
                  setWarmupSeedOffset((x) => x + 1);
                  setRescueMode('warmup');
                }}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-sm font-bold text-[var(--bg-canvas)]"
              >
                {lang === 'bm' ? 'Cuba 1 Soalan Pemanas Badan' : 'Try 1 Warm-Up Question'}
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setRescueMode('none');
                setRetryToken((t) => t + 1);
              }}
              className="min-h-[46px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-bold text-[var(--text-primary)]"
            >
              {lang === 'bm' ? 'Kembali ke Soalan Utama' : 'Back to Main Question'}
            </button>
            {prereqSkill && (
              <a
                href={`#/quest/mastery-games/${prereqSkill.primaryGameId}`}
                className="min-h-[46px] inline-flex items-center rounded-xl border border-[var(--accent-amber)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-bold text-[var(--accent-amber)]"
              >
                {lang === 'bm'
                  ? `Ulang Asas: ${prereqSkill.title.bm}`
                  : `Review Prereq: ${prereqSkill.title.en}`}
              </a>
            )}
          </div>
        </div>
      )}

      {/* Rescue Warm-up question */}
      {rescueMode === 'warmup' && warmupQuestion && (
        <div className="rounded-2xl border-2 border-[var(--brand-primary)] bg-[var(--bg-surface)] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-full bg-[var(--brand-soft)] px-3 py-1 text-xs font-extrabold text-[var(--brand-strong)]">
              {lang === 'bm' ? 'Pemanas Badan (Lebih Mudah)' : 'Warm-Up Question (Easier)'}
            </span>
            <button
              type="button"
              onClick={() => setRescueMode('none')}
              className="text-xs font-bold text-[var(--text-secondary)] underline min-h-[44px]"
            >
              {lang === 'bm' ? 'Terus ke soalan utama' : 'Skip to main question'}
            </button>
          </div>
          <p className="text-base font-bold text-[var(--text-primary)]">
            <MathExpr expr={warmupQuestion.prompt[lang]} />
          </p>
          {warmupQuestion.promptMath && (
            <div className="rounded-xl bg-[var(--bg-subtle)] p-3 text-center text-lg font-extrabold text-[var(--text-primary)]">
              <MathExpr expr={warmupQuestion.promptMath} />
            </div>
          )}
          {warmupFeedback && (
            <div role="status" className="rounded-xl border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] px-3.5 py-2.5 text-sm font-bold text-[var(--text-primary)]">
              <MathExpr expr={warmupFeedback[lang]} />
            </div>
          )}
          {renderEngine(warmupQuestion, handleWarmupAnswer, 'warmup')}
        </div>
      )}

      {/* Main Question Card */}
      {rescueMode === 'none' && (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4 shadow-sm">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-xs font-semibold text-[var(--text-secondary)]">
            {lang === 'bm'
              ? `Cara belajar: lihat visual dahulu, cuba satu langkah, guna petunjuk bila perlu. Laluan: ${game.progressionSummary.bm}.`
              : `How to learn: look at the visual first, try one step, use a hint when needed. Path: ${game.progressionSummary.en}.`}
          </div>
          {/* Prompt */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              {currentQuestion.isWordProblem && (
                <span className="rounded-full bg-[var(--accent-amber-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--accent-amber)]">
                  {lang === 'bm' ? 'Masalah Berayat' : 'Word Problem'}
                </span>
              )}
              {currentQuestion.isBoss && (
                <span className="rounded-full bg-[var(--danger-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--danger)]">
                  {lang === 'bm' ? 'Cabaran Boss' : 'Boss Challenge'}
                </span>
              )}
            </div>
            <h3 className="text-base sm:text-lg font-extrabold leading-snug text-[var(--text-primary)]">
              <MathExpr expr={currentQuestion.prompt[lang]} />
            </h3>
            {currentQuestion.promptMath && (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 text-center text-xl font-extrabold text-[var(--text-primary)]">
                <MathExpr expr={currentQuestion.promptMath} />
              </div>
            )}
          </div>

          {/* Anti-Guessing Pause Overlay */}
          {antiGuessModal && (
            <div className="rounded-2xl border-2 border-[var(--danger)] bg-[var(--danger-soft)] p-4 space-y-3">
              <div className="flex items-start gap-2.5">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[var(--danger)]" />
                <div className="space-y-1">
                  <div className="text-sm font-extrabold text-[var(--danger)]">
                    {lang === 'bm'
                      ? 'Jom perlahan sekejap — kita Tunjuk Cara bersama!'
                      : "Let's pause a moment — let's walk through the method!"}
                  </div>
                  <p className="text-xs text-[var(--text-primary)]">
                    <MathExpr expr={currentQuestion.hints[2][lang]} />
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setAntiGuessModal(false);
                    setRapidWrongCount(0);
                    setHintLevel(3);
                  }}
                  className="min-h-[44px] rounded-xl bg-[var(--brand-primary)] px-4 text-xs font-bold text-[var(--bg-canvas)]"
                >
                  {lang === 'bm' ? 'Faham! Saya Cuba Lagi' : 'Got it! Let me retry'}
                </button>
                <button
                  type="button"
                  onClick={openRescueMode}
                  className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 text-xs font-bold text-[var(--text-primary)]"
                >
                  {lang === 'bm' ? 'Buka Langkah Kecil' : 'Break into Steps'}
                </button>
              </div>
            </div>
          )}

          {/* Active Hints */}
          {hintLevel > 0 && (
            <div className="space-y-2">
              {currentQuestion.hints.slice(0, hintLevel).map((h, i) => (
                <div
                  key={i}
                  className="feedback-rise rounded-xl border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] px-3.5 py-2.5 text-xs sm:text-sm text-[var(--text-primary)]"
                >
                  <span className="mr-1.5 font-extrabold text-[var(--accent-amber)]">
                    {HINT_TIER_LABELS[i][lang]}:
                  </span>
                  <MathExpr expr={h[lang]} />
                </div>
              ))}
            </div>
          )}

          {/* Interactive Engine */}
          {renderEngine(currentQuestion, handleMainAnswer, `r${retryToken}`)}

          {/* Wrong-Answer Warm Feedback */}
          {wrongFeedback && !questionSolved && (
            <div role="status" aria-live="polite" className="feedback-rise rounded-xl border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] p-3.5 text-sm text-[var(--text-primary)] space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 font-extrabold text-[var(--accent-amber)]">
                <span>
                  {lang === 'bm'
                    ? 'Hampir tepat — cuba betulkan jawapan ini:'
                    : 'Almost there — try fixing this answer:'}
                </span>
                {wrongFeedback.errorType && (
                  <span className="rounded-full bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-bold">
                    {ERROR_TYPE_LABELS[wrongFeedback.errorType][lang]}
                  </span>
                )}
              </div>
              {wrongFeedback.wrongExplanation && (
                <p className="text-xs sm:text-sm">
                  <MathExpr expr={wrongFeedback.wrongExplanation[lang]} />
                </p>
              )}
              <button
                type="button"
                onClick={() => {
                  setWrongFeedback(null);
                  setRetryToken((t) => t + 1);
                }}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--accent-amber)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-bold text-[var(--accent-amber)] hover:bg-[var(--accent-amber-soft)]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {lang === 'bm' ? 'Cuba Lagi' : 'Try Again'}
              </button>
            </div>
          )}

          {/* Solved Explanation & Next */}
          {questionSolved && (
            <div role="status" aria-live="polite" className="feedback-rise quest-pop rounded-2xl border border-[var(--brand-primary)] bg-[var(--brand-soft)] p-4 space-y-3">
              <div className="flex items-start gap-2 text-sm font-extrabold text-[var(--brand-strong)]">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                <span>
                  {lang === 'bm' ? 'Syabas! Jawapan betul.' : 'Awesome! Correct answer.'}
                </span>
              </div>
              {rewardToast && (
                <div className="rounded-lg bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-bold text-[var(--accent-amber)]">
                  <Star className="reward-star-pop mr-1 inline h-4 w-4 fill-current" aria-hidden="true" />
                  {rewardToast[lang]}
                </div>
              )}
              <p className="text-sm text-[var(--text-primary)]">
                <MathExpr expr={currentQuestion.explanation[lang]} />
              </p>
              <button
                type="button"
                onClick={handleAdvanceNext}
                className="game-pressable quest-btn-3d w-full min-h-[52px] inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-sm font-bold text-[var(--bg-canvas)] hover:bg-[var(--brand-strong)]"
              >
                {qIndex + 1 >= totalQuestions
                  ? lang === 'bm'
                    ? 'Lihat Ringkasan'
                    : 'View Summary'
                  : lang === 'bm'
                    ? 'Soalan Seterusnya'
                    : 'Next Question'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Support Bar: 3-Tier Hint + Saya Stuck */}
          {!questionSolved && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
              <button
                type="button"
                disabled={hintLevel >= 3}
                onClick={handleRequestHint}
                className="game-pressable inline-flex min-h-[48px] flex-1 sm:flex-none items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2 text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--accent-amber-soft)] disabled:opacity-50"
              >
                <Lightbulb className="h-4 w-4 text-[var(--accent-amber)]" />
                {hintLevel >= 3
                  ? lang === 'bm'
                    ? 'Semua Petunjuk Dibuka'
                    : 'All Hints Shown'
                  : lang === 'bm'
                    ? `Petunjuk ${hintLevel + 1}/3: ${HINT_TIER_LABELS[Math.min(Math.max(hintLevel, 0), 2) as 0 | 1 | 2].bm}`
                    : `Hint ${hintLevel + 1}/3: ${HINT_TIER_LABELS[Math.min(Math.max(hintLevel, 0), 2) as 0 | 1 | 2].en}`}
              </button>

              <button
                type="button"
                onClick={openRescueMode}
                className="game-pressable inline-flex min-h-[48px] flex-1 sm:flex-none items-center justify-center gap-1.5 rounded-xl border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] px-3.5 py-2 text-xs font-bold text-[var(--accent-amber)]"
              >
                <HelpCircle className="h-4 w-4" />
                {lang === 'bm' ? 'Saya Stuck / Bantu Saya' : 'I am Stuck / Help Me'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
