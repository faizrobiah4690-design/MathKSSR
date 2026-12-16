import type { GlossaryTerm } from '../types/math';

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  // =========================================================================
  // 1. NUMBERS & OPERATIONS (numbers)
  // =========================================================================
  {
    id: 'gl-place-value',
    term: { bm: 'Nilai Tempat', en: 'Place Value' },
    definition: {
      bm: 'Kedudukan sesuatu digit dalam suatu nombor seperti sa, puluh, ratus, ribu, puluh ribu, ratus ribu, atau juta.',
      en: 'The position of a digit in a number, such as ones, tens, hundreds, thousands, ten thousands, hundred thousands, or millions.',
    },
    example: '4 582 → 5 = 500 (ratus / hundreds)',
    strandId: 'numbers',
    years: [1, 2, 3, 4, 5, 6],
  },
  {
    id: 'gl-digit-value',
    term: { bm: 'Nilai Digit', en: 'Digit Value' },
    definition: {
      bm: 'Nilai sebenar bagi sesuatu digit berdasarkan kedudukan nilai tempatnya dalam suatu nombor.',
      en: 'The actual value represented by a digit based on its place value position in a number.',
    },
    example: '73 914 → 3 = 3 000',
    strandId: 'numbers',
    years: [1, 2, 3, 4, 5, 6],
  },
  {
    id: 'gl-partitioning',
    term: { bm: 'Cerakinan', en: 'Partitioning' },
    definition: {
      bm: 'Memisahkan suatu nombor kepada hasil tambah mengikut nilai tempat atau nilai digit setiap digitnya.',
      en: 'Breaking a number into the sum of its parts according to the place value or digit value of each digit.',
    },
    example: '6 409 = 6 000 + 400 + 9',
    strandId: 'numbers',
    years: [1, 2, 3, 4, 5, 6],
  },
  {
    id: 'gl-rounding',
    term: { bm: 'Pembundaran', en: 'Rounding Off' },
    definition: {
      bm: 'Menghampirkan suatu nombor kepada nilai tempat tertentu; tambah 1 jika digit di kanan ialah 5 hingga 9.',
      en: 'Approximating a number to a specified place value; round up by 1 when the digit to the right is 5 to 9.',
    },
    example: '3 468 ≈ 3 500',
    strandId: 'numbers',
    years: [1, 2, 3, 4, 5, 6],
  },
  {
    id: 'gl-even-odd',
    term: { bm: 'Nombor Genap dan Ganjil', en: 'Even and Odd Numbers' },
    definition: {
      bm: 'Nombor genap boleh dibahagi tepat dengan 2 (berakhir dengan 0, 2, 4, 6, 8); nombor ganjil berbaki 1 apabila dibahagi dengan 2.',
      en: 'Even numbers are divisible by 2 with no remainder (ending in 0, 2, 4, 6, 8); odd numbers leave a remainder of 1 when divided by 2.',
    },
    example: '24 ÷ 2 = 12 ; 25 ÷ 2 = 12 R1',
    strandId: 'numbers',
    years: [1, 2, 3, 4],
  },
  {
    id: 'gl-prime-number',
    term: { bm: 'Nombor Perdana', en: 'Prime Number' },
    definition: {
      bm: 'Nombor bulat lebih besar daripada 1 yang hanya boleh dibahagi tepat dengan 1 dan dirinya sendiri.',
      en: 'A whole number greater than 1 that has exactly two factors: 1 and itself.',
    },
    example: '2, 3, 5, 7, 11, 13, 17, 19',
    strandId: 'numbers',
    years: [5, 6],
  },
  {
    id: 'gl-composite-number',
    term: { bm: 'Nombor Gubahan', en: 'Composite Number' },
    definition: {
      bm: 'Nombor bulat lebih besar daripada 1 yang mempunyai lebih daripada dua faktor (bukan nombor perdana).',
      en: 'A whole number greater than 1 that has more than two factors (not a prime number).',
    },
    example: '4, 6, 8, 9, 10, 12, 15',
    strandId: 'numbers',
    years: [6],
  },
  {
    id: 'gl-combined-operations',
    term: { bm: 'Operasi Bergabung', en: 'Combined Operations' },
    definition: {
      bm: 'Pengiraan yang melibatkan lebih daripada satu operasi mengikut tertib: kurungan dahulu, kemudian darab atau bahagi, dan akhir sekali tambah atau tolak.',
      en: 'Calculations involving more than one operation following the order: brackets first, then multiplication or division, and finally addition or subtraction.',
    },
    example: '12 + 4 × (9 - 3) = 12 + 4 × 6 = 36',
    strandId: 'numbers',
    years: [4, 5, 6],
  },

  // =========================================================================
  // 2. FRACTIONS, DECIMALS & PERCENTAGES (fractions)
  // =========================================================================
  {
    id: 'gl-proper-fraction',
    term: { bm: 'Pecahan Wajar', en: 'Proper Fraction' },
    definition: {
      bm: 'Pecahan yang pengangkanya lebih kecil daripada penyebutnya, jadi nilainya sentiasa kurang daripada 1.',
      en: 'A fraction whose numerator is smaller than its denominator, so its value is always less than 1.',
    },
    example: 'frac(3,4) ; frac(5,8)',
    strandId: 'fractions',
    years: [1, 2, 3, 4, 5, 6],
  },
  {
    id: 'gl-improper-fraction',
    term: { bm: 'Pecahan Tak Wajar', en: 'Improper Fraction' },
    definition: {
      bm: 'Pecahan yang pengangkanya sama dengan atau lebih besar daripada penyebutnya, jadi nilainya adalah 1 atau lebih.',
      en: 'A fraction whose numerator is equal to or greater than its denominator, so its value is 1 or more.',
    },
    example: 'frac(7,4) ; frac(9,5)',
    strandId: 'fractions',
    years: [3, 4, 5, 6],
  },
  {
    id: 'gl-mixed-number',
    term: { bm: 'Nombor Bercampur', en: 'Mixed Number' },
    definition: {
      bm: 'Gabungan suatu nombor bulat dengan suatu pecahan wajar.',
      en: 'A number made up of a whole number and a proper fraction.',
    },
    example: 'mixed(2,3,5) = frac(13,5)',
    strandId: 'fractions',
    years: [3, 4, 5, 6],
  },
  {
    id: 'gl-equivalent-fractions',
    term: { bm: 'Pecahan Setara', en: 'Equivalent Fractions' },
    definition: {
      bm: 'Pecahan berlainan pengangka dan penyebut tetapi mempunyai nilai yang sama.',
      en: 'Fractions with different numerators and denominators that represent the same value.',
    },
    example: 'frac(1,2) = frac(2,4) = frac(4,8)',
    strandId: 'fractions',
    years: [2, 3, 4, 5, 6],
  },
  {
    id: 'gl-simplest-form',
    term: { bm: 'Pecahan Termudah', en: 'Simplest Form' },
    definition: {
      bm: 'Pecahan yang pengangka dan penyebutnya tidak lagi boleh dibahagi dengan nombor yang sama selain 1.',
      en: 'A fraction whose numerator and denominator share no common factor other than 1.',
    },
    example: 'frac(12,18) = frac(2,3)',
    strandId: 'fractions',
    years: [3, 4, 5, 6],
  },
  {
    id: 'gl-decimal',
    term: { bm: 'Perpuluhan', en: 'Decimal' },
    definition: {
      bm: 'Nombor yang menggunakan titik perpuluhan untuk memisahkan bahagian nombor bulat daripada bahagian pecahan persepuluh, perseratus, dan perseribu.',
      en: 'A number using a decimal point to separate the whole number part from tenths, hundredths, and thousandths.',
    },
    example: 'frac(3,4) = 0.75',
    strandId: 'fractions',
    years: [2, 3, 4, 5, 6],
  },
  {
    id: 'gl-percentage',
    term: { bm: 'Peratus', en: 'Percentage' },
    definition: {
      bm: 'Pecahan dengan penyebut 100 yang ditulis menggunakan simbol % untuk menunjukkan bahagian daripada seratus.',
      en: 'A fraction with a denominator of 100 written with the % symbol to express parts per hundred.',
    },
    example: 'frac(45,100) = 0.45 = 45%',
    strandId: 'fractions',
    years: [3, 4, 5, 6],
  },
  {
    id: 'gl-reciprocal',
    term: { bm: 'Salingan', en: 'Reciprocal' },
    definition: {
      bm: 'Nombor yang diperoleh dengan menyongsangkan pengangka dan penyebut sesuatu pecahan; hasil darabnya dengan pecahan asal ialah 1.',
      en: 'The number obtained by swapping the numerator and denominator of a fraction; its product with the original fraction is 1.',
    },
    example: 'frac(3,5) × frac(5,3) = 1',
    strandId: 'fractions',
    years: [6],
  },

  // =========================================================================
  // 3. MONEY (money)
  // =========================================================================
  {
    id: 'gl-cost-price',
    term: { bm: 'Harga Kos', en: 'Cost Price' },
    definition: {
      bm: 'Harga asal yang dibayar oleh peniaga untuk membeli atau menghasilkan sesuatu barangan.',
      en: 'The original price paid by a seller to buy or produce an item.',
    },
    example: 'RM 40 + RM 10 = RM 50',
    strandId: 'money',
    years: [4, 5, 6],
  },
  {
    id: 'gl-selling-price',
    term: { bm: 'Harga Jual', en: 'Selling Price' },
    definition: {
      bm: 'Harga barangan yang dijual kepada pembeli atau pelanggan.',
      en: 'The price at which an item is sold to a buyer or customer.',
    },
    example: 'RM 50 + RM 15 = RM 65',
    strandId: 'money',
    years: [4, 5, 6],
  },
  {
    id: 'gl-profit-loss',
    term: { bm: 'Untung dan Rugi', en: 'Profit and Loss' },
    definition: {
      bm: 'Untung berlaku apabila harga jual melebihi harga kos; rugi berlaku apabila harga jual kurang daripada harga kos.',
      en: 'Profit occurs when the selling price exceeds the cost price; loss occurs when the selling price is less than the cost price.',
    },
    example: 'RM 65 - RM 50 = RM 15',
    strandId: 'money',
    years: [4, 5, 6],
  },
  {
    id: 'gl-discount',
    term: { bm: 'Diskaun', en: 'Discount' },
    definition: {
      bm: 'Potongan harga daripada harga asal sesuatu barangan semasa jualan.',
      en: 'A reduction from the original marked price of an item during a sale.',
    },
    example: 'RM 120 - (frac(20,100) × RM 120) = RM 96',
    strandId: 'money',
    years: [5, 6],
  },
  {
    id: 'gl-rebate',
    term: { bm: 'Rebat', en: 'Rebate' },
    definition: {
      bm: 'Pulangan atau potongan sebahagian wang yang dibayar selepas pembelian atau pembayaran dibuat.',
      en: 'A partial refund or deduction given after a purchase or payment has been made.',
    },
    example: 'RM 250 - RM 25 = RM 225',
    strandId: 'money',
    years: [5, 6],
  },
  {
    id: 'gl-simple-interest',
    term: { bm: 'Faedah Mudah', en: 'Simple Interest' },
    definition: {
      bm: 'Ganjaran atau caj yang dikira berdasarkan prinsipal asal, kadar faedah tahunan, dan tempoh tahun.',
      en: 'Interest calculated strictly on the original principal, annual interest rate, and number of years.',
    },
    example: 'RM 2 000 × frac(4,100) × 3 = RM 240',
    strandId: 'money',
    years: [5, 6],
  },
  {
    id: 'gl-dividend',
    term: { bm: 'Dividen', en: 'Dividend' },
    definition: {
      bm: 'Pembahagian keuntungan yang dibayar kepada pemegang saham atau pelabur mengikut peratusan pelaburan mereka.',
      en: 'A share of profits paid out to shareholders or investors based on a percentage of their investment.',
    },
    example: 'RM 5 000 × frac(6,100) = RM 300',
    strandId: 'money',
    years: [5, 6],
  },
  {
    id: 'gl-assets-liabilities',
    term: { bm: 'Aset dan Liabiliti', en: 'Assets and Liabilities' },
    definition: {
      bm: 'Aset ialah harta atau wang yang dimiliki; liabiliti ialah hutang atau tanggungan kewangan yang perlu dibayar.',
      en: 'Assets are cash or property owned; liabilities are debts or financial obligations owed to others.',
    },
    example: 'RM 15 000 - RM 4 200 = RM 10 800',
    strandId: 'money',
    years: [6],
  },

  // =========================================================================
  // 4. TIME (time)
  // =========================================================================
  {
    id: 'gl-analog-digital-clock',
    term: { bm: 'Jam Analog dan Digital', en: 'Analog and Digital Clock' },
    definition: {
      bm: 'Jam analog menunjukkan waktu menggunakan jarum jam dan jarum minit; jam digital memaparkan waktu dalam bentuk digit nombor.',
      en: 'An analog clock shows time with hour and minute hands; a digital clock displays time directly as numbers.',
    },
    example: '09:15 = 9:15',
    strandId: 'time',
    years: [1, 2, 3],
  },
  {
    id: 'gl-12-hour-system',
    term: { bm: 'Sistem 12 Jam', en: '12-Hour System' },
    definition: {
      bm: 'Sistem penulisan waktu yang membahagikan satu hari kepada dua bahagian iaitu pagi (a.m.) dan petang atau malam (p.m.).',
      en: 'A time format that divides a day into two 12-hour periods using a.m. (morning) and p.m. (afternoon or night).',
    },
    example: '8:30 a.m. ; 3:45 p.m.',
    strandId: 'time',
    years: [3, 4, 5, 6],
  },
  {
    id: 'gl-24-hour-system',
    term: { bm: 'Sistem 24 Jam', en: '24-Hour System' },
    definition: {
      bm: 'Sistem penulisan waktu empat digit dari 0000 hingga 2359 tanpa menggunakan a.m. atau p.m.',
      en: 'A four-digit time format running from 0000 to 2359 without using a.m. or p.m.',
    },
    example: '4:20 p.m. = 1620',
    strandId: 'time',
    years: [4, 5, 6],
  },
  {
    id: 'gl-duration',
    term: { bm: 'Tempoh Masa', en: 'Duration' },
    definition: {
      bm: 'Jumlah masa yang berlalu antara waktu mula dengan waktu tamat sesuatu peristiwa.',
      en: 'The total amount of time elapsed between the start time and the end time of an event.',
    },
    example: '11:45 - 09:15 = 2 : 30',
    strandId: 'time',
    years: [2, 3, 4, 5, 6],
  },
  {
    id: 'gl-leap-year',
    term: { bm: 'Tahun Lompat', en: 'Leap Year' },
    definition: {
      bm: 'Tahun yang mempunyai 366 hari dengan 29 hari pada bulan Februari, berlaku setiap 4 tahun sekali (boleh dibahagi tepat dengan 4).',
      en: 'A year with 366 days including 29 days in February, occurring every 4 years when divisible by 4.',
    },
    example: '2024 ÷ 4 = 506',
    strandId: 'time',
    years: [3, 4, 5, 6],
  },
  {
    id: 'gl-decade',
    term: { bm: 'Dekad', en: 'Decade' },
    definition: {
      bm: 'Unit masa yang bersamaan dengan tempoh 10 tahun.',
      en: 'A unit of time equal to a period of 10 years.',
    },
    example: '3 × 10 = 30',
    strandId: 'time',
    years: [4, 5, 6],
  },
  {
    id: 'gl-century',
    term: { bm: 'Abad', en: 'Century' },
    definition: {
      bm: 'Unit masa yang bersamaan dengan tempoh 100 tahun atau 10 dekad.',
      en: 'A unit of time equal to a period of 100 years or 10 decades.',
    },
    example: '2 × 100 = 200',
    strandId: 'time',
    years: [4, 5, 6],
  },
  {
    id: 'gl-time-zone',
    term: { bm: 'Zon Masa', en: 'Time Zone' },
    definition: {
      bm: 'Kawasan geografi di Bumi yang berkongsi waktu piawai yang sama, berbeza mengikut garis bujur timur atau barat.',
      en: 'A geographical region on Earth sharing the same standard time, differing by longitude east or west.',
    },
    example: 'UTC+8 - UTC+0 = +8',
    strandId: 'time',
    years: [6],
  },

  // =========================================================================
  // 5. MEASUREMENT (measurement)
  // =========================================================================
  {
    id: 'gl-length',
    term: { bm: 'Panjang', en: 'Length' },
    definition: {
      bm: 'Ukuran jarak dari satu hujung ke hujung yang lain menggunakan unit milimeter, sentimeter, meter, atau kilometer.',
      en: 'The measurement of how long an object is from one end to the other in millimetres, centimetres, metres, or kilometres.',
    },
    example: '1 m = 100 cm = 1 000 mm',
    strandId: 'measurement',
    years: [1, 2, 3, 4, 5, 6],
  },
  {
    id: 'gl-mass',
    term: { bm: 'Jisim', en: 'Mass' },
    definition: {
      bm: 'Kuantiti jirim dalam sesuatu objek yang disukat menggunakan unit gram (g) dan kilogram (kg).',
      en: 'The amount of matter in an object measured in grams (g) and kilograms (kg).',
    },
    example: 'mixed(2,1,2) kg = 2 500 g',
    strandId: 'measurement',
    years: [1, 2, 3, 4, 5, 6],
  },
  {
    id: 'gl-volume-of-liquid',
    term: { bm: 'Isi Padu Cecair', en: 'Volume of Liquid' },
    definition: {
      bm: 'Jumlah ruang yang diisi oleh sesuatu cecair dalam bekas, disukat dalam mililiter (ml) atau liter (l).',
      en: 'The amount of space occupied by a liquid in a container, measured in millilitres (ml) or litres (l).',
    },
    example: '3.4 l = 3 400 ml',
    strandId: 'measurement',
    years: [1, 2, 3, 4, 5, 6],
  },
  {
    id: 'gl-metric-units',
    term: { bm: 'Unit Metrik', en: 'Metric Units' },
    definition: {
      bm: 'Sistem sukatan piawai berasaskan gandaan 10 seperti mm, cm, m, km, g, kg, ml, dan l.',
      en: 'A standard measurement system based on powers of 10 such as mm, cm, m, km, g, kg, ml, and l.',
    },
    example: '10^3 g = 1 kg ; 10^3 ml = 1 l',
    strandId: 'measurement',
    years: [2, 3, 4, 5, 6],
  },
  {
    id: 'gl-unit-conversion',
    term: { bm: 'Penukaran Unit', en: 'Unit Conversion' },
    definition: {
      bm: 'Menukar nilai sukatan daripada unit besar kepada unit kecil dengan mendarab, atau sebaliknya dengan membahagi.',
      en: 'Changing a measurement from a larger unit to a smaller unit by multiplying, or from smaller to larger by dividing.',
    },
    example: '4.25 km × 1 000 = 4 250 m',
    strandId: 'measurement',
    years: [3, 4, 5, 6],
  },
  {
    id: 'gl-distance',
    term: { bm: 'Jarak', en: 'Distance' },
    definition: {
      bm: 'Panjang laluan antara dua kedudukan atau tempat, biasanya diukur dalam meter atau kilometer.',
      en: 'The length of space between two locations or points, commonly measured in metres or kilometres.',
    },
    example: '12 km ÷ 4 = 3 km',
    strandId: 'measurement',
    years: [3, 4, 5, 6],
  },
  {
    id: 'gl-scale',
    term: { bm: 'Skala', en: 'Scale' },
    definition: {
      bm: 'Nisbah antara ukuran pada lukisan, peta, atau alat penyukat dengan ukuran sebenar.',
      en: 'The ratio between a measurement on a drawing, map, or measuring instrument and the actual measurement.',
    },
    example: '1 cm : 5 km → 4 cm = 20 km',
    strandId: 'measurement',
    years: [4, 5, 6],
  },
  {
    id: 'gl-estimation',
    term: { bm: 'Anggaran Sukatan', en: 'Measurement Estimation' },
    definition: {
      bm: 'Menentukan nilai sukatan yang munasabah secara hampir dengan membandingkannya dengan objek rujukan yang diketahui.',
      en: 'Finding a reasonable approximate measurement by comparing it against a known reference object.',
    },
    example: '250 ml × 4 ≈ 1 000 ml = 1 l',
    strandId: 'measurement',
    years: [1, 2, 3, 4, 5],
  },

  // =========================================================================
  // 6. GEOMETRY (geometry)
  // =========================================================================
  {
    id: 'gl-perimeter',
    term: { bm: 'Perimeter', en: 'Perimeter' },
    definition: {
      bm: 'Jumlah panjang semua sisi luar bagi sesuatu bentuk dua dimensi yang tertutup.',
      en: 'The total length around the outer boundary of a closed two-dimensional shape.',
    },
    example: '2 × (8 cm + 5 cm) = 26 cm',
    strandId: 'geometry',
    years: [4, 5, 6],
  },
  {
    id: 'gl-area',
    term: { bm: 'Luas', en: 'Area' },
    definition: {
      bm: 'Saiz permukaan rata yang diliputi oleh sesuatu bentuk dua dimensi, diukur dalam unit persegi.',
      en: 'The size of the flat surface covered by a two-dimensional shape, measured in square units.',
    },
    example: '9 cm × 4 cm = 36 cm^2',
    strandId: 'geometry',
    years: [4, 5, 6],
  },
  {
    id: 'gl-volume-solid',
    term: { bm: 'Isi Padu Pepejal', en: 'Volume of Solid' },
    definition: {
      bm: 'Jumlah ruang tiga dimensi yang diisi oleh sesuatu bentuk pepejal seperti kubus atau kuboid, diukur dalam unit padu.',
      en: 'The amount of three-dimensional space occupied by a solid such as a cube or cuboid, measured in cubic units.',
    },
    example: '5 cm × 4 cm × 3 cm = 60 cm^3',
    strandId: 'geometry',
    years: [4, 5, 6],
  },
  {
    id: 'gl-acute-angle',
    term: { bm: 'Sudut Tirus', en: 'Acute Angle' },
    definition: {
      bm: 'Sudut yang ukurannya lebih daripada 0° dan kurang daripada 90°.',
      en: 'An angle that measures greater than 0° and less than 90°.',
    },
    example: '0° < 45° < 90°',
    strandId: 'geometry',
    years: [4, 5, 6],
  },
  {
    id: 'gl-right-obtuse-angle',
    term: { bm: 'Sudut Tegak dan Sudut Cakah', en: 'Right and Obtuse Angles' },
    definition: {
      bm: 'Sudut tegak berukuran tepat 90°; sudut cakah berukuran lebih daripada 90° dan kurang daripada 180°.',
      en: 'A right angle measures exactly 90°; an obtuse angle measures greater than 90° and less than 180°.',
    },
    example: '90° ; 90° < 125° < 180°',
    strandId: 'geometry',
    years: [4, 5, 6],
  },
  {
    id: 'gl-parallel-perpendicular',
    term: { bm: 'Garis Selari dan Garis Serenjang', en: 'Parallel and Perpendicular Lines' },
    definition: {
      bm: 'Garis selari sentiasa sama jarak dan tidak pernah bersilang; garis serenjang bersilang membentuk sudut tegak 90°.',
      en: 'Parallel lines stay the same distance apart and never meet; perpendicular lines intersect at a right angle of 90°.',
    },
    example: 'AB // CD ; EF ⊥ GH (90°)',
    strandId: 'geometry',
    years: [4, 5, 6],
  },
  {
    id: 'gl-regular-polygon',
    term: { bm: 'Poligon Sekata', en: 'Regular Polygon' },
    definition: {
      bm: 'Poligon tertutup dengan semua sisi sama panjang dan semua sudut pedalaman sama saiz.',
      en: 'A closed polygon whose sides are all equal in length and whose interior angles are all equal in size.',
    },
    example: '(6 - 2) × 180° ÷ 6 = 120°',
    strandId: 'geometry',
    years: [5, 6],
  },
  {
    id: 'gl-circle-parts',
    term: { bm: 'Jejari, Diameter dan Lilitan', en: 'Radius, Diameter and Circumference' },
    definition: {
      bm: 'Jejari ialah jarak dari pusat ke lilitan; diameter ialah garis lurus melalui pusat yang menyambungkan dua titik pada lilitan; lilitan ialah perimeter bulatan.',
      en: 'Radius is the distance from the centre to the edge; diameter is a straight line through the centre joining two points on the edge; circumference is the perimeter of the circle.',
    },
    example: 'r = 7 cm → d = 14 cm',
    strandId: 'geometry',
    years: [6],
  },

  // =========================================================================
  // 7. COORDINATES, RATIO & PROPORTION (coordinates)
  // =========================================================================
  {
    id: 'gl-cartesian-plane',
    term: { bm: 'Satah Cartes', en: 'Cartesian Plane' },
    definition: {
      bm: 'Grid dua dimensi yang terbentuk daripada persilangan paksi mengufuk (paksi-x) dan paksi mencancang (paksi-y) pada sudut tegak.',
      en: 'A two-dimensional grid formed by the perpendicular intersection of a horizontal axis (x-axis) and a vertical axis (y-axis).',
    },
    example: '(x, y) = (4, 3)',
    strandId: 'coordinates',
    years: [4, 5, 6],
  },
  {
    id: 'gl-origin',
    term: { bm: 'Asalan', en: 'Origin' },
    definition: {
      bm: 'Titik persilangan antara paksi-x dengan paksi-y pada satah Cartes yang mempunyai koordinat (0, 0).',
      en: 'The point where the x-axis and y-axis intersect on the Cartesian plane, with coordinates (0, 0).',
    },
    example: 'O = (0, 0)',
    strandId: 'coordinates',
    years: [4, 5, 6],
  },
  {
    id: 'gl-coordinates',
    term: { bm: 'Koordinat', en: 'Coordinates' },
    definition: {
      bm: 'Pasangan tertib (x, y) yang menyatakan kedudukan sesuatu titik, dengan nilai mengufuk x ditulis dahulu diikuti nilai mencancang y.',
      en: 'An ordered pair (x, y) stating the position of a point, with the horizontal x-value written first followed by the vertical y-value.',
    },
    example: 'P(2, 5) → x = 2, y = 5',
    strandId: 'coordinates',
    years: [4, 5, 6],
  },
  {
    id: 'gl-axes',
    term: { bm: 'Paksi-x dan Paksi-y', en: 'x-axis and y-axis' },
    definition: {
      bm: 'Paksi-x ialah garis nombor mengufuk manakala paksi-y ialah garis nombor mencancang pada satah Cartes.',
      en: 'The x-axis is the horizontal number line and the y-axis is the vertical number line on the Cartesian plane.',
    },
    example: 'x = 0 → (0, y) ; y = 0 → (x, 0)',
    strandId: 'coordinates',
    years: [4, 5, 6],
  },
  {
    id: 'gl-hv-distance',
    term: { bm: 'Jarak Mengufuk dan Mencancang', en: 'Horizontal and Vertical Distance' },
    definition: {
      bm: 'Jarak mengufuk ialah beza nilai x dan jarak mencancang ialah beza nilai y antara dua titik pada satah Cartes.',
      en: 'Horizontal distance is the difference in x-values and vertical distance is the difference in y-values between two points on a Cartesian plane.',
    },
    example: '(2, 1) → (6, 4): Δx = 4, Δy = 3',
    strandId: 'coordinates',
    years: [5, 6],
  },
  {
    id: 'gl-ratio',
    term: { bm: 'Nisbah', en: 'Ratio' },
    definition: {
      bm: 'Perbandingan antara dua atau lebih kuantiti yang mempunyai unit yang sama, ditulis dalam bentuk a : b.',
      en: 'A comparison between two or more quantities in the same unit, written in the form a : b.',
    },
    example: '6 : 9 = 2 : 3',
    strandId: 'coordinates',
    years: [4, 5, 6],
  },
  {
    id: 'gl-proportion',
    term: { bm: 'Kadaran', en: 'Proportion' },
    definition: {
      bm: 'Persamaan yang menunjukkan dua nisbah adalah setara dan berubah pada kadar yang sama.',
      en: 'An equation stating that two ratios are equivalent and change at the same rate.',
    },
    example: 'frac(2,5) = frac(6,15) → 2 : 5 = 6 : 15',
    strandId: 'coordinates',
    years: [4, 5, 6],
  },
  {
    id: 'gl-unitary-method',
    term: { bm: 'Kaedah Unitari', en: 'Unitary Method' },
    definition: {
      bm: 'Kaedah mencari nilai bagi satu unit terlebih dahulu sebelum mendarab untuk mendapatkan nilai bagi bilangan unit yang dikehendaki.',
      en: 'A problem-solving method that finds the value of one single unit first, then multiplies to find the value of the required number of units.',
    },
    example: '(RM 24 ÷ 4) × 7 = RM 42',
    strandId: 'coordinates',
    years: [4, 5, 6],
  },

  // =========================================================================
  // 8. DATA HANDLING & PROBABILITY (data)
  // =========================================================================
  {
    id: 'gl-pictograph',
    term: { bm: 'Piktograf', en: 'Pictograph' },
    definition: {
      bm: 'Carta yang menggunakan gambar atau simbol untuk mewakili kekerapan data berdasarkan satu petunjuk nilai.',
      en: 'A chart that uses pictures or symbols to represent data frequencies according to a given key.',
    },
    example: '★ = 5 → ★★★★ = 20',
    strandId: 'data',
    years: [1, 2, 3, 4],
  },
  {
    id: 'gl-bar-chart',
    term: { bm: 'Carta Palang', en: 'Bar Chart' },
    definition: {
      bm: 'Graf yang menggunakan palang menegak atau mendatar dengan lebar yang sama untuk membandingkan kategori data.',
      en: 'A graph using equal-width vertical or horizontal bars to compare categories of data.',
    },
    example: 'A: 12, B: 18, C: 9',
    strandId: 'data',
    years: [2, 3, 4, 5],
  },
  {
    id: 'gl-pie-chart',
    term: { bm: 'Carta Pai', en: 'Pie Chart' },
    definition: {
      bm: 'Carta berbentuk bulatan yang dibahagikan kepada sektor-sektor untuk menunjukkan pecahan atau peratusan setiap kategori daripada keseluruhan 360°.',
      en: 'A circular chart divided into sectors to show the fraction or percentage of each category out of the whole 360°.',
    },
    example: 'frac(25,100) × 360° = 90°',
    strandId: 'data',
    years: [4, 5, 6],
  },
  {
    id: 'gl-frequency',
    term: { bm: 'Kekerapan', en: 'Frequency' },
    definition: {
      bm: 'Bilangan kali sesuatu nilai atau kategori muncul dalam suatu set data.',
      en: 'The number of times a specific value or category appears in a data set.',
    },
    example: '4, 7, 4, 9, 4 → f(4) = 3',
    strandId: 'data',
    years: [3, 4, 5, 6],
  },
  {
    id: 'gl-mode',
    term: { bm: 'Mod', en: 'Mode' },
    definition: {
      bm: 'Nilai atau item yang paling kerap muncul dalam suatu set data.',
      en: 'The value or item that appears most frequently in a data set.',
    },
    example: '{3, 5, 5, 7, 8} → 5',
    strandId: 'data',
    years: [5, 6],
  },
  {
    id: 'gl-median',
    term: { bm: 'Median', en: 'Median' },
    definition: {
      bm: 'Nilai tengah apabila semua data disusun mengikut tertib menaik atau menurun; jika genap bilangan data, kira purata dua nilai tengah.',
      en: 'The middle value when data is arranged in ascending or descending order; for an even count, take the average of the two middle values.',
    },
    example: '{2, 4, 7, 9, 12} → 7',
    strandId: 'data',
    years: [5, 6],
  },
  {
    id: 'gl-mean',
    term: { bm: 'Min', en: 'Mean' },
    definition: {
      bm: 'Nilai purata yang diperoleh dengan membahagikan jumlah semua nilai data dengan bilangan data.',
      en: 'The average value calculated by dividing the sum of all data values by the total number of values.',
    },
    example: '(4 + 6 + 8 + 10) ÷ 4 = 7',
    strandId: 'data',
    years: [5, 6],
  },
  {
    id: 'gl-range-likelihood',
    term: { bm: 'Julat dan Kebolehjadian', en: 'Range and Likelihood' },
    definition: {
      bm: 'Julat ialah beza antara nilai terbesar dengan nilai terkecil; kebolehjadian ialah tahap kemungkinan sesuatu peristiwa berlaku daripada mustahil hingga pasti.',
      en: 'Range is the difference between the maximum and minimum values; likelihood describes how probable an event is, from impossible to certain.',
    },
    example: '{3, 8, 11, 19} → 19 - 3 = 16',
    strandId: 'data',
    years: [5, 6],
  },
];
