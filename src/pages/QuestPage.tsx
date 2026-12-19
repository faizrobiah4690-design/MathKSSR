import {
  Apple,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  CircleDot,
  Compass,
  Crown,
  Flame,
  FlaskConical,
  Gamepad2,
  Gem,
  Grid2x2,
  Grid3x3,
  HelpCircle,
  Lock,
  Map,
  Maximize2,
  Minimize2,
  Play,
  RotateCcw,
  Route,
  Shapes,
  Shield,
  ShieldCheck,
  Sparkles,
  Star,
  Unlock,
  Users,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { type ComponentType, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MathExpr } from '../components/MathExpr';
import { BossGuardianBadge, CikguKiraMascot } from '../components/game/CikguKiraMascot';
import { GameVisualBoard } from '../components/game/GameVisualBoard';
import { InteractiveWorldMap } from '../components/game/InteractiveWorldMap';
import { PlacementModal } from '../components/game/PlacementModal';
import { AvatarPickerBar, PlayerAvatar } from '../components/game/PlayerAvatar';
import { StageWarmupCard } from '../components/game/StageWarmupCard';
import { VisualHintCoach } from '../components/game/VisualHintCoach';
import { ArcadeGameRunner } from '../components/game/arcade/ArcadeRegistry';
import { useApp } from '../context/AppContext';
import { ARCADE_GAMES, getArcadeGameById } from '../data/arcadeCatalog';
import { generateStageQuestions } from '../data/questEngine';
import {
  ALL_QUEST_STAGES,
  getNextStage,
  getStageById,
  getWorldById,
  isStageUnlocked,
  QUEST_WORLDS,
} from '../data/questWorlds';
import { pickText } from '../i18n/ui';
import type { ArcadeAgeBand, ArcadeGameId, QuestStage, WorldId } from '../types/math';
import {
  playBossHit,
  playCorrectChime,
  playGentleNudge,
  playStageVictory,
} from '../utils/sound';

interface QuestPageProps {
  stageId?: string;
  initialTab?: 'worlds' | 'arcade';
  arcadeGameId?: string;
}

const ARCADE_ICON_MAP: Record<ArcadeGameId, ComponentType<{ className?: string }>> = {
  'kira-epal': Apple,
  'bayangan-corak': Shapes,
  'memori-math': Grid2x2,
  'labirin-nombor': Route,
  congkak: CircleDot,
  'batu-seremban': Gem,
  'sudoku-mini': Grid3x3,
  'kilat-sifir': Zap,
  'arena-ox': ShieldCheck,
};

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
    setQuestSoundEnabled,
  } = useApp();

  const soundEnabled = progress.quest.soundEnabled;
  const world = getWorldById(stage.worldId);
  const arenaRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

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

  const [runSeed, setRunSeed] = useState(101);
  const [warmupDone, setWarmupDone] = useState(false);
  const questions = useMemo(() => generateStageQuestions(stage.id, runSeed), [stage.id, runSeed]);
  const warmupSample = useMemo(() => generateStageQuestions(stage.id, 777)[0], [stage.id]);

  const [qIdx, setQIdx] = useState(0);
  const [hintLevel, setHintLevel] = useState<0 | 1 | 2>(0);
  const [wrongAttemptsOnCurrent, setWrongAttemptsOnCurrent] = useState<number[]>([]);
  const [answeredCorrect, setAnsweredCorrect] = useState(false);
  const [firstTryCorrectCount, setFirstTryCorrectCount] = useState(0);
  const [totalHintsUsed, setTotalHintsUsed] = useState(0);
  const [combo, setCombo] = useState(0);
  const [victoryResult, setVictoryResult] = useState<{
    stars: 1 | 2 | 3;
    accuracy: number;
    xpEarned: number;
  } | null>(null);

  useEffect(() => {
    setWarmupDone(false);
  }, [stage.id]);

  useEffect(() => {
    setQIdx(0);
    setHintLevel(0);
    setWrongAttemptsOnCurrent([]);
    setAnsweredCorrect(false);
    setFirstTryCorrectCount(0);
    setTotalHintsUsed(0);
    setCombo(0);
    setVictoryResult(null);
  }, [stage.id, runSeed]);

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
        setAnsweredCorrect(true);
      } else {
        playGentleNudge(soundEnabled);
        setCombo(0);
        setWrongAttemptsOnCurrent((prev) => [...prev, optIdx]);
        if (hintLevel === 0) {
          setHintLevel(1);
          setTotalHintsUsed((h) => h + 1);
        } else if (hintLevel === 1) {
          setHintLevel(2);
          setTotalHintsUsed((h) => h + 1);
        }
      }
    },
    [answeredCorrect, currentQ, hintLevel, soundEnabled, stage.isBoss, wrongAttemptsOnCurrent]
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
      setQIdx((i) => i + 1);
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
      playStageVictory(soundEnabled);
      setVictoryResult(res);
    }
  }, [firstTryCorrectCount, qIdx, questions.length, recordQuestStageResult, soundEnabled, stage.id, stage.xpReward, totalHintsUsed, victoryResult]);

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

export function QuestPage({ stageId, initialTab, arcadeGameId }: QuestPageProps) {
  const {
    lang,
    t,
    progress,
    setQuestSoundEnabled,
    setQuestUnlockAll,
    setQuestAvatar,
  } = useApp();
  const [placementOpen, setPlacementOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'worlds' | 'arcade'>(
    initialTab ?? (arcadeGameId ? 'arcade' : 'worlds')
  );
  const [ageFilter, setAgeFilter] = useState<'all' | ArcadeAgeBand>('all');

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

  const totalStars = Object.values(progress.quest.stageStars).reduce((s, v) => s + v, 0);
  const maxStars = ALL_QUEST_STAGES.length * 3;
  const arcadeRecords = progress.quest.arcadeRecords ?? {};
  const arcadeStars = Object.values(arcadeRecords).reduce((s, rec) => s + rec.bestStars, 0);
  const maxArcadeStars = ARCADE_GAMES.length * 3;
  const arcadePlayedCount = Object.values(arcadeRecords).filter((rec) => rec.plays > 0).length;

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

  const handleSwitchTab = (nextTab: 'worlds' | 'arcade') => {
    setActiveTab(nextTab);
    const targetHash = nextTab === 'arcade' ? '#/quest/arcade' : '#/quest';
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
              onClick={() => setQuestUnlockAll(!progress.quest.unlockAllMode)}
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

      {/* Hub Mode Switcher: Quest Worlds vs Mini Arcade */}
      <div
        role="tablist"
        aria-label={lang === 'bm' ? 'Mod Kembara Matematik' : 'Math Quest Mode'}
        className="grid grid-cols-1 gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5 sm:grid-cols-2"
      >
        <button
          id="quest-tab-worlds"
          type="button"
          role="tab"
          aria-selected={activeTab === 'worlds'}
          aria-controls="quest-panel-worlds"
          onClick={() => handleSwitchTab('worlds')}
          className={`flex min-w-0 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-extrabold transition-colors ${
            activeTab === 'worlds'
              ? 'bg-[var(--brand-primary)] text-[var(--bg-surface)]'
              : 'bg-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Map aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span className="truncate">{t.arcade.worldsTab}</span>
        </button>
        <button
          id="quest-tab-arcade"
          type="button"
          role="tab"
          aria-selected={activeTab === 'arcade'}
          aria-controls="quest-panel-arcade"
          onClick={() => handleSwitchTab('arcade')}
          className={`flex min-w-0 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-extrabold transition-colors ${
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
                  ? 'bg-[var(--bg-surface)]/20 text-[var(--bg-surface)]'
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
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-1">
                            <StarRow count={stars} />

                            {unlocked ? (
                              <a
                                href={`#/quest/${stage.id}`}
                                className="quest-btn-3d inline-flex items-center gap-1.5 rounded-lg border border-[var(--brand-strong)] bg-[var(--brand-primary)] px-3 py-1.5 text-xs font-bold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors"
                              >
                                <Play className="h-3.5 w-3.5" />
                                {stars > 0 ? t.quest.replayStage : t.quest.playStage}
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
      ) : (
        <section
          id="quest-panel-arcade"
          role="tabpanel"
          aria-labelledby="quest-tab-arcade"
          className="space-y-5"
        >
          {/* Arcade Header + Stats */}
          <div className="flex flex-col gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 space-y-1">
              <h2 className="font-display text-xl font-extrabold text-[var(--text-primary)] sm:text-2xl">
                {t.arcade.arcadeHeading}
              </h2>
              <p className="max-w-2xl text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                {t.arcade.arcadeSubtitle}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2 text-center tabular-nums">
                <div className="text-[11px] font-semibold text-[var(--text-secondary)]">
                  {t.arcade.masteryArcadeStarsLabel}
                </div>
                <div className="flex items-center justify-center gap-1 font-display text-lg font-extrabold text-[var(--accent-amber)]">
                  <Star aria-hidden="true" className="h-4 w-4 fill-current" />
                  {arcadeStars} / {maxArcadeStars}
                </div>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2 text-center tabular-nums">
                <div className="text-[11px] font-semibold text-[var(--text-secondary)]">
                  {t.arcade.masteryArcadePlayedLabel}
                </div>
                <div className="font-display text-lg font-extrabold text-[var(--brand-strong)]">
                  {arcadePlayedCount} / {ARCADE_GAMES.length}
                </div>
              </div>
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
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-extrabold transition-colors sm:text-sm ${
                    active
                      ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--bg-surface)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--brand-primary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span>{filter.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] tabular-nums ${
                      active
                        ? 'bg-[var(--bg-surface)]/20 text-[var(--bg-surface)]'
                        : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* 9 Mini-Games Responsive 3-Column Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredArcadeGames.map((game) => {
              const Icon = ARCADE_ICON_MAP[game.id];
              const record = arcadeRecords[game.id];
              const stars = record?.bestStars ?? 0;
              const hasPlayed = Boolean(record && record.plays > 0);
              const isHeritage = game.ageBand === 'heritage';

              return (
                <article
                  key={game.id}
                  className="flex min-w-0 flex-col justify-between gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-sm)]"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div
                        className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                          isHeritage
                            ? 'border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                            : 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                        }`}
                      >
                        <Icon aria-hidden="true" className="h-5 w-5" />
                      </div>
                      <div className="flex flex-wrap items-center justify-end gap-1.5">
                        <span
                          className={`rounded-md px-2 py-0.5 text-[11px] font-extrabold ${
                            isHeritage
                              ? 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                              : 'bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                          }`}
                        >
                          {pickText(game.ageRange, lang)}
                        </span>
                        {game.supportsTwoPlayer && (
                          <span className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-bold text-[var(--text-primary)]">
                            <Users aria-hidden="true" className="h-3 w-3" />
                            {t.arcade.twoPlayerTag}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <h3 className="font-display text-lg font-extrabold text-[var(--text-primary)]">
                        {pickText(game.title, lang)}
                      </h3>
                      <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                        {pickText(game.subtitle, lang)}
                      </p>
                    </div>

                    <div className="inline-flex max-w-full items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-[11px] font-bold text-[var(--text-secondary)]">
                      <span className="truncate">{pickText(game.skillFocus, lang)}</span>
                    </div>
                  </div>

                  <div className="space-y-3 border-t border-[var(--border-subtle)] pt-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <StarRow count={stars} />
                      {hasPlayed && record ? (
                        <div className="text-right text-[11px] font-bold text-[var(--text-secondary)] tabular-nums">
                          <span className="text-[var(--text-primary)]">
                            {t.arcade.bestScoreLabel}: {record.bestScore}
                          </span>{' '}
                          · {record.plays} {t.arcade.playsLabel}
                        </div>
                      ) : (
                        <span className="text-[11px] font-semibold text-[var(--text-secondary)] tabular-nums">
                          +{game.xpBase} XP
                        </span>
                      )}
                    </div>

                    <a
                      href={`#/quest/arcade/${game.id}`}
                      className="quest-btn-3d flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--brand-strong)] bg-[var(--brand-primary)] px-4 py-2.5 text-sm font-extrabold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors"
                    >
                      <Play aria-hidden="true" className="h-4 w-4" />
                      <span>{hasPlayed ? t.arcade.replayGameBtn : t.arcade.playGameBtn}</span>
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {placementOpen && (
        <PlacementModal
          onClose={() => setPlacementOpen(false)}
          onStartWorld={handleJumpToWorld}
        />
      )}
    </div>
  );
}
