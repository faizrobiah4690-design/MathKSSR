import type { ArcadeDifficulty } from '../../types/math';
import {
  buildSessionResult,
  createSessionState,
  type RngFn,
  submitAnswer,
} from './engine';
import type {
  AdventureWorldId,
  AnswerOutcome,
  MathMode,
  SessionResult,
  SessionState,
  WeakQuestionEntry,
} from './types';

export interface AdventureBiomeMeta {
  id: AdventureWorldId;
  order: number; // 1..5
  mode: MathMode;
  defaultLevel: ArcadeDifficulty;
  nameBm: string;
  nameEn: string;
  bossNameBm: string;
  bossNameEn: string;
  bossKind: 'crab' | 'croc' | 'tiger' | 'hornbill' | 'dragon';
  skyHex: number;
  hillHex: number;
  groundHex: number;
  accentHex: number;
  accentDarkHex: number;
  accentCss: string;
}

export const ADVENTURE_WORLDS: readonly AdventureBiomeMeta[] = [
  {
    id: 'pulau-tambah',
    order: 1,
    mode: 'add',
    defaultLevel: 'easy',
    nameBm: 'Pulau Tambah',
    nameEn: 'Addition Island',
    bossNameBm: 'Ketam Tambah',
    bossNameEn: 'Sum Crab',
    bossKind: 'crab',
    skyHex: 0xdcfce7,
    hillHex: 0x34d399,
    groundHex: 0x059669,
    accentHex: 0x087246,
    accentDarkHex: 0x065534,
    accentCss: '#087246',
  },
  {
    id: 'lembah-tolak',
    order: 2,
    mode: 'sub',
    defaultLevel: 'easy',
    nameBm: 'Lembah Tolak',
    nameEn: 'Minus Valley',
    bossNameBm: 'Buaya Tolak',
    bossNameEn: 'Minus Croc',
    bossKind: 'croc',
    skyHex: 0xe0f2fe,
    hillHex: 0x38bdf8,
    groundHex: 0x0284c7,
    accentHex: 0x0284c7,
    accentDarkHex: 0x0369a1,
    accentCss: '#0284C7',
  },
  {
    id: 'hutan-sifir',
    order: 3,
    mode: 'mul',
    defaultLevel: 'medium',
    nameBm: 'Hutan Sifir',
    nameEn: 'Times Jungle',
    bossNameBm: 'Harimau Sifir',
    bossNameEn: 'Times Tiger',
    bossKind: 'tiger',
    skyHex: 0xfef3c7,
    hillHex: 0xfbbf24,
    groundHex: 0xd97706,
    accentHex: 0xd97706,
    accentDarkHex: 0xb45309,
    accentCss: '#D97706',
  },
  {
    id: 'puncak-bahagi',
    order: 4,
    mode: 'div',
    defaultLevel: 'medium',
    nameBm: 'Puncak Bahagi',
    nameEn: 'Divide Peaks',
    bossNameBm: 'Enggang Bahagi',
    bossNameEn: 'Divide Hornbill',
    bossKind: 'hornbill',
    skyHex: 0xf3e8ff,
    hillHex: 0xa78bfa,
    groundHex: 0x7c3aed,
    accentHex: 0x7c3aed,
    accentDarkHex: 0x5b21b6,
    accentCss: '#7C3AED',
  },
  {
    id: 'istana-campuran',
    order: 5,
    mode: 'mixed',
    defaultLevel: 'hard',
    nameBm: 'Istana Campuran',
    nameEn: 'Mixed Citadel',
    bossNameBm: 'Naga Campuran',
    bossNameEn: 'Grand Math Dragon',
    bossKind: 'dragon',
    skyHex: 0xffe4e6,
    hillHex: 0xfb7185,
    groundHex: 0xe11d48,
    accentHex: 0xe11d48,
    accentDarkHex: 0x9f1239,
    accentCss: '#E11D48',
  },
] as const;

export const ADVENTURE_TRAIL_STEPS = 4;
export const ADVENTURE_BOSS_MAX_HP = 3;
export const ADVENTURE_TOTAL_ENCOUNTERS = ADVENTURE_TRAIL_STEPS + ADVENTURE_BOSS_MAX_HP; // 7

export function getAdventureWorldById(id: AdventureWorldId): AdventureBiomeMeta {
  return ADVENTURE_WORLDS.find((w) => w.id === id) ?? ADVENTURE_WORLDS[0]!;
}

export function getNextAdventureWorld(id: AdventureWorldId): AdventureBiomeMeta | null {
  const current = getAdventureWorldById(id);
  return ADVENTURE_WORLDS.find((w) => w.order === current.order + 1) ?? null;
}

export interface AdventureSessionState {
  world: AdventureBiomeMeta;
  base: SessionState;
  trailStep: number; // 0..4 (4 means reached Boss arena!)
  bossHp: number; // 3 down to 0
  bossMaxHp: number;
  shieldBlocks: number; // gentle shield hits absorbed on mistakes
  inBossPhase: boolean;
}

export interface AdventureStepOutcome extends AnswerOutcome {
  hitBoss: boolean;
  bossDefeated: boolean;
  shieldActivated: boolean;
  enteredBossPhase: boolean;
  trailStep: number;
  bossHp: number;
}

export function createAdventureSession(
  worldId: AdventureWorldId,
  levelOverride: ArcadeDifficulty | undefined,
  savedWeakQueue: WeakQuestionEntry[],
  rng: RngFn = Math.random
): AdventureSessionState {
  const world = getAdventureWorldById(worldId);
  const level = levelOverride ?? world.defaultLevel;
  const base = createSessionState(
    world.mode,
    level,
    savedWeakQueue,
    ADVENTURE_TOTAL_ENCOUNTERS,
    rng
  );
  return {
    world,
    base,
    trailStep: 0,
    bossHp: ADVENTURE_BOSS_MAX_HP,
    bossMaxHp: ADVENTURE_BOSS_MAX_HP,
    shieldBlocks: 0,
    inBossPhase: false,
  };
}

export function submitAdventureAnswer(
  adv: AdventureSessionState,
  userAnswer: number,
  rng: RngFn = Math.random
): AdventureStepOutcome {
  const wasInBoss = adv.inBossPhase;
  const outcome = submitAnswer(adv.base, userAnswer, rng);

  let hitBoss = false;
  let bossDefeated = false;
  let shieldActivated = false;
  let enteredBossPhase = false;

  if (outcome.correct || outcome.revealAndAdvance) {
    if (!wasInBoss) {
      adv.trailStep = Math.min(ADVENTURE_TRAIL_STEPS, adv.trailStep + 1);
      if (adv.trailStep >= ADVENTURE_TRAIL_STEPS && !outcome.sessionFinished) {
        adv.inBossPhase = true;
        enteredBossPhase = true;
      }
    } else {
      // In boss phase: damage boss HP cleanly
      hitBoss = true;
      adv.bossHp = Math.max(0, adv.bossHp - 1);
      if (adv.bossHp === 0 || outcome.sessionFinished) {
        bossDefeated = true;
      }
    }
  } else {
    // Gentle shield absorbs mistake (no harsh game-over!)
    shieldActivated = true;
    adv.shieldBlocks += 1;
  }

  return {
    ...outcome,
    hitBoss,
    bossDefeated,
    shieldActivated,
    enteredBossPhase,
    trailStep: adv.trailStep,
    bossHp: adv.bossHp,
  };
}

export function buildAdventureResult(adv: AdventureSessionState): SessionResult {
  return buildSessionResult(adv.base);
}
