import { useEffect, useId, useState } from 'react';
import { shuffleLabOptions } from '../../utils/answerShuffle';
import { ArrowDownRight, ArrowUpLeft, CheckCircle2, HelpCircle, Sparkles, Trophy, XCircle } from 'lucide-react';
import type { Lang } from '../../types/math';

export interface MeasurementLabProps {
  lang: Lang;
  initialPreset?: number;
}

type DomainId = 'length' | 'mass' | 'volume';

interface UnitDef {
  id: string;
  label: string;
  toBase: number; // factor to smallest unit in domain (mm, g, ml)
  powerOf10: number; // relative to smallest unit
}

const DOMAIN_UNITS: Record<DomainId, UnitDef[]> = {
  length: [
    { id: 'km', label: 'km', toBase: 1_000_000, powerOf10: 6 },
    { id: 'm', label: 'm', toBase: 1_000, powerOf10: 3 },
    { id: 'cm', label: 'cm', toBase: 10, powerOf10: 1 },
    { id: 'mm', label: 'mm', toBase: 1, powerOf10: 0 },
  ],
  mass: [
    { id: 'kg', label: 'kg', toBase: 1_000, powerOf10: 3 },
    { id: 'g', label: 'g', toBase: 1, powerOf10: 0 },
  ],
  volume: [
    { id: 'l', label: 'ℓ', toBase: 1_000, powerOf10: 3 },
    { id: 'ml', label: 'mℓ', toBase: 1, powerOf10: 0 },
  ],
};

function formatCleanNumber(val: number): string {
  if (!Number.isFinite(val)) return '0';
  const rounded = Number(val.toPrecision(10));
  return String(rounded);
}

interface MeasureChallenge {
  id: number;
  domain: DomainId;
  promptBm: string;
  promptEn: string;
  hintBm: string;
  hintEn: string;
  options: { label: string; isCorrect: boolean }[];
}

function buildMeasureChallenge(seed: number): MeasureChallenge {
  const puzzles: MeasureChallenge[] = [
    {
      id: 0,
      domain: 'length',
      promptBm: 'Tukarkan 3.5 km kepada meter (m).',
      promptEn: 'Convert 3.5 km to metres (m).',
      hintBm: '1 km = 1 000 m. Gerakkan titik perpuluhan 3 langkah ke kanan: 3.5 × 1 000.',
      hintEn: '1 km = 1,000 m. Shift the decimal point 3 places right: 3.5 × 1,000.',
      options: shuffleLabOptions([
        { label: '3 500 m', isCorrect: true },
        { label: '350 m', isCorrect: false },
        { label: '35 000 m', isCorrect: false },
        { label: '35 m', isCorrect: false },
      ], 'measurement', seed),
    },
    {
      id: 1,
      domain: 'mass',
      promptBm: 'Tukarkan 1 250 g kepada kilogram (kg).',
      promptEn: 'Convert 1,250 g to kilograms (kg).',
      hintBm: '1 000 g = 1 kg. Bahagikan 1 250 ÷ 1 000 (gerak titik 3 langkah ke kiri).',
      hintEn: '1,000 g = 1 kg. Divide 1,250 ÷ 1,000 (shift decimal 3 places left).',
      options: shuffleLabOptions([
        { label: '1.25 kg', isCorrect: true },
        { label: '12.5 kg', isCorrect: false },
        { label: '0.125 kg', isCorrect: false },
        { label: '125 kg', isCorrect: false },
      ], 'measurement', seed),
    },
    {
      id: 2,
      domain: 'volume',
      promptBm: 'Sebuah jag mengandungi 2 ℓ 400 mℓ air. Nyatakan isi padu itu dalam mililiter (mℓ).',
      promptEn: 'A jug contains 2 ℓ 400 mℓ of water. State the volume in millilitres (mℓ).',
      hintBm: '2 ℓ = 2 000 mℓ, kemudian tambah 400 mℓ.',
      hintEn: '2 ℓ = 2,000 mℓ, then add 400 mℓ.',
      options: shuffleLabOptions([
        { label: '2 400 mℓ', isCorrect: true },
        { label: '240 mℓ', isCorrect: false },
        { label: '24 000 mℓ', isCorrect: false },
        { label: '2.4 mℓ', isCorrect: false },
      ], 'measurement', seed),
    },
    {
      id: 3,
      domain: 'length',
      promptBm: 'Panjang sebatang pensel ialah 14.5 cm. Berapakah panjangnya dalam milimeter (mm)?',
      promptEn: 'A pencil is 14.5 cm long. What is its length in millimetres (mm)?',
      hintBm: '1 cm = 10 mm. Darabkan 14.5 × 10 (gerak titik 1 langkah ke kanan).',
      hintEn: '1 cm = 10 mm. Multiply 14.5 × 10 (shift decimal 1 place right).',
      options: shuffleLabOptions([
        { label: '145 mm', isCorrect: true },
        { label: '1 450 mm', isCorrect: false },
        { label: '1.45 mm', isCorrect: false },
        { label: '14.5 mm', isCorrect: false },
      ], 'measurement', seed),
    },
  ];
  return puzzles[seed % puzzles.length];
}

export function MeasurementLab({ lang, initialPreset }: MeasurementLabProps) {
  const [domain, setDomain] = useState<DomainId>('length');
  const [fromIdx, setFromIdx] = useState(0); // km
  const [toIdx, setToIdx] = useState(1); // m
  const [rawInput, setRawInput] = useState('2.5');

  // Challenge
  const [challengeOpen, setChallengeOpen] = useState(false);
  const [seed, setSeed] = useState(0);
  const [challenge, setChallenge] = useState<MeasureChallenge>(() => buildMeasureChallenge(0));
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [showHint, setShowHint] = useState(false);
  const [score, setScore] = useState(0);

  const inputId = useId();

  useEffect(() => {
    if (initialPreset === 1 || initialPreset === 2) {
      setDomain('length');
      setFromIdx(2); // cm
      setToIdx(3); // mm
      setRawInput('8.5');
    } else if (initialPreset === 3 || initialPreset === 4) {
      setDomain('mass');
      setFromIdx(0); // kg
      setToIdx(1); // g
      setRawInput('1.75');
    } else if (initialPreset === 5 || initialPreset === 6) {
      setDomain('volume');
      setFromIdx(0); // l
      setToIdx(1); // ml
      setRawInput('0.65');
    }
  }, [initialPreset]);

  const units = DOMAIN_UNITS[domain];
  const safeFromIdx = Math.min(fromIdx, units.length - 1);
  const safeToIdx = Math.min(toIdx, units.length - 1);
  const fromUnit = units[safeFromIdx];
  const toUnit = units[safeToIdx];

  const numericInput = Math.max(0, Number(rawInput) || 0);
  const shiftPlaces = fromUnit.powerOf10 - toUnit.powerOf10; // >0 multiply, <0 divide
  const convertedValue = numericInput * Math.pow(10, shiftPlaces);

  // Apparatus normalized fill 0..1
  const baseVal = numericInput * fromUnit.toBase;
  const apparatusRatio =
    domain === 'length'
      ? Math.min(1, (numericInput * (fromUnit.toBase / 10)) / 15) // relative to 15 cm ruler
      : Math.min(1, baseVal / 1000); // relative to 1000 g or 1000 ml

  const switchDomain = (nextDomain: DomainId) => {
    setDomain(nextDomain);
    setFromIdx(0);
    setToIdx(1);
    setRawInput(nextDomain === 'length' ? '2.5' : nextDomain === 'mass' ? '1.25' : '0.75');
  };

  const t =
    lang === 'bm'
      ? {
          title: 'Makmal Penukaran Unit Sukatan',
          length: 'Panjang (km, m, cm, mm)',
          mass: 'Jisim (kg, g)',
          volume: 'Isi Padu Cecair (ℓ, mℓ)',
          challengeBtn: 'Cabaran Mini',
          valueLabel: 'Nilai Input',
          fromLabel: 'Dari Unit',
          toLabel: 'Ke Unit',
          ladderTitle: 'Tangga Penukaran Unit',
          downRule: 'Turun tangga: Darab (×)',
          upRule: 'Naik tangga: Bahagi (÷)',
          decimalShiftTitle: 'Pergerakan Titik Perpuluhan',
          moveRight: 'Gerak kanan',
          moveLeft: 'Gerak kiri',
          sameUnit: 'Unit sama (tiada perubahan)',
          placesUnit: 'langkah',
          apparatusTitle:
            domain === 'length'
              ? 'Pembaris Visual (0 – 15 cm)'
              : domain === 'mass'
                ? 'Penimbang Visual (0 – 1 000 g)'
                : 'Bikar Penyukat Visual (0 – 1 000 mℓ)',
          checkAnswer: 'Semak Jawapan',
          nextPuzzle: 'Soalan Seterusnya',
          hint: 'Petunjuk',
          scoreLabel: 'Skor',
          correctMsg: 'Tepat! Penukaran unit anda betul.',
          wrongMsg: 'Belum tepat. Kira langkah tangga (×10 / ×100 / ×1000) dengan teliti.',
        }
      : {
          title: 'Metric Unit Conversion Ladder Lab',
          length: 'Length (km, m, cm, mm)',
          mass: 'Mass (kg, g)',
          volume: 'Liquid Volume (ℓ, mℓ)',
          challengeBtn: 'Mini Challenge',
          valueLabel: 'Input Value',
          fromLabel: 'From Unit',
          toLabel: 'To Unit',
          ladderTitle: 'Unit Conversion Staircase',
          downRule: 'Step down: Multiply (×)',
          upRule: 'Step up: Divide (÷)',
          decimalShiftTitle: 'Decimal Point Shift',
          moveRight: 'Shift right',
          moveLeft: 'Shift left',
          sameUnit: 'Same unit (no shift)',
          placesUnit: 'places',
          apparatusTitle:
            domain === 'length'
              ? 'Visual Ruler (0 – 15 cm)'
              : domain === 'mass'
                ? 'Visual Balance Scale (0 – 1,000 g)'
                : 'Visual Measuring Beaker (0 – 1,000 mℓ)',
          checkAnswer: 'Check Answer',
          nextPuzzle: 'Next Puzzle',
          hint: 'Hint',
          scoreLabel: 'Score',
          correctMsg: 'Spot on! Your unit conversion is accurate.',
          wrongMsg: 'Not quite yet. Count the staircase steps (×10 / ×100 / ×1000) carefully.',
        };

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
            const nextOpen = !challengeOpen;
            setChallengeOpen(nextOpen);
            if (nextOpen && domain !== challenge.domain) {
              switchDomain(challenge.domain);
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

      {/* Domain Tabs */}
      <div className="flex flex-wrap gap-1.5 mb-5 p-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]">
        {(
          [
            { id: 'length', label: t.length },
            { id: 'mass', label: t.mass },
            { id: 'volume', label: t.volume },
          ] as { id: DomainId; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => switchDomain(tab.id)}
            aria-pressed={domain === tab.id}
            className={`flex-1 min-w-[120px] px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold ${
              domain === tab.id
                ? 'bg-[var(--brand-soft)] text-[var(--brand-strong)] border border-[var(--brand-primary)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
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

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (selectedOpt === null || feedback === 'correct') return;
                if (challenge.options[selectedOpt]?.isCorrect) {
                  setFeedback('correct');
                  setScore((s) => s + 1);
                } else {
                  setFeedback('wrong');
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
                const ch = buildMeasureChallenge(ns);
                setSeed(ns);
                setChallenge(ch);
                switchDomain(ch.domain);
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

      {/* Input & Unit Selectors */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3">
          <label htmlFor={inputId} className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
            {t.valueLabel}
          </label>
          <input
            id={inputId}
            type="number"
            min={0}
            step="any"
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-lg font-bold tabular-nums text-[var(--text-primary)]"
          />
          <div className="flex flex-wrap gap-1 mt-2">
            {['0.5', '1.25', '2.5', '12.4'].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setRawInput(preset)}
                className="px-2 py-0.5 rounded text-xs font-semibold bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] tabular-nums"
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3">
          <div className="text-xs font-semibold text-[var(--text-secondary)] mb-1.5">{t.fromLabel}</div>
          <div className="flex flex-wrap gap-1.5">
            {units.map((u, idx) => (
              <button
                key={u.id}
                type="button"
                onClick={() => setFromIdx(idx)}
                aria-pressed={safeFromIdx === idx}
                className={`px-3 py-1.5 rounded-lg text-sm font-bold border ${
                  safeFromIdx === idx
                    ? 'bg-[var(--brand-soft)] text-[var(--brand-strong)] border-[var(--brand-primary)]'
                    : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-subtle)]'
                }`}
              >
                {u.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3">
          <div className="text-xs font-semibold text-[var(--text-secondary)] mb-1.5">{t.toLabel}</div>
          <div className="flex flex-wrap gap-1.5">
            {units.map((u, idx) => (
              <button
                key={u.id}
                type="button"
                onClick={() => setToIdx(idx)}
                aria-pressed={safeToIdx === idx}
                className={`px-3 py-1.5 rounded-lg text-sm font-bold border ${
                  safeToIdx === idx
                    ? 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)] border-[var(--accent-amber)]'
                    : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-subtle)]'
                }`}
              >
                {u.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Live Equation & Decimal Shift Visualizer */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 mb-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            {t.decimalShiftTitle}
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] tabular-nums">
            {shiftPlaces > 0 ? (
              <>
                <ArrowDownRight className="w-3.5 h-3.5 text-[var(--brand-strong)]" aria-hidden="true" />
                × {Math.pow(10, shiftPlaces).toLocaleString()} ({t.moveRight} {shiftPlaces} {t.placesUnit})
              </>
            ) : shiftPlaces < 0 ? (
              <>
                <ArrowUpLeft className="w-3.5 h-3.5 text-[var(--accent-amber)]" aria-hidden="true" />
                ÷ {Math.pow(10, Math.abs(shiftPlaces)).toLocaleString()} ({t.moveLeft} {Math.abs(shiftPlaces)} {t.placesUnit})
              </>
            ) : (
              t.sameUnit
            )}
          </span>
        </div>

        <div className="flex flex-wrap items-baseline gap-2 sm:gap-4 text-2xl sm:text-3xl font-display font-extrabold tabular-nums">
          <span className="text-[var(--text-primary)]">
            {formatCleanNumber(numericInput)} {fromUnit.label}
          </span>
          <span className="text-[var(--text-secondary)]">=</span>
          <span className="text-[var(--brand-strong)]">
            {formatCleanNumber(convertedValue)} {toUnit.label}
          </span>
        </div>
      </div>

      {/* Staircase Ladder SVG + Visual Apparatus SVG */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Staircase SVG */}
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[var(--text-secondary)] mb-2">
            <span>{t.ladderTitle}</span>
            <span>
              {t.downRule} · {t.upRule}
            </span>
          </div>
          <svg viewBox="0 0 380 210" className="w-full h-auto" role="img" aria-label={t.ladderTitle}>
            {units.map((u, idx) => {
              const stepW = 80;
              const stepH = 38;
              const x = 16 + idx * 72;
              const y = 16 + idx * 42;
              const isFrom = idx === safeFromIdx;
              const isTo = idx === safeToIdx;
              const nextUnit = units[idx + 1];
              const stepFactor = nextUnit ? Math.pow(10, u.powerOf10 - nextUnit.powerOf10) : null;

              return (
                <g key={u.id}>
                  <rect
                    x={x}
                    y={y}
                    width={stepW}
                    height={stepH}
                    rx={8}
                    fill={
                      isFrom
                        ? 'var(--brand-soft)'
                        : isTo
                          ? 'var(--accent-amber-soft)'
                          : 'var(--bg-surface)'
                    }
                    stroke={
                      isFrom
                        ? 'var(--brand-primary)'
                        : isTo
                          ? 'var(--accent-amber)'
                          : 'var(--border-subtle)'
                    }
                    strokeWidth={isFrom || isTo ? 2.4 : 1.3}
                  />
                  <text
                    x={x + stepW / 2}
                    y={y + 24}
                    textAnchor="middle"
                    fontSize="15"
                    fontWeight="800"
                    fill={
                      isFrom
                        ? 'var(--brand-strong)'
                        : isTo
                          ? 'var(--accent-amber)'
                          : 'var(--text-primary)'
                    }
                  >
                    {u.label}
                  </text>

                  {stepFactor && (
                    <g>
                      <text
                        x={x + stepW + 18}
                        y={y + 22}
                        fontSize="10.5"
                        fontWeight="700"
                        fill="var(--brand-strong)"
                      >
                        ×{stepFactor} ↘
                      </text>
                      <text
                        x={x + 8}
                        y={y + stepH + 14}
                        fontSize="10.5"
                        fontWeight="700"
                        fill="var(--accent-amber)"
                      >
                        ↖ ÷{stepFactor}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Visual Apparatus (Ruler / Scale / Beaker) */}
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 flex flex-col justify-between">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
            {t.apparatusTitle}
          </div>

          {domain === 'length' && (
            <svg viewBox="0 0 380 140" className="w-full h-auto my-auto" role="img" aria-label={t.apparatusTitle}>
              {/* Highlighted length bar */}
              <rect
                x={20}
                y={22}
                width={Math.max(4, apparatusRatio * 340)}
                height={18}
                rx={4}
                fill="var(--brand-primary)"
              />
              {/* Ruler body */}
              <rect
                x={20}
                y={50}
                width={340}
                height={62}
                rx={6}
                fill="var(--bg-surface)"
                stroke="var(--text-primary)"
                strokeWidth={1.6}
              />
              {Array.from({ length: 16 }).map((_, cm) => {
                const x = 20 + (cm * 340) / 15;
                return (
                  <g key={cm}>
                    <line x1={x} y1={50} x2={x} y2={76} stroke="var(--text-primary)" strokeWidth={1.5} />
                    <text x={x} y={96} textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--text-primary)">
                      {cm}
                    </text>
                  </g>
                );
              })}
              <text x={352} y={106} textAnchor="end" fontSize="9" fill="var(--text-secondary)">
                cm
              </text>
            </svg>
          )}

          {domain === 'mass' && (
            <svg viewBox="0 0 300 185" className="w-full max-w-[260px] mx-auto h-auto" role="img" aria-label={t.apparatusTitle}>
              {/* Scale Tray */}
              <path d="M 70 30 L 230 30 L 210 46 L 90 46 Z" fill="var(--brand-primary)" opacity={0.85} />
              <rect x={140} y={46} width={20} height={18} fill="var(--text-secondary)" />
              {/* Dial Body */}
              <circle
                cx={150}
                cy={118}
                r={56}
                fill="var(--bg-surface)"
                stroke="var(--text-primary)"
                strokeWidth={3}
              />
              {[0, 250, 500, 750].map((gVal, i) => {
                const ang = ((i * 90 - 90) * Math.PI) / 180;
                const tx = 150 + 40 * Math.cos(ang);
                const ty = 118 + 40 * Math.sin(ang);
                return (
                  <text key={gVal} x={tx} y={ty + 4} textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--text-secondary)">
                    {gVal}g
                  </text>
                );
              })}
              {/* Needle */}
              <line
                x1={150}
                y1={118}
                x2={150}
                y2={72}
                stroke="var(--accent-amber)"
                strokeWidth={3.5}
                strokeLinecap="round"
                transform={`rotate(${apparatusRatio * 360} 150 118)`}
              />
              <circle cx={150} cy={118} r={5} fill="var(--text-primary)" />
            </svg>
          )}

          {domain === 'volume' && (
            <svg viewBox="0 0 260 190" className="w-full max-w-[230px] mx-auto h-auto" role="img" aria-label={t.apparatusTitle}>
              {/* Beaker glass */}
              <rect
                x={65}
                y={20}
                width={120}
                height={150}
                rx={8}
                fill="var(--bg-surface)"
                stroke="var(--text-primary)"
                strokeWidth={2.2}
              />
              {/* Liquid fill */}
              {apparatusRatio > 0 && (
                <rect
                  x={67}
                  y={168 - apparatusRatio * 130}
                  width={116}
                  height={apparatusRatio * 130}
                  rx={4}
                  fill="var(--brand-primary)"
                  fillOpacity={0.55}
                />
              )}
              {/* Graduation marks */}
              {[200, 400, 600, 800, 1000].map((ml) => {
                const y = 168 - (ml / 1000) * 130;
                return (
                  <g key={ml}>
                    <line x1={65} y1={y} x2={92} y2={y} stroke="var(--text-primary)" strokeWidth={1.4} />
                    <text x={98} y={y + 4} fontSize="10" fontWeight="700" fill="var(--text-primary)">
                      {ml} mℓ
                    </text>
                  </g>
                );
              })}
            </svg>
          )}
        </div>
      </div>
    </section>
  );
}
