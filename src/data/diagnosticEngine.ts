import type {
  BilingualText,
  DiagnosticResult,
  DiagnosticSkillOutcome,
  ErrorType,
  QuestVisualSpec,
  SkillId,
  WorldId,
  YearLevel,
} from '../types/math';
import { shuffleMcqOptions } from '../utils/answerShuffle';

export interface DiagnosticItem {
  id: string;
  skillId: SkillId;
  difficultyBand: 1 | 2 | 3;
  years: YearLevel[];
  prerequisiteSkillId?: SkillId;
  prompt: BilingualText;
  promptMath?: string;
  visual: QuestVisualSpec;
  options: BilingualText[];
  correctIndex: number;
  optionErrorTypes: (ErrorType | null)[];
  explanation: BilingualText;
}

export interface DiagnosticAnswerEntry {
  itemId: string;
  skillId: SkillId;
  selectedIndex: number;
  correct: boolean;
  errorType: ErrorType | null;
  durationMs: number;
}

export const MAX_DIAGNOSTIC_ITEMS = 12;
export const MAX_DIAGNOSTIC_ADAPTIVE_ITEMS = 15;

export const DIAGNOSTIC_BANK: DiagnosticItem[] = [
  {
    id: 'diag-count-1',
    skillId: 'counting_100',
    difficultyBand: 1,
    years: [1],
    prompt: {
      bm: 'Berapakah bilangan titik hijau di dalam Bingkai-10 ini?',
      en: 'How many green dots are inside this Ten-Frame?',
    },
    visual: { kind: 'ten-frame', count: 7, max: 10 },
    options: [
      { bm: '6', en: '6' },
      { bm: '7', en: '7' },
      { bm: '8', en: '8' },
      { bm: '9', en: '9' },
    ],
    correctIndex: 1,
    optionErrorTypes: ['off_by_one', null, 'off_by_one', 'guessing'],
    explanation: {
      bm: 'Baris atas penuh ada 5 titik dan baris bawah ada 2 titik: 5 + 2 = 7.',
      en: 'The full top row has 5 dots and the bottom row has 2 dots: 5 + 2 = 7.',
    },
  },
  {
    id: 'diag-count-bond10',
    skillId: 'counting_100',
    difficultyBand: 1,
    years: [1],
    prompt: {
      bm: 'Ada 6 titik hijau. Berapa titik lagi diperlukan supaya Bingkai-10 ini penuh (10)?',
      en: 'There are 6 green dots. How many more dots fill this Ten-Frame to 10?',
    },
    promptMath: '6 + ? = 10',
    visual: { kind: 'ten-frame', count: 6, highlightCount: 4, max: 10 },
    options: [
      { bm: '3', en: '3' },
      { bm: '4', en: '4' },
      { bm: '5', en: '5' },
      { bm: '6', en: '6' },
    ],
    correctIndex: 1,
    optionErrorTypes: ['off_by_one', null, 'off_by_one', 'careless_calc'],
    explanation: {
      bm: 'Ada 4 petak kosong yang tinggal: 6 + 4 = 10.',
      en: 'There are 4 empty squares left: 6 + 4 = 10.',
    },
  },
  {
    id: 'diag-pv-tens-ones',
    skillId: 'place_value_tens_ones',
    difficultyBand: 1,
    years: [1, 2],
    prerequisiteSkillId: 'counting_100',
    prompt: {
      bm: 'Ada 4 batang puluh dan 7 kiub sa. Apakah nombor yang ditunjukkan?',
      en: 'There are 4 tens rods and 7 ones cubes. What number is shown?',
    },
    visual: { kind: 'base-ten', value: 47 },
    options: [
      { bm: '47', en: '47' },
      { bm: '74', en: '74' },
      { bm: '11', en: '11' },
      { bm: '57', en: '57' },
    ],
    correctIndex: 0,
    optionErrorTypes: [null, 'place_value', 'careless_calc', 'off_by_one'],
    explanation: {
      bm: '4 puluh = 40 dan 7 sa = 7, jadi jumlahnya 47.',
      en: '4 tens = 40 and 7 ones = 7, so the number is 47.',
    },
  },
  {
    id: 'diag-add-sub-20',
    skillId: 'add_sub_20',
    difficultyBand: 1,
    years: [1, 2],
    prerequisiteSkillId: 'counting_100',
    prompt: {
      bm: 'Mula pada 8 dan lompat ke hadapan 6 langkah. Apakah nombor yang dicapai?',
      en: 'Start at 8 and hop forward 6 steps. What number do you reach?',
    },
    promptMath: '8 + 6 = ?',
    visual: { kind: 'number-line', min: 0, max: 20, start: 8, jump: 6, showJump: true },
    options: [
      { bm: '13', en: '13' },
      { bm: '14', en: '14' },
      { bm: '15', en: '15' },
      { bm: '12', en: '12' },
    ],
    correctIndex: 1,
    optionErrorTypes: ['off_by_one', null, 'off_by_one', 'careless_calc'],
    explanation: {
      bm: '8 + 2 = 10, kemudian tambah baki 4: 10 + 4 = 14.',
      en: '8 + 2 = 10, then add the remaining 4: 10 + 4 = 14.',
    },
  },
  {
    id: 'diag-add-regroup',
    skillId: 'add_regrouping',
    difficultyBand: 1,
    years: [2, 3],
    prerequisiteSkillId: 'place_value_tens_ones',
    prompt: {
      bm: 'Hitung dengan mengumpul semula: 38 + 27',
      en: 'Add with regrouping: 38 + 27',
    },
    promptMath: '38 + 27 = ?',
    visual: { kind: 'base-ten', value: 38, secondValue: 27, operation: '+', showRegroup: true },
    options: [
      { bm: '55', en: '55' },
      { bm: '65', en: '65' },
      { bm: '515', en: '515' },
      { bm: '64', en: '64' },
    ],
    correctIndex: 1,
    optionErrorTypes: ['forgot_regroup', null, 'place_value', 'off_by_one'],
    explanation: {
      bm: '8 + 7 = 15 (tulis 5, bawa 1 puluh). Puluh: 3 + 2 + 1 = 6. Jawapan: 65.',
      en: '8 + 7 = 15 (write 5, carry 1 ten). Tens: 3 + 2 + 1 = 6. Answer: 65.',
    },
  },
  {
    id: 'diag-sub-borrow',
    skillId: 'sub_borrow',
    difficultyBand: 1,
    years: [2, 3],
    prerequisiteSkillId: 'place_value_tens_ones',
    prompt: {
      bm: 'Tolak dengan mengumpul semula: 52 - 18',
      en: 'Subtract with regrouping: 52 - 18',
    },
    promptMath: '52 - 18 = ?',
    visual: { kind: 'base-ten', value: 52, secondValue: 18, operation: '-', showRegroup: true },
    options: [
      { bm: '46', en: '46' },
      { bm: '44', en: '44' },
      { bm: '34', en: '34' },
      { bm: '36', en: '36' },
    ],
    correctIndex: 2,
    optionErrorTypes: ['borrow_not_reduce', 'borrow_not_reduce', null, 'careless_calc'],
    explanation: {
      bm: 'Tukar 5 puluh 2 sa menjadi 4 puluh 12 sa. 12 - 8 = 4, 4 - 1 = 3. Jawapan: 34.',
      en: 'Regroup 5 tens 2 ones as 4 tens 12 ones. 12 - 8 = 4, 4 - 1 = 3. Answer: 34.',
    },
  },
  {
    id: 'diag-mul-concept',
    skillId: 'mul_concept',
    difficultyBand: 1,
    years: [2, 3],
    prerequisiteSkillId: 'add_sub_20',
    prompt: {
      bm: 'Lihat susunan 4 baris × 5 petak. Berapakah jumlah semua petak?',
      en: 'Look at this 4 rows × 5 columns array. How many tiles are there in total?',
    },
    promptMath: '4 × 5 = ?',
    visual: { kind: 'array-groups', rows: 4, cols: 5, mode: 'multiply' },
    options: [
      { bm: '9', en: '9' },
      { bm: '15', en: '15' },
      { bm: '20', en: '20' },
      { bm: '25', en: '25' },
    ],
    correctIndex: 2,
    optionErrorTypes: ['operation_choice', 'off_by_one', null, 'off_by_one'],
    explanation: {
      bm: '4 kumpulan lima-lima: 5 + 5 + 5 + 5 = 20.',
      en: '4 groups of five: 5 + 5 + 5 + 5 = 20.',
    },
  },
  {
    id: 'diag-sifir',
    skillId: 'sifir_2_9',
    difficultyBand: 2,
    years: [2, 3, 4],
    prerequisiteSkillId: 'mul_concept',
    prompt: {
      bm: 'Berapakah hasil darab grid 7 baris × 6 lajur ini?',
      en: 'What is the product of this 7 rows × 6 columns grid?',
    },
    promptMath: '7 × 6 = ?',
    visual: { kind: 'array-groups', rows: 7, cols: 6, mode: 'multiply' },
    options: [
      { bm: '36', en: '36' },
      { bm: '42', en: '42' },
      { bm: '48', en: '48' },
      { bm: '13', en: '13' },
    ],
    correctIndex: 1,
    optionErrorTypes: ['off_by_one', null, 'off_by_one', 'operation_choice'],
    explanation: {
      bm: 'Pecahkan 7 baris kepada 5 + 2: (5 × 6) + (2 × 6) = 30 + 12 = 42.',
      en: 'Split 7 rows into 5 + 2: (5 × 6) + (2 × 6) = 30 + 12 = 42.',
    },
  },
  {
    id: 'diag-div-rem',
    skillId: 'div_remainder',
    difficultyBand: 2,
    years: [3, 4],
    prerequisiteSkillId: 'sifir_2_9',
    prompt: {
      bm: '23 biji guli diagihkan 5 setiap kumpulan. Berapakah hasil bahagi dan bakinya?',
      en: '23 marbles are put into groups of 5. What is the quotient and remainder?',
    },
    promptMath: '23 ÷ 5 = ?',
    visual: { kind: 'array-groups', rows: 4, cols: 5, mode: 'divide', remainder: 3 },
    options: [
      { bm: '4 baki 3', en: '4 remainder 3' },
      { bm: '3 baki 8', en: '3 remainder 8' },
      { bm: '5 baki 2', en: '5 remainder 2' },
      { bm: '4 baki 2', en: '4 remainder 2' },
    ],
    correctIndex: 0,
    optionErrorTypes: [null, 'careless_calc', 'off_by_one', 'off_by_one'],
    explanation: {
      bm: '4 × 5 = 20. Baki yang tinggal ialah 23 - 20 = 3.',
      en: '4 × 5 = 20. The remainder left over is 23 - 20 = 3.',
    },
  },
  {
    id: 'diag-pv-1000',
    skillId: 'place_value_1000',
    difficultyBand: 1,
    years: [2, 3],
    prerequisiteSkillId: 'place_value_tens_ones',
    prompt: {
      bm: 'Lihat blok nilai tempat untuk 345. Apakah nilai digit 4?',
      en: 'Look at the base-ten model for 345. What is the value of the digit 4?',
    },
    visual: { kind: 'base-ten', value: 345 },
    options: [
      { bm: '4', en: '4' },
      { bm: '40', en: '40' },
      { bm: '400', en: '400' },
      { bm: '34', en: '34' },
    ],
    correctIndex: 1,
    optionErrorTypes: ['place_value', null, 'place_value', 'reading_scale'],
    explanation: {
      bm: 'Digit 4 berada di rumah puluh, jadi nilainya ialah 40.',
      en: 'The digit 4 is in the tens place, so its value is 40.',
    },
  },
  {
    id: 'diag-frac-basic',
    skillId: 'fractions_basic',
    difficultyBand: 1,
    years: [1, 2, 3],
    prompt: {
      bm: 'Apakah pecahan bagi bahagian yang berlorek pada carta bulat ini?',
      en: 'What fraction of this circle is shaded?',
    },
    visual: { kind: 'fraction-visual', mode: 'pie', num: 3, den: 4 },
    options: [
      { bm: '1/4', en: '1/4' },
      { bm: '3/4', en: '3/4' },
      { bm: '4/3', en: '4/3' },
      { bm: '3/1', en: '3/1' },
    ],
    correctIndex: 1,
    optionErrorTypes: ['careless_calc', null, 'fraction_denominator', 'fraction_denominator'],
    explanation: {
      bm: 'Ada 3 bahagian berlorek daripada 4 bahagian sama besar = 3/4.',
      en: 'There are 3 shaded parts out of 4 equal parts = 3/4.',
    },
  },
  {
    id: 'diag-money',
    skillId: 'money_change',
    difficultyBand: 1,
    years: [1, 2, 3, 4],
    prerequisiteSkillId: 'sub_borrow',
    prompt: {
      bm: 'Kira jumlah wang kertas Ali di bawah. Jika Ali membeli sebuah buku berharga RM18, berapakah bakinya?',
      en: 'Count the total value of Ali’s banknotes below. If Ali buys an RM18 book, how much change is left?',
    },
    visual: { kind: 'money-clock', mode: 'money', notes: [20, 10, 5] },
    options: [
      { bm: 'RM17', en: 'RM17' },
      { bm: 'RM23', en: 'RM23' },
      { bm: 'RM35', en: 'RM35' },
      { bm: 'RM27', en: 'RM27' },
    ],
    correctIndex: 0,
    optionErrorTypes: [null, 'borrow_not_reduce', 'operation_choice', 'borrow_not_reduce'],
    explanation: {
      bm: 'Jumlah wang: RM20 + RM10 + RM5 = RM35. Baki: RM35 - RM18 = RM17.',
      en: 'Total notes: RM20 + RM10 + RM5 = RM35. Change: RM35 - RM18 = RM17.',
    },
  },
  {
    id: 'diag-clock',
    skillId: 'clock_elapsed',
    difficultyBand: 2,
    years: [2, 3, 4],
    prompt: {
      bm: 'Lihat masa mula membaca pada muka jam ini. Jika membaca selama 30 minit, pukul berapakah tamat?',
      en: 'Read the starting time on this clock face. After reading for 30 minutes, what time does it finish?',
    },
    visual: { kind: 'money-clock', mode: 'clock', hour: 3, minute: 15 },
    options: [
      { bm: '3:15', en: '3:15' },
      { bm: '3:45', en: '3:45' },
      { bm: '4:00', en: '4:00' },
      { bm: '3:35', en: '3:35' },
    ],
    correctIndex: 1,
    optionErrorTypes: ['reading_scale', null, 'careless_calc', 'off_by_one'],
    explanation: {
      bm: 'Minit 15 + 30 minit = 45 minit. Jadi waktu tamat ialah 3:45.',
      en: '15 minutes + 30 minutes = 45 minutes. So reading ends at 3:45.',
    },
  },
  {
    id: 'diag-measure',
    skillId: 'measurement_units',
    difficultyBand: 2,
    years: [3, 4, 5],
    prompt: {
      bm: 'Garis nombor menunjukkan reben 2 m disambung 3 m lagi. Nyatakan jumlah panjang dalam cm.',
      en: 'The number line shows a 2 m ribbon joined with 3 m more. Give the total length in cm.',
    },
    promptMath: '2 m + 3 m = ? cm',
    visual: { kind: 'number-line', min: 0, max: 10, start: 2, jump: 3, showJump: true },
    options: [
      { bm: '5 cm', en: '5 cm' },
      { bm: '50 cm', en: '50 cm' },
      { bm: '500 cm', en: '500 cm' },
      { bm: '5000 cm', en: '5000 cm' },
    ],
    correctIndex: 2,
    optionErrorTypes: ['unit_error', 'unit_error', null, 'unit_error'],
    explanation: {
      bm: '2 m + 3 m = 5 m. Oleh sebab 1 m = 100 cm, maka 5 m = 500 cm.',
      en: '2 m + 3 m = 5 m. Since 1 m = 100 cm, 5 m = 500 cm.',
    },
  },
  {
    id: 'diag-shapes-perim',
    skillId: 'shapes_angles_perimeter',
    difficultyBand: 2,
    years: [3, 4, 5],
    prompt: {
      bm: 'Berapakah perimeter bagi segi empat tepat 6 cm × 4 cm ini?',
      en: 'What is the perimeter of this 6 cm × 4 cm rectangle?',
    },
    promptMath: '6 + 4 + 6 + 4 = ?',
    visual: { kind: 'geometry-grid', mode: 'rect', width: 6, height: 4, highlight: 'perimeter' },
    options: [
      { bm: '10 cm', en: '10 cm' },
      { bm: '20 cm', en: '20 cm' },
      { bm: '24 cm', en: '24 cm' },
      { bm: '16 cm', en: '16 cm' },
    ],
    correctIndex: 1,
    optionErrorTypes: ['careless_calc', null, 'operation_choice', 'off_by_one'],
    explanation: {
      bm: 'Jumlah semua 4 sisi di keliling: 6 + 4 + 6 + 4 = 20 cm.',
      en: 'Sum all 4 sides around the shape: 6 + 4 + 6 + 4 = 20 cm.',
    },
  },
  {
    id: 'diag-pv-100k',
    skillId: 'place_value_100k',
    difficultyBand: 2,
    years: [4, 5],
    prerequisiteSkillId: 'place_value_1000',
    prompt: {
      bm: 'Setiap senggatan mewakili 1 000 (40 bermaksud 40 000). Bundarkan 46 000 kepada puluh ribu terdekat.',
      en: 'Each tick stands for 1,000 (40 means 40,000). Round 46,000 to the nearest ten thousand.',
    },
    visual: { kind: 'number-line', min: 40, max: 50, start: 40, jump: 6, showJump: true },
    options: [
      { bm: '40 000', en: '40,000' },
      { bm: '45 000', en: '45,000' },
      { bm: '50 000', en: '50,000' },
      { bm: '46 000', en: '46,000' },
    ],
    correctIndex: 2,
    optionErrorTypes: ['place_value', 'reading_scale', null, 'careless_calc'],
    explanation: {
      bm: '46 000 lebih hampir kepada 50 000 berbanding 40 000 (digit ribu ialah 6 ≥ 5).',
      en: '46,000 is closer to 50,000 than 40,000 (thousands digit is 6 ≥ 5).',
    },
  },
  {
    id: 'diag-mul-div-multi',
    skillId: 'mul_div_multidigit',
    difficultyBand: 2,
    years: [4, 5],
    prerequisiteSkillId: 'sifir_2_9',
    prompt: {
      bm: 'Rajah menunjukkan 8 × 6 = 48. Menggunakan fakta itu, berapakah 80 × 6?',
      en: 'The array shows 8 × 6 = 48. Using that fact, what is 80 × 6?',
    },
    promptMath: '80 × 6 = ?',
    visual: { kind: 'array-groups', rows: 8, cols: 6, mode: 'multiply' },
    options: [
      { bm: '48', en: '48' },
      { bm: '480', en: '480' },
      { bm: '4 800', en: '4,800' },
      { bm: '86', en: '86' },
    ],
    correctIndex: 1,
    optionErrorTypes: ['place_value', null, 'place_value', 'operation_choice'],
    explanation: {
      bm: '8 × 6 = 48, jadi 8 puluh × 6 = 48 puluh = 480.',
      en: '8 × 6 = 48, so 8 tens × 6 = 48 tens = 480.',
    },
  },
  {
    id: 'diag-frac-equiv',
    skillId: 'fractions_equiv_mixed',
    difficultyBand: 2,
    years: [3, 4, 5],
    prerequisiteSkillId: 'fractions_basic',
    prompt: {
      bm: 'Bar pecahan menunjukkan 2/4. Pecahan termudah manakah yang sama nilai dengannya?',
      en: 'The fraction bar shows 2/4. Which simplest fraction is equivalent to it?',
    },
    visual: { kind: 'fraction-visual', mode: 'bar', num: 2, den: 4 },
    options: [
      { bm: '1/4', en: '1/4' },
      { bm: '1/2', en: '1/2' },
      { bm: '2/2', en: '2/2' },
      { bm: '3/4', en: '3/4' },
    ],
    correctIndex: 1,
    optionErrorTypes: ['careless_calc', null, 'fraction_denominator', 'guessing'],
    explanation: {
      bm: 'Bahagikan pengangka dan penyebut dengan 2: 2/4 = 1/2.',
      en: 'Divide numerator and denominator by 2: 2/4 = 1/2.',
    },
  },
  {
    id: 'diag-decimals',
    skillId: 'decimals',
    difficultyBand: 2,
    years: [4, 5, 6],
    prerequisiteSkillId: 'fractions_equiv_mixed',
    prompt: {
      bm: 'Ada 35 petak berlorek daripada 100 petak. Tulis nilai itu dalam bentuk perpuluhan.',
      en: '35 out of 100 squares are shaded. Write this value as a decimal.',
    },
    visual: { kind: 'fraction-visual', mode: 'grid100', num: 35, den: 100 },
    options: [
      { bm: '3.5', en: '3.5' },
      { bm: '0.35', en: '0.35' },
      { bm: '0.035', en: '0.035' },
      { bm: '35.0', en: '35.0' },
    ],
    correctIndex: 1,
    optionErrorTypes: ['place_value', null, 'place_value', 'place_value'],
    explanation: {
      bm: '35 perseratus ialah 35 ÷ 100 = 0.35.',
      en: '35 hundredths is 35 ÷ 100 = 0.35.',
    },
  },
  {
    id: 'diag-frac-ops',
    skillId: 'fractions_ops',
    difficultyBand: 3,
    years: [5, 6],
    prerequisiteSkillId: 'fractions_equiv_mixed',
    prompt: {
      bm: 'Grid luas menunjukkan 1/2 × 2/3. Apakah jawapan dalam bentuk termudah?',
      en: 'The area grid shows 1/2 × 2/3. What is the answer in simplest form?',
    },
    promptMath: '1/2 × 2/3 = ?',
    visual: { kind: 'fraction-visual', mode: 'area-mul', num: 1, den: 2, num2: 2, den2: 3 },
    options: [
      { bm: '1/3', en: '1/3' },
      { bm: '3/5', en: '3/5' },
      { bm: '2/5', en: '2/5' },
      { bm: '1/2', en: '1/2' },
    ],
    correctIndex: 0,
    optionErrorTypes: [null, 'fraction_denominator', 'fraction_denominator', 'careless_calc'],
    explanation: {
      bm: '2 petak bertindih daripada 6 petak = 2/6, dipermudahkan menjadi 1/3.',
      en: '2 overlapping cells out of 6 = 2/6, which simplifies to 1/3.',
    },
  },
  {
    id: 'diag-percent',
    skillId: 'percentages_profit',
    difficultyBand: 3,
    years: [5, 6],
    prerequisiteSkillId: 'decimals',
    prompt: {
      bm: 'Grid menunjukkan diskaun 20% (20 daripada 100 petak). Berapakah nilai diskaun bagi baju RM50?',
      en: 'The grid shows a 20% discount (20 out of 100 squares). How much is the discount on an RM50 shirt?',
    },
    promptMath: '20% × RM50 = ?',
    visual: { kind: 'fraction-visual', mode: 'grid100', num: 20, den: 100 },
    options: [
      { bm: 'RM5', en: 'RM5' },
      { bm: 'RM10', en: 'RM10' },
      { bm: 'RM20', en: 'RM20' },
      { bm: 'RM40', en: 'RM40' },
    ],
    correctIndex: 1,
    optionErrorTypes: ['careless_calc', null, 'operation_choice', 'careless_calc'],
    explanation: {
      bm: '20% = 20/100 = 1/5. Jadi 1/5 daripada RM50 ialah RM10.',
      en: '20% = 20/100 = 1/5. So 1/5 of RM50 is RM10.',
    },
  },
  {
    id: 'diag-pv-10m',
    skillId: 'place_value_10m',
    difficultyBand: 3,
    years: [6],
    prerequisiteSkillId: 'place_value_100k',
    prompt: {
      bm: 'Bar pecahan menunjukkan 3/4. Berapakah nilai 3/4 juta dalam nombor bulat?',
      en: 'The fraction bar shows 3/4. What is 3/4 of a million as a whole number?',
    },
    visual: { kind: 'fraction-visual', mode: 'bar', num: 3, den: 4 },
    options: [
      { bm: '75 000', en: '75,000' },
      { bm: '250 000', en: '250,000' },
      { bm: '750 000', en: '750,000' },
      { bm: '340 000', en: '340,000' },
    ],
    correctIndex: 2,
    optionErrorTypes: ['place_value', 'careless_calc', null, 'fraction_denominator'],
    explanation: {
      bm: '1/4 juta = 250 000, maka 3/4 juta = 3 × 250 000 = 750 000.',
      en: '1/4 million = 250,000, so 3/4 million = 3 × 250,000 = 750,000.',
    },
  },
  {
    id: 'diag-coords-data',
    skillId: 'coords_ratio_data_prob',
    difficultyBand: 2,
    years: [4, 5, 6],
    prompt: {
      bm: 'Apakah julat (beza palang tertinggi dan terendah) bagi carta palang ini?',
      en: 'What is the range (highest bar minus lowest bar) of this bar chart?',
    },
    visual: {
      kind: 'data-bars',
      mode: 'bars',
      values: [
        { label: 'A', value: 4 },
        { label: 'B', value: 8 },
        { label: 'C', value: 6 },
        { label: 'D', value: 2 },
      ],
    },
    options: [
      { bm: '4', en: '4' },
      { bm: '6', en: '6' },
      { bm: '8', en: '8' },
      { bm: '5', en: '5' },
    ],
    correctIndex: 1,
    optionErrorTypes: ['careless_calc', null, 'reading_scale', 'off_by_one'],
    explanation: {
      bm: 'Nilai tertinggi ialah 8 (B) dan terendah ialah 2 (D). Julat = 8 - 2 = 6.',
      en: 'Highest value is 8 (B) and lowest is 2 (D). Range = 8 - 2 = 6.',
    },
  },
  {
    id: 'diag-kbat',
    skillId: 'word_problems_kbat',
    difficultyBand: 3,
    years: [4, 5, 6],
    prerequisiteSkillId: 'add_regrouping',
    prompt: {
      bm: 'Sebuah kedai menjual kek seperti dalam carta: Isnin (5), Selasa (9), Rabu (6). Berapakah jumlah kek yang dijual?',
      en: 'A bakery sold cakes shown on the chart: Mon (5), Tue (9), Wed (6). How many cakes were sold altogether?',
    },
    visual: {
      kind: 'data-bars',
      mode: 'bars',
      values: [
        { label: 'Isnin', value: 5 },
        { label: 'Selasa', value: 9 },
        { label: 'Rabu', value: 6 },
      ],
    },
    options: [
      { bm: '14', en: '14' },
      { bm: '15', en: '15' },
      { bm: '20', en: '20' },
      { bm: '21', en: '21' },
    ],
    correctIndex: 2,
    optionErrorTypes: ['careless_calc', 'careless_calc', null, 'off_by_one'],
    explanation: {
      bm: 'Jumlahkan ketiga-tiga palang: 5 + 9 + 6 = 20 kek.',
      en: 'Add all three bars together: 5 + 9 + 6 = 20 cakes.',
    },
  },
];

const SKILL_TO_BLUEPRINT_GAME: Record<SkillId, string> = {
  counting_100: 'kira-bintang',
  place_value_tens_ones: 'rumah-nombor',
  add_sub_20: 'lompat-katak-tambah',
  add_regrouping: 'tambah-kumpul-semula',
  sub_borrow: 'tolak-pinjam-sepuluh',
  mul_concept: 'kumpulan-sama-banyak',
  sifir_2_9: 'sifir-ladang',
  div_remainder: 'bahagi-sama-rata',
  place_value_1000: 'blok-beratus',
  fractions_basic: 'pizza-pecahan',
  money_change: 'baki-kedai-runcit',
  clock_elapsed: 'jam-sarapan',
  measurement_units: 'ukur-pensel-gergasi',
  shapes_angles_perimeter: 'pagar-kebun',
  place_value_100k: 'menara-nilai-tempat',
  mul_div_multidigit: 'sifir-ladang',
  fractions_equiv_mixed: 'bar-pecahan-setara',
  decimals: 'perpuluhan-di-kedai',
  fractions_ops: 'samakan-denominator',
  percentages_profit: 'diskaun-kedai-sukan',
  place_value_10m: 'menara-nilai-tempat',
  coords_ratio_data_prob: 'data-kelas-kita',
  word_problems_kbat: 'detektif-ayat-matematik',
};

const SKILL_TO_WORLD: Record<SkillId, WorldId> = {
  counting_100: 0,
  place_value_tens_ones: 1,
  add_sub_20: 1,
  add_regrouping: 2,
  sub_borrow: 2,
  mul_concept: 2,
  sifir_2_9: 3,
  div_remainder: 3,
  place_value_1000: 2,
  fractions_basic: 2,
  money_change: 2,
  clock_elapsed: 2,
  measurement_units: 3,
  shapes_angles_perimeter: 3,
  place_value_100k: 4,
  mul_div_multidigit: 4,
  fractions_equiv_mixed: 4,
  decimals: 4,
  fractions_ops: 5,
  percentages_profit: 5,
  place_value_10m: 6,
  coords_ratio_data_prob: 5,
  word_problems_kbat: 6,
};

export function getNextDiagnosticItem(
  targetYear: YearLevel,
  history: DiagnosticAnswerEntry[]
): DiagnosticItem | null {
  const answeredIds = new Set(history.map((h) => h.itemId));
  const wrongCount = history.filter((h) => !h.correct).length;
  const maxAllowed =
    wrongCount > 0 ? Math.min(MAX_DIAGNOSTIC_ADAPTIVE_ITEMS, MAX_DIAGNOSTIC_ITEMS + wrongCount) : MAX_DIAGNOSTIC_ITEMS;

  if (history.length >= maxAllowed) return null;

  const remaining = DIAGNOSTIC_BANK.filter((item) => !answeredIds.has(item.id));
  if (remaining.length === 0) return null;

  // Branch down immediately to the prerequisite skill of the most recent wrong answer.
  const last = history[history.length - 1];
  if (last && !last.correct) {
    const lastItem = DIAGNOSTIC_BANK.find((it) => it.id === last.itemId);
    if (lastItem?.prerequisiteSkillId) {
      const prereqCandidates = remaining.filter((it) => it.skillId === lastItem.prerequisiteSkillId);
      if (prereqCandidates.length > 0) {
        return prereqCandidates[0]!;
      }
    }
  }

  const coveredSkills = new Set(history.map((h) => h.skillId));

  // Prefer uncovered age-appropriate items first.
  const yearMatches = remaining
    .filter((it) => it.years.includes(targetYear) && !coveredSkills.has(it.skillId))
    .sort((a, b) => a.difficultyBand - b.difficultyBand);
  if (yearMatches.length > 0) return yearMatches[0]!;

  // Next, pick uncovered items closest to targetYear.
  const nearbyUncovered = remaining
    .filter((it) => !coveredSkills.has(it.skillId))
    .sort((a, b) => {
      const distA = Math.min(...a.years.map((y) => Math.abs(y - targetYear)));
      const distB = Math.min(...b.years.map((y) => Math.abs(y - targetYear)));
      if (distA !== distB) return distA - distB;
      return a.difficultyBand - b.difficultyBand;
    });
  if (nearbyUncovered.length > 0) return nearbyUncovered[0]!;

  // Fallback to any remaining item closest to targetYear.
  return remaining.sort((a, b) => {
    const distA = Math.min(...a.years.map((y) => Math.abs(y - targetYear)));
    const distB = Math.min(...b.years.map((y) => Math.abs(y - targetYear)));
    return distA - distB;
  })[0]!;
}

export function evaluateDiagnostic(
  targetYear: YearLevel,
  history: DiagnosticAnswerEntry[]
): DiagnosticResult {
  const bySkill = new Map<SkillId, { correct: number; total: number }>();

  for (const entry of history) {
    const prev = bySkill.get(entry.skillId) ?? { correct: 0, total: 0 };
    bySkill.set(entry.skillId, {
      correct: prev.correct + (entry.correct ? 1 : 0),
      total: prev.total + 1,
    });
  }

  const outcomes: DiagnosticSkillOutcome[] = Array.from(bySkill.entries()).map(
    ([skillId, stats]) => {
      const ratio = stats.total > 0 ? stats.correct / stats.total : 0;
      const status: 'red' | 'yellow' | 'green' =
        ratio >= 1 ? 'green' : ratio >= 0.5 ? 'yellow' : 'red';
      return {
        skillId,
        status,
        correct: stats.correct,
        total: stats.total,
      };
    }
  );

  // Pick safest starting world and game from red/yellow outcomes first.
  const redOutcomes = outcomes.filter((o) => o.status === 'red');
  const yellowOutcomes = outcomes.filter((o) => o.status === 'yellow');
  const focusPool = redOutcomes.length > 0 ? redOutcomes : yellowOutcomes;

  let recommendedWorld: WorldId = Math.max(0, Math.min(6, targetYear - 1)) as WorldId;
  let recommendedGameId = SKILL_TO_BLUEPRINT_GAME.counting_100;

  if (focusPool.length > 0) {
    const sorted = [...focusPool].sort(
      (a, b) => SKILL_TO_WORLD[a.skillId] - SKILL_TO_WORLD[b.skillId]
    );
    const firstFocus = sorted[0]!;
    recommendedWorld = SKILL_TO_WORLD[firstFocus.skillId];
    recommendedGameId = SKILL_TO_BLUEPRINT_GAME[firstFocus.skillId];
  } else if (outcomes.length > 0) {
    recommendedWorld = Math.max(0, Math.min(6, targetYear)) as WorldId;
    const defaultGameByYear: Record<YearLevel, string> = {
      1: 'kira-bintang',
      2: 'tambah-kumpul-semula',
      3: 'sifir-ladang',
      4: 'bentuk-di-taman',
      5: 'harta-karun-koordinat',
      6: 'boss-uasa-kertas-1',
    };
    recommendedGameId = defaultGameByYear[targetYear];
  }

  const greenCount = outcomes.filter((o) => o.status === 'green').length;
  const totalCorrect = history.filter((h) => h.correct).length;
  const totalAsked = history.length;

  const summaryBm =
    greenCount === outcomes.length && outcomes.length > 0
      ? `Hebat! Kamu sudah yakin dalam ${totalCorrect} daripada ${totalAsked} cabaran. Teruskan ke permainan seterusnya untuk menguji kepakaran baharu!`
      : `Bagus kerana mencuba kesemua ${totalAsked} soalan (${totalCorrect} tepat)! Kita sudah jumpa titik mula paling sesuai untuk bina langkah demi langkah bersama-sama.`;

  const summaryEn =
    greenCount === outcomes.length && outcomes.length > 0
      ? `Awesome effort! You nailed ${totalCorrect} out of ${totalAsked} challenges. Jump into your next game to level up even further!`
      : `Great job trying all ${totalAsked} questions (${totalCorrect} right)! We found the friendliest starting spot so you can build confidence step by step.`;

  return {
    completedAt: new Date().toISOString(),
    targetYear,
    recommendedWorld,
    recommendedGameId,
    outcomes,
    summaryBm,
    summaryEn,
  };
}

/**
 * Present a diagnostic item with options shuffled for this session.
 * optionErrorTypes move together with their option so feedback/error
 * classification stays correct after shuffling.
 */
export function shuffleDiagnosticItem(
  item: DiagnosticItem,
  seed: string,
  targetCorrectPosition?: number | null,
): DiagnosticItem {
  const paired = item.options.map((option, index) => ({
    option,
    errorType: item.optionErrorTypes[index] ?? null,
  }));
  const shuffled = shuffleMcqOptions(
    { id: item.id, options: paired, correctIndex: item.correctIndex },
    seed,
    targetCorrectPosition,
  );
  return {
    ...item,
    options: shuffled.options.map((entry) => entry.option),
    optionErrorTypes: shuffled.options.map((entry) => entry.errorType),
    correctIndex: shuffled.correctIndex,
  };
}

/** Numeric value of a diagnostic option, or null for word/fraction options. */
export function diagnosticOptionNumber(option: BilingualText): number | null {
  const raw = option.bm.replace(/RM|,/g, '').trim();
  return /^-?\d+(\.\d+)?$/.test(raw) ? Number(raw) : null;
}

/**
 * Match a learner-built numeric answer to an option index.
 * Returns -1 when the built value is not among the options (a real
 * misconception signal, recorded as a wrong attempt, never a guess).
 */
export function matchBuiltDiagnosticAnswer(item: DiagnosticItem, built: string): number {
  const value = Number(built);
  if (!built || !Number.isFinite(value)) return -1;
  return item.options.findIndex((option) => diagnosticOptionNumber(option) === value);
}
