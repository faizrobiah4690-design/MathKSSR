import { MENU_ITEMS, getMenuItem } from './catalog';
import type {
  ArcadeDifficulty,
  CafeMode,
  CafeOrder,
  CustomerSpec,
  MenuItemSpec,
  OrderCheckResult,
  StationKind,
} from './types';

const STATION_CYCLE: StationKind[] = ['fraction', 'measurement', 'array', 'money'];

const CUSTOMERS: Omit<CustomerSpec, 'mood'>[] = [
  { id: 'aina', name: 'Aina', shirtColor: '#f28ca6', hairColor: '#2d2326', skinTone: '#e8b997' },
  { id: 'hakim', name: 'Hakim', shirtColor: '#6ca0dc', hairColor: '#1f1b1a', skinTone: '#d49d74' },
  { id: 'mei-ling', name: 'Mei Ling', shirtColor: '#88c9a1', hairColor: '#231f20', skinTone: '#f2d0b6' },
  { id: 'arif', name: 'Arif', shirtColor: '#f2b866', hairColor: '#262120', skinTone: '#c98e63' },
  { id: 'zara', name: 'Zara', shirtColor: '#b392dc', hairColor: '#2d1e26', skinTone: '#e3b28e' },
  { id: 'priya', name: 'Priya', shirtColor: '#e8836b', hairColor: '#1b1817', skinTone: '#b87c56' },
  { id: 'danial', name: 'Danial', shirtColor: '#58b4ae', hairColor: '#22201f', skinTone: '#d9a37b' },
  { id: 'hana', name: 'Hana', shirtColor: '#f4a28c', hairColor: '#362724', skinTone: '#f0c8ab' },
];

interface FractionTemplate {
  numerator: number;
  denominator: number;
  displaySlices: number;
}

const FRACTION_TEMPLATES: Record<ArcadeDifficulty, FractionTemplate[]> = {
  easy: [
    { numerator: 1, denominator: 2, displaySlices: 2 },
    { numerator: 1, denominator: 4, displaySlices: 4 },
    { numerator: 3, denominator: 4, displaySlices: 4 },
    { numerator: 2, denominator: 3, displaySlices: 3 },
  ],
  medium: [
    { numerator: 1, denominator: 2, displaySlices: 4 },
    { numerator: 1, denominator: 2, displaySlices: 6 },
    { numerator: 3, denominator: 4, displaySlices: 8 },
    { numerator: 2, denominator: 3, displaySlices: 6 },
    { numerator: 3, denominator: 5, displaySlices: 5 },
  ],
  hard: [
    { numerator: 3, denominator: 4, displaySlices: 8 },
    { numerator: 2, denominator: 3, displaySlices: 12 },
    { numerator: 5, denominator: 6, displaySlices: 12 },
    { numerator: 1, denominator: 4, displaySlices: 12 },
    { numerator: 3, denominator: 4, displaySlices: 12 },
  ],
};

interface MeasurementTemplate {
  unit: 'ml' | 'g';
  targetAmount: number;
  displayTargetLabel: string;
  scoops: number[];
  maxAmount: number;
  itemId: 'teh-boba' | 'muffin-beri';
}

const MEASUREMENT_TEMPLATES: Record<ArcadeDifficulty, MeasurementTemplate[]> = {
  easy: [
    { unit: 'ml', targetAmount: 200, displayTargetLabel: '200 ml', scoops: [100, 200, 500], maxAmount: 600, itemId: 'teh-boba' },
    { unit: 'ml', targetAmount: 300, displayTargetLabel: '300 ml', scoops: [100, 200, 500], maxAmount: 600, itemId: 'teh-boba' },
    { unit: 'ml', targetAmount: 500, displayTargetLabel: '500 ml', scoops: [100, 200, 500], maxAmount: 600, itemId: 'teh-boba' },
    { unit: 'g', targetAmount: 100, displayTargetLabel: '100 g', scoops: [100, 200, 500], maxAmount: 600, itemId: 'muffin-beri' },
    { unit: 'g', targetAmount: 300, displayTargetLabel: '300 g', scoops: [100, 200, 500], maxAmount: 600, itemId: 'muffin-beri' },
    { unit: 'g', targetAmount: 500, displayTargetLabel: '500 g', scoops: [100, 200, 500], maxAmount: 600, itemId: 'muffin-beri' },
  ],
  medium: [
    { unit: 'ml', targetAmount: 250, displayTargetLabel: '250 ml', scoops: [50, 100, 250], maxAmount: 1000, itemId: 'teh-boba' },
    { unit: 'ml', targetAmount: 350, displayTargetLabel: '350 ml', scoops: [50, 100, 250], maxAmount: 1000, itemId: 'teh-boba' },
    { unit: 'ml', targetAmount: 650, displayTargetLabel: '650 ml', scoops: [50, 100, 250], maxAmount: 1000, itemId: 'teh-boba' },
    { unit: 'g', targetAmount: 750, displayTargetLabel: '750 g', scoops: [50, 100, 250], maxAmount: 1000, itemId: 'muffin-beri' },
    { unit: 'g', targetAmount: 850, displayTargetLabel: '850 g', scoops: [50, 100, 250], maxAmount: 1000, itemId: 'muffin-beri' },
  ],
  hard: [
    { unit: 'g', targetAmount: 1250, displayTargetLabel: '1.25 kg', scoops: [50, 100, 250, 500], maxAmount: 2000, itemId: 'muffin-beri' },
    { unit: 'ml', targetAmount: 1500, displayTargetLabel: '1.5 L', scoops: [50, 100, 250, 500], maxAmount: 2000, itemId: 'teh-boba' },
    { unit: 'g', targetAmount: 750, displayTargetLabel: '0.75 kg', scoops: [50, 100, 250, 500], maxAmount: 2000, itemId: 'muffin-beri' },
    { unit: 'ml', targetAmount: 1750, displayTargetLabel: '1.75 L', scoops: [50, 100, 250, 500], maxAmount: 2000, itemId: 'teh-boba' },
    { unit: 'g', targetAmount: 850, displayTargetLabel: '0.85 kg', scoops: [50, 100, 250, 500], maxAmount: 2000, itemId: 'muffin-beri' },
  ],
};

interface ArrayTemplate {
  rows: number;
  cols: number;
  maxRows: number;
  maxCols: number;
}

const ARRAY_TEMPLATES: Record<ArcadeDifficulty, ArrayTemplate[]> = {
  easy: [
    { rows: 2, cols: 2, maxRows: 6, maxCols: 6 },
    { rows: 2, cols: 3, maxRows: 6, maxCols: 6 },
    { rows: 2, cols: 4, maxRows: 6, maxCols: 6 },
    { rows: 2, cols: 5, maxRows: 6, maxCols: 6 },
    { rows: 3, cols: 2, maxRows: 6, maxCols: 6 },
    { rows: 3, cols: 3, maxRows: 6, maxCols: 6 },
    { rows: 3, cols: 4, maxRows: 6, maxCols: 6 },
    { rows: 3, cols: 5, maxRows: 6, maxCols: 6 },
  ],
  medium: [
    { rows: 3, cols: 6, maxRows: 8, maxCols: 8 },
    { rows: 4, cols: 5, maxRows: 8, maxCols: 8 },
    { rows: 4, cols: 7, maxRows: 8, maxCols: 8 },
    { rows: 5, cols: 6, maxRows: 8, maxCols: 8 },
    { rows: 4, cols: 8, maxRows: 8, maxCols: 8 },
    { rows: 6, cols: 5, maxRows: 8, maxCols: 8 },
    { rows: 5, cols: 7, maxRows: 8, maxCols: 8 },
    { rows: 3, cols: 8, maxRows: 8, maxCols: 8 },
  ],
  hard: [
    { rows: 6, cols: 7, maxRows: 9, maxCols: 9 },
    { rows: 7, cols: 8, maxRows: 9, maxCols: 9 },
    { rows: 8, cols: 9, maxRows: 9, maxCols: 9 },
    { rows: 6, cols: 8, maxRows: 9, maxCols: 9 },
    { rows: 6, cols: 9, maxRows: 9, maxCols: 9 },
    { rows: 7, cols: 7, maxRows: 9, maxCols: 9 },
    { rows: 8, cols: 8, maxRows: 9, maxCols: 9 },
    { rows: 7, cols: 9, maxRows: 9, maxCols: 9 },
  ],
};

interface MoneyTemplate {
  itemPriceSen: number;
  paidSen: number;
  denominationsSen: number[];
}

const MONEY_TEMPLATES: Record<ArcadeDifficulty, MoneyTemplate[]> = {
  easy: [
    { itemPriceSen: 600, paidSen: 1000, denominationsSen: [1000, 500, 100] },
    { itemPriceSen: 800, paidSen: 1000, denominationsSen: [1000, 500, 100] },
    { itemPriceSen: 700, paidSen: 1000, denominationsSen: [1000, 500, 100] },
    { itemPriceSen: 1200, paidSen: 2000, denominationsSen: [1000, 500, 100] },
    { itemPriceSen: 1500, paidSen: 2000, denominationsSen: [1000, 500, 100] },
    { itemPriceSen: 1100, paidSen: 2000, denominationsSen: [1000, 500, 100] },
  ],
  medium: [
    { itemPriceSen: 650, paidSen: 1000, denominationsSen: [1000, 500, 100, 50, 20, 10] },
    { itemPriceSen: 720, paidSen: 1000, denominationsSen: [1000, 500, 100, 50, 20, 10] },
    { itemPriceSen: 1350, paidSen: 2000, denominationsSen: [1000, 500, 100, 50, 20, 10] },
    { itemPriceSen: 1480, paidSen: 2000, denominationsSen: [1000, 500, 100, 50, 20, 10] },
    { itemPriceSen: 830, paidSen: 1000, denominationsSen: [1000, 500, 100, 50, 20, 10] },
    { itemPriceSen: 1260, paidSen: 2000, denominationsSen: [1000, 500, 100, 50, 20, 10] },
  ],
  hard: [
    { itemPriceSen: 1340, paidSen: 2000, denominationsSen: [5000, 2000, 1000, 500, 100, 50, 20, 10] },
    { itemPriceSen: 3270, paidSen: 5000, denominationsSen: [5000, 2000, 1000, 500, 100, 50, 20, 10] },
    { itemPriceSen: 2480, paidSen: 5000, denominationsSen: [5000, 2000, 1000, 500, 100, 50, 20, 10] },
    { itemPriceSen: 1190, paidSen: 2000, denominationsSen: [5000, 2000, 1000, 500, 100, 50, 20, 10] },
    { itemPriceSen: 3650, paidSen: 5000, denominationsSen: [5000, 2000, 1000, 500, 100, 50, 20, 10] },
    { itemPriceSen: 1430, paidSen: 2000, denominationsSen: [5000, 2000, 1000, 500, 100, 50, 20, 10] },
  ],
};

const REWARD_BY_DIFFICULTY: Record<ArcadeDifficulty, number> = {
  easy: 12,
  medium: 18,
  hard: 25,
};

function createRng(seed: number): () => number {
  let state = (Math.floor(seed) >>> 0) || 1;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(items: T[], rng: () => number): T {
  return items[Math.floor(rng() * items.length) % items.length];
}

function stationItems(station: StationKind): MenuItemSpec[] {
  return MENU_ITEMS.filter((item) => item.station === station);
}

function buildSuccessResult(
  order: CafeOrder,
  combo: number,
  catBonusTip: number
): OrderCheckResult {
  const safeCombo = Math.max(0, Math.floor(combo));
  const nextCombo = safeCombo + 1;
  const comboTip = Math.min(8, Math.floor((nextCombo - 1) / 2) * 2);
  const tipRm = Math.max(0, Math.round(comboTip + Math.max(0, catBonusTip)));
  const earnedRm = Math.max(0, order.rewardRm);

  return {
    correct: true,
    earnedRm,
    tipRm,
    combo: nextCombo,
    feedback: {
      bm:
        nextCombo >= 3
          ? `Hebat! Kombo ×${nextCombo}! ${order.customer.name} sangat gembira!`
          : `Tepat sekali! ${order.customer.name} suka pesanan ini!`,
      en:
        nextCombo >= 3
          ? `Amazing! Combo ×${nextCombo}! ${order.customer.name} is thrilled!`
          : `Spot on! ${order.customer.name} loves this order!`,
    },
  };
}

function buildMismatchResult(): OrderCheckResult {
  return {
    correct: false,
    earnedRm: 0,
    tipRm: 0,
    combo: 0,
    feedback: {
      bm: 'Cuba lagi pada stesen pesanan yang betul ya.',
      en: 'Please try again on the matching order station.',
    },
  };
}

export function formatRm(sen: number): string {
  const sign = sen < 0 ? '-' : '';
  const absSen = Math.round(Math.abs(sen));
  const ringgit = Math.floor(absSen / 100);
  const cents = absSen % 100;
  return `${sign}RM ${ringgit}.${String(cents).padStart(2, '0')}`;
}

export function generateCafeOrder(
  difficulty: ArcadeDifficulty,
  seed: number,
  preferredStation?: StationKind
): CafeOrder {
  const safeSeed = Math.floor(seed);
  const rng = createRng(safeSeed * 2654435761 + difficulty.length * 97);
  const station =
    preferredStation ?? STATION_CYCLE[((safeSeed % STATION_CYCLE.length) + STATION_CYCLE.length) % STATION_CYCLE.length];
  const baseCustomer = CUSTOMERS[((safeSeed % CUSTOMERS.length) + CUSTOMERS.length) % CUSTOMERS.length];
  const customer: CustomerSpec = { ...baseCustomer, mood: 'waiting' };
  const rewardRm = REWARD_BY_DIFFICULTY[difficulty];
  const id = `order-${station}-${difficulty}-${safeSeed}`;

  if (station === 'fraction') {
    const item = pick(stationItems('fraction'), rng);
    const tpl = pick(FRACTION_TEMPLATES[difficulty], rng);
    const label = `${tpl.numerator}/${tpl.denominator}`;
    return {
      id,
      station,
      customer,
      itemId: item.id,
      rewardRm,
      difficulty,
      prompt: {
        bm: `${customer.name} mahu ${label} daripada ${item.name.bm}. Potong mengikut bahagian sama besar.`,
        en: `${customer.name} would like ${label} of a ${item.name.en}. Select equal slices.`,
      },
      hint: {
        bm:
          tpl.displaySlices === tpl.denominator
            ? `Pilih ${tpl.numerator} daripada ${tpl.displaySlices} keping sama besar.`
            : `Tukarkan ${label} kepada pecahan setara dengan penyebut ${tpl.displaySlices}.`,
        en:
          tpl.displaySlices === tpl.denominator
            ? `Pick ${tpl.numerator} out of ${tpl.displaySlices} equal slices.`
            : `Convert ${label} into an equivalent fraction out of ${tpl.displaySlices} slices.`,
      },
      fraction: {
        numerator: tpl.numerator,
        denominator: tpl.denominator,
        displaySlices: tpl.displaySlices,
        targetFractionLabel: label,
        pastryName: item.name,
        flavorColor: item.color,
        frostingColor: item.accentColor,
      },
    };
  }

  if (station === 'measurement') {
    const tpl = pick(MEASUREMENT_TEMPLATES[difficulty], rng);
    const item = getMenuItem(tpl.itemId);
    const isDecimal = tpl.displayTargetLabel.includes('kg') || tpl.displayTargetLabel.includes('L');
    return {
      id,
      station,
      customer,
      itemId: item.id,
      rewardRm,
      difficulty,
      prompt: {
        bm: `${customer.name} perlukan tepat ${tpl.displayTargetLabel} untuk ${item.name.bm}.`,
        en: `${customer.name} needs exactly ${tpl.displayTargetLabel} for ${item.name.en}.`,
      },
      hint: {
        bm: isDecimal
          ? `Ingat: 1 ${tpl.unit === 'g' ? 'kg = 1000 g' : 'L = 1000 ml'}. Sukat tepat dalam ${tpl.unit}.`
          : `Tambah cedok hingga jumlah tepat ${tpl.targetAmount} ${tpl.unit}.`,
        en: isDecimal
          ? `Remember: 1 ${tpl.unit === 'g' ? 'kg = 1000 g' : 'L = 1000 ml'}. Measure accurately in ${tpl.unit}.`
          : `Add scoops until the total reaches ${tpl.targetAmount} ${tpl.unit}.`,
      },
      measurement: {
        unit: tpl.unit,
        targetAmount: tpl.targetAmount,
        displayTargetLabel: tpl.displayTargetLabel,
        scoops: [...tpl.scoops],
        maxAmount: tpl.maxAmount,
        liquidColor: item.color,
        vesselKind: tpl.unit === 'ml' ? 'boba' : 'bowl',
      },
    };
  }

  if (station === 'array') {
    const item = pick(stationItems('array'), rng);
    const tpl = pick(ARRAY_TEMPLATES[difficulty], rng);
    const total = tpl.rows * tpl.cols;
    return {
      id,
      station,
      customer,
      itemId: item.id,
      rewardRm,
      difficulty,
      prompt: {
        bm: `Susun tepat ${total} biji ${item.name.bm} di atas dulang berbentuk segi empat.`,
        en: `Arrange exactly ${total} ${item.name.en} in a neat rectangular tray.`,
      },
      hint: {
        bm: `Pilih bilangan baris × lajur supaya jumlahnya tepat ${total}.`,
        en: `Pick rows × columns so the total equals ${total}.`,
      },
      array: {
        targetRows: tpl.rows,
        targetCols: tpl.cols,
        targetTotal: total,
        maxRows: tpl.maxRows,
        maxCols: tpl.maxCols,
        treatName: item.name,
        treatColor: item.color,
        treatAccent: item.accentColor,
      },
    };
  }

  // money station
  const item = pick(stationItems('money'), rng);
  const tpl = pick(MONEY_TEMPLATES[difficulty], rng);
  const expectedChangeSen = tpl.paidSen - tpl.itemPriceSen;
  return {
    id,
    station: 'money',
    customer,
    itemId: item.id,
    rewardRm,
    difficulty,
    prompt: {
      bm: `${customer.name} bayar ${formatRm(tpl.paidSen)} untuk ${item.name.bm} (${formatRm(tpl.itemPriceSen)}). Pulangkan baki tepat.`,
      en: `${customer.name} paid ${formatRm(tpl.paidSen)} for ${item.name.en} (${formatRm(tpl.itemPriceSen)}). Give the exact change.`,
    },
    hint: {
      bm: `Kira baki: ${formatRm(tpl.paidSen)} − ${formatRm(tpl.itemPriceSen)}.`,
      en: `Subtract: ${formatRm(tpl.paidSen)} − ${formatRm(tpl.itemPriceSen)}.`,
    },
    money: {
      itemPriceSen: tpl.itemPriceSen,
      paidSen: tpl.paidSen,
      expectedChangeSen,
      denominationsSen: [...tpl.denominationsSen].sort((a, b) => b - a),
      receiptLabel: item.name,
    },
  };
}

export function evaluateFractionAnswer(
  order: CafeOrder,
  selectedSlices: number,
  combo = 0,
  catBonusTip = 0
): OrderCheckResult {
  const frac = order.fraction;
  if (!frac) return buildMismatchResult();

  const chosen = Math.round(selectedSlices);
  const isCorrect =
    chosen >= 0 &&
    chosen <= frac.displaySlices &&
    chosen * frac.denominator === frac.numerator * frac.displaySlices;

  if (isCorrect) {
    return buildSuccessResult(order, combo, catBonusTip);
  }

  const targetSlices = (frac.numerator * frac.displaySlices) / frac.denominator;
  const diff = Math.abs(targetSlices - chosen);
  const needMore = chosen < targetSlices;

  return {
    correct: false,
    earnedRm: 0,
    tipRm: 0,
    combo: 0,
    feedback: {
      bm: `Hampir tepat! Kek belum sama dengan ${frac.targetFractionLabel}. Cuba lagi ya!`,
      en: `Almost there! That isn't quite ${frac.targetFractionLabel}. Give it another try!`,
    },
    hint: {
      bm: needMore
        ? `Bantuan visual: tambah ${diff} keping lagi daripada ${frac.displaySlices} bahagian sama besar.`
        : `Bantuan visual: kurangkan ${diff} keping daripada ${frac.displaySlices} bahagian sama besar.`,
      en: needMore
        ? `Hint: add ${diff} more slice${diff === 1 ? '' : 's'} out of ${frac.displaySlices} equal slices.`
        : `Hint: remove ${diff} slice${diff === 1 ? '' : 's'} out of ${frac.displaySlices} equal slices.`,
    },
  };
}

export function evaluateMeasurementAnswer(
  order: CafeOrder,
  totalMeasured: number,
  combo = 0,
  catBonusTip = 0
): OrderCheckResult {
  const meas = order.measurement;
  if (!meas) return buildMismatchResult();

  const measured = Math.round(totalMeasured);
  if (measured === meas.targetAmount) {
    return buildSuccessResult(order, combo, catBonusTip);
  }

  const diff = Math.abs(meas.targetAmount - measured);
  const needMore = measured < meas.targetAmount;

  return {
    correct: false,
    earnedRm: 0,
    tipRm: 0,
    combo: 0,
    feedback: {
      bm: `Belum tepat lagi — sekarang ${measured} ${meas.unit}. Cuba laraskan sukatan!`,
      en: `Not quite yet — you have ${measured} ${meas.unit}. Adjust your measure and try again!`,
    },
    hint: {
      bm: needMore
        ? `Tambah lagi ${diff} ${meas.unit} untuk capai ${meas.displayTargetLabel}.`
        : `Terlebih ${diff} ${meas.unit}. Set semula dan sukat ${meas.targetAmount} ${meas.unit}.`,
      en: needMore
        ? `Add ${diff} ${meas.unit} more to reach ${meas.displayTargetLabel}.`
        : `You are ${diff} ${meas.unit} over. Reset and measure ${meas.targetAmount} ${meas.unit}.`,
    },
  };
}

export function evaluateArrayAnswer(
  order: CafeOrder,
  rows: number,
  cols: number,
  combo = 0,
  catBonusTip = 0
): OrderCheckResult {
  const arr = order.array;
  if (!arr) return buildMismatchResult();

  const r = Math.round(rows);
  const c = Math.round(cols);
  const validGrid = r > 0 && c > 0 && Number.isFinite(r) && Number.isFinite(c);
  const total = validGrid ? r * c : 0;

  if (validGrid && total === arr.targetTotal) {
    return buildSuccessResult(order, combo, catBonusTip);
  }

  const diff = Math.abs(arr.targetTotal - total);
  const needMore = total < arr.targetTotal;

  return {
    correct: false,
    earnedRm: 0,
    tipRm: 0,
    combo: 0,
    feedback: {
      bm: `Dulang sekarang ada ${r} × ${c} = ${total}. Cuba susun semula!`,
      en: `Your tray currently has ${r} × ${c} = ${total}. Try rearranging!`,
    },
    hint: {
      bm: needMore
        ? `Perlukan ${diff} lagi untuk cukupkan ${arr.targetTotal} biji.`
        : `Terlebih ${diff} biji. Sasaran kita tepat ${arr.targetTotal}.`,
      en: needMore
        ? `You need ${diff} more to reach ${arr.targetTotal}.`
        : `That's ${diff} too many. Aim for exactly ${arr.targetTotal}.`,
    },
  };
}

export function evaluateMoneyAnswer(
  order: CafeOrder,
  givenChangeSen: number,
  combo = 0,
  catBonusTip = 0
): OrderCheckResult {
  const money = order.money;
  if (!money) return buildMismatchResult();

  const given = Math.round(givenChangeSen);
  if (given === money.expectedChangeSen) {
    return buildSuccessResult(order, combo, catBonusTip);
  }

  const diffSen = Math.abs(money.expectedChangeSen - given);
  const needMore = given < money.expectedChangeSen;

  return {
    correct: false,
    earnedRm: 0,
    tipRm: 0,
    combo: 0,
    feedback: {
      bm: `Baki yang diberi ialah ${formatRm(given)}. Mari kira semula bersama!`,
      en: `You handed back ${formatRm(given)}. Let's recount together!`,
    },
    hint: {
      bm: needMore
        ? `Tambah lagi ${formatRm(diffSen)} supaya cukup ${formatRm(money.paidSen)} − ${formatRm(money.itemPriceSen)}.`
        : `Kurangkan ${formatRm(diffSen)} supaya baki tepat ${formatRm(money.paidSen)} − ${formatRm(money.itemPriceSen)}.`,
      en: needMore
        ? `Add ${formatRm(diffSen)} more for ${formatRm(money.paidSen)} − ${formatRm(money.itemPriceSen)}.`
        : `Remove ${formatRm(diffSen)} so the change matches ${formatRm(money.paidSen)} − ${formatRm(money.itemPriceSen)}.`,
    },
  };
}

export function computeCafeStars(
  ordersServed: number,
  accuracy: number,
  rushScore: number,
  mode: CafeMode
): 1 | 2 | 3 {
  const clampedAcc = Math.max(0, Math.min(1, accuracy));
  if (mode === 'rush') {
    if ((rushScore >= 250 || ordersServed >= 8) && clampedAcc >= 0.85) return 3;
    if ((rushScore >= 120 || ordersServed >= 4) && clampedAcc >= 0.6) return 2;
    return 1;
  }
  if (ordersServed >= 6 && clampedAcc >= 0.85) return 3;
  if (ordersServed >= 3 && clampedAcc >= 0.6) return 2;
  return 1;
}

export function computeCafeArcadeScore(
  ordersServed: number,
  bestCombo: number,
  rushScore: number,
  mode: CafeMode
): number {
  const safeOrders = Math.max(0, Math.floor(ordersServed));
  const safeCombo = Math.max(0, Math.floor(bestCombo));
  const safeRush = Math.max(0, Math.floor(rushScore));
  const base = safeOrders * 25 + safeCombo * 15;
  return mode === 'rush' ? base + safeRush : base + Math.round(safeRush * 0.5);
}
