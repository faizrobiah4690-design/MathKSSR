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
  },
  {
    id: 'congkak',
    ageBand: 'heritage',
    ageRange: { bm: '6-12 tahun', en: '6-12 years' },
    title: { bm: 'Congkak Matematik', en: 'Malaysian Congkak' },
    subtitle: {
      bm: 'Tabur guli di atas papan congkak tradisional sambil mengira strategi tembak kampung.',
      en: 'Sow seeds along a traditional congkak board while planning capture math.',
    },
    skillFocus: { bm: 'Strategi Kiraan & Baki', en: 'Strategic Counting & Modulo' },
    inspirationNote: {
      bm: 'Diangkat daripada permainan warisan Malaysia dengan sokongan 2 pemain tempatan.',
      en: 'Rooted in Malaysian heritage play with local 2-player pass-and-play mode.',
    },
    xpBase: 75,
    supportsTwoPlayer: true,
    linkedLabId: 'place-value',
  },
  {
    id: 'batu-seremban',
    ageBand: 'heritage',
    ageRange: { bm: '6-12 tahun', en: '6-12 years' },
    title: { bm: 'Batu Seremban Kira', en: 'Five-Stones Math' },
    subtitle: {
      bm: 'Kumpul lima batu mengikut pusingan Buatan Satu hingga Lima dengan pasangan nombor tepat.',
      en: 'Gather stones from Buah Satu to Buah Lima by hitting exact target sums.',
    },
    skillFocus: { bm: 'Pasangan Nombor & Pengumpulan', en: 'Number Bonds & Grouping' },
    inspirationNote: {
      bm: 'Adaptasi digital permainan Batu Seremban untuk mengasah ketangkasan tambah.',
      en: 'Digital tribute to Batu Seremban designed to sharpen mental grouping.',
    },
    xpBase: 65,
    linkedLabId: 'place-value',
  },
  {
    id: 'sudoku-mini',
    ageBand: 'tahap2',
    ageRange: { bm: '7-12 tahun', en: '7-12 years' },
    title: { bm: 'Sudoku Mini Matematik', en: 'Logic Sudoku 4x4 & 6x6' },
    subtitle: {
      bm: 'Isi setiap baris, lajur, dan petak mini tanpa sebarang nombor berulang.',
      en: 'Fill every row, column, and mini-grid with no repeated numbers.',
    },
    skillFocus: { bm: 'Logik Deduktif & Penyelesaian Masalah', en: 'Deductive Logic & Problem Solving' },
    inspirationNote: {
      bm: 'Teka-teki grid 4x4 dan 6x6 mesra murid untuk melatih tumpuan KBAT.',
      en: 'Kid-friendly 4x4 and 6x6 grid puzzles that build HOTS reasoning stamina.',
    },
    xpBase: 80,
    linkedLabId: 'coordinates-ratio',
  },
  {
    id: 'kilat-sifir',
    ageBand: 'tahap2',
    ageRange: { bm: '7-12 tahun', en: '7-12 years' },
    title: { bm: 'Kilat Sifir & Kira Pantas', en: 'Mental Math Sprint' },
    subtitle: {
      bm: 'Pecut kombo jawapan pantas tambah, tolak, darab, dan bahagi sebelum masa tamat.',
      en: 'Chain fast combos across add, subtract, multiply, and divide before time runs out.',
    },
    skillFocus: { bm: 'Kefasihan Sifir & Fakta Asas', en: 'Fact Fluency & Speed Drills' },
    inspirationNote: {
      bm: 'Direka untuk mengukuhkan congak pantas menjelang pentaksiran UASA.',
      en: 'Built to sharpen rapid mental arithmetic ahead of UASA assessments.',
    },
    xpBase: 70,
    linkedLabId: 'place-value',
  },
  {
    id: 'arena-ox',
    ageBand: 'tahap1',
    ageRange: { bm: '6-12 tahun', en: '6-12 years' },
    title: { bm: 'Arena Kuiz OX', en: 'ZEP-Style OX Survival Dash' },
    subtitle: {
      bm: 'Pilih zon O (Betul) atau X (Salah) dengan pantas untuk bertahan sehingga pusingan akhir.',
      en: 'Dash into the O (True) or X (False) zone quickly to survive every round.',
    },
    skillFocus: { bm: 'Penaakulan Pantas & Semakan Fakta', en: 'Fast Judgment & Fact Checking' },
    inspirationNote: {
      bm: 'Gaya arena kuiz OX berkumpulan dengan watak avatar dan perisai nyawa.',
      en: 'Playful OX quiz arena featuring your chosen avatar and shield lives.',
    },
    xpBase: 70,
    linkedLabId: 'data-probability',
  },
];

export function getArcadeGameById(id: string): ArcadeGameMeta | undefined {
  return ARCADE_GAMES.find((game) => game.id === id);
}
