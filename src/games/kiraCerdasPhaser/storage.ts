import { ADVENTURE_WORLDS } from './adventureEngine';
import { SIFIR_TABLES } from './engine';
import type {
  AdaptiveTier,
  AdventureProgress,
  AdventureWorldId,
  BasicOp,
  InputStyle,
  MathMode,
  PhaserSaveData,
  SessionResult,
  SifirStat,
  WeakQuestionEntry,
} from './types';

export const PHASER_STORAGE_KEY = 'kiracerdas_phaser_v1';

const VALID_MODES: readonly MathMode[] = ['add', 'sub', 'mul', 'div', 'mixed'];
const VALID_OPS = new Set<string>(['add', 'sub', 'mul', 'div']);
const UNSAFE_KEYS = new Set<string>(['__proto__', 'constructor', 'prototype']);

export function createDefaultAdventureProgress(): AdventureProgress {
  const worlds = {} as AdventureProgress['worlds'];
  for (const w of ADVENTURE_WORLDS) {
    worlds[w.id] = { stars: 0, bestScore: 0, cleared: false };
  }
  return {
    unlockedCount: 1,
    worlds,
  };
}

export function createDefaultPhaserSave(): PhaserSaveData {
  const sifirMastery: Record<string, SifirStat> = {};
  for (const t of SIFIR_TABLES) {
    sifirMastery[String(t)] = { correct: 0, attempts: 0 };
  }
  return {
    version: 1,
    bestScores: { add: 0, sub: 0, mul: 0, div: 0, mixed: 0 },
    bestStars: { add: 0, sub: 0, mul: 0, div: 0, mixed: 0 },
    totalStars: 0,
    gamesPlayed: 0,
    sifirMastery,
    weakQueue: [],
    muted: false,
    inputStyle: 'choices',
    adventure: createDefaultAdventureProgress(),
  };
}

function clampInt(val: unknown, min: number, max: number, fallback = min): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, Math.floor(val)));
}

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return Boolean(val) && typeof val === 'object' && !Array.isArray(val);
}

export function sanitizePhaserSave(raw: unknown): PhaserSaveData {
  const def = createDefaultPhaserSave();
  if (!isPlainObject(raw)) return def;

  if (isPlainObject(raw.bestScores)) {
    for (const mode of VALID_MODES) {
      def.bestScores[mode] = clampInt(raw.bestScores[mode], 0, 999999, 0);
    }
  }

  if (isPlainObject(raw.bestStars)) {
    for (const mode of VALID_MODES) {
      def.bestStars[mode] = clampInt(raw.bestStars[mode], 0, 3, 0);
    }
  }

  def.totalStars = clampInt(raw.totalStars, 0, 99999, 0);
  def.gamesPlayed = clampInt(raw.gamesPlayed, 0, 99999, 0);
  def.muted = typeof raw.muted === 'boolean' ? raw.muted : false;
  def.inputStyle =
    raw.inputStyle === 'numpad' || raw.inputStyle === 'choices'
      ? (raw.inputStyle as InputStyle)
      : 'choices';

  if (isPlainObject(raw.sifirMastery)) {
    for (const t of SIFIR_TABLES) {
      const k = String(t);
      if (UNSAFE_KEYS.has(k)) continue;
      const entry = raw.sifirMastery[k];
      if (isPlainObject(entry)) {
        const attempts = clampInt(entry.attempts, 0, 9999, 0);
        const correct = clampInt(entry.correct, 0, attempts, 0);
        def.sifirMastery[k] = { correct, attempts };
      }
    }
  }

  if (Array.isArray(raw.weakQueue)) {
    const clean: WeakQuestionEntry[] = [];
    for (const item of raw.weakQueue.slice(0, 24)) {
      if (!isPlainObject(item)) continue;
      if (typeof item.id !== 'string' || !VALID_OPS.has(String(item.op))) continue;
      const a = clampInt(item.a, 0, 9999, 0);
      const b = clampInt(item.b, 1, 9999, 1);
      const tier = clampInt(item.tier, 1, 5, 1) as AdaptiveTier;
      clean.push({
        id: item.id.slice(0, 32),
        op: item.op as BasicOp,
        a,
        b,
        tier,
        misses: clampInt(item.misses, 1, 99, 1),
        correctStreak: clampInt(item.correctStreak, 0, 2, 0),
        cooldown: clampInt(item.cooldown, 0, 5, 1),
      });
    }
    def.weakQueue = clean;
  }

  if (isPlainObject(raw.adventure)) {
    def.adventure.unlockedCount = clampInt(
      raw.adventure.unlockedCount,
      1,
      ADVENTURE_WORLDS.length,
      1
    );
    if (isPlainObject(raw.adventure.worlds)) {
      for (const w of ADVENTURE_WORLDS) {
        if (UNSAFE_KEYS.has(w.id)) continue;
        const entry = raw.adventure.worlds[w.id];
        if (isPlainObject(entry)) {
          def.adventure.worlds[w.id] = {
            stars: clampInt(entry.stars, 0, 3, 0),
            bestScore: clampInt(entry.bestScore, 0, 999999, 0),
            cleared: Boolean(entry.cleared),
          };
        }
      }
    }
  }

  return def;
}

export function loadPhaserSave(): PhaserSaveData {
  if (typeof window === 'undefined') return createDefaultPhaserSave();
  try {
    const text = window.localStorage.getItem(PHASER_STORAGE_KEY);
    if (!text) return createDefaultPhaserSave();
    return sanitizePhaserSave(JSON.parse(text));
  } catch {
    return createDefaultPhaserSave();
  }
}

export function savePhaserSave(data: PhaserSaveData): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PHASER_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Quota exceeded or storage blocked
  }
}

export function recordSessionToSave(
  current: PhaserSaveData,
  result: SessionResult
): { updated: PhaserSaveData; isNewBest: boolean } {
  const updated: PhaserSaveData = {
    ...current,
    bestScores: { ...current.bestScores },
    bestStars: { ...current.bestStars },
    sifirMastery: { ...current.sifirMastery },
    weakQueue: result.weakQueue.slice(0, 24),
    totalStars: current.totalStars + result.stars,
    gamesPlayed: current.gamesPlayed + 1,
  };

  const prevBest = updated.bestScores[result.mode] ?? 0;
  const isNewBest = result.score > prevBest;
  if (isNewBest) {
    updated.bestScores[result.mode] = result.score;
  }
  if (result.stars > (updated.bestStars[result.mode] ?? 0)) {
    updated.bestStars[result.mode] = result.stars;
  }

  for (const [tableKey, delta] of Object.entries(result.sifirSessionStats)) {
    if (UNSAFE_KEYS.has(tableKey)) continue;
    const prev = updated.sifirMastery[tableKey] ?? { correct: 0, attempts: 0 };
    updated.sifirMastery[tableKey] = {
      correct: prev.correct + delta.correct,
      attempts: prev.attempts + delta.attempts,
    };
  }

  savePhaserSave(updated);
  return { updated, isNewBest };
}

export function getHighestScoreAcrossModes(save: PhaserSaveData): number {
  return Math.max(0, ...Object.values(save.bestScores));
}

export function getMasteredSifirCount(save: PhaserSaveData): number {
  let mastered = 0;
  for (const t of SIFIR_TABLES) {
    const stat = save.sifirMastery[String(t)];
    if (stat && stat.attempts >= 3 && stat.correct / stat.attempts >= 0.8) {
      mastered += 1;
    }
  }
  return mastered;
}

export function getTotalAdventureStars(save: PhaserSaveData): number {
  return ADVENTURE_WORLDS.reduce(
    (sum, w) => sum + (save.adventure?.worlds[w.id]?.stars ?? 0),
    0
  );
}

export function recordAdventureSessionToSave(
  current: PhaserSaveData,
  worldId: AdventureWorldId,
  result: SessionResult
): { updated: PhaserSaveData; isNewBest: boolean; unlockedNextWorld: boolean } {
  const { updated: baseUpdated } = recordSessionToSave(current, result);
  const worldMeta = ADVENTURE_WORLDS.find((w) => w.id === worldId) ?? ADVENTURE_WORLDS[0]!;
  const prevAdv = current.adventure ?? createDefaultAdventureProgress();
  const prevWorld = prevAdv.worlds[worldId] ?? { stars: 0, bestScore: 0, cleared: false };

  const isNewBest = result.score > prevWorld.bestScore;
  const nextUnlocked = Math.min(
    ADVENTURE_WORLDS.length,
    Math.max(prevAdv.unlockedCount, worldMeta.order + 1)
  );
  const unlockedNextWorld = nextUnlocked > prevAdv.unlockedCount;

  const updated: PhaserSaveData = {
    ...baseUpdated,
    adventure: {
      unlockedCount: nextUnlocked,
      worlds: {
        ...prevAdv.worlds,
        [worldId]: {
          stars: Math.max(prevWorld.stars, result.stars),
          bestScore: Math.max(prevWorld.bestScore, result.score),
          cleared: true,
        },
      },
    },
  };

  savePhaserSave(updated);
  return { updated, isNewBest, unlockedNextWorld };
}
