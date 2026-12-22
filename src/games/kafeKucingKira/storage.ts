import {
  CAFE_THEMES,
  CAT_ACCESSORIES,
  CAT_SPECS,
  DECOR_ITEMS,
  getAccessorySpec,
  getCafeTheme,
  getCatSpec,
  getDecorSpec,
} from './catalog';
import type {
  CafeAmbiance,
  CafeCameraPreset,
  CafeMode,
  CafePreferences,
  CafeStorageState,
  CafeThemeId,
  CatAccessoryId,
  CatId,
  DecorId,
  StationKind,
} from './types';

export const KAFE_STORAGE_KEY = 'kafe_kucing_kira_v1';

const VALID_MODES: CafeMode[] = ['cozy', 'rush', 'studio'];
const VALID_AMBIANCES: CafeAmbiance[] = ['morning', 'teatime', 'starlight'];
const VALID_CAMERA_PRESETS: CafeCameraPreset[] = ['overview', 'counter', 'cats', 'decor'];
const VALID_CAT_IDS = new Set<CatId>(CAT_SPECS.map((c) => c.id));
const VALID_THEME_IDS = new Set<CafeThemeId>(CAFE_THEMES.map((t) => t.id));
const VALID_DECOR_IDS = new Set<DecorId>(DECOR_ITEMS.map((d) => d.id));
const VALID_ACCESSORY_IDS = new Set<CatAccessoryId>(CAT_ACCESSORIES.map((a) => a.id));

export const DEFAULT_KAFE_STORAGE: CafeStorageState = {
  version: 1,
  rmBalance: 45,
  totalOrdersServed: 0,
  bestRushScore: 0,
  bestCombo: 0,
  catHappiness: {
    mochi: 80,
    boba: 60,
    matcha: 60,
    bintang: 60,
  },
  unlockedCats: ['mochi'],
  unlockedThemes: ['vanilla-berry'],
  unlockedDecor: [],
  placedDecor: [],
  unlockedAccessories: ['none'],
  stationStats: {
    fraction: { correct: 0, attempts: 0 },
    measurement: { correct: 0, attempts: 0 },
    array: { correct: 0, attempts: 0 },
    money: { correct: 0, attempts: 0 },
  },
  preferences: {
    mode: 'cozy',
    ambiance: 'morning',
    cameraPreset: 'overview',
    themeId: 'vanilla-berry',
    activeCatId: 'mochi',
    catAccessory: 'none',
    musicEnabled: true,
    sfxEnabled: true,
  },
};

function cloneDefault(): CafeStorageState {
  return {
    ...DEFAULT_KAFE_STORAGE,
    catHappiness: { ...DEFAULT_KAFE_STORAGE.catHappiness },
    unlockedCats: [...DEFAULT_KAFE_STORAGE.unlockedCats],
    unlockedThemes: [...DEFAULT_KAFE_STORAGE.unlockedThemes],
    unlockedDecor: [...DEFAULT_KAFE_STORAGE.unlockedDecor],
    placedDecor: [...DEFAULT_KAFE_STORAGE.placedDecor],
    unlockedAccessories: [...DEFAULT_KAFE_STORAGE.unlockedAccessories],
    stationStats: {
      fraction: { ...DEFAULT_KAFE_STORAGE.stationStats.fraction },
      measurement: { ...DEFAULT_KAFE_STORAGE.stationStats.measurement },
      array: { ...DEFAULT_KAFE_STORAGE.stationStats.array },
      money: { ...DEFAULT_KAFE_STORAGE.stationStats.money },
    },
    preferences: { ...DEFAULT_KAFE_STORAGE.preferences },
  };
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, value));
}

function nonNegInt(value: unknown, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(0, Math.floor(value));
}

function uniqueValid<T extends string>(raw: unknown, validSet: Set<T>, required: T[] = []): T[] {
  const result = new Set<T>(required);
  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (typeof item === 'string' && validSet.has(item as T)) {
        result.add(item as T);
      }
    }
  }
  return Array.from(result);
}

function sanitizeStorage(raw: unknown): CafeStorageState {
  if (!raw || typeof raw !== 'object') return cloneDefault();
  const data = raw as Partial<CafeStorageState>;
  const base = cloneDefault();

  const unlockedCats = uniqueValid<CatId>(data.unlockedCats, VALID_CAT_IDS, ['mochi']);
  const unlockedThemes = uniqueValid<CafeThemeId>(data.unlockedThemes, VALID_THEME_IDS, ['vanilla-berry']);
  const unlockedDecor = uniqueValid<DecorId>(data.unlockedDecor, VALID_DECOR_IDS);
  const placedDecor = uniqueValid<DecorId>(data.placedDecor, VALID_DECOR_IDS).filter((id) =>
    unlockedDecor.includes(id)
  );
  const unlockedAccessories = uniqueValid<CatAccessoryId>(data.unlockedAccessories, VALID_ACCESSORY_IDS, ['none']);

  const rawHappiness = (data.catHappiness && typeof data.catHappiness === 'object'
    ? data.catHappiness
    : {}) as Partial<Record<CatId, number>>;
  const catHappiness: Record<CatId, number> = {
    mochi: clamp(typeof rawHappiness.mochi === 'number' ? rawHappiness.mochi : base.catHappiness.mochi, 0, 100),
    boba: clamp(typeof rawHappiness.boba === 'number' ? rawHappiness.boba : base.catHappiness.boba, 0, 100),
    matcha: clamp(typeof rawHappiness.matcha === 'number' ? rawHappiness.matcha : base.catHappiness.matcha, 0, 100),
    bintang: clamp(typeof rawHappiness.bintang === 'number' ? rawHappiness.bintang : base.catHappiness.bintang, 0, 100),
  };

  const rawStats = (data.stationStats && typeof data.stationStats === 'object'
    ? data.stationStats
    : {}) as Partial<Record<StationKind, { correct?: unknown; attempts?: unknown }>>;
  const readStat = (kind: StationKind) => {
    const s = rawStats[kind];
    const attempts = nonNegInt(s?.attempts, 0);
    const correct = Math.min(attempts, nonNegInt(s?.correct, 0));
    return { correct, attempts };
  };

  const rawPrefs = (data.preferences && typeof data.preferences === 'object'
    ? data.preferences
    : {}) as Partial<CafePreferences>;

  const mode: CafeMode = VALID_MODES.includes(rawPrefs.mode as CafeMode)
    ? (rawPrefs.mode as CafeMode)
    : base.preferences.mode;
  const ambiance: CafeAmbiance = VALID_AMBIANCES.includes(rawPrefs.ambiance as CafeAmbiance)
    ? (rawPrefs.ambiance as CafeAmbiance)
    : base.preferences.ambiance;
  const cameraPreset: CafeCameraPreset = VALID_CAMERA_PRESETS.includes(rawPrefs.cameraPreset as CafeCameraPreset)
    ? (rawPrefs.cameraPreset as CafeCameraPreset)
    : base.preferences.cameraPreset;
  const themeId: CafeThemeId =
    rawPrefs.themeId && VALID_THEME_IDS.has(rawPrefs.themeId) ? rawPrefs.themeId : base.preferences.themeId;
  const activeCatId: CatId =
    rawPrefs.activeCatId && VALID_CAT_IDS.has(rawPrefs.activeCatId) ? rawPrefs.activeCatId : base.preferences.activeCatId;
  const catAccessory: CatAccessoryId =
    rawPrefs.catAccessory && VALID_ACCESSORY_IDS.has(rawPrefs.catAccessory)
      ? rawPrefs.catAccessory
      : base.preferences.catAccessory;

  return {
    version: 1,
    rmBalance: nonNegInt(data.rmBalance, base.rmBalance),
    totalOrdersServed: nonNegInt(data.totalOrdersServed, 0),
    bestRushScore: nonNegInt(data.bestRushScore, 0),
    bestCombo: nonNegInt(data.bestCombo, 0),
    catHappiness,
    unlockedCats,
    unlockedThemes,
    unlockedDecor,
    placedDecor,
    unlockedAccessories,
    stationStats: {
      fraction: readStat('fraction'),
      measurement: readStat('measurement'),
      array: readStat('array'),
      money: readStat('money'),
    },
    preferences: {
      mode,
      ambiance,
      cameraPreset,
      themeId,
      activeCatId,
      catAccessory,
      musicEnabled: typeof rawPrefs.musicEnabled === 'boolean' ? rawPrefs.musicEnabled : true,
      sfxEnabled: typeof rawPrefs.sfxEnabled === 'boolean' ? rawPrefs.sfxEnabled : true,
    },
  };
}

export function readKafeStorage(): CafeStorageState {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return cloneDefault();
    }
    const raw = window.localStorage.getItem(KAFE_STORAGE_KEY);
    if (!raw) return cloneDefault();
    const parsed: unknown = JSON.parse(raw);
    return sanitizeStorage(parsed);
  } catch {
    return cloneDefault();
  }
}

export function writeKafeStorage(state: CafeStorageState): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(KAFE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or restricted context errors safely.
  }
}

export function applyOrderSuccess(
  state: CafeStorageState,
  station: StationKind,
  earnedRm: number,
  tipRm: number,
  combo: number,
  rushScore?: number
): CafeStorageState {
  const prevStat = state.stationStats[station];
  const gain = Math.max(0, Math.round(earnedRm)) + Math.max(0, Math.round(tipRm));
  return {
    ...state,
    rmBalance: state.rmBalance + gain,
    totalOrdersServed: state.totalOrdersServed + 1,
    bestCombo: Math.max(state.bestCombo, Math.max(0, Math.floor(combo))),
    bestRushScore:
      typeof rushScore === 'number'
        ? Math.max(state.bestRushScore, Math.max(0, Math.floor(rushScore)))
        : state.bestRushScore,
    stationStats: {
      ...state.stationStats,
      [station]: {
        correct: prevStat.correct + 1,
        attempts: prevStat.attempts + 1,
      },
    },
  };
}

export function applyOrderMiss(
  state: CafeStorageState,
  station: StationKind
): CafeStorageState {
  const prevStat = state.stationStats[station];
  return {
    ...state,
    stationStats: {
      ...state.stationStats,
      [station]: {
        ...prevStat,
        attempts: prevStat.attempts + 1,
      },
    },
  };
}

export function purchaseDecorItem(
  state: CafeStorageState,
  decorId: DecorId
): { next: CafeStorageState; ok: boolean } {
  if (state.unlockedDecor.includes(decorId)) {
    return { next: state, ok: false };
  }
  const spec = getDecorSpec(decorId);
  if (state.rmBalance < spec.priceRm) {
    return { next: state, ok: false };
  }
  const next: CafeStorageState = {
    ...state,
    rmBalance: state.rmBalance - spec.priceRm,
    unlockedDecor: [...state.unlockedDecor, decorId],
    placedDecor: state.placedDecor.includes(decorId)
      ? state.placedDecor
      : [...state.placedDecor, decorId],
  };
  return { next, ok: true };
}

export function toggleDecorPlaced(
  state: CafeStorageState,
  decorId: DecorId
): CafeStorageState {
  if (!state.unlockedDecor.includes(decorId)) {
    return state;
  }
  const isPlaced = state.placedDecor.includes(decorId);
  return {
    ...state,
    placedDecor: isPlaced
      ? state.placedDecor.filter((id) => id !== decorId)
      : [...state.placedDecor, decorId],
  };
}

export function purchaseTheme(
  state: CafeStorageState,
  themeId: CafeThemeId
): { next: CafeStorageState; ok: boolean } {
  if (state.unlockedThemes.includes(themeId)) {
    return { next: state, ok: false };
  }
  const spec = getCafeTheme(themeId);
  if (state.rmBalance < spec.priceRm) {
    return { next: state, ok: false };
  }
  const next: CafeStorageState = {
    ...state,
    rmBalance: state.rmBalance - spec.priceRm,
    unlockedThemes: [...state.unlockedThemes, themeId],
    preferences: {
      ...state.preferences,
      themeId,
    },
  };
  return { next, ok: true };
}

export function purchaseCat(
  state: CafeStorageState,
  catId: CatId
): { next: CafeStorageState; ok: boolean } {
  if (state.unlockedCats.includes(catId)) {
    return { next: state, ok: false };
  }
  const spec = getCatSpec(catId);
  if (state.rmBalance < spec.priceRm) {
    return { next: state, ok: false };
  }
  const next: CafeStorageState = {
    ...state,
    rmBalance: state.rmBalance - spec.priceRm,
    unlockedCats: [...state.unlockedCats, catId],
    preferences: {
      ...state.preferences,
      activeCatId: catId,
    },
  };
  return { next, ok: true };
}

export function purchaseAccessory(
  state: CafeStorageState,
  accessoryId: CatAccessoryId
): { next: CafeStorageState; ok: boolean } {
  if (state.unlockedAccessories.includes(accessoryId)) {
    return { next: state, ok: false };
  }
  const spec = getAccessorySpec(accessoryId);
  if (state.rmBalance < spec.priceRm) {
    return { next: state, ok: false };
  }
  const next: CafeStorageState = {
    ...state,
    rmBalance: state.rmBalance - spec.priceRm,
    unlockedAccessories: [...state.unlockedAccessories, accessoryId],
    preferences: {
      ...state.preferences,
      catAccessory: accessoryId,
    },
  };
  return { next, ok: true };
}

export function recordCatPet(state: CafeStorageState, catId: CatId): CafeStorageState {
  const current = state.catHappiness[catId] ?? 60;
  return {
    ...state,
    catHappiness: {
      ...state.catHappiness,
      [catId]: clamp(current + 10, 0, 100),
    },
  };
}

export function updateCafePreferences(
  state: CafeStorageState,
  patch: Partial<CafePreferences>
): CafeStorageState {
  return {
    ...state,
    preferences: {
      ...state.preferences,
      ...patch,
    },
  };
}
