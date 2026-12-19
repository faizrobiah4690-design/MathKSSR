import type { ArcadeDifficulty, BilingualText } from '../types/math';

/**
 * Deterministic Mulberry32 PRNG seeded with a 32-bit integer.
 */
export function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randInt(rng: () => number, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1));
}

function shuffle<T>(items: T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function pickOne<T>(items: readonly T[], rng: () => number): T {
  return items[Math.floor(rng() * items.length)] ?? items[0];
}

// ============================================================
// 1. KIRA EPAL (Apple Orchard Counter)
// ============================================================

export interface KiraEpalRound {
  id: string;
  mode: 'count' | 'make-target' | 'word-add' | 'word-sub';
  startingInBasket: number;
  targetTotal: number;
  treeApples: number;
  prompt: BilingualText;
  hint: BilingualText;
}

export function generateKiraEpalRounds(
  difficulty: ArcadeDifficulty,
  seed: number
): KiraEpalRound[] {
  const rng = createRng(seed ^ 0x1a2b3c4d);
  const rounds: KiraEpalRound[] = [];

  if (difficulty === 'easy') {
    const pool = shuffle([2, 3, 4, 5, 6, 7, 8, 9, 10], rng);
    const targets = [pool[0], pool[1], pool[2], pool[3], pool[4]];
    targets.forEach((target, idx) => {
      const treeApples = Math.min(12, Math.max(target + 3, 9));
      rounds.push({
        id: `epal-easy-${idx}`,
        mode: 'count',
        startingInBasket: 0,
        targetTotal: target,
        treeApples,
        prompt: {
          bm: `Petik tepat ${target} biji epal ke dalam bakul.`,
          en: `Pick exactly ${target} apples into the basket.`,
        },
        hint: {
          bm: `Ketuk epal di pokok satu demi satu sambil mengira hingga ${target}.`,
          en: `Tap apples on the tree one by one and count up to ${target}.`,
        },
      });
    });
    return rounds;
  }

  if (difficulty === 'medium') {
    for (let idx = 0; idx < 5; idx += 1) {
      const targetTotal = idx % 2 === 0 ? 10 : 12;
      const start = randInt(rng, 2, targetTotal - 3);
      const needed = targetTotal - start;
      const treeApples = Math.min(12, Math.max(needed + 3, 8));
      rounds.push({
        id: `epal-med-${idx}`,
        mode: 'make-target',
        startingInBasket: start,
        targetTotal,
        treeApples,
        prompt: {
          bm: `Bakul sudah ada ${start} epal. Tambah lagi supaya menjadi ${targetTotal} epal.`,
          en: `The basket already has ${start} apples. Add more to make ${targetTotal} apples.`,
        },
        hint: {
          bm: `Mula dari ${start}, kemudian kira ke atas sehingga ${targetTotal} (+${needed}).`,
          en: `Start at ${start}, then count up to ${targetTotal} (+${needed}).`,
        },
      });
    }
    return rounds;
  }

  // hard: concrete add/sub word prompts within 15
  for (let idx = 0; idx < 5; idx += 1) {
    const isSub = idx % 2 === 1;
    if (!isSub) {
      const start = randInt(rng, 3, 8);
      const maxAdd = Math.min(7, 15 - start);
      const add = randInt(rng, 2, maxAdd);
      const targetTotal = start + add;
      const treeApples = Math.min(12, Math.max(add + 3, 9));
      rounds.push({
        id: `epal-hard-${idx}`,
        mode: 'word-add',
        startingInBasket: start,
        targetTotal,
        treeApples,
        prompt: {
          bm: `Aina ada ${start} epal di dalam bakul. Dia petik ${add} biji lagi. Berapakah jumlah epal sekarang?`,
          en: `Aina has ${start} apples in the basket. She picks ${add} more. How many apples should be in the basket?`,
        },
        hint: {
          bm: `${start} + ${add} = ? Tambah ${add} biji epal dari pokok ke dalam bakul.`,
          en: `${start} + ${add} = ? Move ${add} apples from the tree into the basket.`,
        },
      });
    } else {
      const start = randInt(rng, 7, 13);
      const take = randInt(rng, 2, Math.min(6, start - 2));
      const targetTotal = start - take;
      const treeApples = 4;
      rounds.push({
        id: `epal-hard-${idx}`,
        mode: 'word-sub',
        startingInBasket: start,
        targetTotal,
        treeApples,
        prompt: {
          bm: `Ada ${start} epal di dalam bakul. ${take} biji diberikan kepada kawan. Tinggalkan baki di dalam bakul.`,
          en: `There are ${start} apples in the basket. ${take} are shared with friends. Leave the remaining apples in the basket.`,
        },
        hint: {
          bm: `Ketuk ${take} epal di dalam bakul untuk mengeluarkannya (${start} - ${take}).`,
          en: `Tap ${take} apples inside the basket to take them out (${start} - ${take}).`,
        },
      });
    }
  }
  return rounds;
}

// ============================================================
// 2. BAYANGAN & CORAK (Shadow, Pattern & Odd-One-Out Lab)
// ============================================================

export type BayanganShapeId =
  | 'circle'
  | 'triangle'
  | 'square'
  | 'pentagon'
  | 'hexagon'
  | 'star'
  | 'crescent'
  | 'cube'
  | 'cylinder'
  | 'cone';

export type BayanganTone = 'brand' | 'amber' | 'danger' | 'neutral';

export interface BayanganOption {
  id: string;
  kind: 'shape' | 'number';
  shape?: BayanganShapeId;
  tone?: BayanganTone;
  scale?: number;
  numberValue?: number;
  label: BilingualText;
}

export interface BayanganRound {
  id: string;
  category: 'shadow' | 'pattern' | 'odd-one-out';
  prompt: BilingualText;
  hint: BilingualText;
  shadowShape?: BayanganShapeId;
  patternSlots?: (BayanganOption | null)[];
  options: BayanganOption[];
  correctIndex: number;
}

const SHAPE_NAMES: Record<BayanganShapeId, BilingualText> = {
  circle: { bm: 'Bulatan', en: 'Circle' },
  triangle: { bm: 'Segi tiga', en: 'Triangle' },
  square: { bm: 'Segi empat sama', en: 'Square' },
  pentagon: { bm: 'Pentagon', en: 'Pentagon' },
  hexagon: { bm: 'Heksagon', en: 'Hexagon' },
  star: { bm: 'Bintang', en: 'Star' },
  crescent: { bm: 'Bulan sabit', en: 'Crescent' },
  cube: { bm: 'Kubus', en: 'Cube' },
  cylinder: { bm: 'Silinder', en: 'Cylinder' },
  cone: { bm: 'Kon', en: 'Cone' },
};

const ALL_SHAPES: readonly BayanganShapeId[] = [
  'circle',
  'triangle',
  'square',
  'pentagon',
  'hexagon',
  'star',
  'crescent',
  'cube',
  'cylinder',
  'cone',
];

const EASY_SHAPES: readonly BayanganShapeId[] = [
  'circle',
  'triangle',
  'square',
  'pentagon',
  'star',
  'crescent',
];

const HARD_SHAPES: readonly BayanganShapeId[] = [
  'pentagon',
  'hexagon',
  'crescent',
  'cube',
  'cylinder',
  'cone',
  'star',
];

const TONES: readonly BayanganTone[] = ['brand', 'amber', 'danger'];

const CURVED_SHAPES: ReadonlySet<BayanganShapeId> = new Set([
  'circle',
  'crescent',
  'cylinder',
  'cone',
]);

const SOLID_3D_SHAPES: ReadonlySet<BayanganShapeId> = new Set([
  'cube',
  'cylinder',
  'cone',
]);

function makeShapeOption(
  id: string,
  shape: BayanganShapeId,
  tone: BayanganTone,
  scale = 1
): BayanganOption {
  return {
    id,
    kind: 'shape',
    shape,
    tone,
    scale,
    label: SHAPE_NAMES[shape],
  };
}

function makeNumberOption(id: string, value: number): BayanganOption {
  return {
    id,
    kind: 'number',
    numberValue: value,
    label: { bm: String(value), en: String(value) },
  };
}

export function generateBayanganRounds(
  difficulty: ArcadeDifficulty,
  seed: number
): BayanganRound[] {
  const rng = createRng(seed ^ 0x5f3759df);
  const pool =
    difficulty === 'easy'
      ? EASY_SHAPES
      : difficulty === 'medium'
        ? ALL_SHAPES
        : HARD_SHAPES;

  const categories: ('shadow' | 'pattern' | 'odd-one-out')[] = [
    'shadow',
    'pattern',
    'odd-one-out',
    'shadow',
    'pattern',
    'odd-one-out',
  ];

  const usedShadowShapes = new Set<BayanganShapeId>();
  const rounds: BayanganRound[] = [];

  categories.forEach((category, idx) => {
    if (category === 'shadow') {
      const candidates = pool.filter((s) => !usedShadowShapes.has(s));
      const targetShape = pickOne(candidates.length > 0 ? candidates : pool, rng);
      usedShadowShapes.add(targetShape);
      const distractors = shuffle(
        ALL_SHAPES.filter((s) => s !== targetShape),
        rng
      ).slice(0, 3);
      const rawOptions = shuffle([targetShape, ...distractors], rng);
      const options = rawOptions.map((shape, oIdx) =>
        makeShapeOption(
          `bc-s-${idx}-${oIdx}`,
          shape,
          TONES[oIdx % TONES.length] ?? 'brand'
        )
      );
      const correctIndex = rawOptions.indexOf(targetShape);

      rounds.push({
        id: `bc-round-${idx}`,
        category: 'shadow',
        shadowShape: targetShape,
        prompt: {
          bm: 'Padankan bayangan ini dengan bentuk yang betul.',
          en: 'Match this shadow to the right shape.',
        },
        hint: {
          bm: 'Perhatikan bilangan bucu dan garis melengkung pada bayangan.',
          en: 'Look closely at the corners and curved edges of the shadow.',
        },
        options,
        correctIndex,
      });
      return;
    }

    if (category === 'pattern') {
      const useNumberPattern =
        (difficulty === 'medium' && idx === 4) ||
        (difficulty === 'hard' && idx >= 1);

      if (useNumberPattern) {
        const step =
          difficulty === 'medium'
            ? pickOne([2, 5, 10], rng)
            : pickOne([3, 4, 6, 7], rng);
        const start = randInt(rng, 2, difficulty === 'hard' ? 15 : 10);
        const sequence = [0, 1, 2, 3, 4].map((k) => start + k * step);
        const missingSlot = randInt(rng, 2, 4);
        const answerVal = sequence[missingSlot];
        const patternSlots = sequence.map((val, sIdx) =>
          sIdx === missingSlot ? null : makeNumberOption(`bc-p-slot-${idx}-${sIdx}`, val)
        );
        const decoySet = new Set<number>([answerVal]);
        const offsets = shuffle([step, -step, 1, -1, 2, -2, step + 1], rng);
        for (const off of offsets) {
          if (decoySet.size >= 4) break;
          const cand = answerVal + off;
          if (cand > 0 && !decoySet.has(cand)) decoySet.add(cand);
        }
        const optionVals = shuffle(Array.from(decoySet).slice(0, 4), rng);
        const options = optionVals.map((val, oIdx) =>
          makeNumberOption(`bc-p-opt-${idx}-${oIdx}`, val)
        );
        rounds.push({
          id: `bc-round-${idx}`,
          category: 'pattern',
          patternSlots,
          prompt: {
            bm: 'Lengkapkan pola nombor yang hilang.',
            en: 'Complete the missing number in the pattern.',
          },
          hint: {
            bm: `Setiap langkah menambah sebanyak ${step}.`,
            en: `Each step increases by ${step}.`,
          },
          options,
          correctIndex: optionVals.indexOf(answerVal),
        });
        return;
      }

      // Shape pattern: ABAB / AAB / ABC
      const patternType =
        difficulty === 'easy'
          ? pickOne(['ABAB', 'AAB'] as const, rng)
          : pickOne(['AAB', 'ABC'] as const, rng);
      const chosen = shuffle([...pool], rng).slice(0, 4);
      const sA = chosen[0];
      const sB = chosen[1];
      const sC = chosen[2];
      const baseShapes: BayanganShapeId[] =
        patternType === 'ABAB'
          ? [sA, sB, sA, sB, sA]
          : patternType === 'AAB'
            ? [sA, sA, sB, sA, sA]
            : [sA, sB, sC, sA, sB];
      const missingSlot = patternType === 'ABC' ? 4 : randInt(rng, 2, 4);
      const targetShape = baseShapes[missingSlot];
      const toneMap: Record<BayanganShapeId, BayanganTone> = {
        circle: 'brand',
        triangle: 'amber',
        square: 'danger',
        pentagon: 'brand',
        hexagon: 'amber',
        star: 'amber',
        crescent: 'danger',
        cube: 'brand',
        cylinder: 'danger',
        cone: 'amber',
      };
      const patternSlots = baseShapes.map((shape, sIdx) =>
        sIdx === missingSlot
          ? null
          : makeShapeOption(`bc-p-slot-${idx}-${sIdx}`, shape, toneMap[shape])
      );
      const uniqueShapes = shuffle(
        [targetShape, ...chosen.filter((s) => s !== targetShape)].slice(0, 4),
        rng
      );
      const options = uniqueShapes.map((shape, oIdx) =>
        makeShapeOption(`bc-p-opt-${idx}-${oIdx}`, shape, toneMap[shape])
      );
      rounds.push({
        id: `bc-round-${idx}`,
        category: 'pattern',
        patternSlots,
        prompt: {
          bm: 'Apakah bentuk yang sepatutnya mengisi petak kosong (?)?',
          en: 'Which shape belongs in the missing (?) slot?',
        },
        hint: {
          bm: `Baca corak berulang: ${patternType}.`,
          en: `Look for the repeating rule: ${patternType}.`,
        },
        options,
        correctIndex: uniqueShapes.indexOf(targetShape),
      });
      return;
    }

    // odd-one-out
    const oddMode =
      difficulty === 'easy'
        ? pickOne(['shape', 'size'] as const, rng)
        : difficulty === 'medium'
          ? pickOne(['shape', 'size', 'curved'] as const, rng)
          : pickOne(['curved', 'solid3d', 'size'] as const, rng);

    if (oddMode === 'size') {
      const shape = pickOne(pool, rng);
      const tone = pickOne(TONES, rng);
      const isOddSmall = rng() < 0.5;
      const baseScale = isOddSmall ? 1.0 : 0.62;
      const oddScale = isOddSmall ? 0.52 : 1.1;
      const oddIdx = randInt(rng, 0, 3);
      const options = [0, 1, 2, 3].map((oIdx) => {
        const isOdd = oIdx === oddIdx;
        return {
          ...makeShapeOption(
            `bc-o-${idx}-${oIdx}`,
            shape,
            tone,
            isOdd ? oddScale : baseScale
          ),
          label: isOdd
            ? {
                bm: isOddSmall ? 'Paling kecil' : 'Paling besar',
                en: isOddSmall ? 'Smallest one' : 'Biggest one',
              }
            : { bm: 'Saiz sama', en: 'Same size' },
        };
      });
      rounds.push({
        id: `bc-round-${idx}`,
        category: 'odd-one-out',
        prompt: {
          bm: 'Pilih satu bentuk yang berbeza saiz daripada yang lain.',
          en: 'Pick the odd one out by size.',
        },
        hint: {
          bm: 'Tiga bentuk mempunyai saiz yang sama. Satu lagi lebih besar atau lebih kecil.',
          en: 'Three shapes are the same size. One is bigger or smaller.',
        },
        options,
        correctIndex: oddIdx,
      });
      return;
    }

    if (oddMode === 'curved' || oddMode === 'solid3d') {
      const groupSet = oddMode === 'curved' ? CURVED_SHAPES : SOLID_3D_SHAPES;
      const inGroup = shuffle(
        ALL_SHAPES.filter((s) => groupSet.has(s)),
        rng
      );
      const outGroup = shuffle(
        ALL_SHAPES.filter((s) => !groupSet.has(s)),
        rng
      );
      const majority = outGroup.slice(0, 3);
      const oddShape = inGroup[0];
      const allFour = shuffle([...majority, oddShape], rng);
      const options = allFour.map((shape, oIdx) =>
        makeShapeOption(
          `bc-o-${idx}-${oIdx}`,
          shape,
          TONES[oIdx % TONES.length] ?? 'brand'
        )
      );
      rounds.push({
        id: `bc-round-${idx}`,
        category: 'odd-one-out',
        prompt: {
          bm:
            oddMode === 'curved'
              ? 'Cari satu bentuk yang mempunyai permukaan melengkung.'
              : 'Cari satu bentuk 3D di antara bentuk 2D.',
          en:
            oddMode === 'curved'
              ? 'Find the odd shape that has a curved edge or surface.'
              : 'Find the one 3D solid among the 2D shapes.',
        },
        hint: {
          bm:
            oddMode === 'curved'
              ? 'Tiga bentuk hanya ada sisi lurus; satu lagi ada lengkungan.'
              : 'Bentuk 3D mempunyai isi padu dan rupa yang timbul.',
          en:
            oddMode === 'curved'
              ? 'Three shapes have only straight sides; one is curved.'
              : 'A 3D solid shows depth and faces.',
        },
        options,
        correctIndex: allFour.indexOf(oddShape),
      });
      return;
    }

    // Simple shape odd-one-out
    const picked = shuffle([...pool], rng);
    const sameShape = picked[0];
    const oddShape = picked[1];
    const sameTone = pickOne(TONES, rng);
    const oddIdx = randInt(rng, 0, 3);
    const options = [0, 1, 2, 3].map((oIdx) =>
      makeShapeOption(
        `bc-o-${idx}-${oIdx}`,
        oIdx === oddIdx ? oddShape : sameShape,
        sameTone
      )
    );
    rounds.push({
      id: `bc-round-${idx}`,
      category: 'odd-one-out',
      prompt: {
        bm: 'Cari satu bentuk yang ganjil (berbeza).',
        en: 'Find the odd one out.',
      },
      hint: {
        bm: 'Tiga bentuk adalah sama; ketuk satu yang lain.',
        en: 'Three shapes match; tap the one that is different.',
      },
      options,
      correctIndex: oddIdx,
    });
  });

  return rounds;
}

// ============================================================
// 3. MEMORI MATEMATIK (Math Memory Match)
// ============================================================

export interface MemoryCardData {
  id: string;
  pairId: string;
  kind: 'dots' | 'digit' | 'expr' | 'answer' | 'fraction' | 'percent';
  label: string;
  dotCount?: number;
  fraction?: { num: number; den: number };
}

export function generateMemoryDeck(
  difficulty: ArcadeDifficulty,
  seed: number
): MemoryCardData[] {
  const rng = createRng(seed ^ 0x2468ace1);
  const cards: MemoryCardData[] = [];

  if (difficulty === 'easy') {
    const counts = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], rng).slice(0, 6);
    counts.forEach((n, idx) => {
      const pairId = `pair-easy-${idx}`;
      cards.push({
        id: `${pairId}-dots`,
        pairId,
        kind: 'dots',
        label: String(n),
        dotCount: n,
      });
      cards.push({
        id: `${pairId}-digit`,
        pairId,
        kind: 'digit',
        label: String(n),
      });
    });
    return shuffle(cards, rng);
  }

  if (difficulty === 'medium') {
    const pool: { expr: string; ans: number }[] = [
      { expr: '3 + 4', ans: 7 },
      { expr: '5 + 4', ans: 9 },
      { expr: '2 × 5', ans: 10 },
      { expr: '3 × 4', ans: 12 },
      { expr: '7 + 6', ans: 13 },
      { expr: '3 × 5', ans: 15 },
      { expr: '4 × 4', ans: 16 },
      { expr: '9 + 9', ans: 18 },
      { expr: '4 × 5', ans: 20 },
      { expr: '3 × 7', ans: 21 },
      { expr: '6 × 4', ans: 24 },
      { expr: '5 × 5', ans: 25 },
      { expr: '3 × 9', ans: 27 },
      { expr: '6 × 5', ans: 30 },
    ];
    const selected = shuffle(pool, rng).slice(0, 8);
    selected.forEach((item, idx) => {
      const pairId = `pair-med-${idx}`;
      cards.push({
        id: `${pairId}-expr`,
        pairId,
        kind: 'expr',
        label: item.expr,
      });
      cards.push({
        id: `${pairId}-ans`,
        pairId,
        kind: 'answer',
        label: String(item.ans),
      });
    });
    return shuffle(cards, rng);
  }

  // hard: 8 pairs fractions vs decimals/percentages (all unique values!)
  const fracPool: { num: number; den: number; alt: string }[] = [
    { num: 1, den: 2, alt: '50%' },
    { num: 1, den: 4, alt: '25%' },
    { num: 3, den: 4, alt: '75%' },
    { num: 1, den: 5, alt: '0.2' },
    { num: 2, den: 5, alt: '40%' },
    { num: 3, den: 5, alt: '0.6' },
    { num: 4, den: 5, alt: '80%' },
    { num: 1, den: 10, alt: '10%' },
    { num: 3, den: 10, alt: '0.3' },
    { num: 7, den: 10, alt: '70%' },
    { num: 9, den: 10, alt: '0.9' },
    { num: 1, den: 8, alt: '0.125' },
  ];
  const selected = shuffle(fracPool, rng).slice(0, 8);
  selected.forEach((item, idx) => {
    const pairId = `pair-hard-${idx}`;
    cards.push({
      id: `${pairId}-frac`,
      pairId,
      kind: 'fraction',
      label: `${item.num}/${item.den}`,
      fraction: { num: item.num, den: item.den },
    });
    cards.push({
      id: `${pairId}-pct`,
      pairId,
      kind: 'percent',
      label: item.alt,
    });
  });
  return shuffle(cards, rng);
}

// ============================================================
// 4. LABIRIN NOMBOR (Number Path Maze)
// ============================================================

export interface MazeCell {
  r: number;
  c: number;
  value: number;
  isValid: boolean;
}

export interface NumberMazeData {
  size: number;
  ruleKind: 'ascending' | 'even' | 'multiple' | 'prime';
  divisor?: number;
  ruleTitle: BilingualText;
  ruleHint: BilingualText;
  cells: MazeCell[][];
  path: [number, number][];
}

function isPrime(n: number): boolean {
  if (n < 2) return false;
  if (n === 2) return true;
  if (n % 2 === 0) return false;
  for (let i = 3; i * i <= n; i += 2) {
    if (n % i === 0) return false;
  }
  return true;
}

const PRIME_POOL = [
  2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71,
];
const COMPOSITE_POOL = [
  4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 22, 24, 25, 26, 27, 28, 30, 32,
  33, 34, 35, 36, 38, 39, 40, 42, 44, 45, 46, 48, 49, 50,
];

function carveMazePath(size: number, rng: () => number): [number, number][] {
  const visited = Array.from({ length: size }, () =>
    Array<boolean>(size).fill(false)
  );
  const path: [number, number][] = [];

  const dfs = (r: number, c: number): boolean => {
    visited[r][c] = true;
    path.push([r, c]);
    if (r === size - 1 && c === size - 1) return true;

    const dirs: [number, number][] = [
      [0, 1],
      [1, 0],
      [0, -1],
      [-1, 0],
    ];
    // Bias toward target (right/down) while still creating winding turns
    const weighted = shuffle(dirs, rng).sort((a, b) => {
      const scoreA = a[0] + a[1] + (rng() < 0.45 ? 1.5 : 0);
      const scoreB = b[0] + b[1] + (rng() < 0.45 ? 1.5 : 0);
      return scoreB - scoreA;
    });

    for (const [dr, dc] of weighted) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nc < 0 || nr >= size || nc >= size) continue;
      if (visited[nr][nc]) continue;

      // Avoid 2x2 open blobs of path tiles so the maze feels crisp
      let adjacentPathCount = 0;
      for (const [ar, ac] of dirs) {
        const rr = nr + ar;
        const cc = nc + ac;
        if (rr >= 0 && cc >= 0 && rr < size && cc < size && visited[rr][cc]) {
          adjacentPathCount += 1;
        }
      }
      if (adjacentPathCount > 1) continue;

      if (dfs(nr, nc)) return true;
    }

    path.pop();
    return false;
  };

  if (dfs(0, 0) && path.length >= 2 * size - 1) {
    return path;
  }

  // Deterministic safe fallback staircase if DFS ever hit tight dead-end
  const fallback: [number, number][] = [];
  let r = 0;
  let c = 0;
  fallback.push([r, c]);
  while (r < size - 1 || c < size - 1) {
    if (r < size - 1 && (c === size - 1 || rng() < 0.5)) {
      r += 1;
    } else if (c < size - 1) {
      c += 1;
    }
    fallback.push([r, c]);
  }
  return fallback;
}

export function generateNumberMaze(
  difficulty: ArcadeDifficulty,
  seed: number
): NumberMazeData {
  const rng = createRng(seed ^ 0x71e2d3c4);
  const size = difficulty === 'hard' ? 6 : 5;
  const path = carveMazePath(size, rng);
  const pathIndexMap = new Map<string, number>();
  path.forEach(([r, c], idx) => {
    pathIndexMap.set(`${r},${c}`, idx);
  });

  let ruleKind: NumberMazeData['ruleKind'] = 'even';
  let divisor: number | undefined;
  let ruleTitle: BilingualText;
  let ruleHint: BilingualText;

  if (difficulty === 'easy') {
    ruleKind = rng() < 0.5 ? 'ascending' : 'even';
    if (ruleKind === 'ascending') {
      ruleTitle = {
        bm: 'Laluan Mengira Menaik (1, 2, 3...)',
        en: 'Ascending Count Path (1, 2, 3...)',
      };
      ruleHint = {
        bm: 'Lompat ke nombor seterusnya (+1) sehingga tamat!',
        en: 'Step to the next number (+1) all the way to the finish!',
      };
    } else {
      ruleTitle = {
        bm: 'Laluan Nombor Genap',
        en: 'Even Numbers Path',
      };
      ruleHint = {
        bm: 'Pijak nombor genap sahaja (berakhir 0, 2, 4, 6 atau 8).',
        en: 'Step only on even numbers (ending in 0, 2, 4, 6 or 8).',
      };
    }
  } else if (difficulty === 'medium') {
    ruleKind = 'multiple';
    divisor = pickOne([3, 4, 5], rng);
    ruleTitle = {
      bm: `Laluan Gandaan ${divisor}`,
      en: `Multiples of ${divisor} Path`,
    };
    ruleHint = {
      bm: `Pilih petak yang boleh dibahagi tepat dengan ${divisor}.`,
      en: `Step only on tiles divisible evenly by ${divisor}.`,
    };
  } else {
    if (rng() < 0.45) {
      ruleKind = 'prime';
      ruleTitle = {
        bm: 'Laluan Nombor Perdana',
        en: 'Prime Numbers Path',
      };
      ruleHint = {
        bm: 'Nombor perdana hanya boleh dibahagi dengan 1 dan dirinya sendiri.',
        en: 'Prime numbers are divisible only by 1 and themselves.',
      };
    } else {
      ruleKind = 'multiple';
      divisor = pickOne([6, 7, 8, 9], rng);
      ruleTitle = {
        bm: `Laluan Gandaan ${divisor}`,
        en: `Multiples of ${divisor} Path`,
      };
      ruleHint = {
        bm: `Ikut sifir ${divisor} untuk sampai ke bendera penamat.`,
        en: `Follow the ${divisor} times table to reach the finish flag.`,
      };
    }
  }

  const cells: MazeCell[][] = [];
  for (let r = 0; r < size; r += 1) {
    const row: MazeCell[] = [];
    for (let c = 0; c < size; c += 1) {
      const pIdx = pathIndexMap.get(`${r},${c}`);
      const onPath = pIdx !== undefined;

      let value = 0;
      if (ruleKind === 'ascending') {
        if (onPath) {
          value = pIdx + 1;
        } else {
          // Ensure decoy is clearly not an adjacent expected step
          const adjValues = new Set<number>();
          const dirs = [
            [0, 1],
            [1, 0],
            [0, -1],
            [-1, 0],
          ];
          for (const [dr, dc] of dirs) {
            const ni = pathIndexMap.get(`${r + dr},${c + dc}`);
            if (ni !== undefined) {
              adjValues.add(ni + 1);
              adjValues.add(ni + 2);
            }
          }
          let candidate = randInt(rng, path.length + 3, path.length + 22);
          while (adjValues.has(candidate)) {
            candidate += 1;
          }
          value = candidate;
        }
      } else if (ruleKind === 'even') {
        if (onPath) {
          value = 2 * randInt(rng, 1, 20);
        } else {
          value = 2 * randInt(rng, 0, 19) + 1;
        }
      } else if (ruleKind === 'multiple' && divisor) {
        if (onPath) {
          value = divisor * randInt(rng, 1, 12);
        } else {
          const offset = randInt(rng, 1, divisor - 1);
          value = divisor * randInt(rng, 1, 11) + offset;
        }
      } else {
        // prime
        if (onPath) {
          value = pickOne(PRIME_POOL.slice(0, 15), rng);
          if (!isPrime(value)) value = 7;
        } else {
          value = pickOne(COMPOSITE_POOL.slice(0, 24), rng);
        }
      }

      row.push({ r, c, value, isValid: onPath });
    }
    cells.push(row);
  }

  return {
    size,
    ruleKind,
    divisor,
    ruleTitle,
    ruleHint,
    cells,
    path,
  };
}
