import type { ArcadeDifficulty, Lang } from '../../types/math';

export type MarioWorldId = 'world-1-1' | 'world-1-2' | 'world-1-3' | 'world-1-4';
export type MarioThemeId = 'sunny' | 'underground' | 'sunset' | 'castle';
export type MarioOp = 'add' | 'sub' | 'mul' | 'div';

export interface MarioWorldDef {
  id: MarioWorldId;
  order: 1 | 2 | 3 | 4;
  code: string;
  titleBm: string;
  titleEn: string;
  subtitleBm: string;
  subtitleEn: string;
  theme: MarioThemeId;
  ops: MarioOp[];
  skyHex: string;
  skyInt: number;
  accentInt: number;
  accentHex: string;
  hillInt: number;
  isBossWorld?: boolean;
}

export type VisualAidKind =
  | 'add-dots'
  | 'add-jump'
  | 'sub-cross'
  | 'sub-jump'
  | 'mul-groups'
  | 'mul-split'
  | 'div-baskets'
  | 'div-steps';

export interface VisualAidModel {
  kind: VisualAidKind;
  caption: string;
  formulaRecap: string;
  a: number;
  b: number;
  answer: number;
  groups?: number;
  perGroup?: number;
  steps?: string[];
}

export interface MarioWeakQuestion {
  op: MarioOp;
  a: number;
  b: number;
  answer: number;
  misses: number;
}

export interface MarioQuestion {
  id: string;
  op: MarioOp;
  a: number;
  b: number;
  answer: number;
  prompt: string;
  choices: [number, number, number];
  correctIndex: 0 | 1 | 2;
  hintBm: string;
  hintEn: string;
  isReview?: boolean;
}

export interface PlatformSegment {
  x: number;
  y: number;
  tiles: number;
  kind: 'ground' | 'brick';
}

export interface MovingPlatformDef {
  x: number;
  y: number;
  tiles: number;
  rangeX: number;
  speed: number;
}

export interface PipeDef {
  x: number;
  heightTiles: 2 | 3;
}

export interface CoinDef {
  x: number;
  y: number;
}

export interface EnemyDef {
  id: string;
  x: number;
  y: number;
  minX: number;
  maxX: number;
  speed: number;
}

export interface GateZoneDef {
  index: number;
  triggerX: number;
  blockXs: [number, number, number];
  blockY: number;
  barrierX: number;
  checkpointX: number;
}

export interface BounceCloudDef {
  x: number;
  y: number;
  width: number;
}

export interface LavaZoneDef {
  x: number;
  width: number;
}

export interface TorchDef {
  x: number;
  y: number;
}

export interface BossArenaDef {
  cameraLockX: number;
  triggerX: number;
  leftWallX: number;
  rightLimitX: number;
  blockXs: [number, number, number];
  blockY: number;
  bossSpawnX: number;
  bossMinX: number;
  bossMaxX: number;
  bossHp: number;
  axeX: number;
  bridgeStartX: number;
  bridgeTiles: number;
}

export interface StageLayout {
  worldId: MarioWorldId;
  worldWidth: number;
  worldHeight: number;
  tileSize: number;
  groundY: number;
  spawnX: number;
  spawnY: number;
  flagX: number;
  castleX: number;
  platforms: PlatformSegment[];
  movingPlatforms: MovingPlatformDef[];
  pipes: PipeDef[];
  coins: CoinDef[];
  enemies: EnemyDef[];
  gates: GateZoneDef[];
  bounceClouds: BounceCloudDef[];
  lavaZones?: LavaZoneDef[];
  torches?: TorchDef[];
  bossArena?: BossArenaDef;
}

export interface MarioWorldRecord {
  bestScore: number;
  bestStars: number;
  bestCoins: number;
  cleared: boolean;
}

export interface MarioSaveData {
  version: 1;
  unlockedWorlds: number; // 1..4
  totalCoins: number;
  muted: boolean;
  guidedMode: boolean;
  weakQuestions: MarioWeakQuestion[];
  masteredWeakCount: number;
  worlds: Record<MarioWorldId, MarioWorldRecord>;
}

export interface MarioStageResult {
  worldId: MarioWorldId;
  worldCode: string;
  score: number;
  coins: number;
  stomps: number;
  firstTryGates: number;
  totalGates: number;
  livesRemaining: number;
  stars: 1 | 2 | 3;
  unlockedNextWorldId: MarioWorldId | null;
  bossDefeated?: boolean;
  missedRecaps?: string[];
  weakMasteredInStage?: number;
}

export interface VirtualInputState {
  left: boolean;
  right: boolean;
  jump: boolean;
  jumpBufferedUntil: number;
}

export interface MarioSnapshot {
  scene: 'TitleScene' | 'PlayScene' | 'ResultScene';
  worldId: MarioWorldId;
  score: number;
  coins: number;
  lives: number;
  streak: number;
  stomps: number;
  gateIndex: number;
  gatesCleared: number;
  totalGates: number;
  activePrompt: string | null;
  activeAnswer: number | null;
  activeChoices: number[] | null;
  activeHint: string | null;
  playerX: number;
  playerY: number;
  onGround: boolean;
  powerUp: boolean;
  finished: boolean;
  stars: number;
  unlockedWorlds: number;
  muted: boolean;
  guidedMode: boolean;
  visualAidVisible: boolean;
  visualAidKind: VisualAidKind | null;
  bossActive: boolean;
  bossHp: number;
  bossMaxHp: number;
  bossDefeated: boolean;
  weakQueueCount: number;
  lastEvent: string;
}

export interface MarioHostCallbacks {
  lang: Lang;
  initialDifficulty: ArcadeDifficulty;
  initialMuted: boolean;
  onScoreChange: (score: number, roundLabel?: string) => void;
  onMutedChange?: (muted: boolean) => void;
  onStageRecorded: (result: MarioStageResult) => void;
  onStatusAnnouncement?: (text: string) => void;
}
