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
      bm: 'Petik dan kira buah epal segar masuk ke dalam bakul mengikut jumlah tepat.',
      en: 'Pick and count fresh apples into baskets to match the target number.',
    },
    skillFocus: { bm: 'Membilang & Padanan Nombor', en: 'Counting & One-to-One Match' },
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
      bm: 'Padankan bayangan bentuk dan lengkapkan corak berulang dengan mata tajam.',
      en: 'Match shape silhouettes and complete repeating patterns with sharp eyes.',
    },
    skillFocus: { bm: 'Geometri & Penaakulan Visual', en: 'Shapes & Visual Patterns' },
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
      bm: 'Balikkan kad untuk memadankan nombor, pecahan, dan operasi yang setara.',
      en: 'Flip cards to pair matching quantities, fractions, and number facts.',
    },
    skillFocus: { bm: 'Ingatan Kerja & Nilai Setara', en: 'Working Memory & Equivalence' },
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
      bm: 'Gerakkan avatar merentasi batu nombor mengikut kiraan langkau ke garisan penamat.',
      en: 'Guide your avatar across stepping stones by skip-counting to the finish.',
    },
    skillFocus: { bm: 'Kiraan Langkau & Turutan', en: 'Skip-Counting & Ordering' },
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
      bm: 'Tabur guli pada papan congkak sambil melatih tambah, bahagi berbaki, dan kiraan langkah tepat.',
      en: 'Sow seeds along a congkak board while practicing addition, remainder thinking, and exact step counts.',
    },
    skillFocus: { bm: 'Tambah, Bahagi Berbaki & Strategi Kiraan', en: 'Addition, Remainders & Counting Strategy' },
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
      bm: 'Bina pasangan nombor hingga 10 dan 20 dengan mengumpul lima batu mengikut jumlah sasaran.',
      en: 'Build number bonds to 10 and 20 by grouping stones to hit each exact target sum.',
    },
    skillFocus: { bm: 'Pasangan Nombor (10/20) & Tambah Congak', en: 'Number Bonds (10/20) & Mental Addition' },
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
      bm: 'Isi petak grid 4×4 dan 6×6 guna penghapusan logik supaya tiada nombor berulang dalam baris atau lajur.',
      en: 'Complete 4×4 and 6×6 grids using logic elimination with zero repeats in any row, column, or box.',
    },
    skillFocus: { bm: 'Penghapusan Logik, Grid Baris-Lajur & KBAT', en: 'Logic Elimination, Grid Reasoning & HOTS' },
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
      bm: 'Latih tambah, tolak, darab dan bahagi secara tenang (tanpa masa) sebagai mod asal, atau pilih pecutan 60 saat.',
      en: 'Practice add, subtract, multiply, and divide in Calm Mode (no timer) by default, with an optional 60s blitz.',
    },
    skillFocus: { bm: 'Kefasihan Sifir & Fakta Asas', en: 'Fact Fluency & Speed Drills' },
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
      bm: 'Semak ayat matematik Betul (O) atau Salah (X) untuk mengesan silap nilai tempat, sifir, dan pecahan.',
      en: 'Judge True (O) or False (X) math statements to catch place-value, times-table, and fraction traps.',
    },
    skillFocus: { bm: 'Pengesanan Silap & Semakan Fakta Matematik', en: 'Error Spotting & Math Fact Verification' },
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
