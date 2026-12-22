import type { FormulaEntry } from '../types/math';

export const FORMULAS: FormulaEntry[] = [
  {
    id: 'fm-bodmas-kudabatak',
    title: {
      bm: 'Tertib Operasi Bergabung (KUDABATAK)',
      en: 'Order of Combined Operations (BODMAS)',
    },
    formula: '( ) → ×, ÷ → +, -',
    explanation: {
      bm: 'Selesaikan operasi dalam kurungan dahulu, diikuti darab atau bahagi dari kiri ke kanan, kemudian tambah atau tolak dari kiri ke kanan.',
      en: 'Evaluate brackets first, then multiplication or division from left to right, and finally addition or subtraction from left to right.',
    },
    strandId: 'numbers',
    years: [4, 5, 6],
    workedExample: {
      problem: {
        bm: 'Hitung (12 + 8) ÷ 4 + 3.',
        en: 'Calculate (12 + 8) ÷ 4 + 3.',
      },
      steps: [
        { bm: 'Selesaikan kurungan dahulu: 12 + 8 = 20.', en: 'Solve brackets first: 12 + 8 = 20.' },
        { bm: 'Selesaikan bahagi: 20 ÷ 4 = 5.', en: 'Divide next: 20 ÷ 4 = 5.' },
        { bm: 'Selesaikan tambah: 5 + 3 = 8.', en: 'Add last: 5 + 3 = 8.' },
      ],
    },
  },
  {
    id: 'fm-place-value-partition',
    title: {
      bm: 'Cerakinan Nilai Digit',
      en: 'Digit Value Partitioning',
    },
    formula: '(a × 1 000 000) + (b × 100 000) + (c × 10 000) + (d × 1 000) + (e × 100) + (f × 10) + g',
    explanation: {
      bm: 'Cerakinan ini boleh digunakan untuk nombor 2 digit sehingga 7 digit (juta, Tahun 1–6). Nyatakan setiap digit sebagai hasil darab dengan nilai tempatnya sebelum menjumlahkan kesemuanya.',
      en: 'This expansion works for 2-digit up to 7-digit numbers (millions, Years 1–6). Express each digit multiplied by its place value, then sum them together.',
    },
    strandId: 'numbers',
    years: [1, 2, 3, 4, 5, 6],
    workedExample: {
      problem: {
        bm: 'Cerakinkan nombor 342 mengikut nilai digit (dan 1 250 400 untuk Tahun 6).',
        en: 'Partition 342 by digit value (and 1 250 400 for Year 6).',
      },
      steps: [
        { bm: '342 = (3 × 100) + (4 × 10) + 2 = 300 + 40 + 2.', en: '342 = (3 × 100) + (4 × 10) + 2 = 300 + 40 + 2.' },
        { bm: '1 250 400 = 1 000 000 + 200 000 + 50 000 + 400.', en: '1 250 400 = 1 000 000 + 200 000 + 50 000 + 400.' },
      ],
      visual: { kind: 'base-ten', value: 342 },
    },
  },
  {
    id: 'fm-fraction-of-quantity',
    title: {
      bm: 'Pecahan daripada Suatu Kuantiti',
      en: 'Fraction of a Quantity',
    },
    formula: 'frac(a,b) × Q = (Q ÷ b) × a',
    explanation: {
      bm: 'Bahagikan kuantiti Q dengan penyebut b untuk mencari nilai satu bahagian, kemudian darabkan dengan pengangka a.',
      en: 'Divide the quantity Q by the denominator b to find one part, then multiply by the numerator a.',
    },
    strandId: 'fractions',
    years: [4, 5, 6],
    workedExample: {
      problem: {
        bm: 'Cari frac(3,4) daripada 20 biji guli.',
        en: 'Find frac(3,4) of 20 marbles.',
      },
      steps: [
        { bm: 'Cari 1 bahagian: 20 ÷ 4 = 5 biji guli.', en: 'Find 1 part: 20 ÷ 4 = 5 marbles.' },
        { bm: 'Ambil 3 bahagian: 5 × 3 = 15 biji guli.', en: 'Take 3 parts: 5 × 3 = 15 marbles.' },
      ],
      visual: { kind: 'fraction-visual', mode: 'bar', num: 3, den: 4 },
    },
  },
  {
    id: 'fm-fraction-division',
    title: {
      bm: 'Pembahagian Pecahan (Songsangkan dan Darab)',
      en: 'Division of Fractions (Invert and Multiply)',
    },
    formula: 'frac(a,b) ÷ frac(c,d) = frac(a,b) × frac(d,c)',
    explanation: {
      bm: 'Kekalkan pecahan pertama, tukar tanda bahagi kepada darab, dan songsangkan pecahan kedua kepada salingannya.',
      en: 'Keep the first fraction, change division to multiplication, and flip the second fraction to its reciprocal.',
    },
    strandId: 'fractions',
    years: [6],
    workedExample: {
      problem: {
        bm: 'Hitung frac(1,2) ÷ frac(1,4).',
        en: 'Calculate frac(1,2) ÷ frac(1,4).',
      },
      steps: [
        { bm: 'Songsangkan frac(1,4) menjadi frac(4,1).', en: 'Flip frac(1,4) into frac(4,1).' },
        { bm: 'Darab: frac(1,2) × frac(4,1) = frac(4,2) = 2.', en: 'Multiply: frac(1,2) × frac(4,1) = frac(4,2) = 2.' },
      ],
      visual: { kind: 'fraction-visual', mode: 'bar', num: 1, den: 2 },
    },
  },
  {
    id: 'fm-percentage-of-quantity',
    title: {
      bm: 'Peratusan daripada Suatu Kuantiti',
      en: 'Percentage of a Quantity',
    },
    formula: 'frac(p,100) × Q',
    explanation: {
      bm: 'Tukarkan peratus p% kepada pecahan perseratus dan darabkan dengan kuantiti asal Q.',
      en: 'Convert the percentage p% into a fraction over 100 and multiply by the original quantity Q.',
    },
    strandId: 'fractions',
    years: [5, 6],
    workedExample: {
      problem: {
        bm: 'Cari 25% daripada 80 biji epal.',
        en: 'Find 25% of 80 apples.',
      },
      steps: [
        { bm: 'Tulis 25% sebagai frac(25,100) = frac(1,4).', en: 'Write 25% as frac(25,100) = frac(1,4).' },
        { bm: 'Kira: frac(1,4) × 80 = 20 biji epal.', en: 'Calculate: frac(1,4) × 80 = 20 apples.' },
      ],
      visual: { kind: 'fraction-visual', mode: 'grid100', num: 25, den: 100 },
    },
  },
  {
    id: 'fm-quantity-as-percentage',
    title: {
      bm: 'Menukar Pecahan atau Kuantiti kepada Peratus',
      en: 'Expressing a Quantity as a Percentage',
    },
    formula: 'frac(x,y) × 100%',
    explanation: {
      bm: 'Bahagikan bahagian x dengan jumlah keseluruhan y, kemudian darabkan dengan 100% untuk memperoleh nilai peratusan.',
      en: 'Divide the part x by the total whole y, then multiply by 100% to obtain the percentage.',
    },
    strandId: 'fractions',
    years: [4, 5, 6],
    workedExample: {
      problem: {
        bm: 'Ali dapat 18 daripada 20 markah. Berapakah peratus markahnya?',
        en: 'Ali scored 18 out of 20 marks. What is his percentage?',
      },
      steps: [
        { bm: 'Bentuk pecahan: frac(18,20).', en: 'Write as fraction: frac(18,20).' },
        { bm: 'Darab dengan 100%: frac(18,20) × 100% = 90%.', en: 'Multiply by 100%: frac(18,20) × 100% = 90%.' },
      ],
      visual: { kind: 'fraction-visual', mode: 'grid100', num: 90, den: 100 },
    },
  },
  {
    id: 'fm-percentage-change',
    title: {
      bm: 'Peratus Peningkatan atau Penurunan',
      en: 'Percentage Increase or Decrease',
    },
    formula: 'frac(|V₂ - V₁|,V₁) × 100%',
    explanation: {
      bm: 'Cari beza antara nilai baharu V₂ dengan nilai asal V₁, bahagikan dengan nilai asal V₁, dan darabkan dengan 100%.',
      en: 'Find the difference between the new value V₂ and original value V₁, divide by the original value V₁, and multiply by 100%.',
    },
    strandId: 'fractions',
    years: [6],
    workedExample: {
      problem: {
        bm: 'Harga buku naik dari RM20 ke RM25. Berapakah peratus kenaikan?',
        en: 'A book price rises from RM20 to RM25. What is the percentage increase?',
      },
      steps: [
        { bm: 'Cari beza: RM25 − RM20 = RM5.', en: 'Find the difference: RM25 − RM20 = RM5.' },
        { bm: 'Bahagi dengan harga asal: frac(5,20) × 100% = 25%.', en: 'Divide by original price: frac(5,20) × 100% = 25%.' },
      ],
    },
  },
  {
    id: 'fm-profit-loss',
    title: {
      bm: 'Untung dan Rugi',
      en: 'Profit and Loss',
    },
    formula: 'Untung = S - C ; Rugi = C - S',
    explanation: {
      bm: 'Apabila harga jual S melebihi harga kos C, peniaga mendapat untung (S - C). Apabila C melebihi S, peniaga mengalami rugi (C - S).',
      en: 'When selling price S exceeds cost price C, profit is S - C. When C exceeds S, loss is C - S.',
    },
    strandId: 'money',
    years: [4, 5, 6],
    workedExample: {
      problem: {
        bm: 'Sebuah beg dibeli pada kos RM40 dan dijual RM55. Cari untung.',
        en: 'A bag costs RM40 and is sold for RM55. Find the profit.',
      },
      steps: [
        { bm: 'Harga jual RM55 > harga kos RM40, jadi ia untung.', en: 'Selling RM55 > cost RM40, so it is a profit.' },
        { bm: 'Untung = RM55 − RM40 = RM15.', en: 'Profit = RM55 − RM40 = RM15.' },
      ],
      visual: { kind: 'money-clock', mode: 'money', notes: [10, 5] },
    },
  },
  {
    id: 'fm-profit-percentage',
    title: {
      bm: 'Peratus Untung atau Rugi',
      en: 'Percentage Profit or Loss',
    },
    formula: 'frac(|S - C|,C) × 100%',
    explanation: {
      bm: 'Bahagikan jumlah untung atau rugi dengan harga kos asal C, kemudian darabkan dengan 100%.',
      en: 'Divide the profit or loss amount by the original cost price C, then multiply by 100%.',
    },
    strandId: 'money',
    years: [6],
    workedExample: {
      problem: {
        bm: 'Kos kasut ialah RM50 dan untung ialah RM10. Berapakah peratus untung?',
        en: 'Shoes cost RM50 and the profit is RM10. What is the percentage profit?',
      },
      steps: [
        { bm: 'Untung ÷ kos: frac(10,50).', en: 'Profit ÷ cost: frac(10,50).' },
        { bm: 'Darab 100%: frac(10,50) × 100% = 20%.', en: 'Multiply by 100%: frac(10,50) × 100% = 20%.' },
      ],
    },
  },
  {
    id: 'fm-discount-net-price',
    title: {
      bm: 'Diskaun dan Harga Selepas Diskaun',
      en: 'Discount and Net Price',
    },
    formula: 'D = frac(d,100) × P ; P₁ = P - D',
    explanation: {
      bm: 'Darabkan kadar diskaun d% dengan harga asal P untuk mendapat nilai potongan D, lalu tolak D daripada P untuk harga bersih P₁.',
      en: 'Multiply the discount rate d% by the original price P to find the discount D, then subtract D from P for the net price P₁.',
    },
    strandId: 'money',
    years: [5, 6],
    workedExample: {
      problem: {
        bm: 'Harga asal baju RM60 dengan diskaun 20%. Kira harga selepas diskaun.',
        en: 'A shirt costs RM60 with a 20% discount. Find the net price.',
      },
      steps: [
        { bm: 'Diskaun D = frac(20,100) × RM60 = RM12.', en: 'Discount D = frac(20,100) × RM60 = RM12.' },
        { bm: 'Harga selepas diskaun = RM60 − RM12 = RM48.', en: 'Net price = RM60 − RM12 = RM48.' },
      ],
    },
  },
  {
    id: 'fm-simple-interest',
    title: {
      bm: 'Faedah Mudah',
      en: 'Simple Interest',
    },
    formula: 'I = P × r × t ; A = P + I',
    explanation: {
      bm: 'Kira faedah I dengan mendarabkan prinsipal P, kadar faedah tahunan r, dan tempoh tahun t. Jumlah simpanan A ialah P + I.',
      en: 'Calculate interest I by multiplying principal P, annual rate r, and time in years t. The final amount A is P + I.',
    },
    strandId: 'money',
    years: [5, 6],
    workedExample: {
      problem: {
        bm: 'Simpanan RM1 000 pada kadar 3% setahun selama 2 tahun. Kira jumlah akhir.',
        en: 'RM1,000 is saved at 3% per year for 2 years. Find the final amount.',
      },
      steps: [
        { bm: 'Faedah I = RM1 000 × frac(3,100) × 2 = RM60.', en: 'Interest I = RM1,000 × frac(3,100) × 2 = RM60.' },
        { bm: 'Jumlah simpanan A = RM1 000 + RM60 = RM1 060.', en: 'Final amount A = RM1,000 + RM60 = RM1,060.' },
      ],
    },
  },
  {
    id: 'fm-time-12-24-conversion',
    title: {
      bm: 'Penukaran Sistem 12 Jam dan 24 Jam',
      en: '12-Hour and 24-Hour System Conversion',
    },
    formula: '1:00 p.m. - 11:59 p.m. (+12) → 1300 - 2359',
    explanation: {
      bm: 'Waktu pagi 12:00 a.m. menjadi 0000 dan 1:00 a.m.–11:59 a.m. menjadi 0100–1159. Waktu petang dari 1:00 p.m. ditambah 12 pada bahagian jam.',
      en: 'Midnight 12:00 a.m. becomes 0000 and 1:00 a.m.–11:59 a.m. become 0100–1159. From 1:00 p.m. onwards, add 12 to the hour digits.',
    },
    strandId: 'time',
    years: [4, 5, 6],
    workedExample: {
      problem: {
        bm: 'Tukar 3:30 p.m. kepada sistem 24 jam.',
        en: 'Convert 3:30 p.m. to the 24-hour clock.',
      },
      steps: [
        { bm: 'Tambah 12 pada jam: 3 + 12 = 15.', en: 'Add 12 to the hour: 3 + 12 = 15.' },
        { bm: 'Gabung dengan minit: Jam 1530.', en: 'Combine with minutes: 1530 hrs.' },
      ],
      visual: { kind: 'money-clock', mode: 'clock', hour: 15, minute: 30, is24h: true },
    },
  },
  {
    id: 'fm-time-short-units',
    title: {
      bm: 'Penukaran Unit Saat, Minit, Jam dan Hari',
      en: 'Seconds, Minutes, Hours and Days Conversion',
    },
    formula: '1 min = 60 s ; 1 jam = 60 min ; 1 hari = 24 jam',
    explanation: {
      bm: '1 minit = 60 saat, 1 jam = 60 minit, dan 1 hari = 24 jam. Darab apabila menukar ke unit lebih kecil, bahagi ke unit lebih besar.',
      en: '1 minute = 60 seconds, 1 hour = 60 minutes, and 1 day = 24 hours. Multiply to convert to smaller units, divide for larger units.',
    },
    strandId: 'time',
    years: [2, 3, 4, 5, 6],
    workedExample: {
      problem: {
        bm: 'Tukar 2 jam 15 minit kepada minit.',
        en: 'Convert 2 hours 15 minutes into minutes.',
      },
      steps: [
        { bm: '2 jam = 2 × 60 = 120 minit.', en: '2 hours = 2 × 60 = 120 minutes.' },
        { bm: 'Tambah 15 minit: 120 + 15 = 135 minit.', en: 'Add 15 minutes: 120 + 15 = 135 minutes.' },
      ],
      visual: { kind: 'money-clock', mode: 'clock', hour: 2, minute: 15, is24h: false },
    },
  },
  {
    id: 'fm-time-long-units',
    title: {
      bm: 'Penukaran Unit Minggu, Tahun, Dekad dan Abad',
      en: 'Weeks, Years, Decades and Centuries Conversion',
    },
    formula: '1 minggu = 7 hari ; 1 tahun = 12 bulan ; 1 dekad = 10 tahun ; 1 abad = 100 tahun',
    explanation: {
      bm: '1 minggu = 7 hari, 1 tahun = 12 bulan (365 atau 366 hari), 1 dekad = 10 tahun, dan 1 abad = 100 tahun (10 dekad).',
      en: '1 week = 7 days, 1 year = 12 months (365 or 366 days), 1 decade = 10 years, and 1 century = 100 years (10 decades).',
    },
    strandId: 'time',
    years: [3, 4, 5, 6],
    workedExample: {
      problem: {
        bm: 'Berapakah bilangan tahun dalam 3 dekad 4 tahun?',
        en: 'How many years are in 3 decades 4 years?',
      },
      steps: [
        { bm: '3 dekad = 3 × 10 = 30 tahun.', en: '3 decades = 3 × 10 = 30 years.' },
        { bm: '30 + 4 = 34 tahun.', en: '30 + 4 = 34 years.' },
      ],
    },
  },
  {
    id: 'fm-metric-length',
    title: {
      bm: 'Penukaran Unit Panjang Metrik (mm, cm, m, km)',
      en: 'Metric Length Conversions (mm, cm, m, km)',
    },
    formula: '1 km = 1 000 m ; 1 m = 100 cm ; 1 cm = 10 mm',
    explanation: {
      bm: 'Darab dengan 1 000 (km ke m), 100 (m ke cm), atau 10 (cm ke mm). Bahagi dengan nilai yang sama apabila menukar ke unit lebih besar.',
      en: 'Multiply by 1 000 (km to m), 100 (m to cm), or 10 (cm to mm). Divide by the same factors when converting to larger units.',
    },
    strandId: 'measurement',
    years: [2, 3, 4, 5, 6],
    workedExample: {
      problem: {
        bm: 'Tukar 2.5 m kepada sentimeter (cm).',
        en: 'Convert 2.5 m into centimetres (cm).',
      },
      steps: [
        { bm: '1 m = 100 cm, jadi darab dengan 100.', en: '1 m = 100 cm, so multiply by 100.' },
        { bm: '2.5 × 100 = 250 cm.', en: '2.5 × 100 = 250 cm.' },
      ],
    },
  },
  {
    id: 'fm-metric-mass',
    title: {
      bm: 'Penukaran Unit Jisim Metrik (g, kg)',
      en: 'Metric Mass Conversions (g, kg)',
    },
    formula: '1 kg = 1 000 g ; frac(1,2) kg = 500 g ; frac(1,4) kg = 250 g',
    explanation: {
      bm: 'Tukar kilogram kepada gram dengan mendarab 1 000; tukar gram kepada kilogram dengan membahagi 1 000.',
      en: 'Convert kilograms to grams by multiplying by 1 000; convert grams to kilograms by dividing by 1 000.',
    },
    strandId: 'measurement',
    years: [2, 3, 4, 5, 6],
    workedExample: {
      problem: {
        bm: 'Tukar 3 kg 400 g kepada gram.',
        en: 'Convert 3 kg 400 g into grams.',
      },
      steps: [
        { bm: '3 kg = 3 × 1 000 = 3 000 g.', en: '3 kg = 3 × 1,000 = 3,000 g.' },
        { bm: '3 000 g + 400 g = 3 400 g.', en: '3,000 g + 400 g = 3,400 g.' },
      ],
    },
  },
  {
    id: 'fm-metric-volume',
    title: {
      bm: 'Penukaran Unit Isi Padu Cecair (ml, l)',
      en: 'Metric Liquid Volume Conversions (ml, l)',
    },
    formula: '1 l = 1 000 ml ; frac(1,2) l = 500 ml ; frac(3,4) l = 750 ml',
    explanation: {
      bm: 'Tukar liter kepada mililiter dengan mendarab 1 000; tukar mililiter kepada liter dengan membahagi 1 000.',
      en: 'Convert litres to millilitres by multiplying by 1 000; convert millilitres to litres by dividing by 1 000.',
    },
    strandId: 'measurement',
    years: [2, 3, 4, 5, 6],
    workedExample: {
      problem: {
        bm: 'Tukar frac(3,4) liter kepada mililiter.',
        en: 'Convert frac(3,4) litre into millilitres.',
      },
      steps: [
        { bm: '1 l = 1 000 ml.', en: '1 l = 1,000 ml.' },
        { bm: 'frac(3,4) × 1 000 ml = 750 ml.', en: 'frac(3,4) × 1,000 ml = 750 ml.' },
      ],
      visual: { kind: 'fraction-visual', mode: 'bar', num: 3, den: 4 },
    },
  },
  {
    id: 'fm-perimeter-regular-polygon',
    title: {
      bm: 'Perimeter Segi Empat Sama dan Poligon Sekata',
      en: 'Perimeter of a Square and Regular Polygon',
    },
    formula: 'P = n × s',
    explanation: {
      bm: 'Darabkan bilangan sisi n dengan panjang satu sisi s. Bagi segi empat sama, n = 4 (P = 4s).',
      en: 'Multiply the number of sides n by the length of one side s. For a square, n = 4 (P = 4s).',
    },
    strandId: 'geometry',
    years: [4, 5, 6],
    workedExample: {
      problem: {
        bm: 'Sebuah segi empat sama mempunyai sisi 5 cm. Cari perimeternya.',
        en: 'A square has sides of 5 cm. Find its perimeter.',
      },
      steps: [
        { bm: 'Segi empat sama ada 4 sisi sama panjang (n = 4).', en: 'A square has 4 equal sides (n = 4).' },
        { bm: 'Perimeter = 4 × 5 cm = 20 cm.', en: 'Perimeter = 4 × 5 cm = 20 cm.' },
      ],
      visual: { kind: 'geometry-grid', mode: 'rect', width: 5, height: 5, highlight: 'perimeter' },
    },
  },
  {
    id: 'fm-perimeter-rectangle',
    title: {
      bm: 'Perimeter Segi Empat Tepat',
      en: 'Perimeter of a Rectangle',
    },
    formula: 'P = 2 × (l + w)',
    explanation: {
      bm: 'Tambahkan ukuran panjang l dan lebar w, kemudian darabkan jumlah tersebut dengan 2.',
      en: 'Add the length l and width w together, then multiply the sum by 2.',
    },
    strandId: 'geometry',
    years: [4, 5, 6],
    workedExample: {
      problem: {
        bm: 'Segi empat tepat panjang 6 cm dan lebar 3 cm. Cari perimeter.',
        en: 'A rectangle is 6 cm long and 3 cm wide. Find the perimeter.',
      },
      steps: [
        { bm: 'Tambah panjang + lebar: 6 + 3 = 9 cm.', en: 'Add length + width: 6 + 3 = 9 cm.' },
        { bm: 'Darab dengan 2: 2 × 9 cm = 18 cm.', en: 'Multiply by 2: 2 × 9 cm = 18 cm.' },
      ],
      visual: { kind: 'geometry-grid', mode: 'rect', width: 6, height: 3, highlight: 'perimeter' },
    },
  },
  {
    id: 'fm-perimeter-triangle',
    title: {
      bm: 'Perimeter Segi Tiga',
      en: 'Perimeter of a Triangle',
    },
    formula: 'P = a + b + c',
    explanation: {
      bm: 'Jumlahkan panjang ketiga-tiga sisi luar a, b, dan c bagi segi tiga tersebut.',
      en: 'Add the lengths of all three outer sides a, b, and c of the triangle.',
    },
    strandId: 'geometry',
    years: [4, 5, 6],
    workedExample: {
      problem: {
        bm: 'Sisi segi tiga ialah 4 cm, 5 cm, dan 6 cm. Cari perimeter.',
        en: 'A triangle has sides 4 cm, 5 cm, and 6 cm. Find the perimeter.',
      },
      steps: [
        { bm: 'Jumlahkan ketiga-tiga sisi: 4 + 5 + 6.', en: 'Add all three sides: 4 + 5 + 6.' },
        { bm: 'Perimeter = 15 cm.', en: 'Perimeter = 15 cm.' },
      ],
    },
  },
  {
    id: 'fm-area-square-rect',
    title: {
      bm: 'Luas Segi Empat Sama dan Segi Empat Tepat',
      en: 'Area of a Square and Rectangle',
    },
    formula: 'A = s^2 ; A = l × w',
    explanation: {
      bm: 'Luas segi empat sama ialah sisi × sisi (s^2), manakala luas segi empat tepat ialah panjang l × lebar w dalam unit persegi.',
      en: 'The area of a square is side × side (s^2), and the area of a rectangle is length l × width w in square units.',
    },
    strandId: 'geometry',
    years: [4, 5, 6],
    workedExample: {
      problem: {
        bm: 'Cari luas segi empat tepat 6 cm × 4 cm.',
        en: 'Find the area of a 6 cm × 4 cm rectangle.',
      },
      steps: [
        { bm: 'Darab panjang dengan lebar: 6 cm × 4 cm.', en: 'Multiply length by width: 6 cm × 4 cm.' },
        { bm: 'Luas = 24 cm^2.', en: 'Area = 24 cm^2.' },
      ],
      visual: { kind: 'geometry-grid', mode: 'rect', width: 6, height: 4, highlight: 'area' },
    },
  },
  {
    id: 'fm-area-triangle',
    title: {
      bm: 'Luas Segi Tiga',
      en: 'Area of a Triangle',
    },
    formula: 'A = frac(1,2) × b × h',
    explanation: {
      bm: 'Darabkan separuh daripada panjang tapak b dengan tinggi serenjang h segi tiga tersebut.',
      en: 'Multiply one half of the base length b by the perpendicular height h of the triangle.',
    },
    strandId: 'geometry',
    years: [4, 5, 6],
    workedExample: {
      problem: {
        bm: 'Segi tiga mempunyai tapak 8 cm dan tinggi 5 cm. Cari luasnya.',
        en: 'A triangle has base 8 cm and height 5 cm. Find its area.',
      },
      steps: [
        { bm: 'Kira tapak × tinggi: 8 × 5 = 40.', en: 'Multiply base × height: 8 × 5 = 40.' },
        { bm: 'Bahagi 2: frac(1,2) × 40 = 20 cm^2.', en: 'Divide by 2: frac(1,2) × 40 = 20 cm^2.' },
      ],
    },
  },
  {
    id: 'fm-volume-cube-cuboid',
    title: {
      bm: 'Isi Padu Kubus dan Kuboid',
      en: 'Volume of a Cube and Cuboid',
    },
    formula: 'V = s^3 ; V = l × w × h',
    explanation: {
      bm: 'Isi padu kubus ialah s × s × s (s^3), manakala isi padu kuboid ialah panjang l × lebar w × tinggi h dalam unit padu.',
      en: 'The volume of a cube is s × s × s (s^3), and the volume of a cuboid is length l × width w × height h in cubic units.',
    },
    strandId: 'geometry',
    years: [4, 5, 6],
    workedExample: {
      problem: {
        bm: 'Sebuah kuboid berukuran 5 cm × 3 cm × 2 cm. Cari isi padunya.',
        en: 'A cuboid measures 5 cm × 3 cm × 2 cm. Find its volume.',
      },
      steps: [
        { bm: 'Darab panjang × lebar: 5 × 3 = 15 cm^2.', en: 'Multiply length × width: 5 × 3 = 15 cm^2.' },
        { bm: 'Darab tinggi: 15 × 2 = 30 cm^3.', en: 'Multiply by height: 15 × 2 = 30 cm^3.' },
      ],
    },
  },
  {
    id: 'fm-circle-diameter-radius',
    title: {
      bm: 'Diameter dan Jejari Bulatan',
      en: 'Circle Diameter and Radius',
    },
    formula: 'd = 2r ; r = frac(d,2)',
    explanation: {
      bm: 'Diameter d ialah dua kali jejari r. Jejari r pula ialah separuh daripada diameter d.',
      en: 'The diameter d is twice the radius r. Conversely, the radius r is half of the diameter d.',
    },
    strandId: 'geometry',
    years: [6],
    workedExample: {
      problem: {
        bm: 'Jejari bulatan ialah 7 cm. Berapakah diameternya?',
        en: 'A circle has radius 7 cm. What is its diameter?',
      },
      steps: [
        { bm: 'Gunakan d = 2 × r.', en: 'Use d = 2 × r.' },
        { bm: 'd = 2 × 7 cm = 14 cm.', en: 'd = 2 × 7 cm = 14 cm.' },
      ],
      visual: { kind: 'geometry-grid', mode: 'circle', radius: 7, highlight: 'diameter' },
    },
  },
  {
    id: 'fm-circle-circumference-area',
    title: {
      bm: 'Lilitan dan Luas Bulatan',
      en: 'Circle Circumference and Area',
    },
    formula: 'C = 2πr = πd ; A = πr^2',
    explanation: {
      bm: 'Gunakan nilai π ≈ frac(22,7) atau 3.142. Lilitan C ialah 2πr (atau πd) dan luas bulatan A ialah π × r × r.',
      en: 'Use π ≈ frac(22,7) or 3.142. Circumference C is 2πr (or πd) and the area A is π × r × r.',
    },
    strandId: 'geometry',
    years: [6],
    workedExample: {
      problem: {
        bm: 'Cari lilitan bulatan berjejari 7 cm (guna π = frac(22,7)).',
        en: 'Find the circumference of a circle with radius 7 cm (use π = frac(22,7)).',
      },
      steps: [
        { bm: 'C = 2 × frac(22,7) × 7 cm.', en: 'C = 2 × frac(22,7) × 7 cm.' },
        { bm: 'Mansuhkan 7: C = 2 × 22 = 44 cm.', en: 'Cancel 7: C = 2 × 22 = 44 cm.' },
      ],
      visual: { kind: 'geometry-grid', mode: 'circle', radius: 7, highlight: 'radius' },
    },
  },
  {
    id: 'fm-polygon-interior-angles',
    title: {
      bm: 'Hasil Tambah Sudut Pedalaman Poligon',
      en: 'Sum of Interior Angles of a Polygon',
    },
    formula: 'S = (n - 2) × 180°',
    explanation: {
      bm: 'Dengan n sebagai bilangan sisi poligon, tolak 2 daripada n dan darabkan dengan 180°. Bagi poligon sekata, satu sudut = S ÷ n.',
      en: 'Where n is the number of sides, subtract 2 from n and multiply by 180°. For a regular polygon, one angle equals S ÷ n.',
    },
    strandId: 'geometry',
    years: [5, 6],
    workedExample: {
      problem: {
        bm: 'Cari jumlah sudut pedalaman pentagon (5 sisi).',
        en: 'Find the sum of interior angles of a pentagon (5 sides).',
      },
      steps: [
        { bm: 'Tolak 2: 5 − 2 = 3 segi tiga.', en: 'Subtract 2: 5 − 2 = 3 triangles.' },
        { bm: 'Darab 180°: 3 × 180° = 540°.', en: 'Multiply by 180°: 3 × 180° = 540°.' },
      ],
    },
  },
  {
    id: 'fm-coordinate-distance',
    title: {
      bm: 'Jarak Mengufuk dan Jarak Mencancang',
      en: 'Horizontal and Vertical Distance',
    },
    formula: 'Δx = |x₂ - x₁| ; Δy = |y₂ - y₁|',
    explanation: {
      bm: 'Jarak mengufuk ialah beza positif antara koordinat-x kedua-dua titik; jarak mencancang ialah beza positif antara koordinat-y.',
      en: 'Horizontal distance is the positive difference between the x-coordinates; vertical distance is the positive difference between the y-coordinates.',
    },
    strandId: 'coordinates',
    years: [5, 6],
    workedExample: {
      problem: {
        bm: 'Cari jarak dari titik A(2, 1) ke B(6, 4).',
        en: 'Find the distance from A(2, 1) to B(6, 4).',
      },
      steps: [
        { bm: 'Jarak mengufuk: |6 − 2| = 4 unit.', en: 'Horizontal distance: |6 − 2| = 4 units.' },
        { bm: 'Jarak mencancang: |4 − 1| = 3 unit.', en: 'Vertical distance: |4 − 1| = 3 units.' },
      ],
    },
  },
  {
    id: 'fm-mean',
    title: {
      bm: 'Min (Purata)',
      en: 'Mean (Average)',
    },
    formula: 'x̄ = frac(Σx,N)',
    explanation: {
      bm: 'Min x̄ diperoleh dengan membahagikan jumlah semua nilai data (Σx) dengan bilangan data (N).',
      en: 'The mean x̄ is found by dividing the sum of all data values (Σx) by the total count of values (N).',
    },
    strandId: 'data',
    years: [5, 6],
    workedExample: {
      problem: {
        bm: 'Cari min bagi set data: 4, 6, 8, 10.',
        en: 'Find the mean of: 4, 6, 8, 10.',
      },
      steps: [
        { bm: 'Jumlah semua nilai: 4 + 6 + 8 + 10 = 28.', en: 'Sum all values: 4 + 6 + 8 + 10 = 28.' },
        { bm: 'Bahagi dengan bilangan (4): 28 ÷ 4 = 7.', en: 'Divide by count (4): 28 ÷ 4 = 7.' },
      ],
      visual: {
        kind: 'data-bars',
        mode: 'bars',
        values: [
          { label: 'A', value: 4 },
          { label: 'B', value: 6 },
          { label: 'C', value: 8 },
          { label: 'D', value: 10 },
        ],
      },
    },
  },
  {
    id: 'fm-range',
    title: {
      bm: 'Julat Set Data',
      en: 'Range of a Data Set',
    },
    formula: 'R = x_max - x_min',
    explanation: {
      bm: 'Julat R ialah beza antara nilai data paling besar dengan nilai data paling kecil dalam satu set data.',
      en: 'The range R is the difference between the greatest value and the smallest value in a data set.',
    },
    strandId: 'data',
    years: [5, 6],
    workedExample: {
      problem: {
        bm: 'Cari julat bagi markah: 3, 7, 5, 11, 6.',
        en: 'Find the range of marks: 3, 7, 5, 11, 6.',
      },
      steps: [
        { bm: 'Nilai maksimum = 11; nilai minimum = 3.', en: 'Maximum = 11; minimum = 3.' },
        { bm: 'Julat = 11 − 3 = 8.', en: 'Range = 11 − 3 = 8.' },
      ],
      visual: {
        kind: 'data-bars',
        mode: 'bars',
        values: [
          { label: 'Min', value: 3 },
          { label: 'Maks', value: 11 },
        ],
      },
    },
  },
];
