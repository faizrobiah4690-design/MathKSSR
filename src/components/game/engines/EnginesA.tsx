import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  Undo2,
  AlertCircle,
} from 'lucide-react';
import type { BilingualText, ErrorType, Lang } from '../../../types/math';
import type {
  BlueprintQuestion,
  E1Data,
  E2Data,
  E3Data,
  E4Data,
  E5Data,
  EngineSubmitPayload,
} from '../../../data/blueprintQuestionGen';
import { MathExpr } from '../../MathExpr';

export interface EngineComponentProps {
  question: BlueprintQuestion;
  lang: Lang;
  hintLevel: 0 | 1 | 2 | 3;
  disabled?: boolean;
  onAnswer: (payload: EngineSubmitPayload) => void;
}

function t(text: BilingualText, lang: Lang): string {
  return lang === 'bm' ? text.bm : text.en;
}

// ============================================================
// E1 — Drag & Drop / Tap-to-Group Builder
// ============================================================
export const DragDropBuilderEngine: React.FC<EngineComponentProps> = ({
  question,
  lang,
  disabled = false,
  onAnswer,
}) => {
  const data = question.data as unknown as E1Data;
  const groupCount = Math.max(1, data.groupCount || 1);
  const [counts, setCounts] = useState<number[]>(() => Array(groupCount).fill(0));
  const [activeZone, setActiveZone] = useState<number>(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [checked, setChecked] = useState<boolean>(false);

  const placedTotal = counts.reduce((s, n) => s + n, 0);
  const remaining = Math.max(0, data.totalObjects - placedTotal);

  const addOne = (zoneIdx: number) => {
    if (disabled || checked) return;
    if (remaining <= 0) {
      setFeedback(
        lang === 'bm'
          ? `Semua ${data.totalObjects} ${data.itemLabel.bm} sudah diletakkan.`
          : `All ${data.totalObjects} ${data.itemLabel.en} are already placed.`
      );
      return;
    }
    setCounts((prev) => prev.map((c, i) => (i === zoneIdx ? c + 1 : c)));
    setActiveZone(zoneIdx);
    setFeedback(null);
  };

  const removeOne = (zoneIdx: number) => {
    if (disabled || checked) return;
    setCounts((prev) => prev.map((c, i) => (i === zoneIdx && c > 0 ? c - 1 : c)));
    setFeedback(null);
  };

  const handleReset = () => {
    if (disabled) return;
    setCounts(Array(groupCount).fill(0));
    setFeedback(null);
    setChecked(false);
  };

  const handleCheck = () => {
    if (disabled || checked) return;
    const wrongIdx = counts.findIndex((c) => c !== data.targetPerGroup);
    if (wrongIdx === -1 && placedTotal === data.totalObjects) {
      setChecked(true);
      setFeedback(null);
      onAnswer({
        correct: true,
        studentAnswer: counts.join(', '),
        correctAnswer: Array(groupCount).fill(data.targetPerGroup).join(', '),
        errorType: null,
        usedVisualStrategy: true,
      });
      return;
    }

    const wrongCount = wrongIdx >= 0 ? counts[wrongIdx] : 0;
    let errorType: ErrorType = 'careless_calc';
    let msgBm = '';
    let msgEn = '';

    if (placedTotal < data.totalObjects) {
      errorType = 'off_by_one';
      msgBm = `Masih ada ${remaining} ${data.itemLabel.bm} belum diagihkan. Agihkan semuanya dahulu!`;
      msgEn = `There are still ${remaining} ${data.itemLabel.en} left to place. Place them all first!`;
    } else if (groupCount > 1) {
      errorType = Math.abs(wrongCount - data.targetPerGroup) === 1 ? 'off_by_one' : 'operation_choice';
      msgBm = `${data.zoneLabel.bm} ${wrongIdx + 1} ada ${wrongCount}. Semua kumpulan mesti sama banyak (${data.targetPerGroup} setiap satu).`;
      msgEn = `${data.zoneLabel.en} ${wrongIdx + 1} has ${wrongCount}. All groups must be equal (${data.targetPerGroup} each).`;
    } else {
      errorType = 'off_by_one';
      msgBm = `Bilangan sekarang ialah ${placedTotal}, sasaran ialah ${data.targetPerGroup}.`;
      msgEn = `Current count is ${placedTotal}, target is ${data.targetPerGroup}.`;
    }

    setFeedback(lang === 'bm' ? msgBm : msgEn);
    onAnswer({
      correct: false,
      studentAnswer: counts.join(', '),
      correctAnswer: Array(groupCount).fill(data.targetPerGroup).join(', '),
      errorType,
      usedVisualStrategy: true,
      wrongExplanation: { bm: msgBm, en: msgEn },
    });
  };

  return (
    <div className="space-y-4">
      {question.promptMath && (
        <div className="flex justify-center">
          <MathExpr expr={question.promptMath} block size="lg" />
        </div>
      )}

      {/* Supply tray */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 sm:p-4">
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-sm font-semibold text-[var(--text-primary)]">
            {lang === 'bm' ? 'Baki di dulang' : 'Left in tray'}:{' '}
            <span className="tabular-nums text-[var(--brand-strong)]">{remaining}</span> / {data.totalObjects} {t(data.itemLabel, lang)}
          </span>
          <button
            type="button"
            onClick={() => addOne(activeZone)}
            disabled={disabled || checked || remaining <= 0}
            draggable={!disabled && !checked && remaining > 0}
            onDragStart={(e) => e.dataTransfer.setData('text/plain', 'item')}
            className="min-h-[44px] rounded-xl px-4 py-2 text-sm font-bold bg-[var(--brand-primary)] text-[var(--bg-surface)] shadow-sm disabled:opacity-40 cursor-pointer"
          >
            +1 → {t(data.zoneLabel, lang)} {activeZone + 1}
          </button>
        </div>
        <div className="flex flex-wrap gap-1.5 min-h-[28px]" aria-hidden="true">
          {Array.from({ length: Math.min(remaining, 24) }).map((_, i) => (
            <span
              key={i}
              draggable={!disabled && !checked}
              onDragStart={(e) => e.dataTransfer.setData('text/plain', 'item')}
              onClick={() => addOne(activeZone)}
              className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--accent-amber-soft)] border border-[var(--accent-amber)] text-xs font-bold text-[var(--accent-amber)] cursor-pointer select-none"
            >
              ●
            </span>
          ))}
        </div>
      </div>

      {/* Zones */}
      <div className={`grid gap-3 ${groupCount === 1 ? 'grid-cols-1' : groupCount === 2 ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3'}`}>
        {counts.map((c, idx) => {
          const isSelected = activeZone === idx;
          return (
            <div
              key={idx}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                addOne(idx);
              }}
              className={`rounded-2xl border-2 p-3 transition-colors ${
                isSelected
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
              }`}
            >
              <button
                type="button"
                onClick={() => setActiveZone(idx)}
                aria-pressed={isSelected}
                className="flex w-full min-h-[44px] items-center justify-between mb-2 rounded-lg text-left cursor-pointer"
              >
                <span className="text-xs sm:text-sm font-bold text-[var(--text-primary)]">
                  {t(data.zoneLabel, lang)} {idx + 1}
                </span>
                <span className="rounded-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] px-2.5 py-0.5 text-xs font-bold tabular-nums text-[var(--text-primary)]">
                  {c}
                </span>
              </button>

              <div className="flex flex-wrap gap-1.5 min-h-[40px] mb-2">
                {Array.from({ length: Math.min(c, 20) }).map((_, i) => (
                  <span
                    key={i}
                    className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--brand-primary)] text-[10px] font-bold text-[var(--bg-surface)]"
                  >
                    {i + 1}
                  </span>
                ))}
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    addOne(idx);
                  }}
                  disabled={disabled || checked || remaining <= 0}
                  className="flex-1 min-h-[44px] rounded-xl bg-[var(--brand-primary)] text-[var(--bg-surface)] text-sm font-bold disabled:opacity-40 cursor-pointer"
                >
                  +1
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeOne(idx);
                  }}
                  disabled={disabled || checked || c <= 0}
                  className="min-h-[44px] min-w-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] text-sm font-bold disabled:opacity-40 cursor-pointer"
                >
                  −1
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {feedback && (
        <div className="flex items-start gap-2 rounded-xl border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] p-3 text-sm font-medium text-[var(--text-primary)]">
          <AlertCircle className="h-5 w-5 shrink-0 text-[var(--accent-amber)] mt-0.5" />
          <span>{feedback}</span>
        </div>
      )}

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={handleCheck}
          disabled={disabled || checked}
          className="flex-1 min-h-[48px] rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-strong)] text-[var(--bg-surface)] font-bold text-base px-5 py-2.5 flex items-center justify-center gap-2 disabled:opacity-40 cursor-pointer"
        >
          <CheckCircle2 className="h-5 w-5" />
          {lang === 'bm' ? 'Semak Kumpulan' : 'Check Groups'}
        </button>
        <button
          type="button"
          onClick={handleReset}
          disabled={disabled}
          className="min-h-[48px] min-w-[48px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] font-semibold px-4 flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" />
          {lang === 'bm' ? 'Ulang' : 'Reset'}
        </button>
      </div>
    </div>
  );
};

// ============================================================
// E2 — Number Line Jump Engine
// ============================================================
export const NumberLineJumpEngine: React.FC<EngineComponentProps> = ({
  question,
  lang,
  disabled = false,
  onAnswer,
}) => {
  const data = question.data as unknown as E2Data;
  const isDec = Boolean(data.isDecimal);
  const fmt = (n: number) => (isDec ? n.toFixed(1) : String(Math.round(n)));
  const roundVal = (n: number) => (isDec ? Math.round(n * 10) / 10 : Math.round(n));

  const [pos, setPos] = useState<number>(data.start);
  const [hops, setHops] = useState<{ from: number; to: number; step: number }[]>([]);
  const [checked, setChecked] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const range = Math.max(1, data.max - data.min);
  const svgW = 520;
  const padX = 28;
  const lineY = 84;
  const xFor = (val: number) => padX + ((val - data.min) / range) * (svgW - padX * 2);

  const tickStep = useMemo(() => {
    if (isDec) return 0.5;
    if (range <= 20) return 2;
    if (range <= 40) return 5;
    return 10;
  }, [isDec, range]);

  const ticks = useMemo(() => {
    const list: number[] = [];
    for (let v = data.min; v <= data.max + 0.001; v += tickStep) {
      list.push(roundVal(v));
    }
    return list;
  }, [data.min, data.max, tickStep]);

  const doHop = (step: number) => {
    if (disabled || checked) return;
    const next = roundVal(Math.min(data.max, Math.max(data.min, pos + step)));
    if (next === pos) return;
    setHops((prev) => [...prev, { from: pos, to: next, step }]);
    setPos(next);
    setFeedback(null);
  };

  const handleUndo = () => {
    if (disabled || checked || hops.length === 0) return;
    const last = hops[hops.length - 1];
    setHops((prev) => prev.slice(0, -1));
    setPos(last.from);
    setFeedback(null);
  };

  const handleCheck = () => {
    if (disabled || checked) return;
    const diff = roundVal(pos - data.target);
    const isCorrect = Math.abs(diff) < 0.001;

    if (isCorrect) {
      setChecked(true);
      setFeedback(null);
      onAnswer({
        correct: true,
        studentAnswer: fmt(pos),
        correctAnswer: fmt(data.target),
        errorType: null,
        usedVisualStrategy: hops.length > 0,
      });
      return;
    }

    let errorType: ErrorType = 'careless_calc';
    let msgBm = '';
    let msgEn = '';

    if (Math.abs(diff) === (isDec ? 0.1 : 1)) {
      errorType = 'off_by_one';
      msgBm = `Hampir tepat! Kamu berhenti di ${fmt(pos)}, tersasar ${isDec ? '0.1' : '1'} sahaja daripada ${fmt(data.target)}.`;
      msgEn = `So close! You landed on ${fmt(pos)}, off by just ${isDec ? '0.1' : '1'} from ${fmt(data.target)}.`;
    } else if (!isDec && Math.abs(diff) === 10) {
      errorType = 'place_value';
      msgBm = `Tersasar 1 puluh (10)! Kamu di ${fmt(pos)}, sasaran ialah ${fmt(data.target)}.`;
      msgEn = `Off by 1 ten (10)! You are at ${fmt(pos)}, target is ${fmt(data.target)}.`;
    } else if ((data.target > data.start && pos < data.start) || (data.target < data.start && pos > data.start)) {
      errorType = 'operation_choice';
      msgBm = `Arah lompatan terbalik! Kamu di ${fmt(pos)}, cuba lompat ke arah ${data.target > data.start ? 'KANAN (+)' : 'KIRI (−)'}.`;
      msgEn = `Wrong jump direction! You went to ${fmt(pos)}; jump ${data.target > data.start ? 'RIGHT (+)' : 'LEFT (−)'}.`;
    } else {
      msgBm = `Kamu berhenti di ${fmt(pos)}. Bandingkan lengkok kamu dengan lengkok hijau menuju ${fmt(data.target)}.`;
      msgEn = `You landed on ${fmt(pos)}. Compare your arc with the green arc to ${fmt(data.target)}.`;
    }

    setFeedback(lang === 'bm' ? msgBm : msgEn);
    onAnswer({
      correct: false,
      studentAnswer: fmt(pos),
      correctAnswer: fmt(data.target),
      errorType,
      usedVisualStrategy: hops.length > 0,
      wrongExplanation: { bm: msgBm, en: msgEn },
    });
  };

  const makeArcPath = (from: number, to: number, height: number) => {
    const x1 = xFor(from);
    const x2 = xFor(to);
    const mid = (x1 + x2) / 2;
    return `M ${x1} ${lineY} Q ${mid} ${lineY - height} ${x2} ${lineY}`;
  };

  return (
    <div className="space-y-4">
      {question.promptMath && (
        <div className="flex justify-center">
          <MathExpr expr={question.promptMath} block size="lg" />
        </div>
      )}

      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 overflow-x-auto">
        <svg
          viewBox={`0 0 ${svgW} 122`}
          className="w-full min-w-[340px] h-auto"
          role="img"
          aria-label={lang === 'bm' ? 'Garis nombor interaktif' : 'Interactive number line'}
        >
          <defs>
            <linearGradient id="nl-rail" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--border-subtle)" />
              <stop offset="50%" stopColor="var(--text-secondary)" />
              <stop offset="100%" stopColor="var(--border-subtle)" />
            </linearGradient>
            <radialGradient id="nl-bead" cx="35%" cy="28%" r="70%">
              <stop offset="0%" stopColor="#5eead4" />
              <stop offset="55%" stopColor="#0d9488" />
              <stop offset="100%" stopColor="#115e59" />
            </radialGradient>
            <radialGradient id="nl-bead-err" cx="35%" cy="28%" r="70%">
              <stop offset="0%" stopColor="#fca5a5" />
              <stop offset="55%" stopColor="#dc2626" />
              <stop offset="100%" stopColor="#7f1d1d" />
            </radialGradient>
          </defs>
          {/* Base rail */}
          <rect
            x={padX - 6}
            y={lineY - 2.5}
            width={svgW - padX * 2 + 12}
            height={5}
            rx={2.5}
            fill="url(#nl-rail)"
          />
          {/* Ticks */}
          {ticks.map((v) => {
            const x = xFor(v);
            return (
              <g key={v}>
                <line
                  x1={x}
                  y1={lineY - 6}
                  x2={x}
                  y2={lineY + 6}
                  stroke="var(--text-secondary)"
                  strokeWidth={2}
                />
                <text
                  x={x}
                  y={lineY + 24}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="600"
                  fill="var(--text-secondary)"
                >
                  {fmt(v)}
                </text>
              </g>
            );
          })}

          {/* Student hop trail */}
          {hops.map((h, i) => (
            <path
              key={i}
              d={makeArcPath(h.from, h.to, Math.abs(h.step) >= 1 ? 36 : 22)}
              fill="none"
              stroke="var(--accent-amber)"
              strokeWidth={2.5}
              strokeDasharray="4 3"
            />
          ))}

          {/* Target arc revealed on check */}
          {checked && (
            <path
              d={makeArcPath(data.start, data.target, 56)}
              fill="none"
              stroke="var(--brand-primary)"
              strokeWidth={3}
            />
          )}

          {/* Start marker */}
          <circle
            cx={xFor(data.start)}
            cy={lineY}
            r={6}
            fill="var(--bg-surface)"
            stroke="var(--text-primary)"
            strokeWidth={2.5}
          />

          {/* Current glossy marker bead */}
          <ellipse cx={xFor(pos)} cy={lineY + 11} rx={9} ry={3} fill="rgba(15,23,42,0.18)" />
          <circle
            cx={xFor(pos)}
            cy={lineY}
            r={11}
            fill={checked && pos !== data.target ? 'url(#nl-bead-err)' : 'url(#nl-bead)'}
            stroke={checked && pos !== data.target ? '#7f1d1d' : '#134e4a'}
            strokeWidth={1.6}
          />
          <ellipse
            cx={xFor(pos) - 3.2}
            cy={lineY - 3.5}
            rx={3.4}
            ry={2}
            fill="#ffffff"
            opacity="0.72"
            transform={`rotate(-28 ${xFor(pos) - 3.2} ${lineY - 3.5})`}
          />
        </svg>

        <div className="mt-2 flex items-center justify-between text-sm px-1">
          <span className="text-[var(--text-secondary)]">
            {lang === 'bm' ? 'Mula' : 'Start'}: <strong className="tabular-nums text-[var(--text-primary)]">{fmt(data.start)}</strong>
          </span>
          <span className="font-bold text-[var(--brand-strong)] tabular-nums">
            {lang === 'bm' ? 'Sekarang' : 'Now'}: {fmt(pos)}
          </span>
        </div>
      </div>

      {/* Hop buttons */}
      <div className="flex flex-wrap justify-center gap-2">
        {data.stepSizes.map((step) => (
          <button
            key={step}
            type="button"
            onClick={() => doHop(step)}
            disabled={disabled || checked}
            className={`min-h-[48px] min-w-[72px] rounded-xl font-bold text-base px-4 py-2 border transition-colors cursor-pointer disabled:opacity-40 ${
              step > 0
                ? 'bg-[var(--brand-soft)] border-[var(--brand-primary)] text-[var(--brand-strong)]'
                : 'bg-[var(--accent-amber-soft)] border-[var(--accent-amber)] text-[var(--accent-amber)]'
            }`}
          >
            {step > 0 ? `+${step}` : `${step}`}
          </button>
        ))}
        <button
          type="button"
          onClick={handleUndo}
          disabled={disabled || checked || hops.length === 0}
          aria-label={lang === 'bm' ? 'Undur satu langkah' : 'Undo last jump'}
          className="min-h-[48px] min-w-[48px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] px-3 flex items-center justify-center gap-1 disabled:opacity-40 cursor-pointer"
        >
          <Undo2 className="h-4 w-4" />
        </button>
      </div>

      {feedback && (
        <div className="flex items-start gap-2 rounded-xl border border-[var(--danger)] bg-[var(--danger-soft)] p-3 text-sm font-medium text-[var(--text-primary)]">
          <AlertCircle className="h-5 w-5 shrink-0 text-[var(--danger)] mt-0.5" />
          <span>{feedback}</span>
        </div>
      )}

      <button
        type="button"
        onClick={handleCheck}
        disabled={disabled || checked}
        className="w-full min-h-[48px] rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-strong)] text-[var(--bg-surface)] font-bold text-base px-5 py-2.5 flex items-center justify-center gap-2 disabled:opacity-40 cursor-pointer"
      >
        <CheckCircle2 className="h-5 w-5" />
        {lang === 'bm' ? 'Semak Lompatan' : 'Check Jump'}
      </button>
    </div>
  );
};

// ============================================================
// E3 — Build-The-Number / Base-10 Regrouping Engine
// ============================================================
export const BuildTheNumberEngine: React.FC<EngineComponentProps> = ({
  question,
  lang,
  disabled = false,
  onAnswer,
}) => {
  const data = question.data as unknown as E3Data;
  const initVal = data.mode === 'build' ? 0 : data.a;
  const [thousands, setThousands] = useState<number>(data.showThousands ? Math.floor(initVal / 1000) : 0);
  const [hundreds, setHundreds] = useState<number>(
    data.showHundreds || data.showThousands ? Math.floor((initVal % 1000) / 100) : 0
  );
  const [tens, setTens] = useState<number>(Math.floor((initVal % 100) / 10));
  const [ones, setOnes] = useState<number>(initVal % 10);
  const [usedTrade, setUsedTrade] = useState<boolean>(false);
  const [tradeMsg, setTradeMsg] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [checked, setChecked] = useState<boolean>(false);

  const currentTotal = thousands * 1000 + hundreds * 100 + tens * 10 + ones;

  const tradeUp = () => {
    if (disabled || checked || ones < 10) return;
    setOnes((o) => o - 10);
    setTens((te) => te + 1);
    setUsedTrade(true);
    setTradeMsg(
      lang === 'bm'
        ? '10 sa telah ditukar menjadi 1 puluh!'
        : '10 ones traded into 1 ten!'
    );
  };

  const borrowDown = () => {
    if (disabled || checked || tens < 1) return;
    setTens((te) => te - 1);
    setOnes((o) => o + 10);
    setUsedTrade(true);
    setTradeMsg(
      lang === 'bm'
        ? '1 puluh dipinjam menjadi 10 sa! Puluh berkurang 1.'
        : '1 ten borrowed into 10 ones! Tens reduced by 1.'
    );
  };

  const handleCheck = () => {
    if (disabled || checked) return;
    if (currentTotal === data.target) {
      setChecked(true);
      setFeedback(null);
      onAnswer({
        correct: true,
        studentAnswer: String(currentTotal),
        correctAnswer: String(data.target),
        errorType: null,
        usedVisualStrategy: true,
      });
      return;
    }

    let errorType: ErrorType = 'place_value';
    let msgBm = `Jumlah blok kamu ialah ${currentTotal}, tetapi jawapan tepat ialah ${data.target}.`;
    let msgEn = `Your blocks equal ${currentTotal}, but the target is ${data.target}.`;

    if (data.mode === 'add-regroup' && data.target - currentTotal === 10) {
      errorType = 'forgot_regroup';
      msgBm = 'Terlupa bawa 1 puluh selepas tukar 10 sa!';
      msgEn = 'Forgot to carry 1 ten after trading 10 ones!';
    } else if (data.mode === 'sub-borrow' && currentTotal - data.target === 10) {
      errorType = 'borrow_not_reduce';
      msgBm = 'Ingat: selepas pinjam 1 puluh → 10 sa, puluh MESTI berkurang 1!';
      msgEn = 'Remember: after borrowing 1 ten → 10 ones, tens MUST drop by 1!';
    }

    setFeedback(lang === 'bm' ? msgBm : msgEn);
    onAnswer({
      correct: false,
      studentAnswer: String(currentTotal),
      correctAnswer: String(data.target),
      errorType,
      usedVisualStrategy: usedTrade,
      wrongExplanation: { bm: msgBm, en: msgEn },
    });
  };

  const showH = Boolean(data.showHundreds || data.showThousands);
  const showK = Boolean(data.showThousands);

  return (
    <div className="space-y-4">
      {(question.level >= 3 || data.mode !== 'build') && question.promptMath && (
        <div className="flex justify-center">
          <MathExpr expr={question.promptMath} block size="lg" />
        </div>
      )}

      {/* Readout */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 flex items-center justify-between">
        <span className="text-sm font-semibold text-[var(--text-secondary)]">
          {lang === 'bm' ? 'Nilai blok semasa' : 'Current block total'}
        </span>
        <span className="text-2xl font-display font-bold tabular-nums text-[var(--brand-strong)]">
          {currentTotal}
        </span>
      </div>

      {/* Block columns */}
      <div className={`grid gap-2.5 ${showK ? 'grid-cols-2 sm:grid-cols-4' : showH ? 'grid-cols-3' : 'grid-cols-2'}`}>
        {showK && (
          <BlockCol
            label={lang === 'bm' ? 'Ribu (1000)' : 'Thous (1000)'}
            count={thousands}
            variant="thousand"
            disabled={disabled || checked}
            onAdd={() => setThousands((v) => v + 1)}
            onSub={() => setThousands((v) => Math.max(0, v - 1))}
          />
        )}
        {showH && (
          <BlockCol
            label={lang === 'bm' ? 'Ratus (100)' : 'Hund (100)'}
            count={hundreds}
            variant="hundred"
            disabled={disabled || checked}
            onAdd={() => setHundreds((v) => v + 1)}
            onSub={() => setHundreds((v) => Math.max(0, v - 1))}
          />
        )}
        <BlockCol
          label={lang === 'bm' ? 'Puluh (10)' : 'Tens (10)'}
          count={tens}
          variant="ten"
          disabled={disabled || checked}
          onAdd={() => setTens((v) => v + 1)}
          onSub={() => setTens((v) => Math.max(0, v - 1))}
        />
        <BlockCol
          label={lang === 'bm' ? 'Sa (1)' : 'Ones (1)'}
          count={ones}
          variant="one"
          disabled={disabled || checked}
          onAdd={() => setOnes((v) => v + 1)}
          onSub={() => setOnes((v) => Math.max(0, v - 1))}
        />
      </div>

      {/* Trade / Borrow Controls */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={tradeUp}
          disabled={disabled || checked || ones < 10}
          className="flex-1 min-h-[44px] rounded-xl border-2 border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)] text-xs sm:text-sm font-bold px-3 py-2 flex items-center justify-center gap-1.5 disabled:opacity-40 cursor-pointer"
        >
          <ArrowLeftRight className="h-4 w-4 shrink-0" />
          {lang === 'bm' ? 'Tukar 10 Sa → 1 Puluh' : 'Trade 10 Ones → 1 Ten'}
        </button>
        <button
          type="button"
          onClick={borrowDown}
          disabled={disabled || checked || tens < 1}
          className="flex-1 min-h-[44px] rounded-xl border-2 border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] text-[var(--accent-amber)] text-xs sm:text-sm font-bold px-3 py-2 flex items-center justify-center gap-1.5 disabled:opacity-40 cursor-pointer"
        >
          <ArrowLeftRight className="h-4 w-4 shrink-0" />
          {lang === 'bm' ? 'Pinjam 1 Puluh → 10 Sa' : 'Borrow 1 Ten → 10 Ones'}
        </button>
      </div>

      {tradeMsg && (
        <div className="flex items-center gap-2 rounded-xl bg-[var(--brand-soft)] border border-[var(--brand-primary)] px-3 py-2 text-sm font-semibold text-[var(--brand-strong)]">
          <Sparkles className="h-4 w-4 shrink-0" />
          {tradeMsg}
        </div>
      )}

      {feedback && (
        <div className="flex items-start gap-2 rounded-xl border border-[var(--danger)] bg-[var(--danger-soft)] p-3 text-sm font-medium text-[var(--text-primary)]">
          <AlertCircle className="h-5 w-5 shrink-0 text-[var(--danger)] mt-0.5" />
          <span>{feedback}</span>
        </div>
      )}

      <button
        type="button"
        onClick={handleCheck}
        disabled={disabled || checked}
        className="w-full min-h-[48px] rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-strong)] text-[var(--bg-surface)] font-bold text-base px-5 py-2.5 flex items-center justify-center gap-2 disabled:opacity-40 cursor-pointer"
      >
        <CheckCircle2 className="h-5 w-5" />
        {lang === 'bm' ? 'Semak Nombor' : 'Check Number'}
      </button>
    </div>
  );
};

type BaseTenVariant = 'thousand' | 'hundred' | 'ten' | 'one';

const BaseTenBlockSvg: React.FC<{ variant: BaseTenVariant }> = ({ variant }) => {
  if (variant === 'thousand') {
    return (
      <svg viewBox="0 0 26 26" className="h-6 w-6 shrink-0 drop-shadow-[0_1px_1px_rgba(15,23,42,0.22)]" aria-hidden="true">
        <polygon points="13,2 24,7.5 13,13 2,7.5" fill="#fde68a" stroke="#78350f" strokeWidth="1" strokeLinejoin="round" />
        <polygon points="2,7.5 13,13 13,24 2,18.5" fill="#f59e0b" stroke="#78350f" strokeWidth="1" strokeLinejoin="round" />
        <polygon points="24,7.5 13,13 13,24 24,18.5" fill="#b45309" stroke="#78350f" strokeWidth="1" strokeLinejoin="round" />
        <line x1="7.5" y1="4.75" x2="18.5" y2="10.25" stroke="#92400e" strokeWidth="0.6" opacity="0.55" />
        <line x1="18.5" y1="4.75" x2="7.5" y2="10.25" stroke="#92400e" strokeWidth="0.6" opacity="0.55" />
      </svg>
    );
  }
  if (variant === 'hundred') {
    return (
      <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 drop-shadow-[0_1px_1px_rgba(15,23,42,0.2)]" aria-hidden="true">
        <polygon points="4,2 22,2 20,4 2,4" fill="#99f6e4" stroke="#134e4a" strokeWidth="0.8" strokeLinejoin="round" />
        <rect x="2" y="4" width="18" height="18" rx="1" fill="#0d9488" stroke="#134e4a" strokeWidth="0.9" />
        <polygon points="20,4 22,2 22,20 20,22" fill="#115e59" stroke="#134e4a" strokeWidth="0.8" strokeLinejoin="round" />
        <path d="M6.5 4V22M11 4V22M15.5 4V22M2 8.5H20M2 13H20M2 17.5H20" stroke="#ccfbf1" strokeWidth="0.6" opacity="0.55" />
      </svg>
    );
  }
  if (variant === 'ten') {
    return (
      <svg viewBox="0 0 12 24" className="h-6 w-3 shrink-0 drop-shadow-[0_1px_1px_rgba(15,23,42,0.2)]" aria-hidden="true">
        <rect x="1.5" y="2" width="7" height="20" rx="1" fill="#10b981" stroke="#064e3b" strokeWidth="0.9" />
        <polygon points="8.5,2 10.5,1 10.5,20 8.5,22" fill="#047857" stroke="#064e3b" strokeWidth="0.7" strokeLinejoin="round" />
        <polygon points="1.5,2 3.5,1 10.5,1 8.5,2" fill="#a7f3d0" stroke="#064e3b" strokeWidth="0.7" strokeLinejoin="round" />
        <path d="M1.5 6H8.5M1.5 10H8.5M1.5 14H8.5M1.5 18H8.5" stroke="#d1fae5" strokeWidth="0.65" opacity="0.75" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4 shrink-0 drop-shadow-[0_1px_1px_rgba(15,23,42,0.18)]" aria-hidden="true">
      <polygon points="8,1.5 14.5,4.8 8,8 1.5,4.8" fill="#fef08a" stroke="#78350f" strokeWidth="0.8" strokeLinejoin="round" />
      <polygon points="1.5,4.8 8,8 8,14.5 1.5,11.2" fill="#f59e0b" stroke="#78350f" strokeWidth="0.8" strokeLinejoin="round" />
      <polygon points="14.5,4.8 8,8 8,14.5 14.5,11.2" fill="#b45309" stroke="#78350f" strokeWidth="0.8" strokeLinejoin="round" />
    </svg>
  );
};

interface BlockColProps {
  label: string;
  count: number;
  variant: BaseTenVariant;
  disabled: boolean;
  onAdd: () => void;
  onSub: () => void;
}

const BlockCol: React.FC<BlockColProps> = ({ label, count, variant, disabled, onAdd, onSub }) => (
  <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 flex flex-col justify-between shadow-[var(--shadow-sm)]">
    <div className="flex items-center justify-between mb-2">
      <span className="text-xs font-bold text-[var(--text-secondary)]">{label}</span>
      <span className="text-lg font-bold tabular-nums text-[var(--text-primary)]">{count}</span>
    </div>
    <div className="flex flex-wrap items-end gap-1 min-h-[42px] mb-2 content-start rounded-xl bg-[var(--bg-subtle)]/65 p-1.5">
      {Array.from({ length: Math.min(count, 16) }).map((_, i) => (
        <BaseTenBlockSvg key={i} variant={variant} />
      ))}
      {count > 16 && (
        <span className="text-[11px] font-bold text-[var(--text-secondary)]">+{count - 16}</span>
      )}
    </div>
    <div className="flex gap-1.5">
      <button
        type="button"
        onClick={onAdd}
        disabled={disabled}
        className="flex-1 min-h-[44px] rounded-xl bg-[var(--brand-primary)] text-[var(--bg-surface)] text-base font-bold disabled:opacity-40 cursor-pointer"
      >
        +
      </button>
      <button
        type="button"
        onClick={onSub}
        disabled={disabled || count <= 0}
        className="flex-1 min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] text-base font-bold disabled:opacity-40 cursor-pointer"
      >
        −
      </button>
    </div>
  </div>
);

// ============================================================
// E4 — Match Pairs Engine (max 12 cards)
// ============================================================
interface MatchCard {
  key: string;
  pairId: string;
  side: 'L' | 'R';
  label: BilingualText;
  relationNote: BilingualText;
}

export const MatchPairsEngine: React.FC<EngineComponentProps> = ({
  question,
  lang,
  disabled = false,
  onAnswer,
}) => {
  const data = question.data as unknown as E4Data;
  const pairs = data.pairs.slice(0, 6);

  const cards = useMemo<MatchCard[]>(() => {
    const raw: MatchCard[] = [];
    for (const p of pairs) {
      raw.push({ key: `${p.id}-L`, pairId: p.id, side: 'L', label: p.left, relationNote: p.relationNote });
      raw.push({ key: `${p.id}-R`, pairId: p.id, side: 'R', label: p.right, relationNote: p.relationNote });
    }
    // Deterministic full-string FNV-1a shuffle by key hash
    const fnv1a = (s: string): number => {
      let h = 2166136261;
      for (let i = 0; i < s.length; i += 1) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      return h >>> 0;
    };
    return raw.sort((a, b) => fnv1a(a.key) - fnv1a(b.key));
  }, [pairs.map((p) => p.id).join('|')]);

  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState<number>(0);
  const [note, setNote] = useState<string | null>(null);
  const [done, setDone] = useState<boolean>(false);

  const handleTap = (card: MatchCard) => {
    if (disabled || done || matchedIds.includes(card.pairId)) return;
    if (!selectedKey) {
      setSelectedKey(card.key);
      setNote(null);
      return;
    }
    if (selectedKey === card.key) {
      setSelectedKey(null);
      return;
    }

    const first = cards.find((c) => c.key === selectedKey);
    if (!first) {
      setSelectedKey(card.key);
      return;
    }

    if (first.pairId === card.pairId && first.side !== card.side) {
      const nextMatched = [...matchedIds, card.pairId];
      setMatchedIds(nextMatched);
      setSelectedKey(null);
      setNote(`✓ ${t(card.relationNote, lang)}`);

      if (nextMatched.length === pairs.length) {
        setDone(true);
        const passed = mistakes <= 1;
        onAnswer({
          correct: passed,
          studentAnswer: `${nextMatched.length}/${pairs.length} (${mistakes} ${lang === 'bm' ? 'silap' : 'miss'})`,
          correctAnswer: `${pairs.length}/${pairs.length}`,
          errorType: passed ? null : 'careless_calc',
          usedVisualStrategy: true,
          wrongExplanation: passed
            ? undefined
            : {
                bm: 'Semua kad berjaya dipadankan, tetapi ada beberapa percubaan silap. Cuba ulang sekali lagi!',
                en: 'All cards matched, with a few mismatches. Let us practise once more!',
              },
        });
      }
    } else {
      setMistakes((m) => m + 1);
      setSelectedKey(null);
      setNote(
        lang === 'bm'
          ? `Belum sepadan! Petunjuk: ${first.relationNote.bm}`
          : `Not a match yet! Hint: ${first.relationNote.en}`
      );
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-sm font-semibold text-[var(--text-secondary)]">
        <span>
          {lang === 'bm' ? 'Dipadankan' : 'Matched'}: <strong className="tabular-nums text-[var(--brand-strong)]">{matchedIds.length}/{pairs.length}</strong>
        </span>
        <span className="tabular-nums">
          {lang === 'bm' ? 'Silap' : 'Tries missed'}: {mistakes}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {cards.map((card) => {
          const isMatched = matchedIds.includes(card.pairId);
          const isSelected = selectedKey === card.key;
          return (
            <button
              key={card.key}
              type="button"
              onClick={() => handleTap(card)}
              disabled={disabled || isMatched}
              className={`min-h-[58px] rounded-2xl border-2 px-3 py-2 text-base font-bold transition-colors cursor-pointer ${
                isMatched
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)] opacity-75'
                  : isSelected
                    ? 'border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] text-[var(--text-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
              }`}
            >
              {t(card.label, lang)}
            </button>
          );
        })}
      </div>

      {note && (
        <div
          className={`rounded-xl border px-3 py-2.5 text-sm font-medium ${
            note.startsWith('✓')
              ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]'
              : 'border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] text-[var(--text-primary)]'
          }`}
        >
          {note}
        </div>
      )}
    </div>
  );
};

// ============================================================
// E5 — Sort & Classify Bins Engine
// ============================================================
export const SortClassifyEngine: React.FC<EngineComponentProps> = ({
  question,
  lang,
  disabled = false,
  onAnswer,
}) => {
  const data = question.data as unknown as E5Data;
  const [sortedMap, setSortedMap] = useState<Record<string, string>>({});
  const [selectedId, setSelectedId] = useState<string | null>(data.items[0]?.id ?? null);
  const [mistakes, setMistakes] = useState<number>(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [done, setDone] = useState<boolean>(false);

  const remainingItems = data.items.filter((it) => !sortedMap[it.id]);

  const placeIntoBin = (binId: string) => {
    if (disabled || done || !selectedId) return;
    const item = data.items.find((it) => it.id === selectedId);
    if (!item) return;

    if (item.binId === binId) {
      const next = { ...sortedMap, [item.id]: binId };
      setSortedMap(next);
      setFeedback({ ok: true, text: `✓ ${t(item.reason, lang)}` });
      const nextRem = data.items.filter((it) => !next[it.id]);
      setSelectedId(nextRem[0]?.id ?? null);

      if (nextRem.length === 0) {
        setDone(true);
        const passed = mistakes <= 1;
        onAnswer({
          correct: passed,
          studentAnswer: `${data.items.length}/${data.items.length} (${mistakes} miss)`,
          correctAnswer: `${data.items.length}/${data.items.length}`,
          errorType: passed ? null : 'guessing',
          usedVisualStrategy: true,
          wrongExplanation: passed
            ? undefined
            : {
                bm: 'Semua kad selesai dikelaskan, tetapi semak semula ciri setiap kategori.',
                en: 'All cards sorted, but double-check the defining rule for each bin.',
              },
        });
      }
    } else {
      setMistakes((m) => m + 1);
      setFeedback({
        ok: false,
        text:
          lang === 'bm'
            ? `Belum tepat! Ciri kad ini: ${item.reason.bm}`
            : `Not that bin! Defining clue: ${item.reason.en}`,
      });
    }
  };

  return (
    <div className="space-y-4">
      {/* Unsorted cards */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3">
        <div className="text-xs font-bold uppercase tracking-wide text-[var(--text-secondary)] mb-2">
          {lang === 'bm'
            ? `Ketik kad, kemudian ketik tong (${remainingItems.length} tinggal)`
            : `Tap a card, then tap its bin (${remainingItems.length} left)`}
        </div>
        <div className="flex flex-wrap gap-2 min-h-[48px]">
          {remainingItems.map((it) => {
            const active = selectedId === it.id;
            return (
              <button
                key={it.id}
                type="button"
                onClick={() => {
                  setSelectedId(it.id);
                  setFeedback(null);
                }}
                disabled={disabled || done}
                className={`min-h-[44px] rounded-xl border-2 px-4 py-2 text-sm font-bold cursor-pointer ${
                  active
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                }`}
              >
                {t(it.label, lang)}
              </button>
            );
          })}
          {remainingItems.length === 0 && (
            <span className="text-sm font-bold text-[var(--brand-strong)] flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4" />
              {lang === 'bm' ? 'Semua kad telah dikelaskan!' : 'All cards sorted!'}
            </span>
          )}
        </div>
      </div>

      {/* Category bins */}
      <div className={`grid gap-3 ${data.bins.length === 2 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-3'}`}>
        {data.bins.map((bin) => {
          const placed = data.items.filter((it) => sortedMap[it.id] === bin.id);
          return (
            <button
              key={bin.id}
              type="button"
              onClick={() => placeIntoBin(bin.id)}
              disabled={disabled || done || !selectedId}
              className="min-h-[88px] rounded-2xl border-2 border-dashed border-[var(--brand-primary)] bg-[var(--bg-surface)] p-3 text-left flex flex-col gap-2 disabled:opacity-60 cursor-pointer"
            >
              <span className="text-sm font-bold text-[var(--brand-strong)]">
                {t(bin.label, lang)}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {placed.map((p) => (
                  <span
                    key={p.id}
                    className="rounded-lg bg-[var(--brand-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--brand-strong)]"
                  >
                    {t(p.label, lang)}
                  </span>
                ))}
              </div>
            </button>
          );
        })}
      </div>

      {feedback && (
        <div
          className={`rounded-xl border px-3 py-2.5 text-sm font-medium ${
            feedback.ok
              ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]'
              : 'border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] text-[var(--text-primary)]'
          }`}
        >
          {feedback.text}
        </div>
      )}
    </div>
  );
};

// ============================================================
// Dispatcher for E1..E5
// ============================================================
export const EnginesAView: React.FC<EngineComponentProps> = (props) => {
  switch (props.question.engine) {
    case 'E1':
      return <DragDropBuilderEngine {...props} />;
    case 'E2':
      return <NumberLineJumpEngine {...props} />;
    case 'E3':
      return <BuildTheNumberEngine {...props} />;
    case 'E4':
      return <MatchPairsEngine {...props} />;
    case 'E5':
      return <SortClassifyEngine {...props} />;
    default:
      return null;
  }
};
