import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CalendarDays,
  Car,
  CheckCircle2,
  Coffee,
  Coins,
  Compass,
  Crown,
  Flame,
  FlaskConical,
  Gamepad2,
  HelpCircle,
  Layers,
  Loader2,
  Lock,
  Map,
  Maximize2,
  Minimize2,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  Star,
  Unlock,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MathExpr } from '../components/MathExpr';
import { BossGuardianBadge, CikguKiraMascot } from '../components/game/CikguKiraMascot';
import { GameVisualBoard } from '../components/game/GameVisualBoard';
import { InteractiveWorldMap } from '../components/game/InteractiveWorldMap';
import { AvatarPickerBar, PlayerAvatar } from '../components/game/PlayerAvatar';
import { StageWarmupCard } from '../components/game/StageWarmupCard';
import { VisualHintCoach } from '../components/game/VisualHintCoach';
import { ArcadeCardArt } from '../components/game/arcade/ArcadeCardArt';
import { ArcadeGameRunner, prefetchArcadeGame } from '../components/game/arcade/ArcadeRegistry';

const DailyMissionRunner = lazy(() =>
  import('../components/game/DailyMissionRunner').then((m) => ({
    default: m.DailyMissionRunner,
  }))
);
const PlacementModal = lazy(() =>
  import('../components/game/PlacementModal').then((m) => ({
    default: m.PlacementModal,
  }))
);
const MasteryGameRunner = lazy(() =>
  import('../components/game/engines/MasteryGameRunner').then((m) => ({
    default: m.MasteryGameRunner,
  }))
);
import { useApp } from '../context/AppContext';
import { ARCADE_GAMES, getArcadeGameById } from '../data/arcadeCatalog';
import { BLUEPRINT_GAMES } from '../data/blueprintGamesCatalog';
import { evaluateRewardGate } from '../games/initialKGenting/rewardGate';
import { generateStageQuestions } from '../data/questEngine';
import {
  ALL_QUEST_STAGES,
  getNextStage,
  getStageById,
  getWorldById,
  isStageUnlocked,
  QUEST_WORLDS,
} from '../data/questWorlds';
import { getSkillById, getSkillForStageId } from '../data/skillGraph';
import { pickText } from '../i18n/ui';
import type {
  ArcadeAgeBand,
  BilingualText,
  BlueprintEngineId,
  MasteryStatus,
  QuestStage,
  SkillId,
  WorldId,
} from '../types/math';
import {
  formatCountdownMmSs,
  getArcadePassRemainingSeconds,
} from '../utils/tuitionEngine';
import {
  computeArcadeRank,
  getDailyArcadeChallenge,
} from '../utils/arcadeHook';
import {
  getNextRecommendedAction,
  getWeeklyActiveDaysCount,
} from '../utils/masteryEngine';
import { getLocalDateKey } from '../utils/storage';
import {
  playBossHit,
  playCorrectChime,
  playGentleNudge,
  playStageVictory,
} from '../utils/sound';

interface QuestPageProps {
  stageId?: string;
  initialTab?: 'worlds' | 'arcade' | 'mastery-games';
  arcadeGameId?: string;
  blueprintGameId?: string;
  missionMode?: boolean;
}

const ENGINE_IDS: BlueprintEngineId[] = ['E1', 'E2', 'E3', 'E4', 'E5', 'E6', 'E7', 'E8', 'E9', 'E10'];
const ENGINE_LABELS: Record<BlueprintEngineId, BilingualText> = {
  E1: { bm: 'Kumpulan & Agihan', en: 'Groups & Sharing' },
  E2: { bm: 'Garis Nombor', en: 'Number Line' },
  E3: { bm: 'Blok & Nilai Tempat', en: 'Blocks & Place Value' },
  E4: { bm: 'Padanan & Sifir', en: 'Matching & Tables' },
  E5: { bm: 'Isih & Kelaskan', en: 'Sort & Classify' },
  E6: { bm: 'Koordinat & Grid', en: 'Coords & Grid' },
  E7: { bm: 'Wang & Diskaun', en: 'Money & Discounts' },
  E8: { bm: 'Jam & Sukatan', en: 'Clock & Measurement' },
  E9: { bm: 'Pecahan', en: 'Fractions' },
  E10: { bm: 'Masalah Berayat & Campuran', en: 'Word Problems & Mixed' },
};
const BOSS_PREREQ_SKILLS: SkillId[] = ['add_regrouping', 'sub_borrow', 'sifir_2_9', 'fractions_basic'];

function resolveActionHref(href: string): string {
  if (href === '/diagnostik') return '#/quest';
  if (href === '/misi-harian') return '#/quest/mission';
  if (href.startsWith('/permainan/')) {
    return `#/quest/play/${href.slice('/permainan/'.length)}`;
  }
  return href.startsWith('#') ? href : `#${href}`;
}

function StarRow({ count, size = 'sm' }: { count: number; size?: 'sm' | 'lg' }) {
  const dim = size === 'lg' ? 'h-7 w-7' : 'h-4 w-4';
  return (
    <div role="img" className="inline-flex items-center gap-1" aria-label={`${count}/3 stars`}>
      {[1, 2, 3].map((n) => (
        <Star
          key={n}
          aria-hidden="true"
          className={`${dim} ${
            n <= count
              ? 'fill-[var(--accent-amber)] text-[var(--accent-amber)]'
              : 'text-[var(--border-subtle)]'
          }`}
        />
      ))}
    </div>
  );
}

function ConfettiBurst() {
  const pieces = [
    { left: '15%', delay: '0ms', color: 'var(--brand-primary)' },
    { left: '32%', delay: '60ms', color: 'var(--accent-amber)' },
    { left: '50%', delay: '20ms', color: 'var(--brand-primary)' },
    { left: '68%', delay: '90ms', color: 'var(--accent-amber)' },
    { left: '84%', delay: '40ms', color: 'var(--brand-strong)' },
  ];
  return (
    <div aria-hidden="true" className="pointer-events-none relative h-0 overflow-visible">
      {pieces.map((p, idx) => (
        <span
          key={idx}
          className="quest-confetti-piece absolute -top-2 h-2.5 w-2.5 rounded-sm"
          style={{
            left: p.left,
            animationDelay: p.delay,
            backgroundColor: p.color,
          }}
        />
      ))}
    </div>
  );
}

function StageArena({ stage }: { stage: QuestStage }) {
  const {
    lang,
    t,
    progress,
    recordQuestStageResult,
    recordSkillAttempt,
    saveActiveSession,
    clearActiveSession,
    setQuestSoundEnabled,
  } = useApp();

  const soundEnabled = progress.quest.soundEnabled;
  const world = getWorldById(stage.worldId);
  const arenaRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const sessionKey = `quest:${stage.id}`;
  const savedSession = progress.activeSessions[sessionKey];
  const mappedSkill = useMemo(() => getSkillForStageId(stage.id), [stage.id]);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFullscreenChange);
    };
  }, []);

  const toggleFullscreen = () => {
    try {
      if (document.fullscreenElement) {
        void document.exitFullscreen?.();
      } else {
        void arenaRef.current?.requestFullscreen?.();
      }
    } catch {
      // Fullscreen API unavailable or blocked in this environment
    }
  };

  const [runSeed, setRunSeed] = useState(() => savedSession?.seed ?? Math.floor(Math.random() * 900_000) + 101);
  const [warmupDone, setWarmupDone] = useState(() => Boolean(savedSession && savedSession.qIndex > 0));
  const questions = useMemo(() => generateStageQuestions(stage.id, runSeed), [stage.id, runSeed]);
  const warmupSample = useMemo(() => generateStageQuestions(stage.id, 777)[0], [stage.id]);

  const [qIdx, setQIdx] = useState(() =>
    savedSession ? Math.min(savedSession.qIndex, Math.max(0, stage.questionCount - 1)) : 0
  );
  const [hintLevel, setHintLevel] = useState<0 | 1 | 2>(0);
  const [wrongAttemptsOnCurrent, setWrongAttemptsOnCurrent] = useState<number[]>([]);
  const [answeredCorrect, setAnsweredCorrect] = useState(false);
  const [firstTryCorrectCount, setFirstTryCorrectCount] = useState(
    () => savedSession?.correctCount ?? 0
  );
  const [totalHintsUsed, setTotalHintsUsed] = useState(() => savedSession?.hintsUsed ?? 0);
  const [combo, setCombo] = useState(0);
  const [victoryResult, setVictoryResult] = useState<{
    stars: 1 | 2 | 3;
    accuracy: number;
    xpEarned: number;
  } | null>(null);
  const prevStageRef = useRef(stage.id);
  const prevSeedRef = useRef(runSeed);

  useEffect(() => {
    if (prevStageRef.current !== stage.id) {
      prevStageRef.current = stage.id;
      const nextSaved = progress.activeSessions[`quest:${stage.id}`];
      const nextSeed = nextSaved?.seed ?? Math.floor(Math.random() * 900_000) + 101;
      setRunSeed(nextSeed);
      setWarmupDone(Boolean(nextSaved && nextSaved.qIndex > 0));
      setQIdx(nextSaved ? Math.min(nextSaved.qIndex, Math.max(0, stage.questionCount - 1)) : 0);
      setHintLevel(0);
      setWrongAttemptsOnCurrent([]);
      setAnsweredCorrect(false);
      setFirstTryCorrectCount(nextSaved?.correctCount ?? 0);
      setTotalHintsUsed(nextSaved?.hintsUsed ?? 0);
      setCombo(0);
      setVictoryResult(null);
      prevSeedRef.current = nextSeed;
    } else if (prevSeedRef.current !== runSeed) {
      prevSeedRef.current = runSeed;
      setQIdx(0);
      setHintLevel(0);
      setWrongAttemptsOnCurrent([]);
      setAnsweredCorrect(false);
      setFirstTryCorrectCount(0);
      setTotalHintsUsed(0);
      setCombo(0);
      setVictoryResult(null);
    }
  }, [stage.id, stage.questionCount, runSeed, progress.activeSessions]);

  const currentQ = questions[qIdx];
  const nextStage = getNextStage(stage.id);

  const handleSelectOption = useCallback(
    (optIdx: number) => {
      if (!currentQ || answeredCorrect) return;
      if (wrongAttemptsOnCurrent.includes(optIdx)) return;

      if (optIdx === currentQ.correctIndex) {
        if (stage.isBoss) {
          playBossHit(soundEnabled);
        } else {
          playCorrectChime(soundEnabled);
        }
        const wasFirstTry = wrongAttemptsOnCurrent.length === 0;
        if (wasFirstTry) {
          setFirstTryCorrectCount((c) => c + 1);
          setCombo((c) => c + 1);
        } else {
          setCombo(0);
        }
        if (mappedSkill) {
          recordSkillAttempt({
            skillId: mappedSkill.id,
            questionId: `quest:${stage.id}:${runSeed}:${qIdx}`,
            correct: wasFirstTry,
            hintLevel,
            isBoss: stage.isBoss,
            usedVisualStrategy: hintLevel >= 1,
            wasCorrection: !wasFirstTry,
          });
        }
        setAnsweredCorrect(true);
      } else {
        playGentleNudge(soundEnabled);
        setCombo(0);
        setWrongAttemptsOnCurrent((prev) => [...prev, optIdx]);
        if (mappedSkill && wrongAttemptsOnCurrent.length === 0) {
          recordSkillAttempt({
            skillId: mappedSkill.id,
            questionId: `quest:${stage.id}:${runSeed}:${qIdx}:miss`,
            correct: false,
            hintLevel,
            isBoss: stage.isBoss,
          });
        }
        if (hintLevel === 0) {
          setHintLevel(1);
          setTotalHintsUsed((h) => h + 1);
        } else if (hintLevel === 1) {
          setHintLevel(2);
          setTotalHintsUsed((h) => h + 1);
        }
      }
    },
    [
      answeredCorrect,
      currentQ,
      hintLevel,
      mappedSkill,
      qIdx,
      recordSkillAttempt,
      runSeed,
      soundEnabled,
      stage.id,
      stage.isBoss,
      wrongAttemptsOnCurrent,
    ]
  );

  const handleManualHint = () => {
    if (answeredCorrect) return;
    if (hintLevel < 2) {
      const nextLvl = (hintLevel + 1) as 1 | 2;
      setHintLevel(nextLvl);
      setTotalHintsUsed((h) => h + 1);
    }
  };

  const handleAdvance = useCallback(() => {
    if (victoryResult) return;
    if (qIdx + 1 < questions.length) {
      const nextIdx = qIdx + 1;
      saveActiveSession({
        id: sessionKey,
        kind: 'quest',
        itemId: stage.id,
        title: stage.title,
        qIndex: nextIdx,
        totalQuestions: questions.length,
        score: firstTryCorrectCount * 10,
        correctCount: firstTryCorrectCount,
        hintsUsed: totalHintsUsed,
        seed: runSeed,
        updatedAt: new Date().toISOString(),
      });
      setQIdx(nextIdx);
      setHintLevel(0);
      setWrongAttemptsOnCurrent([]);
      setAnsweredCorrect(false);
    } else {
      const res = recordQuestStageResult({
        stageId: stage.id,
        correctCount: firstTryCorrectCount,
        totalQuestions: questions.length,
        hintsUsed: totalHintsUsed,
        xpReward: stage.xpReward,
      });
      clearActiveSession(sessionKey);
      playStageVictory(soundEnabled);
      setVictoryResult(res);
    }
  }, [
    clearActiveSession,
    firstTryCorrectCount,
    qIdx,
    questions.length,
    recordQuestStageResult,
    runSeed,
    saveActiveSession,
    sessionKey,
    soundEnabled,
    stage.id,
    stage.title,
    stage.xpReward,
    totalHintsUsed,
    victoryResult,
  ]);

  // Keyboard shortcuts: 1-4 to pick options, Enter to advance
  useEffect(() => {
    if (!warmupDone || victoryResult || !currentQ) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (!answeredCorrect && ['1', '2', '3', '4'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        if (idx < currentQ.options.length) {
          handleSelectOption(idx);
        }
      } else if (answeredCorrect && e.key === 'Enter') {
        e.preventDefault();
        handleAdvance();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [answeredCorrect, currentQ, handleAdvance, handleSelectOption, victoryResult, warmupDone]);

  const handleReplay = () => {
    clearActiveSession(sessionKey);
    setWarmupDone(true);
    setRunSeed((s) => s + 17);
  };

  if (!warmupDone && warmupSample && !victoryResult) {
    return (
      <StageWarmupCard
        stage={stage}
        sampleQuestion={warmupSample}
        onStart={() => setWarmupDone(true)}
      />
    );
  }

  if (!currentQ) {
    return null;
  }

  if (victoryResult) {
    return (
      <div className="mx-auto max-w-2xl space-y-6 px-4 py-8 sm:px-6 quest-pop">
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-center space-y-5 shadow-sm sm:p-8">
          <ConfettiBurst />
          <div className="mx-auto flex items-center justify-center gap-3">
            <PlayerAvatar
              avatarId={progress.quest.avatarId}
              size={54}
              mood="cheer"
              crowned={victoryResult.stars === 3}
            />
            <CikguKiraMascot mood="cheer" size={56} />
            <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--brand-soft)] text-[var(--brand-strong)]">
              {stage.isBoss ? <Crown className="h-7 w-7" /> : <Award className="h-7 w-7" />}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-bold text-[var(--brand-strong)]">
              {pickText(world.title, lang)} · {t.quest.stageLabel} {stage.globalOrder}
            </div>
            <h1 className="font-display text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
              {stage.isBoss ? t.quest.victoryBossTitle : t.quest.victoryTitle}
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">
              {pickText(stage.title, lang)}
            </p>
          </div>

          <div className="py-1">
            <StarRow count={victoryResult.stars} size="lg" />
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
              <div className="text-xs font-semibold text-[var(--text-secondary)]">
                {t.quest.accuracyLabel}
              </div>
              <div className="mt-1 font-display text-2xl font-extrabold text-[var(--text-primary)] tabular-nums">
                {victoryResult.accuracy}%
              </div>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
              <div className="text-xs font-semibold text-[var(--text-secondary)]">
                {t.quest.xpEarnedLabel}
              </div>
              <div className="mt-1 font-display text-2xl font-extrabold text-[var(--brand-strong)] tabular-nums">
                +{victoryResult.xpEarned} XP
              </div>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
              <div className="text-xs font-semibold text-[var(--text-secondary)]">
                {t.quest.starsEarnedLabel}
              </div>
              <div className="mt-1 font-display text-2xl font-extrabold text-[var(--accent-amber)] tabular-nums">
                {victoryResult.stars} / 3 ★
              </div>
            </div>
          </div>

          {stage.isBoss && (
            <div className="rounded-xl border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] px-4 py-3 text-xs font-bold text-[var(--accent-amber)]">
              {t.quest.worldBadgeUnlocked}: {pickText(world.badgeName, lang)}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {nextStage && (
              <a
                href={`#/quest/${nextStage.id}`}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 py-3 text-sm font-bold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors"
              >
                {t.quest.nextStageBtn}: {pickText(nextStage.title, lang)}
                <ArrowRight className="h-4 w-4" />
              </a>
            )}
            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-3 text-sm font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
            >
              <RotateCcw className="h-4 w-4" />
              {t.quest.replayNewNumbers}
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 border-t border-[var(--border-subtle)] pt-4 text-xs font-semibold">
            <a
              href="#/quest"
              className="inline-flex items-center gap-1 text-[var(--text-secondary)] hover:text-[var(--brand-strong)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {t.quest.backToMap}
            </a>
            {stage.linkedChapterId && (
              <a
                href={`#/chapter/${stage.linkedChapterId}`}
                className="inline-flex items-center gap-1 text-[var(--brand-strong)] hover:underline"
              >
                <BookOpen className="h-3.5 w-3.5" />
                {t.quest.reviewNotesBtn}
              </a>
            )}
            {stage.linkedLabId && (
              <a
                href={`#/labs/${stage.linkedLabId}`}
                className="inline-flex items-center gap-1 text-[var(--brand-strong)] hover:underline"
              >
                <FlaskConical className="h-3.5 w-3.5" />
                {t.quest.openLabBtn}
              </a>
            )}
          </div>
        </section>
      </div>
    );
  }

  const remainingShield = Math.max(0, questions.length - qIdx - (answeredCorrect ? 1 : 0));
  const mascotMood = answeredCorrect
    ? 'cheer'
    : hintLevel >= 1
      ? 'coach'
      : stage.isBoss
        ? 'boss'
        : 'think';

  return (
    <div
      ref={arenaRef}
      className={`mx-auto max-w-3xl space-y-3.5 px-4 py-4 sm:px-6 ${
        isFullscreen ? 'min-h-screen bg-[var(--bg-canvas)] overflow-y-auto' : ''
      }`}
    >
      {/* Compact Single-Viewport Top HUD */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <a
              href="#/quest"
              aria-label={t.quest.backToMap}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
            >
              <ArrowLeft className="h-4 w-4" />
            </a>
            <PlayerAvatar
              avatarId={progress.quest.avatarId}
              size={36}
              mood={answeredCorrect ? 'cheer' : 'think'}
              crowned={combo >= 3}
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                <span className="rounded bg-[var(--brand-soft)] px-1.5 py-0.5 text-[var(--brand-strong)]">
                  {pickText(world.yearLabel, lang)}
                </span>
                <span className="truncate text-[var(--text-secondary)]">
                  {pickText(stage.skillTag, lang)}
                </span>
                {stage.isBoss && (
                  <span className="inline-flex items-center gap-1 rounded bg-[var(--accent-amber-soft)] px-1.5 py-0.5 text-[var(--accent-amber)]">
                    <Crown className="h-3 w-3" />
                    {t.quest.bossTag}
                  </span>
                )}
              </div>
              <h1 className="truncate font-display text-base font-extrabold text-[var(--text-primary)] sm:text-lg">
                {pickText(stage.title, lang)}
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {combo >= 2 && (
              <span className="quest-pop inline-flex items-center gap-1 rounded-lg bg-[var(--accent-amber-soft)] px-2 py-1 text-xs font-extrabold text-[var(--accent-amber)] tabular-nums">
                <Flame className="h-3.5 w-3.5" />
                ×{combo}
              </span>
            )}
            <span className="rounded-lg bg-[var(--bg-subtle)] px-2.5 py-1 text-xs font-extrabold text-[var(--text-primary)] tabular-nums">
              {stage.isBoss
                ? `${t.quest.bossShieldLabel}: ${remainingShield}/${questions.length}`
                : `${t.quest.questionProgress} ${qIdx + 1}/${questions.length}`}
            </span>
            <button
              type="button"
              onClick={() => setQuestSoundEnabled(!soundEnabled)}
              aria-label={soundEnabled ? t.quest.soundOn : t.quest.soundOff}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
            >
              {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? t.arcade.fullscreenExit : t.arcade.fullscreenEnter}
              title={isFullscreen ? t.arcade.fullscreenExit : t.arcade.fullscreenEnter}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
            >
              {isFullscreen ? (
                <Minimize2 className="h-3.5 w-3.5" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* Progress / Boss Shield Bar */}
        {stage.isBoss ? (
          <div className="flex items-center gap-2">
            <BossGuardianBadge worldId={stage.worldId} hitFlash={answeredCorrect} />
            <div className="grid flex-1 grid-cols-6 gap-1.5">
              {questions.map((_, i) => {
                const broken = i < qIdx || (i === qIdx && answeredCorrect);
                return (
                  <div
                    key={i}
                    className={`h-2.5 rounded-full transition-colors ${
                      broken ? 'bg-[var(--brand-primary)]' : 'bg-[var(--accent-amber)]'
                    }`}
                  />
                );
              })}
            </div>
            <Shield className="h-4 w-4 shrink-0 text-[var(--accent-amber)]" />
          </div>
        ) : (
          <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
            <div
              className="h-full rounded-full bg-[var(--brand-primary)] transition-[width] duration-200"
              style={{
                width: `${((qIdx + (answeredCorrect ? 1 : 0)) / questions.length) * 100}%`,
              }}
            />
          </div>
        )}
      </section>

      {/* Active Visual Question Card */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-4 sm:p-5">
        <GameVisualBoard
          spec={currentQ.visual}
          lang={lang}
          hintLevel={hintLevel}
          revealed={answeredCorrect}
          questionKey={currentQ.id}
        />

        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <CikguKiraMascot mood={mascotMood} size={40} />
            <div className="space-y-1 min-w-0">
              <h2 className="font-display text-base font-bold text-[var(--text-primary)] sm:text-lg">
                <MathExpr expr={pickText(currentQ.prompt, lang)} />
              </h2>
              {currentQ.promptMath && (
                <div className="text-base font-extrabold text-[var(--brand-strong)]">
                  <MathExpr expr={currentQ.promptMath} />
                </div>
              )}
            </div>
          </div>

          {!answeredCorrect && hintLevel < 2 && (
            <button
              type="button"
              onClick={handleManualHint}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] px-3 py-2 text-xs font-bold text-[var(--accent-amber)] hover:opacity-90"
            >
              <HelpCircle className="h-4 w-4" />
              {t.quest.hintBtn} ({hintLevel + 1}/2)
            </button>
          )}
        </div>

        {/* Progressive Visual Scaffolding Hints */}
        {hintLevel >= 1 && (
          <div className="space-y-2 quest-pop">
            <div className="rounded-xl border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] p-3.5 text-xs sm:text-sm">
              <div className="font-bold text-[var(--accent-amber)]">{t.quest.hint1Title}</div>
              <p className="mt-1 text-[var(--text-primary)]">
                <MathExpr expr={pickText(currentQ.hint1, lang)} />
              </p>
              <VisualHintCoach spec={currentQ.visual} lang={lang} hintLevel={1} />
            </div>
            {hintLevel >= 2 && (
              <div className="rounded-xl border border-[var(--brand-primary)] bg-[var(--brand-soft)] p-3.5 text-xs sm:text-sm">
                <div className="font-bold text-[var(--brand-strong)]">{t.quest.hint2Title}</div>
                <p className="mt-1 text-[var(--text-primary)]">
                  <MathExpr expr={pickText(currentQ.hint2, lang)} />
                </p>
                <VisualHintCoach spec={currentQ.visual} lang={lang} hintLevel={2} />
              </div>
            )}
          </div>
        )}

        {/* Zero-shame gentle nudge */}
        {!answeredCorrect && wrongAttemptsOnCurrent.length > 0 && (
          <p className="text-xs font-semibold text-[var(--accent-amber)]">
            {t.quest.gentleRetry}
          </p>
        )}

        {/* Chunky Answer Tiles */}
        <div className="grid gap-2.5 sm:grid-cols-2">
          {currentQ.options.map((opt, optIdx) => {
            const isTriedWrong = wrongAttemptsOnCurrent.includes(optIdx);
            const isCorrect = answeredCorrect && optIdx === currentQ.correctIndex;

            return (
              <button
                key={optIdx}
                type="button"
                disabled={isTriedWrong || answeredCorrect}
                onClick={() => handleSelectOption(optIdx)}
                className={`quest-btn-3d flex items-center justify-between gap-2 rounded-xl border px-4 py-3 text-left text-sm font-bold transition-colors sm:text-base ${
                  isCorrect
                    ? 'quest-pop border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                    : isTriedWrong
                      ? 'quest-nudge border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] opacity-55 line-through'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)]'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-extrabold text-[var(--text-secondary)] tabular-nums"
                  >
                    {optIdx + 1}
                  </span>
                  <span className="min-w-0 break-words">
                    <MathExpr expr={pickText(opt, lang)} />
                  </span>
                </span>
                {isCorrect && <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--brand-primary)]" />}
              </button>
            );
          })}
        </div>

        {/* Correct Celebration & Advance */}
        {answeredCorrect && (
          <div className="quest-pop relative flex flex-col gap-3 rounded-xl border border-[var(--brand-primary)] bg-[var(--brand-soft)] p-3.5 sm:flex-row sm:items-center sm:justify-between">
            <ConfettiBurst />
            <div className="space-y-0.5">
              <div className="text-sm font-extrabold text-[var(--brand-strong)]">
                {t.quest.correctPraise}
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-primary)] sm:text-sm">
                <MathExpr expr={pickText(currentQ.explanation, lang)} />
              </p>
            </div>
            <button
              type="button"
              onClick={handleAdvance}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 py-2.5 text-sm font-bold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors"
            >
              {qIdx + 1 < questions.length ? t.quest.nextQuestion : t.quest.finishStage}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

export function QuestPage({
  stageId,
  initialTab,
  arcadeGameId,
  blueprintGameId,
  missionMode,
}: QuestPageProps) {
  const {
    lang,
    t,
    selectedYear,
    progress,
    hasParentPin,
    setParentPin,
    verifyParentPin,
    setQuestSoundEnabled,
    setQuestUnlockAll,
    setQuestAvatar,
    redeemArcadePass,
  } = useApp();
  const isBm = lang === 'bm';
  const [passTick, setPassTick] = useState(0);
  const tuitionTokens = progress.tuition?.tokens ?? 0;
  const activePassUntil = progress.tuition?.activePassUntil ?? null;
  const passRemainingSeconds = useMemo(
    () => {
      void passTick;
      return getArcadePassRemainingSeconds(progress.tuition);
    },
    [passTick, progress.tuition]
  );
  const rewardGate = useMemo(
    () => {
      void passTick;
      return evaluateRewardGate(progress, selectedYear);
    },
    [passTick, progress, selectedYear]
  );

  useEffect(() => {
    if (!activePassUntil || activePassUntil <= Date.now()) return;
    const id = window.setInterval(() => {
      setPassTick((tVal) => tVal + 1);
      if (activePassUntil <= Date.now()) {
        window.clearInterval(id);
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [activePassUntil]);
  const [placementOpen, setPlacementOpen] = useState(false);
  const [pinGateOpen, setPinGateOpen] = useState(false);
  const [parentCheckInput, setParentCheckInput] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [pinConfirmInput, setPinConfirmInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [activeTab, setActiveTab] = useState<'worlds' | 'arcade' | 'mastery-games'>(
    initialTab ?? (arcadeGameId ? 'arcade' : 'worlds')
  );
  const [ageFilter, setAgeFilter] = useState<'all' | ArcadeAgeBand>('all');
  const [mgFilter, setMgFilter] = useState<'mvp' | 'all' | 'y12' | 'y34' | 'y56'>('mvp');
  const [engineFilter, setEngineFilter] = useState<'all' | BlueprintEngineId>('all');

  const closePinGate = useCallback(() => {
    setPinGateOpen(false);
    setParentCheckInput('');
    setPinInput('');
    setPinConfirmInput('');
    setPinError('');
  }, []);

  useEffect(() => {
    if (!pinGateOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closePinGate();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pinGateOpen, closePinGate]);

  const handleUnlockAllToggle = () => {
    if (progress.quest.unlockAllMode) {
      setQuestUnlockAll(false);
      return;
    }
    setParentCheckInput('');
    setPinInput('');
    setPinConfirmInput('');
    setPinError('');
    setPinGateOpen(true);
  };

  const handlePinGateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasParentPin) {
      if (parentCheckInput.trim() !== '84') {
        setPinError(
          isBm
            ? 'Jawapan semakan ibu bapa belum tepat. Cuba kira semula 14 × 6.'
            : 'Parent check answer is not quite right. Please recalculate 14 × 6.'
        );
        return;
      }
      if (!/^\d{4}$/.test(pinInput)) {
        setPinError(
          isBm
            ? 'Sila masukkan PIN tepat 4 digit nombor (contoh: 2468).'
            : 'Please enter an exact 4-digit numeric PIN (e.g. 2468).'
        );
        return;
      }
      if (pinConfirmInput !== pinInput) {
        setPinError(
          isBm
            ? 'Pengesahan PIN tidak sepadan. Sila semak semula.'
            : 'PIN confirmation does not match. Please try again.'
        );
        return;
      }
      setParentPin(pinInput);
      setQuestUnlockAll(true);
      closePinGate();
      return;
    }

    if (!/^\d{4}$/.test(pinInput) || !verifyParentPin(pinInput)) {
      setPinError(
        isBm
          ? 'PIN tidak sah. Sila cuba PIN 4 digit yang telah ditetapkan.'
          : 'Incorrect PIN. Please enter the 4-digit PIN you previously set.'
      );
      return;
    }
    setQuestUnlockAll(true);
    closePinGate();
  };

  // Next recommended unlocked stage without stars yet
  const upNextStage =
    ALL_QUEST_STAGES.find(
      (st) => isStageUnlocked(st.id, progress.quest) && !progress.quest.stageStars[st.id]
    ) ?? ALL_QUEST_STAGES[0]!;
  const [activeMapWorldId, setActiveMapWorldId] = useState<WorldId>(upNextStage.worldId);

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    } else if (!arcadeGameId) {
      setActiveTab('worlds');
    }
  }, [initialTab, arcadeGameId]);

  if (missionMode) {
    return (
      <div className="mx-auto max-w-4xl space-y-4 px-4 py-6 sm:px-6">
        <a
          href="#/quest"
          className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-[var(--brand-strong)] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t.quest.backToMap}</span>
        </a>
        <Suspense
          fallback={
            <div
              role="status"
              aria-live="polite"
              className="flex min-h-[260px] flex-col items-center justify-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-center"
            >
              <Loader2
                aria-hidden="true"
                className="h-7 w-7 animate-spin text-[var(--brand-primary)]"
              />
              <span className="text-sm font-bold text-[var(--text-secondary)]">
                {lang === 'bm' ? 'Memuatkan misi harian…' : 'Loading daily mission…'}
              </span>
            </div>
          }
        >
          <DailyMissionRunner />
        </Suspense>
      </div>
    );
  }

  if (blueprintGameId) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-5 sm:px-6">
        <Suspense
          fallback={
            <div
              role="status"
              aria-live="polite"
              className="flex min-h-[300px] flex-col items-center justify-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-center"
            >
              <Loader2
                aria-hidden="true"
                className="h-7 w-7 animate-spin text-[var(--brand-primary)]"
              />
              <span className="text-sm font-bold text-[var(--text-secondary)]">
                {lang === 'bm' ? 'Memuatkan permainan…' : 'Loading game…'}
              </span>
            </div>
          }
        >
          <MasteryGameRunner key={blueprintGameId} gameId={blueprintGameId} onExitHref="#/quest/mastery-games" />
        </Suspense>
      </div>
    );
  }

  const activeArcadeGame = arcadeGameId ? getArcadeGameById(arcadeGameId) : undefined;
  if (activeArcadeGame) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6">
        <ArcadeGameRunner gameId={activeArcadeGame.id} />
      </div>
    );
  }

  const activeStage = stageId ? getStageById(stageId) : undefined;
  if (activeStage) {
    return <StageArena stage={activeStage} />;
  }

  const todayKey = getLocalDateKey();
  const missionDoneToday =
    progress.dailyMission?.dateKey === todayKey && Boolean(progress.dailyMission.completedAt);
  const weeklyDays = getWeeklyActiveDaysCount(progress.activeDates);
  const nextAction = getNextRecommendedAction(progress);
  const nextActionHref = resolveActionHref(nextAction.href);

  const missingBossPrereqs = BOSS_PREREQ_SKILLS.filter((sid) => {
    const st = progress.skillMastery[sid]?.status;
    return st !== 'yellow' && st !== 'green';
  });
  const bossUnlocked = progress.quest.unlockAllMode || missingBossPrereqs.length === 0;
  const firstMissingPrereqTitle = missingBossPrereqs[0]
    ? pickText(getSkillById(missingBossPrereqs[0]).title, lang)
    : '';

  const masteryStatusMeta: Record<MasteryStatus, { dot: string; label: string; cls: string }> = {
    green: {
      dot: '🟢',
      label: isBm ? 'Kukuh' : 'Strong',
      cls: 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]',
    },
    yellow: {
      dot: '🟡',
      label: isBm ? 'Sedang bina' : 'Building',
      cls: 'border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]',
    },
    red: {
      dot: '🔴',
      label: isBm ? 'Perlu latih' : 'Needs practice',
      cls: 'border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)]',
    },
    unassessed: {
      dot: '⚪',
      label: isBm ? 'Belum dinilai' : 'Unassessed',
      cls: 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]',
    },
  };

  const starterGamesCount = BLUEPRINT_GAMES.filter((g) => g.isMvp).length;
  const filteredMasteryGames = BLUEPRINT_GAMES.filter((g) => {
    if (mgFilter === 'mvp' && !g.isMvp) return false;
    if (mgFilter === 'y12' && !g.tahun.some((y) => y === 1 || y === 2)) return false;
    if (mgFilter === 'y34' && !g.tahun.some((y) => y === 3 || y === 4)) return false;
    if (mgFilter === 'y56' && !g.tahun.some((y) => y === 5 || y === 6)) return false;
    if (engineFilter !== 'all' && g.engine !== engineFilter && g.secondaryEngine !== engineFilter) {
      return false;
    }
    return true;
  });

  const totalStars = Object.values(progress.quest.stageStars).reduce((s, v) => s + v, 0);
  const maxStars = ALL_QUEST_STAGES.length * 3;
  const arcadeRecords = progress.quest.arcadeRecords ?? {};
  const arcadeStars = Object.values(arcadeRecords).reduce((s, rec) => s + rec.bestStars, 0);
  const maxArcadeStars = ARCADE_GAMES.length * 3;
  const arcadePlayedCount = Object.values(arcadeRecords).filter((rec) => rec.plays > 0).length;
  const arcadeRank = computeArcadeRank(arcadeRecords);
  const dailyChallenge = getDailyArcadeChallenge(todayKey, arcadeRecords);

  const rankTitle =
    totalStars >= 60
      ? t.quest.ranks.champion
      : totalStars >= 36
        ? t.quest.ranks.knight
        : totalStars >= 12
          ? t.quest.ranks.explorer
          : t.quest.ranks.seedling;

  const upNextWorld = getWorldById(upNextStage.worldId);

  const handleJumpToWorld = (worldId: WorldId) => {
    setPlacementOpen(false);
    const firstStage = getWorldById(worldId).stages[0];
    if (firstStage) {
      window.location.hash = `#/quest/${firstStage.id}`;
    }
  };

  const handleSwitchTab = (nextTab: 'worlds' | 'arcade' | 'mastery-games') => {
    setActiveTab(nextTab);
    const targetHash =
      nextTab === 'arcade'
        ? '#/quest/arcade'
        : nextTab === 'mastery-games'
          ? '#/quest/mastery-games'
          : '#/quest';
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
  };

  const handleSelectWorldOnMap = (worldId: WorldId) => {
    setActiveMapWorldId(worldId);
    const target = document.getElementById(`world-section-${worldId}`);
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const ageFilters: { id: 'all' | ArcadeAgeBand; label: string }[] = [
    { id: 'all', label: t.arcade.filters.all },
    { id: 'preschool', label: t.arcade.filters.preschool },
    { id: 'tahap1', label: t.arcade.filters.tahap1 },
    { id: 'tahap2', label: t.arcade.filters.tahap2 },
    { id: 'heritage', label: t.arcade.filters.heritage },
  ];

  const filteredArcadeGames =
    ageFilter === 'all'
      ? ARCADE_GAMES
      : ARCADE_GAMES.filter((game) => game.ageBand === ageFilter);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-7 sm:px-6">
      {stageId && !activeStage && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--danger)] bg-[var(--danger-soft)] px-4 py-3 text-xs font-bold text-[var(--danger)]"
        >
          <span>
            {lang === 'bm'
              ? `Tahap "${stageId}" tidak dijumpai. Pilih tahap daripada peta di bawah.`
              : `Stage "${stageId}" was not found. Pick a stage from the map below.`}
          </span>
          <a href="#/quest" className="underline hover:opacity-80">
            {t.quest.backToMap}
          </a>
        </div>
      )}
      {arcadeGameId && !activeArcadeGame && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--danger)] bg-[var(--danger-soft)] px-4 py-3 text-xs font-bold text-[var(--danger)]"
        >
          <span>
            {lang === 'bm'
              ? `Permainan arkade "${arcadeGameId}" tidak dijumpai. Pilih permainan daripada arkade di bawah.`
              : `Arcade game "${arcadeGameId}" was not found. Pick a game from the arcade below.`}
          </span>
          <a href="#/quest/arcade" className="underline hover:opacity-80">
            {t.arcade.openArcadeBtn}
          </a>
        </div>
      )}
      {/* Header */}
      <header className="space-y-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4 max-w-2xl min-w-0">
            <CikguKiraMascot mood="cheer" size={52} className="hidden sm:block" />
            <div className="space-y-2 min-w-0">
              <h1 className="font-display text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
                {t.quest.title}
              </h1>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                {t.quest.subtitle}
              </p>
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setPlacementOpen(true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-xs font-bold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors sm:text-sm"
                >
                  <Compass className="h-4 w-4" />
                  {t.quest.placementTrigger}
                </button>

                <button
                  type="button"
                  onClick={() => setQuestSoundEnabled(!progress.quest.soundEnabled)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-xs font-bold text-[var(--text-primary)]"
                >
                  {progress.quest.soundEnabled ? (
                    <Volume2 className="h-4 w-4" />
                  ) : (
                    <VolumeX className="h-4 w-4" />
                  )}
                  {progress.quest.soundEnabled ? t.quest.soundOn : t.quest.soundOff}
                </button>
              </div>
            </div>
          </div>

          {/* Stars + Rank + Unlock-All Switch */}
          <div className="flex flex-col gap-3 sm:min-w-[290px]">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
                <div className="text-xs font-semibold text-[var(--text-secondary)]">
                  {t.quest.totalStarsLabel}
                </div>
                <div className="mt-1 flex items-center gap-1.5 font-display text-xl font-extrabold text-[var(--accent-amber)] tabular-nums">
                  <Star className="h-5 w-5 fill-current" />
                  {totalStars} / {maxStars}
                </div>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
                <div className="text-xs font-semibold text-[var(--text-secondary)]">
                  {t.quest.rankLabel}
                </div>
                <div className="mt-1 font-display text-base font-extrabold text-[var(--brand-strong)]">
                  {rankTitle}
                </div>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={progress.quest.unlockAllMode}
              onClick={handleUnlockAllToggle}
              className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs font-bold transition-colors ${
                progress.quest.unlockAllMode
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)]'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                {progress.quest.unlockAllMode ? (
                  <Unlock className="h-4 w-4 shrink-0" />
                ) : (
                  <Lock className="h-4 w-4 shrink-0" />
                )}
                <span>{t.quest.unlockAllLabel}</span>
              </span>
              <span className="rounded-md bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-extrabold">
                {progress.quest.unlockAllMode ? 'ON' : 'OFF'}
              </span>
            </button>
          </div>
        </div>

        {/* Explorer Avatar Picker */}
        <div className="border-t border-[var(--border-subtle)] pt-4">
          <AvatarPickerBar
            selectedAvatar={progress.quest.avatarId}
            onSelect={setQuestAvatar}
            lang={lang}
            soundEnabled={progress.quest.soundEnabled}
          />
        </div>
      </header>

      {/* Personal Quest Map — 3-Node Hero Strip */}
      <section
        aria-label={isBm ? 'Peta Misi Peribadi' : 'Personal Quest Map'}
        className="grid gap-3 md:grid-cols-3"
      >
        <a
          href="#/quest/mission"
          className="flex min-h-[104px] flex-col justify-between gap-2 rounded-2xl border-2 border-[var(--brand-primary)] bg-[var(--brand-soft)] p-4 hover:shadow-md transition-[border-color,box-shadow] no-underline"
        >
          <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-[var(--brand-strong)]">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-4 w-4 shrink-0" />
              <span>{isBm ? '1. Misi Hari Ini (10 Minit)' : '1. Today’s Mission (10 Min)'}</span>
            </span>
            <span className="rounded-full bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] tabular-nums">
              {missionDoneToday
                ? isBm
                  ? 'Selesai!'
                  : 'Done!'
                : isBm
                  ? `${weeklyDays}/7 hari`
                  : `${weeklyDays}/7 days`}
            </span>
          </div>
          <p className="text-xs leading-snug text-[var(--text-primary)]">
            {missionDoneToday
              ? isBm
                ? 'Hebat! Misi hari ini sudah lengkap. Kamu masih boleh ulang kaji atau main arkade.'
                : 'Awesome! Today’s mission is done. Feel free to review or play arcade.'
              : isBm
                ? 'Ulang kaji pantas + 1 permainan skill + 1 soalan ayat matematik.'
                : 'Quick review + 1 skill game + 1 word problem.'}
          </p>
        </a>

        <a
          href={nextAction.kind === 'diagnostic' ? '#/quest/mastery-games' : nextActionHref}
          onClick={(e) => {
            if (nextAction.kind === 'diagnostic') {
              e.preventDefault();
              setPlacementOpen(true);
            }
          }}
          className="flex min-h-[104px] flex-col justify-between gap-2 rounded-2xl border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] p-4 hover:shadow-md transition-[border-color,box-shadow] no-underline"
        >
          <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-[var(--accent-amber)]">
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 shrink-0" />
              <span>{isBm ? '2. Kemahiran Utama untuk Dilatih' : '2. Priority Skill to Practice'}</span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0" />
          </div>
          <div className="space-y-0.5">
            <div className="font-display text-sm font-extrabold text-[var(--text-primary)]">
              {pickText(nextAction.title, lang)}
            </div>
            <p className="text-[11px] leading-snug text-[var(--text-secondary)]">
              {pickText(nextAction.reason, lang)}
            </p>
          </div>
        </a>

        {bossUnlocked ? (
          <a
            href="#/quest/play/boss-uasa-kertas-1"
            className="flex min-h-[104px] flex-col justify-between gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 hover:border-[var(--accent-amber)] hover:shadow-md transition-[border-color,box-shadow] no-underline"
          >
            <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-[var(--accent-amber)]">
              <span className="inline-flex items-center gap-1.5">
                <Crown className="h-4 w-4 shrink-0" />
                <span>{isBm ? '3. Boss Cabaran UASA' : '3. UASA Boss Challenge'}</span>
              </span>
              <span className="rounded-full bg-[var(--brand-soft)] px-2 py-0.5 text-[11px] text-[var(--brand-strong)]">
                {isBm ? 'Terbuka' : 'Unlocked'}
              </span>
            </div>
            <p className="text-xs leading-snug text-[var(--text-secondary)]">
              {isBm
                ? 'Uji kefahaman pelbagai topik dalam format UASA berperingkat.'
                : 'Test mixed skills in a calm stepped UASA format.'}
            </p>
          </a>
        ) : (
          <div className="flex min-h-[104px] flex-col justify-between gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 opacity-90">
            <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1.5">
                <Lock className="h-4 w-4 shrink-0" />
                <span>{isBm ? '3. Boss Cabaran UASA' : '3. UASA Boss Challenge'}</span>
              </span>
              <span className="rounded-full bg-[var(--bg-surface)] px-2 py-0.5 text-[11px]">
                {t.quest.lockedTag}
              </span>
            </div>
            <p className="text-xs leading-snug text-[var(--text-secondary)]">
              {isBm
                ? `Siapkan ${firstMissingPrereqTitle} dulu untuk buka Boss ini.`
                : `Complete ${firstMissingPrereqTitle} first to unlock this Boss.`}
            </p>
          </div>
        )}
      </section>

      <section aria-label={isBm ? 'Panduan pilih permainan' : 'How to choose a game'} className="grid gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs font-semibold text-[var(--text-secondary)] sm:grid-cols-3">
        <p><strong className="text-[var(--text-primary)]">{isBm ? 'Kembara: ' : 'Adventure: '}</strong>{isBm ? 'ikut laluan dunia dan tahap untuk bina keyakinan.' : 'follow the world path to build confidence.'}</p>
        <p><strong className="text-[var(--text-primary)]">{isBm ? 'Penguasaan: ' : 'Mastery: '}</strong>{isBm ? 'pilih kemahiran lemah, guna visual dan petunjuk sampai faham.' : 'choose a weak skill and use visuals and hints until it clicks.'}</p>
        <p><strong className="text-[var(--text-primary)]">{isBm ? 'Arkade: ' : 'Arcade: '}</strong>{isBm ? 'latihan pantas dan ganjaran minat selepas belajar.' : 'quick practice and fun rewards after learning.'}</p>
      </section>

      {/* Hub Mode Switcher: Quest Worlds vs Mastery Games vs Mini Arcade */}
      <div
        role="tablist"
        aria-label={lang === 'bm' ? 'Mod Kembara Matematik' : 'Math Quest Mode'}
        className="grid grid-cols-1 gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5 sm:grid-cols-3"
      >
        <button
          id="quest-tab-worlds"
          type="button"
          role="tab"
          aria-selected={activeTab === 'worlds'}
          aria-controls="quest-panel-worlds"
          onClick={() => handleSwitchTab('worlds')}
          className={`flex min-h-[48px] min-w-0 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-extrabold transition-colors ${
            activeTab === 'worlds'
              ? 'bg-[var(--brand-primary)] text-[var(--bg-surface)]'
              : 'bg-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Map aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span className="truncate">{t.arcade.worldsTab}</span>
        </button>
        <button
          id="quest-tab-mastery-games"
          type="button"
          role="tab"
          aria-selected={activeTab === 'mastery-games'}
          aria-controls="quest-panel-mastery-games"
          onClick={() => handleSwitchTab('mastery-games')}
          className={`flex min-h-[48px] min-w-0 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-extrabold transition-colors ${
            activeTab === 'mastery-games'
              ? 'bg-[var(--brand-primary)] text-[var(--bg-surface)]'
              : 'bg-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Layers aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span className="truncate">
            {isBm
              ? `Permainan Penguasaan (${BLUEPRINT_GAMES.length})`
              : `Mastery Games (${BLUEPRINT_GAMES.length})`}
          </span>
        </button>
        <button
          id="quest-tab-arcade"
          type="button"
          role="tab"
          aria-selected={activeTab === 'arcade'}
          aria-controls="quest-panel-arcade"
          onClick={() => handleSwitchTab('arcade')}
          className={`flex min-h-[48px] min-w-0 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-extrabold transition-colors ${
            activeTab === 'arcade'
              ? 'bg-[var(--brand-primary)] text-[var(--bg-surface)]'
              : 'bg-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Gamepad2 aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span className="truncate">{t.arcade.arcadeTab}</span>
          {arcadeStars > 0 && (
            <span
              className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-extrabold tabular-nums ${
                activeTab === 'arcade'
                  ? 'bg-[var(--bg-surface)] text-[var(--brand-strong)]'
                  : 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
              }`}
            >
              <Star aria-hidden="true" className="h-3 w-3 fill-current" />
              {arcadeStars}/{maxArcadeStars}
            </span>
          )}
        </button>
      </div>

      {activeTab === 'worlds' ? (
        <div
          id="quest-panel-worlds"
          role="tabpanel"
          aria-labelledby="quest-tab-worlds"
          className="space-y-6"
        >
          {/* Up Next + Mini Arcade Spotlight */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <section className="flex min-w-0 flex-col justify-between gap-4 rounded-2xl border border-[var(--brand-primary)] bg-[var(--brand-soft)] p-5 sm:flex-row sm:items-center">
              <div className="min-w-0 space-y-1">
                <div className="inline-flex flex-wrap items-center gap-1.5 text-xs font-extrabold text-[var(--brand-strong)]">
                  <Sparkles className="h-3.5 w-3.5 shrink-0" />
                  <span>{t.quest.upNextBadge}</span>
                  <span>·</span>
                  <span>{pickText(upNextWorld.title, lang)}</span>
                </div>
                <h2 className="font-display text-lg font-extrabold text-[var(--text-primary)] sm:text-xl">
                  {t.quest.stageLabel} {upNextStage.globalOrder}: {pickText(upNextStage.title, lang)}
                </h2>
                <p className="text-xs text-[var(--text-secondary)] sm:text-sm">
                  {pickText(upNextStage.storyHook, lang)}
                </p>
              </div>
              <a
                href={`#/quest/${upNextStage.id}`}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 py-3 text-sm font-bold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors"
              >
                <Play className="h-4 w-4" />
                {t.quest.upNextCta}
              </a>
            </section>

            <section className="flex min-w-0 flex-col justify-between gap-4 rounded-2xl border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] p-5 sm:flex-row sm:items-center">
              <div className="min-w-0 space-y-1">
                <div className="inline-flex flex-wrap items-center gap-1.5 text-xs font-extrabold text-[var(--accent-amber)]">
                  <Gamepad2 className="h-3.5 w-3.5 shrink-0" />
                  <span>{t.arcade.arcadeTab}</span>
                </div>
                <h2 className="font-display text-lg font-extrabold text-[var(--text-primary)] sm:text-xl">
                  {t.arcade.spotlightTitle}
                </h2>
                <p className="text-xs text-[var(--text-secondary)] sm:text-sm">
                  {t.arcade.spotlightSubtitle}
                </p>
              </div>
              <a
                href="#/quest/arcade"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[var(--accent-amber)] bg-[var(--bg-surface)] px-5 py-3 text-sm font-extrabold text-[var(--accent-amber)] hover:bg-[var(--bg-canvas)] transition-colors"
              >
                {t.arcade.spotlightCta}
                <ArrowRight className="h-4 w-4" />
              </a>
            </section>
          </div>

          {/* Interactive SVG 7-World Adventure Map */}
          <InteractiveWorldMap
            worlds={QUEST_WORLDS}
            questProgress={progress.quest}
            activeWorldId={activeMapWorldId}
            lang={lang}
            onSelectWorld={handleSelectWorldOnMap}
          />

          {/* 7-World Progressive Path */}
          <div className="space-y-6">
            {QUEST_WORLDS.map((world) => {
              const worldStars = world.stages.reduce(
                (sum, st) => sum + (progress.quest.stageStars[st.id] ?? 0),
                0
              );
              const isRecommended = progress.quest.recommendedWorld === world.id;
              const difficultyLevel = Math.min(5, Math.max(1, Math.ceil((world.id + 1) * 0.72)));
              const difficultyText =
                world.id <= 1
                  ? t.quest.difficultyEasy
                  : world.id <= 3
                    ? t.quest.difficultyMedium
                    : t.quest.difficultyHard;

              return (
                <section
                  key={world.id}
                  id={`world-section-${world.id}`}
                  className={`scroll-mt-20 rounded-2xl border bg-[var(--bg-surface)] p-5 space-y-4 sm:p-6 ${
                    isRecommended
                      ? 'border-[var(--brand-primary)] ring-1 ring-[var(--brand-primary)]'
                      : 'border-[var(--border-subtle)]'
                  }`}
                >
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                        <span
                          className={`rounded-md px-2.5 py-0.5 ${
                            world.accentTone === 'amber'
                              ? 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                              : 'bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                          }`}
                        >
                          {pickText(world.yearLabel, lang)}
                        </span>
                        <span className="text-[var(--text-secondary)]">
                          {t.quest.difficultyLabel}: {'★'.repeat(difficultyLevel)}
                          {'☆'.repeat(5 - difficultyLevel)} ({difficultyText})
                        </span>
                      </div>
                      <h2 className="font-display text-xl font-extrabold text-[var(--text-primary)]">
                        {pickText(world.title, lang)}
                      </h2>
                      <p className="max-w-3xl text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                        {pickText(world.storyIntro, lang)}
                      </p>
                    </div>

                    <div className="shrink-0 text-sm font-extrabold text-[var(--accent-amber)] tabular-nums">
                      ★ {worldStars} / 12
                    </div>
                  </div>

                  <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                    {world.stages.map((stage) => {
                      const unlocked = isStageUnlocked(stage.id, progress.quest);
                      const stars = progress.quest.stageStars[stage.id] ?? 0;
                      const savedStageSession = progress.activeSessions[`quest:${stage.id}`];

                      return (
                        <div
                          key={stage.id}
                          className={`flex flex-col justify-between gap-3 rounded-xl border p-4 transition-colors ${
                            unlocked
                              ? stage.isBoss
                                ? 'border-[var(--accent-amber)] bg-[var(--bg-canvas)]'
                                : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
                              : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] opacity-75'
                          }`}
                        >
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2 text-xs font-bold">
                              <span className="inline-flex items-center gap-1.5 text-[var(--brand-strong)]">
                                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[var(--brand-soft)] text-[11px] font-extrabold tabular-nums">
                                  {stage.globalOrder}
                                </span>
                                {t.quest.stageLabel} {stage.stageIndex}
                              </span>
                              {stage.isBoss ? (
                                <span className="inline-flex items-center gap-1 text-[var(--accent-amber)]">
                                  <Crown className="h-3.5 w-3.5" />
                                  {t.quest.bossTag}
                                </span>
                              ) : (
                                <span className="text-[var(--text-secondary)]">
                                  {pickText(stage.skillTag, lang)}
                                </span>
                              )}
                            </div>
                            <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                              {pickText(stage.title, lang)}
                            </h3>
                            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                              {pickText(stage.subtitle, lang)}
                            </p>
                            {savedStageSession && savedStageSession.qIndex > 0 && (
                              <div className="inline-flex items-center rounded-md bg-[var(--accent-amber-soft)] px-2 py-0.5 text-[11px] font-extrabold text-[var(--accent-amber)] tabular-nums">
                                {isBm
                                  ? `Sambung (Soalan ${savedStageSession.qIndex + 1}/${savedStageSession.totalQuestions})`
                                  : `Resume (Q ${savedStageSession.qIndex + 1}/${savedStageSession.totalQuestions})`}
                              </div>
                            )}
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-1">
                            <StarRow count={stars} />

                            {unlocked ? (
                              <a
                                href={`#/quest/${stage.id}`}
                                className="quest-btn-3d inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[var(--brand-strong)] bg-[var(--brand-primary)] px-3 py-1.5 text-xs font-bold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors"
                              >
                                <Play className="h-3.5 w-3.5" />
                                {savedStageSession && savedStageSession.qIndex > 0
                                  ? isBm
                                    ? 'Sambung'
                                    : 'Resume'
                                  : stars > 0
                                    ? t.quest.replayStage
                                    : t.quest.playStage}
                              </a>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-secondary)]">
                                <Lock className="h-3.5 w-3.5" />
                                {t.quest.lockedTag}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      ) : activeTab === 'mastery-games' ? (
        <section
          id="quest-panel-mastery-games"
          role="tabpanel"
          aria-labelledby="quest-tab-mastery-games"
          className="space-y-5"
        >
          <div className="flex flex-col gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <h2 className="font-display text-xl font-extrabold text-[var(--text-primary)] sm:text-2xl">
                {isBm
                  ? `${BLUEPRINT_GAMES.length} Permainan Penguasaan Visual`
                  : `${BLUEPRINT_GAMES.length} Visual Mastery Games`}
              </h2>
              <p className="max-w-2xl text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                {isBm
                  ? `Mulakan dengan ${starterGamesCount} Permainan Asas atau tapis mengikut Tahun dan Topik. Setiap permainan menjejaki status 🟢/🟡/🔴 secara langsung.`
                  : `Start with the ${starterGamesCount} Core Starters or filter by Year and Topic. Every game updates your 🟢/🟡/🔴 skill mastery live.`}
              </p>
            </div>
            <div className="shrink-0 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 text-center tabular-nums">
              <div className="text-[11px] font-semibold text-[var(--text-secondary)]">
                {isBm ? 'Ditunjukkan' : 'Showing'}
              </div>
              <div className="font-display text-lg font-extrabold text-[var(--brand-strong)]">
                {filteredMasteryGames.length} / {BLUEPRINT_GAMES.length}
              </div>
            </div>
          </div>

          {/* Primary Filters */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'mvp', label: isBm ? `${starterGamesCount} Permainan Asas` : `${starterGamesCount} Core Starters` },
                { id: 'all', label: isBm ? `Semua ${BLUEPRINT_GAMES.length}` : `All ${BLUEPRINT_GAMES.length}` },
                { id: 'y12', label: isBm ? 'Tahun 1–2' : 'Years 1–2' },
                { id: 'y34', label: isBm ? 'Tahun 3–4' : 'Years 3–4' },
                { id: 'y56', label: isBm ? 'Tahun 5–6' : 'Years 5–6' },
              ].map((f) => {
                const active = mgFilter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setMgFilter(f.id as typeof mgFilter)}
                    className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-xs font-extrabold transition-colors sm:text-sm ${
                      active
                        ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--bg-surface)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--brand-primary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>

            {/* Topic Filter Pills */}
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                aria-pressed={engineFilter === 'all'}
                onClick={() => setEngineFilter('all')}
                className={`min-h-[36px] rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors ${
                  engineFilter === 'all'
                    ? 'border-[var(--accent-amber)] bg-[var(--accent-amber)] text-[var(--bg-surface)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent-amber)]'
                }`}
              >
                {isBm ? 'Semua Topik' : 'All Topics'}
              </button>
              {ENGINE_IDS.map((eid) => {
                const active = engineFilter === eid;
                return (
                  <button
                    key={eid}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setEngineFilter(eid)}
                    className={`min-h-[36px] rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors ${
                      active
                        ? 'border-[var(--accent-amber)] bg-[var(--accent-amber)] text-[var(--bg-surface)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent-amber)]'
                    }`}
                  >
                    {pickText(ENGINE_LABELS[eid], lang)}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredMasteryGames.map((g) => {
              const skillRec = progress.skillMastery[g.skillId];
              const mStatus: MasteryStatus = skillRec?.status ?? 'unassessed';
              const meta = masteryStatusMeta[mStatus];
              const savedBpSession = progress.activeSessions[`blueprint:${g.gameId}`];
              const yearRange =
                g.tahun.length > 1
                  ? `${isBm ? 'T' : 'Y'}${g.tahun[0]}–${g.tahun[g.tahun.length - 1]}`
                  : `${isBm ? 'Tahun' : 'Year'} ${g.tahun[0]}`;

              return (
                <article
                  key={g.gameId}
                  className="flex min-w-0 flex-col justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-sm)]"
                >
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px] font-extrabold">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-[var(--text-secondary)] tabular-nums">
                          #{g.catalogNumber}
                        </span>
                        <span className="rounded-md bg-[var(--accent-amber-soft)] px-2 py-0.5 text-[var(--accent-amber)]">
                          {pickText(ENGINE_LABELS[g.engine], lang)}
                        </span>
                        {g.isMvp && (
                          <span className="rounded-md bg-[var(--brand-primary)] px-2 py-0.5 text-[var(--bg-surface)]">
                            {isBm ? 'Permulaan' : 'Starter'}
                          </span>
                        )}
                      </div>
                      <span className="rounded-md bg-[var(--brand-soft)] px-2 py-0.5 text-[var(--brand-strong)] tabular-nums">
                        {yearRange}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h3 className="font-display text-base font-extrabold text-[var(--text-primary)]">
                        {pickText(g.title, lang)}
                      </h3>
                      <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                        {pickText(g.subtitle, lang)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-extrabold ${meta.cls}`}
                      >
                        <span>{meta.dot}</span>
                        <span>{meta.label}</span>
                      </span>
                      {savedBpSession && (
                        <span className="inline-flex items-center rounded-full bg-[var(--accent-amber-soft)] px-2 py-0.5 text-[11px] font-extrabold text-[var(--accent-amber)]">
                          {isBm ? 'Sambung' : 'Resume'}
                        </span>
                      )}
                    </div>
                  </div>

                  <a
                    href={`#/quest/play/${g.gameId}`}
                    className="quest-btn-3d flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[var(--brand-strong)] bg-[var(--brand-primary)] px-4 py-2.5 text-sm font-extrabold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors"
                  >
                    <Play aria-hidden="true" className="h-4 w-4" />
                    <span>
                      {savedBpSession
                        ? isBm
                          ? 'Sambung Main'
                          : 'Resume Game'
                        : isBm
                          ? 'Main Sekarang'
                          : 'Play Now'}
                    </span>
                  </a>
                </article>
              );
            })}
          </div>
        </section>
      ) : (
        <section
          id="quest-panel-arcade"
          role="tabpanel"
          aria-labelledby="quest-tab-arcade"
          className="space-y-5"
        >
          {/* Tuition Token Pass Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--accent-amber)]/50 bg-[var(--accent-amber-soft)] p-4">
            <div className="flex items-center gap-3">
              <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-surface)] text-[var(--accent-amber)] shadow-sm">
                <Coins aria-hidden="true" className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-extrabold text-[var(--text-primary)] tabular-nums">
                  {isBm
                    ? `Dompet Token Tuisyen: ${tuitionTokens} Token`
                    : `Tuition Token Wallet: ${tuitionTokens} Tokens`}
                </div>
                <p className="text-xs text-[var(--text-secondary)] tabular-nums">
                  {passRemainingSeconds > 0
                    ? isBm
                      ? `Pas Hadiah 3D Aktif · ${formatCountdownMmSs(passRemainingSeconds)} berbaki`
                      : `3D Reward Pass Active · ${formatCountdownMmSs(passRemainingSeconds)} left`
                    : isBm
                      ? '1 Token = 15 minit main Initial K Genting & Kafe Kucing Kira 3D.'
                      : '1 Token = 15 mins of Initial K Genting & Kafe Kucing Kira 3D.'}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {passRemainingSeconds > 0 ? (
                <span className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-xs font-extrabold text-[var(--bg-surface)] tabular-nums">
                  <CheckCircle2 aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <span>
                    {isBm
                      ? `Pas Aktif · ${formatCountdownMmSs(passRemainingSeconds)}`
                      : `Pass Active · ${formatCountdownMmSs(passRemainingSeconds)}`}
                  </span>
                </span>
              ) : tuitionTokens >= 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    redeemArcadePass();
                    setPassTick((tVal) => tVal + 1);
                  }}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-xs font-extrabold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors"
                >
                  <Coins aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <span>
                    {isBm
                      ? 'Tebus 1 Token → Buka Hadiah 3D (15 Min)'
                      : 'Use 1 Token → Unlock 3D Rewards (15 Min)'}
                  </span>
                </button>
              ) : (
                <a
                  href="#/tuition"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-xs font-extrabold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors"
                >
                  <span>
                    {isBm
                      ? 'Selesaikan 1 Kelas Tuisyen (+2 Token)'
                      : 'Complete 1 Tuition Class (+2 Tokens)'}
                  </span>
                  <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                </a>
              )}
            </div>
          </div>

          {/* Special Student Reward Banners */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl border-2 border-[#FACC15] bg-slate-950 p-5 text-white shadow-[var(--shadow-md)]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-8 -top-10 h-36 w-56 -skew-x-12 bg-[#FACC15]/15"
              />
              <div className="relative min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center gap-1.5 rounded-md bg-[#FACC15] px-2.5 py-0.5 text-[11px] font-black tracking-wide text-slate-950 uppercase">
                    <Car aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>{isBm ? 'Hadiah Istimewa Pelajar' : 'Special Student Reward'}</span>
                  </div>
                  <span className="rounded-md border border-slate-700 bg-slate-900 px-2 py-0.5 text-[11px] font-bold text-slate-200">
                    {rewardGate.unlocked
                      ? isBm
                        ? 'Hadiah Terbuka!'
                        : 'Reward Unlocked!'
                      : isBm
                        ? `Terkunci · ${rewardGate.passedChaptersCount}/${rewardGate.totalChapters} Kuiz + ${rewardGate.uasaPassed ? '1/1' : '0/1'} UASA · Tahun ${selectedYear}`
                        : `Locked · ${rewardGate.passedChaptersCount}/${rewardGate.totalChapters} Quizzes + ${rewardGate.uasaPassed ? '1/1' : '0/1'} UASA · Year ${selectedYear}`}
                  </span>
                </div>
                <h2 className="font-display text-xl font-black italic tracking-tight sm:text-2xl">
                  INITIAL <span className="text-[#FACC15]">K</span>: Genting Drift 3D
                </h2>
                <p className="text-xs leading-relaxed text-slate-200 sm:text-sm">
                  {rewardGate.unlocked
                    ? isBm
                      ? 'Pecut & drift menuruni Genting Highlands 3D! Pilih 4 kereta Malaysia, 4 cuaca, Turbo Sifir & Kejar Polis.'
                      : 'Race & drift downhill on Genting Highlands in 3D! Unlock 4 Malaysian cars, 4 scenes, Turbo Sifir & Hot Pursuit.'
                    : isBm
                      ? `Lulus semua ${rewardGate.totalChapters} Kuiz Bab (≥60%) & UASA Tahun ${selectedYear} (Gred A/B/C) untuk membuka permainan hadiah ini.`
                      : `Pass all ${rewardGate.totalChapters} Chapter Quizzes (≥60%) & Year ${selectedYear} UASA (Grade A/B/C) to unlock this reward game.`}
                </p>
              </div>
              <div className="relative mt-4">
                <a
                  href="#/hadiah"
                  className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center gap-2 -skew-x-6 rounded-xl bg-[#FACC15] px-5 py-2.5 text-sm font-black italic text-slate-950 transition-transform hover:bg-yellow-300 active:scale-95 sm:w-auto"
                >
                  <span className="skew-x-6 inline-flex items-center gap-1.5">
                    {rewardGate.unlocked ? (
                      <Play aria-hidden="true" className="h-4 w-4 fill-current" />
                    ) : (
                      <Lock aria-hidden="true" className="h-4 w-4" />
                    )}
                    <span>
                      {rewardGate.unlocked
                        ? isBm
                          ? 'PANDU SEKARANG >>'
                          : 'DRIVE NOW >>'
                        : isBm
                          ? 'Lihat Syarat Hadiah >>'
                          : 'View Unlock Progress >>'}
                    </span>
                  </span>
                </a>
              </div>
            </div>

            <div className="flex flex-col justify-between overflow-hidden rounded-2xl border-2 border-[#C93B6B] bg-[#FFF9F2] p-5 text-[#231815] shadow-[var(--shadow-md)]">
              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center gap-1.5 rounded-md bg-[#C93B6B] px-2.5 py-0.5 text-[11px] font-black tracking-wide text-white uppercase">
                    <Coffee aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>{isBm ? 'Hadiah Istimewa Pelajar' : 'Special Student Reward'}</span>
                  </div>
                  <span
                    className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${
                      rewardGate.unlocked
                        ? 'border-[#1F6E58] bg-[#E6F4EF] text-[#1F6E58]'
                        : 'border-[#D97706]/50 bg-[#FEF3C7] text-[#78350F]'
                    }`}
                  >
                    {rewardGate.unlocked
                      ? isBm
                        ? 'Hadiah Terbuka!'
                        : 'Reward Unlocked!'
                      : isBm
                        ? `Terkunci · ${rewardGate.passedChaptersCount}/${rewardGate.totalChapters} Kuiz + ${rewardGate.uasaPassed ? '1/1' : '0/1'} UASA · Tahun ${selectedYear}`
                        : `Locked · ${rewardGate.passedChaptersCount}/${rewardGate.totalChapters} Quizzes + ${rewardGate.uasaPassed ? '1/1' : '0/1'} UASA · Year ${selectedYear}`}
                  </span>
                </div>
                <h2 className="font-display text-xl font-black tracking-tight text-[#231815] sm:text-2xl">
                  Kafe <span className="text-[#C93B6B]">Kucing Kira</span> 3D
                </h2>
                <p className="text-xs leading-relaxed text-[#4A3732] sm:text-sm">
                  {rewardGate.unlocked
                    ? isBm
                      ? 'Urus kafe kucing comel 3D! Potong kek pecahan, sukat boba, susun dulang sifir & beri baki RM.'
                      : 'Run a cozy 3D cat café! Slice fraction cakes, measure boba, pack array trays & count RM change.'
                    : isBm
                      ? `Lulus semua ${rewardGate.totalChapters} Kuiz Bab (≥60%) & UASA Tahun ${selectedYear} (Gred A/B/C) untuk membuka kafe kucing 3D ini.`
                      : `Pass all ${rewardGate.totalChapters} Chapter Quizzes (≥60%) & Year ${selectedYear} UASA (Grade A/B/C) to unlock this 3D cat café.`}
                </p>
              </div>
              <div className="mt-4">
                <a
                  href="#/hadiah-kafe"
                  className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[#1F6E58] px-5 py-2.5 text-sm font-black text-white transition-transform hover:bg-[#175544] active:scale-95 sm:w-auto"
                >
                  {rewardGate.unlocked ? (
                    <Play aria-hidden="true" className="h-4 w-4 fill-current" />
                  ) : (
                    <Lock aria-hidden="true" className="h-4 w-4" />
                  )}
                  <span>
                    {rewardGate.unlocked
                      ? isBm
                        ? 'BUKA KAFE 3D'
                        : 'OPEN 3D CAFÉ'
                      : isBm
                        ? 'Lihat Syarat Kafe'
                        : 'View Unlock Progress'}
                  </span>
                </a>
              </div>
            </div>
          </div>

          {/* Arcade Mastery Rank & Daily Challenge Strip */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Rank Progress Card */}
            <div className="flex min-w-0 flex-col justify-between gap-4 rounded-[26px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-sm)] lg:col-span-7">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-soft)] px-2.5 py-0.5 text-[11px] font-extrabold text-[var(--brand-strong)]">
                    <Award aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>
                      {isBm
                        ? `Pangkat Arkade · Tahap ${arcadeRank.tierIndex + 1}`
                        : `Arcade Rank · Tier ${arcadeRank.tierIndex + 1}`}
                    </span>
                  </div>
                  <h2 className="font-display text-xl font-extrabold text-[var(--text-primary)] sm:text-2xl">
                    {pickText(arcadeRank.title, lang)}
                  </h2>
                  <p className="max-w-xl text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                    {arcadeRank.nextTierStars !== null
                      ? isBm
                        ? `Kumpul ${arcadeRank.starsToNext} bintang lagi untuk naik pangkat seterusnya.`
                        : `Earn ${arcadeRank.starsToNext} more stars to reach the next rank.`
                      : isBm
                        ? 'Tahniah! Kamu telah mencapai pangkat tertinggi Arkade.'
                        : 'Congratulations! You reached the highest Arcade rank.'}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2.5 tabular-nums">
                  <div className="rounded-2xl bg-[var(--accent-amber-soft)] px-3.5 py-2 text-center">
                    <div className="text-[11px] font-semibold text-[var(--accent-amber)]">
                      {t.arcade.masteryArcadeStarsLabel}
                    </div>
                    <div className="flex items-center justify-center gap-1 font-display text-lg font-extrabold text-[var(--accent-amber)]">
                      <Star aria-hidden="true" className="h-4 w-4 fill-current" />
                      {arcadeRank.totalStars} / {arcadeRank.maxStars}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-[var(--bg-subtle)] px-3.5 py-2 text-center">
                    <div className="text-[11px] font-semibold text-[var(--text-secondary)]">
                      {t.arcade.masteryArcadePlayedLabel}
                    </div>
                    <div className="font-display text-lg font-extrabold text-[var(--brand-strong)]">
                      {arcadePlayedCount} / {ARCADE_GAMES.length}
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-bold text-[var(--text-secondary)] tabular-nums">
                  <span>
                    {isBm ? 'Kemajuan Bintang' : 'Star Progress'}
                  </span>
                  <span>{arcadeRank.progressPct}%</span>
                </div>
                <div
                  role="progressbar"
                  aria-valuenow={arcadeRank.progressPct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={isBm ? 'Kemajuan pangkat arkade' : 'Arcade rank progress'}
                  className="h-3 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]"
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[var(--brand-primary)] to-[var(--accent-amber)] transition-[width] duration-300"
                    style={{ width: `${arcadeRank.progressPct}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Daily Challenge Card */}
            <div
              className={`flex min-w-0 flex-col justify-between gap-4 rounded-[26px] border p-5 shadow-[var(--shadow-sm)] lg:col-span-5 ${
                dailyChallenge.completed
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]'
                  : 'border-[var(--accent-amber)] bg-[var(--accent-amber-soft)]'
              }`}
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                      dailyChallenge.completed
                        ? 'bg-[var(--brand-primary)] text-[var(--bg-surface)]'
                        : 'bg-[var(--bg-surface)] text-[var(--accent-amber)]'
                    }`}
                  >
                    {dailyChallenge.completed ? (
                      <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5" />
                    ) : (
                      <Flame aria-hidden="true" className="h-3.5 w-3.5" />
                    )}
                    <span>
                      {dailyChallenge.completed
                        ? isBm
                          ? 'Cabaran Selesai!'
                          : 'Challenge Done!'
                        : isBm
                          ? 'Cabaran Harian'
                          : 'Daily Challenge'}
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-surface)] px-2.5 py-0.5 text-[11px] font-extrabold text-[var(--brand-strong)] tabular-nums">
                    <Sparkles aria-hidden="true" className="h-3 w-3" />
                    +{dailyChallenge.bonusXp} XP
                  </span>
                </div>

                <h3 className="font-display text-lg font-extrabold text-[var(--text-primary)]">
                  {pickText(dailyChallenge.title, lang)}
                </h3>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  {pickText(dailyChallenge.goalText, lang)}
                </p>
              </div>

              <a
                href={`#/quest/arcade/${dailyChallenge.gameId}`}
                onPointerEnter={() => prefetchArcadeGame(dailyChallenge.gameId)}
                onFocus={() => prefetchArcadeGame(dailyChallenge.gameId)}
                className="quest-btn-3d inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border border-[var(--brand-strong)] bg-[var(--brand-primary)] px-4 py-2.5 text-sm font-extrabold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]"
              >
                <Play aria-hidden="true" className="h-4 w-4" />
                <span>
                  {dailyChallenge.completed
                    ? isBm
                      ? 'Main Semula'
                      : 'Play Again'
                    : isBm
                      ? 'Sahut Cabaran'
                      : 'Play Challenge'}
                </span>
              </a>
            </div>
          </div>

          {/* Age / Category Filter Pills */}
          <div
            role="group"
            aria-label={lang === 'bm' ? 'Tapis mengikut umur atau kategori' : 'Filter by age or category'}
            className="flex flex-wrap gap-2"
          >
            {ageFilters.map((filter) => {
              const active = ageFilter === filter.id;
              const count =
                filter.id === 'all'
                  ? ARCADE_GAMES.length
                  : ARCADE_GAMES.filter((g) => g.ageBand === filter.id).length;
              return (
                <button
                  key={filter.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setAgeFilter(filter.id)}
                  className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border px-3.5 py-2 text-xs font-extrabold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] sm:text-sm ${
                    active
                      ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--bg-surface)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--brand-primary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span>{filter.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] tabular-nums ${
                      active
                        ? 'bg-[var(--bg-surface)] text-[var(--brand-strong)]'
                        : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Mini-Games Sculptural Portal Cards Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredArcadeGames.map((game) => {
              const record = arcadeRecords[game.id];
              const stars = record?.bestStars ?? 0;
              const hasPlayed = Boolean(record && record.plays > 0);
              const savedArcadeSession = progress.activeSessions[`arcade:${game.id}`];

              return (
                <article
                  key={game.id}
                  className="arcade-portal-card flex min-w-0 flex-col overflow-hidden rounded-[26px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-sm)] hover:border-[var(--brand-primary)]"
                >
                  {/* Panoramic Illustrated Scene Banner */}
                  <div className="relative aspect-[320/120] w-full shrink-0 overflow-hidden bg-slate-900">
                    <ArcadeCardArt gameId={game.id} className="block h-full w-full" />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-slate-950/60 to-transparent"
                    />
                    {/* Top-left floating age pill (+ 2P icon badge) */}
                    <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-1.5">
                      <span className="rounded-full bg-slate-950/75 px-2.5 py-1 text-[11px] font-extrabold text-white backdrop-blur-sm">
                        {pickText(game.ageRange, lang)}
                      </span>
                      {game.supportsTwoPlayer && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/95 px-2 py-1 text-[11px] font-black text-slate-950">
                          <Users aria-hidden="true" className="h-3 w-3" />
                          2P
                        </span>
                      )}
                    </div>
                    {/* Top-right floating star overlay */}
                    <div
                      role="img"
                      aria-label={`${stars}/3 ${isBm ? 'bintang' : 'stars'}`}
                      className="pointer-events-none absolute right-3 top-3 inline-flex items-center gap-0.5 rounded-full bg-slate-950/75 px-2 py-1 backdrop-blur-sm"
                    >
                      {[1, 2, 3].map((n) => (
                        <Star
                          key={n}
                          aria-hidden="true"
                          className={`h-3.5 w-3.5 ${
                            n <= stars
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-400/70'
                          }`}
                        />
                      ))}
                    </div>
                    {savedArcadeSession && (
                      <span className="pointer-events-none absolute bottom-2.5 left-3 rounded-full bg-amber-400 px-2.5 py-0.5 text-[11px] font-black text-slate-950">
                        {isBm ? 'Sambung' : 'Resume'}
                      </span>
                    )}
                  </div>

                  {/* Crisp Portal Card Body */}
                  <div className="flex flex-1 flex-col justify-between gap-4 p-4 sm:p-5">
                    <div className="space-y-1.5">
                      <h3 className="font-display text-lg font-extrabold leading-snug text-[var(--text-primary)]">
                        {pickText(game.title, lang)}
                      </h3>
                      <p className="line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {pickText(game.subtitle, lang)}
                      </p>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[var(--text-secondary)] tabular-nums">
                        {hasPlayed && record ? (
                          <span className="text-[var(--text-primary)]">
                            {t.arcade.bestScoreLabel}: {record.bestScore}
                          </span>
                        ) : (
                          <span>+{game.xpBase} XP</span>
                        )}
                        <span className="truncate text-[var(--brand-strong)]">
                          {pickText(game.skillFocus, lang)}
                        </span>
                      </div>

                      <a
                        href={`#/quest/arcade/${game.id}`}
                        onPointerEnter={() => prefetchArcadeGame(game.id)}
                        onFocus={() => prefetchArcadeGame(game.id)}
                        className="quest-btn-3d flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border border-[var(--brand-strong)] bg-[var(--brand-primary)] px-4 py-2.5 text-sm font-extrabold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]"
                      >
                        <Play aria-hidden="true" className="h-4 w-4" />
                        <span>{hasPlayed ? t.arcade.replayGameBtn : t.arcade.playGameBtn}</span>
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {placementOpen && (
        <Suspense fallback={null}>
          <PlacementModal
            onClose={() => setPlacementOpen(false)}
            onStartWorld={handleJumpToWorld}
          />
        </Suspense>
      )}

      {pinGateOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={closePinGate}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="parent-gate-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-xl sm:p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]">
                  <Lock aria-hidden="true" className="h-5 w-5" />
                </div>
                <div>
                  <h2
                    id="parent-gate-title"
                    className="font-display text-lg font-extrabold text-[var(--text-primary)]"
                  >
                    {isBm ? 'Kunci Ibu Bapa / Guru' : 'Parent / Teacher Gate'}
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {hasParentPin
                      ? isBm
                        ? 'Masukkan PIN 4 digit untuk membuka semua tahap.'
                        : 'Enter your 4-digit PIN to unlock all stages.'
                      : isBm
                        ? 'Lengkapkan semakan & tetapkan PIN 4 digit pertama anda.'
                        : 'Solve the check & set your first 4-digit PIN.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closePinGate}
                aria-label={t.controls.close}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handlePinGateSubmit} className="space-y-3.5">
              {!hasParentPin && (
                <div className="space-y-1.5 rounded-xl border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] p-3.5">
                  <label
                    htmlFor="parent-check-math"
                    className="block text-xs font-extrabold text-[var(--accent-amber)]"
                  >
                    {isBm ? 'Semakan Ibu Bapa: Berapakah 14 × 6?' : 'Parent Check: What is 14 × 6?'}
                  </label>
                  <input
                    id="parent-check-math"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    value={parentCheckInput}
                    onChange={(e) => {
                      setParentCheckInput(e.target.value);
                      if (pinError) setPinError('');
                    }}
                    placeholder={isBm ? 'Taip jawapan nombor' : 'Enter answer'}
                    className="min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm font-bold text-[var(--text-primary)] tabular-nums"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="parent-pin-input"
                  className="block text-xs font-extrabold text-[var(--text-primary)]"
                >
                  {hasParentPin
                    ? isBm
                      ? 'PIN 4 Digit'
                      : '4-Digit PIN'
                    : isBm
                      ? 'Tetapkan PIN 4 Digit Baharu'
                      : 'Create New 4-Digit PIN'}
                </label>
                <input
                  id="parent-pin-input"
                  type="password"
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={4}
                  value={pinInput}
                  onChange={(e) => {
                    setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4));
                    if (pinError) setPinError('');
                  }}
                  placeholder="••••"
                  className="min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-center font-display text-lg font-extrabold tracking-[0.4em] text-[var(--text-primary)] tabular-nums"
                />
              </div>

              {!hasParentPin && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="parent-pin-confirm"
                    className="block text-xs font-extrabold text-[var(--text-primary)]"
                  >
                    {isBm ? 'Sahkan PIN 4 Digit' : 'Confirm 4-Digit PIN'}
                  </label>
                  <input
                    id="parent-pin-confirm"
                    type="password"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={4}
                    value={pinConfirmInput}
                    onChange={(e) => {
                      setPinConfirmInput(e.target.value.replace(/\D/g, '').slice(0, 4));
                      if (pinError) setPinError('');
                    }}
                    placeholder="••••"
                    className="min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-center font-display text-lg font-extrabold tracking-[0.4em] text-[var(--text-primary)] tabular-nums"
                  />
                </div>
              )}

              {pinError && (
                <p
                  role="alert"
                  className="rounded-xl border border-[var(--danger)] bg-[var(--danger-soft)] px-3 py-2 text-xs font-bold text-[var(--danger)]"
                >
                  {pinError}
                </p>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={closePinGate}
                  className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-2 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
                >
                  {t.controls.cancel}
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-xs font-extrabold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors"
                >
                  {hasParentPin
                    ? isBm
                      ? 'Sahkan & Buka Semua'
                      : 'Verify & Unlock All'
                    : isBm
                      ? 'Simpan PIN & Buka Semua'
                      : 'Save PIN & Unlock All'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
