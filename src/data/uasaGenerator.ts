import type {
  BilingualText,
  ErrorType,
  SkillId,
  StrandId,
  YearLevel,
} from '../types/math';

export interface ProceduralUasaStep {
  id: string;
  label: BilingualText;
  placeholder: BilingualText;
  unit?: string;
  accepted: string[];
  numericTarget?: number;
  marks: number;
}

export interface ProceduralUasaQuestion {
  id: string;
  section: 'A' | 'B';
  questionNumber: number;
  marks: number;
  strandId: StrandId;
  skillId: SkillId;
  errorType: ErrorType;
  prompt: BilingualText;
  promptMath?: string;
  hint: BilingualText;
  steps: ProceduralUasaStep[];
  correctAnswerDisplay: string;
  explanation: BilingualText;
}

export interface ProceduralUasaPaper {
  id: string;
  setCode: string;
  seed: number;
  year: YearLevel;
  title: BilingualText;
  subtitle: BilingualText;
  durationMinutes: number;
  sectionAMarks: number;
  sectionBMarks: number;
  totalMarks: number;
  questions: ProceduralUasaQuestion[];
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randInt(rng: () => number, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

function pick<T>(rng: () => number, list: readonly T[]): T {
  return list[Math.floor(rng() * list.length)]!;
}

function fmtMoney(val: number): string {
  return val.toFixed(2);
}

function roundToNearest(val: number, unit: number): number {
  return Math.round(val / unit) * unit;
}

function buildUpperPrimaryPaper(
  year: 4 | 5 | 6,
  seed: number,
  setCode: string
): ProceduralUasaPaper {
  const rng = mulberry32(seed + year * 997);
  const scale = year === 4 ? 1 : year === 5 ? 2 : 3;
  const qList: ProceduralUasaQuestion[] = [];
  let qNum = 1;
  const nextId = (sec: 'A' | 'B') => `pu-y${year}-${setCode}-${seed}-${sec.toLowerCase()}${qNum}`;

  // =========================================================================
  // BAHAGIAN A: 13 structured questions × 2 marks = EXACT 26 marks
  // =========================================================================

  // A1: Rounding / Place Value (2m)
  const pvBase = randInt(rng, 21, 78) * 1000 + randInt(rng, 1, 9) * 100 + randInt(rng, 12, 89);
  const pvRounded = roundToNearest(pvBase, 1000);
  const hundredsDigit = Math.floor((pvBase % 1000) / 100);
  qList.push({
    id: nextId('A'),
    section: 'A',
    questionNumber: qNum++,
    marks: 2,
    strandId: 'numbers',
    skillId: year >= 5 ? 'place_value_10m' : 'place_value_100k',
    errorType: 'place_value',
    prompt: {
      bm: `Nyatakan digit ratus bagi ${pvBase}, kemudian bundarkan ${pvBase} kepada ribu terdekat.`,
      en: `State the hundreds digit of ${pvBase}, then round ${pvBase} to the nearest thousand.`,
    },
    hint: {
      bm: 'Jika digit ratus ialah 5 atau lebih, tambah +1 pada tempat ribu.',
      en: 'If the hundreds digit is 5 or more, add +1 to the thousands place.',
    },
    steps: [
      {
        id: 's1',
        label: { bm: 'Digit ratus (M1)', en: 'Hundreds digit (M1)' },
        placeholder: { bm: 'Contoh: 4', en: 'e.g. 4' },
        accepted: [String(hundredsDigit)],
        numericTarget: hundredsDigit,
        marks: 1,
      },
      {
        id: 's2',
        label: { bm: 'Bundar ribu terdekat (A1)', en: 'Nearest thousand (A1)' },
        placeholder: { bm: 'Contoh: 45000', en: 'e.g. 45000' },
        accepted: [String(pvRounded)],
        numericTarget: pvRounded,
        marks: 1,
      },
    ],
    correctAnswerDisplay: String(pvRounded),
    explanation: {
      bm: `Digit ratus ialah ${hundredsDigit}. Maka ${pvBase} dibundarkan kepada ribu terdekat ialah ${pvRounded}.`,
      en: `Hundreds digit is ${hundredsDigit}, so ${pvBase} rounded to the nearest thousand is ${pvRounded}.`,
    },
  });

  // A2: Addition with regrouping (2m)
  const a2x = randInt(rng, 1250, 3850) * scale;
  const a2y = randInt(rng, 1480, 2990) * scale;
  const a2z = randInt(rng, 120, 480) * scale;
  const a2Step1 = a2x + a2y;
  const a2Ans = a2Step1 + a2z;
  qList.push({
    id: nextId('A'),
    section: 'A',
    questionNumber: qNum++,
    marks: 2,
    strandId: 'numbers',
    skillId: 'add_regrouping',
    errorType: 'forgot_regroup',
    prompt: {
      bm: `Hitung hasil tambah: ${a2x} + ${a2y} + ${a2z}.`,
      en: `Calculate the sum: ${a2x} + ${a2y} + ${a2z}.`,
    },
    promptMath: `${a2x} + ${a2y} + ${a2z}`,
    hint: {
      bm: 'Tambah dua nombor pertama dahulu, bulatkan angka bawaan (+1).',
      en: 'Add the first two numbers first and circle any carried (+1) digits.',
    },
    steps: [
      {
        id: 's1',
        label: { bm: `${a2x} + ${a2y} (M1)`, en: `${a2x} + ${a2y} (M1)` },
        placeholder: { bm: 'Hasil langkah 1', en: 'Step 1 sum' },
        accepted: [String(a2Step1)],
        numericTarget: a2Step1,
        marks: 1,
      },
      {
        id: 's2',
        label: { bm: 'Jumlah keseluruhan (A1)', en: 'Final total (A1)' },
        placeholder: { bm: 'Jawapan akhir', en: 'Final answer' },
        accepted: [String(a2Ans)],
        numericTarget: a2Ans,
        marks: 1,
      },
    ],
    correctAnswerDisplay: String(a2Ans),
    explanation: {
      bm: `${a2x} + ${a2y} = ${a2Step1}; kemudian ${a2Step1} + ${a2z} = ${a2Ans}.`,
      en: `${a2x} + ${a2y} = ${a2Step1}; then ${a2Step1} + ${a2z} = ${a2Ans}.`,
    },
  });

  // A3: Subtraction with borrowing (2m)
  const a3Top = randInt(rng, 50, 90) * 100 * scale;
  const a3Sub1 = randInt(rng, 12, 24) * 100 * scale + randInt(rng, 15, 85);
  const a3Sub2 = randInt(rng, 4, 9) * 100;
  const a3Mid = a3Top - a3Sub1;
  const a3Ans = a3Mid - a3Sub2;
  qList.push({
    id: nextId('A'),
    section: 'A',
    questionNumber: qNum++,
    marks: 2,
    strandId: 'numbers',
    skillId: 'sub_borrow',
    errorType: 'borrow_not_reduce',
    prompt: {
      bm: `Hitung baki: ${a3Top} − ${a3Sub1} − ${a3Sub2}.`,
      en: `Find the remainder: ${a3Top} − ${a3Sub1} − ${a3Sub2}.`,
    },
    promptMath: `${a3Top} - ${a3Sub1} - ${a3Sub2}`,
    hint: {
      bm: 'Potong digit yang dipinjam sebelum menambah 10 pada jiran sebelah kanan.',
      en: 'Cross out and reduce the borrowed digit before adding 10 to its neighbor.',
    },
    steps: [
      {
        id: 's1',
        label: { bm: `${a3Top} − ${a3Sub1} (M1)`, en: `${a3Top} − ${a3Sub1} (M1)` },
        placeholder: { bm: 'Baki pertama', en: 'First difference' },
        accepted: [String(a3Mid)],
        numericTarget: a3Mid,
        marks: 1,
      },
      {
        id: 's2',
        label: { bm: 'Baki akhir (A1)', en: 'Final answer (A1)' },
        placeholder: { bm: 'Jawapan akhir', en: 'Final answer' },
        accepted: [String(a3Ans)],
        numericTarget: a3Ans,
        marks: 1,
      },
    ],
    correctAnswerDisplay: String(a3Ans),
    explanation: {
      bm: `${a3Top} − ${a3Sub1} = ${a3Mid}; kemudian ${a3Mid} − ${a3Sub2} = ${a3Ans}.`,
      en: `${a3Top} − ${a3Sub1} = ${a3Mid}; then ${a3Mid} − ${a3Sub2} = ${a3Ans}.`,
    },
  });

  // A4: Multi-digit multiplication (2m)
  const a4a = randInt(rng, 115, 245);
  const a4b = randInt(rng, 12, 16) + (year >= 6 ? 2 : 0);
  const a4Tens = a4a * 10;
  const a4Ans = a4a * a4b;
  qList.push({
    id: nextId('A'),
    section: 'A',
    questionNumber: qNum++,
    marks: 2,
    strandId: 'numbers',
    skillId: 'mul_div_multidigit',
    errorType: 'careless_calc',
    prompt: {
      bm: `Hitung hasil darab ${a4a} × ${a4b} (pecahkan ${a4b} kepada 10 + ${a4b - 10}).`,
      en: `Calculate ${a4a} × ${a4b} (split ${a4b} into 10 + ${a4b - 10}).`,
    },
    promptMath: `${a4a} × ${a4b}`,
    hint: {
      bm: `Cari ${a4a} × 10 dahulu, kemudian tambah ${a4a} × ${a4b - 10}.`,
      en: `Find ${a4a} × 10 first, then add ${a4a} × ${a4b - 10}.`,
    },
    steps: [
      {
        id: 's1',
        label: { bm: `${a4a} × 10 (M1)`, en: `${a4a} × 10 (M1)` },
        placeholder: { bm: 'Contoh: 1250', en: 'e.g. 1250' },
        accepted: [String(a4Tens)],
        numericTarget: a4Tens,
        marks: 1,
      },
      {
        id: 's2',
        label: { bm: 'Hasil darab akhir (A1)', en: 'Final product (A1)' },
        placeholder: { bm: 'Jawapan akhir', en: 'Final answer' },
        accepted: [String(a4Ans)],
        numericTarget: a4Ans,
        marks: 1,
      },
    ],
    correctAnswerDisplay: String(a4Ans),
    explanation: {
      bm: `${a4a} × 10 = ${a4Tens} dan ${a4a} × ${a4b - 10} = ${a4a * (a4b - 10)}. Jumlah = ${a4Ans}.`,
      en: `${a4a} × 10 = ${a4Tens} and ${a4a} × ${a4b - 10} = ${a4a * (a4b - 10)}. Sum = ${a4Ans}.`,
    },
  });

  // A5: KUDABATAK / Mixed operations (2m)
  const a5m = randInt(rng, 4, 9);
  const a5n = randInt(rng, 5, 12);
  const a5base = randInt(rng, 18, 45);
  const a5Prod = a5m * a5n;
  const a5Ans = a5base + a5Prod;
  qList.push({
    id: nextId('A'),
    section: 'A',
    questionNumber: qNum++,
    marks: 2,
    strandId: 'numbers',
    skillId: 'mul_div_multidigit',
    errorType: 'operation_choice',
    prompt: {
      bm: `Selesaikan mengikut susunan operasi (KUDABATAK): ${a5base} + ${a5m} × ${a5n}.`,
      en: `Solve using order of operations (BODMAS): ${a5base} + ${a5m} × ${a5n}.`,
    },
    promptMath: `${a5base} + ${a5m} × ${a5n}`,
    hint: {
      bm: 'Darab lebih kuat daripada tambah. Selesaikan darab dahulu.',
      en: 'Multiply comes before add. Solve multiplication first.',
    },
    steps: [
      {
        id: 's1',
        label: { bm: `${a5m} × ${a5n} dahulu (M1)`, en: `${a5m} × ${a5n} first (M1)` },
        placeholder: { bm: 'Hasil darab', en: 'Product' },
        accepted: [String(a5Prod)],
        numericTarget: a5Prod,
        marks: 1,
      },
      {
        id: 's2',
        label: { bm: 'Jawapan akhir (A1)', en: 'Final answer (A1)' },
        placeholder: { bm: 'Jawapan akhir', en: 'Final answer' },
        accepted: [String(a5Ans)],
        numericTarget: a5Ans,
        marks: 1,
      },
    ],
    correctAnswerDisplay: String(a5Ans),
    explanation: {
      bm: `Selesaikan ${a5m} × ${a5n} = ${a5Prod} dahulu, kemudian ${a5base} + ${a5Prod} = ${a5Ans}.`,
      en: `Compute ${a5m} × ${a5n} = ${a5Prod} first, then ${a5base} + ${a5Prod} = ${a5Ans}.`,
    },
  });

  // A6: Fractions addition with unlike denominator (2m)
  const fDenPair = pick(rng, [
    { small: 2, big: 4, n1: 1, n2: 1 },
    { small: 2, big: 8, n1: 1, n2: 3 },
    { small: 4, big: 8, n1: 1, n2: 3 },
    { small: 3, big: 6, n1: 1, n2: 1 },
    { small: 5, big: 10, n1: 2, n2: 3 },
  ]);
  const factor = fDenPair.big / fDenPair.small;
  const convertedNum = fDenPair.n1 * factor;
  const sumNum = convertedNum + fDenPair.n2;
  const fracVal = sumNum / fDenPair.big;
  qList.push({
    id: nextId('A'),
    section: 'A',
    questionNumber: qNum++,
    marks: 2,
    strandId: 'fractions',
    skillId: 'fractions_ops',
    errorType: 'fraction_denominator',
    prompt: {
      bm: `Samakan penyebut dan hitung frac(${fDenPair.n1},${fDenPair.small}) + frac(${fDenPair.n2},${fDenPair.big}).`,
      en: `Match denominators and compute frac(${fDenPair.n1},${fDenPair.small}) + frac(${fDenPair.n2},${fDenPair.big}).`,
    },
    promptMath: `frac(${fDenPair.n1},${fDenPair.small}) + frac(${fDenPair.n2},${fDenPair.big})`,
    hint: {
      bm: `Darab atas & bawah frac(${fDenPair.n1},${fDenPair.small}) dengan ${factor} supaya penyebut menjadi ${fDenPair.big}.`,
      en: `Multiply top & bottom of frac(${fDenPair.n1},${fDenPair.small}) by ${factor} to get denominator ${fDenPair.big}.`,
    },
    steps: [
      {
        id: 's1',
        label: { bm: `Tukar ke penyebut ${fDenPair.big} (M1)`, en: `Convert to /${fDenPair.big} (M1)` },
        placeholder: { bm: `Contoh: ${convertedNum}/${fDenPair.big}`, en: `e.g. ${convertedNum}/${fDenPair.big}` },
        accepted: [`${convertedNum}/${fDenPair.big}`],
        numericTarget: convertedNum / fDenPair.big,
        marks: 1,
      },
      {
        id: 's2',
        label: { bm: 'Jawapan akhir pecahan (A1)', en: 'Final fraction (A1)' },
        placeholder: { bm: 'Contoh: 3/4', en: 'e.g. 3/4' },
        accepted: [`${sumNum}/${fDenPair.big}`],
        numericTarget: fracVal,
        marks: 1,
      },
    ],
    correctAnswerDisplay: `${sumNum}/${fDenPair.big}`,
    explanation: {
      bm: `frac(${fDenPair.n1},${fDenPair.small}) = frac(${convertedNum},${fDenPair.big}). Maka frac(${convertedNum},${fDenPair.big}) + frac(${fDenPair.n2},${fDenPair.big}) = frac(${sumNum},${fDenPair.big}).`,
      en: `frac(${fDenPair.n1},${fDenPair.small}) = frac(${convertedNum},${fDenPair.big}). Adding gives frac(${sumNum},${fDenPair.big}).`,
    },
  });

  // A7: Fraction of a quantity (2m)
  const fqDen = pick(rng, [4, 5, 8]);
  const fqNum = randInt(rng, 2, fqDen - 1);
  const fqUnit = randInt(rng, 6, 15);
  const fqTotal = fqDen * fqUnit;
  const fqAns = fqNum * fqUnit;
  qList.push({
    id: nextId('A'),
    section: 'A',
    questionNumber: qNum++,
    marks: 2,
    strandId: 'fractions',
    skillId: 'fractions_ops',
    errorType: 'operation_choice',
    prompt: {
      bm: `Cari frac(${fqNum},${fqDen}) daripada ${fqTotal} biji guli.`,
      en: `Find frac(${fqNum},${fqDen}) of ${fqTotal} marbles.`,
    },
    hint: {
      bm: `Cari nilai 1 bahagian (${fqTotal} ÷ ${fqDen}), kemudian darab dengan ${fqNum}.`,
      en: `Find 1 part (${fqTotal} ÷ ${fqDen}), then multiply by ${fqNum}.`,
    },
    steps: [
      {
        id: 's1',
        label: { bm: `${fqTotal} ÷ ${fqDen} (M1)`, en: `${fqTotal} ÷ ${fqDen} (M1)` },
        placeholder: { bm: 'Nilai 1 bahagian', en: '1 part value' },
        accepted: [String(fqUnit)],
        numericTarget: fqUnit,
        marks: 1,
      },
      {
        id: 's2',
        label: { bm: 'Jawapan akhir (A1)', en: 'Final answer (A1)' },
        placeholder: { bm: 'Bilangan guli', en: 'Marbles' },
        accepted: [String(fqAns)],
        numericTarget: fqAns,
        marks: 1,
      },
    ],
    correctAnswerDisplay: String(fqAns),
    explanation: {
      bm: `${fqTotal} ÷ ${fqDen} = ${fqUnit}; ${fqUnit} × ${fqNum} = ${fqAns} biji guli.`,
      en: `${fqTotal} ÷ ${fqDen} = ${fqUnit}; ${fqUnit} × ${fqNum} = ${fqAns} marbles.`,
    },
  });

  // A8: Decimals addition & shift (2m)
  const d1 = randInt(rng, 21, 69) / 10;
  const d2 = randInt(rng, 115, 295) / 100;
  const dSum = Math.round((d1 + d2) * 100) / 100;
  const dAns = Math.round(dSum * 10 * 100) / 100;
  qList.push({
    id: nextId('A'),
    section: 'A',
    questionNumber: qNum++,
    marks: 2,
    strandId: 'fractions',
    skillId: 'decimals',
    errorType: 'place_value',
    prompt: {
      bm: `Hitung (${d1.toFixed(1)} + ${d2.toFixed(2)}) × 10.`,
      en: `Calculate (${d1.toFixed(1)} + ${d2.toFixed(2)}) × 10.`,
    },
    hint: {
      bm: `Pad sifar pada ${d1.toFixed(1)} menjadi ${d1.toFixed(2)}, tambah, kemudian gerak titik 1 langkah kanan.`,
      en: `Pad ${d1.toFixed(1)} to ${d1.toFixed(2)}, add, then move the dot 1 step right.`,
    },
    steps: [
      {
        id: 's1',
        label: { bm: `${d1.toFixed(1)} + ${d2.toFixed(2)} (M1)`, en: `${d1.toFixed(1)} + ${d2.toFixed(2)} (M1)` },
        placeholder: { bm: 'Hasil dalam kurungan', en: 'Sum inside brackets' },
        accepted: [dSum.toFixed(2)],
        numericTarget: dSum,
        marks: 1,
      },
      {
        id: 's2',
        label: { bm: 'Darab 10 (A1)', en: 'Multiply by 10 (A1)' },
        placeholder: { bm: 'Jawapan akhir', en: 'Final answer' },
        accepted: [String(dAns)],
        numericTarget: dAns,
        marks: 1,
      },
    ],
    correctAnswerDisplay: String(dAns),
    explanation: {
      bm: `${d1.toFixed(2)} + ${d2.toFixed(2)} = ${dSum.toFixed(2)}; × 10 = ${dAns}.`,
      en: `${d1.toFixed(2)} + ${d2.toFixed(2)} = ${dSum.toFixed(2)}; × 10 = ${dAns}.`,
    },
  });

  // A9: Percentage discount (2m)
  const pctPrice = pick(rng, [40, 60, 80, 120, 160, 200]);
  const pctRate = pick(rng, [10, 15, 20, 25]);
  const pctDisc = (pctPrice * pctRate) / 100;
  const pctFinal = pctPrice - pctDisc;
  qList.push({
    id: nextId('A'),
    section: 'A',
    questionNumber: qNum++,
    marks: 2,
    strandId: 'money',
    skillId: 'percentages_profit',
    errorType: 'unit_error',
    prompt: {
      bm: `Harga asal sebuah beg ialah RM${pctPrice}. Diskaun diberi sebanyak ${pctRate}%. Kira harga selepas diskaun.`,
      en: `A bag costs RM${pctPrice} with a ${pctRate}% discount. Find the price after discount.`,
    },
    hint: {
      bm: 'Cari jumlah potongan dahulu (10% = tutup 1 sifar), kemudian tolak daripada harga asal.',
      en: 'Find the discount saved first, then subtract from the original price.',
    },
    steps: [
      {
        id: 's1',
        label: { bm: 'Nilai diskaun RM (M1)', en: 'Discount RM (M1)' },
        placeholder: { bm: 'Contoh: 16', en: 'e.g. 16' },
        unit: 'RM',
        accepted: [String(pctDisc), fmtMoney(pctDisc)],
        numericTarget: pctDisc,
        marks: 1,
      },
      {
        id: 's2',
        label: { bm: 'Harga selepas diskaun (A1)', en: 'Final price (A1)' },
        placeholder: { bm: 'Contoh: 64', en: 'e.g. 64' },
        unit: 'RM',
        accepted: [String(pctFinal), fmtMoney(pctFinal)],
        numericTarget: pctFinal,
        marks: 1,
      },
    ],
    correctAnswerDisplay: `RM${fmtMoney(pctFinal)}`,
    explanation: {
      bm: `${pctRate}% × RM${pctPrice} = RM${fmtMoney(pctDisc)}. Harga bayar = RM${pctPrice} − RM${fmtMoney(pctDisc)} = RM${fmtMoney(pctFinal)}.`,
      en: `${pctRate}% × RM${pctPrice} = RM${fmtMoney(pctDisc)}. Final price = RM${fmtMoney(pctFinal)}.`,
    },
  });

  // A10: Money change (2m)
  const itemCost = randInt(rng, 4, 14) + pick(rng, [0.2, 0.4, 0.5, 0.6, 0.8]);
  const itemQty = randInt(rng, 2, 3);
  const totalCost = Math.round(itemCost * itemQty * 100) / 100;
  const paid = totalCost <= 20 ? 20 : totalCost <= 50 ? 50 : 100;
  const change = Math.round((paid - totalCost) * 100) / 100;
  qList.push({
    id: nextId('A'),
    section: 'A',
    questionNumber: qNum++,
    marks: 2,
    strandId: 'money',
    skillId: 'money_change',
    errorType: 'operation_choice',
    prompt: {
      bm: `Farah beli ${itemQty} buah buku berharga RM${fmtMoney(itemCost)} setiap satu. Dia bayar RM${paid}. Kira baki wangnya.`,
      en: `Farah buys ${itemQty} books at RM${fmtMoney(itemCost)} each and pays RM${paid}. Find her change.`,
    },
    hint: {
      bm: 'Darab harga dengan bilangan buku dahulu, kemudian tolak dari wang yang dibayar.',
      en: 'Multiply unit price by quantity first, then subtract from cash paid.',
    },
    steps: [
      {
        id: 's1',
        label: { bm: 'Jumlah harga RM (M1)', en: 'Total cost RM (M1)' },
        placeholder: { bm: 'Contoh: 12.60', en: 'e.g. 12.60' },
        unit: 'RM',
        accepted: [fmtMoney(totalCost), String(totalCost)],
        numericTarget: totalCost,
        marks: 1,
      },
      {
        id: 's2',
        label: { bm: 'Baki RM (A1)', en: 'Change RM (A1)' },
        placeholder: { bm: 'Contoh: 7.40', en: 'e.g. 7.40' },
        unit: 'RM',
        accepted: [fmtMoney(change), String(change)],
        numericTarget: change,
        marks: 1,
      },
    ],
    correctAnswerDisplay: `RM${fmtMoney(change)}`,
    explanation: {
      bm: `Jumlah = ${itemQty} × RM${fmtMoney(itemCost)} = RM${fmtMoney(totalCost)}. Baki = RM${paid} − RM${fmtMoney(totalCost)} = RM${fmtMoney(change)}.`,
      en: `Total = RM${fmtMoney(totalCost)}. Change = RM${paid} − RM${fmtMoney(totalCost)} = RM${fmtMoney(change)}.`,
    },
  });

  // A11: Elapsed time in minutes (2m)
  const startH = randInt(rng, 8, 14);
  const startM = pick(rng, [25, 35, 40, 45, 50]);
  const toNextHour = 60 - startM;
  const extraHours = randInt(rng, 1, 2);
  const extraM = pick(rng, [10, 15, 20, 25]);
  const endH = startH + extraHours;
  const endM = extraM;
  const totalMins = toNextHour + (extraHours - 1) * 60 + extraM;
  qList.push({
    id: nextId('A'),
    section: 'A',
    questionNumber: qNum++,
    marks: 2,
    strandId: 'time',
    skillId: 'clock_elapsed',
    errorType: 'unit_error',
    prompt: {
      bm: `Bengkel bermula pada Jam ${String(startH).padStart(2, '0')}${String(startM).padStart(2, '0')} dan tamat pada Jam ${String(endH).padStart(2, '0')}${String(endM).padStart(2, '0')}. Kira jumlah tempoh dalam minit.`,
      en: `A workshop runs from ${String(startH).padStart(2, '0')}${String(startM).padStart(2, '0')} hrs to ${String(endH).padStart(2, '0')}${String(endM).padStart(2, '0')} hrs. Find total duration in minutes.`,
    },
    hint: {
      bm: 'Lompat ke jam penuh berikutnya dahulu (1 jam = 60 minit, bukan 100).',
      en: 'Jump to the next full hour first (1 hour = 60 minutes, not 100).',
    },
    steps: [
      {
        id: 's1',
        label: { bm: `Minit ke Jam ${String(startH + 1).padStart(2, '0')}00 (M1)`, en: `Mins to ${String(startH + 1).padStart(2, '0')}00 hrs (M1)` },
        placeholder: { bm: 'Contoh: 20', en: 'e.g. 20' },
        unit: 'min',
        accepted: [String(toNextHour)],
        numericTarget: toNextHour,
        marks: 1,
      },
      {
        id: 's2',
        label: { bm: 'Jumlah tempoh minit (A1)', en: 'Total minutes (A1)' },
        placeholder: { bm: 'Contoh: 95', en: 'e.g. 95' },
        unit: 'min',
        accepted: [String(totalMins)],
        numericTarget: totalMins,
        marks: 1,
      },
    ],
    correctAnswerDisplay: `${totalMins} min`,
    explanation: {
      bm: `Ke jam genap = ${toNextHour} min, baki = ${(extraHours - 1) * 60 + extraM} min. Jumlah = ${totalMins} minit.`,
      en: `To full hour = ${toNextHour} min, remaining = ${(extraHours - 1) * 60 + extraM} min. Total = ${totalMins} mins.`,
    },
  });

  // A12: Measurement conversion & sum (2m)
  const mKg = pick(rng, [1.5, 2.2, 2.4, 3.5, 4.2]);
  const mGram = pick(rng, [350, 450, 600, 750, 800]);
  const mKgInG = Math.round(mKg * 1000);
  const mTotalG = mKgInG + mGram;
  qList.push({
    id: nextId('A'),
    section: 'A',
    questionNumber: qNum++,
    marks: 2,
    strandId: 'measurement',
    skillId: 'measurement_units',
    errorType: 'unit_error',
    prompt: {
      bm: `Tukar kepada gram dan hitung: ${mKg} kg + ${mGram} g.`,
      en: `Convert to grams and calculate: ${mKg} kg + ${mGram} g.`,
    },
    hint: {
      bm: '1 kg = 1 000 g. Samakan unit ke gram sebelum tambah.',
      en: '1 kg = 1,000 g. Convert to grams before adding.',
    },
    steps: [
      {
        id: 's1',
        label: { bm: `${mKg} kg dalam g (M1)`, en: `${mKg} kg in g (M1)` },
        placeholder: { bm: 'Contoh: 2400', en: 'e.g. 2400' },
        unit: 'g',
        accepted: [String(mKgInG)],
        numericTarget: mKgInG,
        marks: 1,
      },
      {
        id: 's2',
        label: { bm: 'Jumlah dalam g (A1)', en: 'Total in g (A1)' },
        placeholder: { bm: 'Contoh: 3000', en: 'e.g. 3000' },
        unit: 'g',
        accepted: [String(mTotalG)],
        numericTarget: mTotalG,
        marks: 1,
      },
    ],
    correctAnswerDisplay: `${mTotalG} g`,
    explanation: {
      bm: `${mKg} kg = ${mKgInG} g. Maka ${mKgInG} + ${mGram} = ${mTotalG} g.`,
      en: `${mKg} kg = ${mKgInG} g. So ${mKgInG} + ${mGram} = ${mTotalG} g.`,
    },
  });

  // A13: Geometry Perimeter + Area (2m)
  const gLen = randInt(rng, 7, 14);
  const gWid = randInt(rng, 4, gLen - 2);
  const gPerim = 2 * (gLen + gWid);
  const gArea = gLen * gWid;
  qList.push({
    id: nextId('A'),
    section: 'A',
    questionNumber: qNum++,
    marks: 2,
    strandId: 'geometry',
    skillId: 'shapes_angles_perimeter',
    errorType: 'unit_error',
    prompt: {
      bm: `Sebuah taman segi empat tepat berukuran ${gLen} m panjang dan ${gWid} m lebar. Kira perimeter (M1) dan luas (A1).`,
      en: `A rectangular garden is ${gLen} m long and ${gWid} m wide. Find its perimeter (M1) and area (A1).`,
    },
    hint: {
      bm: 'Perimeter = tambah semua 4 sisi luar. Luas = panjang × lebar.',
      en: 'Perimeter = add all 4 sides. Area = length × width.',
    },
    steps: [
      {
        id: 's1',
        label: { bm: 'Perimeter m (M1)', en: 'Perimeter m (M1)' },
        placeholder: { bm: 'Contoh: 26', en: 'e.g. 26' },
        unit: 'm',
        accepted: [String(gPerim)],
        numericTarget: gPerim,
        marks: 1,
      },
      {
        id: 's2',
        label: { bm: 'Luas m² (A1)', en: 'Area m² (A1)' },
        placeholder: { bm: 'Contoh: 40', en: 'e.g. 40' },
        unit: 'm²',
        accepted: [String(gArea)],
        numericTarget: gArea,
        marks: 1,
      },
    ],
    correctAnswerDisplay: `${gArea} m²`,
    explanation: {
      bm: `Perimeter = 2 × (${gLen} + ${gWid}) = ${gPerim} m. Luas = ${gLen} × ${gWid} = ${gArea} m².`,
      en: `Perimeter = ${gPerim} m. Area = ${gArea} m².`,
    },
  });

  // =========================================================================
  // BAHAGIAN B: 8 multi-step KBAT word problems × 3 marks = EXACT 24 marks
  // =========================================================================

  // B1: Bakery multi-step (3m)
  const b1Boxes = randInt(rng, 4, 7);
  const b1PerBox = randInt(rng, 18, 28);
  const b1Sold = randInt(rng, 24, 48);
  const b1Total = b1Boxes * b1PerBox;
  const b1Rem = b1Total - b1Sold;
  const b1PackSize = pick(rng, [4, 5, 6]);
  // Adjust b1Sold to divide evenly
  const b1RemClean = b1Rem - (b1Rem % b1PackSize);
  const b1SoldClean = b1Total - b1RemClean;
  const b1Packs = b1RemClean / b1PackSize;
  qList.push({
    id: nextId('B'),
    section: 'B',
    questionNumber: qNum++,
    marks: 3,
    strandId: 'numbers',
    skillId: 'word_problems_kbat',
    errorType: 'operation_choice',
    prompt: {
      bm: `Pak Samad buat ${b1Boxes} dulang karipap dengan ${b1PerBox} biji setiap dulang. ${b1SoldClean} biji telah dijual. Baki dibungkus sama banyak ke dalam pek ${b1PackSize} biji. Berapa pek kesemuanya?`,
      en: `Pak Samad bakes ${b1Boxes} trays of ${b1PerBox} curry puffs each. ${b1SoldClean} are sold. The rest are packed equally into bags of ${b1PackSize}. How many bags altogether?`,
    },
    hint: {
      bm: 'Langkah 1: Cari jumlah asal (×). Langkah 2: Cari baki (−). Langkah 3: Bahagi saiz pek (÷).',
      en: 'Step 1: Total baked (×). Step 2: Remaining (−). Step 3: Divide by bag size (÷).',
    },
    steps: [
      {
        id: 's1',
        label: { bm: 'Jumlah karipap asal (M1)', en: 'Total baked (M1)' },
        placeholder: { bm: 'Hasil darab', en: 'Product' },
        accepted: [String(b1Total)],
        numericTarget: b1Total,
        marks: 1,
      },
      {
        id: 's2',
        label: { bm: 'Baki belum dijual (M1)', en: 'Remaining puffs (M1)' },
        placeholder: { bm: 'Hasil tolak', en: 'Difference' },
        accepted: [String(b1RemClean)],
        numericTarget: b1RemClean,
        marks: 1,
      },
      {
        id: 's3',
        label: { bm: 'Bilangan pek akhir (A1)', en: 'Total bags (A1)' },
        placeholder: { bm: 'Bilangan pek', en: 'Bags' },
        accepted: [String(b1Packs)],
        numericTarget: b1Packs,
        marks: 1,
      },
    ],
    correctAnswerDisplay: String(b1Packs),
    explanation: {
      bm: `${b1Boxes} × ${b1PerBox} = ${b1Total}; ${b1Total} − ${b1SoldClean} = ${b1RemClean}; ${b1RemClean} ÷ ${b1PackSize} = ${b1Packs} pek.`,
      en: `${b1Boxes} × ${b1PerBox} = ${b1Total}; left = ${b1RemClean}; bags = ${b1Packs}.`,
    },
  });

  // B2: Savings & target toy/book (3m)
  const b2Daily = pick(rng, [2.5, 3.5, 4.5, 5.5]);
  const b2Days = randInt(rng, 4, 8);
  const b2Saved = b2Daily * b2Days;
  const b2Target = Math.ceil(b2Saved / 10) * 10 + 10;
  const b2Need = b2Target - b2Saved;
  qList.push({
    id: nextId('B'),
    section: 'B',
    questionNumber: qNum++,
    marks: 3,
    strandId: 'money',
    skillId: 'word_problems_kbat',
    errorType: 'operation_choice',
    prompt: {
      bm: `Adam simpan RM${fmtMoney(b2Daily)} setiap hari selama ${b2Days} hari untuk membeli sebuah buku berharga RM${b2Target}. Berapa lagi wang yang diperlukan?`,
      en: `Adam saves RM${fmtMoney(b2Daily)} each day for ${b2Days} days to buy a RM${b2Target} book. How much more money does he need?`,
    },
    hint: {
      bm: 'Kira jumlah simpanan dahulu, kemudian tolak daripada harga buku.',
      en: 'Find total saved first, then subtract from the book price.',
    },
    steps: [
      {
        id: 's1',
        label: { bm: 'Jumlah simpanan RM (M1)', en: 'Total saved RM (M1)' },
        placeholder: { bm: 'Contoh: 21.00', en: 'e.g. 21.00' },
        unit: 'RM',
        accepted: [fmtMoney(b2Saved), String(b2Saved)],
        numericTarget: b2Saved,
        marks: 1,
      },
      {
        id: 's2',
        label: { bm: 'Baki perlu RM (M1)', en: 'Target minus saved (M1)' },
        placeholder: { bm: 'Harga - simpanan', en: 'Target - saved' },
        unit: 'RM',
        accepted: [fmtMoney(b2Need), String(b2Need)],
        numericTarget: b2Need,
        marks: 1,
      },
      {
        id: 's3',
        label: { bm: 'Jawapan akhir RM (A1)', en: 'Final RM needed (A1)' },
        placeholder: { bm: 'RM', en: 'RM' },
        unit: 'RM',
        accepted: [fmtMoney(b2Need), String(b2Need)],
        numericTarget: b2Need,
        marks: 1,
      },
    ],
    correctAnswerDisplay: `RM${fmtMoney(b2Need)}`,
    explanation: {
      bm: `Simpanan = ${b2Days} × RM${fmtMoney(b2Daily)} = RM${fmtMoney(b2Saved)}. Perlu lagi = RM${b2Target} − RM${fmtMoney(b2Saved)} = RM${fmtMoney(b2Need)}.`,
      en: `Saved = RM${fmtMoney(b2Saved)}. Needed = RM${fmtMoney(b2Need)}.`,
    },
  });

  // B3: Fruit seller fraction + packing (3m)
  const b3Total = pick(rng, [80, 100, 120, 160, 200]);
  const b3Bad = b3Total / 4;
  const b3Good = b3Total - b3Bad;
  const b3BagSize = 5;
  const b3Bags = b3Good / b3BagSize;
  qList.push({
    id: nextId('B'),
    section: 'B',
    questionNumber: qNum++,
    marks: 3,
    strandId: 'fractions',
    skillId: 'fractions_ops',
    errorType: 'fraction_denominator',
    prompt: {
      bm: `Seorang peniaga ada ${b3Total} biji limau. frac(1,4) daripadanya busuk. Limau elok diisi sama banyak ke dalam beg ${b3BagSize} biji setiap satu. Berapa beg terhasil?`,
      en: `A seller has ${b3Total} oranges. frac(1,4) are spoiled. The good oranges are packed equally into bags of ${b3BagSize}. How many bags are made?`,
    },
    hint: {
      bm: 'Cari frac(1,4) busuk, tolak untuk limau elok, kemudian bahagi 5.',
      en: 'Find frac(1,4) spoiled, subtract for good oranges, then divide by 5.',
    },
    steps: [
      {
        id: 's1',
        label: { bm: 'Bilangan limau busuk (M1)', en: 'Spoiled oranges (M1)' },
        placeholder: { bm: `${b3Total} ÷ 4`, en: `${b3Total} ÷ 4` },
        accepted: [String(b3Bad)],
        numericTarget: b3Bad,
        marks: 1,
      },
      {
        id: 's2',
        label: { bm: 'Bilangan limau elok (M1)', en: 'Good oranges (M1)' },
        placeholder: { bm: 'Jumlah - busuk', en: 'Total - spoiled' },
        accepted: [String(b3Good)],
        numericTarget: b3Good,
        marks: 1,
      },
      {
        id: 's3',
        label: { bm: 'Bilangan beg akhir (A1)', en: 'Total bags (A1)' },
        placeholder: { bm: 'Bilangan beg', en: 'Bags' },
        accepted: [String(b3Bags)],
        numericTarget: b3Bags,
        marks: 1,
      },
    ],
    correctAnswerDisplay: String(b3Bags),
    explanation: {
      bm: `Busuk = ${b3Bad}, Elok = ${b3Good}, Beg = ${b3Good} ÷ 5 = ${b3Bags} beg.`,
      en: `Spoiled = ${b3Bad}, Good = ${b3Good}, Bags = ${b3Bags}.`,
    },
  });

  // B4: Ratio word problem (3m)
  const rA = pick(rng, [2, 3]);
  const rB = rA === 2 ? 3 : 5;
  const rUnit = randInt(rng, 4, 9);
  const rLeft = rA * rUnit;
  const rRight = rB * rUnit;
  const rSum = rLeft + rRight;
  qList.push({
    id: nextId('B'),
    section: 'B',
    questionNumber: qNum++,
    marks: 3,
    strandId: 'coordinates',
    skillId: 'coords_ratio_data_prob',
    errorType: 'operation_choice',
    prompt: {
      bm: `Nisbah guli merah kepada guli biru ialah ${rA} : ${rB}. Jika terdapat ${rLeft} biji guli merah, cari bilangan guli biru dan jumlah keseluruhan guli.`,
      en: `The ratio of red to blue marbles is ${rA} : ${rB}. If there are ${rLeft} red marbles, find the blue marbles and total marbles altogether.`,
    },
    hint: {
      bm: `Cari nilai 1 bahagian dahulu (${rLeft} ÷ ${rA}), kemudian kira biru dan jumlah.`,
      en: `Find 1 part first (${rLeft} ÷ ${rA}), then find blue and total.`,
    },
    steps: [
      {
        id: 's1',
        label: { bm: 'Nilai 1 bahagian (M1)', en: '1 part value (M1)' },
        placeholder: { bm: '1 bahagian', en: '1 part' },
        accepted: [String(rUnit)],
        numericTarget: rUnit,
        marks: 1,
      },
      {
        id: 's2',
        label: { bm: 'Guli biru (M1)', en: 'Blue marbles (M1)' },
        placeholder: { bm: 'Bilangan biru', en: 'Blue count' },
        accepted: [String(rRight)],
        numericTarget: rRight,
        marks: 1,
      },
      {
        id: 's3',
        label: { bm: 'Jumlah keseluruhan (A1)', en: 'Grand total (A1)' },
        placeholder: { bm: 'Merah + biru', en: 'Red + blue' },
        accepted: [String(rSum)],
        numericTarget: rSum,
        marks: 1,
      },
    ],
    correctAnswerDisplay: String(rSum),
    explanation: {
      bm: `1 bahagian = ${rUnit}, biru = ${rRight}, jumlah = ${rLeft} + ${rRight} = ${rSum}.`,
      en: `1 part = ${rUnit}, blue = ${rRight}, total = ${rSum}.`,
    },
  });

  // B5: Mean / Average missing score (3m)
  const mAvg = randInt(rng, 14, 22);
  const mTotal = mAvg * 3;
  const m1 = mAvg - randInt(rng, 2, 5);
  const m2 = mAvg + randInt(rng, 1, 4);
  const m3 = mTotal - (m1 + m2);
  qList.push({
    id: nextId('B'),
    section: 'B',
    questionNumber: qNum++,
    marks: 3,
    strandId: 'data',
    skillId: 'coords_ratio_data_prob',
    errorType: 'operation_choice',
    prompt: {
      bm: `Purata markah bagi 3 ujian ialah ${mAvg}. Markah dua ujian pertama ialah ${m1} dan ${m2}. Cari markah ujian ketiga.`,
      en: `The average score of 3 tests is ${mAvg}. The first two scores are ${m1} and ${m2}. Find the third score.`,
    },
    hint: {
      bm: 'Cari jumlah besar 3 ujian dahulu (purata × 3).',
      en: 'Find total of all 3 tests first (average × 3).',
    },
    steps: [
      {
        id: 's1',
        label: { bm: 'Jumlah 3 ujian (M1)', en: 'Total of 3 tests (M1)' },
        placeholder: { bm: `${mAvg} × 3`, en: `${mAvg} × 3` },
        accepted: [String(mTotal)],
        numericTarget: mTotal,
        marks: 1,
      },
      {
        id: 's2',
        label: { bm: `${m1} + ${m2} (M1)`, en: `${m1} + ${m2} (M1)` },
        placeholder: { bm: 'Hasil dua ujian', en: 'Sum of 2 tests' },
        accepted: [String(m1 + m2)],
        numericTarget: m1 + m2,
        marks: 1,
      },
      {
        id: 's3',
        label: { bm: 'Markah ujian ketiga (A1)', en: 'Third score (A1)' },
        placeholder: { bm: 'Jawapan akhir', en: 'Final answer' },
        accepted: [String(m3)],
        numericTarget: m3,
        marks: 1,
      },
    ],
    correctAnswerDisplay: String(m3),
    explanation: {
      bm: `Jumlah = ${mTotal}. Dua ujian = ${m1 + m2}. Ujian ke-3 = ${mTotal} − ${m1 + m2} = ${m3}.`,
      en: `Total = ${mTotal}. First two = ${m1 + m2}. Third = ${m3}.`,
    },
  });

  // B6: Discount + Cash Change (3m)
  const b6Orig = pick(rng, [80, 120, 160]);
  const b6Rate = pick(rng, [15, 25]);
  const b6Disc = (b6Orig * b6Rate) / 100;
  const b6Sale = b6Orig - b6Disc;
  const b6Cash = b6Orig <= 100 ? 100 : 200;
  const b6Change = b6Cash - b6Sale;
  qList.push({
    id: nextId('B'),
    section: 'B',
    questionNumber: qNum++,
    marks: 3,
    strandId: 'money',
    skillId: 'percentages_profit',
    errorType: 'unit_error',
    prompt: {
      bm: `Sepasang kasut berharga RM${b6Orig} ditawarkan diskaun ${b6Rate}%. Aina bayar RM${b6Cash}. Berapakah baki yang diterima selepas diskaun?`,
      en: `Shoes priced at RM${b6Orig} have a ${b6Rate}% discount. Aina pays RM${b6Cash}. What is her change after discount?`,
    },
    hint: {
      bm: 'Langkah 1: Diskaun. Langkah 2: Harga bayar. Langkah 3: Baki daripada wang dibayar.',
      en: 'Step 1: Discount. Step 2: Sale price. Step 3: Change from cash paid.',
    },
    steps: [
      {
        id: 's1',
        label: { bm: 'Nilai diskaun RM (M1)', en: 'Discount RM (M1)' },
        placeholder: { bm: 'RM', en: 'RM' },
        unit: 'RM',
        accepted: [String(b6Disc), fmtMoney(b6Disc)],
        numericTarget: b6Disc,
        marks: 1,
      },
      {
        id: 's2',
        label: { bm: 'Harga selepas diskaun RM (M1)', en: 'Sale price RM (M1)' },
        placeholder: { bm: 'RM', en: 'RM' },
        unit: 'RM',
        accepted: [String(b6Sale), fmtMoney(b6Sale)],
        numericTarget: b6Sale,
        marks: 1,
      },
      {
        id: 's3',
        label: { bm: 'Baki RM (A1)', en: 'Change RM (A1)' },
        placeholder: { bm: 'RM', en: 'RM' },
        unit: 'RM',
        accepted: [String(b6Change), fmtMoney(b6Change)],
        numericTarget: b6Change,
        marks: 1,
      },
    ],
    correctAnswerDisplay: `RM${fmtMoney(b6Change)}`,
    explanation: {
      bm: `Diskaun RM${b6Disc}, harga bayar RM${b6Sale}, baki = RM${b6Cash} − RM${b6Sale} = RM${b6Change}.`,
      en: `Discount RM${b6Disc}, sale price RM${b6Sale}, change RM${b6Change}.`,
    },
  });

  // B7: Volume / Water tank (3m)
  const vL = randInt(rng, 5, 10);
  const vW = randInt(rng, 4, 6);
  const vH = randInt(rng, 3, 5);
  const vVol = vL * vW * vH;
  const vBase = vL * vW;
  const vHalf = vVol / 2;
  qList.push({
    id: nextId('B'),
    section: 'B',
    questionNumber: qNum++,
    marks: 3,
    strandId: 'geometry',
    skillId: 'shapes_angles_perimeter',
    errorType: 'unit_error',
    prompt: {
      bm: `Sebuah akuarium kuboid berukuran panjang ${vL} cm, lebar ${vW} cm dan tinggi ${vH} cm. Kira luas tapak, jumlah isipadu penuh, dan separuh isipadu air di dalamnya.`,
      en: `A cuboid tank measures ${vL} cm long, ${vW} cm wide, and ${vH} cm tall. Find base area, full volume, and half the volume.`,
    },
    hint: {
      bm: 'Luas tapak = P × L. Isipadu = luas tapak × tinggi. Kemudian bahagi 2.',
      en: 'Base area = L × W. Volume = base × height. Then divide by 2.',
    },
    steps: [
      {
        id: 's1',
        label: { bm: 'Luas tapak cm² (M1)', en: 'Base area cm² (M1)' },
        placeholder: { bm: 'P × L', en: 'L × W' },
        unit: 'cm²',
        accepted: [String(vBase)],
        numericTarget: vBase,
        marks: 1,
      },
      {
        id: 's2',
        label: { bm: 'Isipadu penuh cm³ (M1)', en: 'Full volume cm³ (M1)' },
        placeholder: { bm: 'P × L × T', en: 'L × W × H' },
        unit: 'cm³',
        accepted: [String(vVol)],
        numericTarget: vVol,
        marks: 1,
      },
      {
        id: 's3',
        label: { bm: 'Separuh isipadu cm³ (A1)', en: 'Half volume cm³ (A1)' },
        placeholder: { bm: 'Isipadu ÷ 2', en: 'Volume ÷ 2' },
        unit: 'cm³',
        accepted: [String(vHalf)],
        numericTarget: vHalf,
        marks: 1,
      },
    ],
    correctAnswerDisplay: `${vHalf} cm³`,
    explanation: {
      bm: `Luas tapak = ${vBase} cm², isipadu = ${vVol} cm³, separuh = ${vHalf} cm³.`,
      en: `Base = ${vBase} cm², full = ${vVol} cm³, half = ${vHalf} cm³.`,
    },
  });

  // B8: Unit conversion drink jug + cups (3m)
  const jLitre = pick(rng, [1.5, 2.0, 2.5, 3.0]);
  const jMl = jLitre * 1000;
  const cupMl = 250;
  const drankMl = pick(rng, [250, 500]);
  const jRemMl = jMl - drankMl;
  const jCups = jRemMl / cupMl;
  qList.push({
    id: nextId('B'),
    section: 'B',
    questionNumber: qNum++,
    marks: 3,
    strandId: 'measurement',
    skillId: 'measurement_units',
    errorType: 'unit_error',
    prompt: {
      bm: `Sebuah balang mengandungi ${jLitre.toFixed(1)} ℓ air sirap. Selepas ${drankMl} mℓ diminum, baki dituang sama banyak ke dalam cawan ${cupMl} mℓ setiap satu. Berapa cawan dapat diisi?`,
      en: `A jar holds ${jLitre.toFixed(1)} L of syrup. After ${drankMl} mL is poured out, the rest fills ${cupMl} mL cups equally. How many cups are filled?`,
    },
    hint: {
      bm: 'Tukar liter kepada mℓ dahulu (× 1 000), tolak, kemudian bahagi 250 mℓ.',
      en: 'Convert L to mL first (× 1,000), subtract, then divide by 250 mL.',
    },
    steps: [
      {
        id: 's1',
        label: { bm: 'Tukar ke mℓ (M1)', en: 'Convert to mL (M1)' },
        placeholder: { bm: 'mℓ', en: 'mL' },
        unit: 'mℓ',
        accepted: [String(jMl)],
        numericTarget: jMl,
        marks: 1,
      },
      {
        id: 's2',
        label: { bm: 'Baki air mℓ (M1)', en: 'Remaining mL (M1)' },
        placeholder: { bm: 'mℓ', en: 'mL' },
        unit: 'mℓ',
        accepted: [String(jRemMl)],
        numericTarget: jRemMl,
        marks: 1,
      },
      {
        id: 's3',
        label: { bm: 'Bilangan cawan (A1)', en: 'Cups filled (A1)' },
        placeholder: { bm: 'Cawan', en: 'Cups' },
        accepted: [String(jCups)],
        numericTarget: jCups,
        marks: 1,
      },
    ],
    correctAnswerDisplay: String(jCups),
    explanation: {
      bm: `${jLitre.toFixed(1)} ℓ = ${jMl} mℓ; baki = ${jRemMl} mℓ; cawan = ${jRemMl} ÷ ${cupMl} = ${jCups}.`,
      en: `${jLitre.toFixed(1)} L = ${jMl} mL; left = ${jRemMl} mL; cups = ${jCups}.`,
    },
  });

  const sectionAMarks = qList.filter((q) => q.section === 'A').reduce((s, q) => s + q.marks, 0);
  const sectionBMarks = qList.filter((q) => q.section === 'B').reduce((s, q) => s + q.marks, 0);

  return {
    id: `uasa-proc-y${year}-${setCode.toLowerCase()}-${seed}`,
    setCode,
    seed,
    year,
    title: {
      bm: `Kertas UASA Sebenar 50 Markah · Tahun ${year} (Set ${setCode})`,
      en: `Authentic 50-Mark UASA Paper · Year ${year} (Set ${setCode})`,
    },
    subtitle: {
      bm: 'Bahagian A (26m) + Bahagian B (24m) dengan kotak jalan kerja & markah kaedah.',
      en: 'Section A (26m) + Section B (24m) with step-by-step working & method marks.',
    },
    durationMinutes: 75,
    sectionAMarks,
    sectionBMarks,
    totalMarks: sectionAMarks + sectionBMarks,
    questions: qList,
  };
}

function buildLowerPrimaryPaper(
  year: 1 | 2 | 3,
  seed: number,
  setCode: string
): ProceduralUasaPaper {
  const rng = mulberry32(seed + year * 733);
  const qList: ProceduralUasaQuestion[] = [];
  let qNum = 1;
  const nextId = (sec: 'A' | 'B') => `pu-y${year}-${setCode}-${seed}-${sec.toLowerCase()}${qNum}`;

  // Bahagian A: 8 × 2m = 16m
  const maxN = year === 1 ? 45 : year === 2 ? 120 : 450;
  for (let i = 0; i < 4; i += 1) {
    const x = randInt(rng, 14, maxN);
    const y = randInt(rng, 8, Math.max(18, Math.floor(maxN / 2)));
    const isAdd = i % 2 === 0;
    const top = Math.max(x, y);
    const bot = Math.min(x, y);
    const ans = isAdd ? x + y : top - bot;
    qList.push({
      id: nextId('A'),
      section: 'A',
      questionNumber: qNum++,
      marks: 2,
      strandId: 'numbers',
      skillId: isAdd ? 'add_regrouping' : 'sub_borrow',
      errorType: isAdd ? 'forgot_regroup' : 'borrow_not_reduce',
      prompt: {
        bm: isAdd ? `Hitung ${x} + ${y}.` : `Cari beza ${top} − ${bot}.`,
        en: isAdd ? `Calculate ${x} + ${y}.` : `Find the difference ${top} − ${bot}.`,
      },
      promptMath: isAdd ? `${x} + ${y}` : `${top} - ${bot}`,
      hint: {
        bm: isAdd ? 'Kira sa dahulu, bawa +1 jika lebih 9.' : 'Pinjam 1 puluh jika digit atas kecil.',
        en: isAdd ? 'Add ones first, carry +1 if over 9.' : 'Borrow 1 ten if top digit is smaller.',
      },
      steps: [
        {
          id: 's1',
          label: { bm: 'Langkah semakan (M1)', en: 'Working check (M1)' },
          placeholder: { bm: 'Tulis jawapan', en: 'Write answer' },
          accepted: [String(ans)],
          numericTarget: ans,
          marks: 1,
        },
        {
          id: 's2',
          label: { bm: 'Jawapan akhir (A1)', en: 'Final answer (A1)' },
          placeholder: { bm: 'Jawapan akhir', en: 'Final answer' },
          accepted: [String(ans)],
          numericTarget: ans,
          marks: 1,
        },
      ],
      correctAnswerDisplay: String(ans),
      explanation: {
        bm: isAdd ? `${x} + ${y} = ${ans}.` : `${top} − ${bot} = ${ans}.`,
        en: isAdd ? `${x} + ${y} = ${ans}.` : `${top} − ${bot} = ${ans}.`,
      },
    });
  }

  for (let i = 0; i < 4; i += 1) {
    const a = randInt(rng, 2, year === 1 ? 5 : 9);
    const b = randInt(rng, 2, year === 1 ? 5 : 8);
    const prod = a * b;
    qList.push({
      id: nextId('A'),
      section: 'A',
      questionNumber: qNum++,
      marks: 2,
      strandId: 'numbers',
      skillId: year === 1 ? 'add_sub_20' : 'sifir_2_9',
      errorType: 'careless_calc',
      prompt: {
        bm: year === 1
          ? `Ada ${a} bakul dengan ${b} biji epal setiap satu. Kira jumlah epal.`
          : `Hitung ${a} × ${b}.`,
        en: year === 1
          ? `There are ${a} baskets of ${b} apples each. Find total apples.`
          : `Calculate ${a} × ${b}.`,
      },
      promptMath: `${a} × ${b}`,
      hint: { bm: 'Tambah berulang sebanyak kumpulan yang diberi.', en: 'Add equal groups repeatedly.' },
      steps: [
        {
          id: 's1',
          label: { bm: 'Langkah kira (M1)', en: 'Working (M1)' },
          placeholder: { bm: 'Jawapan', en: 'Answer' },
          accepted: [String(prod)],
          numericTarget: prod,
          marks: 1,
        },
        {
          id: 's2',
          label: { bm: 'Jawapan akhir (A1)', en: 'Final answer (A1)' },
          placeholder: { bm: 'Jawapan', en: 'Answer' },
          accepted: [String(prod)],
          numericTarget: prod,
          marks: 1,
        },
      ],
      correctAnswerDisplay: String(prod),
      explanation: { bm: `${a} × ${b} = ${prod}.`, en: `${a} × ${b} = ${prod}.` },
    });
  }

  // Bahagian B: 4 × 3m + 1 × 2m = 14m (Total = 30m)
  for (let i = 0; i < 4; i += 1) {
    const start = randInt(rng, 18, 40) * (year === 3 ? 2 : 1);
    const bought = randInt(rng, 6, 15);
    const sum = start + bought;
    const given = randInt(rng, 5, 14);
    const rem = sum - given;
    qList.push({
      id: nextId('B'),
      section: 'B',
      questionNumber: qNum++,
      marks: 3,
      strandId: 'numbers',
      skillId: 'word_problems_kbat',
      errorType: 'operation_choice',
      prompt: {
        bm: `Amir ada ${start} pelekat. Dia beli lagi ${bought} pelekat, kemudian beri ${given} kepada kawannya. Berapa baki pelekat?`,
        en: `Amir has ${start} stickers. He buys ${bought} more, then gives ${given} away. How many are left?`,
      },
      hint: { bm: 'Tambah dahulu (+), kemudian tolak (−).', en: 'Add first (+), then subtract (−).' },
      steps: [
        {
          id: 's1',
          label: { bm: `${start} + ${bought} (M1)`, en: `${start} + ${bought} (M1)` },
          placeholder: { bm: 'Jumlah', en: 'Total' },
          accepted: [String(sum)],
          numericTarget: sum,
          marks: 1,
        },
        {
          id: 's2',
          label: { bm: 'Baki selepas beri (M1)', en: 'Left after giving (M1)' },
          placeholder: { bm: 'Baki', en: 'Left' },
          accepted: [String(rem)],
          numericTarget: rem,
          marks: 1,
        },
        {
          id: 's3',
          label: { bm: 'Jawapan akhir (A1)', en: 'Final answer (A1)' },
          placeholder: { bm: 'Jawapan', en: 'Answer' },
          accepted: [String(rem)],
          numericTarget: rem,
          marks: 1,
        },
      ],
      correctAnswerDisplay: String(rem),
      explanation: { bm: `${start} + ${bought} = ${sum}; ${sum} − ${given} = ${rem}.`, en: `${start} + ${bought} = ${sum}; ${sum} − ${given} = ${rem}.` },
    });
  }

  const paid = 10;
  const price = pick(rng, [3, 4, 6, 7]);
  const chg = paid - price;
  qList.push({
    id: nextId('B'),
    section: 'B',
    questionNumber: qNum++,
    marks: 2,
    strandId: 'money',
    skillId: 'money_change',
    errorType: 'operation_choice',
    prompt: {
      bm: `Buku berharga RM${price}. Ali bayar RM${paid}. Kira baki wangnya.`,
      en: `A book costs RM${price}. Ali pays RM${paid}. Find his change.`,
    },
    hint: { bm: 'Kira naik dari harga ke RM10.', en: 'Count up from price to RM10.' },
    steps: [
      {
        id: 's1',
        label: { bm: `RM${paid} − RM${price} (M1)`, en: `RM${paid} − RM${price} (M1)` },
        placeholder: { bm: 'RM', en: 'RM' },
        unit: 'RM',
        accepted: [String(chg), fmtMoney(chg)],
        numericTarget: chg,
        marks: 1,
      },
      {
        id: 's2',
        label: { bm: 'Baki akhir RM (A1)', en: 'Final change RM (A1)' },
        placeholder: { bm: 'RM', en: 'RM' },
        unit: 'RM',
        accepted: [String(chg), fmtMoney(chg)],
        numericTarget: chg,
        marks: 1,
      },
    ],
    correctAnswerDisplay: `RM${fmtMoney(chg)}`,
    explanation: { bm: `RM${paid} − RM${price} = RM${chg}.`, en: `RM${paid} − RM${price} = RM${chg}.` },
  });

  const sectionAMarks = qList.filter((q) => q.section === 'A').reduce((s, q) => s + q.marks, 0);
  const sectionBMarks = qList.filter((q) => q.section === 'B').reduce((s, q) => s + q.marks, 0);

  return {
    id: `uasa-proc-y${year}-${setCode.toLowerCase()}-${seed}`,
    setCode,
    seed,
    year,
    title: {
      bm: `Latih Tubi Berstruktur · Tahun ${year} (Set ${setCode})`,
      en: `Structured Drill Paper · Year ${year} (Set ${setCode})`,
    },
    subtitle: {
      bm: 'Kotak jalan kerja mudah untuk membina tabiat langkah tepat sejak awal.',
      en: 'Friendly working boxes to build strong step-by-step habits early.',
    },
    durationMinutes: 45,
    sectionAMarks,
    sectionBMarks,
    totalMarks: sectionAMarks + sectionBMarks,
    questions: qList,
  };
}

export function generateAuthenticUasaPaper(
  year: YearLevel,
  seed: number,
  setCode = 'A'
): ProceduralUasaPaper {
  if (year >= 4) {
    return buildUpperPrimaryPaper(year as 4 | 5 | 6, seed, setCode);
  }
  return buildLowerPrimaryPaper(year as 1 | 2 | 3, seed, setCode);
}
