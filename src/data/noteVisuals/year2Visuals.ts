import type { YearNoteVisualMap } from '../../types/math';

export const YEAR2_NOTE_VISUALS: YearNoteVisualMap = {
  // === y2-c1: Nombor Bulat Hingga 1000 ===
  'y2-c1-n1': {
    noteId: 'y2-c1-n1',
    title: { bm: 'Cerakinan 684 (Ratus, Puluh, Sa)', en: 'Partition 684 (H, T, O)' },
    memoryCue: {
      bm: 'Jangan tinggal sifar di tengah! 308 = 300 + 0 + 8.',
      en: 'Never drop a middle zero! 308 = 300 + 0 + 8.',
    },
    spec: {
      kind: 'place-value-blocks',
      numberLabel: '684',
      columns: [
        { place: { bm: 'Ratus', en: 'Hundreds' }, digit: '6', value: '600', highlight: true },
        { place: { bm: 'Puluh', en: 'Tens' }, digit: '8', value: '80' },
        { place: { bm: 'Sa', en: 'Ones' }, digit: '4', value: '4' },
      ],
      expandedText: '684 = 600 + 80 + 4',
    },
  },
  'y2-c1-n2': {
    noteId: 'y2-c1-n2',
    title: { bm: 'Banding Nombor 3 Digit', en: 'Compare 3-Digit Numbers' },
    memoryCue: {
      bm: 'Mula kiri ke kanan: ratus → puluh → sa. Lebih digit = lebih besar!',
      en: 'Left to right: hundreds → tens → ones. More digits = bigger!',
    },
    spec: {
      kind: 'comparison-cards',
      columns: [
        {
          heading: { bm: 'Langkah Banding', en: 'Compare Steps' },
          badge: '1→3',
          tone: 'brand',
          points: [
            { bm: '1. Banding ratus dulu', en: '1. Check hundreds first' },
            { bm: '2. Sama? Cek puluh lalu sa', en: '2. Tie? Check tens then ones' },
          ],
          example: '489 < 498 < 512 < 521',
        },
        {
          heading: { bm: 'Bilangan Digit', en: 'Digit Count' },
          badge: '>',
          tone: 'amber',
          points: [
            { bm: '4 digit kalahkan 3 digit', en: '4 digits beat 3 digits' },
            { bm: 'Paling besar = 1000', en: 'Biggest here = 1000' },
          ],
          example: '1000 > 999',
        },
      ],
    },
  },
  'y2-c1-n3': {
    noteId: 'y2-c1-n3',
    title: { bm: 'Bundar 468 (Puluh & Ratus)', en: 'Round 468 (Ten & Hundred)' },
    memoryCue: {
      bm: 'Bundar puluh → tengok sa (8↑). Bundar ratus → tengok puluh (6↑).',
      en: 'Nearest 10 → check ones (8↑). Nearest 100 → check tens (6↑).',
    },
    spec: {
      kind: 'number-line-jump',
      min: 400,
      max: 500,
      step: 25,
      highlights: [
        { value: 468, label: '468', tone: 'brand' },
        { value: 470, label: '470', tone: 'amber' },
        { value: 500, label: '500', tone: 'amber' },
      ],
      jumps: [
        { from: 468, to: 470, label: 'puluh' },
        { from: 468, to: 500, label: 'ratus' },
      ],
      caption: {
        bm: '0–4 kekal turun | 5–9 naik (+1), kanan jadi 0',
        en: '0–4 round down | 5–9 round up (+1), right turns 0',
      },
    },
  },

  // === y2-c2: Tambah, Tolak, Darab & Bahagi (4 notes!) ===
  'y2-c2-n1': {
    noteId: 'y2-c2-n1',
    title: { bm: 'Tambah 3 Digit: 468 + 257', en: '3-Digit Add: 468 + 257' },
    memoryCue: {
      bm: 'Kira dari sa ke kiri. Dapat 10+? Bawa 1 ke lajur sebelah kiri!',
      en: 'Add from ones leftwards. Hit 10+? Carry 1 to the next column!',
    },
    spec: {
      kind: 'operation-steps',
      steps: [
        {
          badge: '1',
          title: { bm: 'Sa', en: 'Ones' },
          math: '8 + 7 = 15',
          note: { bm: 'Tulis 5, bawa 1', en: 'Write 5, carry 1' },
        },
        {
          badge: '2',
          title: { bm: 'Puluh', en: 'Tens' },
          math: '1 + 6 + 5 = 12',
          note: { bm: 'Tulis 2, bawa 1', en: 'Write 2, carry 1' },
        },
        {
          badge: '3',
          title: { bm: 'Ratus', en: 'Hundreds' },
          math: '1 + 4 + 2 = 7',
          note: { bm: 'Jawapan: 725', en: 'Answer: 725' },
        },
      ],
    },
  },
  'y2-c2-n2': {
    noteId: 'y2-c2-n2',
    title: { bm: 'Tolak Pinjam: 634 − 278', en: 'Borrow Subtract: 634 − 278' },
    memoryCue: {
      bm: 'Atas kecil? Pinjam 1 dari kiri! 634 jadi 5 ratus, 12 puluh, 14 sa.',
      en: 'Top too small? Borrow 1 left! 634 becomes 5 H, 12 T, 14 O.',
    },
    spec: {
      kind: 'place-value-blocks',
      numberLabel: '634 − 278 = 356',
      columns: [
        { place: { bm: 'Ratus (6→5)', en: 'H (6→5)' }, digit: '5', value: '5 − 2 = 3', highlight: true },
        { place: { bm: 'Puluh (3→12)', en: 'T (3→12)' }, digit: '12', value: '12 − 7 = 5', highlight: true },
        { place: { bm: 'Sa (4→14)', en: 'O (4→14)' }, digit: '14', value: '14 − 8 = 6', highlight: true },
      ],
      expandedText: '300 + 50 + 6 = 356',
    },
  },
  'y2-c2-n3': {
    noteId: 'y2-c2-n3',
    title: { bm: 'Konsep Darab: 4 × 6 = 24', en: 'Multiply Concept: 4 × 6 = 24' },
    memoryCue: {
      bm: 'Darab 0 selalu 0! Darab 1 kekal sama! 4 × 6 = 6 × 4 = 24.',
      en: 'Times 0 is always 0! Times 1 stays same! 4 × 6 = 6 × 4 = 24.',
    },
    spec: {
      kind: 'array-groups',
      groups: 4,
      perGroup: 6,
      itemShape: 'star',
      expression: '4 × 6 = 24',
      caption: {
        bm: '7 × 0 = 0  |  8 × 1 = 8',
        en: '7 × 0 = 0  |  8 × 1 = 8',
      },
    },
  },
  'y2-c2-n4': {
    noteId: 'y2-c2-n4',
    title: { bm: 'Bahagi Berbaki: 38 ÷ 5', en: 'Divide w/ Remainder: 38 ÷ 5' },
    memoryCue: {
      bm: 'Baki mesti lebih kecil daripada pembahagi! 38 = (7 × 5) + 3.',
      en: 'Remainder must be smaller than divisor! 38 = (7 × 5) + 3.',
    },
    spec: {
      kind: 'array-groups',
      groups: 7,
      perGroup: 5,
      remainder: 3,
      itemShape: 'dot',
      expression: '38 = (7 × 5) + 3',
      caption: {
        bm: 'Tanpa baki: 28 ÷ 4 = 7',
        en: 'No remainder: 28 ÷ 4 = 7',
      },
    },
  },

  // === y2-c3: Pecahan dan Perpuluhan ===
  'y2-c3-n1': {
    noteId: 'y2-c3-n1',
    title: { bm: 'Banding Pecahan Wajar', en: 'Compare Proper Fractions' },
    memoryCue: {
      bm: 'Penyebut sama → atas besar menang! Atas 1 → bawah kecil menang!',
      en: 'Same denominator → bigger top wins! Top 1 → smaller bottom wins!',
    },
    spec: {
      kind: 'comparison-cards',
      columns: [
        {
          heading: { bm: 'Penyebut Sama', en: 'Same Bottom' },
          badge: '5/8',
          tone: 'brand',
          points: [
            { bm: 'Pengangka besar = lebih besar', en: 'Bigger top = bigger slice' },
          ],
          example: '5/8 > 3/8',
        },
        {
          heading: { bm: 'Pengangka ialah 1', en: 'Numerator is 1' },
          badge: '1/3',
          tone: 'amber',
          points: [
            { bm: 'Penyebut kecil = potong besar', en: 'Smaller bottom = bigger piece' },
          ],
          example: '1/3 > 1/6',
        },
      ],
    },
  },
  'y2-c3-n2': {
    noteId: 'y2-c3-n2',
    title: { bm: 'Persepuluh → Perpuluhan', en: 'Tenths → Decimals' },
    memoryCue: {
      bm: 'Bahagi 10 bahagian sama: 1 bahagian = 1/10 = 0.1, 9 bahagian = 0.9!',
      en: 'Split into 10 equal parts: 1 part = 1/10 = 0.1, 9 parts = 0.9!',
    },
    spec: {
      kind: 'fraction-model',
      mode: 'bar',
      parts: [
        { label: '1/10 = 0.1', numerator: 1, denominator: 10 },
        { label: '5/10 = 0.5', numerator: 5, denominator: 10 },
        { label: '9/10 = 0.9', numerator: 9, denominator: 10 },
      ],
    },
  },
  'y2-c3-n3': {
    noteId: 'y2-c3-n3',
    title: { bm: 'Tukar & Banding: 0.5 = 1/2', en: 'Match & Compare: 0.5 = 1/2' },
    memoryCue: {
      bm: 'Tukar ke bentuk sama dulu! 5/10 = 0.5 = 1/2 (separuh).',
      en: 'Convert to the same form first! 5/10 = 0.5 = 1/2 (half).',
    },
    spec: {
      kind: 'fraction-model',
      mode: 'equiv-bridge',
      parts: [
        { label: '5/10 = 1/2', numerator: 5, denominator: 10 },
        { label: '0.8 > 0.6', numerator: 8, denominator: 10 },
      ],
      bridge: { fraction: '5/10 (1/2)', decimal: '0.5', percent: '50%' },
    },
  },

  // === y2-c4: Wang Hingga RM100 ===
  'y2-c4-n1': {
    noteId: 'y2-c4-n1',
    title: { bm: 'Wang Kertas RM20, RM50, RM100', en: 'RM20, RM50 & RM100 Notes' },
    memoryCue: {
      bm: 'RM100 = 2 × RM50. Tulis titik antara ringgit dan sen: RM12.50!',
      en: 'RM100 = 2 × RM50. Put a dot between ringgit & sen: RM12.50!',
    },
    spec: {
      kind: 'money-visual',
      mode: 'notes-coins',
      notes: [20, 50, 100],
      coins: [50],
      totalLabel: 'RM50 = RM20 + RM20 + RM10',
    },
  },
  'y2-c4-n2': {
    noteId: 'y2-c4-n2',
    title: { bm: 'Titik Perpuluhan Wajib Lurus!', en: 'Line Up Decimal Points!' },
    memoryCue: {
      bm: '5 sen mesti tulis .05 (dua digit). Luruskan titik ke bawah!',
      en: '5 sen must be written .05 (two digits). Keep dots lined up!',
    },
    spec: {
      kind: 'operation-steps',
      steps: [
        {
          badge: '1',
          title: { bm: 'Tambah Sen', en: 'Add Sen' },
          math: '.45 + .35 = .80',
          note: { bm: '5+5=10, bawa 1', en: '5+5=10, carry 1' },
        },
        {
          badge: '2',
          title: { bm: 'Tambah Ringgit', en: 'Add Ringgit' },
          math: '36 + 28 = 64',
          note: { bm: '6+8=14, bawa 1', en: '6+8=14, carry 1' },
        },
        {
          badge: '3',
          title: { bm: 'Gabung', en: 'Combine' },
          math: 'RM64.80',
        },
      ],
    },
  },
  'y2-c4-n3': {
    noteId: 'y2-c4-n3',
    title: { bm: 'Darab & Bahagi Wang', en: 'Multiply & Divide Money' },
    memoryCue: {
      bm: 'Banyak barang sama = DARAB (×). Harga 1 barang = BAHAGI (÷).',
      en: 'Many same items = MULTIPLY (×). Price of 1 item = DIVIDE (÷).',
    },
    spec: {
      kind: 'money-visual',
      mode: 'flow',
      flowOperator: '→',
      flowNodes: [
        { label: { bm: '4 barang', en: '4 items' }, value: '4 × RM12 = RM48', tone: 'brand' },
        { label: { bm: 'Agih 6', en: 'Share 6' }, value: 'RM60 ÷ 6 = RM10', tone: 'amber' },
      ],
    },
  },

  // === y2-c5: Masa dan Waktu ===
  'y2-c5-n1': {
    noteId: 'y2-c5-n1',
    title: { bm: 'Lompat 5 Minit pada Jam', en: '5-Minute Jumps on Clock' },
    memoryCue: {
      bm: '1 nombor ke nombor = 5 minit! 12 = 00/60, 3 = 15, 6 = 30, 9 = 45.',
      en: 'Each number gap = 5 min! 12 = 00/60, 3 = 15, 6 = 30, 9 = 45.',
    },
    spec: {
      kind: 'clock-timeline',
      mode: 'clock',
      hour: 1,
      minute: 15,
      shadeSector: 'quarter',
      clockLabel: { bm: '3 × 5 = 15 minit', en: '3 × 5 = 15 minutes' },
    },
  },
  'y2-c5-n2': {
    noteId: 'y2-c5-n2',
    title: { bm: 'Baca Waktu Tepat ke Minit', en: 'Read Exact Minutes' },
    memoryCue: {
      bm: 'Kira lima-lima dulu, lalu tambah senggatan kecil satu-satu!',
      en: 'Count by 5s first, then add tiny single ticks one by one!',
    },
    spec: {
      kind: 'clock-timeline',
      mode: 'timeline',
      stops: [
        { label: { bm: '3 senggatan (3)', en: 'At 3 (15m)' }, time: '4:15' },
        { label: { bm: '+2 senggatan', en: '+2 ticks' }, time: '4:17', highlight: true },
        { label: { bm: 'Contoh lain', en: 'More' }, time: '4:25' },
        { label: { bm: 'Contoh lain', en: 'More' }, time: '8:40' },
      ],
      durationLabel: { bm: '15 + 2 = 17 minit', en: '15 + 2 = 17 minutes' },
    },
  },
  'y2-c5-n3': {
    noteId: 'y2-c5-n3',
    title: { bm: 'Tangga Hari, Jam & Minit', en: 'Days, Hours & Minutes' },
    memoryCue: {
      bm: '1 hari = 24 jam (2 pusingan). 1 jam = 60 min (½ = 30, ¼ = 15).',
      en: '1 day = 24 h (2 turns). 1 h = 60 min (half = 30, quarter = 15).',
    },
    spec: {
      kind: 'unit-staircase',
      steps: [
        { unit: 'hari', example: '1 hari' },
        { unit: 'jam', example: '24 jam' },
        { unit: 'min', example: '60 min' },
      ],
      downFactors: ['× 24', '× 60'],
      upFactors: ['÷ 24', '÷ 60'],
      summaryRule: {
        bm: '¼ jam = 15 min  |  ½ jam = 30 min',
        en: '¼ h = 15 min  |  ½ h = 30 min',
      },
    },
  },

  // === y2-c6: Panjang, Jisim & Isi Padu ===
  'y2-c6-n1': {
    noteId: 'y2-c6-n1',
    title: { bm: 'Unit Panjang: m & cm', en: 'Length Units: m & cm' },
    memoryCue: {
      bm: '1 m = 100 cm! cm untuk pensel/buku, m untuk pintu/bilik darjah.',
      en: '1 m = 100 cm! cm for pencils/books, m for doors/classrooms.',
    },
    spec: {
      kind: 'unit-staircase',
      steps: [
        { unit: 'm', example: 'pintu' },
        { unit: 'cm', example: 'pensel' },
      ],
      downFactors: ['× 100'],
      upFactors: ['÷ 100'],
      summaryRule: { bm: '1 m = 100 cm', en: '1 m = 100 cm' },
    },
  },
  'y2-c6-n2': {
    noteId: 'y2-c6-n2',
    title: { bm: 'Unit Jisim: kg & g', en: 'Mass Units: kg & g' },
    memoryCue: {
      bm: '1 kg = 1000 g! g untuk epal/roti, kg untuk beras/tembikai.',
      en: '1 kg = 1000 g! g for apples/bread, kg for rice/watermelon.',
    },
    spec: {
      kind: 'unit-staircase',
      steps: [
        { unit: 'kg', example: 'beras' },
        { unit: 'g', example: 'epal' },
      ],
      downFactors: ['× 1000'],
      upFactors: ['÷ 1000'],
      summaryRule: { bm: '1 kg = 1000 g', en: '1 kg = 1000 g' },
    },
  },
  'y2-c6-n3': {
    noteId: 'y2-c6-n3',
    title: { bm: 'Trio Unit Piawai (cm, g, ml)', en: 'Unit Trio (cm, g, ml)' },
    memoryCue: {
      bm: 'ml = kotak susu kecil, l = baldi/jag. 1 l = 1000 ml!',
      en: 'ml = small milk pack, l = pail/jug. 1 l = 1000 ml!',
    },
    spec: {
      kind: 'comparison-cards',
      columns: [
        {
          heading: { bm: 'Panjang', en: 'Length' },
          badge: '100',
          tone: 'brand',
          points: [{ bm: '1 m = 100 cm', en: '1 m = 100 cm' }],
        },
        {
          heading: { bm: 'Jisim', en: 'Mass' },
          badge: '1000',
          tone: 'amber',
          points: [{ bm: '1 kg = 1000 g', en: '1 kg = 1000 g' }],
        },
        {
          heading: { bm: 'Isi Padu', en: 'Volume' },
          badge: '1000',
          tone: 'brand',
          points: [{ bm: '1 l = 1000 ml', en: '1 l = 1000 ml' }],
        },
      ],
    },
  },

  // === y2-c7: Bentuk 2D, 3D & Bentangan ===
  'y2-c7-n1': {
    noteId: 'y2-c7-n1',
    title: { bm: 'Ciri 3D: Muka, Tepi, Bucu', en: '3D Faces, Edges, Vertices' },
    memoryCue: {
      bm: 'Kubus & kuboid: 6 muka rata, 12 tepi, 8 bucu. Piramid: 5, 8, 5!',
      en: 'Cube & cuboid: 6 flat faces, 12 edges, 8 vertices. Pyramid: 5, 8, 5!',
    },
    spec: {
      kind: 'geometry-diagram',
      shape: 'cuboid',
      labels: {
        top: '6 muka rata',
        right: '12 tepi',
        bottom: '8 bucu',
        center: 'Kubus / Kuboid',
      },
      highlight: 'volume',
    },
  },
  'y2-c7-n2': {
    noteId: 'y2-c7-n2',
    title: { bm: 'Bentangan Kubus (6 Petak)', en: 'Cube Net (6 Squares)' },
    memoryCue: {
      bm: 'Buka kotak rata = bentangan! Kubus = 6 □, piramid = 1 □ + 4 △.',
      en: 'Unfold a box flat = net! Cube = 6 □, pyramid = 1 □ + 4 △.',
    },
    spec: {
      kind: 'geometry-diagram',
      shape: 'net-cube',
      labels: {
        center: '6 × □',
        extra: 'Piramid = 1 □ + 4 △',
      },
      highlight: 'area',
    },
  },
  'y2-c7-n3': {
    noteId: 'y2-c7-n3',
    title: { bm: 'Sisi & Bucu Bentuk 2D', en: 'Sides & Corners of 2D' },
    memoryCue: {
      bm: '□ semua 4 sisi sama. ▭ 4 sisi lurus. △ 3 sisi. ○ 1 sisi lengkung!',
      en: '□ 4 equal sides. ▭ 4 straight sides. △ 3 sides. ○ 1 curved side!',
    },
    spec: {
      kind: 'comparison-cards',
      columns: [
        {
          heading: { bm: '□ & ▭', en: 'Square & Rect' },
          badge: '4',
          tone: 'brand',
          points: [
            { bm: '4 sisi lurus, 4 bucu', en: '4 straight sides, 4 corners' },
            { bm: '□ semua sisi sama', en: '□ all sides equal' },
          ],
        },
        {
          heading: { bm: '△ & ○', en: 'Triangle & Circle' },
          badge: '3 / 0',
          tone: 'amber',
          points: [
            { bm: '△: 3 sisi lurus, 3 bucu', en: '△: 3 straight sides, 3 corners' },
            { bm: '○: 1 sisi lengkung, 0 bucu', en: '○: 1 curved side, 0 corners' },
          ],
        },
      ],
    },
  },

  // === y2-c8: Pengurusan Data ===
  'y2-c8-n1': {
    noteId: 'y2-c8-n1',
    title: { bm: 'Piktograf Berskala (× Petunjuk)', en: 'Scaled Pictograph (× Key)' },
    memoryCue: {
      bm: 'Semak petunjuk dahulu! Jika 1 simbol = 2, 4 simbol = 4 × 2 = 8!',
      en: 'Check the key first! If 1 symbol = 2, 4 symbols = 4 × 2 = 8!',
    },
    spec: {
      kind: 'data-chart',
      mode: 'pictograph',
      items: [
        { label: '2 sim = 4', value: 2 },
        { label: '3 sim = 6', value: 3 },
        { label: '4 sim = 8', value: 4, highlight: true },
        { label: '5 sim = 10', value: 5 },
      ],
      keyText: { bm: '1 simbol = 2 item (4 × 2 = 8)', en: '1 symbol = 2 items (4 × 2 = 8)' },
    },
  },
  'y2-c8-n2': {
    noteId: 'y2-c8-n2',
    title: { bm: 'Carta Palang: Cek Skala!', en: 'Bar Chart: Check Scale!' },
    memoryCue: {
      bm: 'Tengok paksi nombor naik 1-1, 2-2, atau 5-5 sebelum baca palang!',
      en: 'Check if the axis counts by 1s, 2s, or 5s before reading bars!',
    },
    spec: {
      kind: 'data-chart',
      mode: 'bar',
      items: [
        { label: 'Merah', value: 10 },
        { label: 'Biru', value: 25, highlight: true },
        { label: 'Hijau', value: 15 },
        { label: 'Kuning', value: 20 },
      ],
    },
  },
  'y2-c8-n3': {
    noteId: 'y2-c8-n3',
    title: { bm: 'Beza Tinggi & Rendah Carta', en: 'Find Highest − Lowest' },
    memoryCue: {
      bm: 'Beza = tertinggi tolak terendah! Contoh: 25 − 10 = 15.',
      en: 'Difference = highest minus lowest! Example: 25 − 10 = 15.',
    },
    spec: {
      kind: 'operation-steps',
      steps: [
        {
          badge: '↑',
          title: { bm: 'Paling Tinggi', en: 'Highest' },
          math: '25',
        },
        {
          badge: '↓',
          title: { bm: 'Paling Rendah', en: 'Lowest' },
          math: '10',
        },
        {
          badge: '−',
          title: { bm: 'Cari Beza', en: 'Difference' },
          math: '25 − 10 = 15',
        },
      ],
    },
  },
};
