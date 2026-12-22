import { describe, expect, it, beforeEach } from 'vitest';
import {
  CAFE_THEMES,
  CAT_ACCESSORIES,
  CAT_SPECS,
  DECOR_ITEMS,
  MENU_ITEMS,
  getAccessorySpec,
  getCafeTheme,
  getCatSpec,
  getDecorSpec,
  getMenuItem,
  isCatUnlocked,
} from '../src/games/kafeKucingKira/catalog';
import {
  computeCafeArcadeScore,
  computeCafeStars,
  evaluateArrayAnswer,
  evaluateFractionAnswer,
  evaluateMeasurementAnswer,
  evaluateMoneyAnswer,
  formatRm,
  generateCafeOrder,
} from '../src/games/kafeKucingKira/orderEngine';
import {
  DEFAULT_KAFE_STORAGE,
  KAFE_STORAGE_KEY,
  applyOrderMiss,
  applyOrderSuccess,
  purchaseAccessory,
  purchaseCat,
  purchaseDecorItem,
  purchaseTheme,
  readKafeStorage,
  recordCatPet,
  toggleDecorPlaced,
  updateCafePreferences,
  writeKafeStorage,
} from '../src/games/kafeKucingKira/storage';
import type { ArcadeDifficulty, StationKind } from '../src/games/kafeKucingKira/types';

const DIFFICULTIES: ArcadeDifficulty[] = ['easy', 'medium', 'hard'];
const STATIONS: StationKind[] = ['fraction', 'measurement', 'array', 'money'];
const BANNED_JARGON = /\b(CPA|scaffold|blueprint|mock)\b/i;

function cloneBase() {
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

describe('Kafe Kucing Kira — catalog', () => {
  it('has unique IDs and balanced menu items (2 per station)', () => {
    expect(MENU_ITEMS).toHaveLength(8);
    expect(new Set(MENU_ITEMS.map((m) => m.id)).size).toBe(8);
    for (const station of STATIONS) {
      expect(MENU_ITEMS.filter((m) => m.station === station)).toHaveLength(2);
    }
    expect(new Set(CAT_SPECS.map((c) => c.id)).size).toBe(4);
    expect(new Set(CAFE_THEMES.map((t) => t.id)).size).toBe(4);
    expect(new Set(DECOR_ITEMS.map((d) => d.id)).size).toBe(8);
    expect(new Set(CAT_ACCESSORIES.map((a) => a.id)).size).toBe(5);
  });

  it('lookup helpers return expected specs and keep copy guardrails clean', () => {
    expect(getCatSpec('mochi').alwaysUnlocked).toBe(true);
    expect(getCatSpec('boba').priceRm).toBe(60);
    expect(getCafeTheme('vanilla-berry').priceRm).toBe(0);
    expect(getCafeTheme('starlight-velvet').priceRm).toBe(110);
    expect(getDecorSpec('fairy-lights').priceRm).toBe(30);
    expect(getAccessorySpec('chef-hat').priceRm).toBe(25);
    expect(getMenuItem('kek-pandan').station).toBe('fraction');

    const bmStrings: string[] = [
      ...MENU_ITEMS.map((m) => m.name.bm),
      ...CAT_SPECS.flatMap((c) => [c.name.bm, c.breed.bm, c.flavor.bm]),
      ...CAFE_THEMES.flatMap((t) => [t.name.bm, t.subtitle.bm]),
      ...DECOR_ITEMS.flatMap((d) => [d.name.bm, d.description.bm]),
      ...CAT_ACCESSORIES.map((a) => a.name.bm),
    ];
    for (const text of bmStrings) {
      expect(text).not.toMatch(BANNED_JARGON);
      expect(text).not.toMatch(/\bdenominator\b/i);
    }
  });

  it('evaluates cat unlock rules across stars, purchases, and unlock-all mode', () => {
    const state = cloneBase();
    expect(isCatUnlocked('mochi', state, 0, false)).toBe(true);
    expect(isCatUnlocked('boba', state, 2, false)).toBe(false);
    expect(isCatUnlocked('boba', state, 3, false)).toBe(true);
    expect(isCatUnlocked('matcha', state, 5, false)).toBe(false);
    expect(isCatUnlocked('matcha', state, 6, false)).toBe(true);
    expect(isCatUnlocked('bintang', state, 11, false)).toBe(false);
    expect(isCatUnlocked('bintang', state, 12, false)).toBe(true);
    expect(isCatUnlocked('bintang', state, 0, true)).toBe(true);

    const bought = { ...state, unlockedCats: ['mochi', 'boba'] as const };
    expect(isCatUnlocked('boba', { ...state, unlockedCats: [...bought.unlockedCats] }, 0, false)).toBe(true);
  });
});

describe('Kafe Kucing Kira — orderEngine', () => {
  it('formats Ringgit Malaysia prices accurately', () => {
    expect(formatRm(0)).toBe('RM 0.00');
    expect(formatRm(650)).toBe('RM 6.50');
    expect(formatRm(1000)).toBe('RM 10.00');
    expect(formatRm(1730)).toBe('RM 17.30');
  });

  it('generates deterministic orders rotating evenly across all 4 stations', () => {
    const first = generateCafeOrder('medium', 42);
    const second = generateCafeOrder('medium', 42);
    expect(first).toEqual(second);

    const seen = new Set<StationKind>();
    for (let s = 0; s < 4; s++) {
      seen.add(generateCafeOrder('easy', s).station);
    }
    expect(seen.size).toBe(4);
  });

  it('passes copy guardrails and KSSR constraints across 12 seeds per difficulty and station', () => {
    for (const difficulty of DIFFICULTIES) {
      for (const station of STATIONS) {
        for (let seed = 1; seed <= 12; seed++) {
          const order = generateCafeOrder(difficulty, seed, station);
          expect(order.station).toBe(station);
          expect(order.prompt.bm).not.toMatch(BANNED_JARGON);
          expect(order.prompt.bm).not.toMatch(/\bdenominator\b/i);
          expect(order.hint.bm).not.toMatch(BANNED_JARGON);
          expect(order.hint.bm).not.toMatch(/\bdenominator\b/i);

          if (station === 'fraction') {
            const frac = order.fraction!;
            const exactSlices = (frac.numerator * frac.displaySlices) / frac.denominator;
            expect(Number.isInteger(exactSlices)).toBe(true);
            if (difficulty === 'easy') {
              expect(frac.displaySlices).toBe(frac.denominator);
            }
            const ok = evaluateFractionAnswer(order, exactSlices, 2, 1);
            expect(ok.correct).toBe(true);
            expect(ok.earnedRm).toBeGreaterThan(0);
            expect(ok.combo).toBe(3);

            const wrongSlice = exactSlices > 0 ? exactSlices - 1 : exactSlices + 1;
            const bad = evaluateFractionAnswer(order, wrongSlice, 5, 2);
            expect(bad.correct).toBe(false);
            expect(bad.earnedRm).toBe(0);
            expect(bad.tipRm).toBe(0);
            expect(bad.combo).toBe(0);
            expect(bad.hint?.bm).not.toMatch(/\bdenominator\b/i);
          }

          if (station === 'measurement') {
            const meas = order.measurement!;
            if (difficulty === 'easy') {
              expect(meas.targetAmount % 100).toBe(0);
            } else if (difficulty === 'medium') {
              expect(meas.targetAmount % 50).toBe(0);
            } else {
              expect(meas.displayTargetLabel).toMatch(/(kg|L)$/);
            }
            const ok = evaluateMeasurementAnswer(order, meas.targetAmount, 0, 0);
            expect(ok.correct).toBe(true);
            const bad = evaluateMeasurementAnswer(order, meas.targetAmount + 50, 3, 0);
            expect(bad.correct).toBe(false);
            expect(bad.earnedRm).toBe(0);
            expect(bad.combo).toBe(0);
          }

          if (station === 'array') {
            const arr = order.array!;
            expect(arr.maxRows).toBeLessThanOrEqual(10);
            expect(arr.maxCols).toBeLessThanOrEqual(10);
            const ok = evaluateArrayAnswer(order, arr.targetRows, arr.targetCols);
            const okSwapped = evaluateArrayAnswer(order, arr.targetCols, arr.targetRows);
            expect(ok.correct).toBe(true);
            expect(okSwapped.correct).toBe(true);

            const bad = evaluateArrayAnswer(order, arr.targetRows, arr.targetCols + 1, 4);
            expect(bad.correct).toBe(false);
            expect(bad.earnedRm).toBe(0);
            expect(bad.combo).toBe(0);
          }

          if (station === 'money') {
            const money = order.money!;
            expect(money.expectedChangeSen).toBe(money.paidSen - money.itemPriceSen);
            for (let i = 1; i < money.denominationsSen.length; i++) {
              expect(money.denominationsSen[i - 1]).toBeGreaterThan(money.denominationsSen[i]);
            }
            if (difficulty === 'easy') {
              expect(money.expectedChangeSen % 100).toBe(0);
            }
            const ok = evaluateMoneyAnswer(order, money.expectedChangeSen);
            expect(ok.correct).toBe(true);
            const bad = evaluateMoneyAnswer(order, money.expectedChangeSen - 10, 2);
            expect(bad.correct).toBe(false);
            expect(bad.earnedRm).toBe(0);
            expect(bad.tipRm).toBe(0);
            expect(bad.combo).toBe(0);
          }
        }
      }
    }
  });

  it('computes stars and arcade score cleanly', () => {
    expect(computeCafeStars(6, 0.9, 0, 'cozy')).toBe(3);
    expect(computeCafeStars(3, 0.65, 0, 'cozy')).toBe(2);
    expect(computeCafeStars(1, 0.5, 0, 'cozy')).toBe(1);
    expect(computeCafeStars(8, 0.9, 260, 'rush')).toBe(3);
    expect(computeCafeStars(4, 0.7, 130, 'rush')).toBe(2);
    // Regression: low accuracy ratio must never award 3 stars even on high volume/score
    expect(computeCafeStars(12, 0.01, 500, 'rush')).toBe(1);
    expect(computeCafeStars(10, 0.59, 400, 'rush')).toBe(1);
    expect(computeCafeStars(10, 0.65, 400, 'rush')).toBe(2);
    expect(computeCafeStars(10, 0.5, 0, 'cozy')).toBe(1);
    expect(computeCafeStars(10, 0.7, 0, 'cozy')).toBe(2);
    expect(computeCafeArcadeScore(4, 3, 120, 'rush')).toBe(4 * 25 + 3 * 15 + 120);
  });
});

describe('Kafe Kucing Kira — storage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('handles missing and corrupt JSON safely', () => {
    expect(readKafeStorage()).toEqual(DEFAULT_KAFE_STORAGE);

    window.localStorage.setItem(KAFE_STORAGE_KEY, '{corrupt json!!!');
    expect(readKafeStorage()).toEqual(DEFAULT_KAFE_STORAGE);

    window.localStorage.setItem(
      KAFE_STORAGE_KEY,
      JSON.stringify({ rmBalance: -50, catHappiness: { mochi: 999 }, unlockedDecor: ['invalid-id', 'cat-tower'] })
    );
    const recovered = readKafeStorage();
    expect(recovered.rmBalance).toBe(0);
    expect(recovered.catHappiness.mochi).toBe(100);
    expect(recovered.unlockedDecor).toEqual(['cat-tower']);
    expect(recovered.unlockedCats).toContain('mochi');
  });

  it('persists writes and never deducts RM on wrong answers', () => {
    let state = cloneBase();
    state = applyOrderSuccess(state, 'fraction', 18, 4, 2, 100);
    expect(state.rmBalance).toBe(45 + 22);
    expect(state.totalOrdersServed).toBe(1);
    expect(state.bestCombo).toBe(2);
    expect(state.bestRushScore).toBe(100);
    expect(state.stationStats.fraction).toEqual({ correct: 1, attempts: 1 });

    const beforeMiss = state.rmBalance;
    state = applyOrderMiss(state, 'money');
    expect(state.rmBalance).toBe(beforeMiss);
    expect(state.stationStats.money).toEqual({ correct: 0, attempts: 1 });

    writeKafeStorage(state);
    expect(readKafeStorage()).toEqual(state);
  });

  it('supports decor purchase/toggle, theme/cat/accessory purchases, petting, and preferences', () => {
    let state = { ...cloneBase(), rmBalance: 250 };

    // Decor auto-places on buy and toggles cleanly
    const decorBuy = purchaseDecorItem(state, 'cat-tower');
    expect(decorBuy.ok).toBe(true);
    expect(decorBuy.next.unlockedDecor).toContain('cat-tower');
    expect(decorBuy.next.placedDecor).toContain('cat-tower');
    expect(decorBuy.next.rmBalance).toBe(250 - 35);
    expect(purchaseDecorItem(decorBuy.next, 'cat-tower').ok).toBe(false);

    state = toggleDecorPlaced(decorBuy.next, 'cat-tower');
    expect(state.placedDecor).not.toContain('cat-tower');
    state = toggleDecorPlaced(state, 'cat-tower');
    expect(state.placedDecor).toContain('cat-tower');
    // Unowned decor cannot be placed
    state = toggleDecorPlaced(state, 'chandelier');
    expect(state.placedDecor).not.toContain('chandelier');

    // Theme auto-equips
    const themeBuy = purchaseTheme(state, 'matcha-garden');
    expect(themeBuy.ok).toBe(true);
    expect(themeBuy.next.preferences.themeId).toBe('matcha-garden');
    state = themeBuy.next;

    // Cat auto-sets active
    const catBuy = purchaseCat(state, 'boba');
    expect(catBuy.ok).toBe(true);
    expect(catBuy.next.preferences.activeCatId).toBe('boba');
    state = catBuy.next;

    // Accessory auto-equips
    const accBuy = purchaseAccessory(state, 'chef-hat');
    expect(accBuy.ok).toBe(true);
    expect(accBuy.next.preferences.catAccessory).toBe('chef-hat');
    state = accBuy.next;

    // Insufficient balance rejected
    const broke = { ...state, rmBalance: 5 };
    expect(purchaseDecorItem(broke, 'chandelier').ok).toBe(false);
    expect(purchaseTheme(broke, 'starlight-velvet').ok).toBe(false);
    expect(purchaseCat(broke, 'bintang').ok).toBe(false);
    expect(purchaseAccessory(broke, 'star-crown').ok).toBe(false);

    // Happiness clamps at 100
    let petState = cloneBase();
    for (let i = 0; i < 10; i++) {
      petState = recordCatPet(petState, 'mochi');
    }
    expect(petState.catHappiness.mochi).toBe(100);

    // Preferences patch merges cleanly
    const prefState = updateCafePreferences(petState, { ambiance: 'starlight', sfxEnabled: false });
    expect(prefState.preferences.ambiance).toBe('starlight');
    expect(prefState.preferences.sfxEnabled).toBe(false);
    expect(prefState.preferences.musicEnabled).toBe(true);
  });
});
