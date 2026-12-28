import type { BilingualText, QuestQuestion, QuestVisualSpec, WorldId } from '../types/math';
import { balanceMcqQuestions } from '../utils/answerShuffle';

function createRng(seed: number): () => number {
  let s = (seed >>> 0) || 1337;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function randInt(rng: () => number, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

function pickOne<T>(rng: () => number, items: readonly T[]): T {
  return items[Math.floor(rng() * items.length)]!;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
}

function buildUniqueOptions(
  rng: () => number,
  correct: BilingualText,
  candidates: BilingualText[],
  fallbackGenerator?: (offset: number) => BilingualText
): { options: BilingualText[]; correctIndex: number } {
  const seenBm = new Set<string>([correct.bm.trim().toLowerCase()]);
  const seenEn = new Set<string>([correct.en.trim().toLowerCase()]);
  const distractors: BilingualText[] = [];

  for (const cand of candidates) {
    const kBm = cand.bm.trim().toLowerCase();
    const kEn = cand.en.trim().toLowerCase();
    if (!seenBm.has(kBm) && !seenEn.has(kEn)) {
      seenBm.add(kBm);
      seenEn.add(kEn);
      distractors.push(cand);
      if (distractors.length === 3) break;
    }
  }

  let step = 1;
  while (distractors.length < 3 && step < 40) {
    const fb = fallbackGenerator
      ? fallbackGenerator(step)
      : { bm: `${correct.bm} (+${step})`, en: `${correct.en} (+${step})` };
    const kBm = fb.bm.trim().toLowerCase();
    const kEn = fb.en.trim().toLowerCase();
    if (!seenBm.has(kBm) && !seenEn.has(kEn)) {
      seenBm.add(kBm);
      seenEn.add(kEn);
      distractors.push(fb);
    }
    step += 1;
  }

  const all = [correct, ...distractors];
  // Fisher-Yates shuffle
  for (let i = all.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = all[i]!;
    all[i] = all[j]!;
    all[j] = tmp;
  }
  const correctIndex = all.findIndex((item) => item.bm === correct.bm && item.en === correct.en);
  return { options: all, correctIndex: Math.max(0, correctIndex) };
}

function numOptions(
  rng: () => number,
  correctVal: number,
  deltas: number[],
  minAllowed = 0,
  unitBm = '',
  unitEn = ''
): { options: BilingualText[]; correctIndex: number } {
  const fmt = (n: number): BilingualText => ({
    bm: unitBm ? `${n} ${unitBm}` : `${n}`,
    en: unitEn ? `${n} ${unitEn}` : `${n}`,
  });
  const cands = deltas
    .map((d) => correctVal + d)
    .filter((v) => v >= minAllowed && v !== correctVal)
    .map(fmt);
  return buildUniqueOptions(rng, fmt(correctVal), cands, (offset) => fmt(correctVal + offset + 5));
}

function rmOptions(rng: () => number, correctRm: number, deltas: number[]): { options: BilingualText[]; correctIndex: number } {
  const fmt = (n: number): BilingualText => {
    const str = Number.isInteger(n) ? `RM${n}` : `RM${n.toFixed(2)}`;
    return { bm: str, en: str };
  };
  const cands = deltas
    .map((d) => Number((correctRm + d).toFixed(2)))
    .filter((v) => v > 0 && v !== correctRm)
    .map(fmt);
  return buildUniqueOptions(rng, fmt(correctRm), cands, (offset) => fmt(correctRm + offset * 2));
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function buildQuestion(
  _rng: () => number,
  id: string,
  prompt: BilingualText,
  visual: QuestVisualSpec,
  builtOpts: { options: BilingualText[]; correctIndex: number },
  hint1: BilingualText,
  hint2: BilingualText,
  explanation: BilingualText,
  promptMath?: string
): QuestQuestion {
  return {
    id,
    prompt,
    promptMath,
    visual,
    options: builtOpts.options,
    correctIndex: builtOpts.correctIndex,
    hint1,
    hint2,
    explanation,
  };
}

// =========================================================================
// WORLD 0 — Starter Island (Counting 1-10, Comparing 1-20, Bonds to 10)
// =========================================================================
function genW0S1(rng: () => number, idx: number): QuestQuestion {
  const n = [3, 5, 7, 8, 10][idx % 5]! + (idx % 2 === 0 ? 0 : randInt(rng, -1, 1));
  const count = Math.max(1, Math.min(10, n));
  return buildQuestion(
    rng,
    `w0-s1-${idx}`,
    {
      bm: 'Berapakah bilangan titik hijau di dalam Bingkai-10 ini?',
      en: 'How many green dots are inside this Ten-Frame?',
    },
    { kind: 'ten-frame', count, max: 10 },
    numOptions(rng, count, [-2, -1, 1, 2, 3], 1),
    count <= 5
      ? {
          bm: 'Kira titik hijau di baris atas satu demi satu dari kiri ke kanan.',
          en: 'Count the green dots on the top row one by one from left to right.',
        }
      : {
          bm: 'Baris atas yang penuh mempunyai 5 titik. Kira terus dari baris bawah jika ada.',
          en: 'A full top row has 5 dots. Count on from 5 for any dots on the bottom row.',
        },
    {
      bm: count <= 5 ? `Kira satu demi satu dari 1 hingga ${count}.` : `5 di baris atas + ${count - 5} di baris bawah = ${count}.`,
      en: count <= 5 ? `Count one by one from 1 up to ${count}.` : `5 on top + ${count - 5} on the bottom = ${count}.`,
    },
    {
      bm: `Terdapat ${count} titik hijau di dalam bingkai sepuluh.`,
      en: `There are ${count} green dots in the Ten-Frame.`,
    }
  );
}

function genW0S2(rng: () => number, idx: number): QuestQuestion {
  if (idx % 2 === 0) {
    const a = randInt(rng, 4, 14);
    const diff = randInt(rng, 2, 5);
    const b = a + diff;
    const askBigger = idx === 0 || idx === 4;
    const ans = askBigger ? b : a;
    const other = askBigger ? a : b;
    const cands: BilingualText[] = [
      { bm: `${other}`, en: `${other}` },
      { bm: `${a + b}`, en: `${a + b}` },
      { bm: `${Math.max(1, diff)}`, en: `${Math.max(1, diff)}` },
    ];
    return buildQuestion(
      rng,
      `w0-s2-${idx}`,
      {
        bm: askBigger
          ? `Bandingkan ${a} (hijau) dan ${b} (amber). Nombor manakah yang LEBIH BESAR?`
          : `Bandingkan ${a} (hijau) dan ${b} (amber). Nombor manakah yang LEBIH KECIL?`,
        en: askBigger
          ? `Compare ${a} (green) and ${b} (amber). Which number is GREATER?`
          : `Compare ${a} (green) and ${b} (amber). Which number is SMALLER?`,
      },
      { kind: 'ten-frame', count: a, compareCount: b, max: 20 },
      buildUniqueOptions(rng, { bm: `${ans}`, en: `${ans}` }, cands, (o) => ({ bm: `${ans + o + 10}`, en: `${ans + o + 10}` })),
      {
        bm: 'Bandingkan bilangan titik yang terisi di sebelah kiri dan kanan.',
        en: 'Compare how full the left frame is against the right frame.',
      },
      {
        bm: askBigger
          ? `${b} mempunyai ${diff} titik lebih banyak daripada ${a}.`
          : `${a} mempunyai ${diff} titik lebih sedikit daripada ${b}.`,
        en: askBigger
          ? `${b} has ${diff} more dots than ${a}.`
          : `${a} has ${diff} fewer dots than ${b}.`,
      },
      {
        bm: askBigger ? `${b} lebih besar daripada ${a}.` : `${a} lebih kecil daripada ${b}.`,
        en: askBigger ? `${b} is greater than ${a}.` : `${a} is smaller than ${b}.`,
      }
    );
  }
  const start = randInt(rng, 5, 14);
  const missing = start + 2;
  return buildQuestion(
    rng,
    `w0-s2-${idx}`,
    {
      bm: `Lengkapkan urutan menaik ini: ${start}, ${start + 1}, [ ? ], ${start + 3}`,
      en: `Complete this counting-up sequence: ${start}, ${start + 1}, [ ? ], ${start + 3}`,
    },
    { kind: 'number-line', min: start - 1, max: start + 5, start: start + 1, jump: 1, showJump: true, maskValue: missing },
    numOptions(rng, missing, [-2, -1, 1, 2], 1),
    {
      bm: 'Urutan menaik bermaksud setiap langkah bertambah 1 (+1).',
      en: 'Counting up means each step increases by 1 (+1).',
    },
    {
      bm: `Selepas ${start + 1} dan sebelum ${start + 3} ialah ${missing}.`,
      en: `Right after ${start + 1} and before ${start + 3} is ${missing}.`,
    },
    {
      bm: `${start + 1} + 1 = ${missing}, diikuti oleh ${start + 3}.`,
      en: `${start + 1} + 1 = ${missing}, followed by ${start + 3}.`,
    }
  );
}

function genW0S3(rng: () => number, idx: number): QuestQuestion {
  const filled = [2, 4, 6, 7, 9][idx % 5]!;
  const missing = 10 - filled;
  return buildQuestion(
    rng,
    `w0-s3-${idx}`,
    {
      bm: `Ada ${filled} titik hijau. Berapa titik lagi diperlukan untuk menjadikan 10?`,
      en: `There are ${filled} green dots. How many more dots make 10?`,
    },
    { kind: 'ten-frame', count: filled, highlightCount: missing, max: 10 },
    numOptions(rng, missing, [-2, -1, 1, 2, 3], 1),
    {
      bm: 'Kira petak kosong yang tinggal di dalam Bingkai-10!',
      en: 'Count the empty squares left inside the Ten-Frame!',
    },
    {
      bm: `Pasangan 10: ${filled} + ${missing} = 10.`,
      en: `Number bond to 10: ${filled} + ${missing} = 10.`,
    },
    {
      bm: `${filled} ditambah ${missing} melengkapkan kesemua 10 petak.`,
      en: `${filled} plus ${missing} fills all 10 squares.`,
    },
    `${filled} + ? = 10`
  );
}

function genW0S4(rng: () => number, idx: number): QuestQuestion {
  if (idx < 2) return genW0S1(rng, idx + 2);
  if (idx < 4) return genW0S2(rng, idx);
  return genW0S3(rng, idx);
}

// =========================================================================
// WORLD 1 — Year 1 Valley
// =========================================================================
function genW1S1(rng: () => number, idx: number): QuestQuestion {
  const a = randInt(rng, 4, 11);
  const b = randInt(rng, 3, 8);
  const sum = a + b;
  return buildQuestion(
    rng,
    `w1-s1-${idx}`,
    {
      bm: `Mula pada ${a}, kemudian lompat ke hadapan ${b} langkah. Apakah jawapannya?`,
      en: `Start at ${a}, then hop forward ${b} steps. What is the sum?`,
    },
    { kind: 'number-line', min: 0, max: 20, start: a, jump: b, showJump: true },
    numOptions(rng, sum, [-2, -1, 1, 2], 1),
    {
      bm: 'Gunakan teknik "simpan nombor besar dalam kepala, bilang terus jari".',
      en: 'Keep the bigger number in mind and count forward on the number line.',
    },
    {
      bm: `Dari ${a}, bilang ke hadapan ${b} kali: ${Array.from({ length: b }, (_, k) => a + k + 1).join(', ')}.`,
      en: `From ${a}, count forward ${b} steps: ${Array.from({ length: b }, (_, k) => a + k + 1).join(', ')}.`,
    },
    {
      bm: `${a} + ${b} = ${sum}.`,
      en: `${a} + ${b} = ${sum}.`,
    },
    `${a} + ${b} = ?`
  );
}

function genW1S2(rng: () => number, idx: number): QuestQuestion {
  const start = randInt(rng, 11, 19);
  const take = randInt(rng, 3, 8);
  const ans = start - take;
  return buildQuestion(
    rng,
    `w1-s2-${idx}`,
    {
      bm: `Mula pada ${start}, kemudian undur ke belakang ${take} langkah. Berapakah bakinya?`,
      en: `Start at ${start}, then hop backward ${take} steps. How many remain?`,
    },
    { kind: 'number-line', min: 0, max: 20, start, jump: -take, showJump: true },
    numOptions(rng, ans, [-2, -1, 1, 2], 0),
    {
      bm: 'Tolak bermaksud gerak ke KIRI pada garis nombor.',
      en: 'Subtraction means hopping LEFT on the number line.',
    },
    {
      bm: `Undur ${take} langkah dari ${start} membawa anda tepat ke nombor ${ans}.`,
      en: `Stepping back ${take} from ${start} lands directly on ${ans}.`,
    },
    {
      bm: `${start} - ${take} = ${ans}.`,
      en: `${start} - ${take} = ${ans}.`,
    },
    `${start} - ${take} = ?`
  );
}

function genW1S3(rng: () => number, idx: number): QuestQuestion {
  if (idx % 2 === 0) {
    const tens = randInt(rng, 2, 5);
    const ones = randInt(rng, 1, 9);
    const val = tens * 10 + ones;
    return buildQuestion(
      rng,
      `w1-s3-${idx}`,
      {
        bm: `Ada ${tens} batang puluh dan ${ones} kiub sa. Apakah nombor yang ditunjukkan?`,
        en: `There are ${tens} tens rods and ${ones} ones cubes. What number is shown?`,
      },
      { kind: 'base-ten', value: val },
      buildUniqueOptions(
        rng,
        { bm: `${val}`, en: `${val}` },
        [
          { bm: `${ones * 10 + tens}`, en: `${ones * 10 + tens}` },
          { bm: `${tens + ones}`, en: `${tens + ones}` },
          { bm: `${val + 10}`, en: `${val + 10}` },
        ],
        (o) => ({ bm: `${val + o}`, en: `${val + o}` })
      ),
      {
        bm: '1 batang panjang mewakili 10 (puluh). Kira bilangan batang dahulu!',
        en: 'Each long rod equals 10 (tens). Count the tens rods first!',
      },
      {
        bm: `${tens} puluh = ${tens * 10}, ditambah ${ones} sa menjadi ${val}.`,
        en: `${tens} tens = ${tens * 10}, plus ${ones} ones equals ${val}.`,
      },
      {
        bm: `${tens * 10} + ${ones} = ${val}.`,
        en: `${tens * 10} + ${ones} = ${val}.`,
      }
    );
  }
  const cases = [
    { num: 1, den: 2, bm: 'satu perdua (separuh)', en: 'one half' },
    { num: 1, den: 4, bm: 'satu perempat (suku)', en: 'one quarter' },
    { num: 3, den: 4, bm: 'tiga perempat', en: 'three quarters' },
  ];
  const pick = cases[idx % cases.length]!;
  return buildQuestion(
    rng,
    `w1-s3-${idx}`,
    {
      bm: 'Apakah pecahan bagi bahagian yang berlorek?',
      en: 'What fraction of the shape is shaded?',
    },
    { kind: 'fraction-visual', mode: 'pie', num: pick.num, den: pick.den },
    buildUniqueOptions(
      rng,
      { bm: `frac(${pick.num},${pick.den}) (${pick.bm})`, en: `frac(${pick.num},${pick.den}) (${pick.en})` },
      [
        { bm: 'frac(1,2) (satu perdua)', en: 'frac(1,2) (one half)' },
        { bm: 'frac(1,4) (satu perempat)', en: 'frac(1,4) (one quarter)' },
        { bm: 'frac(3,4) (tiga perempat)', en: 'frac(3,4) (three quarters)' },
        { bm: 'frac(2,3) (dua pertiga)', en: 'frac(2,3) (two thirds)' },
      ]
    ),
    {
      bm: 'Nombor atas ialah bilangan bahagian berlorek; nombor bawah ialah jumlah semua bahagian sama besar.',
      en: 'Top number = shaded parts; bottom number = total equal parts.',
    },
    {
      bm: `Ada ${pick.num} bahagian berlorek daripada ${pick.den} bahagian keseluruhan.`,
      en: `There are ${pick.num} shaded parts out of ${pick.den} equal parts.`,
    },
    {
      bm: `Pecahan berlorek ialah frac(${pick.num},${pick.den}) iaitu ${pick.bm}.`,
      en: `The shaded fraction is frac(${pick.num},${pick.den}) (${pick.en}).`,
    }
  );
}

function genW1S4(rng: () => number, idx: number): QuestQuestion {
  if (idx < 2) {
    const a = randInt(rng, 21, 35);
    const b = randInt(rng, 11, 14);
    const sum = a + b;
    return buildQuestion(
      rng,
      `w1-s4-${idx}`,
      { bm: `Hitung jumlah: ${a} + ${b}`, en: `Calculate the total: ${a} + ${b}` },
      { kind: 'base-ten', value: a, secondValue: b, operation: '+' },
      numOptions(rng, sum, [-10, -2, 2, 10], 1),
      { bm: 'Tambahkan nilai sa dahulu, kemudian tambahkan nilai puluh.', en: 'Add the ones first, then add the tens.' },
      { bm: `(${Math.floor(a / 10) * 10} + ${Math.floor(b / 10) * 10}) + (${a % 10} + ${b % 10}) = ${sum}.`, en: `(${Math.floor(a / 10) * 10} + ${Math.floor(b / 10) * 10}) + (${a % 10} + ${b % 10}) = ${sum}.` },
      { bm: `${a} + ${b} = ${sum}.`, en: `${a} + ${b} = ${sum}.` },
      `${a} + ${b} = ?`
    );
  }
  if (idx < 4) {
    const notes = idx === 2 ? [5, 1, 1] : [5, 1, 1, 1];
    const total = notes.reduce((s, n) => s + n, 0);
    return buildQuestion(
      rng,
      `w1-s4-${idx}`,
      { bm: 'Berapakah jumlah wang kertas Malaysia yang ditunjukkan?', en: 'What is the total Malaysian Ringgit shown?' },
      { kind: 'money-clock', mode: 'money', notes, coins: [] },
      rmOptions(rng, total, [-2, -1, 1, 3]),
      { bm: 'Mulakan dengan wang kertas hijau RM5, kemudian tambah RM1 satu per satu.', en: 'Start with the green RM5 note, then add RM1 notes one by one.' },
      { bm: `${notes.map((n) => `RM${n}`).join(' + ')} = RM${total}.`, en: `${notes.map((n) => `RM${n}`).join(' + ')} = RM${total}.` },
      { bm: `Jumlah nilai wang ialah RM${total}.`, en: `The total amount is RM${total}.` }
    );
  }
  const hr = idx === 4 ? 3 : 8;
  return buildQuestion(
    rng,
    `w1-s4-${idx}`,
    { bm: 'Pukul berapakah yang ditunjukkan pada jam ini?', en: 'What time does this clock show?' },
    { kind: 'money-clock', mode: 'clock', hour: hr, minute: 0 },
    buildUniqueOptions(
      rng,
      { bm: `${hr}:00`, en: `${hr}:00` },
      [
        { bm: `12:0${hr}`, en: `12:0${hr}` },
        { bm: `${hr + 1}:00`, en: `${hr + 1}:00` },
        { bm: `${hr}:30`, en: `${hr}:30` },
      ]
    ),
    { bm: 'Jarum pendek menunjuk jam; jarum panjang di angka 12 bermaksud tepat (:00).', en: 'Short hand points to the hour; long hand on 12 means o’clock (:00).' },
    { bm: `Jarum pendek pada ${hr} dan jarum panjang pada 12 = ${hr}:00.`, en: `Short hand on ${hr} and long hand on 12 = ${hr}:00.` },
    { bm: `Masa ialah pukul ${hr}:00.`, en: `The time is ${hr}:00.` }
  );
}

// =========================================================================
// WORLD 2 — Year 2 Rainforest
// =========================================================================
function genW2S1(rng: () => number, idx: number): QuestQuestion {
  const isAdd = idx % 2 === 0;
  if (isAdd) {
    const a = randInt(rng, 25, 48);
    const b = randInt(rng, 16, 37);
    const ans = a + b;
    return buildQuestion(
      rng,
      `w2-s1-${idx}`,
      { bm: `Hitung dengan mengumpul semula: ${a} + ${b}`, en: `Calculate with regrouping: ${a} + ${b}` },
      { kind: 'base-ten', value: a, secondValue: b, operation: '+', showRegroup: true },
      numOptions(rng, ans, [-10, -1, 1, 10], 10),
      { bm: 'Jika jumlah blok sa ialah 10 atau lebih, tukar 10 sa menjadi 1 puluh!', en: 'If the ones cubes reach 10 or more, trade 10 ones for 1 ten!' },
      { bm: `Sa: ${a % 10} + ${b % 10} = ${(a % 10) + (b % 10)}. Puluh: ${Math.floor(a / 10)} + ${Math.floor(b / 10)}.`, en: `Ones: ${a % 10} + ${b % 10} = ${(a % 10) + (b % 10)}. Tens: ${Math.floor(a / 10)} + ${Math.floor(b / 10)}.` },
      { bm: `${a} + ${b} = ${ans}.`, en: `${a} + ${b} = ${ans}.` },
      `${a} + ${b} = ?`
    );
  }
  const big = randInt(rng, 52, 84);
  const small = randInt(rng, 16, 38);
  const ans = big - small;
  return buildQuestion(
    rng,
    `w2-s1-${idx}`,
    { bm: `Tolak dengan pinjam puluh: ${big} - ${small}`, en: `Subtract with regrouping: ${big} - ${small}` },
    { kind: 'base-ten', value: big, secondValue: small, operation: '-', showRegroup: true },
    numOptions(rng, ans, [-10, -2, 2, 10], 1),
    { bm: 'Pinjam 1 puluh (10 sa) apabila digit sa atas lebih kecil daripada bawah.', en: 'Regroup 1 ten into 10 ones if the top ones digit is smaller.' },
    { bm: `Kira ${big} - ${Math.floor(small / 10) * 10} = ${big - Math.floor(small / 10) * 10}, kemudian tolak ${small % 10} = ${ans}.`, en: `Subtract ${Math.floor(small / 10) * 10} first, then subtract ${small % 10} to get ${ans}.` },
    { bm: `${big} - ${small} = ${ans}.`, en: `${big} - ${small} = ${ans}.` },
    `${big} - ${small} = ?`
  );
}

function genW2S2(rng: () => number, idx: number): QuestQuestion {
  const cols = pickOne(rng, [2, 5, 10]);
  const rows = randInt(rng, 3, 7);
  const ans = rows * cols;
  return buildQuestion(
    rng,
    `w2-s2-${idx}`,
    {
      bm: `Ada ${rows} baris dengan ${cols} petak setiap baris. Berapakah ${rows} × ${cols}?`,
      en: `There are ${rows} rows of ${cols} tiles each. What is ${rows} × ${cols}?`,
    },
    { kind: 'array-groups', rows, cols, mode: 'multiply' },
    numOptions(rng, ans, [-cols, -2, cols, cols * 2], 2),
    {
      bm: `Tambah berulang sebanyak ${rows} kali: ${Array(rows).fill(cols).join(' + ')}.`,
      en: `Use repeated addition ${rows} times: ${Array(rows).fill(cols).join(' + ')}.`,
    },
    {
      bm: `Bilang lompat ${cols}-${cols} sebanyak ${rows} kali sehingga ${ans}.`,
      en: `Skip-count by ${cols}s ${rows} times to reach ${ans}.`,
    },
    {
      bm: `${rows} × ${cols} = ${ans}.`,
      en: `${rows} × ${cols} = ${ans}.`,
    },
    `${rows} × ${cols} = ?`
  );
}

function genW2S3(rng: () => number, idx: number): QuestQuestion {
  if (idx % 2 === 0) {
    const cols = pickOne(rng, [3, 4]);
    const rows = randInt(rng, 3, 7);
    const ans = rows * cols;
    return buildQuestion(
      rng,
      `w2-s3-${idx}`,
      { bm: `Lihat grid ${rows} baris × ${cols} lajur. Hitung ${rows} × ${cols}.`, en: `Look at the ${rows} × ${cols} grid. Find ${rows} × ${cols}.` },
      { kind: 'array-groups', rows, cols, mode: 'multiply' },
      numOptions(rng, ans, [-cols, -1, cols, cols + 2], 3),
      { bm: `Setiap baris ada ${cols} petak. Kira baris demi baris.`, en: `Each row holds ${cols} squares. Count row by row.` },
      { bm: `${rows} kumpulan ${cols} = ${ans}.`, en: `${rows} groups of ${cols} = ${ans}.` },
      { bm: `${rows} × ${cols} = ${ans}.`, en: `${rows} × ${cols} = ${ans}.` },
      `${rows} × ${cols} = ?`
    );
  }
  const groups = pickOne(rng, [3, 4, 5]);
  const perGroup = randInt(rng, 3, 6);
  const total = groups * perGroup;
  return buildQuestion(
    rng,
    `w2-s3-${idx}`,
    {
      bm: `${total} biji buah diagihkan sama rata kepada ${groups} bakul. Berapa biji dalam setiap bakul?`,
      en: `${total} fruits are shared equally into ${groups} baskets. How many in each basket?`,
    },
    { kind: 'array-groups', rows: groups, cols: perGroup, mode: 'divide' },
    numOptions(rng, perGroup, [-2, -1, 1, 2], 1),
    { bm: `Tanya diri anda: ${groups} × ? = ${total}.`, en: `Ask yourself: ${groups} × ? = ${total}.` },
    { bm: `Lihat setiap baris warna pada gambar — setiap baris ada ${perGroup} petak.`, en: `Look at one color row in the diagram — each row has ${perGroup} tiles.` },
    { bm: `${total} ÷ ${groups} = ${perGroup}.`, en: `${total} ÷ ${groups} = ${perGroup}.` },
    `${total} ÷ ${groups} = ?`
  );
}

function genW2S4(rng: () => number, idx: number): QuestQuestion {
  if (idx < 2) return genW2S2(rng, idx + 3);
  if (idx < 4) {
    const notes = idx === 2 ? [50, 10, 5] : [20, 20, 5, 1];
    const total = notes.reduce((s, n) => s + n, 0);
    return buildQuestion(
      rng,
      `w2-s4-${idx}`,
      { bm: 'Hitung jumlah wang kertas berikut:', en: 'Calculate the total value of these Ringgit notes:' },
      { kind: 'money-clock', mode: 'money', notes, coins: [] },
      rmOptions(rng, total, [-10, -5, 5, 10]),
      { bm: 'Jumlahkan wang kertas bernilai paling besar dahulu.', en: 'Add the largest notes first.' },
      { bm: `${notes.map((n) => `RM${n}`).join(' + ')} = RM${total}.`, en: `${notes.map((n) => `RM${n}`).join(' + ')} = RM${total}.` },
      { bm: `Jumlah wang ialah RM${total}.`, en: `Total money is RM${total}.` }
    );
  }
  const hr = idx === 4 ? 4 : 9;
  const min = idx === 4 ? 15 : 45;
  return buildQuestion(
    rng,
    `w2-s4-${idx}`,
    { bm: 'Apakah waktu yang ditunjukkan oleh jam analog ini?', en: 'What time is shown on this analog clock?' },
    { kind: 'money-clock', mode: 'clock', hour: hr, minute: min },
    buildUniqueOptions(
      rng,
      { bm: `${hr}:${pad2(min)}`, en: `${hr}:${pad2(min)}` },
      [
        { bm: `${hr}:0${min === 15 ? 3 : 9}`, en: `${hr}:0${min === 15 ? 3 : 9}` },
        { bm: `${hr + 1}:${pad2(min)}`, en: `${hr + 1}:${pad2(min)}` },
        { bm: `${hr}:${pad2(min === 15 ? 45 : 15)}`, en: `${hr}:${pad2(min === 15 ? 45 : 15)}` },
      ]
    ),
    { bm: 'Setiap nombor pada jam bersamaan 5 minit apabila jarum panjang bergerak.', en: 'Each clock number equals 5 minutes for the long minute hand.' },
    { bm: `Jarum panjang di angka ${min / 5} bermaksud ${min / 5} × 5 = ${min} minit.`, en: `Minute hand on ${min / 5} means ${min / 5} × 5 = ${min} minutes.` },
    { bm: `Jam menunjukkan ${hr}:${pad2(min)}.`, en: `The clock shows ${hr}:${pad2(min)}.` }
  );
}

// =========================================================================
// WORLD 3 — Year 3 Bridge
// =========================================================================
function genW3S1(rng: () => number, idx: number): QuestQuestion {
  const a = [6, 7, 8, 9, 7][idx % 5]!;
  const b = [4, 6, 7, 8, 9][idx % 5]!;
  const ans = a * b;
  const split5 = 5 * b;
  const splitRem = (a - 5) * b;
  return buildQuestion(
    rng,
    `w3-s1-${idx}`,
    { bm: `Gunakan pecahan petak untuk mencari ${a} × ${b}:`, en: `Use the visual grid split to find ${a} × ${b}:` },
    { kind: 'array-groups', rows: a, cols: b, mode: 'multiply' },
    numOptions(rng, ans, [-b, -2, b, 6], 10),
    { bm: `Pecahkan ${a} baris kepada 5 baris + ${a - 5} baris!`, en: `Split ${a} rows into 5 rows + ${a - 5} rows!` },
    { bm: `(5 × ${b}) + (${a - 5} × ${b}) = ${split5} + ${splitRem} = ${ans}.`, en: `(5 × ${b}) + (${a - 5} × ${b}) = ${split5} + ${splitRem} = ${ans}.` },
    { bm: `${a} × ${b} = ${ans}.`, en: `${a} × ${b} = ${ans}.` },
    `${a} × ${b} = ?`
  );
}

function genW3S2(rng: () => number, idx: number): QuestQuestion {
  const divisor = pickOne(rng, [3, 4, 5, 6]);
  const quotient = randInt(rng, 3, 6);
  const rem = randInt(rng, 1, divisor - 1);
  const total = divisor * quotient + rem;
  const ansText: BilingualText = {
    bm: `${quotient} baki ${rem}`,
    en: `${quotient} remainder ${rem}`,
  };
  return buildQuestion(
    rng,
    `w3-s2-${idx}`,
    {
      bm: `${total} pengembara menaiki sampan yang memuatkan ${divisor} orang setiap satu. Berapakah hasil bahagi dan bakinya?`,
      en: `${total} explorers board boats that hold ${divisor} people each. What is the quotient and remainder?`,
    },
    { kind: 'array-groups', rows: quotient, cols: divisor, mode: 'divide', remainder: rem },
    buildUniqueOptions(rng, ansText, [
      { bm: `${quotient - 1} baki ${rem + divisor}`, en: `${quotient - 1} remainder ${rem + divisor}` },
      { bm: `${quotient} baki ${rem + 1}`, en: `${quotient} remainder ${rem + 1}` },
      { bm: `${quotient + 1} baki ${Math.max(0, rem - 1)}`, en: `${quotient + 1} remainder ${Math.max(0, rem - 1)}` },
    ]),
    { bm: `Cari hasil darab sifir ${divisor} yang paling hampir tetapi tidak melebihi ${total}.`, en: `Find the closest multiple of ${divisor} not exceeding ${total}.` },
    { bm: `${quotient} × ${divisor} = ${quotient * divisor}. Baki = ${total} - ${quotient * divisor} = ${rem}.`, en: `${quotient} × ${divisor} = ${quotient * divisor}. Remainder = ${total} - ${quotient * divisor} = ${rem}.` },
    { bm: `${total} ÷ ${divisor} = ${quotient} baki ${rem}.`, en: `${total} ÷ ${divisor} = ${quotient} remainder ${rem}.` },
    `${total} ÷ ${divisor} = ?`
  );
}

function genW3S3(rng: () => number, idx: number): QuestQuestion {
  const cases = [
    { num: 25, den: 100, eq: 'frac(1,4)', dec: '0.25', pct: '25%' },
    { num: 50, den: 100, eq: 'frac(1,2)', dec: '0.5', pct: '50%' },
    { num: 75, den: 100, eq: 'frac(3,4)', dec: '0.75', pct: '75%' },
    { num: 40, den: 100, eq: 'frac(2,5)', dec: '0.4', pct: '40%' },
    { num: 60, den: 100, eq: 'frac(3,5)', dec: '0.6', pct: '60%' },
  ];
  const pick = cases[idx % cases.length]!;
  return buildQuestion(
    rng,
    `w3-s3-${idx}`,
    {
      bm: `${pick.num} daripada 100 petak telah diwarnakan. Apakah nilai peratus dan perpuluhannya?`,
      en: `${pick.num} out of 100 squares are shaded. What are the percentage and decimal?`,
    },
    { kind: 'fraction-visual', mode: 'grid100', num: pick.num, den: 100 },
    buildUniqueOptions(
      rng,
      { bm: `${pick.pct} = ${pick.dec}`, en: `${pick.pct} = ${pick.dec}` },
      [
        { bm: `${pick.num / 10}% = ${pick.dec}`, en: `${pick.num / 10}% = ${pick.dec}` },
        { bm: `${pick.pct} = 0.0${pick.num / 10}`, en: `${pick.pct} = 0.0${pick.num / 10}` },
        { bm: `${100 - pick.num}% = ${((100 - pick.num) / 100).toFixed(2)}`, en: `${100 - pick.num}% = ${((100 - pick.num) / 100).toFixed(2)}` },
      ]
    ),
    { bm: '"Peratus" bermaksud "per seratus" (daripada 100 petak).', en: '"Percent" literally means "out of 100" squares.' },
    { bm: `${pick.num} petak daripada 100 = ${pick.pct}, dan ${pick.num} ÷ 100 = ${pick.dec}.`, en: `${pick.num} out of 100 = ${pick.pct}, and ${pick.num} ÷ 100 = ${pick.dec}.` },
    { bm: `frac(${pick.num},100) = ${pick.eq} = ${pick.dec} = ${pick.pct}.`, en: `frac(${pick.num},100) = ${pick.eq} = ${pick.dec} = ${pick.pct}.` }
  );
}

function genW3S4(rng: () => number, idx: number): QuestQuestion {
  if (idx < 2) return genW3S1(rng, idx + 2);
  if (idx < 4) {
    const meters = idx === 2 ? 3 : 5;
    const extraCm = idx === 2 ? 40 : 25;
    const totalCm = meters * 100 + extraCm;
    return buildQuestion(
      rng,
      `w3-s4-${idx}`,
      { bm: `Tukarkan ${meters} m ${extraCm} cm kepada unit cm sahaja.`, en: `Convert ${meters} m ${extraCm} cm into cm only.` },
      { kind: 'number-line', min: 0, max: 600, start: meters * 100, jump: extraCm, showJump: true },
      numOptions(rng, totalCm, [-100, -10, 10, 100], 50, 'cm', 'cm'),
      { bm: 'Ingat tangga unit: 1 m = 100 cm.', en: 'Remember the unit rule: 1 m = 100 cm.' },
      { bm: `${meters} × 100 cm = ${meters * 100} cm. Tambah ${extraCm} cm.`, en: `${meters} × 100 cm = ${meters * 100} cm. Add ${extraCm} cm.` },
      { bm: `${meters * 100} cm + ${extraCm} cm = ${totalCm} cm.`, en: `${meters * 100} cm + ${extraCm} cm = ${totalCm} cm.` }
    );
  }
  const kg = idx === 4 ? 2 : 4;
  const g = idx === 4 ? 500 : 250;
  const totalG = kg * 1000 + g;
  return buildQuestion(
    rng,
    `w3-s4-${idx}`,
    { bm: `Berapakah jumlah jisim ${kg} kg ${g} g dalam gram (g)?`, en: `What is ${kg} kg ${g} g in grams (g)?` },
    { kind: 'number-line', min: 0, max: 5000, start: kg * 1000, jump: g, showJump: true },
    numOptions(rng, totalG, [-500, -100, 500, 1000], 500, 'g', 'g'),
    { bm: '1 kg bersamaan 1 000 g (darab 1 000).', en: '1 kg equals 1 000 g (multiply by 1 000).' },
    { bm: `${kg} × 1 000 g = ${kg * 1000} g, kemudian + ${g} g.`, en: `${kg} × 1 000 g = ${kg * 1000} g, then + ${g} g.` },
    { bm: `${kg * 1000} + ${g} = ${totalG} g.`, en: `${kg * 1000} + ${g} = ${totalG} g.` }
  );
}

// =========================================================================
// WORLD 4 — Year 4 Citadel
// =========================================================================
function genW4S1(rng: () => number, idx: number): QuestQuestion {
  const useBrackets = idx % 2 === 1;
  const a = useBrackets ? randInt(rng, 2, 6) : randInt(rng, 4, 15);
  const b = useBrackets ? randInt(rng, 2, 4) : randInt(rng, 2, 6);
  const c = randInt(rng, 3, 9);
  const ans = useBrackets ? (a + b) * c : a + b * c;
  const trap = useBrackets ? a + b * c : (a + b) * c;
  return buildQuestion(
    rng,
    `w4-s1-${idx}`,
    {
      bm: useBrackets
        ? `Selesaikan mengikut KUDABATAK: (${a} + ${b}) × ${c}`
        : `Selesaikan mengikut KUDABATAK: ${a} + ${b} × ${c} (rajah menunjukkan langkah darab dahulu)`,
      en: useBrackets
        ? `Solve using BODMAS: (${a} + ${b}) × ${c}`
        : `Solve using BODMAS: ${a} + ${b} × ${c} (diagram shows the multiplication step first)`,
    },
    { kind: 'array-groups', rows: useBrackets ? a + b : b, cols: c, mode: 'multiply' },
    buildUniqueOptions(
      rng,
      { bm: `${ans}`, en: `${ans}` },
      [
        { bm: `${trap}`, en: `${trap}` },
        { bm: `${ans + c}`, en: `${ans + c}` },
        { bm: `${Math.max(1, ans - b)}`, en: `${Math.max(1, ans - b)}` },
      ],
      (o) => ({ bm: `${ans + o + 3}`, en: `${ans + o + 3}` })
    ),
    {
      bm: useBrackets ? 'Kurungan (KU) sentiasa diselesaikan dahulu!' : 'Darab (DA) mesti dibuat dahulu sebelum Tambah (TA)!',
      en: useBrackets ? 'Brackets (B) always come first!' : 'Multiply (M) must be done before Add (A)!',
    },
    {
      bm: useBrackets
        ? `Langkah 1: ${a} + ${b} = ${a + b}. Langkah 2: ${a + b} × ${c} = ${ans}.`
        : `Langkah 1: ${b} × ${c} = ${b * c}. Langkah 2: ${a} + ${b * c} = ${ans}.`,
      en: useBrackets
        ? `Step 1: ${a} + ${b} = ${a + b}. Step 2: ${a + b} × ${c} = ${ans}.`
        : `Step 1: ${b} × ${c} = ${b * c}. Step 2: ${a} + ${b * c} = ${ans}.`,
    },
    {
      bm: `Jawapan tepat ialah ${ans}.`,
      en: `The correct answer is ${ans}.`,
    },
    useBrackets ? `(${a} + ${b}) × ${c} = ?` : `${a} + ${b} × ${c} = ?`
  );
}

function genW4S2(rng: () => number, idx: number): QuestQuestion {
  const cases = [
    { n1: 1, d1: 2, n2: 1, d2: 4, ansN: 3, ansD: 4 },
    { n1: 1, d1: 3, n2: 1, d2: 6, ansN: 1, ansD: 2 },
    { n1: 2, d1: 5, n2: 1, d2: 10, ansN: 1, ansD: 2 },
    { n1: 1, d1: 4, n2: 3, d2: 8, ansN: 5, ansD: 8 },
    { n1: 2, d1: 3, n2: 1, d2: 6, ansN: 5, ansD: 6 },
  ];
  const p = cases[idx % cases.length]!;
  const factor = p.d2 / p.d1;
  return buildQuestion(
    rng,
    `w4-s2-${idx}`,
    {
      bm: `Tambahkan dua pecahan ini: frac(${p.n1},${p.d1}) + frac(${p.n2},${p.d2})`,
      en: `Add these two fractions: frac(${p.n1},${p.d1}) + frac(${p.n2},${p.d2})`,
    },
    { kind: 'fraction-visual', mode: 'bar', num: p.n1, den: p.d1, num2: p.n2, den2: p.d2 },
    buildUniqueOptions(
      rng,
      { bm: `frac(${p.ansN},${p.ansD})`, en: `frac(${p.ansN},${p.ansD})` },
      [
        { bm: `frac(${p.n1 + p.n2},${p.d1 + p.d2})`, en: `frac(${p.n1 + p.n2},${p.d1 + p.d2})` },
        { bm: `frac(${p.ansN + 1},${p.ansD})`, en: `frac(${p.ansN + 1},${p.ansD})` },
        { bm: `frac(1,${p.d2})`, en: `frac(1,${p.d2})` },
      ]
    ),
    { bm: `Samakan penyebut menjadi ${p.d2} dengan mendarab frac(${p.n1},${p.d1}) dengan ${factor}.`, en: `Match the denominator to ${p.d2} by multiplying frac(${p.n1},${p.d1}) by ${factor}.` },
    { bm: `frac(${p.n1 * factor},${p.d2}) + frac(${p.n2},${p.d2}) = frac(${p.n1 * factor + p.n2},${p.d2}), permudahkan jika perlu.`, en: `frac(${p.n1 * factor},${p.d2}) + frac(${p.n2},${p.d2}) = frac(${p.n1 * factor + p.n2},${p.d2}), simplify if needed.` },
    { bm: `Jawapan termudah ialah frac(${p.ansN},${p.ansD}).`, en: `In simplest form, the answer is frac(${p.ansN},${p.ansD}).` },
    `frac(${p.n1},${p.d1}) + frac(${p.n2},${p.d2}) = ?`
  );
}

function genW4S3(rng: () => number, idx: number): QuestQuestion {
  if (idx % 2 === 0) {
    const w = randInt(rng, 4, 8);
    const h = randInt(rng, 3, 6);
    const askPerimeter = idx === 0 || idx === 4;
    const ans = askPerimeter ? 2 * (w + h) : w * h;
    const trap = askPerimeter ? w * h : 2 * (w + h);
    return buildQuestion(
      rng,
      `w4-s3-${idx}`,
      {
        bm: askPerimeter
          ? `Cari PERIMETER (ukur lilit luar) segi empat tepat ${w} cm × ${h} cm.`
          : `Cari LUAS (petak di dalam) segi empat tepat ${w} cm × ${h} cm.`,
        en: askPerimeter
          ? `Find the PERIMETER (outer border) of a ${w} cm × ${h} cm rectangle.`
          : `Find the AREA (inner squares) of a ${w} cm × ${h} cm rectangle.`,
      },
      { kind: 'geometry-grid', mode: 'rect', width: w, height: h, highlight: askPerimeter ? 'perimeter' : 'area' },
      numOptions(
        rng,
        ans,
        [trap - ans, -2, 4, 6],
        4,
        askPerimeter ? 'cm' : 'cm^2',
        askPerimeter ? 'cm' : 'cm^2'
      ),
      {
        bm: askPerimeter ? 'Perimeter = tambah keempat-empat sisi di sekeliling luar.' : 'Luas = Panjang × Lebar (jumlah semua petak di dalam).',
        en: askPerimeter ? 'Perimeter = add all 4 outer sides around the edge.' : 'Area = Length × Width (all squares inside).',
      },
      {
        bm: askPerimeter ? `${w} + ${h} + ${w} + ${h} = ${ans} cm.` : `${w} × ${h} = ${ans} cm^2.`,
        en: askPerimeter ? `${w} + ${h} + ${w} + ${h} = ${ans} cm.` : `${w} × ${h} = ${ans} cm^2.`,
      },
      {
        bm: askPerimeter ? `Perimeter ialah ${ans} cm.` : `Area / Luas ialah ${ans} cm^2.`,
        en: askPerimeter ? `Perimeter is ${ans} cm.` : `Area is ${ans} cm^2.`,
      }
    );
  }
  const pmHour = randInt(rng, 2, 10);
  const min = pickOne(rng, [15, 30, 45]);
  const h24 = pmHour + 12;
  return buildQuestion(
    rng,
    `w4-s3-${idx}`,
    { bm: `Tukarkan ${pmHour}:${pad2(min)} p.m. kepada sistem 24 jam.`, en: `Convert ${pmHour}:${pad2(min)} p.m. to the 24-hour system.` },
    { kind: 'money-clock', mode: 'clock', hour: pmHour, minute: min, is24h: true },
    buildUniqueOptions(
      rng,
      { bm: `Jam ${h24}${pad2(min)}`, en: `${h24}${pad2(min)} hours` },
      [
        { bm: `Jam ${pad2(pmHour)}${pad2(min)}`, en: `${pad2(pmHour)}${pad2(min)} hours` },
        { bm: `Jam ${h24 - 2}${pad2(min)}`, en: `${h24 - 2}${pad2(min)} hours` },
        { bm: `Jam ${Math.min(23, h24 + 1)}${pad2(min)}`, en: `${Math.min(23, h24 + 1)}${pad2(min)} hours` },
      ]
    ),
    { bm: 'Untuk waktu p.m. (petang/malam), tambah 12 pada nombor jam!', en: 'For p.m. times, add 12 to the hour!' },
    { bm: `${pmHour} + 12 = ${h24}, kekalkan minit ${pad2(min)}.`, en: `${pmHour} + 12 = ${h24}, keep minutes ${pad2(min)}.` },
    { bm: `${pmHour}:${pad2(min)} p.m. = Jam ${h24}${pad2(min)}.`, en: `${pmHour}:${pad2(min)} p.m. = ${h24}${pad2(min)} hours.` }
  );
}

function genW4S4(rng: () => number, idx: number): QuestQuestion {
  if (idx < 2) return genW4S1(rng, idx + 2);
  if (idx < 4) return genW4S2(rng, idx);
  return genW4S3(rng, idx);
}

// =========================================================================
// WORLD 5 — Year 5 Highlands
// =========================================================================
function genW5S1(rng: () => number, idx: number): QuestQuestion {
  const primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31];
  const composites = [9, 15, 21, 25, 27, 33, 35, 39];
  const ans = primes[(idx * 2 + 1) % primes.length]!;
  const compSet = [
    composites[idx % composites.length]!,
    composites[(idx + 2) % composites.length]!,
    composites[(idx + 4) % composites.length]!,
  ];
  return buildQuestion(
    rng,
    `w5-s1-${idx}`,
    { bm: 'Manakah antara berikut ialah NOMBOR PERDANA?', en: 'Which of the following is a PRIME NUMBER?' },
    {
      kind: 'number-line',
      min: 0,
      max: 40,
      start: 0,
      jump: 0,
      showJump: false,
      markers: [ans, ...compSet].sort((a, b) => a - b),
    },
    buildUniqueOptions(
      rng,
      { bm: `${ans}`, en: `${ans}` },
      compSet.map((c) => ({ bm: `${c}`, en: `${c}` }))
    ),
    { bm: 'Nombor perdana hanya boleh dibahagi tepat dengan 1 dan dirinya sendiri (tepat 2 pembahagi).', en: 'A prime number has exactly 2 factors: 1 and itself.' },
    { bm: `Semak nombor ganjil yang boleh dibahagi 3 atau 5 (seperti ${compSet[0]}). ${ans} tiada pembahagi lain!`, en: `Check odd numbers divisible by 3 or 5 (like ${compSet[0]}). ${ans} has no other factors!` },
    { bm: `${ans} ialah nombor perdana kerana hanya boleh dibahagi dengan 1 dan ${ans}.`, en: `${ans} is prime because it is only divisible by 1 and ${ans}.` }
  );
}

function genW5S2(rng: () => number, idx: number): QuestQuestion {
  const pct = [10, 20, 25, 50, 15][idx % 5]!;
  const base = [200, 300, 400, 160, 200][idx % 5]!;
  const ans = (pct / 100) * base;
  return buildQuestion(
    rng,
    `w5-s2-${idx}`,
    {
      bm: `Simpanan Ali ialah RM${base}. Dia menerima dividen ${pct}%. Berapakah nilai dividennya?`,
      en: `Ali saved RM${base} and earned a ${pct}% dividend. How much is the dividend?`,
    },
    { kind: 'fraction-visual', mode: 'grid100', num: pct, den: 100 },
    rmOptions(rng, ans, [-10, -5, 10, 20]),
    { bm: `Tukarkan ${pct}% kepada pecahan frac(${pct},100) × RM${base}.`, en: `Convert ${pct}% into frac(${pct},100) × RM${base}.` },
    { bm: `10% daripada RM${base} ialah RM${base / 10}. Darabkan untuk mendapat ${pct}% = RM${ans}.`, en: `10% of RM${base} is RM${base / 10}. Scale to get ${pct}% = RM${ans}.` },
    { bm: `frac(${pct},100) × RM${base} = RM${ans}.`, en: `frac(${pct},100) × RM${base} = RM${ans}.` },
    `${pct}% × RM${base} = ?`
  );
}

function genW5S3(rng: () => number, idx: number): QuestQuestion {
  const datasets = [
    { vals: [4, 6, 6, 8, 6], ask: 'mode' as const, ans: 6 },
    { vals: [3, 5, 7, 9, 11], ask: 'mean' as const, ans: 7 },
    { vals: [2, 5, 8, 12, 4], ask: 'range' as const, ans: 10 },
    { vals: [10, 10, 14, 18, 8], ask: 'mean' as const, ans: 12 },
    { vals: [5, 7, 7, 7, 9], ask: 'mode' as const, ans: 7 },
  ];
  const d = datasets[idx % datasets.length]!;
  const values = d.vals.map((v, i) => ({ label: `P${i + 1}`, value: v }));
  const promptMap = {
    mode: { bm: `Cari MOD (nilai paling kerap) bagi data ini: ${d.vals.join(', ')}`, en: `Find the MODE (most frequent value) of: ${d.vals.join(', ')}` },
    mean: { bm: `Cari MIN (purata) bagi data ini: ${d.vals.join(', ')}`, en: `Find the MEAN (average) of: ${d.vals.join(', ')}` },
    range: { bm: `Cari JULAT (maksimum - minimum) bagi data ini: ${d.vals.join(', ')}`, en: `Find the RANGE (maximum - minimum) of: ${d.vals.join(', ')}` },
  };
  const hint1Map = {
    mode: { bm: 'Mod ialah nombor yang muncul paling banyak kali.', en: 'Mode is the number that appears the most times.' },
    mean: { bm: 'Min = Jumlah semua nilai ÷ Bilangan data (5).', en: 'Mean = Sum of all values ÷ Count (5).' },
    range: { bm: 'Julat = Nilai tertinggi tolak nilai terendah.', en: 'Range = Highest bar minus lowest bar.' },
  };
  const sum = d.vals.reduce((s, x) => s + x, 0);
  const hint2Map = {
    mode: { bm: `Lihat palang yang paling kerap berulang tingginya: ${d.ans}.`, en: `Look for the value repeated most often: ${d.ans}.` },
    mean: { bm: `Jumlah = ${sum}. Kemudian ${sum} ÷ 5 = ${d.ans}.`, en: `Total = ${sum}. Then ${sum} ÷ 5 = ${d.ans}.` },
    range: { bm: `Tertinggi = ${Math.max(...d.vals)}, terendah = ${Math.min(...d.vals)}.`, en: `Highest = ${Math.max(...d.vals)}, lowest = ${Math.min(...d.vals)}.` },
  };
  return buildQuestion(
    rng,
    `w5-s3-${idx}`,
    promptMap[d.ask],
    { kind: 'data-bars', mode: 'bars', values, highlightStat: d.ask },
    numOptions(rng, d.ans, [-2, -1, 2, 4], 1),
    hint1Map[d.ask],
    hint2Map[d.ask],
    { bm: `Jawapan tepat ialah ${d.ans}.`, en: `The exact answer is ${d.ans}.` }
  );
}

function genW5S4(rng: () => number, idx: number): QuestQuestion {
  if (idx < 2) return genW5S2(rng, idx + 2);
  if (idx < 4) return genW5S3(rng, idx);
  return genW4S3(rng, idx - 2);
}

// =========================================================================
// WORLD 6 — Year 6 Champion Castle
// =========================================================================
function genW6S1(rng: () => number, idx: number): QuestQuestion {
  const pairs = [
    { n1: 1, d1: 2, n2: 3, d2: 4 },
    { n1: 2, d1: 3, n2: 3, d2: 4 },
    { n1: 1, d1: 3, n2: 3, d2: 5 },
    { n1: 2, d1: 5, n2: 1, d2: 2 },
    { n1: 3, d1: 4, n2: 2, d2: 5 },
  ];
  const p = pairs[idx % pairs.length]!;
  const rawN = p.n1 * p.n2;
  const rawD = p.d1 * p.d2;
  const g = gcd(rawN, rawD);
  const ansN = rawN / g;
  const ansD = rawD / g;
  return buildQuestion(
    rng,
    `w6-s1-${idx}`,
    {
      bm: `Darabkan pecahan menggunakan Grid Luas: frac(${p.n1},${p.d1}) × frac(${p.n2},${p.d2})`,
      en: `Multiply fractions using the Area Grid: frac(${p.n1},${p.d1}) × frac(${p.n2},${p.d2})`,
    },
    { kind: 'fraction-visual', mode: 'area-mul', num: p.n1, den: p.d1, num2: p.n2, den2: p.d2 },
    buildUniqueOptions(
      rng,
      { bm: `frac(${ansN},${ansD})`, en: `frac(${ansN},${ansD})` },
      [
        { bm: `frac(${p.n1 + p.n2},${p.d1 + p.d2})`, en: `frac(${p.n1 + p.n2},${p.d1 + p.d2})` },
        { bm: `frac(${ansN + 1},${ansD})`, en: `frac(${ansN + 1},${ansD})` },
        { bm: `frac(${ansN},${ansD + 1})`, en: `frac(${ansN},${ansD + 1})` },
      ]
    ),
    { bm: 'Darab pengangka × pengangka, dan penyebut × penyebut (atau kira petak bertindih!).', en: 'Multiply numerator × numerator and denominator × denominator (or count overlapping cells!).' },
    { bm: `Petak bertindih = ${rawN} daripada ${rawD} jumlah petak -> frac(${rawN},${rawD}) = frac(${ansN},${ansD}).`, en: `Overlapping cells = ${rawN} out of ${rawD} total cells -> frac(${rawN},${rawD}) = frac(${ansN},${ansD}).` },
    { bm: `frac(${p.n1},${p.d1}) × frac(${p.n2},${p.d2}) = frac(${rawN},${rawD}) = frac(${ansN},${ansD}).`, en: `frac(${p.n1},${p.d1}) × frac(${p.n2},${p.d2}) = frac(${rawN},${rawD}) = frac(${ansN},${ansD}).` },
    `frac(${p.n1},${p.d1}) × frac(${p.n2},${p.d2}) = ?`
  );
}

function buildRmNotes(amount: number): number[] {
  const denoms = [100, 50, 20, 10, 5, 1];
  const notes: number[] = [];
  let rem = Math.max(0, Math.round(amount));
  for (const d of denoms) {
    while (rem >= d) {
      notes.push(d);
      rem -= d;
    }
  }
  return notes;
}

function genW6S2(rng: () => number, idx: number): QuestQuestion {
  const cases = [
    { price: 80, disc: 20 },
    { price: 120, disc: 25 },
    { price: 100, disc: 30 },
    { price: 60, disc: 10 },
    { price: 200, disc: 15 },
  ];
  const c = cases[idx % cases.length]!;
  const off = (c.price * c.disc) / 100;
  const finalPrice = c.price - off;
  return buildQuestion(
    rng,
    `w6-s2-${idx}`,
    {
      bm: `Harga asal sebuah beg ialah RM${c.price}. Diskaun diberikan ialah ${c.disc}%. Berapakah harga baharu selepas diskaun?`,
      en: `A bag originally costs RM${c.price}. A ${c.disc}% discount is given. What is the new price after discount?`,
    },
    { kind: 'money-clock', mode: 'money', notes: buildRmNotes(c.price), coins: [] },
    rmOptions(rng, finalPrice, [off - finalPrice, -10, 10, 15]),
    { bm: `Kira nilai diskaun (${c.disc}% × RM${c.price}) dahulu, kemudian tolak daripada RM${c.price}.`, en: `Find the discount amount (${c.disc}% × RM${c.price}) first, then subtract from RM${c.price}.` },
    { bm: `Diskaun = RM${off}. Harga baharu = RM${c.price} - RM${off} = RM${finalPrice}.`, en: `Discount = RM${off}. New price = RM${c.price} - RM${off} = RM${finalPrice}.` },
    { bm: `Harga selepas diskaun ialah RM${finalPrice}.`, en: `The discounted price is RM${finalPrice}.` }
  );
}

function genW6S3(rng: () => number, idx: number): QuestQuestion {
  if (idx % 2 === 0) {
    const r = [7, 10, 14, 12, 8][idx % 5]!;
    const d = r * 2;
    const askDiameter = idx !== 2;
    const ans = askDiameter ? d : r;
    return buildQuestion(
      rng,
      `w6-s3-${idx}`,
      {
        bm: askDiameter
          ? `Jejari (r) sebuah bulatan ialah ${r} cm. Berapakah DIAMETER (d) bulatan itu?`
          : `Diameter (d) sebuah bulatan ialah ${d} cm. Berapakah JEJARI (r) bulatan itu?`,
        en: askDiameter
          ? `The radius (r) of a circle is ${r} cm. What is its DIAMETER (d)?`
          : `The diameter (d) of a circle is ${d} cm. What is its RADIUS (r)?`,
      },
      { kind: 'geometry-grid', mode: 'circle', radius: r, highlight: askDiameter ? 'diameter' : 'radius' },
      numOptions(rng, ans, askDiameter ? [-r, -2, 4, r] : [r, -2, 2, 4], 2, 'cm', 'cm'),
      {
        bm: 'Diameter ialah garisan penuh merentas pusat = 2 × Jejari.',
        en: 'Diameter crosses the full circle through the centre = 2 × Radius.',
      },
      {
        bm: askDiameter ? `d = 2 × ${r} cm = ${d} cm.` : `r = ${d} cm ÷ 2 = ${r} cm.`,
        en: askDiameter ? `d = 2 × ${r} cm = ${d} cm.` : `r = ${d} cm ÷ 2 = ${r} cm.`,
      },
      {
        bm: askDiameter ? `Diameter = ${d} cm.` : `Jejari = ${r} cm.`,
        en: askDiameter ? `Diameter = ${d} cm.` : `Radius = ${r} cm.`,
      }
    );
  }
  const probCases = [
    {
      bm: 'Matahari terbit dari arah barat esok pagi.',
      en: 'The sun rises from the west tomorrow morning.',
      ansBm: 'Mustahil',
      ansEn: 'Impossible',
      idx: 0 as const,
    },
    {
      bm: 'Mendapat nombor genap apabila melambung sebiji dadu adil.',
      en: 'Rolling an even number on a fair 6-sided die.',
      ansBm: 'Sama kemungkinan',
      ansEn: 'Equally likely',
      idx: 2 as const,
    },
    {
      bm: 'Memilih bola biru daripada beg yang mempunyai 9 bola biru dan 1 bola merah.',
      en: 'Picking a blue ball from a bag with 9 blue balls and 1 red ball.',
      ansBm: 'Besar kemungkinan',
      ansEn: 'Likely',
      idx: 3 as const,
    },
    {
      bm: 'Hari Selasa datang selepas hari Isnin.',
      en: 'Tuesday comes right after Monday.',
      ansBm: 'Pasti',
      ansEn: 'Certain',
      idx: 4 as const,
    },
  ];
  const pc = probCases[Math.floor(idx / 2) % probCases.length]!;
  return buildQuestion(
    rng,
    `w6-s3-${idx}`,
    {
      bm: `Apakah kebolehjadian peristiwa ini: "${pc.bm}"`,
      en: `What is the likelihood of this event: "${pc.en}"`,
    },
    { kind: 'data-bars', mode: 'probability', likelihoodIndex: pc.idx },
    buildUniqueOptions(rng, { bm: pc.ansBm, en: pc.ansEn }, [
      { bm: 'Mustahil', en: 'Impossible' },
      { bm: 'Kecil kemungkinan', en: 'Unlikely' },
      { bm: 'Sama kemungkinan', en: 'Equally likely' },
      { bm: 'Besar kemungkinan', en: 'Likely' },
      { bm: 'Pasti', en: 'Certain' },
    ]),
    { bm: 'Gunakan skala 5 tahap: Mustahil -> Kecil -> Sama -> Besar -> Pasti.', en: 'Use the 5-point scale: Impossible -> Unlikely -> Equally likely -> Likely -> Certain.' },
    { bm: `Bandingkan peluang berlaku (0% = Mustahil, 50% = Sama kemungkinan).`, en: `Compare chance (0% = Impossible, 50% = Equally likely).` },
    { bm: `Kebolehjadian peristiwa ini ialah "${pc.ansBm}".`, en: `The likelihood is "${pc.ansEn}".` }
  );
}

function genW6S4(rng: () => number, idx: number): QuestQuestion {
  if (idx < 2) return genW6S1(rng, idx + 1);
  if (idx < 4) return genW6S2(rng, idx);
  return genW6S3(rng, idx - 2);
}

const GENERATORS: Record<string, (rng: () => number, idx: number) => QuestQuestion> = {
  'w0-s1': genW0S1,
  'w0-s2': genW0S2,
  'w0-s3': genW0S3,
  'w0-s4': genW0S4,
  'w1-s1': genW1S1,
  'w1-s2': genW1S2,
  'w1-s3': genW1S3,
  'w1-s4': genW1S4,
  'w2-s1': genW2S1,
  'w2-s2': genW2S2,
  'w2-s3': genW2S3,
  'w2-s4': genW2S4,
  'w3-s1': genW3S1,
  'w3-s2': genW3S2,
  'w3-s3': genW3S3,
  'w3-s4': genW3S4,
  'w4-s1': genW4S1,
  'w4-s2': genW4S2,
  'w4-s3': genW4S3,
  'w4-s4': genW4S4,
  'w5-s1': genW5S1,
  'w5-s2': genW5S2,
  'w5-s3': genW5S3,
  'w5-s4': genW5S4,
  'w6-s1': genW6S1,
  'w6-s2': genW6S2,
  'w6-s3': genW6S3,
  'w6-s4': genW6S4,
};

export function generateStageQuestions(stageId: string, seed = 101): QuestQuestion[] {
  const rng = createRng(seed);
  const count = stageId.endsWith('-s4') ? 6 : 5;
  const gen = GENERATORS[stageId] ?? genW0S1;
  const generated = Array.from({ length: count }, (_, idx) => gen(rng, idx));
  // Balance correct-answer letters across the stage so no A/B/C/D rhythm can be guessed.
  return balanceMcqQuestions(generated, `quest:${stageId}:${seed}`);
}

export const PLACEMENT_QUESTIONS: QuestQuestion[] = [
  {
    id: 'place-1',
    prompt: {
      bm: 'Berapa titik lagi diperlukan supaya Bingkai-10 ini penuh (10)?',
      en: 'How many more dots are needed to fill this Ten-Frame to 10?',
    },
    promptMath: '6 + ? = 10',
    visual: { kind: 'ten-frame', count: 6, highlightCount: 4, max: 10 },
    options: [
      { bm: '3', en: '3' },
      { bm: '4', en: '4' },
      { bm: '5', en: '5' },
      { bm: '6', en: '6' },
    ],
    correctIndex: 1,
    hint1: { bm: 'Kira petak kosong yang tinggal.', en: 'Count the empty squares remaining.' },
    hint2: { bm: '6 + 4 = 10.', en: '6 + 4 = 10.' },
    explanation: { bm: 'Terdapat 4 petak kosong (6 + 4 = 10).', en: 'There are 4 empty squares (6 + 4 = 10).' },
  },
  {
    id: 'place-2',
    prompt: {
      bm: 'Mula pada 8, lompat ke hadapan 7 langkah. Apakah jawapannya?',
      en: 'Start at 8, hop forward 7 steps. What is the answer?',
    },
    promptMath: '8 + 7 = ?',
    visual: { kind: 'number-line', min: 0, max: 20, start: 8, jump: 7, showJump: true },
    options: [
      { bm: '14', en: '14' },
      { bm: '15', en: '15' },
      { bm: '16', en: '16' },
      { bm: '17', en: '17' },
    ],
    correctIndex: 1,
    hint1: { bm: 'Lompat ke 10 dahulu (+2), kemudian tambah baki 5.', en: 'Jump to 10 first (+2), then add the remaining 5.' },
    hint2: { bm: '8 + 2 = 10, dan 10 + 5 = 15.', en: '8 + 2 = 10, and 10 + 5 = 15.' },
    explanation: { bm: '8 + 7 = 15.', en: '8 + 7 = 15.' },
  },
  {
    id: 'place-3',
    prompt: {
      bm: 'Berapakah jumlah petak dalam susunan 6 baris × 4 lajur ini?',
      en: 'How many tiles are in this 6 rows × 4 columns array?',
    },
    promptMath: '6 × 4 = ?',
    visual: { kind: 'array-groups', rows: 6, cols: 4, mode: 'multiply' },
    options: [
      { bm: '20', en: '20' },
      { bm: '22', en: '22' },
      { bm: '24', en: '24' },
      { bm: '28', en: '28' },
    ],
    correctIndex: 2,
    hint1: { bm: '5 baris × 4 = 20, tambah 1 baris lagi (+4).', en: '5 rows × 4 = 20, plus 1 more row (+4).' },
    hint2: { bm: '20 + 4 = 24.', en: '20 + 4 = 24.' },
    explanation: { bm: '6 × 4 = 24.', en: '6 × 4 = 24.' },
  },
  {
    id: 'place-4',
    prompt: {
      bm: 'Apakah perimeter bagi segi empat tepat sepanjang 8 cm dan selebar 5 cm ini?',
      en: 'What is the perimeter of this 8 cm by 5 cm rectangle?',
    },
    promptMath: '8 + 5 + 8 + 5 = ?',
    visual: { kind: 'geometry-grid', mode: 'rect', width: 8, height: 5, highlight: 'perimeter' },
    options: [
      { bm: '26 cm', en: '26 cm' },
      { bm: '13 cm', en: '13 cm' },
      { bm: '40 cm', en: '40 cm' },
      { bm: '21 cm', en: '21 cm' },
    ],
    correctIndex: 0,
    hint1: {
      bm: 'Perimeter ialah jumlah panjang keempat-empat sisi di sekeliling rajah.',
      en: 'Perimeter is the total length of all 4 sides around the shape.',
    },
    hint2: {
      bm: '8 cm + 5 cm + 8 cm + 5 cm = 26 cm.',
      en: '8 cm + 5 cm + 8 cm + 5 cm = 26 cm.',
    },
    explanation: {
      bm: 'Perimeter segi empat tepat = 2 × (8 + 5) = 26 cm.',
      en: 'Rectangle perimeter = 2 × (8 + 5) = 26 cm.',
    },
  },
  {
    id: 'place-5',
    prompt: {
      bm: 'Gunakan Grid Luas untuk darab pecahan: frac(2,3) × frac(3,4)',
      en: 'Use the Area Grid to multiply fractions: frac(2,3) × frac(3,4)',
    },
    promptMath: 'frac(2,3) × frac(3,4) = ?',
    visual: { kind: 'fraction-visual', mode: 'area-mul', num: 2, den: 3, num2: 3, den2: 4 },
    options: [
      { bm: 'frac(5,7)', en: 'frac(5,7)' },
      { bm: 'frac(1,2)', en: 'frac(1,2)' },
      { bm: 'frac(2,3)', en: 'frac(2,3)' },
      { bm: 'frac(3,4)', en: 'frac(3,4)' },
    ],
    correctIndex: 1,
    hint1: { bm: 'Ada 6 petak bertindih daripada 12 petak keseluruhan.', en: 'There are 6 overlapping cells out of 12 total cells.' },
    hint2: { bm: 'frac(6,12) dipermudahkan menjadi frac(1,2).', en: 'frac(6,12) simplifies to frac(1,2).' },
    explanation: { bm: 'frac(2,3) × frac(3,4) = frac(6,12) = frac(1,2).', en: 'frac(2,3) × frac(3,4) = frac(6,12) = frac(1,2).' },
  },
];

export function computeRecommendedWorld(correctCount: number): WorldId {
  if (correctCount <= 1) return 0;
  if (correctCount === 2) return 1;
  if (correctCount === 3) return 2;
  if (correctCount === 4) return 4;
  return 5;
}
