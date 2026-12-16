import {
  Award,
  CheckCircle2,
  Clock,
  Pause,
  Play,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MathExpr } from '../components/MathExpr';
import { useApp } from '../context/AppContext';
import { UASA_MEDIA } from '../data/mediaAssets';
import { UASA_PAPERS } from '../data/uasaExams';
import { pickText } from '../i18n/ui';
import type { UasaPaper, UasaQuestion, UasaResultRecord } from '../types/math';

type ExamPhase = 'select' | 'active' | 'review';

function formatCountdown(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function UasaPage() {
  const { lang, progress, recordUasaResult, t } = useApp();
  const [selectedPaperId, setSelectedPaperId] = useState<string>(UASA_PAPERS[3]?.id ?? UASA_PAPERS[0].id);
  const [phase, setPhase] = useState<ExamPhase>('select');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [paused, setPaused] = useState(false);
  const [lastResult, setLastResult] = useState<UasaResultRecord | null>(null);
  const submittedRef = useRef(false);

  const paper: UasaPaper = useMemo(
    () => UASA_PAPERS.find((p) => p.id === selectedPaperId) ?? UASA_PAPERS[0],
    [selectedPaperId]
  );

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

  const startPaper = (targetPaper: UasaPaper) => {
    submittedRef.current = false;
    setSelectedPaperId(targetPaper.id);
    setAnswers({});
    setSecondsLeft(targetPaper.durationMinutes * 60);
    setPaused(false);
    setLastResult(null);
    setPhase('active');
  };

  const handleSubmit = useCallback(() => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    let earnedMarks = 0;
    for (const q of paper.questions) {
      if (answers[q.id] === q.correctIndex) {
        earnedMarks += q.marks;
      }
    }
    const result = recordUasaResult({
      paperId: paper.id,
      year: paper.year,
      score: earnedMarks,
      totalMarks: paper.totalMarks,
    });
    setLastResult(result);
    setPhase('review');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [answers, paper, recordUasaResult]);

  useEffect(() => {
    if (phase === 'active' && secondsLeft === 0) {
      handleSubmit();
    }
  }, [phase, secondsLeft, handleSubmit]);

  const sectionAQuestions = paper.questions.filter((q) => q.section === 'A');
  const sectionBQuestions = paper.questions.filter((q) => q.section === 'B');
  const answeredCount = Object.keys(answers).length;

  const renderQuestionCard = (q: UasaQuestion, reviewMode: boolean) => {
    const picked = answers[q.id];
    const isCorrect = picked === q.correctIndex;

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
          <p className="text-sm font-semibold leading-relaxed text-[var(--text-primary)] sm:text-base">
            <MathExpr expr={pickText(q.prompt, lang)} />
          </p>
          {q.promptMath && <MathExpr expr={q.promptMath} block />}
        </div>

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
                className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-sm transition-colors ${cls}`}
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
                  isCorrect ? 'text-[var(--brand-strong)]' : 'text-[var(--danger)]'
                }`}
              >
                {isCorrect ? `${q.marks}/${q.marks}` : `0/${q.marks}`} {t.uasa.marksUnit}
                {picked === undefined ? ` · ${t.uasa.notAnswered}` : ''}
              </span>
            </div>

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

          {/* 6 Paper Cards */}
          <section className="space-y-4">
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
              {t.uasa.selectPaper}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {UASA_PAPERS.map((p) => {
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
                        className="w-full rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-sm font-bold text-[var(--bg-canvas)] hover:bg-[var(--brand-strong)] transition-colors"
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
              <p className="text-sm text-[var(--text-secondary)]">{t.uasa.noResultsYet}</p>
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
                    className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
                  >
                    {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                    {paused ? t.uasa.resumeTimer : t.uasa.pauseTimer}
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmit}
                    className="rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-xs font-bold text-[var(--bg-canvas)] hover:bg-[var(--brand-strong)]"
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
                    onClick={() => setPhase('select')}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-bold text-[var(--text-primary)]"
                  >
                    {t.uasa.selectPaper}
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Review Summary Card */}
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
    </div>
  );
}
