import { useEffect, useState } from 'react';
import { shuffleLabOptions } from '../../utils/answerShuffle';
import { CheckCircle2, HelpCircle, Sparkles, Trophy, XCircle } from 'lucide-react';
import type { Lang } from '../../types/math';

export interface CoordinatesRatioLabProps {
  lang: Lang;
  initialPreset?: number;
}

type CoordRatioTab = 'cartesian' | 'ratio';

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

interface CoordChallenge {
  id: number;
  tab: CoordRatioTab;
  kind: 'plot' | 'mc';
  targetX?: number;
  targetY?: number;
  promptBm: string;
  promptEn: string;
  hintBm: string;
  hintEn: string;
  options?: { label: string; isCorrect: boolean }[];
}

function buildCoordChallenge(seed: number): CoordChallenge {
  const idx = seed % 4;
  if (idx === 0 || idx === 2) {
    const pts = [
      { x: 7, y: 4 },
      { x: 3, y: 8 },
      { x: 9, y: 2 },
      { x: 5, y: 6 },
    ];
    const p = pts[seed % pts.length];
    return {
      id: seed,
      tab: 'cartesian',
      kind: 'plot',
      targetX: p.x,
      targetY: p.y,
      promptBm: `Plotkan Titik A tepat pada koordinat (${p.x}, ${p.y}) pada satah Cartes.`,
      promptEn: `Plot Point A exactly at coordinates (${p.x}, ${p.y}) on the Cartesian plane.`,
      hintBm: `Mulakan dari asalan (0, 0): gerak ${p.x} unit mengufuk (kanan) dan ${p.y} unit mencancang (atas).`,
      hintEn: `Start from the origin (0, 0): move ${p.x} units horizontally (right) and ${p.y} units vertically (up).`,
    };
  }
  if (idx === 1) {
    return {
      id: seed,
      tab: 'cartesian',
      kind: 'mc',
      promptBm: 'Apakah jarak mengufuk dan jarak mencancang dari Titik A (2, 3) ke Titik B (8, 7)?',
      promptEn: 'What are the horizontal and vertical distances from Point A (2, 3) to Point B (8, 7)?',
      hintBm: 'Mengufuk = 8 − 2 = 6 unit. Mencancang = 7 − 3 = 4 unit.',
      hintEn: 'Horizontal = 8 − 2 = 6 units. Vertical = 7 − 3 = 4 units.',
      options: shuffleLabOptions([
        { label: '6, 4', isCorrect: true },
        { label: '4, 6', isCorrect: false },
        { label: '10, 10', isCorrect: false },
        { label: '5, 5', isCorrect: false },
      ], 'coord', seed),
    };
  }
  return {
    id: seed,
    tab: 'ratio',
    kind: 'mc',
    promptBm: 'Nisbah bilangan guli merah kepada biru ialah 2 : 5. Jika ada 12 biji guli merah, berapakah bilangan guli biru?',
    promptEn: 'The ratio of red marbles to blue marbles is 2 : 5. If there are 12 red marbles, how many blue marbles are there?',
    hintBm: 'Pengganda k = 12 ÷ 2 = 6. Maka guli biru = 5 × 6 = 30.',
    hintEn: 'Multiplier k = 12 ÷ 2 = 6. So blue marbles = 5 × 6 = 30.',
    options: shuffleLabOptions([
      { label: '30', isCorrect: true },
      { label: '15', isCorrect: false },
      { label: '25', isCorrect: false },
      { label: '60', isCorrect: false },
    ], 'coord', seed),
  };
}

export function CoordinatesRatioLab({ lang, initialPreset }: CoordinatesRatioLabProps) {
  const [tab, setTab] = useState<CoordRatioTab>(() =>
    initialPreset && initialPreset >= 5 ? 'ratio' : 'cartesian',
  );

  // Cartesian plane state (0..10)
  const [activePoint, setActivePoint] = useState<'A' | 'B'>('A');
  const [ptA, setPtA] = useState({ x: 2, y: 3 });
  const [ptB, setPtB] = useState({ x: 7, y: 8 });

  // Ratio state
  const [ratioA, setRatioA] = useState(2);
  const [ratioB, setRatioB] = useState(5);
  const [scaleK, setScaleK] = useState(3);

  // Challenge state
  const [challengeOpen, setChallengeOpen] = useState(false);
  const [seed, setSeed] = useState(0);
  const [challenge, setChallenge] = useState<CoordChallenge>(() => buildCoordChallenge(0));
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [showHint, setShowHint] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    if (initialPreset === 3 || initialPreset === 4) {
      setTab('cartesian');
    } else if (initialPreset === 5 || initialPreset === 6) {
      setTab('ratio');
    }
  }, [initialPreset]);

  // Grid geometry
  const padLeft = 38;
  const padBottom = 34;
  const padTop = 18;
  const padRight = 18;
  const gridSize = 250; // 10 units -> 25px per unit
  const stepPx = gridSize / 10;

  const toSvgX = (x: number) => padLeft + x * stepPx;
  const toSvgY = (y: number) => padTop + (10 - y) * stepPx;

  const dx = ptB.x - ptA.x;
  const dy = ptB.y - ptA.y;
  const horizDist = Math.abs(dx);
  const vertDist = Math.abs(dy);

  const gRatio = gcd(ratioA, ratioB);
  const simpA = ratioA / gRatio;
  const simpB = ratioB / gRatio;
  const scaledA = ratioA * scaleK;
  const scaledB = ratioB * scaleK;
  const scaledTotal = scaledA + scaledB;

  const placePoint = (x: number, y: number) => {
    const cx = Math.max(0, Math.min(10, x));
    const cy = Math.max(0, Math.min(10, y));
    if (activePoint === 'A') {
      setPtA({ x: cx, y: cy });
    } else {
      setPtB({ x: cx, y: cy });
    }
    setFeedback('idle');
  };

  const t =
    lang === 'bm'
      ? {
          title: 'Makmal Satah Cartes & Model Nisbah',
          cartesianTab: 'Satah Cartes (x, y)',
          ratioTab: 'Model Bar Nisbah (A : B)',
          challengeBtn: 'Cabaran Mini',
          selectPoint: 'Titik Aktif untuk Digerakkan:',
          pointA: 'Titik A',
          pointB: 'Titik B',
          origin: 'Asalan (0, 0)',
          xAxis: 'Paksi-x',
          yAxis: 'Paksi-y',
          clickGridHint: 'Klik mana-mana persilangan grid untuk meletakkan titik aktif.',
          horizDist: 'Jarak Mengufuk (x)',
          vertDist: 'Jarak Mencancang (y)',
          units: 'unit',
          directionLabel: 'Pergerakan A → B',
          right: 'kanan',
          left: 'kiri',
          up: 'atas',
          down: 'bawah',
          samePos: 'Kedua-dua titik berada pada koordinat yang sama.',
          partA: 'Bahagian A',
          partB: 'Bahagian B',
          multiplierLabel: 'Pengganda (k)',
          baseRatio: 'Nisbah Asas',
          simplestRatio: 'Nisbah Termudah',
          scaledRatio: 'Nisbah Setara (×k)',
          totalParts: 'Jumlah Kuantiti',
          checkAnswer: 'Semak Jawapan',
          nextPuzzle: 'Soalan Seterusnya',
          hint: 'Petunjuk',
          scoreLabel: 'Skor',
          correctMsg: 'Hebat! Koordinat dan nisbah anda tepat.',
          wrongMsg: 'Belum tepat. Semak paksi-x dahulu, kemudian paksi-y, atau semak pengganda nisbah.',
        }
      : {
          title: 'First-Quadrant Cartesian Plane & Ratio Lab',
          cartesianTab: 'Cartesian Plane (x, y)',
          ratioTab: 'Ratio Bar Model (A : B)',
          challengeBtn: 'Mini Challenge',
          selectPoint: 'Active Point to Move:',
          pointA: 'Point A',
          pointB: 'Point B',
          origin: 'Origin (0, 0)',
          xAxis: 'x-axis',
          yAxis: 'y-axis',
          clickGridHint: 'Click any grid intersection to plot the active point.',
          horizDist: 'Horizontal Distance (x)',
          vertDist: 'Vertical Distance (y)',
          units: 'units',
          directionLabel: 'Movement A → B',
          right: 'right',
          left: 'left',
          up: 'up',
          down: 'down',
          samePos: 'Both points are at the same coordinate.',
          partA: 'Part A',
          partB: 'Part B',
          multiplierLabel: 'Multiplier (k)',
          baseRatio: 'Base Ratio',
          simplestRatio: 'Simplest Form',
          scaledRatio: 'Scaled Ratio (×k)',
          totalParts: 'Total Quantity',
          checkAnswer: 'Check Answer',
          nextPuzzle: 'Next Puzzle',
          hint: 'Hint',
          scoreLabel: 'Score',
          correctMsg: 'Well done! Your coordinate or ratio answer is exact.',
          wrongMsg: 'Not quite yet. Check x-axis first then y-axis, or double-check the ratio multiplier.',
        };

  const dirParts: string[] = [];
  if (dx !== 0) dirParts.push(`${horizDist} ${t.units} ${dx > 0 ? t.right : t.left}`);
  if (dy !== 0) dirParts.push(`${vertDist} ${t.units} ${dy > 0 ? t.up : t.down}`);
  const dirText = dirParts.length > 0 ? dirParts.join(', ') : t.samePos;

  return (
    <section
      className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-6 shadow-[var(--shadow-sm)]"
      aria-label={t.title}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h3 className="font-display text-lg sm:text-xl font-bold text-[var(--text-primary)]">
          {t.title}
        </h3>
        <button
          type="button"
          onClick={() => {
            const next = !challengeOpen;
            setChallengeOpen(next);
            if (next) {
              setTab(challenge.tab);
              if (challenge.kind === 'plot') setActivePoint('A');
            }
          }}
          aria-pressed={challengeOpen}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold border transition-colors ${
            challengeOpen
              ? 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)] border-[var(--accent-amber)]'
              : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] border-[var(--border-subtle)]'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          {t.challengeBtn}
        </button>
      </div>

      {/* Mode Switch */}
      <div className="flex flex-wrap gap-1.5 mb-5 p-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]">
        <button
          type="button"
          onClick={() => setTab('cartesian')}
          aria-pressed={tab === 'cartesian'}
          className={`flex-1 min-w-[140px] px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold ${
            tab === 'cartesian'
              ? 'bg-[var(--brand-soft)] text-[var(--brand-strong)] border border-[var(--brand-primary)]'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          {t.cartesianTab}
        </button>
        <button
          type="button"
          onClick={() => setTab('ratio')}
          aria-pressed={tab === 'ratio'}
          className={`flex-1 min-w-[140px] px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold ${
            tab === 'ratio'
              ? 'bg-[var(--brand-soft)] text-[var(--brand-strong)] border border-[var(--brand-primary)]'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          {t.ratioTab}
        </button>
      </div>

      {/* Mini Challenge */}
      {challengeOpen && (
        <div className="mb-5 rounded-xl border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--accent-amber)]">
              <Trophy className="w-4 h-4" aria-hidden="true" />
              {t.challengeBtn}
            </span>
            <span className="text-xs font-bold tabular-nums px-2.5 py-0.5 rounded-full bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)]">
              {t.scoreLabel}: {score}
            </span>
          </div>
          <p className="text-sm sm:text-base font-semibold text-[var(--text-primary)] mb-3">
            {lang === 'bm' ? challenge.promptBm : challenge.promptEn}
          </p>

          {challenge.kind === 'mc' && challenge.options && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
              {challenge.options.map((opt, idx) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => {
                    setSelectedOpt(idx);
                    setFeedback('idle');
                  }}
                  aria-pressed={selectedOpt === idx}
                  className={`py-2 px-3 rounded-lg font-bold tabular-nums text-xs sm:text-sm border ${
                    selectedOpt === idx
                      ? 'bg-[var(--brand-soft)] text-[var(--brand-strong)] border-[var(--brand-primary)]'
                      : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-subtle)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (challenge.kind === 'plot') {
                  if (ptA.x === challenge.targetX && ptA.y === challenge.targetY) {
                    setFeedback('correct');
                    setScore((s) => s + 1);
                  } else {
                    setFeedback('wrong');
                  }
                } else if (selectedOpt !== null && challenge.options) {
                  if (challenge.options[selectedOpt]?.isCorrect) {
                    setFeedback('correct');
                    setScore((s) => s + 1);
                  } else {
                    setFeedback('wrong');
                  }
                }
              }}
              className="px-4 py-2 rounded-lg text-sm font-bold bg-[#086840] text-white dark:bg-[#2DD48F] dark:text-[#0B1612] hover:opacity-90"
            >
              {t.checkAnswer}
            </button>
            <button
              type="button"
              onClick={() => setShowHint((h) => !h)}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
            >
              <HelpCircle className="w-4 h-4" aria-hidden="true" />
              {t.hint}
            </button>
            <button
              type="button"
              onClick={() => {
                const ns = seed + 1;
                const ch = buildCoordChallenge(ns);
                setSeed(ns);
                setChallenge(ch);
                setTab(ch.tab);
                if (ch.kind === 'plot') setActivePoint('A');
                setSelectedOpt(null);
                setFeedback('idle');
                setShowHint(false);
              }}
              className="px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
            >
              {t.nextPuzzle}
            </button>
          </div>

          {showHint && (
            <p className="mt-2.5 text-xs sm:text-sm text-[var(--text-secondary)] bg-[var(--bg-surface)] rounded-lg px-3 py-2 border border-[var(--border-subtle)]">
              {lang === 'bm' ? challenge.hintBm : challenge.hintEn}
            </p>
          )}

          <div aria-live="polite" className="mt-2.5">
            {feedback === 'correct' && (
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--brand-strong)] bg-[var(--brand-soft)] rounded-lg px-3 py-2 border border-[var(--brand-primary)]">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t.correctMsg}</span>
              </div>
            )}
            {feedback === 'wrong' && (
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--danger)] bg-[var(--danger-soft)] rounded-lg px-3 py-2 border border-[var(--danger)]">
                <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t.wrongMsg}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 1: CARTESIAN PLANE */}
      {tab === 'cartesian' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
          {/* Interactive SVG Grid */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 sm:p-4">
            <p className="text-xs text-[var(--text-secondary)] mb-2 text-center">{t.clickGridHint}</p>
            <svg
              viewBox={`0 0 ${padLeft + gridSize + padRight} ${padTop + gridSize + padBottom}`}
              className="w-full max-w-[340px] mx-auto h-auto block"
              role="img"
              aria-label={t.cartesianTab}
            >
              {/* Grid lines */}
              {Array.from({ length: 11 }).map((_, i) => (
                <g key={i}>
                  {/* Vertical */}
                  <line
                    x1={toSvgX(i)}
                    y1={toSvgY(0)}
                    x2={toSvgX(i)}
                    y2={toSvgY(10)}
                    stroke={i === 0 ? 'var(--text-primary)' : 'var(--border-subtle)'}
                    strokeWidth={i === 0 ? 2 : 1}
                  />
                  {/* Horizontal */}
                  <line
                    x1={toSvgX(0)}
                    y1={toSvgY(i)}
                    x2={toSvgX(10)}
                    y2={toSvgY(i)}
                    stroke={i === 0 ? 'var(--text-primary)' : 'var(--border-subtle)'}
                    strokeWidth={i === 0 ? 2 : 1}
                  />
                  {/* X tick label */}
                  <text
                    x={toSvgX(i)}
                    y={toSvgY(0) + 15}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="600"
                    fill="var(--text-secondary)"
                  >
                    {i}
                  </text>
                  {/* Y tick label */}
                  {i > 0 && (
                    <text
                      x={toSvgX(0) - 9}
                      y={toSvgY(i) + 3.5}
                      textAnchor="end"
                      fontSize="10"
                      fontWeight="600"
                      fill="var(--text-secondary)"
                    >
                      {i}
                    </text>
                  )}
                </g>
              ))}

              {/* Axis names */}
              <text
                x={toSvgX(5)}
                y={toSvgY(0) + 29}
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill="var(--text-primary)"
              >
                {t.xAxis}
              </text>
              <text
                x={12}
                y={toSvgY(5)}
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill="var(--text-primary)"
                transform={`rotate(-90 12 ${toSvgY(5)})`}
              >
                {t.yAxis}
              </text>

              {/* Dashed L-path between A and B */}
              <line
                x1={toSvgX(ptA.x)}
                y1={toSvgY(ptA.y)}
                x2={toSvgX(ptB.x)}
                y2={toSvgY(ptA.y)}
                stroke="var(--brand-primary)"
                strokeWidth={2}
                strokeDasharray="4 3"
              />
              <line
                x1={toSvgX(ptB.x)}
                y1={toSvgY(ptA.y)}
                x2={toSvgX(ptB.x)}
                y2={toSvgY(ptB.y)}
                stroke="var(--accent-amber)"
                strokeWidth={2}
                strokeDasharray="4 3"
              />

              {/* Clickable hit targets for all 121 grid intersections */}
              {Array.from({ length: 11 }).map((_, x) =>
                Array.from({ length: 11 }).map((__, y) => (
                  <circle
                    key={`hit-${x}-${y}`}
                    cx={toSvgX(x)}
                    cy={toSvgY(y)}
                    r={9}
                    fill="transparent"
                    className="cursor-pointer"
                    onClick={() => placePoint(x, y)}
                  >
                    <title>({x}, {y})</title>
                  </circle>
                )),
              )}

              {/* Point B */}
              <circle
                cx={toSvgX(ptB.x)}
                cy={toSvgY(ptB.y)}
                r={7}
                fill="var(--accent-amber)"
                stroke="#FFFFFF"
                strokeWidth={2}
                className="pointer-events-none"
              />
              <text
                x={ptB.x >= 9 ? toSvgX(ptB.x) - 10 : toSvgX(ptB.x)}
                y={ptB.y >= 9 ? toSvgY(ptB.y) + 17 : toSvgY(ptB.y) - 11}
                textAnchor={ptB.x >= 9 ? 'end' : 'middle'}
                fontSize="10.5"
                fontWeight="800"
                fill="var(--accent-amber)"
                className="pointer-events-none"
              >
                B({ptB.x},{ptB.y})
              </text>

              {/* Point A */}
              <circle
                cx={toSvgX(ptA.x)}
                cy={toSvgY(ptA.y)}
                r={7}
                fill="var(--brand-strong)"
                stroke="#FFFFFF"
                strokeWidth={2}
                className="pointer-events-none"
              />
              <text
                x={ptA.x >= 9 ? toSvgX(ptA.x) - 10 : toSvgX(ptA.x)}
                y={ptA.y >= 9 ? toSvgY(ptA.y) + 17 : toSvgY(ptA.y) - 11}
                textAnchor={ptA.x >= 9 ? 'end' : 'middle'}
                fontSize="10.5"
                fontWeight="800"
                fill="var(--brand-strong)"
                className="pointer-events-none"
              >
                A({ptA.x},{ptA.y})
              </text>
            </svg>
          </div>

          {/* Controls & Distance Readout */}
          <div className="space-y-3">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4">
              <div className="text-xs font-semibold text-[var(--text-secondary)] mb-2">{t.selectPoint}</div>
              <div className="grid grid-cols-2 gap-2 mb-3">
                <button
                  type="button"
                  onClick={() => setActivePoint('A')}
                  aria-pressed={activePoint === 'A'}
                  className={`py-2 px-3 rounded-lg text-sm font-bold tabular-nums border ${
                    activePoint === 'A'
                      ? 'bg-[var(--brand-soft)] text-[var(--brand-strong)] border-[var(--brand-primary)]'
                      : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-subtle)]'
                  }`}
                >
                  {t.pointA} ({ptA.x}, {ptA.y})
                </button>
                <button
                  type="button"
                  onClick={() => setActivePoint('B')}
                  aria-pressed={activePoint === 'B'}
                  className={`py-2 px-3 rounded-lg text-sm font-bold tabular-nums border ${
                    activePoint === 'B'
                      ? 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)] border-[var(--accent-amber)]'
                      : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-subtle)]'
                  }`}
                >
                  {t.pointB} ({ptB.x}, {ptB.y})
                </button>
              </div>

              {/* Keyboard/Button X & Y Steppers for active point */}
              <div className="grid grid-cols-2 gap-2">
                <div className="flex items-center justify-between rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-2.5 py-1.5">
                  <span className="text-xs font-bold">x: {activePoint === 'A' ? ptA.x : ptB.x}</span>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        activePoint === 'A' ? placePoint(ptA.x - 1, ptA.y) : placePoint(ptB.x - 1, ptB.y)
                      }
                      aria-label="x -1"
                      className="w-6 h-6 rounded border border-[var(--border-subtle)] text-xs font-bold"
                    >
                      −
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        activePoint === 'A' ? placePoint(ptA.x + 1, ptA.y) : placePoint(ptB.x + 1, ptB.y)
                      }
                      aria-label="x +1"
                      className="w-6 h-6 rounded border border-[var(--border-subtle)] text-xs font-bold"
                    >
                      +
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-2.5 py-1.5">
                  <span className="text-xs font-bold">y: {activePoint === 'A' ? ptA.y : ptB.y}</span>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        activePoint === 'A' ? placePoint(ptA.x, ptA.y - 1) : placePoint(ptB.x, ptB.y - 1)
                      }
                      aria-label="y -1"
                      className="w-6 h-6 rounded border border-[var(--border-subtle)] text-xs font-bold"
                    >
                      −
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        activePoint === 'A' ? placePoint(ptA.x, ptA.y + 1) : placePoint(ptB.x, ptB.y + 1)
                      }
                      aria-label="y +1"
                      className="w-6 h-6 rounded border border-[var(--border-subtle)] text-xs font-bold"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3">
                <div className="text-xs font-semibold text-[var(--text-secondary)]">{t.horizDist}</div>
                <div className="text-xl font-display font-extrabold tabular-nums text-[var(--brand-strong)] mt-0.5">
                  {horizDist} {t.units}
                </div>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3">
                <div className="text-xs font-semibold text-[var(--text-secondary)]">{t.vertDist}</div>
                <div className="text-xl font-display font-extrabold tabular-nums text-[var(--accent-amber)] mt-0.5">
                  {vertDist} {t.units}
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3">
              <div className="text-xs font-semibold text-[var(--text-secondary)]">{t.directionLabel}</div>
              <div className="text-sm font-bold text-[var(--text-primary)] mt-0.5">{dirText}</div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: RATIO BAR MODEL */}
      {tab === 'ratio' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-bold text-[var(--brand-strong)]">{t.partA}</span>
                <span className="text-base font-extrabold tabular-nums">{ratioA}</span>
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setRatioA((a) => Math.max(1, a - 1))}
                  className="flex-1 py-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] font-bold"
                >
                  −
                </button>
                <button
                  type="button"
                  onClick={() => setRatioA((a) => Math.min(8, a + 1))}
                  className="flex-1 py-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] font-bold"
                >
                  +
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-bold text-[var(--accent-amber)]">{t.partB}</span>
                <span className="text-base font-extrabold tabular-nums">{ratioB}</span>
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setRatioB((b) => Math.max(1, b - 1))}
                  className="flex-1 py-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] font-bold"
                >
                  −
                </button>
                <button
                  type="button"
                  onClick={() => setRatioB((b) => Math.min(8, b + 1))}
                  className="flex-1 py-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] font-bold"
                >
                  +
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-bold text-[var(--text-secondary)]">{t.multiplierLabel}</span>
                <span className="text-base font-extrabold tabular-nums">×{scaleK}</span>
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setScaleK((k) => Math.max(1, k - 1))}
                  className="flex-1 py-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] font-bold"
                >
                  −
                </button>
                <button
                  type="button"
                  onClick={() => setScaleK((k) => Math.min(10, k + 1))}
                  className="flex-1 py-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] font-bold"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {/* Visual Ratio Bar Model */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-3">
            <div>
              <div className="text-xs font-semibold text-[var(--brand-strong)] mb-1">
                {t.partA} ({ratioA} × {scaleK} = {scaledA})
              </div>
              <div className="flex flex-wrap gap-1.5">
                {Array.from({ length: ratioA }).map((_, i) => (
                  <div
                    key={i}
                    className="h-9 min-w-[38px] px-2 rounded-lg bg-[#086840] text-white dark:bg-[#2DD48F] dark:text-[#0B1612] flex items-center justify-center text-xs font-extrabold tabular-nums"
                  >
                    {scaleK}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-[var(--accent-amber)] mb-1">
                {t.partB} ({ratioB} × {scaleK} = {scaledB})
              </div>
              <div className="flex flex-wrap gap-1.5">
                {Array.from({ length: ratioB }).map((_, i) => (
                  <div
                    key={i}
                    className="h-9 min-w-[38px] px-2 rounded-lg bg-[var(--accent-amber)] text-white dark:text-[#0B1612] flex items-center justify-center text-xs font-extrabold tabular-nums"
                  >
                    {scaleK}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Ratio Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 text-center">
              <div className="text-xs font-semibold text-[var(--text-secondary)]">{t.baseRatio}</div>
              <div className="text-xl font-display font-extrabold tabular-nums text-[var(--text-primary)] mt-0.5">
                {ratioA} : {ratioB}
              </div>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 text-center">
              <div className="text-xs font-semibold text-[var(--text-secondary)]">{t.simplestRatio}</div>
              <div className="text-xl font-display font-extrabold tabular-nums text-[var(--brand-strong)] mt-0.5">
                {simpA} : {simpB}
              </div>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 text-center">
              <div className="text-xs font-semibold text-[var(--text-secondary)]">{t.scaledRatio}</div>
              <div className="text-xl font-display font-extrabold tabular-nums text-[var(--accent-amber)] mt-0.5">
                {scaledA} : {scaledB}
              </div>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 text-center">
              <div className="text-xs font-semibold text-[var(--text-secondary)]">{t.totalParts}</div>
              <div className="text-xl font-display font-extrabold tabular-nums text-[var(--text-primary)] mt-0.5">
                {scaledTotal}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
