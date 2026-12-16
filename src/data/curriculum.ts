import type { BilingualText, ChapterData, KssrAreaId, StrandId, YearLevel } from '../types/math';
import { YEAR1_CHAPTERS } from './year1';
import { YEAR2_CHAPTERS } from './year2';
import { YEAR3_CHAPTERS } from './year3';
import { YEAR4_CHAPTERS } from './year4';
import { YEAR5_CHAPTERS } from './year5';
import { YEAR6_CHAPTERS } from './year6';

export interface KssrStrandMeta {
  id: StrandId;
  title: BilingualText;
  description: BilingualText;
  labId:
    | 'place-value'
    | 'fractions'
    | 'ringgit'
    | 'clock'
    | 'measurement'
    | 'geometry'
    | 'coordinates-ratio'
    | 'data-probability';
  kssrArea: KssrAreaId;
}

export interface KssrAreaMeta {
  id: KssrAreaId;
  title: BilingualText;
  description: BilingualText;
  strands: StrandId[];
}

export const KSSR_STRANDS: KssrStrandMeta[] = [
  {
    id: 'numbers',
    title: { bm: 'Nombor & Operasi', en: 'Numbers & Operations' },
    description: {
      bm: 'Nombor bulat sehingga 10 juta, nilai tempat, nombor perdana, dan operasi asas serta bergabung.',
      en: 'Whole numbers up to 10 million, place value, prime numbers, and basic to combined operations.',
    },
    labId: 'place-value',
    kssrArea: 'numbers-ops',
  },
  {
    id: 'fractions',
    title: { bm: 'Pecahan, Perpuluhan & Peratus', en: 'Fractions, Decimals & Percentages' },
    description: {
      bm: 'Pecahan wajar, nombor bercampur, penukaran perpuluhan dan peratus, serta operasi pecahan.',
      en: 'Proper fractions, mixed numbers, decimal and percentage conversions, and fraction operations.',
    },
    labId: 'fractions',
    kssrArea: 'numbers-ops',
  },
  {
    id: 'money',
    title: { bm: 'Wang (RM & Sen)', en: 'Money (RM & Sen)' },
    description: {
      bm: 'Pengurusan wang ringgit dan sen, celik kewangan, faedah, dividen, untung rugi, diskaun, dan cukai.',
      en: 'Ringgit and sen transactions, financial literacy, interest, dividends, profit and loss, discounts, and tax.',
    },
    labId: 'ringgit',
    kssrArea: 'numbers-ops',
  },
  {
    id: 'time',
    title: { bm: 'Masa & Waktu', en: 'Time' },
    description: {
      bm: 'Jam analog, sistem 24 jam, pengiraan tempoh masa, dekad, abad, serta zon masa dunia.',
      en: 'Analog clocks, the 24-hour system, elapsed duration, decades, centuries, and world time zones.',
    },
    labId: 'clock',
    kssrArea: 'measurement-geometry',
  },
  {
    id: 'measurement',
    title: { bm: 'Panjang, Jisim & Isi Padu', en: 'Length, Mass & Volume' },
    description: {
      bm: 'Sukatan metrik mm, cm, m, km, g, kg, ml, dan l serta penyelesaian masalah pelbagai langkah.',
      en: 'Metric measurements in mm, cm, m, km, g, kg, ml, and l with multi-step problem solving.',
    },
    labId: 'measurement',
    kssrArea: 'measurement-geometry',
  },
  {
    id: 'geometry',
    title: { bm: 'Ruang & Geometri', en: 'Space & Geometry' },
    description: {
      bm: 'Bentuk 2D dan 3D, sudut, garis selari dan serenjang, perimeter, luas, isi padu, dan bulatan.',
      en: '2D and 3D shapes, angles, parallel and perpendicular lines, perimeter, area, volume, and circles.',
    },
    labId: 'geometry',
    kssrArea: 'measurement-geometry',
  },
  {
    id: 'coordinates',
    title: { bm: 'Koordinat, Nisbah & Kadaran', en: 'Coordinates, Ratio & Proportion' },
    description: {
      bm: 'Satah Cartes sukuan pertama, jarak mengufuk dan mencancang, nisbah, kadaran, dan skala.',
      en: 'First-quadrant Cartesian plane, horizontal and vertical distances, ratios, proportion, and scale.',
    },
    labId: 'coordinates-ratio',
    kssrArea: 'relationship-algebra',
  },
  {
    id: 'data',
    title: { bm: 'Pengurusan Data & Kebolehjadian', en: 'Data Handling & Probability' },
    description: {
      bm: 'Piktograf, carta palang, carta pai, mod, median, min, julat, dan kebolehjadian peristiwa.',
      en: 'Pictographs, bar charts, pie charts, mode, median, mean, range, and likelihood of events.',
    },
    labId: 'data-probability',
    kssrArea: 'statistics-probability',
  },
];

export const KSSR_AREAS: KssrAreaMeta[] = [
  {
    id: 'numbers-ops',
    title: { bm: 'Nombor dan Operasi', en: 'Numbers and Operations' },
    description: {
      bm: 'Membina kefahaman nombor bulat, pecahan, perpuluhan, peratus, dan pengurusan wang.',
      en: 'Develops fluency in whole numbers, fractions, decimals, percentages, and money literacy.',
    },
    strands: ['numbers', 'fractions', 'money'],
  },
  {
    id: 'measurement-geometry',
    title: { bm: 'Sukatan dan Geometri', en: 'Measurement and Geometry' },
    description: {
      bm: 'Menguasai masa dan waktu, penukaran unit sukatan metrik, serta ciri bentuk 2D, 3D, dan bulatan.',
      en: 'Builds mastery in time, metric unit conversions, and properties of 2D/3D shapes and circles.',
    },
    strands: ['time', 'measurement', 'geometry'],
  },
  {
    id: 'relationship-algebra',
    title: { bm: 'Perkaitan dan Algebra', en: 'Relationship and Algebra' },
    description: {
      bm: 'Meneroka koordinat pada satah Cartes, hubungan nisbah, dan kaedah kadaran unitari.',
      en: 'Explores Cartesian coordinates, ratio relationships, and unitary proportion reasoning.',
    },
    strands: ['coordinates'],
  },
  {
    id: 'statistics-probability',
    title: { bm: 'Statistik dan Kebarangkalian', en: 'Statistics and Probability' },
    description: {
      bm: 'Mentafsir perwakilan data, sukatan kecenderungan memusat, dan kebolehjadian peristiwa.',
      en: 'Interprets data displays, measures of central tendency, and probability likelihoods.',
    },
    strands: ['data'],
  },
  {
    id: 'discrete',
    title: { bm: 'Matematik Diskret', en: 'Discrete Mathematics' },
    description: {
      bm: 'Penaakulan logik, pola nombor, nombor perdana, dan algoritma penyelesaian masalah sistematik.',
      en: 'Logical reasoning, number patterns, prime numbers, and systematic problem-solving algorithms.',
    },
    strands: ['numbers'],
  },
];

export const CHAPTERS_BY_YEAR: Record<YearLevel, ChapterData[]> = {
  1: YEAR1_CHAPTERS,
  2: YEAR2_CHAPTERS,
  3: YEAR3_CHAPTERS,
  4: YEAR4_CHAPTERS,
  5: YEAR5_CHAPTERS,
  6: YEAR6_CHAPTERS,
};

export const ALL_CHAPTERS: ChapterData[] = [
  ...YEAR1_CHAPTERS,
  ...YEAR2_CHAPTERS,
  ...YEAR3_CHAPTERS,
  ...YEAR4_CHAPTERS,
  ...YEAR5_CHAPTERS,
  ...YEAR6_CHAPTERS,
];

const CHAPTER_MAP = new Map<string, ChapterData>(ALL_CHAPTERS.map((ch) => [ch.id, ch]));

export function getChapterById(id: string): ChapterData | undefined {
  return CHAPTER_MAP.get(id);
}
