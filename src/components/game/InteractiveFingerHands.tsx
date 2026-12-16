import { Check, Hand, RotateCcw, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { Lang } from '../../types/math';
import { playCompleteSparkle, playPopSound, playStepNote } from '../../utils/sound';

interface InteractiveFingerHandsProps {
  start: number;
  jump: number;
  tappedCount: number;
  onTapNext: () => void;
  onReset: () => void;
  lang: Lang;
  soundEnabled: boolean;
  compact?: boolean;
}

// Proportional finger heights for an organic 5-finger hand curve
const FINGER_HEIGHTS = [74, 86, 94, 86, 68];

export function InteractiveFingerHands({
  start,
  jump,
  tappedCount,
  onTapNext,
  onReset,
  lang,
  soundEnabled,
  compact = false,
}: InteractiveFingerHandsProps) {
  const { t } = useApp();
  const totalFingers = Math.min(10, Math.max(1, Math.abs(jump)));
  const isAdd = jump >= 0;
  const dir = isAdd ? 1 : -1;
  const finalResult = start + dir * totalFingers;
  const allDone = tappedCount >= totalFingers;

  const handleFingerClick = (idx: number) => {
    if (allDone || idx < tappedCount) return;
    if (tappedCount + 1 >= totalFingers) {
      playCompleteSparkle(soundEnabled);
    } else {
      playStepNote(tappedCount, soundEnabled);
    }
    onTapNext();
  };

  const handleReset = () => {
    playPopSound(soundEnabled);
    onReset();
  };

  const renderHand = (startIdx: number, countInHand: number, isRightHand: boolean) => {
    const indices = Array.from({ length: countInHand }, (_, k) => startIdx + k);
    return (
      <div className="flex flex-col items-center">
        {/* Fingers fanning from palm */}
        <div className="flex items-end gap-1.5 sm:gap-2">
          {indices.map((idx, localIdx) => {
            const isTapped = idx < tappedCount;
            const isNext = idx === tappedCount && !allDone;
            const countedValue = start + dir * (idx + 1);
            const heightPx = compact
              ? Math.round(FINGER_HEIGHTS[localIdx % 5]! * 0.85)
              : FINGER_HEIGHTS[localIdx % 5]!;

            return (
              <div key={idx} className="flex flex-col items-center gap-1">
                {/* Floating Tap Prompt */}
                <div className="h-4 flex items-center justify-center">
                  {isNext && (
                    <span className="quest-pulse-ring rounded-full bg-[var(--accent-amber)] px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-[var(--bg-surface)]">
                      {t.quest.tapHereChip}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleFingerClick(idx)}
                  aria-pressed={isTapped}
                  aria-label={
                    lang === 'bm'
                      ? `Jari ${idx + 1}${isTapped ? `: ${countedValue}` : ''}`
                      : `Finger ${idx + 1}${isTapped ? `: ${countedValue}` : ''}`
                  }
                  style={{ height: `${heightPx}px` }}
                  className={`quest-btn-3d relative flex w-10 sm:w-12 flex-col items-center justify-between rounded-t-[20px] rounded-b-xl border-2 px-1 py-1.5 select-none ${
                    isTapped
                      ? 'quest-finger-pop border-[var(--brand-strong)] bg-[var(--brand-primary)] text-[var(--bg-surface)] shadow-md'
                      : isNext
                        ? 'quest-pulse-ring border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] text-[var(--accent-amber)] shadow-sm cursor-pointer hover:brightness-95'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] cursor-pointer hover:border-[var(--accent-amber)]'
                  }`}
                >
                  {/* Fingernail tactile highlight */}
                  <span
                    aria-hidden="true"
                    className={`h-2.5 w-6 rounded-full ${
                      isTapped
                        ? 'bg-white/30'
                        : isNext
                          ? 'bg-[var(--accent-amber)]/25'
                          : 'bg-[var(--bg-subtle)]'
                    }`}
                  />

                  {/* Value or Step Indicator */}
                  <span className="font-display text-sm sm:text-base font-extrabold tabular-nums leading-none">
                    {isTapped ? countedValue : '?'}
                  </span>

                  {/* Step Badge / Checkmark */}
                  <span className="inline-flex items-center gap-0.5 text-[10px] font-bold tabular-nums opacity-90">
                    {isTapped ? (
                      <Check className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <span>{isAdd ? `+${idx + 1}` : `-${idx + 1}`}</span>
                    )}
                  </span>
                </button>
              </div>
            );
          })}
        </div>

        {/* Sculpted Palm Base */}
        <div
          aria-hidden="true"
          className={`mt-1 flex h-7 items-center justify-center rounded-b-2xl rounded-t-md border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 shadow-sm ${
            isRightHand ? 'min-w-[120px]' : 'min-w-[140px]'
          }`}
          style={{ width: `${Math.max(110, countInHand * 46)}px` }}
        >
          <span className="text-[10px] font-bold text-[var(--text-secondary)]">
            {isRightHand
              ? lang === 'bm'
                ? 'Tangan 2'
                : 'Hand 2'
              : lang === 'bm'
                ? 'Tangan 1'
                : 'Hand 1'}
          </span>
        </div>
      </div>
    );
  };

  const firstHandCount = Math.min(5, totalFingers);
  const secondHandCount = Math.max(0, totalFingers - 5);

  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 p-3 sm:p-4 space-y-3">
      {/* Top Coaching Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--brand-soft)] px-2.5 py-1 text-xs font-extrabold text-[var(--brand-strong)] tabular-nums">
            {t.quest.keepInHeadLabel}: <strong className="text-sm">{start}</strong>
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--text-secondary)]">
            <Hand className="h-3.5 w-3.5 text-[var(--accent-amber)]" aria-hidden="true" />
            {allDone
              ? `${start} ${isAdd ? '+' : '-'} ${totalFingers} = ${finalResult}`
              : t.quest.tapFingerPrompt}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-xs font-extrabold text-[var(--text-primary)] tabular-nums">
            {t.quest.fingersTappedLabel}: {tappedCount} / {totalFingers}
          </span>
          {tappedCount > 0 && (
            <button
              type="button"
              onClick={handleReset}
              aria-label={t.quest.resetBoardBtn}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2 py-1 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
            >
              <RotateCcw className="h-3 w-3" />
              {t.quest.resetBoardBtn}
            </button>
          )}
        </div>
      </div>

      {/* Illustrated Interactive Hands */}
      <div className="flex flex-wrap items-end justify-center gap-4 py-1">
        {renderHand(0, firstHandCount, false)}
        {secondHandCount > 0 && renderHand(5, secondHandCount, true)}
      </div>

      {/* Celebratory Live Formula Pill when all fingers tapped */}
      {allDone && (
        <div className="quest-pop flex items-center justify-center gap-2 rounded-lg bg-[var(--brand-soft)] px-3 py-2 text-xs sm:text-sm font-extrabold text-[var(--brand-strong)] tabular-nums">
          <Sparkles className="h-4 w-4 text-[var(--accent-amber)]" aria-hidden="true" />
          <span>
            {start} {isAdd ? '+' : '−'} {totalFingers} = {finalResult}
          </span>
        </div>
      )}
    </div>
  );
}
