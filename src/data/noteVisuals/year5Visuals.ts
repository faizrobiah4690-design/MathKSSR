import type { YearNoteVisualMap } from '../../types/math';

export const YEAR5_NOTE_VISUALS: YearNoteVisualMap = {
  'y5-c1-n1': {
    noteId: 'y5-c1-n1',
    title: {
      bm: 'Nilai Tempat & Digit: 748 295',
      en: 'Place & Digit Value: 748 295',
    },
    memoryCue: {
      bm: 'Nilai tempat = perkataan (puluh ribu). Nilai digit = angka (40 000)!',
      en: 'Place value = words (ten thousands). Digit value = number (40 000)!',
    },
    spec: {
      kind: 'place-value-blocks',
      numberLabel: '748 295',
      columns: [
        { place: { bm: 'R. Ribu', en: 'H. Th.' }, digit: '7', value: '700 000', highlight: true },
        { place: { bm: 'P. Ribu', en: 'T. Th.' }, digit: '4', value: '40 000' },
        { place: { bm: 'Ribu', en: 'Th.' }, digit: '8', value: '8 000' },
        { place: { bm: 'Ratus', en: 'Hund.' }, digit: '2', value: '200' },
        { place: { bm: 'Puluh', en: 'Tens' }, digit: '9', value: '90' },
        { place: { bm: 'Sa', en: 'Ones' }, digit: '5', value: '5' },
      ],
      expandedText: '700 000 + 40 000 + 8 000 + 200 + 90 + 5',
    },
  },
  'y5-c1-n2': {
    noteId: 'y5-c1-n2',
    title: {
      bm: 'Nombor Perdana (25 Bawah 100)',
      en: 'Prime Numbers (25 Below 100)',
    },
    memoryCue: {
      bm: '1 bukan perdana! 2 ialah satu-satunya nombor perdana yang genap!',
      en: '1 is NOT prime! 2 is the only even prime number!',
    },
    spec: {
      kind: 'number-line-jump',
      min: 0,
      max: 20,
      step: 2,
      highlights: [
        { value: 1, label: '✕', tone: 'danger' },
        { value: 2, label: '2', tone: 'amber' },
        { value: 3, label: '3', tone: 'brand' },
        { value: 5, label: '5', tone: 'brand' },
        { value: 7, label: '7', tone: 'brand' },
        { value: 11, label: '11', tone: 'brand' },
        { value: 13, label: '13', tone: 'brand' },
        { value: 17, label: '17', tone: 'brand' },
        { value: 19, label: '19', tone: 'brand' },
      ],
      caption: {
        bm: '25 perdana < 100 (2, 3, 5, 7, ..., 89, 97)',
        en: '25 primes < 100 (2, 3, 5, 7, ..., 89, 97)',
      },
    },
  },
  'y5-c1-n3': {
    noteId: 'y5-c1-n3',
    title: {
      bm: 'Tertib Operasi & Bentuk Lazim 6-Digit',
      en: 'Order of Ops & 6-Digit Vertical Add',
    },
    memoryCue: {
      bm: 'Selesai ( ) dahulu, lalu ×÷ kiri ke kanan, akhir sekali +−!',
      en: 'Do ( ) first, then ×÷ left to right, finally +−!',
    },
    spec: {
      kind: 'operation-steps',
      steps: [
        {
          badge: '1',
          title: { bm: 'Kurungan ( )', en: 'Brackets ( )' },
          math: 'Selesai isi dalam ( ) dahulu',
        },
        {
          badge: '2',
          title: { bm: 'Darab / Bahagi', en: 'Multiply / Divide' },
          math: '× dan ÷ dari kiri ke kanan',
        },
        {
          badge: '3',
          title: { bm: 'Contoh Bentuk Lazim', en: 'Standard Add Example' },
          math: '468 750 + 284 690 = 753 440',
        },
      ],
    },
  },
  'y5-c2-n1': {
    noteId: 'y5-c2-n1',
    title: {
      bm: 'Darab Pecahan & Nombor Bercampur',
      en: 'Multiply Fractions & Mixed Numbers',
    },
    memoryCue: {
      bm: 'Tukar nombor bercampur jadi pecahan tak wajar, mansuh silang, baru darab!',
      en: 'Convert mixed to improper, cross-cancel, then multiply!',
    },
    spec: {
      kind: 'operation-steps',
      steps: [
        {
          badge: '1',
          title: { bm: 'Tukar Tak Wajar', en: 'To Improper' },
          math: '1 2/3 × 3/5 = 5/3 × 3/5',
        },
        {
          badge: '2',
          title: { bm: 'Mansuh Bersilang', en: 'Cross-Simplify' },
          math: '5÷5 = 1 | 3÷3 = 1',
          note: { bm: 'Kecilkan sebelum darab', en: 'Simplify before multiplying' },
        },
        {
          badge: '3',
          title: { bm: 'Bentuk Termudah', en: 'Simplest Form' },
          math: '1/1 × 1/1 = 1',
        },
      ],
    },
  },
  'y5-c2-n2': {
    noteId: 'y5-c2-n2',
    title: {
      bm: 'Tambah Perpuluhan Sejajar Lajur',
      en: 'Aligned Decimal Addition',
    },
    memoryCue: {
      bm: 'Pastikan titik perpuluhan lurus menegak dari atas ke bawah!',
      en: 'Keep every decimal point lined up straight vertically!',
    },
    spec: {
      kind: 'operation-steps',
      steps: [
        {
          badge: '1',
          title: { bm: 'Luruskan Titik', en: 'Align Dots' },
          math: '14.685 + 7.468',
        },
        {
          badge: '2',
          title: { bm: 'Tambah Perseribu', en: 'Add Thousandths' },
          math: '5+8=13 | 1+8+6=15 | 1+6+4=11',
        },
        {
          badge: '3',
          title: { bm: 'Hasil Akhir', en: 'Final Result' },
          math: '= 22.153',
          note: { bm: 'Bundar 1 t.p. → 22.2', en: 'Round 1 d.p. → 22.2' },
        },
      ],
    },
  },
  'y5-c2-n3': {
    noteId: 'y5-c2-n3',
    title: {
      bm: 'Peratus Melebihi 100%',
      en: 'Percentages Over 100%',
    },
    memoryCue: {
      bm: 'Lebih dari 1 penuh = lebih dari 100%! Darab perpuluhan dengan 100%.',
      en: 'More than 1 whole = over 100%! Multiply the decimal by 100%.',
    },
    spec: {
      kind: 'fraction-model',
      mode: 'equiv-bridge',
      parts: [
        { label: '1', numerator: 4, denominator: 4, secondaryLabel: '100%' },
        { label: '1/4', numerator: 1, denominator: 4, secondaryLabel: '25%' },
        { label: '1/2', numerator: 1, denominator: 2, secondaryLabel: '50%' },
      ],
      bridge: {
        fraction: '1 1/4',
        decimal: '1.25',
        percent: '125%',
      },
    },
  },
  'y5-c3-n1': {
    noteId: 'y5-c3-n1',
    title: {
      bm: 'Simpanan vs Pelaburan',
      en: 'Savings vs Investment',
    },
    memoryCue: {
      bm: 'Simpanan = selamat & mudah keluar. Pelaburan = untung lebih tapi ada risiko!',
      en: 'Savings = safe & accessible. Investment = higher return with risk!',
    },
    spec: {
      kind: 'comparison-cards',
      columns: [
        {
          heading: { bm: 'Simpanan', en: 'Savings' },
          badge: 'RISIKO RENDAH',
          tone: 'brand',
          points: [
            { bm: 'Wang di akaun bank', en: 'Kept in bank account' },
            { bm: 'Selamat & stabil', en: 'Safe and stable' },
            { bm: 'Mudah keluar kecemasan', en: 'Easy for emergencies' },
          ],
          example: 'Akaun simpanan',
        },
        {
          heading: { bm: 'Pelaburan', en: 'Investment' },
          badge: 'PULANGAN TINGGI',
          tone: 'amber',
          points: [
            { bm: 'Aset atau unit amanah', en: 'Assets or unit trusts' },
            { bm: 'Potensi untung besar', en: 'Higher growth potential' },
            { bm: 'Ada tahap risiko', en: 'Carries some risk' },
          ],
          example: 'Jangka panjang',
        },
      ],
    },
  },
  'y5-c3-n2': {
    noteId: 'y5-c3-n2',
    title: {
      bm: 'Faedah Mudah vs Kompaun (RM10 000, 4%)',
      en: 'Simple vs Compound Interest (RM10 000, 4%)',
    },
    memoryCue: {
      bm: 'Tahun 2 kompaun lebih tinggi (+RM16) kerana faedah atas faedah!',
      en: 'Year 2 compound pays more (+RM16): interest earns interest!',
    },
    spec: {
      kind: 'comparison-cards',
      columns: [
        {
          heading: { bm: 'Faedah Mudah', en: 'Simple Interest' },
          badge: 'POKOK ASAL',
          tone: 'brand',
          points: [
            { bm: 'Thn 1: RM400 → RM10 400', en: 'Yr 1: RM400 → RM10 400' },
            { bm: 'Thn 2: RM400 → RM10 800', en: 'Yr 2: RM400 → RM10 800' },
          ],
          example: 'Kadar × Prinsipal × Thn',
        },
        {
          heading: { bm: 'Faedah Kompaun', en: 'Compound Interest' },
          badge: 'TERKUMPUL',
          tone: 'amber',
          points: [
            { bm: 'Thn 1: RM400 → RM10 400', en: 'Yr 1: RM400 → RM10 400' },
            { bm: 'Thn 2: RM416 → RM10 816', en: 'Yr 2: RM416 → RM10 816' },
          ],
          example: '+RM16 lebih banyak!',
        },
      ],
    },
  },
  'y5-c3-n3': {
    noteId: 'y5-c3-n3',
    title: {
      bm: 'Rumus Dividen & Kesan Kredit',
      en: 'Dividend Formula & Credit Debt',
    },
    memoryCue: {
      bm: 'Dividen = kongsi untung pelabur. Beli secara kredit = wujudkan hutang!',
      en: 'Dividend = investor profit share. Buying on credit creates debt!',
    },
    spec: {
      kind: 'money-visual',
      mode: 'flow',
      flowOperator: '×',
      flowNodes: [
        { label: { bm: 'Modal', en: 'Capital' }, value: 'RM10 000', tone: 'brand' },
        { label: { bm: 'Kadar', en: 'Rate' }, value: '5%', tone: 'amber' },
        { label: { bm: 'Dividen', en: 'Dividend' }, value: 'RM500', tone: 'brand' },
      ],
    },
  },
  'y5-c4-n1': {
    noteId: 'y5-c4-n1',
    title: {
      bm: 'Kira Bilangan Hari Antara Tarikh',
      en: 'Count Days Between Two Dates',
    },
    memoryCue: {
      bm: 'Tahun lompat (2024): Feb ada 29 hari. "Inklusif" = tambah 1 hari!',
      en: 'Leap year (2024): Feb has 29 days. "Inclusive" = add 1 day!',
    },
    spec: {
      kind: 'clock-timeline',
      mode: 'timeline',
      stops: [
        { label: { bm: 'Baki bln 1', en: 'Left M1' }, time: 'Mula', highlight: true },
        { label: { bm: 'Bln penuh', en: 'Full mo.' }, time: '30 / 31 hr' },
        { label: { bm: 'Tarikh akhir', en: 'End date' }, time: 'Tamat', highlight: true },
        { label: { bm: 'Inklusif', en: 'Inclusive' }, time: '+1 hari' },
      ],
      durationLabel: {
        bm: '31 hr: Jan, Mac, Mei, Jul, Ogs, Okt, Dis',
        en: '31 d: Jan, Mar, May, Jul, Aug, Oct, Dec',
      },
    },
  },
  'y5-c4-n2': {
    noteId: 'y5-c4-n2',
    title: {
      bm: 'Tangga Unit Masa Pecahan & Perpuluhan',
      en: 'Fraction & Decimal Time Ladder',
    },
    memoryCue: {
      bm: 'Masa guna 60, 24, 12, 10, 100! 3/4 jam = 45 min, 1 1/4 hari = 30 jam.',
      en: 'Time uses 60, 24, 12, 10, 100! 3/4 hr = 45 min, 1 1/4 d = 30 h.',
    },
    spec: {
      kind: 'unit-staircase',
      steps: [
        { unit: 'abad', example: '1.4 abad' },
        { unit: 'dekad', example: '3.6 dekad' },
        { unit: 'tahun', example: '2½ tahun' },
        { unit: 'bulan', example: '30 bln' },
      ],
      downFactors: ['×10', '×10', '×12'],
      upFactors: ['÷10', '÷10', '÷12'],
      summaryRule: {
        bm: 'Jam→min ×60 | Hari→jam ×24',
        en: 'Hour→min ×60 | Day→hour ×24',
      },
    },
  },
  'y5-c4-n3': {
    noteId: 'y5-c4-n3',
    title: {
      bm: 'Operasi Masa: Samakan Unit Dahulu',
      en: 'Time Ops: Match Units First',
    },
    memoryCue: {
      bm: 'Awas perangkap! 0.5 jam = 30 minit, BUKAN 50 minit!',
      en: 'Watch the trap! 0.5 hour = 30 minutes, NOT 50 minutes!',
    },
    spec: {
      kind: 'operation-steps',
      steps: [
        {
          badge: '1',
          title: { bm: 'Tukar Abad ke Tahun', en: 'Centuries to Years' },
          math: '1.5 abad = 1.5 × 100 = 150 thn',
        },
        {
          badge: '2',
          title: { bm: 'Tukar Dekad ke Tahun', en: 'Decades to Years' },
          math: '2 dekad = 2 × 10 = 20 thn',
        },
        {
          badge: '3',
          title: { bm: 'Tambah Unit Sama', en: 'Add Matching Units' },
          math: '150 + 20 = 170 tahun',
        },
      ],
      caution: {
        bm: '0.5 jam × 60 = 30 minit (bukan 50 minit).',
        en: '0.5 h × 60 = 30 minutes (not 50 minutes).',
      },
    },
  },
  'y5-c5-n1': {
    noteId: 'y5-c5-n1',
    title: {
      bm: 'Panjang: Pecahan & Perpuluhan Metrik',
      en: 'Metric Length: Fractions & Decimals',
    },
    memoryCue: {
      bm: '1/2 km = 0.5 km = 500 m | 3/4 m = 75 cm | 2/5 cm = 4 mm!',
      en: '1/2 km = 0.5 km = 500 m | 3/4 m = 75 cm | 2/5 cm = 4 mm!',
    },
    spec: {
      kind: 'unit-staircase',
      steps: [
        { unit: 'km', example: '½ km' },
        { unit: 'm', example: '500 m' },
        { unit: 'cm', example: '75 cm' },
        { unit: 'mm', example: '4 mm' },
      ],
      downFactors: ['×1 000', '×100', '×10'],
      upFactors: ['÷1 000', '÷100', '÷10'],
      summaryRule: {
        bm: '5/8 kg = 625 g · 1/4 l = 250 ml',
        en: '5/8 kg = 625 g · 1/4 l = 250 ml',
      },
    },
  },
  'y5-c5-n2': {
    noteId: 'y5-c5-n2',
    title: {
      bm: 'Operasi Jisim 3 Tempat Perpuluhan',
      en: 'Mass Operations (3 Decimal Places)',
    },
    memoryCue: {
      bm: '1 kg = 1 000 g & 1 l = 1 000 ml: anjak titik 3 tempat!',
      en: '1 kg = 1 000 g & 1 l = 1 000 ml: shift decimal 3 places!',
    },
    spec: {
      kind: 'operation-steps',
      steps: [
        {
          badge: '1',
          title: { bm: 'Pastikan Unit Sama', en: 'Match the Unit' },
          math: '12.650 kg + 8.785 kg',
        },
        {
          badge: '2',
          title: { bm: 'Kumpul Semula', en: 'Regroup Columns' },
          math: '650 + 785 = 1 435 g',
          note: { bm: '1 000 g → +1 kg', en: '1 000 g → +1 kg' },
        },
        {
          badge: '3',
          title: { bm: 'Jumlah Jisim', en: 'Total Mass' },
          math: '= 21.435 kg',
        },
      ],
    },
  },
  'y5-c5-n3': {
    noteId: 'y5-c5-n3',
    title: {
      bm: 'Pecahan Perlapan Penting (1/8)',
      en: 'Key Eighth Equivalents (1/8)',
    },
    memoryCue: {
      bm: 'Hafal sifir 125! 1/8 = 0.125, 3/8 = 0.375, 5/8 = 0.625, 7/8 = 0.875!',
      en: 'Remember 125s! 1/8 = 0.125, 3/8 = 0.375, 5/8 = 0.625, 7/8 = 0.875!',
    },
    spec: {
      kind: 'fraction-model',
      mode: 'bar',
      parts: [
        { label: '1/8', numerator: 1, denominator: 8, secondaryLabel: '0.125' },
        { label: '3/8', numerator: 3, denominator: 8, secondaryLabel: '0.375' },
        { label: '5/8', numerator: 5, denominator: 8, secondaryLabel: '0.625' },
        { label: '7/8', numerator: 7, denominator: 8, secondaryLabel: '0.875' },
      ],
    },
  },
  'y5-c6-n1': {
    noteId: 'y5-c6-n1',
    title: {
      bm: 'Poligon Sekata: Heksagon 120°',
      en: 'Regular Polygon: Hexagon 120°',
    },
    memoryCue: {
      bm: 'Semua sisi & sudut sama! 3→60°, 4→90°, 5→108°, 6→120°, 8→135°.',
      en: 'All sides & angles equal! 3→60°, 4→90°, 5→108°, 6→120°, 8→135°.',
    },
    spec: {
      kind: 'geometry-diagram',
      shape: 'polygon',
      sides: 6,
      labels: {
        top: '6 sisi = 6 simetri',
        center: '120°',
        bottom: 'Jumlah sudut 720°',
      },
      highlight: 'angle',
    },
  },
  'y5-c6-n2': {
    noteId: 'y5-c6-n2',
    title: {
      bm: 'Perimeter & Luas Bentuk Gabungan',
      en: 'Composite Perimeter & Area',
    },
    memoryCue: {
      bm: 'Perimeter = sisi LUAR sahaja (jangan kira garis cantuman dalam)!',
      en: 'Perimeter = OUTER edges only (skip shared inner edges)!',
    },
    spec: {
      kind: 'geometry-diagram',
      shape: 'composite-L',
      labels: {
        top: 'Potong jadi 2',
        center: 'L = L1 + L2',
        bottom: 'P = jumlah sisi LUAR',
      },
      highlight: 'perimeter',
    },
  },
  'y5-c6-n3': {
    noteId: 'y5-c6-n3',
    title: {
      bm: 'Isi Padu Gabungan Pepejal',
      en: 'Volume of Composite Solids',
    },
    memoryCue: {
      bm: 'Bahagikan kepada blok tak bertindih, kira V = p×l×t, lalu tambah!',
      en: 'Split into non-overlapping blocks, find V = l×w×h, then add!',
    },
    spec: {
      kind: 'geometry-diagram',
      shape: 'cuboid',
      labels: {
        bottom: 'p',
        right: 'l',
        left: 't',
        center: 'V = V1 + V2',
        extra: 'unit: cm³ / m³',
      },
      highlight: 'volume',
    },
  },
  'y5-c7-n1': {
    noteId: 'y5-c7-n1',
    title: {
      bm: 'Jarak Mengufuk & Mencancang',
      en: 'Horizontal & Vertical Distance',
    },
    memoryCue: {
      bm: 'Mengufuk = tolak nilai x. Mencancang = tolak nilai y!',
      en: 'Horizontal = subtract x values. Vertical = subtract y values!',
    },
    spec: {
      kind: 'coordinate-ratio',
      mode: 'cartesian',
      gridMax: 6,
      points: [
        { label: 'A(1,2)', x: 1, y: 2 },
        { label: 'B(5,5)', x: 5, y: 5 },
      ],
      showDistance: true,
    },
  },
  'y5-c7-n2': {
    noteId: 'y5-c7-n2',
    title: {
      bm: 'Nisbah Bahagian & Keseluruhan',
      en: 'Part-to-Part & Part-to-Whole Ratio',
    },
    memoryCue: {
      bm: 'Merah 3, Biru 5 (Jumlah 8): 3:5, 3:8, 8:5. Permudah: 18:24 = 3:4!',
      en: 'Red 3, Blue 5 (Total 8): 3:5, 3:8, 8:5. Simplify: 18:24 = 3:4!',
    },
    spec: {
      kind: 'coordinate-ratio',
      mode: 'ratio-tape',
      ratioLeft: { label: { bm: 'Merah', en: 'Red' }, count: 3 },
      ratioRight: { label: { bm: 'Biru', en: 'Blue' }, count: 5 },
      ratioSummary: '3 : 5 (Jum. 8)',
    },
  },
  'y5-c7-n3': {
    noteId: 'y5-c7-n3',
    title: {
      bm: 'Kadaran Kaedah Unitari',
      en: 'Proportion by Unitary Method',
    },
    memoryCue: {
      bm: 'Cari nilai 1 unit dengan BAHAGI, lalu DARAB bilangan dikehendaki!',
      en: 'Find 1 unit by DIVIDING, then MULTIPLY by the needed count!',
    },
    spec: {
      kind: 'operation-steps',
      steps: [
        {
          badge: '1',
          title: { bm: 'Bahagi Cari 1 Unit', en: 'Divide for 1 Unit' },
          math: '1 unit = Jumlah ÷ Bilangan',
        },
        {
          badge: '2',
          title: { bm: 'Darab Cari Target', en: 'Multiply for Target' },
          math: 'k unit = (1 unit) × k',
        },
      ],
    },
  },
  'y5-c8-n1': {
    noteId: 'y5-c8-n1',
    title: {
      bm: 'Mentafsir Carta Pai (100%)',
      en: 'Interpreting Pie Charts (100%)',
    },
    memoryCue: {
      bm: 'Semua sektor mesti jumlah 100%! Nilai = Peratus × Jumlah data.',
      en: 'All sectors always sum to 100%! Value = Percent × Total data.',
    },
    spec: {
      kind: 'data-chart',
      mode: 'pie',
      items: [
        { label: '40%', value: 40, highlight: true },
        { label: '25%', value: 25 },
        { label: '20%', value: 20 },
        { label: '15%', value: 15 },
      ],
      keyText: { bm: 'Jumlah sektor = 100%', en: 'Total sectors = 100%' },
    },
  },
  'y5-c8-n2': {
    noteId: 'y5-c8-n2',
    title: {
      bm: 'Mod, Median, Min & Julat',
      en: 'Mode, Median, Mean & Range',
    },
    memoryCue: {
      bm: 'Mod = paling kerap. Median = tengah. Min = purata. Julat = maks − min!',
      en: 'Mode = most often. Median = middle. Mean = average. Range = max − min!',
    },
    spec: {
      kind: 'data-chart',
      mode: 'stats-tiles',
      stats: {
        values: [4, 6, 6, 8, 11],
        highlightLabel: {
          bm: 'Mod 6 · Med 6 · Min 7',
          en: 'Mode 6 · Med 6 · Mean 7',
        },
        formula: 'Min = 35÷5 = 7 | Julat = 11−4 = 7',
      },
    },
  },
  'y5-c8-n3': {
    noteId: 'y5-c8-n3',
    title: {
      bm: 'Median untuk Bilangan Data Genap',
      en: 'Median for Even Data Count',
    },
    memoryCue: {
      bm: 'Susun dahulu! Ada 2 nombor di tengah? Tambah lalu bahagi 2!',
      en: 'Sort first! Two numbers in the middle? Add them and divide by 2!',
    },
    spec: {
      kind: 'operation-steps',
      steps: [
        {
          badge: '1',
          title: { bm: 'Susun Menaik', en: 'Sort Ascending' },
          math: '4, [6, 8], 10',
          note: { bm: 'Bilangan genap = 4 data', en: 'Even count = 4 values' },
        },
        {
          badge: '2',
          title: { bm: 'Purata 2 Tengah', en: 'Average Middle Two' },
          math: '(6 + 8) ÷ 2 = 14 ÷ 2 = 7',
        },
      ],
    },
  },
};
