import type { YearNoteVisualMap } from '../../types/math';

export const YEAR4_NOTE_VISUALS: YearNoteVisualMap = {
  'y4-c1-n1': {
    noteId: 'y4-c1-n1',
    title: {
      bm: 'Nilai Tempat Puluh Ribu: 64 829',
      en: 'Ten Thousands Place Value: 64 829',
    },
    memoryCue: {
      bm: 'Nombor genap tamat 0, 2, 4, 6, 8; ganjil tamat 1, 3, 5, 7, 9.',
      en: 'Even ends in 0, 2, 4, 6, 8; odd ends in 1, 3, 5, 7, 9.',
    },
    spec: {
      kind: 'place-value-blocks',
      numberLabel: '64 829',
      columns: [
        { place: { bm: 'P. Ribu', en: 'Ten Th.' }, digit: '6', value: '60 000', highlight: true },
        { place: { bm: 'Ribu', en: 'Th.' }, digit: '4', value: '4 000' },
        { place: { bm: 'Ratus', en: 'Hund.' }, digit: '8', value: '800' },
        { place: { bm: 'Puluh', en: 'Tens' }, digit: '2', value: '20' },
        { place: { bm: 'Sa', en: 'Ones' }, digit: '9', value: '9', highlight: true },
      ],
      expandedText: '60 000 + 4 000 + 800 + 20 + 9 (Ganjil / Odd)',
    },
  },
  'y4-c1-n2': {
    noteId: 'y4-c1-n2',
    title: {
      bm: 'Tambah 5-Digit Kumpul Semula',
      en: '5-Digit Addition with Regrouping',
    },
    memoryCue: {
      bm: 'Mula dari lajur sa di kanan, bawa 1 bila jumlah 10 atau lebih!',
      en: 'Start at ones on the right, carry 1 whenever the sum hits 10+!',
    },
    spec: {
      kind: 'operation-steps',
      steps: [
        {
          badge: '1',
          title: { bm: 'Sa & Puluh', en: 'Ones & Tens' },
          math: '5 + 9 = 14 → tulis 4, bawa 1',
          note: { bm: 'Puluh: 1 + 7 + 4 = 12', en: 'Tens: 1 + 7 + 4 = 12' },
        },
        {
          badge: '2',
          title: { bm: 'Ratus & Ribu', en: 'Hund. & Th.' },
          math: '1+8+5 = 14 | 1+6+8 = 15',
          note: { bm: 'Susun lajur selari', en: 'Keep columns aligned' },
        },
        {
          badge: '3',
          title: { bm: 'Puluh Ribu', en: 'Ten Thousands' },
          math: '1 + 4 + 2 = 7 → 75 424',
        },
      ],
      caution: {
        bm: 'Bundar puluh ribu: semak digit ribu (≥5 tambah 1).',
        en: 'Round ten thousands: check thousands digit (≥5 add 1).',
      },
    },
  },
  'y4-c1-n3': {
    noteId: 'y4-c1-n3',
    title: {
      bm: 'Tertib Operasi: Kurungan, ×÷, +−',
      en: 'Order of Operations: ( ), ×÷, +−',
    },
    memoryCue: {
      bm: 'Utamakan kurungan, kemudian darab/bahagi, akhir sekali tambah/tolak!',
      en: 'Brackets first, then multiply/divide, finally add/subtract!',
    },
    spec: {
      kind: 'operation-steps',
      steps: [
        {
          badge: '1',
          title: { bm: 'Cari × atau ÷', en: 'Do × or ÷ First' },
          math: '320 × 15 = 4 800',
          note: { bm: 'Lebih kuat daripada +', en: 'Higher priority than +' },
        },
        {
          badge: '2',
          title: { bm: 'Salin & Tambah', en: 'Copy & Add' },
          math: '2 450 + 4 800 = 7 250',
          note: { bm: 'Kiri ke kanan', en: 'Left to right' },
        },
      ],
      caution: {
        bm: 'Jangan kira 2 450 + 320 dahulu!',
        en: 'Do NOT calculate 2 450 + 320 first!',
      },
    },
  },
  'y4-c2-n1': {
    noteId: 'y4-c2-n1',
    title: {
      bm: 'Nombor Bercampur ke Pecahan Tak Wajar',
      en: 'Mixed Number to Improper Fraction',
    },
    memoryCue: {
      bm: 'Bawah darab tepi, tambah atas: (3 × 5) + 2 = 17/5!',
      en: 'Bottom times whole, plus top: (3 × 5) + 2 = 17/5!',
    },
    spec: {
      kind: 'fraction-model',
      mode: 'bar',
      parts: [
        { label: '1', numerator: 5, denominator: 5, secondaryLabel: '5/5' },
        { label: '1', numerator: 5, denominator: 5, secondaryLabel: '5/5' },
        { label: '1', numerator: 5, denominator: 5, secondaryLabel: '5/5' },
        { label: '2/5', numerator: 2, denominator: 5, secondaryLabel: '17/5' },
      ],
    },
  },
  'y4-c2-n2': {
    noteId: 'y4-c2-n2',
    title: {
      bm: 'Sejajarkan Titik Perpuluhan (Perseribu)',
      en: 'Align Decimal Points (Thousandths)',
    },
    memoryCue: {
      bm: 'Boleh tambah sifar di hujung kanan (24.3 = 24.300) supaya sejajar!',
      en: 'Pad trailing zeros on the right (24.3 = 24.300) to align!',
    },
    spec: {
      kind: 'operation-steps',
      steps: [
        {
          badge: '1',
          title: { bm: 'Sejajarkan Titik', en: 'Line Up Dots' },
          math: '12.458 + 7.694',
          note: { bm: 'Sama lajur perseribu', en: 'Same thousandths column' },
        },
        {
          badge: '2',
          title: { bm: 'Tambah Dari Kanan', en: 'Add Right to Left' },
          math: '8+4=12 | 1+5+9=15 | 1+4+6=11',
        },
        {
          badge: '3',
          title: { bm: 'Letak Titik Sejajar', en: 'Drop the Dot' },
          math: '= 20.152',
        },
      ],
    },
  },
  'y4-c2-n3': {
    noteId: 'y4-c2-n3',
    title: {
      bm: 'Tukar Pecahan, Perpuluhan & Peratus',
      en: 'Fraction, Decimal & Percent Bridge',
    },
    memoryCue: {
      bm: 'Peratus bermaksud per 100: 20% × 150 = (20/100) × 150 = 30.',
      en: 'Percent means out of 100: 20% × 150 = (20/100) × 150 = 30.',
    },
    spec: {
      kind: 'fraction-model',
      mode: 'equiv-bridge',
      parts: [
        { label: '1/5', numerator: 1, denominator: 5, secondaryLabel: '20%' },
        { label: '3/4', numerator: 3, denominator: 4, secondaryLabel: '75%' },
        { label: '3/10', numerator: 3, denominator: 10, secondaryLabel: '30%' },
      ],
      bridge: {
        fraction: '1/5',
        decimal: '0.2',
        percent: '20%',
      },
    },
  },
  'y4-c3-n1': {
    noteId: 'y4-c3-n1',
    title: {
      bm: 'Tambah Wang Hingga RM100 000',
      en: 'Adding Money up to RM100 000',
    },
    memoryCue: {
      bm: 'Titik sen sentiasa lurus satu garis sebelum kira ringgit!',
      en: 'Keep the sen decimal point lined up straight before adding RM!',
    },
    spec: {
      kind: 'money-visual',
      mode: 'flow',
      flowOperator: '+',
      flowNodes: [
        { label: { bm: 'Nilai 1', en: 'Value 1' }, value: 'RM34 650.40', tone: 'brand' },
        { label: { bm: 'Nilai 2', en: 'Value 2' }, value: 'RM18 795.85', tone: 'amber' },
        { label: { bm: 'Jumlah', en: 'Total' }, value: 'RM53 446.25', tone: 'brand' },
      ],
    },
  },
  'y4-c3-n2': {
    noteId: 'y4-c3-n2',
    title: {
      bm: 'Bajet Bijak: Keperluan vs Kehendak',
      en: 'Smart Budget: Needs vs Wants',
    },
    memoryCue: {
      bm: 'Simpanan = Pendapatan − Perbelanjaan. Penuhi keperluan dahulu!',
      en: 'Savings = Income − Expenses. Cover needs before wants!',
    },
    spec: {
      kind: 'comparison-cards',
      columns: [
        {
          heading: { bm: 'Keperluan', en: 'Needs' },
          badge: 'WAJIB / MUST',
          tone: 'brand',
          points: [
            { bm: 'Makanan berkhasiat', en: 'Healthy food' },
            { bm: 'Rumah & pakaian asas', en: 'Shelter & basic clothes' },
            { bm: 'Buku & pendidikan', en: 'Books & education' },
          ],
          example: 'Utama dalam bajet',
        },
        {
          heading: { bm: 'Kehendak', en: 'Wants' },
          badge: 'PILIHAN / EXTRA',
          tone: 'amber',
          points: [
            { bm: 'Permainan & gajet', en: 'Toys & gadgets' },
            { bm: 'Hiburan mewah', en: 'Luxury treats' },
            { bm: 'Beli jika ada lebihan', en: 'Buy only after saving' },
          ],
          example: 'Tunda jika perlu',
        },
      ],
    },
  },
  'y4-c3-n3': {
    noteId: 'y4-c3-n3',
    title: {
      bm: 'Mata Wang Dunia & Cara Bayar',
      en: 'World Currencies & Payment Ways',
    },
    memoryCue: {
      bm: 'Debit tolak duit sendiri; kredit ialah pinjaman bank bulanan!',
      en: 'Debit uses your bank balance; credit is a monthly bank loan!',
    },
    spec: {
      kind: 'comparison-cards',
      columns: [
        {
          heading: { bm: 'Tunai / Debit', en: 'Cash / Debit' },
          badge: 'TERUS / DIRECT',
          tone: 'brand',
          points: [
            { bm: 'Wang kertas & syiling', en: 'Notes and coins' },
            { bm: 'Debit tolak baki bank', en: 'Debit deducts balance' },
            { bm: 'E-dompet guna kod QR', en: 'E-wallet uses QR code' },
          ],
          example: 'USD · GBP · EUR · JPY',
        },
        {
          heading: { bm: 'Kad Kredit', en: 'Credit Card' },
          badge: 'PINJAMAN / LOAN',
          tone: 'danger',
          points: [
            { bm: 'Pinjam jangka pendek', en: 'Short-term bank loan' },
            { bm: 'Bil dibayar tiap bulan', en: 'Billed every month' },
            { bm: 'Caj jika lambat bayar', en: 'Fee if paid late' },
          ],
          example: 'Guna berdisiplin',
        },
      ],
    },
  },
  'y4-c4-n1': {
    noteId: 'y4-c4-n1',
    title: {
      bm: 'Tukar Sistem 12 Jam ke 24 Jam',
      en: 'Convert 12-Hour to 24-Hour Time',
    },
    memoryCue: {
      bm: 'Waktu p.m. (1:00–11:59): tambah 12 pada jam! 4:45 p.m. = Jam 1645.',
      en: 'For p.m. (1:00–11:59), add 12 to the hour! 4:45 p.m. = 1645 h.',
    },
    spec: {
      kind: 'clock-timeline',
      mode: 'timeline',
      stops: [
        { label: { bm: '12:15 a.m.', en: '12:15 a.m.' }, time: '0015' },
        { label: { bm: '9:20 a.m.', en: '9:20 a.m.' }, time: '0920' },
        { label: { bm: '12:30 p.m.', en: '12:30 p.m.' }, time: '1230' },
        { label: { bm: '4:45 p.m.', en: '4:45 p.m.' }, time: '1645', highlight: true },
        { label: { bm: '9:15 p.m.', en: '9:15 p.m.' }, time: '2115' },
      ],
      durationLabel: { bm: '+12 jam untuk 1–11 p.m.', en: '+12 hours for 1–11 p.m.' },
    },
  },
  'y4-c4-n2': {
    noteId: 'y4-c4-n2',
    title: {
      bm: 'Kira Tempoh Masa (Tamat − Mula)',
      en: 'Find Duration (End − Start)',
    },
    memoryCue: {
      bm: 'Tukar kedua-dua waktu ke 24 jam supaya tak keliru a.m. / p.m.!',
      en: 'Convert both times to 24-hour format to avoid a.m./p.m. mix-ups!',
    },
    spec: {
      kind: 'clock-timeline',
      mode: 'timeline',
      stops: [
        { label: { bm: 'Mula', en: 'Start' }, time: 'Jam 0920', highlight: true },
        { label: { bm: 'Tengah', en: 'Check' }, time: 'Jam 1220' },
        { label: { bm: 'Tamat', en: 'End' }, time: 'Jam 1645', highlight: true },
      ],
      durationLabel: {
        bm: '1645 − 0920 = 7 jam 25 minit',
        en: '1645 − 0920 = 7 h 25 min',
      },
    },
  },
  'y4-c4-n3': {
    noteId: 'y4-c4-n3',
    title: {
      bm: 'Tangga Abad, Dekad, Tahun & Bulan',
      en: 'Century, Decade, Year & Month Ladder',
    },
    memoryCue: {
      bm: '1 abad = 10 dekad = 100 tahun. Pinjam 1 minggu = 7 hari!',
      en: '1 century = 10 decades = 100 years. Borrow 1 week = 7 days!',
    },
    spec: {
      kind: 'unit-staircase',
      steps: [
        { unit: 'abad', example: '1 abad' },
        { unit: 'dekad', example: '10 dekad' },
        { unit: 'tahun', example: '100 tahun' },
        { unit: 'bulan', example: '1 200 bln' },
      ],
      downFactors: ['×10', '×10', '×12'],
      upFactors: ['÷10', '÷10', '÷12'],
      summaryRule: {
        bm: '1 minggu = 7 hari | Turun darab, naik bahagi',
        en: '1 week = 7 days | Down multiply, up divide',
      },
    },
  },
  'y4-c5-n1': {
    noteId: 'y4-c5-n1',
    title: {
      bm: 'Tangga Panjang: km, m, cm, mm',
      en: 'Length Ladder: km, m, cm, mm',
    },
    memoryCue: {
      bm: 'Turun tangga DARAB; naik tangga BAHAGI. 1 kg = 1 000 g; 1 l = 1 000 ml!',
      en: 'Step down MULTIPLY; step up DIVIDE. 1 kg = 1 000 g; 1 l = 1 000 ml!',
    },
    spec: {
      kind: 'unit-staircase',
      steps: [
        { unit: 'km', example: '8 km' },
        { unit: 'm', example: '8 000 m' },
        { unit: 'cm', example: '540 cm' },
        { unit: 'mm', example: '96 mm' },
      ],
      downFactors: ['×1 000', '×100', '×10'],
      upFactors: ['÷1 000', '÷100', '÷10'],
      summaryRule: {
        bm: '1 cm = 10 mm · 1 m = 100 cm · 1 km = 1 000 m',
        en: '1 cm = 10 mm · 1 m = 100 cm · 1 km = 1 000 m',
      },
    },
  },
  'y4-c5-n2': {
    noteId: 'y4-c5-n2',
    title: {
      bm: 'Operasi Bergabung km dan m',
      en: 'Combined Operations in km & m',
    },
    memoryCue: {
      bm: 'Setiap 1 000 m kumpul jadi 1 km sebelum tolak atau bahagi!',
      en: 'Regroup every 1 000 m into 1 km before subtracting or dividing!',
    },
    spec: {
      kind: 'operation-steps',
      steps: [
        {
          badge: '1',
          title: { bm: 'Tambah Dahulu', en: 'Add First' },
          math: '8 km 450 m + 3 km 820 m',
          note: { bm: '= 11 km 1 270 m = 12 km 270 m', en: '= 11 km 1 270 m = 12 km 270 m' },
        },
        {
          badge: '2',
          title: { bm: 'Tolak (Pinjam 1 km)', en: 'Subtract (Borrow 1 km)' },
          math: '12 km 270 m − 4 km 900 m',
          note: { bm: '= 11 km 1 270 m − 4 km 900 m', en: '= 11 km 1 270 m − 4 km 900 m' },
        },
        {
          badge: '3',
          title: { bm: 'Jawapan Akhir', en: 'Final Answer' },
          math: '= 7 km 370 m',
        },
      ],
    },
  },
  'y4-c5-n3': {
    noteId: 'y4-c5-n3',
    title: {
      bm: 'Bilangan Digit Unit Kecil',
      en: 'Digit Width for Small Units',
    },
    memoryCue: {
      bm: 'Awas sifar! 4 kg 50 g = 4 050 g (bukan 450 g atau 4 500 g)!',
      en: 'Watch zeros! 4 kg 50 g = 4 050 g (not 450 g or 4 500 g)!',
    },
    spec: {
      kind: 'comparison-cards',
      columns: [
        {
          heading: { bm: '1–2 Digit', en: '1–2 Digits' },
          badge: 'mm / cm',
          tone: 'amber',
          points: [
            { bm: 'cm→mm: 1 digit mm', en: 'cm→mm: 1 digit mm' },
            { bm: 'm→cm: 2 digit cm', en: 'm→cm: 2 digits cm' },
          ],
          example: '9 cm 6 mm = 96 mm',
        },
        {
          heading: { bm: '3 Digit', en: '3 Digits' },
          badge: 'm / g / ml',
          tone: 'brand',
          points: [
            { bm: 'km→m: 3 digit m', en: 'km→m: 3 digits m' },
            { bm: 'kg→g & l→ml: 3 digit', en: 'kg→g & l→ml: 3 digits' },
          ],
          example: '4 kg 50 g = 4 050 g',
        },
      ],
    },
  },
  'y4-c6-n1': {
    noteId: 'y4-c6-n1',
    title: {
      bm: 'Sudut Tegak & Garis Serenjang',
      en: 'Right Angle & Perpendicular Lines',
    },
    memoryCue: {
      bm: 'Selari = macam rel kereta api (tak bertemu). Serenjang = bersilang 90°!',
      en: 'Parallel = train tracks (never meet). Perpendicular = meets at 90°!',
    },
    spec: {
      kind: 'geometry-diagram',
      shape: 'lines',
      labels: {
        top: 'Selari / ||',
        bottom: 'Serenjang / ⊥',
        center: '90°',
        extra: 'Tirus <90° · Cakah >90°',
      },
      highlight: 'angle',
      angleDeg: 90,
    },
  },
  'y4-c6-n2': {
    noteId: 'y4-c6-n2',
    title: {
      bm: 'Perimeter & Luas Bentuk 2D',
      en: '2D Perimeter & Area Formulas',
    },
    memoryCue: {
      bm: 'Perimeter = pagar luar (cm). Luas = lantai dalam (cm²)!',
      en: 'Perimeter = outer fence (cm). Area = inside floor (cm²)!',
    },
    spec: {
      kind: 'geometry-diagram',
      shape: 'rect',
      labels: {
        top: 'panjang (p)',
        right: 'lebar (l)',
        center: 'Luas = p × l',
        bottom: 'Segi tiga = ½×t×h',
      },
      highlight: 'area',
    },
  },
  'y4-c6-n3': {
    noteId: 'y4-c6-n3',
    title: {
      bm: 'Isi Padu Kubus dan Kuboid',
      en: 'Volume of Cubes and Cuboids',
    },
    memoryCue: {
      bm: 'Darab tiga ukuran: panjang × lebar × tinggi. Unit mesti padu (cm³)!',
      en: 'Multiply 3 edges: length × width × height. Cubic units (cm³)!',
    },
    spec: {
      kind: 'geometry-diagram',
      shape: 'cuboid',
      labels: {
        bottom: 'panjang (p)',
        right: 'lebar (l)',
        left: 'tinggi (t)',
        center: 'V = p × l × t',
      },
      highlight: 'volume',
    },
  },
  'y4-c7-n1': {
    noteId: 'y4-c7-n1',
    title: {
      bm: 'Koordinat Satah Cartes P(x, y)',
      en: 'Cartesian Plane Coordinates P(x, y)',
    },
    memoryCue: {
      bm: 'Jalan mendatar (x) dahulu, baru panjat ke atas (y)!',
      en: 'Walk across (x) first, then climb up (y)!',
    },
    spec: {
      kind: 'coordinate-ratio',
      mode: 'cartesian',
      gridMax: 6,
      points: [
        { label: 'O', x: 0, y: 0 },
        { label: 'P(3,4)', x: 3, y: 4 },
        { label: 'Q(5,2)', x: 5, y: 2 },
      ],
      showDistance: false,
    },
  },
  'y4-c7-n2': {
    noteId: 'y4-c7-n2',
    title: {
      bm: 'Nisbah Mudah Bentuk 1 : n',
      en: 'Simple Ratio Form 1 : n',
    },
    memoryCue: {
      bm: 'Susunan penting! A : B tak sama B : A, dan jangan tulis unit!',
      en: 'Order matters! A : B differs from B : A, and write no units!',
    },
    spec: {
      kind: 'coordinate-ratio',
      mode: 'ratio-tape',
      ratioLeft: { label: { bm: 'A', en: 'A' }, count: 1 },
      ratioRight: { label: { bm: 'B', en: 'B' }, count: 4 },
      ratioSummary: '1 : 4',
    },
  },
  'y4-c7-n3': {
    noteId: 'y4-c7-n3',
    title: {
      bm: 'Kaedah Unitari: Cari 1 Unit Dahulu',
      en: 'Unitary Method: Find 1 Unit First',
    },
    memoryCue: {
      bm: 'Langkah 1 BAHAGI cari 1 buku. Langkah 2 DARAB cari 8 buku!',
      en: 'Step 1 DIVIDE for 1 book. Step 2 MULTIPLY for 8 books!',
    },
    spec: {
      kind: 'operation-steps',
      steps: [
        {
          badge: '1',
          title: { bm: 'Diberi 5 Buku', en: 'Given 5 Books' },
          math: '5 buku = RM17.50',
        },
        {
          badge: '2',
          title: { bm: 'Cari 1 Unit (÷)', en: 'Find 1 Unit (÷)' },
          math: 'RM17.50 ÷ 5 = RM3.50',
        },
        {
          badge: '3',
          title: { bm: 'Cari 8 Buku (×)', en: 'Find 8 Books (×)' },
          math: 'RM3.50 × 8 = RM28.00',
        },
      ],
    },
  },
  'y4-c8-n1': {
    noteId: 'y4-c8-n1',
    title: {
      bm: 'Komponen Piktograf & Kekunci',
      en: 'Pictograph Elements & Key',
    },
    memoryCue: {
      bm: 'Sentiasa baca kekunci dahulu! Separuh ikon = separuh nilai kekunci.',
      en: 'Always check the key first! Half icon = half the key value.',
    },
    spec: {
      kind: 'data-chart',
      mode: 'pictograph',
      items: [
        { label: 'Isnin', value: 40 },
        { label: 'Rabu', value: 30 },
        { label: 'Khamis', value: 60, highlight: true },
        { label: 'Jumaat', value: 50 },
      ],
      keyText: { bm: '1 ikon = 10 orang', en: '1 icon = 10 visitors' },
    },
  },
  'y4-c8-n2': {
    noteId: 'y4-c8-n2',
    title: {
      bm: 'Baca Nilai Tengah Carta Palang',
      en: 'Read Bar Chart Midpoint Values',
    },
    memoryCue: {
      bm: 'Palang berhenti di tengah antara 40 dan 60? Nilainya ialah 50!',
      en: 'Bar ends halfway between 40 and 60? Its value is 50!',
    },
    spec: {
      kind: 'data-chart',
      mode: 'bar',
      items: [
        { label: 'Isn', value: 40 },
        { label: 'Sel', value: 55, highlight: true },
        { label: 'Rab', value: 35 },
        { label: 'Kha', value: 60 },
        { label: 'Jum', value: 50 },
      ],
      keyText: { bm: 'Pengunjung Perpustakaan', en: 'Library Visitors' },
    },
  },
  'y4-c8-n3': {
    noteId: 'y4-c8-n3',
    title: {
      bm: 'Banding Data & Cari Nilai Hilang',
      en: 'Compare Data & Find Missing Value',
    },
    memoryCue: {
      bm: 'Mod = palang paling tinggi. Hilang = Jumlah − semua yang diketahui!',
      en: 'Mode = tallest bar. Missing = Total − sum of known categories!',
    },
    spec: {
      kind: 'data-chart',
      mode: 'stats-tiles',
      stats: {
        values: [35, 40, 50, 55, 60],
        highlightLabel: { bm: 'Mod: Khamis (60)', en: 'Mode: Thu (60)' },
        formula: 'Hilang = Jumlah − Diketahui',
      },
    },
  },
};
