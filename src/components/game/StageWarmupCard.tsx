import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { pickText, type UiStrings } from '../../i18n/ui';
import type { QuestQuestion, QuestStage, QuestVisualSpec } from '../../types/math';
import { MathExpr } from '../MathExpr';
import { CikguKiraMascot } from './CikguKiraMascot';
import { FoundationCoach } from './FoundationCoach';
import { GameVisualBoard } from './GameVisualBoard';
import { VisualHintCoach } from './VisualHintCoach';

interface StageWarmupCardProps {
  stage: QuestStage;
  sampleQuestion: QuestQuestion;
  onStart: () => void;
}

function getWarmupTryPrompt(visual: QuestVisualSpec, t: UiStrings): string {
  switch (visual.kind) {
    case 'number-line':
      if (visual.markers && visual.markers.length > 0) {
        return t.quest.warmupTryCandidates;
      }
      return Math.abs(visual.jump) <= 10
        ? t.quest.warmupTryFingers
        : t.quest.warmupTryJump;
    case 'ten-frame':
      return t.quest.warmupTryTenFrame;
    case 'base-ten':
      return t.quest.warmupTryBaseTen;
    case 'array-groups':
      return t.quest.warmupTryArray;
    case 'fraction-visual':
      return t.quest.warmupTryFraction;
    case 'money-clock':
      return t.quest.warmupTryMoneyClock;
    case 'geometry-grid':
      return t.quest.warmupTryGeometry;
    case 'data-bars':
      return t.quest.warmupTryData;
  }
}

export function StageWarmupCard({ stage, sampleQuestion, onStart }: StageWarmupCardProps) {
  const { lang, t } = useApp();
  const sampleAnswer = sampleQuestion.options[sampleQuestion.correctIndex];

  return (
    <div className="mx-auto max-w-3xl space-y-4 px-4 py-5 sm:px-6 quest-pop">
      <div className="flex items-center justify-between">
        <a
          href="#/quest"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--brand-strong)]"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.quest.backToMap}
        </a>
        <button
          type="button"
          onClick={onStart}
          className="text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--brand-strong)] hover:underline"
        >
          {t.quest.warmupSkipBtn}
        </button>
      </div>

      <section className="rounded-2xl border border-[var(--brand-primary)] bg-[var(--bg-surface)] p-5 space-y-4 sm:p-6 shadow-sm">
        <div className="flex items-start gap-3.5">
          <CikguKiraMascot mood="coach" size={48} />
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 rounded-md bg-[var(--brand-soft)] px-2.5 py-0.5 text-xs font-extrabold text-[var(--brand-strong)]">
              <Sparkles className="h-3.5 w-3.5" />
              {t.quest.warmupBadge}
            </div>
            <h1 className="font-display text-xl font-extrabold text-[var(--text-primary)] sm:text-2xl">
              {pickText(stage.title, lang)}
            </h1>
            <p className="text-xs text-[var(--text-secondary)]">
              {t.quest.warmupTitle}
            </p>
          </div>
        </div>

        <GameVisualBoard
          spec={sampleQuestion.visual}
          lang={lang}
          hintLevel={0}
          revealed={false}
          questionKey={`warmup-${stage.id}`}
          showHelperHands={true}
        />

        <FoundationCoach lang={lang} visual={sampleQuestion.visual} promptMath={sampleQuestion.promptMath} />

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-[var(--brand-strong)]">
              <MathExpr expr={pickText(sampleQuestion.prompt, lang)} />
            </span>
            <span className="rounded-md bg-[var(--accent-amber-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--accent-amber)]">
              {getWarmupTryPrompt(sampleQuestion.visual, t)}
            </span>
          </div>
          <div className="grid gap-1.5 text-xs text-[var(--text-primary)] sm:grid-cols-2">
            <div className="rounded-lg bg-[var(--accent-amber-soft)] p-2.5">
              <span className="font-bold text-[var(--accent-amber)]">1. </span>
              <MathExpr expr={pickText(sampleQuestion.hint1, lang)} />
            </div>
            <div className="rounded-lg bg-[var(--brand-soft)] p-2.5">
              <span className="font-bold text-[var(--brand-strong)]">2. </span>
              <MathExpr expr={pickText(sampleQuestion.hint2, lang)} />
              {sampleAnswer && (
                <span className="ml-1 font-extrabold text-[var(--brand-strong)]">
                  (<MathExpr expr={pickText(sampleAnswer, lang)} />)
                </span>
              )}
            </div>
          </div>

          <VisualHintCoach
            spec={sampleQuestion.visual}
            lang={lang}
            hintLevel={2}
            hideNumberLineHands={true}
          />
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={onStart}
            className="quest-btn-3d inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--brand-strong)] bg-[var(--brand-primary)] px-6 py-3.5 text-sm font-extrabold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors sm:w-auto"
          >
            {t.quest.warmupStartBtn}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>
    </div>
  );
}
