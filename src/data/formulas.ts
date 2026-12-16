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
  },
  {
    id: 'fm-place-value-partition',
    title: {
      bm: 'Cerakinan Nilai Digit',
      en: 'Digit Value Partitioning',
    },
    formula: 'N = (a × 10^3) + (b × 10^2) + (c × 10) + d',
    explanation: {
      bm: 'Nyatakan setiap digit sebagai hasil darab dengan nilai tempatnya sebelum menjumlahkan kesemua nilai digit.',
      en: 'Express each digit as a product of its place value before summing all the digit values together.',
    },
    strandId: 'numbers',
    years: [1, 2, 3, 4, 5, 6],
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
  },
  {
    id: 'fm-profit-loss',
    title: {
      bm: 'Untung dan Rugi',
      en: 'Profit and Loss',
    },
    formula: 'Δ = S - C',
    explanation: {
      bm: 'Apabila harga jual S melebihi harga kos C, peniaga mendapat untung (S - C). Apabila C melebihi S, peniaga mengalami rugi (C - S).',
      en: 'When selling price S exceeds cost price C, profit is S - C. When C exceeds S, loss is C - S.',
    },
    strandId: 'money',
    years: [4, 5, 6],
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
  },
  {
    id: 'fm-time-short-units',
    title: {
      bm: 'Penukaran Unit Saat, Minit, Jam dan Hari',
      en: 'Seconds, Minutes, Hours and Days Conversion',
    },
    formula: '60 s = 1 min ; 60 min = 1 (× 60) ; 24 = 1 (× 24)',
    explanation: {
      bm: '1 minit = 60 saat, 1 jam = 60 minit, dan 1 hari = 24 jam. Darab apabila menukar ke unit lebih kecil, bahagi ke unit lebih besar.',
      en: '1 minute = 60 seconds, 1 hour = 60 minutes, and 1 day = 24 hours. Multiply to convert to smaller units, divide for larger units.',
    },
    strandId: 'time',
    years: [2, 3, 4, 5, 6],
  },
  {
    id: 'fm-time-long-units',
    title: {
      bm: 'Penukaran Unit Minggu, Tahun, Dekad dan Abad',
      en: 'Weeks, Years, Decades and Centuries Conversion',
    },
    formula: '1 : 7 | 1 : 12 | 1 : 10 | 1 : 100',
    explanation: {
      bm: '1 minggu = 7 hari, 1 tahun = 12 bulan (365 atau 366 hari), 1 dekad = 10 tahun, dan 1 abad = 100 tahun (10 dekad).',
      en: '1 week = 7 days, 1 year = 12 months (365 or 366 days), 1 decade = 10 years, and 1 century = 100 years (10 decades).',
    },
    strandId: 'time',
    years: [3, 4, 5, 6],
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
  },
];
