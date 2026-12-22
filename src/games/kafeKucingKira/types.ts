import type { ArcadeDifficulty, BilingualText, Lang } from '../../types/math';

export type { ArcadeDifficulty, BilingualText, Lang };

export type CafeMode = 'cozy' | 'rush' | 'studio';
export type CafeAmbiance = 'morning' | 'teatime' | 'starlight';
export type CafeCameraPreset = 'overview' | 'counter' | 'cats' | 'decor';
export type CafeThemeId =
  | 'vanilla-berry'
  | 'matcha-garden'
  | 'batik-moden'
  | 'starlight-velvet';
export type CatId = 'mochi' | 'boba' | 'matcha' | 'bintang';
export type CatAccessoryId =
  | 'none'
  | 'chef-hat'
  | 'rose-ribbon'
  | 'star-crown'
  | 'glasses';
export type DecorId =
  | 'cat-tower'
  | 'floral-arch'
  | 'neon-sign'
  | 'fairy-lights'
  | 'mini-fountain'
  | 'bookshelf'
  | 'pastry-cart'
  | 'chandelier';
export type StationKind = 'fraction' | 'measurement' | 'array' | 'money';
export type MenuItemId =
  | 'kek-pandan'
  | 'tart-strawberi'
  | 'teh-boba'
  | 'macaron-matcha'
  | 'karipap-emas'
  | 'kek-lapis'
  | 'muffin-beri'
  | 'ais-krim-coklat';

export interface MenuItemSpec {
  id: MenuItemId;
  station: StationKind;
  name: BilingualText;
  priceSen: number;
  color: string;
  accentColor: string;
}

export interface CatSpec {
  id: CatId;
  name: BilingualText;
  breed: BilingualText;
  flavor: BilingualText;
  coatColor: string;
  patternColor: string;
  bellyColor: string;
  earInnerColor: string;
  eyeColor: string;
  priceRm: number;
  requiredMathStars: number;
  alwaysUnlocked?: boolean;
}

export interface CafeThemeSpec {
  id: CafeThemeId;
  name: BilingualText;
  subtitle: BilingualText;
  priceRm: number;
  wallColor: string;
  floorColor: string;
  floorAccentColor: string;
  counterColor: string;
  awningPrimary: string;
  awningSecondary: string;
  trimColor: string;
  accentHex: string;
  alwaysUnlocked?: boolean;
}

export interface DecorSpec {
  id: DecorId;
  name: BilingualText;
  priceRm: number;
  category: 'lounge' | 'wall' | 'lighting' | 'display';
  description: BilingualText;
}

export interface CatAccessorySpec {
  id: CatAccessoryId;
  name: BilingualText;
  priceRm: number;
  alwaysUnlocked?: boolean;
}

export interface CustomerSpec {
  id: string;
  name: string;
  shirtColor: string;
  hairColor: string;
  skinTone: string;
  mood: 'waiting' | 'happy' | 'encouraging';
}

export interface FractionOrderData {
  numerator: number;
  denominator: number;
  displaySlices: number;
  targetFractionLabel: string;
  pastryName: BilingualText;
  flavorColor: string;
  frostingColor: string;
}

export interface MeasurementOrderData {
  unit: 'ml' | 'g';
  targetAmount: number;
  displayTargetLabel: string;
  scoops: number[];
  maxAmount: number;
  liquidColor: string;
  vesselKind: 'boba' | 'bowl';
}

export interface ArrayOrderData {
  targetRows: number;
  targetCols: number;
  targetTotal: number;
  maxRows: number;
  maxCols: number;
  treatName: BilingualText;
  treatColor: string;
  treatAccent: string;
}

export interface MoneyOrderData {
  itemPriceSen: number;
  paidSen: number;
  expectedChangeSen: number;
  denominationsSen: number[];
  receiptLabel: BilingualText;
}

export interface CafeOrder {
  id: string;
  station: StationKind;
  customer: CustomerSpec;
  itemId: MenuItemId;
  prompt: BilingualText;
  hint: BilingualText;
  rewardRm: number;
  difficulty: ArcadeDifficulty;
  fraction?: FractionOrderData;
  measurement?: MeasurementOrderData;
  array?: ArrayOrderData;
  money?: MoneyOrderData;
}

export interface OrderCheckResult {
  correct: boolean;
  earnedRm: number;
  tipRm: number;
  combo: number;
  feedback: BilingualText;
  hint?: BilingualText;
}

export interface CafePreferences {
  mode: CafeMode;
  ambiance: CafeAmbiance;
  cameraPreset: CafeCameraPreset;
  themeId: CafeThemeId;
  activeCatId: CatId;
  catAccessory: CatAccessoryId;
  musicEnabled: boolean;
  sfxEnabled: boolean;
}

export interface StationStat {
  correct: number;
  attempts: number;
}

export interface CafeStorageState {
  version: 1;
  rmBalance: number;
  totalOrdersServed: number;
  bestRushScore: number;
  bestCombo: number;
  catHappiness: Record<CatId, number>;
  unlockedCats: CatId[];
  unlockedThemes: CafeThemeId[];
  unlockedDecor: DecorId[];
  placedDecor: DecorId[];
  unlockedAccessories: CatAccessoryId[];
  stationStats: Record<StationKind, StationStat>;
  preferences: CafePreferences;
}

export interface CafeSnapshot {
  mode: CafeMode;
  ambiance: CafeAmbiance;
  cameraPreset: CafeCameraPreset;
  themeId: CafeThemeId;
  activeCatId: CatId;
  catAccessory: CatAccessoryId;
  placedDecorCount: number;
  fps: number;
  activeCustomerMood: CustomerSpec['mood'];
  lastPettedCatId: CatId | null;
  lastPetTimestamp: number;
  webglError?: string | null;
}

export interface CafeCallbacks {
  onSnapshot?: (snapshot: CafeSnapshot) => void;
  onCatPetted?: (catId: CatId) => void;
  onWebglError?: (message: string) => void;
}

export interface KafeDebugHandle {
  getSnapshot: () => CafeSnapshot;
  setAmbiance: (ambiance: CafeAmbiance) => void;
  setCameraPreset: (preset: CafeCameraPreset) => void;
  petCat: (catId: CatId) => void;
  getStats?: () => {
    drawCalls: number;
    triangles: number;
    geometries: number;
    textures: number;
  };
}

declare global {
  interface Window {
    __KAFE_KUCING__?: KafeDebugHandle;
  }
}
