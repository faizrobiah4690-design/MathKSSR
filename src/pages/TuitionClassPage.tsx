import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Coins,
  Compass,
  FlaskConical,
  Gamepad2,
  GraduationCap,
  Lightbulb,
  Loader2,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { MathExpr } from '../components/MathExpr';
import { SpeakButton } from '../components/SpeakButton';
import { CikguKiraMascot } from '../components/game/CikguKiraMascot';
import { GameVisualBoard } from '../components/game/GameVisualBoard';
import { useApp } from '../context/AppContext';
import { getSkillById } from '../data/skillGraph';
import { getTuitionLesson, isValidTuitionSkillId } from '../data/tuitionCatalog';
import { pickText } from '../i18n/ui';
import type { SkillId, YearLevel } from '../types/math';
import { ERROR_TYPE_LABELS } from '../utils/masteryEngine';
import { balancedCorrectPositions, createSessionSeed, shuffleMcqOptions } from '../utils/answerShuffle';
import { prefetchRoute } from '../utils/routePrefetch';
import {
  buildRoadToAPlan,
  computeGradePredictor,
  type TuitionNodeStatus,
} from '../utils/tuitionEngine';

const MasteryGameRunner = lazy(() =>
  import('../components/game/engines/MasteryGameRunner').then((m) => ({
    default: m.MasteryGameRunner,
  }))
);

type ClassStep = 1 | 2 | 3 | 4;
const YEARS: YearLevel[] = [1, 2, 3, 4, 5, 6];
const GRADES = ['E', 'D', 'C', 'B', 'A'] as const;

export interface TuitionClassPageProps {
  skillId?: string;
}

function getNodeBadge(
  status: TuitionNodeStatus,
  isPowerUp: boolean,
  isBm: boolean
): { label: string; cls: string } {
  if (status === 'needs_rescue') {
    return {
      label: isBm ? 'Perlu Baik Pulih' : 'Needs Rescue',
      cls: 'border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)]',
    };
  }
  if (status === 'recommended_next') {
    return {
      label: isBm ? 'Disyorkan Sekarang' : 'Recommended Next',
      cls: 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]',
    };
  }
  if (status === 'completed') {
    return {
      label: isBm ? 'Selesai' : 'Completed',
      cls: 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]',
    };
  }
  if (status === 'in_progress') {
    return {
      label: isBm ? 'Sedang Belajar' : 'In Progress',
      cls: 'border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]',
    };
  }
  if (isPowerUp) {
    return {
      label: isBm ? 'Asas Kuasa' : 'Power-Up',
      cls: 'border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]',
    };
  }
  return {
    label: isBm ? 'Sedia' : 'Ready',
    cls: 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]',
  };
}

function TuitionOverview() {
  const { lang, progress, selectedYear, setSelectedYear } = useApp();
  const isBm = lang === 'bm';
  const plan = useMemo(() => buildRoadToAPlan(progress, selectedYear), [progress, selectedYear]);
  const predictor = useMemo(
    () => computeGradePredictor(progress, selectedYear),
    [progress, selectedYear]
  );
  const tokens = progress.tuition?.tokens ?? 0;

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
      <header className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-soft)] px-3 py-1 text-xs font-extrabold text-[var(--brand-strong)]">
              <GraduationCap aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
              <span>{isBm ? 'Laluan Tuisyen Menuju Gred A' : 'Road to Grade A Tuition Plan'}</span>
            </div>
            <h1 className="font-display text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
              {isBm
                ? `Silabus Tuisyen Peribadi · Tahun ${selectedYear}`
                : `Personal Tuition Syllabus · Year ${selectedYear}`}
            </h1>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              {isBm
                ? 'Setiap kelas ikut 4 langkah mudah: Cikgu Tunjuk → Buat Sama-Sama → Latihan Game → Semakan UASA. Selesaikan kelas untuk dapat Token Arkade!'
                : 'Every class follows 4 calm steps: Teacher Shows → Try Together → Game Practice → UASA Check. Finish classes to earn Arcade Tokens!'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="#/quest/arcade"
              onPointerEnter={() => prefetchRoute('#/quest/arcade')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] px-4 py-2 text-xs font-extrabold text-[var(--accent-amber)] tabular-nums"
            >
              <Coins aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>
                {isBm ? `${tokens} Token Arkade` : `${tokens} Arcade Tokens`}
              </span>
            </a>
            <a
              href="#/"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)] transition-colors"
            >
              <ArrowLeft aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>{isBm ? 'Utama' : 'Home'}</span>
            </a>
          </div>
        </div>

        {/* Year picker (aria-pressed group, not tablist) */}
        <div
          role="group"
          aria-label={isBm ? 'Pilih Tahun Sasaran' : 'Choose Target Year'}
          className="mt-5 flex flex-wrap gap-2"
        >
          {YEARS.map((yr) => {
            const active = selectedYear === yr;
            return (
              <button
                key={yr}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedYear(yr)}
                className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] ${
                  active
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--bg-surface)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]'
                }`}
              >
                <span>{isBm ? `Tahun ${yr}` : `Year ${yr}`}</span>
                {yr >= 4 && (
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-extrabold ${
                      active
                        ? 'bg-[var(--bg-surface)] text-[var(--brand-strong)]'
                        : 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                    }`}
                  >
                    UASA
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Live Grade Predictor bar */}
        <div className="mt-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="text-xs font-bold text-[var(--text-secondary)]">
                {isBm ? 'Ramalan Gred UASA Semasa' : 'Live UASA Grade Predictor'}
              </div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                {pickText(predictor.summary, lang)}
              </p>
            </div>
            <div className="flex items-center gap-2 tabular-nums">
              {GRADES.map((g) => {
                const active = predictor.assessed && predictor.predictedGrade === g;
                return (
                  <span
                    key={g}
                    className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border text-sm font-black ${
                      active
                        ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--bg-surface)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {g}
                  </span>
                );
              })}
              <span className="ml-1 text-sm font-extrabold text-[var(--brand-strong)]">
                {predictor.assessed ? `${predictor.readinessPercent}%` : '—'}
              </span>
            </div>
          </div>
          <div className="mt-3 text-xs font-semibold text-[var(--text-secondary)] tabular-nums">
            {isBm
              ? `${plan.completedClassCount}/${plan.totalClassCount} kelas tuisyen selesai`
              : `${plan.completedClassCount}/${plan.totalClassCount} tuition classes completed`}
          </div>
        </div>
      </header>

      {/* Mistake Clinic alert if any weak skills */}
      {plan.mistakeClinicNodes.length > 0 && (
        <section
          aria-labelledby="tuition-clinic-heading"
          className="rounded-2xl border border-[var(--danger)]/40 bg-[var(--danger-soft)] p-5 space-y-3"
        >
          <div className="flex items-center gap-2 text-[var(--danger)]">
            <ShieldAlert aria-hidden="true" className="h-5 w-5 shrink-0" />
            <h2 id="tuition-clinic-heading" className="font-display text-base font-extrabold">
              {isBm
                ? 'Klinik Kesilapan — Topik Perlu Baik Pulih Segera'
                : 'Mistake Clinic — Topics to Fix First'}
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {plan.mistakeClinicNodes.map((n) => {
              const skill = getSkillById(n.skillId);
              return (
                <a
                  key={n.skillId}
                  href={`#/tuition/${n.skillId}`}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--danger)]/40 bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--danger)] transition-colors"
                >
                  <span>{pickText(skill.title, lang)}</span>
                  {n.dominantError && (
                    <span className="rounded bg-[var(--danger-soft)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--danger)]">
                      {pickText(ERROR_TYPE_LABELS[n.dominantError], lang)}
                    </span>
                  )}
                  <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 text-[var(--danger)]" />
                </a>
              );
            })}
          </div>
        </section>
      )}

      {/* 3 Tuition Phases */}
      {plan.phases.map((phase) => (
        <section key={phase.id} className="space-y-3">
          <div className="space-y-1">
            <h2 className="flex items-center gap-2 font-display text-xl font-extrabold text-[var(--text-primary)]">
              {phase.id === 'foundation_powerups' ? (
                <Zap aria-hidden="true" className="h-5 w-5 text-[var(--accent-amber)]" />
              ) : phase.id === 'exam_drills' ? (
                <Target aria-hidden="true" className="h-5 w-5 text-[var(--brand-strong)]" />
              ) : (
                <BookOpen aria-hidden="true" className="h-5 w-5 text-[var(--brand-strong)]" />
              )}
              <span>{pickText(phase.title, lang)}</span>
            </h2>
            <p className="text-xs text-[var(--text-secondary)] sm:text-sm">
              {pickText(phase.subtitle, lang)}
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {phase.nodes.map((node) => {
              const skill = getSkillById(node.skillId);
              const lesson = getTuitionLesson(node.skillId);
              const badge = getNodeBadge(node.status, node.isPowerUp, isBm);
              return (
                <a
                  key={node.skillId}
                  href={`#/tuition/${node.skillId}`}
                  onPointerEnter={() => prefetchRoute(`#/tuition/${node.skillId}`)}
                  className={`flex min-w-0 flex-col justify-between gap-3 rounded-2xl border p-4 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] ${
                    node.status === 'recommended_next'
                      ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]/50 hover:border-[var(--brand-strong)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--brand-primary)]'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${badge.cls}`}>
                        {badge.label}
                      </span>
                      <span className="text-[11px] font-semibold text-[var(--text-secondary)] tabular-nums">
                        {lesson.estimatedMinutes} min
                      </span>
                    </div>
                    <h3 className="font-display text-base font-extrabold text-[var(--text-primary)]">
                      {pickText(skill.title, lang)}
                    </h3>
                    <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                      {pickText(lesson.learningGoal, lang)}
                    </p>
                  </div>
                  <div className="flex items-center justify-between text-xs font-extrabold text-[var(--brand-strong)]">
                    <span>
                      {node.classCompleted
                        ? isBm
                          ? `Ulang Kelas · Terbaik ${node.bestExamScore}/${node.examTotal}`
                          : `Review Class · Best ${node.bestExamScore}/${node.examTotal}`
                        : isBm
                          ? 'Mula Kelas 4 Langkah'
                          : 'Start 4-Step Class'}
                    </span>
                    <ChevronRight aria-hidden="true" className="h-4 w-4 shrink-0" />
                  </div>
                </a>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

function ActiveTuitionClass({ skillId }: { skillId: SkillId }) {
  const {
    lang,
    progress,
    selectedYear,
    recordSkillAttempt,
    recordTuitionClassComplete,
    recordLearningEvent,
    recordMistakeEntries,
  } = useApp();
  const isBm = lang === 'bm';
  const skill = getSkillById(skillId);
  const sessionSeed = useMemo(() => createSessionSeed(`tuition:${skillId}`), [skillId]);
  const lesson = useMemo(() => {
    const base = getTuitionLesson(skillId);
    // Balance correct-answer letters across guided + exam questions as one
    // sequence so the static bank's B-heavy pattern cannot be guessed.
    const positions = balancedCorrectPositions(
      [...base.weDo, ...base.examCheck].map((q) => q.options.length),
      sessionSeed,
    );
    return {
      ...base,
      weDo: base.weDo.map((q, index) =>
        shuffleMcqOptions({ ...q, id: `tuition-wedo-${index}` }, sessionSeed, positions[index]),
      ).map(({ id: _id, ...q }) => q),
      examCheck: base.examCheck.map((q, index) =>
        shuffleMcqOptions(q, sessionSeed, positions[base.weDo.length + index]),
      ),
    };
  }, [skillId, sessionSeed]);
  const plan = useMemo(() => buildRoadToAPlan(progress, selectedYear), [progress, selectedYear]);
  const thisNode = useMemo(
    () => plan.allNodes.find((n) => n.skillId === skillId),
    [plan.allNodes, skillId]
  );
  const isPowerUp = Boolean(thisNode?.isPowerUp);
  const skillMasteryStatus = progress.skillMastery[skillId]?.status ?? 'unassessed';

  const [step, setStep] = useState<ClassStep>(1);
  // Step 1: progressive reveal
  const [revealedSteps, setRevealedSteps] = useState(1);
  // Step 2: We Do sequential steps
  const [weDoIdx, setWeDoIdx] = useState(0);
  const [weDoPicked, setWeDoPicked] = useState<number | null>(null);
  const [weDoCompleted, setWeDoCompleted] = useState<boolean[]>([]);
  const [weDoWrongHint, setWeDoWrongHint] = useState<string | null>(null);
  // Step 3: Game drill
  const [gameStats, setGameStats] = useState<{ correct: number; total: number } | null>(null);
  // Step 4: Exam check
  const [examAnswers, setExamAnswers] = useState<Record<string, number>>({});
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [examScore, setExamScore] = useState(0);
  const [completionReward, setCompletionReward] = useState<{
    tokensEarned: number;
    xpEarned: number;
    isFirstCompletion: boolean;
  } | null>(null);
  const submitGuardRef = useRef(false);
  const startedLoggedRef = useRef(false);

  useEffect(() => {
    if (startedLoggedRef.current) return;
    startedLoggedRef.current = true;
    recordLearningEvent({
      type: 'tuition_class_started',
      skillId,
      gameId: lesson.gameId,
    });
  }, [lesson.gameId, recordLearningEvent, skillId]);

  const nextSkillId = useMemo(() => {
    const idx = plan.allNodes.findIndex((n) => n.skillId === skillId);
    if (idx >= 0) {
      const upcoming = plan.allNodes.slice(idx + 1).find((n) => !n.classCompleted);
      if (upcoming) return upcoming.skillId;
    }
    const fallback = plan.allNodes.find((n) => n.skillId !== skillId && !n.classCompleted);
    return fallback?.skillId ?? null;
  }, [plan.allNodes, skillId]);

  const predictor = useMemo(
    () => computeGradePredictor(progress, selectedYear),
    [progress, selectedYear]
  );

  const stepMeta: { num: ClassStep; label: string }[] = [
    { num: 1, label: isBm ? 'Cikgu Tunjuk' : 'Teacher Shows' },
    { num: 2, label: isBm ? 'Buat Sama-Sama' : 'Try Together' },
    { num: 3, label: isBm ? 'Latihan Game' : 'Game Practice' },
    { num: 4, label: isBm ? 'Semakan UASA' : 'UASA Check' },
  ];

  const allWeDoDone = weDoCompleted.filter(Boolean).length >= lesson.weDo.length;
  const currentWeDo = lesson.weDo[weDoIdx];

  const handleWeDoOption = (optIdx: number) => {
    if (!currentWeDo) return;
    setWeDoPicked(optIdx);
    if (optIdx === currentWeDo.correctIndex) {
      setWeDoWrongHint(null);
      setWeDoCompleted((prev) => {
        const next = [...prev];
        next[weDoIdx] = true;
        return next;
      });
    } else {
      setWeDoWrongHint(pickText(currentWeDo.hint, lang));
    }
  };

  const handleExamSubmit = () => {
    if (submitGuardRef.current || examSubmitted) return;
    submitGuardRef.current = true;
    let correct = 0;
    const wrongEntries: Parameters<typeof recordMistakeEntries>[0] = [];
    for (const q of lesson.examCheck) {
      const picked = examAnswers[q.id];
      const isRight = picked === q.correctIndex;
      if (isRight) correct += 1;
      recordSkillAttempt({
        skillId,
        questionId: q.id,
        correct: isRight,
        hintLevel: 0,
        isWordProblem: q.marks >= 2,
        errorType: isRight ? undefined : q.errorType,
      });
      if (!isRight) {
        wrongEntries.push({
          id: q.id,
          skillId,
          year: selectedYear,
          prompt: q.prompt,
          correctAnswer: pickText(q.options[q.correctIndex] ?? { bm: '', en: '' }, lang),
          studentAnswer:
            picked !== undefined ? pickText(q.options[picked] ?? { bm: '', en: '' }, lang) : '',
          errorType: q.errorType,
          explanation: q.explanation,
          source: 'tuition',
        });
      }
    }
    if (wrongEntries.length > 0) {
      recordMistakeEntries(wrongEntries);
    }
    setExamScore(correct);
    setExamSubmitted(true);
    if (correct >= 2) {
      const reward = recordTuitionClassComplete({
        skillId,
        examCorrect: correct,
        examTotal: lesson.examCheck.length,
        minutesSpent: lesson.estimatedMinutes,
      });
      setCompletionReward(reward);
    }
  };

  const handleRetryExam = () => {
    submitGuardRef.current = false;
    setExamAnswers({});
    setExamSubmitted(false);
    setExamScore(0);
    setCompletionReward(null);
  };

  const allExamAnswered = lesson.examCheck.every((q) => examAnswers[q.id] !== undefined);
  const canOpenStep = (target: ClassStep): boolean => {
    if (target === 1) return true;
    if (target === 2) return true;
    if (target === 3) return allWeDoDone || step >= 3;
    if (target === 4) return Boolean(gameStats) || skillMasteryStatus === 'green' || step >= 4;
    return false;
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      {/* Top navigation & mascot header */}
      <header className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <a
            href="#/tuition"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)] transition-colors"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>{isBm ? 'Kembali ke Pelan Tuisyen' : 'Back to Tuition Plan'}</span>
          </a>
          <div className="flex flex-wrap items-center gap-2">
            {isPowerUp && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] px-2.5 py-1 text-[11px] font-extrabold text-[var(--accent-amber)]">
                <Zap aria-hidden="true" className="h-3 w-3 shrink-0" />
                <span>{isBm ? 'Asas Kuasa' : 'Foundation Power-Up'}</span>
              </span>
            )}
            <span className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-1 text-[11px] font-bold text-[var(--text-secondary)] tabular-nums">
              {lesson.estimatedMinutes} min
            </span>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <CikguKiraMascot
            mood={step === 4 && completionReward ? 'cheer' : 'coach'}
            size={48}
          />
          <div className="min-w-0 space-y-1">
            <div className="text-xs font-extrabold text-[var(--brand-strong)]">
              {isBm ? 'Kelas Tuisyen Cikgu Kira' : 'Cikgu Kira Tuition Class'}
            </div>
            <h1 className="font-display text-xl font-extrabold text-[var(--text-primary)] sm:text-2xl">
              {pickText(skill.title, lang)}
            </h1>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
              {pickText(lesson.learningGoal, lang)}
            </p>
          </div>
        </div>

        {/* 4-step progress pills */}
        <nav
          aria-label={isBm ? 'Langkah Kelas Tuisyen' : 'Tuition Class Steps'}
          className="grid grid-cols-2 gap-2 sm:grid-cols-4"
        >
          {stepMeta.map((s) => {
            const active = step === s.num;
            const done =
              (s.num === 1 && step > 1) ||
              (s.num === 2 && allWeDoDone) ||
              (s.num === 3 && Boolean(gameStats)) ||
              (s.num === 4 && Boolean(completionReward));
            const enabled = canOpenStep(s.num);
            return (
              <button
                key={s.num}
                type="button"
                disabled={!enabled}
                onClick={() => enabled && setStep(s.num)}
                aria-current={active ? 'step' : undefined}
                className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] ${
                  active
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--bg-surface)]'
                    : done
                      ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                      : enabled
                        ? 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]'
                        : 'cursor-not-allowed border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] opacity-60'
                }`}
              >
                {done && !active ? (
                  <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                ) : (
                  <span className="tabular-nums">{s.num}.</span>
                )}
                <span className="truncate">{s.label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      {/* STEP 1: I DO (Cikgu Tunjuk) */}
      {step === 1 && (
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-extrabold text-[var(--text-primary)]">
                {isBm ? 'Langkah 1: Cikgu Tunjuk Contoh Mudah' : 'Step 1: Teacher Shows One Clear Example'}
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                {pickText(lesson.iDo.intro, lang)}
              </p>
            </div>
            <SpeakButton
              text={`${pickText(lesson.iDo.problem, lang)} ${lesson.iDo.steps
                .slice(0, revealedSteps)
                .map((st) => `${pickText(st.label, lang)}. ${pickText(st.detail, lang)}`)
                .join(' ')}`}
              lang={lang}
            />
          </div>

          <div className="rounded-xl border border-[var(--brand-primary)]/40 bg-[var(--brand-soft)]/50 p-4 space-y-3">
            <div className="text-sm font-bold leading-relaxed text-[var(--text-primary)] sm:text-base">
              <MathExpr expr={pickText(lesson.iDo.problem, lang)} />
            </div>
            {lesson.iDo.problemMath && (
              <div className="inline-block rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 font-display text-lg font-black text-[var(--brand-strong)] tabular-nums">
                <MathExpr expr={lesson.iDo.problemMath} />
              </div>
            )}
            {lesson.iDo.visual && (
              <GameVisualBoard spec={lesson.iDo.visual} lang={lang} hintLevel={2} />
            )}
          </div>

          {/* Progressive worked steps */}
          <div className="space-y-3">
            {lesson.iDo.steps.slice(0, revealedSteps).map((st, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 space-y-1.5"
              >
                <div className="text-xs font-extrabold uppercase tracking-wide text-[var(--brand-strong)]">
                  {pickText(st.label, lang)}
                </div>
                {st.math && (
                  <div className="text-base font-extrabold text-[var(--text-primary)] tabular-nums">
                    <MathExpr expr={st.math} />
                  </div>
                )}
                <p className="text-sm text-[var(--text-secondary)]">
                  <MathExpr expr={pickText(st.detail, lang)} />
                </p>
              </div>
            ))}

            {revealedSteps < lesson.iDo.steps.length && (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setRevealedSteps((n) => Math.min(lesson.iDo.steps.length, n + 1))}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--brand-primary)] bg-[var(--brand-soft)] px-4 py-2 text-sm font-bold text-[var(--brand-strong)] hover:bg-[var(--bg-canvas)] transition-colors"
                >
                  <Sparkles aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <span>{isBm ? 'Tunjuk Langkah Seterusnya' : 'Reveal Next Step'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRevealedSteps(lesson.iDo.steps.length)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2 text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                >
                  {isBm ? 'Tunjuk Semua Langkah' : 'Show All Steps'}
                </button>
              </div>
            )}
          </div>

          {/* Exam Trap + Memory Cue */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-[var(--danger)]/40 bg-[var(--danger-soft)] p-3.5 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-[var(--danger)]">
                <AlertTriangle aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>{isBm ? 'Perangkap Exam UASA' : 'UASA Exam Trap'}</span>
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-primary)]">
                <MathExpr expr={pickText(lesson.iDo.examTrap, lang)} />
              </p>
            </div>
            <div className="rounded-xl border border-[var(--accent-amber)]/50 bg-[var(--accent-amber-soft)] p-3.5 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-[var(--accent-amber)]">
                <Lightbulb aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>{isBm ? 'Tip Ingatan Pantas' : 'Memory Cue'}</span>
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-primary)]">
                <MathExpr expr={pickText(lesson.iDo.memoryCue, lang)} />
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <a
              href={`#/labs/${skill.linkedLabId}`}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)] transition-colors"
            >
              <FlaskConical aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>{isBm ? 'Cuba Makmal Interaktif' : 'Try Interactive Lab'}</span>
            </a>
            <button
              type="button"
              onClick={() => {
                setRevealedSteps(lesson.iDo.steps.length);
                setStep(2);
              }}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-6 py-3 text-sm font-extrabold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors"
            >
              <span>{isBm ? 'Faham! Mari Buat Sama-Sama' : "Got It! Let's Try Together"}</span>
              <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
            </button>
          </div>
        </section>
      )}

      {/* STEP 2: WE DO (Buat Sama-Sama) */}
      {step === 2 && (
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="font-display text-lg font-extrabold text-[var(--text-primary)]">
              {isBm ? 'Langkah 2: Buat Sama-Sama dengan Bimbingan' : 'Step 2: Try Together With Guidance'}
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              {isBm
                ? 'Salah tak apa! Cikgu Kira akan beri petunjuk mesra sehingga betul.'
                : 'Mistakes are welcome! Cikgu Kira will give a gentle hint until you nail it.'}
            </p>
          </div>

          {/* Completed guided steps trail */}
          {weDoIdx > 0 && (
            <div className="space-y-2">
              {lesson.weDo.slice(0, weDoIdx).map((doneItem, i) => (
                <div
                  key={i}
                  className="flex items-start gap-2 rounded-xl border border-[var(--brand-primary)]/40 bg-[var(--brand-soft)]/50 p-3 text-xs text-[var(--text-primary)]"
                >
                  <CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-strong)]" />
                  <div>
                    <div className="font-bold">
                      <MathExpr expr={pickText(doneItem.prompt, lang)} />
                    </div>
                    <div className="text-[var(--text-secondary)]">
                      <MathExpr expr={pickText(doneItem.explanation, lang)} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {currentWeDo && (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between gap-2 text-xs font-bold text-[var(--text-secondary)] tabular-nums">
                <span>
                  {isBm
                    ? `Latihan Bimbingan ${weDoIdx + 1} / ${lesson.weDo.length}`
                    : `Guided Step ${weDoIdx + 1} / ${lesson.weDo.length}`}
                </span>
                <SpeakButton text={pickText(currentWeDo.prompt, lang)} lang={lang} />
              </div>

              <div className="text-base font-bold text-[var(--text-primary)]">
                <MathExpr expr={pickText(currentWeDo.prompt, lang)} />
              </div>
              {currentWeDo.promptMath && (
                <div className="inline-block rounded-lg bg-[var(--bg-surface)] px-3 py-1.5 font-display text-lg font-black text-[var(--brand-strong)] tabular-nums">
                  <MathExpr expr={currentWeDo.promptMath} />
                </div>
              )}

              <div className="grid gap-2 sm:grid-cols-3">
                {currentWeDo.options.map((opt, idx) => {
                  const pickedThis = weDoPicked === idx;
                  const isCorrect = idx === currentWeDo.correctIndex;
                  const stepSolved = Boolean(weDoCompleted[weDoIdx]);
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={stepSolved}
                      onClick={() => handleWeDoOption(idx)}
                      className={`min-h-[48px] rounded-xl border px-4 py-2.5 text-sm font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] ${
                        stepSolved && isCorrect
                          ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                          : pickedThis && !isCorrect
                            ? 'border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]'
                      }`}
                    >
                      <MathExpr expr={pickText(opt, lang)} />
                    </button>
                  );
                })}
              </div>

              {weDoWrongHint && !weDoCompleted[weDoIdx] && (
                <div
                  role="status"
                  className="rounded-xl border border-[var(--accent-amber)]/50 bg-[var(--accent-amber-soft)] p-3 text-xs font-semibold text-[var(--text-primary)]"
                >
                  💡 {weDoWrongHint}
                </div>
              )}

              {weDoCompleted[weDoIdx] && (
                <div className="rounded-xl border border-[var(--brand-primary)]/40 bg-[var(--brand-soft)] p-3.5 space-y-2">
                  <div className="text-xs font-extrabold text-[var(--brand-strong)]">
                    {isBm ? 'Tepat sekali! ✓' : 'Spot on! ✓'}
                  </div>
                  <p className="text-xs text-[var(--text-primary)]">
                    <MathExpr expr={pickText(currentWeDo.explanation, lang)} />
                  </p>
                  {weDoIdx + 1 < lesson.weDo.length ? (
                    <button
                      type="button"
                      onClick={() => {
                        setWeDoIdx((i) => i + 1);
                        setWeDoPicked(null);
                        setWeDoWrongHint(null);
                      }}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-xs font-extrabold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors"
                    >
                      <span>{isBm ? 'Langkah Bimbingan Seterusnya' : 'Next Guided Step'}</span>
                      <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 py-2.5 text-sm font-extrabold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors"
                    >
                      <Gamepad2 aria-hidden="true" className="h-4 w-4 shrink-0" />
                      <span>{isBm ? 'Terus ke Latihan Game!' : 'Go to Game Practice!'}</span>
                      <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          <div className="flex flex-wrap justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)] transition-colors"
            >
              <ArrowLeft aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>{isBm ? 'Ulang Contoh' : 'Review Example'}</span>
            </button>
          </div>
        </section>
      )}

      {/* STEP 3: YOU DO (Embedded MasteryGameRunner) */}
      {step === 3 && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="space-y-0.5">
              <h2 className="font-display text-lg font-extrabold text-[var(--text-primary)]">
                {isBm ? 'Langkah 3: Latihan Game (Bina Kelajuan & Yakin)' : 'Step 3: Game Practice (Build Speed & Confidence)'}
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                {isBm
                  ? 'Selesaikan pusingan ringkas 4 soalan ini untuk buka Semakan UASA.'
                  : 'Finish this short 4-question round to unlock the UASA Exam Check.'}
              </p>
            </div>
            {(skillMasteryStatus === 'green' || gameStats) && (
              <button
                type="button"
                onClick={() => setStep(4)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-xs font-extrabold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors"
              >
                <span>{isBm ? 'Masuk Semakan UASA' : 'Go to UASA Check'}</span>
                <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
              </button>
            )}
          </div>

          {gameStats && (
            <div
              role="status"
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--brand-primary)] bg-[var(--brand-soft)] p-4"
            >
              <div className="space-y-0.5">
                <div className="text-sm font-extrabold text-[var(--brand-strong)]">
                  {isBm
                    ? `Hebat! Latihan Game selesai (${gameStats.correct}/${gameStats.total} tepat)`
                    : `Awesome! Game Practice done (${gameStats.correct}/${gameStats.total} right)`}
                </div>
                <p className="text-xs text-[var(--text-primary)]">
                  {isBm
                    ? 'Langkah terakhir: jawab 3 soalan ala-UASA untuk dapat Token Arkade!'
                    : 'Final step: answer 3 UASA-style questions to earn Arcade Tokens!'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setStep(4)}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 py-2.5 text-sm font-extrabold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors"
              >
                <span>{isBm ? 'Masuk Semakan UASA' : 'Start UASA Check'}</span>
                <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
              </button>
            </div>
          )}

          <Suspense
            fallback={
              <div className="flex min-h-[220px] items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8">
                <Loader2 aria-hidden="true" className="h-7 w-7 animate-spin text-[var(--brand-primary)]" />
              </div>
            }
          >
            <MasteryGameRunner
              key={lesson.gameId}
              gameId={lesson.gameId}
              embedded
              onMissionComplete={(stats) => setGameStats(stats)}
            />
          </Suspense>
        </section>
      )}

      {/* STEP 4: EXAM CHECK (3 UASA-style questions with marking scheme) */}
      {step === 4 && (
        <section className="space-y-5">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-1">
            <h2 className="font-display text-lg font-extrabold text-[var(--text-primary)]">
              {isBm ? 'Langkah 4: Semakan Exam UASA (3 Soalan)' : 'Step 4: UASA Exam Check (3 Questions)'}
            </h2>
            <p className="text-xs text-[var(--text-secondary)] sm:text-sm">
              {isBm
                ? 'Capai sekurang-kurangnya 2/3 tepat untuk lulus kelas ini dan kutip Token Arkade!'
                : 'Score at least 2/3 right to pass this class and earn Arcade Tokens!'}
            </p>
          </div>

          <div className="space-y-4">
            {lesson.examCheck.map((q, qIdx) => {
              const picked = examAnswers[q.id];
              const isCorrect = picked === q.correctIndex;
              return (
                <article
                  key={q.id}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-[var(--brand-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--brand-strong)] tabular-nums">
                        {isBm ? `Soalan ${qIdx + 1}` : `Question ${qIdx + 1}`}
                      </span>
                      <span className="rounded-md bg-[var(--accent-amber-soft)] px-2 py-0.5 text-xs font-bold text-[var(--accent-amber)] tabular-nums">
                        {q.marks} {isBm ? 'markah' : q.marks === 1 ? 'mark' : 'marks'}
                      </span>
                    </div>
                    <SpeakButton text={pickText(q.prompt, lang)} lang={lang} />
                  </div>

                  <div className="text-sm font-bold leading-relaxed text-[var(--text-primary)] sm:text-base">
                    <MathExpr expr={pickText(q.prompt, lang)} />
                  </div>

                  {q.promptMath && (
                    <div className="inline-block rounded-lg bg-[var(--bg-canvas)] px-3 py-1 font-display text-base font-black text-[var(--brand-strong)] tabular-nums">
                      <MathExpr expr={q.promptMath} />
                    </div>
                  )}

                  <div className="grid gap-2 sm:grid-cols-2">
                    {q.options.map((opt, optIdx) => {
                      const selected = picked === optIdx;
                      const isRightOpt = optIdx === q.correctIndex;
                      let cls =
                        'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]';
                      if (examSubmitted) {
                        if (isRightOpt) {
                          cls =
                            'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]';
                        } else if (selected && !isRightOpt) {
                          cls =
                            'border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)]';
                        }
                      } else if (selected) {
                        cls =
                          'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--bg-surface)]';
                      }
                      return (
                        <button
                          key={optIdx}
                          type="button"
                          disabled={examSubmitted}
                          onClick={() =>
                            setExamAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                          }
                          aria-pressed={selected}
                          className={`min-h-[44px] rounded-xl border px-4 py-2.5 text-left text-sm font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] ${cls}`}
                        >
                          <MathExpr expr={pickText(opt, lang)} />
                        </button>
                      );
                    })}
                  </div>

                  {examSubmitted && (
                    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 space-y-2 text-xs">
                      <div
                        className={`font-extrabold ${
                          isCorrect ? 'text-[var(--brand-strong)]' : 'text-[var(--danger)]'
                        }`}
                      >
                        {isCorrect
                          ? isBm
                            ? 'Jawapan Tepat! ✓'
                            : 'Correct! ✓'
                          : isBm
                            ? 'Belum Tepat — Semak Skema Markah'
                            : 'Not Quite — Check Marking Scheme'}
                      </div>
                      <ul className="space-y-1 text-[var(--text-primary)]">
                        {q.markingScheme.map((ms, msIdx) => (
                          <li key={msIdx} className="flex items-start justify-between gap-2">
                            <span>
                              • <MathExpr expr={pickText(ms.step, lang)} />
                            </span>
                            <span className="shrink-0 font-bold text-[var(--brand-strong)] tabular-nums">
                              +{ms.marks}m
                            </span>
                          </li>
                        ))}
                      </ul>
                      <p className="text-[var(--text-secondary)]">
                        <MathExpr expr={pickText(q.explanation, lang)} />
                      </p>
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          {!examSubmitted ? (
            <div className="flex flex-wrap justify-end gap-3">
              <button
                type="button"
                disabled={!allExamAnswered}
                onClick={handleExamSubmit}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-6 py-3 text-sm font-extrabold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
              >
                <CheckCircle2 aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>{isBm ? 'Hantar & Semak Markah' : 'Submit & Mark Answers'}</span>
              </button>
            </div>
          ) : examScore >= 2 ? (
            <div
              role="status"
              className="rounded-2xl border-2 border-[var(--brand-primary)] bg-[var(--brand-soft)] p-6 space-y-4 text-center sm:text-left"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-primary)] px-3 py-1 text-xs font-extrabold text-[var(--bg-surface)]">
                    <Award aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                    <span>{isBm ? 'Kelas Tuisyen Lulus!' : 'Tuition Class Passed!'}</span>
                  </div>
                  <h3 className="font-display text-2xl font-extrabold text-[var(--text-primary)] tabular-nums">
                    {isBm
                      ? `Tahniah! Markah ${examScore}/${lesson.examCheck.length}`
                      : `Well Done! Score ${examScore}/${lesson.examCheck.length}`}
                  </h3>
                  <p className="text-xs text-[var(--text-primary)] sm:text-sm">
                    {predictor.assessed
                      ? isBm
                        ? `Ramalan Gred UASA semasa: Gred ${predictor.predictedGrade} (${predictor.readinessPercent}%)`
                        : `Current UASA Grade Predictor: Grade ${predictor.predictedGrade} (${predictor.readinessPercent}%)`
                      : pickText(predictor.summary, lang)}
                  </p>
                </div>
                {completionReward && (
                  <div className="rounded-xl border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] px-4 py-3 text-center tabular-nums">
                    <div className="flex items-center justify-center gap-1.5 text-lg font-black text-[var(--accent-amber)]">
                      <Coins aria-hidden="true" className="h-5 w-5 shrink-0" />
                      <span>
                        {completionReward.tokensEarned > 0
                          ? `+${completionReward.tokensEarned}`
                          : '0'}
                      </span>
                    </div>
                    <div className="text-[11px] font-bold text-[var(--text-primary)]">
                      {completionReward.tokensEarned > 0
                        ? isBm
                          ? 'Token Arkade Diterima'
                          : 'Arcade Tokens Earned'
                        : isBm
                          ? 'Had harian dicapai'
                          : 'Daily cap reached'}
                    </div>
                    <div className="text-[10px] font-semibold text-[var(--text-secondary)]">
                      +{completionReward.xpEarned} XP
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-3">
                <a
                  href="#/quest/arcade"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] px-5 py-2.5 text-sm font-extrabold text-[var(--accent-amber)] hover:bg-[var(--bg-surface)] transition-colors"
                >
                  <Gamepad2 aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <span>{isBm ? 'Tebus Token di Arkade' : 'Spend Token in Arcade'}</span>
                </a>
                {nextSkillId && (
                  <a
                    href={`#/tuition/${nextSkillId}`}
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 py-2.5 text-sm font-extrabold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors"
                  >
                    <span>
                      {isBm
                        ? `Kelas Seterusnya: ${pickText(getSkillById(nextSkillId).title, lang)}`
                        : `Next Class: ${pickText(getSkillById(nextSkillId).title, lang)}`}
                    </span>
                    <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
                  </a>
                )}
                <a
                  href="#/"
                  className="inline-flex min-h-[48px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)] transition-colors"
                >
                  <Compass aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <span>{isBm ? 'Papan Tuisyen' : 'Tuition Dashboard'}</span>
                </a>
              </div>
            </div>
          ) : (
            <div
              role="status"
              className="rounded-2xl border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] p-5 space-y-3"
            >
              <div className="font-display text-lg font-extrabold text-[var(--text-primary)] tabular-nums">
                {isBm
                  ? `Hampir lulus! Markah ${examScore}/${lesson.examCheck.length} — perlukan 2/3`
                  : `Almost there! Score ${examScore}/${lesson.examCheck.length} — need 2/3`}
              </div>
              <p className="text-xs text-[var(--text-primary)] sm:text-sm">
                {isBm
                  ? 'Baca skema markah di atas, kemudian ulang semakan ini. Tak apa tersilap — ini cara otak belajar!'
                  : 'Check the marking scheme above, then retry. Mistakes help your brain lock in the method!'}
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleRetryExam}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 py-2.5 text-sm font-extrabold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors"
                >
                  <RotateCcw aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <span>{isBm ? 'Cuba Semula Semakan' : 'Retry Exam Check'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs font-bold text-[var(--text-primary)]"
                >
                  <ArrowLeft aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <span>{isBm ? 'Ulang Langkah 1' : 'Review Step 1'}</span>
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

export function TuitionClassPage({ skillId }: TuitionClassPageProps) {
  const { lang } = useApp();
  const isBm = lang === 'bm';

  if (!skillId) {
    return <TuitionOverview />;
  }

  if (!isValidTuitionSkillId(skillId)) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-extrabold text-[var(--text-primary)]">
          {isBm ? 'Kelas tuisyen tidak dijumpai' : 'Tuition class not found'}
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          {isBm
            ? `Topik "${skillId}" tiada dalam senarai. Pilih topik daripada Pelan Tuisyen di bawah.`
            : `Topic "${skillId}" was not found. Choose a topic from the Tuition Plan below.`}
        </p>
        <a
          href="#/tuition"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 py-2.5 text-sm font-extrabold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors"
        >
          <span>{isBm ? 'Buka Pelan Tuisyen' : 'Open Tuition Plan'}</span>
          <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
        </a>
      </div>
    );
  }

  return <ActiveTuitionClass key={skillId} skillId={skillId} />;
}
