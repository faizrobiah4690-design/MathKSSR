import type { YearNoteVisualMap } from '../../types/math';

export const YEAR3_NOTE_VISUALS: YearNoteVisualMap = {
  // === y3-c1: Nombor Bulat Hingga 10 000 ===
  'y3-c1-n1': {
    noteId: 'y3-c1-n1',
    title: { bm: 'Cerakinan 6 482 (4 Digit)', en: 'Partition 6 482 (4 Digits)' },
    memoryCue: {
      bm: 'Nilai tempat = perkataan (ribu). Nilai digit = angka (6 000)!',
      en: 'Place value = words (thousands). Digit value = number (6 000)!',
    },
    spec: {
      kind: 'place-value-blocks',
      numberLabel: '6 482',
      columns: [
        { place: { bm: 'Ribu', en: 'Th' }, digit: '6', value: '6 000', highlight: true },
        { place: { bm: 'Ratus', en: 'H' }, digit: '4', value: '400' },
        { place: { bm: 'Puluh', en: 'T' }, digit: '8', value: '80' },
        { place: { bm: 'Sa', en: 'O' }, digit: '2', value: '2' },
      ],
      expandedText: '6 482 = 6 000 + 400 + 80 + 2',
    },
  },
  'y3-c1-n2': {
    noteId: 'y3-c1-n2',
    title: { bm: 'Banding Ribu → Ratus → Puluh → Sa', en: 'Compare Th → H → T → O' },
    memoryCue: {
      bm: 'Mulut buaya (< atau >) sentiasa makan nombor lebih besar!',
      en: 'Alligator mouth (< or >) always eats the bigger number!',
    },
    spec: {
      kind: 'comparison-cards',
      columns: [
        {
          heading: { bm: 'Tertib Menaik', en: 'Ascending' },
          badge: '<',
          tone: 'brand',
          points: [
            { bm: 'Banding ribu dahulu', en: 'Check thousands first' },
            { bm: '3 489 < 3 512 (4 < 5)', en: '3 489 < 3 512 (4 < 5)' },
          ],
          example: '3 489 < 3 512 < 4 005',
        },
        {
          heading: { bm: 'Simbol Banding', en: 'Symbols' },
          badge: '< >',
          tone: 'amber',
          points: [
            { bm: '< kurang daripada', en: '< less than' },
            { bm: '> lebih daripada', en: '> greater than' },
          ],
          example: '4 005 > 3 512',
        },
      ],
    },
  },
  'y3-c1-n3': {
    noteId: 'y3-c1-n3',
    title: { bm: 'Bundar 6 482 (3 Sasaran)', en: 'Round 6 482 (3 Places)' },
    memoryCue: {
      bm: 'Cek digit sebelah kanan! 0–4 kekal, 5–9 tambah 1. Kanan jadi 0!',
      en: 'Check digit to right! 0–4 stay, 5–9 add 1. Right becomes 0!',
    },
    spec: {
      kind: 'number-line-jump',
      min: 6000,
      max: 6600,
      step: 200,
      highlights: [
        { value: 6000, label: '6 000', tone: 'amber' },
        { value: 6480, label: '6 480', tone: 'brand' },
        { value: 6482, label: '6 482', tone: 'danger' },
        { value: 6500, label: '6 500', tone: 'amber' },
      ],
      jumps: [
        { from: 6482, to: 6500, label: 'ratus' },
        { from: 6482, to: 6000, label: 'ribu' },
      ],
      caption: {
        bm: '6 482 → 6 480 (puluh) | 6 500 (ratus) | 6 000 (ribu)',
        en: '6 482 → 6 480 (ten) | 6 500 (hundred) | 6 000 (thousand)',
      },
    },
  },

  // === y3-c2: Operasi Asas & Operasi Bergabung ===
  'y3-c2-n1': {
    noteId: 'y3-c2-n1',
    title: { bm: 'Tambah Lazim: 3 678 + 2 547', en: 'Vertical Add: 3 678 + 2 547' },
    memoryCue: {
      bm: 'Susun lajur lurus dari sa! Semak jawapan tolak guna tambah.',
      en: 'Align from ones! Check subtraction using inverse addition.',
    },
    spec: {
      kind: 'operation-steps',
      steps: [
        { badge: '1', title: { bm: 'Sa', en: 'Ones' }, math: '8 + 7 = 15', note: { bm: 'bawa 1', en: 'carry 1' } },
        { badge: '2', title: { bm: 'Puluh', en: 'Tens' }, math: '1 + 7 + 4 = 12', note: { bm: 'bawa 1', en: 'carry 1' } },
        { badge: '3', title: { bm: 'Ratus', en: 'H' }, math: '1 + 6 + 5 = 12', note: { bm: 'bawa 1', en: 'carry 1' } },
        { badge: '4', title: { bm: 'Ribu', en: 'Th' }, math: '1 + 3 + 2 = 6', note: { bm: '= 6 225', en: '= 6 225' } },
      ],
    },
  },
  'y3-c2-n2': {
    noteId: 'y3-c2-n2',
    title: { bm: 'Darab & Bahagi Hingga 10 000', en: 'Multiply & Divide to 10 000' },
    memoryCue: {
      bm: '× 10, 100, 1 000 → tambah 1, 2, atau 3 sifar di hujung kanan!',
      en: '× 10, 100, 1 000 → append 1, 2, or 3 zeros on the right!',
    },
    spec: {
      kind: 'comparison-cards',
      columns: [
        {
          heading: { bm: 'Darab (×)', en: 'Multiply (×)' },
          badge: '× 6',
          tone: 'brand',
          points: [
            { bm: 'Tambah sifar bagi ×10/100/1000', en: 'Add zeros for ×10/100/1000' },
            { bm: 'Bawa nilai ke kiri', en: 'Carry regrouped tens' },
          ],
          example: '458 × 6 = 2 748',
        },
        {
          heading: { bm: 'Bahagi (÷)', en: 'Divide (÷)' },
          badge: '÷ 4',
          tone: 'amber',
          points: [
            { bm: 'Agih sama rata', en: 'Equal sharing' },
            { bm: 'Mula dari digit kiri', en: 'Start from left digit' },
          ],
          example: '5 248 ÷ 4 = 1 312',
        },
      ],
    },
  },
  'y3-c2-n3': {
    noteId: 'y3-c2-n3',
    title: { bm: 'Kiri ke Kanan & Cari Anu (□)', en: 'Left to Right & Unknown (□)' },
    memoryCue: {
      bm: 'Tambah & tolak sama kuat: kira kiri ke kanan! Anu guna songsang.',
      en: 'Add & minus tie: go left to right! Unknown uses inverse.',
    },
    spec: {
      kind: 'operation-steps',
      steps: [
        {
          badge: '1',
          title: { bm: 'Langkah Kiri', en: 'Left Step' },
          math: '4 350 + 1 820 = 6 170',
        },
        {
          badge: '2',
          title: { bm: 'Tolak Seterusnya', en: 'Next Minus' },
          math: '6 170 − 2 495 = 3 675',
        },
        {
          badge: '□',
          title: { bm: 'Cari Anu', en: 'Find Unknown' },
          math: '3 000 − 1 250 = 1 750',
          note: { bm: '□ + 1 250 = 3 000', en: '□ + 1 250 = 3 000' },
        },
      ],
    },
  },

  // === y3-c3: Pecahan, Perpuluhan & Peratus ===
  'y3-c3-n1': {
    noteId: 'y3-c3-n1',
    title: { bm: 'Tak Wajar ↔ Nombor Bercampur', en: 'Improper ↔ Mixed Numbers' },
    memoryCue: {
      bm: '7/4 = 1 penuh (4/4) + 3/4 = 1 3/4! Sentiasa permudahkan.',
      en: '7/4 = 1 whole (4/4) + 3/4 = 1 3/4! Always simplify.',
    },
    spec: {
      kind: 'fraction-model',
      mode: 'bar',
      parts: [
        { label: '4/4 = 1', numerator: 4, denominator: 4 },
        { label: '3/4', numerator: 3, denominator: 4, secondaryLabel: '7/4 = 1 3/4' },
        { label: '7/3 = 2 1/3', numerator: 1, denominator: 3, secondaryLabel: '+ 2 penuh' },
      ],
    },
  },
  'y3-c3-n2': {
    noteId: 'y3-c3-n2',
    title: { bm: 'Petak 100 & Perpuluhan (0.48)', en: '100-Grid & Decimals (0.48)' },
    memoryCue: {
      bm: '48 petak daripada 100 = 0.48! Luruskan titik: 0.48 + 0.37 = 0.85.',
      en: '48 out of 100 squares = 0.48! Align dots: 0.48 + 0.37 = 0.85.',
    },
    spec: {
      kind: 'fraction-model',
      mode: 'grid100',
      parts: [
        { label: '48/100 = 0.48', numerator: 48, denominator: 100, secondaryLabel: '+ 0.37 = 0.85' },
      ],
    },
  },
  'y3-c3-n3': {
    noteId: 'y3-c3-n3',
    title: { bm: 'Jambatan Pecahan-Perpuluhan-%', en: 'Fraction-Decimal-% Bridge' },
    memoryCue: {
      bm: 'Peratus (%) = per seratus! 35/100 = 0.35 = 35% (juga 25%, 50%, 75%).',
      en: 'Percent (%) = per hundred! 35/100 = 0.35 = 35% (also 25%, 50%, 75%).',
    },
    spec: {
      kind: 'fraction-model',
      mode: 'equiv-bridge',
      parts: [
        { label: '25/100 = 25%', numerator: 25, denominator: 100 },
        { label: '50/100 = 50%', numerator: 50, denominator: 100 },
        { label: '75/100 = 75%', numerator: 75, denominator: 100 },
      ],
      bridge: { fraction: '35/100', decimal: '0.35', percent: '35%' },
    },
  },

  // === y3-c4: Wang Hingga RM10 000 ===
  'y3-c4-n1': {
    noteId: 'y3-c4-n1',
    title: { bm: 'Tambah Wang: Luruskan Titik!', en: 'Add Money: Align the Dot!' },
    memoryCue: {
      bm: 'Sentiasa tulis 2 digit sen (.50 / .00). 100 sen = RM1!',
      en: 'Always write 2 sen digits (.50 / .00). 100 sen = RM1!',
    },
    spec: {
      kind: 'operation-steps',
      steps: [
        {
          badge: '1',
          title: { bm: 'Tambah Sen', en: 'Add Sen' },
          math: '.60 + .75 = 1.35',
          note: { bm: 'Bawa RM1 ke kiri', en: 'Carry RM1 left' },
        },
        {
          badge: '2',
          title: { bm: 'Tambah Ringgit', en: 'Add Ringgit' },
          math: '1 + 4 285 + 1 945',
          note: { bm: '= 6 231', en: '= 6 231' },
        },
        {
          badge: 'RM',
          title: { bm: 'Jawapan', en: 'Total' },
          math: 'RM 6 231.35',
        },
      ],
    },
  },
  'y3-c4-n2': {
    noteId: 'y3-c4-n2',
    title: { bm: 'Mata Wang Negara ASEAN', en: 'ASEAN Country Currencies' },
    memoryCue: {
      bm: 'MY=Ringgit, SG/BN=Dollar, TH=Baht, ID=Rupiah, PH=Peso, VN=Dong!',
      en: 'MY=Ringgit, SG/BN=Dollar, TH=Baht, ID=Rupiah, PH=Peso, VN=Dong!',
    },
    spec: {
      kind: 'comparison-cards',
      columns: [
        {
          heading: { bm: 'MY / SG / BN', en: 'MY / SG / BN' },
          badge: 'RM $',
          tone: 'brand',
          points: [
            { bm: 'Malaysia: Ringgit (RM)', en: 'Malaysia: Ringgit (RM)' },
            { bm: 'SG/BN: Dollar (SGD/BND)', en: 'SG/BN: Dollar (SGD/BND)' },
          ],
        },
        {
          heading: { bm: 'TH / ID / PH', en: 'TH / ID / PH' },
          badge: '฿ Rp ₱',
          tone: 'amber',
          points: [
            { bm: 'Thailand: Baht (THB)', en: 'Thailand: Baht (THB)' },
            { bm: 'ID: Rupiah | PH: Peso', en: 'ID: Rupiah | PH: Peso' },
          ],
        },
        {
          heading: { bm: 'VN / KH', en: 'VN / KH' },
          badge: '₫ ៛',
          tone: 'brand',
          points: [
            { bm: 'Vietnam: Dong (VND)', en: 'Vietnam: Dong (VND)' },
            { bm: 'Kemboja: Riel (KHR)', en: 'Cambodia: Riel (KHR)' },
          ],
        },
      ],
    },
  },
  'y3-c4-n3': {
    noteId: 'y3-c4-n3',
    title: { bm: 'Aliran Simpanan & Pelaburan', en: 'Savings & Investment Flow' },
    memoryCue: {
      bm: 'Simpan untuk kecemasan, melabur untuk pulangan atau dividen!',
      en: 'Save for emergencies, invest for returns or dividends!',
    },
    spec: {
      kind: 'money-visual',
      mode: 'flow',
      flowOperator: '→',
      flowNodes: [
        { label: { bm: 'Simpanan', en: 'Savings' }, value: 'Kecemasan', tone: 'brand' },
        { label: { bm: 'Pelaburan', en: 'Investment' }, value: 'Amanah Saham', tone: 'amber' },
        { label: { bm: 'Pulangan', en: 'Returns' }, value: 'Dividen', tone: 'brand' },
      ],
    },
  },

  // === y3-c5: Masa dan Waktu ===
  'y3-c5-n1': {
    noteId: 'y3-c5-n1',
    title: { bm: 'Tangga Masa Sistem 60', en: 'Base-60 Time Staircase' },
    memoryCue: {
      bm: '1 hari = 24 jam, 1 jam = 60 min, 1 min = 60 saat! Feb = 28/29 hari.',
      en: '1 day = 24 h, 1 h = 60 min, 1 min = 60 s! Feb = 28/29 days.',
    },
    spec: {
      kind: 'unit-staircase',
      steps: [
        { unit: 'hari', example: '1 minggu = 7' },
        { unit: 'jam', example: '24 jam' },
        { unit: 'min', example: '60 min' },
        { unit: 'saat', example: '60 saat' },
      ],
      downFactors: ['× 24', '× 60', '× 60'],
      upFactors: ['÷ 24', '÷ 60', '÷ 60'],
      summaryRule: { bm: '1 tahun = 12 bulan (Feb: 28/29)', en: '1 year = 12 months (Feb: 28/29)' },
    },
  },
  'y3-c5-n2': {
    noteId: 'y3-c5-n2',
    title: { bm: 'Tambah Masa: Tukar Setiap 60!', en: 'Add Time: Regroup at 60!' },
    memoryCue: {
      bm: 'Masa guna asas 60, bukan 100! 80 min = 1 jam 20 min.',
      en: 'Time uses base 60, not 100! 80 min = 1 h 20 min.',
    },
    spec: {
      kind: 'clock-timeline',
      mode: 'timeline',
      stops: [
        { label: { bm: 'Mula', en: 'Start' }, time: '2j 45m' },
        { label: { bm: '+ 1j 35m', en: '+ 1h 35m' }, time: '3j 80m' },
        { label: { bm: 'Tukar 60m→1j', en: '60m → 1h' }, time: '4j 20m', highlight: true },
      ],
      durationLabel: { bm: 'Tolak: 5j 15m → 4j 75m', en: 'Minus: 5h 15m → 4h 75m' },
    },
  },
  'y3-c5-n3': {
    noteId: 'y3-c5-n3',
    title: { bm: 'Darab Masa: 4 × 2 min 35 s', en: 'Multiply Time: 4 × 2 min 35 s' },
    memoryCue: {
      bm: 'Darab setiap unit asing, lalu tukar baki ≥ 60 ke unit kiri!',
      en: 'Multiply each unit separately, then regroup ≥ 60 left!',
    },
    spec: {
      kind: 'operation-steps',
      steps: [
        { badge: '1', title: { bm: 'Darab Asing', en: 'Multiply Each' }, math: '8 min 140 s' },
        { badge: '2', title: { bm: 'Tukar Saat', en: 'Convert s' }, math: '140 s = 2 min 20 s', note: { bm: '120 s = 2 min', en: '120 s = 2 min' } },
        { badge: '3', title: { bm: 'Gabung', en: 'Combine' }, math: '10 min 20 s' },
      ],
    },
  },

  // === y3-c6: Panjang, Jisim & Isi Padu ===
  'y3-c6-n1': {
    noteId: 'y3-c6-n1',
    title: { bm: 'Tukar Unit: ×100 & ×1 000', en: 'Convert Units: ×100 & ×1 000' },
    memoryCue: {
      bm: 'Besar → kecil = DARAB (×). Kecil → besar = BAHAGI (÷)!',
      en: 'Big → small = MULTIPLY (×). Small → big = DIVIDE (÷)!',
    },
    spec: {
      kind: 'unit-staircase',
      steps: [
        { unit: 'm / kg / l', example: 'unit besar' },
        { unit: 'cm / g / ml', example: 'unit kecil' },
      ],
      downFactors: ['×100 (m) | ×1000'],
      upFactors: ['÷100 (cm) | ÷1000'],
      summaryRule: { bm: '3 m 45 cm = 345 cm | 4 075 g = 4 kg 75 g', en: '3 m 45 cm = 345 cm | 4 075 g = 4 kg 75 g' },
    },
  },
  'y3-c6-n2': {
    noteId: 'y3-c6-n2',
    title: { bm: 'Tambah Majmuk: 3m 45cm + 2m 80cm', en: 'Add Compound: 3m 45cm + 2m 80cm' },
    memoryCue: {
      bm: '100 cm = 1 m! Jadi 5 m 125 cm = 6 m 25 cm.',
      en: '100 cm = 1 m! So 5 m 125 cm = 6 m 25 cm.',
    },
    spec: {
      kind: 'operation-steps',
      steps: [
        { badge: '1', title: { bm: 'Tambah Unit', en: 'Add Units' }, math: '5 m 125 cm' },
        { badge: '2', title: { bm: 'Kumpul 100 cm', en: 'Regroup 100 cm' }, math: '125 cm = 1 m 25 cm' },
        { badge: '3', title: { bm: 'Jawapan', en: 'Final' }, math: '6 m 25 cm' },
      ],
    },
  },
  'y3-c6-n3': {
    noteId: 'y3-c6-n3',
    title: { bm: 'Bahagi Sukatan Cara Selamat!', en: 'Safe Way to Divide Units!' },
    memoryCue: {
      bm: 'Tukar semua ke unit kecil dahulu (7 200 g), baru bahagi 8 = 900 g!',
      en: 'Convert all to small unit first (7 200 g), then ÷ 8 = 900 g!',
    },
    spec: {
      kind: 'comparison-cards',
      columns: [
        {
          heading: { bm: 'Langkah 1: Tukar g', en: 'Step 1: To grams' },
          badge: '×1000',
          tone: 'brand',
          points: [{ bm: '7 kg 200 g → 7 200 g', en: '7 kg 200 g → 7 200 g' }],
        },
        {
          heading: { bm: 'Langkah 2: Bahagi', en: 'Step 2: Divide' },
          badge: '÷ 8',
          tone: 'amber',
          points: [{ bm: '7 200 g ÷ 8 = 900 g', en: '7 200 g ÷ 8 = 900 g' }],
          example: '900 g',
        },
      ],
    },
  },

  // === y3-c7: Ruang ===
  'y3-c7-n1': {
    noteId: 'y3-c7-n1',
    title: { bm: 'Prisma vs Bukan Prisma', en: 'Prism vs Non-Prism' },
    memoryCue: {
      bm: 'Prisma = 5+ muka rata & 2 tapak sama. Ada lengkung = BUKAN prisma!',
      en: 'Prism = 5+ flat faces & 2 same bases. Curved = NON-prism!',
    },
    spec: {
      kind: 'comparison-cards',
      columns: [
        {
          heading: { bm: 'Prisma', en: 'Prism' },
          badge: '5+',
          tone: 'brand',
          points: [
            { bm: 'Semua permukaan rata', en: 'All flat faces' },
            { bm: '2 tapak sama saiz', en: '2 identical opposite bases' },
          ],
          example: 'Kubus, Kuboid, △-Prisma',
        },
        {
          heading: { bm: 'Bukan Prisma', en: 'Non-Prism' },
          badge: '○',
          tone: 'danger',
          points: [
            { bm: 'Ada permukaan melengkung', en: 'Has curved surface' },
            { bm: 'Sfera, kon, silinder', en: 'Sphere, cone, cylinder' },
          ],
        },
      ],
    },
  },
  'y3-c7-n2': {
    noteId: 'y3-c7-n2',
    title: { bm: 'Sudut Tegak, Tirus & Cakah', en: 'Right, Acute & Obtuse Angles' },
    memoryCue: {
      bm: 'Tegak = 90°, tirus < 90°, cakah 90°–180°! Poligon: 5/6/7/8 sisi.',
      en: 'Right = 90°, acute < 90°, obtuse 90°–180°! Polygons: 5/6/7/8 sides.',
    },
    spec: {
      kind: 'geometry-diagram',
      shape: 'angle',
      angleDeg: 90,
      labels: {
        center: '90° Tegak',
        extra: 'Tirus < 90° | Cakah > 90°',
        bottom: 'Penta(5) Heksa(6) Hepta(7) Okta(8)',
      },
      highlight: 'angle',
    },
  },
  'y3-c7-n3': {
    noteId: 'y3-c7-n3',
    title: { bm: 'Perimeter (Ukur Lilit) vs Luas', en: 'Perimeter vs Area' },
    memoryCue: {
      bm: 'Perimeter = tambah semua sisi luar. Luas = bilang petak 1 cm²!',
      en: 'Perimeter = add outer sides. Area = count 1 cm² squares!',
    },
    spec: {
      kind: 'geometry-diagram',
      shape: 'square',
      labels: {
        top: 'sisi',
        right: 'sisi',
        bottom: 'sisi',
        left: 'sisi',
        center: 'Luas = petak 1 cm²',
        extra: 'Perimeter = 4 × sisi',
      },
      highlight: 'perimeter',
    },
  },

  // === y3-c8: Koordinat & Pengurusan Data ===
  'y3-c8-n1': {
    noteId: 'y3-c8-n1',
    title: { bm: 'Koordinat (x, y): Kanan Dulu!', en: 'Coordinates (x, y): Right First!' },
    memoryCue: {
      bm: 'Masuk kanan (x), baru naik atas (y)! (4, 3) tidak sama dengan (3, 4).',
      en: 'Walk right (x), then climb up (y)! (4, 3) ≠ (3, 4).',
    },
    spec: {
      kind: 'coordinate-ratio',
      mode: 'cartesian',
      gridMax: 5,
      points: [
        { label: '(4, 3)', x: 4, y: 3 },
        { label: '(3, 4)', x: 3, y: 4 },
      ],
    },
  },
  'y3-c8-n2': {
    noteId: 'y3-c8-n2',
    title: { bm: 'Piktograf & Carta Palang Buku', en: 'Book Pictograph & Bar Chart' },
    memoryCue: {
      bm: '1 simbol = 5 buku: Selasa ada 6 simbol → 6 × 5 = 30 buku!',
      en: '1 symbol = 5 books: Tuesday has 6 symbols → 6 × 5 = 30 books!',
    },
    spec: {
      kind: 'data-chart',
      mode: 'bar',
      items: [
        { label: 'Isnin', value: 20 },
        { label: 'Selasa', value: 30, highlight: true },
        { label: 'Rabu', value: 15 },
        { label: 'Khamis', value: 25 },
      ],
      keyText: { bm: '1 simbol piktograf = 5 buku', en: '1 pictograph symbol = 5 books' },
    },
  },
  'y3-c8-n3': {
    noteId: 'y3-c8-n3',
    title: { bm: 'Carta Pai: Jumlah = 100%', en: 'Pie Chart: Total = 100%' },
    memoryCue: {
      bm: 'Sektor paling besar = paling ramai! Separuh bulatan = 1/2 (50%).',
      en: 'Biggest slice = most frequent! Half circle = 1/2 (50%).',
    },
    spec: {
      kind: 'data-chart',
      mode: 'pie',
      items: [
        { label: '½ (50%)', value: 50, highlight: true },
        { label: '¼ (25%)', value: 25 },
        { label: '¼ (25%)', value: 25 },
      ],
    },
  },
};
