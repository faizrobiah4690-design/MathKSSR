import { ArrowRightLeft, RotateCcw, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import type { Lang, QuestVisualSpec } from '../../types/math';
import {
  playBundleWhoosh,
  playCompleteSparkle,
  playPopSound,
  playStepNote,
} from '../../utils/sound';
import { InteractiveFingerHands } from './InteractiveFingerHands';

interface GameVisualBoardProps {
  spec: QuestVisualSpec;
  lang: Lang;
  hintLevel: 0 | 1 | 2;
  revealed?: boolean;
  questionKey?: string;
  showHelperHands?: boolean;
}

const NOTE_META: Record<number, { color: string; label: string }> = {
  1: { color: '#2563EB', label: 'RM1' },
  5: { color: '#059669', label: 'RM5' },
  10: { color: '#DC2626', label: 'RM10' },
  20: { color: '#D97706', label: 'RM20' },
  50: { color: '#0D9488', label: 'RM50' },
  100: { color: '#6D28D9', label: 'RM100' },
};

function TenFrameBoard({
  count,
  highlightCount,
  compareCount,
  max = 10,
  lang,
  hintLevel,
  questionKey,
  soundEnabled,
}: {
  count: number;
  highlightCount?: number;
  compareCount?: number;
  max?: 10 | 20;
  lang: Lang;
  hintLevel: 0 | 1 | 2;
  questionKey?: string;
  soundEnabled: boolean;
}) {
  const { t } = useApp();
  const [helperCells, setHelperCells] = useState<number[]>([]);
  const [countedOrder, setCountedOrder] = useState<number[]>([]);

  useEffect(() => {
    setHelperCells([]);
    setCountedOrder([]);
  }, [questionKey, count, compareCount]);

  if (typeof compareCount === 'number') {
    const renderMini = (n: number, xOffset: number, fillColor: string, caption: string) => {
      const cells = Math.max(10, Math.ceil(Math.max(n, 10) / 10) * 10);
      const rows = cells === 10 ? 2 : 4;
      const cellSize = cells === 10 ? 28 : 20;
      return (
        <g transform={`translate(${xOffset}, 16)`}>
          <text x={70} y={10} textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--text-primary)">
            {caption}
          </text>
          {Array.from({ length: rows }).map((_, r) =>
            Array.from({ length: 5 }).map((__, c) => {
              const i = r * 5 + c;
              const filled = i < n;
              return (
                <g key={i} transform={`translate(${c * (cellSize + 4)}, ${20 + r * (cellSize + 4)})`}>
                  <rect
                    width={cellSize}
                    height={cellSize}
                    rx={6}
                    fill="var(--bg-surface)"
                    stroke="var(--border-subtle)"
                    strokeWidth="1.5"
                  />
                  {filled && (
                    <circle cx={cellSize / 2} cy={cellSize / 2} r={cellSize * 0.34} fill={fillColor} />
                  )}
                </g>
              );
            })
          )}
        </g>
      );
    };

    return (
      <svg
        viewBox="0 0 380 155"
        className="mx-auto w-full max-w-md"
        role="img"
        aria-label={lang === 'bm' ? `Perbandingan ${count} dan ${compareCount}` : `Compare ${count} and ${compareCount}`}
      >
        {renderMini(count, 16, 'var(--brand-primary)', `${count}`)}
        <text x="190" y="92" textAnchor="middle" fontSize="16" fontWeight="800" fill="var(--text-secondary)">
          vs
        </text>
        {renderMini(compareCount, 212, 'var(--accent-amber)', `${compareCount}`)}
      </svg>
    );
  }

  const totalSlots = max;
  const rows = totalSlots === 20 ? 4 : 2;
  const cols = 5;
  const isCountingMode = typeof highlightCount !== 'number';

  const handleCellClick = (idx: number) => {
    const isFilled = idx < count;
    if (isFilled && isCountingMode) {
      if (countedOrder.includes(idx)) return;
      const next = [...countedOrder, idx];
      setCountedOrder(next);
      if (next.length >= count) {
        playCompleteSparkle(soundEnabled);
      } else {
        playStepNote(next.length - 1, soundEnabled);
      }
      return;
    }

    if (!isFilled) {
      if (helperCells.includes(idx)) {
        playPopSound(soundEnabled);
        setHelperCells((prev) => prev.filter((x) => x !== idx));
      } else {
        const next = [...helperCells, idx];
        setHelperCells(next);
        if (typeof highlightCount === 'number' && next.length === highlightCount) {
          playCompleteSparkle(soundEnabled);
        } else {
          playStepNote(next.length - 1, soundEnabled);
        }
      }
    }
  };

  return (
    <div className="space-y-2.5">
      <svg
        viewBox={`0 0 320 ${rows === 2 ? 128 : 216}`}
        className="mx-auto w-full max-w-sm"
        role="img"
        aria-label={lang === 'bm' ? `Bingkai sepuluh dengan ${count} titik` : `Ten-frame with ${count} dots`}
      >
        <rect
          x="24"
          y="10"
          width="272"
          height={rows * 50 + 16}
          rx="14"
          fill="var(--bg-surface)"
          stroke="var(--border-subtle)"
          strokeWidth="2"
        />
        {Array.from({ length: totalSlots }).map((_, i) => {
          const r = Math.floor(i / cols);
          const c = i % cols;
          const x = 36 + c * 50;
          const y = 20 + r * 50;
          const isFilled = i < count;
          const countedPos = countedOrder.indexOf(i);
          const isCountedDot = countedPos !== -1;
          const isHelper = helperCells.includes(i);
          const isHintHighlight =
            hintLevel >= 1 && typeof highlightCount === 'number' && i >= count && i < count + highlightCount;
          const clickable = isFilled ? isCountingMode : true;

          return (
            <g
              key={i}
              onClick={() => handleCellClick(i)}
              style={{ cursor: clickable ? 'pointer' : 'default' }}
            >
              <rect
                x={x}
                y={y}
                width="44"
                height="44"
                rx="10"
                fill={
                  isCountedDot || isHelper || isHintHighlight
                    ? 'var(--accent-amber-soft)'
                    : 'var(--bg-canvas)'
                }
                stroke={
                  isCountedDot || isHelper || isHintHighlight
                    ? 'var(--accent-amber)'
                    : 'var(--border-subtle)'
                }
                strokeWidth={isCountedDot || isHelper || isHintHighlight ? '2.2' : '1.5'}
                strokeDasharray={isHintHighlight && !isHelper ? '4 3' : undefined}
              />
              {isFilled && (
                <>
                  <circle
                    cx={x + 22}
                    cy={y + 22}
                    r={isCountedDot ? '16' : '15'}
                    fill={isCountedDot ? 'var(--accent-amber)' : 'var(--brand-primary)'}
                  />
                  {isCountedDot && (
                    <text
                      x={x + 22}
                      y={y + 27}
                      textAnchor="middle"
                      fontSize="14"
                      fontWeight="800"
                      fill="#FFFFFF"
                    >
                      {countedPos + 1}
                    </text>
                  )}
                </>
              )}
              {isHelper && (
                <>
                  <circle cx={x + 22} cy={y + 22} r="15" fill="var(--accent-amber)" />
                  <text x={x + 22} y={y + 27} textAnchor="middle" fontSize="13" fontWeight="800" fill="#FFFFFF">
                    +{helperCells.indexOf(i) + 1}
                  </text>
                </>
              )}
              {isHintHighlight && !isHelper && hintLevel >= 2 && (
                <text
                  x={x + 22}
                  y={y + 27}
                  textAnchor="middle"
                  fontSize="13"
                  fontWeight="800"
                  fill="var(--accent-amber)"
                >
                  +{i - count + 1}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
        <span className="font-semibold text-[var(--text-secondary)]">
          {isCountingMode ? t.quest.tapDotCountHint : t.quest.tapEmptyHint}
        </span>

        {isCountingMode && countedOrder.length > 0 && (
          <span className="quest-pop rounded-md bg-[var(--accent-amber-soft)] px-2.5 py-0.5 font-extrabold text-[var(--accent-amber)] tabular-nums">
            {t.quest.countedDotsLabel}: {countedOrder.length} / {count}
          </span>
        )}

        {!isCountingMode && helperCells.length > 0 && (
          <span className="quest-pop rounded-md bg-[var(--accent-amber-soft)] px-2.5 py-0.5 font-extrabold text-[var(--accent-amber)] tabular-nums">
            {t.quest.addedDotsLabel}: {helperCells.length}
          </span>
        )}

        {(countedOrder.length > 0 || helperCells.length > 0) && (
          <button
            type="button"
            onClick={() => {
              playPopSound(soundEnabled);
              setCountedOrder([]);
              setHelperCells([]);
            }}
            className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 font-bold text-[var(--text-primary)]"
          >
            <RotateCcw className="h-3 w-3" />
            {t.quest.resetBoardBtn}
          </button>
        )}
      </div>
    </div>
  );
}

function NumberLineBoard({
  min,
  max,
  start,
  jump,
  showJump,
  markers,
  maskValue,
  hintLevel,
  revealed,
  lang,
  questionKey,
  soundEnabled,
  showHelperHands,
}: {
  min: number;
  max: number;
  start: number;
  jump: number;
  showJump?: boolean;
  markers?: number[];
  maskValue?: number;
  hintLevel: 0 | 1 | 2;
  revealed?: boolean;
  lang: Lang;
  questionKey?: string;
  soundEnabled: boolean;
  showHelperHands?: boolean;
}) {
  const { t } = useApp();
  const absJump = Math.abs(jump);
  const canStepOneByOne = absJump > 0 && absJump <= 10;
  const totalSteps = canStepOneByOne ? absJump : 1;
  const dir = jump >= 0 ? 1 : -1;

  const [hopsTaken, setHopsTaken] = useState<number>(0);
  const [selectedCandidate, setSelectedCandidate] = useState<number | null>(null);
  const [activeDivisor, setActiveDivisor] = useState<2 | 3 | 5 | null>(null);

  useEffect(() => {
    setHopsTaken(0);
    setSelectedCandidate(null);
    setActiveDivisor(null);
  }, [questionKey, start, jump]);

  if (markers && markers.length > 0) {
    const span = Math.max(1, max - min);
    const xAt = (v: number) => 28 + ((v - min) / span) * 384;
    const baseTicks = [0, 5, 10, 15, 20, 25, 30, 35, 40].filter((v) => v >= min && v <= max);

    return (
      <div className="space-y-3">
        <svg
          viewBox="0 0 440 108"
          className="mx-auto w-full max-w-lg"
          role="img"
          aria-label={lang === 'bm' ? 'Garis nombor calon nombor perdana' : 'Candidate numbers on number line'}
        >
          <line x1="22" y1="68" x2="418" y2="68" stroke="var(--border-subtle)" strokeWidth="6" strokeLinecap="round" />
          {baseTicks.map((v) => {
            const x = xAt(v);
            return (
              <g key={`tick-${v}`}>
                <line x1={x} y1="62" x2={x} y2="74" stroke="var(--text-secondary)" strokeWidth="1.5" />
                <text x={x} y="92" textAnchor="middle" fontSize="10" fontWeight="600" fill="var(--text-secondary)">
                  {v}
                </text>
              </g>
            );
          })}
          {markers.map((m) => {
            const x = xAt(m);
            const isSelected = selectedCandidate === m;
            const dividesByActive = activeDivisor ? m > activeDivisor && m % activeDivisor === 0 : false;
            return (
              <g
                key={`marker-${m}`}
                onClick={() => {
                  playPopSound(soundEnabled);
                  setSelectedCandidate(isSelected ? null : m);
                }}
                style={{ cursor: 'pointer' }}
              >
                <rect
                  x={x - 14}
                  y="14"
                  width="28"
                  height="22"
                  rx="7"
                  fill={
                    dividesByActive
                      ? 'var(--danger-soft)'
                      : isSelected
                        ? 'var(--accent-amber-soft)'
                        : 'var(--brand-soft)'
                  }
                  stroke={
                    dividesByActive
                      ? 'var(--danger)'
                      : isSelected
                        ? 'var(--accent-amber)'
                        : 'var(--brand-primary)'
                  }
                  strokeWidth="1.8"
                />
                <text
                  x={x}
                  y="29"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="800"
                  fill={
                    dividesByActive
                      ? 'var(--danger)'
                      : isSelected
                        ? 'var(--accent-amber)'
                        : 'var(--brand-strong)'
                  }
                >
                  {m}
                </text>
                <line
                  x1={x}
                  y1="36"
                  x2={x}
                  y2="68"
                  stroke={dividesByActive ? 'var(--danger)' : isSelected ? 'var(--accent-amber)' : 'var(--brand-primary)'}
                  strokeWidth="2"
                  strokeDasharray="3 2"
                />
                <circle
                  cx={x}
                  cy="68"
                  r="6"
                  fill={dividesByActive ? 'var(--danger)' : isSelected ? 'var(--accent-amber)' : 'var(--brand-primary)'}
                />
              </g>
            );
          })}
        </svg>

        <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
          <span className="font-semibold text-[var(--text-secondary)]">
            {lang === 'bm' ? 'Uji Bahagi:' : 'Test Divisor:'}
          </span>
          {([2, 3, 5] as const).map((div) => {
            const active = activeDivisor === div;
            return (
              <button
                key={div}
                type="button"
                onClick={() => {
                  playPopSound(soundEnabled);
                  setActiveDivisor(active ? null : div);
                }}
                aria-pressed={active}
                className={`rounded-lg border px-2.5 py-1 font-bold tabular-nums transition-colors ${
                  active
                    ? 'border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]'
                }`}
              >
                ÷ {div}
              </button>
            );
          })}
          {selectedCandidate !== null && (
            <span className="rounded-md bg-[var(--brand-soft)] px-2.5 py-1 font-bold text-[var(--brand-strong)] tabular-nums">
              {selectedCandidate}:{' '}
              {[2, 3, 5]
                .map((d) =>
                  selectedCandidate > d && selectedCandidate % d === 0
                    ? `÷${d}=${selectedCandidate / d}`
                    : `÷${d}✗`
                )
                .join(' · ')}
            </span>
          )}
        </div>
      </div>
    );
  }

  const visibleHops = revealed ? totalSteps : Math.max(hopsTaken, hintLevel >= 2 ? totalSteps : 0);
  const currentPos = canStepOneByOne
    ? start + dir * visibleHops
    : visibleHops > 0
      ? start + jump
      : start;

  const span = Math.max(1, max - min);
  const xAt = (v: number) => 28 + ((v - min) / span) * 384;
  const stepTick =
    span >= 1000
      ? 1000
      : span >= 200
        ? 100
        : span > 30
          ? Math.ceil(span / 8)
          : span > 12
            ? 2
            : 1;
  const ticks: number[] = [];
  for (let v = min; v <= max; v += stepTick) {
    ticks.push(v);
  }
  const addSafeTick = (target: number) => {
    if (!ticks.includes(target)) ticks.push(target);
  };
  addSafeTick(start);
  if (canStepOneByOne) {
    for (let k = 1; k <= visibleHops; k += 1) {
      addSafeTick(start + dir * k);
    }
  } else if (visibleHops > 0 || revealed) {
    addSafeTick(start + jump);
  }
  ticks.sort((a, b) => a - b);

  const handleStep = () => {
    if (visibleHops >= totalSteps) return;
    if (visibleHops + 1 >= totalSteps) {
      playCompleteSparkle(soundEnabled);
    } else {
      playStepNote(visibleHops, soundEnabled);
    }
    setHopsTaken((h) => Math.min(totalSteps, Math.max(h, visibleHops) + 1));
  };

  return (
    <div className="space-y-3">
      <svg
        viewBox="0 0 440 112"
        className="mx-auto w-full max-w-lg"
        role="img"
        aria-label={lang === 'bm' ? `Garis nombor bermula dari ${start}` : `Number line starting at ${start}`}
      >
        {/* Base rounded track */}
        <line x1="22" y1="70" x2="418" y2="70" stroke="var(--border-subtle)" strokeWidth="6" strokeLinecap="round" />

        {/* Glowing active segment from start to currentPos */}
        {visibleHops > 0 && (
          <line
            x1={xAt(start)}
            y1="70"
            x2={xAt(currentPos)}
            y2="70"
            stroke="var(--brand-primary)"
            strokeWidth="6"
            strokeLinecap="round"
          />
        )}

        {ticks.map((v) => {
          const x = xAt(v);
          const isStart = v === start;
          const isCurrent = v === currentPos && visibleHops > 0;
          const isMasked =
            typeof maskValue === 'number' &&
            v === maskValue &&
            !revealed &&
            hintLevel < 2 &&
            visibleHops < totalSteps;
          return (
            <g key={v}>
              <line
                x1={x}
                y1={isStart || isCurrent ? 58 : 63}
                x2={x}
                y2={isStart || isCurrent ? 82 : 77}
                stroke={isCurrent ? 'var(--accent-amber)' : isStart ? 'var(--brand-primary)' : 'var(--text-secondary)'}
                strokeWidth={isStart || isCurrent ? '3' : '1.6'}
                strokeLinecap="round"
              />
              <text
                x={x}
                y="99"
                textAnchor="middle"
                fontSize="11.5"
                fontWeight={isStart || isCurrent || isMasked ? '800' : '600'}
                fill={
                  isMasked
                    ? 'var(--accent-amber)'
                    : isCurrent
                      ? 'var(--accent-amber)'
                      : isStart
                        ? 'var(--brand-strong)'
                        : 'var(--text-secondary)'
                }
              >
                {isMasked ? '?' : v}
              </text>
            </g>
          );
        })}

        {/* Individual +1 / -1 step arcs */}
        {canStepOneByOne &&
          Array.from({ length: visibleHops }).map((_, idx) => {
            const p1 = start + dir * idx;
            const p2 = start + dir * (idx + 1);
            const x1 = xAt(p1);
            const x2 = xAt(p2);
            const mx = (x1 + x2) / 2;
            const isLast = idx === visibleHops - 1;
            return (
              <g key={idx}>
                <path
                  d={`M ${x1} 63 Q ${mx} 32 ${x2} 63`}
                  fill="none"
                  stroke={isLast ? 'var(--accent-amber)' : 'var(--brand-primary)'}
                  strokeWidth={isLast ? '2.8' : '2.2'}
                  strokeLinecap="round"
                />
                <text
                  x={mx}
                  y="27"
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="800"
                  fill={isLast ? 'var(--accent-amber)' : 'var(--brand-strong)'}
                >
                  {dir > 0 ? '+1' : '-1'}
                </text>
              </g>
            );
          })}

        {!canStepOneByOne && (showJump || visibleHops > 0) && (() => {
          const sx = xAt(start);
          const ex = xAt(start + jump);
          const mx = (sx + ex) / 2;
          return (
            <g>
              <path
                d={`M ${sx} 63 Q ${mx} 22 ${ex} 63`}
                fill="none"
                stroke="var(--accent-amber)"
                strokeWidth="2.6"
                strokeDasharray={visibleHops > 0 || revealed ? undefined : '5 4'}
              />
              <rect x={mx - 24} y="14" width="48" height="18" rx="9" fill="var(--accent-amber-soft)" />
              <text x={mx} y="27" textAnchor="middle" fontSize="10" fontWeight="800" fill="var(--accent-amber)">
                {jump >= 0 ? `+${jump}` : `${jump}`}
              </text>
            </g>
          );
        })()}

        {/* Start anchor */}
        <circle cx={xAt(start)} cy="70" r="6" fill="var(--brand-primary)" />

        {/* Tactile Hopper marker */}
        <g transform={`translate(${xAt(currentPos)}, 70)`}>
          <circle
            cx="0"
            cy="0"
            r="9.5"
            fill={visibleHops > 0 ? 'var(--accent-amber)' : 'var(--brand-primary)'}
            stroke="var(--bg-surface)"
            strokeWidth="2.5"
          />
          <circle cx="0" cy="0" r="3" fill="#FFFFFF" />
        </g>
      </svg>

      {/* Hop Bar */}
      <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
        <span className="rounded-md bg-[var(--bg-surface)] px-2.5 py-1 font-bold text-[var(--text-primary)] tabular-nums border border-[var(--border-subtle)]">
          {t.quest.hopsCountLabel}: {visibleHops} / {totalSteps}
        </span>
        {visibleHops < totalSteps && (
          <>
            <button
              type="button"
              onClick={handleStep}
              className="quest-btn-3d rounded-lg border border-[var(--brand-strong)] bg-[var(--brand-primary)] px-3 py-1 font-bold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)]"
            >
              {dir >= 0 ? t.quest.hopForwardBtn : t.quest.hopBackwardBtn}
            </button>
            <button
              type="button"
              onClick={() => {
                playCompleteSparkle(soundEnabled);
                setHopsTaken(totalSteps);
              }}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
            >
              {t.quest.autoHopBtn}
            </button>
          </>
        )}
        {visibleHops > 0 && !revealed && (
          <button
            type="button"
            onClick={() => {
              playPopSound(soundEnabled);
              setHopsTaken(0);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 font-bold text-[var(--text-secondary)]"
          >
            <RotateCcw className="h-3 w-3" />
            {t.quest.resetBoardBtn}
          </button>
        )}
      </div>

      {/* Synced Tap-by-Tap Musical Hands (only in Warmup or when Bantuan Visual is opened!) */}
      {canStepOneByOne && (hintLevel >= 1 || showHelperHands) && (
        <div className="quest-pop">
          <InteractiveFingerHands
            start={start}
            jump={jump}
            tappedCount={visibleHops}
            onTapNext={handleStep}
            onReset={() => setHopsTaken(0)}
            lang={lang}
            soundEnabled={soundEnabled}
            compact
          />
        </div>
      )}
    </div>
  );
}

function BaseTenBoard({
  value,
  secondValue,
  operation,
  showRegroup,
  hintLevel,
  lang,
  questionKey,
  soundEnabled,
}: {
  value: number;
  secondValue?: number;
  operation?: '+' | '-';
  showRegroup?: boolean;
  hintLevel: 0 | 1 | 2;
  lang: Lang;
  questionKey?: string;
  soundEnabled: boolean;
}) {
  const { t } = useApp();
  const [regrouped, setRegrouped] = useState(false);

  useEffect(() => {
    setRegrouped(false);
  }, [questionKey, value, secondValue]);

  const getClusterWidth = (num: number): number => {
    const safeNum = Math.max(0, Math.floor(num));
    const hundreds = Math.floor(safeNum / 100);
    const visualHundreds = Math.min(6, hundreds);
    const extraHundreds = hundreds - visualHundreds;
    const tens = Math.floor((safeNum % 100) / 10);
    const ones = safeNum % 10;
    const flatStep = 56;
    const hundredsWidth =
      visualHundreds > 0 ? visualHundreds * flatStep + (extraHundreds > 0 ? 28 : 0) + 10 : 0;
    const tensWidth = Math.max(1, tens) * 15 + 8;
    const onesCols = ones > 5 ? 2 : ones > 0 ? 1 : 0;
    const onesWidth = onesCols * 14;
    return hundredsWidth + tensWidth + onesWidth;
  };

  const renderCluster = (num: number, startX: number, label: string, color: string) => {
    const safeNum = Math.max(0, Math.floor(num));
    const hundreds = Math.floor(safeNum / 100);
    const visualHundreds = Math.min(6, hundreds);
    const extraHundreds = hundreds - visualHundreds;
    const tens = Math.floor((safeNum % 100) / 10);
    const ones = safeNum % 10;
    const flatSize = 50;
    const flatStep = 56;
    const tensStartX =
      visualHundreds > 0 ? visualHundreds * flatStep + (extraHundreds > 0 ? 28 : 0) + 10 : 0;
    return (
      <g transform={`translate(${startX}, 14)`}>
        <text x="0" y="10" fontSize="12" fontWeight="700" fill="var(--text-secondary)">
          {label}
        </text>
        <g transform="translate(0, 18)">
          {Array.from({ length: visualHundreds }).map((_, i) => {
            const fx = i * flatStep;
            return (
              <g key={`h-${i}`} transform={`translate(${fx}, 18)`}>
                <rect
                  x="0"
                  y="0"
                  width={flatSize}
                  height={flatSize}
                  rx="4"
                  fill={color}
                  stroke="var(--bg-surface)"
                  strokeWidth="1"
                />
                {[10, 20, 30, 40].map((pos) => (
                  <g key={`g-${pos}`}>
                    <line
                      x1={pos}
                      y1="1"
                      x2={pos}
                      y2={flatSize - 1}
                      stroke="var(--bg-surface)"
                      strokeWidth="0.7"
                      strokeOpacity="0.4"
                    />
                    <line
                      x1="1"
                      y1={pos}
                      x2={flatSize - 1}
                      y2={pos}
                      stroke="var(--bg-surface)"
                      strokeWidth="0.7"
                      strokeOpacity="0.4"
                    />
                  </g>
                ))}
              </g>
            );
          })}
          {extraHundreds > 0 && (
            <text
              x={visualHundreds * flatStep}
              y="47"
              fontSize="12"
              fontWeight="800"
              fill="var(--text-secondary)"
            >
              +{extraHundreds}
            </text>
          )}
          <g transform={`translate(${tensStartX}, 0)`}>
            {Array.from({ length: tens }).map((_, i) => (
              <rect
                key={`t-${i}`}
                x={i * 15}
                y="0"
                width="11"
                height="68"
                rx="3.5"
                fill={color}
                stroke="var(--bg-surface)"
                strokeWidth="1"
              />
            ))}
            <g transform={`translate(${Math.max(1, tens) * 15 + 8}, 0)`}>
              {Array.from({ length: ones }).map((_, i) => {
                const col = Math.floor(i / 5);
                const row = i % 5;
                return (
                  <rect
                    key={`o-${i}`}
                    x={col * 14}
                    y={row * 14}
                    width="11"
                    height="11"
                    rx="3"
                    fill={hintLevel >= 1 && showRegroup ? 'var(--accent-amber)' : color}
                  />
                );
              })}
            </g>
          </g>
        </g>
      </g>
    );
  };

  if (typeof secondValue === 'number' && value < 100 && secondValue < 100) {
    const isSub = operation === '-';
    const ones1 = value % 10;
    const ones2 = secondValue % 10;
    const combinedOnes = ones1 + ones2;
    const resultVal = isSub ? value - secondValue : value + secondValue;

    return (
      <div className="space-y-2.5">
        <svg
          viewBox="0 0 430 118"
          className="mx-auto w-full max-w-lg"
          role="img"
          aria-label={lang === 'bm' ? `Blok asas sepuluh ${value} ${operation ?? '+'} ${secondValue}` : `Base-10 blocks ${value} ${operation ?? '+'} ${secondValue}`}
        >
          {!regrouped ? (
            <>
              {renderCluster(value, 14, `${value}`, 'var(--brand-primary)')}
              <text x="205" y="68" textAnchor="middle" fontSize="22" fontWeight="800" fill="var(--text-primary)">
                {operation ?? '+'}
              </text>
              {renderCluster(secondValue, 232, `${secondValue}`, 'var(--accent-amber)')}
            </>
          ) : (
            renderCluster(
              isSub ? Math.max(0, value - 10) : resultVal,
              40,
              isSub
                ? `${Math.floor(value / 10) - 1} ${t.quest.placeValueTens} + ${ones1 + 10} ${t.quest.placeValueOnes}`
                : `${Math.floor(resultVal / 10)} ${t.quest.placeValueTens} + ${resultVal % 10} ${t.quest.placeValueOnes}`,
              'var(--brand-primary)'
            )
          )}
        </svg>

        {showRegroup && (
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => {
                playBundleWhoosh(soundEnabled);
                setRegrouped((r) => !r);
              }}
              className="quest-btn-3d inline-flex items-center gap-1.5 rounded-lg border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] px-3 py-1.5 font-bold text-[var(--accent-amber)]"
            >
              <ArrowRightLeft className="h-3.5 w-3.5" />
              {isSub ? t.quest.regroupBtnSub : t.quest.regroupBtnAdd}
            </button>
            {regrouped && !isSub && combinedOnes >= 10 && (
              <span className="quest-pop rounded-md bg-[var(--brand-soft)] px-2.5 py-1 font-extrabold text-[var(--brand-strong)] tabular-nums">
                {ones1} + {ones2} = {combinedOnes} → +1 {t.quest.placeValueTens}
              </span>
            )}
          </div>
        )}
      </div>
    );
  }

  const safeSingle = Math.max(0, Math.floor(value));
  const singleHundreds = Math.floor(safeSingle / 100);
  const singleTens = Math.floor((safeSingle % 100) / 10);
  const singleOnes = safeSingle % 10;
  const singleLabel =
    singleHundreds > 0
      ? lang === 'bm'
        ? `${singleHundreds} ratus · ${singleTens} puluh · ${singleOnes} sa`
        : `${singleHundreds} ${singleHundreds === 1 ? 'hundred' : 'hundreds'} · ${singleTens} ${singleTens === 1 ? 'ten' : 'tens'} · ${singleOnes} ${singleOnes === 1 ? 'one' : 'ones'}`
      : lang === 'bm'
        ? `${singleTens} puluh · ${singleOnes} sa`
        : `${singleTens} tens · ${singleOnes} ones`;
  const singleViewWidth = Math.max(320, getClusterWidth(safeSingle) + 48);

  return (
    <svg
      viewBox={`0 0 ${singleViewWidth} 116`}
      className="mx-auto w-full max-w-md"
      role="img"
      aria-label={lang === 'bm' ? `Blok asas sepuluh untuk ${value}` : `Base-10 blocks for ${value}`}
    >
      {renderCluster(value, 24, singleLabel, 'var(--brand-primary)')}
    </svg>
  );
}

function ArrayGroupsBoard({
  rows,
  cols,
  mode,
  remainder = 0,
  hintLevel,
  revealed,
  lang,
  questionKey,
  soundEnabled,
}: {
  rows: number;
  cols: number;
  mode: 'multiply' | 'divide';
  remainder?: number;
  hintLevel: 0 | 1 | 2;
  revealed?: boolean;
  lang: Lang;
  questionKey?: string;
  soundEnabled: boolean;
}) {
  const { t } = useApp();
  const safeRows = Math.min(10, Math.max(1, rows));
  const safeCols = Math.min(12, Math.max(1, cols));
  const [selectedRows, setSelectedRows] = useState<number>(0);

  useEffect(() => {
    setSelectedRows(0);
  }, [questionKey, rows, cols]);

  const cell = 20;
  const gap = 5;
  const w = remainder > 0 ? Math.max(safeCols * (cell + gap) + 48, 220) : safeCols * (cell + gap) + 48;
  const h = safeRows * (cell + gap) + (remainder > 0 ? 52 : 34);

  const handleRowClick = (r: number) => {
    const next = selectedRows === r + 1 ? 0 : r + 1;
    setSelectedRows(next);
    if (next === 0) {
      playPopSound(soundEnabled);
    } else if (next === safeRows) {
      playCompleteSparkle(soundEnabled);
    } else {
      playStepNote(next - 1, soundEnabled);
    }
  };

  if (mode === 'divide') {
    const totalObjects = safeRows * safeCols + remainder;
    const hintedGroups = revealed || hintLevel >= 2 ? safeRows : hintLevel >= 1 ? 1 : 0;
    const groupsFormed = Math.min(safeRows, Math.max(selectedRows, hintedGroups));
    const groupedObjects = groupsFormed * safeCols;
    const looseObjects = Math.max(0, totalObjects - groupedObjects);
    const looseCols = Math.min(8, Math.max(4, safeCols + 1));
    const looseRows = Math.ceil(looseObjects / looseCols);
    const divideW = Math.max(safeCols, looseCols) * (cell + gap) + 48;
    const divideH = 34 + groupsFormed * (cell + gap) + (looseObjects > 0 ? 28 + looseRows * (cell + gap) : 12);
    const allGrouped = groupsFormed >= safeRows;
    return (
      <div className="space-y-2">
        <svg viewBox={`0 0 ${divideW} ${divideH}`} className="mx-auto w-full max-w-md max-h-60" role="img" aria-label={lang === 'bm' ? `${totalObjects} objek untuk dibuat kumpulan ${safeCols}` : `${totalObjects} objects to group by ${safeCols}`}>
          {Array.from({ length: groupsFormed }).map((_, r) => (
            <g key={`group-${r}`}>
              <text x="14" y={24 + r * (cell + gap) + cell * 0.68} fontSize="10" fontWeight="700" fill="var(--accent-amber)">{r + 1}</text>
              {Array.from({ length: safeCols }).map((__, c) => (
                <rect key={c} x={26 + c * (cell + gap)} y={20 + r * (cell + gap)} width={cell} height={cell} rx="5.5" fill="var(--accent-amber)" opacity="0.94" />
              ))}
            </g>
          ))}
          {looseObjects > 0 && (
            <g transform={`translate(26, ${28 + groupsFormed * (cell + gap)})`}>
              <text x="0" y="10" fontSize="11" fontWeight="700" fill="var(--text-secondary)">
                {allGrouped ? (lang === 'bm' ? `Baki: ${remainder}` : `Remainder: ${remainder}`) : lang === 'bm' ? 'Objek belum berkumpulan' : 'Ungrouped objects'}
              </text>
              {Array.from({ length: looseObjects }).map((_, i) => (
                <circle key={i} cx={10 + (i % looseCols) * (cell + gap)} cy={28 + Math.floor(i / looseCols) * (cell + gap)} r="8" fill="var(--brand-primary)" opacity="0.9" />
              ))}
            </g>
          )}
          {allGrouped && remainder === 0 && (
            <text x="26" y={34 + groupsFormed * (cell + gap)} fontSize="11" fontWeight="700" fill="var(--accent-amber)">{lang === 'bm' ? 'Baki: 0' : 'Remainder: 0'}</text>
          )}
        </svg>
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
          {groupsFormed > 0 && (
            <span className="quest-pop rounded-md bg-[var(--accent-amber-soft)] px-2.5 py-1 font-extrabold text-[var(--accent-amber)] tabular-nums">
              {Array.from({ length: groupsFormed }, (_, i) => (i + 1) * safeCols).join(' → ')}
            </span>
          )}
          {!allGrouped && (
            <button type="button" onClick={() => handleRowClick(groupsFormed)} className="quest-btn-3d min-h-[44px] rounded-lg border border-[var(--brand-strong)] bg-[var(--brand-primary)] px-3 py-1.5 font-bold text-[var(--bg-surface)]">
              {lang === 'bm' ? `Buat 1 kumpulan (${safeCols})` : `Make 1 group (${safeCols})`}
            </button>
          )}
          {selectedRows > 0 && !revealed && hintLevel < 2 && (
            <button type="button" onClick={() => { playPopSound(soundEnabled); setSelectedRows(0); }} className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 font-bold text-[var(--text-secondary)]">
              <RotateCcw className="h-3 w-3" />{t.quest.resetBoardBtn}
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="mx-auto w-full max-w-md max-h-52"
        role="img"
        aria-label={lang === 'bm' ? `Susunan ${safeRows} baris dan ${safeCols} lajur` : `${safeRows} by ${safeCols} visual array`}
      >
        {Array.from({ length: safeRows }).map((_, r) => {
          const isSelected = selectedRows > 0 && r < selectedRows;
          const isFirstFive = hintLevel >= 1 && safeRows >= 6 && r < 5;
          return (
            <g
              key={r}
              onClick={() => handleRowClick(r)}
              style={{ cursor: 'pointer' }}
            >
              {(hintLevel >= 1 || selectedRows > 0) && (
                <text
                  x="14"
                  y={24 + r * (cell + gap) + cell * 0.68}
                  fontSize="10"
                  fontWeight="700"
                  fill={isSelected ? 'var(--accent-amber)' : 'var(--text-secondary)'}
                >
                  {r + 1}
                </text>
              )}
              {Array.from({ length: safeCols }).map((__, c) => (
                <rect
                  key={`${r}-${c}`}
                  x={26 + c * (cell + gap)}
                  y={20 + r * (cell + gap)}
                  width={cell}
                  height={cell}
                  rx="5.5"
                  fill={
                    isSelected
                      ? 'var(--accent-amber)'
                      : isFirstFive
                          ? 'var(--brand-primary)'
                          : safeRows >= 6 && hintLevel >= 1
                            ? 'var(--accent-amber)'
                            : 'var(--brand-primary)'
                  }
                  opacity={selectedRows > 0 && !isSelected ? 0.32 : 0.94}
                />
              ))}
            </g>
          );
        })}
        {remainder > 0 && (
          <g transform={`translate(26, ${26 + safeRows * (cell + gap)})`}>
            <text x="0" y="12" fontSize="11" fontWeight="700" fill="var(--accent-amber)">
              {hintLevel >= 1 || selectedRows > 0
                ? lang === 'bm'
                  ? `Baki: ${remainder}`
                  : `Remainder: ${remainder}`
                : lang === 'bm'
                  ? 'Baki: ?'
                  : 'Remainder: ?'}
            </text>
            {Array.from({ length: remainder }).map((_, k) => (
              <circle key={k} cx={96 + k * 18} cy="8" r="6.5" fill="var(--accent-amber)" />
            ))}
          </g>
        )}
      </svg>

      <div className="flex flex-wrap items-center justify-center gap-1.5 text-xs">
        {selectedRows > 0 ? (
          <span className="quest-pop rounded-md bg-[var(--accent-amber-soft)] px-2.5 py-1 font-extrabold text-[var(--accent-amber)] tabular-nums">
            {Array.from({ length: selectedRows }, (_, i) => (i + 1) * safeCols).join(' → ')}
          </span>
        ) : (
          <span className="font-semibold text-[var(--text-secondary)]">
            {t.quest.tapRowSkipHint}
          </span>
        )}
      </div>
    </div>
  );
}

function FractionVisualBoard({
  mode,
  num,
  den,
  num2,
  den2,
  hintLevel,
  revealed,
  lang,
  questionKey,
  soundEnabled,
}: {
  mode: 'bar' | 'pie' | 'grid100' | 'area-mul';
  num: number;
  den: number;
  num2?: number;
  den2?: number;
  hintLevel: 0 | 1 | 2;
  revealed?: boolean;
  lang: Lang;
  questionKey?: string;
  soundEnabled: boolean;
}) {
  const { t } = useApp();
  const [tappedSlices, setTappedSlices] = useState<number[]>([]);

  useEffect(() => {
    setTappedSlices([]);
  }, [questionKey, num, den]);

  const toggleSlice = (idx: number, totalTarget: number) => {
    if (tappedSlices.includes(idx)) return;
    const next = [...tappedSlices, idx];
    setTappedSlices(next);
    if (next.length >= totalTarget) {
      playCompleteSparkle(soundEnabled);
    } else {
      playStepNote(next.length - 1, soundEnabled);
    }
  };

  if (mode === 'pie') {
    const cx = 100;
    const cy = 78;
    const r = 56;
    const slices = Array.from({ length: den }).map((_, i) => {
      const startAngle = (i * 2 * Math.PI) / den - Math.PI / 2;
      const endAngle = ((i + 1) * 2 * Math.PI) / den - Math.PI / 2;
      const x1 = cx + r * Math.cos(startAngle);
      const y1 = cy + r * Math.sin(startAngle);
      const x2 = cx + r * Math.cos(endAngle);
      const y2 = cy + r * Math.sin(endAngle);
      const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
      const path = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
      return { path, shaded: i < num };
    });
    return (
      <div className="space-y-2">
        <svg viewBox="0 0 200 156" className="mx-auto w-40" role="img" aria-label={`${num}/${den}`}>
          {slices.map((s, idx) => {
            const isTapped = tappedSlices.includes(idx);
            return (
              <path
                key={idx}
                d={s.path}
                onClick={() => s.shaded && toggleSlice(idx, num)}
                style={{ cursor: s.shaded ? 'pointer' : 'default' }}
                fill={
                  isTapped
                    ? 'var(--accent-amber)'
                    : s.shaded
                      ? 'var(--brand-primary)'
                      : 'var(--bg-surface)'
                }
                stroke="var(--border-subtle)"
                strokeWidth="2.5"
              />
            );
          })}
        </svg>
        <div className="text-center text-xs font-semibold text-[var(--text-secondary)] tabular-nums">
          {tappedSlices.length > 0 ? (
            <span className="rounded bg-[var(--accent-amber-soft)] px-2 py-0.5 font-extrabold text-[var(--accent-amber)]">
              {tappedSlices.length} / {den}
            </span>
          ) : (
            t.quest.tapSliceHint
          )}
        </div>
      </div>
    );
  }

  if (mode === 'grid100') {
    const cell = 13;
    const gap = 2;
    return (
      <svg viewBox="0 0 180 165" className="mx-auto w-44" role="img" aria-label={`${num}/100`}>
        {Array.from({ length: 100 }).map((_, i) => {
          const r = Math.floor(i / 10);
          const c = i % 10;
          const shaded = i < num;
          return (
            <rect
              key={i}
              x={15 + c * (cell + gap)}
              y={8 + r * (cell + gap)}
              width={cell}
              height={cell}
              rx="2.5"
              fill={shaded ? 'var(--brand-primary)' : 'var(--bg-surface)'}
              stroke="var(--border-subtle)"
              strokeWidth="1"
            />
          );
        })}
      </svg>
    );
  }

  if (mode === 'area-mul') {
    const rows = Math.max(2, den);
    const cols = Math.max(2, den2 ?? 2);
    const activeNum2 = num2 ?? 1;
    const cw = Math.min(34, Math.floor(170 / cols));
    const ch = Math.min(34, Math.floor(132 / rows));
    const ox = 110 - (cols * cw) / 2;
    const oy = 14;
    const overlapCount = num * activeNum2;

    return (
      <div className="space-y-1.5">
        <svg
          viewBox="0 0 220 176"
          className="mx-auto w-56"
          role="img"
          aria-label={lang === 'bm' ? `Grid luas ${num}/${den} × ${activeNum2}/${cols}` : `Area grid ${num}/${den} × ${activeNum2}/${cols}`}
        >
          {Array.from({ length: rows }).map((_, r) =>
            Array.from({ length: cols }).map((__, c) => {
              const inRow = r < num;
              const inCol = c < activeNum2;
              const both = inRow && inCol;
              const cellIdx = r * cols + c;
              const isTapped = tappedSlices.includes(cellIdx);
              let fill = 'var(--bg-surface)';
              if (both) fill = isTapped ? 'var(--accent-amber)' : 'var(--brand-primary)';
              else if (inRow) fill = 'var(--brand-soft)';
              else if (inCol) fill = 'var(--accent-amber-soft)';
              return (
                <g
                  key={`${r}-${c}`}
                  onClick={() => both && toggleSlice(cellIdx, overlapCount)}
                  style={{ cursor: both ? 'pointer' : 'default' }}
                >
                  <rect
                    x={ox + c * cw}
                    y={oy + r * ch}
                    width={cw}
                    height={ch}
                    fill={fill}
                    stroke={both && hintLevel >= 1 ? 'var(--accent-amber)' : 'var(--border-subtle)'}
                    strokeWidth={both && hintLevel >= 1 ? '2' : '1.4'}
                  />
                  {isTapped && (
                    <text
                      x={ox + c * cw + cw / 2}
                      y={oy + r * ch + ch * 0.65}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="800"
                      fill="#FFFFFF"
                    >
                      {tappedSlices.indexOf(cellIdx) + 1}
                    </text>
                  )}
                  {both && !isTapped && hintLevel >= 1 && (
                    <circle cx={ox + c * cw + cw / 2} cy={oy + r * ch + ch / 2} r="4" fill="var(--bg-surface)" />
                  )}
                </g>
              );
            })
          )}
          <text x="110" y={oy + rows * ch + 22} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-secondary)">
            {lang === 'bm'
              ? `Bertindih: ${tappedSlices.length > 0 ? tappedSlices.length : hintLevel >= 2 || revealed ? overlapCount : '?'} daripada ${rows * cols}`
              : `Overlap: ${tappedSlices.length > 0 ? tappedSlices.length : hintLevel >= 2 || revealed ? overlapCount : '?'} of ${rows * cols}`}
          </text>
        </svg>
      </div>
    );
  }

  if (typeof num2 === 'number' && typeof den2 === 'number') {
    const barW = 240;
    const partW1 = barW / Math.max(1, den);
    const partW2 = barW / Math.max(1, den2);
    return (
      <div className="space-y-2">
        <svg viewBox="0 0 320 112" className="mx-auto w-full max-w-sm" role="img" aria-label={`${num}/${den} + ${num2}/${den2}`}>
          <text x="18" y="34" fontSize="11" fontWeight="800" fill="var(--brand-strong)">
            {num}/{den}
          </text>
          {Array.from({ length: den }).map((_, i) => {
            const shaded = i < num;
            return (
              <rect
                key={`b1-${i}`}
                x={58 + i * partW1}
                y="14"
                width={partW1 - 2}
                height="30"
                rx="5"
                fill={shaded ? 'var(--brand-primary)' : 'var(--bg-surface)'}
                stroke="var(--border-subtle)"
                strokeWidth="1.6"
              />
            );
          })}
          <text x="18" y="80" fontSize="11" fontWeight="800" fill="var(--accent-amber)">
            +{num2}/{den2}
          </text>
          {Array.from({ length: den2 }).map((_, i) => {
            const shaded = i < num2;
            return (
              <rect
                key={`b2-${i}`}
                x={58 + i * partW2}
                y="60"
                width={partW2 - 2}
                height="30"
                rx="5"
                fill={shaded ? 'var(--accent-amber)' : 'var(--bg-surface)'}
                stroke="var(--border-subtle)"
                strokeWidth="1.6"
              />
            );
          })}
        </svg>
      </div>
    );
  }

  const barW = 280;
  const partW = barW / Math.max(1, den);
  return (
    <div className="space-y-2">
      <svg viewBox="0 0 320 74" className="mx-auto w-full max-w-sm" role="img" aria-label={`${num}/${den}`}>
        {Array.from({ length: den }).map((_, i) => {
          const shaded = i < num;
          const isTapped = tappedSlices.includes(i);
          return (
            <rect
              key={i}
              x={20 + i * partW}
              y="14"
              width={partW - 2}
              height="38"
              rx="6"
              onClick={() => shaded && toggleSlice(i, num)}
              style={{ cursor: shaded ? 'pointer' : 'default' }}
              fill={
                isTapped
                  ? 'var(--accent-amber)'
                  : shaded
                    ? 'var(--brand-primary)'
                    : 'var(--bg-surface)'
              }
              stroke="var(--border-subtle)"
              strokeWidth="1.8"
            />
          );
        })}
      </svg>
      <div className="text-center text-xs font-semibold text-[var(--text-secondary)] tabular-nums">
        {tappedSlices.length > 0 ? (
          <span className="rounded bg-[var(--accent-amber-soft)] px-2 py-0.5 font-extrabold text-[var(--accent-amber)]">
            {tappedSlices.length} / {den}
          </span>
        ) : (
          t.quest.tapSliceHint
        )}
      </div>
    </div>
  );
}

function MoneyClockBoard({
  mode,
  notes = [],
  hour = 3,
  minute = 0,
  is24h,
  hintLevel,
  lang,
  questionKey,
  soundEnabled,
}: {
  mode: 'money' | 'clock';
  notes?: number[];
  hour?: number;
  minute?: number;
  is24h?: boolean;
  hintLevel: 0 | 1 | 2;
  lang: Lang;
  questionKey?: string;
  soundEnabled: boolean;
}) {
  const { t } = useApp();
  const [countedIndices, setCountedIndices] = useState<number[]>([]);
  const [minuteMarks, setMinuteMarks] = useState<number>(0);

  useEffect(() => {
    setCountedIndices([]);
    setMinuteMarks(0);
  }, [questionKey, mode, notes.length, minute]);

  if (mode === 'money') {
    const runningTotal = countedIndices.reduce((s, idx) => s + (notes[idx] ?? 0), 0);

    const handleNoteClick = (idx: number) => {
      if (countedIndices.includes(idx)) return;
      const next = [...countedIndices, idx];
      setCountedIndices(next);
      if (next.length >= notes.length) {
        playCompleteSparkle(soundEnabled);
      } else {
        playStepNote(next.length - 1, soundEnabled);
      }
    };

    return (
      <div className="space-y-3 py-1">
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {notes.map((val, i) => {
            const meta = NOTE_META[val] ?? { color: '#087246', label: `RM${val}` };
            const isCounted = countedIndices.includes(i);
            return (
              <button
                key={i}
                type="button"
                onClick={() => handleNoteClick(i)}
                aria-pressed={isCounted}
                style={{ backgroundColor: meta.color }}
                className={`quest-btn-3d flex h-14 w-24 items-center justify-between rounded-xl border-2 px-2.5 text-white shadow-sm ${
                  isCounted
                    ? 'quest-finger-pop border-white ring-2 ring-[var(--brand-primary)] opacity-90'
                    : 'border-white/40 hover:scale-105'
                }`}
              >
                <span className="text-[10px] font-bold opacity-85">
                  {isCounted ? '✓' : 'BNM'}
                </span>
                <span className="font-display text-base font-extrabold tabular-nums">{meta.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
          <span className="font-semibold text-[var(--text-secondary)]">
            {t.quest.tapNoteCountHint}
          </span>
          <span className="rounded-lg bg-[var(--brand-soft)] px-2.5 py-1 font-extrabold text-[var(--brand-strong)] tabular-nums">
            {t.quest.liveTotalRmLabel}: RM{runningTotal}
          </span>
          {countedIndices.length > 0 && (
            <button
              type="button"
              onClick={() => {
                playPopSound(soundEnabled);
                setCountedIndices([]);
              }}
              className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 font-bold text-[var(--text-primary)]"
            >
              <RotateCcw className="h-3 w-3" />
              {t.quest.resetBoardBtn}
            </button>
          )}
        </div>
      </div>
    );
  }

  const cx = 90;
  const cy = 90;
  const hrAngle = ((hour % 12) + minute / 60) * 30 - 90;
  const minAngle = minute * 6 - 90;
  const hx = cx + 38 * Math.cos((hrAngle * Math.PI) / 180);
  const hy = cy + 38 * Math.sin((hrAngle * Math.PI) / 180);
  const mx = cx + 56 * Math.cos((minAngle * Math.PI) / 180);
  const my = cy + 56 * Math.sin((minAngle * Math.PI) / 180);
  const maxFiveSteps = Math.max(1, Math.floor(minute / 5));

  return (
    <div className="space-y-2">
      <svg
        viewBox="0 0 180 180"
        className="mx-auto w-40"
        role="img"
        aria-label={lang === 'bm' ? `Jam analog pukul ${hour}:${String(minute).padStart(2, '0')}` : `Analog clock showing ${hour}:${String(minute).padStart(2, '0')}`}
      >
        <circle cx={cx} cy={cy} r="76" fill="var(--bg-surface)" stroke="var(--border-subtle)" strokeWidth="4" />
        {Array.from({ length: 12 }).map((_, i) => {
          const n = i + 1;
          const ang = (n * 30 - 90) * (Math.PI / 180);
          const tx = cx + 61 * Math.cos(ang);
          const ty = cy + 61 * Math.sin(ang) + 4;
          const highlighted = minuteMarks > 0 && n <= minuteMarks;
          return (
            <g key={n}>
              {highlighted && (
                <circle cx={tx} cy={ty - 4} r="9" fill="var(--accent-amber-soft)" />
              )}
              <text
                x={tx}
                y={ty}
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill={highlighted ? 'var(--accent-amber)' : 'var(--text-primary)'}
              >
                {n}
              </text>
            </g>
          );
        })}
        <line x1={cx} y1={cy} x2={hx} y2={hy} stroke="var(--brand-primary)" strokeWidth="5" strokeLinecap="round" />
        <line x1={cx} y1={cy} x2={mx} y2={my} stroke="var(--accent-amber)" strokeWidth="3.2" strokeLinecap="round" />
        <circle cx={cx} cy={cy} r="4.5" fill="var(--text-primary)" />
        {is24h && hintLevel >= 1 && (
          <text x={cx} y="176" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--accent-amber)">
            p.m. = +12h
          </text>
        )}
      </svg>

      {minute >= 5 && (
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => {
              const next = minuteMarks >= maxFiveSteps ? 0 : minuteMarks + 1;
              setMinuteMarks(next);
              if (next > 0) playStepNote(next - 1, soundEnabled);
            }}
            className="quest-btn-3d rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
          >
            {t.quest.countMinuteStepBtn}
          </button>
          {minuteMarks > 0 && (
            <span className="rounded-md bg-[var(--accent-amber-soft)] px-2.5 py-1 font-extrabold text-[var(--accent-amber)] tabular-nums" aria-live="polite">
              {lang === 'bm' ? 'Kiraan minit' : 'Minute count'}: {Array.from({ length: minuteMarks }, (_, i) => (i + 1) * 5).join(' → ')} {lang === 'bm' ? 'minit' : 'minutes'}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

function GeometryGridBoard({
  mode,
  width = 5,
  height = 4,
  radius = 7,
  highlight = 'area',
  hintLevel,
  lang,
  questionKey,
  soundEnabled,
}: {
  mode: 'rect' | 'circle' | 'polygon';
  width?: number;
  height?: number;
  radius?: number;
  highlight?: 'perimeter' | 'area' | 'radius' | 'diameter';
  hintLevel: 0 | 1 | 2;
  lang: Lang;
  questionKey?: string;
  soundEnabled: boolean;
}) {
  const { t } = useApp();
  const [stepCount, setStepCount] = useState(0);

  useEffect(() => {
    setStepCount(0);
  }, [questionKey]);

  if (mode === 'circle') {
    const isDia = highlight === 'diameter';
    return (
      <svg viewBox="0 0 220 156" className="mx-auto w-52" role="img" aria-label={isDia ? 'Diameter' : 'Radius'}>
        <circle cx="110" cy="76" r="56" fill="var(--brand-soft)" stroke="var(--brand-primary)" strokeWidth="3" />
        <circle cx="110" cy="76" r="4" fill="var(--text-primary)" />
        <line
          x1={isDia ? 54 : 110}
          y1="76"
          x2="166"
          y2="76"
          stroke="var(--accent-amber)"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <text x="110" y="66" textAnchor="middle" fontSize="12" fontWeight="800" fill="var(--accent-amber)">
          {isDia ? `d = ? (r = ${radius} cm)` : `r = ? (d = ${radius * 2} cm)`}
        </text>
      </svg>
    );
  }

  const cw = 22;
  const ox = 110 - (width * cw) / 2;
  const oy = 18;
  const maxSteps = highlight === 'perimeter' ? 4 : height;
  const activeStep = Math.max(stepCount, hintLevel >= 2 ? maxSteps : hintLevel >= 1 ? 1 : 0);

  const handleStep = () => {
    const next = activeStep >= maxSteps ? 0 : activeStep + 1;
    setStepCount(next);
    if (next === 0) playPopSound(soundEnabled);
    else if (next === maxSteps) playCompleteSparkle(soundEnabled);
    else playStepNote(next - 1, soundEnabled);
  };

  const sideSum =
    activeStep === 0
      ? ''
      : [width, height, width, height].slice(0, activeStep).join(' + ');

  return (
    <div className="space-y-2">
      <svg
        viewBox={`0 0 220 ${height * cw + 46}`}
        className="mx-auto w-56"
        role="img"
        aria-label={lang === 'bm' ? `Grid segi empat ${width} × ${height}` : `${width} × ${height} rectangle grid`}
      >
        {Array.from({ length: height }).map((_, r) =>
          Array.from({ length: width }).map((__, c) => {
            const tileNum = r * width + c + 1;
            const filledRow = highlight === 'area' && r < activeStep;
            return (
              <g key={`${r}-${c}`}>
                <rect
                  x={ox + c * cw}
                  y={oy + r * cw}
                  width={cw}
                  height={cw}
                  fill={filledRow ? 'var(--brand-primary)' : highlight === 'area' ? 'var(--brand-soft)' : 'var(--bg-surface)'}
                  stroke="var(--border-subtle)"
                  strokeWidth="1"
                  opacity={filledRow ? 0.85 : 1}
                />
                {filledRow && (
                  <text
                    x={ox + c * cw + cw / 2}
                    y={oy + r * cw + cw * 0.66}
                    textAnchor="middle"
                    fontSize="8.5"
                    fontWeight="800"
                    fill="#FFFFFF"
                  >
                    {tileNum}
                  </text>
                )}
              </g>
            );
          })
        )}

        <rect
          x={ox}
          y={oy}
          width={width * cw}
          height={height * cw}
          fill="none"
          stroke="var(--brand-primary)"
          strokeWidth="2"
        />

        {/* Highlight perimeter sides step-by-step */}
        {highlight === 'perimeter' && activeStep >= 1 && (
          <line x1={ox} y1={oy} x2={ox + width * cw} y2={oy} stroke="var(--accent-amber)" strokeWidth="4.5" strokeLinecap="round" />
        )}
        {highlight === 'perimeter' && activeStep >= 2 && (
          <line x1={ox + width * cw} y1={oy} x2={ox + width * cw} y2={oy + height * cw} stroke="var(--accent-amber)" strokeWidth="4.5" strokeLinecap="round" />
        )}
        {highlight === 'perimeter' && activeStep >= 3 && (
          <line x1={ox + width * cw} y1={oy + height * cw} x2={ox} y2={oy + height * cw} stroke="var(--accent-amber)" strokeWidth="4.5" strokeLinecap="round" />
        )}
        {highlight === 'perimeter' && activeStep >= 4 && (
          <line x1={ox} y1={oy + height * cw} x2={ox} y2={oy} stroke="var(--accent-amber)" strokeWidth="4.5" strokeLinecap="round" />
        )}

        <text x="110" y={oy + height * cw + 18} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-primary)">
          {highlight === 'perimeter' && sideSum
            ? `${sideSum} cm`
            : highlight === 'area' && activeStep > 0
              ? `${activeStep} × ${width} = ${activeStep * width} cm²`
              : `${width} cm × ${height} cm`}
        </text>
      </svg>

      <div className="flex justify-center">
        <button
          type="button"
          onClick={handleStep}
          className="quest-btn-3d inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
        >
          <Sparkles className="h-3.5 w-3.5 text-[var(--accent-amber)]" />
          {highlight === 'perimeter' ? t.quest.tapNextSideBtn : t.quest.fillNextRowBtn} ({activeStep}/{maxSteps})
        </button>
      </div>
    </div>
  );
}

function DataBarsBoard({
  mode,
  values = [],
  likelihoodIndex = 2,
  lang,
  questionKey,
  soundEnabled,
}: {
  mode: 'bars' | 'probability';
  values?: { label: string; value: number }[];
  likelihoodIndex?: 0 | 1 | 2 | 3 | 4;
  lang: Lang;
  questionKey?: string;
  soundEnabled: boolean;
}) {
  const [selectedBar, setSelectedBar] = useState<number | null>(null);
  const [selectedPoint, setSelectedPoint] = useState<number | null>(null);

  useEffect(() => {
    setSelectedBar(null);
    setSelectedPoint(null);
  }, [questionKey]);

  if (mode === 'probability') {
    const labels =
      lang === 'bm'
        ? ['Mustahil', 'Kecil', 'Sama', 'Besar', 'Pasti']
        : ['Impossible', 'Unlikely', 'Equally', 'Likely', 'Certain'];
    const chancePcts = ['0%', '~25%', '50%', '~75%', '100%'];
    const activePoint = selectedPoint;

    return (
      <div className="space-y-2">
        <svg viewBox="0 0 360 72" className="mx-auto w-full max-w-md" role="img" aria-label={labels[likelihoodIndex]}>
          <line x1="28" y1="30" x2="332" y2="30" stroke="var(--border-subtle)" strokeWidth="4" strokeLinecap="round" />
          {labels.map((lbl, idx) => {
            const x = 28 + idx * 76;
            const isSelected = activePoint === idx;
            return (
              <g
                key={lbl}
                onClick={() => {
                  playPopSound(soundEnabled);
                  setSelectedPoint(isSelected ? null : idx);
                }}
                style={{ cursor: 'pointer' }}
              >
                {isSelected && (
                  <circle cx={x} cy="30" r="14" fill="var(--accent-amber-soft)" />
                )}
                <circle
                  cx={x}
                  cy="30"
                  r="8"
                  fill={isSelected ? 'var(--accent-amber)' : 'var(--bg-surface)'}
                  stroke={isSelected ? 'var(--accent-amber)' : 'var(--brand-primary)'}
                  strokeWidth="2.2"
                />
                <text
                  x={x}
                  y="56"
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight={isSelected ? '800' : '700'}
                  fill={isSelected ? 'var(--accent-amber)' : 'var(--text-secondary)'}
                >
                  {lbl}
                </text>
              </g>
            );
          })}
        </svg>
        <div className="text-center text-xs">
          {activePoint !== null ? (
            <span className="quest-pop inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] px-3 py-1 font-extrabold text-[var(--accent-amber)] tabular-nums">
              {labels[activePoint]}: {chancePcts[activePoint]}
            </span>
          ) : (
            <span className="font-semibold text-[var(--text-secondary)]">
              {lang === 'bm'
                ? 'Ketik mana-mana titik skala untuk lihat peratus peluang'
                : 'Tap any scale point to preview its chance %'}
            </span>
          )}
        </div>
      </div>
    );
  }

  const maxVal = Math.max(1, ...values.map((v) => v.value));
  return (
    <svg viewBox="0 0 280 128" className="mx-auto w-full max-w-xs" role="img" aria-label={lang === 'bm' ? 'Carta palang data' : 'Data bar chart'}>
      <line x1="22" y1="100" x2="258" y2="100" stroke="var(--border-subtle)" strokeWidth="2" />
      {values.map((item, idx) => {
        const barH = Math.round((item.value / maxVal) * 74);
        const x = 34 + idx * 44;
        const y = 100 - barH;
        const active = selectedBar === idx;
        return (
          <g
            key={item.label}
            onClick={() => {
              playPopSound(soundEnabled);
              setSelectedBar(active ? null : idx);
            }}
            style={{ cursor: 'pointer' }}
          >
            {active && (
              <line x1="22" y1={y} x2="258" y2={y} stroke="var(--accent-amber)" strokeWidth="1.5" strokeDasharray="4 3" />
            )}
            <rect
              x={x}
              y={y}
              width="26"
              height={barH}
              rx="5"
              fill={active ? 'var(--accent-amber)' : 'var(--brand-primary)'}
            />
            <text x={x + 13} y={y - 5} textAnchor="middle" fontSize="11" fontWeight="800" fill="var(--text-primary)">
              {item.value}
            </text>
            <text x={x + 13} y="116" textAnchor="middle" fontSize="10" fontWeight="600" fill="var(--text-secondary)">
              {item.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function GameVisualBoard({ spec, lang, hintLevel, revealed, questionKey, showHelperHands }: GameVisualBoardProps) {
  const { progress } = useApp();
  const soundEnabled = progress.quest.soundEnabled;

  return (
    <div className="quest-playmat rounded-xl border border-[var(--border-subtle)] p-3 sm:p-4">
      {spec.kind === 'ten-frame' && (
        <TenFrameBoard
          count={spec.count}
          highlightCount={spec.highlightCount}
          compareCount={spec.compareCount}
          max={spec.max}
          lang={lang}
          hintLevel={hintLevel}
          questionKey={questionKey}
          soundEnabled={soundEnabled}
        />
      )}
      {spec.kind === 'number-line' && (
        <NumberLineBoard
          min={spec.min}
          max={spec.max}
          start={spec.start}
          jump={spec.jump}
          showJump={spec.showJump}
          markers={spec.markers}
          maskValue={spec.maskValue}
          hintLevel={hintLevel}
          revealed={revealed}
          lang={lang}
          questionKey={questionKey}
          soundEnabled={soundEnabled}
          showHelperHands={showHelperHands}
        />
      )}
      {spec.kind === 'base-ten' && (
        <BaseTenBoard
          value={spec.value}
          secondValue={spec.secondValue}
          operation={spec.operation}
          showRegroup={spec.showRegroup}
          hintLevel={hintLevel}
          lang={lang}
          questionKey={questionKey}
          soundEnabled={soundEnabled}
        />
      )}
      {spec.kind === 'array-groups' && (
        <ArrayGroupsBoard
          rows={spec.rows}
          cols={spec.cols}
          mode={spec.mode}
          remainder={spec.remainder}
          hintLevel={hintLevel}
          revealed={revealed}
          lang={lang}
          questionKey={questionKey}
          soundEnabled={soundEnabled}
        />
      )}
      {spec.kind === 'fraction-visual' && (
        <FractionVisualBoard
          mode={spec.mode}
          num={spec.num}
          den={spec.den}
          num2={spec.num2}
          den2={spec.den2}
          hintLevel={hintLevel}
          revealed={revealed}
          lang={lang}
          questionKey={questionKey}
          soundEnabled={soundEnabled}
        />
      )}
      {spec.kind === 'money-clock' && (
        <MoneyClockBoard
          mode={spec.mode}
          notes={spec.notes}
          hour={spec.hour}
          minute={spec.minute}
          is24h={spec.is24h}
          hintLevel={hintLevel}
          lang={lang}
          questionKey={questionKey}
          soundEnabled={soundEnabled}
        />
      )}
      {spec.kind === 'geometry-grid' && (
        <GeometryGridBoard
          mode={spec.mode}
          width={spec.width}
          height={spec.height}
          radius={spec.radius}
          highlight={spec.highlight}
          hintLevel={hintLevel}
          lang={lang}
          questionKey={questionKey}
          soundEnabled={soundEnabled}
        />
      )}
      {spec.kind === 'data-bars' && (
        <DataBarsBoard
          mode={spec.mode}
          values={spec.values}
          likelihoodIndex={spec.likelihoodIndex}
          lang={lang}
          questionKey={questionKey}
          soundEnabled={soundEnabled}
        />
      )}
    </div>
  );
}
