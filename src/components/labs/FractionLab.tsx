import { useEffect, useId, useState } from 'react';
import { shuffleLabOptions } from '../../utils/answerShuffle';
import { CheckCircle2, HelpCircle, Sparkles, Trophy, XCircle } from 'lucide-react';
import type { Lang } from '../../types/math';
import { MathExpr } from '../MathExpr';

export interface FractionLabProps {
  lang: Lang;
  initialPreset?: number;
}

type FractionMode = 'explore' | 'add' | 'multiply';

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

function lcm(a: number, b: number): number {
  return Math.abs(a * b) / gcd(a, b);
}

function formatFractionExpr(num: number, den: number): string {
  if (num === 0) return '0';
  const g = gcd(num, den);
  const sn = num / g;
  const sd = den / g;
  if (sd === 1) return `${sn}`;
  if (sn > sd) {
    const whole = Math.floor(sn / sd);
    const rem = sn % sd;
    return rem === 0 ? `${whole}` : `mixed(${whole},${rem},${sd})`;
  }
  return `frac(${sn},${sd})`;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeSector(cx: number, cy: number, r: number, startAngle: number, endAngle: number): string {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
}

interface FractionChallenge {
  id: number;
  requiredMode: FractionMode;
  promptBm: string;
  promptEn: string;
  hintBm: string;
  hintEn: string;
  checkType: 'match-explore' | 'mc';
  targetNum?: number;
  targetDen?: number;
  mcOptions?: { label: string; expr: string; isCorrect: boolean }[];
  setup?: {
    n1: number;
    d1: number;
    n2: number;
    d2: number;
    ma: number;
    mb: number;
    mc: number;
    md: number;
  };
}

function getFractionName(num: number, den: number, lang: Lang): string {
  if (num === 0) return lang === 'bm' ? 'Sifar bahagian' : 'Zero parts';
  if (num === den) return lang === 'bm' ? 'Satu keseluruhan' : 'One whole';
  if (den === 2 && num === 1) return lang === 'bm' ? 'Satu perdua (setengah)' : 'One half';
  if (den === 4 && num === 1) return lang === 'bm' ? 'Satu perempat (suku)' : 'One quarter';
  if (den === 4 && num === 2) return lang === 'bm' ? 'Dua perempat (sama dengan satu perdua)' : 'Two quarters (equal to one half)';
  if (den === 4 && num === 3) return lang === 'bm' ? 'Tiga perempat' : 'Three quarters';
  return `${num}/${den}`;
}

function buildFractionChallenge(seed: number, isYear1 = false): FractionChallenge {
  if (isYear1) {
    const y1Pairs = [
      { n: 1, d: 2, labelBm: 'satu perdua', labelEn: 'one half' },
      { n: 1, d: 4, labelBm: 'satu perempat', labelEn: 'one quarter' },
      { n: 3, d: 4, labelBm: 'tiga perempat', labelEn: 'three quarters' },
      { n: 2, d: 4, labelBm: 'dua perempat', labelEn: 'two quarters' },
    ];
    const p = y1Pairs[seed % y1Pairs.length];
    return {
      id: seed,
      requiredMode: 'explore',
      checkType: 'match-explore',
      targetNum: p.n,
      targetDen: p.d,
      promptBm: `Laraskan pengangka dan penyebut supaya carta menunjukkan ${p.labelBm} (${p.n}/${p.d}).`,
      promptEn: `Adjust numerator and denominator to show ${p.labelEn} (${p.n}/${p.d}).`,
      hintBm: `Pilih penyebut = ${p.d} dan lorekkan ${p.n} bahagian.`,
      hintEn: `Choose denominator = ${p.d} and shade ${p.n} equal parts.`,
    };
  }

  const kind = seed % 4;
  if (kind === 0) {
    const pairs = [
      { n: 3, d: 4 },
      { n: 2, d: 5 },
      { n: 5, d: 8 },
      { n: 1, d: 2 },
    ];
    const p = pairs[seed % pairs.length];
    return {
      id: seed,
      requiredMode: 'explore',
      checkType: 'match-explore',
      targetNum: p.n,
      targetDen: p.d,
      promptBm: `Laraskan pengangka dan penyebut supaya carta menunjukkan pecahan setara dengan ${p.n}/${p.d} (atau ${Math.round((p.n / p.d) * 100)}%).`,
      promptEn: `Adjust numerator and denominator to show a fraction equivalent to ${p.n}/${p.d} (or ${Math.round((p.n / p.d) * 100)}%).`,
      hintBm: `Cuba tetapkan penyebut = ${p.d} dan pengangka = ${p.n}, atau gandaan setaranya.`,
      hintEn: `Try setting denominator = ${p.d} and numerator = ${p.n}, or an equivalent multiple.`,
    };
  }
  if (kind === 1) {
    // Area grid multiplication Year 6
    const multCases = [
      { a: 2, b: 3, c: 3, d: 4 },
      { a: 1, b: 2, c: 3, d: 5 },
      { a: 3, b: 4, c: 2, d: 5 },
    ];
    const m = multCases[seed % multCases.length];
    const prodN = m.a * m.c;
    const prodD = m.b * m.d;
    const g = gcd(prodN, prodD);
    const sn = prodN / g;
    const sd = prodD / g;
    const correctLabel = `${sn}/${sd}`;
    const rawDistractors = [
      { label: `${m.a + m.c}/${m.b + m.d}`, expr: `frac(${m.a + m.c},${m.b + m.d})`, isCorrect: false },
      {
        label: g === 1 ? `${sn + 1}/${prodD}` : `${sn}/${prodD}`,
        expr: g === 1 ? `frac(${sn + 1},${prodD})` : `frac(${sn},${prodD})`,
        isCorrect: false,
      },
      { label: `${m.a * m.d}/${m.b * m.c}`, expr: `frac(${m.a * m.d},${m.b * m.c})`, isCorrect: false },
    ];
    const seenLabels = new Set([correctLabel]);
    const uniqueDistractors = rawDistractors.filter((d) => {
      if (seenLabels.has(d.label)) return false;
      seenLabels.add(d.label);
      return true;
    });
    const options = [
      { label: correctLabel, expr: `frac(${sn},${sd})`, isCorrect: true },
      ...uniqueDistractors,
    ];
    return {
      id: seed,
      requiredMode: 'multiply',
      checkType: 'mc',
      setup: { n1: 1, d1: 2, n2: 1, d2: 4, ma: m.a, mb: m.b, mc: m.c, md: m.d },
      mcOptions: shuffleLabOptions(options, 'fraction', seed),
      promptBm: `Lihat grid luas di bawah: apakah hasil darab termudah bagi ${m.a}/${m.b} × ${m.c}/${m.d}?`,
      promptEn: `Look at the area grid below: what is the simplest product of ${m.a}/${m.b} × ${m.c}/${m.d}?`,
      hintBm: `Kira petak bertindih (${m.a} × ${m.c} = ${prodN}) daripada jumlah ${m.b} × ${m.d} = ${prodD} petak, kemudian permudahkan.`,
      hintEn: `Count the overlapping cells (${m.a} × ${m.c} = ${prodN}) out of ${m.b} × ${m.d} = ${prodD} total cells, then simplify.`,
    };
  }
  if (kind === 2) {
    // Fraction to percentage
    const convs = [
      { n: 3, d: 5, pct: '60%' },
      { n: 1, d: 4, pct: '25%' },
      { n: 4, d: 5, pct: '80%' },
    ];
    const c = convs[seed % convs.length];
    return {
      id: seed,
      requiredMode: 'explore',
      checkType: 'mc',
      setup: { n1: c.n, d1: c.d, n2: 1, d2: 4, ma: 2, mb: 3, mc: 3, md: 4 },
      mcOptions: shuffleLabOptions([
        { label: c.pct, expr: c.pct, isCorrect: true },
        { label: `${c.n * 10}%`, expr: `${c.n * 10}%`, isCorrect: false },
        { label: `${Math.round((c.n / c.d) * 100) + 15}%`, expr: `${Math.round((c.n / c.d) * 100) + 15}%`, isCorrect: false },
        { label: `${c.d * 10}%`, expr: `${c.d * 10}%`, isCorrect: false },
      ], 'fraction', seed),
      promptBm: `Tukarkan pecahan ${c.n}/${c.d} yang dipaparkan kepada peratus.`,
      promptEn: `Convert the displayed fraction ${c.n}/${c.d} into a percentage.`,
      hintBm: `Darabkan ${c.n}/${c.d} × 100% untuk mendapat jawapan.`,
      hintEn: `Multiply ${c.n}/${c.d} × 100% to find the percentage.`,
    };
  }

  // Addition puzzle
  return {
    id: seed,
    requiredMode: 'add',
    checkType: 'mc',
    setup: { n1: 1, d1: 2, n2: 1, d2: 4, ma: 2, mb: 3, mc: 3, md: 4 },
    mcOptions: shuffleLabOptions([
      { label: '3/4', expr: 'frac(3,4)', isCorrect: true },
      { label: '2/6', expr: 'frac(2,6)', isCorrect: false },
      { label: '1/6', expr: 'frac(1,6)', isCorrect: false },
      { label: '2/4', expr: 'frac(2,4)', isCorrect: false },
    ], 'fraction', seed),
    promptBm: 'Samakan penyebut untuk mencari hasil tambah 1/2 + 1/4.',
    promptEn: 'Find a common denominator to calculate 1/2 + 1/4.',
    hintBm: '1/2 adalah setara dengan 2/4. Jadi 2/4 + 1/4 = ?',
    hintEn: '1/2 is equivalent to 2/4. So 2/4 + 1/4 = ?',
  };
}

export function FractionLab({ lang, initialPreset }: FractionLabProps) {
  const isYear1 = initialPreset === 1;
  const [mode, setMode] = useState<FractionMode>(() => (initialPreset === 6 ? 'multiply' : 'explore'));

  // Predict First (Ramal Dahulu) state
  const [predictMode, setPredictMode] = useState(true);
  const [revealed, setRevealed] = useState(false);

  // Explore / Add state
  const [num1, setNum1] = useState(() => (initialPreset === 1 ? 1 : 3));
  const [den1, setDen1] = useState(() => (initialPreset === 1 ? 2 : 4));
  const [num2, setNum2] = useState(1);
  const [den2, setDen2] = useState(4);
  const [equivMult, setEquivMult] = useState(2);

  // Multiply Area-Grid state (a/b × c/d)
  const [multA, setMultA] = useState(2);
  const [multB, setMultB] = useState(3);
  const [multC, setMultC] = useState(3);
  const [multD, setMultD] = useState(4);

  // Mini challenge state
  const [challengeOpen, setChallengeOpen] = useState(false);
  const [seed, setSeed] = useState(0);
  const [challenge, setChallenge] = useState<FractionChallenge>(() => buildFractionChallenge(0, initialPreset === 1));
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [showHint, setShowHint] = useState(false);
  const [score, setScore] = useState(0);

  const num1Id = useId();
  const den1Id = useId();
  const num2Id = useId();
  const den2Id = useId();

  useEffect(() => {
    setRevealed(false);
    setFeedback('idle');
    if (initialPreset === 1) {
      setMode('explore');
      setNum1(1);
      setDen1(2);
    } else if (initialPreset === 2) {
      setMode('explore');
      setNum1(3);
      setDen1(4);
    } else if (initialPreset === 3 || initialPreset === 4) {
      setMode('explore');
      setNum1(3);
      setDen1(4);
      setNum2(1);
      setDen2(4);
    } else if (initialPreset === 5) {
      setMode('explore');
      setNum1(2);
      setDen1(5);
    } else if (initialPreset === 6) {
      setMode('multiply');
      setMultA(2);
      setMultB(3);
      setMultC(3);
      setMultD(4);
    }
  }, [initialPreset]);

  // Reset revealed answer whenever user changes any fraction parameter or mode
  useEffect(() => {
    setRevealed(false);
  }, [mode, num1, den1, num2, den2, equivMult, multA, multB, multC, multD]);

  const showAnswers = !predictMode || revealed;

  const g1 = gcd(num1, den1);
  const simpN1 = num1 / g1;
  const simpD1 = den1 / g1;
  const dec1 = num1 / den1;
  const pct1 = dec1 * 100;

  // Addition values
  const commonDen = lcm(den1, den2);
  const eqN1 = num1 * (commonDen / den1);
  const eqN2 = num2 * (commonDen / den2);
  const sumNum = eqN1 + eqN2;

  // Multiplication values
  const prodNum = multA * multC;
  const prodDen = multB * multD;
  const prodGcd = gcd(prodNum, prodDen);
  const simpProdN = prodNum / prodGcd;
  const simpProdD = prodDen / prodGcd;

  const activateChallenge = (nextSeed: number) => {
    const next = buildFractionChallenge(nextSeed, isYear1);
    setSeed(nextSeed);
    setChallenge(next);
    setMode(isYear1 ? 'explore' : next.requiredMode);
    if (next.setup) {
      setNum1(next.setup.n1);
      setDen1(next.setup.d1);
      setNum2(next.setup.n2);
      setDen2(next.setup.d2);
      setMultA(next.setup.ma);
      setMultB(next.setup.mb);
      setMultC(next.setup.mc);
      setMultD(next.setup.md);
    }
    setSelectedIdx(null);
    setFeedback('idle');
    setShowHint(false);
  };

  const verifyChallenge = () => {
    if (feedback === 'correct') return;
    if (challenge.checkType === 'match-explore') {
      const targetN = challenge.targetNum ?? 1;
      const targetD = challenge.targetDen ?? 2;
      if (num1 * targetD === targetN * den1) {
        setFeedback('correct');
        setScore((s) => s + 1);
      } else {
        setFeedback('wrong');
      }
    } else {
      if (selectedIdx === null || !challenge.mcOptions) return;
      if (challenge.mcOptions[selectedIdx]?.isCorrect) {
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
          title: isYear1
            ? 'Makmal Pecahan Tahun 1 (1/2 & 1/4)'
            : 'Makmal Pecahan, Perpuluhan & Grid Luas',
          modeExplore: isYear1 ? 'Bar & Pai (1/2 & 1/4)' : 'Bar, Pai & Setara',
          modeAdd: 'Tambah Pecahan',
          modeMultiply: 'Darab Pecahan (Grid Luas)',
          challengeBtn: 'Cabaran Mini',
          numerator: 'Pengangka',
          denominator: 'Penyebut',
          fractionA: 'Pecahan Pertama',
          fractionB: 'Pecahan Kedua',
          fractionLabel: 'Pecahan',
          fractionNameLabel: 'Nama Pecahan',
          simplified: 'Bentuk Termudah',
          decimal: 'Perpuluhan',
          percentage: 'Peratus',
          equivalent: 'Pecahan Setara',
          multiplier: 'Pengganda',
          pieTitle: 'Carta Pai',
          barTitle: isYear1 ? 'Bar Pecahan' : 'Bar Pecahan & Garis Nombor',
          commonDenLabel: 'Penyebut Sepunya',
          rowsLabel: 'Baris (Pecahan 1)',
          colsLabel: 'Lajur (Pecahan 2)',
          overlapSummary: 'Petak Bertindih',
          totalCells: 'Jumlah Petak',
          equationLabel: 'Persamaan Lengkap',
          checkAnswer: 'Semak Jawapan',
          revealAnswer: 'Semak Jawapan / Reveal Answer',
          predictBadge: 'Ramal Dahulu (Predict First)',
          autoShowToggle: 'Tunjuk terus (Mod Guru)',
          predictPrompt: 'Cuba ramal jawapan dahulu sebelum menekan butang di bawah!',
          nextPuzzle: 'Soalan Seterusnya',
          hint: 'Petunjuk',
          scoreLabel: 'Skor',
          correctMsg: 'Syabas! Pengiraan pecahan anda tepat.',
          wrongMsg: 'Belum tepat. Perhatikan lorekan visual dan cuba lagi!',
        }
      : {
          title: isYear1
            ? 'Year 1 Fractions Lab (Halves & Quarters)'
            : 'Fractions, Decimals & Area-Grid Lab',
          modeExplore: isYear1 ? 'Bar & Pie (1/2 & 1/4)' : 'Bar, Pie & Equivalence',
          modeAdd: 'Add Fractions',
          modeMultiply: 'Multiply Fractions (Area Grid)',
          challengeBtn: 'Mini Challenge',
          numerator: 'Numerator',
          denominator: 'Denominator',
          fractionA: 'First Fraction',
          fractionB: 'Second Fraction',
          fractionLabel: 'Fraction',
          fractionNameLabel: 'Fraction Name',
          simplified: 'Simplest Form',
          decimal: 'Decimal',
          percentage: 'Percentage',
          equivalent: 'Equivalent Fraction',
          multiplier: 'Multiplier',
          pieTitle: 'Pie Model',
          barTitle: isYear1 ? 'Fraction Bar' : 'Fraction Bar & Number Line',
          commonDenLabel: 'Common Denominator',
          rowsLabel: 'Rows (Fraction 1)',
          colsLabel: 'Columns (Fraction 2)',
          overlapSummary: 'Overlapping Cells',
          totalCells: 'Total Cells',
          equationLabel: 'Complete Equation',
          checkAnswer: 'Check Answer',
          revealAnswer: 'Reveal Answer',
          predictBadge: 'Predict First Mode',
          autoShowToggle: 'Auto-show (Teacher Mode)',
          predictPrompt: 'Try predicting the answer first before clicking reveal below!',
          nextPuzzle: 'Next Puzzle',
          hint: 'Hint',
          scoreLabel: 'Score',
          correctMsg: 'Great job! Your fraction calculation is exact.',
          wrongMsg: 'Not quite right. Observe the shaded regions and try again!',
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
            const next = !challengeOpen;
            setChallengeOpen(next);
            if (next) activateChallenge(seed);
          }}
          aria-pressed={challengeOpen}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold border transition-colors ${
            challengeOpen
              ? 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)] border-[var(--accent-amber)]'
              : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:bg-[var(--accent-amber-soft)]'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          {t.challengeBtn}
        </button>
      </div>

      {/* Sub-mode tabs (hidden for Year 1 halves/quarters-only mode) */}
      {!isYear1 && (
        <div className="flex flex-wrap gap-1.5 mb-4 p-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]">
          {(
            [
              { id: 'explore', label: t.modeExplore },
              { id: 'add', label: t.modeAdd },
              { id: 'multiply', label: t.modeMultiply },
            ] as { id: FractionMode; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setMode(tab.id);
                setFeedback('idle');
              }}
              aria-pressed={mode === tab.id}
              className={`min-h-[44px] flex-1 min-w-[120px] px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
                mode === tab.id
                  ? 'bg-[var(--brand-soft)] text-[var(--brand-strong)] border border-[var(--brand-primary)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {/* Predict First / Teacher Mode Bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-[var(--accent-amber-soft)] px-2.5 py-1 text-xs font-bold text-[var(--accent-amber)]">
            {t.predictBadge}
          </span>
          {!showAnswers && (
            <span className="text-xs text-[var(--text-secondary)]">{t.predictPrompt}</span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {predictMode && !revealed && (
            <button
              type="button"
              onClick={() => setRevealed(true)}
              className="min-h-[44px] rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-xs font-bold text-[var(--bg-canvas)] hover:bg-[var(--brand-strong)] transition-colors"
            >
              {t.revealAnswer}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setPredictMode((p) => !p);
              setRevealed(false);
            }}
            aria-pressed={!predictMode}
            className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
              !predictMode
                ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {t.autoShowToggle}
          </button>
        </div>
      </div>

      {/* Mini Challenge Panel */}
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

          {challenge.checkType === 'mc' && challenge.mcOptions && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
              {challenge.mcOptions.map((opt, idx) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => {
                    setSelectedIdx(idx);
                    setFeedback('idle');
                  }}
                  aria-pressed={selectedIdx === idx}
                  className={`py-2 px-3 rounded-lg border font-bold text-sm transition-colors ${
                    selectedIdx === idx
                      ? 'bg-[var(--brand-soft)] text-[var(--brand-strong)] border-[var(--brand-primary)]'
                      : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-subtle)]'
                  }`}
                >
                  <MathExpr expr={opt.expr} size="md" />
                </button>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={verifyChallenge}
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
              onClick={() => activateChallenge(seed + 1)}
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

      {/* MODE A: Explore / Equivalence */}
      {mode === 'explore' && (
        <div className="space-y-5">
          {/* Sliders + Readout */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor={num1Id} className="text-sm font-semibold text-[var(--text-primary)]">
                    {t.numerator}: <span className="tabular-nums font-bold text-[var(--brand-strong)]">{num1}</span>
                  </label>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setNum1((n) => Math.max(0, n - 1))}
                      aria-label={`${t.numerator} -1`}
                      className="min-h-[44px] min-w-[44px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-bold"
                    >
                      −
                    </button>
                    <button
                      type="button"
                      onClick={() => setNum1((n) => Math.min(den1, n + 1))}
                      aria-label={`${t.numerator} +1`}
                      className="min-h-[44px] min-w-[44px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-bold"
                    >
                      +
                    </button>
                  </div>
                </div>
                <input
                  id={num1Id}
                  type="range"
                  min={0}
                  max={den1}
                  value={num1}
                  onChange={(e) => {
                    setNum1(Number(e.target.value));
                    setFeedback('idle');
                  }}
                  className="w-full min-h-[44px] cursor-pointer accent-[var(--brand-primary)]"
                />
              </div>

              {isYear1 ? (
                <div>
                  <div className="text-sm font-semibold text-[var(--text-primary)] mb-2">
                    {t.denominator}: <span className="tabular-nums font-bold text-[var(--brand-strong)]">{den1}</span>
                  </div>
                  <div className="flex gap-2">
                    {([2, 4] as const).map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => {
                          setDen1(d);
                          setNum1((n) => Math.min(n, d));
                          setFeedback('idle');
                        }}
                        aria-pressed={den1 === d}
                        className={`min-h-[44px] flex-1 rounded-xl border px-3 py-2 text-sm font-bold transition-colors ${
                          den1 === d
                            ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]'
                        }`}
                      >
                        {d === 2
                          ? lang === 'bm'
                            ? '2 (Perdua)'
                            : '2 (Halves)'
                          : lang === 'bm'
                            ? '4 (Perempat)'
                            : '4 (Quarters)'}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label htmlFor={den1Id} className="text-sm font-semibold text-[var(--text-primary)]">
                      {t.denominator}: <span className="tabular-nums font-bold text-[var(--brand-strong)]">{den1}</span>
                    </label>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          const nextD = Math.max(1, den1 - 1);
                          setDen1(nextD);
                          setNum1((n) => Math.min(n, nextD));
                        }}
                        aria-label={`${t.denominator} -1`}
                        className="min-h-[44px] min-w-[44px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-bold"
                      >
                        −
                      </button>
                      <button
                        type="button"
                        onClick={() => setDen1((d) => Math.min(12, d + 1))}
                        aria-label={`${t.denominator} +1`}
                        className="min-h-[44px] min-w-[44px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-bold"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <input
                    id={den1Id}
                    type="range"
                    min={1}
                    max={12}
                    value={den1}
                    onChange={(e) => {
                      const nextD = Number(e.target.value);
                      setDen1(nextD);
                      setNum1((n) => Math.min(n, nextD));
                      setFeedback('idle');
                    }}
                    className="w-full min-h-[44px] cursor-pointer accent-[var(--brand-primary)]"
                  />
                </div>
              )}

              {/* Equivalence multiplier (hidden for Year 1) */}
              {!isYear1 && (
                <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--text-secondary)]">
                    {t.equivalent} (×{equivMult}):
                  </span>
                  <div className="flex items-center gap-1.5">
                    {[2, 3, 4, 5].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setEquivMult(m)}
                        aria-pressed={equivMult === m}
                        className={`min-h-[44px] min-w-[44px] rounded-lg text-xs font-bold tabular-nums border ${
                          equivMult === m
                            ? 'bg-[var(--brand-soft)] text-[var(--brand-strong)] border-[var(--brand-primary)]'
                            : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                        }`}
                      >
                        ×{m}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Live Converter Cards */}
            {isYear1 ? (
              <div className="grid grid-cols-1 gap-3">
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 flex flex-col justify-center items-center text-center">
                  <span className="text-xs font-semibold text-[var(--text-secondary)]">{t.fractionLabel}</span>
                  <div className="mt-2 text-3xl text-[var(--brand-strong)]">
                    <MathExpr expr={`frac(${num1},${den1})`} size="lg" />
                  </div>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 flex flex-col justify-center items-center text-center">
                  <span className="text-xs font-semibold text-[var(--text-secondary)]">{t.fractionNameLabel}</span>
                  {showAnswers ? (
                    <div className="mt-1.5 font-display text-lg font-extrabold text-[var(--text-primary)]">
                      {getFractionName(num1, den1, lang)}
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setRevealed(true)}
                      className="mt-2 min-h-[44px] rounded-xl border border-[var(--brand-primary)] bg-[var(--brand-soft)] px-4 py-2 text-xs font-bold text-[var(--brand-strong)]"
                    >
                      ? · {t.revealAnswer}
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 flex flex-col justify-center items-center text-center">
                  <span className="text-xs font-semibold text-[var(--text-secondary)]">{t.fractionLabel}</span>
                  <div className="mt-1 text-2xl text-[var(--brand-strong)]">
                    {showAnswers ? (
                      <MathExpr expr={`frac(${num1},${den1}) = frac(${num1 * equivMult},${den1 * equivMult})`} size="lg" />
                    ) : (
                      <MathExpr expr={`frac(${num1},${den1}) = ?`} size="lg" />
                    )}
                  </div>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 flex flex-col justify-center items-center text-center">
                  <span className="text-xs font-semibold text-[var(--text-secondary)]">{t.simplified}</span>
                  <div className="mt-1 text-2xl text-[var(--text-primary)]">
                    {showAnswers ? (
                      <MathExpr expr={num1 === 0 ? '0' : simpD1 === 1 ? `${simpN1}` : `frac(${simpN1},${simpD1})`} size="lg" />
                    ) : (
                      <span className="font-display font-extrabold text-[var(--text-secondary)]">?</span>
                    )}
                  </div>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 flex flex-col justify-center items-center text-center">
                  <span className="text-xs font-semibold text-[var(--text-secondary)]">{t.decimal}</span>
                  <div className="mt-1 text-2xl font-display font-extrabold tabular-nums text-[var(--text-primary)]">
                    {showAnswers ? Number(dec1.toFixed(4)) : '?'}
                  </div>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 flex flex-col justify-center items-center text-center">
                  <span className="text-xs font-semibold text-[var(--text-secondary)]">{t.percentage}</span>
                  <div className="mt-1 text-2xl font-display font-extrabold tabular-nums text-[var(--accent-amber)]">
                    {showAnswers ? `${Number(pct1.toFixed(1))}%` : '?'}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Visual Pie + Bar + Number Line */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Pie SVG */}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 flex flex-col items-center">
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
                {t.pieTitle}
              </div>
              <svg
                viewBox="0 0 220 220"
                className="w-44 sm:w-48 h-auto"
                role="img"
                aria-label={`${t.pieTitle}: ${num1}/${den1}`}
              >
                {den1 === 1 ? (
                  <circle
                    cx={110}
                    cy={110}
                    r={90}
                    fill={num1 === 1 ? 'var(--brand-primary)' : 'var(--bg-surface)'}
                    stroke="var(--text-primary)"
                    strokeWidth={2}
                  />
                ) : (
                  Array.from({ length: den1 }).map((_, i) => {
                    const startAngle = (i * 360) / den1;
                    const endAngle = ((i + 1) * 360) / den1;
                    const filled = i < num1;
                    return (
                      <path
                        key={i}
                        d={describeSector(110, 110, 90, startAngle, endAngle)}
                        fill={filled ? 'var(--brand-primary)' : 'var(--bg-surface)'}
                        fillOpacity={filled ? 0.85 : 1}
                        stroke="var(--text-primary)"
                        strokeWidth={1.6}
                        onClick={() => setNum1(i + 1 === num1 ? i : i + 1)}
                        className="cursor-pointer transition-opacity hover:opacity-90"
                      />
                    );
                  })
                )}
              </svg>
            </div>

            {/* Bar + Equivalence Bar + Number Line SVG */}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 flex flex-col justify-center">
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
                {t.barTitle}
              </div>
              <svg
                viewBox="0 0 420 190"
                className="w-full h-auto"
                role="img"
                aria-label={`${t.barTitle}: ${num1}/${den1}`}
              >
                {/* Main Bar */}
                <text x={10} y={18} fontSize="11" fontWeight="700" fill="var(--text-primary)">
                  {num1}/{den1}
                </text>
                {Array.from({ length: den1 }).map((_, i) => {
                  const w = 400 / den1;
                  const filled = i < num1;
                  return (
                    <rect
                      key={i}
                      x={10 + i * w}
                      y={24}
                      width={w}
                      height={36}
                      fill={filled ? 'var(--brand-primary)' : 'var(--bg-surface)'}
                      fillOpacity={filled ? 0.85 : 1}
                      stroke="var(--text-primary)"
                      strokeWidth={1.3}
                      onClick={() => setNum1(i + 1 === num1 ? i : i + 1)}
                      className="cursor-pointer"
                    />
                  );
                })}

                {/* Equivalent Bar (hidden for Year 1) */}
                {!isYear1 && (
                  <>
                    <text x={10} y={82} fontSize="11" fontWeight="700" fill="var(--accent-amber)">
                      {showAnswers ? `${num1 * equivMult}/${den1 * equivMult} (×${equivMult})` : `? (×${equivMult})`}
                    </text>
                    {Array.from({ length: den1 * equivMult }).map((_, i) => {
                      const total = den1 * equivMult;
                      const w = 400 / total;
                      const filled = i < num1 * equivMult;
                      return (
                        <rect
                          key={i}
                          x={10 + i * w}
                          y={88}
                          width={w}
                          height={30}
                          fill={filled ? 'var(--accent-amber)' : 'var(--bg-surface)'}
                          fillOpacity={filled ? 0.8 : 1}
                          stroke="var(--text-primary)"
                          strokeWidth={0.9}
                        />
                      );
                    })}

                    {/* Number line 0 to 1 */}
                    <line x1={10} y1={155} x2={410} y2={155} stroke="var(--text-primary)" strokeWidth={2} />
                    {Array.from({ length: den1 + 1 }).map((_, i) => {
                      const x = 10 + (400 * i) / den1;
                      return (
                        <g key={i}>
                          <line x1={x} y1={148} x2={x} y2={162} stroke="var(--text-primary)" strokeWidth={1.4} />
                          <text x={x} y={178} textAnchor="middle" fontSize="10" fill="var(--text-secondary)">
                            {i === 0 ? '0' : i === den1 ? '1' : `${i}/${den1}`}
                          </text>
                        </g>
                      );
                    })}
                    <circle
                      cx={10 + 400 * (num1 / den1)}
                      cy={155}
                      r={7}
                      fill="var(--brand-strong)"
                      stroke="#FFFFFF"
                      strokeWidth={2}
                    />
                  </>
                )}
              </svg>
            </div>
          </div>
        </div>
      )}

      {/* MODE B: Add Fractions */}
      {mode === 'add' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Fraction 1 Controls */}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-3">
              <div className="text-sm font-bold text-[var(--brand-strong)]">{t.fractionA}</div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor={num1Id} className="text-xs font-semibold text-[var(--text-secondary)]">
                    {t.numerator}: {num1}
                  </label>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setNum1((n) => Math.max(0, n - 1))}
                      aria-label={`${t.fractionA} ${t.numerator} -1`}
                      className="min-h-[44px] min-w-[44px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-bold"
                    >
                      −
                    </button>
                    <button
                      type="button"
                      onClick={() => setNum1((n) => Math.min(den1, n + 1))}
                      aria-label={`${t.fractionA} ${t.numerator} +1`}
                      className="min-h-[44px] min-w-[44px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-bold"
                    >
                      +
                    </button>
                  </div>
                </div>
                <input
                  id={num1Id}
                  type="range"
                  min={0}
                  max={den1}
                  value={num1}
                  onChange={(e) => setNum1(Number(e.target.value))}
                  className="w-full min-h-[44px] cursor-pointer accent-[var(--brand-primary)]"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor={den1Id} className="text-xs font-semibold text-[var(--text-secondary)]">
                    {t.denominator}: {den1}
                  </label>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        const nd = Math.max(1, den1 - 1);
                        setDen1(nd);
                        setNum1((n) => Math.min(n, nd));
                      }}
                      aria-label={`${t.fractionA} ${t.denominator} -1`}
                      className="min-h-[44px] min-w-[44px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-bold"
                    >
                      −
                    </button>
                    <button
                      type="button"
                      onClick={() => setDen1((d) => Math.min(10, d + 1))}
                      aria-label={`${t.fractionA} ${t.denominator} +1`}
                      className="min-h-[44px] min-w-[44px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-bold"
                    >
                      +
                    </button>
                  </div>
                </div>
                <input
                  id={den1Id}
                  type="range"
                  min={1}
                  max={10}
                  value={den1}
                  onChange={(e) => {
                    const nd = Number(e.target.value);
                    setDen1(nd);
                    setNum1((n) => Math.min(n, nd));
                  }}
                  className="w-full min-h-[44px] cursor-pointer accent-[var(--brand-primary)]"
                />
              </div>
            </div>

            {/* Fraction 2 Controls */}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-3">
              <div className="text-sm font-bold text-[var(--accent-amber)]">{t.fractionB}</div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor={num2Id} className="text-xs font-semibold text-[var(--text-secondary)]">
                    {t.numerator}: {num2}
                  </label>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setNum2((n) => Math.max(0, n - 1))}
                      aria-label={`${t.fractionB} ${t.numerator} -1`}
                      className="min-h-[44px] min-w-[44px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-bold"
                    >
                      −
                    </button>
                    <button
                      type="button"
                      onClick={() => setNum2((n) => Math.min(den2, n + 1))}
                      aria-label={`${t.fractionB} ${t.numerator} +1`}
                      className="min-h-[44px] min-w-[44px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-bold"
                    >
                      +
                    </button>
                  </div>
                </div>
                <input
                  id={num2Id}
                  type="range"
                  min={0}
                  max={den2}
                  value={num2}
                  onChange={(e) => setNum2(Number(e.target.value))}
                  className="w-full min-h-[44px] cursor-pointer accent-[var(--accent-amber)]"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor={den2Id} className="text-xs font-semibold text-[var(--text-secondary)]">
                    {t.denominator}: {den2}
                  </label>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        const nd = Math.max(1, den2 - 1);
                        setDen2(nd);
                        setNum2((n) => Math.min(n, nd));
                      }}
                      aria-label={`${t.fractionB} ${t.denominator} -1`}
                      className="min-h-[44px] min-w-[44px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-bold"
                    >
                      −
                    </button>
                    <button
                      type="button"
                      onClick={() => setDen2((d) => Math.min(10, d + 1))}
                      aria-label={`${t.fractionB} ${t.denominator} +1`}
                      className="min-h-[44px] min-w-[44px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-bold"
                    >
                      +
                    </button>
                  </div>
                </div>
                <input
                  id={den2Id}
                  type="range"
                  min={1}
                  max={10}
                  value={den2}
                  onChange={(e) => {
                    const nd = Number(e.target.value);
                    setDen2(nd);
                    setNum2((n) => Math.min(n, nd));
                  }}
                  className="w-full min-h-[44px] cursor-pointer accent-[var(--accent-amber)]"
                />
              </div>
            </div>
          </div>

          {/* Stacked Fraction Addition Readout */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
              {t.commonDenLabel}: {showAnswers ? commonDen : '?'}
            </div>
            {showAnswers ? (
              <div className="overflow-x-auto">
                <MathExpr
                  block
                  size="lg"
                  expr={`frac(${num1},${den1}) + frac(${num2},${den2}) = frac(${eqN1},${commonDen}) + frac(${eqN2},${commonDen}) = frac(${sumNum},${commonDen})${
                    gcd(sumNum, commonDen) > 1 || sumNum >= commonDen
                      ? ` = ${formatFractionExpr(sumNum, commonDen)}`
                      : ''
                  }`}
                />
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
                <MathExpr expr={`frac(${num1},${den1}) + frac(${num2},${den2}) = ?`} size="lg" />
                <button
                  type="button"
                  onClick={() => setRevealed(true)}
                  className="min-h-[44px] rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-xs font-bold text-[var(--bg-canvas)] hover:bg-[var(--brand-strong)]"
                >
                  {t.revealAnswer}
                </button>
              </div>
            )}

            {/* Visual Common-Denominator Bars */}
            <svg viewBox="0 0 460 110" className="w-full h-auto mt-4" role="img" aria-label={t.modeAdd}>
              <text x={10} y={20} fontSize="11" fontWeight="700" fill="var(--brand-strong)">
                {eqN1}/{commonDen}
              </text>
              {Array.from({ length: commonDen }).map((_, i) => {
                const w = 440 / commonDen;
                return (
                  <rect
                    key={`a-${i}`}
                    x={10 + i * w}
                    y={26}
                    width={w}
                    height={26}
                    fill={i < eqN1 ? 'var(--brand-primary)' : 'var(--bg-surface)'}
                    fillOpacity={i < eqN1 ? 0.85 : 1}
                    stroke="var(--text-primary)"
                    strokeWidth={1}
                  />
                );
              })}

              <text x={10} y={70} fontSize="11" fontWeight="700" fill="var(--accent-amber)">
                {eqN2}/{commonDen}
              </text>
              {Array.from({ length: commonDen }).map((_, i) => {
                const w = 440 / commonDen;
                return (
                  <rect
                    key={`b-${i}`}
                    x={10 + i * w}
                    y={76}
                    width={w}
                    height={26}
                    fill={i < eqN2 ? 'var(--accent-amber)' : 'var(--bg-surface)'}
                    fillOpacity={i < eqN2 ? 0.85 : 1}
                    stroke="var(--text-primary)"
                    strokeWidth={1}
                  />
                );
              })}
            </svg>
          </div>
        </div>
      )}

      {/* MODE C: Area-Grid Fraction Multiplication (a/b × c/d) */}
      {mode === 'multiply' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Fraction 1 (Rows) */}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[var(--brand-strong)]">{t.rowsLabel}</span>
                <MathExpr expr={`frac(${multA},${multB})`} size="lg" />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">{t.numerator} (a)</span>
                <div className="flex flex-wrap gap-1">
                  {Array.from({ length: multB }).map((_, i) => {
                    const val = i + 1;
                    return (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setMultA(val)}
                        aria-pressed={multA === val}
                        className={`min-h-[44px] min-w-[44px] rounded-lg text-xs font-bold tabular-nums border ${
                          multA === val
                            ? 'bg-[var(--brand-soft)] text-[var(--brand-strong)] border-[var(--brand-primary)]'
                            : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-subtle)]'
                        }`}
                      >
                        {val}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">{t.denominator} (b)</span>
                <div className="flex flex-wrap gap-1">
                  {[2, 3, 4, 5, 6].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => {
                        setMultB(d);
                        setMultA((a) => Math.min(a, d));
                      }}
                      aria-pressed={multB === d}
                      className={`min-h-[44px] min-w-[44px] rounded-lg text-xs font-bold tabular-nums border ${
                        multB === d
                          ? 'bg-[var(--brand-soft)] text-[var(--brand-strong)] border-[var(--brand-primary)]'
                          : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-subtle)]'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Fraction 2 (Columns) */}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[var(--accent-amber)]">{t.colsLabel}</span>
                <MathExpr expr={`frac(${multC},${multD})`} size="lg" />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">{t.numerator} (c)</span>
                <div className="flex flex-wrap gap-1">
                  {Array.from({ length: multD }).map((_, i) => {
                    const val = i + 1;
                    return (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setMultC(val)}
                        aria-pressed={multC === val}
                        className={`min-h-[44px] min-w-[44px] rounded-lg text-xs font-bold tabular-nums border ${
                          multC === val
                            ? 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)] border-[var(--accent-amber)]'
                            : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-subtle)]'
                        }`}
                      >
                        {val}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">{t.denominator} (d)</span>
                <div className="flex flex-wrap gap-1">
                  {[2, 3, 4, 5, 6].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => {
                        setMultD(d);
                        setMultC((c) => Math.min(c, d));
                      }}
                      aria-pressed={multD === d}
                      className={`min-h-[44px] min-w-[44px] rounded-lg text-xs font-bold tabular-nums border ${
                        multD === d
                          ? 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)] border-[var(--accent-amber)]'
                          : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-subtle)]'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Dual-Color Overlapping Area Grid SVG + Stacked Equation */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 flex flex-col items-center">
              <svg
                viewBox="0 0 320 260"
                className="w-full max-w-[300px] h-auto"
                role="img"
                aria-label={`${multA}/${multB} × ${multC}/${multD}`}
              >
                <defs>
                  <pattern
                    id="overlap-hatch"
                    width="8"
                    height="8"
                    patternTransform="rotate(45 0 0)"
                    patternUnits="userSpaceOnUse"
                  >
                    <rect width="8" height="8" fill="#0D8A55" fillOpacity="0.45" />
                    <line x1="0" y1="0" x2="0" y2="8" stroke="#C26B04" strokeWidth="3.5" />
                  </pattern>
                </defs>

                {/* Column header label */}
                <text x={175} y={18} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--accent-amber)">
                  {multC}/{multD}
                </text>
                {/* Row side label */}
                <text x={24} y={145} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--brand-strong)">
                  {multA}/{multB}
                </text>

                {Array.from({ length: multB }).map((_, r) =>
                  Array.from({ length: multD }).map((__, c) => {
                    const cellW = 240 / multD;
                    const cellH = 200 / multB;
                    const x = 55 + c * cellW;
                    const y = 32 + r * cellH;
                    const inRow = r < multA;
                    const inCol = c < multC;
                    const inBoth = inRow && inCol;

                    let fill = 'var(--bg-surface)';
                    let fillOpacity = 1;
                    if (inBoth) {
                      fill = 'url(#overlap-hatch)';
                      fillOpacity = 1;
                    } else if (inRow) {
                      fill = 'var(--brand-primary)';
                      fillOpacity = 0.32;
                    } else if (inCol) {
                      fill = 'var(--accent-amber)';
                      fillOpacity = 0.32;
                    }

                    return (
                      <g key={`${r}-${c}`}>
                        <rect
                          x={x}
                          y={y}
                          width={cellW}
                          height={cellH}
                          fill={fill}
                          fillOpacity={fillOpacity}
                          stroke={inBoth ? 'var(--text-primary)' : 'var(--border-subtle)'}
                          strokeWidth={inBoth ? 2.2 : 1.2}
                        />
                        {inBoth && (
                          <circle
                            cx={x + cellW / 2}
                            cy={y + cellH / 2}
                            r={Math.min(cellW, cellH) * 0.16}
                            fill="var(--text-primary)"
                          />
                        )}
                      </g>
                    );
                  }),
                )}
              </svg>
            </div>

            <div className="space-y-3">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4">
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
                  {t.equationLabel}
                </div>
                {showAnswers ? (
                  <MathExpr
                    block
                    size="lg"
                    expr={`frac(${multA},${multB}) × frac(${multC},${multD}) = frac(${multA} × ${multC},${multB} × ${multD}) = frac(${prodNum},${prodDen})${
                      prodGcd > 1 ? ` = frac(${simpProdN},${simpProdD})` : ''
                    }`}
                  />
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <MathExpr expr={`frac(${multA},${multB}) × frac(${multC},${multD}) = ?`} size="lg" />
                    <button
                      type="button"
                      onClick={() => setRevealed(true)}
                      className="min-h-[44px] rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-xs font-bold text-[var(--bg-canvas)] hover:bg-[var(--brand-strong)]"
                    >
                      {t.revealAnswer}
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 text-center">
                  <div className="text-xs font-semibold text-[var(--text-secondary)]">{t.overlapSummary}</div>
                  <div className="text-2xl font-display font-extrabold tabular-nums text-[var(--brand-strong)] mt-1">
                    {showAnswers ? prodNum : '?'}
                  </div>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 text-center">
                  <div className="text-xs font-semibold text-[var(--text-secondary)]">{t.totalCells}</div>
                  <div className="text-2xl font-display font-extrabold tabular-nums text-[var(--text-primary)] mt-1">
                    {showAnswers ? prodDen : '?'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
