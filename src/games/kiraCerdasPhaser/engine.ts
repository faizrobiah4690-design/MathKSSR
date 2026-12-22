import type { ArcadeDifficulty } from '../../types/math';
import type {
  AdaptiveTier,
  AnswerOutcome,
  BasicOp,
  MathMode,
  MathQuestion,
  SessionResult,
  SessionState,
  SifirStat,
  VisualHint,
  WeakQuestionEntry,
} from './types';

export type RngFn = () => number;

export const SIFIR_TABLES = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;

export const MODE_META: Record<
  MathMode,
  {
    symbol: string;
    labelBm: string;
    labelEn: string;
    descBm: string;
    descEn: string;
    colorHex: number;
    colorCss: string;
  }
> = {
  add: {
    symbol: '+',
    labelBm: 'Tambah',
    labelEn: 'Add',
    descBm: 'Gabung nombor pantas',
    descEn: 'Combine numbers quickly',
    colorHex: 0x087246,
    colorCss: '#087246',
  },
  sub: {
    symbol: '−',
    labelBm: 'Tolak',
    labelEn: 'Subtract',
    descBm: 'Cari baki dengan tepat',
    descEn: 'Find the remainder accurately',
    colorHex: 0x0284c7,
    colorCss: '#0284c7',
  },
  mul: {
    symbol: '×',
    labelBm: 'Darab (Sifir 2–12)',
    labelEn: 'Multiply (2–12)',
    descBm: 'Kuasai semua sifir KSSR',
    descEn: 'Master times tables 2–12',
    colorHex: 0xd97706,
    colorCss: '#d97706',
  },
  div: {
    symbol: '÷',
    labelBm: 'Bahagi',
    labelEn: 'Divide',
    descBm: 'Agih sama rata',
    descEn: 'Share equally into groups',
    colorHex: 0x7c3aed,
    colorCss: '#7c3aed',
  },
  mixed: {
    symbol: '★',
    labelBm: 'Mod Campuran',
    labelEn: 'Mixed Mode',
    descBm: 'Semua operasi + − × ÷',
    descEn: 'All operations + − × ÷',
    colorHex: 0xe11d48,
    colorCss: '#e11d48',
  },
};

export const LEVEL_META: Record<
  ArcadeDifficulty,
  { labelBm: string; yearsBm: string; labelEn: string }
> = {
  easy: { labelBm: 'Mudah', yearsBm: 'Tahun 1–2', labelEn: 'Easy (Y1–2)' },
  medium: { labelBm: 'Sederhana', yearsBm: 'Tahun 3–4', labelEn: 'Medium (Y3–4)' },
  hard: { labelBm: 'Cabar', yearsBm: 'Tahun 5–6', labelEn: 'Hard (Y5–6)' },
};

export function createSeededRng(seed: number): RngFn {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function randInt(min: number, max: number, rng: RngFn): number {
  const lo = Math.min(min, max);
  const hi = Math.max(min, max);
  return lo + Math.floor(rng() * (hi - lo + 1));
}

function pickOne<T>(items: readonly T[], rng: RngFn): T {
  return items[Math.floor(rng() * items.length)]!;
}

function shuffle<T>(arr: T[], rng: RngFn): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

export function opSymbol(op: BasicOp): string {
  switch (op) {
    case 'add':
      return '+';
    case 'sub':
      return '−';
    case 'mul':
      return '×';
    case 'div':
      return '÷';
  }
}

export function questionCanonicalId(op: BasicOp, a: number, b: number): string {
  return `${op}:${a}:${b}`;
}

export function computeAnswer(op: BasicOp, a: number, b: number): number {
  switch (op) {
    case 'add':
      return a + b;
    case 'sub':
      return Math.max(0, a - b);
    case 'mul':
      return a * b;
    case 'div':
      return b === 0 ? 0 : Math.floor(a / b);
  }
}

export function buildVisualHint(op: BasicOp, a: number, b: number, answer: number): VisualHint {
  if (op === 'add') {
    const tensA = Math.floor(a / 10);
    const onesA = a % 10;
    const tensB = Math.floor(b / 10);
    const onesB = b % 10;
    const captionBm =
      a >= 10 || b >= 10
        ? `Cantumkan puluh (${(tensA + tensB) * 10}) + sa (${onesA + onesB})`
        : `Kira sambung dari ${a}, tambah ${b} langkah`;
    const captionEn =
      a >= 10 || b >= 10
        ? `Combine tens (${(tensA + tensB) * 10}) + ones (${onesA + onesB})`
        : `Count on ${b} steps from ${a}`;
    return { kind: 'blocks', op, a, b, answer, captionBm, captionEn };
  }

  if (op === 'sub') {
    const captionBm = `Mulakan dengan ${a}, buang ${b} blok untuk cari baki`;
    const captionEn = `Start with ${a}, cross out ${b} blocks to find what remains`;
    return { kind: 'blocks', op, a, b, answer, captionBm, captionEn };
  }

  if (op === 'mul') {
    const rows = Math.min(a, 12);
    const cols = Math.min(b, 12);
    const skipSample = Array.from({ length: Math.min(4, rows) }, (_, idx) => (idx + 1) * b).join(
      ', '
    );
    const captionBm = `${a} baris × ${b} biji — kira langkau ${b}: ${skipSample}${rows > 4 ? '...' : ''}`;
    const captionEn = `${a} rows × ${b} dots — skip-count by ${b}: ${skipSample}${rows > 4 ? '...' : ''}`;
    return { kind: 'grid', op, a, b, answer, rows, cols, captionBm, captionEn };
  }

  // div
  const rows = Math.min(b, 12);
  const cols = Math.min(answer, 12);
  const captionBm = `Agih ${a} sama rata kepada ${b} kumpulan (${b} × ? = ${a})`;
  const captionEn = `Share ${a} equally into ${b} groups (${b} × ? = ${a})`;
  return { kind: 'grid', op, a, b, answer, rows, cols, captionBm, captionEn };
}

export function buildChoices(
  answer: number,
  op: BasicOp,
  a: number,
  b: number,
  rng: RngFn
): number[] {
  const candidates = new Set<number>([answer]);
  const offsets: number[] = [];

  if (op === 'mul') {
    offsets.push(b, -b, a, -a, 1, -1, 2, -2, 10, -10);
  } else if (op === 'div') {
    offsets.push(1, -1, 2, -2, 3, -3, 4);
  } else if (answer >= 20) {
    offsets.push(1, -1, 2, -2, 10, -10, 5, -5, 11, -9);
  } else {
    offsets.push(1, -1, 2, -2, 3, -3, 4, 5);
  }

  for (const delta of shuffle(offsets, rng)) {
    if (candidates.size >= 4) break;
    const val = answer + delta;
    if (val >= 0 && val !== answer) {
      candidates.add(val);
    }
  }

  let fallback = 1;
  while (candidates.size < 4) {
    const up = answer + fallback;
    if (!candidates.has(up)) {
      candidates.add(up);
    } else if (answer - fallback >= 0 && !candidates.has(answer - fallback)) {
      candidates.add(answer - fallback);
    }
    fallback += 1;
  }

  return shuffle(Array.from(candidates), rng);
}

function pickOpForMode(
  mode: MathMode,
  level: ArcadeDifficulty,
  lastOp: BasicOp | null,
  sameOpRun: number,
  rng: RngFn
): BasicOp {
  if (mode !== 'mixed') return mode;
  const pool: BasicOp[] =
    level === 'easy'
      ? ['add', 'add', 'sub', 'sub', 'mul', 'div']
      : ['add', 'sub', 'mul', 'div'];
  let chosen = pickOne(pool, rng);
  if (chosen === lastOp && sameOpRun >= 2) {
    const others = pool.filter((o) => o !== lastOp);
    chosen = pickOne(others, rng);
  }
  return chosen;
}

function generateOperands(
  op: BasicOp,
  level: ArcadeDifficulty,
  tier: AdaptiveTier,
  sifirFocusTable: number | undefined,
  rng: RngFn
): { a: number; b: number; sifirTable?: number } {
  if (op === 'add') {
    if (level === 'easy') {
      const ranges: [number, number, number, number][] = [
        [1, 8, 1, 7],
        [4, 12, 2, 9],
        [8, 20, 4, 12],
        [12, 35, 6, 19],
        [18, 55, 9, 28],
      ];
      const [a1, a2, b1, b2] = ranges[tier - 1]!;
      return { a: randInt(a1, a2, rng), b: randInt(b1, b2, rng) };
    }
    if (level === 'medium') {
      const ranges: [number, number, number, number][] = [
        [12, 38, 8, 25],
        [24, 65, 14, 42],
        [45, 120, 22, 75],
        [75, 190, 35, 125],
        [110, 290, 48, 195],
      ];
      const [a1, a2, b1, b2] = ranges[tier - 1]!;
      return { a: randInt(a1, a2, rng), b: randInt(b1, b2, rng) };
    }
    const ranges: [number, number, number, number][] = [
      [45, 140, 25, 95],
      [85, 250, 45, 165],
      [140, 390, 75, 260],
      [220, 580, 125, 380],
      [310, 750, 180, 490],
    ];
    const [a1, a2, b1, b2] = ranges[tier - 1]!;
    return { a: randInt(a1, a2, rng), b: randInt(b1, b2, rng) };
  }

  if (op === 'sub') {
    if (level === 'easy') {
      const maxA = [10, 16, 25, 42, 65][tier - 1]!;
      const a = randInt(Math.max(4, Math.floor(maxA * 0.45)), maxA, rng);
      const b = randInt(1, Math.max(2, a - 1), rng);
      return { a, b };
    }
    if (level === 'medium') {
      const maxA = [45, 85, 145, 230, 340][tier - 1]!;
      const a = randInt(Math.floor(maxA * 0.45), maxA, rng);
      const b = randInt(8, Math.max(10, a - 5), rng);
      return { a, b };
    }
    const maxA = [160, 280, 450, 680, 920][tier - 1]!;
    const a = randInt(Math.floor(maxA * 0.45), maxA, rng);
    const b = randInt(25, Math.max(30, a - 12), rng);
    return { a, b };
  }

  if (op === 'mul') {
    const tablesByLevel: Record<ArcadeDifficulty, number[][]> = {
      easy: [
        [2, 3, 5],
        [2, 3, 4, 5],
        [2, 3, 4, 5, 6],
        [2, 3, 4, 5, 6, 7],
        [2, 3, 4, 5, 6, 7, 8],
      ],
      medium: [
        [2, 3, 4, 5, 6],
        [3, 4, 5, 6, 7, 8],
        [4, 5, 6, 7, 8, 9],
        [4, 6, 7, 8, 9, 10, 11],
        [3, 4, 6, 7, 8, 9, 11, 12],
      ],
      hard: [
        [4, 6, 7, 8, 9],
        [6, 7, 8, 9, 11, 12],
        [6, 7, 8, 9, 11, 12],
        [7, 8, 9, 11, 12],
        [7, 8, 9, 11, 12],
      ],
    };
    const tablePool = tablesByLevel[level][tier - 1]!;
    const table =
      sifirFocusTable && sifirFocusTable >= 2 && sifirFocusTable <= 12
        ? sifirFocusTable
        : pickOne(tablePool, rng);
    const maxFactor =
      level === 'easy'
        ? Math.min(10, 5 + tier)
        : level === 'medium'
          ? Math.min(12, 8 + tier)
          : 12;
    const minFactor = level === 'hard' && tier >= 3 ? 4 : 2;
    const other = randInt(minFactor, maxFactor, rng);
    const swap = rng() < 0.4;
    return {
      a: swap ? other : table,
      b: swap ? table : other,
      sifirTable: table,
    };
  }

  // div (exact division paired with Sifir 2..12)
  const divTables: Record<ArcadeDifficulty, number[][]> = {
    easy: [
      [2, 3, 5],
      [2, 3, 4, 5],
      [2, 3, 4, 5, 6],
      [2, 3, 4, 5, 6],
      [2, 3, 4, 5, 6, 7],
    ],
    medium: [
      [2, 3, 4, 5, 6],
      [3, 4, 5, 6, 7, 8],
      [4, 5, 6, 7, 8, 9],
      [4, 6, 7, 8, 9, 10],
      [5, 6, 7, 8, 9, 11, 12],
    ],
    hard: [
      [4, 6, 7, 8, 9],
      [6, 7, 8, 9, 11, 12],
      [6, 7, 8, 9, 11, 12],
      [7, 8, 9, 11, 12],
      [7, 8, 9, 11, 12],
    ],
  };
  const divisor = pickOne(divTables[level][tier - 1]!, rng);
  const maxQuotient = level === 'easy' ? Math.min(10, 5 + tier) : 12;
  const quotient = randInt(2, maxQuotient, rng);
  return {
    a: divisor * quotient,
    b: divisor,
    sifirTable: divisor,
  };
}

export function buildQuestionFromSpec(
  op: BasicOp,
  a: number,
  b: number,
  tier: AdaptiveTier,
  isRetry: boolean,
  rng: RngFn,
  sifirTable?: number
): MathQuestion {
  const answer = computeAnswer(op, a, b);
  const inferredSifir =
    sifirTable ??
    (op === 'mul'
      ? a >= 2 && a <= 12
        ? a
        : b >= 2 && b <= 12
          ? b
          : undefined
      : op === 'div' && b >= 2 && b <= 12
        ? b
        : undefined);
  return {
    id: questionCanonicalId(op, a, b),
    op,
    a,
    b,
    answer,
    prompt: `${a} ${opSymbol(op)} ${b} = ?`,
    choices: buildChoices(answer, op, a, b, rng),
    tier,
    sifirTable: inferredSifir,
    isRetry,
    hint: buildVisualHint(op, a, b, answer),
  };
}

function isEntryCompatibleWithMode(entry: WeakQuestionEntry, mode: MathMode): boolean {
  return mode === 'mixed' || entry.op === mode;
}

export function generateNextQuestion(
  params: {
    mode: MathMode;
    level: ArcadeDifficulty;
    adaptiveTier: AdaptiveTier;
    weakQueue: WeakQuestionEntry[];
    lastOp: BasicOp | null;
    sameOpRun: number;
    lastQuestionId?: string;
    sifirFocusTable?: number;
  },
  rng: RngFn = Math.random
): { question: MathQuestion; updatedQueue: WeakQuestionEntry[] } {
  const updatedQueue = params.weakQueue.map((entry) => ({
    ...entry,
    cooldown: Math.max(0, entry.cooldown - 1),
  }));

  // Spaced-retry: surface a due weak question matching the current mode
  const dueIdx = updatedQueue.findIndex(
    (entry) =>
      entry.cooldown <= 0 &&
      isEntryCompatibleWithMode(entry, params.mode) &&
      entry.id !== params.lastQuestionId
  );

  if (dueIdx >= 0) {
    const due = updatedQueue[dueIdx]!;
    updatedQueue[dueIdx] = { ...due, cooldown: 3 };
    const question = buildQuestionFromSpec(due.op, due.a, due.b, due.tier, true, rng);
    return { question, updatedQueue };
  }

  const op = pickOpForMode(params.mode, params.level, params.lastOp, params.sameOpRun, rng);
  let generated = generateOperands(op, params.level, params.adaptiveTier, params.sifirFocusTable, rng);
  // Avoid immediate duplicate back-to-back question
  for (let tries = 0; tries < 4; tries++) {
    if (questionCanonicalId(op, generated.a, generated.b) !== params.lastQuestionId) break;
    generated = generateOperands(op, params.level, params.adaptiveTier, params.sifirFocusTable, rng);
  }

  const question = buildQuestionFromSpec(
    op,
    generated.a,
    generated.b,
    params.adaptiveTier,
    false,
    rng,
    generated.sifirTable
  );
  return { question, updatedQueue };
}

export function createSessionState(
  mode: MathMode,
  level: ArcadeDifficulty,
  savedWeakQueue: WeakQuestionEntry[],
  totalQuestions = 10,
  rng: RngFn = Math.random,
  sifirFocusTable?: number
): SessionState {
  const initialQueue = savedWeakQueue.map((w) => ({
    ...w,
    // Ensure saved weak questions appear after at least 1 warm-up question
    cooldown: Math.max(1, w.cooldown),
  }));
  const { question, updatedQueue } = generateNextQuestion(
    {
      mode,
      level,
      adaptiveTier: 1,
      weakQueue: initialQueue,
      lastOp: null,
      sameOpRun: 0,
      sifirFocusTable,
    },
    rng
  );

  return {
    mode,
    level,
    totalQuestions,
    questionIndex: 0,
    adaptiveTier: 1,
    score: 0,
    streak: 0,
    bestStreak: 0,
    firstTryCorrect: 0,
    totalCorrect: 0,
    totalMistakes: 0,
    consecutiveWrong: 0,
    currentAttemptsOnQuestion: 0,
    lastOp: question.op,
    sameOpRun: 1,
    currentQuestion: question,
    weakQueue: updatedQueue,
    sifirSessionStats: {},
    missedSummaries: [],
    finished: false,
  };
}

function recordSifirStat(
  map: Record<string, SifirStat>,
  table: number | undefined,
  correct: boolean
): void {
  if (!table || table < 2 || table > 12) return;
  const key = String(table);
  const existing = map[key] ?? { correct: 0, attempts: 0 };
  map[key] = {
    correct: existing.correct + (correct ? 1 : 0),
    attempts: existing.attempts + 1,
  };
}

export function submitAnswer(
  state: SessionState,
  userAnswer: number,
  rng: RngFn = Math.random,
  sifirFocusTable?: number
): AnswerOutcome {
  if (state.finished) {
    return {
      correct: false,
      pointsEarned: 0,
      leveledUp: false,
      easedDown: false,
      streak: state.streak,
      showHint: false,
      revealAndAdvance: false,
      sessionFinished: true,
      nextQuestion: null,
    };
  }

  const q = state.currentQuestion;
  const isFirstTry = state.currentAttemptsOnQuestion === 0;
  state.currentAttemptsOnQuestion += 1;

  if (userAnswer === q.answer) {
    state.totalCorrect += 1;
    state.consecutiveWrong = 0;

    if (isFirstTry) {
      state.firstTryCorrect += 1;
      state.streak += 1;
      if (state.streak > state.bestStreak) state.bestStreak = state.streak;
      recordSifirStat(state.sifirSessionStats, q.sifirTable, true);
    }

    // Adaptive ramp-up: every 3 consecutive first-try correct answers raises tier gently
    let leveledUp = false;
    if (isFirstTry && state.streak > 0 && state.streak % 3 === 0 && state.adaptiveTier < 5) {
      state.adaptiveTier = (state.adaptiveTier + 1) as AdaptiveTier;
      leveledUp = true;
    }

    // Update weak queue mastery if this question was tracked
    const weakIdx = state.weakQueue.findIndex((w) => w.id === q.id);
    if (weakIdx >= 0) {
      const entry = state.weakQueue[weakIdx]!;
      const nextCorrectStreak = entry.correctStreak + (isFirstTry ? 1 : 0);
      if (nextCorrectStreak >= 2) {
        state.weakQueue.splice(weakIdx, 1);
      } else {
        state.weakQueue[weakIdx] = {
          ...entry,
          correctStreak: nextCorrectStreak,
          cooldown: 3,
        };
      }
    }

    // Score: full points on first try, encouraging half points after using visual hint
    const basePoints = 100 + q.tier * 20;
    const multiplier = isFirstTry ? 1 + Math.min(state.streak - 1, 5) * 0.25 : 0.5;
    const pointsEarned = Math.round((basePoints * multiplier) / 10) * 10;
    state.score += pointsEarned;

    return advanceAfterQuestion(state, {
      correct: true,
      pointsEarned,
      leveledUp,
      easedDown: false,
      revealAndAdvance: false,
      rng,
      sifirFocusTable,
    });
  }

  // Wrong answer: gentle response (no harsh score penalty!)
  state.totalMistakes += 1;
  state.streak = 0;
  state.consecutiveWrong += 1;

  if (isFirstTry) {
    recordSifirStat(state.sifirSessionStats, q.sifirTable, false);
    const summaryText = `${q.a} ${opSymbol(q.op)} ${q.b} = ${q.answer}`;
    if (!state.missedSummaries.includes(summaryText)) {
      state.missedSummaries.push(summaryText);
    }
  }

  // Save to weak-question queue for spaced repetition (2-3 questions later)
  const existingIdx = state.weakQueue.findIndex((w) => w.id === q.id);
  if (existingIdx >= 0) {
    const existing = state.weakQueue[existingIdx]!;
    state.weakQueue[existingIdx] = {
      ...existing,
      misses: existing.misses + 1,
      correctStreak: 0,
      cooldown: 2,
    };
  } else {
    state.weakQueue.push({
      id: q.id,
      op: q.op,
      a: q.a,
      b: q.b,
      tier: q.tier,
      misses: 1,
      correctStreak: 0,
      cooldown: 2,
    });
    if (state.weakQueue.length > 24) {
      state.weakQueue.shift();
    }
  }

  // Ease difficulty gently if 2 consecutive mistakes
  let easedDown = false;
  if (state.consecutiveWrong >= 2 && state.adaptiveTier > 1) {
    state.adaptiveTier = (state.adaptiveTier - 1) as AdaptiveTier;
    state.consecutiveWrong = 0;
    easedDown = true;
  }

  // After 2 failed attempts on the same question, reveal answer kindly and advance
  if (state.currentAttemptsOnQuestion >= 2) {
    return advanceAfterQuestion(state, {
      correct: false,
      pointsEarned: 0,
      leveledUp: false,
      easedDown,
      revealAndAdvance: true,
      rng,
      sifirFocusTable,
    });
  }

  // First miss: stay on question, reveal visual hint so the pupil can solve it!
  return {
    correct: false,
    pointsEarned: 0,
    leveledUp: false,
    easedDown,
    streak: 0,
    showHint: true,
    revealAndAdvance: false,
    sessionFinished: false,
    nextQuestion: null,
  };
}

function advanceAfterQuestion(
  state: SessionState,
  opts: {
    correct: boolean;
    pointsEarned: number;
    leveledUp: boolean;
    easedDown: boolean;
    revealAndAdvance: boolean;
    rng: RngFn;
    sifirFocusTable?: number;
  }
): AnswerOutcome {
  state.questionIndex += 1;
  state.currentAttemptsOnQuestion = 0;

  if (state.questionIndex >= state.totalQuestions) {
    state.finished = true;
    return {
      correct: opts.correct,
      pointsEarned: opts.pointsEarned,
      leveledUp: opts.leveledUp,
      easedDown: opts.easedDown,
      streak: state.streak,
      showHint: opts.revealAndAdvance,
      revealAndAdvance: opts.revealAndAdvance,
      sessionFinished: true,
      nextQuestion: null,
    };
  }

  const prevId = state.currentQuestion.id;
  const { question, updatedQueue } = generateNextQuestion(
    {
      mode: state.mode,
      level: state.level,
      adaptiveTier: state.adaptiveTier,
      weakQueue: state.weakQueue,
      lastOp: state.lastOp,
      sameOpRun: state.sameOpRun,
      lastQuestionId: prevId,
      sifirFocusTable: opts.sifirFocusTable,
    },
    opts.rng
  );

  state.weakQueue = updatedQueue;
  state.sameOpRun = question.op === state.lastOp ? state.sameOpRun + 1 : 1;
  state.lastOp = question.op;
  state.currentQuestion = question;

  return {
    correct: opts.correct,
    pointsEarned: opts.pointsEarned,
    leveledUp: opts.leveledUp,
    easedDown: opts.easedDown,
    streak: state.streak,
    showHint: opts.revealAndAdvance,
    revealAndAdvance: opts.revealAndAdvance,
    sessionFinished: false,
    nextQuestion: question,
  };
}

export function computeStars(accuracyPct: number): 1 | 2 | 3 {
  if (accuracyPct >= 90) return 3;
  if (accuracyPct >= 75) return 2;
  return 1;
}

export function buildSessionResult(state: SessionState): SessionResult {
  const accuracyPct =
    state.totalQuestions > 0
      ? Math.round((state.firstTryCorrect / state.totalQuestions) * 100)
      : 0;
  return {
    mode: state.mode,
    level: state.level,
    score: state.score,
    stars: computeStars(accuracyPct),
    accuracyPct,
    bestStreak: state.bestStreak,
    firstTryCorrect: state.firstTryCorrect,
    totalQuestions: state.totalQuestions,
    adaptiveTierReached: state.adaptiveTier,
    missedSummaries: [...state.missedSummaries],
    sifirSessionStats: { ...state.sifirSessionStats },
    weakQueue: state.weakQueue.map((w) => ({ ...w })),
  };
}
