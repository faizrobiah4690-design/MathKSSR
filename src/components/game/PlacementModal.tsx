import { ArrowRight, CheckCircle2, Compass, Gamepad2, HeartHandshake, Sparkles, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { getBlueprintGameById } from '../../data/blueprintGamesCatalog';
import {
  type DiagnosticAnswerEntry,
  type DiagnosticItem,
  evaluateDiagnostic,
  getNextDiagnosticItem,
  MAX_DIAGNOSTIC_ADAPTIVE_ITEMS,
  MAX_DIAGNOSTIC_ITEMS,
  diagnosticOptionNumber,
  matchBuiltDiagnosticAnswer,
  shuffleDiagnosticItem,
} from '../../data/diagnosticEngine';
import { getWorldById } from '../../data/questWorlds';
import { getSkillById } from '../../data/skillGraph';
import { pickText } from '../../i18n/ui';
import { balancedCorrectPositions, createSessionSeed } from '../../utils/answerShuffle';
import type { DiagnosticResult, WorldId, YearLevel } from '../../types/math';
import { MathExpr } from '../MathExpr';
import { SpeakButton } from '../SpeakButton';
import { GameVisualBoard } from './GameVisualBoard';

interface PlacementModalProps {
  onClose: () => void;
  onStartWorld: (worldId: WorldId) => void;
}

const YEARS: YearLevel[] = [1, 2, 3, 4, 5, 6];

export function PlacementModal({ onClose, onStartWorld }: PlacementModalProps) {
  const {
    lang,
    t,
    selectedYear,
    yearChosen,
    setSelectedYear,
    saveDiagnosticResult,
    setQuestPlacementResult,
    recordSkillAttempt,
  } = useApp();

  const isBm = lang === 'bm';
  const [step, setStep] = useState<'year-pick' | 'active' | 'result'>('year-pick');
  const [targetYear, setTargetYear] = useState<YearLevel | null>(yearChosen ? selectedYear : null);
  const [history, setHistory] = useState<DiagnosticAnswerEntry[]>([]);
  const [currentItem, setCurrentItem] = useState<DiagnosticItem | null>(null);
  const [diagnosticResult, setDiagnosticResult] = useState<DiagnosticResult | null>(null);
  const [itemFeedback, setItemFeedback] = useState<{
    selectedIndex: number;
    isCorrect: boolean;
    hasPrereqNext: boolean;
  } | null>(null);
  const [pendingNextItem, setPendingNextItem] = useState<DiagnosticItem | null>(null);
  const [pendingHistory, setPendingHistory] = useState<DiagnosticAnswerEntry[] | null>(null);
  const questionStartRef = useRef<number>(Date.now());
  // Per-session answer shuffle: correct letters balanced, no guessable rhythm.
  const sessionSeedRef = useRef<string>(createSessionSeed('diagnostic'));
  const positionsRef = useRef<Array<number | null>>(
    balancedCorrectPositions(Array(MAX_DIAGNOSTIC_ADAPTIVE_ITEMS).fill(4), sessionSeedRef.current),
  );
  const presentItem = useCallback(
    (item: DiagnosticItem | null, index: number): DiagnosticItem | null =>
      item
        ? shuffleDiagnosticItem(item, sessionSeedRef.current, positionsRef.current[index] ?? null)
        : null,
    [],
  );
  const feedbackRef = useRef<HTMLDivElement>(null);
  const [buildEntry, setBuildEntry] = useState('');

  useEffect(() => {
    if (step === 'active' && currentItem && !itemFeedback) {
      questionStartRef.current = Date.now();
    }
  }, [step, currentItem, itemFeedback]);

  useEffect(() => { setBuildEntry(''); }, [currentItem?.id]);

  useEffect(() => {
    if (itemFeedback) {
      feedbackRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' });
    }
  }, [itemFeedback]);

  const handleBegin = useCallback(() => {
    if (targetYear === null) return;
    sessionSeedRef.current = createSessionSeed('diagnostic');
    positionsRef.current = balancedCorrectPositions(
      Array(MAX_DIAGNOSTIC_ADAPTIVE_ITEMS).fill(4),
      sessionSeedRef.current,
    );
    setSelectedYear(targetYear);
    const first = getNextDiagnosticItem(targetYear, []);
    setHistory([]);
    setPendingHistory(null);
    setPendingNextItem(null);
    setItemFeedback(null);
    setDiagnosticResult(null);
    if (!first) {
      return;
    }
    setCurrentItem(presentItem(first, 0));
    questionStartRef.current = Date.now();
    setStep('active');
  }, [targetYear, setSelectedYear, presentItem]);

  const handleAnswer = useCallback(
    (optIdx: number) => {
      if (!currentItem || targetYear === null || itemFeedback) return;
      const durationMs = Math.max(0, Date.now() - questionStartRef.current);
      const isRight = optIdx === currentItem.correctIndex;
      const errType = isRight ? null : (optIdx >= 0 ? currentItem.optionErrorTypes[optIdx] : null) ?? 'careless_calc';

      const entry: DiagnosticAnswerEntry = {
        itemId: currentItem.id,
        skillId: currentItem.skillId,
        selectedIndex: optIdx,
        correct: isRight,
        errorType: errType,
        durationMs,
      };
      const nextHistory = [...history, entry];
      const nextItem = getNextDiagnosticItem(targetYear, nextHistory);
      const hasPrereqNext =
        !isRight &&
        Boolean(currentItem.prerequisiteSkillId) &&
        Boolean(nextItem && nextItem.skillId === currentItem.prerequisiteSkillId);

      setPendingHistory(nextHistory);
      setPendingNextItem(presentItem(nextItem, nextHistory.length));
      setItemFeedback({
        selectedIndex: optIdx,
        isCorrect: isRight,
        hasPrereqNext,
      });
    },
    [currentItem, history, itemFeedback, targetYear, presentItem]
  );

  const handleContinueAfterFeedback = useCallback(() => {
    if (!pendingHistory || targetYear === null) return;
    setHistory(pendingHistory);
    setItemFeedback(null);

    if (pendingNextItem) {
      setCurrentItem(pendingNextItem);
      setPendingNextItem(null);
      setPendingHistory(null);
      questionStartRef.current = Date.now();
      return;
    }

    const res = evaluateDiagnostic(targetYear, pendingHistory);
    for (const h of pendingHistory) {
      recordSkillAttempt({
        skillId: h.skillId,
        questionId: `diag:${h.itemId}`,
        correct: h.correct,
        hintLevel: 0,
        ...(h.errorType ? { errorType: h.errorType } : {}),
        durationMs: h.durationMs,
      });
    }
    saveDiagnosticResult(res);
    setQuestPlacementResult(res.recommendedWorld, true);
    setDiagnosticResult(res);
    setCurrentItem(null);
    setPendingNextItem(null);
    setPendingHistory(null);
    setStep('result');
  }, [pendingHistory, pendingNextItem, targetYear, recordSkillAttempt, saveDiagnosticResult, setQuestPlacementResult]);

  const recommendedWorldMeta = diagnosticResult
    ? getWorldById(diagnosticResult.recommendedWorld)
    : null;
  const recommendedGameMeta = diagnosticResult
    ? getBlueprintGameById(diagnosticResult.recommendedGameId)
    : undefined;

  const wrongCount = history.filter((h) => !h.correct).length;
  const plannedTotal =
    wrongCount > 0
      ? Math.min(MAX_DIAGNOSTIC_ADAPTIVE_ITEMS, MAX_DIAGNOSTIC_ITEMS + wrongCount)
      : MAX_DIAGNOSTIC_ITEMS;
  const displayIndex = history.length + 1;
  const progressPct = Math.min(100, Math.round((displayIndex / Math.max(1, plannedTotal)) * 100));

  const statusMeta = {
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
  } as const;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="placement-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
    >
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-xl sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <h2 id="placement-modal-title" className="font-display text-xl font-extrabold text-[var(--text-primary)]">
              {t.quest.placementTitle}
            </h2>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              {t.quest.placementSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.controls.close}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {step === 'year-pick' && (
          <div className="mt-5 space-y-5">
            <div className="space-y-2">
              <p className="text-sm font-bold text-[var(--text-primary)]">
                {isBm
                  ? 'Pilih Tahun persekolahan anak untuk sesuaikan soalan:'
                  : "Pick your child's school year to tailor the check:"}
              </p>
              <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
                {YEARS.map((yr) => {
                  const active = yr === targetYear;
                  return (
                    <button
                      key={yr}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setTargetYear(yr)}
                      className={`flex min-h-[52px] flex-col items-center justify-center rounded-xl border text-sm font-extrabold tabular-nums transition-colors ${
                        active
                          ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--bg-surface)] shadow-sm'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]'
                      }`}
                    >
                      <span className="text-[10px] font-semibold opacity-85">
                        {isBm ? 'Tahun' : 'Year'}
                      </span>
                      <span className="font-display text-lg leading-none">{yr}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              {isBm
                ? 'Anggaran ~5 minit (12 soalan asas, tambah sehingga 3 soalan prasyarat jika perlu). Tiada skor gagal — setiap jawapan hanya membantu kami memilih langkah pertama yang paling selesa.'
                : 'Est. ~5 minutes (12 core checks, adapting up to 15 if prerequisite hints help). No failing score — every answer simply guides the friendliest starting mission.'}
            </div>

            <div className="flex flex-col gap-2.5">
              {targetYear === null && (
                <p className="text-center text-xs font-bold text-[var(--accent-amber)]" role="status">
                  {isBm
                    ? 'Pilih Tahun anak dahulu sebelum mula'
                    : "Pick your child's year first to begin"}
                </p>
              )}
              <button
                type="button"
                disabled={targetYear === null}
                onClick={handleBegin}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 py-3 text-sm font-extrabold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Compass className="h-4 w-4" />
                <span>{isBm ? 'Mula Ujian Diagnostik 5 Minit' : 'Start 5-Min Diagnostic'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  onStartWorld(0);
                }}
                className="min-h-[44px] text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--brand-strong)] hover:underline"
              >
                {t.quest.placementSkipBtn}
              </button>
            </div>
          </div>
        )}

        {step === 'active' && currentItem && (
          <div className="mt-5 space-y-4">
            <div className="flex items-center justify-between text-xs font-bold text-[var(--brand-strong)] tabular-nums">
              <span>
                {isBm
                  ? `Soalan ${displayIndex} / ${plannedTotal}`
                  : `Question ${displayIndex} / ${plannedTotal}`}
              </span>
              <span>{progressPct}%</span>
            </div>

            <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
              <div
                className="h-full rounded-full bg-[var(--brand-primary)] transition-[width]"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <GameVisualBoard
              spec={currentItem.visual}
              lang={lang}
              hintLevel={itemFeedback && !itemFeedback.isCorrect ? 1 : 0}
              questionKey={itemFeedback && !itemFeedback.isCorrect ? `${currentItem.id}-fb` : currentItem.id}
            />

            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1.5 min-w-0 flex-1">
                <p className="text-base font-bold text-[var(--text-primary)]">
                  <MathExpr expr={pickText(currentItem.prompt, lang)} />
                </p>
                {currentItem.promptMath && (
                  <div className="text-sm font-semibold text-[var(--brand-strong)]">
                    <MathExpr expr={currentItem.promptMath} />
                  </div>
                )}
              </div>
              <SpeakButton text={pickText(currentItem.prompt, lang)} lang={lang} />
            </div>

            {itemFeedback && (
              <div
                ref={feedbackRef}
                role="status"
                aria-live="polite"
                className={`rounded-2xl border p-4 space-y-3 ${
                  itemFeedback.isCorrect
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]'
                    : 'border-[var(--accent-amber)] bg-[var(--accent-amber-soft)]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[var(--text-primary)]">
                      {itemFeedback.isCorrect ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 text-[var(--brand-strong)] shrink-0" />
                          <span>{isBm ? 'Tepat sekali! Syabas!' : 'Spot on! Great job!'}</span>
                        </>
                      ) : (
                        <>
                          <HeartHandshake className="h-4 w-4 text-[var(--accent-amber)] shrink-0" />
                          <span>
                            {isBm
                              ? 'Tak apa! Mari kita lihat cara mengiranya langkah demi langkah.'
                              : "That's okay! Let's see how to work it out step by step."}
                          </span>
                        </>
                      )}
                    </div>
                    <p className="text-xs leading-relaxed text-[var(--text-primary)] sm:text-sm">
                      <MathExpr expr={pickText(currentItem.explanation, lang)} />
                    </p>
                  </div>
                  <SpeakButton text={pickText(currentItem.explanation, lang)} lang={lang} compact />
                </div>

                <button
                  type="button"
                  onClick={handleContinueAfterFeedback}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-sm font-extrabold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors"
                >
                  <span>
                    {!pendingNextItem
                      ? isBm
                        ? 'Lihat Peta Laluan'
                        : 'See Learning Path'
                      : itemFeedback.hasPrereqNext
                        ? isBm
                          ? 'Cuba Soalan Prasyarat Lebih Mudah'
                          : 'Try an Easier Step Next'
                        : isBm
                          ? 'Soalan Seterusnya'
                          : 'Next Question'}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}

            {currentItem.options.every((opt) => diagnosticOptionNumber(opt) !== null) && !itemFeedback && (
              <div className="rounded-2xl border-2 border-[var(--brand-primary)] bg-[var(--brand-soft)] p-4 space-y-3">
                <label htmlFor="diagnostic-build-answer" className="text-sm font-extrabold text-[var(--text-primary)]">
                  {isBm ? 'Bina jawapan kamu sendiri (bukan teka pilihan)' : 'Build your own answer (no guessing from options)'}
                </label>
                <div className="flex gap-2.5">
                  <input
                    id="diagnostic-build-answer"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    autoComplete="off"
                    value={buildEntry}
                    onChange={(event) => setBuildEntry(event.target.value.replace(/\D/g, '').slice(0, 6))}
                    onKeyDown={(event) => { if (event.key === 'Enter' && buildEntry) handleAnswer(matchBuiltDiagnosticAnswer(currentItem, buildEntry)); }}
                    placeholder="?"
                    className="min-h-[52px] min-w-0 flex-1 rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-center font-display text-2xl font-black text-[var(--text-primary)] tabular-nums focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--brand-primary)]"
                  />
                  <button
                    type="button"
                    disabled={!buildEntry}
                    onClick={() => handleAnswer(matchBuiltDiagnosticAnswer(currentItem, buildEntry))}
                    className="min-h-[52px] shrink-0 rounded-xl bg-[var(--brand-primary)] px-5 text-sm font-black text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isBm ? 'Semak' : 'Check'}
                  </button>
                </div>
                <p className="text-xs font-semibold text-[var(--text-secondary)]">
                  {isBm ? 'Atau pilih jawapan di bawah jika kamu perlukan sokongan.' : 'Or choose an answer below if you need support.'}
                </p>
              </div>
            )}

            <div className="grid gap-2.5 sm:grid-cols-2">
              {currentItem.options.map((opt, optIdx) => {
                const isSelected = itemFeedback?.selectedIndex === optIdx;
                const isCorrectOpt = optIdx === currentItem.correctIndex;
                let cls =
                  'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)]';
                if (itemFeedback) {
                  if (isCorrectOpt) {
                    cls =
                      'border-2 border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]';
                  } else if (isSelected && !itemFeedback.isCorrect) {
                    cls =
                      'border-2 border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)]';
                  } else {
                    cls =
                      'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] opacity-70';
                  }
                }
                return (
                  <button
                    key={`${currentItem.id}-${optIdx}`}
                    type="button"
                    disabled={Boolean(itemFeedback)}
                    onClick={() => handleAnswer(optIdx)}
                    className={`min-h-[48px] rounded-xl border px-4 py-3 text-left text-sm font-bold transition-colors disabled:cursor-default ${cls}`}
                  >
                    <MathExpr expr={pickText(opt, lang)} />
                  </button>
                );
              })}
            </div>

            <div className="pt-1 text-center">
              <button
                type="button"
                onClick={() => {
                  onStartWorld(0);
                }}
                className="min-h-[44px] text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--brand-strong)] hover:underline"
              >
                {t.quest.placementSkipBtn}
              </button>
            </div>
          </div>
        )}

        {step === 'result' && diagnosticResult && (
          <div className="mt-5 space-y-5">
            <div className="text-center space-y-2">
              <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--brand-soft)] text-[var(--brand-strong)]">
                <Sparkles className="h-7 w-7" />
              </div>
              <h3 className="font-display text-xl font-extrabold text-[var(--text-primary)] sm:text-2xl">
                {isBm
                  ? 'Kita jumpa laluan latihan kamu. Mula dengan misi pertama ini.'
                  : "We found your learning path. Let's start with this first mission."}
              </h3>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                {isBm ? diagnosticResult.summaryBm : diagnosticResult.summaryEn}
              </p>
            </div>

            {/* Peta Skill (Red / Yellow / Green) */}
            {diagnosticResult.outcomes.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold text-[var(--text-primary)]">
                  <span>{isBm ? 'Peta Skill Diagnostik' : 'Diagnostic Skill Map'}</span>
                  <span className="font-semibold text-[var(--text-secondary)]">
                    {isBm
                      ? '🟢 Kukuh · 🟡 Sedang bina · 🔴 Perlu latih'
                      : '🟢 Strong · 🟡 Building · 🔴 Needs practice'}
                  </span>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  {diagnosticResult.outcomes.map((outcome) => {
                    const node = getSkillById(outcome.skillId);
                    const meta = statusMeta[outcome.status];
                    return (
                      <div
                        key={outcome.skillId}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2.5"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-xs font-bold text-[var(--text-primary)]">
                            {pickText(node.title, lang)}
                          </div>
                          <div className="text-[11px] font-semibold text-[var(--text-secondary)] tabular-nums">
                            {outcome.correct}/{outcome.total} {isBm ? 'tepat' : 'right'}
                          </div>
                        </div>
                        <span
                          className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-extrabold ${meta.cls}`}
                        >
                          <span>{meta.dot}</span>
                          <span>{meta.label}</span>
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Recommended Rescue Game & Quest World CTAs */}
            <div className="flex flex-col gap-2.5 pt-1">
              <a
                href={`#/quest/play/${diagnosticResult.recommendedGameId}`}
                onClick={onClose}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 py-3 text-sm font-extrabold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors"
              >
                <Gamepad2 className="h-4 w-4 shrink-0" />
                <span className="truncate">
                  {isBm ? 'Mula Latihan Fokus:' : 'Start Practice Game:'}{' '}
                  {recommendedGameMeta
                    ? pickText(recommendedGameMeta.title, lang)
                    : diagnosticResult.recommendedGameId}
                </span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </a>

              <div className="flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => onStartWorld(diagnosticResult.recommendedWorld)}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-[var(--brand-primary)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs font-extrabold text-[var(--brand-strong)] hover:bg-[var(--brand-soft)] transition-colors"
                >
                  <Compass className="h-4 w-4" />
                  <span className="truncate">
                    {t.quest.placementStartBtn}
                    {recommendedWorldMeta ? `: ${pickText(recommendedWorldMeta.title, lang)}` : ''}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-2.5 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
                >
                  {t.controls.close}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
