import { useEffect, useId, useState } from 'react';
import { shuffleValueOptions } from '../../utils/answerShuffle';
import { CheckCircle2, Eye, EyeOff, HelpCircle, RotateCcw, Sparkles, Trophy, XCircle } from 'lucide-react';
import { useOptionalApp } from '../../context/AppContext';
import type { Lang } from '../../types/math';

export interface RinggitLabProps {
  lang: Lang;
  initialPreset?: number;
}

type RinggitMode = 'count' | 'change' | 'discount';

interface DenomItem {
  id: string;
  cents: number;
  kind: 'note' | 'coin';
  label: string;
  bg: string;
  accent: string;
  textColor: string;
}

const DENOMINATIONS: DenomItem[] = [
  { id: 'rm100', cents: 10000, kind: 'note', label: 'RM100', bg: '#7B3F8D', accent: '#5E2C6E', textColor: '#FFFFFF' },
  { id: 'rm50', cents: 5000, kind: 'note', label: 'RM50', bg: '#0A7A85', accent: '#065A63', textColor: '#FFFFFF' },
  { id: 'rm20', cents: 2000, kind: 'note', label: 'RM20', bg: '#C75B08', accent: '#9B4504', textColor: '#FFFFFF' },
  { id: 'rm10', cents: 1000, kind: 'note', label: 'RM10', bg: '#C93338', accent: '#992226', textColor: '#FFFFFF' },
  { id: 'rm5', cents: 500, kind: 'note', label: 'RM5', bg: '#167D42', accent: '#0F5C30', textColor: '#FFFFFF' },
  { id: 'rm1', cents: 100, kind: 'note', label: 'RM1', bg: '#1D6FB8', accent: '#135087', textColor: '#FFFFFF' },
  { id: '50sen', cents: 50, kind: 'coin', label: '50 sen', bg: '#F4CE5C', accent: '#C6991F', textColor: '#1F1A09' },
  { id: '20sen', cents: 20, kind: 'coin', label: '20 sen', bg: '#F4CE5C', accent: '#C6991F', textColor: '#1F1A09' },
  { id: '10sen', cents: 10, kind: 'coin', label: '10 sen', bg: '#DDE3EA', accent: '#8E99A8', textColor: '#18222D' },
  { id: '5sen', cents: 5, kind: 'coin', label: '5 sen', bg: '#DDE3EA', accent: '#8E99A8', textColor: '#18222D' },
];

function formatRM(cents: number): string {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(Math.round(cents));
  const rm = Math.floor(abs / 100);
  const sen = abs % 100;
  return `${sign}RM ${rm}.${String(sen).padStart(2, '0')}`;
}

function greedyBreakdown(cents: number): { label: string; count: number }[] {
  let rem = Math.max(0, Math.round(cents));
  const result: { label: string; count: number }[] = [];
  for (const d of DENOMINATIONS) {
    if (rem >= d.cents) {
      const count = Math.floor(rem / d.cents);
      result.push({ label: d.label, count });
      rem %= d.cents;
    }
  }
  return result;
}

interface RinggitChallenge {
  id: number;
  kind: 'pay-exact' | 'mc';
  targetCents: number;
  promptBm: string;
  promptEn: string;
  hintBm: string;
  hintEn: string;
  options?: { label: string; valueCents: number }[];
}

function buildRinggitChallenge(seed: number): RinggitChallenge {
  const idx = seed % 4;
  if (idx === 0 || idx === 2) {
    const targets = [1875, 6340, 2785, 915];
    const target = targets[seed % targets.length];
    return {
      id: seed,
      kind: 'pay-exact',
      targetCents: target,
      promptBm: `Klik wang kertas dan syiling untuk membentuk jumlah tepat ${formatRM(target)}.`,
      promptEn: `Click banknotes and coins to make the exact amount ${formatRM(target)}.`,
      hintBm: 'Mulakan dengan wang kertas terbesar yang tidak melebihi jumlah sasaran, kemudian tambah syiling.',
      hintEn: 'Start with the largest banknote that does not exceed the target, then add coins.',
    };
  }
  if (idx === 1) {
    // Change puzzle
    return {
      id: seed,
      kind: 'mc',
      targetCents: 1760,
      promptBm: 'Aina membeli beg sekolah berharga RM 32.40 dan membayar dengan sekeping RM50. Berapakah baki wangnya?',
      promptEn: 'Aina buys a school bag costing RM 32.40 and pays with a RM50 note. How much is her change?',
      hintBm: 'RM 50.00 − RM 32.40 = RM 17.60.',
      hintEn: 'RM 50.00 − RM 32.40 = RM 17.60.',
      options: shuffleValueOptions([
        { label: 'RM 17.60', valueCents: 1760 },
        { label: 'RM 18.60', valueCents: 1860 },
        { label: 'RM 17.40', valueCents: 1740 },
        { label: 'RM 22.40', valueCents: 2240 },
      ], (o) => o.valueCents === 1760, 'ringgit', seed),
    };
  }
  // Discount puzzle
  return {
    id: seed,
    kind: 'mc',
    targetCents: 6400,
    promptBm: 'Harga asal sepasang kasut ialah RM 80. Diskaun sebanyak 20% diberikan. Berapakah harga selepas diskaun?',
    promptEn: 'The original price of a pair of shoes is RM 80. A 20% discount is given. What is the discounted price?',
    hintBm: '20% daripada RM 80 ialah RM 16. Tolakkan RM 80 − RM 16.',
    hintEn: '20% of RM 80 is RM 16. Subtract RM 80 − RM 16.',
    options: shuffleValueOptions([
      { label: 'RM 64.00', valueCents: 6400 },
      { label: 'RM 60.00', valueCents: 6000 },
      { label: 'RM 16.00', valueCents: 1600 },
      { label: 'RM 72.00', valueCents: 7200 },
    ], (o) => o.valueCents === 6400, 'ringgit', seed),
  };
}

export function RinggitLab({ lang, initialPreset }: RinggitLabProps) {
  const optionalApp = useOptionalApp();
  const [mode, setMode] = useState<RinggitMode>(() =>
    initialPreset === 6 ? 'discount' : initialPreset && initialPreset >= 3 ? 'change' : 'count',
  );
  const [counts, setCounts] = useState<Record<string, number>>(() => ({
    rm10: 1,
    rm5: 1,
    '50sen': 1,
    '20sen': 1,
  }));

  // Change calculator state (in cents) — Challenge-First!
  const [itemPriceRm, setItemPriceRm] = useState('13.65');
  const [changeGuessRm, setChangeGuessRm] = useState('');
  const [changeCheckFeedback, setChangeCheckFeedback] = useState<{
    status: 'idle' | 'correct' | 'wrong' | 'short';
    message: string;
  }>({ status: 'idle', message: '' });
  const [showChangeCalculator, setShowChangeCalculator] = useState(false);

  // Discount / Profit state
  const [origPrice, setOrigPrice] = useState(80);
  const [discountPct, setDiscountPct] = useState(20);
  const [costPrice, setCostPrice] = useState(45);
  const [sellPrice, setSellPrice] = useState(60);

  // Mini challenge
  const [challengeOpen, setChallengeOpen] = useState(false);
  const [seed, setSeed] = useState(0);
  const [challenge, setChallenge] = useState<RinggitChallenge>(() => buildRinggitChallenge(0));
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [showHint, setShowHint] = useState(false);
  const [score, setScore] = useState(0);

  const priceId = useId();
  const changeGuessId = useId();
  const origId = useId();
  const discId = useId();
  const costId = useId();
  const sellId = useId();

  useEffect(() => {
    if (initialPreset === 1) {
      setMode('count');
      setCounts({ rm5: 1, rm1: 2, '50sen': 1, '10sen': 2 });
    } else if (initialPreset === 2) {
      setMode('count');
      setCounts({ rm50: 1, rm20: 1, rm5: 1, '50sen': 1 });
    } else if (initialPreset === 3 || initialPreset === 4 || initialPreset === 5) {
      setMode('change');
      setCounts({ rm50: 1 });
      setItemPriceRm('32.40');
      setChangeGuessRm('');
      setChangeCheckFeedback({ status: 'idle', message: '' });
      setShowChangeCalculator(false);
    } else if (initialPreset === 6) {
      setMode('discount');
    }
  }, [initialPreset]);

  const totalCents = DENOMINATIONS.reduce((sum, d) => sum + (counts[d.id] ?? 0) * d.cents, 0);
  const parsedItemRm = Number(itemPriceRm);
  const itemCents = Number.isFinite(parsedItemRm) ? Math.max(0, Math.round(parsedItemRm * 100)) : 0;
  const changeCents = totalCents - itemCents;

  const resetChangeAttempt = () => {
    setChangeCheckFeedback({ status: 'idle', message: '' });
  };

  const addDenom = (id: string) => {
    setCounts((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
    setFeedback('idle');
    resetChangeAttempt();
  };

  const removeDenom = (id: string) => {
    setCounts((prev) => {
      const next = (prev[id] ?? 0) - 1;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: next };
    });
    setFeedback('idle');
    resetChangeAttempt();
  };

  const clearWallet = () => {
    setCounts({});
    setFeedback('idle');
    resetChangeAttempt();
  };

  const safeOrig = Number.isFinite(origPrice) ? Math.max(0, origPrice) : 0;
  const safeDiscPct = Number.isFinite(discountPct) ? Math.max(0, Math.min(100, discountPct)) : 0;
  const safeCost = Number.isFinite(costPrice) ? Math.max(0, costPrice) : 0;
  const safeSell = Number.isFinite(sellPrice) ? Math.max(0, sellPrice) : 0;

  const discountAmt = (safeOrig * safeDiscPct) / 100;
  const finalDiscounted = safeOrig - discountAmt;
  const profitDiff = safeSell - safeCost;
  const profitPct = safeCost > 0 ? (Math.abs(profitDiff) / safeCost) * 100 : 0;

  const verifyChangeGuess = () => {
    if (changeCents < 0) {
      setChangeCheckFeedback({
        status: 'short',
        message:
          lang === 'bm'
            ? `Bayaran kurang ${formatRM(Math.abs(changeCents))}. Tambah wang di dompet dahulu.`
            : `Payment is short by ${formatRM(Math.abs(changeCents))}. Add more money to your wallet first.`,
      });
      return;
    }

    const parsedGuess = Number(changeGuessRm);
    if (changeGuessRm.trim() === '' || !Number.isFinite(parsedGuess) || parsedGuess < 0) {
      setChangeCheckFeedback({
        status: 'wrong',
        message:
          lang === 'bm'
            ? 'Sila masukkan nilai baki yang sah (contoh: 17.60).'
            : 'Please enter a valid change amount (e.g. 17.60).',
      });
      return;
    }

    const guessCents = Math.round(parsedGuess * 100);
    const diff = guessCents - changeCents;
    const isExact = diff === 0;

    optionalApp?.recordSkillAttempt({
      skillId: 'money_change',
      questionId: `ringgit-change-${totalCents}-${itemCents}`,
      correct: isExact,
      hintLevel: showChangeCalculator ? 1 : 0,
      usedVisualStrategy: true,
      errorType: isExact ? undefined : 'careless_calc',
    });

    if (isExact) {
      setShowChangeCalculator(true);
      setChangeCheckFeedback({
        status: 'correct',
        message:
          lang === 'bm'
            ? `Tepat sekali! Baki wang ialah ${formatRM(changeCents)}.`
            : `Spot on! The change due is ${formatRM(changeCents)}.`,
      });
      return;
    }

    const absDiff = Math.abs(diff);
    const hasSenError = absDiff % 100 !== 0;
    const msg =
      diff > 0
        ? lang === 'bm'
          ? `Terlebih ${formatRM(absDiff)} — cuba semak ${hasSenError ? 'nilai sen' : 'kiraan ringgit'}!`
          : `Over by ${formatRM(absDiff)} — check your ${hasSenError ? 'sen' : 'ringgit'} calculation!`
        : lang === 'bm'
          ? `Kurang ${formatRM(absDiff)} — cuba semak ${hasSenError ? 'nilai sen' : 'kiraan ringgit'}!`
          : `Short by ${formatRM(absDiff)} — check your ${hasSenError ? 'sen' : 'ringgit'} calculation!`;

    setChangeCheckFeedback({ status: 'wrong', message: msg });
  };

  const verifyChallenge = () => {
    if (challenge.kind === 'pay-exact') {
      const ok = totalCents === challenge.targetCents;
      setFeedback(ok ? 'correct' : 'wrong');
      if (ok) setScore((s) => s + 1);
      optionalApp?.recordSkillAttempt({
        skillId: 'money_change',
        questionId: `ringgit-pay-${challenge.targetCents}`,
        correct: ok,
        hintLevel: showHint ? 1 : 0,
        usedVisualStrategy: true,
        errorType: ok ? undefined : 'careless_calc',
      });
    } else {
      if (selectedOpt === null) return;
      const ok = selectedOpt === challenge.targetCents;
      setFeedback(ok ? 'correct' : 'wrong');
      if (ok) setScore((s) => s + 1);
      optionalApp?.recordSkillAttempt({
        skillId: 'money_change',
        questionId: `ringgit-mc-${challenge.id}-${challenge.targetCents}`,
        correct: ok,
        hintLevel: showHint ? 1 : 0,
        isWordProblem: true,
        errorType: ok ? undefined : 'careless_calc',
      });
    }
  };

  const nextChallenge = () => {
    const ns = seed + 1;
    const ch = buildRinggitChallenge(ns);
    setSeed(ns);
    setChallenge(ch);
    setSelectedOpt(null);
    setFeedback('idle');
    setShowHint(false);
    if (ch.kind === 'pay-exact') {
      setCounts({});
      setMode('count');
    }
  };

  const t =
    lang === 'bm'
      ? {
          title: 'Makmal Wang Malaysia (RM & Sen)',
          countTab: 'Kira Wang',
          changeTab: 'Kalkulator Baki',
          discountTab: 'Diskaun & Untung',
          challengeBtn: 'Cabaran Mini',
          banknotesTitle: 'Wang Kertas (Klik untuk tambah)',
          coinsTitle: 'Syiling Sen (Klik untuk tambah)',
          trayTitle: 'Dompet / Bayaran Anda',
          totalLabel: 'Jumlah Wang',
          clear: 'Kosongkan',
          emptyTray: 'Belum ada wang dipilih. Klik wang kertas atau syiling di atas.',
          itemPriceLabel: 'Harga Barang (RM)',
          changeDue: 'Baki Wang',
          shortBy: 'Kurang Sebanyak',
          changeBreakdown: 'Pecahan Baki Optimum',
          discountTitle: 'Kalkulator Diskaun',
          origPrice: 'Harga Asal (RM)',
          discountPct: 'Diskaun (%)',
          discountAmt: 'Nilai Diskaun',
          afterDiscount: 'Harga Selepas Diskaun',
          profitTitle: 'Untung & Rugi (Tahun 6)',
          costPrice: 'Harga Kos (RM)',
          sellPrice: 'Harga Jual (RM)',
          profit: 'Untung',
          loss: 'Rugi',
          breakEven: 'Pulang Modal',
          checkAnswer: 'Semak Jawapan',
          nextPuzzle: 'Soalan Seterusnya',
          hint: 'Petunjuk',
          scoreLabel: 'Skor',
          correctMsg: 'Tepat sekali! Pengurusan wang anda cemerlang.',
          wrongMsg: 'Belum tepat. Semak semula jumlah RM dan sen anda!',
        }
      : {
          title: 'Malaysian Ringgit (RM & Sen) Lab',
          countTab: 'Count Money',
          changeTab: 'Change Calculator',
          discountTab: 'Discount & Profit',
          challengeBtn: 'Mini Challenge',
          banknotesTitle: 'Banknotes (Click to add)',
          coinsTitle: 'Sen Coins (Click to add)',
          trayTitle: 'Your Wallet / Payment Tray',
          totalLabel: 'Total Amount',
          clear: 'Clear',
          emptyTray: 'No money selected yet. Click banknotes or coins above.',
          itemPriceLabel: 'Item Price (RM)',
          changeDue: 'Change Due',
          shortBy: 'Short By',
          changeBreakdown: 'Optimal Change Breakdown',
          discountTitle: 'Discount Calculator',
          origPrice: 'Original Price (RM)',
          discountPct: 'Discount (%)',
          discountAmt: 'Discount Amount',
          afterDiscount: 'Price After Discount',
          profitTitle: 'Profit & Loss (Year 6)',
          costPrice: 'Cost Price (RM)',
          sellPrice: 'Selling Price (RM)',
          profit: 'Profit',
          loss: 'Loss',
          breakEven: 'Break Even',
          checkAnswer: 'Check Answer',
          nextPuzzle: 'Next Puzzle',
          hint: 'Hint',
          scoreLabel: 'Score',
          correctMsg: 'Spot on! Your money calculation is accurate.',
          wrongMsg: 'Not quite yet. Double-check your RM and sen total!',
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
            if (next && challenge.kind === 'pay-exact') {
              setCounts({});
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
        {(
          [
            { id: 'count', label: t.countTab },
            { id: 'change', label: t.changeTab },
            { id: 'discount', label: t.discountTab },
          ] as { id: RinggitMode; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setMode(tab.id)}
            aria-pressed={mode === tab.id}
            className={`flex-1 min-w-[110px] px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
              mode === tab.id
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

          {challenge.kind === 'mc' && challenge.options && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
              {challenge.options.map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => {
                    setSelectedOpt(opt.valueCents);
                    setFeedback('idle');
                  }}
                  aria-pressed={selectedOpt === opt.valueCents}
                  className={`py-2 px-3 rounded-lg font-bold tabular-nums text-sm border ${
                    selectedOpt === opt.valueCents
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
              onClick={nextChallenge}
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

      {/* Banknotes & Coins Palette (Count and Change modes) */}
      {(mode === 'count' || mode === 'change') && (
        <div className="space-y-4">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2.5">
              {t.banknotesTitle}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {DENOMINATIONS.filter((d) => d.kind === 'note').map((note) => (
                <button
                  key={note.id}
                  type="button"
                  onClick={() => addDenom(note.id)}
                  aria-label={`+ ${note.label}`}
                  className="group rounded-xl p-1 bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--brand-primary)] transition-transform active:scale-95"
                >
                  <svg viewBox="0 0 140 72" className="w-full h-auto block" aria-hidden="true">
                    <rect x={2} y={2} width={136} height={68} rx={8} fill={note.bg} />
                    <rect
                      x={7}
                      y={7}
                      width={126}
                      height={58}
                      rx={5}
                      fill="none"
                      stroke="#FFFFFF"
                      strokeOpacity={0.45}
                      strokeWidth={1.2}
                    />
                    <circle cx={106} cy={36} r={18} fill={note.accent} fillOpacity={0.75} />
                    <text x={15} y={24} fontSize="10" fontWeight="700" fill={note.textColor} opacity={0.9}>
                      BNM
                    </text>
                    <text x={15} y={50} fontSize="20" fontWeight="800" fill={note.textColor}>
                      {note.label}
                    </text>
                    <text x={106} y={40} textAnchor="middle" fontSize="11" fontWeight="700" fill={note.textColor}>
                      +1
                    </text>
                  </svg>
                </button>
              ))}
            </div>

            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mt-4 mb-2.5">
              {t.coinsTitle}
            </div>
            <div className="flex flex-wrap gap-3">
              {DENOMINATIONS.filter((d) => d.kind === 'coin').map((coin) => {
                const sizeClass =
                  coin.cents === 50
                    ? 'w-16 h-16'
                    : coin.cents === 20
                      ? 'w-14 h-14'
                      : coin.cents === 10
                        ? 'w-12 h-12'
                        : 'w-11 h-11';
                return (
                  <button
                    key={coin.id}
                    type="button"
                    onClick={() => addDenom(coin.id)}
                    aria-label={`+ ${coin.label}`}
                    className="inline-flex flex-col items-center gap-1 p-1.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--brand-primary)] active:scale-95 transition-transform"
                  >
                    <svg viewBox="0 0 60 60" className={sizeClass} aria-hidden="true">
                      <circle
                        cx={30}
                        cy={30}
                        r={27}
                        fill={coin.bg}
                        stroke={coin.accent}
                        strokeWidth={3}
                      />
                      <circle
                        cx={30}
                        cy={30}
                        r={21}
                        fill="none"
                        stroke={coin.accent}
                        strokeWidth={1}
                        strokeDasharray="3 2"
                      />
                      <text
                        x={30}
                        y={28}
                        textAnchor="middle"
                        fontSize="14"
                        fontWeight="800"
                        fill={coin.textColor}
                      >
                        {coin.cents}
                      </text>
                      <text
                        x={30}
                        y={41}
                        textAnchor="middle"
                        fontSize="9"
                        fontWeight="700"
                        fill={coin.textColor}
                      >
                        sen
                      </text>
                    </svg>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Wallet / Tray + Live Total */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  {t.trayTitle}
                </span>
                <button
                  type="button"
                  onClick={clearWallet}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  {t.clear}
                </button>
              </div>

              {totalCents === 0 ? (
                <p className="text-sm text-[var(--text-secondary)] py-4">{t.emptyTray}</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {DENOMINATIONS.filter((d) => (counts[d.id] ?? 0) > 0).map((d) => {
                    const qty = counts[d.id] ?? 0;
                    return (
                      <div
                        key={d.id}
                        className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5"
                      >
                        <span
                          className="px-2 py-0.5 rounded-md text-xs font-extrabold tabular-nums"
                          style={{ backgroundColor: d.bg, color: d.textColor }}
                        >
                          {d.label}
                        </span>
                        <span className="text-sm font-bold tabular-nums text-[var(--text-primary)]">
                          × {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeDenom(d.id)}
                          aria-label={`− ${d.label}`}
                          className="w-6 h-6 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-xs font-bold text-[var(--danger)] hover:bg-[var(--danger-soft)]"
                        >
                          −
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 flex flex-col justify-center">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                {t.totalLabel}
              </span>
              <div className="mt-1 text-3xl font-display font-extrabold tabular-nums text-[var(--brand-strong)]">
                {formatRM(totalCents)}
              </div>
            </div>
          </div>

          {/* Change Calculator Extension — Challenge-First ("Cuba Kira Baki") */}
          {mode === 'change' && (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <label htmlFor={priceId} className="text-sm font-semibold text-[var(--text-primary)]">
                    {t.itemPriceLabel}:
                  </label>
                  <input
                    id={priceId}
                    type="number"
                    min={0}
                    step={0.05}
                    value={itemPriceRm}
                    onChange={(e) => {
                      setItemPriceRm(e.target.value);
                      setChangeGuessRm('');
                      setChangeCheckFeedback({ status: 'idle', message: '' });
                      setShowChangeCalculator(false);
                    }}
                    className="w-28 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-sm font-bold tabular-nums text-[var(--text-primary)]"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {['4.50', '13.65', '32.40', '68.95'].map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => {
                        setItemPriceRm(p);
                        setChangeGuessRm('');
                        setChangeCheckFeedback({ status: 'idle', message: '' });
                        setShowChangeCalculator(false);
                      }}
                      className="min-h-[44px] px-2.5 py-1 rounded-lg text-xs font-semibold border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] tabular-nums"
                    >
                      RM {p}
                    </button>
                  ))}
                </div>
              </div>

              {/* Student Attempt Workspace */}
              <div className="rounded-xl border border-[var(--brand-primary)] bg-[var(--bg-surface)] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-display text-sm font-bold text-[var(--brand-strong)]">
                    {lang === 'bm' ? 'Cuba Kira Baki' : 'Try Calculating the Change'}
                  </span>
                  <span className="text-xs font-semibold text-[var(--text-secondary)] tabular-nums">
                    {formatRM(totalCents)} − {formatRM(itemCents)} = ?
                  </span>
                </div>

                <div className="flex flex-wrap items-end gap-2.5">
                  <div className="flex items-center gap-2">
                    <label
                      htmlFor={changeGuessId}
                      className="text-xs sm:text-sm font-semibold text-[var(--text-primary)]"
                    >
                      {lang === 'bm' ? 'Baki yang kamu kira: RM' : 'Your calculated change: RM'}
                    </label>
                    <input
                      id={changeGuessId}
                      type="number"
                      min={0}
                      step={0.05}
                      value={changeGuessRm}
                      placeholder="0.00"
                      onChange={(e) => {
                        setChangeGuessRm(e.target.value);
                        if (changeCheckFeedback.status !== 'idle') {
                          setChangeCheckFeedback({ status: 'idle', message: '' });
                        }
                      }}
                      className="w-28 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2 text-sm font-bold tabular-nums text-[var(--text-primary)]"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={verifyChangeGuess}
                    className="min-h-[44px] rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-xs sm:text-sm font-bold text-[var(--bg-canvas)] hover:bg-[var(--brand-strong)] transition-colors"
                  >
                    {lang === 'bm' ? 'Semak Baki Saya' : 'Check My Change'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowChangeCalculator((prev) => !prev)}
                    aria-expanded={showChangeCalculator}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
                  >
                    {showChangeCalculator ? (
                      <EyeOff className="h-4 w-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
                    )}
                    {showChangeCalculator
                      ? lang === 'bm'
                        ? 'Sembunyi Jawapan'
                        : 'Hide Calculator Mode'
                      : lang === 'bm'
                        ? 'Tunjuk Jawapan & Pecahan Optimum'
                        : 'Show Calculator Mode'}
                  </button>
                </div>

                {/* Live Change Check Feedback */}
                {changeCheckFeedback.status !== 'idle' && (
                  <div
                    aria-live="polite"
                    className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs sm:text-sm font-semibold ${
                      changeCheckFeedback.status === 'correct'
                        ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                        : 'border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)]'
                    }`}
                  >
                    {changeCheckFeedback.status === 'correct' ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    )}
                    <span>{changeCheckFeedback.message}</span>
                  </div>
                )}
              </div>

              {/* Exact Answer & Optimal Greedy Breakdown (revealed only after correct attempt or explicit opt-in) */}
              {showChangeCalculator && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div
                    className={`rounded-xl border p-3 ${
                      changeCents >= 0
                        ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]'
                        : 'border-[var(--danger)] bg-[var(--danger-soft)]'
                    }`}
                  >
                    <div className="text-xs font-semibold text-[var(--text-secondary)]">
                      {changeCents >= 0 ? t.changeDue : t.shortBy}
                    </div>
                    <div
                      className={`text-2xl font-display font-extrabold tabular-nums mt-0.5 ${
                        changeCents >= 0 ? 'text-[var(--brand-strong)]' : 'text-[var(--danger)]'
                      }`}
                    >
                      {formatRM(Math.abs(changeCents))}
                    </div>
                  </div>

                  {changeCents > 0 && (
                    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                      <div className="text-xs font-semibold text-[var(--text-secondary)] mb-1">
                        {t.changeBreakdown}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {greedyBreakdown(changeCents).map((b) => (
                          <span
                            key={b.label}
                            className="px-2 py-0.5 rounded-md text-xs font-bold tabular-nums bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
                          >
                            {b.count} × {b.label}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Discount & Profit Mode */}
      {mode === 'discount' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Discount Card */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-3">
            <h4 className="font-display text-base font-bold text-[var(--text-primary)]">
              {t.discountTitle}
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor={origId} className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                  {t.origPrice}
                </label>
                <input
                  id={origId}
                  type="number"
                  min={1}
                  max={10000}
                  value={origPrice}
                  onChange={(e) => setOrigPrice(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-sm font-bold tabular-nums text-[var(--text-primary)]"
                />
              </div>
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <label htmlFor={discId} className="text-xs font-semibold text-[var(--text-secondary)]">
                    {t.discountPct}: {discountPct}%
                  </label>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setDiscountPct((v) => Math.max(5, v - 5))}
                      aria-label={`${t.discountPct} -5%`}
                      className="min-h-[44px] min-w-[44px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-bold text-[var(--text-primary)]"
                    >
                      −
                    </button>
                    <button
                      type="button"
                      onClick={() => setDiscountPct((v) => Math.min(70, v + 5))}
                      aria-label={`${t.discountPct} +5%`}
                      className="min-h-[44px] min-w-[44px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-bold text-[var(--text-primary)]"
                    >
                      +
                    </button>
                  </div>
                </div>
                <input
                  id={discId}
                  type="range"
                  min={5}
                  max={70}
                  step={5}
                  value={discountPct}
                  onChange={(e) => setDiscountPct(Number(e.target.value))}
                  className="w-full min-h-[44px] cursor-pointer accent-[var(--brand-primary)]"
                />
              </div>
            </div>

            {/* Visual discount bar */}
            <div className="w-full h-5 rounded-full overflow-hidden flex border border-[var(--border-subtle)]">
              <div
                style={{ width: `${100 - discountPct}%` }}
                className="bg-[var(--brand-primary)] h-full transition-[width]"
              />
              <div
                style={{ width: `${discountPct}%` }}
                className="bg-[var(--accent-amber)] h-full transition-[width]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2.5">
                <div className="text-xs text-[var(--text-secondary)]">{t.discountAmt}</div>
                <div className="font-bold tabular-nums text-[var(--accent-amber)]">
                  RM {discountAmt.toFixed(2)}
                </div>
              </div>
              <div className="rounded-lg bg-[var(--brand-soft)] border border-[var(--brand-primary)] p-2.5">
                <div className="text-xs text-[var(--text-secondary)]">{t.afterDiscount}</div>
                <div className="font-extrabold tabular-nums text-[var(--brand-strong)]">
                  RM {finalDiscounted.toFixed(2)}
                </div>
              </div>
            </div>
          </div>

          {/* Profit / Loss Card */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-3">
            <h4 className="font-display text-base font-bold text-[var(--text-primary)]">
              {t.profitTitle}
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor={costId} className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                  {t.costPrice}
                </label>
                <input
                  id={costId}
                  type="number"
                  min={1}
                  max={10000}
                  value={costPrice}
                  onChange={(e) => setCostPrice(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-sm font-bold tabular-nums text-[var(--text-primary)]"
                />
              </div>
              <div>
                <label htmlFor={sellId} className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                  {t.sellPrice}
                </label>
                <input
                  id={sellId}
                  type="number"
                  min={0}
                  max={10000}
                  value={sellPrice}
                  onChange={(e) => setSellPrice(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-sm font-bold tabular-nums text-[var(--text-primary)]"
                />
              </div>
            </div>

            <div
              className={`rounded-xl border p-3 ${
                profitDiff > 0
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]'
                  : profitDiff < 0
                    ? 'border-[var(--danger)] bg-[var(--danger-soft)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
              }`}
            >
              <div className="text-xs font-semibold text-[var(--text-secondary)]">
                {profitDiff > 0 ? t.profit : profitDiff < 0 ? t.loss : t.breakEven}
              </div>
              <div
                className={`text-xl font-display font-extrabold tabular-nums mt-0.5 ${
                  profitDiff > 0
                    ? 'text-[var(--brand-strong)]'
                    : profitDiff < 0
                      ? 'text-[var(--danger)]'
                      : 'text-[var(--text-primary)]'
                }`}
              >
                RM {Math.abs(profitDiff).toFixed(2)} ({profitPct.toFixed(1)}%)
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
