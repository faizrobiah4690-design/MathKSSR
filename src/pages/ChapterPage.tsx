import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Compass,
  Eye,
  EyeOff,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  Shuffle,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { BrollPlayer } from '../components/BrollPlayer';
import { ChapterVisualGuide, TipVisualBadge } from '../components/ChapterVisualGuide';
import { LazimTable, MathExpr } from '../components/MathExpr';
import { InteractiveLabHost } from '../components/labs/LabRegistry';
import { useApp } from '../context/AppContext';
import { getChapterById } from '../data/curriculum';
import { STRAND_MEDIA } from '../data/mediaAssets';
import { pickText } from '../i18n/ui';
import type { Flashcard, TpLevel, WorkedExample } from '../types/math';

type ChapterTab = 'notes' | 'examples' | 'tips' | 'flashcards' | 'quiz';

function WorkedExampleCard({ example }: { example: WorkedExample }) {
  const { lang, t } = useApp();
  const [visibleSteps, setVisibleSteps] = useState(1);
  const totalSteps = example.steps.length;
  const allShown = visibleSteps >= totalSteps;

  return (
    <article className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
          {pickText(example.title, lang)}
        </h3>
        {example.tpLevel && (
          <span className="rounded-md bg-[var(--accent-amber-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--accent-amber)] tabular-nums">
            {t.quiz.tpBadgePrefix} {example.tpLevel}
          </span>
        )}
      </div>

      <div className="rounded-xl bg-[var(--bg-subtle)] p-4 space-y-2">
        <p className="text-sm leading-relaxed text-[var(--text-primary)]">
          <MathExpr expr={pickText(example.problem, lang)} />
        </p>
        {example.problemMath && <MathExpr expr={example.problemMath} block />}
      </div>

      {/* Revealed Steps */}
      <div className="space-y-3">
        {example.steps.slice(0, visibleSteps).map((step, idx) => (
          <div
            key={idx}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 space-y-2"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[var(--brand-strong)] tabular-nums">
                {t.examples.stepLabel} {idx + 1}: <MathExpr expr={pickText(step.title, lang)} />
              </span>
              {step.markHint && (
                <span className="rounded-md bg-[var(--brand-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--brand-strong)]">
                  <MathExpr expr={pickText(step.markHint, lang)} />
                </span>
              )}
            </div>
            {step.math && <MathExpr expr={step.math} block size="md" />}
            <p className="text-sm text-[var(--text-secondary)]">
              <MathExpr expr={pickText(step.explanation, lang)} />
            </p>
          </div>
        ))}
      </div>

      {allShown && (
        <div className="rounded-xl border border-[var(--brand-primary)] bg-[var(--brand-soft)] p-4 space-y-1.5">
          <div className="text-xs font-bold text-[var(--brand-strong)]">
            {t.examples.finalAnswerLabel}
          </div>
          <p className="text-sm font-bold text-[var(--text-primary)]">
            <MathExpr expr={pickText(example.finalAnswer, lang)} />
          </p>
          {example.finalMath && <MathExpr expr={example.finalMath} size="lg" />}
        </div>
      )}

      {/* Step Reveal Controls */}
      <div className="flex flex-wrap gap-2">
        {!allShown && (
          <button
            type="button"
            onClick={() => setVisibleSteps((s) => Math.min(totalSteps, s + 1))}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-xs font-bold text-[var(--bg-canvas)] hover:bg-[var(--brand-strong)] transition-colors"
          >
            <Eye className="h-3.5 w-3.5" />
            {t.examples.revealNextStep}
          </button>
        )}
        {!allShown && totalSteps > 1 && (
          <button
            type="button"
            onClick={() => setVisibleSteps(totalSteps)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-2 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
          >
            {t.examples.revealAllSteps}
          </button>
        )}
        {visibleSteps > 1 && (
          <button
            type="button"
            onClick={() => setVisibleSteps(1)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <EyeOff className="h-3.5 w-3.5" />
            {t.examples.hideSteps}
          </button>
        )}
      </div>
    </article>
  );
}

function FlashcardsPanel({ cards }: { cards: Flashcard[] }) {
  const { lang, progress, toggleFlashcardMastered, t } = useApp();
  const [deck, setDeck] = useState<Flashcard[]>(cards);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    setDeck(cards);
    setIndex(0);
    setFlipped(false);
  }, [cards]);

  const current = deck[index];
  if (!current) return null;

  const isMastered = progress.masteredFlashcards.includes(current.id);
  const masteredInDeck = deck.filter((c) => progress.masteredFlashcards.includes(c.id)).length;

  const shuffleDeck = () => {
    const copy = [...deck];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    setDeck(copy);
    setIndex(0);
    setFlipped(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm font-semibold text-[var(--text-secondary)] tabular-nums">
          {t.flashcards.cardOf} {index + 1} / {deck.length} ·{' '}
          <span className="text-[var(--brand-strong)]">
            {masteredInDeck}/{deck.length} {t.flashcards.masteredCount}
          </span>
        </div>
        <button
          type="button"
          onClick={shuffleDeck}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
        >
          <Shuffle className="h-3.5 w-3.5" />
          {t.flashcards.shuffle}
        </button>
      </div>

      {/* Progress bar */}
      <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
        <div
          className="h-full rounded-full bg-[var(--brand-primary)] transition-all"
          style={{ width: `${Math.round((masteredInDeck / Math.max(1, deck.length)) * 100)}%` }}
        />
      </div>

      {/* Flip Card */}
      <div className="mx-auto max-w-xl" style={{ perspective: '1000px' }}>
        <div
          role="button"
          tabIndex={0}
          aria-pressed={flipped}
          onClick={() => setFlipped((f) => !f)}
          onKeyDown={(e) => {
            if (e.key === ' ' || e.key === 'Enter') {
              e.preventDefault();
              setFlipped((f) => !f);
            }
          }}
          className="relative min-h-[240px] w-full cursor-pointer rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-sm transition-transform duration-300 flex flex-col items-center justify-center text-center"
        >
          <span className="mb-3 rounded-md bg-[var(--bg-subtle)] px-2.5 py-0.5 text-xs font-bold text-[var(--text-secondary)]">
            {flipped ? t.flashcards.backLabel : t.flashcards.frontLabel}
          </span>

          {!flipped ? (
            <div className="space-y-3">
              <p className="font-display text-xl font-bold text-[var(--text-primary)]">
                <MathExpr expr={pickText(current.front, lang)} />
              </p>
              {current.frontMath && <MathExpr expr={current.frontMath} size="lg" />}
              {current.hint && (
                <p className="text-xs text-[var(--text-secondary)]">
                  {t.flashcards.hintLabel}: <MathExpr expr={pickText(current.hint, lang)} />
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-base font-semibold leading-relaxed text-[var(--brand-strong)]">
                <MathExpr expr={pickText(current.back, lang)} />
              </p>
              {current.backMath && <MathExpr expr={current.backMath} size="lg" />}
            </div>
          )}

          <span className="mt-5 text-xs text-[var(--text-secondary)]">
            {t.flashcards.tapToFlip}
          </span>
        </div>
      </div>

      {/* Navigation & Mastery buttons */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => {
            setIndex((i) => (i - 1 + deck.length) % deck.length);
            setFlipped(false);
          }}
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
        >
          {t.controls.previous}
        </button>

        <button
          type="button"
          onClick={() => toggleFlashcardMastered(current.id, !isMastered)}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
            isMastered
              ? 'bg-[var(--brand-soft)] text-[var(--brand-strong)] border border-[var(--brand-primary)]'
              : 'bg-[var(--brand-primary)] text-[var(--bg-canvas)] hover:bg-[var(--brand-strong)]'
          }`}
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          {isMastered ? t.flashcards.masteredDone : t.flashcards.iKnowThis}
        </button>

        <button
          type="button"
          onClick={() => {
            setIndex((i) => (i + 1) % deck.length);
            setFlipped(false);
          }}
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
        >
          {t.controls.next}
        </button>
      </div>
    </div>
  );
}

export function ChapterPage({ chapterId }: { chapterId: string }) {
  const { lang, progress, markNoteCompleted, recordQuizResult, t } = useApp();
  const chapter = getChapterById(chapterId);
  const [activeTab, setActiveTab] = useState<ChapterTab>('notes');

  // Quiz state (unlimited attempts, no lives limit)
  const [qIdx, setQIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [highestTpHit, setHighestTpHit] = useState<TpLevel>(1);
  const [quizFinished, setQuizFinished] = useState(false);
  const [lastXpEarned, setLastXpEarned] = useState(0);
  const [showVisualGuide, setShowVisualGuide] = useState(false);

  useEffect(() => {
    setActiveTab('notes');
    setQIdx(0);
    setSelectedOpt(null);
    setChecked(false);
    setCorrectCount(0);
    setHighestTpHit(1);
    setQuizFinished(false);
    setLastXpEarned(0);
    setShowVisualGuide(false);
  }, [chapterId]);

  if (!chapter) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center space-y-4">
        <p className="text-base font-semibold text-[var(--text-primary)]">
          {t.curriculum.noResults}
        </p>
        <a
          href="#/curriculum"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-sm font-bold text-[var(--bg-canvas)]"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.curriculum.backToCurriculum}
        </a>
      </div>
    );
  }

  const noteCompleted = progress.completedNotes.includes(chapter.id);
  const mediaBundle = STRAND_MEDIA[chapter.strandId];
  const currentQuestion = chapter.quiz[qIdx];

  const handleCheckAnswer = () => {
    if (selectedOpt === null || !currentQuestion || checked) return;
    const isCorrect = selectedOpt === currentQuestion.correctIndex;
    setChecked(true);
    if (isCorrect) {
      setCorrectCount((c) => c + 1);
      setHighestTpHit((tp) =>
        currentQuestion.tpLevel > tp ? currentQuestion.tpLevel : tp
      );
    }
  };

  const handleNextOrFinish = () => {
    if (quizFinished) return;
    if (qIdx + 1 < chapter.quiz.length) {
      setQIdx((i) => i + 1);
      setSelectedOpt(null);
      setChecked(false);
    } else {
      const res = recordQuizResult({
        chapterId: chapter.id,
        score: correctCount,
        totalQuestions: chapter.quiz.length,
        highestTpAnsweredCorrectly: highestTpHit,
      });
      setLastXpEarned(res.xpEarned);
      setQuizFinished(true);
    }
  };

  const resetQuiz = () => {
    setQIdx(0);
    setSelectedOpt(null);
    setChecked(false);
    setCorrectCount(0);
    setHighestTpHit(1);
    setQuizFinished(false);
    setLastXpEarned(0);
  };

  const tabs: { id: ChapterTab; label: string }[] = [
    { id: 'notes', label: t.chapterTabs.notes },
    { id: 'examples', label: t.chapterTabs.examples },
    { id: 'tips', label: t.chapterTabs.tips },
    { id: 'flashcards', label: t.chapterTabs.flashcards },
    { id: 'quiz', label: t.chapterTabs.quiz },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]"
      >
        <a href="#/curriculum" className="hover:text-[var(--brand-strong)] hover:underline">
          {t.curriculum.backToCurriculum}
        </a>
        <ChevronRight className="h-3.5 w-3.5" />
        <span>
          {t.curriculum.breadcrumbYear} {chapter.year}
        </span>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-[var(--text-primary)]">
          {pickText(chapter.title, lang)}
        </span>
      </nav>

      {/* Chapter Header */}
      <header className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-[var(--brand-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--brand-strong)]">
                {t.controls.yearPrefix} {chapter.year} · {t.strands[chapter.strandId]}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-secondary)] tabular-nums">
                <Clock className="h-3.5 w-3.5" />
                {chapter.estimatedMinutes} {t.curriculum.minutesUnit}
              </span>
            </div>
            <h1 className="font-display text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
              <MathExpr expr={pickText(chapter.title, lang)} />
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">
              <MathExpr expr={pickText(chapter.subtitle, lang)} />
            </p>
            <p className="text-xs font-medium text-[var(--text-secondary)]">
              {chapter.dskpCode}
            </p>
          </div>

          <button
            type="button"
            onClick={() => markNoteCompleted(chapter.id)}
            disabled={noteCompleted}
            className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-colors ${
              noteCompleted
                ? 'border border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                : 'bg-[var(--brand-primary)] text-[var(--bg-canvas)] hover:bg-[var(--brand-strong)]'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            {noteCompleted ? t.notes.markedAsRead : t.notes.markAsRead}
          </button>
        </div>
      </header>

      {/* 5 Interactive Tabs */}
      <div
        role="tablist"
        aria-label={pickText(chapter.title, lang)}
        className="flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-3"
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
                active
                  ? 'bg-[var(--brand-primary)] text-[var(--bg-canvas)]'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: Visual Notes */}
      {activeTab === 'notes' && (
        <div className="space-y-8">
          {/* Official DSKP Objectives */}
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[var(--text-primary)]">
              <BookOpen className="h-5 w-5 text-[var(--brand-primary)]" />
              {t.curriculum.objectivesTitle}
            </h2>
            <ul className="mt-3 space-y-2">
              {chapter.learningObjectives.map((obj, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2.5 text-sm text-[var(--text-secondary)]"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]" />
                  <span>
                    <MathExpr expr={pickText(obj, lang)} />
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {/* Real-world Photo + B-roll Video */}
          {mediaBundle && <BrollPlayer media={mediaBundle} />}

          {/* Structured Note Blocks */}
          <div className="space-y-4">
            {chapter.notes.map((note) => (
              <article
                key={note.id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4"
              >
                <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                  <MathExpr expr={pickText(note.heading, lang)} />
                </h3>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  <MathExpr expr={pickText(note.body, lang)} />
                </p>

                {note.formula && (
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-[var(--brand-strong)]">
                      {t.notes.formulaLabel}
                    </div>
                    <MathExpr expr={note.formula} block />
                  </div>
                )}

                {note.lazim && (
                  <div className="space-y-1.5">
                    <div className="text-xs font-bold text-[var(--brand-strong)]">
                      {t.notes.lazimLabel}
                    </div>
                    <LazimTable
                      layout={note.lazim}
                      caption={
                        note.lazim.caption ? pickText(note.lazim.caption, lang) : undefined
                      }
                    />
                  </div>
                )}

                {note.table && (
                  <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)]">
                    <table className="w-full border-collapse text-left text-sm">
                      <thead className="bg-[var(--bg-subtle)] text-[var(--text-primary)]">
                        <tr>
                        {note.table.headers.map((h, i) => (
                          <th key={i} className="px-4 py-2.5 font-bold">
                            <MathExpr expr={pickText(h, lang)} />
                          </th>
                        ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-subtle)]">
                        {note.table.rows.map((row, rIdx) => (
                          <tr key={rIdx}>
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className="px-4 py-2 text-[var(--text-secondary)] tabular-nums"
                              >
                                <MathExpr expr={cell} size="sm" />
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {note.keyPoints && note.keyPoints.length > 0 && (
                  <div className="rounded-xl bg-[var(--bg-subtle)] p-4">
                    <div className="mb-2 text-xs font-bold text-[var(--text-primary)]">
                      {t.notes.keyPointsLabel}
                    </div>
                    <ul className="list-disc space-y-1 pl-5 text-sm text-[var(--text-secondary)]">
                      {note.keyPoints.map((kp, i) => (
                        <li key={i}>
                          <MathExpr expr={pickText(kp, lang)} />
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </article>
            ))}
          </div>

          {/* Embedded Live Interactive Lab */}
          <section className="rounded-2xl border border-[var(--brand-primary)] bg-[var(--bg-surface)] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[var(--text-primary)]">
                  <Compass className="h-5 w-5 text-[var(--brand-primary)]" />
                  {t.chapterTabs.liveLabTitle}
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  {t.chapterTabs.liveLabSubtitle}
                </p>
              </div>
              <a
                href={`#/labs/${chapter.labId}`}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-bold text-[var(--brand-strong)] hover:border-[var(--brand-primary)]"
              >
                {t.chapterTabs.openFullLab}
              </a>
            </div>
            <InteractiveLabHost
              labId={chapter.labId}
              lang={lang}
              initialPreset={chapter.year}
            />
          </section>
        </div>
      )}

      {/* TAB 2: Worked Steps */}
      {activeTab === 'examples' && (
        <div className="space-y-5">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setShowVisualGuide((v) => !v)}
              aria-expanded={showVisualGuide}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--brand-primary)] bg-[var(--brand-soft)] px-3.5 py-2 text-xs font-bold text-[var(--brand-strong)] hover:bg-[var(--bg-surface)] transition-colors"
            >
              {showVisualGuide ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              {showVisualGuide ? t.tips.visualGuideHideBtn : t.tips.visualGuideBtn}
            </button>
          </div>
          {showVisualGuide && (
            <ChapterVisualGuide strandId={chapter.strandId} year={chapter.year} lang={lang} compact />
          )}
          {chapter.workedExamples.length === 0 ? (
            <p className="text-sm text-[var(--text-secondary)]">{t.examples.noExamples}</p>
          ) : (
            chapter.workedExamples.map((ex) => (
              <WorkedExampleCard key={ex.id} example={ex} />
            ))
          )}
        </div>
      )}

      {/* TAB 3: Tips, Common Mistakes & KBAT */}
      {activeTab === 'tips' && (
        <div className="space-y-5">
          {/* 3-Step KBAT Strategy Banner */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-[var(--text-primary)]">
              <Sparkles className="h-4 w-4 text-[var(--accent-amber)]" />
              {t.tips.kbatFrameworkTitle}
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              {[t.tips.kbatStep1, t.tips.kbatStep2, t.tips.kbatStep3].map((step) => (
                <div
                  key={step}
                  className="rounded-xl bg-[var(--bg-subtle)] px-3.5 py-2.5 text-xs font-bold text-[var(--text-primary)]"
                >
                  {step}
                </div>
              ))}
            </div>
          </div>

          {/* Strand Visual Concept Map */}
          <ChapterVisualGuide strandId={chapter.strandId} year={chapter.year} lang={lang} />

          <div className="grid gap-4 md:grid-cols-3">
            {chapter.tips.map((tip) => {
              const isMistake = tip.kind === 'mistake';
              const isKbat = tip.kind === 'kbat';
              const badgeLabel = isMistake
                ? t.tips.mistakeBadge
                : isKbat
                  ? t.tips.kbatBadge
                  : t.tips.tipBadge;

              const borderCls = isMistake
                ? 'border-[var(--danger)]'
                : isKbat
                  ? 'border-[var(--accent-amber)]'
                  : 'border-[var(--brand-primary)]';

              const badgeCls = isMistake
                ? 'bg-[var(--danger-soft)] text-[var(--danger)]'
                : isKbat
                  ? 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                  : 'bg-[var(--brand-soft)] text-[var(--brand-strong)]';

              return (
                <article
                  key={tip.id}
                  className={`rounded-2xl border ${borderCls} bg-[var(--bg-surface)] p-5 space-y-3 flex flex-col justify-between`}
                >
                  <div className="space-y-2.5">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-0.5 text-xs font-bold ${badgeCls}`}
                    >
                      {isMistake ? (
                        <AlertTriangle className="h-3.5 w-3.5" />
                      ) : isKbat ? (
                        <Sparkles className="h-3.5 w-3.5" />
                      ) : (
                        <Lightbulb className="h-3.5 w-3.5" />
                      )}
                      {badgeLabel}
                    </span>
                    <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                      <MathExpr expr={pickText(tip.title, lang)} />
                    </h3>
                    <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                      <MathExpr expr={pickText(tip.content, lang)} />
                    </p>
                  </div>
                  <div className="space-y-2.5">
                    <TipVisualBadge kind={tip.kind} strandId={chapter.strandId} lang={lang} />
                    {tip.example && <MathExpr expr={tip.example} block size="sm" />}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: Flashcards */}
      {activeTab === 'flashcards' && <FlashcardsPanel cards={chapter.flashcards} />}

      {/* TAB 5: Practice Quiz */}
      {activeTab === 'quiz' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <HelpCircle className="h-4 w-4 text-[var(--brand-primary)]" />
              {t.quiz.unlimitedNotice}
            </span>
            <button
              type="button"
              onClick={() => setShowVisualGuide((v) => !v)}
              aria-expanded={showVisualGuide}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--brand-primary)] bg-[var(--brand-soft)] px-3 py-1.5 text-xs font-bold text-[var(--brand-strong)] hover:bg-[var(--bg-surface)] transition-colors"
            >
              {showVisualGuide ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              {showVisualGuide ? t.tips.visualGuideHideBtn : t.tips.visualGuideBtn}
            </button>
          </div>

          {showVisualGuide && (
            <ChapterVisualGuide strandId={chapter.strandId} year={chapter.year} lang={lang} compact />
          )}

          {quizFinished ? (
            <section className="mx-auto max-w-2xl rounded-2xl border border-[var(--brand-primary)] bg-[var(--bg-surface)] p-6 text-center space-y-4">
              <h2 className="font-display text-2xl font-extrabold text-[var(--text-primary)]">
                {t.quiz.scoreSummaryTitle}
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-[var(--bg-subtle)] p-4">
                  <div className="text-xs font-bold text-[var(--text-secondary)]">
                    {t.quiz.scoreLabel}
                  </div>
                  <div className="mt-1 font-display text-3xl font-extrabold text-[var(--brand-strong)] tabular-nums">
                    {correctCount} / {chapter.quiz.length}
                  </div>
                </div>
                <div className="rounded-xl bg-[var(--accent-amber-soft)] p-4">
                  <div className="text-xs font-bold text-[var(--accent-amber)]">
                    {t.quiz.earnedXp}
                  </div>
                  <div className="mt-1 font-display text-3xl font-extrabold text-[var(--accent-amber)] tabular-nums">
                    +{lastXpEarned} XP
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={resetQuiz}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 py-2.5 text-sm font-bold text-[var(--bg-canvas)] hover:bg-[var(--brand-strong)]"
              >
                <RotateCcw className="h-4 w-4" />
                {t.quiz.retryQuiz}
              </button>
            </section>
          ) : (
            currentQuestion && (
              <section className="mx-auto max-w-3xl rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[var(--text-secondary)] tabular-nums">
                    {t.quiz.questionLabel} {qIdx + 1} / {chapter.quiz.length}
                  </span>
                  <span className="rounded-md bg-[var(--accent-amber-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--accent-amber)] tabular-nums">
                    {t.quiz.tpBadgePrefix} {currentQuestion.tpLevel}
                  </span>
                </div>

                <div className="space-y-3">
                  <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                    <MathExpr expr={pickText(currentQuestion.prompt, lang)} />
                  </h2>
                  {currentQuestion.promptMath && (
                    <MathExpr expr={currentQuestion.promptMath} block size="lg" />
                  )}
                </div>

                {/* Options */}
                <div className="space-y-2.5">
                  {currentQuestion.options.map((opt, idx) => {
                    const isSelected = selectedOpt === idx;
                    const isCorrect = idx === currentQuestion.correctIndex;

                    let cardCls =
                      'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--brand-primary)]';
                    if (checked) {
                      if (isCorrect) {
                        cardCls =
                          'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--text-primary)]';
                      } else if (isSelected) {
                        cardCls =
                          'border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--text-primary)]';
                      }
                    } else if (isSelected) {
                      cardCls =
                        'border-[var(--brand-primary)] bg-[var(--brand-soft)]';
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={checked}
                        onClick={() => setSelectedOpt(idx)}
                        className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors ${cardCls}`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[var(--bg-surface)] text-xs font-bold text-[var(--text-primary)] border border-[var(--border-subtle)]">
                            {String.fromCharCode(65 + idx)}
                          </span>
                          <span className="text-[var(--text-primary)]">
                            <MathExpr expr={pickText(opt, lang)} />
                            {currentQuestion.optionMaths?.[idx] && (
                              <span className="ml-2">
                                <MathExpr expr={currentQuestion.optionMaths[idx]!} />
                              </span>
                            )}
                          </span>
                        </div>
                        {checked && isCorrect && (
                          <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--brand-strong)]" />
                        )}
                        {checked && !isCorrect && isSelected && (
                          <XCircle className="h-5 w-5 shrink-0 text-[var(--danger)]" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Feedback & Why this is right */}
                {checked && (
                  <div
                    className={`rounded-xl border p-4 space-y-2.5 ${
                      selectedOpt === currentQuestion.correctIndex
                        ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]'
                        : 'border-[var(--danger)] bg-[var(--danger-soft)]'
                    }`}
                  >
                    <p className="text-sm font-bold text-[var(--text-primary)]">
                      {selectedOpt === currentQuestion.correctIndex
                        ? t.quiz.correctFeedback
                        : t.quiz.incorrectFeedback}
                    </p>
                    <div>
                      <div className="text-xs font-bold text-[var(--text-primary)]">
                        {t.quiz.whyRightLabel}
                      </div>
                      <p className="mt-1 text-sm text-[var(--text-primary)]">
                        <MathExpr expr={pickText(currentQuestion.explanation, lang)} />
                      </p>
                    </div>
                    {currentQuestion.steps && currentQuestion.steps.length > 0 && (
                      <div className="pt-1">
                        <div className="text-xs font-bold text-[var(--text-primary)]">
                          {t.quiz.stepsLabel}
                        </div>
                        <ol className="mt-1 list-decimal space-y-1 pl-5 text-xs text-[var(--text-primary)]">
                          {currentQuestion.steps.map((st, sIdx) => (
                            <li key={sIdx}>
                              <MathExpr expr={pickText(st, lang)} />
                            </li>
                          ))}
                        </ol>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-end gap-3">
                  {!checked ? (
                    <button
                      type="button"
                      disabled={selectedOpt === null}
                      onClick={handleCheckAnswer}
                      className="rounded-xl bg-[var(--brand-primary)] px-5 py-2.5 text-sm font-bold text-[var(--bg-canvas)] disabled:opacity-40 hover:bg-[var(--brand-strong)]"
                    >
                      {t.quiz.submitAnswer}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleNextOrFinish}
                      className="rounded-xl bg-[var(--brand-primary)] px-5 py-2.5 text-sm font-bold text-[var(--bg-canvas)] hover:bg-[var(--brand-strong)]"
                    >
                      {qIdx + 1 < chapter.quiz.length
                        ? t.quiz.nextQuestion
                        : t.quiz.finishQuiz}
                    </button>
                  )}
                </div>
              </section>
            )
          )}
        </div>
      )}
    </div>
  );
}
