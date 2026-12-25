import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Coins,
  Compass,
  HelpCircle,
  MapPin,
  Minus,
  Plus,
  Receipt,
  RotateCcw,
  Ruler,
  Scale,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';
import type {
  E10Data,
  E6Data,
  E7Data,
  E8Data,
  E9Data,
} from '../../../data/blueprintQuestionGen';
import type { BilingualText, ErrorType, Lang } from '../../../types/math';
import { MathExpr } from '../../MathExpr';
import type { EngineComponentProps } from './EnginesA';

function bi(text: BilingualText, lang: Lang): string {
  return text[lang];
}

function formatRM(cents: number): string {
  const safe = Math.max(0, Math.round(cents));
  const rm = Math.floor(safe / 100);
  const sen = safe % 100;
  return `RM${rm}.${String(sen).padStart(2, '0')}`;
}

function safeFraction(num: number, den: number): string {
  return `frac(${num},${den})`;
}

/* -------------------------------------------------------------------------- */
/*  E6: PathBoardEngine — Checkpoints, Coordinate Grid & Division Stepping    */
/* -------------------------------------------------------------------------- */

export const PathBoardEngine: React.FC<EngineComponentProps> = ({
  question,
  lang,
  hintLevel,
  disabled = false,
  onAnswer,
}) => {
  const data = question.data as unknown as E6Data;
  const mode = data.mode ?? 'checkpoints';
  const checkpoints = useMemo(() => data.checkpoints ?? [], [data.checkpoints]);
  const gridSize = Math.max(4, Math.min(8, data.gridSize ?? 6));
  const targetCoord = data.targetCoord ?? { x: 2, y: 3 };

  // Coordinate mode state
  const [selectedCoord, setSelectedCoord] = useState<{ x: number; y: number } | null>(null);
  const [coordFeedback, setCoordFeedback] = useState<{
    correct: boolean;
    message: BilingualText;
  } | null>(null);

  // Checkpoint / division-remainder mode state
  const [stepIdx, setStepIdx] = useState(0);
  const [solvedSteps, setSolvedSteps] = useState<number[]>([]);
  const [stepFeedback, setStepFeedback] = useState<{
    correct: boolean;
    message: BilingualText;
    pickedIndex: number;
  } | null>(null);
  const [firstError, setFirstError] = useState<ErrorType | null>(null);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    setSelectedCoord(null);
    setCoordFeedback(null);
    setStepIdx(0);
    setSolvedSteps([]);
    setStepFeedback(null);
    setFirstError(null);
    setCompleted(false);
  }, [question.id]);

  if (mode === 'coordinate') {
    const svgSize = 312;
    const pad = 34;
    const span = svgSize - pad * 2;
    const cell = span / gridSize;

    const toSvgX = (x: number) => pad + x * cell;
    const toSvgY = (y: number) => svgSize - pad - y * cell;

    const adjustCoord = (dx: number, dy: number) => {
      if (disabled || completed) return;
      const base = selectedCoord ?? { x: 0, y: 0 };
      const nx = Math.max(0, Math.min(gridSize, base.x + dx));
      const ny = Math.max(0, Math.min(gridSize, base.y + dy));
      setSelectedCoord({ x: nx, y: ny });
      setCoordFeedback(null);
    };

    const handleCheckCoord = () => {
      if (disabled || !selectedCoord || completed) return;
      const isCorrect =
        selectedCoord.x === targetCoord.x && selectedCoord.y === targetCoord.y;
      if (isCorrect) {
        setCompleted(true);
        const message: BilingualText = {
          bm: `Tepat! Titik (${targetCoord.x}, ${targetCoord.y}) ditemui.`,
          en: `Spot on! You found (${targetCoord.x}, ${targetCoord.y}).`,
        };
        setCoordFeedback({ correct: true, message });
        onAnswer({
          correct: true,
          studentAnswer: `(${selectedCoord.x}, ${selectedCoord.y})`,
          correctAnswer: `(${targetCoord.x}, ${targetCoord.y})`,
          errorType: firstError,
          usedVisualStrategy: true,
        });
        return;
      }

      const isSwapped =
        selectedCoord.x === targetCoord.y && selectedCoord.y === targetCoord.x;
      const errorType: ErrorType = isSwapped
        ? 'reading_scale'
        : Math.abs(selectedCoord.x - targetCoord.x) + Math.abs(selectedCoord.y - targetCoord.y) === 1
          ? 'off_by_one'
          : 'reading_scale';
      if (!firstError) setFirstError(errorType);

      const message: BilingualText = isSwapped
        ? {
            bm: `Hampir! Kamu menukar x dan y. Ingat: jalan kanan (${targetCoord.x}) dahulu, baru naik atas (${targetCoord.y}).`,
            en: `Almost! You swapped x and y. Remember: go right (${targetCoord.x}) first, then up (${targetCoord.y}).`,
          }
        : {
            bm: `Titik kamu ialah (${selectedCoord.x}, ${selectedCoord.y}). Cuba semak paksi mendatar (x) dahulu, kemudian menegak (y).`,
            en: `Your point is (${selectedCoord.x}, ${selectedCoord.y}). Check the horizontal (x) axis first, then vertical (y).`,
          };

      setCoordFeedback({ correct: false, message });
      onAnswer({
        correct: false,
        studentAnswer: `(${selectedCoord.x}, ${selectedCoord.y})`,
        correctAnswer: `(${targetCoord.x}, ${targetCoord.y})`,
        errorType,
        usedVisualStrategy: true,
        wrongExplanation: message,
      });
    };

    const gridIndices = Array.from({ length: gridSize + 1 }, (_, i) => i);

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-sm">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
            <Compass className="h-4 w-4 text-[var(--brand-primary)]" />
            {lang === 'bm'
              ? 'Ketik persilangan (x, y) pada grid koordinat'
              : 'Tap the (x, y) intersection on the coordinate grid'}
          </span>
          <span className="rounded-lg bg-[var(--bg-surface)] px-2.5 py-1 font-mono text-sm font-bold text-[var(--brand-strong)] tabular-nums">
            {selectedCoord ? `(${selectedCoord.x}, ${selectedCoord.y})` : '(?, ?)'}
          </span>
        </div>

        <div className="flex flex-col items-center gap-4 md:flex-row md:items-start md:justify-center">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 shadow-sm">
            <svg
              viewBox={`0 0 ${svgSize} ${svgSize}`}
              className="h-[296px] w-[296px] max-w-full select-none rounded-xl sm:h-[312px] sm:w-[312px]"
              role="group"
              aria-label={lang === 'bm' ? 'Grid koordinat interaktif' : 'Interactive coordinate grid'}
            >
              <defs>
                <radialGradient id="map-parchment" cx="50%" cy="45%" r="72%">
                  <stop offset="0%" stopColor="rgba(254,243,199,0.28)" />
                  <stop offset="100%" stopColor="rgba(180,130,60,0.14)" />
                </radialGradient>
              </defs>
              {/* Treasure map parchment surface */}
              <rect
                x={toSvgX(0) - 8}
                y={toSvgY(gridSize) - 8}
                width={span + 16}
                height={span + 16}
                rx="10"
                fill="url(#map-parchment)"
                stroke="rgba(180,130,60,0.45)"
                strokeWidth="1.2"
                strokeDasharray="6 3"
              />
              {/* Compass rose detail (top-right margin) */}
              <g transform={`translate(${svgSize - 24}, 22)`} opacity="0.72" aria-hidden="true">
                <circle r="11" fill="var(--bg-surface)" stroke="#b45309" strokeWidth="1.2" />
                <polygon points="0,-9 2.6,-1.5 0,0 -2.6,-1.5" fill="#dc2626" />
                <polygon points="0,9 2.6,1.5 0,0 -2.6,1.5" fill="var(--text-secondary)" />
                <polygon points="9,0 1.5,2.2 0,0 1.5,-2.2" fill="#b45309" />
                <polygon points="-9,0 -1.5,2.2 0,0 -1.5,-2.2" fill="#b45309" />
                <circle r="1.4" fill="#fef3c7" stroke="#78350f" strokeWidth="0.6" />
              </g>
              {/* Grid lines */}
              {gridIndices.map((i) => (
                <g key={i}>
                  <line
                    x1={toSvgX(i)}
                    y1={toSvgY(0)}
                    x2={toSvgX(i)}
                    y2={toSvgY(gridSize)}
                    stroke="var(--border-subtle)"
                    strokeWidth={i === 0 ? 2.5 : 1}
                  />
                  <line
                    x1={toSvgX(0)}
                    y1={toSvgY(i)}
                    x2={toSvgX(gridSize)}
                    y2={toSvgY(i)}
                    stroke="var(--border-subtle)"
                    strokeWidth={i === 0 ? 2.5 : 1}
                  />
                  <text
                    x={toSvgX(i)}
                    y={toSvgY(0) + 18}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="700"
                    fill="var(--text-secondary)"
                  >
                    {i}
                  </text>
                  <text
                    x={toSvgX(0) - 16}
                    y={toSvgY(i) + 4}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="700"
                    fill="var(--text-secondary)"
                  >
                    {i}
                  </text>
                </g>
              ))}

              {/* Axis labels */}
              <text
                x={toSvgX(gridSize) + 16}
                y={toSvgY(0) + 4}
                fontSize="12"
                fontWeight="800"
                fill="var(--brand-primary)"
              >
                x
              </text>
              <text
                x={toSvgX(0)}
                y={toSvgY(gridSize) - 14}
                textAnchor="middle"
                fontSize="12"
                fontWeight="800"
                fill="var(--brand-primary)"
              >
                y
              </text>

              {/* Hint guides when hintLevel >= 1 or after wrong guess */}
              {(hintLevel >= 1 || (coordFeedback && !coordFeedback.correct)) && (
                <g opacity="0.65">
                  <line
                    x1={toSvgX(targetCoord.x)}
                    y1={toSvgY(0)}
                    x2={toSvgX(targetCoord.x)}
                    y2={toSvgY(hintLevel >= 2 ? targetCoord.y : Math.min(1, targetCoord.y))}
                    stroke="var(--brand-primary)"
                    strokeWidth="2.5"
                    strokeDasharray="5 4"
                  />
                  {hintLevel >= 2 && (
                    <line
                      x1={toSvgX(0)}
                      y1={toSvgY(targetCoord.y)}
                      x2={toSvgX(targetCoord.x)}
                      y2={toSvgY(targetCoord.y)}
                      stroke="var(--accent-amber)"
                      strokeWidth="2.5"
                      strokeDasharray="5 4"
                    />
                  )}
                </g>
              )}

              {/* Selected guide lines */}
              {selectedCoord && (
                <g>
                  <line
                    x1={toSvgX(selectedCoord.x)}
                    y1={toSvgY(0)}
                    x2={toSvgX(selectedCoord.x)}
                    y2={toSvgY(selectedCoord.y)}
                    stroke="var(--accent-amber)"
                    strokeWidth="2"
                    strokeDasharray="4 3"
                  />
                  <line
                    x1={toSvgX(0)}
                    y1={toSvgY(selectedCoord.y)}
                    x2={toSvgX(selectedCoord.x)}
                    y2={toSvgY(selectedCoord.y)}
                    stroke="var(--accent-amber)"
                    strokeWidth="2"
                    strokeDasharray="4 3"
                  />
                </g>
              )}

              {/* Target marker revealed on completion */}
              {completed && (
                <circle
                  cx={toSvgX(targetCoord.x)}
                  cy={toSvgY(targetCoord.y)}
                  r="12"
                  fill="var(--brand-soft)"
                  stroke="var(--brand-primary)"
                  strokeWidth="2.5"
                />
              )}

              {/* Interactive intersection targets */}
              {gridIndices.map((x) =>
                gridIndices.map((y) => {
                  const isSelected = selectedCoord?.x === x && selectedCoord?.y === y;
                  return (
                    <g
                      key={`${x}-${y}`}
                      role="button"
                      tabIndex={disabled || completed ? -1 : 0}
                      aria-label={`(${x}, ${y})`}
                      onClick={() => {
                        if (disabled || completed) return;
                        setSelectedCoord({ x, y });
                        setCoordFeedback(null);
                      }}
                      onKeyDown={(e) => {
                        if ((e.key === 'Enter' || e.key === ' ') && !disabled && !completed) {
                          e.preventDefault();
                          setSelectedCoord({ x, y });
                          setCoordFeedback(null);
                        }
                      }}
                      className="cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--brand-primary)]"
                    >
                      <circle cx={toSvgX(x)} cy={toSvgY(y)} r="16" fill="transparent" />
                      <circle
                        cx={toSvgX(x)}
                        cy={toSvgY(y)}
                        r={isSelected ? 8 : 3.5}
                        fill={
                          isSelected
                            ? completed
                              ? 'var(--brand-primary)'
                              : 'var(--accent-amber)'
                            : 'var(--text-secondary)'
                        }
                        opacity={isSelected ? 1 : 0.45}
                      />
                    </g>
                  );
                })
              )}
            </svg>
          </div>

          <div className="w-full max-w-xs space-y-3">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wide text-[var(--text-secondary)]">
                {lang === 'bm' ? 'Kawalan Halus' : 'Fine Adjust'}
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-[var(--text-primary)]">
                  {lang === 'bm' ? 'Kanan (x)' : 'Right (x)'}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={disabled || completed}
                    onClick={() => adjustCoord(-1, 0)}
                    className="min-h-[44px] min-w-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-base font-bold text-[var(--text-primary)] disabled:opacity-50"
                  >
                    −
                  </button>
                  <span className="w-7 text-center font-mono text-base font-extrabold tabular-nums">
                    {selectedCoord?.x ?? 0}
                  </span>
                  <button
                    type="button"
                    disabled={disabled || completed}
                    onClick={() => adjustCoord(1, 0)}
                    className="min-h-[44px] min-w-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-base font-bold text-[var(--text-primary)] disabled:opacity-50"
                  >
                    +
                  </button>
                </div>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-[var(--text-primary)]">
                  {lang === 'bm' ? 'Atas (y)' : 'Up (y)'}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={disabled || completed}
                    onClick={() => adjustCoord(0, -1)}
                    className="min-h-[44px] min-w-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-base font-bold text-[var(--text-primary)] disabled:opacity-50"
                  >
                    −
                  </button>
                  <span className="w-7 text-center font-mono text-base font-extrabold tabular-nums">
                    {selectedCoord?.y ?? 0}
                  </span>
                  <button
                    type="button"
                    disabled={disabled || completed}
                    onClick={() => adjustCoord(0, 1)}
                    className="min-h-[44px] min-w-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-base font-bold text-[var(--text-primary)] disabled:opacity-50"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={disabled || !selectedCoord || completed}
              onClick={handleCheckCoord}
              className="w-full min-h-[48px] rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-sm font-bold text-[var(--bg-canvas)] hover:bg-[var(--brand-strong)] disabled:opacity-50"
            >
              {lang === 'bm' ? 'Semak Titik Koordinat' : 'Check Coordinate'}
            </button>

            {coordFeedback && (
              <div
                className={`rounded-xl border p-3 text-sm font-medium ${
                  coordFeedback.correct
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                    : 'border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                }`}
              >
                {bi(coordFeedback.message, lang)}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Checkpoints / division-remainder stepping board
  const activeStep = checkpoints[Math.min(stepIdx, Math.max(0, checkpoints.length - 1))];

  const handlePickOption = (optIdx: number) => {
    if (disabled || completed || !activeStep) return;
    const picked = activeStep.options[optIdx];
    const isCorrect = optIdx === activeStep.correctIndex;

    if (isCorrect) {
      const nextSolved = solvedSteps.includes(stepIdx) ? solvedSteps : [...solvedSteps, stepIdx];
      setSolvedSteps(nextSolved);
      const isLast = stepIdx >= checkpoints.length - 1;
      const msg: BilingualText = isLast
        ? {
            bm: 'Tahniah! Avatar berjaya sampai ke garisan penamat!',
            en: 'Awesome! Your avatar reached the finish line!',
          }
        : {
            bm: 'Betul! Avatar melangkah ke batu seterusnya.',
            en: 'Correct! Your avatar steps forward to the next stone.',
          };
      setStepFeedback({ correct: true, message: msg, pickedIndex: optIdx });

      if (isLast) {
        setCompleted(true);
        onAnswer({
          correct: true,
          studentAnswer: bi(picked.label, lang),
          correctAnswer: bi(question.answerLabel, lang),
          errorType: firstError,
          usedVisualStrategy: hintLevel > 0,
        });
      } else {
        setStepIdx((prev) => prev + 1);
      }
      return;
    }

    const err: ErrorType = picked.errorType ?? 'careless_calc';
    if (!firstError) setFirstError(err);
    const msg: BilingualText = {
      bm: `Belum tepat — avatar kekal di sini dulu. Petunjuk: ${activeStep.hint.bm}`,
      en: `Not quite yet — avatar stays here for now. Hint: ${activeStep.hint.en}`,
    };
    setStepFeedback({ correct: false, message: msg, pickedIndex: optIdx });
    onAnswer({
      correct: false,
      studentAnswer: bi(picked.label, lang),
      correctAnswer: bi(activeStep.options[activeStep.correctIndex]?.label ?? question.answerLabel, lang),
      errorType: err,
      usedVisualStrategy: hintLevel > 0,
      wrongExplanation: msg,
    });
  };

  return (
    <div className="space-y-4">
      {/* Visual stepping path */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4">
        <div className="mb-2 flex items-center justify-between text-xs font-bold text-[var(--text-secondary)]">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-[var(--brand-primary)]" />
            {mode === 'division-remainder'
              ? lang === 'bm'
                ? 'Laluan Lompatan Bahagi & Baki'
                : 'Division & Remainder Stepping Path'
              : lang === 'bm'
                ? 'Laluan Pos Pemeriksaan'
                : 'Checkpoint Path'}
          </span>
          <span className="tabular-nums">
            {solvedSteps.length}/{checkpoints.length}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex h-11 min-w-[44px] items-center justify-center rounded-full border-2 border-[var(--brand-primary)] bg-[var(--brand-soft)] px-2 text-xs font-extrabold text-[var(--brand-strong)]">
            {lang === 'bm' ? 'Mula' : 'Start'}
          </div>
          {checkpoints.map((cp, idx) => {
            const isDone = solvedSteps.includes(idx);
            const isCurrent = !completed && idx === stepIdx;
            return (
              <React.Fragment key={cp.id}>
                <ArrowRight className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" />
                <div
                  className={`flex h-11 min-w-[44px] items-center justify-center gap-1 rounded-full border-2 px-3 text-xs font-extrabold transition-[border-color,background-color,color] ${
                    isDone
                      ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--bg-canvas)]'
                      : isCurrent
                        ? 'border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] text-[var(--accent-amber)] scale-105'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                  }`}
                >
                  {isDone ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : isCurrent ? (
                    <span aria-label={lang === 'bm' ? 'Kedudukan semasa' : 'Current step'}>
                      ● {idx + 1}
                    </span>
                  ) : (
                    <span>{idx + 1}</span>
                  )}
                </div>
              </React.Fragment>
            );
          })}
          <ArrowRight className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" />
          <div
            className={`flex h-11 min-w-[44px] items-center justify-center rounded-full border-2 px-2.5 text-xs font-extrabold ${
              completed
                ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--bg-canvas)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            <Trophy className="h-4 w-4" />
          </div>
        </div>
      </div>

      {activeStep && !completed && (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-full bg-[var(--accent-amber-soft)] px-2.5 py-1 text-xs font-bold text-[var(--accent-amber)]">
              {lang === 'bm'
                ? `Langkah ${stepIdx + 1} daripada ${checkpoints.length}`
                : `Step ${stepIdx + 1} of ${checkpoints.length}`}
            </span>
          </div>
          <p className="text-base font-bold text-[var(--text-primary)]">
            <MathExpr expr={bi(activeStep.prompt, lang)} />
          </p>

          {(hintLevel >= 1 || (stepFeedback && !stepFeedback.correct)) && (
            <div className="rounded-xl border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] px-3 py-2 text-xs font-medium text-[var(--accent-amber)]">
              <MathExpr expr={bi(activeStep.hint, lang)} />
            </div>
          )}

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {activeStep.options.map((opt, idx) => {
              const wasWrong =
                stepFeedback && !stepFeedback.correct && stepFeedback.pickedIndex === idx;
              return (
                <button
                  key={`${stepIdx}-${idx}`}
                  type="button"
                  disabled={disabled}
                  onClick={() => handlePickOption(idx)}
                  className={`min-h-[48px] rounded-xl border px-4 py-2.5 text-left text-sm font-bold transition-colors disabled:opacity-50 ${
                    wasWrong
                      ? 'border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)]'
                  }`}
                >
                  <MathExpr expr={bi(opt.label, lang)} />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {stepFeedback && (
        <div
          className={`flex items-start gap-2 rounded-xl border p-3 text-sm font-medium ${
            stepFeedback.correct
              ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]'
              : 'border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)]'
          }`}
        >
          {stepFeedback.correct ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span>
            <MathExpr expr={bi(stepFeedback.message, lang)} />
          </span>
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  E7: ShopSimulationEngine — Malaysian RM/sen Notes, Coins & Receipt        */
/* -------------------------------------------------------------------------- */

const MYR_NOTES = [
  { cents: 5000, label: 'RM50', style: { backgroundImage: 'linear-gradient(135deg, #0d9488 0%, #0f766e 60%, #115e59 100%)', borderColor: '#0f3f3c', color: '#f0fdfa', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.35), 0 3px 6px rgba(15,23,42,0.2)' } },
  { cents: 2000, label: 'RM20', style: { backgroundImage: 'linear-gradient(135deg, #f59e0b 0%, #d97706 60%, #b45309 100%)', borderColor: '#78350f', color: '#1c1917', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.45), 0 3px 6px rgba(15,23,42,0.18)' } },
  { cents: 1000, label: 'RM10', style: { backgroundImage: 'linear-gradient(135deg, #ef4444 0%, #dc2626 60%, #b91c1c 100%)', borderColor: '#7f1d1d', color: '#fef2f2', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.35), 0 3px 6px rgba(15,23,42,0.2)' } },
  { cents: 500, label: 'RM5', style: { backgroundImage: 'linear-gradient(135deg, #16a34a 0%, #15803d 60%, #166534 100%)', borderColor: '#14532d', color: '#f0fdf4', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.35), 0 3px 6px rgba(15,23,42,0.2)' } },
  { cents: 100, label: 'RM1', style: { backgroundImage: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 60%, #1e40af 100%)', borderColor: '#1e3a8a', color: '#eff6ff', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.35), 0 3px 6px rgba(15,23,42,0.2)' } },
] as const;

const MYR_COINS = [
  { cents: 50, label: '50 sen', style: { backgroundImage: 'radial-gradient(circle at 32% 28%, #fef08a 0%, #eab308 55%, #a16207 100%)', borderColor: '#713f12', color: '#1c1917', boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.6), 0 2px 4px rgba(15,23,42,0.22)' } },
  { cents: 20, label: '20 sen', style: { backgroundImage: 'radial-gradient(circle at 32% 28%, #fde68a 0%, #d97706 58%, #92400e 100%)', borderColor: '#78350f', color: '#1c1917', boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.55), 0 2px 4px rgba(15,23,42,0.22)' } },
  { cents: 10, label: '10 sen', style: { backgroundImage: 'radial-gradient(circle at 32% 28%, #f8fafc 0%, #cbd5e1 55%, #64748b 100%)', borderColor: '#334155', color: '#0f172a', boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.75), 0 2px 4px rgba(15,23,42,0.2)' } },
  { cents: 5, label: '5 sen', style: { backgroundImage: 'radial-gradient(circle at 32% 28%, #f1f5f9 0%, #94a3b8 58%, #475569 100%)', borderColor: '#1e293b', color: '#0f172a', boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.65), 0 2px 4px rgba(15,23,42,0.2)' } },
] as const;

export const ShopSimulationEngine: React.FC<EngineComponentProps> = ({
  question,
  lang,
  hintLevel,
  disabled = false,
  onAnswer,
}) => {
  const data = question.data as unknown as E7Data;
  const mode = data.mode ?? 'pay';
  const [tray, setTray] = useState<number[]>([]);
  const [inputMode, setInputMode] = useState<'cash' | 'keypad'>('cash');
  const [keypadValue, setKeypadValue] = useState('');
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    message: BilingualText;
  } | null>(null);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    setTray([]);
    setInputMode('cash');
    setKeypadValue('');
    setFeedback(null);
    setCompleted(false);
  }, [question.id]);

  const cashTotalCents = tray.reduce((sum, c) => sum + c, 0);
  const parsedKeypadCents = useMemo(() => {
    const cleaned = keypadValue.replace(/[^\d.]/g, '');
    if (!cleaned) return 0;
    const val = Number.parseFloat(cleaned);
    if (!Number.isFinite(val)) return 0;
    return Math.round(val * 100);
  }, [keypadValue]);

  const activeTotalCents = inputMode === 'cash' ? cashTotalCents : parsedKeypadCents;
  const discountAmountCents =
    mode === 'discount' && data.discountPct
      ? Math.round((data.priceCents * data.discountPct) / 100)
      : 0;

  const addDenom = (cents: number) => {
    if (disabled || completed) return;
    setTray((prev) => [...prev, cents]);
    setFeedback(null);
  };

  const removeAt = (idx: number) => {
    if (disabled || completed) return;
    setTray((prev) => prev.filter((_, i) => i !== idx));
    setFeedback(null);
  };

  const handleCheck = () => {
    if (disabled || completed) return;
    const diff = activeTotalCents - data.targetCents;
    if (diff === 0) {
      setCompleted(true);
      const msg: BilingualText = {
        bm: `Tepat! Jumlah ${formatRM(data.targetCents)} sepadan dengan resit.`,
        en: `Exact! ${formatRM(data.targetCents)} matches the receipt.`,
      };
      setFeedback({ correct: true, message: msg });
      onAnswer({
        correct: true,
        studentAnswer: formatRM(activeTotalCents),
        correctAnswer: formatRM(data.targetCents),
        errorType: null,
        usedVisualStrategy: inputMode === 'cash',
      });
      return;
    }

    const absDiff = Math.abs(diff);
    let errorType: ErrorType = 'careless_calc';
    if (mode === 'discount' && activeTotalCents === data.priceCents) {
      errorType = 'operation_choice';
    } else if (mode === 'change' && activeTotalCents === data.priceCents) {
      errorType = 'operation_choice';
    } else if (absDiff === 10 || absDiff === 100 || absDiff === 1000) {
      errorType = 'place_value';
    } else if (absDiff <= 5) {
      errorType = 'off_by_one';
    }

    const moreOrLessBm = diff > 0 ? `terlebih ${formatRM(absDiff)}` : `kurang ${formatRM(absDiff)}`;
    const moreOrLessEn = diff > 0 ? `${formatRM(absDiff)} too much` : `${formatRM(absDiff)} short`;
    const msg: BilingualText = {
      bm: `Jumlah kamu ${formatRM(activeTotalCents)} (${moreOrLessBm}). Semak semula harga dan baki pada resit.`,
      en: `Your total is ${formatRM(activeTotalCents)} (${moreOrLessEn}). Recheck the receipt price and change.`,
    };
    setFeedback({ correct: false, message: msg });
    onAnswer({
      correct: false,
      studentAnswer: formatRM(activeTotalCents),
      correctAnswer: formatRM(data.targetCents),
      errorType,
      usedVisualStrategy: inputMode === 'cash',
      wrongExplanation: msg,
    });
  };

  return (
    <div className="space-y-4">
      {/* Item & visual receipt strip */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[var(--text-secondary)]">
              <Receipt className="h-4 w-4 text-[var(--brand-primary)]" />
              {mode === 'change'
                ? lang === 'bm'
                  ? 'Resit & Baki'
                  : 'Receipt & Change'
                : mode === 'discount'
                  ? lang === 'bm'
                    ? 'Harga Diskaun'
                    : 'Discount Price'
                  : lang === 'bm'
                    ? 'Kaunter Bayaran'
                    : 'Payment Counter'}
            </span>
            {mode === 'discount' && data.discountPct && (
              <span className="rounded-full bg-[var(--danger-soft)] px-2.5 py-0.5 text-xs font-extrabold text-[var(--danger)]">
                −{data.discountPct}%
              </span>
            )}
          </div>
          <div className="text-base font-extrabold text-[var(--text-primary)]">
            {bi(data.itemName, lang)}
          </div>
          <div className="space-y-1 text-sm tabular-nums text-[var(--text-secondary)]">
            <div className="flex justify-between">
              <span>{lang === 'bm' ? 'Harga asal' : 'Price'}</span>
              <span className="font-bold text-[var(--text-primary)]">{formatRM(data.priceCents)}</span>
            </div>
            {mode === 'change' && typeof data.paidCents === 'number' && (
              <div className="flex justify-between">
                <span>{lang === 'bm' ? 'Wang diberi' : 'Cash paid'}</span>
                <span className="font-bold text-[var(--brand-strong)]">{formatRM(data.paidCents)}</span>
              </div>
            )}
            {mode === 'discount' && hintLevel >= 2 && (
              <div className="flex justify-between text-[var(--accent-amber)]">
                <span>{lang === 'bm' ? `Potongan ${data.discountPct}%` : `${data.discountPct}% off`}</span>
                <span className="font-bold">−{formatRM(discountAmountCents)}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-dashed border-[var(--border-subtle)] pt-1.5 font-bold text-[var(--text-primary)]">
              <span>
                {mode === 'change'
                  ? lang === 'bm'
                    ? 'Baki perlu pulang'
                    : 'Change needed'
                  : mode === 'discount'
                    ? lang === 'bm'
                      ? 'Harga selepas diskaun'
                      : 'Final price'
                    : lang === 'bm'
                      ? 'Jumlah bayar'
                      : 'Amount to pay'}
              </span>
              <span className={completed ? 'text-[var(--brand-primary)]' : 'text-[var(--text-secondary)]'}>
                {completed ? formatRM(data.targetCents) : 'RM?.??'}
              </span>
            </div>
          </div>
        </div>

        {/* Active tray / readout */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[var(--text-secondary)]">
              <Coins className="h-4 w-4 text-[var(--accent-amber)]" />
              {lang === 'bm' ? 'Jumlah Anda' : 'Your Amount'}
            </span>
            <span className="font-mono text-xl font-extrabold text-[var(--brand-strong)] tabular-nums">
              {formatRM(activeTotalCents)}
            </span>
          </div>

          {inputMode === 'cash' ? (
            <div className="min-h-[56px] flex flex-wrap gap-1.5 rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-2">
              {tray.length === 0 ? (
                <span className="text-xs font-medium text-[var(--text-secondary)] self-center px-1">
                  {lang === 'bm'
                    ? 'Ketik wang kertas atau syiling di bawah untuk tambah.'
                    : 'Tap notes or coins below to add.'}
                </span>
              ) : (
                tray.map((cents, idx) => (
                  <button
                    key={`${cents}-${idx}`}
                    type="button"
                    disabled={disabled || completed}
                    onClick={() => removeAt(idx)}
                    title={lang === 'bm' ? 'Ketik untuk buang' : 'Tap to remove'}
                    className="min-h-[44px] rounded-lg border border-[var(--brand-primary)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-extrabold text-[var(--text-primary)] tabular-nums hover:border-[var(--danger)] hover:text-[var(--danger)]"
                  >
                    {cents >= 100 ? `RM${cents / 100}` : `${cents}s`} ×
                  </button>
                ))
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-base font-extrabold text-[var(--text-secondary)]">RM</span>
              <input
                type="text"
                inputMode="decimal"
                value={keypadValue}
                disabled={disabled || completed}
                onChange={(e) => {
                  const val = e.target.value.replace(/[^\d.]/g, '');
                  setKeypadValue(val);
                  setFeedback(null);
                }}
                placeholder="0.00"
                className="min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 font-mono text-base font-bold text-[var(--text-primary)] tabular-nums"
              />
            </div>
          )}

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              disabled={disabled || completed}
              onClick={() => {
                setInputMode((m) => (m === 'cash' ? 'keypad' : 'cash'));
                setFeedback(null);
              }}
              className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 text-xs font-bold text-[var(--text-primary)]"
            >
              {inputMode === 'cash'
                ? lang === 'bm'
                  ? 'Taip RM'
                  : 'Type RM'
                : lang === 'bm'
                  ? 'Guna Wang'
                  : 'Use Cash'}
            </button>
            <button
              type="button"
              disabled={disabled || completed}
              onClick={() => {
                setTray([]);
                setKeypadValue('');
                setFeedback(null);
              }}
              className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 text-xs font-bold text-[var(--text-secondary)]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {lang === 'bm' ? 'Kosongkan' : 'Clear'}
            </button>
          </div>
        </div>
      </div>

      {/* Note & coin palette */}
      {inputMode === 'cash' && (
        <div className="space-y-2.5">
          <div className="flex flex-wrap gap-2">
            {MYR_NOTES.map((note) => (
              <button
                key={note.cents}
                type="button"
                disabled={disabled || completed}
                onClick={() => addDenom(note.cents)}
                style={note.style}
                className="relative min-h-[48px] min-w-[78px] overflow-hidden rounded-xl border-2 px-3.5 py-2 text-sm font-extrabold tabular-nums transition-transform hover:-translate-y-0.5 active:scale-95 disabled:opacity-50"
              >
                <span aria-hidden="true" className="pointer-events-none absolute inset-1 rounded-lg border border-white/30" />
                <span className="relative">{note.label}</span>
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {MYR_COINS.map((coin) => (
              <button
                key={coin.cents}
                type="button"
                disabled={disabled || completed}
                onClick={() => addDenom(coin.cents)}
                style={coin.style}
                className="min-h-[46px] min-w-[70px] rounded-full border-2 px-3.5 py-1.5 text-xs font-extrabold tabular-nums transition-transform hover:-translate-y-0.5 active:scale-95 disabled:opacity-50"
              >
                {coin.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <button
        type="button"
        disabled={disabled || completed}
        onClick={handleCheck}
        className="w-full min-h-[48px] rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-sm font-bold text-[var(--bg-canvas)] hover:bg-[var(--brand-strong)] disabled:opacity-50"
      >
        {mode === 'change'
          ? lang === 'bm'
            ? 'Semak Baki Wang'
            : 'Check Change'
          : lang === 'bm'
            ? 'Semak Bayaran'
            : 'Check Payment'}
      </button>

      {feedback && (
        <div
          className={`flex items-start gap-2 rounded-xl border p-3 text-sm font-medium ${
            feedback.correct
              ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]'
              : 'border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
          }`}
        >
          {feedback.correct ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span>{bi(feedback.message, lang)}</span>
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  E8: ToolBuilderEngine — Analog Clock, Ruler & Mass/Volume Scale           */
/* -------------------------------------------------------------------------- */

export const ToolBuilderEngine: React.FC<EngineComponentProps> = ({
  question,
  lang,
  hintLevel,
  disabled = false,
  onAnswer,
}) => {
  const data = question.data as unknown as E8Data;
  const mode = data.mode ?? 'clock';

  // Clock state
  const initHour = data.startHour ?? 7;
  const initMin = data.startMinute ?? 0;
  const [hour, setHour] = useState(initHour);
  const [minute, setMinute] = useState(initMin);
  const [showDigital, setShowDigital] = useState(false);

  // Ruler / scale state
  const step = Math.max(0.1, data.step || 1);
  const maxScale = Math.max(step, data.maxScale || 10);
  const [value, setValue] = useState(0);

  const [feedback, setFeedback] = useState<{
    correct: boolean;
    message: BilingualText;
  } | null>(null);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    setHour(data.startHour ?? 7);
    setMinute(data.startMinute ?? 0);
    setShowDigital(false);
    setValue(0);
    setFeedback(null);
    setCompleted(false);
  }, [question.id, data.startHour, data.startMinute]);

  if (mode === 'clock') {
    const targetH = ((data.targetHour ?? 8) % 12) || 12;
    const targetM = ((data.targetMinute ?? 0) % 60 + 60) % 60;

    const addMinutes = (delta: number) => {
      if (disabled || completed) return;
      const total = ((hour % 12) * 60 + minute + delta + 720) % 720;
      const nh = Math.floor(total / 60) || 12;
      const nm = total % 60;
      setHour(nh);
      setMinute(nm);
      setFeedback(null);
    };

    const normH = (hour % 12) || 12;
    const minAngle = (minute * 6 - 90) * (Math.PI / 180);
    const hrAngle = (((normH % 12) + minute / 60) * 30 - 90) * (Math.PI / 180);
    const tMinAngle = (targetM * 6 - 90) * (Math.PI / 180);
    const tHrAngle = (((targetH % 12) + targetM / 60) * 30 - 90) * (Math.PI / 180);

    const fmtClock = (h: number, m: number) =>
      `${((h % 12) || 12)}:${String(m).padStart(2, '0')}`;

    const handleCheckClock = () => {
      if (disabled || completed) return;
      const isCorrect = normH === targetH && minute === targetM;
      if (isCorrect) {
        setCompleted(true);
        const msg: BilingualText = {
          bm: `Tepat! Jam menunjukkan ${fmtClock(targetH, targetM)}.`,
          en: `Exact! The clock shows ${fmtClock(targetH, targetM)}.`,
        };
        setFeedback({ correct: true, message: msg });
        onAnswer({
          correct: true,
          studentAnswer: fmtClock(normH, minute),
          correctAnswer: fmtClock(targetH, targetM),
          errorType: null,
          usedVisualStrategy: true,
        });
        return;
      }

      const errorType: ErrorType = 'reading_scale';
      const msg: BilingualText = {
        bm: `Jarum kamu pada ${fmtClock(normH, minute)}. Garisan putus-putus menunjukkan kedudukan sasaran — semak jarum pendek (jam) dan panjang (minit).`,
        en: `Your hands show ${fmtClock(normH, minute)}. The dashed guide highlights the target — check the short (hour) and long (minute) hands.`,
      };
      setFeedback({ correct: false, message: msg });
      onAnswer({
        correct: false,
        studentAnswer: fmtClock(normH, minute),
        correctAnswer: fmtClock(targetH, targetM),
        errorType,
        usedVisualStrategy: true,
        wrongExplanation: msg,
      });
    };

    const showTargetGuide = completed || (feedback && !feedback.correct) || hintLevel >= 2;

    return (
      <div className="space-y-4">
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
          <div className="rounded-full border-2 border-[#b45309]/50 bg-[var(--bg-surface)] p-1.5 shadow-[0_10px_22px_rgba(15,23,42,0.18)]">
            <svg viewBox="0 0 220 220" className="h-52 w-52 sm:h-56 sm:w-56" role="img" aria-label={lang === 'bm' ? 'Jam analog interaktif' : 'Interactive analog clock'}>
              <defs>
                <linearGradient id="clock-brass" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#fef08a" />
                  <stop offset="32%" stopColor="#d97706" />
                  <stop offset="68%" stopColor="#92400e" />
                  <stop offset="100%" stopColor="#fcd34d" />
                </linearGradient>
                <radialGradient id="clock-dial" cx="38%" cy="32%" r="72%">
                  <stop offset="0%" stopColor="#fffdf7" />
                  <stop offset="72%" stopColor="#f8f2e4" />
                  <stop offset="100%" stopColor="#e7dcc3" />
                </radialGradient>
                <radialGradient id="clock-pin" cx="35%" cy="30%" r="70%">
                  <stop offset="0%" stopColor="#fef08a" />
                  <stop offset="60%" stopColor="#b45309" />
                  <stop offset="100%" stopColor="#78350f" />
                </radialGradient>
              </defs>
              {/* Polished brass outer bezel */}
              <circle cx="110" cy="110" r="105" fill="url(#clock-brass)" stroke="#78350f" strokeWidth="1.5" />
              <circle
                cx="110"
                cy="110"
                r="96"
                fill="url(#clock-dial)"
                stroke="#92400e"
                strokeWidth="1.8"
              />
              {/* Subtle inner gilt ring */}
              <circle cx="110" cy="110" r="80" fill="none" stroke="#d97706" strokeWidth="0.8" opacity="0.35" />
              {/* 60 ticks */}
              {Array.from({ length: 60 }, (_, i) => {
                const isHourTick = i % 5 === 0;
                const ang = (i * 6 - 90) * (Math.PI / 180);
                const rOuter = 93;
                const rInner = isHourTick ? 82 : 88.5;
                return (
                  <line
                    key={i}
                    x1={110 + Math.cos(ang) * rInner}
                    y1={110 + Math.sin(ang) * rInner}
                    x2={110 + Math.cos(ang) * rOuter}
                    y2={110 + Math.sin(ang) * rOuter}
                    stroke={isHourTick ? '#1e293b' : '#64748b'}
                    strokeWidth={isHourTick ? 2.6 : 1}
                    strokeLinecap="round"
                    opacity={isHourTick ? 1 : 0.65}
                  />
                );
              })}
              {/* Numerals */}
              {Array.from({ length: 12 }, (_, i) => {
                const n = i + 1;
                const ang = (n * 30 - 90) * (Math.PI / 180);
                return (
                  <text
                    key={n}
                    x={110 + Math.cos(ang) * 69}
                    y={110 + Math.sin(ang) * 69 + 5}
                    textAnchor="middle"
                    fontSize="14"
                    fontWeight="800"
                    fill="#1e293b"
                  >
                    {n}
                  </text>
                );
              })}
              {/* Target ghost hands */}
              {showTargetGuide && (
                <g opacity="0.72">
                  <line
                    x1="110"
                    y1="110"
                    x2={110 + Math.cos(tHrAngle) * 46}
                    y2={110 + Math.sin(tHrAngle) * 46}
                    stroke="#0d9488"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeDasharray="4 4"
                  />
                  <line
                    x1="110"
                    y1="110"
                    x2={110 + Math.cos(tMinAngle) * 72}
                    y2={110 + Math.sin(tMinAngle) * 72}
                    stroke="#0d9488"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeDasharray="4 4"
                  />
                </g>
              )}
              {/* Student hour hand (subtle shadow + glossy dark slate) */}
              <line
                x1="111.5"
                y1="112"
                x2={111.5 + Math.cos(hrAngle) * 46}
                y2={112 + Math.sin(hrAngle) * 46}
                stroke="rgba(15,23,42,0.22)"
                strokeWidth="7"
                strokeLinecap="round"
              />
              <line
                x1="110"
                y1="110"
                x2={110 + Math.cos(hrAngle) * 46}
                y2={110 + Math.sin(hrAngle) * 46}
                stroke="#0f172a"
                strokeWidth="6.2"
                strokeLinecap="round"
              />
              {/* Student minute hand (glossy amber-bronze) */}
              <line
                x1="111.5"
                y1="112"
                x2={111.5 + Math.cos(minAngle) * 72}
                y2={112 + Math.sin(minAngle) * 72}
                stroke="rgba(120,53,15,0.24)"
                strokeWidth="4.8"
                strokeLinecap="round"
              />
              <line
                x1="110"
                y1="110"
                x2={110 + Math.cos(minAngle) * 72}
                y2={110 + Math.sin(minAngle) * 72}
                stroke="#d97706"
                strokeWidth="4"
                strokeLinecap="round"
              />
              {/* Brass center cap */}
              <circle cx="110" cy="110" r="7" fill="url(#clock-pin)" stroke="#78350f" strokeWidth="1.2" />
              <circle cx="108.5" cy="108.5" r="2" fill="#fef9c3" opacity="0.85" />
            </svg>
          </div>

          <div className="w-full max-w-xs space-y-3">
            <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--text-secondary)]">
                <Clock className="h-4 w-4 text-[var(--brand-primary)]" />
                {lang === 'bm' ? 'Bacaan Semasa' : 'Current Time'}
              </span>
              {showDigital || hintLevel >= 1 || completed ? (
                <span className="font-mono text-lg font-extrabold text-[var(--brand-strong)] tabular-nums">
                  {fmtClock(normH, minute)}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowDigital(true)}
                  className="min-h-[44px] inline-flex items-center px-2 text-xs font-bold text-[var(--brand-primary)] underline"
                >
                  {lang === 'bm' ? 'Tunjuk digital' : 'Show digital'}
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={disabled || completed}
                onClick={() => addMinutes(60)}
                className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm font-bold text-[var(--text-primary)] hover:bg-[var(--brand-soft)] disabled:opacity-50"
              >
                +1 {lang === 'bm' ? 'jam' : 'hr'}
              </button>
              <button
                type="button"
                disabled={disabled || completed}
                onClick={() => addMinutes(-60)}
                className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm font-bold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] disabled:opacity-50"
              >
                −1 {lang === 'bm' ? 'jam' : 'hr'}
              </button>
              <button
                type="button"
                disabled={disabled || completed}
                onClick={() => addMinutes(5)}
                className="min-h-[44px] rounded-xl border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] px-3 text-sm font-bold text-[var(--accent-amber)] disabled:opacity-50"
              >
                +5 min
              </button>
              <button
                type="button"
                disabled={disabled || completed}
                onClick={() => addMinutes(-5)}
                className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm font-bold text-[var(--text-primary)] disabled:opacity-50"
              >
                −5 min
              </button>
              <button
                type="button"
                disabled={disabled || completed}
                onClick={() => addMinutes(1)}
                className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 text-xs font-bold text-[var(--text-primary)] disabled:opacity-50"
              >
                +1 min
              </button>
              <button
                type="button"
                disabled={disabled || completed}
                onClick={() => addMinutes(-1)}
                className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 text-xs font-bold text-[var(--text-primary)] disabled:opacity-50"
              >
                −1 min
              </button>
            </div>

            <button
              type="button"
              disabled={disabled || completed}
              onClick={handleCheckClock}
              className="w-full min-h-[48px] rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-sm font-bold text-[var(--bg-canvas)] hover:bg-[var(--brand-strong)] disabled:opacity-50"
            >
              {lang === 'bm' ? 'Semak Masa' : 'Check Time'}
            </button>
          </div>
        </div>

        {feedback && (
          <div
            className={`rounded-xl border p-3 text-sm font-medium ${
              feedback.correct
                ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                : 'border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
            }`}
          >
            {bi(feedback.message, lang)}
          </div>
        )}
      </div>
    );
  }

  // Ruler or Mass/Volume Scale
  const targetVal = data.targetValue ?? Math.round(maxScale / 2);
  const precision = step < 1 ? 1 : 0;
  const roundVal = (n: number) => Number(Math.max(0, Math.min(maxScale, n)).toFixed(precision));
  const majorStep = step < 1 ? 1 : Math.max(step, Math.round(maxScale / 5 / step) * step);

  const handleAdjust = (delta: number) => {
    if (disabled || completed) return;
    setValue((prev) => roundVal(prev + delta));
    setFeedback(null);
  };

  const handleCheckScale = () => {
    if (disabled || completed) return;
    const isCorrect = Math.abs(value - targetVal) < 0.001;
    if (isCorrect) {
      setCompleted(true);
      const msg: BilingualText = {
        bm: `Tepat! Bacaan ialah ${targetVal} ${data.unitLabel}.`,
        en: `Exact! The reading is ${targetVal} ${data.unitLabel}.`,
      };
      setFeedback({ correct: true, message: msg });
      onAnswer({
        correct: true,
        studentAnswer: `${value} ${data.unitLabel}`,
        correctAnswer: `${targetVal} ${data.unitLabel}`,
        errorType: null,
        usedVisualStrategy: true,
      });
      return;
    }

    const isUnitMismatch =
      Math.abs(value * 10 - targetVal) < 0.01 || Math.abs(value / 10 - targetVal) < 0.01;
    const errorType: ErrorType = isUnitMismatch ? 'unit_error' : 'reading_scale';
    const msg: BilingualText = isUnitMismatch
      ? {
          bm: `Bacaan kamu ${value} ${data.unitLabel}. Berhati-hati dengan unit (${data.unitLabel}) — perhatikan beza 10×!`,
          en: `Your reading is ${value} ${data.unitLabel}. Watch the unit (${data.unitLabel}) — check the 10× difference!`,
        }
      : {
          bm: `Penanda kamu pada ${value} ${data.unitLabel}. Garisan hijau menunjukkan senggatan sasaran — kira semula senggatan skala!`,
          en: `Your marker is at ${value} ${data.unitLabel}. The green tick highlights the target — recount the scale marks!`,
        };
    setFeedback({ correct: false, message: msg });
    onAnswer({
      correct: false,
      studentAnswer: `${value} ${data.unitLabel}`,
      correctAnswer: `${targetVal} ${data.unitLabel}`,
      errorType,
      usedVisualStrategy: true,
      wrongExplanation: msg,
    });
  };

  const pct = Math.max(0, Math.min(100, (value / maxScale) * 100));
  const targetPct = Math.max(0, Math.min(100, (targetVal / maxScale) * 100));
  const showTargetTick = completed || (feedback && !feedback.correct);

  const majorTicks: number[] = [];
  for (let v = 0; v <= maxScale + 0.0001; v += majorStep) {
    majorTicks.push(Number(v.toFixed(precision)));
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[var(--text-secondary)]">
            {mode === 'ruler' ? (
              <Ruler className="h-4 w-4 text-[var(--brand-primary)]" />
            ) : (
              <Scale className="h-4 w-4 text-[var(--brand-primary)]" />
            )}
            {mode === 'ruler'
              ? lang === 'bm'
                ? 'Pembaris Interaktif'
                : 'Interactive Ruler'
              : lang === 'bm'
                ? 'Skala / Penyukat Interaktif'
                : 'Interactive Scale / Beaker'}
          </span>
          <span className="rounded-lg bg-[var(--bg-surface)] px-3 py-1 font-mono text-base font-extrabold text-[var(--brand-strong)] tabular-nums">
            {value} {data.unitLabel}
          </span>
        </div>

        {/* SVG Ruler / Scale bar */}
        <svg
          viewBox="0 0 360 110"
          className="h-28 w-full select-none rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[inset_0_1px_3px_rgba(15,23,42,0.08)]"
          role="img"
          aria-label={mode === 'ruler' ? 'Ruler' : 'Scale'}
        >
          <defs>
            <linearGradient id="scale-fill-gold" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fde68a" />
              <stop offset="48%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
          </defs>
          {/* Active bar / object with glossy sheen */}
          <rect
            x="24"
            y="22"
            width={Math.max(4, (pct / 100) * 312)}
            height="24"
            rx="6"
            fill="url(#scale-fill-gold)"
            stroke="#78350f"
            strokeWidth="1"
          />
          <rect
            x="26"
            y="24"
            width={Math.max(0, (pct / 100) * 312 - 4)}
            height="6"
            rx="3"
            fill="#ffffff"
            opacity="0.34"
          />
          {/* Baseline */}
          <line x1="24" y1="62" x2="336" y2="62" stroke="var(--text-primary)" strokeWidth="2.5" />

          {/* Minor & major ticks */}
          {Array.from({ length: Math.min(60, Math.round(maxScale / step)) + 1 }, (_, i) => {
            const v = roundVal(i * step);
            const x = 24 + (v / maxScale) * 312;
            const isMajor = majorTicks.some((mt) => Math.abs(mt - v) < 0.001);
            return (
              <g key={i}>
                <line
                  x1={x}
                  y1="62"
                  x2={x}
                  y2={isMajor ? 82 : 72}
                  stroke={isMajor ? 'var(--text-primary)' : 'var(--text-secondary)'}
                  strokeWidth={isMajor ? 2 : 1}
                />
                {isMajor && (
                  <text
                    x={x}
                    y="98"
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="700"
                    fill="var(--text-secondary)"
                  >
                    {v}
                  </text>
                )}
              </g>
            );
          })}

          {/* Student pointer */}
          <line
            x1={24 + (pct / 100) * 312}
            y1="14"
            x2={24 + (pct / 100) * 312}
            y2="76"
            stroke="var(--accent-amber)"
            strokeWidth="3"
          />

          {/* Target highlight tick after wrong check */}
          {showTargetTick && (
            <line
              x1={24 + (targetPct / 100) * 312}
              y1="12"
              x2={24 + (targetPct / 100) * 312}
              y2="86"
              stroke="var(--brand-primary)"
              strokeWidth="3"
              strokeDasharray="4 3"
            />
          )}
        </svg>

        {/* Accessible range slider */}
        <input
          type="range"
          min={0}
          max={maxScale}
          step={step}
          value={value}
          disabled={disabled || completed}
          onChange={(e) => {
            setValue(roundVal(Number(e.target.value)));
            setFeedback(null);
          }}
          className="w-full accent-[var(--brand-primary)] min-h-[44px]"
          aria-label={data.unitLabel}
        />

        <div className="flex flex-wrap justify-center gap-2">
          <button
            type="button"
            disabled={disabled || completed}
            onClick={() => handleAdjust(-majorStep)}
            className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm font-bold text-[var(--text-primary)] disabled:opacity-50"
          >
            −{majorStep} {data.unitLabel}
          </button>
          <button
            type="button"
            disabled={disabled || completed}
            onClick={() => handleAdjust(-step)}
            className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm font-bold text-[var(--text-primary)] disabled:opacity-50"
          >
            −{step}
          </button>
          <button
            type="button"
            disabled={disabled || completed}
            onClick={() => handleAdjust(step)}
            className="min-h-[44px] rounded-xl border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] px-3 text-sm font-bold text-[var(--accent-amber)] disabled:opacity-50"
          >
            +{step}
          </button>
          <button
            type="button"
            disabled={disabled || completed}
            onClick={() => handleAdjust(majorStep)}
            className="min-h-[44px] rounded-xl border border-[var(--brand-primary)] bg-[var(--brand-soft)] px-3 text-sm font-bold text-[var(--brand-strong)] disabled:opacity-50"
          >
            +{majorStep} {data.unitLabel}
          </button>
        </div>
      </div>

      <button
        type="button"
        disabled={disabled || completed}
        onClick={handleCheckScale}
        className="w-full min-h-[48px] rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-sm font-bold text-[var(--bg-canvas)] hover:bg-[var(--brand-strong)] disabled:opacity-50"
      >
        {lang === 'bm' ? 'Semak Bacaan' : 'Check Reading'}
      </button>

      {feedback && (
        <div
          className={`rounded-xl border p-3 text-sm font-medium ${
            feedback.correct
              ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]'
              : 'border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
          }`}
        >
          {bi(feedback.message, lang)}
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  E9: FractionVisualEngine — Tap-to-Shade Bar/Pie, Subdivider & Add Bars    */
/* -------------------------------------------------------------------------- */

function FractionPieSvg({
  parts,
  shaded,
  interactive,
  onToggle,
}: {
  parts: number;
  shaded: boolean[];
  interactive: boolean;
  onToggle: (idx: number) => void;
}) {
  const cx = 100;
  const cy = 100;
  const r = 84;
  return (
    <svg viewBox="0 0 200 200" className="h-48 w-48 select-none drop-shadow-[0_6px_12px_rgba(15,23,42,0.16)]" role="img" aria-label="Fraction pie">
      <defs>
        <radialGradient id="pie-filled" cx="38%" cy="32%" r="72%">
          <stop offset="0%" stopColor="#5eead4" />
          <stop offset="52%" stopColor="#0d9488" />
          <stop offset="100%" stopColor="#115e59" />
        </radialGradient>
        <radialGradient id="pie-empty" cx="42%" cy="36%" r="68%">
          <stop offset="0%" stopColor="var(--bg-surface)" />
          <stop offset="100%" stopColor="var(--bg-subtle)" />
        </radialGradient>
      </defs>
      {Array.from({ length: parts }, (_, i) => {
        const startDeg = (i / parts) * 360 - 90;
        const endDeg = ((i + 1) / parts) * 360 - 90;
        const x1 = cx + r * Math.cos((startDeg * Math.PI) / 180);
        const y1 = cy + r * Math.sin((startDeg * Math.PI) / 180);
        const x2 = cx + r * Math.cos((endDeg * Math.PI) / 180);
        const y2 = cy + r * Math.sin((endDeg * Math.PI) / 180);
        const largeArc = endDeg - startDeg > 180 ? 1 : 0;
        const d =
          parts === 1
            ? `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx - 0.01} ${cy - r} Z`
            : `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
        const isFilled = shaded[i] ?? false;
        return (
          <path
            key={i}
            d={d}
            fill={isFilled ? 'url(#pie-filled)' : 'url(#pie-empty)'}
            stroke="var(--bg-surface)"
            strokeWidth="2.6"
            className={interactive ? 'cursor-pointer transition-opacity hover:opacity-90' : ''}
            onClick={() => {
              if (interactive) onToggle(i);
            }}
          />
        );
      })}
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke="var(--text-primary)"
        strokeWidth="2.2"
        pointerEvents="none"
      />
      <circle
        cx={cx}
        cy={cy}
        r={4.5}
        fill="var(--bg-surface)"
        stroke="var(--text-primary)"
        strokeWidth="1.5"
        pointerEvents="none"
      />
    </svg>
  );
}

export const FractionVisualEngine: React.FC<EngineComponentProps> = ({
  question,
  lang,
  hintLevel,
  disabled = false,
  onAnswer,
}) => {
  const data = question.data as unknown as E9Data;
  const mode = data.mode ?? 'shade';
  const baseParts = Math.max(2, Math.min(12, data.totalParts || 4));
  const targetNum = Math.max(0, data.targetNum ?? 1);
  const multiplier = Math.max(2, data.multiplier ?? 2);
  const secondNum = Math.max(0, data.secondNum ?? 1);

  const [subdiv, setSubdiv] = useState(1);
  const activeParts = mode === 'equiv' ? baseParts * subdiv : mode === 'add-bars' ? baseParts : baseParts;
  const [shadedCount, setShadedCount] = useState(0);
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    message: BilingualText;
  } | null>(null);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    setSubdiv(1);
    setShadedCount(0);
    setFeedback(null);
    setCompleted(false);
  }, [question.id]);

  const maxSlices = mode === 'add-bars' ? Math.max(baseParts, targetNum + secondNum) : activeParts;
  const shadedArr = Array.from({ length: maxSlices }, (_, i) => i < shadedCount);

  const handleToggleSlice = (idx: number) => {
    if (disabled || completed) return;
    setFeedback(null);
    setShadedCount((prev) => (idx < prev ? idx : idx + 1));
  };

  const handleSubdivide = (factor: number) => {
    if (disabled || completed) return;
    setSubdiv(factor);
    setShadedCount(0);
    setFeedback(null);
  };

  const handleCheck = () => {
    if (disabled || completed) return;

    let expectedParts = baseParts;
    let expectedNum = targetNum;
    if (mode === 'equiv') {
      expectedParts = baseParts * multiplier;
      expectedNum = targetNum * multiplier;
    } else if (mode === 'add-bars') {
      expectedParts = baseParts;
      expectedNum = targetNum + secondNum;
    }

    const isCorrect =
      mode === 'equiv'
        ? activeParts === expectedParts && shadedCount === expectedNum
        : shadedCount === expectedNum;

    if (isCorrect) {
      setCompleted(true);
      const msg: BilingualText = {
        bm:
          mode === 'equiv'
            ? `Betul! ${safeFraction(targetNum, baseParts)} = ${safeFraction(expectedNum, expectedParts)}.`
            : mode === 'add-bars'
              ? `Hebat! Jumlah lorekan ialah ${safeFraction(expectedNum, expectedParts)}.`
              : `Tepat! Kamu melorek ${safeFraction(expectedNum, expectedParts)}.`,
        en:
          mode === 'equiv'
            ? `Correct! ${safeFraction(targetNum, baseParts)} = ${safeFraction(expectedNum, expectedParts)}.`
            : mode === 'add-bars'
              ? `Great! The combined bar is ${safeFraction(expectedNum, expectedParts)}.`
              : `Exact! You shaded ${safeFraction(expectedNum, expectedParts)}.`,
      };
      setFeedback({ correct: true, message: msg });
      onAnswer({
        correct: true,
        studentAnswer: safeFraction(shadedCount, expectedParts),
        correctAnswer: safeFraction(expectedNum, expectedParts),
        errorType: null,
        usedVisualStrategy: true,
      });
      return;
    }

    const err: ErrorType =
      mode === 'equiv' && activeParts !== expectedParts
        ? 'fraction_denominator'
        : shadedCount === baseParts - targetNum
          ? 'fraction_denominator'
          : Math.abs(shadedCount - expectedNum) === 1
            ? 'off_by_one'
            : 'fraction_denominator';

    const msg: BilingualText =
      mode === 'equiv' && activeParts !== expectedParts
        ? {
            bm: `Tekan butang bahagi ×${multiplier} dahulu supaya penyebut berubah daripada ${baseParts} kepada ${expectedParts}.`,
            en: `Tap ×${multiplier} first so the denominator splits from ${baseParts} into ${expectedParts}.`,
          }
        : {
            bm: `Sekarang kamu melorek ${safeFraction(shadedCount, expectedParts)}. Semak semula pengangka (bahagian dilorek) dan penyebut (jumlah bahagian).`,
            en: `You currently shaded ${safeFraction(shadedCount, expectedParts)}. Recheck the numerator (shaded parts) and denominator (total parts).`,
          };

    setFeedback({ correct: false, message: msg });
    onAnswer({
      correct: false,
      studentAnswer: safeFraction(shadedCount, activeParts),
      correctAnswer: safeFraction(expectedNum, expectedParts),
      errorType: err,
      usedVisualStrategy: true,
      wrongExplanation: msg,
    });
  };

  return (
    <div className="space-y-4">
      {/* Reference bar(s) for equiv & add-bars */}
      {mode === 'equiv' && (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-[var(--text-secondary)]">
            <span>{lang === 'bm' ? 'Pecahan Rujukan' : 'Reference Fraction'}</span>
            <span className="text-sm font-extrabold text-[var(--brand-strong)]">
              <MathExpr expr={safeFraction(targetNum, baseParts)} />
            </span>
          </div>
          <div className="flex h-11 overflow-hidden rounded-xl border-2 border-[var(--text-primary)] shadow-[inset_0_2px_4px_rgba(15,23,42,0.12)]">
            {Array.from({ length: baseParts }, (_, i) => (
              <div
                key={i}
                style={
                  i < targetNum
                    ? {
                        backgroundImage:
                          'linear-gradient(180deg, #fde68a 0%, #f59e0b 48%, #b45309 100%)',
                        boxShadow: 'inset 0 1.5px 0 rgba(255,255,255,0.48)',
                      }
                    : undefined
                }
                className={`flex-1 border-r last:border-r-0 border-[var(--bg-surface)] ${
                  i < targetNum ? '' : 'bg-[var(--bg-surface)]'
                }`}
              />
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs font-bold text-[var(--text-secondary)]">
              {lang === 'bm' ? 'Pecahkan bar bawah:' : 'Subdivide lower bar:'}
            </span>
            {[2, 3].map((f) => (
              <button
                key={f}
                type="button"
                disabled={disabled || completed}
                onClick={() => handleSubdivide(f)}
                className={`min-h-[44px] rounded-xl border px-3.5 text-sm font-extrabold disabled:opacity-50 ${
                  subdiv === f
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--bg-canvas)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                }`}
              >
                ×{f}
              </button>
            ))}
            <button
              type="button"
              disabled={disabled || completed}
              onClick={() => handleSubdivide(1)}
              className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-bold text-[var(--text-secondary)]"
            >
              {lang === 'bm' ? 'Asal' : 'Reset'}
            </button>
          </div>
        </div>
      )}

      {mode === 'add-bars' && (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-3">
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-bold text-[var(--text-secondary)]">
              <span>{lang === 'bm' ? 'Bahagian Pertama' : 'First Bar'}</span>
              <MathExpr expr={safeFraction(targetNum, baseParts)} />
            </div>
            <div className="flex h-9 overflow-hidden rounded-lg border border-[var(--text-primary)] shadow-[inset_0_1px_3px_rgba(15,23,42,0.12)]">
              {Array.from({ length: baseParts }, (_, i) => (
                <div
                  key={i}
                  style={
                    i < targetNum
                      ? {
                          backgroundImage:
                            'linear-gradient(180deg, #5eead4 0%, #0d9488 45%, #115e59 100%)',
                          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.42)',
                        }
                      : undefined
                  }
                  className={`flex-1 border-r last:border-r-0 border-[var(--bg-surface)] ${
                    i < targetNum ? '' : 'bg-[var(--bg-surface)]'
                  }`}
                />
              ))}
            </div>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-bold text-[var(--text-secondary)]">
              <span>{lang === 'bm' ? 'Bahagian Kedua' : 'Second Bar'}</span>
              <MathExpr expr={safeFraction(secondNum, baseParts)} />
            </div>
            <div className="flex h-9 overflow-hidden rounded-lg border border-[var(--text-primary)] shadow-[inset_0_1px_3px_rgba(15,23,42,0.12)]">
              {Array.from({ length: baseParts }, (_, i) => (
                <div
                  key={i}
                  style={
                    i < secondNum
                      ? {
                          backgroundImage:
                            'linear-gradient(180deg, #fde68a 0%, #f59e0b 48%, #b45309 100%)',
                          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.48)',
                        }
                      : undefined
                  }
                  className={`flex-1 border-r last:border-r-0 border-[var(--bg-surface)] ${
                    i < secondNum ? '' : 'bg-[var(--bg-surface)]'
                  }`}
                />
              ))}
            </div>
          </div>
          {hintLevel >= 1 && (
            <div className="text-xs font-medium text-[var(--accent-amber)]">
              {lang === 'bm'
                ? `Gabungkan pengangka: ${targetNum} + ${secondNum}, penyebut kekal ${baseParts}.`
                : `Combine numerators: ${targetNum} + ${secondNum}, denominator stays ${baseParts}.`}
            </div>
          )}
        </div>
      )}

      {/* Interactive bar or pie */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wide text-[var(--text-secondary)]">
            {mode === 'add-bars'
              ? lang === 'bm'
                ? 'Lorek jumlah gabungan'
                : 'Shade the combined total'
              : lang === 'bm'
                ? 'Ketik untuk lorek bahagian'
                : 'Tap to shade slices'}
          </span>
          <span className="rounded-xl bg-[var(--brand-soft)] px-3 py-1 text-base font-extrabold text-[var(--brand-strong)]">
            <MathExpr expr={safeFraction(shadedCount, activeParts)} />
          </span>
        </div>

        {data.shape === 'pie' && mode === 'shade' ? (
          <div className="flex justify-center">
            <FractionPieSvg
              parts={activeParts}
              shaded={shadedArr}
              interactive={!disabled && !completed}
              onToggle={handleToggleSlice}
            />
          </div>
        ) : (
          <div className="flex h-14 w-full overflow-hidden rounded-xl border-2 border-[var(--text-primary)] shadow-[inset_0_2px_4px_rgba(15,23,42,0.14)]">
            {Array.from({ length: maxSlices }, (_, i) => (
              <button
                key={i}
                type="button"
                disabled={disabled || completed}
                onClick={() => handleToggleSlice(i)}
                aria-label={`${lang === 'bm' ? 'Bahagian' : 'Slice'} ${i + 1}`}
                style={
                  i < shadedCount
                    ? {
                        backgroundImage:
                          'linear-gradient(180deg, #5eead4 0%, #0d9488 45%, #115e59 100%)',
                        boxShadow: 'inset 0 1.5px 0 rgba(255,255,255,0.42)',
                      }
                    : undefined
                }
                className={`flex-1 min-w-[24px] border-r last:border-r-0 border-[var(--bg-surface)] transition-opacity ${
                  i < shadedCount
                    ? 'hover:opacity-90'
                    : 'bg-[var(--bg-subtle)] hover:bg-[var(--brand-soft)]'
                }`}
              />
            ))}
          </div>
        )}

        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={disabled || completed || shadedCount <= 0}
            onClick={() => {
              setShadedCount((c) => Math.max(0, c - 1));
              setFeedback(null);
            }}
            className="inline-flex min-h-[44px] min-w-[96px] items-center justify-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 text-sm font-bold text-[var(--text-primary)] disabled:opacity-50"
          >
            <Minus className="h-4 w-4" />1
          </button>
          <button
            type="button"
            disabled={disabled || completed || shadedCount >= maxSlices}
            onClick={() => {
              setShadedCount((c) => Math.min(maxSlices, c + 1));
              setFeedback(null);
            }}
            className="inline-flex min-h-[44px] min-w-[96px] items-center justify-center gap-1 rounded-xl border border-[var(--brand-primary)] bg-[var(--brand-soft)] px-3 text-sm font-bold text-[var(--brand-strong)] disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />1
          </button>
        </div>
      </div>

      <button
        type="button"
        disabled={disabled || completed}
        onClick={handleCheck}
        className="w-full min-h-[48px] rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-sm font-bold text-[var(--bg-canvas)] hover:bg-[var(--brand-strong)] disabled:opacity-50"
      >
        {lang === 'bm' ? 'Semak Pecahan' : 'Check Fraction'}
      </button>

      {feedback && (
        <div
          className={`rounded-xl border p-3 text-sm font-medium ${
            feedback.correct
              ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]'
              : 'border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
          }`}
        >
          <MathExpr expr={bi(feedback.message, lang)} />
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  E10: BossBattleEngine — 4-Step UASA/KBAT Solver                           */
/* -------------------------------------------------------------------------- */

const BOSS_STEPS: { num: 1 | 2 | 3 | 4; label: BilingualText }[] = [
  { num: 1, label: { bm: 'Faham & Maklumat', en: 'Understand & Clues' } },
  { num: 2, label: { bm: 'Pilih Operasi', en: 'Pick Operation' } },
  { num: 3, label: { bm: 'Kira', en: 'Calculate' } },
  { num: 4, label: { bm: 'Semak Unit & Jawapan', en: 'Check Unit & Answer' } },
];

export const BossBattleEngine: React.FC<EngineComponentProps> = ({
  question,
  lang,
  hintLevel,
  disabled = false,
  onAnswer,
}) => {
  const data = question.data as unknown as E10Data;
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedClues, setSelectedClues] = useState<number[]>([]);
  const [stepError, setStepError] = useState<{
    step: 2 | 3 | 4;
    message: BilingualText;
    pickedIdx: number;
  } | null>(null);
  const [firstErrorType, setFirstErrorType] = useState<ErrorType | null>(null);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    setStep(1);
    setSelectedClues([]);
    setStepError(null);
    setFirstErrorType(null);
    setCompleted(false);
  }, [question.id]);

  const toggleClue = (idx: number) => {
    if (disabled || completed) return;
    setSelectedClues((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const handleStepOption = (
    currentStep: 2 | 3 | 4,
    opt: { label: BilingualText; correct: boolean; errorType: ErrorType | null },
    idx: number
  ) => {
    if (disabled || completed) return;
    if (opt.correct) {
      setStepError(null);
      if (currentStep < 4) {
        setStep((currentStep + 1) as 2 | 3 | 4);
      } else {
        setCompleted(true);
        onAnswer({
          correct: true,
          studentAnswer: bi(opt.label, lang),
          correctAnswer: bi(question.answerLabel, lang),
          errorType: firstErrorType,
          usedVisualStrategy: selectedClues.length > 0 || hintLevel > 0,
        });
      }
      return;
    }

    const fallbackErr: ErrorType =
      currentStep === 2 ? 'operation_choice' : currentStep === 3 ? 'careless_calc' : 'unit_error';
    const err = opt.errorType ?? fallbackErr;
    if (!firstErrorType) setFirstErrorType(err);

    const msg: BilingualText =
      currentStep === 2
        ? {
            bm: 'Langkah 2 (Pilih Operasi) belum tepat. Baca semula petunjuk cerita — adakah jumlah digabung, dibandingkan, atau diagih?',
            en: 'Step 2 (Operation) is off. Reread the clues — are we combining, comparing, or sharing equally?',
          }
        : currentStep === 3
          ? {
              bm: 'Langkah 3 (Kiraan) ada sedikit kesilapan. Tak apa — betulkan langkah kiraan ini sahaja.',
              en: 'Step 3 (Calculation) has a small slip. No worries — fix just this calculation step.',
            }
          : {
              bm: 'Langkah 4 (Semak Unit & Jawapan) belum tepat. Perhatikan unit (RM / cm / kg / minit / biji) yang ditanya!',
              en: 'Step 4 (Unit & Answer) is off. Double-check the unit requested by the question!',
            };

    setStepError({ step: currentStep, message: msg, pickedIdx: idx });
    onAnswer({
      correct: false,
      studentAnswer: bi(opt.label, lang),
      correctAnswer: bi(question.answerLabel, lang),
      errorType: err,
      usedVisualStrategy: selectedClues.length > 0 || hintLevel > 0,
      wrongExplanation: msg,
    });
  };

  return (
    <div className="space-y-4">
      {/* 4-Step Tracker */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {BOSS_STEPS.map((s) => {
          const isDone = completed || s.num < step;
          const isCurrent = !completed && s.num === step;
          const hasError = stepError?.step === s.num;
          return (
            <div
              key={s.num}
              className={`rounded-xl border px-2.5 py-2 text-xs font-bold transition-colors ${
                hasError
                  ? 'border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)]'
                  : isDone
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                    : isCurrent
                      ? 'border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              <div className="flex items-center gap-1">
                {isDone ? <CheckCircle2 className="h-3.5 w-3.5 shrink-0" /> : <span>{s.num}.</span>}
                <span className="truncate">{bi(s.label, lang)}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Story Card */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4">
        <p className="text-sm sm:text-base font-semibold leading-relaxed text-[var(--text-primary)]">
          <MathExpr expr={bi(data.story, lang)} />
        </p>
      </div>

      {/* Step Panels */}
      {!completed && step === 1 && (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[var(--text-primary)]">
            <HelpCircle className="h-4 w-4 text-[var(--brand-primary)]" />
            {lang === 'bm'
              ? 'Langkah 1: Tandakan maklumat penting dalam soalan'
              : 'Step 1: Tap the key clues from the story'}
          </div>
          <div className="flex flex-wrap gap-2">
            {(data.clues ?? []).map((clue, idx) => {
              const active = selectedClues.includes(idx);
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={disabled}
                  onClick={() => toggleClue(idx)}
                  className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-sm font-semibold transition-colors ${
                    active
                      ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                  }`}
                >
                  <MathExpr expr={bi(clue, lang)} />
                </button>
              );
            })}
          </div>
          <button
            type="button"
            disabled={disabled}
            onClick={() => setStep(2)}
            className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-sm font-bold text-[var(--bg-canvas)] hover:bg-[var(--brand-strong)] disabled:opacity-50"
          >
            {lang === 'bm' ? 'Faham! Ke Langkah 2' : 'Got it! Go to Step 2'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {!completed && step >= 2 && (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
          <div className="text-sm font-extrabold text-[var(--text-primary)]">
            {step === 2
              ? lang === 'bm'
                ? 'Langkah 2: Pilih operasi / strategi yang betul'
                : 'Step 2: Choose the correct operation / strategy'
              : step === 3
                ? lang === 'bm'
                  ? 'Langkah 3: Kira nilai dengan teliti'
                  : 'Step 3: Calculate carefully'
                : lang === 'bm'
                  ? 'Langkah 4: Semak unit & jawapan akhir'
                  : 'Step 4: Verify the unit & final answer'}
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {(step === 2
              ? data.operationOptions
              : step === 3
                ? data.calcOptions
                : data.unitOptions
            ).map((opt, idx) => {
              const isWrongPick = stepError?.step === step && stepError.pickedIdx === idx;
              return (
                <button
                  key={`${step}-${idx}`}
                  type="button"
                  disabled={disabled}
                  onClick={() => handleStepOption(step as 2 | 3 | 4, opt, idx)}
                  className={`min-h-[48px] rounded-xl border px-4 py-2.5 text-left text-sm font-bold transition-colors disabled:opacity-50 ${
                    isWrongPick
                      ? 'border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)]'
                  }`}
                >
                  <MathExpr expr={bi(opt.label, lang)} />
                </button>
              );
            })}
          </div>

          {stepError && stepError.step === step && (
            <div className="flex items-start gap-2 rounded-xl border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] p-3 text-sm font-medium text-[var(--accent-amber)]">
              <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{bi(stepError.message, lang)}</span>
            </div>
          )}
        </div>
      )}

      {completed && (
        <div className="rounded-2xl border border-[var(--brand-primary)] bg-[var(--brand-soft)] p-4 space-y-2">
          <div className="inline-flex items-center gap-2 text-sm font-extrabold text-[var(--brand-strong)]">
            <Sparkles className="h-4 w-4" />
            {lang === 'bm' ? 'Semua 4 langkah selesai!' : 'All 4 steps completed!'}
          </div>
          <p className="text-sm text-[var(--text-primary)]">
            <MathExpr expr={bi(data.finalExplanation, lang)} />
          </p>
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  Dispatcher: EnginesBView (E6..E10)                                        */
/* -------------------------------------------------------------------------- */

export const EnginesBView: React.FC<EngineComponentProps> = (props) => {
  switch (props.question.engine) {
    case 'E6':
      return <PathBoardEngine {...props} />;
    case 'E7':
      return <ShopSimulationEngine {...props} />;
    case 'E8':
      return <ToolBuilderEngine {...props} />;
    case 'E9':
      return <FractionVisualEngine {...props} />;
    case 'E10':
      return <BossBattleEngine {...props} />;
    default:
      return <BossBattleEngine {...props} />;
  }
};
