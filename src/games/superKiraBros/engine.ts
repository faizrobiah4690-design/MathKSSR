import type { ArcadeDifficulty, Lang } from '../../types/math';
import type {
  BossArenaDef,
  BounceCloudDef,
  CoinDef,
  EnemyDef,
  GateZoneDef,
  LavaZoneDef,
  MarioOp,
  MarioQuestion,
  MarioWeakQuestion,
  MarioWorldDef,
  MarioWorldId,
  MovingPlatformDef,
  PipeDef,
  PlatformSegment,
  StageLayout,
  TorchDef,
  VisualAidModel,
} from './types';

export const GAME_W = 480;
export const GAME_H = 360;
export const TILE_SIZE = 32;
export const GROUND_Y = 304; // Top of ground surface (bottom 56px = ground tiles)
export const WORLD_WIDTH = 2688; // 84 tiles wide

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

export const MARIO_WORLDS: MarioWorldDef[] = [
  {
    id: 'world-1-1',
    order: 1,
    code: '1-1',
    titleBm: 'Padang Tambah & Tolak',
    titleEn: 'Add & Subtract Meadow',
    subtitleBm: 'Lompat bongkah ? untuk operasi + dan −',
    subtitleEn: 'Bonk ? blocks for + and − equations',
    theme: 'sunny',
    ops: ['add', 'sub'],
    skyHex: '#5C94FC',
    skyInt: 0x5c94fc,
    accentInt: 0x22c55e,
    accentHex: '#22C55E',
    hillInt: 0x22a84a,
  },
  {
    id: 'world-1-2',
    order: 2,
    code: '1-2',
    titleBm: 'Gua Sifir Darab',
    titleEn: 'Times Table Cavern',
    subtitleBm: 'Terokai gua bata sambil kuasai Sifir 2–12',
    subtitleEn: 'Explore the brick cavern & master Times Tables 2–12',
    theme: 'underground',
    ops: ['mul'],
    skyHex: '#131A38',
    skyInt: 0x131a38,
    accentInt: 0x38bdf8,
    accentHex: '#38BDF8',
    hillInt: 0x1e2952,
  },
  {
    id: 'world-1-3',
    order: 3,
    code: '1-3',
    titleBm: 'Jambatan Bahagi & ★',
    titleEn: 'Divide & Mix Bridge',
    subtitleBm: 'Lompat platform awan dengan cabaran ÷ & ★',
    subtitleEn: 'Leap sky platforms with ÷ & mixed challenges',
    theme: 'sunset',
    ops: ['div', 'add', 'sub', 'mul'],
    skyHex: '#F97316',
    skyInt: 0xf97316,
    accentInt: 0xfacc15,
    accentHex: '#FACC15',
    hillInt: 0xc2410c,
  },
  {
    id: 'world-1-4',
    order: 4,
    code: '1-4',
    titleBm: 'Kubu Bos Raja Angka',
    titleEn: 'King Number Boss Castle',
    subtitleBm: 'Tewaskan Raja Angka dengan kuasa + − × ÷!',
    subtitleEn: 'Defeat King Number using + − × ÷ power!',
    theme: 'castle',
    ops: ['add', 'sub', 'mul', 'div'],
    skyHex: '#1B1035',
    skyInt: 0x1b1035,
    accentInt: 0xf97316,
    accentHex: '#F97316',
    hillInt: 0x2e1a4d,
    isBossWorld: true,
  },
];

export function getMarioWorld(id: MarioWorldId): MarioWorldDef {
  return MARIO_WORLDS.find((w) => w.id === id) ?? MARIO_WORLDS[0]!;
}

export function getNextMarioWorldId(id: MarioWorldId): MarioWorldId | null {
  const idx = MARIO_WORLDS.findIndex((w) => w.id === id);
  if (idx < 0 || idx >= MARIO_WORLDS.length - 1) return null;
  return MARIO_WORLDS[idx + 1]!.id;
}

export function createSeededRng(seed: number): () => number {
  let state = (seed >>> 0) || 123456789;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function randInt(rng: () => number, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1));
}

function buildThreeUniqueChoices(
  answer: number,
  op: MarioOp,
  a: number,
  b: number,
  rng: () => number
): { choices: [number, number, number]; correctIndex: 0 | 1 | 2 } {
  const candidates = new Set<number>();
  const nearOffsets =
    op === 'mul'
      ? [a, -a, b, -b, 2, -2, 1, -1, 4, -4, 10, -10]
      : op === 'div'
        ? [1, -1, 2, -2, 3, -3, 4]
        : [1, -1, 2, -2, 3, -3, 5, -5, 10, -10];

  // Shuffle offsets deterministically
  const shuffledOffsets = [...nearOffsets];
  for (let i = shuffledOffsets.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [shuffledOffsets[i], shuffledOffsets[j]] = [shuffledOffsets[j]!, shuffledOffsets[i]!];
  }

  for (const delta of shuffledOffsets) {
    const val = answer + delta;
    if (val >= 0 && val !== answer) {
      candidates.add(val);
      if (candidates.size >= 2) break;
    }
  }

  let fallback = 1;
  while (candidates.size < 2) {
    const val = answer + fallback;
    if (val >= 0 && val !== answer) candidates.add(val);
    fallback += 1;
  }

  const arr = [answer, ...Array.from(candidates).slice(0, 2)];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j]!, arr[i]!];
  }

  const correctIndex = arr.indexOf(answer) as 0 | 1 | 2;
  return {
    choices: [arr[0]!, arr[1]!, arr[2]!],
    correctIndex,
  };
}

function buildQuestionFromOperands(
  op: MarioOp,
  a: number,
  b: number,
  index: number,
  rng: () => number,
  isReview = false
): MarioQuestion {
  let answer = 0;
  let prompt = '';
  let hintBm = '';
  let hintEn = '';

  if (op === 'add') {
    answer = a + b;
    prompt = `${a} + ${b} = ?`;
    hintBm = `Mula dari ${a}, tambah ${b} langkah ke hadapan.`;
    hintEn = `Start at ${a}, count forward by ${b}.`;
  } else if (op === 'sub') {
    answer = a - b;
    prompt = `${a} − ${b} = ?`;
    hintBm = `Dari ${a}, undur ${b} langkah. (Semak: jawapan + ${b} = ${a})`;
    hintEn = `From ${a}, count back ${b}. (Check: answer + ${b} = ${a})`;
  } else if (op === 'mul') {
    answer = a * b;
    prompt = `${a} × ${b} = ?`;
    const sampleCount = Math.min(b, 5);
    const repeated = Array.from({ length: sampleCount }, () => `${a}`).join('+');
    const ellipsis = b > 5 ? '+...' : '';
    hintBm = `Sifir ${a} × ${b} = ${repeated}${ellipsis} (${b} kumpulan ${a}).`;
    hintEn = `${a} × ${b} = ${repeated}${ellipsis} (${b} groups of ${a}).`;
  } else {
    answer = Math.floor(a / Math.max(1, b));
    prompt = `${a} ÷ ${b} = ?`;
    hintBm = `Kongsi ${a} sama rata ke ${b} bakul (? × ${b} = ${a}).`;
    hintEn = `Share ${a} equally into ${b} baskets (? × ${b} = ${a}).`;
  }

  const { choices, correctIndex } = buildThreeUniqueChoices(answer, op, a, b, rng);

  return {
    id: `mq-${op}-${index}-${a}-${b}${isReview ? '-rev' : ''}`,
    op,
    a,
    b,
    answer,
    prompt,
    choices,
    correctIndex,
    hintBm,
    hintEn,
    isReview,
  };
}

function generateSingleQuestion(
  op: MarioOp,
  difficulty: ArcadeDifficulty,
  index: number,
  rng: () => number
): MarioQuestion {
  let a = 0;
  let b = 0;

  if (op === 'add') {
    const maxVal = difficulty === 'easy' ? 12 : difficulty === 'medium' ? 32 : 60;
    const minVal = difficulty === 'easy' ? 3 : difficulty === 'medium' ? 8 : 15;
    a = randInt(rng, minVal, maxVal);
    b = randInt(rng, 2, difficulty === 'easy' ? 8 : Math.max(6, Math.floor(maxVal * 0.55)));
  } else if (op === 'sub') {
    const maxVal = difficulty === 'easy' ? 16 : difficulty === 'medium' ? 38 : 70;
    const minVal = difficulty === 'easy' ? 7 : difficulty === 'medium' ? 14 : 24;
    a = randInt(rng, minVal, maxVal);
    b = randInt(rng, 2, Math.max(4, Math.min(a - 1, difficulty === 'easy' ? 9 : a - 2)));
  } else if (op === 'mul') {
    const tableMin = difficulty === 'easy' ? 2 : difficulty === 'medium' ? 3 : 4;
    const tableMax = difficulty === 'easy' ? 5 : difficulty === 'medium' ? 9 : 12;
    const multMax = difficulty === 'easy' ? 6 : difficulty === 'medium' ? 9 : 12;
    a = randInt(rng, tableMin, tableMax);
    b = randInt(rng, 2, multMax);
  } else {
    const divMin = difficulty === 'easy' ? 2 : difficulty === 'medium' ? 3 : 4;
    const divMax = difficulty === 'easy' ? 5 : difficulty === 'medium' ? 9 : 12;
    const qMax = difficulty === 'easy' ? 6 : difficulty === 'medium' ? 9 : 12;
    b = randInt(rng, divMin, divMax);
    const quotient = randInt(rng, 2, qMax);
    a = b * quotient;
  }

  return buildQuestionFromOperands(op, a, b, index, rng, false);
}

/**
 * Generates an extra-approachable KSSR question for struggling learners when
 * adaptive scaffolding steps down after consecutive misses.
 */
export function generateGentleQuestion(
  op: MarioOp,
  index: number,
  seed: number = Date.now()
): MarioQuestion {
  const rng = createSeededRng(seed + index * 31 + 17);
  if (op === 'add') {
    const a = randInt(rng, 3, 9);
    const b = randInt(rng, 2, 6);
    return buildQuestionFromOperands('add', a, b, index, rng, false);
  }
  if (op === 'sub') {
    const a = randInt(rng, 6, 14);
    const b = randInt(rng, 2, Math.min(6, a - 2));
    return buildQuestionFromOperands('sub', a, b, index, rng, false);
  }
  if (op === 'mul') {
    const a = randInt(rng, 2, 5);
    const b = randInt(rng, 2, 5);
    return buildQuestionFromOperands('mul', a, b, index, rng, false);
  }
  const b = randInt(rng, 2, 5);
  const quotient = randInt(rng, 2, 5);
  return buildQuestionFromOperands('div', b * quotient, b, index, rng, false);
}

/**
 * Builds a Concrete-Pictorial-Abstract (CPA) Visual Aid descriptor for a question.
 * Never reveals the final answer directly so the child counts/reasons to discover it!
 */
export function buildVisualAid(q: MarioQuestion, lang: Lang): VisualAidModel {
  const isBm = lang === 'bm';
  const symbol = q.op === 'add' ? '+' : q.op === 'sub' ? '−' : q.op === 'mul' ? '×' : '÷';
  let formulaRecap = `${q.a} ${symbol} ${q.b} = ${q.answer}`;

  if (q.op === 'add') {
    if (q.a <= 12 && q.b <= 12) {
      return {
        kind: 'add-dots',
        caption: isBm
          ? `Kira semua bintang: ${q.a} biru + ${q.b} hijau`
          : `Count all stars: ${q.a} blue + ${q.b} green`,
        formulaRecap,
        a: q.a,
        b: q.b,
        answer: q.answer,
      };
    }
    const tens = Math.floor(q.b / 10) * 10;
    const ones = q.b % 10;
    const steps: string[] = [String(q.a)];
    if (tens > 0 && ones > 0) {
      steps.push(`+${tens} → ${q.a + tens}`, `+${ones} → ?`);
    } else {
      steps.push(`+${q.b} → ?`);
    }
    return {
      kind: 'add-jump',
      caption: isBm
        ? `Lompat puluh & sa dari ${q.a}: tambah ${tens > 0 && ones > 0 ? `${tens} lalu ${ones}` : q.b}`
        : `Jump tens & ones from ${q.a}: add ${tens > 0 && ones > 0 ? `${tens} then ${ones}` : q.b}`,
      formulaRecap,
      a: q.a,
      b: q.b,
      answer: q.answer,
      steps,
    };
  }

  if (q.op === 'sub') {
    if (q.a <= 20) {
      return {
        kind: 'sub-cross',
        caption: isBm
          ? `Ada ${q.a} bintang, pangkah ${q.b}. Kira baki yang terang!`
          : `Start with ${q.a} stars, cross out ${q.b}. Count what stays!`,
        formulaRecap,
        a: q.a,
        b: q.b,
        answer: q.answer,
      };
    }
    const tens = Math.floor(q.b / 10) * 10;
    const ones = q.b % 10;
    const steps: string[] = [String(q.a)];
    if (tens > 0 && ones > 0) {
      steps.push(`−${tens} → ${q.a - tens}`, `−${ones} → ?`);
    } else {
      steps.push(`−${q.b} → ?`);
    }
    return {
      kind: 'sub-jump',
      caption: isBm
        ? `Undur langkah dari ${q.a}: tolak ${tens > 0 && ones > 0 ? `${tens} lalu ${ones}` : q.b}`
        : `Step back from ${q.a}: subtract ${tens > 0 && ones > 0 ? `${tens} then ${ones}` : q.b}`,
      formulaRecap,
      a: q.a,
      b: q.b,
      answer: q.answer,
      steps,
    };
  }

  if (q.op === 'mul') {
    const groups = Math.min(q.a, q.b);
    const perGroup = Math.max(q.a, q.b);
    if (groups <= 5) {
      const rep = Array.from({ length: groups }, () => String(perGroup)).join('+');
      formulaRecap = `${q.a} × ${q.b} = ${rep} = ${q.answer}`;
    }
    if (groups <= 6 && perGroup <= 8) {
      const steps: string[] = [];
      for (let i = 1; i <= groups; i += 1) {
        steps.push(i === groups ? '?' : String(i * perGroup));
      }
      return {
        kind: 'mul-groups',
        caption: isBm
          ? `${groups} kumpulan × ${perGroup} bintang — kira gandaan ${perGroup}!`
          : `${groups} groups × ${perGroup} stars — skip-count by ${perGroup}!`,
        formulaRecap,
        a: q.a,
        b: q.b,
        answer: q.answer,
        groups,
        perGroup,
        steps,
      };
    }
    // Larger multiplication: break-apart into ×5 + remainder (KSSR distributive strategy)
    const base = q.a;
    const splitA = Math.min(5, q.b - 1);
    const splitB = q.b - splitA;
    const part1 = base * splitA;
    const part2 = base * splitB;
    return {
      kind: 'mul-split',
      caption: isBm
        ? `Pecah Sifir: (${base}×${splitA}) + (${base}×${splitB}) = ${part1} + ${part2}`
        : `Split Table: (${base}×${splitA}) + (${base}×${splitB}) = ${part1} + ${part2}`,
      formulaRecap,
      a: q.a,
      b: q.b,
      answer: q.answer,
      steps: [`${base}×${splitA} = ${part1}`, `${base}×${splitB} = ${part2}`, `${part1} + ${part2} = ?`],
    };
  }

  // Division
  if (q.b <= 6 && q.answer <= 8) {
    return {
      kind: 'div-baskets',
      caption: isBm
        ? `Kongsi ${q.a} bintang sama rata ke ${q.b} bakul. Kira 1 bakul!`
        : `Share ${q.a} stars equally into ${q.b} baskets. Count 1 basket!`,
      formulaRecap: `${q.a} ÷ ${q.b} = ${q.answer}  (${q.answer} × ${q.b} = ${q.a})`,
      a: q.a,
      b: q.b,
      answer: q.answer,
      groups: q.b,
      perGroup: q.answer,
    };
  }

  // Larger division: skip-count ladder by divisor b toward dividend a
  const previewCount = Math.min(4, Math.max(2, q.answer - 1));
  const steps: string[] = [];
  for (let i = 1; i <= previewCount; i += 1) {
    steps.push(`${i}×${q.b}=${i * q.b}`);
  }
  steps.push(`?×${q.b}=${q.a}`);
  return {
    kind: 'div-steps',
    caption: isBm
      ? `Berapa kali ${q.b} untuk jadi ${q.a}? (? × ${q.b} = ${q.a})`
      : `How many ${q.b}s make ${q.a}? (? × ${q.b} = ${q.a})`,
    formulaRecap: `${q.a} ÷ ${q.b} = ${q.answer}  (${q.answer} × ${q.b} = ${q.a})`,
    a: q.a,
    b: q.b,
    answer: q.answer,
    steps,
  };
}

export function generateWorldQuestions(
  worldId: MarioWorldId,
  difficulty: ArcadeDifficulty,
  seed: number = Date.now(),
  weakQuestions: MarioWeakQuestion[] = []
): MarioQuestion[] {
  const world = getMarioWorld(worldId);
  const rng = createSeededRng(seed + world.order * 97);
  const totalCount = world.isBossWorld ? 5 : 4; // Boss Castle: 2 Warm-Up Gates + 3 Boss Phases
  const questions: MarioQuestion[] = [];
  const seenPrompts = new Set<string>();

  // Weave up to 2 relevant weak questions for spaced mastery (prioritized in Boss Castle!)
  const matchingWeak = weakQuestions.filter((w) => world.ops.includes(w.op)).slice(0, 2);
  let weakCursor = 0;

  for (let i = 0; i < totalCount; i += 1) {
    // Inject review question on gate 1 / boss phase 1 so kids experience mastery boost!
    const shouldInjectWeak =
      weakCursor < matchingWeak.length && (world.isBossWorld ? i === 1 || i === 3 : i === 2);

    if (shouldInjectWeak) {
      const wq = matchingWeak[weakCursor]!;
      weakCursor += 1;
      const rev = buildQuestionFromOperands(wq.op, wq.a, wq.b, i, rng, true);
      if (!seenPrompts.has(rev.prompt)) {
        seenPrompts.add(rev.prompt);
        questions.push(rev);
        continue;
      }
    }

    const op = world.ops[i % world.ops.length]!;
    let q = generateSingleQuestion(op, difficulty, i, rng);
    let guard = 0;
    while (seenPrompts.has(q.prompt) && guard < 8) {
      q = generateSingleQuestion(op, difficulty, i + guard * 10, rng);
      guard += 1;
    }
    seenPrompts.add(q.prompt);
    questions.push(q);
  }

  return questions;
}

export function buildStageLayout(worldId: MarioWorldId): StageLayout {
  const platforms: PlatformSegment[] = [];
  const movingPlatforms: MovingPlatformDef[] = [];
  const pipes: PipeDef[] = [];
  const coins: CoinDef[] = [];
  const enemies: EnemyDef[] = [];
  const bounceClouds: BounceCloudDef[] = [];
  const lavaZones: LavaZoneDef[] = [];
  const torches: TorchDef[] = [];
  let bossArena: BossArenaDef | undefined;

  if (worldId === 'world-1-4') {
    // World 1-4 Boss Castle: Obsidian fortress corridor -> 2 Warm-Up Gates -> Lava Bridge Boss Arena
    platforms.push(
      { x: 0, y: GROUND_Y, tiles: 24, kind: 'ground' }, // 0..768
      { x: 864, y: GROUND_Y, tiles: 15, kind: 'ground' }, // 864..1344
      { x: 1408, y: GROUND_Y, tiles: 1, kind: 'ground' }, // 1408..1440 arena entry stone
      { x: 1856, y: GROUND_Y, tiles: 2, kind: 'ground' }, // 1856..1920 axe pedestal
      // Brick stepping ledges (clear of pipe at x=288!)
      { x: 144, y: 224, tiles: 3, kind: 'brick' }, // 144..240 (48px before pipe!)
      { x: 784, y: 240, tiles: 2, kind: 'brick' } // safe stepping bridge over Lava Pit 1
    );
    lavaZones.push(
      { x: 768, width: 96 },
      { x: 1344, width: 64 },
      { x: 1440, width: 416 } // Glowing lava moat beneath the collapsible Boss Bridge!
    );
    bounceClouds.push(
      { x: 816, y: 342, width: 96 },
      { x: 1376, y: 342, width: 80 }
    );
    pipes.push({ x: 288, heightTiles: 2 });
    enemies.push(
      { id: 'c1', x: 716, y: GROUND_Y - 14, minX: 676, maxX: 748, speed: 54 },
      { id: 'c2', x: 1272, y: GROUND_Y - 14, minX: 1230, maxX: 1326, speed: 60 }
    );
    for (let tx = 112; tx <= 1840; tx += 192) {
      torches.push({ x: tx, y: 174 });
    }
    const castleCoins: [number, number][] = [
      [176, 184], [208, 174], [240, 184],
      [304, 196],
      [796, 196], [828, 196],
      [1264, 240], [1296, 224], [1376, 214],
      [1536, 248], [1616, 248], [1696, 248],
    ];
    for (const [cx, cy] of castleCoins) {
      coins.push({ x: cx, y: cy });
    }

    const castleGates: GateZoneDef[] = [
      {
        index: 0,
        triggerX: 344,
        blockXs: [416, 496, 576],
        blockY: 206,
        barrierX: 648,
        checkpointX: 372,
      },
      {
        index: 1,
        triggerX: 904,
        blockXs: [968, 1048, 1128],
        blockY: 206,
        barrierX: 1200,
        checkpointX: 924,
      },
    ];

    bossArena = {
      cameraLockX: 1420,
      triggerX: 1442,
      leftWallX: 1424,
      rightLimitX: 1746,
      blockXs: [1496, 1576, 1656],
      blockY: 206,
      bossSpawnX: 1812,
      bossMinX: 1762,
      bossMaxX: 1842,
      bossHp: 3,
      axeX: 1878,
      bridgeStartX: 1440,
      bridgeTiles: 13,
    };

    return {
      worldId,
      worldWidth: 1920,
      worldHeight: GAME_H,
      tileSize: TILE_SIZE,
      groundY: GROUND_Y,
      spawnX: 72,
      spawnY: GROUND_Y - 28,
      flagX: 1878,
      castleX: 1900,
      platforms,
      movingPlatforms,
      pipes,
      coins,
      enemies,
      gates: castleGates,
      bounceClouds,
      lavaZones,
      torches,
      bossArena,
    };
  }

  if (worldId === 'world-1-1') {
    // Sunny Meadow: Continuous safe ground, classic pipes, brick ledges, 4 gates, flagpole
    platforms.push(
      { x: 0, y: GROUND_Y, tiles: 84, kind: 'ground' },
      { x: 144, y: 224, tiles: 3, kind: 'brick' },
      { x: 736, y: 216, tiles: 3, kind: 'brick' },
      { x: 1296, y: 220, tiles: 3, kind: 'brick' },
      { x: 1832, y: 216, tiles: 3, kind: 'brick' },
      // Classic Mario staircase before flagpole
      { x: 2336, y: 272, tiles: 3, kind: 'brick' },
      { x: 2368, y: 240, tiles: 2, kind: 'brick' },
      { x: 2400, y: 208, tiles: 1, kind: 'brick' }
    );
    pipes.push(
      { x: 304, heightTiles: 2 },
      { x: 896, heightTiles: 2 },
      { x: 1456, heightTiles: 3 },
      { x: 2000, heightTiles: 2 }
    );
    enemies.push(
      { id: 'e1', x: 790, y: GROUND_Y - 14, minX: 720, maxX: 868, speed: 52 },
      { id: 'e2', x: 1360, y: GROUND_Y - 14, minX: 1290, maxX: 1425, speed: 58 },
      { id: 'e3', x: 1900, y: GROUND_Y - 14, minX: 1840, maxX: 1968, speed: 62 }
    );
  } else if (worldId === 'world-1-2') {
    // Underground Cavern: 2 gentle cloud-guarded chasms + moving platform
    platforms.push(
      { x: 0, y: GROUND_Y, tiles: 26, kind: 'ground' }, // 0..832
      { x: 928, y: GROUND_Y, tiles: 24, kind: 'ground' }, // 928..1696
      { x: 1792, y: GROUND_Y, tiles: 28, kind: 'ground' }, // 1792..2688
      { x: 152, y: 220, tiles: 3, kind: 'brick' },
      { x: 736, y: 224, tiles: 3, kind: 'brick' },
      { x: 1304, y: 212, tiles: 3, kind: 'brick' },
      { x: 1832, y: 220, tiles: 3, kind: 'brick' },
      { x: 2336, y: 272, tiles: 3, kind: 'brick' },
      { x: 2368, y: 240, tiles: 2, kind: 'brick' },
      { x: 2400, y: 208, tiles: 1, kind: 'brick' }
    );
    bounceClouds.push(
      { x: 880, y: 344, width: 96 },
      { x: 1744, y: 344, width: 96 }
    );
    movingPlatforms.push({ x: 1360, y: 156, tiles: 2, rangeX: 56, speed: 1.4 });
    pipes.push(
      { x: 304, heightTiles: 2 },
      { x: 1472, heightTiles: 3 },
      { x: 1984, heightTiles: 2 }
    );
    enemies.push(
      { id: 'e1', x: 760, y: GROUND_Y - 14, minX: 710, maxX: 812, speed: 58 },
      { id: 'e2', x: 1350, y: GROUND_Y - 14, minX: 1290, maxX: 1440, speed: 66 },
      { id: 'e3', x: 1880, y: GROUND_Y - 14, minX: 1820, maxX: 1955, speed: 70 }
    );
  } else {
    // Sunset Skybridge: Athletic elevated brick bridges, 2 moving platforms, bounce clouds
    platforms.push(
      { x: 0, y: GROUND_Y, tiles: 25, kind: 'ground' }, // 0..800
      { x: 928, y: GROUND_Y, tiles: 13, kind: 'ground' }, // 928..1344
      { x: 1440, y: GROUND_Y, tiles: 13, kind: 'ground' }, // 1440..1856
      { x: 1952, y: GROUND_Y, tiles: 23, kind: 'ground' }, // 1952..2688
      { x: 144, y: 224, tiles: 3, kind: 'brick' },
      { x: 816, y: 244, tiles: 3, kind: 'brick' },
      { x: 1356, y: 236, tiles: 2, kind: 'brick' },
      { x: 1868, y: 236, tiles: 2, kind: 'brick' },
      { x: 2336, y: 272, tiles: 3, kind: 'brick' },
      { x: 2368, y: 240, tiles: 2, kind: 'brick' },
      { x: 2400, y: 208, tiles: 1, kind: 'brick' }
    );
    bounceClouds.push(
      { x: 864, y: 344, width: 128 },
      { x: 1392, y: 344, width: 96 },
      { x: 1904, y: 344, width: 96 }
    );
    movingPlatforms.push(
      { x: 780, y: 188, tiles: 2, rangeX: 48, speed: 1.5 },
      { x: 1872, y: 176, tiles: 2, rangeX: 52, speed: 1.6 }
    );
    pipes.push(
      { x: 288, heightTiles: 2 },
      { x: 1264, heightTiles: 2 },
      { x: 1984, heightTiles: 3 }
    );
    enemies.push(
      { id: 'e1', x: 730, y: GROUND_Y - 14, minX: 696, maxX: 784, speed: 62 },
      { id: 'e2', x: 1210, y: GROUND_Y - 14, minX: 1188, maxX: 1244, speed: 65 },
      { id: 'e3', x: 1790, y: GROUND_Y - 14, minX: 1744, maxX: 1836, speed: 70 },
      { id: 'e4', x: 2052, y: GROUND_Y - 14, minX: 2032, maxX: 2088, speed: 66 }
    );
  }

  // 4 Math Gate Zones placed on solid flat ground across all 3 worlds
  const gates: GateZoneDef[] = [
    {
      index: 0,
      triggerX: 356,
      blockXs: [432, 512, 592],
      blockY: 206,
      barrierX: 664,
      checkpointX: 380,
    },
    {
      index: 1,
      triggerX: 936,
      blockXs: [1008, 1088, 1168],
      blockY: 206,
      barrierX: 1240,
      checkpointX: 960,
    },
    {
      index: 2,
      triggerX: 1492,
      blockXs: [1544, 1624, 1704],
      blockY: 206,
      barrierX: 1764,
      checkpointX: 1510,
    },
    {
      index: 3,
      triggerX: 2032,
      blockXs: [2096, 2176, 2256],
      blockY: 206,
      barrierX: 2312,
      checkpointX: 2056,
    },
  ];

  // Classic collectible coin arcs along the run
  const coinArcs: [number, number][] = [
    [176, 184], [208, 174], [240, 184],
    [320, 196], [352, 214],
    [784, 176], [816, 168], [848, 176],
    [912, 198],
    [1336, 176], [1368, 168], [1400, 176],
    [1472, 168],
    [1888, 176], [1920, 168], [1952, 176],
    [2016, 196],
    [2352, 232], [2384, 200], [2416, 168],
  ];
  for (const [cx, cy] of coinArcs) {
    coins.push({ x: cx, y: cy });
  }

  return {
    worldId,
    worldWidth: WORLD_WIDTH,
    worldHeight: GAME_H,
    tileSize: TILE_SIZE,
    groundY: GROUND_Y,
    spawnX: 72,
    spawnY: GROUND_Y - 28,
    flagX: 2512,
    castleX: 2608,
    platforms,
    movingPlatforms,
    pipes,
    coins,
    enemies,
    gates,
    bounceClouds,
  };
}

export function calculateStageStars(
  firstTryGates: number,
  totalGates: number,
  livesRemaining: number
): 1 | 2 | 3 {
  if (firstTryGates >= totalGates || (firstTryGates >= totalGates - 1 && livesRemaining >= 2)) {
    return 3;
  }
  if (firstTryGates >= 2 || livesRemaining >= 2) {
    return 2;
  }
  return 1;
}
