import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Compass,
  Eye,
  EyeOff,
  HelpCircle,
  Lightbulb,
  Loader2,
  PlayCircle,
  RotateCcw,
  Shuffle,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { BrollPlayer } from '../components/BrollPlayer';
import { ChapterVisualGuide, TipVisualBadge } from '../components/ChapterVisualGuide';
import { GameVisualBoard } from '../components/game/GameVisualBoard';
import { LazimTable, MathExpr } from '../components/MathExpr';
import { NoteInfographic } from '../components/NoteInfographic';
import { SpeakButton } from '../components/SpeakButton';
import { YouTubeLessonPlayer } from '../components/YouTubeLessonPlayer';
import { InteractiveLabHost } from '../components/labs/LabRegistry';
import { useApp } from '../context/AppContext';
import {
  CHAPTER_SUMMARIES_BY_YEAR,
  getCachedChapterById,
  getChapterSummaryById,
  loadChapterById,
} from '../data/curriculumMeta';
import { STRAND_MEDIA } from '../data/mediaAssets';
import { getCachedYearNoteVisuals, loadChapterNoteVisuals } from '../data/noteVisuals';
import { getSkillForChapterId, getSkillForStrand } from '../data/skillGraph';
import { getCachedChapterVideos, loadChapterVideos } from '../data/videos';
import { pickText } from '../i18n/ui';
import { balanceMcqQuestions, createSessionSeed } from '../utils/answerShuffle';
import type {
  ChapterData,
  ChapterVideoBundle,
  Flashcard,
  NoteInfographicEntry,
  TpLevel,
  WorkedExample,
} from '../types/math';

type ChapterTab = 'notes' | 'videos' | 'examples' | 'tips' | 'flashcards' | 'quiz';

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
  const [flippedIds, setFlippedIds] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    setDeck(cards);
    setIndex(0);
    setFlipped(false);
    setFlippedIds(new Set());
  }, [cards]);

  const current = deck[index];
  if (!current) return null;

  const isMastered = progress.masteredFlashcards.includes(current.id);
  const hasFlippedCurrent = flippedIds.has(current.id);
  const masteredInDeck = deck.filter((c) => progress.masteredFlashcards.includes(c.id)).length;

  const handleFlip = () => {
    setFlipped((prev) => {
      const next = !prev;
      if (next) {
        setFlippedIds((old) => {
          if (old.has(current.id)) return old;
          const copy = new Set(old);
          copy.add(current.id);
          return copy;
        });
      }
      return next;
    });
  };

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
          className="h-full rounded-full bg-[var(--brand-primary)] transition-[width]"
          style={{ width: `${Math.round((masteredInDeck / Math.max(1, deck.length)) * 100)}%` }}
        />
      </div>

      {/* Flip Card */}
      <div className="mx-auto max-w-xl" style={{ perspective: '1000px' }}>
        <div
          role="button"
          tabIndex={0}
          aria-pressed={flipped}
          onClick={handleFlip}
          onKeyDown={(e) => {
            if (e.key === ' ' || e.key === 'Enter') {
              e.preventDefault();
              handleFlip();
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
          disabled={!isMastered && !hasFlippedCurrent}
          onClick={() => toggleFlashcardMastered(current.id, !isMastered)}
          className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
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
          className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
        >
          {t.controls.next}
        </button>
      </div>

      {!isMastered && !hasFlippedCurrent && (
        <p className="text-center text-xs font-medium text-[var(--text-secondary)]">
          {lang === 'bm'
            ? 'Balikkan kad dahulu untuk semak ingatan'
            : 'Flip the card first to test recall'}
        </p>
      )}
    </div>
  );
}

export function ChapterPage({ chapterId }: { chapterId: string }) {
  const { lang, progress, markNoteCompleted, recordQuizResult, recordSkillAttempt, t } = useApp();
  const summary = getChapterSummaryById(chapterId);
  const [loadedChapter, setLoadedChapter] = useState<ChapterData | undefined>(() =>
    getCachedChapterById(chapterId)
  );
  const [loadError, setLoadError] = useState(false);
  const [reloadToken, setReloadToken] = useState(0);
  const chapter =
    loadedChapter?.id === chapterId ? loadedChapter : getCachedChapterById(chapterId);
  // Per-session balanced answer shuffle for the chapter quiz (optionMaths
  // move together with their option so rendering stays correct).
  const quizSeed = useMemo(() => createSessionSeed(`chapter:${chapterId}`), [chapterId]);
  const shuffledQuiz = useMemo(() => {
    if (!chapter) return [];
    const paired = chapter.quiz.map((q) => ({
      ...q,
      options: q.options.map((option, index) => ({ option, math: q.optionMaths?.[index] })),
    }));
    return balanceMcqQuestions(paired, quizSeed).map((q) => ({
      ...q,
      options: q.options.map((entry) => entry.option),
      optionMaths: q.options.map((entry) => entry.math),
    }));
  }, [chapter, quizSeed]);
  const [activeTab, setActiveTab] = useState<ChapterTab>('notes');
  const tabBarRef = useRef<HTMLDivElement | null>(null);

  // Anti-gaming Quick Recall Check state for Notes Completion (2-3 questions)
  const [recallOpen, setRecallOpen] = useState(false);
  const [recallStep, setRecallStep] = useState(0);
  const [recallSelected, setRecallSelected] = useState<number | null>(null);
  const [recallFeedback, setRecallFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [recallCompletedAll, setRecallCompletedAll] = useState(false);

  // Quiz state (unlimited attempts, retry-with-hint)
  const [qIdx, setQIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [wrongTriedOnCurrent, setWrongTriedOnCurrent] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [highestTpHit, setHighestTpHit] = useState<TpLevel>(1);
  const [quizFinished, setQuizFinished] = useState(false);
  const [lastXpEarned, setLastXpEarned] = useState(0);
  const [showVisualGuide, setShowVisualGuide] = useState<boolean>(() =>
    summary ? summary.year <= 3 : false
  );
  const [chapterVideos, setChapterVideos] = useState<ChapterVideoBundle | undefined>(() =>
    getCachedChapterVideos(chapterId)
  );
  const [videosLoading, setVideosLoading] = useState<boolean>(
    () => !getCachedChapterVideos(chapterId)
  );
  const [openNoteVideos, setOpenNoteVideos] = useState<Record<string, boolean>>({});
  const [chapterNoteVisuals, setChapterNoteVisuals] = useState<Record<string, NoteInfographicEntry>>(
    () => {
      const cachedMap = getCachedYearNoteVisuals(chapterId);
      if (!cachedMap) return {};
      const prefix = `${chapterId}-`;
      const slice: Record<string, NoteInfographicEntry> = {};
      for (const [k, v] of Object.entries(cachedMap)) {
        if (k.startsWith(prefix)) slice[k] = v;
      }
      return slice;
    }
  );

  useEffect(() => {
    const cachedMap = getCachedYearNoteVisuals(chapterId);
    if (cachedMap) {
      const prefix = `${chapterId}-`;
      const slice: Record<string, NoteInfographicEntry> = {};
      for (const [k, v] of Object.entries(cachedMap)) {
        if (k.startsWith(prefix)) slice[k] = v;
      }
      setChapterNoteVisuals(slice);
      return;
    }

    let cancelled = false;
    setChapterNoteVisuals({});
    void loadChapterNoteVisuals(chapterId)
      .then((slice) => {
        if (cancelled) return;
        setChapterNoteVisuals(slice);
      })
      .catch(() => {
        if (cancelled) return;
        setChapterNoteVisuals({});
      });

    return () => {
      cancelled = true;
    };
  }, [chapterId]);

  useEffect(() => {
    setOpenNoteVideos({});
    const cachedVid = getCachedChapterVideos(chapterId);
    if (cachedVid) {
      setChapterVideos(cachedVid);
      setVideosLoading(false);
      return;
    }

    let cancelled = false;
    setChapterVideos(undefined);
    setVideosLoading(true);
    void loadChapterVideos(chapterId)
      .then((bundle) => {
        if (cancelled) return;
        setChapterVideos(bundle);
        setVideosLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setChapterVideos(undefined);
        setVideosLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [chapterId]);

  useEffect(() => {
    const chSummary = getChapterSummaryById(chapterId);
    setActiveTab('notes');
    setRecallOpen(false);
    setRecallStep(0);
    setRecallSelected(null);
    setRecallFeedback('idle');
    setRecallCompletedAll(false);
    setQIdx(0);
    setSelectedOpt(null);
    setWrongTriedOnCurrent([]);
    setChecked(false);
    setCorrectCount(0);
    setHighestTpHit(1);
    setQuizFinished(false);
    setLastXpEarned(0);
    setShowVisualGuide(chSummary ? chSummary.year <= 3 : false);

    const cached = getCachedChapterById(chapterId);
    if (cached) {
      setLoadedChapter(cached);
      setLoadError(false);
      return;
    }

    if (!chSummary) {
      setLoadedChapter(undefined);
      setLoadError(false);
      return;
    }

    let cancelled = false;
    setLoadedChapter(undefined);
    setLoadError(false);

    void loadChapterById(chapterId)
      .then((loaded) => {
        if (cancelled) return;
        if (loaded) {
          setLoadedChapter(loaded);
        } else {
          setLoadError(true);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [chapterId, reloadToken]);

  if (!summary) {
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

  if (!chapter) {
    if (loadError) {
      return (
        <div
          role="alert"
          className="mx-auto max-w-2xl px-4 py-16 text-center space-y-4"
        >
          <h1 className="font-display text-2xl font-extrabold text-[var(--text-primary)]">
            <MathExpr expr={pickText(summary.title, lang)} />
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            {lang === 'bm'
              ? 'Gagal memuatkan kandungan bab. Sila cuba semula.'
              : 'Failed to load chapter content. Please try again.'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setReloadToken((n) => n + 1)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 py-2.5 text-sm font-bold text-[var(--bg-surface)]"
            >
              <RotateCcw aria-hidden="true" className="h-4 w-4" />
              <span>{lang === 'bm' ? 'Cuba Semula' : 'Retry'}</span>
            </button>
            <a
              href="#/curriculum"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-bold text-[var(--text-primary)]"
            >
              <ArrowLeft className="h-4 w-4" />
              {t.curriculum.backToCurriculum}
            </a>
          </div>
        </div>
      );
    }

    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div
          role="status"
          aria-live="polite"
          className="flex min-h-[42vh] flex-col items-center justify-center gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center"
        >
          <Loader2
            aria-hidden="true"
            className="h-8 w-8 animate-spin text-[var(--brand-primary)]"
          />
          <div className="max-w-xl space-y-1.5">
            <h1 className="font-display text-2xl font-extrabold text-[var(--text-primary)]">
              <MathExpr expr={pickText(summary.title, lang)} />
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">
              <MathExpr expr={pickText(summary.subtitle, lang)} />
            </p>
          </div>
          <span className="text-xs font-bold text-[var(--text-secondary)]">
            {lang === 'bm' ? 'Memuatkan bab…' : 'Loading chapter…'}
          </span>
        </div>
      </div>
    );
  }

  const noteCompleted = progress.completedNotes.includes(chapter.id);
  const mediaBundle = STRAND_MEDIA[chapter.strandId];
  const currentQuestion = shuffledQuiz[qIdx];
  const recallQuestions = shuffledQuiz.slice(
    0,
    Math.min(3, Math.max(2, shuffledQuiz.length))
  );
  const recallQuestion = recallQuestions[recallStep];
  const chapterSkill = getSkillForChapterId(chapter.id) ?? getSkillForStrand(chapter.strandId, chapter.year);

  const handleMarkNotesClick = () => {
    if (noteCompleted) return;
    if (recallQuestions.length === 0) {
      markNoteCompleted(chapter.id);
      return;
    }
    setRecallOpen((prev) => !prev);
    setRecallStep(0);
    setRecallSelected(null);
    setRecallFeedback('idle');
  };

  const handleCheckRecall = () => {
    if (!recallQuestion || recallSelected === null) return;
    if (recallSelected === recallQuestion.correctIndex) {
      if (recallStep + 1 < recallQuestions.length) {
        setRecallFeedback('correct');
      } else {
        setRecallFeedback('correct');
        setRecallCompletedAll(true);
        markNoteCompleted(chapter.id);
      }
    } else {
      setRecallFeedback('wrong');
    }
  };

  const handleNextRecallStep = () => {
    setRecallStep((s) => Math.min(recallQuestions.length - 1, s + 1));
    setRecallSelected(null);
    setRecallFeedback('idle');
  };

  const handleCheckAnswer = () => {
    if (selectedOpt === null || !currentQuestion || checked) return;
    const isCorrect = selectedOpt === currentQuestion.correctIndex;
    const wasRetry = wrongTriedOnCurrent.length > 0;

    if (isCorrect) {
      setChecked(true);
      setCorrectCount((c) => c + 1);
      setHighestTpHit((tp) =>
        currentQuestion.tpLevel > tp ? currentQuestion.tpLevel : tp
      );
      recordSkillAttempt({
        skillId: chapterSkill.id,
        questionId: currentQuestion.id,
        correct: true,
        hintLevel: wasRetry ? 1 : 0,
        wasCorrection: wasRetry,
      });
      return;
    }

    if (wrongTriedOnCurrent.length === 0) {
      // First wrong attempt: show gentle hint and allow 1 retry
      setWrongTriedOnCurrent([selectedOpt]);
      setSelectedOpt(null);
      return;
    }

    // Second wrong attempt: lock and reveal full explanation + worked steps
    setWrongTriedOnCurrent((prev) =>
      prev.includes(selectedOpt) ? prev : [...prev, selectedOpt]
    );
    setChecked(true);
    recordSkillAttempt({
      skillId: chapterSkill.id,
      questionId: currentQuestion.id,
      correct: false,
      hintLevel: 1,
      wasCorrection: false,
      errorType: 'careless_calc',
    });
  };

  const handleNextOrFinish = () => {
    if (quizFinished) return;
    if (qIdx + 1 < shuffledQuiz.length) {
      setQIdx((i) => i + 1);
      setSelectedOpt(null);
      setWrongTriedOnCurrent([]);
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
    setWrongTriedOnCurrent([]);
    setChecked(false);
    setCorrectCount(0);
    setHighestTpHit(1);
    setQuizFinished(false);
    setLastXpEarned(0);
  };

  const tabs: { id: ChapterTab; label: string }[] = [
    { id: 'notes', label: t.chapterTabs.notes },
    { id: 'videos', label: t.chapterTabs.videos },
    { id: 'examples', label: t.chapterTabs.examples },
    { id: 'tips', label: t.chapterTabs.tips },
    { id: 'flashcards', label: t.chapterTabs.flashcards },
    { id: 'quiz', label: t.chapterTabs.quiz },
  ];

  const activeTabIndex = tabs.findIndex((item) => item.id === activeTab);
  const nextTab = activeTabIndex >= 0 && activeTabIndex + 1 < tabs.length ? tabs[activeTabIndex + 1] : undefined;

  const yearChapters = CHAPTER_SUMMARIES_BY_YEAR[chapter.year] ?? [];
  const currentChapterIndex = yearChapters.findIndex((c) => c.id === chapter.id);
  const nextChapter =
    currentChapterIndex >= 0 && currentChapterIndex + 1 < yearChapters.length
      ? yearChapters[currentChapterIndex + 1]
      : undefined;

  const handleAdvanceTab = (target: ChapterTab) => {
    setActiveTab(target);
    const prefersReduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    tabBarRef.current?.scrollIntoView({
      behavior: prefersReduced ? 'auto' : 'smooth',
      block: 'start',
    });
  };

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
                {lang === 'bm'
                  ? `Anggaran ~${chapter.estimatedMinutes}`
                  : `Est. ~${chapter.estimatedMinutes}`}{' '}
                {t.curriculum.minutesUnit}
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
            onClick={handleMarkNotesClick}
            disabled={noteCompleted}
            aria-expanded={!noteCompleted ? recallOpen : undefined}
            className={`inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-colors ${
              noteCompleted
                ? 'border border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                : 'bg-[var(--brand-primary)] text-[var(--bg-canvas)] hover:bg-[var(--brand-strong)]'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            {noteCompleted ? t.notes.markedAsRead : t.notes.markAsRead}
          </button>
        </div>

        {/* Inline Semakan Faham Mini (2-3 Question Understanding Check) */}
        {recallCompletedAll && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-[var(--brand-primary)] bg-[var(--brand-soft)] px-4 py-3 text-sm font-bold text-[var(--brand-strong)]">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span>
              {lang === 'bm'
                ? 'Syabas! Kefahaman disahkan — Nota Selesai (+25 XP)'
                : 'Well done! Understanding confirmed — Notes Completed (+25 XP)'}
            </span>
          </div>
        )}

        {!noteCompleted && recallOpen && recallQuestion && (
          <div className="mt-4 rounded-xl border border-[var(--brand-primary)] bg-[var(--bg-subtle)] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-sm font-bold text-[var(--brand-strong)]">
                  {lang === 'bm'
                    ? 'Semakan Faham Mini (Sahkan +25 XP)'
                    : 'Quick Understanding Check (Confirm +25 XP)'}
                </h2>
                <span className="rounded-md bg-[var(--brand-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--brand-strong)] tabular-nums">
                  {recallStep + 1} / {recallQuestions.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setRecallOpen(false)}
                className="min-h-[44px] px-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                {lang === 'bm' ? 'Tutup' : 'Close'}
              </button>
            </div>

            {recallQuestion.visual && (
              <GameVisualBoard
                spec={recallQuestion.visual}
                lang={lang}
                hintLevel={0}
                questionKey={recallQuestion.id}
              />
            )}

            <div className="flex items-start justify-between gap-3">
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                <MathExpr expr={pickText(recallQuestion.prompt, lang)} />
              </p>
              <SpeakButton text={pickText(recallQuestion.prompt, lang)} lang={lang} compact />
            </div>
            {recallQuestion.promptMath && (
              <MathExpr expr={recallQuestion.promptMath} block size="md" />
            )}

            <div className="grid gap-2 sm:grid-cols-2">
              {recallQuestion.options.map((opt, idx) => {
                const picked = recallSelected === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={recallFeedback === 'correct'}
                    onClick={() => {
                      setRecallSelected(idx);
                      setRecallFeedback('idle');
                    }}
                    className={`flex min-h-[44px] items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-colors disabled:opacity-75 ${
                      picked
                        ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--text-primary)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]'
                    }`}
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[11px] font-bold">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>
                      <MathExpr expr={pickText(opt, lang)} />
                      {recallQuestion.optionMaths?.[idx] && (
                        <span className="ml-1.5">
                          <MathExpr expr={recallQuestion.optionMaths[idx]!} size="sm" />
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            {recallFeedback === 'correct' && recallStep + 1 < recallQuestions.length && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--brand-primary)] bg-[var(--brand-soft)] px-3.5 py-2.5 text-xs font-bold text-[var(--brand-strong)]">
                <span>
                  {lang === 'bm'
                    ? `Betul! (${recallStep + 1}/${recallQuestions.length}) Teruskan ke soalan seterusnya.`
                    : `Correct! (${recallStep + 1}/${recallQuestions.length}) Continue to the next check.`}
                </span>
                <button
                  type="button"
                  onClick={handleNextRecallStep}
                  className="min-h-[44px] rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-xs font-bold text-[var(--bg-canvas)] hover:bg-[var(--brand-strong)]"
                >
                  {lang === 'bm' ? 'Soalan Seterusnya' : 'Next Check'}
                </button>
              </div>
            )}

            {recallFeedback === 'wrong' && (
              <div className="flex items-start justify-between gap-3 rounded-xl border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] px-3.5 py-2.5 text-xs text-[var(--text-primary)]">
                <div className="space-y-1">
                  <p className="font-bold">
                    {lang === 'bm'
                      ? 'Hampir tepat! Semak semula nota di bawah dan cuba lagi.'
                      : 'Almost there! Review the notes below and try again.'}
                  </p>
                  {recallQuestion.steps?.[0] && (
                    <p>
                      <span className="font-bold">{lang === 'bm' ? 'Petunjuk: ' : 'Hint: '}</span>
                      <MathExpr expr={pickText(recallQuestion.steps[0], lang)} />
                    </p>
                  )}
                </div>
                <SpeakButton
                  text={
                    recallQuestion.steps?.[0]
                      ? pickText(recallQuestion.steps[0], lang)
                      : lang === 'bm'
                        ? 'Hampir tepat! Semak semula nota di bawah dan cuba lagi.'
                        : 'Almost there! Review the notes below and try again.'
                  }
                  lang={lang}
                  compact
                />
              </div>
            )}

            {recallFeedback !== 'correct' && (
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={recallSelected === null}
                  onClick={handleCheckRecall}
                  className="min-h-[44px] rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-xs font-bold text-[var(--bg-canvas)] hover:bg-[var(--brand-strong)] disabled:opacity-40"
                >
                  {lang === 'bm' ? 'Sahkan Jawapan' : 'Confirm Answer'}
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      {/* 6 Interactive Tabs */}
      <div
        ref={tabBarRef}
        role="tablist"
        aria-label={pickText(chapter.title, lang)}
        className="flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-3 scroll-mt-20"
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
              className={`min-h-[44px] max-w-full rounded-xl px-3.5 py-2 text-sm font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] sm:px-4 ${
                active
                  ? 'bg-[var(--brand-primary)] text-[var(--bg-surface)]'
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
          {mediaBundle && <BrollPlayer media={mediaBundle} year={chapter.year} />}

          {/* Structured Note Blocks */}
          <div className="space-y-4">
            {chapter.notes.map((note) => (
              <article
                key={note.id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                    <MathExpr expr={pickText(note.heading, lang)} />
                  </h3>
                  <SpeakButton
                    text={`${pickText(note.heading, lang)}. ${pickText(note.body, lang)}`}
                    lang={lang}
                    compact
                  />
                </div>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  <MathExpr expr={pickText(note.body, lang)} />
                </p>

                {chapterNoteVisuals[note.id] && (
                  <NoteInfographic entry={chapterNoteVisuals[note.id]!} lang={lang} />
                )}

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
                        {(lang === 'en' && note.table.rowsEn
                          ? note.table.rowsEn
                          : note.table.rows
                        ).map((row, rIdx) => (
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

                {(() => {
                  const subtopicVideo = chapterVideos?.subtopics[note.id];
                  if (!subtopicVideo) return null;
                  const isOpen = Boolean(openNoteVideos[note.id]);
                  return (
                    <div className="border-t border-[var(--border-subtle)] pt-3 space-y-3">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() =>
                          setOpenNoteVideos((prev) => ({ ...prev, [note.id]: !isOpen }))
                        }
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]"
                      >
                        <PlayCircle aria-hidden="true" className="h-4 w-4 text-[var(--brand-primary)]" />
                        <span>
                          {isOpen ? t.videoLessons.hideVideo : t.videoLessons.watchSubtopic}
                        </span>
                      </button>
                      {isOpen && (
                        <div className="max-w-2xl">
                          <YouTubeLessonPlayer
                            video={subtopicVideo}
                            lang={lang}
                            variant="compact"
                          />
                        </div>
                      )}
                    </div>
                  );
                })()}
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

      {/* TAB: Video Lessons */}
      {activeTab === 'videos' && (
        <div className="space-y-8">
          {videosLoading ? (
            <div
              role="status"
              aria-live="polite"
              className="flex min-h-[24vh] flex-col items-center justify-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-center"
            >
              <Loader2
                aria-hidden="true"
                className="h-6 w-6 animate-spin text-[var(--brand-primary)]"
              />
              <span className="text-sm font-medium text-[var(--text-secondary)]">
                {t.videoLessons.loading}
              </span>
            </div>
          ) : !chapterVideos ? (
            <p className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-sm text-[var(--text-secondary)]">
              {t.videoLessons.unavailable}
            </p>
          ) : (
            <>
              <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
                <YouTubeLessonPlayer
                  video={chapterVideos.overview}
                  lang={lang}
                  variant="featured"
                  heading={t.videoLessons.overviewHeading}
                />
              </section>

              <section className="space-y-4">
                <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                  {t.videoLessons.subtopicsHeading}
                </h2>
                <div className="grid gap-5 md:grid-cols-2">
                  {chapter.notes.map((note) => {
                    const video = chapterVideos.subtopics[note.id];
                    if (!video) return null;
                    return (
                      <article
                        key={note.id}
                        className="min-w-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
                      >
                        <YouTubeLessonPlayer
                          video={video}
                          lang={lang}
                          variant="compact"
                          heading={pickText(note.heading, lang)}
                        />
                      </article>
                    );
                  })}
                </div>
              </section>
            </>
          )}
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
                    <TipVisualBadge kind={tip.kind} strandId={chapter.strandId} lang={lang} year={chapter.year} />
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

                {currentQuestion.visual && (
                  <GameVisualBoard
                    spec={currentQuestion.visual}
                    lang={lang}
                    hintLevel={0}
                    questionKey={currentQuestion.id}
                  />
                )}

                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                      <MathExpr expr={pickText(currentQuestion.prompt, lang)} />
                    </h2>
                    <SpeakButton text={pickText(currentQuestion.prompt, lang)} lang={lang} compact />
                  </div>
                  {currentQuestion.promptMath && (
                    <MathExpr expr={currentQuestion.promptMath} block size="lg" />
                  )}
                </div>

                {/* Options */}
                <div className="space-y-2.5">
                  {currentQuestion.options.map((opt, idx) => {
                    const isSelected = selectedOpt === idx;
                    const isCorrect = idx === currentQuestion.correctIndex;
                    const wasWrongTried = wrongTriedOnCurrent.includes(idx);

                    let cardCls =
                      'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--brand-primary)]';
                    if (checked) {
                      if (isCorrect) {
                        cardCls =
                          'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--text-primary)]';
                      } else if (isSelected || wasWrongTried) {
                        cardCls =
                          'border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--text-primary)]';
                      }
                    } else if (wasWrongTried) {
                      cardCls =
                        'border-[var(--danger)] bg-[var(--danger-soft)]/70 opacity-70 text-[var(--text-primary)]';
                    } else if (isSelected) {
                      cardCls =
                        'border-[var(--brand-primary)] bg-[var(--brand-soft)]';
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={checked || wasWrongTried}
                        onClick={() => setSelectedOpt(idx)}
                        className={`flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors ${cardCls}`}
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
                        {((checked && !isCorrect && isSelected) || wasWrongTried) && (
                          <XCircle className="h-5 w-5 shrink-0 text-[var(--danger)]" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Retry-with-Hint Cue after 1st wrong try */}
                {!checked && wrongTriedOnCurrent.length > 0 && (
                  <div className="flex items-start justify-between gap-3 rounded-xl border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] p-4">
                    <div className="space-y-1.5">
                      <p className="text-sm font-bold text-[var(--text-primary)]">
                        {lang === 'bm'
                          ? 'Belum tepat lagi — kamu ada 1 peluang cuba semula!'
                          : 'Not quite yet — you have 1 retry left!'}
                      </p>
                      <p className="text-xs leading-relaxed text-[var(--text-primary)]">
                        <span className="font-bold">
                          {lang === 'bm' ? 'Petunjuk: ' : 'Hint: '}
                        </span>
                        {currentQuestion.steps?.[0] ? (
                          <MathExpr expr={pickText(currentQuestion.steps[0], lang)} />
                        ) : lang === 'bm' ? (
                          'Baca semula soalan dengan teliti dan semak nilai tempat atau operasi.'
                        ) : (
                          'Re-read the question carefully and double-check the place value or operation.'
                        )}
                      </p>
                    </div>
                    <SpeakButton
                      text={
                        currentQuestion.steps?.[0]
                          ? pickText(currentQuestion.steps[0], lang)
                          : lang === 'bm'
                            ? 'Baca semula soalan dengan teliti dan semak nilai tempat atau operasi.'
                            : 'Re-read the question carefully and double-check the place value or operation.'
                      }
                      lang={lang}
                      compact
                    />
                  </div>
                )}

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

      {/* Guided Next-Step Bar */}
      {nextTab && (
        <div className="flex flex-col gap-3 rounded-2xl border border-[var(--brand-primary)] bg-[var(--brand-soft)] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 space-y-0.5">
            <p className="text-xs font-bold text-[var(--brand-strong)] tabular-nums">
              {lang === 'bm'
                ? `Langkah ${activeTabIndex + 1} / ${tabs.length} selesai? Teruskan:`
                : `Finished step ${activeTabIndex + 1} / ${tabs.length}? Continue:`}
            </p>
            <p className="font-display text-base font-bold text-[var(--text-primary)]">
              {nextTab.label}
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleAdvanceTab(nextTab.id)}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-sm font-bold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors"
          >
            <span>
              {lang === 'bm'
                ? `Seterusnya: ${nextTab.label}`
                : `Next: ${nextTab.label}`}
            </span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Next Chapter & Quick Links */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 space-y-1">
            <div className="text-xs font-bold text-[var(--brand-strong)]">
              {nextChapter
                ? lang === 'bm'
                  ? `Bab Seterusnya · ${t.controls.yearPrefix} ${chapter.year}`
                  : `Next Chapter · ${t.controls.yearPrefix} ${chapter.year}`
                : lang === 'bm'
                  ? `Tamat Bab ${t.controls.yearPrefix} ${chapter.year}`
                  : `Completed ${t.controls.yearPrefix} ${chapter.year} chapters`}
            </div>
            <h2 className="font-display text-lg font-extrabold text-[var(--text-primary)]">
              {nextChapter ? (
                <MathExpr expr={pickText(nextChapter.title, lang)} />
              ) : lang === 'bm' ? (
                'Kembali ke Kurikulum untuk bab seterusnya'
              ) : (
                'Return to Curriculum for your next chapter'
              )}
            </h2>
            {nextChapter && (
              <p className="text-xs text-[var(--text-secondary)]">
                <MathExpr expr={pickText(nextChapter.subtitle, lang)} />
              </p>
            )}
          </div>
          <a
            href={nextChapter ? `#/chapter/${nextChapter.id}` : '#/curriculum'}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-sm font-bold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors no-underline"
          >
            <span>
              {nextChapter
                ? lang === 'bm'
                  ? 'Buka Bab Seterusnya'
                  : 'Open Next Chapter'
                : t.curriculum.backToCurriculum}
            </span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        <div className="flex flex-wrap gap-2 border-t border-[var(--border-subtle)] pt-3">
          <a
            href={`#/labs/${chapter.labId}`}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2 text-xs font-bold text-[var(--brand-strong)] hover:border-[var(--brand-primary)] transition-colors no-underline"
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span>{t.chapterTabs.openFullLab}</span>
          </a>
          <a
            href="#/guide"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)] transition-colors no-underline"
          >
            <HelpCircle className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
            <span>
              {lang === 'bm'
                ? 'Panduan Mula Ibu Bapa & Murid'
                : 'Parent & Student Start Guide'}
            </span>
          </a>
        </div>
      </section>
    </div>
  );
}
