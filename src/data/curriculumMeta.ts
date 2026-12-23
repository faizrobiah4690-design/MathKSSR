import type { BilingualText, ChapterData, KssrAreaId, LabId, StrandId, YearLevel } from '../types/math';

export interface KssrStrandMeta {
  id: StrandId;
  title: BilingualText;
  description: BilingualText;
  labId: LabId;
  kssrArea: KssrAreaId;
}

export interface KssrAreaMeta {
  id: KssrAreaId;
  title: BilingualText;
  description: BilingualText;
  strands: StrandId[];
}

export interface ChapterSummary {
  id: string;
  year: YearLevel;
  strandId: StrandId;
  kssrArea: KssrAreaId;
  labId: LabId;
  title: BilingualText;
  subtitle: BilingualText;
  dskpCode: string;
  estimatedMinutes: number;
  flashcardCount: number;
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

export const CHAPTER_SUMMARIES: ChapterSummary[] = [
  {
    "id": "y1-c1",
    "year": 1,
    "strandId": "numbers",
    "kssrArea": "numbers-ops",
    "labId": "place-value",
    "title": {
      "bm": "Nombor Bulat Hingga 100",
      "en": "Whole Numbers up to 100"
    },
    "subtitle": {
      "bm": "Mengira, menulis, nilai tempat, membanding, dan membundar nombor hingga 100.",
      "en": "Counting, writing, place value, comparing, and rounding numbers up to 100."
    },
    "dskpCode": "1.1 – 1.10",
    "estimatedMinutes": 25,
    "flashcardCount": 4
  },
  {
    "id": "y1-c2",
    "year": 1,
    "strandId": "numbers",
    "kssrArea": "numbers-ops",
    "labId": "place-value",
    "title": {
      "bm": "Tambah dan Tolak Asas",
      "en": "Basic Addition & Subtraction"
    },
    "subtitle": {
      "bm": "Penambahan dan penolakan dalam lingkungan 100 serta tambah dan tolak berturut-turut.",
      "en": "Addition and subtraction within 100, plus repeated addition and repeated subtraction."
    },
    "dskpCode": "2.1 – 2.6",
    "estimatedMinutes": 30,
    "flashcardCount": 4
  },
  {
    "id": "y1-c3",
    "year": 1,
    "strandId": "fractions",
    "kssrArea": "numbers-ops",
    "labId": "fractions",
    "title": {
      "bm": "Pecahan: Satu Perdua dan Satu Perempat",
      "en": "Fractions: Halves & Quarters"
    },
    "subtitle": {
      "bm": "Mengenal pasti satu perdua, satu perempat, dua perempat, dan tiga perempat daripada bahagian sama besar.",
      "en": "Identifying one half, one quarter, two quarters, and three quarters of equal parts."
    },
    "dskpCode": "3.1 – 3.2",
    "estimatedMinutes": 20,
    "flashcardCount": 4
  },
  {
    "id": "y1-c4",
    "year": 1,
    "strandId": "money",
    "kssrArea": "numbers-ops",
    "labId": "ringgit",
    "title": {
      "bm": "Wang Hingga RM10",
      "en": "Money up to RM10"
    },
    "subtitle": {
      "bm": "Mengenal syiling dan wang kertas Malaysia, penukaran nilai, serta tambah dan tolak wang hingga RM10.",
      "en": "Recognising Malaysian coins and notes, value conversion, and adding and subtracting money up to RM10."
    },
    "dskpCode": "4.1 – 4.3",
    "estimatedMinutes": 25,
    "flashcardCount": 4
  },
  {
    "id": "y1-c5",
    "year": 1,
    "strandId": "time",
    "kssrArea": "measurement-geometry",
    "labId": "clock",
    "title": {
      "bm": "Masa dan Waktu",
      "en": "Time: Days, Months & Clocks"
    },
    "subtitle": {
      "bm": "Waktu dalam sehari, hari dalam seminggu, bulan dalam setahun, serta jam dan setengah jam.",
      "en": "Times of day, days of the week, months of the year, o’clock, and half hour."
    },
    "dskpCode": "5.1 – 5.3",
    "estimatedMinutes": 25,
    "flashcardCount": 4
  },
  {
    "id": "y1-c6",
    "year": 1,
    "strandId": "measurement",
    "kssrArea": "measurement-geometry",
    "labId": "measurement",
    "title": {
      "bm": "Panjang, Jisim dan Isi Padu Cecair",
      "en": "Length, Mass & Volume of Liquid"
    },
    "subtitle": {
      "bm": "Mengukur dan membandingkan panjang, jisim, serta isi padu cecair menggunakan unit bukan piawai.",
      "en": "Measuring and comparing length, mass, and volume of liquid using non-standard units."
    },
    "dskpCode": "6.1 – 6.2",
    "estimatedMinutes": 25,
    "flashcardCount": 4
  },
  {
    "id": "y1-c7",
    "year": 1,
    "strandId": "geometry",
    "kssrArea": "measurement-geometry",
    "labId": "geometry",
    "title": {
      "bm": "Bentuk 2D dan 3D",
      "en": "2D & 3D Shapes"
    },
    "subtitle": {
      "bm": "Mengenal bentuk tiga dimensi dan dua dimensi, ciri-ciri asas, serta pola bentuk.",
      "en": "Recognising 3D and 2D shapes, basic attributes, and shape patterns."
    },
    "dskpCode": "7.1 – 7.3",
    "estimatedMinutes": 25,
    "flashcardCount": 4
  },
  {
    "id": "y1-c8",
    "year": 1,
    "strandId": "data",
    "kssrArea": "statistics-probability",
    "labId": "data-probability",
    "title": {
      "bm": "Pengurusan Data: Gundalan dan Piktograf",
      "en": "Data Handling: Tally & Pictograph"
    },
    "subtitle": {
      "bm": "Mengumpul data dengan gundalan serta membaca dan mentafsir piktograf mudah.",
      "en": "Collecting data with tally marks and reading and interpreting simple pictographs."
    },
    "dskpCode": "8.1 – 8.3",
    "estimatedMinutes": 20,
    "flashcardCount": 4
  },
  {
    "id": "y2-c1",
    "year": 2,
    "strandId": "numbers",
    "kssrArea": "numbers-ops",
    "labId": "place-value",
    "title": {
      "bm": "Nombor Bulat Hingga 1000",
      "en": "Whole Numbers up to 1000"
    },
    "subtitle": {
      "bm": "Nilai tempat ratus, mencerakin, membanding, membundar, dan pola nombor hingga 1000.",
      "en": "Hundreds place value, partitioning, comparing, rounding, and number patterns up to 1000."
    },
    "dskpCode": "1.1 – 1.8",
    "estimatedMinutes": 25,
    "flashcardCount": 4
  },
  {
    "id": "y2-c2",
    "year": 2,
    "strandId": "numbers",
    "kssrArea": "numbers-ops",
    "labId": "place-value",
    "title": {
      "bm": "Tambah, Tolak, Darab dan Bahagi",
      "en": "Addition, Subtraction, Multiplication & Division"
    },
    "subtitle": {
      "bm": "Operasi asas dalam lingkungan 1000, sifir darab 0 hingga 10, dan bahagi berbaki.",
      "en": "Basic operations within 1000, multiplication tables 0 to 10, and division with remainders."
    },
    "dskpCode": "2.1 – 2.5",
    "estimatedMinutes": 35,
    "flashcardCount": 4
  },
  {
    "id": "y2-c3",
    "year": 2,
    "strandId": "fractions",
    "kssrArea": "numbers-ops",
    "labId": "fractions",
    "title": {
      "bm": "Pecahan dan Perpuluhan",
      "en": "Fractions & Decimals"
    },
    "subtitle": {
      "bm": "Pecahan wajar hingga penyebut 10, membanding pecahan, perpuluhan persepuluh (0.1–0.9), dan hubungannya.",
      "en": "Proper fractions up to denominator 10, comparing fractions, tenths decimals (0.1–0.9), and relationships."
    },
    "dskpCode": "3.1 – 3.5",
    "estimatedMinutes": 25,
    "flashcardCount": 4
  },
  {
    "id": "y2-c4",
    "year": 2,
    "strandId": "money",
    "kssrArea": "numbers-ops",
    "labId": "ringgit",
    "title": {
      "bm": "Wang Hingga RM100",
      "en": "Money up to RM100"
    },
    "subtitle": {
      "bm": "Wang kertas hingga RM100, operasi tambah, tolak, darab, bahagi wang, serta simpanan dan perbelanjaan.",
      "en": "Banknotes up to RM100, adding, subtracting, multiplying, and dividing money, plus saving and spending."
    },
    "dskpCode": "4.1 – 4.7",
    "estimatedMinutes": 30,
    "flashcardCount": 4
  },
  {
    "id": "y2-c5",
    "year": 2,
    "strandId": "time",
    "kssrArea": "measurement-geometry",
    "labId": "clock",
    "title": {
      "bm": "Masa dan Waktu: Minit dan Jam",
      "en": "Time: Minutes & Hours"
    },
    "subtitle": {
      "bm": "Senggatan 5 minit, membaca waktu hingga minit terdekat, serta perkaitan hari, jam, dan minit.",
      "en": "Five-minute graduations, telling time to the minute, and relationships between days, hours, and minutes."
    },
    "dskpCode": "5.1 – 5.3",
    "estimatedMinutes": 25,
    "flashcardCount": 4
  },
  {
    "id": "y2-c6",
    "year": 2,
    "strandId": "measurement",
    "kssrArea": "measurement-geometry",
    "labId": "measurement",
    "title": {
      "bm": "Panjang (cm, m), Jisim (g, kg) dan Isi Padu (ml, l)",
      "en": "Length (cm, m), Mass (g, kg) & Volume (ml, l)"
    },
    "subtitle": {
      "bm": "Mengenal unit piawai cm, m, g, kg, ml, dan l serta mengukur dan menganggar dengan tepat.",
      "en": "Recognising standard units cm, m, g, kg, ml, and l, and measuring and estimating accurately."
    },
    "dskpCode": "6.1 – 6.4",
    "estimatedMinutes": 30,
    "flashcardCount": 4
  },
  {
    "id": "y2-c7",
    "year": 2,
    "strandId": "geometry",
    "kssrArea": "measurement-geometry",
    "labId": "geometry",
    "title": {
      "bm": "Bentuk 2D, 3D dan Bentangan",
      "en": "2D & 3D Shapes & Nets"
    },
    "subtitle": {
      "bm": "Ciri bentuk 3D (bucu, tepi, permukaan), bentangan bentuk 3D, dan melukis bentuk 2D.",
      "en": "3D shape properties (vertices, edges, faces), nets of 3D shapes, and drawing 2D shapes."
    },
    "dskpCode": "7.1 – 7.3",
    "estimatedMinutes": 30,
    "flashcardCount": 4
  },
  {
    "id": "y2-c8",
    "year": 2,
    "strandId": "data",
    "kssrArea": "statistics-probability",
    "labId": "data-probability",
    "title": {
      "bm": "Pengurusan Data: Piktograf dan Carta Palang",
      "en": "Data Handling: Pictograph & Bar Chart"
    },
    "subtitle": {
      "bm": "Mengumpul data, mentafsir piktograf berskala serta carta palang menegak dan mengufuk.",
      "en": "Collecting data, interpreting scaled pictographs, and reading vertical and horizontal bar charts."
    },
    "dskpCode": "8.1 – 8.3",
    "estimatedMinutes": 25,
    "flashcardCount": 4
  },
  {
    "id": "y3-c1",
    "year": 3,
    "strandId": "numbers",
    "kssrArea": "numbers-ops",
    "labId": "place-value",
    "title": {
      "bm": "Nombor Bulat Hingga 10 000",
      "en": "Whole Numbers Up to 10 000"
    },
    "subtitle": {
      "bm": "Nilai tempat, nilai digit, cerakinan, susunan, pembundaran, dan pola nombor.",
      "en": "Place value, digit value, partitioning, comparing, rounding, and number patterns."
    },
    "dskpCode": "1.1 – 1.8",
    "estimatedMinutes": 30,
    "flashcardCount": 4
  },
  {
    "id": "y3-c2",
    "year": 3,
    "strandId": "numbers",
    "kssrArea": "numbers-ops",
    "labId": "place-value",
    "title": {
      "bm": "Operasi Asas & Operasi Bergabung",
      "en": "Basic & Combined Operations"
    },
    "subtitle": {
      "bm": "Tambah, tolak, darab, bahagi, operasi bergabung tambah dan tolak, serta anu.",
      "en": "Addition, subtraction, multiplication, division, mixed add/subtract, and unknowns."
    },
    "dskpCode": "2.1 – 2.7",
    "estimatedMinutes": 35,
    "flashcardCount": 4
  },
  {
    "id": "y3-c3",
    "year": 3,
    "strandId": "fractions",
    "kssrArea": "numbers-ops",
    "labId": "fractions",
    "title": {
      "bm": "Pecahan, Perpuluhan & Peratus",
      "en": "Fractions, Decimals & Percentages"
    },
    "subtitle": {
      "bm": "Pecahan wajar, tak wajar, nombor bercampur, perseratus, dan pengenalan peratus.",
      "en": "Proper & improper fractions, mixed numbers, hundredths, and intro to percentages."
    },
    "dskpCode": "3.1 – 3.5",
    "estimatedMinutes": 35,
    "flashcardCount": 4
  },
  {
    "id": "y3-c4",
    "year": 3,
    "strandId": "money",
    "kssrArea": "numbers-ops",
    "labId": "ringgit",
    "title": {
      "bm": "Wang Hingga RM10 000",
      "en": "Money Up to RM10 000"
    },
    "subtitle": {
      "bm": "Operasi wang, mata wang negara ASEAN, serta asas simpanan dan pelaburan.",
      "en": "Money operations, ASEAN currencies, and basics of savings and investment."
    },
    "dskpCode": "4.1 – 4.8",
    "estimatedMinutes": 30,
    "flashcardCount": 4
  },
  {
    "id": "y3-c5",
    "year": 3,
    "strandId": "time",
    "kssrArea": "measurement-geometry",
    "labId": "clock",
    "title": {
      "bm": "Masa dan Waktu",
      "en": "Time and Duration"
    },
    "subtitle": {
      "bm": "Kalendar, penukaran saat-minit-jam, serta tambah, tolak, darab, dan bahagi masa.",
      "en": "Calendar, converting seconds-minutes-hours, and four operations on time."
    },
    "dskpCode": "5.1 – 5.9",
    "estimatedMinutes": 35,
    "flashcardCount": 4
  },
  {
    "id": "y3-c6",
    "year": 3,
    "strandId": "measurement",
    "kssrArea": "measurement-geometry",
    "labId": "measurement",
    "title": {
      "bm": "Panjang, Jisim & Isi Padu Cecair",
      "en": "Length, Mass & Volume of Liquid"
    },
    "subtitle": {
      "bm": "Penukaran unit m dan cm, kg dan g, serta l dan ml beserta empat operasi.",
      "en": "Conversions between m and cm, kg and g, and l and ml with four operations."
    },
    "dskpCode": "6.1 – 6.4",
    "estimatedMinutes": 30,
    "flashcardCount": 4
  },
  {
    "id": "y3-c7",
    "year": 3,
    "strandId": "geometry",
    "kssrArea": "measurement-geometry",
    "labId": "geometry",
    "title": {
      "bm": "Ruang: Prisma, Sudut, Perimeter & Luas",
      "en": "Space: Prisms, Angles, Perimeter & Area"
    },
    "subtitle": {
      "bm": "Bentuk prisma dan bukan prisma, poligon sekata, sudut tegak, perimeter, dan asas luas.",
      "en": "Prisms and non-prisms, regular polygons, right angles, perimeter, and basic area."
    },
    "dskpCode": "7.1 – 7.5",
    "estimatedMinutes": 30,
    "flashcardCount": 4
  },
  {
    "id": "y3-c8",
    "year": 3,
    "strandId": "coordinates",
    "kssrArea": "relationship-algebra",
    "labId": "coordinates-ratio",
    "title": {
      "bm": "Koordinat & Pengurusan Data",
      "en": "Coordinates & Data Handling"
    },
    "subtitle": {
      "bm": "Kedudukan grid sukuan pertama, piktograf, carta palang, dan pengenalan carta pai.",
      "en": "First-quadrant grid locations, pictographs, bar charts, and intro to pie charts."
    },
    "dskpCode": "8.1, 9.1 – 9.4",
    "estimatedMinutes": 30,
    "flashcardCount": 4
  },
  {
    "id": "y4-c1",
    "year": 4,
    "strandId": "numbers",
    "kssrArea": "numbers-ops",
    "labId": "place-value",
    "title": {
      "bm": "Nombor Bulat Hingga 100 000 & Operasi",
      "en": "Whole Numbers Up to 100 000 & Operations"
    },
    "subtitle": {
      "bm": "Nombor genap dan ganjil, pembundaran hingga puluh ribu, serta operasi bergabung.",
      "en": "Even and odd numbers, rounding up to ten thousands, and combined operations."
    },
    "dskpCode": "1.1 – 1.9",
    "estimatedMinutes": 35,
    "flashcardCount": 4
  },
  {
    "id": "y4-c2",
    "year": 4,
    "strandId": "fractions",
    "kssrArea": "numbers-ops",
    "labId": "fractions",
    "title": {
      "bm": "Pecahan, Perpuluhan & Peratus",
      "en": "Fractions, Decimals & Percentages"
    },
    "subtitle": {
      "bm": "Nombor bercampur, tambah/tolak pecahan, perpuluhan 3 tempat, dan peratus kuantiti.",
      "en": "Mixed numbers, add/subtract fractions, 3-decimal-place ops, and percentage of a quantity."
    },
    "dskpCode": "2.1 – 2.4",
    "estimatedMinutes": 40,
    "flashcardCount": 4
  },
  {
    "id": "y4-c3",
    "year": 4,
    "strandId": "money",
    "kssrArea": "numbers-ops",
    "labId": "ringgit",
    "title": {
      "bm": "Wang Hingga RM100 000 & Celik Kewangan",
      "en": "Money Up to RM100 000 & Financial Literacy"
    },
    "subtitle": {
      "bm": "Operasi wang, bajet keperluan vs kehendak, mata wang utama dunia, dan instrumen pembayaran.",
      "en": "Money operations, budgeting needs vs wants, major world currencies, and payment instruments."
    },
    "dskpCode": "3.1 – 3.7",
    "estimatedMinutes": 35,
    "flashcardCount": 4
  },
  {
    "id": "y4-c4",
    "year": 4,
    "strandId": "time",
    "kssrArea": "measurement-geometry",
    "labId": "clock",
    "title": {
      "bm": "Masa dan Waktu: Sistem 24 Jam, Dekad & Abad",
      "en": "Time: 24-Hour System, Decades & Centuries"
    },
    "subtitle": {
      "bm": "Sistem 12 jam dan 24 jam, tempoh masa, hari-minggu-bulan, serta dekad dan abad.",
      "en": "12-hour and 24-hour systems, elapsed duration, and operations on decades and centuries."
    },
    "dskpCode": "4.1 – 4.6",
    "estimatedMinutes": 35,
    "flashcardCount": 4
  },
  {
    "id": "y4-c5",
    "year": 4,
    "strandId": "measurement",
    "kssrArea": "measurement-geometry",
    "labId": "measurement",
    "title": {
      "bm": "Ukuran & Sukatan: mm, cm, m, km, g, kg, ml, l",
      "en": "Measurement: mm, cm, m, km, g, kg, ml, l"
    },
    "subtitle": {
      "bm": "Penukaran unit panjang mm-cm-m-km, jisim g-kg, isi padu ml-l, dan operasi bergabung.",
      "en": "Unit conversions across mm-cm-m-km, g-kg, ml-l, and combined operations."
    },
    "dskpCode": "5.1 – 5.4",
    "estimatedMinutes": 35,
    "flashcardCount": 4
  },
  {
    "id": "y4-c6",
    "year": 4,
    "strandId": "geometry",
    "kssrArea": "measurement-geometry",
    "labId": "geometry",
    "title": {
      "bm": "Ruang: Sudut, Garis, Perimeter, Luas & Isi Padu",
      "en": "Space: Angles, Lines, Perimeter, Area & Volume"
    },
    "subtitle": {
      "bm": "Sudut tirus/tegak/cakah, garis selari & serenjang, perimeter, luas segi tiga, dan isi padu kuboid.",
      "en": "Acute/right/obtuse angles, parallel & perpendicular lines, perimeter, triangle area, and cuboid volume."
    },
    "dskpCode": "6.1 – 6.5",
    "estimatedMinutes": 40,
    "flashcardCount": 4
  },
  {
    "id": "y4-c7",
    "year": 4,
    "strandId": "coordinates",
    "kssrArea": "relationship-algebra",
    "labId": "coordinates-ratio",
    "title": {
      "bm": "Koordinat, Nisbah & Kadaran",
      "en": "Coordinates, Ratio & Proportion"
    },
    "subtitle": {
      "bm": "Satah Cartes sukuan pertama, nisbah 1:n, dan kaedah unitari bagi kadaran.",
      "en": "First-quadrant Cartesian plane, 1:n ratio, and unitary method for proportion."
    },
    "dskpCode": "7.1 – 7.4",
    "estimatedMinutes": 35,
    "flashcardCount": 4
  },
  {
    "id": "y4-c8",
    "year": 4,
    "strandId": "data",
    "kssrArea": "statistics-probability",
    "labId": "data-probability",
    "title": {
      "bm": "Pengurusan Data: Piktograf & Carta Palang",
      "en": "Data Handling: Pictographs & Bar Charts"
    },
    "subtitle": {
      "bm": "Membina dan mentafsir piktograf serta carta palang mengufuk dan mencancang.",
      "en": "Constructing and interpreting pictographs and horizontal/vertical bar charts."
    },
    "dskpCode": "8.1 – 8.2",
    "estimatedMinutes": 30,
    "flashcardCount": 4
  },
  {
    "id": "y5-c1",
    "year": 5,
    "strandId": "numbers",
    "kssrArea": "numbers-ops",
    "labId": "place-value",
    "title": {
      "bm": "Nombor Bulat hingga 1 000 000, Nombor Perdana & Operasi Bergabung",
      "en": "Whole Numbers up to 1 000 000, Prime Numbers & Combined Operations"
    },
    "subtitle": {
      "bm": "Nilai tempat hingga juta, mengenal pasti nombor perdana serta tertib operasi bergabung",
      "en": "Place value up to one million, identifying prime numbers, and order of combined operations"
    },
    "dskpCode": "1.1 - 1.9",
    "estimatedMinutes": 30,
    "flashcardCount": 4
  },
  {
    "id": "y5-c2",
    "year": 5,
    "strandId": "fractions",
    "kssrArea": "numbers-ops",
    "labId": "fractions",
    "title": {
      "bm": "Pecahan, Perpuluhan & Peratus",
      "en": "Fractions, Decimals & Percentages"
    },
    "subtitle": {
      "bm": "Pendaraban pecahan, pembundaran serta operasi perpuluhan, dan peratus melebihi 100%",
      "en": "Multiplying fractions, rounding and operating on decimals, and percentages over 100%"
    },
    "dskpCode": "2.1 - 2.4",
    "estimatedMinutes": 30,
    "flashcardCount": 4
  },
  {
    "id": "y5-c3",
    "year": 5,
    "strandId": "money",
    "kssrArea": "numbers-ops",
    "labId": "ringgit",
    "title": {
      "bm": "Wang: Simpanan, Pelaburan, Faedah & Dividen",
      "en": "Money: Savings, Investment, Interest & Dividend"
    },
    "subtitle": {
      "bm": "Membandingkan faedah mudah, faedah kompaun, dividen, serta perancangan kewangan berhemah",
      "en": "Comparing simple interest, compound interest, dividends, and prudent financial planning"
    },
    "dskpCode": "3.1 - 3.5",
    "estimatedMinutes": 25,
    "flashcardCount": 4
  },
  {
    "id": "y5-c4",
    "year": 5,
    "strandId": "time",
    "kssrArea": "measurement-geometry",
    "labId": "clock",
    "title": {
      "bm": "Masa dan Waktu: Tempoh serta Penukaran Unit",
      "en": "Time: Duration and Unit Conversions"
    },
    "subtitle": {
      "bm": "Mengira tempoh hari, bulan, dan tahun serta penukaran unit masa melibatkan pecahan dan perpuluhan",
      "en": "Computing duration in days, months, and years, plus time unit conversions with fractions and decimals"
    },
    "dskpCode": "4.1 - 4.4",
    "estimatedMinutes": 30,
    "flashcardCount": 4
  },
  {
    "id": "y5-c5",
    "year": 5,
    "strandId": "measurement",
    "kssrArea": "measurement-geometry",
    "labId": "measurement",
    "title": {
      "bm": "Panjang, Jisim & Isi Padu Cecair",
      "en": "Length, Mass & Volume of Liquid"
    },
    "subtitle": {
      "bm": "Penukaran unit dan penyelesaian masalah sukatan menggunakan pecahan serta perpuluhan",
      "en": "Unit conversions and measurement problem solving using fractions and decimals"
    },
    "dskpCode": "5.1 - 5.4",
    "estimatedMinutes": 30,
    "flashcardCount": 4
  },
  {
    "id": "y5-c6",
    "year": 5,
    "strandId": "geometry",
    "kssrArea": "measurement-geometry",
    "labId": "geometry",
    "title": {
      "bm": "Ruang: Poligon Sekata, Perimeter, Luas & Isi Padu Gabungan",
      "en": "Space: Regular Polygons, Composite Perimeter, Area & Volume"
    },
    "subtitle": {
      "bm": "Ciri dan sudut pedalaman poligon sekata serta perimeter, luas, dan isi padu bentuk gabungan",
      "en": "Properties and interior angles of regular polygons plus perimeter, area, and volume of composite shapes"
    },
    "dskpCode": "6.1 - 6.5",
    "estimatedMinutes": 35,
    "flashcardCount": 4
  },
  {
    "id": "y5-c7",
    "year": 5,
    "strandId": "coordinates",
    "kssrArea": "relationship-algebra",
    "labId": "coordinates-ratio",
    "title": {
      "bm": "Koordinat, Nisbah & Kadaran",
      "en": "Coordinates, Ratio & Proportion"
    },
    "subtitle": {
      "bm": "Jarak mengufuk dan mencancang pada satah Cartes, nisbah a : b, serta kaedah kadaran unitari",
      "en": "Horizontal and vertical distances on the Cartesian plane, ratio a : b, and unitary proportion"
    },
    "dskpCode": "7.1 - 7.4",
    "estimatedMinutes": 25,
    "flashcardCount": 4
  },
  {
    "id": "y5-c8",
    "year": 5,
    "strandId": "data",
    "kssrArea": "statistics-probability",
    "labId": "data-probability",
    "title": {
      "bm": "Pengurusan Data: Carta Pai, Mod, Median, Min & Julat",
      "en": "Data Handling: Pie Charts, Mode, Median, Mean & Range"
    },
    "subtitle": {
      "bm": "Mentafsir carta pai dan menentukan mod, median, min, serta julat bagi set data",
      "en": "Interpreting pie charts and finding mode, median, mean, and range of datasets"
    },
    "dskpCode": "8.1 - 8.3",
    "estimatedMinutes": 30,
    "flashcardCount": 4
  },
  {
    "id": "y6-c1",
    "year": 6,
    "strandId": "numbers",
    "kssrArea": "numbers-ops",
    "labId": "place-value",
    "title": {
      "bm": "Nombor Bulat hingga 10 000 000, Nombor Perdana & Nombor Gubahan",
      "en": "Whole Numbers up to 10 000 000, Prime & Composite Numbers"
    },
    "subtitle": {
      "bm": "Pecahan juta, perpuluhan juta, membezakan nombor perdana dan gubahan, serta operasi bergabung",
      "en": "Fractions and decimals of a million, distinguishing prime and composite numbers, and combined operations"
    },
    "dskpCode": "1.1 - 1.4",
    "estimatedMinutes": 30,
    "flashcardCount": 4
  },
  {
    "id": "y6-c2",
    "year": 6,
    "strandId": "fractions",
    "kssrArea": "numbers-ops",
    "labId": "fractions",
    "title": {
      "bm": "Pecahan, Perpuluhan & Peratus Lanjutan",
      "en": "Advanced Fractions, Decimals & Percentages"
    },
    "subtitle": {
      "bm": "Pendaraban dan pembahagian pecahan, bahagi perpuluhan, serta peningkatan peratus melebihi 100%",
      "en": "Multiplying and dividing fractions, dividing decimals, and percentage changes over 100%"
    },
    "dskpCode": "2.1 - 2.5",
    "estimatedMinutes": 35,
    "flashcardCount": 4
  },
  {
    "id": "y6-c3",
    "year": 6,
    "strandId": "money",
    "kssrArea": "numbers-ops",
    "labId": "ringgit",
    "title": {
      "bm": "Wang: Untung, Rugi, Diskaun, Rebat, Cukai, Insurans & Takaful",
      "en": "Money: Profit, Loss, Discount, Rebate, Tax, Insurance & Takaful"
    },
    "subtitle": {
      "bm": "Harga kos dan harga jual, bil dan invois, cukai perkhidmatan, aset, liabiliti, insurans, dan takaful",
      "en": "Cost and selling price, bills and invoices, service tax, assets, liabilities, insurance, and takaful"
    },
    "dskpCode": "3.1 - 3.3",
    "estimatedMinutes": 30,
    "flashcardCount": 4
  },
  {
    "id": "y6-c4",
    "year": 6,
    "strandId": "time",
    "kssrArea": "measurement-geometry",
    "labId": "clock",
    "title": {
      "bm": "Masa dan Waktu: Zon Masa Dunia & Beza Waktu",
      "en": "Time: World Time Zones & Time Differences"
    },
    "subtitle": {
      "bm": "Memahami zon masa UTC, mengira beza waktu antara bandar dunia, dan masalah penerbangan merentas tarikh",
      "en": "Understanding UTC time zones, calculating time differences across world cities, and cross-date flight problems"
    },
    "dskpCode": "4.1 - 4.2",
    "estimatedMinutes": 25,
    "flashcardCount": 4
  },
  {
    "id": "y6-c5",
    "year": 6,
    "strandId": "measurement",
    "kssrArea": "measurement-geometry",
    "labId": "measurement",
    "title": {
      "bm": "Sukatan & Penyelesaian Masalah KBAT",
      "en": "Measurement & HOTS Multi-Step Problem Solving"
    },
    "subtitle": {
      "bm": "Menggabungkan panjang, jisim, dan isi padu cecair dengan pecahan, peratus, nisbah, serta kadar",
      "en": "Integrating length, mass, and liquid volume with fractions, percentages, ratios, and rates"
    },
    "dskpCode": "5.1",
    "estimatedMinutes": 35,
    "flashcardCount": 4
  },
  {
    "id": "y6-c6",
    "year": 6,
    "strandId": "geometry",
    "kssrArea": "measurement-geometry",
    "labId": "geometry",
    "title": {
      "bm": "Ruang: Bulatan & Sudut Pedalaman Poligon",
      "en": "Space: Circles & Interior Angles of Polygons"
    },
    "subtitle": {
      "bm": "Pusat, jejari, diameter, lilitan, luas bulatan serta jumlah sudut pedalaman poligon",
      "en": "Centre, radius, diameter, circumference, and area of circles plus interior angles of polygons"
    },
    "dskpCode": "6.1 - 6.3",
    "estimatedMinutes": 35,
    "flashcardCount": 4
  },
  {
    "id": "y6-c7",
    "year": 6,
    "strandId": "coordinates",
    "kssrArea": "relationship-algebra",
    "labId": "coordinates-ratio",
    "title": {
      "bm": "Koordinat, Nisbah, Skala & Kadaran KBAT",
      "en": "Coordinates, Ratio, Scale & HOTS Proportion"
    },
    "subtitle": {
      "bm": "Skala peta dan pelan, pergerakan pada satah Cartes, nisbah berangkai, dan masalah kadaran KBAT",
      "en": "Map and plan scales, movement on the Cartesian plane, combined ratios, and HOTS proportion problems"
    },
    "dskpCode": "7.1 - 7.4",
    "estimatedMinutes": 30,
    "flashcardCount": 4
  },
  {
    "id": "y6-c8",
    "year": 6,
    "strandId": "data",
    "kssrArea": "statistics-probability",
    "labId": "data-probability",
    "title": {
      "bm": "Pengurusan Data & Kebolehjadian Peristiwa",
      "en": "Data Handling & Likelihood of Events"
    },
    "subtitle": {
      "bm": "Sudut dan peratus carta pai serta lima tahap kebolehjadian peristiwa harian",
      "en": "Pie chart angles and percentages plus the five likelihood levels of daily events"
    },
    "dskpCode": "8.1 - 8.3",
    "estimatedMinutes": 30,
    "flashcardCount": 4
  }
];

export const CHAPTER_SUMMARIES_BY_YEAR: Record<YearLevel, ChapterSummary[]> = {
  1: CHAPTER_SUMMARIES.filter((ch) => ch.year === 1),
  2: CHAPTER_SUMMARIES.filter((ch) => ch.year === 2),
  3: CHAPTER_SUMMARIES.filter((ch) => ch.year === 3),
  4: CHAPTER_SUMMARIES.filter((ch) => ch.year === 4),
  5: CHAPTER_SUMMARIES.filter((ch) => ch.year === 5),
  6: CHAPTER_SUMMARIES.filter((ch) => ch.year === 6),
};

export const TOTAL_FLASHCARDS: number = CHAPTER_SUMMARIES.reduce(
  (sum, ch) => sum + ch.flashcardCount,
  0
);

const CHAPTER_SUMMARY_MAP = new Map<string, ChapterSummary>(
  CHAPTER_SUMMARIES.map((ch) => [ch.id, ch])
);

const yearCache = new Map<YearLevel, ChapterData[]>();
const yearPromiseCache = new Map<YearLevel, Promise<ChapterData[]>>();
const chapterCache = new Map<string, ChapterData>();

function shouldSkipPrefetch(): boolean {
  if (typeof navigator === 'undefined') return true;
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return Boolean(conn?.saveData);
}

export function getChapterSummaryById(id: string): ChapterSummary | undefined {
  if (typeof id !== 'string' || id.length === 0) return undefined;
  return CHAPTER_SUMMARY_MAP.get(id);
}

export async function loadYearChapters(year: YearLevel): Promise<ChapterData[]> {
  const cached = yearCache.get(year);
  if (cached) return cached;

  const inflight = yearPromiseCache.get(year);
  if (inflight) return inflight;

  let loader: Promise<ChapterData[]>;
  switch (year) {
    case 1:
      loader = import('./year1').then((m) => m.YEAR1_CHAPTERS);
      break;
    case 2:
      loader = import('./year2').then((m) => m.YEAR2_CHAPTERS);
      break;
    case 3:
      loader = import('./year3').then((m) => m.YEAR3_CHAPTERS);
      break;
    case 4:
      loader = import('./year4').then((m) => m.YEAR4_CHAPTERS);
      break;
    case 5:
      loader = import('./year5').then((m) => m.YEAR5_CHAPTERS);
      break;
    case 6:
      loader = import('./year6').then((m) => m.YEAR6_CHAPTERS);
      break;
    default:
      return [];
  }

  const wrapped = loader
    .then((chapters) => {
      yearCache.set(year, chapters);
      for (const ch of chapters) {
        chapterCache.set(ch.id, ch);
      }
      return chapters;
    })
    .catch((err) => {
      yearPromiseCache.delete(year);
      throw err;
    });

  yearPromiseCache.set(year, wrapped);
  return wrapped;
}

export function getCachedChapterById(id: string): ChapterData | undefined {
  if (typeof id !== 'string' || id.length === 0) return undefined;
  return chapterCache.get(id);
}

export async function loadChapterById(id: string): Promise<ChapterData | undefined> {
  if (typeof id !== 'string' || id.length === 0) return undefined;
  const cached = chapterCache.get(id);
  if (cached) return cached;

  const summary = getChapterSummaryById(id);
  if (!summary) return undefined;

  await loadYearChapters(summary.year);
  return chapterCache.get(id);
}

export function prefetchYearChapters(year: YearLevel): void {
  if (shouldSkipPrefetch()) return;
  if (yearCache.has(year) || yearPromiseCache.has(year)) return;
  void loadYearChapters(year).catch(() => {});
}
