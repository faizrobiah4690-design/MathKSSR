import { ArrowRight, Compass, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { computeRecommendedWorld, PLACEMENT_QUESTIONS } from '../../data/questEngine';
import { getWorldById } from '../../data/questWorlds';
import { pickText } from '../../i18n/ui';
import type { WorldId } from '../../types/math';
import { MathExpr } from '../MathExpr';
import { GameVisualBoard } from './GameVisualBoard';

interface PlacementModalProps {
  onClose: () => void;
  onStartWorld: (worldId: WorldId) => void;
}

export function PlacementModal({ onClose, onStartWorld }: PlacementModalProps) {
  const { lang, t, setQuestPlacementResult } = useApp();
  const [idx, setIdx] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [doneWorld, setDoneWorld] = useState<WorldId | null>(null);

  const currentQ = PLACEMENT_QUESTIONS[idx]!;
  const recommendedWorldMeta = doneWorld !== null ? getWorldById(doneWorld) : null;

  const handleAnswer = (optIdx: number) => {
    const isRight = optIdx === currentQ.correctIndex;
    const nextCorrect = isRight ? correctCount + 1 : correctCount;
    setCorrectCount(nextCorrect);

    if (idx + 1 < PLACEMENT_QUESTIONS.length) {
      setIdx(idx + 1);
    } else {
      const worldId = computeRecommendedWorld(nextCorrect);
      setQuestPlacementResult(worldId);
      setDoneWorld(worldId);
    }
  };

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
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {doneWorld === null ? (
          <div className="mt-5 space-y-4">
            <div className="flex items-center justify-between text-xs font-bold text-[var(--brand-strong)] tabular-nums">
              <span>
                {t.quest.placementQuestionLabel} {idx + 1} / {PLACEMENT_QUESTIONS.length}
              </span>
              <span>{Math.round(((idx + 1) / PLACEMENT_QUESTIONS.length) * 100)}%</span>
            </div>

            <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
              <div
                className="h-full rounded-full bg-[var(--brand-primary)] transition-all"
                style={{ width: `${((idx + 1) / PLACEMENT_QUESTIONS.length) * 100}%` }}
              />
            </div>

            <GameVisualBoard spec={currentQ.visual} lang={lang} hintLevel={0} questionKey={currentQ.id} />

            <div className="space-y-1.5">
              <p className="text-base font-bold text-[var(--text-primary)]">
                <MathExpr expr={pickText(currentQ.prompt, lang)} />
              </p>
              {currentQ.promptMath && (
                <div className="text-sm font-semibold text-[var(--brand-strong)]">
                  <MathExpr expr={currentQ.promptMath} />
                </div>
              )}
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {currentQ.options.map((opt, optIdx) => (
                <button
                  key={optIdx}
                  type="button"
                  onClick={() => handleAnswer(optIdx)}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-left text-sm font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)] transition-colors"
                >
                  <MathExpr expr={pickText(opt, lang)} />
                </button>
              ))}
            </div>

            <div className="pt-1 text-center">
              <button
                type="button"
                onClick={() => {
                  setQuestPlacementResult(0);
                  onStartWorld(0);
                }}
                className="text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--brand-strong)] hover:underline"
              >
                {t.quest.placementSkipBtn}
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-6 space-y-5 text-center">
            <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--brand-soft)] text-[var(--brand-strong)]">
              <Sparkles className="h-7 w-7" />
            </div>
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-[var(--brand-strong)]">
                {t.quest.placementCompleteTitle}
              </div>
              <h3 className="font-display text-2xl font-extrabold text-[var(--text-primary)]">
                {recommendedWorldMeta ? pickText(recommendedWorldMeta.title, lang) : ''}
              </h3>
              <p className="text-sm text-[var(--text-secondary)]">
                {t.quest.placementRecommendedPrefix}{' '}
                <strong className="text-[var(--text-primary)]">
                  {recommendedWorldMeta ? pickText(recommendedWorldMeta.yearLabel, lang) : ''}
                </strong>
                . {recommendedWorldMeta ? pickText(recommendedWorldMeta.storyIntro, lang) : ''}
              </p>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={() => onStartWorld(doneWorld)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 py-3 text-sm font-bold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors"
              >
                <Compass className="h-4 w-4" />
                {t.quest.placementStartBtn}
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setQuestPlacementResult(0);
                  onStartWorld(0);
                }}
                className="inline-flex items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-3 text-xs font-bold text-[var(--text-primary)]"
              >
                {t.quest.placementSkipBtn}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
