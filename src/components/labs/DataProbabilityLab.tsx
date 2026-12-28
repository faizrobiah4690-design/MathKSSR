import { useEffect, useState } from 'react';
import { shuffleLabOptions } from '../../utils/answerShuffle';
import { CheckCircle2, HelpCircle, Sparkles, Trophy, XCircle } from 'lucide-react';
import type { Lang } from '../../types/math';
import { MathExpr } from '../MathExpr';

export interface DataProbabilityLabProps {
  lang: Lang;
  initialPreset?: number;
}

type DataTab = 'charts' | 'probability';
type ChartKind = 'pictograph' | 'bar' | 'pie';

interface CategoryItem {
  id: string;
  labelBm: string;
  labelEn: string;
  value: number;
  color: string;
}

const DEFAULT_CATEGORIES: CategoryItem[] = [
  { id: 'c1', labelBm: 'Mangga', labelEn: 'Mango', value: 8, color: '#0D8A55' },
  { id: 'c2', labelBm: 'Epal', labelEn: 'Apple', value: 12, color: '#C93338' },
  { id: 'c3', labelBm: 'Pisang', labelEn: 'Banana', value: 6, color: '#C26B04' },
  { id: 'c4', labelBm: 'Anggur', labelEn: 'Grape', value: 10, color: '#7B3F8D' },
  { id: 'c5', labelBm: 'Oren', labelEn: 'Orange', value: 4, color: '#1D6FB8' },
];

const EXTRA_CATEGORY: CategoryItem = {
  id: 'c6',
  labelBm: 'Tembikai',
  labelEn: 'Watermelon',
  value: 8,
  color: '#0A7A85',
};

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

function computeStats(items: CategoryItem[]) {
  const values = items.map((c) => c.value);
  const sorted = [...values].sort((a, b) => a - b);
  const n = values.length;
  const total = values.reduce((s, v) => s + v, 0);
  const mean = n > 0 ? total / n : 0;
  const median =
    n === 0
      ? 0
      : n % 2 === 1
        ? sorted[Math.floor(n / 2)]
        : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
  const range = n > 0 ? sorted[n - 1] - sorted[0] : 0;

  // Value mode (most frequent number) or highest category
  const freq: Record<number, number> = {};
  let maxFreq = 0;
  values.forEach((v) => {
    freq[v] = (freq[v] ?? 0) + 1;
    if (freq[v] > maxFreq) maxFreq = freq[v];
  });
  const modeValues = Object.entries(freq)
    .filter(([, f]) => f === maxFreq && f > 1)
    .map(([v]) => Number(v));

  const maxCatVal = Math.max(...values);
  const modalCats = items.filter((c) => c.value === maxCatVal);

  return { total, mean, median, range, sorted, modeValues, modalCats };
}

interface DataChallenge {
  id: number;
  tab: DataTab;
  promptBm: string;
  promptEn: string;
  hintBm: string;
  hintEn: string;
  options: { labelBm: string; labelEn: string; isCorrect: boolean }[];
}

function buildDataChallenge(seed: number): DataChallenge {
  const list: DataChallenge[] = [
    {
      id: 0,
      tab: 'charts',
      promptBm: 'Diberi set data: 4, 6, 8, 10, 12. Berapakah nilai MIN (purata) dan MEDIAN?',
      promptEn: 'Given the data set: 4, 6, 8, 10, 12. What are the MEAN and MEDIAN?',
      hintBm: 'Min = (4 + 6 + 8 + 10 + 12) ÷ 5 = 40 ÷ 5. Median ialah nombor di tengah susunan menaik.',
      hintEn: 'Mean = (4 + 6 + 8 + 10 + 12) ÷ 5 = 40 ÷ 5. Median is the middle number in ascending order.',
      options: shuffleLabOptions([
        { labelBm: 'Min = 8, Median = 8', labelEn: 'Mean = 8, Median = 8', isCorrect: true },
        { labelBm: 'Min = 10, Median = 8', labelEn: 'Mean = 10, Median = 8', isCorrect: false },
        { labelBm: 'Min = 8, Median = 6', labelEn: 'Mean = 8, Median = 6', isCorrect: false },
        { labelBm: 'Min = 40, Median = 12', labelEn: 'Mean = 40, Median = 12', isCorrect: false },
      ], 'data', seed),
    },
    {
      id: 1,
      tab: 'charts',
      promptBm: 'Dalam satu set data: 3, 7, 7, 9, 14. Berapakah MOD dan JULAT?',
      promptEn: 'In the data set: 3, 7, 7, 9, 14. What are the MODE and RANGE?',
      hintBm: 'Mod ialah nilai paling kerap (7). Julat = nilai maksimum − nilai minimum (14 − 3).',
      hintEn: 'Mode is the most frequent value (7). Range = maximum − minimum (14 − 3).',
      options: shuffleLabOptions([
        { labelBm: 'Mod = 7, Julat = 11', labelEn: 'Mode = 7, Range = 11', isCorrect: true },
        { labelBm: 'Mod = 14, Julat = 7', labelEn: 'Mode = 14, Range = 7', isCorrect: false },
        { labelBm: 'Mod = 7, Julat = 14', labelEn: 'Mode = 7, Range = 14', isCorrect: false },
        { labelBm: 'Mod = 8, Julat = 11', labelEn: 'Mode = 8, Range = 11', isCorrect: false },
      ], 'data', seed),
    },
    {
      id: 2,
      tab: 'probability',
      promptBm: 'Sebuah beg mengandungi 5 guli merah dan 5 guli biru. Apakah kebolehjadian mendapat guli merah?',
      promptEn: 'A bag contains 5 red marbles and 5 blue marbles. What is the likelihood of drawing a red marble?',
      hintBm: 'Bilangan merah (5) sama dengan bilangan biru (5), iaitu 5/10 = 1/2.',
      hintEn: 'Number of red (5) equals blue (5), which is 5/10 = 1/2.',
      options: shuffleLabOptions([
        { labelBm: 'Sama kemungkinan', labelEn: 'Equally likely', isCorrect: true },
        { labelBm: 'Pasti', labelEn: 'Certain', isCorrect: false },
        { labelBm: 'Kecil kemungkinan', labelEn: 'Less likely', isCorrect: false },
        { labelBm: 'Mustahil', labelEn: 'Impossible', isCorrect: false },
      ], 'data', seed),
    },
    {
      id: 3,
      tab: 'probability',
      promptBm: 'Sebuah beg hanya ada 6 guli hijau dan tiada guli kuning. Apakah kebolehjadian mendapat guli kuning?',
      promptEn: 'A bag has only 6 green marbles and zero yellow marbles. What is the likelihood of drawing a yellow marble?',
      hintBm: 'Tiada guli kuning langsung (0 daripada 6).',
      hintEn: 'There are no yellow marbles at all (0 out of 6).',
      options: shuffleLabOptions([
        { labelBm: 'Mustahil', labelEn: 'Impossible', isCorrect: true },
        { labelBm: 'Kecil kemungkinan', labelEn: 'Less likely', isCorrect: false },
        { labelBm: 'Sama kemungkinan', labelEn: 'Equally likely', isCorrect: false },
        { labelBm: 'Pasti', labelEn: 'Certain', isCorrect: false },
      ], 'data', seed),
    },
  ];
  return list[seed % list.length];
}

export function DataProbabilityLab({ lang, initialPreset }: DataProbabilityLabProps) {
  const [tab, setTab] = useState<DataTab>(() => (initialPreset === 6 ? 'probability' : 'charts'));
  const [chartKind, setChartKind] = useState<ChartKind>('bar');
  const [categories, setCategories] = useState<CategoryItem[]>(DEFAULT_CATEGORIES);

  // Probability marble bag / spinner state
  const [marbles, setMarbles] = useState<{ id: string; bm: string; en: string; count: number; color: string }[]>([
    { id: 'red', bm: 'Merah', en: 'Red', count: 4, color: '#C93338' },
    { id: 'blue', bm: 'Biru', en: 'Blue', count: 3, color: '#1D6FB8' },
    { id: 'green', bm: 'Hijau', en: 'Green', count: 2, color: '#0D8A55' },
    { id: 'yellow', bm: 'Kuning', en: 'Yellow', count: 1, color: '#C26B04' },
  ]);
  const [lastDraw, setLastDraw] = useState<string | null>(null);
  const [drawCounts, setDrawCounts] = useState<Record<string, number>>({});
  const [spinnerAngle, setSpinnerAngle] = useState(0);

  // Challenge
  const [challengeOpen, setChallengeOpen] = useState(false);
  const [seed, setSeed] = useState(0);
  const [challenge, setChallenge] = useState<DataChallenge>(() => buildDataChallenge(0));
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [showHint, setShowHint] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    if (initialPreset === 1 || initialPreset === 2) {
      setTab('charts');
      setChartKind('pictograph');
    } else if (initialPreset === 3 || initialPreset === 4) {
      setTab('charts');
      setChartKind('bar');
    } else if (initialPreset === 5) {
      setTab('charts');
      setChartKind('pie');
    } else if (initialPreset === 6) {
      setTab('probability');
    }
  }, [initialPreset]);

  const stats = computeStats(categories);
  const maxVal = Math.max(10, ...categories.map((c) => c.value));

  const updateCatVal = (id: string, delta: number) => {
    setCategories((prev) =>
      prev.map((c) => (c.id === id ? { ...c, value: Math.max(1, Math.min(20, c.value + delta)) } : c)),
    );
  };

  const toggleExtraCategory = () => {
    if (categories.length >= 6) {
      setCategories((prev) => prev.slice(0, 5));
    } else if (categories.length === 5) {
      setCategories((prev) => [...prev, EXTRA_CATEGORY]);
    } else {
      setCategories(DEFAULT_CATEGORIES);
    }
  };

  const totalMarbles = marbles.reduce((s, m) => s + m.count, 0);

  const getLikelihoodLabel = (count: number, total: number): string => {
    if (total === 0 || count === 0) return lang === 'bm' ? 'Mustahil' : 'Impossible';
    if (count === total) return lang === 'bm' ? 'Pasti' : 'Certain';
    const ratio = count / total;
    if (Math.abs(ratio - 0.5) < 1e-9) return lang === 'bm' ? 'Sama kemungkinan' : 'Equally likely';
    if (ratio < 0.5) return lang === 'bm' ? 'Kecil kemungkinan' : 'Less likely';
    return lang === 'bm' ? 'Besar kemungkinan' : 'More likely';
  };

  const drawMarble = () => {
    if (totalMarbles === 0) return;
    const rand = Math.random() * totalMarbles;
    let acc = 0;
    let chosen = marbles[0];
    for (const m of marbles) {
      acc += m.count;
      if (rand <= acc) {
        chosen = m;
        break;
      }
    }
    setLastDraw(lang === 'bm' ? chosen.bm : chosen.en);
    setDrawCounts((prev) => ({ ...prev, [chosen.id]: (prev[chosen.id] ?? 0) + 1 }));
    setSpinnerAngle((a) => a + 240 + Math.round(Math.random() * 240));
  };

  const t =
    lang === 'bm'
      ? {
          title: 'Makmal Pengurusan Data, Statistik & Kebolehjadian',
          chartsTab: 'Graf & Statistik (Min, Mod, Median, Julat)',
          probTab: 'Kebolehjadian (Beg Guli & Pemutar)',
          challengeBtn: 'Cabaran Mini',
          pictograph: 'Piktograf',
          barChart: 'Carta Palang',
          pieChart: 'Carta Pai',
          categoriesTitle: 'Laraskan Nilai Kategori (4–6)',
          addCat: '+ Tambah Kategori (6)',
          removeCat: '− Kurangkan ke 5',
          pictoKey: 'Petunjuk: 1 ikon penuh = 2 unit',
          total: 'Jumlah',
          mean: 'Min (Purata)',
          median: 'Median',
          mode: 'Mod',
          range: 'Julat',
          highestCat: 'Kekerapan Tertinggi',
          sortedLabel: 'Susunan Menaik',
          marbleBagTitle: 'Beg Guli & Roda Pemutar',
          drawBtn: 'Cabut 1 Guli / Putar',
          lastDrawn: 'Keputusan Terakhir',
          totalDraws: 'Jumlah Ujian',
          likelihoodCol: 'Kebolehjadian',
          checkAnswer: 'Semak Jawapan',
          nextPuzzle: 'Soalan Seterusnya',
          hint: 'Petunjuk',
          scoreLabel: 'Skor',
          correctMsg: 'Betul! Analisis data dan kebolehjadian anda tepat.',
          wrongMsg: 'Belum tepat. Semak formula min/median/mod/julat atau nisbah guli.',
        }
      : {
          title: 'Data Handling, Statistics & Probability Lab',
          chartsTab: 'Charts & Stats (Mean, Mode, Median, Range)',
          probTab: 'Probability (Marble Bag & Spinner)',
          challengeBtn: 'Mini Challenge',
          pictograph: 'Pictograph',
          barChart: 'Bar Chart',
          pieChart: 'Pie Chart',
          categoriesTitle: 'Adjust Category Values (4–6)',
          addCat: '+ Add Category (6)',
          removeCat: '− Reduce to 5',
          pictoKey: 'Key: 1 full icon = 2 units',
          total: 'Total',
          mean: 'Mean (Average)',
          median: 'Median',
          mode: 'Mode',
          range: 'Range',
          highestCat: 'Highest Frequency',
          sortedLabel: 'Sorted Order',
          marbleBagTitle: 'Marble Bag & Spinner',
          drawBtn: 'Draw 1 Marble / Spin',
          lastDrawn: 'Last Result',
          totalDraws: 'Total Trials',
          likelihoodCol: 'Likelihood',
          checkAnswer: 'Check Answer',
          nextPuzzle: 'Next Puzzle',
          hint: 'Hint',
          scoreLabel: 'Score',
          correctMsg: 'Correct! Your data and probability analysis is spot on.',
          wrongMsg: 'Not quite yet. Review mean/median/mode/range or the marble ratio.',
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
          onClick={() => setChallengeOpen((o) => !o)}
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

      {/* Main Tabs */}
      <div className="flex flex-wrap gap-1.5 mb-5 p-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]">
        <button
          type="button"
          onClick={() => setTab('charts')}
          aria-pressed={tab === 'charts'}
          className={`flex-1 min-w-[160px] px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold ${
            tab === 'charts'
              ? 'bg-[var(--brand-soft)] text-[var(--brand-strong)] border border-[var(--brand-primary)]'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          {t.chartsTab}
        </button>
        <button
          type="button"
          onClick={() => setTab('probability')}
          aria-pressed={tab === 'probability'}
          className={`flex-1 min-w-[160px] px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold ${
            tab === 'probability'
              ? 'bg-[var(--brand-soft)] text-[var(--brand-strong)] border border-[var(--brand-primary)]'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          {t.probTab}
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3">
            {challenge.options.map((opt, idx) => (
              <button
                key={opt.labelEn}
                type="button"
                onClick={() => {
                  setSelectedOpt(idx);
                  setFeedback('idle');
                }}
                aria-pressed={selectedOpt === idx}
                className={`py-2 px-3 rounded-lg font-bold text-xs sm:text-sm border text-left ${
                  selectedOpt === idx
                    ? 'bg-[var(--brand-soft)] text-[var(--brand-strong)] border-[var(--brand-primary)]'
                    : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-subtle)]'
                }`}
              >
                {lang === 'bm' ? opt.labelBm : opt.labelEn}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (selectedOpt === null) return;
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
                const ch = buildDataChallenge(ns);
                setSeed(ns);
                setChallenge(ch);
                setTab(ch.tab);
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

      {/* TAB 1: CHARTS & STATISTICS */}
      {tab === 'charts' && (
        <div className="space-y-4">
          {/* Category Controls */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                {t.categoriesTitle}
              </span>
              <button
                type="button"
                onClick={toggleExtraCategory}
                className="px-2.5 py-1 rounded-lg text-xs font-semibold border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
              >
                {categories.length >= 6 ? t.removeCat : t.addCat}
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 flex flex-col items-center gap-1.5"
                >
                  <div className="flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: cat.color }}
                    />
                    <span className="text-xs font-bold text-[var(--text-primary)] truncate">
                      {lang === 'bm' ? cat.labelBm : cat.labelEn}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateCatVal(cat.id, -1)}
                      aria-label={`− ${lang === 'bm' ? cat.labelBm : cat.labelEn}`}
                      className="w-7 h-7 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-xs font-bold"
                    >
                      −
                    </button>
                    <span className="w-6 text-center text-sm font-extrabold tabular-nums text-[var(--text-primary)]">
                      {cat.value}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateCatVal(cat.id, 1)}
                      aria-label={`+ ${lang === 'bm' ? cat.labelBm : cat.labelEn}`}
                      className="w-7 h-7 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-xs font-bold"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Chart Kind Switcher & Visualization */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 gap-0.5">
                {(
                  [
                    { id: 'pictograph', label: t.pictograph },
                    { id: 'bar', label: t.barChart },
                    { id: 'pie', label: t.pieChart },
                  ] as { id: ChartKind; label: string }[]
                ).map((ck) => (
                  <button
                    key={ck.id}
                    type="button"
                    onClick={() => setChartKind(ck.id)}
                    aria-pressed={chartKind === ck.id}
                    className={`px-3 py-1 rounded-md text-xs font-semibold ${
                      chartKind === ck.id
                        ? 'bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {ck.label}
                  </button>
                ))}
              </div>
              {chartKind === 'pictograph' && (
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  {t.pictoKey}
                </span>
              )}
            </div>

            {/* PICTOGRAPH */}
            {chartKind === 'pictograph' && (
              <div className="space-y-2">
                {categories.map((cat) => {
                  const fullIcons = Math.floor(cat.value / 2);
                  const hasHalf = cat.value % 2 === 1;
                  return (
                    <div
                      key={cat.id}
                      className="flex items-center gap-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-3 py-2"
                    >
                      <div className="w-24 shrink-0 text-xs sm:text-sm font-bold text-[var(--text-primary)]">
                        {lang === 'bm' ? cat.labelBm : cat.labelEn}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 flex-1">
                        {Array.from({ length: fullIcons }).map((_, i) => (
                          <svg key={i} viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
                            <circle cx={12} cy={12} r={10} fill={cat.color} />
                          </svg>
                        ))}
                        {hasHalf && (
                          <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
                            <path d="M 12 2 A 10 10 0 0 0 12 22 Z" fill={cat.color} />
                            <circle cx={12} cy={12} r={10} fill="none" stroke={cat.color} strokeWidth={1.5} />
                          </svg>
                        )}
                      </div>
                      <span className="text-xs font-bold tabular-nums text-[var(--text-secondary)]">
                        ({cat.value})
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* BAR CHART */}
            {chartKind === 'bar' && (
              <svg viewBox="0 0 500 220" className="w-full h-auto" role="img" aria-label={t.barChart}>
                {[0, 0.25, 0.5, 0.75, 1].map((frac, i) => {
                  const val = Math.round(maxVal * frac);
                  const y = 180 - frac * 145;
                  return (
                    <g key={i}>
                      <line x1={42} y1={y} x2={480} y2={y} stroke="var(--border-subtle)" strokeWidth={1} />
                      <text x={36} y={y + 4} textAnchor="end" fontSize="10" fill="var(--text-secondary)">
                        {val}
                      </text>
                    </g>
                  );
                })}
                <line x1={42} y1={35} x2={42} y2={180} stroke="var(--text-primary)" strokeWidth={1.6} />
                <line x1={42} y1={180} x2={480} y2={180} stroke="var(--text-primary)" strokeWidth={1.6} />

                {categories.map((cat, idx) => {
                  const slotW = 420 / categories.length;
                  const barW = Math.min(54, slotW * 0.62);
                  const x = 52 + idx * slotW + (slotW - barW) / 2;
                  const barH = (cat.value / maxVal) * 145;
                  const y = 180 - barH;
                  return (
                    <g key={cat.id}>
                      <rect x={x} y={y} width={barW} height={barH} rx={4} fill={cat.color} />
                      <text
                        x={x + barW / 2}
                        y={y - 6}
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight="800"
                        fill="var(--text-primary)"
                      >
                        {cat.value}
                      </text>
                      <text
                        x={x + barW / 2}
                        y={198}
                        textAnchor="middle"
                        fontSize="10.5"
                        fontWeight="700"
                        fill="var(--text-secondary)"
                      >
                        {lang === 'bm' ? cat.labelBm : cat.labelEn}
                      </text>
                    </g>
                  );
                })}
              </svg>
            )}

            {/* PIE CHART */}
            {chartKind === 'pie' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <svg viewBox="0 0 220 220" className="w-48 h-auto mx-auto" role="img" aria-label={t.pieChart}>
                  {(() => {
                    let currentAngle = 0;
                    return categories.map((cat) => {
                      const sweep = stats.total > 0 ? (cat.value / stats.total) * 360 : 0;
                      const d = describeSector(110, 110, 90, currentAngle, currentAngle + sweep);
                      currentAngle += sweep;
                      return (
                        <path
                          key={cat.id}
                          d={d}
                          fill={cat.color}
                          stroke="var(--bg-surface)"
                          strokeWidth={2}
                        />
                      );
                    });
                  })()}
                </svg>
                <div className="space-y-1.5">
                  {categories.map((cat) => {
                    const pct = stats.total > 0 ? ((cat.value / stats.total) * 100).toFixed(1) : '0.0';
                    return (
                      <div
                        key={cat.id}
                        className="flex items-center justify-between text-xs sm:text-sm rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-3 py-1.5"
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: cat.color }} />
                          <span className="font-semibold text-[var(--text-primary)]">
                            {lang === 'bm' ? cat.labelBm : cat.labelEn}
                          </span>
                        </div>
                        <span className="font-bold tabular-nums text-[var(--text-secondary)]">
                          {cat.value} ({pct}%)
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Live Statistics Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3">
              <div className="text-xs font-semibold text-[var(--text-secondary)]">{t.total}</div>
              <div className="text-xl font-display font-extrabold tabular-nums text-[var(--text-primary)]">
                {stats.total}
              </div>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3">
              <div className="text-xs font-semibold text-[var(--text-secondary)]">{t.mean}</div>
              <div className="text-xl font-display font-extrabold tabular-nums text-[var(--brand-strong)]">
                {Number(stats.mean.toFixed(2))}
              </div>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3">
              <div className="text-xs font-semibold text-[var(--text-secondary)]">{t.median}</div>
              <div className="text-xl font-display font-extrabold tabular-nums text-[var(--accent-amber)]">
                {stats.median}
              </div>
              <div className="text-[10px] tabular-nums text-[var(--text-secondary)] truncate">
                [{stats.sorted.join(', ')}]
              </div>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3">
              <div className="text-xs font-semibold text-[var(--text-secondary)]">{t.mode}</div>
              <div className="text-sm sm:text-base font-display font-extrabold tabular-nums text-[var(--text-primary)] mt-0.5">
                {stats.modeValues.length > 0
                  ? stats.modeValues.join(', ')
                  : stats.modalCats.map((c) => (lang === 'bm' ? c.labelBm : c.labelEn)).join(', ')}
              </div>
            </div>
            <div className="col-span-2 sm:col-span-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3">
              <div className="text-xs font-semibold text-[var(--text-secondary)]">{t.range}</div>
              <div className="text-xl font-display font-extrabold tabular-nums text-[var(--text-primary)]">
                {stats.range}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PROBABILITY */}
      {tab === 'probability' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            {/* Visual Spinner + Marble Bag SVG */}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 flex flex-col items-center">
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
                {t.marbleBagTitle}
              </div>
              <svg viewBox="0 0 240 220" className="w-52 h-auto" role="img" aria-label={t.marbleBagTitle}>
                <g
                  style={{
                    transform: `rotate(${spinnerAngle}deg)`,
                    transformOrigin: '120px 110px',
                    transition: 'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                >
                  {totalMarbles === 0 ? (
                    <circle cx={120} cy={110} r={84} fill="var(--bg-surface)" stroke="var(--border-subtle)" strokeWidth={2} />
                  ) : (
                    (() => {
                      let cur = 0;
                      return marbles
                        .filter((m) => m.count > 0)
                        .map((m) => {
                          const sweep = (m.count / totalMarbles) * 360;
                          if (sweep >= 359.9) {
                            return <circle key={m.id} cx={120} cy={110} r={84} fill={m.color} />;
                          }
                          const d = describeSector(120, 110, 84, cur, cur + sweep);
                          cur += sweep;
                          return (
                            <path
                              key={m.id}
                              d={d}
                              fill={m.color}
                              stroke="var(--bg-surface)"
                              strokeWidth={2}
                            />
                          );
                        });
                    })()
                  )}
                </g>
                {/* Top Pointer */}
                <polygon points="120,34 111,14 129,14" fill="var(--text-primary)" />
                <circle cx={120} cy={110} r={10} fill="var(--bg-surface)" stroke="var(--text-primary)" strokeWidth={3} />
              </svg>

              <button
                type="button"
                onClick={drawMarble}
                disabled={totalMarbles === 0}
                className="mt-3 px-4 py-2 rounded-xl text-sm font-bold bg-[#086840] text-white dark:bg-[#2DD48F] dark:text-[#0B1612] hover:opacity-90 disabled:opacity-40"
              >
                {t.drawBtn}
              </button>

              {lastDraw && (
                <p className="mt-2 text-xs sm:text-sm font-bold text-[var(--text-primary)]" aria-live="polite">
                  {t.lastDrawn}: <span className="text-[var(--brand-strong)]">{lastDraw}</span>
                </p>
              )}
            </div>

            {/* Marble Count Adjusters & Likelihood Table */}
            <div className="space-y-2.5">
              {marbles.map((m) => (
                <div
                  key={m.id}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 flex flex-wrap items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-4 rounded-full" style={{ backgroundColor: m.color }} />
                    <span className="text-sm font-bold text-[var(--text-primary)]">
                      {lang === 'bm' ? m.bm : m.en}
                    </span>
                    <span className="text-xs text-[var(--text-secondary)] tabular-nums">
                      ({drawCounts[m.id] ?? 0} {t.totalDraws.toLowerCase()})
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setMarbles((prev) =>
                          prev.map((x) => (x.id === m.id ? { ...x, count: Math.max(0, x.count - 1) } : x)),
                        )
                      }
                      aria-label={`− ${lang === 'bm' ? m.bm : m.en}`}
                      className="w-7 h-7 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-bold"
                    >
                      −
                    </button>
                    <span className="w-5 text-center text-sm font-extrabold tabular-nums">{m.count}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setMarbles((prev) =>
                          prev.map((x) => (x.id === m.id ? { ...x, count: Math.min(10, x.count + 1) } : x)),
                        )
                      }
                      aria-label={`+ ${lang === 'bm' ? m.bm : m.en}`}
                      className="w-7 h-7 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-bold"
                    >
                      +
                    </button>
                  </div>

                  <div className="w-full flex items-center justify-between pt-1 border-t border-[var(--border-subtle)] text-xs">
                    <span className="font-semibold text-[var(--text-secondary)]">
                      {t.likelihoodCol}:{' '}
                      <strong className="text-[var(--text-primary)]">
                        {getLikelihoodLabel(m.count, totalMarbles)}
                      </strong>
                    </span>
                    <span className="font-bold tabular-nums text-[var(--brand-strong)]">
                      {totalMarbles > 0 ? (
                        <>
                          <MathExpr expr={`frac(${m.count},${totalMarbles})`} size="sm" /> (
                          {Math.round((m.count / totalMarbles) * 100)}%)
                        </>
                      ) : (
                        '0'
                      )}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
