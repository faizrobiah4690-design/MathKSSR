import type { ArcadeGameMeta, AvatarId, BilingualText } from '../types/math';

export interface AvatarMeta {
  id: AvatarId;
  name: BilingualText;
  flavor: BilingualText;
}

export const AVATAR_LIST: AvatarMeta[] = [
  {
    id: 'kira-bot',
    name: { bm: 'Kira-Bot', en: 'Kira-Bot' },
    flavor: { bm: 'Sahabat pintar Matematik', en: 'Smart math buddy' },
  },
  {
    id: 'kancil',
    name: { bm: 'Sang Kancil', en: 'Kancil' },
    flavor: { bm: 'Cerdik dan pantas berfikir', en: 'Clever and quick thinker' },
  },
  {
    id: 'harimau',
    name: { bm: 'Harimau', en: 'Malayan Tiger' },
    flavor: { bm: 'Berani hadapi cabaran Boss', en: 'Brave against Boss rounds' },
  },
  {
    id: 'enggang',
    name: { bm: 'Enggang', en: 'Hornbill' },
    flavor: { bm: 'Tampak pola dari jauh', en: 'Spots patterns from afar' },
  },
  {
    id: 'penyu',
    name: { bm: 'Penyu', en: 'Sea Turtle' },
    flavor: { bm: 'Tenang dan teliti mengira', en: 'Calm and steady counter' },
  },
  {
    id: 'angkasawan',
    name: { bm: 'Angkasawan', en: 'Astronaut' },
    flavor: { bm: 'Peneroka nombor angkasa', en: 'Explorer of number space' },
  },
];

export const ARCADE_GAMES: ArcadeGameMeta[] = [
  {
    id: 'kira-epal',
    ageBand: 'preschool',
    ageRange: { bm: '3-6 tahun', en: '3-6 years' },
    title: { bm: 'Kira Epal & Bakul', en: 'Apple Orchard Counter' },
    subtitle: {
      bm: 'Terokai Dusun Ajaib! Petik epal biasa & epal emas untuk penuhi Pesanan Raja Dusun.',
      en: "Explore the Magic Orchard! Pick regular & golden apples to fill the Orchard King's Order.",
    },
    skillFocus: { bm: 'Dusun Ajaib: Membilang, Himpunan & Langkau', en: 'Magic Orchard: Counting, Grouping & Skip-Count' },
    inspirationNote: {
      bm: 'Diinspirasikan daripada aktiviti mengira konkrit prasekolah dan Bingkai-10.',
      en: 'Inspired by hands-on preschool orchard counting and Ten-Frames.',
    },
    xpBase: 45,
    linkedLabId: 'place-value',
    skillIds: ['counting_100'],
    targetYears: [1],
  },
  {
    id: 'bayangan-corak',
    ageBand: 'preschool',
    ageRange: { bm: '3-7 tahun', en: '3-7 years' },
    title: { bm: 'Teka Bayangan & Corak', en: 'Shadow & Pattern Lab' },
    subtitle: {
      bm: 'Di Balai Cerap Magis, padankan bayangan dan pecahkan Kunci Kristal dengan pola bentuk serta nombor.',
      en: 'Inside the Magic Observatory, match shadows and unlock the Crystal Vault with shape and number patterns.',
    },
    skillFocus: { bm: 'Balai Cerap Magis: Geometri & Kunci Pola', en: 'Magic Observatory: Geometry & Pattern Locks' },
    inspirationNote: {
      bm: 'Melatih kemahiran diskriminasi visual awal dan urutan corak asas KSSR.',
      en: 'Builds early visual discrimination and foundational KSSR sequence skills.',
    },
    xpBase: 45,
    linkedLabId: 'geometry',
    skillIds: ['shapes_angles_perimeter'],
    targetYears: [1, 2],
  },
  {
    id: 'memori-math',
    ageBand: 'preschool',
    ageRange: { bm: '4-12 tahun', en: '4-12 years' },
    title: { bm: 'Memori Pasangan Matematik', en: 'Math Memory Match' },
    subtitle: {
      bm: 'Masuki Bilik Khazanah dan buka Peti Khazanah dengan memadankan pecahan, perpuluhan, peratus serta luas.',
      en: 'Enter the Treasure Vault and unlock chests by pairing fractions, decimals, percents, and area facts.',
    },
    skillFocus: { bm: 'Bilik Khazanah: Ingatan & Nilai Setara', en: 'Treasure Vault: Memory & Equivalence' },
    inspirationNote: {
      bm: 'Permainan kad klasik diberi nafas baharu dengan visual pecahan dan dot.',
      en: 'Classic card matching refreshed with dot arrays and visual fractions.',
    },
    xpBase: 55,
    linkedLabId: 'fractions',
    skillIds: ['fractions_basic', 'fractions_equiv_mixed', 'add_sub_20'],
    targetYears: [1, 2, 3, 4],
  },
  {
    id: 'labirin-nombor',
    ageBand: 'tahap1',
    ageRange: { bm: '5-12 tahun', en: '5-12 years' },
    title: { bm: 'Labirin Lompat Nombor', en: 'Number Path Maze' },
    subtitle: {
      bm: 'Pengembaraan Kuil Purba! Kumpul permata bonus dan elak perangkap sambil mengikut gandaan, perdana & kuasa dua.',
      en: 'Ancient Temple adventure! Gather bonus gems and dodge traps following multiples, primes, and squares.',
    },
    skillFocus: { bm: 'Kuil Purba: Gandaan, Perdana & Kuasa Dua', en: 'Ancient Temple: Multiples, Primes & Squares' },
    inspirationNote: {
      bm: 'Menggabungkan logik laluan labirin dengan sifir langkau Tahap 1.',
      en: 'Combines maze pathfinding with Stage 1 skip-counting sequences.',
    },
    xpBase: 60,
    linkedLabId: 'place-value',
    skillIds: ['counting_100', 'place_value_tens_ones', 'sifir_2_9'],
    targetYears: [1, 2, 3],
  },
  {
    id: 'congkak',
    ageBand: 'heritage',
    ageRange: { bm: '6-12 tahun', en: '6-12 years' },
    title: { bm: 'Congkak Matematik', en: 'Malaysian Congkak' },
    subtitle: {
      bm: 'Liga Nusantara! Cabar Adik Amin, Tok Penghulu & Pendekar Congkak guna pratonton baki bahagi.',
      en: 'Nusantara League! Challenge Adik Amin, Tok Penghulu & Pendekar Congkak using remainder previews.',
    },
    skillFocus: { bm: 'Liga Nusantara: Bahagi Berbaki & Strategi', en: 'Nusantara League: Remainders & Strategy' },
    inspirationNote: {
      bm: 'Diangkat daripada permainan warisan Malaysia dengan sokongan 2 pemain tempatan.',
      en: 'Rooted in Malaysian heritage play with local 2-player pass-and-play mode.',
    },
    xpBase: 75,
    supportsTwoPlayer: true,
    linkedLabId: 'place-value',
    skillIds: ['counting_100', 'div_remainder', 'add_sub_20'],
    targetYears: [2, 3, 4, 5, 6],
  },
  {
    id: 'batu-seremban',
    ageBand: 'heritage',
    ageRange: { bm: '6-12 tahun', en: '6-12 years' },
    title: { bm: 'Batu Seremban Kira', en: 'Five-Stones Math' },
    subtitle: {
      bm: 'Gelanggang Warisan! Lambung, kutip himpunan batu tepat masa dan raih tangkapan Sempurna untuk mata bonus.',
      en: 'Heritage Court! Toss, group stones in rhythm, and land Perfect catches for bonus points.',
    },
    skillFocus: { bm: 'Gelanggang Warisan: Pasangan Nombor & Ritma', en: 'Heritage Court: Number Bonds & Rhythm' },
    inspirationNote: {
      bm: 'Adaptasi digital permainan Batu Seremban untuk mengasah ketangkasan tambah.',
      en: 'Digital tribute to Batu Seremban designed to sharpen mental grouping.',
    },
    xpBase: 65,
    linkedLabId: 'place-value',
    skillIds: ['add_sub_20', 'add_regrouping'],
    targetYears: [1, 2, 3, 4],
  },
  {
    id: 'sudoku-mini',
    ageBand: 'tahap2',
    ageRange: { bm: '7-12 tahun', en: '7-12 years' },
    title: { bm: 'Sudoku Mini Matematik', en: 'Logic Sudoku 4x4 & 6x6' },
    subtitle: {
      bm: 'Tawan Menara Logik 4×4 & 6×6 bersama Jurulatih Penghapusan baris, lajur dan kotak.',
      en: 'Conquer the 4×4 & 6×6 Logic Tower guided by row, column, and box elimination coaching.',
    },
    skillFocus: { bm: 'Menara Logik: Penghapusan Grid & KBAT', en: 'Logic Tower: Grid Elimination & HOTS' },
    inspirationNote: {
      bm: 'Teka-teki grid 4x4 dan 6x6 mesra murid untuk melatih tumpuan KBAT.',
      en: 'Kid-friendly 4x4 and 6x6 grid puzzles that build HOTS reasoning stamina.',
    },
    xpBase: 80,
    linkedLabId: 'coordinates-ratio',
    skillIds: ['word_problems_kbat', 'coords_ratio_data_prob'],
    targetYears: [3, 4, 5, 6],
  },
  {
    id: 'kilat-sifir',
    ageBand: 'tahap2',
    ageRange: { bm: '7-12 tahun', en: '7-12 years' },
    title: { bm: 'Kilat Sifir & Kira Pantas', en: 'Mental Math Sprint' },
    subtitle: {
      bm: 'Daki Menara Petir 3 gelombang! Guna Mod Santai atau pecutan masa untuk menumpaskan Raja Petir KUDABATAK.',
      en: 'Climb the 3-wave Lightning Tower! Play Calm Mode or timed blitz to defeat the Storm King.',
    },
    skillFocus: { bm: 'Menara Petir: Sifir, KUDABATAK & Peratus', en: 'Lightning Tower: Tables, BODMAS & Percents' },
    inspirationNote: {
      bm: 'Direka untuk mengukuhkan congak pantas menjelang pentaksiran UASA.',
      en: 'Built to sharpen rapid mental arithmetic ahead of UASA assessments.',
    },
    xpBase: 70,
    isTimedOptional: true,
    linkedLabId: 'place-value',
    skillIds: ['sifir_2_9', 'mul_div_multidigit', 'add_regrouping'],
    targetYears: [2, 3, 4, 5, 6],
  },
  {
    id: 'arena-ox',
    ageBand: 'tahap1',
    ageRange: { bm: '6-12 tahun', en: '6-12 years' },
    title: { bm: 'Arena Kuiz OX', en: 'OX Quiz Survival Arena' },
    subtitle: {
      bm: 'Pertarungan Coliseum! Tebas perangkap fakta melawan Kancil Kilat, Harimau Bijak & Juara Naga Logik.',
      en: 'Coliseum Clash! Dodge fact traps against Swift Kancil, Clever Tiger & Champion Logic Dragon.',
    },
    skillFocus: { bm: 'Pertarungan Coliseum: Kesan Silap & Logik', en: 'Coliseum Clash: Error Spotting & Logic' },
    inspirationNote: {
      bm: 'Gaya arena kuiz OX berkumpulan dengan watak avatar dan perisai nyawa.',
      en: 'Playful OX quiz arena featuring your chosen avatar and shield lives.',
    },
    xpBase: 70,
    linkedLabId: 'data-probability',
    skillIds: ['add_sub_20', 'sifir_2_9', 'fractions_basic', 'word_problems_kbat'],
    targetYears: [2, 3, 4, 5, 6],
  },
  {
    id: 'kira-cerdas-phaser',
    ageBand: 'tahap1',
    ageRange: { bm: '7-12 tahun', en: '7-12 years' },
    title: { bm: 'Kira Cerdas: Arena Pintar (2D)', en: 'Kira Cerdas: Smart Arena (2D)' },
    subtitle: {
      bm: 'Permainan 2D interaktif adaptif untuk Tambah, Tolak, Darab Sifir 2–12, Bahagi & Campuran dengan petunjuk visual dan kombo.',
      en: 'Adaptive 2D math arena for Add, Subtract, Multiply (2–12), Divide & Mixed with visual hints and combos.',
    },
    skillFocus: { bm: '5 Operasi Adaptif, Sifir 2–12 & Petunjuk Visual', en: '5 Adaptive Ops, Times Tables 2–12 & Visual Hints' },
    inspirationNote: {
      bm: 'Arena 2D interaktif mesra telefon & papan kekunci nombor Chromebook dengan ulangan pintar soalan lemah.',
      en: 'Interactive 2D arena built for mobile touch & Chromebook numpad with spaced-retry practice.',
    },
    xpBase: 85,
    linkedLabId: 'place-value',
    skillIds: ['add_sub_20', 'add_regrouping', 'sifir_2_9', 'div_remainder'],
    targetYears: [1, 2, 3, 4, 5, 6],
  },
  {
    id: 'super-kira-bros',
    ageBand: 'tahap1',
    ageRange: { bm: '6-12 tahun', en: '6-12 years' },
    title: { bm: 'Super Kira Bros: Lompat Sifir', en: 'Super Kira Bros: Math Jump' },
    subtitle: {
      bm: 'Pengembaraan lompat sifir 2D! Lari, lompat halangan hijau, ketuk bongkah ? dengan bantuan gambar cara kira & tewaskan Bos Raja Angka.',
      en: 'Classic 2D side-scrolling math adventure! Leap pipes, bonk ? blocks with visual math guides & defeat Boss King Number.',
    },
    skillFocus: { bm: 'Tambah, Tolak, Sifir Darab, Bahagi & Bantuan Gambar CPA', en: 'Add, Subtract, Times Tables, Division & CPA Visual Aid' },
    inspirationNote: {
      bm: 'Pengembaraan 2D dengan 4 Dunia (Padang, Gua Sifir, Jambatan Langit & Kubu Bos 1-4), gambar bantuan pemula & ulangan soalan lemah.',
      en: '2D math adventure with 4 Worlds (Meadow, Cavern, Skybridge & Boss Castle 1-4), beginner visual diagrams & weak-question review.',
    },
    xpBase: 90,
    linkedLabId: 'place-value',
    skillIds: ['add_sub_20', 'sifir_2_9', 'div_remainder'],
    targetYears: [1, 2, 3, 4, 5, 6],
  },
  {
    id: 'initial-k-genting',
    ageBand: 'tahap1',
    ageRange: { bm: '6-12 tahun', en: '6-12 years' },
    title: {
      bm: 'INITIAL K: Genting Drift 3D (Hadiah Pelajar)',
      en: 'INITIAL K: Genting Drift 3D (Student Reward)',
    },
    subtitle: {
      bm: 'Hadiah istimewa pelajar MathKSSR! Pandu turun bukit Genting Highlands dalam 3D — pilih mod Lumba Masa, Turbo Sifir, Kejar Polis atau Pemanduan Bebas.',
      en: 'Special reward for MathKSSR students! Drift downhill on Genting Highlands in 3D — race Ranked Time, Turbo Sifir, Hot Pursuit, or Free Drive.',
    },
    skillFocus: {
      bm: 'Sifir 2–12, Tambah/Tolak, Bahagi & Tumpuan Pantas',
      en: 'Times Tables 2–12, Add/Subtract, Division & Reflexes',
    },
    inspirationNote: {
      bm: 'Diinspirasikan daripada jalan berliku Genting Highlands & Karak sebagai ganjaran motivasi untuk murid yang mengumpul bintang KSSR.',
      en: 'Inspired by the winding Genting Highlands & Karak touge as a motivational reward for earning KSSR stars.',
    },
    xpBase: 100,
    linkedLabId: 'measurement',
    skillIds: ['sifir_2_9', 'add_sub_20', 'div_remainder'],
    targetYears: [1, 2, 3, 4, 5, 6],
  },
  {
    id: 'kafe-kucing-kira',
    ageBand: 'tahap1',
    ageRange: { bm: '6-12 tahun', en: '6-12 years' },
    title: {
      bm: 'Kafe Kucing Kira 3D (Hadiah Pelajar)',
      en: "Kira's 3D Cat Café (Student Reward)",
    },
    subtitle: {
      bm: 'Hadiah istimewa pelajar MathKSSR! Urus kafe kucing comel 3D sambil memotong kek pecahan, menyukat boba, menyusun dulang sifir dan mengira baki RM.',
      en: 'Special reward for MathKSSR students! Run a cozy 3D cat café while slicing fraction cakes, measuring boba, packing array trays, and counting RM change.',
    },
    skillFocus: {
      bm: 'Pecahan, Sukatan (mℓ/g), Sifir Darab & Wang RM',
      en: 'Fractions, Measurement (mℓ/g), Multiplication Arrays & RM Money',
    },
    inspirationNote: {
      bm: 'Kafe kek buatan tangan 3D dengan 4 kucing comel, 4 tema hiasan, mod Santai & mod Sibuk 90 saat sebagai ganjaran murid yang lulus ujian KSSR.',
      en: 'Handcrafted 3D patisserie café with 4 adorable cats, 4 decor themes, Cozy & 90s Rush modes as a reward for passing KSSR assessments.',
    },
    xpBase: 100,
    isTimedOptional: true,
    linkedLabId: 'fractions',
    skillIds: ['fractions_basic', 'measurement_units', 'sifir_2_9', 'money_change'],
    targetYears: [1, 2, 3, 4, 5, 6],
  },
];

export function getArcadeGameById(id: string): ArcadeGameMeta | undefined {
  return ARCADE_GAMES.find((game) => game.id === id);
}
