import type { ArcadeGameId, SkillId, SkillNode, StrandId, YearLevel } from '../types/math';

export const SKILL_GRAPH: SkillNode[] = [
  {
    id: 'counting_100',
    title: { bm: 'Membilang & Pola 1–100', en: 'Counting & Patterns 1–100' },
    strandId: 'numbers',
    years: [1, 2],
    prerequisiteSkills: [],
    masteryTier: 'M-A',
    primaryGameId: 'kira-bintang',
    linkedChapterIds: ['y1-c1'],
    linkedStageIds: ['w0-s1', 'w0-s2', 'w0-s3', 'w0-s4'],
    linkedLabId: 'place-value',
    parentCoachingTip: {
      default: {
        bm: 'Ajak anak membilang objek harian (sudu, butang, buah) dalam kumpulan 5 atau 10.',
        en: 'Count everyday items (spoons, buttons, fruit) together in groups of 5 or 10.',
      },
      off_by_one: {
        bm: 'Minta anak menyentuh setiap objek sekali sahaja sambil menyebut nombor perlahan-lahan.',
        en: 'Have your child touch each object once while saying the number aloud slowly.',
      },
      guessing: {
        bm: 'Gunakan Bingkai-10 untuk melihat bilangan secara visual sebelum memilih jawapan.',
        en: 'Use a Ten-Frame to see the quantity visually before picking an answer.',
      },
    },
  },
  {
    id: 'place_value_tens_ones',
    title: { bm: 'Nilai Tempat Puluh & Sa', en: 'Place Value: Tens & Ones' },
    strandId: 'numbers',
    years: [1, 2],
    prerequisiteSkills: ['counting_100'],
    masteryTier: 'M-A',
    primaryGameId: 'rumah-nombor',
    linkedChapterIds: ['y1-c1', 'y2-c1'],
    linkedStageIds: ['w1-s3'],
    linkedLabId: 'place-value',
    parentCoachingTip: {
      default: {
        bm: 'Ikat 10 batang lidi menjadi 1 berkas puluh supaya anak nampak perbezaan puluh dan sa.',
        en: 'Bundle 10 sticks into 1 ten so your child sees the difference between tens and ones.',
      },
      place_value: {
        bm: 'Tulis jadual "Puluh | Sa" dan letak setiap digit dalam lajurnya sebelum membaca nilai.',
        en: 'Draw a "Tens | Ones" chart and slot each digit into its column before reading its value.',
      },
    },
  },
  {
    id: 'place_value_1000',
    title: { bm: 'Nilai Tempat hingga 10 000', en: 'Place Value up to 10,000' },
    strandId: 'numbers',
    years: [2, 3],
    prerequisiteSkills: ['place_value_tens_ones'],
    masteryTier: 'M-A',
    primaryGameId: 'blok-beratus',
    linkedChapterIds: ['y2-c1', 'y3-c1'],
    linkedStageIds: [],
    linkedLabId: 'place-value',
    parentCoachingTip: {
      default: {
        bm: 'Sebut nombor 3–4 digit mengikut nilai (contoh: 4 320 = 4000 + 300 + 20) secara lisan.',
        en: 'Say 3–4 digit numbers in expanded form (e.g. 4,320 = 4000 + 300 + 20) aloud together.',
      },
      place_value: {
        bm: 'Gunakan kad warna berbeza untuk ribu, ratus, puluh dan sa apabila membandingkan nombor.',
        en: 'Use colour-coded strips for thousands, hundreds, tens and ones when comparing numbers.',
      },
    },
  },
  {
    id: 'place_value_100k',
    title: { bm: 'Nilai Tempat hingga 100 000', en: 'Place Value up to 100,000' },
    strandId: 'numbers',
    years: [4],
    prerequisiteSkills: ['place_value_1000'],
    masteryTier: 'M-B',
    primaryGameId: 'menara-nilai-tempat',
    linkedChapterIds: ['y4-c1'],
    linkedStageIds: ['w4-s1'],
    linkedLabId: 'place-value',
    parentCoachingTip: {
      default: {
        bm: 'Minta anak membaca angka besar pada resit, penduduk daerah, atau jarak peta dalam BM & EN.',
        en: 'Read large numbers from flyers, population stats, or road signs aloud together.',
      },
      place_value: {
        bm: 'Ingatkan sifar ialah pemegang tempat penting — gariskan digit yang ditanya sebelum menjawab.',
        en: 'Remind them zero holds place value — underline the asked digit before writing its value.',
      },
    },
  },
  {
    id: 'place_value_10m',
    title: { bm: 'Nombor Juta, Perdana & Pola', en: 'Millions, Primes & Patterns' },
    strandId: 'numbers',
    years: [5, 6],
    prerequisiteSkills: ['place_value_100k'],
    masteryTier: 'M-B',
    primaryGameId: 'menara-nilai-tempat',
    linkedChapterIds: ['y5-c1', 'y6-c1'],
    linkedStageIds: ['w5-s1'],
    linkedLabId: 'place-value',
    parentCoachingTip: {
      default: {
        bm: 'Latih penukaran pecahan juta (cth: ½ juta = 500 000) menggunakan rajah bar 10 bahagian.',
        en: 'Practise converting million fractions (e.g. ½ million = 500,000) using a 10-part bar.',
      },
      place_value: {
        bm: 'Letakkan ruang antara ribu dan ratus (cth: 1 250 000) untuk elak tersalah bilangan sifar.',
        en: 'Add a space every three digits (e.g. 1 250 000) to avoid miscounting zeros.',
      },
    },
  },
  {
    id: 'add_sub_20',
    title: { bm: 'Tambah & Tolak Lingkungan 20', en: 'Add & Subtract within 20' },
    strandId: 'numbers',
    years: [1],
    prerequisiteSkills: ['counting_100'],
    masteryTier: 'M-A',
    primaryGameId: 'lompat-katak-tambah',
    linkedChapterIds: ['y1-c2'],
    linkedStageIds: ['w1-s1', 'w1-s2'],
    linkedLabId: 'place-value',
    parentCoachingTip: {
      default: {
        bm: 'Ajar strategi "buat 10 dahulu" (contoh: 8 + 5 = 8 + 2 + 3 = 13) berbanding kira jari satu-satu.',
        en: 'Teach the "make 10 first" trick (e.g. 8 + 5 = 8 + 2 + 3 = 13) instead of counting one by one.',
      },
      off_by_one: {
        bm: 'Mulakan kiraan dari nombor selepas angka besar, bukan menyebut angka besar sekali lagi.',
        en: 'Start counting on from the next number after the larger one, rather than recounting it.',
      },
    },
  },
  {
    id: 'add_regrouping',
    title: { bm: 'Tambah Mengumpul Semula', en: 'Addition with Regrouping' },
    strandId: 'numbers',
    years: [2, 3, 4],
    prerequisiteSkills: ['place_value_tens_ones', 'add_sub_20'],
    masteryTier: 'M-B',
    primaryGameId: 'tambah-kumpul-semula',
    linkedChapterIds: ['y2-c2', 'y3-c2'],
    linkedStageIds: ['w2-s1'],
    linkedLabId: 'place-value',
    parentCoachingTip: {
      default: {
        bm: 'Apabila jumlah sa mencapai 10 atau lebih, tukar 10 sa menjadi 1 puluh di bahagian atas.',
        en: 'When ones reach 10 or more, trade 10 ones for 1 ten and write the carry clearly above.',
      },
      forgot_regroup: {
        bm: 'Bulatkan angka bawaan (+1) di atas lajur sebelah kiri sebelum meneruskan kiraan.',
        en: 'Circle the carried (+1) digit above the next column so it is never forgotten.',
      },
      place_value: {
        bm: 'Jajarkan semua digit dari kanan (sa di bawah sa) menggunakan kertas petak.',
        en: 'Align every digit from the right (ones under ones) using grid paper.',
      },
    },
  },
  {
    id: 'sub_borrow',
    title: { bm: 'Tolak Mengumpul Semula (Pinjam)', en: 'Subtraction with Borrowing' },
    strandId: 'numbers',
    years: [2, 3, 4],
    prerequisiteSkills: ['place_value_tens_ones', 'add_sub_20'],
    masteryTier: 'M-B',
    primaryGameId: 'tolak-pinjam-sepuluh',
    linkedChapterIds: ['y2-c2', 'y3-c2'],
    linkedStageIds: ['w2-s1'],
    linkedLabId: 'place-value',
    parentCoachingTip: {
      default: {
        bm: 'Semak jawapan tolak dengan menambah semula jawapan kepada nombor yang ditolak.',
        en: 'Check every subtraction answer by adding the answer back to the subtracted number.',
      },
      borrow_not_reduce: {
        bm: 'Biasakan potong digit yang dipinjam dan tulis baki baharu SEBELUM menambah 10 di sebelah kanan.',
        en: 'Cross out the borrowed digit and write the reduced value BEFORE adding 10 to the right.',
      },
    },
  },
  {
    id: 'mul_concept',
    title: { bm: 'Konsep Darab & Kumpulan Sama', en: 'Multiplication Concept & Groups' },
    strandId: 'numbers',
    years: [2, 3],
    prerequisiteSkills: ['add_sub_20'],
    masteryTier: 'M-A',
    primaryGameId: 'kumpulan-sama-banyak',
    linkedChapterIds: ['y2-c2'],
    linkedStageIds: ['w2-s2'],
    linkedLabId: 'place-value',
    parentCoachingTip: {
      default: {
        bm: 'Lukis pinggan dan titik (cth: 3 pinggan × 4 biji) supaya anak faham darab ialah tambah berulang.',
        en: 'Draw plates and dots (e.g. 3 plates × 4 dots) so multiplication clicks as repeated addition.',
      },
      operation_choice: {
        bm: 'Tanya: "Adakah ini kumpulan sama banyak?" Jika ya, kita boleh mendarab dengan pantas.',
        en: 'Ask: "Are these equal groups?" If yes, multiplication gives the total fast.',
      },
    },
  },
  {
    id: 'sifir_2_9',
    title: { bm: 'Penguasaan Sifir 2 hingga 9', en: 'Times Tables 2 to 9 Mastery' },
    strandId: 'numbers',
    years: [2, 3, 4],
    prerequisiteSkills: ['mul_concept'],
    masteryTier: 'M-A',
    primaryGameId: 'sifir-ladang',
    linkedChapterIds: ['y2-c2', 'y3-c2'],
    linkedStageIds: ['w2-s2', 'w2-s3', 'w3-s1'],
    linkedLabId: 'place-value',
    parentCoachingTip: {
      default: {
        bm: 'Berlatih 1 sifir sahaja sehari selama 5 minit menggunakan pecah kumpulan (cth: 7×8 = 5×8 + 2×8).',
        en: 'Practise one table a day for 5 minutes using split facts (e.g. 7×8 = 5×8 + 2×8).',
      },
      careless_calc: {
        bm: 'Fokus pada pasangan yang sering silap (6×7, 7×8, 8×9) tanpa tekanan masa dahulu.',
        en: 'Focus gently on tricky pairs (6×7, 7×8, 8×9) without a countdown timer first.',
      },
    },
  },
  {
    id: 'div_remainder',
    title: { bm: 'Bahagi Sama Rata & Baki', en: 'Equal Division & Remainders' },
    strandId: 'numbers',
    years: [2, 3, 4],
    prerequisiteSkills: ['sifir_2_9'],
    masteryTier: 'M-B',
    primaryGameId: 'bahagi-sama-rata',
    linkedChapterIds: ['y2-c2', 'y3-c2'],
    linkedStageIds: ['w2-s3', 'w3-s2'],
    linkedLabId: 'place-value',
    parentCoachingTip: {
      default: {
        bm: 'Gunakan objek sebenar (gula-gula/klip kertas) untuk agih sama rata dan tunjukkan apa itu baki.',
        en: 'Share real objects (paperclips/snacks) equally to show what a leftover remainder looks like.',
      },
      careless_calc: {
        bm: 'Ingatkan anak: baki MESTI lebih kecil daripada nombor pembahagi.',
        en: 'Remind your child: the remainder must ALWAYS be smaller than the divisor.',
      },
    },
  },
  {
    id: 'mul_div_multidigit',
    title: { bm: 'Darab/Bahagi Berbilang Digit & KUDABATAK', en: 'Multi-digit ×/÷ & BODMAS' },
    strandId: 'numbers',
    years: [4, 5, 6],
    prerequisiteSkills: ['add_regrouping', 'sub_borrow', 'sifir_2_9', 'div_remainder'],
    masteryTier: 'M-C',
    primaryGameId: 'bahagi-sama-rata',
    linkedChapterIds: ['y4-c1', 'y5-c1', 'y6-c1'],
    linkedStageIds: ['w4-s1'],
    linkedLabId: 'place-value',
    parentCoachingTip: {
      default: {
        bm: 'Bulatkan kurungan dan operasi × / ÷ dahulu sebelum menyelesaikan + / − (KUDABATAK).',
        en: 'Circle brackets and × / ÷ first before doing + / − (BODMAS order of operations).',
      },
      operation_choice: {
        bm: 'Tulis langkah satu baris demi satu baris supaya susunan operasi kekal jelas.',
        en: 'Write one step per line so the order of operations stays crystal clear.',
      },
    },
  },
  {
    id: 'fractions_basic',
    title: { bm: 'Asas Pecahan (½, ¼, Bahagian Sama)', en: 'Basic Fractions (½, ¼, Equal Parts)' },
    strandId: 'fractions',
    years: [1, 2, 3],
    prerequisiteSkills: ['counting_100'],
    masteryTier: 'M-A',
    primaryGameId: 'pizza-pecahan',
    linkedChapterIds: ['y1-c3', 'y2-c3'],
    linkedStageIds: ['w1-s3'],
    linkedLabId: 'fractions',
    parentCoachingTip: {
      default: {
        bm: 'Gunakan roti atau piza: tunjukkan semua bahagian mesti sama saiz untuk menjadi pecahan sah.',
        en: 'Use bread or pizza: stress that all pieces must be equal in size to make a true fraction.',
      },
      fraction_denominator: {
        bm: 'Terangkan penyebut (bawah) ialah jumlah SEMUA bahagian sama besar, bukan bahagian baki sahaja.',
        en: 'Explain the denominator (bottom) counts ALL equal parts in the whole, not just unshaded ones.',
      },
    },
  },
  {
    id: 'fractions_equiv_mixed',
    title: { bm: 'Pecahan Setara & Nombor Bercampur', en: 'Equivalent Fractions & Mixed Numbers' },
    strandId: 'fractions',
    years: [3, 4],
    prerequisiteSkills: ['fractions_basic', 'sifir_2_9'],
    masteryTier: 'M-B',
    primaryGameId: 'bar-pecahan-setara',
    linkedChapterIds: ['y3-c3', 'y4-c2'],
    linkedStageIds: ['w3-s3', 'w4-s2'],
    linkedLabId: 'fractions',
    parentCoachingTip: {
      default: {
        bm: 'Lipat kertas berwarna kepada 2, 4 dan 8 untuk melihat ½ = ²⁄₄ = ⁴⁄₈ secara nyata.',
        en: 'Fold paper strips into halves, quarters and eighths so ½ = ²⁄₄ = ⁴⁄₈ is visible.',
      },
      fraction_denominator: {
        bm: 'Apa yang dilakukan pada penyebut (× atau ÷), mesti dibuat sama pada pengangka.',
        en: 'Whatever you multiply or divide on the bottom, do the exact same to the top.',
      },
    },
  },
  {
    id: 'fractions_ops',
    title: { bm: 'Operasi Pecahan (+, −, ×, ÷)', en: 'Fraction Operations (+, −, ×, ÷)' },
    strandId: 'fractions',
    years: [4, 5, 6],
    prerequisiteSkills: ['fractions_equiv_mixed', 'div_remainder'],
    masteryTier: 'M-C',
    primaryGameId: 'samakan-denominator',
    linkedChapterIds: ['y4-c2', 'y5-c2', 'y6-c2'],
    linkedStageIds: ['w4-s2', 'w6-s1'],
    linkedLabId: 'fractions',
    parentCoachingTip: {
      default: {
        bm: 'Gunakan bar pecahan untuk mengingatkan: samakan penyebut dahulu sebelum tambah atau tolak.',
        en: 'Use fraction bars to reinforce: match denominators before adding or subtracting.',
      },
      fraction_denominator: {
        bm: 'Jangan tambah penyebut dengan penyebut! Contoh: ½ + ¼ ≠ ²⁄₆; tukar ½ kepada ²⁄₄ dahulu.',
        en: 'Never add bottom numbers together! Turn ½ into ²⁄₄ before adding ¼.',
      },
    },
  },
  {
    id: 'decimals',
    title: { bm: 'Perpuluhan & Operasi Titik', en: 'Decimals & Decimal Operations' },
    strandId: 'fractions',
    years: [2, 3, 4, 5, 6],
    prerequisiteSkills: ['fractions_basic', 'place_value_1000'],
    masteryTier: 'M-B',
    primaryGameId: 'perpuluhan-di-kedai',
    linkedChapterIds: ['y2-c3', 'y3-c3', 'y4-c2', 'y5-c2', 'y6-c2'],
    linkedStageIds: ['w3-s3'],
    linkedLabId: 'fractions',
    parentCoachingTip: {
      default: {
        bm: 'Kaitkan perpuluhan dengan harga RM dan sen (cth: RM2.50) supaya nilai titik lebih mudah difahami.',
        en: 'Connect decimals to RM and sen price tags (e.g. RM2.50) so the decimal point feels familiar.',
      },
      place_value: {
        bm: 'Jajarkan titik perpuluhan secara menegak dan tambah sifar pengisi (cth: 3.5 → 3.50).',
        en: 'Line up the decimal points vertically and pad trailing zeros (e.g. 3.5 → 3.50).',
      },
    },
  },
  {
    id: 'percentages_profit',
    title: { bm: 'Peratus, Diskaun, Untung & Faedah', en: 'Percentages, Discount, Profit & Interest' },
    strandId: 'money',
    years: [4, 5, 6],
    prerequisiteSkills: ['fractions_equiv_mixed', 'decimals', 'money_change'],
    masteryTier: 'M-C',
    primaryGameId: 'diskaun-kedai-sukan',
    linkedChapterIds: ['y4-c2', 'y5-c3', 'y6-c3'],
    linkedStageIds: ['w5-s2', 'w6-s2'],
    linkedLabId: 'ringgit',
    parentCoachingTip: {
      default: {
        bm: 'Bawa anak lihat label diskaun 10% atau 20% semasa membeli-belah dan kira potongan bersama.',
        en: 'Spot 10% or 20% sale tags together while shopping and calculate the savings aloud.',
      },
      unit_error: {
        bm: 'Tulis peratus sebagai pecahan per 100 (20% = 20/100) sebelum mendarab dengan harga asal.',
        en: 'Write percent as over 100 (20% = 20/100) before multiplying by the original price.',
      },
    },
  },
  {
    id: 'money_change',
    title: { bm: 'Wang Ringgit Malaysia & Baki', en: 'Malaysian Ringgit & Making Change' },
    strandId: 'money',
    years: [1, 2, 3, 4],
    prerequisiteSkills: ['add_sub_20'],
    masteryTier: 'M-B',
    primaryGameId: 'baki-kedai-runcit',
    linkedChapterIds: ['y1-c4', 'y2-c4', 'y3-c4', 'y4-c3'],
    linkedStageIds: ['w1-s4', 'w2-s4', 'w4-s4'],
    linkedLabId: 'ringgit',
    parentCoachingTip: {
      default: {
        bm: 'Main jual beli di rumah menggunakan wang kertas & syiling sebenar untuk melatih kiraan baki.',
        en: 'Role-play mini shopkeeper at home with real notes and coins to build confident change skills.',
      },
      place_value: {
        bm: 'Ingatkan 100 sen = RM1.00; asingkan ruang RM dan sen dengan titik yang jelas.',
        en: 'Remind them 100 sen = RM1.00; keep the RM and sen aligned with a clear decimal point.',
      },
      operation_choice: {
        bm: 'Untuk mencari baki, kira naik daripada harga barang hingga wang yang dibayar.',
        en: 'To find change, try counting up from the item price to the amount paid.',
      },
    },
  },
  {
    id: 'clock_elapsed',
    title: { bm: 'Muka Jam, 24-Jam & Tempoh Masa', en: 'Clock Reading, 24-Hour & Elapsed Time' },
    strandId: 'time',
    years: [1, 2, 3, 4, 5, 6],
    prerequisiteSkills: ['counting_100'],
    masteryTier: 'M-B',
    primaryGameId: 'jam-sarapan',
    linkedChapterIds: ['y1-c5', 'y2-c5', 'y3-c5', 'y4-c4', 'y5-c4', 'y6-c4'],
    linkedStageIds: ['w2-s4', 'w4-s3'],
    linkedLabId: 'clock',
    parentCoachingTip: {
      default: {
        bm: 'Minta anak membaca jam analog di rumah dan mengira berapa minit lagi ke waktu makan atau tidur.',
        en: 'Ask your child to read an analogue clock and estimate minutes left until dinner or bedtime.',
      },
      reading_scale: {
        bm: 'Tunjukkan setiap nombor jam mewakili gandaan 5 minit untuk jarum panjang (minit).',
        en: 'Point out that each clock number counts by 5 minutes for the long minute hand.',
      },
      unit_error: {
        bm: 'Ingatkan 1 jam = 60 minit, BUKAN 100 minit apabila menambah atau menolak tempoh masa.',
        en: 'Remind them 1 hour = 60 minutes, NOT 100 minutes, when subtracting elapsed time.',
      },
    },
  },
  {
    id: 'measurement_units',
    title: { bm: 'Panjang, Jisim, Isipadu & Tukar Unit', en: 'Length, Mass, Volume & Unit Conversion' },
    strandId: 'measurement',
    years: [1, 2, 3, 4, 5, 6],
    prerequisiteSkills: ['place_value_1000'],
    masteryTier: 'M-B',
    primaryGameId: 'ukur-pensel-gergasi',
    linkedChapterIds: ['y1-c6', 'y2-c6', 'y3-c6', 'y4-c5', 'y5-c5', 'y6-c5'],
    linkedStageIds: ['w3-s4'],
    linkedLabId: 'measurement',
    parentCoachingTip: {
      default: {
        bm: 'Ukur pensel, botol air atau berat beras di dapur sambil membandingkan cm/m, g/kg dan mℓ/ℓ.',
        en: 'Measure pencils, bottles, or rice bags at home to feel cm/m, g/kg and mℓ/ℓ scales.',
      },
      reading_scale: {
        bm: 'Sentiasa mula mengukur tepat pada tanda 0 cm pada pembaris, bukan di hujung plastik.',
        en: 'Always align the object at the 0 cm mark, not the plastic edge of the ruler.',
      },
      unit_error: {
        bm: 'Bulatkan unit pada soalan dan jawapan; tukar kepada unit yang sama sebelum mengira.',
        en: 'Circle units in both question and answer; convert to the same unit before calculating.',
      },
    },
  },
  {
    id: 'shapes_angles_perimeter',
    title: { bm: 'Bentuk, Sudut, Perimeter & Luas', en: 'Shapes, Angles, Perimeter & Area' },
    strandId: 'geometry',
    years: [1, 2, 3, 4, 5, 6],
    prerequisiteSkills: ['mul_concept', 'measurement_units'],
    masteryTier: 'M-B',
    primaryGameId: 'pagar-kebun',
    linkedChapterIds: ['y1-c7', 'y2-c7', 'y3-c7', 'y4-c6', 'y5-c6', 'y6-c6'],
    linkedStageIds: ['w4-s3', 'w5-s4', 'w6-s3'],
    linkedLabId: 'geometry',
    parentCoachingTip: {
      default: {
        bm: 'Bezakan perimeter (pagar di keliling luar) dengan luas (jubin lantai di bahagian dalam).',
        en: 'Contrast perimeter (the fence around outside) with area (the tiles covering inside).',
      },
      unit_error: {
        bm: 'Gunakan unit kuasa dua (cm² / m²) untuk luas dan unit biasa (cm / m) untuk perimeter.',
        en: 'Use square units (cm² / m²) for area and plain units (cm / m) for perimeter.',
      },
    },
  },
  {
    id: 'coords_ratio_data_prob',
    title: { bm: 'Koordinat, Nisbah, Data & Kebolehjadian', en: 'Coordinates, Ratio, Data & Probability' },
    strandId: 'data',
    years: [3, 4, 5, 6],
    prerequisiteSkills: ['measurement_units'],
    masteryTier: 'M-B',
    primaryGameId: 'harta-karun-koordinat',
    linkedChapterIds: ['y1-c8', 'y2-c8', 'y3-c8', 'y4-c7', 'y4-c8', 'y5-c7', 'y5-c8', 'y6-c7', 'y6-c8'],
    linkedStageIds: ['w4-s4', 'w5-s3', 'w6-s3'],
    linkedLabId: 'coordinates-ratio',
    parentCoachingTip: {
      default: {
        bm: 'Untuk koordinat (x, y), ajar mantra "jalan kanan (x) dahulu, baru naik tangga (y)".',
        en: 'For coordinates (x, y), use the rhyme: "along the corridor (x) first, then up the stairs (y)".',
      },
      reading_scale: {
        bm: 'Semak skala setiap senggatan carta palang (mungkin 1 petak mewakili 2 atau 5, bukan 1).',
        en: 'Always check the axis scale on bar charts (one step might represent 2 or 5, not 1).',
      },
    },
  },
  {
    id: 'word_problems_kbat',
    title: { bm: 'Masalah Berayat & Strategi KBAT', en: 'Word Problems & HOTS Strategy' },
    strandId: 'numbers',
    years: [1, 2, 3, 4, 5, 6],
    prerequisiteSkills: ['add_regrouping', 'sub_borrow', 'mul_concept'],
    masteryTier: 'M-C',
    primaryGameId: 'detektif-ayat-matematik',
    linkedChapterIds: ['y4-c1', 'y5-c1', 'y6-c1'],
    linkedStageIds: ['w6-s4'],
    linkedLabId: 'place-value',
    parentCoachingTip: {
      default: {
        bm: 'Ajar anak guna 3 langkah: (1) Apa yang diberi? (2) Apa yang dicari? (3) Lukis bar/model mudah.',
        en: 'Guide a 3-step routine: (1) What is given? (2) What is asked? (3) Draw a simple bar model.',
      },
      operation_choice: {
        bm: 'Jangan hanya teka kata kunci — minta anak ceritakan semula soalan menggunakan ayat sendiri.',
        en: 'Skip keyword guessing — have your child retell the story problem in their own words.',
      },
      guessing: {
        bm: 'Galakkan anak melakar rajah atau gariskan fakta penting sebelum mengira sebarang nombor.',
        en: 'Encourage sketching a quick diagram or underlining key facts before touching numbers.',
      },
    },
  },
];

const SKILL_MAP: Record<SkillId, SkillNode> = SKILL_GRAPH.reduce(
  (acc, node) => {
    acc[node.id] = node;
    return acc;
  },
  {} as Record<SkillId, SkillNode>
);

const ARCADE_SKILL_MAP: Partial<Record<ArcadeGameId, SkillId>> = {
  'kira-epal': 'counting_100',
  'bayangan-corak': 'shapes_angles_perimeter',
  'memori-math': 'add_sub_20',
  'labirin-nombor': 'add_regrouping',
  congkak: 'counting_100',
  'batu-seremban': 'add_sub_20',
  'sudoku-mini': 'place_value_tens_ones',
  'kilat-sifir': 'sifir_2_9',
  'arena-ox': 'mul_concept',
  'kira-cerdas-phaser': 'sifir_2_9',
  'super-kira-bros': 'sifir_2_9',
  'initial-k-genting': 'sifir_2_9',
  'kafe-kucing-kira': 'fractions_basic',
};

const STRAND_DEFAULT_SKILL: Record<StrandId, SkillId> = {
  numbers: 'add_regrouping',
  fractions: 'fractions_equiv_mixed',
  money: 'money_change',
  time: 'clock_elapsed',
  measurement: 'measurement_units',
  geometry: 'shapes_angles_perimeter',
  coordinates: 'coords_ratio_data_prob',
  data: 'coords_ratio_data_prob',
};

export function getSkillById(skillId: SkillId): SkillNode {
  return SKILL_MAP[skillId];
}

export function getSkillsForYear(year: YearLevel): SkillNode[] {
  return SKILL_GRAPH.filter((node) => node.years.includes(year));
}

export function getSkillForStageId(stageId: string): SkillNode | undefined {
  return SKILL_GRAPH.find((node) => node.linkedStageIds.includes(stageId));
}

export function getSkillForChapterId(chapterId: string): SkillNode | undefined {
  return SKILL_GRAPH.find((node) => node.linkedChapterIds.includes(chapterId));
}

export function getSkillForArcadeId(arcadeId: ArcadeGameId): SkillNode | undefined {
  const mapped = ARCADE_SKILL_MAP[arcadeId];
  return mapped ? SKILL_MAP[mapped] : undefined;
}

export function getSkillForStrand(strandId: StrandId, year?: YearLevel): SkillNode {
  if (year !== undefined) {
    const match = SKILL_GRAPH.find(
      (node) => node.strandId === strandId && node.years.includes(year)
    );
    if (match) return match;
  }
  return SKILL_MAP[STRAND_DEFAULT_SKILL[strandId]];
}
