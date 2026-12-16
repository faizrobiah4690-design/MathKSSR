import type { BilingualText, LabId, Lang, StrandId, YearLevel } from '../../types/math';
import { ClockDurationLab } from './ClockDurationLab';
import { CoordinatesRatioLab } from './CoordinatesRatioLab';
import { DataProbabilityLab } from './DataProbabilityLab';
import { FractionLab } from './FractionLab';
import { GeometryLab } from './GeometryLab';
import { MeasurementLab } from './MeasurementLab';
import { PlaceValueLab } from './PlaceValueLab';
import { RinggitLab } from './RinggitLab';

export {
  PlaceValueLab,
  FractionLab,
  RinggitLab,
  ClockDurationLab,
  MeasurementLab,
  GeometryLab,
  CoordinatesRatioLab,
  DataProbabilityLab,
};

export interface LabProps {
  lang: Lang;
  initialPreset?: number;
}

export interface LabMeta {
  id: LabId;
  strandId: StrandId;
  years: YearLevel[];
  title: BilingualText;
  subtitle: BilingualText;
  badge: BilingualText;
}

export const LAB_META: Record<LabId, LabMeta> = {
  'place-value': {
    id: 'place-value',
    strandId: 'numbers',
    years: [1, 2, 3, 4, 5, 6],
    title: {
      bm: 'Makmal Nilai Tempat & Blok Asas-10',
      en: 'Place Value & Base-10 Blocks Lab',
    },
    subtitle: {
      bm: 'Teroka blok asas-10, carta nilai tempat sehingga puluh ribu dan cerakinan nombor.',
      en: 'Explore base-10 blocks, place-value charts up to ten thousands, and expanded forms.',
    },
    badge: { bm: 'Nombor', en: 'Numbers' },
  },
  fractions: {
    id: 'fractions',
    strandId: 'fractions',
    years: [1, 2, 3, 4, 5, 6],
    title: {
      bm: 'Makmal Pecahan, Perpuluhan & Grid Luas',
      en: 'Fractions, Decimals & Area-Grid Lab',
    },
    subtitle: {
      bm: 'Bandingkan bar & pai pecahan, tambah penyebut tak sama, dan darab pecahan dengan grid luas.',
      en: 'Compare fraction bars & pies, add unlike denominators, and multiply fractions with area grids.',
    },
    badge: { bm: 'Pecahan & %', en: 'Fractions & %' },
  },
  ringgit: {
    id: 'ringgit',
    strandId: 'money',
    years: [1, 2, 3, 4, 5, 6],
    title: {
      bm: 'Makmal Wang Malaysia (RM & Sen)',
      en: 'Malaysian Ringgit (RM & Sen) Lab',
    },
    subtitle: {
      bm: 'Susun wang kertas RM1–RM100 & syiling sen, kira baki wang, diskaun serta untung.',
      en: 'Combine RM1–RM100 banknotes & sen coins, compute change, discounts, and profit.',
    },
    badge: { bm: 'Wang RM', en: 'Money' },
  },
  clock: {
    id: 'clock',
    strandId: 'time',
    years: [1, 2, 3, 4, 5, 6],
    title: {
      bm: 'Makmal Jam Analog, 24-Jam & Tempoh Masa',
      en: 'Analog, 24-Hour Clock & Duration Lab',
    },
    subtitle: {
      bm: 'Seret jarum jam, tukar sistem 12-jam kepada 24-jam, dan kira tempoh pada garis masa.',
      en: 'Drag clock hands, convert 12-hour to 24-hour time, and compute elapsed duration timelines.',
    },
    badge: { bm: 'Masa', en: 'Time' },
  },
  measurement: {
    id: 'measurement',
    strandId: 'measurement',
    years: [1, 2, 3, 4, 5, 6],
    title: {
      bm: 'Makmal Penukaran Unit Sukatan',
      en: 'Metric Unit Conversion Ladder Lab',
    },
    subtitle: {
      bm: 'Tangga penukaran km↔m↔cm↔mm, kg↔g, ℓ↔mℓ dengan pembaris, penimbang dan bikar visual.',
      en: 'Conversion ladder for km↔m↔cm↔mm, kg↔g, ℓ↔mℓ with visual ruler, scale, and beaker.',
    },
    badge: { bm: 'Sukatan', en: 'Measurement' },
  },
  geometry: {
    id: 'geometry',
    strandId: 'geometry',
    years: [1, 2, 3, 4, 5, 6],
    title: {
      bm: 'Makmal Geometri 2D, 3D, Bulatan & Sudut',
      en: '2D Polygons, Circles & 3D Geometry Lab',
    },
    subtitle: {
      bm: 'Ukur perimeter, luas, sudut pedalaman poligon sekata, lilitan bulatan dan bentangan 3D.',
      en: 'Measure perimeter, area, regular polygon angles, circle circumference, and 3D solid nets.',
    },
    badge: { bm: 'Ruang', en: 'Geometry' },
  },
  'coordinates-ratio': {
    id: 'coordinates-ratio',
    strandId: 'coordinates',
    years: [3, 4, 5, 6],
    title: {
      bm: 'Makmal Satah Cartes & Model Nisbah',
      en: 'First-Quadrant Cartesian Plane & Ratio Lab',
    },
    subtitle: {
      bm: 'Plot titik (x, y), ukur jarak mengufuk/mencancang dan uji nisbah setara A : B.',
      en: 'Plot (x, y) coordinates, measure horizontal/vertical distance, and scale A : B ratios.',
    },
    badge: { bm: 'Koordinat & Nisbah', en: 'Coords & Ratio' },
  },
  'data-probability': {
    id: 'data-probability',
    strandId: 'data',
    years: [1, 2, 3, 4, 5, 6],
    title: {
      bm: 'Makmal Pengurusan Data, Statistik & Kebolehjadian',
      en: 'Data Handling, Statistics & Probability Lab',
    },
    subtitle: {
      bm: 'Bina piktograf, carta palang & carta pai, kira min/mod/median/julat dan uji beg guli.',
      en: 'Build pictographs, bar & pie charts, compute mean/mode/median/range, and test probability.',
    },
    badge: { bm: 'Data', en: 'Data' },
  },
};

export const LAB_LIST: LabMeta[] = Object.values(LAB_META);

export interface InteractiveLabHostProps {
  labId: LabId;
  lang: Lang;
  initialPreset?: number;
  className?: string;
}

export function InteractiveLabHost({
  labId,
  lang,
  initialPreset,
  className = '',
}: InteractiveLabHostProps) {
  const renderLab = () => {
    switch (labId) {
      case 'place-value':
        return <PlaceValueLab lang={lang} initialPreset={initialPreset} />;
      case 'fractions':
        return <FractionLab lang={lang} initialPreset={initialPreset} />;
      case 'ringgit':
        return <RinggitLab lang={lang} initialPreset={initialPreset} />;
      case 'clock':
        return <ClockDurationLab lang={lang} initialPreset={initialPreset} />;
      case 'measurement':
        return <MeasurementLab lang={lang} initialPreset={initialPreset} />;
      case 'geometry':
        return <GeometryLab lang={lang} initialPreset={initialPreset} />;
      case 'coordinates-ratio':
        return <CoordinatesRatioLab lang={lang} initialPreset={initialPreset} />;
      case 'data-probability':
        return <DataProbabilityLab lang={lang} initialPreset={initialPreset} />;
    }
  };

  return <div className={`w-full min-w-0 ${className}`}>{renderLab()}</div>;
}

export const LabRegistry = {
  LAB_META,
  LAB_LIST,
  InteractiveLabHost,
  PlaceValueLab,
  FractionLab,
  RinggitLab,
  ClockDurationLab,
  MeasurementLab,
  GeometryLab,
  CoordinatesRatioLab,
  DataProbabilityLab,
};
