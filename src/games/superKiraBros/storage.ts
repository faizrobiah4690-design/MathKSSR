import type {
  MarioOp,
  MarioSaveData,
  MarioStageResult,
  MarioWeakQuestion,
  MarioWorldId,
  MarioWorldRecord,
} from './types';
import { MARIO_WORLDS } from './engine';

export const MARIO_STORAGE_KEY = 'super_kira_bros_v1';

const BLOCKED_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const VALID_OPS = new Set<MarioOp>(['add', 'sub', 'mul', 'div']);
const MAX_WEAK_QUESTIONS = 6;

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
    guidedMode: true,
    weakQuestions: [],
    masteredWeakCount: 0,
    worlds: {
      'world-1-1': emptyRecord(),
      'world-1-2': emptyRecord(),
      'world-1-3': emptyRecord(),
      'world-1-4': emptyRecord(),
    },
  };
}

function clampNonNegInt(val: unknown, max = 999999): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return 0;
  return Math.max(0, Math.min(max, Math.floor(val)));
}

function sanitizeWeakQuestions(raw: unknown): MarioWeakQuestion[] {
  if (!Array.isArray(raw)) return [];
  const out: MarioWeakQuestion[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const r = item as Record<string, unknown>;
    const op = typeof r.op === 'string' && VALID_OPS.has(r.op as MarioOp) ? (r.op as MarioOp) : null;
    if (!op) continue;
    const a = clampNonNegInt(r.a, 200);
    const b = clampNonNegInt(r.b, 200);
    if (op === 'div' && (b === 0 || a % b !== 0)) continue;
    if (op === 'sub' && b > a) continue;
    const answer =
      op === 'add' ? a + b : op === 'sub' ? a - b : op === 'mul' ? a * b : Math.floor(a / b);
    const key = `${op}:${a}:${b}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({
      op,
      a,
      b,
      answer,
      misses: Math.max(1, clampNonNegInt(r.misses, 99) || 1),
    });
    if (out.length >= MAX_WEAK_QUESTIONS) break;
  }
  return out;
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
    next.guidedMode = typeof obj.guidedMode === 'boolean' ? obj.guidedMode : true;
    next.weakQuestions = sanitizeWeakQuestions(obj.weakQuestions);
    next.masteredWeakCount = clampNonNegInt(obj.masteredWeakCount);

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

export function recordWeakQuestionMiss(
  save: MarioSaveData,
  op: MarioOp,
  a: number,
  b: number,
  answer: number
): MarioSaveData {
  const existingIdx = save.weakQuestions.findIndex((q) => q.op === op && q.a === a && q.b === b);
  let nextList: MarioWeakQuestion[];
  if (existingIdx >= 0) {
    const existing = save.weakQuestions[existingIdx]!;
    nextList = [
      { ...existing, misses: Math.min(99, existing.misses + 1) },
      ...save.weakQuestions.filter((_, idx) => idx !== existingIdx),
    ];
  } else {
    nextList = [{ op, a, b, answer, misses: 1 }, ...save.weakQuestions].slice(
      0,
      MAX_WEAK_QUESTIONS
    );
  }
  const nextSave: MarioSaveData = { ...save, weakQuestions: nextList };
  saveMarioData(nextSave);
  return nextSave;
}

export function resolveWeakQuestionMastered(
  save: MarioSaveData,
  op: MarioOp,
  a: number,
  b: number
): { nextSave: MarioSaveData; wasWeak: boolean } {
  const exists = save.weakQuestions.some((q) => q.op === op && q.a === a && q.b === b);
  if (!exists) return { nextSave: save, wasWeak: false };
  const nextSave: MarioSaveData = {
    ...save,
    weakQuestions: save.weakQuestions.filter((q) => !(q.op === op && q.a === a && q.b === b)),
    masteredWeakCount: save.masteredWeakCount + 1,
  };
  saveMarioData(nextSave);
  return { nextSave, wasWeak: true };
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
