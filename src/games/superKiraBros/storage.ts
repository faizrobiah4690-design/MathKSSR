import type { MarioSaveData, MarioStageResult, MarioWorldId, MarioWorldRecord } from './types';
import { MARIO_WORLDS } from './engine';

export const MARIO_STORAGE_KEY = 'super_kira_bros_v1';

const BLOCKED_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function emptyRecord(): MarioWorldRecord {
  return {
    bestScore: 0,
    bestStars: 0,
    bestCoins: 0,
    cleared: false,
  };
}

export function createDefaultMarioSave(): MarioSaveData {
  return {
    version: 1,
    unlockedWorlds: 1,
    totalCoins: 0,
    muted: false,
    worlds: {
      'world-1-1': emptyRecord(),
      'world-1-2': emptyRecord(),
      'world-1-3': emptyRecord(),
    },
  };
}

function clampNonNegInt(val: unknown, max = 999999): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return 0;
  return Math.max(0, Math.min(max, Math.floor(val)));
}

export function loadMarioSave(): MarioSaveData {
  const fallback = createDefaultMarioSave();
  if (typeof window === 'undefined') return fallback;

  try {
    const raw = window.localStorage.getItem(MARIO_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return fallback;
    const obj = parsed as Record<string, unknown>;

    const next = createDefaultMarioSave();
    next.unlockedWorlds = Math.max(
      1,
      Math.min(MARIO_WORLDS.length, clampNonNegInt(obj.unlockedWorlds, MARIO_WORLDS.length) || 1)
    );
    next.totalCoins = clampNonNegInt(obj.totalCoins);
    next.muted = Boolean(obj.muted);

    if (obj.worlds && typeof obj.worlds === 'object' && !Array.isArray(obj.worlds)) {
      const worldsObj = obj.worlds as Record<string, unknown>;
      for (const world of MARIO_WORLDS) {
        if (BLOCKED_KEYS.has(world.id)) continue;
        if (!Object.prototype.hasOwnProperty.call(worldsObj, world.id)) continue;
        const entry = worldsObj[world.id];
        if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
        const rec = entry as Record<string, unknown>;
        next.worlds[world.id] = {
          bestScore: clampNonNegInt(rec.bestScore),
          bestStars: Math.min(3, clampNonNegInt(rec.bestStars, 3)),
          bestCoins: clampNonNegInt(rec.bestCoins, 999),
          cleared: Boolean(rec.cleared),
        };
      }
    }

    return next;
  } catch {
    return fallback;
  }
}

export function saveMarioData(data: MarioSaveData): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(MARIO_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function isMarioWorldUnlocked(save: MarioSaveData, worldId: MarioWorldId): boolean {
  const world = MARIO_WORLDS.find((w) => w.id === worldId);
  if (!world) return false;
  return world.order <= save.unlockedWorlds;
}

export function recordMarioStageClear(
  save: MarioSaveData,
  result: MarioStageResult
): { nextSave: MarioSaveData; newlyUnlockedWorldId: MarioWorldId | null } {
  const worldDef = MARIO_WORLDS.find((w) => w.id === result.worldId);
  const current = save.worlds[result.worldId] ?? emptyRecord();

  const updatedRecord: MarioWorldRecord = {
    bestScore: Math.max(current.bestScore, result.score),
    bestStars: Math.max(current.bestStars, result.stars),
    bestCoins: Math.max(current.bestCoins, result.coins),
    cleared: true,
  };

  let nextUnlocked = save.unlockedWorlds;
  let newlyUnlockedWorldId: MarioWorldId | null = null;
  if (worldDef && worldDef.order >= save.unlockedWorlds && worldDef.order < MARIO_WORLDS.length) {
    nextUnlocked = worldDef.order + 1;
    const nextWorld = MARIO_WORLDS.find((w) => w.order === nextUnlocked);
    newlyUnlockedWorldId = nextWorld?.id ?? null;
  }

  const nextSave: MarioSaveData = {
    ...save,
    unlockedWorlds: nextUnlocked,
    totalCoins: save.totalCoins + result.coins,
    worlds: {
      ...save.worlds,
      [result.worldId]: updatedRecord,
    },
  };

  saveMarioData(nextSave);
  return { nextSave, newlyUnlockedWorldId };
}
