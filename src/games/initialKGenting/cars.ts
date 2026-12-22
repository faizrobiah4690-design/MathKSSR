import type {
  CarId,
  CarSpec,
  InitialKStorageState,
  PaintId,
  PaintPreset,
} from './types';

export const CAR_SPECS: CarSpec[] = [
  {
    id: 'kira-v-gt',
    name: {
      bm: 'Kira-V GT',
      en: 'Kira-V GT',
    },
    flavor: {
      bm: 'Raja kompak jalan bukit — lincah di setiap selekoh Genting.',
      en: 'Compact touge hero — nimble and forgiving through every Genting bend.',
    },
    bodyStyle: 'hatchback',
    defaultPaint: 'myvi-blue',
    topSpeedKmh: 205,
    accelRate: 17.5,
    brakeRate: 30,
    driftGrip: 0.9,
    turnRate: 1.95,
    nitroCapacity: 100,
    nitroDrainRate: 28,
    nitroChargeRate: 21,
    dimensions: {
      length: 3.92,
      width: 1.82,
      height: 1.48,
      wheelbase: 2.5,
    },
    unlock: {
      requiredMathStars: 0,
      requiredRuns: 0,
      alwaysUnlocked: true,
    },
    stats: {
      speed: 68,
      drift: 82,
      nitro: 70,
    },
  },
  {
    id: 'satria-neo',
    name: {
      bm: 'Satria Neo RS',
      en: 'Satria Neo RS',
    },
    flavor: {
      bm: 'Hatchback badan lebar dengan cengkaman drift yang padu.',
      en: 'Widebody hot-hatch built for sharp switchbacks and long powerslides.',
    },
    bodyStyle: 'wide-hatch',
    defaultPaint: 'emerald-gold',
    topSpeedKmh: 218,
    accelRate: 19.2,
    brakeRate: 32,
    driftGrip: 0.94,
    turnRate: 2.08,
    nitroCapacity: 110,
    nitroDrainRate: 27,
    nitroChargeRate: 24,
    dimensions: {
      length: 4.06,
      width: 1.9,
      height: 1.4,
      wheelbase: 2.54,
    },
    unlock: {
      requiredMathStars: 3,
      requiredRuns: 1,
    },
    stats: {
      speed: 76,
      drift: 89,
      nitro: 77,
    },
  },
  {
    id: 'saga-knight',
    name: {
      bm: 'Saga Knight Evo',
      en: 'Saga Knight Evo',
    },
    flavor: {
      bm: 'Sedan retro legenda Malaysia — laju lurus dan stabil turun bukit.',
      en: 'Retro Malaysian sedan legend with strong downhill pull and high top end.',
    },
    bodyStyle: 'retro-sedan',
    defaultPaint: 'touge-crimson',
    topSpeedKmh: 232,
    accelRate: 20.8,
    brakeRate: 33,
    driftGrip: 0.87,
    turnRate: 1.92,
    nitroCapacity: 120,
    nitroDrainRate: 26,
    nitroChargeRate: 23,
    dimensions: {
      length: 4.38,
      width: 1.84,
      height: 1.38,
      wheelbase: 2.66,
    },
    unlock: {
      requiredMathStars: 6,
      requiredRuns: 2,
    },
    stats: {
      speed: 86,
      drift: 81,
      nitro: 85,
    },
  },
  {
    id: 'kira-x-hyper',
    name: {
      bm: 'Kira-X Hyper',
      en: 'Kira-X Hyper',
    },
    flavor: {
      bm: 'Jentera GT elektrik-turbo — pecutan kilat dan nitro luar biasa.',
      en: 'Track-bred hyper GT with blistering acceleration and surge nitro.',
    },
    bodyStyle: 'hyper-gt',
    defaultPaint: 'solar-amber',
    topSpeedKmh: 245,
    accelRate: 23.0,
    brakeRate: 36,
    driftGrip: 0.96,
    turnRate: 2.15,
    nitroCapacity: 135,
    nitroDrainRate: 24,
    nitroChargeRate: 27,
    dimensions: {
      length: 4.54,
      width: 2.02,
      height: 1.24,
      wheelbase: 2.74,
    },
    unlock: {
      requiredMathStars: 12,
      requiredRuns: 0,
      requiresThreeStarRun: true,
    },
    stats: {
      speed: 98,
      drift: 93,
      nitro: 96,
    },
  },
];

export const PAINT_PRESETS: PaintPreset[] = [
  {
    id: 'myvi-blue',
    label: { bm: 'Biru Litar', en: 'Circuit Blue' },
    primary: '#0ea5e9',
    accent: '#facc15',
    roof: '#0f172a',
    caliper: '#facc15',
    underglow: '#38bdf8',
  },
  {
    id: 'emerald-gold',
    label: { bm: 'Zamrud Emas', en: 'Emerald Gold' },
    primary: '#059669',
    accent: '#fbbf24',
    roof: '#064e3b',
    caliper: '#f59e0b',
    underglow: '#34d399',
  },
  {
    id: 'touge-crimson',
    label: { bm: 'Merah Touge', en: 'Touge Crimson' },
    primary: '#dc2626',
    accent: '#f8fafc',
    roof: '#18181b',
    caliper: '#fde047',
    underglow: '#f87171',
  },
  {
    id: 'midnight-purple',
    label: { bm: 'Ungu Malam', en: 'Midnight Purple' },
    primary: '#5b21b6',
    accent: '#22d3ee',
    roof: '#1e1b4b',
    caliper: '#e879f9',
    underglow: '#a855f7',
  },
  {
    id: 'solar-amber',
    label: { bm: 'Jingga Suria', en: 'Solar Amber' },
    primary: '#f97316',
    accent: '#fef08a',
    roof: '#111827',
    caliper: '#ef4444',
    underglow: '#fb923c',
  },
];

export function getCarSpec(id: CarId): CarSpec {
  return CAR_SPECS.find((car) => car.id === id) ?? CAR_SPECS[0];
}

export function getPaintPreset(id: PaintId): PaintPreset {
  return PAINT_PRESETS.find((paint) => paint.id === id) ?? PAINT_PRESETS[0];
}

export function isCarUnlocked(
  carId: CarId,
  storage: InitialKStorageState,
  mathTotalStars: number,
  unlockAllMode: boolean
): boolean {
  if (unlockAllMode) return true;
  const car = getCarSpec(carId);
  if (car.unlock.alwaysUnlocked) return true;
  if (storage.unlockedCarIds.includes(carId)) return true;
  if (car.unlock.requiredMathStars > 0 && mathTotalStars >= car.unlock.requiredMathStars) {
    return true;
  }
  if (car.unlock.requiredRuns > 0 && storage.runsCompleted >= car.unlock.requiredRuns) {
    return true;
  }
  if (car.unlock.requiresThreeStarRun && storage.bestStarsEarned >= 3) {
    return true;
  }
  return false;
}
