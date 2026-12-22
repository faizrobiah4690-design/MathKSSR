import type {
  CafeStorageState,
  CafeThemeId,
  CafeThemeSpec,
  CatAccessoryId,
  CatAccessorySpec,
  CatId,
  CatSpec,
  DecorId,
  DecorSpec,
  MenuItemId,
  MenuItemSpec,
} from './types';

export const MENU_ITEMS: MenuItemSpec[] = [
  {
    id: 'kek-pandan',
    station: 'fraction',
    name: { bm: 'Kek Pandan Gula Melaka', en: 'Pandan Gula Melaka Cake' },
    priceSen: 1200,
    color: '#6ec47e',
    accentColor: '#f6d89e',
  },
  {
    id: 'tart-strawberi',
    station: 'fraction',
    name: { bm: 'Tart Strawberi Segar', en: 'Fresh Strawberry Tart' },
    priceSen: 1000,
    color: '#f26d85',
    accentColor: '#fff1e6',
  },
  {
    id: 'teh-boba',
    station: 'measurement',
    name: { bm: 'Teh Susu Boba', en: 'Boba Milk Tea' },
    priceSen: 850,
    color: '#d4a373',
    accentColor: '#4a3228',
  },
  {
    id: 'muffin-beri',
    station: 'measurement',
    name: { bm: 'Muffin Beri Biru', en: 'Blueberry Muffin' },
    priceSen: 700,
    color: '#7c8ce0',
    accentColor: '#f4d3b0',
  },
  {
    id: 'macaron-matcha',
    station: 'array',
    name: { bm: 'Macaron Matcha', en: 'Matcha Macarons' },
    priceSen: 1400,
    color: '#8cc98f',
    accentColor: '#f7f3e3',
  },
  {
    id: 'karipap-emas',
    station: 'array',
    name: { bm: 'Karipap Pusing Emas', en: 'Golden Spiral Curry Puff' },
    priceSen: 900,
    color: '#e6a84f',
    accentColor: '#b56e28',
  },
  {
    id: 'kek-lapis',
    station: 'money',
    name: { bm: 'Kek Lapis Sarawak', en: 'Sarawak Layer Cake' },
    priceSen: 1500,
    color: '#e07a9a',
    accentColor: '#f7d06b',
  },
  {
    id: 'ais-krim-coklat',
    station: 'money',
    name: { bm: 'Ais Krim Coklat', en: 'Chocolate Ice Cream' },
    priceSen: 650,
    color: '#8d5b4c',
    accentColor: '#f7e1c6',
  },
];

export const CAT_SPECS: CatSpec[] = [
  {
    id: 'mochi',
    name: { bm: 'Mochi', en: 'Mochi' },
    breed: { bm: 'Kaliko Gebu', en: 'Calico' },
    flavor: { bm: 'Ceria dan suka menyambut pelanggan.', en: 'Cheerful host who loves greeting guests.' },
    coatColor: '#fff5eb',
    patternColor: '#e8985a',
    bellyColor: '#ffffff',
    earInnerColor: '#f6a8b8',
    eyeColor: '#3d2c2e',
    priceRm: 0,
    requiredMathStars: 0,
    alwaysUnlocked: true,
  },
  {
    id: 'boba',
    name: { bm: 'Boba', en: 'Boba' },
    breed: { bm: 'Tabby Karamel', en: 'Caramel Tabby' },
    flavor: { bm: 'Pakar sukat minuman manis di kaunter.', en: 'Loves measuring sweet drinks at the bar.' },
    coatColor: '#d99a62',
    patternColor: '#8c5530',
    bellyColor: '#fae8d4',
    earInnerColor: '#f2a6a6',
    eyeColor: '#3b2416',
    priceRm: 60,
    requiredMathStars: 3,
  },
  {
    id: 'matcha',
    name: { bm: 'Matcha', en: 'Matcha' },
    breed: { bm: 'Mint Fold', en: 'Mint Fold' },
    flavor: { bm: 'Tenang menyusun dulang macaron cantik.', en: 'Calmly arranges neat trays of macarons.' },
    coatColor: '#a8d5ba',
    patternColor: '#6ca384',
    bellyColor: '#f2fbf5',
    earInnerColor: '#f4b5c4',
    eyeColor: '#264234',
    priceRm: 120,
    requiredMathStars: 6,
  },
  {
    id: 'bintang',
    name: { bm: 'Bintang', en: 'Bintang' },
    breed: { bm: 'Tuxedo Star', en: 'Tuxedo Star' },
    flavor: { bm: 'Kucing malam yang bijak kira baki wang.', en: 'Evening star cat who shines at making change.' },
    coatColor: '#2f3548',
    patternColor: '#1b1f2e',
    bellyColor: '#f8fafc',
    earInnerColor: '#e8a2b4',
    eyeColor: '#ffd166',
    priceRm: 200,
    requiredMathStars: 12,
  },
];

export const CAFE_THEMES: CafeThemeSpec[] = [
  {
    id: 'vanilla-berry',
    name: { bm: 'Vanila Beri', en: 'Vanilla Berry' },
    subtitle: { bm: 'Pastel lembut & hangat', en: 'Soft warm pastels' },
    priceRm: 0,
    wallColor: '#fff5ec',
    floorColor: '#f3d9c6',
    floorAccentColor: '#f9ece0',
    counterColor: '#e8b4a0',
    awningPrimary: '#f28ca6',
    awningSecondary: '#fff6f0',
    trimColor: '#c97c6d',
    accentHex: '#e86f8c',
    alwaysUnlocked: true,
  },
  {
    id: 'matcha-garden',
    name: { bm: 'Taman Matcha', en: 'Matcha Garden' },
    subtitle: { bm: 'Hijau segar ala taman teh', en: 'Fresh tea-garden greens' },
    priceRm: 45,
    wallColor: '#f1f8ef',
    floorColor: '#cfe0c3',
    floorAccentColor: '#e5f0dd',
    counterColor: '#a6c49a',
    awningPrimary: '#6ca376',
    awningSecondary: '#f7fbf4',
    trimColor: '#567a5c',
    accentHex: '#4f915d',
  },
  {
    id: 'batik-moden',
    name: { bm: 'Batik Moden', en: 'Modern Batik' },
    subtitle: { bm: 'Biru nilam & emas tradisi', en: 'Indigo & golden heritage' },
    priceRm: 75,
    wallColor: '#fdf4e7',
    floorColor: '#d9c2a3',
    floorAccentColor: '#ede0cc',
    counterColor: '#3f5a7a',
    awningPrimary: '#c97a3a',
    awningSecondary: '#2d4460',
    trimColor: '#d4a24a',
    accentHex: '#c97a3a',
  },
  {
    id: 'starlight-velvet',
    name: { bm: 'Baldu Bintang', en: 'Starlight Velvet' },
    subtitle: { bm: 'Ungu senja & kilauan emas', en: 'Twilight plum & warm gold' },
    priceRm: 110,
    wallColor: '#3d335c',
    floorColor: '#4c3f6e',
    floorAccentColor: '#5c4d84',
    counterColor: '#6d5488',
    awningPrimary: '#d8a657',
    awningSecondary: '#2e2547',
    trimColor: '#f0c97a',
    accentHex: '#e6b85c',
  },
];

export const DECOR_ITEMS: DecorSpec[] = [
  {
    id: 'cat-tower',
    name: { bm: 'Menara Kucing', en: 'Cat Tower' },
    priceRm: 35,
    category: 'lounge',
    description: {
      bm: 'Tiang panjat empuk untuk kucing berehat.',
      en: 'Cozy climbing post where cats love to nap.',
    },
  },
  {
    id: 'floral-arch',
    name: { bm: 'Gerbang Bunga', en: 'Floral Arch' },
    priceRm: 40,
    category: 'wall',
    description: {
      bm: 'Hiasan bunga pastel yang menyambut tetamu.',
      en: 'Pastel floral archway welcoming every guest.',
    },
  },
  {
    id: 'neon-sign',
    name: { bm: 'Papan Neon Kafe', en: 'Cafe Neon Sign' },
    priceRm: 50,
    category: 'lighting',
    description: {
      bm: 'Lampu dinding comel berbentuk kucing.',
      en: 'Glowing cat-eared wall sign for cozy vibes.',
    },
  },
  {
    id: 'fairy-lights',
    name: { bm: 'Lampu Dongeng', en: 'Fairy Lights' },
    priceRm: 30,
    category: 'lighting',
    description: {
      bm: 'Untaian cahaya hangat merentangi siling.',
      en: 'Warm twinkling string lights across the ceiling.',
    },
  },
  {
    id: 'mini-fountain',
    name: { bm: 'Air Pancut Mini', en: 'Mini Fountain' },
    priceRm: 65,
    category: 'display',
    description: {
      bm: 'Bunyi air tenang di sudut taman kafe.',
      en: 'Gentle water feature in the cafe corner.',
    },
  },
  {
    id: 'bookshelf',
    name: { bm: 'Rak Buku Resepi', en: 'Recipe Bookshelf' },
    priceRm: 45,
    category: 'wall',
    description: {
      bm: 'Koleksi buku pastri dan cerita kucing.',
      en: 'Shelf filled with pastry recipes and cat tales.',
    },
  },
  {
    id: 'pastry-cart',
    name: { bm: 'Troli Pastri', en: 'Pastry Cart' },
    priceRm: 70,
    category: 'display',
    description: {
      bm: 'Troli pameran kek lapis dan tart segar.',
      en: 'Display cart for fresh layer cakes and tarts.',
    },
  },
  {
    id: 'chandelier',
    name: { bm: 'Lampu Candelier', en: 'Chandelier' },
    priceRm: 90,
    category: 'lighting',
    description: {
      bm: 'Lampu kristal keemasan yang bersinar.',
      en: 'Sparkling golden chandelier centerpiece.',
    },
  },
];

export const CAT_ACCESSORIES: CatAccessorySpec[] = [
  {
    id: 'none',
    name: { bm: 'Tiada Aksesori', en: 'No Accessory' },
    priceRm: 0,
    alwaysUnlocked: true,
  },
  {
    id: 'chef-hat',
    name: { bm: 'Topi Cef', en: 'Chef Hat' },
    priceRm: 25,
  },
  {
    id: 'rose-ribbon',
    name: { bm: 'Reben Mawar', en: 'Rose Ribbon' },
    priceRm: 30,
  },
  {
    id: 'star-crown',
    name: { bm: 'Mahkota Bintang', en: 'Star Crown' },
    priceRm: 60,
  },
  {
    id: 'glasses',
    name: { bm: 'Cermin Mata Bulat', en: 'Round Glasses' },
    priceRm: 35,
  },
];

export function getCatSpec(id: CatId): CatSpec {
  return CAT_SPECS.find((cat) => cat.id === id) ?? CAT_SPECS[0];
}

export function getCafeTheme(id: CafeThemeId): CafeThemeSpec {
  return CAFE_THEMES.find((theme) => theme.id === id) ?? CAFE_THEMES[0];
}

export function getDecorSpec(id: DecorId): DecorSpec {
  return DECOR_ITEMS.find((item) => item.id === id) ?? DECOR_ITEMS[0];
}

export function getAccessorySpec(id: CatAccessoryId): CatAccessorySpec {
  return CAT_ACCESSORIES.find((acc) => acc.id === id) ?? CAT_ACCESSORIES[0];
}

export function getMenuItem(id: MenuItemId): MenuItemSpec {
  return MENU_ITEMS.find((item) => item.id === id) ?? MENU_ITEMS[0];
}

export function isCatUnlocked(
  catId: CatId,
  storage: CafeStorageState,
  mathTotalStars: number,
  unlockAllMode: boolean
): boolean {
  if (unlockAllMode) return true;
  const spec = getCatSpec(catId);
  if (spec.alwaysUnlocked) return true;
  if (storage.unlockedCats.includes(catId)) return true;
  return spec.requiredMathStars > 0 && mathTotalStars >= spec.requiredMathStars;
}
