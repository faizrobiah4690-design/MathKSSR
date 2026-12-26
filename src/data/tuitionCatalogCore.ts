import type {
  BilingualText,
  ErrorType,
  QuestVisualSpec,
  SkillId,
} from '../types/math';

export interface TuitionWorkedStep {
  label: BilingualText;
  math?: string;
  detail: BilingualText;
}

export interface TuitionWeDoStep {
  prompt: BilingualText;
  promptMath?: string;
  options: BilingualText[];
  correctIndex: number;
  hint: BilingualText;
  explanation: BilingualText;
}

export interface TuitionExamCheckQuestion {
  id: string;
  marks: 1 | 2 | 3;
  prompt: BilingualText;
  promptMath?: string;
  options: BilingualText[];
  correctIndex: number;
  markingScheme: { step: BilingualText; marks: number }[];
  explanation: BilingualText;
  errorType: ErrorType;
}

export interface TuitionLessonSpec {
  skillId: SkillId;
  estimatedMinutes: number;
  learningGoal: BilingualText;
  iDo: {
    intro: BilingualText;
    problem: BilingualText;
    problemMath?: string;
    visual?: QuestVisualSpec;
    steps: TuitionWorkedStep[];
    examTrap: BilingualText;
    memoryCue: BilingualText;
  };
  weDo: TuitionWeDoStep[];
  gameId: string;
  examCheck: TuitionExamCheckQuestion[];
}

export const TUITION_LESSONS_PART_A: Record<
  | 'counting_100'
  | 'place_value_tens_ones'
  | 'place_value_1000'
  | 'place_value_100k'
  | 'place_value_10m'
  | 'add_sub_20'
  | 'add_regrouping'
  | 'sub_borrow'
  | 'mul_concept'
  | 'sifir_2_9'
  | 'div_remainder'
  | 'mul_div_multidigit',
  TuitionLessonSpec
> = {
  counting_100: {
    skillId: 'counting_100',
    estimatedMinutes: 10,
    learningGoal: {
      bm: 'Mengira laju dalam kumpulan 5 atau 10 serta melengkapkan pola nombor.',
      en: 'Count quickly in groups of 5 or 10 and complete number patterns.',
    },
    iDo: {
      intro: {
        bm: 'Tengok cara Cikgu Kira kira laju tanpa tersilap satu.',
        en: 'Watch how Cikgu Kira counts quickly without being off by one.',
      },
      problem: {
        bm: 'Ada 8 titik hijau dalam Bingkai-10. Berapa titik lagi supaya jadi 10?',
        en: 'There are 8 green dots in a Ten-Frame. How many more make 10?',
      },
      problemMath: '8 + ? = 10',
      visual: { kind: 'ten-frame', count: 8, highlightCount: 2, max: 10 },
      steps: [
        {
          label: { bm: 'Langkah 1: Kenal pasti petak penuh', en: 'Step 1: Spot full dots' },
          detail: {
            bm: 'Baris atas ada 5 titik penuh dan baris bawah ada 3 titik, jadi semuanya 8.',
            en: 'Top row has 5 dots and bottom row has 3 dots, making 8 total.',
          },
        },
        {
          label: { bm: 'Langkah 2: Kira petak kosong', en: 'Step 2: Count empty squares' },
          math: '10 - 8 = 2',
          detail: {
            bm: 'Cuma ada 2 petak kosong di hujung baris bawah.',
            en: 'Only 2 empty squares remain at the end of the bottom row.',
          },
        },
        {
          label: { bm: 'Langkah 3: Semak semula', en: 'Step 3: Double-check' },
          math: '8 + 2 = 10',
          detail: {
            bm: 'Pasangan 10 yang betul ialah 8 dan 2.',
            en: 'The correct bond to 10 is 8 and 2.',
          },
        },
      ],
      examTrap: {
        bm: 'Ramai murid tersilap kira titik yang sama dua kali. Sentuh setiap titik sekali sahaja.',
        en: 'Many students count the same dot twice. Tap each dot once only.',
      },
      memoryCue: {
        bm: 'Pasangan 10: (1,9), (2,8), (3,7), (4,6), (5,5).',
        en: 'Make-10 pairs: (1,9), (2,8), (3,7), (4,6), (5,5).',
      },
    },
    weDo: [
      {
        prompt: {
          bm: 'Jika pola naik 5-5: 15, 20, 25, ___. Apakah nombor seterusnya?',
          en: 'If a pattern counts up by 5: 15, 20, 25, ___. What comes next?',
        },
        options: [
          { bm: '26', en: '26' },
          { bm: '30', en: '30' },
          { bm: '35', en: '35' },
        ],
        correctIndex: 1,
        hint: {
          bm: 'Tambah 5 kepada nombor terakhir (25 + 5).',
          en: 'Add 5 to the last number (25 + 5).',
        },
        explanation: {
          bm: '25 + 5 = 30. Setiap langkah bertambah 5.',
          en: '25 + 5 = 30. Each step adds 5.',
        },
      },
      {
        prompt: {
          bm: 'Berapa lagi untuk lengkapkan 7 menjadi 10?',
          en: 'How many more turn 7 into 10?',
        },
        promptMath: '7 + ? = 10',
        options: [
          { bm: '2', en: '2' },
          { bm: '3', en: '3' },
          { bm: '4', en: '4' },
        ],
        correctIndex: 1,
        hint: {
          bm: 'Kira naik dari 7: lapan, sembilan, sepuluh.',
          en: 'Count up from 7: eight, nine, ten.',
        },
        explanation: {
          bm: '7 + 3 = 10. Pasangan 7 ialah 3.',
          en: '7 + 3 = 10. The bond partner of 7 is 3.',
        },
      },
    ],
    gameId: 'kira-bintang',
    examCheck: [
      {
        id: 'tc-count-1',
        marks: 1,
        prompt: {
          bm: 'Lengkapkan pola nombor: 32, 36, 40, ___, 48.',
          en: 'Complete the pattern: 32, 36, 40, ___, 48.',
        },
        options: [
          { bm: '42', en: '42' },
          { bm: '44', en: '44' },
          { bm: '45', en: '45' },
          { bm: '46', en: '46' },
        ],
        correctIndex: 1,
        markingScheme: [
          { step: { bm: 'Kenal pola bertambah 4 (+4).', en: 'Spot the +4 pattern rule.' }, marks: 1 },
        ],
        explanation: {
          bm: '40 + 4 = 44 dan 44 + 4 = 48.',
          en: '40 + 4 = 44 and 44 + 4 = 48.',
        },
        errorType: 'off_by_one',
      },
      {
        id: 'tc-count-2',
        marks: 2,
        prompt: {
          bm: 'Lina susun 4 ikat pensel. Setiap ikat ada 10 batang dan ada 6 batang di luar. Berapa jumlah pensel?',
          en: 'Lina has 4 bundles of 10 pencils and 6 loose pencils. How many pencils in total?',
        },
        options: [
          { bm: '10', en: '10' },
          { bm: '40', en: '40' },
          { bm: '46', en: '46' },
          { bm: '64', en: '64' },
        ],
        correctIndex: 2,
        markingScheme: [
          { step: { bm: '4 ikat 10 = 40 batang.', en: '4 bundles of 10 = 40.' }, marks: 1 },
          { step: { bm: '40 + 6 = 46 batang.', en: '40 + 6 = 46.' }, marks: 1 },
        ],
        explanation: {
          bm: 'Kira puluh dahulu (40) kemudian tambah baki 6 sa = 46.',
          en: 'Count tens first (40), then add the 6 ones = 46.',
        },
        errorType: 'place_value',
      },
      {
        id: 'tc-count-3',
        marks: 2,
        prompt: {
          bm: 'Sebuah kotak ada 60 guli. Ali keluarkan 20 guli secara berundur 10-10. Berapa guli tinggal?',
          en: 'A box holds 60 marbles. Ali counts back by 10 twice. How many marbles remain?',
        },
        options: [
          { bm: '30', en: '30' },
          { bm: '40', en: '40' },
          { bm: '50', en: '50' },
          { bm: '80', en: '80' },
        ],
        correctIndex: 1,
        markingScheme: [
          { step: { bm: '60 → 50 → 40.', en: '60 → 50 → 40.' }, marks: 1 },
          { step: { bm: 'Jawapan akhir: 40 guli.', en: 'Final answer: 40 marbles.' }, marks: 1 },
        ],
        explanation: {
          bm: 'Tolak 10 dua kali bersamaan tolak 20: 60 − 20 = 40.',
          en: 'Subtracting 10 twice removes 20: 60 − 20 = 40.',
        },
        errorType: 'operation_choice',
      },
    ],
  },

  place_value_tens_ones: {
    skillId: 'place_value_tens_ones',
    estimatedMinutes: 10,
    learningGoal: {
      bm: 'Bezakan nilai tempat (puluh/sa) dengan nilai digit (contoh: 40 vs 4).',
      en: 'Tell place value (tens/ones) apart from digit value (e.g. 40 vs 4).',
    },
    iDo: {
      intro: {
        bm: 'Soalan nilai tempat ialah markah percuma dalam exam jika ingat carta Puluh | Sa.',
        en: 'Place value questions are easy exam marks once you draw the Tens | Ones chart.',
      },
      problem: {
        bm: 'Dalam nombor 64, apakah nilai digit bagi 6?',
        en: 'In the number 64, what is the digit value of 6?',
      },
      problemMath: '64',
      visual: { kind: 'base-ten', value: 64 },
      steps: [
        {
          label: { bm: 'Langkah 1: Letak dalam carta', en: 'Step 1: Slot into the chart' },
          math: '6 Puluh | 4 Sa',
          detail: { bm: '6 berada di lajur kiri (puluh), 4 di kanan (sa).', en: '6 sits in the tens column, 4 in ones.' },
        },
        {
          label: { bm: 'Langkah 2: Nilai tempat vs nilai digit', en: 'Step 2: Place vs digit value' },
          math: '6 × 10 = 60',
          detail: {
            bm: 'Nilai tempat = puluh (perkataan). Nilai digit = 60 (nombor).',
            en: 'Place value = tens (word). Digit value = 60 (number).',
          },
        },
      ],
      examTrap: {
        bm: 'Baca soalan betul-betul: "nilai tempat" jawab perkataan (puluh), "nilai digit" jawab nombor (60).',
        en: 'Read carefully: "place value" wants a word (tens), "digit value" wants a number (60).',
      },
      memoryCue: {
        bm: 'Tempat = Perkataan · Digit = Diberi nombor.',
        en: 'Place = Word · Digit = Number with zeros.',
      },
    },
    weDo: [
      {
        prompt: {
          bm: 'Apakah nilai tempat bagi digit 8 dalam 83?',
          en: 'What is the place value of digit 8 in 83?',
        },
        options: [
          { bm: 'Sa', en: 'Ones' },
          { bm: 'Puluh', en: 'Tens' },
          { bm: '80', en: '80' },
        ],
        correctIndex: 1,
        hint: { bm: 'Soalan tanya "nilai tempat" — pilih perkataan.', en: 'It asks for "place value" — pick the word.' },
        explanation: { bm: 'Digit 8 berada pada nilai tempat puluh.', en: 'Digit 8 sits in the tens place.' },
      },
      {
        prompt: {
          bm: 'Cerakin 59 mengikut nilai digit.',
          en: 'Partition 59 by digit value.',
        },
        options: [
          { bm: '5 + 9', en: '5 + 9' },
          { bm: '50 + 9', en: '50 + 9' },
          { bm: '59 + 0', en: '59 + 0' },
        ],
        correctIndex: 1,
        hint: { bm: '5 puluh bersamaan 50.', en: '5 tens equals 50.' },
        explanation: { bm: '59 = 50 + 9.', en: '59 = 50 + 9.' },
      },
    ],
    gameId: 'rumah-nombor',
    examCheck: [
      {
        id: 'tc-pv10-1',
        marks: 1,
        prompt: { bm: 'Apakah nilai digit bagi 7 dalam nombor 72?', en: 'What is the digit value of 7 in 72?' },
        options: [
          { bm: '7', en: '7' },
          { bm: '70', en: '70' },
          { bm: 'Puluh', en: 'Tens' },
          { bm: '72', en: '72' },
        ],
        correctIndex: 1,
        markingScheme: [{ step: { bm: '7 berada di puluh, nilai digit = 70.', en: '7 is in tens, digit value = 70.' }, marks: 1 }],
        explanation: { bm: '7 puluh = 70.', en: '7 tens = 70.' },
        errorType: 'place_value',
      },
      {
        id: 'tc-pv10-2',
        marks: 2,
        prompt: { bm: 'Bundarkan 67 kepada puluh terdekat.', en: 'Round 67 to the nearest ten.' },
        options: [
          { bm: '60', en: '60' },
          { bm: '65', en: '65' },
          { bm: '70', en: '70' },
          { bm: '80', en: '80' },
        ],
        correctIndex: 2,
        markingScheme: [
          { step: { bm: 'Lihat digit sa = 7 (≥5, bundar naik).', en: 'Check ones digit = 7 (≥5, round up).' }, marks: 1 },
          { step: { bm: '6 puluh naik menjadi 7 puluh = 70.', en: '6 tens round up to 7 tens = 70.' }, marks: 1 },
        ],
        explanation: { bm: '67 lebih dekat dengan 70 daripada 60.', en: '67 is closer to 70 than 60.' },
        errorType: 'place_value',
      },
      {
        id: 'tc-pv10-3',
        marks: 2,
        prompt: { bm: 'Antara nombor berikut, yang manakah lebih besar daripada 48 tetapi kurang daripada 53?', en: 'Which number is greater than 48 but less than 53?' },
        options: [
          { bm: '47', en: '47' },
          { bm: '48', en: '48' },
          { bm: '51', en: '51' },
          { bm: '54', en: '54' },
        ],
        correctIndex: 2,
        markingScheme: [
          { step: { bm: 'Senaraikan antara 48 dan 53: 49, 50, 51, 52.', en: 'Numbers between 48 and 53: 49, 50, 51, 52.' }, marks: 1 },
          { step: { bm: 'Pilih 51.', en: 'Select 51.' }, marks: 1 },
        ],
        explanation: { bm: '51 berada tepat di antara 48 dan 53.', en: '51 sits cleanly between 48 and 53.' },
        errorType: 'off_by_one',
      },
    ],
  },

  place_value_1000: {
    skillId: 'place_value_1000',
    estimatedMinutes: 10,
    learningGoal: {
      bm: 'Membaca, mencerakinkan dan membundarkan nombor hingga 10 000.',
      en: 'Read, partition, and round numbers up to 10,000.',
    },
    iDo: {
      intro: {
        bm: 'Guna 4 kotak lajur: Ribu | Ratus | Puluh | Sa supaya sifar tidak pernah tertinggal.',
        en: 'Use 4 columns: Thousands | Hundreds | Tens | Ones so zero never gets missed.',
      },
      problem: {
        bm: 'Tulis nombor bagi: 3 ribu + 4 puluh + 5 sa.',
        en: 'Write the number for: 3 thousands + 4 tens + 5 ones.',
      },
      steps: [
        {
          label: { bm: 'Langkah 1: Isi setiap lajur', en: 'Step 1: Fill each column' },
          math: '3 | 0 | 4 | 5',
          detail: { bm: 'Tiada ratus disebut, jadi letak 0 pada lajur ratus.', en: 'No hundreds mentioned, so put 0 in hundreds.' },
        },
        {
          label: { bm: 'Langkah 2: Gabung nombor', en: 'Step 2: Read combined number' },
          math: '3 045',
          detail: { bm: 'Sebut: tiga ribu empat puluh lima.', en: 'Read as three thousand and forty-five.' },
        },
      ],
      examTrap: {
        bm: 'Ramai tulis 345! Sifar ialah pemegang tempat — jangan buang lajur yang kosong.',
        en: 'Many write 345! Zero holds the empty column — never skip it.',
      },
      memoryCue: {
        bm: 'Ribu = 3 sifar · Ratus = 2 sifar · Puluh = 1 sifar.',
        en: 'Thousands = 3 zeros · Hundreds = 2 zeros · Tens = 1 zero.',
      },
    },
    weDo: [
      {
        prompt: { bm: 'Apakah nilai digit 0 dalam 5 082?', en: 'What is the digit value of 0 in 5,082?' },
        options: [
          { bm: '0', en: '0' },
          { bm: '100', en: '100' },
          { bm: 'Ratus', en: 'Hundreds' },
        ],
        correctIndex: 0,
        hint: { bm: 'Nilai digit bagi sifar sentiasa sama walaupun tempatnya berubah.', en: 'The digit value of zero is always the same.' },
        explanation: { bm: 'Nilai tempat = ratus, tetapi nilai digit = 0.', en: 'Place value = hundreds, digit value = 0.' },
      },
      {
        prompt: { bm: 'Bundarkan 4 360 kepada ratus terdekat.', en: 'Round 4,360 to the nearest hundred.' },
        options: [
          { bm: '4 300', en: '4,300' },
          { bm: '4 400', en: '4,400' },
          { bm: '4 000', en: '4,000' },
        ],
        correctIndex: 1,
        hint: { bm: 'Lihat digit puluh = 6 (≥5).', en: 'Look at the tens digit = 6 (≥5).' },
        explanation: { bm: '6 ≥ 5 jadi ratus naik dari 3 kepada 4: 4 400.', en: '6 ≥ 5 so hundreds rounds up to 4: 4,400.' },
      },
    ],
    gameId: 'blok-beratus',
    examCheck: [
      {
        id: 'tc-pv1k-1',
        marks: 1,
        prompt: { bm: 'Tulis "lima ribu tujuh ratus dua" dalam angka.', en: 'Write "five thousand seven hundred and two" in numerals.' },
        options: [
          { bm: '5 720', en: '5,720' },
          { bm: '5 072', en: '5,072' },
          { bm: '5 702', en: '5,702' },
          { bm: '572', en: '572' },
        ],
        correctIndex: 2,
        markingScheme: [{ step: { bm: '5 ribu, 7 ratus, 0 puluh, 2 sa = 5 702.', en: '5k + 7h + 0t + 2o = 5,702.' }, marks: 1 }],
        explanation: { bm: 'Letak 0 di tempat puluh supaya menjadi 5 702.', en: 'Put 0 in tens to form 5,702.' },
        errorType: 'place_value',
      },
      {
        id: 'tc-pv1k-2',
        marks: 2,
        prompt: { bm: 'Cari hasil tambah nilai digit bagi kedua-dua digit 4 dalam 4 248.', en: 'Find the sum of the digit values of both 4s in 4,248.' },
        options: [
          { bm: '8', en: '8' },
          { bm: '44', en: '44' },
          { bm: '4 040', en: '4,040' },
          { bm: '4 400', en: '4,400' },
        ],
        correctIndex: 2,
        markingScheme: [
          { step: { bm: 'Nilai digit: 4 000 dan 40.', en: 'Digit values: 4,000 and 40.' }, marks: 1 },
          { step: { bm: '4 000 + 40 = 4 040.', en: '4,000 + 40 = 4,040.' }, marks: 1 },
        ],
        explanation: { bm: 'Digit 4 di ribu = 4 000, digit 4 di puluh = 40. Jumlah 4 040.', en: '4 in thousands = 4,000; 4 in tens = 40. Total 4,040.' },
        errorType: 'place_value',
      },
      {
        id: 'tc-pv1k-3',
        marks: 2,
        prompt: { bm: 'Bundarkan 7 849 kepada ribu terdekat.', en: 'Round 7,849 to the nearest thousand.' },
        options: [
          { bm: '7 000', en: '7,000' },
          { bm: '7 800', en: '7,800' },
          { bm: '7 900', en: '7,900' },
          { bm: '8 000', en: '8,000' },
        ],
        correctIndex: 3,
        markingScheme: [
          { step: { bm: 'Semak digit ratus = 8 (≥5).', en: 'Check hundreds digit = 8 (≥5).' }, marks: 1 },
          { step: { bm: 'Bundar naik kepada 8 000.', en: 'Round up to 8,000.' }, marks: 1 },
        ],
        explanation: { bm: '8 ≥ 5 bermakna naik ke ribu seterusnya iaitu 8 000.', en: '8 ≥ 5 rounds up to 8,000.' },
        errorType: 'place_value',
      },
    ],
  },

  place_value_100k: {
    skillId: 'place_value_100k',
    estimatedMinutes: 12,
    learningGoal: {
      bm: 'Menguasai nombor hingga 100 000: nilai digit, cerakinan dan pembundaran.',
      en: 'Master numbers up to 100,000: digit values, partitioning, and rounding.',
    },
    iDo: {
      intro: {
        bm: 'Soalan pembundaran dan nilai digit kerap muncul di Bahagian A UASA.',
        en: 'Rounding and digit value questions appear in almost every UASA Section A.',
      },
      problem: {
        bm: 'Bundarkan 46 382 kepada ribu terdekat.',
        en: 'Round 46,382 to the nearest thousand.',
      },
      problemMath: '46 382 → ?',
      steps: [
        {
          label: { bm: 'Langkah 1: Garis tempat ribu', en: 'Step 1: Underline thousands' },
          math: '4[6] 382',
          detail: { bm: 'Digit yang nak dibundarkan ialah 6 (ribu).', en: 'The target digit is 6 (thousands).' },
        },
        {
          label: { bm: 'Langkah 2: Jeling jiran kanan', en: 'Step 2: Peek right' },
          math: '3 < 5',
          detail: { bm: 'Jiran kanan ialah 3 (kecil, kekalkan 6).', en: 'The neighbor is 3 (small, keep 6).' },
        },
        {
          label: { bm: 'Langkah 3: Sifarkan baki kanan', en: 'Step 3: Zero trailing digits' },
          math: '46 000',
          detail: { bm: 'Semua digit selepas 6 bertukar menjadi 0.', en: 'All digits after 6 become 0.' },
        },
      ],
      examTrap: {
        bm: 'Jangan tukar semua nombor kepada 0 sebelum jiran disemak. Gunakan teknik garis + bulatkan jiran.',
        en: 'Do not zero out digits before checking the neighbor. Underline target + circle neighbor.',
      },
      memoryCue: {
        bm: '0–4 Kekal · 5–9 Naik +1.',
        en: '0–4 Stay · 5–9 Add +1.',
      },
    },
    weDo: [
      {
        prompt: { bm: 'Apakah nilai tempat bagi digit 3 dalam 38 405?', en: 'What is the place value of 3 in 38,405?' },
        options: [
          { bm: 'Ribu', en: 'Thousands' },
          { bm: 'Puluh ribu', en: 'Ten thousands' },
          { bm: '30 000', en: '30,000' },
        ],
        correctIndex: 1,
        hint: { bm: '5 digit dari kanan ialah puluh ribu.', en: 'The 5th digit from the right is ten thousands.' },
        explanation: { bm: '3 berada di kedudukan puluh ribu.', en: '3 sits in the ten thousands place.' },
      },
      {
        prompt: { bm: 'Bundarkan 72 840 kepada puluh ribu terdekat.', en: 'Round 72,840 to the nearest ten thousand.' },
        options: [
          { bm: '70 000', en: '70,000' },
          { bm: '73 000', en: '73,000' },
          { bm: '80 000', en: '80,000' },
        ],
        correctIndex: 0,
        hint: { bm: 'Jiran kanan bagi 7 ialah 2 (<5).', en: 'The right neighbor of 7 is 2 (<5).' },
        explanation: { bm: '2 < 5, jadi kekal 7 → 70 000.', en: '2 < 5, so keep 7 → 70,000.' },
      },
    ],
    gameId: 'menara-nilai-tempat',
    examCheck: [
      {
        id: 'tc-pv100k-1',
        marks: 1,
        prompt: { bm: 'Beza antara nilai digit 8 dan nilai digit 2 dalam 85 219 ialah...', en: 'The difference between the digit values of 8 and 2 in 85,219 is...' },
        options: [
          { bm: '79 800', en: '79,800' },
          { bm: '80 200', en: '80,200' },
          { bm: '600', en: '600' },
          { bm: '6', en: '6' },
        ],
        correctIndex: 0,
        markingScheme: [{ step: { bm: '80 000 − 200 = 79 800.', en: '80,000 − 200 = 79,800.' }, marks: 1 }],
        explanation: { bm: 'Nilai digit 8 ialah 80 000 dan 2 ialah 200. Bezanya 79 800.', en: '80,000 − 200 = 79,800.' },
        errorType: 'place_value',
      },
      {
        id: 'tc-pv100k-2',
        marks: 2,
        prompt: { bm: 'Antara berikut, nombor manakah menjadi 50 000 apabila dibundarkan kepada puluh ribu terdekat?', en: 'Which number rounds to 50,000 to the nearest ten thousand?' },
        options: [
          { bm: '44 999', en: '44,999' },
          { bm: '45 120', en: '45,120' },
          { bm: '55 001', en: '55,001' },
          { bm: '56 300', en: '56,300' },
        ],
        correctIndex: 1,
        markingScheme: [
          { step: { bm: 'Julat bundar ke 50 000 ialah 45 000 – 54 999.', en: 'Rounding window to 50,000 is 45,000 – 54,999.' }, marks: 1 },
          { step: { bm: 'Hanya 45 120 berada dalam julat.', en: 'Only 45,120 fits inside.' }, marks: 1 },
        ],
        explanation: { bm: '45 120 ada jiran 5 (≥5), jadi naik kepada 50 000.', en: '45,120 has neighbor 5, rounding up to 50,000.' },
        errorType: 'place_value',
      },
      {
        id: 'tc-pv100k-3',
        marks: 2,
        prompt: { bm: 'Susun menaik: 34 500, 34 050, 35 040. Nombor manakah di tengah?', en: 'Order ascending: 34,500, 34,050, 35,040. Which number is in the middle?' },
        options: [
          { bm: '34 050', en: '34,050' },
          { bm: '34 500', en: '34,500' },
          { bm: '35 040', en: '35,040' },
          { bm: '34 005', en: '34,005' },
        ],
        correctIndex: 1,
        markingScheme: [
          { step: { bm: 'Urutan: 34 050 < 34 500 < 35 040.', en: 'Order: 34,050 < 34,500 < 35,040.' }, marks: 1 },
          { step: { bm: 'Tengah = 34 500.', en: 'Middle = 34,500.' }, marks: 1 },
        ],
        explanation: { bm: 'Banding dari digit kiri ke kanan: 34 500 berada di tengah.', en: 'Compare digits left to right: 34,500 is middle.' },
        errorType: 'place_value',
      },
    ],
  },

  place_value_10m: {
    skillId: 'place_value_10m',
    estimatedMinutes: 12,
    learningGoal: {
      bm: 'Menukar pecahan juta & perpuluhan juta kepada nombor bulat serta mengenal nombor perdana.',
      en: 'Convert million fractions & decimals to whole numbers and spot prime numbers.',
    },
    iDo: {
      intro: {
        bm: 'Trik pantas Tahun 5–6: ingat 3 pasangan juta sahaja terus jimat banyak masa dalam exam!',
        en: 'Fast Year 5–6 trick: memorize 3 million pairs and save tons of exam time!',
      },
      problem: {
        bm: 'Tukar frac(1,2) juta kepada nombor bulat.',
        en: 'Convert frac(1,2) million into a whole number.',
      },
      problemMath: 'frac(1,2) × 1 000 000',
      steps: [
        {
          label: { bm: 'Langkah 1: Ingat 1 juta = 1 000 000', en: 'Step 1: 1 million = 1,000,000' },
          detail: { bm: 'Ada 6 sifar dalam 1 juta.', en: 'There are 6 zeros in 1 million.' },
        },
        {
          label: { bm: 'Langkah 2: Bahagi 2', en: 'Step 2: Divide by 2' },
          math: '1 000 000 ÷ 2 = 500 000',
          detail: { bm: 'Separuh daripada 10 ialah 5, jadi 500 000.', en: 'Half of 10 is 5, giving 500,000.' },
        },
      ],
      examTrap: {
        bm: 'Jangan tertukar 1.2 juta (1 200 000) dengan 1 020 000! Gunakan ruang setiap 3 digit.',
        en: 'Do not confuse 1.2 million (1,200,000) with 1,020,000! Space every 3 digits.',
      },
      memoryCue: {
        bm: 'frac(1,4) juta = 250 000 · frac(1,2) juta = 500 000 · frac(3,4) juta = 750 000.',
        en: 'frac(1,4)M = 250,000 · frac(1,2)M = 500,000 · frac(3,4)M = 750,000.',
      },
    },
    weDo: [
      {
        prompt: { bm: '2.5 juta dalam nombor bulat ialah...', en: '2.5 million as a whole number is...' },
        options: [
          { bm: '250 000', en: '250,000' },
          { bm: '2 050 000', en: '2,050,000' },
          { bm: '2 500 000', en: '2,500,000' },
        ],
        correctIndex: 2,
        hint: { bm: '2 juta + 0.5 juta (500 000).', en: '2 million + 0.5 million (500,000).' },
        explanation: { bm: '2 000 000 + 500 000 = 2 500 000.', en: '2,000,000 + 500,000 = 2,500,000.' },
      },
      {
        prompt: { bm: 'Antara berikut, yang manakah nombor perdana?', en: 'Which of these is a prime number?' },
        options: [
          { bm: '15', en: '15' },
          { bm: '17', en: '17' },
          { bm: '21', en: '21' },
        ],
        correctIndex: 1,
        hint: { bm: 'Nombor perdana hanya boleh dibahagi tepat dengan 1 dan dirinya sendiri.', en: 'A prime only divides evenly by 1 and itself.' },
        explanation: { bm: '15 = 3×5 dan 21 = 3×7. Hanya 17 nombor perdana.', en: '15 = 3×5 and 21 = 3×7. Only 17 is prime.' },
      },
    ],
    gameId: 'menara-nilai-tempat',
    examCheck: [
      {
        id: 'tc-pv10m-1',
        marks: 1,
        prompt: { bm: 'Nyatakan frac(3,4) juta dalam nombor bulat.', en: 'State frac(3,4) million as a whole number.' },
        options: [
          { bm: '250 000', en: '250,000' },
          { bm: '500 000', en: '500,000' },
          { bm: '750 000', en: '750,000' },
          { bm: '340 000', en: '340,000' },
        ],
        correctIndex: 2,
        markingScheme: [{ step: { bm: '3 × 250 000 = 750 000.', en: '3 × 250,000 = 750,000.' }, marks: 1 }],
        explanation: { bm: 'frac(1,4) juta = 250 000, maka frac(3,4) juta = 750 000.', en: 'frac(1,4)M = 250,000, so frac(3,4)M = 750,000.' },
        errorType: 'place_value',
      },
      {
        id: 'tc-pv10m-2',
        marks: 2,
        prompt: { bm: 'Hitung 1.2 juta + 450 000.', en: 'Calculate 1.2 million + 450,000.' },
        options: [
          { bm: '1 650 000', en: '1,650,000' },
          { bm: '1 470 000', en: '1,470,000' },
          { bm: '570 000', en: '570,000' },
          { bm: '1 245 000', en: '1,245,000' },
        ],
        correctIndex: 0,
        markingScheme: [
          { step: { bm: '1.2 juta = 1 200 000.', en: '1.2 million = 1,200,000.' }, marks: 1 },
          { step: { bm: '1 200 000 + 450 000 = 1 650 000.', en: '1,200,000 + 450,000 = 1,650,000.' }, marks: 1 },
        ],
        explanation: { bm: 'Tukar ke nombor bulat dahulu supaya tidak tersilap nilai tempat.', en: 'Convert to whole numbers first to align columns cleanly.' },
        errorType: 'place_value',
      },
      {
        id: 'tc-pv10m-3',
        marks: 2,
        prompt: { bm: 'Berapakah bilangan nombor perdana antara 10 hingga 20?', en: 'How many prime numbers are between 10 and 20?' },
        options: [
          { bm: '3', en: '3' },
          { bm: '4', en: '4' },
          { bm: '5', en: '5' },
          { bm: '6', en: '6' },
        ],
        correctIndex: 1,
        markingScheme: [
          { step: { bm: 'Senarai: 11, 13, 17, 19.', en: 'List: 11, 13, 17, 19.' }, marks: 1 },
          { step: { bm: 'Bilangan = 4.', en: 'Count = 4.' }, marks: 1 },
        ],
        explanation: { bm: 'Hanya 11, 13, 17 dan 19 yang tiada pembahagi lain selain 1 dan diri sendiri.', en: 'Only 11, 13, 17, and 19 are prime.' },
        errorType: 'careless_calc',
      },
    ],
  },

  add_sub_20: {
    skillId: 'add_sub_20',
    estimatedMinutes: 10,
    learningGoal: {
      bm: 'Mengira tambah & tolak hingga 20 dengan pantas guna strategi "buat 10".',
      en: 'Add and subtract within 20 fast using the "make 10" strategy.',
    },
    iDo: {
      intro: {
        bm: 'Daripada kira jari satu-satu, mari guna trik "Lompat ke 10" yang jauh lebih laju.',
        en: 'Instead of counting on fingers one by one, use the fast "Jump to 10" trick.',
      },
      problem: { bm: 'Hitung 8 + 6.', en: 'Calculate 8 + 6.' },
      problemMath: '8 + 6 = ?',
      visual: { kind: 'number-line', min: 0, max: 20, start: 8, jump: 6, showJump: true },
      steps: [
        { label: { bm: 'Langkah 1: Genapkan 8 jadi 10', en: 'Step 1: Top up 8 to 10' }, math: '8 + 2 = 10', detail: { bm: 'Pinjam 2 daripada 6 untuk buat 10.', en: 'Split 2 from 6 to make 10.' } },
        { label: { bm: 'Langkah 2: Tambah baki', en: 'Step 2: Add the rest' }, math: '10 + 4 = 14', detail: { bm: '6 tolak 2 tinggal 4. 10 + 4 = 14.', en: '6 minus 2 leaves 4. 10 + 4 = 14.' } },
      ],
      examTrap: {
        bm: 'Apabila mengira naik dari 8, jangan sebut "lapan" sebagai langkah pertama. Mula dengan "sembilan".',
        en: 'When counting on from 8, do not count "eight" as step one. Start with "nine".',
      },
      memoryCue: {
        bm: 'Buat 10 dulu → baru tambah baki!',
        en: 'Make 10 first → then add the rest!',
      },
    },
    weDo: [
      {
        prompt: { bm: 'Guna buat-10 untuk 9 + 5: 9 + 1 = 10. Berapa baki untuk ditambah?', en: 'Use make-10 for 9 + 5: 9 + 1 = 10. How much is left to add?' },
        options: [{ bm: '3', en: '3' }, { bm: '4', en: '4' }, { bm: '5', en: '5' }],
        correctIndex: 1,
        hint: { bm: '5 − 1 = 4.', en: '5 − 1 = 4.' },
        explanation: { bm: '9 + 5 = 9 + 1 + 4 = 10 + 4 = 14.', en: '9 + 5 = 9 + 1 + 4 = 10 + 4 = 14.' },
      },
      {
        prompt: { bm: 'Hitung 15 − 7.', en: 'Calculate 15 − 7.' },
        options: [{ bm: '7', en: '7' }, { bm: '8', en: '8' }, { bm: '9', en: '9' }],
        correctIndex: 1,
        hint: { bm: '15 − 5 = 10, kemudian tolak 2 lagi.', en: '15 − 5 = 10, then subtract 2 more.' },
        explanation: { bm: '15 − 7 = 8. Semak: 8 + 7 = 15.', en: '15 − 7 = 8. Check: 8 + 7 = 15.' },
      },
    ],
    gameId: 'lompat-katak-tambah',
    examCheck: [
      {
        id: 'tc-as20-1', marks: 1,
        prompt: { bm: '7 + 8 = ?', en: '7 + 8 = ?' },
        options: [{ bm: '14', en: '14' }, { bm: '15', en: '15' }, { bm: '16', en: '16' }, { bm: '13', en: '13' }],
        correctIndex: 1,
        markingScheme: [{ step: { bm: '7 + 3 + 5 = 15.', en: '7 + 3 + 5 = 15.' }, marks: 1 }],
        explanation: { bm: 'Genapkan 7 ke 10 guna 3, tinggal 5 → 15.', en: 'Top 7 to 10 with 3, left 5 → 15.' },
        errorType: 'off_by_one',
      },
      {
        id: 'tc-as20-2', marks: 2,
        prompt: { bm: 'Amin ada 16 pelekat. Dia beri 9 kepada adiknya. Berapa tinggal?', en: 'Amin has 16 stickers. He gives 9 away. How many remain?' },
        options: [{ bm: '6', en: '6' }, { bm: '7', en: '7' }, { bm: '8', en: '8' }, { bm: '9', en: '9' }],
        correctIndex: 1,
        markingScheme: [
          { step: { bm: 'Ayat matematik: 16 − 9.', en: 'Equation: 16 − 9.' }, marks: 1 },
          { step: { bm: '16 − 6 − 3 = 7.', en: '16 − 6 − 3 = 7.' }, marks: 1 },
        ],
        explanation: { bm: '16 − 9 = 7 pelekat tinggal.', en: '16 − 9 = 7 stickers left.' },
        errorType: 'careless_calc',
      },
      {
        id: 'tc-as20-3', marks: 2,
        prompt: { bm: 'Apakah nombor yang hilang dalam ___ + 6 = 14?', en: 'Find the missing number: ___ + 6 = 14.' },
        options: [{ bm: '7', en: '7' }, { bm: '8', en: '8' }, { bm: '9', en: '9' }, { bm: '20', en: '20' }],
        correctIndex: 1,
        markingScheme: [
          { step: { bm: 'Songsangkan operasi: 14 − 6.', en: 'Inverse operation: 14 − 6.' }, marks: 1 },
          { step: { bm: '14 − 6 = 8.', en: '14 − 6 = 8.' }, marks: 1 },
        ],
        explanation: { bm: '8 + 6 = 14.', en: '8 + 6 = 14.' },
        errorType: 'operation_choice',
      },
    ],
  },

  add_regrouping: {
    skillId: 'add_regrouping',
    estimatedMinutes: 12,
    learningGoal: {
      bm: 'Menguasai tambah bentuk lazim dengan membawa angka (+1) tanpa terlupa.',
      en: 'Master column addition with carrying (+1) without forgetting the regroup.',
    },
    iDo: {
      intro: {
        bm: 'Ini kemahiran paling penting supaya kamu tak hilang markah cuai dalam semua topik lain!',
        en: 'This is the #1 skill to stop losing careless marks across every other exam topic!',
      },
      problem: { bm: 'Hitung 48 + 37 dengan mengumpul semula.', en: 'Calculate 48 + 37 with regrouping.' },
      problemMath: '48 + 37 = ?',
      visual: { kind: 'base-ten', value: 48, secondValue: 37, operation: '+', showRegroup: true },
      steps: [
        { label: { bm: 'Langkah 1: Tambah lajur SA', en: 'Step 1: Add the ONES column' }, math: '8 + 7 = 15', detail: { bm: 'Tulis 5 di bawah SA. Bawa 1 puluh ke atas lajur PULUH.', en: 'Write 5 in ones. Carry 1 ten above the tens column.' } },
        { label: { bm: 'Langkah 2: Bulatkan & tambah +1 di PULUH', en: 'Step 2: Circle & add +1 in TENS' }, math: '4 + 3 + 1 = 8', detail: { bm: 'Jangan lupa +1 yang dibawa dari sa!', en: 'Never forget the carried +1!' } },
        { label: { bm: 'Langkah 3: Gabung jawapan', en: 'Step 3: Combine answer' }, math: '85', detail: { bm: 'Jadi 48 + 37 = 85.', en: 'So 48 + 37 = 85.' } },
      ],
      examTrap: {
        bm: 'Kesilapan paling biasa: tulis 715 atau lupa tambah +1 (dapat 75). Sentiasa bulatkan angka bawaan.',
        en: 'Most common trap: writing 715 or forgetting +1 (getting 75). Always circle carried digits.',
      },
      memoryCue: {
        bm: 'Lebih dari 9 → Tulis Sa, Bawa Puluh (+1)!',
        en: 'More than 9 → Write Ones, Carry Tens (+1)!',
      },
    },
    weDo: [
      {
        prompt: { bm: 'Dalam 56 + 28: bila tambah sa (6 + 8 = 14), apa yang ditulis di bawah lajur SA?', en: 'In 56 + 28: when adding ones (6 + 8 = 14), what goes under ONES?' },
        options: [{ bm: '1', en: '1' }, { bm: '4', en: '4' }, { bm: '14', en: '14' }],
        correctIndex: 1,
        hint: { bm: '1 dibawa ke lajur puluh, tinggal digit sa sahaja.', en: 'Carry the 1 to tens; write only the ones digit.' },
        explanation: { bm: 'Tulis 4 di bawah sa dan bawa +1 ke lajur puluh.', en: 'Write 4 under ones and carry +1 to tens.' },
      },
      {
        prompt: { bm: 'Sekarang lengkapkan lajur PULUH bagi 56 + 28 (jangan lupa +1!).', en: 'Now finish the TENS column for 56 + 28 (remember +1!).' },
        promptMath: '5 + 2 + 1 = ?',
        options: [{ bm: '74', en: '74' }, { bm: '84', en: '84' }, { bm: '82', en: '82' }],
        correctIndex: 1,
        hint: { bm: '5 + 2 = 7, tambah bawaan 1 = 8.', en: '5 + 2 = 7, plus carried 1 = 8.' },
        explanation: { bm: 'Jawapan penuh ialah 84.', en: 'The full answer is 84.' },
      },
    ],
    gameId: 'tambah-kumpul-semula',
    examCheck: [
      {
        id: 'tc-addr-1', marks: 1,
        prompt: { bm: 'Hitung 39 + 46.', en: 'Calculate 39 + 46.' },
        options: [{ bm: '75', en: '75' }, { bm: '85', en: '85' }, { bm: '86', en: '86' }, { bm: '715', en: '715' }],
        correctIndex: 1,
        markingScheme: [{ step: { bm: '9+6=15 (bawa 1); 3+4+1=8 → 85.', en: '9+6=15 (carry 1); 3+4+1=8 → 85.' }, marks: 1 }],
        explanation: { bm: 'Jangan lupa bawaan 1 puluh: 39 + 46 = 85.', en: 'Remember the carried 1 ten: 39 + 46 = 85.' },
        errorType: 'forgot_regroup',
      },
      {
        id: 'tc-addr-2', marks: 2,
        prompt: { bm: 'Kedai A jual 278 kuih dan Kedai B jual 345 kuih. Cari jumlah kuih.', en: 'Shop A sells 278 cakes and Shop B sells 345 cakes. Find the total.' },
        options: [{ bm: '513', en: '513' }, { bm: '613', en: '613' }, { bm: '623', en: '623' }, { bm: '523', en: '523' }],
        correctIndex: 2,
        markingScheme: [
          { step: { bm: 'Sa: 8+5=13 (bawa 1). Puluh: 7+4+1=12 (bawa 1).', en: 'Ones: 8+5=13 (carry 1). Tens: 7+4+1=12 (carry 1).' }, marks: 1 },
          { step: { bm: 'Ratus: 2+3+1=6 → 623.', en: 'Hundreds: 2+3+1=6 → 623.' }, marks: 1 },
        ],
        explanation: { bm: '278 + 345 = 623 kuih.', en: '278 + 345 = 623 cakes.' },
        errorType: 'forgot_regroup',
      },
      {
        id: 'tc-addr-3', marks: 2,
        prompt: { bm: 'Hitung 1 467 + 2 859.', en: 'Calculate 1,467 + 2,859.' },
        options: [{ bm: '4 216', en: '4,216' }, { bm: '4 326', en: '4,326' }, { bm: '3 326', en: '3,326' }, { bm: '4 316', en: '4,316' }],
        correctIndex: 1,
        markingScheme: [
          { step: { bm: 'Susun lajur sa-puluh-ratus-ribu dengan tepat.', en: 'Align ones-tens-hundreds-thousands cleanly.' }, marks: 1 },
          { step: { bm: 'Hasil tambah penuh = 4 326.', en: 'Final sum = 4,326.' }, marks: 1 },
        ],
        explanation: { bm: 'Kumpul semula setiap lajur yang melebihi 9 untuk mendapat 4 326.', en: 'Regroup every column over 9 to get 4,326.' },
        errorType: 'forgot_regroup',
      },
    ],
  },

  sub_borrow: {
    skillId: 'sub_borrow',
    estimatedMinutes: 12,
    learningGoal: {
      bm: 'Menguasai tolak bentuk lazim (pinjam/kumpul semula) & semak dengan tambah.',
      en: 'Master column subtraction with borrowing & verify with addition.',
    },
    iDo: {
      intro: {
        bm: 'Hampir separuh kesilapan tolak berlaku sebab murid pinjam tapi lupa potong nombor sebelah!',
        en: 'Half of subtraction mistakes happen when students borrow without crossing out the neighbor!',
      },
      problem: { bm: 'Hitung 62 − 27.', en: 'Calculate 62 − 27.' },
      problemMath: '62 - 27 = ?',
      visual: { kind: 'base-ten', value: 62, secondValue: 27, operation: '-', showRegroup: true },
      steps: [
        { label: { bm: 'Langkah 1: Semak sa (2 − 7)', en: 'Step 1: Check ones (2 − 7)' }, detail: { bm: '2 tak cukup tolak 7! Jangan terbalikkan jadi 7 − 2.', en: '2 cannot subtract 7! Never flip it to 7 − 2.' } },
        { label: { bm: 'Langkah 2: Potong 6 jadi 5, beri 10 kepada 2', en: 'Step 2: Cross 6 → 5, give 10 to 2' }, math: '5 puluh, 12 sa', detail: { bm: '6 dipotong jadi 5 dahulu, baru 2 bertukar menjadi 12.', en: 'Reduce 6 to 5 FIRST, then turn 2 into 12.' } },
        { label: { bm: 'Langkah 3: Tolak & semak', en: 'Step 3: Subtract & check' }, math: '12−7=5, 5−2=3 → 35', detail: { bm: 'Semak balik: 35 + 27 = 62 ✓', en: 'Check back: 35 + 27 = 62 ✓' } },
      ],
      examTrap: {
        bm: 'Potong DAHULU baru tambah 10. Dan jangan sesekali tolak bawah ke atas (7 − 2 = 5).',
        en: 'Cross out FIRST before adding 10. Never subtract bottom minus top (7 − 2 = 5).',
      },
      memoryCue: {
        bm: 'Potong −1, Kawan +10, Semak dengan +.',
        en: 'Cross −1, Friend +10, Check with +.',
      },
    },
    weDo: [
      {
        prompt: { bm: 'Dalam 50 − 18: 5 dipotong menjadi ___ apabila beri 10 kepada 0?', en: 'In 50 − 18: 5 gets crossed out to ___ when giving 10 to 0?' },
        options: [{ bm: '5', en: '5' }, { bm: '4', en: '4' }, { bm: '3', en: '3' }],
        correctIndex: 1,
        hint: { bm: '5 puluh kurangkan 1 puluh = 4 puluh.', en: '5 tens minus 1 ten = 4 tens.' },
        explanation: { bm: '50 ditukar menjadi 4 puluh 10 sa.', en: '50 regroups as 4 tens and 10 ones.' },
      },
      {
        prompt: { bm: 'Selesaikan 50 − 18.', en: 'Solve 50 − 18.' },
        options: [{ bm: '42', en: '42' }, { bm: '32', en: '32' }, { bm: '38', en: '38' }],
        correctIndex: 1,
        hint: { bm: '10 − 8 = 2 dan 4 − 1 = 3.', en: '10 − 8 = 2 and 4 − 1 = 3.' },
        explanation: { bm: '32. Semak: 32 + 18 = 50 ✓', en: '32. Check: 32 + 18 = 50 ✓' },
      },
    ],
    gameId: 'tolak-pinjam-sepuluh',
    examCheck: [
      {
        id: 'tc-subb-1', marks: 1,
        prompt: { bm: 'Hitung 73 − 28.', en: 'Calculate 73 − 28.' },
        options: [{ bm: '55', en: '55' }, { bm: '45', en: '45' }, { bm: '51', en: '51' }, { bm: '46', en: '46' }],
        correctIndex: 1,
        markingScheme: [{ step: { bm: '6 puluh 13 sa − 2 puluh 8 sa = 45.', en: '6 tens 13 ones − 2 tens 8 ones = 45.' }, marks: 1 }],
        explanation: { bm: '73 − 28 = 45. Semak: 45 + 28 = 73.', en: '73 − 28 = 45. Check: 45 + 28 = 73.' },
        errorType: 'borrow_not_reduce',
      },
      {
        id: 'tc-subb-2', marks: 2,
        prompt: { bm: 'Cari beza antara 500 dengan 164.', en: 'Find the difference between 500 and 164.' },
        options: [{ bm: '446', en: '446' }, { bm: '346', en: '346' }, { bm: '336', en: '336' }, { bm: '436', en: '436' }],
        correctIndex: 2,
        markingScheme: [
          { step: { bm: 'Kumpul semula: 500 = 4 ratusan + 9 puluhan + 10 sa.', en: 'Regroup: 500 = 4h + 9t + 10o.' }, marks: 1 },
          { step: { bm: 'Tolak: 4910 − 164 → 336.', en: 'Subtract to get 336.' }, marks: 1 },
        ],
        explanation: { bm: 'Trik pantas: 499 − 163 = 336!', en: 'Fast trick: 499 − 163 = 336!' },
        errorType: 'borrow_not_reduce',
      },
      {
        id: 'tc-subb-3', marks: 2,
        prompt: { bm: 'Sebuah perpustakaan ada 820 buku. 275 buku dipinjam. Berapa baki buku?', en: 'A library has 820 books. 275 are borrowed. How many remain?' },
        options: [{ bm: '655', en: '655' }, { bm: '545', en: '545' }, { bm: '555', en: '555' }, { bm: '645', en: '645' }],
        correctIndex: 1,
        markingScheme: [
          { step: { bm: 'Ayat matematik: 820 − 275.', en: 'Equation: 820 − 275.' }, marks: 1 },
          { step: { bm: 'Jawapan: 545 buku.', en: 'Answer: 545 books.' }, marks: 1 },
        ],
        explanation: { bm: '820 − 275 = 545. Semak: 545 + 275 = 820.', en: '820 − 275 = 545. Check: 545 + 275 = 820.' },
        errorType: 'borrow_not_reduce',
      },
    ],
  },

  mul_concept: {
    skillId: 'mul_concept',
    estimatedMinutes: 10,
    learningGoal: {
      bm: 'Memahami darab sebagai kumpulan sama banyak dan susunan baris × lajur.',
      en: 'Understand multiplication as equal groups and rows × columns arrays.',
    },
    iDo: {
      intro: { bm: 'Darab sebenarnya jalan pintas untuk tambah benda yang sama banyak!', en: 'Multiplication is just a shortcut for adding equal groups!' },
      problem: { bm: 'Ada 4 pinggan. Setiap pinggan ada 3 kuih. Berapa jumlah kuih?', en: 'There are 4 plates with 3 cakes each. Total cakes?' },
      problemMath: '4 × 3 = ?',
      visual: { kind: 'array-groups', rows: 4, cols: 3, mode: 'multiply' },
      steps: [
        { label: { bm: 'Langkah 1: Tambah berulang', en: 'Step 1: Repeated addition' }, math: '3 + 3 + 3 + 3', detail: { bm: '4 kumpulan masing-masing 3 kuih.', en: '4 groups of 3 cakes each.' } },
        { label: { bm: 'Langkah 2: Tukar ke darab', en: 'Step 2: Write multiplication' }, math: '4 × 3 = 12', detail: { bm: 'Bilangan kumpulan × isi setiap kumpulan.', en: 'Groups × items per group.' } },
      ],
      examTrap: { bm: 'Jangan tambah dua nombor (4 + 3 = 7) bila soalan sebut "setiap" atau "sama banyak".', en: 'Do not add (4 + 3 = 7) when the question says "each" or "equal groups".' },
      memoryCue: { bm: 'Ada kata "setiap" & cari jumlah → DARAB (×)!', en: 'See "each" & finding total → MULTIPLY (×)!' },
    },
    weDo: [
      {
        prompt: { bm: 'Ayat tambah 5 + 5 + 5 sama dengan...', en: 'Repeated addition 5 + 5 + 5 equals...' },
        options: [{ bm: '3 × 5', en: '3 × 5' }, { bm: '3 + 5', en: '3 + 5' }, { bm: '5 × 5', en: '5 × 5' }],
        correctIndex: 0,
        hint: { bm: 'Kira berapa kali nombor 5 diulang.', en: 'Count how many times 5 repeats.' },
        explanation: { bm: 'Ada 3 kumpulan 5, jadi 3 × 5 = 15.', en: '3 groups of 5 = 3 × 5 = 15.' },
      },
      {
        prompt: { bm: 'Hitung 6 × 2.', en: 'Calculate 6 × 2.' },
        options: [{ bm: '8', en: '8' }, { bm: '12', en: '12' }, { bm: '14', en: '14' }],
        correctIndex: 1,
        hint: { bm: '6 dua kali: 6 + 6.', en: 'Double 6: 6 + 6.' },
        explanation: { bm: '6 × 2 = 12.', en: '6 × 2 = 12.' },
      },
    ],
    gameId: 'kumpulan-sama-banyak',
    examCheck: [
      {
        id: 'tc-mulc-1', marks: 1,
        prompt: { bm: '5 bakul × 4 epal setiap bakul = ?', en: '5 baskets × 4 apples each = ?' },
        options: [{ bm: '9', en: '9' }, { bm: '16', en: '16' }, { bm: '20', en: '20' }, { bm: '24', en: '24' }],
        correctIndex: 2,
        markingScheme: [{ step: { bm: '5 × 4 = 20 epal.', en: '5 × 4 = 20 apples.' }, marks: 1 }],
        explanation: { bm: '4 + 4 + 4 + 4 + 4 = 20.', en: '4 + 4 + 4 + 4 + 4 = 20.' },
        errorType: 'operation_choice',
      },
      {
        id: 'tc-mulc-2', marks: 2,
        prompt: { bm: 'Sebuah meja ada 4 kaki. Berapakah jumlah kaki bagi 7 buah meja?', en: 'One table has 4 legs. How many legs do 7 tables have?' },
        options: [{ bm: '11', en: '11' }, { bm: '24', en: '24' }, { bm: '28', en: '28' }, { bm: '32', en: '32' }],
        correctIndex: 2,
        markingScheme: [
          { step: { bm: 'Ayat matematik: 7 × 4.', en: 'Equation: 7 × 4.' }, marks: 1 },
          { step: { bm: 'Jawapan: 28 kaki.', en: 'Answer: 28 legs.' }, marks: 1 },
        ],
        explanation: { bm: '7 kumpulan 4 = 28.', en: '7 groups of 4 = 28.' },
        errorType: 'operation_choice',
      },
      {
        id: 'tc-mulc-3', marks: 2,
        prompt: { bm: 'Susunan kerusi ada 3 baris dengan 6 kerusi setiap baris. Berapa kerusi?', en: 'Seats are arranged in 3 rows of 6 chairs. How many chairs total?' },
        options: [{ bm: '9', en: '9' }, { bm: '15', en: '15' }, { bm: '18', en: '18' }, { bm: '21', en: '21' }],
        correctIndex: 2,
        markingScheme: [
          { step: { bm: '3 × 6.', en: '3 × 6.' }, marks: 1 },
          { step: { bm: '18 kerusi.', en: '18 chairs.' }, marks: 1 },
        ],
        explanation: { bm: '3 baris × 6 lajur = 18 kerusi.', en: '3 rows × 6 cols = 18 chairs.' },
        errorType: 'careless_calc',
      },
    ],
  },

  sifir_2_9: {
    skillId: 'sifir_2_9',
    estimatedMinutes: 12,
    learningGoal: {
      bm: 'Menguasai sifir susah (6, 7, 8, 9) guna trik "pecah sifir" tanpa hafal membuta tuli.',
      en: 'Conquer tricky times tables (6, 7, 8, 9) using the split-fact trick.',
    },
    iDo: {
      intro: { bm: 'Kalau lupa 7 × 8, tak perlu panik! Pecahkan 7 kepada 5 + 2 yang semua orang dah pandai.', en: 'Forgot 7 × 8? No panic! Split 7 into 5 + 2 which you already know easily.' },
      problem: { bm: 'Cari 7 × 8 menggunakan pecah sifir.', en: 'Find 7 × 8 by splitting facts.' },
      problemMath: '7 × 8 = ?',
      visual: { kind: 'array-groups', rows: 7, cols: 8, mode: 'multiply' },
      steps: [
        { label: { bm: 'Langkah 1: Pecah 7 jadi 5 + 2', en: 'Step 1: Split 7 into 5 + 2' }, math: '(5 × 8) + (2 × 8)', detail: { bm: 'Sifir 5 dan 2 paling mudah!', en: '5s and 2s are the easiest tables!' } },
        { label: { bm: 'Langkah 2: Kira setiap bahagian', en: 'Step 2: Solve each part' }, math: '40 + 16', detail: { bm: '5 × 8 = 40 dan 2 × 8 = 16.', en: '5 × 8 = 40 and 2 × 8 = 16.' } },
        { label: { bm: 'Langkah 3: Tambah semula', en: 'Step 3: Combine' }, math: '56', detail: { bm: 'Jadi 7 × 8 = 56 (ingat 5-6-7-8!).', en: 'So 7 × 8 = 56 (remember 5-6-7-8!).' } },
      ],
      examTrap: { bm: 'Tersilap 1 fakta sifir merosakkan markah luas, pecahan & wang. Semak dengan tambah/pecah!', en: 'One wrong times-table fact breaks area, fractions & money answers. Double-check by splitting!' },
      memoryCue: { bm: '56 = 7 × 8 (urutan 5, 6, 7, 8)!', en: '56 = 7 × 8 (straight sequence 5, 6, 7, 8)!' },
    },
    weDo: [
      {
        prompt: { bm: 'Pecah 6 × 7 menjadi (5 × 7) + (1 × 7). Apakah jawapannya?', en: 'Split 6 × 7 into (5 × 7) + (1 × 7). What is the answer?' },
        options: [{ bm: '35', en: '35' }, { bm: '42', en: '42' }, { bm: '49', en: '49' }],
        correctIndex: 1,
        hint: { bm: '35 + 7 = ?', en: '35 + 7 = ?' },
        explanation: { bm: '35 + 7 = 42. Jadi 6 × 7 = 42.', en: '35 + 7 = 42. So 6 × 7 = 42.' },
      },
      {
        prompt: { bm: 'Trik sifir 9: hasil tambah digit sentiasa 9. Berapa 8 × 9?', en: '9s trick: digits always sum to 9. What is 8 × 9?' },
        options: [{ bm: '63', en: '63' }, { bm: '72', en: '72' }, { bm: '81', en: '81' }],
        correctIndex: 1,
        hint: { bm: '80 − 8 = ?', en: '80 − 8 = ?' },
        explanation: { bm: '8 × 9 = 72 (7 + 2 = 9).', en: '8 × 9 = 72 (7 + 2 = 9).' },
      },
    ],
    gameId: 'sifir-ladang',
    examCheck: [
      {
        id: 'tc-sifir-1', marks: 1,
        prompt: { bm: 'Hitung 7 × 9.', en: 'Calculate 7 × 9.' },
        options: [{ bm: '56', en: '56' }, { bm: '63', en: '63' }, { bm: '64', en: '64' }, { bm: '72', en: '72' }],
        correctIndex: 1,
        markingScheme: [{ step: { bm: '7 × 9 = 63.', en: '7 × 9 = 63.' }, marks: 1 }],
        explanation: { bm: '70 − 7 = 63.', en: '70 − 7 = 63.' },
        errorType: 'careless_calc',
      },
      {
        id: 'tc-sifir-2', marks: 2,
        prompt: { bm: 'Sebuah kotak mengandungi 8 pen. Berapakah jumlah pen dalam 6 kotak?', en: 'A box holds 8 pens. How many pens in 6 boxes?' },
        options: [{ bm: '42', en: '42' }, { bm: '46', en: '46' }, { bm: '48', en: '48' }, { bm: '54', en: '54' }],
        correctIndex: 2,
        markingScheme: [
          { step: { bm: 'Ayat matematik: 6 × 8.', en: 'Equation: 6 × 8.' }, marks: 1 },
          { step: { bm: '6 × 8 = 48 pen.', en: '6 × 8 = 48 pens.' }, marks: 1 },
        ],
        explanation: { bm: '6 × 8 = (5 × 8) + 8 = 40 + 8 = 48.', en: '6 × 8 = (5 × 8) + 8 = 40 + 8 = 48.' },
        errorType: 'careless_calc',
      },
      {
        id: 'tc-sifir-3', marks: 2,
        prompt: { bm: 'Jika ___ × 8 = 64, apakah nilai dalam petak kosong?', en: 'If ___ × 8 = 64, find the missing number.' },
        options: [{ bm: '6', en: '6' }, { bm: '7', en: '7' }, { bm: '8', en: '8' }, { bm: '9', en: '9' }],
        correctIndex: 2,
        markingScheme: [
          { step: { bm: '64 ÷ 8.', en: '64 ÷ 8.' }, marks: 1 },
          { step: { bm: 'Jawapan: 8.', en: 'Answer: 8.' }, marks: 1 },
        ],
        explanation: { bm: '8 × 8 = 64.', en: '8 × 8 = 64.' },
        errorType: 'careless_calc',
      },
    ],
  },

  div_remainder: {
    skillId: 'div_remainder',
    estimatedMinutes: 12,
    learningGoal: {
      bm: 'Mengira bahagi sama rata & baki dengan tepat serta fahami syarat baki.',
      en: 'Divide equally with remainders and apply the remainder rule.',
    },
    iDo: {
      intro: { bm: 'Bahagi ialah terbalik kepada darab. Kalau hafal sifir, bahagi jadi sangat senang!', en: 'Division is reverse multiplication. Your times tables unlock division fast!' },
      problem: { bm: 'Agih 19 guli sama rata kepada 4 orang. Berapa seorang & berapa baki?', en: 'Share 19 marbles equally among 4 friends. How many each and left over?' },
      problemMath: '19 ÷ 4 = ?',
      visual: { kind: 'array-groups', rows: 4, cols: 4, mode: 'divide', remainder: 3 },
      steps: [
        { label: { bm: 'Langkah 1: Cari gandaan 4 paling hampir ≤ 19', en: 'Step 1: Nearest multiple of 4 ≤ 19' }, math: '4 × 4 = 16', detail: { bm: '4 × 5 = 20 dah terlebih!', en: '4 × 5 = 20 is too big!' } },
        { label: { bm: 'Langkah 2: Tolak untuk cari baki', en: 'Step 2: Subtract for remainder' }, math: '19 − 16 = 3', detail: { bm: 'Baki mesti lebih kecil daripada pembahagi (3 < 4 ✓).', en: 'Remainder must be smaller than divisor (3 < 4 ✓).' } },
      ],
      examTrap: { bm: 'Kalau baki kamu sama atau lebih besar daripada pembahagi, maksudnya boleh agih 1 kali lagi!', en: 'If your remainder is ≥ divisor, you can give everyone 1 more!' },
      memoryCue: { bm: 'Baki MESTI < Pembahagi!', en: 'Remainder MUST be < Divisor!' },
    },
    weDo: [
      {
        prompt: { bm: 'Untuk 23 ÷ 5: gandaan 5 paling hampir ialah 20. Berapakah bakinya?', en: 'For 23 ÷ 5: nearest multiple of 5 is 20. What is the remainder?' },
        options: [{ bm: '2', en: '2' }, { bm: '3', en: '3' }, { bm: '4', en: '4' }],
        correctIndex: 1,
        hint: { bm: '23 − 20 = 3.', en: '23 − 20 = 3.' },
        explanation: { bm: '23 ÷ 5 = 4 baki 3.', en: '23 ÷ 5 = 4 remainder 3.' },
      },
      {
        prompt: { bm: 'Jika baki ialah 6 apabila bahagi dengan 5, adakah jawapan itu betul?', en: 'When dividing by 5, can the remainder be 6?' },
        options: [{ bm: 'Ya, betul', en: 'Yes, correct' }, { bm: 'Tidak, boleh bahagi lagi', en: 'No, divide one more time' }],
        correctIndex: 1,
        hint: { bm: 'Bandingkan 6 dengan 5.', en: 'Compare 6 with 5.' },
        explanation: { bm: '6 > 5 bermakna masih ada 1 kumpulan penuh lagi (baki sebenar 1).', en: '6 > 5 means 1 more full group fits (true remainder is 1).' },
      },
    ],
    gameId: 'bahagi-sama-rata',
    examCheck: [
      {
        id: 'tc-divr-1', marks: 1,
        prompt: { bm: 'Hitung 34 ÷ 6.', en: 'Calculate 34 ÷ 6.' },
        options: [{ bm: '5 baki 4', en: '5 rem 4' }, { bm: '5 baki 2', en: '5 rem 2' }, { bm: '6 baki 2', en: '6 rem 2' }, { bm: '4 baki 10', en: '4 rem 10' }],
        correctIndex: 0,
        markingScheme: [{ step: { bm: '6 × 5 = 30; baki = 34 − 30 = 4.', en: '6 × 5 = 30; rem = 34 − 30 = 4.' }, marks: 1 }],
        explanation: { bm: '34 ÷ 6 = 5 baki 4 (4 < 6 ✓).', en: '34 ÷ 6 = 5 rem 4 (4 < 6 ✓).' },
        errorType: 'careless_calc',
      },
      {
        id: 'tc-divr-2', marks: 2,
        prompt: { bm: '26 biji telur diisi ke dalam kotak berkapasiti 6 biji. Berapa kotak minimum diperlukan untuk SEMUA telur?', en: '26 eggs go into cartons of 6. Minimum cartons needed for ALL eggs?' },
        options: [{ bm: '4', en: '4' }, { bm: '5', en: '5' }, { bm: '6', en: '6' }, { bm: '2', en: '2' }],
        correctIndex: 1,
        markingScheme: [
          { step: { bm: '26 ÷ 6 = 4 baki 2 telur.', en: '26 ÷ 6 = 4 rem 2 eggs.' }, marks: 1 },
          { step: { bm: 'Baki 2 perlukan 1 kotak lagi → 5 kotak.', en: 'Leftover 2 need 1 extra carton → 5.' }, marks: 1 },
        ],
        explanation: { bm: 'Jangan tinggalkan baki 2 telur di luar! Jadi perlukan 5 kotak.', en: 'Leftover eggs still need a carton, so 5 cartons.' },
        errorType: 'operation_choice',
      },
      {
        id: 'tc-divr-3', marks: 2,
        prompt: { bm: 'Cari nombor apabila dibahagi dengan 7 memberi hasil 6 baki 3.', en: 'Find the number that divided by 7 gives 6 remainder 3.' },
        options: [{ bm: '42', en: '42' }, { bm: '45', en: '45' }, { bm: '48', en: '48' }, { bm: '39', en: '39' }],
        correctIndex: 1,
        markingScheme: [
          { step: { bm: 'Songsangkan: (6 × 7) + 3.', en: 'Reverse: (6 × 7) + 3.' }, marks: 1 },
          { step: { bm: '42 + 3 = 45.', en: '42 + 3 = 45.' }, marks: 1 },
        ],
        explanation: { bm: 'Hasil darab + baki = 42 + 3 = 45.', en: 'Quotient × divisor + remainder = 45.' },
        errorType: 'operation_choice',
      },
    ],
  },

  mul_div_multidigit: {
    skillId: 'mul_div_multidigit',
    estimatedMinutes: 14,
    learningGoal: {
      bm: 'Menguasai susunan operasi KUDABATAK serta darab & bahagi berbilang digit.',
      en: 'Master BODMAS order of operations and multi-digit × / ÷.',
    },
    iDo: {
      intro: { bm: 'Dalam UASA Tahun 4–6, operasi bergabung selalunya bernilai 2–3 markah. Ikut turutan KUDABATAK!', en: 'In Years 4–6 UASA, mixed operations are worth 2–3 marks. Follow BODMAS order!' },
      problem: { bm: 'Hitung 12 + 4 × 5.', en: 'Calculate 12 + 4 × 5.' },
      problemMath: '12 + 4 × 5 = ?',
      steps: [
        { label: { bm: 'Langkah 1: Bulatkan operasi kuat (× atau ÷)', en: 'Step 1: Circle stronger op (× or ÷)' }, math: '4 × 5 = 20', detail: { bm: 'Darab lebih kuat daripada tambah!', en: 'Multiply comes before add!' } },
        { label: { bm: 'Langkah 2: Baru buat tambah/tolak', en: 'Step 2: Now add or subtract' }, math: '12 + 20 = 32', detail: { bm: 'Tulis satu baris setiap langkah supaya kemas.', en: 'Write one clean line per step.' } },
      ],
      examTrap: { bm: 'Ramai kira terus dari kiri: 12 + 4 = 16, × 5 = 80 (SALAH!). Sentiasa × / ÷ dahulu.', en: 'Many read left-to-right: (12+4)×5=80 (WRONG!). Always do × / ÷ first.' },
      memoryCue: { bm: 'KU-DA-BA-TA-K: Kurungan → Darab/Bahagi → Tambah/Tolak.', en: 'Brackets → ×/÷ → +/−.' },
    },
    weDo: [
      {
        prompt: { bm: 'Dalam 30 − 18 ÷ 3, operasi mana dibuat DAHULU?', en: 'In 30 − 18 ÷ 3, which step goes FIRST?' },
        options: [{ bm: '30 − 18', en: '30 − 18' }, { bm: '18 ÷ 3', en: '18 ÷ 3' }],
        correctIndex: 1,
        hint: { bm: 'Bahagi lebih kuat daripada tolak.', en: 'Divide beats subtract.' },
        explanation: { bm: '18 ÷ 3 = 6 dahulu, kemudian 30 − 6 = 24.', en: '18 ÷ 3 = 6 first, then 30 − 6 = 24.' },
      },
      {
        prompt: { bm: 'Hitung (10 + 5) × 4.', en: 'Calculate (10 + 5) × 4.' },
        options: [{ bm: '30', en: '30' }, { bm: '60', en: '60' }, { bm: '50', en: '50' }],
        correctIndex: 1,
        hint: { bm: 'Selesaikan kurungan dahulu: 10 + 5 = 15.', en: 'Solve brackets first: 10 + 5 = 15.' },
        explanation: { bm: '15 × 4 = 60.', en: '15 × 4 = 60.' },
      },
    ],
    gameId: 'bahagi-sama-rata',
    examCheck: [
      {
        id: 'tc-mdm-1', marks: 1,
        prompt: { bm: 'Hitung 24 − 3 × 6.', en: 'Calculate 24 − 3 × 6.' },
        options: [{ bm: '126', en: '126' }, { bm: '6', en: '6' }, { bm: '15', en: '15' }, { bm: '18', en: '18' }],
        correctIndex: 1,
        markingScheme: [{ step: { bm: '3 × 6 = 18; 24 − 18 = 6.', en: '3 × 6 = 18; 24 − 18 = 6.' }, marks: 1 }],
        explanation: { bm: 'Darab dahulu (18), kemudian 24 − 18 = 6.', en: 'Multiply first (18), then 24 − 18 = 6.' },
        errorType: 'operation_choice',
      },
      {
        id: 'tc-mdm-2', marks: 2,
        prompt: { bm: 'Hitung 125 × 12.', en: 'Calculate 125 × 12.' },
        options: [{ bm: '1 250', en: '1,250' }, { bm: '1 500', en: '1,500' }, { bm: '1 450', en: '1,450' }, { bm: '1 600', en: '1,600' }],
        correctIndex: 1,
        markingScheme: [
          { step: { bm: '125 × 10 = 1 250 dan 125 × 2 = 250.', en: '125×10 = 1,250 and 125×2 = 250.' }, marks: 1 },
          { step: { bm: '1 250 + 250 = 1 500.', en: '1,250 + 250 = 1,500.' }, marks: 1 },
        ],
        explanation: { bm: 'Pecah 12 kepada 10 + 2 menjadikan darab sangat laju: 1 500.', en: 'Splitting 12 into 10 + 2 makes it effortless: 1,500.' },
        errorType: 'careless_calc',
      },
      {
        id: 'tc-mdm-3', marks: 3,
        prompt: { bm: 'Sebuah kedai beli 4 kotak roti (24 biji setiap kotak). Selepas jual 36 biji, baki dibungkus 6 biji setiap pek. Berapa pek?', en: 'A shop buys 4 boxes of 24 buns. After selling 36, the rest are packed into bags of 6. How many bags?' },
        options: [{ bm: '10', en: '10' }, { bm: '12', en: '12' }, { bm: '14', en: '14' }, { bm: '16', en: '16' }],
        correctIndex: 0,
        markingScheme: [
          { step: { bm: 'Jumlah = 4 × 24 = 96 biji.', en: 'Total = 4 × 24 = 96 buns.' }, marks: 1 },
          { step: { bm: 'Baki = 96 − 36 = 60 biji.', en: 'Left = 96 − 36 = 60 buns.' }, marks: 1 },
          { step: { bm: 'Bilangan pek = 60 ÷ 6 = 10 pek.', en: 'Bags = 60 ÷ 6 = 10 bags.' }, marks: 1 },
        ],
        explanation: { bm: '(4 × 24 − 36) ÷ 6 = 60 ÷ 6 = 10 pek.', en: '(4 × 24 − 36) ÷ 6 = 60 ÷ 6 = 10 bags.' },
        errorType: 'operation_choice',
      },
    ],
  },
};
