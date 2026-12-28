import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  Highlighter,
  Lightbulb,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MathExpr } from '../components/MathExpr';
import { SpeakButton } from '../components/SpeakButton';
import { AuthenticUasaRunner } from '../components/uasa/AuthenticUasaRunner';
import { KbatLegend, KbatPromptHighlighter } from '../components/uasa/KbatPromptHighlighter';
import { MistakeClinicPanel } from '../components/uasa/MistakeClinicPanel';
import { useApp } from '../context/AppContext';
import { UASA_MEDIA } from '../data/mediaAssets';
import { getSkillForStrand } from '../data/skillGraph';
import { UASA_PAPERS } from '../data/uasaExams';
import {
  generateAuthenticUasaPaper,
  type ProceduralUasaPaper,
} from '../data/uasaGenerator';
import { pickText } from '../i18n/ui';
import { balanceMcqQuestions, createSessionSeed } from '../utils/answerShuffle';
import type { UasaMode, UasaPaper, UasaQuestion, UasaResultRecord, YearLevel } from '../types/math';

const YEARS: YearLevel[] = [1, 2, 3, 4, 5, 6];

type ExamPhase = 'select' | 'active' | 'review';
type MethodOpId = 'add' | 'sub' | 'mul' | 'div' | 'mixed';

const METHOD_OPS: { id: MethodOpId; symbol: string; bm: string; en: string }[] = [
  { id: 'add', symbol: '+', bm: 'Tambah', en: 'Add' },
  { id: 'sub', symbol: '−', bm: 'Tolak', en: 'Subtract' },
  { id: 'mul', symbol: '×', bm: 'Darab', en: 'Multiply' },
  { id: 'div', symbol: '÷', bm: 'Bahagi', en: 'Divide' },
  { id: 'mixed', symbol: '±', bm: 'Operasi Bergabung', en: 'Multi-Step' },
];

function isStandalonePureMath(q: UasaQuestion): boolean {
  if (!q.promptMath) return false;
  if (q.section !== 'A') return false;
  if (q.prompt.bm.length >= 70) return false;
  return !/[a-zA-Z]|RM|cm|km|kg|ml|\(|\)|→|≈/.test(q.promptMath);
}

function doesOperationMatchQuestion(op: MethodOpId, q: UasaQuestion): boolean {
  const combined = [
    q.promptMath ?? '',
    ...q.markingScheme.map((m) => `${m.step.bm} ${m.step.en}`),
    q.explanation.bm,
    q.explanation.en,
  ]
    .join(' ')
    .toLowerCase();

  const hasAdd = /\+|tambah|jumlah|\bsum\b|\btotal\b|\badd\b|\bplus\b/.test(combined);
  const hasSub = /-|−|tolak|beza|baki|kurang|subtract|difference|minus|remain|change/.test(combined);
  const hasMul = /×|\*|darab|kali|luas|isipadu|multipl|product|area|volume/.test(combined);
  const hasDiv = /÷|\/|bahagi|purata|kongsi|sama banyak|divid|average|mean|share|quotient/.test(combined);

  if (op === 'add') return hasAdd;
  if (op === 'sub') return hasSub;
  if (op === 'mul') return hasMul;
  if (op === 'div') return hasDiv;
  const distinctFamilies = [hasAdd, hasSub, hasMul, hasDiv].filter(Boolean).length;
  return q.markingScheme.length >= 2 || distinctFamilies >= 2;
}

function scoreQuestion(
  q: UasaQuestion,
  picked: number | undefined,
  chosenOp: MethodOpId | undefined
): { earned: number; methodMarks: number; answerMarks: number; awardedMethodOnly: boolean } {
  if (picked === q.correctIndex) {
    if (q.marks >= 2) {
      return {
        earned: q.marks,
        methodMarks: q.marks - 1,
        answerMarks: 1,
        awardedMethodOnly: false,
      };
    }
    return { earned: q.marks, methodMarks: 0, answerMarks: q.marks, awardedMethodOnly: false };
  }

  if (q.marks >= 2 && chosenOp && doesOperationMatchQuestion(chosenOp, q)) {
    return { earned: 1, methodMarks: 1, answerMarks: 0, awardedMethodOnly: true };
  }

  return { earned: 0, methodMarks: 0, answerMarks: 0, awardedMethodOnly: false };
}

function formatCountdown(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function UasaPage() {
  const { lang, progress, selectedYear, yearChosen, setSelectedYear, recordSkillAttempt, recordUasaResult, recordMistakeEntries, t } = useApp();
  const isBm = lang === 'bm';
  const [yearFilter, setYearFilter] = useState<YearLevel | null>(yearChosen ? selectedYear : null);
  const [selectedPaperId, setSelectedPaperId] = useState<string>(
    UASA_PAPERS.find((p) => p.year === (yearChosen ? selectedYear : 1))?.id ?? UASA_PAPERS[0].id
  );
  const [uasaMode, setUasaMode] = useState<UasaMode>('practice');
  const [procSet, setProcSet] = useState<{ code: string; seed: number }>({ code: 'A', seed: 101 });
  const [activeProceduralPaper, setActiveProceduralPaper] = useState<ProceduralUasaPaper | null>(null);
  const [kbatHighlightOn, setKbatHighlightOn] = useState(false);
  const [phase, setPhase] = useState<ExamPhase>('select');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [methodOps, setMethodOps] = useState<Record<string, MethodOpId>>({});
  const [workings, setWorkings] = useState<Record<string, string>>({});
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [paused, setPaused] = useState(false);
  const [lastResult, setLastResult] = useState<UasaResultRecord | null>(null);
  const [unsavedZeroNotice, setUnsavedZeroNotice] = useState(false);
  const submittedRef = useRef(false);
  const timerArmedRef = useRef(false);

  const paperSeed = useMemo(
    () => createSessionSeed(`uasa:${selectedPaperId}`),
    [selectedPaperId],
  );
  const paper: UasaPaper = useMemo(() => {
    const base = UASA_PAPERS.find((p) => p.id === selectedPaperId) ?? UASA_PAPERS[0];
    // Balanced correct-answer letters across the paper for this session;
    // optionMaths (when present) move together with their option.
    const paired = base.questions.map((q) => ({
      ...q,
      options: q.options.map((option, index) => ({ option, math: q.optionMaths?.[index] })),
    }));
    return {
      ...base,
      questions: balanceMcqQuestions(paired, paperSeed).map((q) => ({
        ...q,
        options: q.options.map((entry) => entry.option),
        optionMaths: q.options.map((entry) => entry.math),
      })),
    };
  }, [selectedPaperId, paperSeed]);

  useEffect(() => {
    if (phase !== 'active' || paused) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase, paused]);

  useEffect(() => {
    if (!confirmSubmitOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setConfirmSubmitOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmSubmitOpen]);

  const startPaper = (targetPaper: UasaPaper) => {
    submittedRef.current = false;
    timerArmedRef.current = false;
    setSelectedPaperId(targetPaper.id);
    setAnswers({});
    setMethodOps({});
    setWorkings({});
    setRevealedHints({});
    setConfirmSubmitOpen(false);
    setUnsavedZeroNotice(false);
    setSecondsLeft(targetPaper.durationMinutes * 60);
    timerArmedRef.current = true;
    setPaused(false);
    setLastResult(null);
    setPhase('active');
  };

  const handleSubmit = useCallback(() => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    timerArmedRef.current = false;
    setConfirmSubmitOpen(false);
    const currentAnsweredCount = Object.keys(answers).length;
    let earnedMarks = 0;
    let methodMarksEarned = 0;
    let answerMarksEarned = 0;
    const mistakeBatch: Parameters<typeof recordMistakeEntries>[0] = [];

    for (const q of paper.questions) {
      const picked = answers[q.id];
      const chosenOp = methodOps[q.id];
      const scored = scoreQuestion(q, picked, chosenOp);
      earnedMarks += scored.earned;
      methodMarksEarned += scored.methodMarks;
      answerMarksEarned += scored.answerMarks;

      if (currentAnsweredCount > 0) {
        const isCorrect = picked === q.correctIndex;
        const skill = getSkillForStrand(q.strandId, paper.year);
        const errType = isCorrect
          ? undefined
          : picked === undefined
            ? 'guessing'
            : chosenOp && doesOperationMatchQuestion(chosenOp, q)
              ? 'careless_calc'
              : 'operation_choice';
        recordSkillAttempt({
          skillId: skill.id,
          questionId: q.id,
          correct: isCorrect,
          hintLevel: revealedHints[q.id] ? 1 : 0,
          isWordProblem: q.marks >= 2 || q.prompt.bm.length >= 70,
          isBoss: q.section === 'B',
          errorType: errType,
        });
        if (!isCorrect && errType) {
          mistakeBatch.push({
            id: q.id,
            skillId: skill.id,
            year: paper.year,
            prompt: q.prompt,
            correctAnswer: pickText(q.options[q.correctIndex] ?? { bm: '', en: '' }, lang),
            studentAnswer: picked !== undefined ? pickText(q.options[picked] ?? { bm: '', en: '' }, lang) : '',
            errorType: errType,
            explanation: q.explanation,
            source: 'uasa',
          });
        }
      }
    }

    if (mistakeBatch.length > 0) {
      recordMistakeEntries(mistakeBatch);
    }

    const result = recordUasaResult({
      paperId: paper.id,
      year: paper.year,
      score: earnedMarks,
      totalMarks: paper.totalMarks,
      mode: uasaMode,
      methodMarksEarned,
      answerMarksEarned,
      answeredCount: currentAnsweredCount,
    });
    setUnsavedZeroNotice(currentAnsweredCount === 0);
    setLastResult(result);
    setPhase('review');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [answers, lang, methodOps, paper, recordMistakeEntries, recordSkillAttempt, recordUasaResult, revealedHints, uasaMode]);

  useEffect(() => {
    if (phase === 'active' && timerArmedRef.current && secondsLeft === 0) {
      handleSubmit();
    }
  }, [phase, secondsLeft, handleSubmit]);

  const sectionAQuestions = paper.questions.filter((q) => q.section === 'A');
  const sectionBQuestions = paper.questions.filter((q) => q.section === 'B');
  const answeredCount = Object.keys(answers).length;
  const unansweredCount = Math.max(0, paper.questions.length - answeredCount);

  const renderQuestionCard = (q: UasaQuestion, reviewMode: boolean) => {
    const picked = answers[q.id];
    const chosenOp = methodOps[q.id];
    const isCorrect = picked === q.correctIndex;
    const scored = scoreQuestion(q, picked, chosenOp);
    const pureStandalone = isStandalonePureMath(q);
    const hintOpen = Boolean(revealedHints[q.id]);
    const showPromptMathDirectly = reviewMode || pureStandalone;
    const hasPracticeHint = Boolean((!pureStandalone && q.promptMath) || q.markingScheme[0]);
    const showPracticeHintButton = !reviewMode && uasaMode === 'practice' && hasPracticeHint;

    return (
      <article
        key={q.id}
        className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-[var(--brand-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--brand-strong)] tabular-nums">
              {t.quiz.questionLabel} {q.questionNumber}
            </span>
            <span className="rounded-md bg-[var(--bg-subtle)] px-2.5 py-0.5 text-xs font-semibold text-[var(--text-secondary)]">
              {t.strands[q.strandId]}
            </span>
            <span className="rounded-md bg-[var(--accent-amber-soft)] px-2 py-0.5 text-xs font-bold text-[var(--accent-amber)] tabular-nums">
              {t.quiz.tpBadgePrefix} {q.tpLevel}
            </span>
          </div>
          <span className="text-xs font-bold text-[var(--text-primary)] tabular-nums">
            [{q.marks} {t.uasa.marksUnit}]
          </span>
        </div>

        <div className="space-y-2.5">
          <div className="flex items-start justify-between gap-3">
            <p className="text-sm font-semibold leading-relaxed text-[var(--text-primary)] sm:text-base min-w-0 flex-1">
              <KbatPromptHighlighter
                text={pickText(q.prompt, lang)}
                lang={lang}
                active={(uasaMode === 'practice' || reviewMode) && kbatHighlightOn}
              />
            </p>
            <SpeakButton text={pickText(q.prompt, lang)} lang={lang} compact />
          </div>
          {showPromptMathDirectly && q.promptMath && <MathExpr expr={q.promptMath} block />}

          {showPracticeHintButton && (
            <div className="space-y-2">
              <button
                type="button"
                aria-expanded={hintOpen}
                onClick={() =>
                  setRevealedHints((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                }
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] px-3.5 py-2 text-xs font-bold text-[var(--accent-amber)] hover:opacity-90 transition-opacity"
              >
                <Lightbulb className="h-4 w-4 shrink-0" />
                {hintOpen
                  ? lang === 'bm'
                    ? 'Sembunyi Bantuan Formula'
                    : 'Hide Formula Hint'
                  : lang === 'bm'
                    ? 'Tunjuk Bantuan Formula'
                    : 'Show Formula Hint'}
              </button>

              {hintOpen && (
                <div className="rounded-xl border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)]/50 p-3.5 space-y-2">
                  {!pureStandalone && q.promptMath && <MathExpr expr={q.promptMath} block />}
                  {q.markingScheme[0] && (
                    <p className="text-xs leading-relaxed text-[var(--text-primary)]">
                      <span className="font-bold">
                        {lang === 'bm' ? 'Langkah 1: ' : 'Step 1: '}
                      </span>
                      <MathExpr expr={pickText(q.markingScheme[0].step, lang)} />
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Structured Method-Marks Workspace for >= 2-mark questions */}
        {q.marks >= 2 && (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[var(--text-primary)]">
                {lang === 'bm'
                  ? 'Ruang Jalan Kira & Markah Kaedah (M + A)'
                  : 'Method-Marks Working Space (M + A)'}
              </span>
              <span className="rounded bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-semibold text-[var(--text-secondary)] tabular-nums">
                {lang === 'bm'
                  ? `M${Math.max(1, q.marks - 1)} + A1`
                  : `M${Math.max(1, q.marks - 1)} + A1`}
              </span>
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[var(--text-secondary)]">
                {lang === 'bm'
                  ? 'Langkah 1: Pilih operasi / strategi utama'
                  : 'Step 1: Choose main operation / strategy'}
              </p>
              <div className="flex flex-wrap gap-2" role="group" aria-label={lang === 'bm' ? 'Pilihan operasi' : 'Operation choices'}>
                {METHOD_OPS.map((op) => {
                  const active = chosenOp === op.id;
                  return (
                    <button
                      key={op.id}
                      type="button"
                      disabled={reviewMode}
                      aria-pressed={active}
                      onClick={() =>
                        setMethodOps((prev) => ({
                          ...prev,
                          [q.id]: op.id,
                        }))
                      }
                      className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                        active
                          ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]'
                      } disabled:opacity-75`}
                    >
                      <span className="text-sm leading-none">{op.symbol}</span>
                      <span>{lang === 'bm' ? op.bm : op.en}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1">
              <label
                htmlFor={`working-${q.id}`}
                className="block text-xs font-semibold text-[var(--text-secondary)]"
              >
                {lang === 'bm'
                  ? 'Langkah 2 (Pilihan): Ringkasan jalan kira'
                  : 'Step 2 (Optional): Short working steps'}
              </label>
              <textarea
                id={`working-${q.id}`}
                rows={2}
                disabled={reviewMode}
                value={workings[q.id] ?? ''}
                onChange={(e) =>
                  setWorkings((prev) => ({ ...prev, [q.id]: e.target.value }))
                }
                placeholder={
                  lang === 'bm'
                    ? 'Tulis jalan kira kamu di sini...'
                    : 'Write your working steps here...'
                }
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--brand-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] disabled:opacity-75"
              />
            </div>
          </div>
        )}

        <div className="grid gap-2.5 sm:grid-cols-2">
          {q.options.map((opt, idx) => {
            const isSelected = picked === idx;
            const isRightOpt = idx === q.correctIndex;

            let cls =
              'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--brand-primary)]';
            if (reviewMode) {
              if (isRightOpt) {
                cls = 'border-[var(--brand-primary)] bg-[var(--brand-soft)]';
              } else if (isSelected) {
                cls = 'border-[var(--danger)] bg-[var(--danger-soft)]';
              }
            } else if (isSelected) {
              cls = 'border-[var(--brand-primary)] bg-[var(--brand-soft)]';
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={reviewMode}
                onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                className={`flex min-h-[44px] items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-sm transition-colors ${cls}`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-bold text-[var(--text-primary)]">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="text-[var(--text-primary)]">
                    <MathExpr expr={pickText(opt, lang)} />
                    {q.optionMaths?.[idx] && (
                      <span className="ml-1.5">
                        <MathExpr expr={q.optionMaths[idx]!} size="sm" />
                      </span>
                    )}
                  </span>
                </div>
                {reviewMode && isRightOpt && (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--brand-strong)]" />
                )}
                {reviewMode && !isRightOpt && isSelected && (
                  <XCircle className="h-4 w-4 shrink-0 text-[var(--danger)]" />
                )}
              </button>
            );
          })}
        </div>

        {/* Marking Scheme in Review Mode */}
        {reviewMode && (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[var(--text-primary)]">
                {t.uasa.markingSchemeTitle}
              </span>
              <span
                className={`text-xs font-bold tabular-nums ${
                  isCorrect
                    ? 'text-[var(--brand-strong)]'
                    : scored.awardedMethodOnly
                      ? 'text-[var(--accent-amber)]'
                      : 'text-[var(--danger)]'
                }`}
              >
                {scored.earned}/{q.marks} {t.uasa.marksUnit}
                {q.marks >= 2
                  ? ` (M${scored.methodMarks} + A${scored.answerMarks})`
                  : ''}
                {picked === undefined ? ` · ${t.uasa.notAnswered}` : ''}
              </span>
            </div>

            {scored.awardedMethodOnly && (
              <p className="rounded-lg border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-amber)]">
                {lang === 'bm'
                  ? '1 markah kaedah · jawapan akhir perlu disemak'
                  : '1 method mark · check final answer'}
              </p>
            )}

            <ul className="space-y-1.5">
              {q.markingScheme.map((ms, mIdx) => (
                <li
                  key={mIdx}
                  className="flex items-start justify-between gap-3 text-xs text-[var(--text-primary)]"
                >
                  <span>
                    • <MathExpr expr={pickText(ms.step, lang)} />
                  </span>
                  <span className="shrink-0 rounded bg-[var(--bg-surface)] px-2 py-0.5 font-bold text-[var(--brand-strong)] tabular-nums">
                    [{ms.marks} {t.uasa.marksUnit}]
                  </span>
                </li>
              ))}
            </ul>

            <p className="border-t border-[var(--border-subtle)] pt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
              <MathExpr expr={pickText(q.explanation, lang)} />
            </p>
          </div>
        )}
      </article>
    );
  };

  if (activeProceduralPaper) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <AuthenticUasaRunner
          key={activeProceduralPaper.id}
          paper={activeProceduralPaper}
          mode={uasaMode}
          onExit={() => setActiveProceduralPaper(null)}
          onGenerateFresh={() => {
            const nextSeed = Math.floor(Math.random() * 800_000) + 1000;
            setProcSet({ code: 'NEW', seed: nextSeed });
            setActiveProceduralPaper(
              generateAuthenticUasaPaper(activeProceduralPaper.year, nextSeed, 'NEW')
            );
          }}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
      {/* Header Banner */}
      {phase === 'select' && (
        <>
          <section className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] grid md:grid-cols-[1.4fr_1fr]">
            <div className="p-6 sm:p-8 flex flex-col justify-center space-y-3">
              <h1 className="font-display text-3xl font-extrabold text-[var(--text-primary)]">
                {t.uasa.title}
              </h1>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                {t.uasa.subtitle}
              </p>
              <p className="text-xs font-medium text-[var(--brand-strong)]">
                {pickText(UASA_MEDIA.caption, lang)}
              </p>
            </div>
            <div className="aspect-[16/10] md:aspect-auto bg-[var(--bg-subtle)]">
              <img
                src={UASA_MEDIA.imagePath}
                alt={pickText(UASA_MEDIA.alt, lang)}
                className="h-full w-full object-cover"
              />
            </div>
          </section>

          {/* Prominent Mode Selector */}
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              {lang === 'bm' ? 'Pilih Mod Pentaksiran' : 'Choose Assessment Mode'}
            </h2>
            <div
              role="group"
              aria-label={lang === 'bm' ? 'Mod Pentaksiran UASA' : 'UASA Assessment Mode'}
              className="grid gap-3 sm:grid-cols-2"
            >
              <button
                type="button"
                aria-pressed={uasaMode === 'practice'}
                onClick={() => setUasaMode('practice')}
                className={`flex min-h-[44px] flex-col items-start gap-1.5 rounded-2xl border p-4 text-left transition-colors ${
                  uasaMode === 'practice'
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--brand-primary)]'
                }`}
              >
                <span className="inline-flex flex-wrap items-center gap-2 font-display text-base font-extrabold text-[var(--text-primary)]">
                  <Sparkles className="h-5 w-5 text-[var(--brand-strong)]" />
                  <span>{lang === 'bm' ? 'Mod Latihan' : 'Practice Mode'}</span>
                  <span className="rounded-md bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-bold text-[var(--brand-strong)]">
                    {lang === 'bm' ? 'Lalai (Disyorkan)' : 'Default (Recommended)'}
                  </span>
                </span>
                <span className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  {lang === 'bm'
                    ? 'Boleh buka bantuan formula dan langkah pertama atas permintaan bagi setiap soalan.'
                    : 'Toggle formula hints and the first marking step on demand for each question.'}
                </span>
              </button>

              <button
                type="button"
                aria-pressed={uasaMode === 'exam'}
                onClick={() => setUasaMode('exam')}
                className={`flex min-h-[44px] flex-col items-start gap-1.5 rounded-2xl border p-4 text-left transition-colors ${
                  uasaMode === 'exam'
                    ? 'border-[var(--accent-amber)] bg-[var(--accent-amber-soft)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--accent-amber)]'
                }`}
              >
                <span className="inline-flex flex-wrap items-center gap-2 font-display text-base font-extrabold text-[var(--text-primary)]">
                  <ShieldCheck className="h-5 w-5 text-[var(--accent-amber)]" />
                  <span>{lang === 'bm' ? 'Mod Ujian Sebenar' : 'Real Exam Mode'}</span>
                  <span className="rounded-md bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-bold text-[var(--accent-amber)]">
                    {lang === 'bm' ? 'Pilihan selepas mahir' : 'Optional after mastery'}
                  </span>
                </span>
                <span className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  {lang === 'bm'
                    ? 'Tiada petunjuk formula untuk masalah berayat. Simulasi UASA sebenar.'
                    : 'No formula scaffolds on word problems. Authentic UASA exam simulation.'}
                </span>
              </button>
            </div>
          </section>

          {/* Year 1-6 Selector Strip */}
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                {isBm ? 'Pilih Tahun (1–6)' : 'Filter by Year (1–6)'}
              </h2>
              {yearFilter === null && (
                <span className="text-xs font-semibold text-[var(--accent-amber)]">
                  {isBm
                    ? 'Pilih Tahun anak atau lihat semua 6 kertas di bawah.'
                    : "Pick your child's year or browse all 6 papers below."}
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={yearFilter === null}
                onClick={() => setYearFilter(null)}
                className={`min-h-[44px] rounded-xl border px-3.5 text-xs font-extrabold transition-colors ${
                  yearFilter === null
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--bg-surface)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]'
                }`}
              >
                {isBm ? 'Semua 6 Tahun' : 'All 6 Years'}
              </button>
              {YEARS.map((yr) => {
                const active = yearFilter === yr;
                return (
                  <button
                    key={yr}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setYearFilter(yr);
                      setSelectedYear(yr);
                    }}
                    className={`min-h-[44px] rounded-xl border px-3.5 text-xs font-extrabold tabular-nums transition-colors ${
                      active
                        ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--bg-surface)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]'
                    }`}
                  >
                    {t.controls.yearPrefix} {yr}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Authentic 50-Mark Procedural UASA Studio */}
          <section className="rounded-2xl border-2 border-[var(--brand-primary)] bg-[var(--brand-soft)]/50 p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1 max-w-2xl">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-primary)] px-3 py-1 text-xs font-extrabold text-[var(--bg-surface)]">
                  <FileSpreadsheet aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    {isBm
                      ? 'Baharu · Kertas Sebenar 50 Markah (Bahagian A 26m + B 24m)'
                      : 'New · Authentic 50-Mark Paper (Section A 26m + B 24m)'}
                  </span>
                </div>
                <h2 className="font-display text-xl font-extrabold text-[var(--text-primary)]">
                  {isBm
                    ? 'Penjana Kertas UASA Berstruktur (Pad Matematik + Markah Kaedah)'
                    : 'Procedural UASA Paper Generator (Math Keypad + Method Marks)'}
                </h2>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                  {isBm
                    ? 'Soalan dijana baharu setiap set supaya pelajar tidak menghafal jawapan — lengkap dengan kotak jalan kerja, penyerlah kata kunci KBAT dan Klinik Kesilapan automatik.'
                    : 'Fresh questions every set so students never memorize 1 paper — complete with working boxes, KBAT clue highlighter, and automatic Mistake Clinic.'}
                </p>
              </div>
              <div className="flex flex-wrap gap-2" role="group" aria-label={isBm ? 'Pilih Set Kertas' : 'Choose Paper Set'}>
                {[
                  { code: 'A', seed: 101 },
                  { code: 'B', seed: 202 },
                  { code: 'C', seed: 303 },
                ].map((s) => (
                  <button
                    key={s.code}
                    type="button"
                    aria-pressed={procSet.code === s.code}
                    onClick={() => setProcSet(s)}
                    className={`min-h-[44px] rounded-xl border px-3.5 text-xs font-extrabold transition-colors ${
                      procSet.code === s.code
                        ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--bg-surface)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]'
                    }`}
                  >
                    Set {s.code}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    setProcSet({
                      code: 'NEW',
                      seed: Math.floor(Math.random() * 800_000) + 1000,
                    })
                  }
                  className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] px-3.5 text-xs font-extrabold text-[var(--accent-amber)]"
                >
                  <RefreshCw aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                  <span>{isBm ? 'Kertas Baharu' : 'Fresh Seed'}</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-bold text-[var(--text-primary)] tabular-nums">
                {(() => {
                  const targetYr = yearFilter ?? (yearChosen ? selectedYear : 5);
                  return targetYr >= 4
                    ? isBm
                      ? `Sasaran: Tahun ${targetYr} · 21 Soalan · 50 Markah · 75 Minit`
                      : `Target: Year ${targetYr} · 21 Questions · 50 Marks · 75 Mins`
                    : isBm
                      ? `Sasaran: Tahun ${targetYr} · 13 Soalan · 30 Markah · 45 Minit`
                      : `Target: Year ${targetYr} · 13 Questions · 30 Marks · 45 Mins`;
                })()}
              </span>
              <button
                type="button"
                onClick={() => {
                  const targetYr = yearFilter ?? (yearChosen ? selectedYear : 5);
                  setActiveProceduralPaper(
                    generateAuthenticUasaPaper(targetYr, procSet.seed, procSet.code)
                  );
                }}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-6 py-3 text-sm font-extrabold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors"
              >
                <FileSpreadsheet aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>
                  {(() => {
                    const targetYr = yearFilter ?? (yearChosen ? selectedYear : 5);
                    return targetYr >= 4
                      ? isBm
                        ? 'Mula Kertas UASA 50 Markah'
                        : 'Start 50-Mark Paper'
                      : isBm
                        ? 'Mula Kertas Berstruktur'
                        : 'Start Structured Paper';
                  })()}
                </span>
              </button>
            </div>
          </section>

          {/* Active Mistake Clinic Queue */}
          <MistakeClinicPanel maxItems={6} />

          {/* Paper Cards */}
          <section className="space-y-4">
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
              {t.uasa.selectPaper}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {(yearFilter ? UASA_PAPERS.filter((p) => p.year === yearFilter) : UASA_PAPERS).map((p) => {
                const isTahap2 = p.year >= 4;
                return (
                  <article
                    key={p.id}
                    className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-md bg-[var(--brand-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--brand-strong)] tabular-nums">
                          {t.controls.yearPrefix} {p.year}
                        </span>
                        <span className="rounded-md bg-[var(--accent-amber-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--accent-amber)]">
                          {isTahap2 ? t.uasa.uasaSetTag : t.uasa.speedDrillTag}
                        </span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                        {pickText(p.title, lang)}
                      </h3>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {pickText(p.subtitle, lang)}
                      </p>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-secondary)] tabular-nums">
                        <span>
                          {p.durationMinutes} {t.curriculum.minutesUnit}
                        </span>
                        <span>
                          {p.questions.length} {t.uasa.questionsUnit} · {p.totalMarks}{' '}
                          {t.uasa.marksUnit}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => startPaper(p)}
                        className="min-h-[44px] w-full rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-sm font-bold text-[var(--bg-canvas)] hover:bg-[var(--brand-strong)] transition-colors"
                      >
                        {t.uasa.startExam}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Recent UASA Results */}
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              {t.uasa.recentResults}
            </h2>
            {progress.uasaResults.length === 0 ? (
              <p className="text-sm text-[var(--text-secondary)]">
                {isBm
                  ? 'Belum dicuba: tiada rekod peperiksaan UASA lagi'
                  : 'Not attempted yet: no UASA exam records yet'}
              </p>
            ) : (
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {progress.uasaResults.slice(0, 6).map((res, idx) => (
                  <div
                    key={`${res.paperId}-${idx}`}
                    className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-3 tabular-nums"
                  >
                    <div>
                      <div className="text-xs font-bold text-[var(--text-primary)]">
                        {t.controls.yearPrefix} {res.year}
                      </div>
                      <div className="text-xs text-[var(--text-secondary)]">
                        {res.score}/{res.totalMarks} ({res.percentage}%)
                        {res.mode && (
                          <span className="ml-1.5 rounded bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px] font-bold">
                            {res.mode === 'exam'
                              ? lang === 'bm'
                                ? 'Ujian'
                                : 'Exam'
                              : lang === 'bm'
                                ? 'Latihan'
                                : 'Practice'}
                          </span>
                        )}
                      </div>
                    </div>
                    <span className="rounded-lg bg-[var(--brand-soft)] px-2.5 py-1 font-display text-sm font-extrabold text-[var(--brand-strong)]">
                      {t.uasa.gradeLabel} {res.grade}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}

      {/* Active Assessment or Review */}
      {(phase === 'active' || phase === 'review') && (
        <div className="space-y-6">
          {/* Sticky Timer & Status Bar */}
          <div className="sticky top-[68px] z-30 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 px-4 py-3 shadow-sm backdrop-blur-md">
            <div>
              <h1 className="font-display text-lg font-bold text-[var(--text-primary)]">
                {pickText(paper.title, lang)}
              </h1>
              <p className="text-xs text-[var(--text-secondary)] tabular-nums">
                {answeredCount}/{paper.questions.length} {t.uasa.answeredProgress} ·{' '}
                {paper.totalMarks} {t.uasa.marksUnit}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {phase === 'active' ? (
                <>
                  <div className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--bg-subtle)] px-3 py-1.5 text-sm font-bold text-[var(--text-primary)] tabular-nums">
                    <Clock className="h-4 w-4 text-[var(--brand-primary)]" />
                    {formatCountdown(secondsLeft)}
                    {paused && (
                      <span className="ml-1 text-xs text-[var(--accent-amber)]">
                        ({t.uasa.pausedBadge})
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setPaused((p) => !p)}
                    className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
                  >
                    {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                    {paused ? t.uasa.resumeTimer : t.uasa.pauseTimer}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmSubmitOpen(true)}
                    className="min-h-[44px] rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-xs font-bold text-[var(--bg-canvas)] hover:bg-[var(--brand-strong)]"
                  >
                    {t.uasa.submitExam}
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => startPaper(paper)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-xs font-bold text-[var(--bg-canvas)] hover:bg-[var(--brand-strong)]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    {t.uasa.retakeExam}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      timerArmedRef.current = false;
                      setUnsavedZeroNotice(false);
                      setPhase('select');
                    }}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-bold text-[var(--text-primary)]"
                  >
                    {t.uasa.selectPaper}
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Review Summary Card */}
          {phase === 'review' && unsavedZeroNotice && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] p-4 text-sm font-bold text-[var(--text-primary)]"
            >
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-amber)]" />
              <span>
                {isBm
                  ? 'Anda belum menjawab sebarang soalan. Rekod tidak disimpan sebagai Gred E.'
                  : 'No questions were answered yet. Nothing was saved as Grade E.'}
              </span>
            </div>
          )}

          {phase === 'review' && lastResult && (
            <section className="rounded-2xl border border-[var(--brand-primary)] bg-[var(--brand-soft)] p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--brand-strong)]">
                    <Award className="h-4 w-4" />
                    {t.uasa.reviewAnswers}
                  </div>
                  <h2 className="font-display text-2xl font-extrabold text-[var(--text-primary)] tabular-nums">
                    {lastResult.score} / {lastResult.totalMarks} {t.uasa.marksUnit} (
                    {lastResult.percentage}%)
                  </h2>
                  <p className="text-xs font-semibold text-[var(--text-secondary)] tabular-nums">
                    {lang === 'bm' ? 'Mod' : 'Mode'}:{' '}
                    {lastResult.mode === 'practice'
                      ? lang === 'bm'
                        ? 'Latihan'
                        : 'Practice'
                      : lang === 'bm'
                        ? 'Ujian Sebenar'
                        : 'Real Exam'}
                    {typeof lastResult.methodMarksEarned === 'number' &&
                      typeof lastResult.answerMarksEarned === 'number' && (
                        <>
                          {' '}
                          · {lang === 'bm' ? 'Markah Kaedah (M)' : 'Method Marks (M)'}:{' '}
                          {lastResult.methodMarksEarned} ·{' '}
                          {lang === 'bm' ? 'Markah Jawapan (A)' : 'Answer Marks (A)'}:{' '}
                          {lastResult.answerMarksEarned}
                        </>
                      )}
                  </p>
                </div>
                <div className="rounded-2xl bg-[var(--bg-surface)] px-5 py-3 text-center border border-[var(--border-subtle)]">
                  <div className="text-xs font-bold text-[var(--text-secondary)]">
                    {t.uasa.gradeLabel}
                  </div>
                  <div className="font-display text-3xl font-extrabold text-[var(--brand-strong)]">
                    {lastResult.grade}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* KBAT Highlighter bar for curated Practice/Review */}
          {(uasaMode === 'practice' || phase === 'review') && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
              <button
                type="button"
                aria-pressed={kbatHighlightOn}
                onClick={() => setKbatHighlightOn((v) => !v)}
                className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors ${
                  kbatHighlightOn
                    ? 'border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)]'
                }`}
              >
                <Highlighter aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>
                  {isBm ? 'Penyerlah Kata Kunci KBAT' : 'KBAT Keyword Highlighter'}
                </span>
              </button>
              {kbatHighlightOn && <KbatLegend lang={lang} />}
            </div>
          )}

          {phase === 'review' && <MistakeClinicPanel maxItems={6} />}

          {/* Section A */}
          <section className="space-y-4">
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
              {t.uasa.sectionA}
            </h2>
            <div className="space-y-4">
              {sectionAQuestions.map((q) => renderQuestionCard(q, phase === 'review'))}
            </div>
          </section>

          {/* Section B */}
          <section className="space-y-4">
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
              {t.uasa.sectionB}
            </h2>
            <div className="space-y-4">
              {sectionBQuestions.map((q) => renderQuestionCard(q, phase === 'review'))}
            </div>
          </section>
        </div>
      )}

      {/* Accessible Submit Confirmation Dialog */}
      {confirmSubmitOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setConfirmSubmitOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="uasa-submit-confirm-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-xl space-y-4"
          >
            <h2
              id="uasa-submit-confirm-title"
              className="font-display text-xl font-extrabold text-[var(--text-primary)]"
            >
              {lang === 'bm' ? 'Sahkan Penghantaran Kertas?' : 'Confirm Paper Submission?'}
            </h2>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-2 text-sm tabular-nums">
              <div className="flex items-center justify-between font-bold text-[var(--text-primary)]">
                <span>{lang === 'bm' ? 'Dijawab' : 'Answered'}</span>
                <span>
                  {answeredCount} / {paper.questions.length}
                </span>
              </div>
              <div
                className={`flex items-center justify-between font-bold ${
                  unansweredCount > 0 ? 'text-[var(--danger)]' : 'text-[var(--brand-strong)]'
                }`}
              >
                <span>{lang === 'bm' ? 'Belum dijawab' : 'Unanswered'}</span>
                <span>{unansweredCount}</span>
              </div>
            </div>

            {unansweredCount > 0 && (
              <div className="flex items-start gap-2.5 rounded-xl border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] p-3 text-xs font-semibold text-[var(--text-primary)]">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-amber)]" />
                <span>
                  {lang === 'bm'
                    ? `Masih ada ${unansweredCount} soalan belum dijawab. Pastikan kamu menyemak semua soalan sebelum menghantar.`
                    : `You still have ${unansweredCount} unanswered question(s). Review all items before submitting.`}
                </span>
              </div>
            )}

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setConfirmSubmitOpen(false)}
                className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
              >
                {lang === 'bm' ? 'Kembali Semak' : 'Go Back & Review'}
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                className="min-h-[44px] rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-sm font-bold text-[var(--bg-canvas)] hover:bg-[var(--brand-strong)]"
              >
                {lang === 'bm' ? 'Ya, Hantar Sekarang' : 'Yes, Submit Now'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
