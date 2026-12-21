import type { ArcadeDifficulty } from '../../types/math';
import type {
  BounceCloudDef,
  CoinDef,
  EnemyDef,
  GateZoneDef,
  MarioOp,
  MarioQuestion,
  MarioWorldDef,
  MarioWorldId,
  MovingPlatformDef,
  PipeDef,
  PlatformSegment,
  StageLayout,
} from './types';

export const GAME_W = 480;
export const GAME_H = 360;
export const TILE_SIZE = 32;
export const GROUND_Y = 304; // Top of ground surface (bottom 56px = ground tiles)
export const WORLD_WIDTH = 2688; // 84 tiles wide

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
    titleBm: 'Jambatan Bahagi & Campuran',
    titleEn: 'Divide & Mixed Skybridge',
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

function generateSingleQuestion(
  op: MarioOp,
  difficulty: ArcadeDifficulty,
  index: number,
  rng: () => number
): MarioQuestion {
  let a = 0;
  let b = 0;
  let answer = 0;
  let prompt = '';
  let hintBm = '';
  let hintEn = '';

  if (op === 'add') {
    const maxVal = difficulty === 'easy' ? 15 : difficulty === 'medium' ? 35 : 65;
    const minVal = difficulty === 'easy' ? 3 : difficulty === 'medium' ? 8 : 15;
    a = randInt(rng, minVal, maxVal);
    b = randInt(rng, 2, Math.max(6, Math.floor(maxVal * 0.6)));
    answer = a + b;
    prompt = `${a} + ${b} = ?`;
    hintBm = `Petunjuk: Mula dari ${a}, tambah ${b} langkah ke hadapan.`;
    hintEn = `Hint: Start at ${a}, count forward by ${b}.`;
  } else if (op === 'sub') {
    const maxVal = difficulty === 'easy' ? 18 : difficulty === 'medium' ? 40 : 75;
    const minVal = difficulty === 'easy' ? 7 : difficulty === 'medium' ? 15 : 24;
    a = randInt(rng, minVal, maxVal);
    b = randInt(rng, 2, Math.max(4, a - 1));
    answer = a - b;
    prompt = `${a} − ${b} = ?`;
    hintBm = `Petunjuk: Dari ${a}, undur ${b} langkah. (${answer} + ${b} = ${a})`;
    hintEn = `Hint: From ${a}, count back ${b}. (${answer} + ${b} = ${a})`;
  } else if (op === 'mul') {
    const tableMin = difficulty === 'easy' ? 2 : difficulty === 'medium' ? 3 : 4;
    const tableMax = difficulty === 'easy' ? 6 : difficulty === 'medium' ? 9 : 12;
    const multMax = difficulty === 'easy' ? 6 : difficulty === 'medium' ? 9 : 12;
    a = randInt(rng, tableMin, tableMax);
    b = randInt(rng, 2, multMax);
    answer = a * b;
    prompt = `${a} × ${b} = ?`;
    const sampleCount = Math.min(b, 5);
    const repeated = Array.from({ length: sampleCount }, () => `${a}`).join('+');
    const ellipsis = b > 5 ? '+...' : '';
    hintBm = `Petunjuk: Sifir ${a} × ${b} = ${repeated}${ellipsis} (${b} kumpulan ${a}).`;
    hintEn = `Hint: ${a} × ${b} = ${repeated}${ellipsis} (${b} groups of ${a}).`;
  } else {
    // Exact integer division
    const divMin = difficulty === 'easy' ? 2 : difficulty === 'medium' ? 3 : 4;
    const divMax = difficulty === 'easy' ? 6 : difficulty === 'medium' ? 9 : 12;
    const qMax = difficulty === 'easy' ? 6 : difficulty === 'medium' ? 9 : 12;
    b = randInt(rng, divMin, divMax);
    answer = randInt(rng, 2, qMax);
    a = b * answer;
    prompt = `${a} ÷ ${b} = ?`;
    hintBm = `Petunjuk: Bahagi ${a} sama rata kepada ${b} kumpulan (? × ${b} = ${a}).`;
    hintEn = `Hint: Split ${a} equally into ${b} groups (? × ${b} = ${a}).`;
  }

  const { choices, correctIndex } = buildThreeUniqueChoices(answer, op, a, b, rng);

  return {
    id: `mq-${op}-${index}-${a}-${b}`,
    op,
    a,
    b,
    answer,
    prompt,
    choices,
    correctIndex,
    hintBm,
    hintEn,
  };
}

export function generateWorldQuestions(
  worldId: MarioWorldId,
  difficulty: ArcadeDifficulty,
  seed: number = Date.now()
): MarioQuestion[] {
  const world = getMarioWorld(worldId);
  const rng = createSeededRng(seed + world.order * 97);
  const questions: MarioQuestion[] = [];
  const seenPrompts = new Set<string>();

  for (let i = 0; i < 4; i += 1) {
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
