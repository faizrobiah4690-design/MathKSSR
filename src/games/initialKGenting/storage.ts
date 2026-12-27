import { CAR_SPECS, isCarUnlocked } from './cars';
import type {
  ArcadeDifficulty,
  CarId,
  ControlScheme,
  GameMode,
  GraphicsQuality,
  InitialKPreferences,
  InitialKStorageState,
  LeaderboardEntry,
  PaintId,
  RunCompletePayload,
  SceneWeather,
  TrackLengthId,
} from './types';

export const INITIAL_K_STORAGE_KEY = 'initial_k_genting_v1';

const VALID_SCENES = new Set<SceneWeather>(['day', 'sunset', 'night', 'rain']);
const VALID_MODES = new Set<GameMode>(['ranked', 'free', 'pursuit', 'turbo-sifir']);
const VALID_LENGTHS = new Set<TrackLengthId>(['sprint', 'full']);
const VALID_DIFFICULTIES = new Set<ArcadeDifficulty>(['easy', 'medium', 'hard']);
const VALID_GRAPHICS = new Set<GraphicsQuality>(['auto', 'lite', 'low', 'medium', 'high']);
const VALID_CONTROLS = new Set<ControlScheme>(['keyboard', 'handheld']);
const VALID_CARS = new Set<CarId>(['kira-v-gt', 'satria-neo', 'saga-knight', 'kira-x-hyper']);
const VALID_PAINTS = new Set<PaintId>([
  'myvi-blue',
  'emerald-gold',
  'touge-crimson',
  'midnight-purple',
  'solar-amber',
]);

const MAX_ENTRIES_PER_BUCKET = 10;
const MAX_TOTAL_ENTRIES = 60;

export const DEFAULT_INITIAL_K_STORAGE: InitialKStorageState = {
  version: 1,
  runsCompleted: 0,
  bestStarsEarned: 0,
  unlockedCarIds: ['kira-v-gt'],
  leaderboard: [],
  preferences: {
    scene: 'sunset',
    mode: 'ranked',
    trackLength: 'sprint',
    difficulty: 'easy',
    graphics: 'auto',
    controls: 'keyboard',
    musicEnabled: true,
    sfxEnabled: true,
    motionBlur: true,
    carId: 'kira-v-gt',
    paintId: 'myvi-blue',
    nickname: '',
    plateText: 'KSR 2026',
  },
};

function cloneDefaults(): InitialKStorageState {
  return {
    version: 1,
    runsCompleted: 0,
    bestStarsEarned: 0,
    unlockedCarIds: ['kira-v-gt'],
    leaderboard: [],
    preferences: { ...DEFAULT_INITIAL_K_STORAGE.preferences },
  };
}

function sanitizePreferences(raw: unknown): InitialKPreferences {
  const d = DEFAULT_INITIAL_K_STORAGE.preferences;
  if (!raw || typeof raw !== 'object') return { ...d };
  const obj = raw as Record<string, unknown>;

  return {
    scene: VALID_SCENES.has(obj.scene as SceneWeather) ? (obj.scene as SceneWeather) : d.scene,
    mode: VALID_MODES.has(obj.mode as GameMode) ? (obj.mode as GameMode) : d.mode,
    trackLength: VALID_LENGTHS.has(obj.trackLength as TrackLengthId)
      ? (obj.trackLength as TrackLengthId)
      : d.trackLength,
    difficulty: VALID_DIFFICULTIES.has(obj.difficulty as ArcadeDifficulty)
      ? (obj.difficulty as ArcadeDifficulty)
      : d.difficulty,
    graphics: VALID_GRAPHICS.has(obj.graphics as GraphicsQuality)
      ? (obj.graphics as GraphicsQuality)
      : d.graphics,
    controls: VALID_CONTROLS.has(obj.controls as ControlScheme)
      ? (obj.controls as ControlScheme)
      : d.controls,
    musicEnabled: typeof obj.musicEnabled === 'boolean' ? obj.musicEnabled : d.musicEnabled,
    sfxEnabled: typeof obj.sfxEnabled === 'boolean' ? obj.sfxEnabled : d.sfxEnabled,
    motionBlur: typeof obj.motionBlur === 'boolean' ? obj.motionBlur : d.motionBlur,
    carId: VALID_CARS.has(obj.carId as CarId) ? (obj.carId as CarId) : d.carId,
    paintId: VALID_PAINTS.has(obj.paintId as PaintId) ? (obj.paintId as PaintId) : d.paintId,
    nickname: typeof obj.nickname === 'string' ? obj.nickname.slice(0, 18) : d.nickname,
    plateText:
      typeof obj.plateText === 'string' && obj.plateText.trim().length > 0
        ? obj.plateText.slice(0, 10)
        : d.plateText,
  };
}

function sanitizeEntry(raw: unknown): LeaderboardEntry | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (typeof obj.id !== 'string') return null;
  if (!VALID_CARS.has(obj.carId as CarId)) return null;
  if (!VALID_PAINTS.has(obj.paintId as PaintId)) return null;
  if (!VALID_MODES.has(obj.mode as GameMode)) return null;
  if (!VALID_SCENES.has(obj.scene as SceneWeather)) return null;
  if (!VALID_LENGTHS.has(obj.trackLength as TrackLengthId)) return null;
  if (!VALID_DIFFICULTIES.has(obj.difficulty as ArcadeDifficulty)) return null;

  const starsNum = obj.stars === 3 ? 3 : obj.stars === 2 ? 2 : 1;
  return {
    id: obj.id,
    nickname: typeof obj.nickname === 'string' ? obj.nickname.slice(0, 18) : 'RACER',
    plateText: typeof obj.plateText === 'string' ? obj.plateText.slice(0, 10) : 'KSR 2026',
    carId: obj.carId as CarId,
    paintId: obj.paintId as PaintId,
    mode: obj.mode as GameMode,
    scene: obj.scene as SceneWeather,
    trackLength: obj.trackLength as TrackLengthId,
    difficulty: obj.difficulty as ArcadeDifficulty,
    timeMs: typeof obj.timeMs === 'number' && Number.isFinite(obj.timeMs) ? obj.timeMs : 0,
    penaltyMs:
      typeof obj.penaltyMs === 'number' && Number.isFinite(obj.penaltyMs) ? obj.penaltyMs : 0,
    driftScore:
      typeof obj.driftScore === 'number' && Number.isFinite(obj.driftScore) ? obj.driftScore : 0,
    mathCorrect:
      typeof obj.mathCorrect === 'number' && Number.isFinite(obj.mathCorrect) ? obj.mathCorrect : 0,
    mathTotal:
      typeof obj.mathTotal === 'number' && Number.isFinite(obj.mathTotal) ? obj.mathTotal : 0,
    stars: starsNum,
    score: typeof obj.score === 'number' && Number.isFinite(obj.score) ? obj.score : 0,
    createdAt: typeof obj.createdAt === 'string' ? obj.createdAt : new Date().toISOString(),
  };
}

function compareEntries(a: LeaderboardEntry, b: LeaderboardEntry): number {
  if (b.score !== a.score) return b.score - a.score;
  const netA = a.timeMs + a.penaltyMs;
  const netB = b.timeMs + b.penaltyMs;
  if (netA !== netB) return netA - netB;
  return a.createdAt.localeCompare(b.createdAt);
}

function pruneLeaderboard(entries: LeaderboardEntry[]): LeaderboardEntry[] {
  const sorted = [...entries].sort(compareEntries);
  const bucketCounts = new Map<string, number>();
  const kept: LeaderboardEntry[] = [];

  for (const entry of sorted) {
    const key = `${entry.trackLength}|${entry.mode}|${entry.scene}`;
    const count = bucketCounts.get(key) ?? 0;
    if (count >= MAX_ENTRIES_PER_BUCKET) continue;
    bucketCounts.set(key, count + 1);
    kept.push(entry);
    if (kept.length >= MAX_TOTAL_ENTRIES) break;
  }

  return kept;
}

export function readInitialKStorage(): InitialKStorageState {
  if (typeof window === 'undefined') return cloneDefaults();
  try {
    const raw = window.localStorage.getItem(INITIAL_K_STORAGE_KEY);
    if (!raw) return cloneDefaults();
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return cloneDefaults();

    const unlockedRaw = Array.isArray(parsed.unlockedCarIds) ? parsed.unlockedCarIds : [];
    const unlockedSet = new Set<CarId>(['kira-v-gt']);
    for (const id of unlockedRaw) {
      if (VALID_CARS.has(id as CarId)) unlockedSet.add(id as CarId);
    }

    const leaderboardRaw = Array.isArray(parsed.leaderboard) ? parsed.leaderboard : [];
    const leaderboard: LeaderboardEntry[] = [];
    for (const item of leaderboardRaw) {
      const clean = sanitizeEntry(item);
      if (clean) leaderboard.push(clean);
    }

    return {
      version: 1,
      runsCompleted:
        typeof parsed.runsCompleted === 'number' && parsed.runsCompleted >= 0
          ? Math.floor(parsed.runsCompleted)
          : 0,
      bestStarsEarned:
        typeof parsed.bestStarsEarned === 'number' && parsed.bestStarsEarned >= 0
          ? Math.min(3, Math.floor(parsed.bestStarsEarned))
          : 0,
      unlockedCarIds: Array.from(unlockedSet),
      leaderboard: pruneLeaderboard(leaderboard),
      preferences: sanitizePreferences(parsed.preferences),
    };
  } catch {
    return cloneDefaults();
  }
}

export function writeInitialKStorage(state: InitialKStorageState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(INITIAL_K_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota/private-mode storage errors safely
  }
}

export function recordRunToStorage(
  storage: InitialKStorageState,
  payload: RunCompletePayload,
  nickname: string,
  plateText: string,
  mathTotalStars: number
): {
  next: InitialKStorageState;
  newlyUnlockedCars: CarId[];
  rank: number | null;
  isNewBest: boolean;
} {
  const cleanNickname = nickname.trim().slice(0, 18) || 'PELUMBA';
  const cleanPlate = (plateText.trim().slice(0, 10) || 'KSR 2026').toUpperCase();

  const previouslyUnlocked = new Set<CarId>();
  for (const car of CAR_SPECS) {
    if (isCarUnlocked(car.id, storage, mathTotalStars, false)) {
      previouslyUnlocked.add(car.id);
    }
  }

  const finished = payload.outcome === 'finished';
  const runsCompleted = finished ? storage.runsCompleted + 1 : storage.runsCompleted;
  const bestStarsEarned = finished
    ? Math.max(storage.bestStarsEarned, payload.stars)
    : storage.bestStarsEarned;

  let nextLeaderboard = storage.leaderboard;
  let rank: number | null = null;
  let isNewBest = false;

  if (finished) {
    const existingBucket = filterLeaderboard(storage.leaderboard, {
      trackLength: payload.trackLength,
      scene: payload.scene,
      mode: payload.mode,
    }).sort(compareEntries);
    const prevTopScore = existingBucket[0]?.score ?? -1;

    const entryId = `ik-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const entry: LeaderboardEntry = {
      id: entryId,
      nickname: cleanNickname,
      plateText: cleanPlate,
      carId: payload.carId,
      paintId: payload.paintId,
      mode: payload.mode,
      scene: payload.scene,
      trackLength: payload.trackLength,
      difficulty: payload.difficulty,
      timeMs: Math.round(payload.timeMs),
      penaltyMs: Math.round(payload.penaltyMs),
      driftScore: Math.round(payload.driftScore),
      mathCorrect: payload.mathCorrect,
      mathTotal: payload.mathTotal,
      stars: payload.stars,
      score: Math.round(payload.score),
      createdAt: new Date().toISOString(),
    };

    nextLeaderboard = pruneLeaderboard([...storage.leaderboard, entry]);
    const bucketAfter = filterLeaderboard(nextLeaderboard, {
      trackLength: payload.trackLength,
      scene: payload.scene,
      mode: payload.mode,
    }).sort(compareEntries);

    const idx = bucketAfter.findIndex((item) => item.id === entryId);
    rank = idx >= 0 ? idx + 1 : null;
    isNewBest = entry.score > prevTopScore;
  }

  const tentativeNext: InitialKStorageState = {
    version: 1,
    runsCompleted,
    bestStarsEarned,
    unlockedCarIds: Array.from(new Set<CarId>(['kira-v-gt', ...storage.unlockedCarIds])),
    leaderboard: nextLeaderboard,
    preferences: {
      ...storage.preferences,
      nickname: nickname.trim().slice(0, 18),
      plateText: cleanPlate,
    },
  };

  const newlyUnlockedCars: CarId[] = [];
  const allUnlockedSet = new Set<CarId>(tentativeNext.unlockedCarIds);
  for (const car of CAR_SPECS) {
    const unlockedNow = isCarUnlocked(car.id, tentativeNext, mathTotalStars, false);
    if (unlockedNow) {
      allUnlockedSet.add(car.id);
      if (!previouslyUnlocked.has(car.id)) {
        newlyUnlockedCars.push(car.id);
      }
    }
  }

  const next: InitialKStorageState = {
    ...tentativeNext,
    unlockedCarIds: Array.from(allUnlockedSet),
  };

  return { next, newlyUnlockedCars, rank, isNewBest };
}

export function updatePreferences(
  storage: InitialKStorageState,
  patch: Partial<InitialKPreferences>
): InitialKStorageState {
  return {
    ...storage,
    preferences: sanitizePreferences({
      ...storage.preferences,
      ...patch,
    }),
  };
}

export function filterLeaderboard(
  entries: LeaderboardEntry[],
  filters: {
    trackLength?: TrackLengthId | 'all';
    scene?: SceneWeather | 'all';
    mode?: GameMode | 'all';
  }
): LeaderboardEntry[] {
  return entries.filter((entry) => {
    if (filters.trackLength && filters.trackLength !== 'all' && entry.trackLength !== filters.trackLength) {
      return false;
    }
    if (filters.scene && filters.scene !== 'all' && entry.scene !== filters.scene) {
      return false;
    }
    if (filters.mode && filters.mode !== 'all' && entry.mode !== filters.mode) {
      return false;
    }
    return true;
  });
}
