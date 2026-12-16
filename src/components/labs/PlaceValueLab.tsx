import { useEffect, useId, useState } from 'react';
import { CheckCircle2, HelpCircle, RotateCcw, Sparkles, Trophy, XCircle } from 'lucide-react';
import type { Lang } from '../../types/math';

export interface PlaceValueLabProps {
  lang: Lang;
  initialPreset?: number;
}

interface PlaceCol {
  key: 'tenThousands' | 'thousands' | 'hundreds' | 'tens' | 'ones';
  step: number;
  bm: string;
  en: string;
  shortBm: string;
  shortEn: string;
  color: string;
}

const PLACE_COLS: PlaceCol[] = [
  {
    key: 'tenThousands',
    step: 10000,
    bm: 'Puluh Ribu',
    en: 'Ten Thousands',
    shortBm: 'PR',
    shortEn: 'TTh',
    color: '#7B3F8D',
  },
  {
    key: 'thousands',
    step: 1000,
    bm: 'Ribu',
    en: 'Thousands',
    shortBm: 'R',
    shortEn: 'Th',
    color: '#1D6FB8',
  },
  {
    key: 'hundreds',
    step: 100,
    bm: 'Ratus',
    en: 'Hundreds',
    shortBm: 'Ra',
    shortEn: 'H',
    color: '#0D8A55',
  },
  {
    key: 'tens',
    step: 10,
    bm: 'Puluh',
    en: 'Tens',
    shortBm: 'Pu',
    shortEn: 'T',
    color: '#C26B04',
  },
  {
    key: 'ones',
    step: 1,
    bm: 'Sa',
    en: 'Ones',
    shortBm: 'Sa',
    shortEn: 'O',
    color: '#C93338',
  },
];

const YEAR_PRESETS: { year: number; value: number }[] = [
  { year: 1, value: 47 },
  { year: 2, value: 358 },
  { year: 3, value: 4265 },
  { year: 4, value: 25480 },
  { year: 5, value: 68309 },
  { year: 6, value: 94715 },
];

function getPresetValue(preset?: number): number {
  const found = YEAR_PRESETS.find((p) => p.year === preset);
  return found ? found.value : 4265;
}

function clampValue(val: number): number {
  if (!Number.isFinite(val)) return 0;
  return Math.max(0, Math.min(99999, Math.trunc(val)));
}

function formatSpacedNumber(num: number): string {
  const s = String(num);
  if (s.length <= 4) return s;
  return `${s.slice(0, s.length - 3)} ${s.slice(s.length - 3)}`;
}

function underThousandToWordsBm(n: number): string {
  const units = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'lapan', 'sembilan'];
  const parts: string[] = [];
  const h = Math.floor(n / 100);
  const rem = n % 100;
  if (h === 1) parts.push('seratus');
  else if (h > 1) parts.push(`${units[h]} ratus`);

  if (rem > 0) {
    if (rem === 10) parts.push('sepuluh');
    else if (rem === 11) parts.push('sebelas');
    else if (rem >= 12 && rem <= 19) parts.push(`${units[rem - 10]} belas`);
    else if (rem < 10) parts.push(units[rem]);
    else {
      const t = Math.floor(rem / 10);
      const o = rem % 10;
      parts.push(`${units[t]} puluh`);
      if (o > 0) parts.push(units[o]);
    }
  }
  return parts.join(' ');
}

function underThousandToWordsEn(n: number): string {
  const units = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
  const teens = [
    'ten',
    'eleven',
    'twelve',
    'thirteen',
    'fourteen',
    'fifteen',
    'sixteen',
    'seventeen',
    'eighteen',
    'nineteen',
  ];
  const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  const parts: string[] = [];
  const h = Math.floor(n / 100);
  const rem = n % 100;
  if (h > 0) parts.push(`${units[h]} hundred`);
  if (rem > 0) {
    if (rem < 10) parts.push(units[rem]);
    else if (rem < 20) parts.push(teens[rem - 10]);
    else {
      const t = Math.floor(rem / 10);
      const o = rem % 10;
      parts.push(o > 0 ? `${tens[t]}-${units[o]}` : tens[t]);
    }
  }
  return parts.join(' ');
}

function numberToWords(num: number, lang: Lang): string {
  if (num === 0) return lang === 'bm' ? 'sifar' : 'zero';
  const thousands = Math.floor(num / 1000);
  const rest = num % 1000;
  if (lang === 'bm') {
    const parts: string[] = [];
    if (thousands === 1) parts.push('seribu');
    else if (thousands > 1) parts.push(`${underThousandToWordsBm(thousands)} ribu`);
    if (rest > 0) parts.push(underThousandToWordsBm(rest));
    return parts.join(' ');
  }
  const parts: string[] = [];
  if (thousands > 0) parts.push(`${underThousandToWordsEn(thousands)} thousand`);
  if (rest > 0) parts.push(underThousandToWordsEn(rest));
  return parts.join(' ');
}

interface ChallengeItem {
  id: number;
  kind: 'build' | 'digit-value';
  targetValue: number;
  highlightColIndex?: number;
  promptBm: string;
  promptEn: string;
  options?: number[];
  hintBm: string;
  hintEn: string;
}

function generateChallenge(seed: number): ChallengeItem {
  const mode = seed % 2 === 0 ? 'build' : 'digit-value';
  if (mode === 'build') {
    const pool = [342, 1205, 4087, 13540, 26094, 58310, 7428, 906];
    const target = pool[seed % pool.length];
    const digits = [
      Math.floor(target / 10000) % 10,
      Math.floor(target / 1000) % 10,
      Math.floor(target / 100) % 10,
      Math.floor(target / 10) % 10,
      target % 10,
    ];
    const bmParts: string[] = [];
    const enParts: string[] = [];
    PLACE_COLS.forEach((col, i) => {
      if (digits[i] > 0) {
        bmParts.push(`${digits[i]} ${col.bm.toLowerCase()}`);
        enParts.push(`${digits[i]} ${col.en.toLowerCase()}`);
      }
    });
    return {
      id: seed,
      kind: 'build',
      targetValue: target,
      promptBm: `Bina nombor pada carta nilai tempat: ${bmParts.join(' + ')}`,
      promptEn: `Build the number on the place-value chart: ${enParts.join(' + ')}`,
      hintBm: 'Gunakan butang + dan − pada setiap lajur untuk melaraskan digit.',
      hintEn: 'Use the + and − buttons on each column to set every digit.',
    };
  }

  const samples = [
    { val: 24685, col: 1 }, // 4000
    { val: 63914, col: 0 }, // 60000
    { val: 8532, col: 2 }, // 500
    { val: 47093, col: 3 }, // 90
    { val: 19457, col: 4 }, // 7
  ];
  const pick = samples[seed % samples.length];
  const digit = Math.floor(pick.val / PLACE_COLS[pick.col].step) % 10;
  const correct = digit * PLACE_COLS[pick.col].step;
  const distractors = Array.from(
    new Set([
      digit,
      digit * 10,
      digit * 100,
      digit * 1000,
      digit * 10000,
    ]),
  )
    .filter((v) => v !== correct && v > 0)
    .slice(0, 3);
  const options = [correct, ...distractors].sort((a, b) => a - b);

  return {
    id: seed,
    kind: 'digit-value',
    targetValue: correct,
    highlightColIndex: pick.col,
    options,
    promptBm: `Apakah nilai digit bagi digit ${digit} yang bertanda dalam nombor ${formatSpacedNumber(pick.val)}?`,
    promptEn: `What is the digit value of the highlighted digit ${digit} in ${formatSpacedNumber(pick.val)}?`,
    hintBm: `Digit ${digit} berada pada nilai tempat ${PLACE_COLS[pick.col].bm} (× ${formatSpacedNumber(PLACE_COLS[pick.col].step)}).`,
    hintEn: `Digit ${digit} is in the ${PLACE_COLS[pick.col].en} place (× ${formatSpacedNumber(PLACE_COLS[pick.col].step)}).`,
  };
}

export function PlaceValueLab({ lang, initialPreset }: PlaceValueLabProps) {
  const [value, setValue] = useState<number>(() => getPresetValue(initialPreset));
  const [expandedType, setExpandedType] = useState<'digit' | 'place'>('digit');
  const [mode, setMode] = useState<'explore' | 'challenge'>('explore');
  const [challengeSeed, setChallengeSeed] = useState(0);
  const [challenge, setChallenge] = useState<ChallengeItem>(() => generateChallenge(0));
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [showHint, setShowHint] = useState(false);
  const [score, setScore] = useState(0);

  const inputId = useId();

  useEffect(() => {
    if (initialPreset !== undefined) {
      setValue(getPresetValue(initialPreset));
    }
  }, [initialPreset]);

  const digits = PLACE_COLS.map((col) => Math.floor(value / col.step) % 10);

  const adjustBy = (delta: number) => {
    setValue((prev) => clampValue(prev + delta));
    setFeedback('idle');
  };

  const handleSetDigit = (colIndex: number, nextDigit: number) => {
    const clampedDigit = Math.max(0, Math.min(9, nextDigit));
    const currentDigit = digits[colIndex];
    const diff = (clampedDigit - currentDigit) * PLACE_COLS[colIndex].step;
    setValue((prev) => clampValue(prev + diff));
    setFeedback('idle');
  };

  const startNextChallenge = () => {
    const nextSeed = challengeSeed + 1;
    const next = generateChallenge(nextSeed);
    setChallengeSeed(nextSeed);
    setChallenge(next);
    setSelectedOption(null);
    setFeedback('idle');
    setShowHint(false);
    if (next.kind === 'digit-value') {
      const valMatch = [24685, 63914, 8532, 47093, 19457][nextSeed % 5];
      setValue(valMatch);
    } else {
      setValue(0);
    }
  };

  const checkChallenge = () => {
    if (feedback === 'correct') return;
    if (challenge.kind === 'build') {
      if (value === challenge.targetValue) {
        setFeedback('correct');
        setScore((s) => s + 1);
      } else {
        setFeedback('wrong');
      }
    } else {
      if (selectedOption === null) return;
      if (selectedOption === challenge.targetValue) {
        setFeedback('correct');
        setScore((s) => s + 1);
      } else {
        setFeedback('wrong');
      }
    }
  };

  const t =
    lang === 'bm'
      ? {
          title: 'Makmal Nilai Tempat & Blok Asas-10',
          exploreTab: 'Teroka',
          challengeTab: 'Cabaran Mini',
          presets: 'Praset Tahun:',
          yearLabel: 'Tahun',
          numberInputLabel: 'Nombor Semasa (0 – 99 999)',
          inWords: 'Dalam Perkataan',
          expandedTitle: 'Cerakinan Nombor',
          byDigitValue: 'Nilai Digit',
          byPlaceValue: 'Nilai Tempat',
          visualTitle: 'Visual Blok Asas-10',
          reset: 'Tetap Semula',
          checkAnswer: 'Semak Jawapan',
          nextPuzzle: 'Soalan Seterusnya',
          hint: 'Petunjuk',
          correctMsg: 'Tahniah! Jawapan anda tepat sekali.',
          wrongMsg: 'Belum tepat. Semak semula setiap nilai tempat dan cuba lagi!',
          scoreLabel: 'Skor',
          increase: 'Tambah',
          decrease: 'Tolak',
        }
      : {
          title: 'Place Value & Base-10 Blocks Lab',
          exploreTab: 'Explore',
          challengeTab: 'Mini Challenge',
          presets: 'Year Presets:',
          yearLabel: 'Year',
          numberInputLabel: 'Current Number (0 – 99 999)',
          inWords: 'In Words',
          expandedTitle: 'Number Partitioning (Expanded Form)',
          byDigitValue: 'Digit Value',
          byPlaceValue: 'Place Value',
          visualTitle: 'Base-10 Blocks Visual',
          reset: 'Reset',
          checkAnswer: 'Check Answer',
          nextPuzzle: 'Next Puzzle',
          hint: 'Hint',
          correctMsg: 'Well done! Your answer is spot on.',
          wrongMsg: 'Not quite yet. Check each place value column and try again!',
          scoreLabel: 'Score',
          increase: 'Increase',
          decrease: 'Decrease',
        };

  const digitExpanded = PLACE_COLS.map((col, idx) => {
    const val = digits[idx] * col.step;
    return formatSpacedNumber(val);
  }).join(' + ');

  const placeExpanded = PLACE_COLS.map((col, idx) => {
    const label = lang === 'bm' ? col.bm.toLowerCase() : col.en.toLowerCase();
    return `${digits[idx]} ${label}`;
  }).join(' + ');

  return (
    <section
      className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-6 shadow-[var(--shadow-sm)]"
      aria-label={t.title}
    >
      {/* Header & Mode Switch */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h3 className="font-display text-lg sm:text-xl font-bold text-[var(--text-primary)]">
          {t.title}
        </h3>
        <div className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-1 gap-1">
          <button
            type="button"
            onClick={() => setMode('explore')}
            aria-pressed={mode === 'explore'}
            className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
              mode === 'explore'
                ? 'bg-[var(--brand-soft)] text-[var(--brand-strong)] border border-[var(--brand-primary)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {t.exploreTab}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('challenge');
              if (challenge.kind === 'digit-value') {
                setValue(24685);
              }
            }}
            aria-pressed={mode === 'challenge'}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
              mode === 'challenge'
                ? 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)] border border-[var(--accent-amber)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            {t.challengeTab}
          </button>
        </div>
      </div>

      {/* Mini Challenge Banner */}
      {mode === 'challenge' && (
        <div className="mb-5 rounded-xl border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--accent-amber)]">
              <Trophy className="w-4 h-4" aria-hidden="true" />
              {t.challengeTab}
            </span>
            <span className="text-xs font-bold tabular-nums px-2.5 py-0.5 rounded-full bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)]">
              {t.scoreLabel}: {score}
            </span>
          </div>
          <p className="text-sm sm:text-base font-semibold text-[var(--text-primary)] mb-3">
            {lang === 'bm' ? challenge.promptBm : challenge.promptEn}
          </p>

          {challenge.kind === 'digit-value' && challenge.options && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
              {challenge.options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    setSelectedOption(opt);
                    setFeedback('idle');
                  }}
                  aria-pressed={selectedOption === opt}
                  className={`py-2 px-3 rounded-lg font-bold tabular-nums text-sm border transition-colors ${
                    selectedOption === opt
                      ? 'bg-[var(--brand-soft)] text-[var(--brand-strong)] border-[var(--brand-primary)]'
                      : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  {formatSpacedNumber(opt)}
                </button>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={checkChallenge}
              className="px-4 py-2 rounded-lg text-sm font-bold bg-[#086840] text-white dark:bg-[#2DD48F] dark:text-[#0B1612] hover:opacity-90 transition-opacity"
            >
              {t.checkAnswer}
            </button>
            <button
              type="button"
              onClick={() => setShowHint((h) => !h)}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <HelpCircle className="w-4 h-4" aria-hidden="true" />
              {t.hint}
            </button>
            <button
              type="button"
              onClick={startNextChallenge}
              className="px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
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

      {/* Year Presets & Direct Input */}
      {mode === 'explore' && (
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-4 border-b border-[var(--border-subtle)]">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold text-[var(--text-secondary)] mr-1">
              {t.presets}
            </span>
            {YEAR_PRESETS.map((preset) => (
              <button
                key={preset.year}
                type="button"
                onClick={() => setValue(preset.value)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors tabular-nums ${
                  value === preset.value
                    ? 'bg-[var(--brand-soft)] text-[var(--brand-strong)] border-[var(--brand-primary)]'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
                }`}
              >
                {t.yearLabel} {preset.year} ({formatSpacedNumber(preset.value)})
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor={inputId} className="sr-only">
              {t.numberInputLabel}
            </label>
            <input
              id={inputId}
              type="number"
              min={0}
              max={99999}
              value={value}
              onChange={(e) => setValue(clampValue(Number(e.target.value)))}
              className="w-28 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-1.5 text-sm font-bold tabular-nums text-[var(--text-primary)]"
            />
            <button
              type="button"
              onClick={() => setValue(0)}
              aria-label={t.reset}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              {t.reset}
            </button>
          </div>
        </div>
      )}

      {/* Live Number Readout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-5">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 flex flex-col justify-center">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            {t.numberInputLabel}
          </span>
          <div className="mt-1 text-3xl sm:text-4xl font-display font-extrabold tabular-nums text-[var(--brand-strong)]">
            {formatSpacedNumber(value)}
          </div>
        </div>
        <div className="md:col-span-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 flex flex-col justify-center">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            {t.inWords}
          </span>
          <div className="mt-1 text-base sm:text-lg font-semibold capitalize text-[var(--text-primary)]">
            {numberToWords(value, lang)}
          </div>
        </div>
      </div>

      {/* 5-Column Place-Value Chart with + / - Controls */}
      <div className="grid grid-cols-5 gap-1.5 sm:gap-3 mb-5">
        {PLACE_COLS.map((col, idx) => {
          const digit = digits[idx];
          const isHighlighted =
            mode === 'challenge' &&
            challenge.kind === 'digit-value' &&
            challenge.highlightColIndex === idx;
          const colName = lang === 'bm' ? col.bm : col.en;
          const shortName = lang === 'bm' ? col.shortBm : col.shortEn;

          return (
            <div
              key={col.key}
              className={`rounded-xl border p-2 sm:p-3 flex flex-col items-center text-center transition-colors ${
                isHighlighted
                  ? 'border-2 border-[var(--accent-amber)] bg-[var(--accent-amber-soft)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)]'
              }`}
            >
              <span
                className="text-[10px] sm:text-xs font-bold uppercase tracking-tight leading-tight mb-1"
                style={{ color: isHighlighted ? 'var(--accent-amber)' : 'var(--text-secondary)' }}
              >
                <span className="sm:hidden">{shortName}</span>
                <span className="hidden sm:inline">{colName}</span>
              </span>

              <button
                type="button"
                onClick={() => adjustBy(col.step)}
                disabled={value + col.step > 99999}
                aria-label={`${t.increase} ${colName}`}
                className="w-full py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-bold text-[var(--text-primary)] hover:bg-[var(--brand-soft)] hover:text-[var(--brand-strong)] disabled:opacity-40"
              >
                +
              </button>

              <div className="my-2 text-2xl sm:text-3xl font-display font-extrabold tabular-nums text-[var(--text-primary)]">
                {digit}
              </div>

              <button
                type="button"
                onClick={() => adjustBy(-col.step)}
                disabled={value - col.step < 0}
                aria-label={`${t.decrease} ${colName}`}
                className="w-full py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-bold text-[var(--text-primary)] hover:bg-[var(--danger-soft)] hover:text-[var(--danger)] disabled:opacity-40"
              >
                −
              </button>

              <div className="mt-1.5 hidden sm:flex gap-1 flex-wrap justify-center">
                {[0, 5].map((quick) => (
                  <button
                    key={quick}
                    type="button"
                    onClick={() => handleSetDigit(idx, quick)}
                    aria-label={`${colName} = ${quick}`}
                    className="px-1.5 py-0.5 text-[10px] rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] tabular-nums"
                  >
                    {quick}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Base-10 Visual Blocks SVG */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 sm:p-4 mb-5">
        <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
          {t.visualTitle}
        </div>
        <svg
          viewBox="0 0 600 185"
          className="w-full h-auto block"
          role="img"
          aria-label={`${t.visualTitle}: ${formatSpacedNumber(value)}`}
        >
          {PLACE_COLS.map((col, colIdx) => {
            const count = digits[colIdx];
            const xBase = colIdx * 120;
            const colLabel = lang === 'bm' ? col.bm : col.en;
            return (
              <g key={col.key} transform={`translate(${xBase}, 0)`}>
                <rect
                  x={4}
                  y={4}
                  width={112}
                  height={176}
                  rx={10}
                  fill="var(--bg-surface)"
                  stroke="var(--border-subtle)"
                  strokeWidth={1.2}
                />
                <text
                  x={60}
                  y={21}
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight="700"
                  fill="var(--text-secondary)"
                >
                  {colLabel}
                </text>
                <text
                  x={60}
                  y={170}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="var(--text-primary)"
                >
                  {count} × {formatSpacedNumber(col.step)}
                </text>

                {/* Render up to 9 visual manipulatives inside column */}
                {Array.from({ length: count }).map((_, itemIdx) => {
                  const row = Math.floor(itemIdx / 3);
                  const colPos = itemIdx % 3;
                  const bx = 18 + colPos * 30;
                  const by = 34 + row * 38;

                  if (col.key === 'tenThousands') {
                    return (
                      <g key={itemIdx} transform={`translate(${bx}, ${by})`}>
                        <rect
                          x={2}
                          y={4}
                          width={22}
                          height={22}
                          rx={4}
                          fill={col.color}
                          opacity={0.92}
                        />
                        <rect
                          x={6}
                          y={0}
                          width={22}
                          height={22}
                          rx={4}
                          fill={col.color}
                          stroke="#FFFFFF"
                          strokeWidth={1}
                        />
                        <text x={17} y={14} textAnchor="middle" fontSize="8" fontWeight="700" fill="#FFFFFF">
                          10k
                        </text>
                      </g>
                    );
                  }
                  if (col.key === 'thousands') {
                    return (
                      <g key={itemIdx} transform={`translate(${bx}, ${by})`}>
                        <polygon
                          points="4,8 14,2 26,2 16,8"
                          fill={col.color}
                          opacity={0.75}
                        />
                        <rect x={4} y={8} width={16} height={16} fill={col.color} stroke="#FFFFFF" strokeWidth={0.8} />
                        <polygon
                          points="20,8 26,2 26,18 20,24"
                          fill={col.color}
                          opacity={0.85}
                        />
                      </g>
                    );
                  }
                  if (col.key === 'hundreds') {
                    return (
                      <g key={itemIdx} transform={`translate(${bx}, ${by})`}>
                        <rect
                          x={2}
                          y={2}
                          width={24}
                          height={24}
                          rx={2}
                          fill={col.color}
                          stroke="#FFFFFF"
                          strokeWidth={1}
                        />
                        <line x1={10} y1={2} x2={10} y2={26} stroke="#FFFFFF" strokeWidth={0.6} opacity={0.7} />
                        <line x1={18} y1={2} x2={18} y2={26} stroke="#FFFFFF" strokeWidth={0.6} opacity={0.7} />
                        <line x1={2} y1={10} x2={26} y2={10} stroke="#FFFFFF" strokeWidth={0.6} opacity={0.7} />
                        <line x1={2} y1={18} x2={26} y2={18} stroke="#FFFFFF" strokeWidth={0.6} opacity={0.7} />
                      </g>
                    );
                  }
                  if (col.key === 'tens') {
                    return (
                      <g key={itemIdx} transform={`translate(${16 + itemIdx * 10}, 38)`}>
                        <rect
                          x={0}
                          y={0}
                          width={7}
                          height={96}
                          rx={2}
                          fill={col.color}
                          stroke="#FFFFFF"
                          strokeWidth={0.7}
                        />
                      </g>
                    );
                  }
                  return (
                    <rect
                      key={itemIdx}
                      x={bx + 4}
                      y={by + 4}
                      width={18}
                      height={18}
                      rx={3}
                      fill={col.color}
                      stroke="#FFFFFF"
                      strokeWidth={0.9}
                    />
                  );
                })}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Expanded Form (Cerakinan) */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            {t.expandedTitle}
          </span>
          <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 gap-0.5">
            <button
              type="button"
              onClick={() => setExpandedType('digit')}
              aria-pressed={expandedType === 'digit'}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
                expandedType === 'digit'
                  ? 'bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              {t.byDigitValue}
            </button>
            <button
              type="button"
              onClick={() => setExpandedType('place')}
              aria-pressed={expandedType === 'place'}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
                expandedType === 'place'
                  ? 'bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              {t.byPlaceValue}
            </button>
          </div>
        </div>
        <p className="text-sm sm:text-base font-bold tabular-nums text-[var(--text-primary)] break-words">
          {formatSpacedNumber(value)} = {expandedType === 'digit' ? digitExpanded : placeExpanded}
        </p>
      </div>
    </section>
  );
}
