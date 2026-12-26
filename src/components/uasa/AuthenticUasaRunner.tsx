import {
  AlertTriangle,
  ArrowLeft,
  Award,
  CheckCircle2,
  Clock,
  Highlighter,
  Keyboard,
  Lightbulb,
  Pause,
  Play,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import type { ProceduralUasaPaper, ProceduralUasaQuestion } from '../../data/uasaGenerator';
import { pickText } from '../../i18n/ui';
import type { UasaMode, UasaResultRecord } from '../../types/math';
import {
  gradeStructuredQuestion,
  type StructuredGradeResult,
} from '../../utils/uasaAnswerMatcher';
import { MathExpr } from '../MathExpr';
import { SpeakButton } from '../SpeakButton';
import { KbatLegend, KbatPromptHighlighter } from './KbatPromptHighlighter';
import { MathKeypad } from './MathKeypad';
import { MistakeClinicPanel } from './MistakeClinicPanel';

export interface AuthenticUasaRunnerProps {
  paper: ProceduralUasaPaper;
  mode: UasaMode;
  onExit: () => void;
  onGenerateFresh: () => void;
}

function formatMmSs(totalSec: number): string {
  const safe = Math.max(0, totalSec);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function AuthenticUasaRunner({
  paper,
  mode,
  onExit,
  onGenerateFresh,
}: AuthenticUasaRunnerProps) {
  const {
    lang,
    recordSkillAttempt,
    recordUasaResult,
    recordMistakeEntries,
  } = useApp();
  const isBm = lang === 'bm';

  const [values, setValues] = useState<Record<string, Record<string, string>>>({});
  const [activeField, setActiveField] = useState<{ qId: string; stepId: string; label: string } | null>(null);
  const [keypadOpen, setKeypadOpen] = useState(false);
  const [kbatOn, setKbatOn] = useState(false);
  const [hintsOpen, setHintsOpen] = useState<Record<string, boolean>>({});
  const [paused, setPaused] = useState(false);
  const [deadlineMs, setDeadlineMs] = useState(() => Date.now() + paper.durationMinutes * 60 * 1000);
  const [secondsLeft, setSecondsLeft] = useState(paper.durationMinutes * 60);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [unsavedZero, setUnsavedZero] = useState(false);
  const [result, setResult] = useState<UasaResultRecord | null>(null);
  const [grades, setGrades] = useState<Record<string, StructuredGradeResult>>({});
  const submitGuardRef = useRef(false);

  // Deadline-based countdown timer
  useEffect(() => {
    if (submitted || paused) return;
    const id = window.setInterval(() => {
      const rem = Math.max(0, Math.ceil((deadlineMs - Date.now()) / 1000));
      setSecondsLeft(rem);
      if (rem <= 0) {
        window.clearInterval(id);
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [deadlineMs, paused, submitted]);

  const togglePause = () => {
    if (paused) {
      setDeadlineMs(Date.now() + secondsLeft * 1000);
      setPaused(false);
    } else {
      setPaused(true);
    }
  };

  const answeredQuestionsCount = useMemo(() => {
    let count = 0;
    for (const q of paper.questions) {
      const map = values[q.id];
      if (map && Object.values(map).some((v) => v.trim().length > 0)) {
        count += 1;
      }
    }
    return count;
  }, [paper.questions, values]);

  const unansweredCount = Math.max(0, paper.questions.length - answeredQuestionsCount);

  const handleSubmit = useCallback(() => {
    if (submitGuardRef.current || submitted) return;
    submitGuardRef.current = true;
    setConfirmOpen(false);

    let totalEarned = 0;
    let totalM = 0;
    let totalA = 0;
    const nextGrades: Record<string, StructuredGradeResult> = {};
    const mistakes: Parameters<typeof recordMistakeEntries>[0] = [];

    for (const q of paper.questions) {
      const stepMap = values[q.id] ?? {};
      const g = gradeStructuredQuestion(q, stepMap);
      nextGrades[q.id] = g;
      totalEarned += g.earned;
      totalM += g.methodMarks;
      totalA += g.answerMarks;

      if (answeredQuestionsCount > 0) {
        recordSkillAttempt({
          skillId: q.skillId,
          questionId: q.id,
          correct: g.finalCorrect,
          hintLevel: hintsOpen[q.id] ? 1 : 0,
          isWordProblem: q.section === 'B',
          errorType: g.finalCorrect ? undefined : q.errorType,
        });

        if (g.earned < q.marks) {
          const lastStep = q.steps[q.steps.length - 1];
          const studentAns = lastStep ? (stepMap[lastStep.id] ?? '').trim() : '';
          mistakes.push({
            id: q.id,
            skillId: q.skillId,
            year: paper.year,
            prompt: q.prompt,
            correctAnswer: q.correctAnswerDisplay,
            studentAnswer: studentAns,
            errorType: q.errorType,
            explanation: q.explanation,
            source: 'uasa',
          });
        }
      }
    }

    if (mistakes.length > 0) {
      recordMistakeEntries(mistakes);
    }

    const rec = recordUasaResult({
      paperId: paper.id,
      year: paper.year,
      score: totalEarned,
      totalMarks: paper.totalMarks,
      mode,
      methodMarksEarned: totalM,
      answerMarksEarned: totalA,
      answeredCount: answeredQuestionsCount,
    });

    setGrades(nextGrades);
    setResult(rec);
    setUnsavedZero(answeredQuestionsCount === 0);
    setSubmitted(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [
    answeredQuestionsCount,
    hintsOpen,
    mode,
    paper,
    recordMistakeEntries,
    recordSkillAttempt,
    recordUasaResult,
    submitted,
    values,
  ]);

  useEffect(() => {
    if (!submitted && secondsLeft === 0 && !paused) {
      handleSubmit();
    }
  }, [handleSubmit, paused, secondsLeft, submitted]);

  const setStepValue = (qId: string, stepId: string, val: string) => {
    setValues((prev) => ({
      ...prev,
      [qId]: { ...(prev[qId] ?? {}), [stepId]: val },
    }));
  };

  const handleKeypadInsert = (tok: string) => {
    if (!activeField || submitted) return;
    const cur = values[activeField.qId]?.[activeField.stepId] ?? '';
    setStepValue(activeField.qId, activeField.stepId, cur + tok);
  };

  const handleKeypadBackspace = () => {
    if (!activeField || submitted) return;
    const cur = values[activeField.qId]?.[activeField.stepId] ?? '';
    setStepValue(activeField.qId, activeField.stepId, cur.slice(0, -1));
  };

  const handleKeypadClear = () => {
    if (!activeField || submitted) return;
    setStepValue(activeField.qId, activeField.stepId, '');
  };

  const sectionA = paper.questions.filter((q) => q.section === 'A');
  const sectionB = paper.questions.filter((q) => q.section === 'B');
  const allowHelpers = mode === 'practice' || submitted;

  const renderCard = (q: ProceduralUasaQuestion) => {
    const g = grades[q.id];
    const qValues = values[q.id] ?? {};
    const hintShown = Boolean(hintsOpen[q.id]);

    return (
      <article
        key={q.id}
        className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-[var(--brand-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--brand-strong)] tabular-nums">
              {isBm ? `Soalan ${q.questionNumber}` : `Q${q.questionNumber}`}
            </span>
            <span className="rounded-md bg-[var(--accent-amber-soft)] px-2 py-0.5 text-xs font-bold text-[var(--accent-amber)] tabular-nums">
              [{q.marks} {isBm ? 'markah' : 'marks'}]
            </span>
          </div>
          <SpeakButton text={pickText(q.prompt, lang)} lang={lang} compact />
        </div>

        <div className="text-sm font-semibold leading-relaxed text-[var(--text-primary)] sm:text-base">
          <KbatPromptHighlighter
            text={pickText(q.prompt, lang)}
            lang={lang}
            active={allowHelpers && kbatOn}
          />
        </div>

        {q.promptMath && (allowHelpers || q.section === 'A') && (
          <MathExpr expr={q.promptMath} block />
        )}

        {mode === 'practice' && !submitted && (
          <div className="space-y-2">
            <button
              type="button"
              aria-expanded={hintShown}
              onClick={() => setHintsOpen((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] px-3 py-1.5 text-xs font-bold text-[var(--accent-amber)]"
            >
              <Lightbulb aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
              <span>
                {hintShown
                  ? isBm
                    ? 'Sembunyi Petunjuk'
                    : 'Hide Hint'
                  : isBm
                    ? 'Tunjuk Petunjuk Langkah 1'
                    : 'Show Step 1 Hint'}
              </span>
            </button>
            {hintShown && (
              <p className="rounded-xl border border-[var(--accent-amber)]/50 bg-[var(--accent-amber-soft)]/50 p-3 text-xs text-[var(--text-primary)]">
                <MathExpr expr={pickText(q.hint, lang)} />
              </p>
            )}
          </div>
        )}

        {/* Structured Working Boxes */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {q.steps.map((st) => {
            const val = qValues[st.id] ?? '';
            const stepRight = submitted && g ? Boolean(g.stepResults[st.id]) : null;
            const isActive =
              activeField?.qId === q.id && activeField?.stepId === st.id;
            return (
              <div
                key={st.id}
                className={`rounded-xl border p-3 space-y-1.5 ${
                  stepRight === true
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]/40'
                    : stepRight === false
                      ? 'border-[var(--danger)]/50 bg-[var(--danger-soft)]/50'
                      : isActive
                        ? 'border-[var(--brand-primary)] bg-[var(--bg-canvas)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs font-bold text-[var(--text-primary)]">
                  <span>{pickText(st.label, lang)}</span>
                  {stepRight === true && (
                    <CheckCircle2 aria-hidden="true" className="h-4 w-4 text-[var(--brand-strong)]" />
                  )}
                  {stepRight === false && (
                    <XCircle aria-hidden="true" className="h-4 w-4 text-[var(--danger)]" />
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    disabled={submitted}
                    value={val}
                    onFocus={() =>
                      setActiveField({
                        qId: q.id,
                        stepId: st.id,
                        label: `S${q.questionNumber} · ${pickText(st.label, lang)}`,
                      })
                    }
                    onChange={(e) => setStepValue(q.id, st.id, e.target.value)}
                    placeholder={pickText(st.placeholder, lang)}
                    aria-label={`Q${q.questionNumber} ${pickText(st.label, lang)}`}
                    className="min-h-[44px] min-w-0 flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-sm font-bold text-[var(--text-primary)] tabular-nums focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] disabled:opacity-80"
                  />
                  {st.unit && (
                    <span className="shrink-0 text-xs font-extrabold text-[var(--text-secondary)]">
                      {st.unit}
                    </span>
                  )}
                </div>
                {submitted && stepRight === false && (
                  <div className="text-[11px] font-bold text-[var(--brand-strong)] tabular-nums">
                    {isBm ? 'Jawapan betul:' : 'Accepted:'} {st.accepted[0]}
                    {st.unit ? ` ${st.unit}` : ''}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {submitted && g && (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3.5 space-y-1.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 font-extrabold">
              <span
                className={
                  g.finalCorrect
                    ? 'text-[var(--brand-strong)]'
                    : g.awardedMethodOnly
                      ? 'text-[var(--accent-amber)]'
                      : 'text-[var(--danger)]'
                }
              >
                {g.earned}/{q.marks} {isBm ? 'markah' : 'marks'} (M{g.methodMarks} + A{g.answerMarks})
              </span>
              {g.awardedMethodOnly && (
                <span className="rounded bg-[var(--accent-amber-soft)] px-2 py-0.5 text-[var(--accent-amber)]">
                  {isBm
                    ? `${g.methodMarks} markah kaedah diselamatkan!`
                    : `${g.methodMarks} method mark(s) saved!`}
                </span>
              )}
            </div>
            <p className="text-[var(--text-secondary)]">
              <MathExpr expr={pickText(q.explanation, lang)} />
            </p>
          </div>
        )}
      </article>
    );
  };

  return (
    <div className="space-y-6">
      {/* Top sticky control bar */}
      <div className="sticky top-16 z-30 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 p-3.5 backdrop-blur-md shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onExit}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)] transition-colors"
            >
              <ArrowLeft aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>{isBm ? 'Keluar' : 'Exit'}</span>
            </button>
            <div className="min-w-0">
              <div className="font-display text-sm font-extrabold text-[var(--text-primary)] sm:text-base">
                {pickText(paper.title, lang)}
              </div>
              <div className="text-[11px] font-semibold text-[var(--text-secondary)] tabular-nums">
                {isBm
                  ? `Dijawab ${answeredQuestionsCount}/${paper.questions.length} · ${paper.totalMarks} Markah`
                  : `Answered ${answeredQuestionsCount}/${paper.questions.length} · ${paper.totalMarks} Marks`}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!submitted && (
              <>
                <span className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-extrabold text-[var(--text-primary)] tabular-nums">
                  <Clock aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <span>{formatMmSs(secondsLeft)}</span>
                </span>
                <button
                  type="button"
                  onClick={togglePause}
                  aria-label={paused ? (isBm ? 'Sambung masa' : 'Resume timer') : (isBm ? 'Jeda masa' : 'Pause timer')}
                  className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-bold text-[var(--text-primary)]"
                >
                  {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  aria-pressed={keypadOpen}
                  onClick={() => setKeypadOpen((o) => !o)}
                  className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                    keypadOpen
                      ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)]'
                  }`}
                >
                  <Keyboard aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <span className="hidden sm:inline">{isBm ? 'Pad Matematik' : 'Math Keypad'}</span>
                </button>
              </>
            )}

            {allowHelpers && (
              <button
                type="button"
                aria-pressed={kbatOn}
                onClick={() => setKbatOn((v) => !v)}
                className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                  kbatOn
                    ? 'border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)]'
                }`}
              >
                <Highlighter aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>{isBm ? 'Kata Kunci KBAT' : 'KBAT Clues'}</span>
              </button>
            )}

            {!submitted ? (
              <button
                type="button"
                onClick={() => setConfirmOpen(true)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-xs font-extrabold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors"
              >
                <span>{isBm ? 'Hantar & Semak' : 'Submit & Mark'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onGenerateFresh}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-xs font-extrabold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors"
              >
                <RefreshCw aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>{isBm ? 'Jana Kertas Baharu' : 'Generate Fresh Paper'}</span>
              </button>
            )}
          </div>
        </div>

        {allowHelpers && kbatOn && <KbatLegend lang={lang} />}
      </div>

      {/* Review summary card */}
      {submitted && result && (
        <section
          role="status"
          className="rounded-2xl border-2 border-[var(--brand-primary)] bg-[var(--brand-soft)] p-5 space-y-3"
        >
          {unsavedZero ? (
            <p className="text-sm font-bold text-[var(--danger)]">
              {isBm
                ? 'Tiada jawapan diisi — rekod tidak disimpan sebagai Gred E.'
                : 'No answers entered — not saved as Grade E.'}
            </p>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[var(--brand-strong)]">
                  <Award aria-hidden="true" className="h-4 w-4" />
                  <span>{isBm ? 'Keputusan Kertas Sebenar' : 'Authentic Paper Results'}</span>
                </div>
                <h2 className="font-display text-2xl font-black text-[var(--text-primary)] tabular-nums">
                  {result.score} / {result.totalMarks} ({result.percentage}%)
                </h2>
                <p className="text-xs font-semibold text-[var(--text-secondary)] tabular-nums">
                  {isBm ? 'Markah Kaedah (M)' : 'Method Marks (M)'}: {result.methodMarksEarned ?? 0} ·{' '}
                  {isBm ? 'Markah Jawapan (A)' : 'Answer Marks (A)'}: {result.answerMarksEarned ?? 0}
                </p>
              </div>
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-3 text-center">
                <div className="text-[11px] font-bold text-[var(--text-secondary)]">
                  {isBm ? 'Gred' : 'Grade'}
                </div>
                <div className="font-display text-3xl font-black text-[var(--brand-strong)]">
                  {result.grade}
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Automatic Mistake Clinic after submit */}
      {submitted && <MistakeClinicPanel maxItems={6} />}

      {/* Bahagian A */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-extrabold text-[var(--text-primary)]">
          {isBm
            ? `Bahagian A (${paper.sectionAMarks} markah)`
            : `Section A (${paper.sectionAMarks} marks)`}
        </h2>
        <div className="space-y-4">{sectionA.map(renderCard)}</div>
      </section>

      {/* Bahagian B */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-extrabold text-[var(--text-primary)]">
          {isBm
            ? `Bahagian B · KBAT (${paper.sectionBMarks} markah)`
            : `Section B · HOTS (${paper.sectionBMarks} marks)`}
        </h2>
        <div className="space-y-4">{sectionB.map(renderCard)}</div>
      </section>

      {/* Docked mobile Math Keypad */}
      {!submitted && keypadOpen && (
        <div className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-md p-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))]">
          <MathKeypad
            lang={lang}
            activeLabel={activeField?.label ?? null}
            onInsert={handleKeypadInsert}
            onBackspace={handleKeypadBackspace}
            onClear={handleKeypadClear}
          />
        </div>
      )}

      {/* Confirm Submit Dialog */}
      {confirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setConfirmOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="proc-uasa-confirm-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-xl space-y-4"
          >
            <h2
              id="proc-uasa-confirm-title"
              className="font-display text-xl font-extrabold text-[var(--text-primary)]"
            >
              {isBm ? 'Hantar Kertas UASA Ini?' : 'Submit This UASA Paper?'}
            </h2>
            <p className="text-sm text-[var(--text-secondary)] tabular-nums">
              {isBm
                ? `Dijawab: ${answeredQuestionsCount}/${paper.questions.length} · Belum dijawab: ${unansweredCount}`
                : `Answered: ${answeredQuestionsCount}/${paper.questions.length} · Unanswered: ${unansweredCount}`}
            </p>
            {unansweredCount > 0 && (
              <div className="flex items-start gap-2 rounded-xl border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] p-3 text-xs font-semibold text-[var(--text-primary)]">
                <AlertTriangle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-amber)]" />
                <span>
                  {isBm
                    ? 'Tip: Isi langkah kerja walaupun tak pasti jawapan akhir untuk kutip markah kaedah!'
                    : 'Tip: Write your working steps even if unsure to save method marks!'}
                </span>
              </div>
            )}
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2 text-sm font-bold text-[var(--text-primary)]"
              >
                {isBm ? 'Kembali Semak' : 'Go Back'}
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                className="min-h-[44px] rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-sm font-extrabold text-[var(--bg-surface)]"
              >
                {isBm ? 'Ya, Hantar Sekarang' : 'Yes, Submit Now'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
