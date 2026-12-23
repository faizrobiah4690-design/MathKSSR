import type { YearNoteVisualMap } from '../../types/math';

export const YEAR1_NOTE_VISUALS: YearNoteVisualMap = {
  // === y1-c1: Nombor Bulat Hingga 100 ===
  'y1-c1-n1': {
    noteId: 'y1-c1-n1',
    title: { bm: 'Rumah Puluh & Sa (47)', en: 'Tens & Ones Houses (47)' },
    memoryCue: {
      bm: 'Puluh = batang sepuluh. Sa = kiub satu-satu. 47 = 40 + 7!',
      en: 'Tens = rods of 10. Ones = single cubes. 47 = 40 + 7!',
    },
    spec: {
      kind: 'place-value-blocks',
      numberLabel: '47',
      columns: [
        { place: { bm: 'Puluh', en: 'Tens' }, digit: '4', value: '40', highlight: true },
        { place: { bm: 'Sa', en: 'Ones' }, digit: '7', value: '7' },
      ],
      expandedText: '47 = 40 + 7',
      showBlocks: { tens: 4, ones: 7 },
    },
  },
  'y1-c1-n2': {
    noteId: 'y1-c1-n2',
    title: { bm: 'Banding Puluh Dahulu!', en: 'Compare Tens First!' },
    memoryCue: {
      bm: 'Menaik = kecil ke besar (29 < 42 < 64). Menurun = besar ke kecil!',
      en: 'Ascending = small to big (29 < 42 < 64). Descending = big to small!',
    },
    spec: {
      kind: 'comparison-cards',
      columns: [
        {
          heading: { bm: 'Tertib Menaik', en: 'Ascending' },
          badge: '↑',
          tone: 'brand',
          points: [
            { bm: 'Kecil ke besar', en: 'Smallest to largest' },
            { bm: 'Tengok rumah puluh dulu', en: 'Check tens first' },
          ],
          example: '29 < 42 < 64',
        },
        {
          heading: { bm: 'Tertib Menurun', en: 'Descending' },
          badge: '↓',
          tone: 'amber',
          points: [
            { bm: 'Besar ke kecil', en: 'Largest to smallest' },
            { bm: 'Puluh sama? Tengok sa!', en: 'Same tens? Check ones!' },
          ],
          example: '64 > 42 > 29',
        },
      ],
    },
  },
  'y1-c1-n3': {
    noteId: 'y1-c1-n3',
    title: { bm: 'Bundar ke Puluh Terdekat', en: 'Round to Nearest Ten' },
    memoryCue: {
      bm: 'Sa 0–4 turun, sa 5–9 lompat naik! Jadi 67 ≈ 70 dan 74 ≈ 70.',
      en: 'Ones 0–4 go down, 5–9 jump up! So 67 ≈ 70 and 74 ≈ 70.',
    },
    spec: {
      kind: 'number-line-jump',
      min: 60,
      max: 80,
      step: 5,
      highlights: [
        { value: 67, label: '67', tone: 'brand' },
        { value: 70, label: '70', tone: 'amber' },
        { value: 74, label: '74', tone: 'brand' },
      ],
      jumps: [
        { from: 67, to: 70, label: '≈ 70' },
        { from: 74, to: 70, label: '≈ 70' },
      ],
      caption: {
        bm: 'Pola tambah 4: 14, 18, 22, 26, 30',
        en: 'Pattern +4: 14, 18, 22, 26, 30',
      },
    },
  },

  // === y1-c2: Tambah dan Tolak Asas ===
  'y1-c2-n1': {
    noteId: 'y1-c2-n1',
    title: { bm: 'Tambah Ikat 10: 38 + 25', en: 'Bundle 10 to Add: 38 + 25' },
    memoryCue: {
      bm: 'Dapat 10 sa atau lebih? Ikat jadi 1 puluh, bawa ke kiri!',
      en: 'Got 10 ones or more? Bundle into 1 ten and carry left!',
    },
    spec: {
      kind: 'operation-steps',
      steps: [
        {
          badge: '1',
          title: { bm: 'Tambah Sa', en: 'Add Ones' },
          math: '8 + 5 = 13',
          note: { bm: '1 puluh + 3 sa', en: '1 ten + 3 ones' },
        },
        {
          badge: '2',
          title: { bm: 'Bawa 1 Puluh', en: 'Carry 1 Ten' },
          math: '1 + 3 + 2 = 6',
          note: { bm: '6 batang puluh', en: '6 tens rods' },
        },
        {
          badge: '3',
          title: { bm: 'Jawapan Akhir', en: 'Final Answer' },
          math: '38 + 25 = 63',
        },
      ],
    },
  },
  'y1-c2-n2': {
    noteId: 'y1-c2-n2',
    title: { bm: 'Tukar 1 Puluh: 54 − 19', en: 'Trade 1 Ten: 54 − 19' },
    memoryCue: {
      bm: '4 tak cukup tolak 9! Tukar 1 puluh jadi 10 sa → 4 puluh 14 sa.',
      en: '4 cannot minus 9! Trade 1 ten into 10 ones → 4 tens 14 ones.',
    },
    spec: {
      kind: 'place-value-blocks',
      numberLabel: '54 → 40 + 14',
      columns: [
        { place: { bm: 'Puluh (5→4)', en: 'Tens (5→4)' }, digit: '4', value: '4 − 1 = 3', highlight: true },
        { place: { bm: 'Sa (4→14)', en: 'Ones (4→14)' }, digit: '14', value: '14 − 9 = 5', highlight: true },
      ],
      expandedText: '54 − 19 = 35',
      showBlocks: { tens: 4, ones: 14 },
    },
  },
  'y1-c2-n3': {
    noteId: 'y1-c2-n3',
    title: { bm: 'Tambah Berulang & Tolak Sama', en: 'Repeated Add & Subtract' },
    memoryCue: {
      bm: '3 kumpulan 2 ialah 2+2+2 = 6. Tolak 5 dari 10 dua kali = 0!',
      en: '3 groups of 2 is 2+2+2 = 6. Take 5 from 10 twice = 0!',
    },
    spec: {
      kind: 'array-groups',
      groups: 3,
      perGroup: 2,
      itemShape: 'dot',
      expression: '2 + 2 + 2 = 6',
      caption: {
        bm: 'Tolak berturut-turut: 10 − 5 − 5 = 0',
        en: 'Repeated subtraction: 10 − 5 − 5 = 0',
      },
    },
  },

  // === y1-c3: Pecahan ===
  'y1-c3-n1': {
    noteId: 'y1-c3-n1',
    title: { bm: 'Satu Perdua (1/2)', en: 'One Half (1/2)' },
    memoryCue: {
      bm: 'Atas = pengangka (diambil). Bawah = penyebut (semua bahagian sama besar).',
      en: 'Top = numerator (taken). Bottom = denominator (all equal parts).',
    },
    spec: {
      kind: 'fraction-model',
      mode: 'pie',
      parts: [
        { label: '1/2', numerator: 1, denominator: 2, secondaryLabel: 'Separuh / Half' },
      ],
    },
  },
  'y1-c3-n2': {
    noteId: 'y1-c3-n2',
    title: { bm: 'Suku, Dua & Tiga Perempat', en: 'One, Two & Three Quarters' },
    memoryCue: {
      bm: 'Potong kek 4 sama besar: ambil 1 = 1/4, ambil 2 = 2/4, ambil 3 = 3/4!',
      en: 'Cut cake into 4 equal slices: 1 = 1/4, 2 = 2/4, 3 = 3/4!',
    },
    spec: {
      kind: 'fraction-model',
      mode: 'bar',
      parts: [
        { label: '1/4', numerator: 1, denominator: 4 },
        { label: '2/4', numerator: 2, denominator: 4 },
        { label: '3/4', numerator: 3, denominator: 4 },
      ],
    },
  },
  'y1-c3-n3': {
    noteId: 'y1-c3-n3',
    title: { bm: '2/4 Sama Dengan 1/2!', en: '2/4 Equals 1/2!' },
    memoryCue: {
      bm: '2 daripada 4 potong menutup separuh kek. 4/4 pula = 1 kek penuh!',
      en: '2 out of 4 slices fill half a cake. 4/4 makes 1 whole cake!',
    },
    spec: {
      kind: 'comparison-cards',
      columns: [
        {
          heading: { bm: 'Satu Perdua', en: 'One Half' },
          badge: '1/2',
          tone: 'brand',
          points: [
            { bm: '1 daripada 2 bahagian', en: '1 out of 2 parts' },
            { bm: 'Separuh penuh', en: 'Half full' },
          ],
          example: '1/2',
        },
        {
          heading: { bm: 'Dua Perempat', en: 'Two Quarters' },
          badge: '2/4',
          tone: 'amber',
          points: [
            { bm: '2 daripada 4 bahagian', en: '2 out of 4 parts' },
            { bm: 'Sama besar dengan 1/2!', en: 'Same size as 1/2!' },
          ],
          example: '2/4 = 1/2 | 4/4 = 1',
        },
      ],
    },
  },

  // === y1-c4: Wang Hingga RM10 ===
  'y1-c4-n1': {
    noteId: 'y1-c4-n1',
    title: { bm: 'Duit Kertas & Syiling Malaysia', en: 'Malaysian Notes & Coins' },
    memoryCue: {
      bm: 'Ingat pasangan emas: 50 sen + 50 sen = 100 sen = RM1!',
      en: 'Golden pair: 50 sen + 50 sen = 100 sen = RM1!',
    },
    spec: {
      kind: 'money-visual',
      mode: 'notes-coins',
      notes: [1, 5, 10],
      coins: [5, 10, 20, 50],
      totalLabel: '100 sen = RM1',
    },
  },
  'y1-c4-n2': {
    noteId: 'y1-c4-n2',
    title: { bm: 'Kira Baki Di Kantin', en: 'Find Change at Canteen' },
    memoryCue: {
      bm: 'Jumlah guna tambah (+). Baki guna tolak (−): RM10 − RM4 = RM6!',
      en: 'Total uses add (+). Change uses minus (−): RM10 − RM4 = RM6!',
    },
    spec: {
      kind: 'money-visual',
      mode: 'flow',
      flowOperator: '−',
      flowNodes: [
        { label: { bm: 'Bayar', en: 'Pay' }, value: 'RM10', tone: 'brand' },
        { label: { bm: 'Harga', en: 'Price' }, value: 'RM4', tone: 'amber' },
        { label: { bm: 'Baki', en: 'Change' }, value: 'RM6', tone: 'brand' },
      ],
    },
  },
  'y1-c4-n3': {
    noteId: 'y1-c4-n3',
    title: { bm: 'Simpan Dulu, Belanja Kemudian', en: 'Save First, Spend Later' },
    memoryCue: {
      bm: 'Masukkan sedikit syiling ke tabung setiap hari untuk masa depan!',
      en: 'Drop a few coins in your coin box every day for tomorrow!',
    },
    spec: {
      kind: 'comparison-cards',
      columns: [
        {
          heading: { bm: 'Sumber Wang', en: 'Sources of Money' },
          badge: '+',
          tone: 'brand',
          points: [
            { bm: 'Duit saku harian', en: 'Daily pocket money' },
            { bm: 'Hadiah atau duit raya', en: 'Gifts or festive money' },
          ],
        },
        {
          heading: { bm: 'Menabung Bijak', en: 'Smart Saving' },
          badge: '★',
          tone: 'amber',
          points: [
            { bm: 'Simpan sebelum belanja', en: 'Save before spending' },
            { bm: 'Beli barang keperluan', en: 'Buy what you need first' },
          ],
        },
      ],
    },
  },

  // === y1-c5: Masa dan Waktu ===
  'y1-c5-n1': {
    noteId: 'y1-c5-n1',
    title: { bm: '7 Hari & 12 Bulan', en: '7 Days & 12 Months' },
    memoryCue: {
      bm: '1 minggu = 7 hari (Isnin–Ahad). 1 tahun = 12 bulan (Jan–Dis).',
      en: '1 week = 7 days (Mon–Sun). 1 year = 12 months (Jan–Dec).',
    },
    spec: {
      kind: 'comparison-cards',
      columns: [
        {
          heading: { bm: '1 Minggu', en: '1 Week' },
          badge: '7',
          tone: 'brand',
          points: [
            { bm: 'Isnin hingga Ahad', en: 'Monday to Sunday' },
            { bm: 'Lepas Ahad → Isnin lagi', en: 'After Sun → Mon again' },
          ],
          example: '7 hari / days',
        },
        {
          heading: { bm: '1 Tahun', en: '1 Year' },
          badge: '12',
          tone: 'amber',
          points: [
            { bm: 'Januari hingga Disember', en: 'January to December' },
            { bm: 'Bulan ke-5 = Mei', en: '5th month = May' },
          ],
          example: '12 bulan / months',
        },
      ],
    },
  },
  'y1-c5-n2': {
    noteId: 'y1-c5-n2',
    title: { bm: 'Kenal Jarum Jam (3:00)', en: 'Clock Hands (3:00)' },
    memoryCue: {
      bm: 'Jarum pendek = jam. Jarum panjang = minit. Di 12 = tepat!',
      en: 'Short hand = hour. Long hand = minute. On 12 = o’clock!',
    },
    spec: {
      kind: 'clock-timeline',
      mode: 'clock',
      hour: 3,
      minute: 0,
      clockLabel: { bm: 'Pukul 3:00 tepat', en: '3:00 o’clock' },
    },
  },
  'y1-c5-n3': {
    noteId: 'y1-c5-n3',
    title: { bm: 'Suku, Setengah & Tiga Suku', en: 'Quarter, Half & Quarter To' },
    memoryCue: {
      bm: 'Panjang di 12 = :00, di 3 = :15, di 6 = :30, di 9 = :45!',
      en: 'Long hand: 12 = :00, 3 = :15, 6 = :30, 9 = :45!',
    },
    spec: {
      kind: 'clock-timeline',
      mode: 'timeline',
      stops: [
        { label: { bm: 'Tepat (12)', en: 'O’clock (12)' }, time: '9:00' },
        { label: { bm: 'Suku (3)', en: 'Quarter (3)' }, time: '9:15' },
        { label: { bm: 'Setengah (6)', en: 'Half (6)' }, time: '9:30', highlight: true },
        { label: { bm: 'Tiga Suku (9)', en: '3-Quarter (9)' }, time: '9:45' },
      ],
      durationLabel: { bm: '1 pusingan = 60 minit', en: '1 full turn = 60 min' },
    },
  },

  // === y1-c6: Panjang, Jisim dan Isi Padu ===
  'y1-c6-n1': {
    noteId: 'y1-c6-n1',
    title: { bm: 'Ukur Hujung ke Hujung', en: 'Measure End to End' },
    memoryCue: {
      bm: 'Susun klip kertas rapat-rapat: tiada jarak kosong, tiada bertindih!',
      en: 'Line up paper clips tight: no gaps and no overlaps!',
    },
    spec: {
      kind: 'number-line-jump',
      min: 0,
      max: 5,
      step: 1,
      highlights: [
        { value: 0, label: '0', tone: 'brand' },
        { value: 5, label: '5 klip', tone: 'amber' },
      ],
      jumps: [
        { from: 0, to: 1, label: '1' },
        { from: 1, to: 2, label: '2' },
        { from: 2, to: 3, label: '3' },
        { from: 3, to: 4, label: '4' },
        { from: 4, to: 5, label: '5' },
      ],
      caption: {
        bm: 'Guna jengkal, klip kertas, atau blok sama saiz',
        en: 'Use hand spans, paper clips, or equal blocks',
      },
    },
  },
  'y1-c6-n2': {
    noteId: 'y1-c6-n2',
    title: { bm: 'Baca Neraca Jisim', en: 'Read a Balance Scale' },
    memoryCue: {
      bm: 'Turun bawah = lebih berat! Sama tinggi = berat sama rata.',
      en: 'Drops down = heavier! Level sides = same weight.',
    },
    spec: {
      kind: 'comparison-cards',
      columns: [
        {
          heading: { bm: 'Lebih Berat', en: 'Heavier' },
          badge: '↓',
          tone: 'danger',
          points: [
            { bm: 'Sisi neraca turun bawah', en: 'Scale side drops low' },
            { bm: 'Perlu lebih banyak guli', en: 'Needs more marbles' },
          ],
        },
        {
          heading: { bm: 'Sama Berat', en: 'Equal Mass' },
          badge: '=',
          tone: 'brand',
          points: [
            { bm: 'Kedua sisi sama tinggi', en: 'Both sides sit level' },
            { bm: 'Guli = berat objek', en: 'Marbles match object' },
          ],
        },
      ],
    },
  },
  'y1-c6-n3': {
    noteId: 'y1-c6-n3',
    title: { bm: 'Sukat Jag dengan Cawan', en: 'Measure Jugs in Cups' },
    memoryCue: {
      bm: '1 jag = 4 cawan penuh. Jadi 3 jag = 4 + 4 + 4 = 12 cawan!',
      en: '1 jug = 4 full cups. So 3 jugs = 4 + 4 + 4 = 12 cups!',
    },
    spec: {
      kind: 'array-groups',
      groups: 3,
      perGroup: 4,
      itemShape: 'box',
      expression: '3 jag = 12 cawan',
      caption: {
        bm: '1 jag → 4 | 2 jag → 8 | 3 jag → 12 cawan',
        en: '1 jug → 4 | 2 jugs → 8 | 3 jugs → 12 cups',
      },
    },
  },

  // === y1-c7: Bentuk 2D dan 3D ===
  'y1-c7-n1': {
    noteId: 'y1-c7-n1',
    title: { bm: 'Bentuk 3D: Bergolek vs Tidak', en: '3D Shapes: Roll vs Slide' },
    memoryCue: {
      bm: 'Ada muka melengkung = boleh bergolek (sfera, silinder, kon)!',
      en: 'Has curved face = can roll (sphere, cylinder, cone)!',
    },
    spec: {
      kind: 'comparison-cards',
      columns: [
        {
          heading: { bm: 'Boleh Bergolek', en: 'Can Roll' },
          badge: '○',
          tone: 'amber',
          points: [
            { bm: 'Ada muka melengkung', en: 'Has curved surface' },
            { bm: 'Sfera, silinder, kon', en: 'Sphere, cylinder, cone' },
          ],
        },
        {
          heading: { bm: 'Muka Rata Sahaja', en: 'Flat Faces Only' },
          badge: '□',
          tone: 'brand',
          points: [
            { bm: 'Tidak boleh bergolek', en: 'Slides, does not roll' },
            { bm: 'Kubus: 6 muka rata', en: 'Cube: 6 flat faces' },
          ],
        },
      ],
    },
  },
  'y1-c7-n2': {
    noteId: 'y1-c7-n2',
    title: { bm: 'Bentuk Rata 2D (□, ▭, △, ○)', en: 'Flat 2D Shapes (□, ▭, △, ○)' },
    memoryCue: {
      bm: '△ ada 3 sisi & 3 bucu. □ dan ▭ ada 4 sisi. ○ ada 1 sisi melengkung!',
      en: '△ has 3 sides & 3 corners. □ and ▭ have 4 sides. ○ has 1 curved side!',
    },
    spec: {
      kind: 'geometry-diagram',
      shape: 'triangle',
      labels: {
        left: 'sisi 1',
        right: 'sisi 2',
        bottom: 'sisi 3',
        center: '△ 3 sisi',
        extra: '□ ▭ = 4 sisi | ○ = 0 bucu',
      },
      highlight: 'perimeter',
    },
  },
  'y1-c7-n3': {
    noteId: 'y1-c7-n3',
    title: { bm: 'Teka Pola Bentuk!', en: 'Spot the Shape Pattern!' },
    memoryCue: {
      bm: 'Cari kumpulan bentuk yang berulang: □, △, ○ lalu ulang lagi!',
      en: 'Find the repeating set: □, △, ○ then repeat it!',
    },
    spec: {
      kind: 'operation-steps',
      steps: [
        {
          badge: '1',
          title: { bm: 'Lihat Susunan', en: 'Look at Order' },
          math: '□, △, ○',
        },
        {
          badge: '2',
          title: { bm: 'Ulang Semula', en: 'Repeat Again' },
          math: '□, △, ○',
        },
        {
          badge: '3',
          title: { bm: 'Seterusnya?', en: 'What’s Next?' },
          math: '□ → △ → ○',
        },
      ],
    },
  },

  // === y1-c8: Pengurusan Data ===
  'y1-c8-n1': {
    noteId: 'y1-c8-n1',
    title: { bm: 'Gundalan: Ikat 5!', en: 'Tally: Bundle of 5!' },
    memoryCue: {
      bm: '4 garis tegak, garis ke-5 melintang! Senang kira lima-lima.',
      en: '4 straight lines, cross the 5th! Easy to count in fives.',
    },
    spec: {
      kind: 'data-chart',
      mode: 'tally',
      items: [
        { label: 'A (|||)', value: 3 },
        { label: 'B (||||/)', value: 5 },
        { label: 'C (||||/ |)', value: 6 },
        { label: 'D (||||/ |||)', value: 8, highlight: true },
      ],
    },
  },
  'y1-c8-n2': {
    noteId: 'y1-c8-n2',
    title: { bm: 'Piktograf Mudah (1 Gambar = 1)', en: 'Simple Pictograph (1 = 1)' },
    memoryCue: {
      bm: 'Kira gambar satu baris untuk tahu jumlah. Cari "lebihnya" = tolak!',
      en: 'Count pictures in a row for total. "How many more" = minus!',
    },
    spec: {
      kind: 'data-chart',
      mode: 'pictograph',
      items: [
        { label: 'Epal', value: 4 },
        { label: 'Oren', value: 6, highlight: true },
        { label: 'Mangga', value: 3 },
      ],
      keyText: { bm: '1 simbol = 1 buah', en: '1 symbol = 1 fruit' },
    },
  },
  'y1-c8-n3': {
    noteId: 'y1-c8-n3',
    title: { bm: 'Jumlah & Beza Data', en: 'Total & Difference' },
    memoryCue: {
      bm: 'Kata kunci "jumlah" = TAMBAH (+). Kata kunci "beza/lebih" = TOLAK (−)!',
      en: 'Keyword "total" = ADD (+). Keyword "more/less" = SUBTRACT (−)!',
    },
    spec: {
      kind: 'operation-steps',
      steps: [
        {
          badge: '+',
          title: { bm: 'Cari Jumlah', en: 'Find Total' },
          math: '8 + 4 = 12',
          note: { bm: 'Gabung semua data', en: 'Combine the counts' },
        },
        {
          badge: '−',
          title: { bm: 'Cari Beza', en: 'Find Difference' },
          math: '6 − 4 = 2',
          note: { bm: 'Besar tolak kecil', en: 'Big minus small' },
        },
      ],
    },
  },
};
