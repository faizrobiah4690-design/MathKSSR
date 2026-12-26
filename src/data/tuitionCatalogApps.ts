import type { TuitionLessonSpec } from './tuitionCatalogCore';

export const TUITION_LESSONS_PART_B: Record<
  | 'fractions_basic'
  | 'fractions_equiv_mixed'
  | 'fractions_ops'
  | 'decimals'
  | 'percentages_profit'
  | 'money_change'
  | 'clock_elapsed'
  | 'measurement_units'
  | 'shapes_angles_perimeter'
  | 'coords_ratio_data_prob'
  | 'word_problems_kbat',
  TuitionLessonSpec
> = {
  fractions_basic: {
    skillId: 'fractions_basic',
    estimatedMinutes: 10,
    learningGoal: {
      bm: 'Mengenal pecahan bahagian sama besar serta fungsi pengangka dan penyebut.',
      en: 'Recognize fractions as equal parts using numerator and denominator.',
    },
    iDo: {
      intro: { bm: 'Nombor bawah (penyebut) kira SEMUA bahagian sama besar, bukan bahagian kosong sahaja!', en: 'The bottom number counts ALL equal parts of the whole, not just unshaded ones!' },
      problem: { bm: 'Sepotong kek dipotong 4 bahagian sama besar. 1 bahagian dimakan. Berapa pecahan yang dimakan?', en: 'A cake is cut into 4 equal slices. 1 slice is eaten. What fraction is eaten?' },
      problemMath: 'frac(1,4)',
      visual: { kind: 'fraction-visual', mode: 'pie', num: 1, den: 4 },
      steps: [
        { label: { bm: 'Langkah 1: Kira semua bahagian', en: 'Step 1: Count all equal parts' }, math: 'penyebut = 4', detail: { bm: 'Kek dipotong 4 keping sama saiz.', en: '4 equal slices make the whole cake.' } },
        { label: { bm: 'Langkah 2: Kira bahagian lorek', en: 'Step 2: Count shaded parts' }, math: 'pengangka = 1', detail: { bm: '1 keping dimakan, tulis di atas.', en: '1 slice is eaten, write on top.' } },
      ],
      examTrap: { bm: 'Bahagian mesti sama saiz! Dan jangan tulis frac(1,3) (makan / baki).', en: 'Parts must be equal size! Never write frac(1,3) (eaten / leftover).' },
      memoryCue: { bm: 'Atas = Yang ditanya · Bawah = SEMUA bahagian sama.', en: 'Top = Asked · Bottom = ALL equal parts.' },
    },
    weDo: [
      {
        prompt: { bm: 'Sebuah bar coklat ada 8 petak sama. 3 petak berlorek. Apakah pecahannya?', en: 'A chocolate bar has 8 equal parts. 3 are shaded. What fraction is shaded?' },
        options: [{ bm: 'frac(3,5)', en: 'frac(3,5)' }, { bm: 'frac(3,8)', en: 'frac(3,8)' }, { bm: 'frac(5,8)', en: 'frac(5,8)' }],
        correctIndex: 1,
        hint: { bm: 'Berapa jumlah SEMUA petak?', en: 'How many parts in ALL?' },
        explanation: { bm: '3 berlorek daripada 8 semua = frac(3,8).', en: '3 shaded out of 8 total = frac(3,8).' },
      },
      {
        prompt: { bm: 'Jika frac(1,4) dimakan, berapa pecahan yang tinggal?', en: 'If frac(1,4) is eaten, what fraction remains?' },
        options: [{ bm: 'frac(2,4)', en: 'frac(2,4)' }, { bm: 'frac(3,4)', en: 'frac(3,4)' }, { bm: 'frac(1,3)', en: 'frac(1,3)' }],
        correctIndex: 1,
        hint: { bm: '4 − 1 = 3 keping tinggal.', en: '4 − 1 = 3 slices left.' },
        explanation: { bm: 'frac(4,4) − frac(1,4) = frac(3,4).', en: 'frac(4,4) − frac(1,4) = frac(3,4).' },
      },
    ],
    gameId: 'pizza-pecahan',
    examCheck: [
      {
        id: 'tc-fb-1', marks: 1,
        prompt: { bm: 'Dalam pecahan frac(5,8), apakah nilai penyebut?', en: 'In frac(5,8), what is the denominator?' },
        options: [{ bm: '3', en: '3' }, { bm: '5', en: '5' }, { bm: '8', en: '8' }, { bm: '13', en: '13' }],
        correctIndex: 2,
        markingScheme: [{ step: { bm: 'Nombor bawah ialah penyebut = 8.', en: 'Bottom number = 8.' }, marks: 1 }],
        explanation: { bm: 'Pengangka ialah 5 (atas), penyebut ialah 8 (bawah).', en: 'Numerator is 5 (top), denominator is 8 (bottom).' },
        errorType: 'fraction_denominator',
      },
      {
        id: 'tc-fb-2', marks: 2,
        prompt: { bm: 'Satu piza dipotong 6 keping. Aina makan 2 keping. Nyatakan pecahan yang BELUM dimakan.', en: 'A pizza has 6 slices. Aina eats 2. What fraction is NOT eaten?' },
        options: [{ bm: 'frac(2,6)', en: 'frac(2,6)' }, { bm: 'frac(4,6)', en: 'frac(4,6)' }, { bm: 'frac(2,4)', en: 'frac(2,4)' }, { bm: 'frac(4,2)', en: 'frac(4,2)' }],
        correctIndex: 1,
        markingScheme: [
          { step: { bm: 'Baki keping = 6 − 2 = 4.', en: 'Remaining slices = 6 − 2 = 4.' }, marks: 1 },
          { step: { bm: 'Pecahan baki = frac(4,6).', en: 'Fraction remaining = frac(4,6).' }, marks: 1 },
        ],
        explanation: { bm: '4 daripada 6 keping masih tinggal = frac(4,6).', en: '4 out of 6 slices remain = frac(4,6).' },
        errorType: 'fraction_denominator',
      },
      {
        id: 'tc-fb-3', marks: 2,
        prompt: { bm: 'Antara berikut, pecahan manakah sama besar dengan satu separuh (frac(1,2))?', en: 'Which fraction is equal to one half (frac(1,2))?' },
        options: [{ bm: 'frac(1,3)', en: 'frac(1,3)' }, { bm: 'frac(2,4)', en: 'frac(2,4)' }, { bm: 'frac(2,5)', en: 'frac(2,5)' }, { bm: 'frac(3,4)', en: 'frac(3,4)' }],
        correctIndex: 1,
        markingScheme: [
          { step: { bm: 'Darab atas & bawah dengan 2: frac(1×2,2×2).', en: 'Multiply top & bottom by 2.' }, marks: 1 },
          { step: { bm: 'Jawapan = frac(2,4).', en: 'Answer = frac(2,4).' }, marks: 1 },
        ],
        explanation: { bm: '2 ialah separuh daripada 4, jadi frac(2,4) = frac(1,2).', en: '2 is half of 4, so frac(2,4) = frac(1,2).' },
        errorType: 'fraction_denominator',
      },
    ],
  },

  fractions_equiv_mixed: {
    skillId: 'fractions_equiv_mixed',
    estimatedMinutes: 12,
    learningGoal: {
      bm: 'Mencari pecahan setara, mempermudah dan menukar nombor bercampur ↔ pecahan tak wajar.',
      en: 'Find equivalent fractions, simplify, and convert mixed numbers ↔ improper fractions.',
    },
    iDo: {
      intro: { bm: 'Peraturan emas pecahan setara: apa kamu buat di bawah, WAJIB buat sama di atas!', en: 'Golden rule: whatever you multiply/divide on the bottom, do the EXACT same on top!' },
      problem: { bm: 'Tukar nombor bercampur mixed(2,1,3) kepada pecahan tak wajar.', en: 'Convert mixed(2,1,3) into an improper fraction.' },
      problemMath: 'mixed(2,1,3) = ?',
      visual: { kind: 'fraction-visual', mode: 'bar', num: 7, den: 3 },
      steps: [
        { label: { bm: 'Langkah 1: Darab bulat dengan penyebut', en: 'Step 1: Whole × bottom' }, math: '2 × 3 = 6', detail: { bm: '2 biji penuh ada 6 pertiga.', en: '2 wholes equal 6 thirds.' } },
        { label: { bm: 'Langkah 2: Tambah pengangka atas', en: 'Step 2: Add top number' }, math: '6 + 1 = 7', detail: { bm: 'Tambah baki 1 pertiga → frac(7,3).', en: 'Add 1 more third → frac(7,3).' } },
      ],
      examTrap: { bm: 'Penyebut TIDAK berubah! Jangan tukar 3 jadi nombor lain bila menukar pecahan tak wajar.', en: 'Keep the bottom number unchanged when converting to improper!' },
      memoryCue: { bm: 'Tukar tak wajar: Bawah × Bulat + Atas!', en: 'Improper trick: Bottom × Whole + Top!' },
    },
    weDo: [
      {
        prompt: { bm: 'Lengkapkan pecahan setara: frac(2,3) = frac(?,9).', en: 'Complete the equivalent fraction: frac(2,3) = frac(?,9).' },
        options: [{ bm: '4', en: '4' }, { bm: '6', en: '6' }, { bm: '8', en: '8' }],
        correctIndex: 1,
        hint: { bm: '3 × 3 = 9, maka atas juga darab 3.', en: '3 × 3 = 9, so multiply top by 3 too.' },
        explanation: { bm: '2 × 3 = 6, jadi frac(6,9).', en: '2 × 3 = 6, so frac(6,9).' },
      },
      {
        prompt: { bm: 'Tukar frac(9,4) kepada nombor bercampur.', en: 'Convert frac(9,4) to a mixed number.' },
        options: [{ bm: 'mixed(2,1,4)', en: 'mixed(2,1,4)' }, { bm: 'mixed(1,5,4)', en: 'mixed(1,5,4)' }, { bm: 'mixed(2,3,4)', en: 'mixed(2,3,4)' }],
        correctIndex: 0,
        hint: { bm: 'Bahagi 9 ÷ 4 = 2 baki 1.', en: '9 ÷ 4 = 2 remainder 1.' },
        explanation: { bm: '2 penuh dan baki 1 perempat = mixed(2,1,4).', en: '2 wholes and 1 quarter left = mixed(2,1,4).' },
      },
    ],
    gameId: 'bar-pecahan-setara',
    examCheck: [
      {
        id: 'tc-fem-1', marks: 1,
        prompt: { bm: 'Permudahkan frac(6,10) kepada bentuk termudah.', en: 'Simplify frac(6,10) to simplest form.' },
        options: [{ bm: 'frac(3,5)', en: 'frac(3,5)' }, { bm: 'frac(2,5)', en: 'frac(2,5)' }, { bm: 'frac(3,10)', en: 'frac(3,10)' }, { bm: 'frac(1,2)', en: 'frac(1,2)' }],
        correctIndex: 0,
        markingScheme: [{ step: { bm: 'Bahagi atas & bawah dengan 2: frac(3,5).', en: 'Divide top & bottom by 2: frac(3,5).' }, marks: 1 }],
        explanation: { bm: '6÷2=3 dan 10÷2=5 → frac(3,5).', en: '6÷2=3 and 10÷2=5 → frac(3,5).' },
        errorType: 'fraction_denominator',
      },
      {
        id: 'tc-fem-2', marks: 2,
        prompt: { bm: 'Tukar mixed(3,2,5) kepada pecahan tak wajar.', en: 'Convert mixed(3,2,5) to an improper fraction.' },
        options: [{ bm: 'frac(11,5)', en: 'frac(11,5)' }, { bm: 'frac(15,5)', en: 'frac(15,5)' }, { bm: 'frac(17,5)', en: 'frac(17,5)' }, { bm: 'frac(10,5)', en: 'frac(10,5)' }],
        correctIndex: 2,
        markingScheme: [
          { step: { bm: '5 × 3 + 2 = 17.', en: '5 × 3 + 2 = 17.' }, marks: 1 },
          { step: { bm: 'Tulis frac(17,5).', en: 'Write frac(17,5).' }, marks: 1 },
        ],
        explanation: { bm: '(3 × 5 + 2) per 5 = frac(17,5).', en: '(3 × 5 + 2) over 5 = frac(17,5).' },
        errorType: 'fraction_denominator',
      },
      {
        id: 'tc-fem-3', marks: 2,
        prompt: { bm: 'Apakah pecahan termudah bagi 4 daripada 12 buah buku?', en: 'Simplest fraction for 4 out of 12 books?' },
        options: [{ bm: 'frac(1,4)', en: 'frac(1,4)' }, { bm: 'frac(1,3)', en: 'frac(1,3)' }, { bm: 'frac(2,3)', en: 'frac(2,3)' }, { bm: 'frac(1,2)', en: 'frac(1,2)' }],
        correctIndex: 1,
        markingScheme: [
          { step: { bm: 'Bentuk asal frac(4,12).', en: 'Initial fraction frac(4,12).' }, marks: 1 },
          { step: { bm: 'Bahagi dengan 4 → frac(1,3).', en: 'Divide by 4 → frac(1,3).' }, marks: 1 },
        ],
        explanation: { bm: '4÷4=1, 12÷4=3 → frac(1,3).', en: '4÷4=1, 12÷4=3 → frac(1,3).' },
        errorType: 'fraction_denominator',
      },
    ],
  },

  fractions_ops: {
    skillId: 'fractions_ops',
    estimatedMinutes: 14,
    learningGoal: {
      bm: 'Menyelesaikan tambah, tolak & darab pecahan dengan menyamakan penyebut dahulu.',
      en: 'Solve fraction +, −, and × by matching denominators before adding or subtracting.',
    },
    iDo: {
      intro: { bm: 'Inilah perangkap #1 UASA: JANGAN tambah penyebut dengan penyebut!', en: 'UASA trap #1: NEVER add bottom numbers together!' },
      problem: { bm: 'Hitung frac(1,2) + frac(1,4).', en: 'Calculate frac(1,2) + frac(1,4).' },
      problemMath: 'frac(1,2) + frac(1,4) = ?',
      visual: { kind: 'fraction-visual', mode: 'bar', num: 1, den: 2, num2: 1, den2: 4 },
      steps: [
        { label: { bm: 'Langkah 1: Samakan penyebut', en: 'Step 1: Match denominators' }, math: 'frac(1,2) = frac(2,4)', detail: { bm: 'Darab atas & bawah frac(1,2) dengan 2.', en: 'Multiply top & bottom of frac(1,2) by 2.' } },
        { label: { bm: 'Langkah 2: Tambah pengangka SAHAJA', en: 'Step 2: Add tops ONLY' }, math: 'frac(2,4) + frac(1,4) = frac(3,4)', detail: { bm: 'Penyebut kekal 4!', en: 'Keep the bottom as 4!' } },
      ],
      examTrap: { bm: 'Jangan tulis frac(2,6)! Samakan penyebut dahulu sebelum + atau −.', en: 'Never write frac(2,6)! Match denominators before adding or subtracting.' },
      memoryCue: { bm: 'Tambah/Tolak: Samakan bawah → Kira atas sahaja.', en: 'Add/Sub: Match bottom → Compute top only.' },
    },
    weDo: [
      {
        prompt: { bm: 'Untuk frac(2,3) − frac(1,6), apakah penyebut sepunya paling kecil?', en: 'For frac(2,3) − frac(1,6), what is the smallest common denominator?' },
        options: [{ bm: '3', en: '3' }, { bm: '6', en: '6' }, { bm: '9', en: '9' }],
        correctIndex: 1,
        hint: { bm: '3 × 2 = 6!', en: '3 × 2 = 6!' },
        explanation: { bm: 'Tukar frac(2,3) menjadi frac(4,6).', en: 'Turn frac(2,3) into frac(4,6).' },
      },
      {
        prompt: { bm: 'Selesaikan frac(4,6) − frac(1,6) dalam bentuk termudah.', en: 'Solve frac(4,6) − frac(1,6) in simplest form.' },
        options: [{ bm: 'frac(3,0)', en: 'frac(3,0)' }, { bm: 'frac(1,2)', en: 'frac(1,2)' }, { bm: 'frac(2,3)', en: 'frac(2,3)' }],
        correctIndex: 1,
        hint: { bm: 'frac(3,6) boleh dibahagi dengan 3.', en: 'Simplify frac(3,6) by dividing by 3.' },
        explanation: { bm: 'frac(3,6) = frac(1,2).', en: 'frac(3,6) = frac(1,2).' },
      },
    ],
    gameId: 'samakan-denominator',
    examCheck: [
      {
        id: 'tc-fops-1', marks: 1,
        prompt: { bm: 'Hitung frac(3,4) − frac(1,8).', en: 'Calculate frac(3,4) − frac(1,8).' },
        options: [{ bm: 'frac(2,4)', en: 'frac(2,4)' }, { bm: 'frac(5,8)', en: 'frac(5,8)' }, { bm: 'frac(2,8)', en: 'frac(2,8)' }, { bm: 'frac(7,8)', en: 'frac(7,8)' }],
        correctIndex: 1,
        markingScheme: [{ step: { bm: 'frac(6,8) − frac(1,8) = frac(5,8).', en: 'frac(6,8) − frac(1,8) = frac(5,8).' }, marks: 1 }],
        explanation: { bm: 'Tukar frac(3,4) = frac(6,8), kemudian tolak 1 = frac(5,8).', en: 'Turn frac(3,4) into frac(6,8), subtract 1 = frac(5,8).' },
        errorType: 'fraction_denominator',
      },
      {
        id: 'tc-fops-2', marks: 2,
        prompt: { bm: 'Cari frac(2,5) daripada 35 biji guli.', en: 'Find frac(2,5) of 35 marbles.' },
        options: [{ bm: '7', en: '7' }, { bm: '14', en: '14' }, { bm: '21', en: '21' }, { bm: '10', en: '10' }],
        correctIndex: 1,
        markingScheme: [
          { step: { bm: '35 ÷ 5 = 7 (1 bahagian).', en: '35 ÷ 5 = 7 (1 part).' }, marks: 1 },
          { step: { bm: '7 × 2 = 14 biji.', en: '7 × 2 = 14 marbles.' }, marks: 1 },
        ],
        explanation: { bm: '"Daripada" bermaksud darab: frac(2,5) × 35 = 14.', en: '"Of" means multiply: frac(2,5) × 35 = 14.' },
        errorType: 'operation_choice',
      },
      {
        id: 'tc-fops-3', marks: 3,
        prompt: { bm: 'Siti ada frac(3,4) kg tepung. Dia guna frac(1,2) kg buat kuih, lalu beli lagi frac(1,4) kg. Berapa kg tepung sekarang?', en: 'Siti has frac(3,4) kg flour. She uses frac(1,2) kg and buys frac(1,4) kg more. How much now?' },
        options: [{ bm: 'frac(1,2) kg', en: 'frac(1,2) kg' }, { bm: 'frac(3,4) kg', en: 'frac(3,4) kg' }, { bm: '1 kg', en: '1 kg' }, { bm: 'frac(1,4) kg', en: 'frac(1,4) kg' }],
        correctIndex: 0,
        markingScheme: [
          { step: { bm: 'Tukar frac(1,2) = frac(2,4).', en: 'Convert frac(1,2) = frac(2,4).' }, marks: 1 },
          { step: { bm: 'frac(3,4) − frac(2,4) = frac(1,4).', en: 'frac(3,4) − frac(2,4) = frac(1,4).' }, marks: 1 },
          { step: { bm: 'frac(1,4) + frac(1,4) = frac(2,4) = frac(1,2) kg.', en: 'frac(1,4) + frac(1,4) = frac(2,4) = frac(1,2) kg.' }, marks: 1 },
        ],
        explanation: { bm: 'Sentiasa permudahkan jawapan akhir pecahan ke frac(1,2) kg untuk markah penuh.', en: 'Always simplify final answer to frac(1,2) kg for full marks.' },
        errorType: 'fraction_denominator',
      },
    ],
  },

  decimals: {
    skillId: 'decimals',
    estimatedMinutes: 12,
    learningGoal: {
      bm: 'Jajarkan titik perpuluhan dengan lurus serta kuasa darab/bahagi 10, 100, 1000.',
      en: 'Line up decimal points vertically and shift dots for ×/÷ 10, 100, 1000.',
    },
    iDo: {
      intro: { bm: 'Trik kedai runcit: bayangkan perpuluhan macam harga RM3.50!', en: 'Grocery trick: picture decimals just like RM3.50 price tags!' },
      problem: { bm: 'Hitung 4.5 + 1.75.', en: 'Calculate 4.5 + 1.75.' },
      problemMath: '4.50 + 1.75 = ?',
      steps: [
        { label: { bm: 'Langkah 1: Tambah sifar pengisi', en: 'Step 1: Pad trailing zero' }, math: '4.5 → 4.50', detail: { bm: 'Pastikan titik perpuluhan tegak sebaris.', en: 'Line the decimal dots straight up.' } },
        { label: { bm: 'Langkah 2: Tambah macam biasa', en: 'Step 2: Add normally' }, math: '4.50 + 1.75 = 6.25', detail: { bm: 'Turunkan titik tepat di tempatnya.', en: 'Drop the decimal dot straight down.' } },
      ],
      examTrap: { bm: 'Jangan tulis 1.75 + 4.5 = 1.80 + 4.5! Jajar TITIK, bukan hujung kanan.', en: 'Align the DOT, never the right edge!' },
      memoryCue: { bm: 'Titik Tegak! Tambah Sifar supaya sama panjang.', en: 'Dots in a Line! Pad Zeros to match length.' },
    },
    weDo: [
      {
        prompt: { bm: 'Hitung 3.2 × 10.', en: 'Calculate 3.2 × 10.' },
        options: [{ bm: '0.32', en: '0.32' }, { bm: '32', en: '32' }, { bm: '3.20', en: '3.20' }],
        correctIndex: 1,
        hint: { bm: 'Darab 10 gerakkan titik 1 langkah ke KANAN.', en: '×10 shifts the dot 1 step RIGHT.' },
        explanation: { bm: '3.2 × 10 = 32.', en: '3.2 × 10 = 32.' },
      },
      {
        prompt: { bm: 'Hitung 5.6 − 2.35.', en: 'Calculate 5.6 − 2.35.' },
        options: [{ bm: '3.25', en: '3.25' }, { bm: '3.35', en: '3.35' }, { bm: '2.25', en: '2.25' }],
        correctIndex: 0,
        hint: { bm: 'Tukar 5.6 jadi 5.60 dahulu.', en: 'Rewrite 5.6 as 5.60 first.' },
        explanation: { bm: '5.60 − 2.35 = 3.25.', en: '5.60 − 2.35 = 3.25.' },
      },
    ],
    gameId: 'perpuluhan-di-kedai',
    examCheck: [
      {
        id: 'tc-dec-1', marks: 1,
        prompt: { bm: 'Hitung 2.4 + 0.85.', en: 'Calculate 2.4 + 0.85.' },
        options: [{ bm: '1.09', en: '1.09' }, { bm: '3.25', en: '3.25' }, { bm: '2.89', en: '2.89' }, { bm: '3.15', en: '3.15' }],
        correctIndex: 1,
        markingScheme: [{ step: { bm: '2.40 + 0.85 = 3.25.', en: '2.40 + 0.85 = 3.25.' }, marks: 1 }],
        explanation: { bm: 'Pad sifar: 2.40 + 0.85 = 3.25.', en: 'Pad zero: 2.40 + 0.85 = 3.25.' },
        errorType: 'place_value',
      },
      {
        id: 'tc-dec-2', marks: 2,
        prompt: { bm: 'Hitung 6.48 ÷ 100.', en: 'Calculate 6.48 ÷ 100.' },
        options: [{ bm: '648', en: '648' }, { bm: '0.648', en: '0.648' }, { bm: '0.0648', en: '0.0648' }, { bm: '64.8', en: '64.8' }],
        correctIndex: 2,
        markingScheme: [
          { step: { bm: 'Bahagi 100: gerak titik 2 langkah ke kiri.', en: '÷100 shifts dot 2 steps left.' }, marks: 1 },
          { step: { bm: 'Jawapan = 0.0648.', en: 'Answer = 0.0648.' }, marks: 1 },
        ],
        explanation: { bm: 'Isi 0 pada ruang kosong: 0.0648.', en: 'Fill empty space with 0: 0.0648.' },
        errorType: 'place_value',
      },
      {
        id: 'tc-dec-3', marks: 2,
        prompt: { bm: 'Seutas reben 7.5 m dipotong kepada 5 bahagian sama panjang. Berapa m setiap bahagian?', en: 'A 7.5 m ribbon is cut into 5 equal pieces. Length of each piece?' },
        options: [{ bm: '1.2 m', en: '1.2 m' }, { bm: '1.5 m', en: '1.5 m' }, { bm: '2.5 m', en: '2.5 m' }, { bm: '0.15 m', en: '0.15 m' }],
        correctIndex: 1,
        markingScheme: [
          { step: { bm: '7.5 ÷ 5.', en: '7.5 ÷ 5.' }, marks: 1 },
          { step: { bm: 'Jawapan = 1.5 m.', en: 'Answer = 1.5 m.' }, marks: 1 },
        ],
        explanation: { bm: '75 ÷ 5 = 15 → letak titik = 1.5 m.', en: '75 ÷ 5 = 15 → place dot = 1.5 m.' },
        errorType: 'place_value',
      },
    ],
  },

  percentages_profit: {
    skillId: 'percentages_profit',
    estimatedMinutes: 14,
    learningGoal: {
      bm: 'Mengira peratus daripada nilai, diskaun harga & untung/rugi dengan yakin.',
      en: 'Calculate percentage of a quantity, sale discounts, and profit/loss.',
    },
    iDo: {
      intro: { bm: 'Trik 10% Cikgu Kira: cuma tutup 1 sifar (atau gerak titik 1 langkah kiri). Mudah sangat!', en: 'Cikgu Kira’s 10% hack: just move the dot 1 step left. Super easy!' },
      problem: { bm: 'Harga kasut RM80. Diskaun 20%. Berapakah harga selepas diskaun?', en: 'Shoes cost RM80 with 20% discount. What is the new price?' },
      problemMath: 'RM80 − 20%',
      visual: { kind: 'fraction-visual', mode: 'grid100', num: 20, den: 100 },
      steps: [
        { label: { bm: 'Langkah 1: Cari 10% dahulu', en: 'Step 1: Find 10% first' }, math: '10% × RM80 = RM8', detail: { bm: 'Tutup 1 sifar pada RM80.', en: 'Drop 1 zero from RM80.' } },
        { label: { bm: 'Langkah 2: Darab 2 untuk 20%', en: 'Step 2: Double it for 20%' }, math: '20% = RM16', detail: { bm: 'Ini ialah POTONGAN harga, bukan harga akhir!', en: 'This is the discount saved, not final price!' } },
        { label: { bm: 'Langkah 3: Tolak dari harga asal', en: 'Step 3: Subtract from original' }, math: 'RM80 − RM16 = RM64', detail: { bm: 'Harga selepas diskaun = RM64.', en: 'Final sale price = RM64.' } },
      ],
      examTrap: { bm: 'Berhenti di RM16 hanya dapat 1 markah! Baca sama ada soalan tanya "jumlah diskaun" atau "harga selepas diskaun".', en: 'Stopping at RM16 earns only partial credit! Check if it asks for the discount OR final price.' },
      memoryCue: { bm: 'Diskaun = Tolak · Untung = Jual − Beli.', en: 'Discount = Subtract · Profit = Sell − Cost.' },
    },
    weDo: [
      {
        prompt: { bm: 'Apakah nilai 10% daripada RM120?', en: 'What is 10% of RM120?' },
        options: [{ bm: 'RM1.20', en: 'RM1.20' }, { bm: 'RM12', en: 'RM12' }, { bm: 'RM20', en: 'RM20' }],
        correctIndex: 1,
        hint: { bm: 'Bahagi RM120 dengan 10.', en: 'Divide RM120 by 10.' },
        explanation: { bm: '10% × RM120 = RM12.', en: '10% × RM120 = RM12.' },
      },
      {
        prompt: { bm: 'Kos barang RM50, dijual RM65. Adakah untung atau rugi, dan berapa?', en: 'Cost is RM50, sold for RM65. Profit or loss, and how much?' },
        options: [{ bm: 'Untung RM15', en: 'Profit RM15' }, { bm: 'Rugi RM15', en: 'Loss RM15' }, { bm: 'Untung RM115', en: 'Profit RM115' }],
        correctIndex: 0,
        hint: { bm: 'Harga jual > harga kos = untung.', en: 'Selling > cost = profit.' },
        explanation: { bm: 'RM65 − RM50 = RM15 untung.', en: 'RM65 − RM50 = RM15 profit.' },
      },
    ],
    gameId: 'diskaun-kedai-sukan',
    examCheck: [
      {
        id: 'tc-pct-1', marks: 1,
        prompt: { bm: 'Tukar frac(3,5) kepada peratus.', en: 'Convert frac(3,5) to a percentage.' },
        options: [{ bm: '35%', en: '35%' }, { bm: '50%', en: '50%' }, { bm: '60%', en: '60%' }, { bm: '75%', en: '75%' }],
        correctIndex: 2,
        markingScheme: [{ step: { bm: 'frac(3,5) × 100% = 60%.', en: 'frac(3,5) × 100% = 60%.' }, marks: 1 }],
        explanation: { bm: '100 ÷ 5 = 20; 20 × 3 = 60%.', en: '100 ÷ 5 = 20; 20 × 3 = 60%.' },
        errorType: 'unit_error',
      },
      {
        id: 'tc-pct-2', marks: 2,
        prompt: { bm: 'Sebuah beg berharga RM60 diberi diskaun 15%. Kira nilai diskaun.', en: 'A RM60 bag has a 15% discount. Find the discount amount.' },
        options: [{ bm: 'RM6', en: 'RM6' }, { bm: 'RM9', en: 'RM9' }, { bm: 'RM15', en: 'RM15' }, { bm: 'RM51', en: 'RM51' }],
        correctIndex: 1,
        markingScheme: [
          { step: { bm: '10% = RM6 dan 5% = RM3.', en: '10% = RM6 and 5% = RM3.' }, marks: 1 },
          { step: { bm: 'Diskaun = RM6 + RM3 = RM9.', en: 'Discount = RM6 + RM3 = RM9.' }, marks: 1 },
        ],
        explanation: { bm: '15% × RM60 = RM9.', en: '15% × RM60 = RM9.' },
        errorType: 'unit_error',
      },
      {
        id: 'tc-pct-3', marks: 3,
        prompt: { bm: 'Harga asal baju RM100. Selepas diskaun 25%, Farah bayar dengan sekeping RM100. Berapa bakinya?', en: 'Shirt costs RM100 with 25% discount. Farah pays RM100. What is her change?' },
        options: [{ bm: 'RM75', en: 'RM75' }, { bm: 'RM25', en: 'RM25' }, { bm: 'RM20', en: 'RM20' }, { bm: 'RM15', en: 'RM15' }],
        correctIndex: 1,
        markingScheme: [
          { step: { bm: 'Diskaun = 25% × RM100 = RM25.', en: 'Discount = RM25.' }, marks: 1 },
          { step: { bm: 'Harga bayar = RM75.', en: 'Sale price = RM75.' }, marks: 1 },
          { step: { bm: 'Baki = RM100 − RM75 = RM25.', en: 'Change = RM25.' }, marks: 1 },
        ],
        explanation: { bm: 'Baki daripada RM100 bersamaan nilai potongan RM25.', en: 'Change from RM100 equals the RM25 discount.' },
        errorType: 'operation_choice',
      },
    ],
  },

  money_change: {
    skillId: 'money_change',
    estimatedMinutes: 10,
    learningGoal: {
      bm: 'Mengira jumlah pembelian RM & sen serta memberi baki dengan tepat.',
      en: 'Add RM & sen prices and count back exact change.',
    },
    iDo: {
      intro: { bm: 'Juruwang kedai pun guna teknik "kira naik" untuk beri baki tanpa tersilap!', en: 'Real cashiers use the "count up" trick to return exact change fast!' },
      problem: { bm: 'Buku berharga RM6.40. Bayar RM10. Berapa baki?', en: 'A book costs RM6.40. Paid RM10. What is the change?' },
      problemMath: 'RM10.00 − RM6.40',
      visual: { kind: 'money-clock', mode: 'money', notes: [10] },
      steps: [
        { label: { bm: 'Langkah 1: Genapkan sen ke RM7', en: 'Step 1: Count up sen to RM7' }, math: '+60 sen', detail: { bm: 'RM6.40 + RM0.60 = RM7.00.', en: 'RM6.40 + RM0.60 = RM7.00.' } },
        { label: { bm: 'Langkah 2: Genapkan ke RM10', en: 'Step 2: Count up to RM10' }, math: '+RM3.00', detail: { bm: 'RM7.00 + RM3.00 = RM10.00.', en: 'RM7.00 + RM3.00 = RM10.00.' } },
        { label: { bm: 'Langkah 3: Gabung baki', en: 'Step 3: Combine change' }, math: 'RM3.60', detail: { bm: 'Baki ialah RM3.60.', en: 'Change is RM3.60.' } },
      ],
      examTrap: { bm: 'Ingat 100 sen = RM1.00! Jangan tulis RM4.40 (kesilapan tolak pinjam sen).', en: 'Remember 100 sen = RM1.00! Avoid RM4.40 (common borrowing error).' },
      memoryCue: { bm: 'Kira naik dari harga → wang dibayar!', en: 'Count up from price → cash paid!' },
    },
    weDo: [
      {
        prompt: { bm: 'RM3.50 + RM2.80 = ?', en: 'RM3.50 + RM2.80 = ?' },
        options: [{ bm: 'RM5.30', en: 'RM5.30' }, { bm: 'RM6.30', en: 'RM6.30' }, { bm: 'RM5.13', en: 'RM5.13' }],
        correctIndex: 1,
        hint: { bm: '50 sen + 80 sen = 130 sen = RM1.30.', en: '50 sen + 80 sen = RM1.30.' },
        explanation: { bm: 'RM5 + RM1.30 = RM6.30.', en: 'RM5 + RM1.30 = RM6.30.' },
      },
      {
        prompt: { bm: 'Harga air RM2.20, bayar RM5.00. Berapa bakinya?', en: 'Drink costs RM2.20, paid RM5.00. Change?' },
        options: [{ bm: 'RM2.80', en: 'RM2.80' }, { bm: 'RM3.80', en: 'RM3.80' }, { bm: 'RM3.20', en: 'RM3.20' }],
        correctIndex: 0,
        hint: { bm: 'RM2.20 + RM0.80 = RM3.00, tambah RM2 lagi.', en: 'RM2.20 + RM0.80 = RM3.00, plus RM2.' },
        explanation: { bm: 'Baki = RM2.80.', en: 'Change = RM2.80.' },
      },
    ],
    gameId: 'baki-kedai-runcit',
    examCheck: [
      {
        id: 'tc-mon-1', marks: 1,
        prompt: { bm: 'Jumlahkan RM12.60 + RM7.40.', en: 'Sum RM12.60 + RM7.40.' },
        options: [{ bm: 'RM19.00', en: 'RM19.00' }, { bm: 'RM20.00', en: 'RM20.00' }, { bm: 'RM20.10', en: 'RM20.10' }, { bm: 'RM19.90', en: 'RM19.90' }],
        correctIndex: 1,
        markingScheme: [{ step: { bm: '60 sen + 40 sen = RM1; RM12+RM7+RM1 = RM20.00.', en: 'Total = RM20.00.' }, marks: 1 }],
        explanation: { bm: 'RM12.60 + RM7.40 = RM20.00.', en: 'RM12.60 + RM7.40 = RM20.00.' },
        errorType: 'place_value',
      },
      {
        id: 'tc-mon-2', marks: 2,
        prompt: { bm: 'Ali beli 3 buah pensel berharga RM1.50 setiap satu. Dia bayar RM10. Berapa bakinya?', en: 'Ali buys 3 pencils at RM1.50 each and pays RM10. What is his change?' },
        options: [{ bm: 'RM4.50', en: 'RM4.50' }, { bm: 'RM5.50', en: 'RM5.50' }, { bm: 'RM6.50', en: 'RM6.50' }, { bm: 'RM8.50', en: 'RM8.50' }],
        correctIndex: 1,
        markingScheme: [
          { step: { bm: 'Jumlah = 3 × RM1.50 = RM4.50.', en: 'Total = RM4.50.' }, marks: 1 },
          { step: { bm: 'Baki = RM10 − RM4.50 = RM5.50.', en: 'Change = RM5.50.' }, marks: 1 },
        ],
        explanation: { bm: '3 × RM1.50 = RM4.50, jadi baki RM5.50.', en: '3 × RM1.50 = RM4.50, change RM5.50.' },
        errorType: 'operation_choice',
      },
      {
        id: 'tc-mon-3', marks: 2,
        prompt: { bm: 'Tulis jumlah 2 keping RM5 + 3 keping RM1 + 4 keping 50 sen.', en: 'Total of two RM5 + three RM1 + four 50 sen coins?' },
        options: [{ bm: 'RM15.00', en: 'RM15.00' }, { bm: 'RM14.00', en: 'RM14.00' }, { bm: 'RM13.50', en: 'RM13.50' }, { bm: 'RM16.00', en: 'RM16.00' }],
        correctIndex: 0,
        markingScheme: [
          { step: { bm: 'RM10 + RM3 + RM2.', en: 'RM10 + RM3 + RM2.' }, marks: 1 },
          { step: { bm: 'Jumlah = RM15.00.', en: 'Total = RM15.00.' }, marks: 1 },
        ],
        explanation: { bm: '4 keping 50 sen = RM2. Jumlah = RM15.00.', en: 'Four 50 sen = RM2. Total = RM15.00.' },
        errorType: 'careless_calc',
      },
    ],
  },

  clock_elapsed: {
    skillId: 'clock_elapsed',
    estimatedMinutes: 12,
    learningGoal: {
      bm: 'Mengira tempoh masa dan menukar sistem 12-jam ↔ 24-jam tanpa ralat 60 minit.',
      en: 'Find elapsed time and convert 12-hour ↔ 24-hour clocks using base-60 minutes.',
    },
    iDo: {
      intro: { bm: 'Masa guna asas 60, BUKAN 100! Lukis "garis lompat jam" supaya tak pernah silap pinjam minit.', en: 'Time is base-60, NOT 100! Draw a quick timeline jump so you never mis-borrow minutes.' },
      problem: { bm: 'Kelas bermula 08:40 dan tamat 10:15. Berapa lama tempoh kelas?', en: 'Class starts at 08:40 and ends at 10:15. How long is it?' },
      visual: { kind: 'money-clock', mode: 'clock', hour: 8, minute: 40 },
      steps: [
        { label: { bm: 'Langkah 1: Lompat ke jam penuh', en: 'Step 1: Jump to full hour' }, math: '08:40 → 09:00 (+20 min)', detail: { bm: '60 − 40 = 20 minit.', en: '60 − 40 = 20 minutes.' } },
        { label: { bm: 'Langkah 2: Lompat jam & baki minit', en: 'Step 2: Jump hour + mins' }, math: '09:00 → 10:15 (+1 jam 15 min)', detail: { bm: 'Tambah 1 jam 15 minit.', en: 'Add 1 hour 15 minutes.' } },
        { label: { bm: 'Langkah 3: Gabungkan', en: 'Step 3: Combine jumps' }, math: '1 jam 35 minit', detail: { bm: '20 + 15 = 35 minit.', en: '20 + 15 = 35 minutes.' } },
      ],
      examTrap: { bm: 'Ramai kira 10.15 − 8.40 = 1.75 (SALAH!). Ingat 1 jam = 60 minit!', en: 'Never treat time as decimals (10.15 − 8.40 ≠ 1.75). 1 hour = 60 minutes!' },
      memoryCue: { bm: '1 Jam = 60 Minit · Lompat ke jam genap dahulu!', en: '1 Hour = 60 Mins · Jump to the next full hour!' },
    },
    weDo: [
      {
        prompt: { bm: 'Tukarkan 2:30 petang kepada sistem 24-jam.', en: 'Convert 2:30 PM to 24-hour time.' },
        options: [{ bm: 'Jam 0230', en: '0230 hrs' }, { bm: 'Jam 1230', en: '1230 hrs' }, { bm: 'Jam 1430', en: '1430 hrs' }],
        correctIndex: 2,
        hint: { bm: 'Untuk waktu petang (PM), tambah 12 pada jam.', en: 'For PM times, add 12 to the hour.' },
        explanation: { bm: '2 + 12 = 14 → Jam 1430.', en: '2 + 12 = 14 → 1430 hrs.' },
      },
      {
        prompt: { bm: 'Dari 09:45 ke 10:10 ialah berapa minit?', en: 'How many minutes from 09:45 to 10:10?' },
        options: [{ bm: '25 minit', en: '25 mins' }, { bm: '35 minit', en: '35 mins' }, { bm: '65 minit', en: '65 mins' }],
        correctIndex: 0,
        hint: { bm: '09:45→10:00 (15 min) + 10 min.', en: '09:45→10:00 (15m) + 10m.' },
        explanation: { bm: '15 + 10 = 25 minit.', en: '15 + 10 = 25 minutes.' },
      },
    ],
    gameId: 'jam-sarapan',
    examCheck: [
      {
        id: 'tc-clk-1', marks: 1,
        prompt: { bm: 'Tukarkan Jam 1915 kepada sistem 12-jam.', en: 'Convert 1915 hrs to 12-hour format.' },
        options: [{ bm: '7:15 pagi', en: '7:15 AM' }, { bm: '7:15 malam', en: '7:15 PM' }, { bm: '9:15 malam', en: '9:15 PM' }, { bm: '6:15 petang', en: '6:15 PM' }],
        correctIndex: 1,
        markingScheme: [{ step: { bm: '19 − 12 = 7 → 7:15 malam.', en: '19 − 12 = 7 → 7:15 PM.' }, marks: 1 }],
        explanation: { bm: 'Tolak 12 daripada 19 jam = 7:15 malam.', en: 'Subtract 12 from 19 = 7:15 PM.' },
        errorType: 'reading_scale',
      },
      {
        id: 'tc-clk-2', marks: 2,
        prompt: { bm: 'Filem bermula 3:50 petang dan berlangsung selama 1 jam 40 minit. Pukul berapa tamat?', en: 'A movie starts at 3:50 PM and lasts 1 hr 40 mins. When does it end?' },
        options: [{ bm: '4:90 petang', en: '4:90 PM' }, { bm: '5:30 petang', en: '5:30 PM' }, { bm: '5:40 petang', en: '5:40 PM' }, { bm: '5:20 petang', en: '5:20 PM' }],
        correctIndex: 1,
        markingScheme: [
          { step: { bm: '3:50 + 1 jam = 4:50.', en: '3:50 + 1 hr = 4:50.' }, marks: 1 },
          { step: { bm: '4:50 + 40 minit = 5:30 petang.', en: '4:50 + 40 mins = 5:30 PM.' }, marks: 1 },
        ],
        explanation: { bm: '50 + 40 = 90 minit = 1 jam 30 minit → 5:30 petang.', en: '50 + 40 = 90 mins = 1 hr 30 mins → 5:30 PM.' },
        errorType: 'unit_error',
      },
      {
        id: 'tc-clk-3', marks: 2,
        prompt: { bm: '2 jam 15 minit dalam unit minit ialah...', en: '2 hours 15 minutes in minutes is...' },
        options: [{ bm: '135 minit', en: '135 mins' }, { bm: '215 minit', en: '215 mins' }, { bm: '125 minit', en: '125 mins' }, { bm: '150 minit', en: '150 mins' }],
        correctIndex: 0,
        markingScheme: [
          { step: { bm: '2 jam = 2 × 60 = 120 minit.', en: '2 hrs = 120 mins.' }, marks: 1 },
          { step: { bm: '120 + 15 = 135 minit.', en: '120 + 15 = 135 mins.' }, marks: 1 },
        ],
        explanation: { bm: 'Jangan gabung jadi 215! Tukar 2 jam kepada 120 minit dahulu.', en: 'Do not merge as 215! Convert 2 hrs to 120 mins first.' },
        errorType: 'unit_error',
      },
    ],
  },

  measurement_units: {
    skillId: 'measurement_units',
    estimatedMinutes: 12,
    learningGoal: {
      bm: 'Menukar unit panjang, jisim & isipadu (cm↔m, m↔km, g↔kg, mℓ↔ℓ) dengan tepat.',
      en: 'Convert length, mass, and volume units cleanly before calculating.',
    },
    iDo: {
      intro: { bm: 'Ingat satu peraturan sahaja: KILO/LITER = 1 000! Cuma meter↔cm ialah 100.', en: 'One rule rules them all: KILO/LITER = 1,000! Only m↔cm is 100.' },
      problem: { bm: 'Hitung 2.4 kg + 600 g dalam unit g.', en: 'Calculate 2.4 kg + 600 g in grams.' },
      problemMath: '2.4 kg + 600 g = ? g',
      steps: [
        { label: { bm: 'Langkah 1: Samakan unit ke g', en: 'Step 1: Match unit to g' }, math: '2.4 × 1 000 = 2 400 g', detail: { bm: 'Unit soalan minta g, jadi tukar kg → g.', en: 'Question asks for g, so convert kg → g.' } },
        { label: { bm: 'Langkah 2: Tambah selepas unit sama', en: 'Step 2: Add matching units' }, math: '2 400 + 600 = 3 000 g', detail: { bm: 'Jawapan = 3 000 g (atau 3 kg).', en: 'Answer = 3,000 g (or 3 kg).' } },
      ],
      examTrap: { bm: 'Jangan tambah 2.4 + 600 terus! Bulatkan unit pada soalan sebelum mula mengira.', en: 'Never add 2.4 + 600 directly! Circle the units before calculating.' },
      memoryCue: { bm: '1 km=1000 m · 1 kg=1000 g · 1 ℓ=1000 mℓ · 1 m=100 cm.', en: '1 km=1000 m · 1 kg=1000 g · 1 L=1000 mL · 1 m=100 cm.' },
    },
    weDo: [
      {
        prompt: { bm: 'Tukar 3.5 ℓ kepada mℓ.', en: 'Convert 3.5 L to mL.' },
        options: [{ bm: '350 mℓ', en: '350 mL' }, { bm: '3 500 mℓ', en: '3,500 mL' }, { bm: '35 000 mℓ', en: '35,000 mL' }],
        correctIndex: 1,
        hint: { bm: '1 ℓ = 1 000 mℓ → darab 1 000.', en: '1 L = 1,000 mL → ×1,000.' },
        explanation: { bm: '3.5 × 1 000 = 3 500 mℓ.', en: '3.5 × 1,000 = 3,500 mL.' },
      },
      {
        prompt: { bm: 'Tukar 450 cm kepada meter.', en: 'Convert 450 cm to meters.' },
        options: [{ bm: '4.5 m', en: '4.5 m' }, { bm: '0.45 m', en: '0.45 m' }, { bm: '45 m', en: '45 m' }],
        correctIndex: 0,
        hint: { bm: '1 m = 100 cm → bahagi 100.', en: '1 m = 100 cm → ÷100.' },
        explanation: { bm: '450 ÷ 100 = 4.5 m.', en: '450 ÷ 100 = 4.5 m.' },
      },
    ],
    gameId: 'ukur-pensel-gergasi',
    examCheck: [
      {
        id: 'tc-meas-1', marks: 1,
        prompt: { bm: 'Nyatakan 1 250 m dalam unit km.', en: 'Express 1,250 m in km.' },
        options: [{ bm: '12.5 km', en: '12.5 km' }, { bm: '1.25 km', en: '1.25 km' }, { bm: '0.125 km', en: '0.125 km' }, { bm: '10.25 km', en: '10.25 km' }],
        correctIndex: 1,
        markingScheme: [{ step: { bm: '1 250 ÷ 1 000 = 1.25 km.', en: '1,250 ÷ 1,000 = 1.25 km.' }, marks: 1 }],
        explanation: { bm: 'Bahagi 1 000 gerak titik 3 langkah kiri: 1.25 km.', en: '÷1,000 moves dot 3 left: 1.25 km.' },
        errorType: 'unit_error',
      },
      {
        id: 'tc-meas-2', marks: 2,
        prompt: { bm: 'Satu jag berisi 1.8 ℓ air. 450 mℓ dituang keluar. Berapa mℓ air tinggal?', en: 'A jug holds 1.8 L of water. 450 mL is poured out. How many mL remain?' },
        options: [{ bm: '1 350 mℓ', en: '1,350 mL' }, { bm: '1 450 mℓ', en: '1,450 mL' }, { bm: '1 250 mℓ', en: '1,250 mL' }, { bm: '350 mℓ', en: '350 mL' }],
        correctIndex: 0,
        markingScheme: [
          { step: { bm: '1.8 ℓ = 1 800 mℓ.', en: '1.8 L = 1,800 mL.' }, marks: 1 },
          { step: { bm: '1 800 − 450 = 1 350 mℓ.', en: '1,800 − 450 = 1,350 mL.' }, marks: 1 },
        ],
        explanation: { bm: 'Tukar unit dahulu supaya dapat 1 350 mℓ tepat.', en: 'Match units first to get 1,350 mL.' },
        errorType: 'unit_error',
      },
      {
        id: 'tc-meas-3', marks: 2,
        prompt: { bm: 'Tali panjang 5 m dipotong kepada 4 bahagian sama panjang. Berapa cm setiap bahagian?', en: 'A 5 m rope is cut into 4 equal pieces. How many cm each?' },
        options: [{ bm: '125 cm', en: '125 cm' }, { bm: '120 cm', en: '120 cm' }, { bm: '1.25 cm', en: '1.25 cm' }, { bm: '150 cm', en: '150 cm' }],
        correctIndex: 0,
        markingScheme: [
          { step: { bm: '5 m = 500 cm.', en: '5 m = 500 cm.' }, marks: 1 },
          { step: { bm: '500 ÷ 4 = 125 cm.', en: '500 ÷ 4 = 125 cm.' }, marks: 1 },
        ],
        explanation: { bm: '500 cm ÷ 4 = 125 cm setiap potong.', en: '500 cm ÷ 4 = 125 cm each.' },
        errorType: 'unit_error',
      },
    ],
  },

  shapes_angles_perimeter: {
    skillId: 'shapes_angles_perimeter',
    estimatedMinutes: 12,
    learningGoal: {
      bm: 'Bezakan perimeter (pagar luar), luas (jubin dalam) dan isipadu dengan rumus tepat.',
      en: 'Separate perimeter (outside fence), area (inside tiles), and volume cleanly.',
    },
    iDo: {
      intro: { bm: 'Perimeter = jumlah keliling luar · Luas = panjang × lebar!', en: 'Perimeter = walk all around outside · Area = length × width!' },
      problem: { bm: 'Cari perimeter dan luas segi empat tepat 8 cm × 5 cm.', en: 'Find perimeter and area of an 8 cm × 5 cm rectangle.' },
      problemMath: 'Panjang = 8 cm, Lebar = 5 cm',
      steps: [
        { label: { bm: 'Langkah 1: Perimeter (4 sisi luar)', en: 'Step 1: Perimeter (all 4 sides)' }, math: '8 + 5 + 8 + 5 = 26 cm', detail: { bm: 'Unit biasa (cm) kerana kita ukur panjang pagar.', en: 'Plain cm because we measure outer fence length.' } },
        { label: { bm: 'Langkah 2: Luas (ruang dalam)', en: 'Step 2: Area (inside space)' }, math: '8 × 5 = 40 cm²', detail: { bm: 'Unit kuasa dua (cm²) untuk luas.', en: 'Square units (cm²) for area.' } },
      ],
      examTrap: { bm: 'Jangan lupa 2 sisi bertentangan bila kira perimeter! Ramai tulis 8 + 5 = 13 sahaja.', en: 'Never forget the other 2 sides for perimeter! Avoid writing 8 + 5 = 13 only.' },
      memoryCue: { bm: 'Perimeter = Pagar (+ semua sisi) · Luas = Lantai (P × L).', en: 'Perimeter = Fence (+ all sides) · Area = Floor (L × W).' },
    },
    weDo: [
      {
        prompt: { bm: 'Apakah luas segi empat sama bersisi 6 cm?', en: 'What is the area of a square with 6 cm sides?' },
        options: [{ bm: '24 cm²', en: '24 cm²' }, { bm: '36 cm²', en: '36 cm²' }, { bm: '12 cm²', en: '12 cm²' }],
        correctIndex: 1,
        hint: { bm: 'Luas = sisi × sisi.', en: 'Area = side × side.' },
        explanation: { bm: '6 × 6 = 36 cm².', en: '6 × 6 = 36 cm².' },
      },
      {
        prompt: { bm: 'Apakah unit yang betul bagi perimeter?', en: 'Which unit is correct for perimeter?' },
        options: [{ bm: 'cm', en: 'cm' }, { bm: 'cm²', en: 'cm²' }, { bm: 'cm³', en: 'cm³' }],
        correctIndex: 0,
        hint: { bm: 'Perimeter ialah ukur panjang keliling.', en: 'Perimeter measures length around.' },
        explanation: { bm: 'Perimeter guna unit panjang biasa (cm / m).', en: 'Perimeter uses plain length units (cm / m).' },
      },
    ],
    gameId: 'pagar-kebun',
    examCheck: [
      {
        id: 'tc-geo-1', marks: 1,
        prompt: { bm: 'Perimeter segi empat tepat dengan panjang 9 m dan lebar 4 m ialah...', en: 'Perimeter of a rectangle 9 m by 4 m is...' },
        options: [{ bm: '13 m', en: '13 m' }, { bm: '26 m', en: '26 m' }, { bm: '36 m', en: '36 m' }, { bm: '18 m', en: '18 m' }],
        correctIndex: 1,
        markingScheme: [{ step: { bm: '2 × (9 + 4) = 26 m.', en: '2 × (9 + 4) = 26 m.' }, marks: 1 }],
        explanation: { bm: '9 + 4 + 9 + 4 = 26 m.', en: '9 + 4 + 9 + 4 = 26 m.' },
        errorType: 'unit_error',
      },
      {
        id: 'tc-geo-2', marks: 2,
        prompt: { bm: 'Luas segi tiga berdasar 10 cm dan tinggi 6 cm ialah...', en: 'Area of a triangle with base 10 cm and height 6 cm is...' },
        options: [{ bm: '60 cm²', en: '60 cm²' }, { bm: '30 cm²', en: '30 cm²' }, { bm: '16 cm²', en: '16 cm²' }, { bm: '20 cm²', en: '20 cm²' }],
        correctIndex: 1,
        markingScheme: [
          { step: { bm: 'Rumus: frac(1,2) × tapak × tinggi.', en: 'Formula: frac(1,2) × base × height.' }, marks: 1 },
          { step: { bm: 'frac(1,2) × 10 × 6 = 30 cm².', en: '30 cm².' }, marks: 1 },
        ],
        explanation: { bm: 'Jangan lupa bahagi 2 untuk segi tiga: 60 ÷ 2 = 30 cm².', en: 'Always divide by 2 for triangles: 60 ÷ 2 = 30 cm².' },
        errorType: 'operation_choice',
      },
      {
        id: 'tc-geo-3', marks: 2,
        prompt: { bm: 'Sebuah kuboid bersaiz 5 cm × 4 cm × 3 cm. Cari isipadunya.', en: 'A cuboid measures 5 cm × 4 cm × 3 cm. Find its volume.' },
        options: [{ bm: '12 cm³', en: '12 cm³' }, { bm: '20 cm³', en: '20 cm³' }, { bm: '60 cm³', en: '60 cm³' }, { bm: '47 cm³', en: '47 cm³' }],
        correctIndex: 2,
        markingScheme: [
          { step: { bm: 'Isipadu = P × L × T.', en: 'Volume = L × W × H.' }, marks: 1 },
          { step: { bm: '5 × 4 × 3 = 60 cm³.', en: '5 × 4 × 3 = 60 cm³.' }, marks: 1 },
        ],
        explanation: { bm: 'Isipadu guna unit padu (cm³): 60 cm³.', en: 'Volume uses cubic units (cm³): 60 cm³.' },
        errorType: 'unit_error',
      },
    ],
  },

  coords_ratio_data_prob: {
    skillId: 'coords_ratio_data_prob',
    estimatedMinutes: 12,
    learningGoal: {
      bm: 'Membaca koordinat (x, y), nisbah, purata (min) dan julat data tanpa terbalik.',
      en: 'Read coordinates (x, y), ratios, mean, and range without flipping axes.',
    },
    iDo: {
      intro: { bm: 'Untuk koordinat (x, y), ingat mantra mudah: "Jalan koridor (x) dahulu, baru naik lif (y)!"', en: 'For coordinates (x, y): "Walk the corridor (x) first, then take the lift (y)!"' },
      problem: { bm: 'Cari purata (min) bagi data: 6, 8, 10, 12.', en: 'Find the mean (average) of: 6, 8, 10, 12.' },
      problemMath: '6, 8, 10, 12',
      steps: [
        { label: { bm: 'Langkah 1: Jumlahkan semua data', en: 'Step 1: Add all values' }, math: '6 + 8 + 10 + 12 = 36', detail: { bm: 'Ada 4 nombor kesemuanya.', en: 'There are 4 numbers in total.' } },
        { label: { bm: 'Langkah 2: Bahagi bilangan data', en: 'Step 2: Divide by count' }, math: '36 ÷ 4 = 9', detail: { bm: 'Purata (min) ialah 9.', en: 'Mean (average) is 9.' } },
      ],
      examTrap: { bm: 'Ramai terbalikkan koordinat (y, x) atau lupa bahagi selepas tambah untuk purata.', en: 'Many flip (y, x) or forget to divide after summing for the mean.' },
      memoryCue: { bm: 'Kanan (x) baru Atas (y) · Min = Jumlah ÷ Bilangan.', en: 'Across (x) then Up (y) · Mean = Total ÷ Count.' },
    },
    weDo: [
      {
        prompt: { bm: 'Titik P berada 4 petak ke kanan dan 2 petak ke atas. Apakah koordinatnya?', en: 'Point P is 4 right and 2 up. What are its coordinates?' },
        options: [{ bm: '(2, 4)', en: '(2, 4)' }, { bm: '(4, 2)', en: '(4, 2)' }, { bm: '(4, 4)', en: '(4, 4)' }],
        correctIndex: 1,
        hint: { bm: 'Tulis x (kanan) dahulu.', en: 'Write x (across) first.' },
        explanation: { bm: 'Koordinat = (4, 2).', en: 'Coordinates = (4, 2).' },
      },
      {
        prompt: { bm: 'Cari julat bagi markah: 40, 65, 55, 80.', en: 'Find the range of: 40, 65, 55, 80.' },
        options: [{ bm: '40', en: '40' }, { bm: '25', en: '25' }, { bm: '60', en: '60' }],
        correctIndex: 0,
        hint: { bm: 'Julat = Nilai terbesar − Nilai terkecil.', en: 'Range = Max − Min.' },
        explanation: { bm: '80 − 40 = 40.', en: '80 − 40 = 40.' },
      },
    ],
    gameId: 'harta-karun-koordinat',
    examCheck: [
      {
        id: 'tc-cdp-1', marks: 1,
        prompt: { bm: 'Cari mod (paling kerap) bagi: 3, 5, 3, 7, 5, 3, 8.', en: 'Find the mode of: 3, 5, 3, 7, 5, 3, 8.' },
        options: [{ bm: '3', en: '3' }, { bm: '5', en: '5' }, { bm: '7', en: '7' }, { bm: '8', en: '8' }],
        correctIndex: 0,
        markingScheme: [{ step: { bm: 'Nombor 3 muncul 3 kali (paling banyak).', en: '3 appears 3 times (most frequent).' }, marks: 1 }],
        explanation: { bm: 'Mod ialah nilai yang paling kerap muncul = 3.', en: 'Mode is the most frequent value = 3.' },
        errorType: 'reading_scale',
      },
      {
        id: 'tc-cdp-2', marks: 2,
        prompt: { bm: 'Nisbah guli merah kepada biru ialah 2 : 3. Jika ada 12 guli merah, berapa guli biru?', en: 'Ratio of red to blue marbles is 2 : 3. With 12 red marbles, how many blue?' },
        options: [{ bm: '15', en: '15' }, { bm: '18', en: '18' }, { bm: '20', en: '20' }, { bm: '8', en: '8' }],
        correctIndex: 1,
        markingScheme: [
          { step: { bm: '2 bahagian = 12 → 1 bahagian = 6.', en: '2 parts = 12 → 1 part = 6.' }, marks: 1 },
          { step: { bm: '3 bahagian = 3 × 6 = 18 biru.', en: '3 parts = 18 blue.' }, marks: 1 },
        ],
        explanation: { bm: 'Cari nilai 1 bahagian dahulu (6), baru darab 3 = 18.', en: 'Find 1 part first (6), then ×3 = 18.' },
        errorType: 'operation_choice',
      },
      {
        id: 'tc-cdp-3', marks: 2,
        prompt: { bm: 'Purata bagi 3 nombor ialah 15. Dua daripadanya ialah 12 dan 16. Cari nombor ketiga.', en: 'Average of 3 numbers is 15. Two are 12 and 16. Find the third.' },
        options: [{ bm: '17', en: '17' }, { bm: '15', en: '15' }, { bm: '18', en: '18' }, { bm: '14', en: '14' }],
        correctIndex: 0,
        markingScheme: [
          { step: { bm: 'Jumlah = 3 × 15 = 45.', en: 'Total = 3 × 15 = 45.' }, marks: 1 },
          { step: { bm: '45 − (12 + 16) = 17.', en: '45 − 28 = 17.' }, marks: 1 },
        ],
        explanation: { bm: 'Cari jumlah besar dahulu (45), baru tolak dua nombor diberi.', en: 'Find the total first (45), then subtract the two known values.' },
        errorType: 'operation_choice',
      },
    ],
  },

  word_problems_kbat: {
    skillId: 'word_problems_kbat',
    estimatedMinutes: 15,
    learningGoal: {
      bm: 'Menguasai kaedah 3-Kotak KBAT untuk dapat markah kaedah & jawapan penuh Bahagian B.',
      en: 'Master the 3-Box HOTS routine to earn full method & answer marks in Section B.',
    },
    iDo: {
      intro: { bm: 'Jangan takut soalan panjang! Dalam UASA, walaupun jawapan akhir tersilap kira, langkah yang betul TETAP dapat markah kaedah.', en: 'Do not fear long word problems! Correct steps still earn method marks in UASA!' },
      problem: { bm: 'Aina ada RM50. Dia beli 3 buah buku berharga RM9 sebuah dan sebatang pen RM4. Berapa baki wangnya?', en: 'Aina has RM50. She buys 3 books at RM9 each and 1 pen at RM4. How much is left?' },
      steps: [
        { label: { bm: 'Kotak 1: Apa diberi?', en: 'Box 1: Given facts' }, detail: { bm: 'Mula: RM50. Beli: 3×RM9 dan RM4.', en: 'Start: RM50. Bought: 3×RM9 and RM4.' } },
        { label: { bm: 'Kotak 2: Kira jumlah belanja', en: 'Box 2: Total spent' }, math: '3 × RM9 = RM27; RM27 + RM4 = RM31', detail: { bm: 'Dapat 1 markah kaedah di sini!', en: 'Earns method mark right here!' } },
        { label: { bm: 'Kotak 3: Cari baki', en: 'Box 3: Find change' }, math: 'RM50 − RM31 = RM19', detail: { bm: 'Tulis unit RM19 dengan jelas.', en: 'Write RM19 clearly with unit.' } },
      ],
      examTrap: { bm: 'Jangan lupa tulis unit (RM, cm, kg, minit) dan JANGAN kosongkan ruang jalan kerja!', en: 'Always write units (RM, cm, kg, mins) and NEVER leave working blank!' },
      memoryCue: { bm: '3 Kotak KBAT: (1) Fakta → (2) Langkah → (3) Semak & Unit.', en: '3 HOTS Boxes: (1) Facts → (2) Steps → (3) Check & Unit.' },
    },
    weDo: [
      {
        prompt: { bm: 'Dalam soalan "ada 48 kek, dijual separuh, baki diagih kepada 6 kotak", apakah langkah PERTAMA?', en: 'In "48 cakes, half sold, rest shared into 6 boxes", what is Step 1?' },
        options: [{ bm: '48 ÷ 2 = 24', en: '48 ÷ 2 = 24' }, { bm: '48 × 6', en: '48 × 6' }, { bm: '48 + 6', en: '48 + 6' }],
        correctIndex: 0,
        hint: { bm: 'Cari baki selepas dijual separuh dahulu.', en: 'Find how many remain after half are sold.' },
        explanation: { bm: 'Separuh daripada 48 ialah 24 kek.', en: 'Half of 48 is 24 cakes.' },
      },
      {
        prompt: { bm: 'Sekarang selesaikan langkah kedua: 24 kek ÷ 6 kotak = ?', en: 'Now finish Step 2: 24 cakes ÷ 6 boxes = ?' },
        options: [{ bm: '3 kek', en: '3 cakes' }, { bm: '4 kek', en: '4 cakes' }, { bm: '6 kek', en: '6 cakes' }],
        correctIndex: 1,
        hint: { bm: '6 × 4 = 24.', en: '6 × 4 = 24.' },
        explanation: { bm: 'Setiap kotak ada 4 kek.', en: 'Each box holds 4 cakes.' },
      },
    ],
    gameId: 'detektif-ayat-matematik',
    examCheck: [
      {
        id: 'tc-kbat-1', marks: 2,
        prompt: { bm: 'Kotak A ada 24 pensel. Kotak B ada 2 kali ganda pensel Kotak A. Cari JUMLAH pensel kedua-dua kotak.', en: 'Box A has 24 pencils. Box B has twice as many. Find TOTAL in both boxes.' },
        options: [{ bm: '48', en: '48' }, { bm: '72', en: '72' }, { bm: '26', en: '26' }, { bm: '96', en: '96' }],
        correctIndex: 1,
        markingScheme: [
          { step: { bm: 'Kotak B = 2 × 24 = 48.', en: 'Box B = 48.' }, marks: 1 },
          { step: { bm: 'Jumlah = 24 + 48 = 72 pensel.', en: 'Total = 72 pencils.' }, marks: 1 },
        ],
        explanation: { bm: 'Ramai berhenti di 48! Soalan minta JUMLAH kedua-dua kotak = 72.', en: 'Many stop at 48! Question asks for BOTH boxes = 72.' },
        errorType: 'operation_choice',
      },
      {
        id: 'tc-kbat-2', marks: 3,
        prompt: { bm: 'Adam simpan RM3.50 sehari selama 4 hari. Dia nak beli mainan RM20. Berapa lagi wang diperlukan?', en: 'Adam saves RM3.50 daily for 4 days to buy a RM20 toy. How much more does he need?' },
        options: [{ bm: 'RM14.00', en: 'RM14.00' }, { bm: 'RM6.00', en: 'RM6.00' }, { bm: 'RM5.00', en: 'RM5.00' }, { bm: 'RM16.50', en: 'RM16.50' }],
        correctIndex: 1,
        markingScheme: [
          { step: { bm: 'Simpanan = 4 × RM3.50 = RM14.00.', en: 'Saved = RM14.00.' }, marks: 1 },
          { step: { bm: 'Baki perlu = RM20 − RM14.', en: 'Needed = RM20 − RM14.' }, marks: 1 },
          { step: { bm: 'Jawapan = RM6.00.', en: 'Answer = RM6.00.' }, marks: 1 },
        ],
        explanation: { bm: 'Jangan lupa langkah terakhir tolak dari harga mainan RM20!', en: 'Subtract from the RM20 toy price to get RM6.00.' },
        errorType: 'operation_choice',
      },
      {
        id: 'tc-kbat-3', marks: 3,
        prompt: { bm: 'Seorang peniaga ada 120 biji limau. frac(1,4) daripadanya busuk. Baki elok dijual dalam beg 5 biji setiap satu. Berapa beg?', en: 'A seller has 120 oranges. frac(1,4) are spoiled. Good ones are bagged in 5s. How many bags?' },
        options: [{ bm: '18', en: '18' }, { bm: '24', en: '24' }, { bm: '90', en: '90' }, { bm: '6', en: '6' }],
        correctIndex: 0,
        markingScheme: [
          { step: { bm: 'Busuk = frac(1,4) × 120 = 30 biji.', en: 'Spoiled = 30 oranges.' }, marks: 1 },
          { step: { bm: 'Elok = 120 − 30 = 90 biji.', en: 'Good = 90 oranges.' }, marks: 1 },
          { step: { bm: 'Bilangan beg = 90 ÷ 5 = 18 beg.', en: 'Bags = 18 bags.' }, marks: 1 },
        ],
        explanation: { bm: 'Asingkan langkah 1 (30), langkah 2 (90), langkah 3 (18 beg) untuk 3 markah penuh!', en: 'Split into 3 clean steps to lock in all 3 marks!' },
        errorType: 'operation_choice',
      },
    ],
  },
};
