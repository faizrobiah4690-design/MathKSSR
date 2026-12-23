import type { YearNoteVisualMap } from '../../types/math';

export const YEAR6_NOTE_VISUALS: YearNoteVisualMap = {
  'y6-c1-n1': {
    noteId: 'y6-c1-n1',
    title: {
      bm: 'Pecahan & Perpuluhan Juta (×1 000 000)',
      en: 'Fractions & Decimals of a Million',
    },
    memoryCue: {
      bm: '½ juta = 0.5 juta = 500 000! Tukar ke nombor bulat: darab 1 000 000.',
      en: '½ million = 0.5 million = 500 000! To whole number: × 1 000 000.',
    },
    spec: {
      kind: 'fraction-model',
      mode: 'equiv-bridge',
      parts: [
        { label: '¼ juta', numerator: 1, denominator: 4, secondaryLabel: '250 000' },
        { label: '½ juta', numerator: 1, denominator: 2, secondaryLabel: '500 000' },
        { label: '¾ juta', numerator: 3, denominator: 4, secondaryLabel: '750 000' },
      ],
      bridge: {
        fraction: '½ juta',
        decimal: '0.5 juta',
        percent: '500 000',
      },
    },
  },
  'y6-c1-n2': {
    noteId: 'y6-c1-n2',
    title: {
      bm: 'Nombor Perdana vs Nombor Gubahan',
      en: 'Prime vs Composite Numbers',
    },
    memoryCue: {
      bm: '0 dan 1 BUKAN perdana & BUKAN gubahan! Gubahan terkecil ialah 4.',
      en: '0 and 1 are NEITHER prime nor composite! Smallest composite is 4.',
    },
    spec: {
      kind: 'comparison-cards',
      columns: [
        {
          heading: { bm: 'Nombor Perdana', en: 'Prime Numbers' },
          badge: '2 FAKTOR',
          tone: 'brand',
          points: [
            { bm: 'Hanya ÷1 dan diri sendiri', en: 'Only ÷1 and itself' },
            { bm: '2 satu-satunya genap', en: '2 is the only even one' },
          ],
          example: '2, 3, 5, 7, 11, 13...',
        },
        {
          heading: { bm: 'Nombor Gubahan', en: 'Composite Numbers' },
          badge: '> 2 FAKTOR',
          tone: 'amber',
          points: [
            { bm: 'Ada pembahagi lain', en: 'Has extra divisors' },
            { bm: 'Terkecil ialah 4 (1,2,4)', en: 'Smallest is 4 (1,2,4)' },
          ],
          example: '4, 6, 8, 9, 10, 12...',
        },
      ],
    },
  },
  'y6-c1-n3': {
    noteId: 'y6-c1-n3',
    title: {
      bm: 'Operasi Bergabung Hingga 10 Juta',
      en: 'Combined Ops up to 10 Million',
    },
    memoryCue: {
      bm: 'Tukar semua jadi bentuk sama (nombor bulat / perpuluhan juta) dahulu!',
      en: 'Convert all terms into one uniform form first, then follow order!',
    },
    spec: {
      kind: 'operation-steps',
      steps: [
        {
          badge: '1',
          title: { bm: 'Seragamkan Bentuk', en: 'Uniform Form' },
          math: '2.45 juta = 2 450 000',
          note: { bm: '1⅞ juta = 1 875 000', en: '1⅞ million = 1 875 000' },
        },
        {
          badge: '2',
          title: { bm: 'Bentuk Lazim Juta', en: 'Vertical Addition' },
          math: '2 450 000 + 1 875 000',
        },
        {
          badge: '3',
          title: { bm: 'Jumlah Akhir', en: 'Final Total' },
          math: '= 4 325 000',
        },
      ],
    },
  },
  'y6-c2-n1': {
    noteId: 'y6-c2-n1',
    title: {
      bm: 'Bahagi Pecahan: Kekal, Tukar, Terbalik',
      en: 'Divide Fractions: Keep, Change, Flip',
    },
    memoryCue: {
      bm: 'Tukar ÷ jadi × lalu songsangkan pecahan kedua (salingan)!',
      en: 'Change ÷ to × then flip the second fraction (reciprocal)!',
    },
    spec: {
      kind: 'operation-steps',
      steps: [
        {
          badge: '1',
          title: { bm: 'Kekal (Keep)', en: 'Keep First' },
          math: 'a/b → a/b',
          note: { bm: 'Tukar bercampur → tak wajar', en: 'Mixed → improper first' },
        },
        {
          badge: '2',
          title: { bm: 'Tukar (Change)', en: 'Change Sign' },
          math: '÷  →  ×',
        },
        {
          badge: '3',
          title: { bm: 'Salingan (Flip)', en: 'Flip Second' },
          math: 'c/d  →  d/c',
        },
      ],
    },
  },
  'y6-c2-n2': {
    noteId: 'y6-c2-n2',
    title: {
      bm: 'Bahagi Perpuluhan Dengan Perpuluhan',
      en: 'Dividing Decimal by Decimal',
    },
    memoryCue: {
      bm: 'Darab kedua-dua dengan 10/100/1000 supaya pembahagi jadi bulat!',
      en: 'Multiply both by 10/100/1000 so the divisor becomes a whole number!',
    },
    spec: {
      kind: 'operation-steps',
      steps: [
        {
          badge: '1',
          title: { bm: 'Kenal Pasti Pembahagi', en: 'Check Divisor' },
          math: '18.48 ÷ 1.2',
          note: { bm: '1.2 ada 1 tempat perpuluhan', en: '1.2 has 1 decimal place' },
        },
        {
          badge: '2',
          title: { bm: 'Darab 10 Keduanya', en: 'Multiply Both by 10' },
          math: '184.8 ÷ 12',
        },
        {
          badge: '3',
          title: { bm: 'Bahagi Seperti Biasa', en: 'Divide Normally' },
          math: '= 15.4',
        },
      ],
    },
  },
  'y6-c2-n3': {
    noteId: 'y6-c2-n3',
    title: {
      bm: 'Peningkatan & Penurunan Peratus',
      en: 'Percentage Increase & Decrease',
    },
    memoryCue: {
      bm: 'Naik = 100% + peratus. Turun = 100% − peratus! (+120% jadi 220%)',
      en: 'Increase = 100% + %. Decrease = 100% − %! (+120% becomes 220%)',
    },
    spec: {
      kind: 'comparison-cards',
      columns: [
        {
          heading: { bm: 'Naik (+%)', en: 'Increase (+%)' },
          badge: '> 100%',
          tone: 'brand',
          points: [
            { bm: 'RM50 +20% (120%) = RM60', en: 'RM50 +20% (120%) = RM60' },
            { bm: '40 +135% (235%) = 94', en: '40 +135% (235%) = 94' },
            { bm: 'RM80 +150% (250%) = RM200', en: 'RM80 +150% (250%) = RM200' },
          ],
          example: '100% + kenaikan',
        },
        {
          heading: { bm: 'Turun (−%)', en: 'Decrease (−%)' },
          badge: '< 100%',
          tone: 'danger',
          points: [
            { bm: 'RM80 −25% (75%) = RM60', en: 'RM80 −25% (75%) = RM60' },
            { bm: 'Diskaun 25% = bayar 75%', en: '25% off = pay 75%' },
          ],
          example: '100% − potongan',
        },
      ],
    },
  },
  'y6-c3-n1': {
    noteId: 'y6-c3-n1',
    title: {
      bm: 'Aliran Kos, Untung & Harga Jual',
      en: 'Cost, Profit & Selling Price Flow',
    },
    memoryCue: {
      bm: '% Untung/Rugi sentiasa per HARGA KOS! Diskaun 25% = bayar 75%.',
      en: 'Profit/Loss % is ALWAYS over COST PRICE! 25% discount = pay 75%.',
    },
    spec: {
      kind: 'money-visual',
      mode: 'flow',
      flowOperator: '+',
      flowNodes: [
        { label: { bm: 'Harga Kos', en: 'Cost Price' }, value: '100%', tone: 'brand' },
        { label: { bm: 'Untung', en: 'Profit' }, value: '+Untung', tone: 'amber' },
        { label: { bm: 'Harga Jual', en: 'Selling' }, value: 'Jual > Kos', tone: 'brand' },
      ],
    },
  },
  'y6-c3-n2': {
    noteId: 'y6-c3-n2',
    title: {
      bm: 'Invois & Cukai Perkhidmatan (6%)',
      en: 'Invoice & Service Tax (6%)',
    },
    memoryCue: {
      bm: 'Kira jumlah kecil dahulu, baru tambah cukai 6% daripada jumlah kecil!',
      en: 'Find subtotal first, then add 6% service tax on that subtotal!',
    },
    spec: {
      kind: 'money-visual',
      mode: 'flow',
      flowOperator: '+',
      flowNodes: [
        { label: { bm: 'Jumlah Kecil', en: 'Subtotal' }, value: 'RM150.00', tone: 'brand' },
        { label: { bm: 'Cukai 6%', en: 'Tax 6%' }, value: 'RM9.00', tone: 'amber' },
        { label: { bm: 'Bayar', en: 'Payable' }, value: 'RM159.00', tone: 'brand' },
      ],
    },
  },
  'y6-c3-n3': {
    noteId: 'y6-c3-n3',
    title: {
      bm: 'Aset, Liabiliti, Insurans & Takaful',
      en: 'Assets, Liabilities, Insurance & Takaful',
    },
    memoryCue: {
      bm: 'Aset = harta milik kita. Liabiliti = hutang! Takaful = tabarru’ syariah.',
      en: 'Assets = what you own. Liabilities = debts! Takaful = mutual aid.',
    },
    spec: {
      kind: 'comparison-cards',
      columns: [
        {
          heading: { bm: 'Aset & Takaful', en: 'Assets & Takaful' },
          badge: 'MILIK / SYARIAH',
          tone: 'brand',
          points: [
            { bm: 'Aset: simpanan, rumah', en: 'Assets: savings, home' },
            { bm: 'Takaful: prinsip syariah', en: 'Takaful: Shariah-compliant' },
            { bm: 'Saling bantu (tabarru’)', en: 'Mutual aid (tabarru’)' },
          ],
          example: 'Patuh syariah',
        },
        {
          heading: { bm: 'Liabiliti & Insurans', en: 'Liabilities & Insurance' },
          badge: 'HUTANG / RISIKO',
          tone: 'amber',
          points: [
            { bm: 'Liabiliti: pinjaman bank', en: 'Liabilities: bank loans' },
            { bm: 'Insurans pindah risiko', en: 'Transfers risk to insurer' },
            { bm: 'Lindungi beban kewangan', en: 'Covers sudden loss' },
          ],
          example: 'Konvensional',
        },
      ],
    },
  },
  'y6-c4-n1': {
    noteId: 'y6-c4-n1',
    title: {
      bm: 'Zon Masa Dunia (Malaysia UTC+8)',
      en: 'World Time Zones (Malaysia UTC+8)',
    },
    memoryCue: {
      bm: '15° longitud = 1 jam! Timur = AWAL (+), Barat = LEWAT (−)!',
      en: '15° longitude = 1 hour! East = AHEAD (+), West = BEHIND (−)!',
    },
    spec: {
      kind: 'clock-timeline',
      mode: 'timezone',
      stops: [
        { label: { bm: 'London', en: 'London' }, time: 'UTC+0' },
        { label: { bm: 'Dubai', en: 'Dubai' }, time: 'UTC+4' },
        { label: { bm: 'K. Lumpur', en: 'K. Lumpur' }, time: 'UTC+8', highlight: true },
        { label: { bm: 'Tokyo', en: 'Tokyo' }, time: 'UTC+9' },
      ],
      durationLabel: {
        bm: '360° = 24 jam · KL 8 jam awal dari London',
        en: '360° = 24 h · KL is 8 h ahead of London',
      },
    },
  },
  'y6-c4-n2': {
    noteId: 'y6-c4-n2',
    title: {
      bm: 'Beza Zon Masa Bandar Utama',
      en: 'Major City Time Zone Difference',
    },
    memoryCue: {
      bm: 'Beza Waktu = UTC_B − UTC_A! NY (UTC−5) ialah −13 jam dari KL.',
      en: 'Time Diff = UTC_B − UTC_A! NY (UTC−5) is −13 h behind KL.',
    },
    spec: {
      kind: 'clock-timeline',
      mode: 'timezone',
      stops: [
        { label: { bm: 'New York', en: 'New York' }, time: 'UTC-5' },
        { label: { bm: 'London', en: 'London' }, time: 'UTC+0' },
        { label: { bm: 'K. Lumpur', en: 'K. Lumpur' }, time: 'UTC+8', highlight: true },
        { label: { bm: 'Sydney', en: 'Sydney' }, time: 'UTC+10' },
      ],
      durationLabel: {
        bm: 'NY −13j · LDN −8j · SYD +2j (dari KL)',
        en: 'NY −13h · LDN −8h · SYD +2h (from KL)',
      },
    },
  },
  'y6-c4-n3': {
    noteId: 'y6-c4-n3',
    title: {
      bm: 'Waktu Tiba Penerbangan Rentas Zon',
      en: 'Flight Arrival Across Time Zones',
    },
    memoryCue: {
      bm: 'Tukar waktu berlepas ke zon destinasi dahulu, baru tambah tempoh!',
      en: 'Convert departure to destination time first, then add flight time!',
    },
    spec: {
      kind: 'operation-steps',
      steps: [
        {
          badge: '1',
          title: { bm: 'Tukar ke Zon Destinasi', en: 'Convert to Dest. Zone' },
          math: 'Berlepas + (Beza UTC)',
        },
        {
          badge: '2',
          title: { bm: 'Tambah Tempoh', en: 'Add Flight Duration' },
          math: '+ Tempoh penerbangan',
        },
        {
          badge: '3',
          title: { bm: 'Semak ≥ 24:00', en: 'Check ≥ 24:00' },
          math: '−24:00 → +1 d',
        },
      ],
    },
  },
  'y6-c5-n1': {
    noteId: 'y6-c5-n1',
    title: {
      bm: '4 Langkah Polya Masalah Sukatan',
      en: '4 Polya Steps for Measurements',
    },
    memoryCue: {
      bm: 'Fahami → Seragamkan unit → Kira kadar 1 unit → Semak jawapan!',
      en: 'Understand → Match units → Find 1-unit rate → Check answer!',
    },
    spec: {
      kind: 'operation-steps',
      steps: [
        {
          badge: '1',
          title: { bm: 'Fahami Kaitan', en: 'Link Quantities' },
          math: 'Jarak ↔ petrol / panjang ↔ jisim',
        },
        {
          badge: '2',
          title: { bm: 'Seragamkan Unit', en: 'Standardise Units' },
          math: 'Semua ke unit sama (m, g, ml)',
        },
        {
          badge: '3',
          title: { bm: 'Kadar & Semak', en: 'Unit Rate & Check' },
          math: '1 unit → × target → semak unit',
        },
      ],
    },
  },
  'y6-c5-n2': {
    noteId: 'y6-c5-n2',
    title: {
      bm: 'Jambatan Ruang (cm³) & Cecair (ml, l)',
      en: 'Cubic Volume to Liquid Bridge',
    },
    memoryCue: {
      bm: '1 cm³ = 1 ml! Jadi 1 000 cm³ = 1 000 ml = 1 l (60 000 cm³ = 60 l).',
      en: '1 cm³ = 1 ml! So 1 000 cm³ = 1 000 ml = 1 l (60 000 cm³ = 60 l).',
    },
    spec: {
      kind: 'unit-staircase',
      steps: [
        { unit: 'cm³', example: '60 000 cm³' },
        { unit: 'ml', example: '60 000 ml' },
        { unit: 'l', example: '60 l' },
      ],
      downFactors: ['×1', '÷1 000'],
      upFactors: ['×1', '×1 000'],
      summaryRule: {
        bm: '1 m = 2.4 kg · 100 km guna 8 l',
        en: '1 m = 2.4 kg · 100 km uses 8 l',
      },
    },
  },
  'y6-c5-n3': {
    noteId: 'y6-c5-n3',
    title: {
      bm: 'Jejak Baki Peratus & Nisbah Bekas',
      en: 'Track Updated Totals Step by Step',
    },
    memoryCue: {
      bm: 'Selepas pindah bahan, guna jumlah TERKINI untuk langkah seterusnya!',
      en: 'After each transfer, apply the next % or ratio to the NEW total!',
    },
    spec: {
      kind: 'operation-steps',
      steps: [
        {
          badge: '1',
          title: { bm: 'Mula Asal', en: 'Starting Total' },
          math: 'Bekas A & B (unit sama)',
        },
        {
          badge: '2',
          title: { bm: 'Kemas Kini Baki', en: 'Update Balances' },
          math: 'A − pindah | B + pindah',
        },
        {
          badge: '3',
          title: { bm: 'Guna Jumlah Baru', en: 'Use New Total' },
          math: 'Kira % atau nisbah terkini',
        },
      ],
    },
  },
  'y6-c6-n1': {
    noteId: 'y6-c6-n1',
    title: {
      bm: 'Bulatan: Jejari (r) & Diameter (d)',
      en: 'Circle: Radius (r) & Diameter (d)',
    },
    memoryCue: {
      bm: 'd = 2r! Contoh r = 7 cm, π = 22/7 → d = 14 cm, C = 44 cm, A = 154 cm².',
      en: 'd = 2r! For r = 7 cm, π = 22/7 → d = 14 cm, C = 44 cm, A = 154 cm².',
    },
    spec: {
      kind: 'geometry-diagram',
      shape: 'circle',
      labels: {
        top: 'r = 7 cm → d = 14 cm',
        center: 'd = 2r',
        bottom: 'C = 44 cm · A = 154 cm²',
      },
      highlight: 'diameter',
    },
  },
  'y6-c6-n2': {
    noteId: 'y6-c6-n2',
    title: {
      bm: 'Lilitan (πd) & Luas Bulatan (πr²)',
      en: 'Circumference (πd) & Area (πr²)',
    },
    memoryCue: {
      bm: 'Perimeter semibulatan tertutup = ½πd + d (jangan lupa garis lurus d)!',
      en: 'Closed semicircle perimeter = ½πd + d (keep the straight d)!',
    },
    spec: {
      kind: 'geometry-diagram',
      shape: 'circle',
      labels: {
        top: 'C = πd = 2πr',
        center: 'A = πr²',
        bottom: 'π = 22/7 atau 3.14',
      },
      highlight: 'radius',
    },
  },
  'y6-c6-n3': {
    noteId: 'y6-c6-n3',
    title: {
      bm: 'Jumlah Sudut Pedalaman Poligon',
      en: 'Sum of Polygon Interior Angles',
    },
    memoryCue: {
      bm: 'Rumus: (n − 2) × 180°! Pentagon (5 sisi): (5 − 2) × 180° = 540°.',
      en: 'Formula: (n − 2) × 180°! Pentagon (5 sides): (5 − 2) × 180° = 540°.',
    },
    spec: {
      kind: 'geometry-diagram',
      shape: 'polygon',
      sides: 5,
      labels: {
        top: 'Pentagon (n = 5)',
        center: '540°',
        bottom: '(5 − 2) × 180° = 540°',
      },
      highlight: 'angle',
    },
  },
  'y6-c7-n1': {
    noteId: 'y6-c7-n1',
    title: {
      bm: 'Skala Peta 1 : 100 000',
      en: 'Map Scale 1 : 100 000',
    },
    memoryCue: {
      bm: '1 : 100 000 → 1 cm peta = 1 km sebenar! 5 cm peta = 5 km sebenar.',
      en: '1 : 100 000 → 1 cm map = 1 km actual! 5 cm map = 5 km actual.',
    },
    spec: {
      kind: 'coordinate-ratio',
      mode: 'scale',
      scaleMap: '1 cm (1 : 100 000)',
      scaleReal: '1 km (100 000 cm)',
    },
  },
  'y6-c7-n2': {
    noteId: 'y6-c7-n2',
    title: {
      bm: 'Pergerakan Koordinat (x + dx, y + dy)',
      en: 'Coordinate Shift (x + dx, y + dy)',
    },
    memoryCue: {
      bm: 'Kanan +x, Kiri −x! Atas +y, Bawah −y!',
      en: 'Right +x, Left −x! Up +y, Down −y!',
    },
    spec: {
      kind: 'coordinate-ratio',
      mode: 'cartesian',
      gridMax: 6,
      points: [
        { label: 'M(1,2)', x: 1, y: 2 },
        { label: 'N(4,5)', x: 4, y: 5 },
      ],
      showDistance: true,
    },
  },
  'y6-c7-n3': {
    noteId: 'y6-c7-n3',
    title: {
      bm: 'Nisbah Berangkai A : B : C',
      en: 'Combined Ratio A : B : C',
    },
    memoryCue: {
      bm: 'Samakan nilai huruf sepunya B guna GSTK (3 dan 4 → 12)!',
      en: 'Match the common letter B using LCM (3 and 4 → 12)!',
    },
    spec: {
      kind: 'operation-steps',
      steps: [
        {
          badge: '1',
          title: { bm: 'Tulis Kedua Nisbah', en: 'Write Both Ratios' },
          math: 'A:B = 2:3  |  B:C = 4:5',
        },
        {
          badge: '2',
          title: { bm: 'Samakan B → 12', en: 'Match B → 12' },
          math: 'A:B = 8:12  |  B:C = 12:15',
        },
        {
          badge: '3',
          title: { bm: 'Gabung Nisbah', en: 'Combine Ratios' },
          math: 'A : B : C = 8 : 12 : 15',
        },
      ],
    },
  },
  'y6-c8-n1': {
    noteId: 'y6-c8-n1',
    title: {
      bm: 'Sudut Sektor Carta Pai (360°)',
      en: 'Pie Chart Sector Angles (360°)',
    },
    memoryCue: {
      bm: 'Bulatan penuh = 360°! 180°=50%, 90°=25%, 72°=20%, 36°=10%.',
      en: 'Full circle = 360°! 180°=50%, 90°=25%, 72°=20%, 36°=10%.',
    },
    spec: {
      kind: 'data-chart',
      mode: 'pie',
      items: [
        { label: '180° (50%)', value: 50, highlight: true },
        { label: '90° (25%)', value: 25 },
        { label: '72° (20%)', value: 20 },
        { label: '18° (5%)', value: 5 },
      ],
      keyText: { bm: 'Jumlah sudut = 360°', en: 'Sum of angles = 360°' },
    },
  },
  'y6-c8-n2': {
    noteId: 'y6-c8-n2',
    title: {
      bm: '5 Tahap Kebolehjadian (0%–100%)',
      en: '5 Likelihood Levels (0%–100%)',
    },
    memoryCue: {
      bm: 'Mustahil 0% · Kecil <50% · Sama 50% · Besar >50% · Pasti 100%!',
      en: 'Impossible 0% · Unlikely <50% · Equal 50% · Likely >50% · Certain 100%!',
    },
    spec: {
      kind: 'data-chart',
      mode: 'likelihood',
      likelihoodIndex: 2,
      keyText: {
        bm: 'Sama kemungkinan = tepat 50%',
        en: 'Equally likely = exact 50%',
      },
    },
  },
  'y6-c8-n3': {
    noteId: 'y6-c8-n3',
    title: {
      bm: 'Carta Pai → Kebolehjadian (Sudut)',
      en: 'Pie Angle → Likelihood Scale',
    },
    memoryCue: {
      bm: 'Banding sudut dengan 180° (separuh): <180° kecil, =180° sama, >180° besar!',
      en: 'Compare angle to 180°: <180° unlikely, =180° equal, >180° likely!',
    },
    spec: {
      kind: 'number-line-jump',
      min: 0,
      max: 360,
      step: 90,
      highlights: [
        { value: 0, label: '0%', tone: 'danger' },
        { value: 90, label: 'Kecil', tone: 'amber' },
        { value: 180, label: 'Sama', tone: 'brand' },
        { value: 270, label: 'Besar', tone: 'amber' },
        { value: 360, label: 'Pasti', tone: 'brand' },
      ],
      caption: {
        bm: 'Sudut 0° = Mustahil · 180° = Sama · 360° = Pasti',
        en: 'Angle 0° = Impossible · 180° = Equal · 360° = Certain',
      },
    },
  },
};
