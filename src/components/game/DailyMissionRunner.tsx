import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Compass,
  Gamepad2,
  Lightbulb,
  MessageSquareHeart,
  RotateCcw,
  Sparkles,
  Trophy,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { getBlueprintGameById, MVP_BLUEPRINT_GAMES } from '../../data/blueprintGamesCatalog';
import {
  type BlueprintQuestion,
  type EngineSubmitPayload,
  generateBlueprintQuestion,
  shuffleBlueprintQuestion,
} from '../../data/blueprintQuestionGen';
import { getSkillById, getSkillsForYear } from '../../data/skillGraph';
import type { BilingualText, SkillNode } from '../../types/math';
import { pickAdaptiveGameLevel } from '../../utils/adaptiveLearning';
import { balancedCorrectPositions, createSessionSeed } from '../../utils/answerShuffle';
import { getDueReviewSkills, getWeeklyActiveDaysCount } from '../../utils/masteryEngine';
import { getLocalDateKey } from '../../utils/storage';
import { MathExpr } from '../MathExpr';
import { EnginesAView } from './engines/EnginesA';
import { EnginesBView } from './engines/EnginesB';
import { MasteryGameRunner } from './engines/MasteryGameRunner';

const ENGINE_A_IDS = new Set(['E1', 'E2', 'E3', 'E4', 'E5']);

const MISSION_STEPS: { num: 1 | 2 | 3 | 4; label: BilingualText }[] = [
  { num: 1, label: { bm: 'Misi Ingatan', en: 'Quick Review' } },
  { num: 2, label: { bm: 'Game Skill', en: 'Skill Game' } },
  { num: 3, label: { bm: 'Ayat Matematik', en: 'Word Problem' } },
  { num: 4, label: { bm: 'Refleksi', en: 'Reflection' } },
];

const STRATEGY_CHOICES: BilingualText[] = [
  { bm: 'Blok Nilai Tempat', en: 'Place Value Blocks' },
  { bm: 'Garis Nombor', en: 'Number Line' },
  { bm: 'Pecah Sifir', en: 'Split Times Tables' },
  { bm: 'Lukis Bar Pecahan', en: 'Fraction Bar Model' },
  { bm: 'Semak Unit', en: 'Check Units' },
];

function makeSeedFromDate(dateKey: string): number {
  let hash = 0;
  for (let i = 0; i < dateKey.length; i += 1) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) % 900_000;
  }
  return hash + 1000;
}

export const DailyMissionRunner: React.FC = () => {
  const {
    progress,
    lang,
    selectedYear,
    recordSkillAttempt,
    updateDailyMission,
    addPracticeMinutes,
    recordLearningEvent,
  } = useApp();

  const todayKey = useMemo(() => getLocalDateKey(), []);
  const sessionSeed = useMemo(() => createSessionSeed('daily-mission'), []);
  const answerPositions = useMemo(
    () => balancedCorrectPositions([4, 4, 4], sessionSeed),
    [sessionSeed],
  );
  const missionSeed = useMemo(() => makeSeedFromDate(todayKey), [todayKey]);
  const weeklyDays = useMemo(
    () => getWeeklyActiveDaysCount(progress.activeDates),
    [progress.activeDates]
  );

  // Determine today's review skill & target skill
  const reviewSkill: SkillNode = useMemo(() => {
    const due = getDueReviewSkills(progress.skillMastery);
    if (due.length > 0) return getSkillById(due[0].skillId);
    return getSkillById(selectedYear <= 2 ? 'counting_100' : 'add_sub_20');
  }, [progress.skillMastery, selectedYear]);

  const targetSkill: SkillNode = useMemo(() => {
    const yearSkills = getSkillsForYear(selectedYear);
    const redSkill = yearSkills.find((s) => progress.skillMastery[s.id]?.status === 'red');
    if (redSkill) return redSkill;
    const yellowSkill = yearSkills.find((s) => progress.skillMastery[s.id]?.status === 'yellow');
    if (yellowSkill) return yellowSkill;
    const unassessed = yearSkills.find(
      (s) => !progress.skillMastery[s.id] || progress.skillMastery[s.id].status === 'unassessed'
    );
    return unassessed ?? yearSkills[0] ?? getSkillById('add_regrouping');
  }, [selectedYear, progress.skillMastery]);

  const reviewGame = useMemo(
    () => getBlueprintGameById(reviewSkill.primaryGameId) ?? MVP_BLUEPRINT_GAMES[0],
    [reviewSkill.primaryGameId]
  );

  const targetGame = useMemo(
    () => getBlueprintGameById(targetSkill.primaryGameId) ?? MVP_BLUEPRINT_GAMES[0],
    [targetSkill.primaryGameId]
  );

  const alreadyCompletedToday =
    progress.dailyMission?.dateKey === todayKey && Boolean(progress.dailyMission.completedAt);

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [missionDone, setMissionDone] = useState<boolean>(alreadyCompletedToday);

  // Step 1: 2 quick review items
  const reviewLevel = pickAdaptiveGameLevel(progress.skillMastery[reviewSkill.id]);
  const reviewQuestions: BlueprintQuestion[] = useMemo(
    () => [
      shuffleBlueprintQuestion(
        generateBlueprintQuestion(reviewGame, reviewLevel, missionSeed, 0, false),
        sessionSeed,
        answerPositions[0],
      ),
      shuffleBlueprintQuestion(
        generateBlueprintQuestion(reviewGame, reviewLevel, missionSeed, 1, false),
        sessionSeed,
        answerPositions[1],
      ),
    ],
    [reviewGame, reviewLevel, missionSeed, sessionSeed, answerPositions]
  );
  const [reviewIdx, setReviewIdx] = useState(0);
  const [reviewPicked, setReviewPicked] = useState<number | null>(null);
  const [reviewCorrectFlags, setReviewCorrectFlags] = useState<boolean[]>([]);
  const [reviewHintOpen, setReviewHintOpen] = useState(false);

  // Step 2: embedded skill game stats
  const [skillGameStats, setSkillGameStats] = useState<{ correct: number; total: number } | null>(
    null
  );

  // Step 3: one word problem at the learner's evidenced level, capped below boss level.
  const targetRecord = progress.skillMastery[targetSkill.id];
  const wordProblemLevel = Math.min(4, pickAdaptiveGameLevel(targetRecord)) as 1 | 2 | 3 | 4;
  const wordProblemQuestion: BlueprintQuestion = useMemo(
    () =>
      shuffleBlueprintQuestion(
        generateBlueprintQuestion(targetGame, wordProblemLevel, missionSeed + 50, 0, false),
        sessionSeed,
        answerPositions[2],
      ),
    [targetGame, wordProblemLevel, missionSeed, sessionSeed, answerPositions]
  );
  const [wpSolved, setWpSolved] = useState(false);
  const [wpHintLevel, setWpHintLevel] = useState<0 | 1 | 2 | 3>(0);
  const [wpFeedback, setWpFeedback] = useState<BilingualText | null>(null);

  // Step 4: reflection
  const [reflectionStrategy, setReflectionStrategy] = useState(
    STRATEGY_CHOICES[0][lang]
  );
  const [reflectionText, setReflectionText] = useState('');

  const handleReviewPick = (optIdx: number) => {
    const q = reviewQuestions[reviewIdx];
    if (!q || reviewPicked !== null) return;
    setReviewPicked(optIdx);
    const isCorrect = optIdx === q.correctIndex;
    const err = isCorrect ? undefined : q.options[optIdx]?.errorType ?? 'careless_calc';

    recordSkillAttempt({
      skillId: q.skillId,
      questionId: q.id,
      correct: isCorrect,
      hintLevel: reviewHintOpen ? 1 : 0,
      errorType: err,
    });
    setReviewCorrectFlags((prev) => [...prev, isCorrect]);
  };

  const handleReviewNext = () => {
    if (reviewIdx + 1 < reviewQuestions.length) {
      setReviewIdx((i) => i + 1);
      setReviewPicked(null);
      setReviewHintOpen(false);
    } else {
      recordLearningEvent({
        type: 'review_completed',
        skillId: reviewSkill.id,
        gameId: reviewGame.gameId,
      });
      updateDailyMission({ dateKey: todayKey, reviewDone: true });
      setStep(2);
    }
  };

  const handleWordProblemAnswer = (payload: EngineSubmitPayload) => {
    recordSkillAttempt({
      skillId: wordProblemQuestion.skillId,
      questionId: wordProblemQuestion.id,
      correct: payload.correct,
      hintLevel: wpHintLevel,
      isWordProblem: true,
      errorType: payload.correct ? undefined : payload.errorType ?? 'operation_choice',
      usedVisualStrategy: payload.usedVisualStrategy,
    });

    if (payload.correct) {
      setWpSolved(true);
      setWpFeedback(null);
      updateDailyMission({ dateKey: todayKey, wordProblemDone: true });
    } else {
      setWpFeedback(
        payload.wrongExplanation ?? {
          bm: 'Cuba baca semula kata kunci cerita dan semak operasi.',
          en: 'Reread the story clues and check your operation.',
        }
      );
    }
  };

  const handleFinishMission = () => {
    const nowIso = new Date().toISOString();
    updateDailyMission({
      dateKey: todayKey,
      reviewDone: true,
      skillGameDone: true,
      wordProblemDone: true,
      reflectionStrategy,
      reflectionText: reflectionText.trim().slice(0, 180),
      completedAt: nowIso,
      minutesLogged: 10,
    });
    addPracticeMinutes(10);
    recordLearningEvent({
      type: 'mission_completed',
      skillId: targetSkill.id,
      gameId: targetGame.gameId,
    });
    setMissionDone(true);
  };

  const activeReviewQ = reviewQuestions[reviewIdx];

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      {/* Header + 4 Step Pills + Soft Weekly Streak */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[var(--text-primary)]">
              {lang === 'bm' ? 'Misi Harian 10 Minit' : '10-Minute Daily Mission'}
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
              {lang === 'bm'
                ? `Fokus hari ini: ${targetSkill.title.bm} (Tahun ${selectedYear})`
                : `Today's focus: ${targetSkill.title.en} (Year ${selectedYear})`}
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--brand-primary)] bg-[var(--brand-soft)] px-3.5 py-1.5 text-xs font-extrabold text-[var(--brand-strong)]">
            <CalendarDays className="h-4 w-4" />
            <span className="tabular-nums">
              {lang === 'bm' ? `${weeklyDays}/7 hari aktif` : `${weeklyDays}/7 active days`}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {MISSION_STEPS.map((s) => {
            const done = missionDone || s.num < step;
            const current = !missionDone && s.num === step;
            return (
              <div
                key={s.num}
                className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold ${
                  done
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                    : current
                      ? 'border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                {done ? (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                ) : (
                  <span className="font-extrabold">{s.num}.</span>
                )}
                <span className="truncate">{s.label[lang]}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Celebratory Finish Card */}
      {missionDone && (
        <div className="rounded-2xl border-2 border-[var(--brand-primary)] bg-[var(--bg-surface)] p-6 sm:p-8 text-center space-y-5 shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--brand-soft)] text-[var(--brand-primary)]">
            <Trophy className="h-9 w-9" />
          </div>
          <div className="space-y-1.5">
            <h3 className="font-display text-2xl font-extrabold text-[var(--text-primary)]">
              {lang === 'bm' ? 'Misi Harian Selesai!' : 'Daily Mission Complete!'}
            </h3>
            <p className="text-sm text-[var(--text-secondary)]">
              {lang === 'bm'
                ? '10 minit berkualiti direkodkan. Otak semakin kuat setiap hari!'
                : '10 quality minutes logged. Your math brain gets stronger every day!'}
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3 text-xs font-bold">
            <span className="rounded-full bg-[var(--brand-soft)] px-3 py-1.5 text-[var(--brand-strong)]">
              {lang === 'bm'
                ? `Ulang Kaji: ${reviewCorrectFlags.filter(Boolean).length}/${reviewQuestions.length}`
                : `Review: ${reviewCorrectFlags.filter(Boolean).length}/${reviewQuestions.length}`}
            </span>
            {skillGameStats && (
              <span className="rounded-full bg-[var(--accent-amber-soft)] px-3 py-1.5 text-[var(--accent-amber)]">
                {lang === 'bm'
                  ? `Game Skill: ${skillGameStats.correct}/${skillGameStats.total}`
                  : `Skill Game: ${skillGameStats.correct}/${skillGameStats.total}`}
              </span>
            )}
            <span className="rounded-full bg-[var(--bg-subtle)] px-3 py-1.5 text-[var(--text-primary)]">
              {lang === 'bm' ? `${weeklyDays}/7 hari minggu ini` : `${weeklyDays}/7 days this week`}
            </span>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <a
              href="#/quest"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 py-2.5 text-sm font-bold text-[var(--bg-canvas)] hover:bg-[var(--brand-strong)]"
            >
              <Compass className="h-4 w-4" />
              {lang === 'bm' ? 'Ke Dunia Quest' : 'Go to Quest'}
            </a>
            <a
              href="#/mastery"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-5 py-2.5 text-sm font-bold text-[var(--text-primary)]"
            >
              {lang === 'bm' ? 'Lihat Peta Penguasaan' : 'View Mastery Map'}
            </a>
            <button
              type="button"
              onClick={() => {
                setMissionDone(false);
                setStep(1);
                setReviewIdx(0);
                setReviewPicked(null);
                setReviewCorrectFlags([]);
                setSkillGameStats(null);
                setWpSolved(false);
                setWpFeedback(null);
              }}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-bold text-[var(--text-secondary)]"
            >
              <RotateCcw className="h-4 w-4" />
              {lang === 'bm' ? 'Ulang Misi' : 'Replay Mission'}
            </button>
          </div>
        </div>
      )}

      {/* Step 1: Quick Review (2 items) */}
      {!missionDone && step === 1 && activeReviewQ && (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-soft)] px-3 py-1 text-xs font-extrabold text-[var(--brand-strong)]">
              <Sparkles className="h-3.5 w-3.5" />
              {lang === 'bm'
                ? `Langkah 1 · Misi Ingatan (${reviewIdx + 1}/${reviewQuestions.length})`
                : `Step 1 · Quick Review (${reviewIdx + 1}/${reviewQuestions.length})`}
            </span>
            <span className="text-xs font-semibold text-[var(--text-secondary)]">
              {reviewSkill.title[lang]}
            </span>
          </div>

          <h3 className="text-base sm:text-lg font-extrabold text-[var(--text-primary)]">
            <MathExpr expr={activeReviewQ.prompt[lang]} />
          </h3>
          {activeReviewQ.promptMath && (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 text-center text-xl font-extrabold text-[var(--text-primary)]">
              <MathExpr expr={activeReviewQ.promptMath} />
            </div>
          )}

          {reviewHintOpen && (
            <div className="rounded-xl border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] px-3 py-2 text-xs font-medium text-[var(--accent-amber)]">
              <MathExpr expr={activeReviewQ.hints[0][lang]} />
            </div>
          )}

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {activeReviewQ.options.map((opt, idx) => {
              const isPicked = reviewPicked === idx;
              const isRight = idx === activeReviewQ.correctIndex;
              let cls =
                'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]';
              if (reviewPicked !== null) {
                if (isRight) {
                  cls =
                    'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]';
                } else if (isPicked) {
                  cls = 'border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)]';
                }
              }
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={reviewPicked !== null}
                  onClick={() => handleReviewPick(idx)}
                  className={`min-h-[48px] rounded-xl border px-4 py-2.5 text-left text-sm font-bold transition-colors ${cls}`}
                >
                  <MathExpr expr={opt.label[lang]} />
                </button>
              );
            })}
          </div>

          {reviewPicked === null ? (
            <button
              type="button"
              onClick={() => setReviewHintOpen(true)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-xs font-bold text-[var(--text-secondary)]"
            >
              <Lightbulb className="h-4 w-4 text-[var(--accent-amber)]" />
              {lang === 'bm' ? 'Perlukan petunjuk?' : 'Need a hint?'}
            </button>
          ) : (
            <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3.5">
              <p className="text-sm text-[var(--text-primary)]">
                <MathExpr expr={activeReviewQ.explanation[lang]} />
              </p>
              <button
                type="button"
                onClick={handleReviewNext}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-sm font-bold text-[var(--bg-canvas)]"
              >
                {reviewIdx + 1 < reviewQuestions.length
                  ? lang === 'bm'
                    ? 'Soalan Seterusnya'
                    : 'Next Review Item'
                  : lang === 'bm'
                    ? 'Teruskan ke Game Skill'
                    : 'Go to Skill Game'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Step 2: Embedded Skill Game (4 items) */}
      {!missionDone && step === 2 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-2.5 text-xs font-bold text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-1.5 text-[var(--brand-strong)]">
              <Gamepad2 className="h-4 w-4" />
              {lang === 'bm'
                ? 'Langkah 2 · Permainan Kemahiran (4 soalan)'
                : 'Step 2 · Skill Game (4 questions)'}
            </span>
            <span>{targetGame.title[lang]}</span>
          </div>

          <MasteryGameRunner
            key={targetGame.gameId}
            gameId={targetGame.gameId}
            embedded
            onMissionComplete={(stats) => {
              setSkillGameStats(stats);
              updateDailyMission({ dateKey: todayKey, skillGameDone: true });
            }}
          />

          {skillGameStats && (
            <button
              type="button"
              onClick={() => setStep(3)}
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 py-3 text-sm font-bold text-[var(--bg-canvas)] hover:bg-[var(--brand-strong)]"
            >
              {lang === 'bm' ? 'Teruskan ke Ayat Matematik' : 'Continue to Word Problem'}
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      )}

      {/* Step 3: Transfer Word Problem (Level 4) */}
      {!missionDone && step === 3 && (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-full bg-[var(--accent-amber-soft)] px-3 py-1 text-xs font-extrabold text-[var(--accent-amber)]">
              {lang === 'bm'
                ? 'Langkah 3 · Ayat Matematik (Transfer L4)'
                : 'Step 3 · Word Problem (Transfer L4)'}
            </span>
            {wpHintLevel < 3 && !wpSolved && (
              <button
                type="button"
                onClick={() => setWpHintLevel((h) => Math.min(3, h + 1) as 0 | 1 | 2 | 3)}
                className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 text-xs font-bold text-[var(--text-primary)]"
              >
                <Lightbulb className="h-3.5 w-3.5 text-[var(--accent-amber)]" />
                {lang === 'bm' ? `Petunjuk ${wpHintLevel + 1}/3` : `Hint ${wpHintLevel + 1}/3`}
              </button>
            )}
          </div>

          <h3 className="text-base sm:text-lg font-extrabold text-[var(--text-primary)]">
            <MathExpr expr={wordProblemQuestion.prompt[lang]} />
          </h3>
          {wordProblemQuestion.promptMath && (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 text-center text-lg font-extrabold text-[var(--text-primary)]">
              <MathExpr expr={wordProblemQuestion.promptMath} />
            </div>
          )}

          {wpHintLevel > 0 && (
            <div className="rounded-xl border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] px-3.5 py-2 text-xs text-[var(--text-primary)]">
              <MathExpr expr={wordProblemQuestion.hints[wpHintLevel - 1][lang]} />
            </div>
          )}

          {ENGINE_A_IDS.has(wordProblemQuestion.engine) ? (
            <EnginesAView
              question={wordProblemQuestion}
              lang={lang}
              hintLevel={wpHintLevel}
              disabled={wpSolved}
              onAnswer={handleWordProblemAnswer}
            />
          ) : (
            <EnginesBView
              question={wordProblemQuestion}
              lang={lang}
              hintLevel={wpHintLevel}
              disabled={wpSolved}
              onAnswer={handleWordProblemAnswer}
            />
          )}

          {wpFeedback && !wpSolved && (
            <div className="rounded-xl border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] p-3 text-sm font-medium text-[var(--accent-amber)]">
              <MathExpr expr={wpFeedback[lang]} />
            </div>
          )}

          {wpSolved && (
            <div className="space-y-3 rounded-2xl border border-[var(--brand-primary)] bg-[var(--brand-soft)] p-4">
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                <MathExpr expr={wordProblemQuestion.explanation[lang]} />
              </p>
              <button
                type="button"
                onClick={() => setStep(4)}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-sm font-bold text-[var(--bg-canvas)]"
              >
                {lang === 'bm' ? 'Teruskan ke Refleksi' : 'Continue to Reflection'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Step 4: Reflection & Reward */}
      {!missionDone && step === 4 && (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5 shadow-sm">
          <div className="flex items-start gap-3">
            <MessageSquareHeart className="mt-0.5 h-6 w-6 shrink-0 text-[var(--brand-primary)]" />
            <div>
              <h3 className="font-display text-xl font-extrabold text-[var(--text-primary)]">
                {lang === 'bm'
                  ? 'Langkah 4 · Strategi Apa Yang Membantu Hari Ini?'
                  : 'Step 4 · Which Strategy Helped You Today?'}
              </h3>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
                {lang === 'bm'
                  ? 'Mengenal cara kita berfikir membantu otak ingat lebih lama.'
                  : 'Noticing how you think helps your brain remember longer.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {STRATEGY_CHOICES.map((choice) => {
              const label = choice[lang];
              const active = reflectionStrategy === label;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => setReflectionStrategy(label)}
                  className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-bold transition-colors ${
                    active
                      ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--bg-canvas)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="daily-reflection-note"
              className="block text-xs font-bold text-[var(--text-secondary)]"
            >
              {lang === 'bm'
                ? 'Nota ringkas 1 baris (pilihan)'
                : 'Optional 1-line note'}
            </label>
            <input
              id="daily-reflection-note"
              type="text"
              maxLength={180}
              value={reflectionText}
              onChange={(e) => setReflectionText(e.target.value)}
              placeholder={
                lang === 'bm'
                  ? 'Contoh: Saya faham cara tukar 10 sa jadi 1 puluh!'
                  : 'Example: I finally understand trading 10 ones for 1 ten!'
              }
              className="min-h-[46px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 text-sm text-[var(--text-primary)]"
            />
          </div>

          <button
            type="button"
            onClick={handleFinishMission}
            className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 py-3 text-sm font-bold text-[var(--bg-canvas)] hover:bg-[var(--brand-strong)]"
          >
            <CheckCircle2 className="h-4 w-4" />
            {lang === 'bm' ? 'Tamatkan Misi & Simpan Rekod' : 'Finish Mission & Save'}
          </button>
        </div>
      )}
    </div>
  );
};
