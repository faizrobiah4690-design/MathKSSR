import type { ChapterData } from '../types/math';

export const YEAR6_CHAPTERS: ChapterData[] = [
  {
    id: 'y6-c1',
    year: 6,
    strandId: 'numbers',
    kssrArea: 'numbers-ops',
    labId: 'place-value',
    dskpCode: '1.1 - 1.4',
    title: {
      bm: 'Nombor Bulat hingga 10 000 000, Nombor Perdana & Nombor Gubahan',
      en: 'Whole Numbers up to 10 000 000, Prime & Composite Numbers',
    },
    subtitle: {
      bm: 'Pecahan juta, perpuluhan juta, membezakan nombor perdana dan gubahan, serta operasi bergabung',
      en: 'Fractions and decimals of a million, distinguishing prime and composite numbers, and combined operations',
    },
    learningObjectives: [
      {
        bm: 'Membaca, menulis, dan menukar nombor bulat hingga 10 000 000 dengan pecahan juta dan perpuluhan juta.',
        en: 'Read, write, and convert whole numbers up to 10 000 000 with fractions and decimals of a million.',
      },
      {
        bm: 'Mengelaskan nombor bulat kepada nombor perdana dan nombor gubahan dalam lingkungan 100.',
        en: 'Classify whole numbers into prime numbers and composite numbers within 100.',
      },
      {
        bm: 'Menyelesaikan operasi bergabung yang melibatkan nombor bulat, pecahan juta, dan perpuluhan juta.',
        en: 'Solve combined operations involving whole numbers, fractions of a million, and decimals of a million.',
      },
    ],
    estimatedMinutes: 30,
    notes: [
      {
        id: 'y6-c1-n1',
        heading: {
          bm: 'Pecahan Juta & Perpuluhan Juta',
          en: 'Fractions of a Million & Decimals of a Million',
        },
        body: {
          bm: 'Nombor besar hingga 10 000 000 lazimnya diringkaskan dalam sebutan pecahan juta atau perpuluhan juta. Untuk menukar pecahan juta atau perpuluhan juta kepada nombor bulat, darabkan dengan 1 000 000. Sebaliknya, bahagikan dengan 1 000 000.',
          en: 'Large numbers up to 10 000 000 are often summarised as fractions or decimals of a million. To convert a fraction or decimal of a million to a whole number, multiply by 1 000 000. Conversely, divide by 1 000 000.',
        },
        formula: '1 juta / million = 1 000 000 = 10^6',
        table: {
          headers: [
            { bm: 'Pecahan Juta', en: 'Fraction of a Million' },
            { bm: 'Perpuluhan Juta', en: 'Decimal of a Million' },
            { bm: 'Nombor Bulat', en: 'Whole Number' },
          ],
          rows: [
            ['1/2 juta', '0.5 juta', '500 000'],
            ['1/4 juta', '0.25 juta', '250 000'],
            ['3/4 juta', '0.75 juta', '750 000'],
            ['1/5 juta', '0.2 juta', '200 000'],
            ['1/8 juta', '0.125 juta', '125 000'],
            ['2 3/5 juta', '2.6 juta', '2 600 000'],
          ],
          rowsEn: [
            ['1/2 million', '0.5 million', '500 000'],
            ['1/4 million', '0.25 million', '250 000'],
            ['3/4 million', '0.75 million', '750 000'],
            ['1/5 million', '0.2 million', '200 000'],
            ['1/8 million', '0.125 million', '125 000'],
            ['2 3/5 million', '2.6 million', '2 600 000'],
          ],
        },
      },
      {
        id: 'y6-c1-n2',
        heading: {
          bm: 'Nombor Perdana & Nombor Gubahan',
          en: 'Prime Numbers & Composite Numbers',
        },
        body: {
          bm: 'Nombor perdana ialah nombor yang lebih besar daripada 1 dan hanya boleh dibahagi tepat dengan 1 dan dirinya sendiri. Nombor gubahan pula ialah nombor bulat yang lebih besar daripada 1 yang boleh dibahagi dengan nombor selain 1 dan dirinya sendiri (mempunyai lebih daripada dua faktor).',
          en: 'A prime number is greater than 1 and divisible only by 1 and itself. A composite number is a whole number greater than 1 that can be divided by numbers other than 1 and itself (having more than two factors).',
        },
        keyPoints: [
          {
            bm: 'Nombor 0 dan 1 bukan nombor perdana dan bukan juga nombor gubahan.',
            en: 'The numbers 0 and 1 are neither prime numbers nor composite numbers.',
          },
          {
            bm: 'Nombor gubahan terkecil ialah 4 (faktor: 1, 2, 4).',
            en: 'The smallest composite number is 4 (factors: 1, 2, 4).',
          },
        ],
      },
      {
        id: 'y6-c1-n3',
        heading: {
          bm: 'Operasi Bergabung hingga 10 000 000',
          en: 'Combined Operations up to 10 000 000',
        },
        body: {
          bm: 'Apabila menyelesaikan operasi bergabung yang mencampurkan nombor bulat, pecahan juta, dan perpuluhan juta, tukarkan semua nilai kepada bentuk yang seragam (biasanya nombor bulat atau perpuluhan juta) dan patuhi tertib operasi.',
          en: 'When solving combined operations mixing whole numbers, fractions of a million, and decimals of a million, convert all terms into one uniform form (usually whole numbers or decimals of a million) and follow the order of operations.',
        },
        formula: '2 450 000 + 1 875 000 = 4 325 000',
        lazim: {
          operator: '+',
          top: '2450000',
          bottom: '1875000',
          result: '4325000',
          carry: '11     ',
          caption: {
            bm: 'Penambahan bentuk lazim dalam julat juta.',
            en: 'Standard addition layout in the millions range.',
          },
        },
      },
    ],
    workedExamples: [
      {
        id: 'y6-c1-ex1',
        title: {
          bm: 'Menukar Nombor Bercampur Juta kepada Nombor Bulat',
          en: 'Converting a Mixed-Number Million to a Whole Number',
        },
        problem: {
          bm: 'Nyatakan 4 3/8 juta dalam bentuk nombor bulat.',
          en: 'Express 4 3/8 million as a whole number.',
        },
        problemMath: 'mixed(4,3,8) × 1 000 000',
        tpLevel: 3,
        steps: [
          {
            title: { bm: 'Pisahkan nombor bulat dan pecahan', en: 'Separate whole and fraction parts' },
            math: '4 juta = 4 000 000; frac(3,8) juta = frac(3,8) × 1 000 000',
            explanation: {
              bm: '1/8 juta bersamaan 125 000, maka 3/8 juta bersamaan 3 × 125 000.',
              en: '1/8 million equals 125 000, so 3/8 million equals 3 × 125 000.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
          {
            title: { bm: 'Jumlahkan kedua-dua nilai', en: 'Add both values' },
            math: '4 000 000 + 375 000 = 4 375 000',
            explanation: {
              bm: 'Gabungkan bahagian juta dan ratus ribu.',
              en: 'Combine the millions and hundred thousands parts.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
        ],
        finalAnswer: { bm: '4 375 000', en: '4 375 000' },
        finalMath: '4 375 000',
      },
      {
        id: 'y6-c1-ex2',
        title: {
          bm: 'Operasi Campuran Perpuluhan Juta dan Pecahan Juta',
          en: 'Mixed Operations with Decimal and Fraction of a Million',
        },
        problem: {
          bm: 'Hitung nilai ungkapan berikut dan nyatakan jawapan dalam nombor bulat.',
          en: 'Calculate the value of the expression below and state the answer as a whole number.',
        },
        problemMath: '2.45 juta - frac(3,5) juta + 480 000',
        tpLevel: 4,
        steps: [
          {
            title: { bm: 'Tukar semua sebutan kepada nombor bulat', en: 'Convert all terms to whole numbers' },
            math: '2.45 juta = 2 450 000; frac(3,5) juta = 600 000',
            explanation: {
              bm: 'Darab 2.45 dan 3/5 dengan 1 000 000.',
              en: 'Multiply 2.45 and 3/5 by 1 000 000.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
          {
            title: { bm: 'Selesaikan tolak dan tambah', en: 'Subtract and add' },
            math: '2 450 000 - 600 000 + 480 000 = 1 850 000 + 480 000 = 2 330 000',
            explanation: {
              bm: 'Operasi dilakukan dari kiri ke kanan.',
              en: 'Evaluate from left to right.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
        ],
        finalAnswer: { bm: '2 330 000', en: '2 330 000' },
        finalMath: '2 330 000',
      },
      {
        id: 'y6-c1-ex3',
        title: {
          bm: 'Operasi Bergabung dengan Kurungan dan Pecahan Juta',
          en: 'Combined Operations with Brackets and Fraction of a Million',
        },
        problem: {
          bm: 'Selesaikan ayat matematik di bawah dan nyatakan jawapan dalam perpuluhan juta.',
          en: 'Solve the number sentence below and give your answer in decimals of a million.',
        },
        problemMath: '(mixed(1,1,4) juta + 750 000) ÷ 8 × 3',
        tpLevel: 5,
        steps: [
          {
            title: { bm: 'Selesaikan operasi dalam kurungan', en: 'Evaluate inside the brackets' },
            math: '1 250 000 + 750 000 = 2 000 000',
            explanation: {
              bm: '1 1/4 juta = 1 250 000.',
              en: '1 1/4 million = 1 250 000.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
          {
            title: { bm: 'Bahagi dengan 8 kemudian darab 3', en: 'Divide by 8 then multiply by 3' },
            math: '2 000 000 ÷ 8 × 3 = 250 000 × 3 = 750 000 = 0.75 juta / million',
            explanation: {
              bm: 'Bahagi 750 000 dengan 1 000 000 untuk mendapat 0.75 juta.',
              en: 'Divide 750 000 by 1 000 000 to obtain 0.75 million.',
            },
            markHint: { bm: '2 markah', en: '2 marks' },
          },
        ],
        finalAnswer: { bm: '0.75 juta', en: '0.75 million' },
        finalMath: '0.75 million',
      },
    ],
    tips: [
      {
        id: 'y6-c1-t1',
        kind: 'tip',
        title: { bm: 'Hafal Pecahan Juta Utama', en: 'Memorise Key Fractions of a Million' },
        content: {
          bm: 'Mengetahui nilai 1/2 juta (500 000), 1/4 juta (250 000), 1/5 juta (200 000), 1/8 juta (125 000), dan 1/10 juta (100 000) membolehkan anda menukar nombor besar secara mental dalam beberapa saat.',
          en: 'Knowing 1/2 million (500 000), 1/4 million (250 000), 1/5 million (200 000), 1/8 million (125 000), and 1/10 million (100 000) lets you convert large numbers mentally in seconds.',
        },
      },
      {
        id: 'y6-c1-t2',
        kind: 'mistake',
        title: { bm: 'Kesilapan Lazim: Menulis 3.08 Juta sebagai 3 800 000', en: 'Common Mistake: Writing 3.08 Million as 3 800 000' },
        content: {
          bm: 'Angka 0 selepas titik perpuluhan sangat penting! 3.08 juta ialah 3 080 000 (sifar pada tempat ratus ribu), bukannya 3 800 000 (iaitu 3.8 juta).',
          en: 'The zero after the decimal point matters! 3.08 million is 3 080 000 (zero in hundred thousands), not 3 800 000 (which is 3.8 million).',
        },
      },
      {
        id: 'y6-c1-t3',
        kind: 'kbat',
        title: { bm: 'Status Khas Nombor 0 dan 1', en: 'Special Status of 0 and 1' },
        content: {
          bm: 'Dalam soalan pengelasan nombor perdana dan nombor gubahan, jangan masukkan 0 atau 1 ke dalam mana-mana kumpulan tersebut kerana kedua-duanya bersifat neutral.',
          en: 'In prime versus composite classification questions, never place 0 or 1 into either group because both are neither prime nor composite.',
        },
      },
    ],
    flashcards: [
      {
        id: 'y6-c1-fc1',
        front: { bm: 'Tukarkan 3.08 juta kepada nombor bulat.', en: 'Convert 3.08 million to a whole number.' },
        frontMath: '3.08 × 1 000 000',
        back: { bm: '3 080 000.', en: '3 080 000.' },
        backMath: '3 080 000',
      },
      {
        id: 'y6-c1-fc2',
        front: { bm: 'Apakah nombor gubahan yang terkecil?', en: 'What is the smallest composite number?' },
        back: { bm: '4 (kerana 4 mempunyai faktor 1, 2, dan 4; 0 dan 1 bukan gubahan).', en: '4 (because 4 has factors 1, 2, and 4; 0 and 1 are neither).' },
        backMath: '4',
      },
      {
        id: 'y6-c1-fc3',
        front: { bm: 'Nyatakan 7/8 juta dalam nombor bulat.', en: 'State 7/8 million as a whole number.' },
        frontMath: 'frac(7,8) × 1 000 000',
        back: { bm: '875 000 (7 × 125 000).', en: '875 000 (7 × 125 000).' },
        backMath: '875 000',
      },
      {
        id: 'y6-c1-fc4',
        front: { bm: 'Bagaimana menukar 6 400 000 kepada perpuluhan juta?', en: 'How do you convert 6 400 000 to a decimal of a million?' },
        back: { bm: 'Bahagi dengan 1 000 000 untuk mendapat 6.4 juta.', en: 'Divide by 1 000 000 to get 6.4 million.' },
        backMath: '6.4',
      },
    ],
    quiz: [
      {
        id: 'y6-c1-q1',
        tpLevel: 2,
        prompt: {
          bm: 'Nyatakan 3.08 juta dalam angka nombor bulat.',
          en: 'Write 3.08 million as a whole number.',
        },
        options: [
          { bm: '308 000', en: '308 000' },
          { bm: '3 008 000', en: '3 008 000' },
          { bm: '3 080 000', en: '3 080 000' },
          { bm: '3 800 000', en: '3 800 000' },
        ],
        correctIndex: 2,
        explanation: {
          bm: '3.08 × 1 000 000 = 3 080 000.',
          en: '3.08 × 1 000 000 = 3 080 000.',
        },
        steps: [
          { bm: 'Anjak titik perpuluhan 6 tempat ke kanan.', en: 'Shift the decimal point 6 places to the right.' },
          { bm: '3.08 × 1 000 000 = 3 080 000.', en: '3.08 × 1 000 000 = 3 080 000.' },
        ],
      },
      {
        id: 'y6-c1-q2',
        tpLevel: 3,
        prompt: {
          bm: 'Pernyataan manakah yang BENAR tentang nombor 1 dan 2?',
          en: 'Which statement is TRUE about the numbers 1 and 2?',
        },
        options: [
          { bm: '1 ialah nombor perdana terkecil dan 2 ialah nombor gubahan', en: '1 is the smallest prime number and 2 is composite' },
          { bm: 'Kedua-dua 1 dan 2 ialah nombor perdana', en: 'Both 1 and 2 are prime numbers' },
          { bm: '2 ialah nombor perdana terkecil manakala 1 bukan perdana dan bukan gubahan', en: '2 is the smallest prime number while 1 is neither prime nor composite' },
          { bm: '1 ialah nombor gubahan manakala 2 ialah nombor perdana', en: '1 is composite while 2 is prime' },
        ],
        correctIndex: 2,
        explanation: {
          bm: 'Nombor perdana dan nombor gubahan kedua-duanya mestilah lebih besar daripada 1. Nombor 2 ialah nombor perdana terkecil.',
          en: 'Both prime and composite numbers must be greater than 1. The number 2 is the smallest prime number.',
        },
        steps: [
          { bm: '1 hanya mempunyai satu faktor (bukan perdana dan bukan gubahan).', en: '1 has only one factor (neither prime nor composite).' },
          { bm: '2 mempunyai tepat dua faktor iaitu 1 dan 2 (nombor perdana terkecil).', en: '2 has exactly two factors, 1 and 2 (smallest prime number).' },
        ],
      },
      {
        id: 'y6-c1-q3',
        tpLevel: 4,
        prompt: {
          bm: 'Hitung 5 3/4 juta ÷ 5 dan nyatakan jawapan dalam perpuluhan juta.',
          en: 'Calculate 5 3/4 million ÷ 5 and state the answer in decimals of a million.',
        },
        promptMath: 'mixed(5,3,4) juta ÷ 5',
        options: [
          { bm: '1.05 juta', en: '1.05 million' },
          { bm: '1.15 juta', en: '1.15 million' },
          { bm: '1.25 juta', en: '1.25 million' },
          { bm: '1.35 juta', en: '1.35 million' },
        ],
        correctIndex: 1,
        explanation: {
          bm: '5 3/4 juta = 5 750 000. 5 750 000 ÷ 5 = 1 150 000 = 1.15 juta.',
          en: '5 3/4 million = 5 750 000. 5 750 000 ÷ 5 = 1 150 000 = 1.15 million.',
        },
        steps: [
          { bm: '5 3/4 juta = 5.75 juta.', en: '5 3/4 million = 5.75 million.' },
          { bm: '5.75 juta ÷ 5 = 1.15 juta.', en: '5.75 million ÷ 5 = 1.15 million.' },
        ],
      },
      {
        id: 'y6-c1-q4',
        tpLevel: 5,
        prompt: {
          bm: 'Berapakah bilangan nombor gubahan yang terdapat dari 11 hingga 20?',
          en: 'How many composite numbers are there from 11 to 20?',
        },
        options: [
          { bm: '4', en: '4' },
          { bm: '5', en: '5' },
          { bm: '6', en: '6' },
          { bm: '7', en: '7' },
        ],
        correctIndex: 2,
        explanation: {
          bm: 'Nombor perdana dalam julat 11 hingga 20 ialah 11, 13, 17, dan 19 (4 nombor). Bakinya 12, 14, 15, 16, 18, dan 20 ialah 6 nombor gubahan.',
          en: 'Prime numbers from 11 to 20 are 11, 13, 17, and 19 (4 numbers). The remaining 12, 14, 15, 16, 18, and 20 are 6 composite numbers.',
        },
        steps: [
          { bm: 'Kenal pasti nombor perdana (11, 13, 17, 19).', en: 'Identify the prime numbers (11, 13, 17, 19).' },
          { bm: 'Senaraikan nombor gubahan yang tinggal: 12, 14, 15, 16, 18, 20 (6 nombor).', en: 'List the remaining composite numbers: 12, 14, 15, 16, 18, 20 (6 numbers).' },
        ],
      },
      {
        id: 'y6-c1-q5',
        tpLevel: 6,
        prompt: {
          bm: 'Kilang A menghasilkan 3.6 juta mikrocip, manakala Kilang B menghasilkan 2/5 juta mikrocip kurang daripada Kilang A. Berapakah jumlah mikrocip yang dihasilkan oleh kedua-dua kilang?',
          en: 'Factory A produced 3.6 million microchips, while Factory B produced 2/5 million fewer microchips than Factory A. What is the total number of microchips produced by both factories?',
        },
        options: [
          { bm: '6 400 000', en: '6 400 000' },
          { bm: '6 800 000', en: '6 800 000' },
          { bm: '7 000 000', en: '7 000 000' },
          { bm: '7 600 000', en: '7 600 000' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Kilang A = 3 600 000. Kilang B = 3 600 000 - 400 000 = 3 200 000. Jumlah = 3 600 000 + 3 200 000 = 6 800 000.',
          en: 'Factory A = 3 600 000. Factory B = 3 600 000 - 400 000 = 3 200 000. Total = 3 600 000 + 3 200 000 = 6 800 000.',
        },
        steps: [
          { bm: 'Kilang B = 3 600 000 - 400 000 = 3 200 000.', en: 'Factory B = 3 600 000 - 400 000 = 3 200 000.' },
          { bm: 'Jumlah = 3 600 000 + 3 200 000 = 6 800 000.', en: 'Total = 3 600 000 + 3 200 000 = 6 800 000.' },
        ],
      },
    ],
  },
  {
    id: 'y6-c2',
    year: 6,
    strandId: 'fractions',
    kssrArea: 'numbers-ops',
    labId: 'fractions',
    dskpCode: '2.1 - 2.5',
    title: {
      bm: 'Pecahan, Perpuluhan & Peratus Lanjutan',
      en: 'Advanced Fractions, Decimals & Percentages',
    },
    subtitle: {
      bm: 'Pendaraban dan pembahagian pecahan, bahagi perpuluhan, serta peningkatan peratus melebihi 100%',
      en: 'Multiplying and dividing fractions, dividing decimals, and percentage changes over 100%',
    },
    learningObjectives: [
      {
        bm: 'Mendarab dan membahagi sebarang pecahan wajar, nombor bercampur, dan nombor bulat.',
        en: 'Multiply and divide any proper fractions, mixed numbers, and whole numbers.',
      },
      {
        bm: 'Membahagi nombor perpuluhan dengan perpuluhan sehingga tiga tempat perpuluhan.',
        en: 'Divide decimals by decimals up to three decimal places.',
      },
      {
        bm: 'Menyelesaikan masalah peningkatan dan penurunan peratus termasuk peratus melebihi 100%.',
        en: 'Solve percentage increase and decrease problems including percentages over 100%.',
      },
    ],
    estimatedMinutes: 35,
    notes: [
      {
        id: 'y6-c2-n1',
        heading: {
          bm: 'Pembahagian Pecahan dengan Salingan',
          en: 'Dividing Fractions Using the Reciprocal',
        },
        body: {
          bm: 'Untuk membahagi satu pecahan dengan pecahan lain atau nombor bulat, kekalkan pecahan pertama, tukar operasi ÷ kepada ×, dan songsangkan pecahan kedua (pengangka bertukar tempat dengan penyebut).',
          en: 'To divide one fraction by another fraction or whole number, keep the first fraction, change ÷ to ×, and flip the second fraction to its reciprocal (swap numerator and denominator).',
        },
        formula: 'frac(a,b) ÷ frac(c,d) = frac(a,b) × frac(d,c)',
        keyPoints: [
          {
            bm: 'Sentiasa tukar nombor bercampur kepada pecahan tak wajar dahulu sebelum mencari salingannya.',
            en: 'Always convert mixed numbers to improper fractions before taking the reciprocal.',
          },
        ],
      },
      {
        id: 'y6-c2-n2',
        heading: {
          bm: 'Pembahagian Perpuluhan dengan Perpuluhan',
          en: 'Dividing a Decimal by a Decimal',
        },
        body: {
          bm: 'Darabkan kedua-dua nombor yang dibahagi dan pembahagi dengan 10, 100, atau 1 000 yang sama sehingga pembahagi menjadi nombor bulat. Setelah itu, lakukan pembahagian bentuk lazim seperti biasa.',
          en: 'Multiply both dividend and divisor by the same power of 10 (10, 100, or 1 000) until the divisor becomes a whole number. Then perform standard long division as usual.',
        },
        formula: '18.48 ÷ 1.2 = 184.8 ÷ 12 = 15.4',
        lazim: {
          operator: '÷',
          top: '184.8',
          bottom: '12',
          result: '15.4',
          caption: {
            bm: 'Pembahagian selepas pembahagi 1.2 dijadikan nombor bulat 12.',
            en: 'Division after shifting divisor 1.2 to whole number 12.',
          },
        },
      },
      {
        id: 'y6-c2-n3',
        heading: {
          bm: 'Peningkatan & Penurunan Peratus (Melebihi 100%)',
          en: 'Percentage Increase & Decrease (Over 100%)',
        },
        body: {
          bm: 'Peningkatan peratus menambah peratus kenaikan kepada 100% nilai asal, manakala penurunan peratus menolak daripada 100%. Jika sesuatu kuantiti meningkat sebanyak 120%, nilai baharunya ialah 100% + 120% = 220% daripada nilai asal.',
          en: 'A percentage increase adds the growth percentage to 100% of the original value, while a percentage decrease subtracts from 100%. If a quantity increases by 120%, the new value is 100% + 120% = 220% of the original.',
        },
        table: {
          headers: [
            { bm: 'Nilai Asal', en: 'Original Value' },
            { bm: 'Perubahan', en: 'Change' },
            { bm: 'Nilai Baharu', en: 'New Value' },
          ],
          rows: [
            ['RM50', '+20% (120%)', 'RM60'],
            ['RM80', '-25% (75%)', 'RM60'],
            ['40', '+135% (235%)', '94'],
            ['RM80', '+150% (250%)', 'RM200'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        id: 'y6-c2-ex1',
        title: {
          bm: 'Membahagi Nombor Bercampur dengan Pecahan Wajar',
          en: 'Dividing a Mixed Number by a Proper Fraction',
        },
        problem: {
          bm: 'Hitung nilai bagi pembahagian pecahan berikut.',
          en: 'Calculate the value of the following fraction division.',
        },
        problemMath: 'mixed(2,1,2) ÷ frac(5,6)',
        tpLevel: 3,
        steps: [
          {
            title: { bm: 'Tukar kepada pecahan tak wajar', en: 'Convert to an improper fraction' },
            math: 'mixed(2,1,2) = frac(5,2)',
            explanation: {
              bm: '2 × 2 + 1 = 5 per 2.',
              en: '2 × 2 + 1 = 5 over 2.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
          {
            title: { bm: 'Darab dengan salingan', en: 'Multiply by the reciprocal' },
            math: 'frac(5,2) × frac(6,5) = frac(30,10) = 3',
            explanation: {
              bm: 'Permudahkan 5 dengan 5 dan 6 dengan 2 untuk mendapat 3.',
              en: 'Cancel 5 with 5 and divide 6 by 2 to get 3.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
        ],
        finalAnswer: { bm: '3', en: '3' },
        finalMath: '3',
      },
      {
        id: 'y6-c2-ex2',
        title: {
          bm: 'Membahagi Perpuluhan dengan Perpuluhan Dua Tempat',
          en: 'Dividing a Decimal by a Two-Decimal-Place Divisor',
        },
        problem: {
          bm: 'Selesaikan pembahagian perpuluhan ini.',
          en: 'Solve this decimal division.',
        },
        problemMath: '14.28 ÷ 0.35',
        tpLevel: 4,
        steps: [
          {
            title: { bm: 'Darab kedua-dua nombor dengan 100', en: 'Multiply both numbers by 100' },
            math: '(14.28 × 100) ÷ (0.35 × 100) = 1 428 ÷ 35',
            explanation: {
              bm: 'Anjak titik perpuluhan 2 tempat ke kanan supaya pembahagi menjadi 35.',
              en: 'Shift the decimal point 2 places right so the divisor becomes 35.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
          {
            title: { bm: 'Lakukan pembahagian', en: 'Perform the division' },
            math: '1 428 ÷ 35 = 40.8',
            explanation: {
              bm: '35 × 40 = 1 400, baki 28; 28.0 ÷ 35 = 0.8, jumlahnya 40.8.',
              en: '35 × 40 = 1 400, remainder 28; 28.0 ÷ 35 = 0.8, giving 40.8.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
        ],
        finalAnswer: { bm: '40.8', en: '40.8' },
        finalMath: '40.8',
      },
      {
        id: 'y6-c2-ex3',
        title: {
          bm: 'Masalah Peningkatan Peratus Melebihi 100%',
          en: 'Percentage Increase Over 100% Problem',
        },
        problem: {
          bm: 'Sebuah aplikasi pembelajaran mempunyai 40 pengguna pada bulan pertama. Pada bulan ketiga, bilangan penggunanya meningkat sebanyak 135%. Berapakah bilangan pengguna pada bulan ketiga?',
          en: 'A learning app had 40 users in Month 1. By Month 3, its user count increased by 135%. How many users did it have in Month 3?',
        },
        tpLevel: 5,
        steps: [
          {
            title: { bm: 'Hitung bilangan pengguna baharu yang bertambah', en: 'Calculate the increase in users' },
            math: '135% × 40 = 1.35 × 40 = 54',
            explanation: {
              bm: 'Pertambahan sebanyak 135% ialah 54 pengguna.',
              en: 'A 135% increase equals 54 additional users.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
          {
            title: { bm: 'Tambah kepada bilangan asal', en: 'Add to the original count' },
            math: '40 + 54 = 94 pengguna / users',
            explanation: {
              bm: 'Atau kira terus 235% × 40 = 94 pengguna.',
              en: 'Equivalently, compute 235% × 40 = 94 users.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
        ],
        finalAnswer: { bm: '94 orang pengguna', en: '94 users' },
        finalMath: '94',
      },
    ],
    tips: [
      {
        id: 'y6-c2-t1',
        kind: 'tip',
        title: { bm: 'Kaedah KTS untuk Bahagi Pecahan', en: 'Keep-Change-Flip for Dividing Fractions' },
        content: {
          bm: 'Kekalkan pecahan di sebelah kiri, Tukar ÷ menjadi ×, dan Songsangkan pecahan di sebelah kanan. Jangan sekali-kali menyongsangkan pecahan di sebelah kiri!',
          en: 'Keep the left fraction, Change ÷ to ×, and Flip the right fraction. Never flip the left fraction!',
        },
      },
      {
        id: 'y6-c2-t2',
        kind: 'mistake',
        title: { bm: 'Kesilapan Lazim: "Meningkat 150%" Disangka "Menjadi 150%"', en: 'Common Mistake: Confusing "Increases by 150%" with "Becomes 150%"' },
        content: {
          bm: 'Jika RM80 meningkat sebanyak 150%, nilai baharu ialah RM80 + RM120 = RM200 (250% daripada asal), bukannya RM120!',
          en: 'If RM80 increases by 150%, the new value is RM80 + RM120 = RM200 (250% of original), not RM120!',
        },
      },
      {
        id: 'y6-c2-t3',
        kind: 'kbat',
        title: { bm: 'Semak Pembahagian Perpuluhan dengan Pendaraban Semula', en: 'Verify Decimal Division by Multiplying Back' },
        content: {
          bm: 'Apabila membahagi dengan nombor perpuluhan yang lebih kecil daripada 1 (contohnya 0.45), hasil bahaginya sentiasa lebih besar daripada nombor asal.',
          en: 'Whenever you divide by a decimal smaller than 1 (such as 0.45), the quotient is always larger than the original dividend.',
        },
      },
    ],
    flashcards: [
      {
        id: 'y6-c2-fc1',
        front: { bm: 'Apakah salingan bagi 3/7 dan 4?', en: 'What are the reciprocals of 3/7 and 4?' },
        back: { bm: 'Salingan bagi 3/7 ialah 7/3; salingan bagi 4 (iaitu 4/1) ialah 1/4.', en: 'Reciprocal of 3/7 is 7/3; reciprocal of 4 (which is 4/1) is 1/4.' },
      },
      {
        id: 'y6-c2-fc2',
        front: { bm: 'Hitung 4/9 ÷ 8 dalam bentuk termudah.', en: 'Calculate 4/9 ÷ 8 in simplest form.' },
        frontMath: 'frac(4,9) ÷ 8',
        back: { bm: '1/18 (kerana 4/9 × 1/8 = 4/72 = 1/18).', en: '1/18 (because 4/9 × 1/8 = 4/72 = 1/18).' },
        backMath: 'frac(1,18)',
      },
      {
        id: 'y6-c2-fc3',
        front: { bm: 'Bagaimana menyelesaikan 9.45 ÷ 0.45?', en: 'How do you solve 9.45 ÷ 0.45?' },
        frontMath: '9.45 ÷ 0.45',
        back: { bm: 'Darab kedua-duanya dengan 100 menjadi 945 ÷ 45 = 21.', en: 'Multiply both by 100 to get 945 ÷ 45 = 21.' },
        backMath: '21',
      },
      {
        id: 'y6-c2-fc4',
        front: { bm: 'Formula peratus peningkatan', en: 'Formula for percentage increase' },
        back: { bm: '(Nilai Baharu - Nilai Asal) ÷ Nilai Asal × 100%.', en: '(New Value - Original Value) ÷ Original Value × 100%.' },
      },
    ],
    quiz: [
      {
        id: 'y6-c2-q1',
        tpLevel: 2,
        prompt: {
          bm: 'Hitung hasil bahagi di bawah dalam bentuk termudah.',
          en: 'Calculate the quotient below in simplest form.',
        },
        promptMath: 'frac(4,9) ÷ 8',
        options: [
          { bm: '1/18', en: '1/18' },
          { bm: '1/9', en: '1/9' },
          { bm: '2/9', en: '2/9' },
          { bm: '32/9', en: '32/9' },
        ],
        optionMaths: ['frac(1,18)', 'frac(1,9)', 'frac(2,9)', 'frac(32,9)'],
        correctIndex: 0,
        explanation: {
          bm: '4/9 ÷ 8 = 4/9 × 1/8 = 4/72 = 1/18.',
          en: '4/9 ÷ 8 = 4/9 × 1/8 = 4/72 = 1/18.',
        },
        steps: [
          { bm: 'Darab dengan salingan 8 iaitu 1/8: 4/9 × 1/8.', en: 'Multiply by the reciprocal of 8, which is 1/8: 4/9 × 1/8.' },
          { bm: 'Permudahkan 4/72 kepada 1/18.', en: 'Simplify 4/72 to 1/18.' },
        ],
      },
      {
        id: 'y6-c2-q2',
        tpLevel: 3,
        prompt: {
          bm: 'Selesaikan ayat matematik pecahan berikut.',
          en: 'Solve the following fraction expression.',
        },
        promptMath: 'mixed(1,4,5) ÷ frac(3,10)',
        options: [
          { bm: '3', en: '3' },
          { bm: '5', en: '5' },
          { bm: '6', en: '6' },
          { bm: '9', en: '9' },
        ],
        correctIndex: 2,
        explanation: {
          bm: '1 4/5 = 9/5. 9/5 ÷ 3/10 = 9/5 × 10/3 = 90/15 = 6.',
          en: '1 4/5 = 9/5. 9/5 ÷ 3/10 = 9/5 × 10/3 = 90/15 = 6.',
        },
        steps: [
          { bm: 'Tukar 1 4/5 kepada pecahan tak wajar 9/5.', en: 'Convert 1 4/5 to improper fraction 9/5.' },
          { bm: '9/5 × 10/3 = 90/15 = 6.', en: '9/5 × 10/3 = 90/15 = 6.' },
        ],
      },
      {
        id: 'y6-c2-q3',
        tpLevel: 4,
        prompt: {
          bm: 'Hitung 9.45 ÷ 0.45.',
          en: 'Calculate 9.45 ÷ 0.45.',
        },
        options: [
          { bm: '2.1', en: '2.1' },
          { bm: '19', en: '19' },
          { bm: '21', en: '21' },
          { bm: '210', en: '210' },
        ],
        correctIndex: 2,
        explanation: {
          bm: '9.45 ÷ 0.45 = 945 ÷ 45 = 21.',
          en: '9.45 ÷ 0.45 = 945 ÷ 45 = 21.',
        },
        steps: [
          { bm: 'Darab kedua-dua nombor dengan 100: 945 ÷ 45.', en: 'Multiply both numbers by 100: 945 ÷ 45.' },
          { bm: '945 ÷ 45 = 21.', en: '945 ÷ 45 = 21.' },
        ],
      },
      {
        id: 'y6-c2-q4',
        tpLevel: 5,
        prompt: {
          bm: 'Harga sehelai jaket meningkat daripada RM80 kepada RM200. Berapakah peratus peningkatan harganya?',
          en: 'The price of a jacket increased from RM80 to RM200. What is the percentage increase in its price?',
        },
        options: [
          { bm: '120%', en: '120%' },
          { bm: '150%', en: '150%' },
          { bm: '200%', en: '200%' },
          { bm: '250%', en: '250%' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Peningkatan = RM200 - RM80 = RM120. Peratus peningkatan = (120 ÷ 80) × 100% = 150%.',
          en: 'Increase = RM200 - RM80 = RM120. Percentage increase = (120 ÷ 80) × 100% = 150%.',
        },
        steps: [
          { bm: 'Kenaikan harga = RM200 - RM80 = RM120.', en: 'Price increase = RM200 - RM80 = RM120.' },
          { bm: '(120 ÷ 80) × 100% = 150%.', en: '(120 ÷ 80) × 100% = 150%.' },
        ],
      },
      {
        id: 'y6-c2-q5',
        tpLevel: 6,
        prompt: {
          bm: 'Sebuah tangki yang 3/4 penuh mengandungi 24.3 l air. Jika tangki itu diisi penuh dan semua airnya dituang sama banyak ke dalam botol bersaiz 0.45 l, berapakah bilangan botol yang dapat diisi penuh?',
          en: 'A tank that is 3/4 full contains 24.3 l of water. If the tank is filled completely and all the water is poured equally into 0.45 l bottles, how many bottles can be filled?',
        },
        options: [
          { bm: '54', en: '54' },
          { bm: '64', en: '64' },
          { bm: '72', en: '72' },
          { bm: '80', en: '80' },
        ],
        correctIndex: 2,
        explanation: {
          bm: 'Kapasiti penuh tangki = 24.3 ÷ 3/4 = 24.3 × 4/3 = 32.4 l. Bilangan botol = 32.4 ÷ 0.45 = 3 240 ÷ 45 = 72 botol.',
          en: 'Full tank capacity = 24.3 ÷ 3/4 = 24.3 × 4/3 = 32.4 l. Number of bottles = 32.4 ÷ 0.45 = 3 240 ÷ 45 = 72 bottles.',
        },
        steps: [
          { bm: 'Kapasiti penuh = 24.3 × 4/3 = 32.4 l.', en: 'Full capacity = 24.3 × 4/3 = 32.4 l.' },
          { bm: '32.4 ÷ 0.45 = 3 240 ÷ 45 = 72 botol.', en: '32.4 ÷ 0.45 = 3 240 ÷ 45 = 72 bottles.' },
        ],
      },
    ],
  },
  {
    id: 'y6-c3',
    year: 6,
    strandId: 'money',
    kssrArea: 'numbers-ops',
    labId: 'ringgit',
    dskpCode: '3.1 - 3.3',
    title: {
      bm: 'Wang: Untung, Rugi, Diskaun, Rebat, Cukai, Insurans & Takaful',
      en: 'Money: Profit, Loss, Discount, Rebate, Tax, Insurance & Takaful',
    },
    subtitle: {
      bm: 'Harga kos dan harga jual, bil dan invois, cukai perkhidmatan, aset, liabiliti, insurans, dan takaful',
      en: 'Cost and selling price, bills and invoices, service tax, assets, liabilities, insurance, and takaful',
    },
    learningObjectives: [
      {
        bm: 'Mengira harga kos, harga jual, untung, rugi, diskaun, dan rebat.',
        en: 'Calculate cost price, selling price, profit, loss, discount, and rebate.',
      },
      {
        bm: 'Menghitung jumlah bayaran pada bil dan invois termasuk cukai perkhidmatan.',
        en: 'Compute total payable amounts on bills and invoices including service tax.',
      },
      {
        bm: 'Menerangkan peranan aset, liabiliti, insurans, dan takaful dalam pengurusan risiko kewangan.',
        en: 'Explain the roles of assets, liabilities, insurance, and takaful in managing financial risk.',
      },
    ],
    estimatedMinutes: 30,
    notes: [
      {
        id: 'y6-c3-n1',
        heading: {
          bm: 'Harga Kos, Harga Jual, Untung, Rugi, Diskaun & Rebat',
          en: 'Cost Price, Selling Price, Profit, Loss, Discount & Rebate',
        },
        body: {
          bm: 'Untung berlaku apabila harga jual melebihi harga kos, manakala rugi berlaku apabila harga jual lebih rendah daripada harga kos. Diskaun ialah pengurangan peratus daripada harga asal, manakala rebat ialah potongan nilai tetap selepas pembelian.',
          en: 'Profit occurs when selling price exceeds cost price, whereas loss occurs when selling price is lower than cost price. Discount is a percentage reduction on marked price, while rebate is a fixed-amount deduction.',
        },
        formula: '% Untung / Profit = frac(Untung, Harga Kos) × 100%',
        keyPoints: [
          {
            bm: 'Peratus untung dan peratus rugi sentiasa dikira berdasarkan harga kos.',
            en: 'Profit percentage and loss percentage are always calculated on the cost price.',
          },
          {
            bm: 'Harga selepas diskaun 25% bermaksud pembeli membayar 75% daripada harga bertanda.',
            en: 'A 25% discount means the buyer pays 75% of the marked price.',
          },
        ],
      },
      {
        id: 'y6-c3-n2',
        heading: {
          bm: 'Bil, Invois & Cukai Perkhidmatan',
          en: 'Bills, Invoices & Service Tax',
        },
        body: {
          bm: 'Invois ialah dokumen tuntutan bayaran daripada penjual kepada pembeli yang menyenaraikan kuantiti, harga seunit, jumlah kecil, diskaun, serta cukai perkhidmatan (contohnya 6%) untuk menghasilkan jumlah keseluruhan perlu dibayar.',
          en: 'An invoice is a billing document from seller to buyer listing quantity, unit price, subtotal, discounts, and service tax (e.g., 6%) to arrive at the final amount payable.',
        },
        table: {
          headers: [
            { bm: 'Butiran Invois', en: 'Invoice Item' },
            { bm: 'Pengiraan', en: 'Calculation' },
            { bm: 'Jumlah (RM)', en: 'Amount (RM)' },
          ],
          rows: [
            ['2 Kemeja / Shirts @ RM45', '2 × 45.00', '90.00'],
            ['3 Tali leher / Ties @ RM20', '3 × 20.00', '60.00'],
            ['Jumlah kecil / Subtotal', '90.00 + 60.00', '150.00'],
            ['Cukai Perkhidmatan / Service Tax (6%)', '6% × 150.00', '9.00'],
            ['Jumlah Perlu Dibayar / Total Payable', '150.00 + 9.00', '159.00'],
          ],
        },
      },
      {
        id: 'y6-c3-n3',
        heading: {
          bm: 'Aset, Liabiliti, Insurans & Takaful',
          en: 'Assets, Liabilities, Insurance & Takaful',
        },
        body: {
          bm: 'Aset ialah harta yang dimiliki (seperti wang simpanan dan rumah), manakala liabiliti ialah tanggungan atau hutang (seperti pinjaman bank). Insurans dan takaful melindungi individu daripada beban kewangan akibat kemalangan, penyakit, atau kerosakan harta.',
          en: 'Assets are resources owned (such as savings and property), while liabilities are financial obligations or debts (such as bank loans). Insurance and takaful protect individuals against financial hardship from accidents, illness, or property damage.',
        },
        keyPoints: [
          {
            bm: 'Insurans konvensional memindahkan risiko kepada syarikat insurans, manakala takaful berasaskan prinsip syariah iaitu sumbangan ikhlas (tabarru’) dan saling membantu sesama peserta.',
            en: 'Conventional insurance transfers risk to an insurer, whereas takaful is Shariah-compliant and based on mutual assistance and tabarru’ contributions among participants.',
          },
        ],
      },
    ],
    workedExamples: [
      {
        id: 'y6-c3-ex1',
        title: {
          bm: 'Mengira Harga Akhir dengan Diskaun dan Rebat',
          en: 'Calculating Final Price with Discount and Rebate',
        },
        problem: {
          bm: 'Harga bertanda sehelai jaket ialah RM180. Jaket itu diberi diskaun 25% serta rebat baucar sebanyak RM15. Berapakah harga akhir yang perlu dibayar?',
          en: 'The marked price of a jacket is RM180. It has a 25% discount plus a RM15 voucher rebate. What is the final price payable?',
        },
        tpLevel: 3,
        steps: [
          {
            title: { bm: 'Hitung harga selepas diskaun 25%', en: 'Calculate price after 25% discount' },
            math: '75% × RM180 = RM135',
            explanation: {
              bm: 'Diskaun ialah 25% × RM180 = RM45; RM180 - RM45 = RM135.',
              en: 'Discount is 25% × RM180 = RM45; RM180 - RM45 = RM135.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
          {
            title: { bm: 'Tolak rebat RM15', en: 'Subtract the RM15 rebate' },
            math: 'RM135 - RM15 = RM120',
            explanation: {
              bm: 'Rebat ditolak daripada harga selepas diskaun.',
              en: 'The rebate is deducted from the discounted price.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
        ],
        finalAnswer: { bm: 'RM120', en: 'RM120' },
        finalMath: 'RM120',
      },
      {
        id: 'y6-c3-ex2',
        title: {
          bm: 'Menentukan Harga Jual daripada Peratus Untung',
          en: 'Finding Selling Price from Profit Percentage',
        },
        problem: {
          bm: 'Harga kos sebuah basikal ialah RM640. Penjual ingin memperoleh keuntungan sebanyak 25%. Berapakah harga jual basikal tersebut?',
          en: 'The cost price of a bicycle is RM640. The seller wants a 25% profit. What should the selling price be?',
        },
        tpLevel: 4,
        steps: [
          {
            title: { bm: 'Hitung nilai keuntungan', en: 'Calculate the profit amount' },
            math: '25% × RM640 = RM160',
            explanation: {
              bm: 'Keuntungan dikira atas harga kos RM640.',
              en: 'Profit is calculated on the cost price of RM640.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
          {
            title: { bm: 'Tambah keuntungan kepada harga kos', en: 'Add profit to cost price' },
            math: 'RM640 + RM160 = RM800',
            explanation: {
              bm: 'Harga jual = Harga kos + Untung.',
              en: 'Selling price = Cost price + Profit.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
        ],
        finalAnswer: { bm: 'RM800', en: 'RM800' },
        finalMath: 'RM800',
      },
      {
        id: 'y6-c3-ex3',
        title: {
          bm: 'Menyelesaikan Bil Restoran dengan Diskaun dan Cukai Perkhidmatan',
          en: 'Computing a Restaurant Bill with Discount and Service Tax',
        },
        problem: {
          bm: 'Jumlah bil makanan sebuah keluarga ialah RM250.00. Mereka mendapat diskaun ahli 20% dan kemudian dikenakan cukai perkhidmatan 6% ke atas jumlah selepas diskaun. Hitung jumlah bayaran akhir.',
          en: 'A family’s food bill subtotal is RM250.00. They receive a 20% member discount and then pay 6% service tax on the discounted amount. Calculate the final bill.',
        },
        tpLevel: 5,
        steps: [
          {
            title: { bm: 'Hitung jumlah selepas diskaun 20%', en: 'Calculate amount after 20% discount' },
            math: '80% × RM250.00 = RM200.00',
            explanation: {
              bm: 'Diskaun 20% ialah RM50.00, jadi bakinya RM200.00.',
              en: 'A 20% discount is RM50.00, leaving RM200.00.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
          {
            title: { bm: 'Tambah cukai perkhidmatan 6%', en: 'Add 6% service tax' },
            math: 'RM200.00 + (6% × RM200.00) = RM200.00 + RM12.00 = RM212.00',
            explanation: {
              bm: 'Cukai 6% daripada RM200.00 ialah RM12.00.',
              en: '6% tax on RM200.00 is RM12.00.',
            },
            markHint: { bm: '2 markah', en: '2 marks' },
          },
        ],
        finalAnswer: { bm: 'RM212.00', en: 'RM212.00' },
        finalMath: 'RM212.00',
      },
    ],
    tips: [
      {
        id: 'y6-c3-t1',
        kind: 'tip',
        title: { bm: 'Gunakan Pelengkap 100% untuk Diskaun Pantas', en: 'Use the 100% Complement for Fast Discounts' },
        content: {
          bm: 'Daripada mengira nilai diskaun lalu menolak, darab terus dengan peratus yang perlu dibayar (contohnya diskaun 15% bermakna bayar 85%).',
          en: 'Instead of computing the discount and then subtracting, multiply directly by the percentage paid (e.g., 15% discount means paying 85%).',
        },
      },
      {
        id: 'y6-c3-t2',
        kind: 'mistake',
        title: { bm: 'Kesilapan Lazim: Mengira % Untung atas Harga Jual', en: 'Common Mistake: Calculating Profit % on Selling Price' },
        content: {
          bm: 'Penyebut bagi rumus peratus untung atau peratus rugi mestilah sentiasa harga kos (modal asal), bukan harga jual.',
          en: 'The denominator for profit percentage or loss percentage must always be the cost price, never the selling price.',
        },
      },
      {
        id: 'y6-c3-t3',
        kind: 'kbat',
        title: { bm: 'Pecahkan Jualan Berkelompok dalam Soalan Perniagaan', en: 'Break Down Batched Sales in Business Problems' },
        content: {
          bm: 'Apabila peniaga menjual baki stok pada harga berbeza (contohnya harga diskaun), hitung jumlah hasil jualan kesemua kelompok dahulu sebelum membandingkannya dengan jumlah harga kos.',
          en: 'When a trader sells remaining stock at a different price, compute total revenue across all batches first before comparing with total cost price.',
        },
      },
    ],
    flashcards: [
      {
        id: 'y6-c3-fc1',
        front: { bm: 'Bezakan diskaun dengan rebat.', en: 'Distinguish discount from rebate.' },
        back: { bm: 'Diskaun ialah potongan peratus pada harga barang; rebat ialah potongan amaun wang tetap selepas atau semasa bayaran.', en: 'Discount is a percentage reduction on price; rebate is a fixed cash deduction on the bill.' },
      },
      {
        id: 'y6-c3-fc2',
        front: { bm: 'Apakah itu aset dan liabiliti?', en: 'What are assets and liabilities?' },
        back: { bm: 'Aset ialah harta yang dimiliki (tunai, hartanah); liabiliti ialah hutang atau tanggungan.', en: 'Assets are items of value owned (cash, property); liabilities are debts or obligations owed.' },
      },
      {
        id: 'y6-c3-fc3',
        front: { bm: 'Mengapakah kita perlukan insurans atau takaful?', en: 'Why do we need insurance or takaful?' },
        back: { bm: 'Untuk melindungi diri dan keluarga daripada beban kewangan akibat risiko atau musibah luar jangka.', en: 'To protect ourselves and families from severe financial loss caused by unexpected risks or mishaps.' },
      },
      {
        id: 'y6-c3-fc4',
        front: { bm: 'Formula peratus rugi', en: 'Formula for loss percentage' },
        back: { bm: '(Rugi ÷ Harga Kos) × 100%.', en: '(Loss ÷ Cost Price) × 100%.' },
      },
    ],
    quiz: [
      {
        id: 'y6-c3-q1',
        tpLevel: 2,
        prompt: {
          bm: 'Pernyataan manakah yang menerangkan perbezaan antara diskaun dengan rebat?',
          en: 'Which statement correctly describes the difference between a discount and a rebate?',
        },
        options: [
          { bm: 'Diskaun ialah cukai tambahan, manakala rebat ialah keuntungan', en: 'Discount is an extra tax, while rebate is profit' },
          { bm: 'Diskaun ialah pengurangan harga bertanda, manakala rebat ialah potongan amaun tetap daripada jumlah bayaran', en: 'Discount reduces the marked price, while rebate deducts a fixed amount from the payment' },
          { bm: 'Kedua-duanya menambah jumlah bil pelanggan', en: 'Both increase the customer’s bill' },
          { bm: 'Rebat hanya diberikan kepada peniaga yang rugi', en: 'Rebate is only given to sellers who suffer a loss' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Diskaun mengurangkan harga jualan (lazimnya dalam peratus), manakala rebat memotong amaun tetap daripada jumlah bayaran.',
          en: 'A discount lowers the selling price (usually by percentage), whereas a rebate deducts a fixed amount from the total payment.',
        },
        steps: [
          { bm: 'Diskaun mengurangkan harga bertanda barang.', en: 'A discount reduces the marked price of an item.' },
          { bm: 'Rebat menolak amaun wang tetap daripada jumlah bil.', en: 'A rebate deducts a fixed cash amount from the total bill.' },
        ],
      },
      {
        id: 'y6-c3-q2',
        tpLevel: 3,
        prompt: {
          bm: 'Sebuah kamera dibeli dengan harga kos RM450 dan dijual pada harga RM396. Hitung peratus ruginya.',
          en: 'A camera was bought at a cost price of RM450 and sold for RM396. Calculate the percentage loss.',
        },
        options: [
          { bm: '10%', en: '10%' },
          { bm: '12%', en: '12%' },
          { bm: '13.6%', en: '13.6%' },
          { bm: '15%', en: '15%' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Rugi = RM450 - RM396 = RM54. Peratus rugi = (54 ÷ 450) × 100% = 12%.',
          en: 'Loss = RM450 - RM396 = RM54. Percentage loss = (54 ÷ 450) × 100% = 12%.',
        },
        steps: [
          { bm: 'Rugi = RM450 - RM396 = RM54.', en: 'Loss = RM450 - RM396 = RM54.' },
          { bm: 'Peratus rugi = (54 ÷ 450) × 100% = 12%.', en: 'Loss % = (54 ÷ 450) × 100% = 12%.' },
        ],
      },
      {
        id: 'y6-c3-q3',
        tpLevel: 4,
        prompt: {
          bm: 'Harga asal sebuah pencetak ialah RM320. Selepas diskaun 15%, berapakah harga jualnya?',
          en: 'The original price of a printer is RM320. After a 15% discount, what is its selling price?',
        },
        options: [
          { bm: 'RM268', en: 'RM268' },
          { bm: 'RM272', en: 'RM272' },
          { bm: 'RM280', en: 'RM280' },
          { bm: 'RM305', en: 'RM305' },
        ],
        correctIndex: 1,
        explanation: {
          bm: '85% × RM320 = RM272 (atau RM320 - RM48 = RM272).',
          en: '85% × RM320 = RM272 (or RM320 - RM48 = RM272).',
        },
        steps: [
          { bm: 'Diskaun = 15% × RM320 = RM48.', en: 'Discount = 15% × RM320 = RM48.' },
          { bm: 'Harga jual = RM320 - RM48 = RM272.', en: 'Selling price = RM320 - RM48 = RM272.' },
        ],
      },
      {
        id: 'y6-c3-q4',
        tpLevel: 5,
        prompt: {
          bm: 'Satu invois menyenaraikan 4 buah kerusi pada harga RM75 sebuah dan 1 buah meja pada harga RM500. Jika cukai perkhidmatan 6% dikenakan, berapakah jumlah bayaran bil itu?',
          en: 'An invoice lists 4 chairs at RM75 each and 1 table at RM500. If 6% service tax is charged, what is the total payable amount?',
        },
        options: [
          { bm: 'RM800', en: 'RM800' },
          { bm: 'RM836', en: 'RM836' },
          { bm: 'RM848', en: 'RM848' },
          { bm: 'RM860', en: 'RM860' },
        ],
        correctIndex: 2,
        explanation: {
          bm: 'Jumlah kecil = (4 × 75) + 500 = RM800. Cukai 6% = RM48. Jumlah bil = RM800 + RM48 = RM848.',
          en: 'Subtotal = (4 × 75) + 500 = RM800. 6% tax = RM48. Total bill = RM800 + RM48 = RM848.',
        },
        steps: [
          { bm: 'Jumlah kecil = RM300 + RM500 = RM800.', en: 'Subtotal = RM300 + RM500 = RM800.' },
          { bm: 'Cukai 6% = RM48; jumlah akhir = RM800 + RM48 = RM848.', en: '6% tax = RM48; final bill = RM800 + RM48 = RM848.' },
        ],
      },
      {
        id: 'y6-c3-q5',
        tpLevel: 6,
        prompt: {
          bm: 'Seorang peniaga membeli 20 helai baju dengan jumlah kos RM700. Dia menjual 15 helai pada harga RM50 sehelai dan baki 5 helai pada harga RM32 sehelai. Hitung peratus keuntungan keseluruhannya.',
          en: 'A trader bought 20 shirts for a total cost of RM700. He sold 15 shirts at RM50 each and the remaining 5 shirts at RM32 each. Calculate his overall profit percentage.',
        },
        options: [
          { bm: '21%', en: '21%' },
          { bm: '25%', en: '25%' },
          { bm: '30%', en: '30%' },
          { bm: '35%', en: '35%' },
        ],
        correctIndex: 2,
        explanation: {
          bm: 'Jumlah jualan = (15 × 50) + (5 × 32) = 750 + 160 = RM910. Untung = 910 - 700 = RM210. Peratus untung = (210 ÷ 700) × 100% = 30%.',
          en: 'Total revenue = (15 × 50) + (5 × 32) = 750 + 160 = RM910. Profit = 910 - 700 = RM210. Profit % = (210 ÷ 700) × 100% = 30%.',
        },
        steps: [
          { bm: 'Jumlah jualan = RM750 + RM160 = RM910.', en: 'Total revenue = RM750 + RM160 = RM910.' },
          { bm: 'Untung = RM910 - RM700 = RM210; (210 ÷ 700) × 100% = 30%.', en: 'Profit = RM910 - RM700 = RM210; (210 ÷ 700) × 100% = 30%.' },
        ],
      },
    ],
  },
  {
    id: 'y6-c4',
    year: 6,
    strandId: 'time',
    kssrArea: 'measurement-geometry',
    labId: 'clock',
    dskpCode: '4.1 - 4.2',
    title: {
      bm: 'Masa dan Waktu: Zon Masa Dunia & Beza Waktu',
      en: 'Time: World Time Zones & Time Differences',
    },
    subtitle: {
      bm: 'Memahami zon masa UTC, mengira beza waktu antara bandar dunia, dan masalah penerbangan merentas tarikh',
      en: 'Understanding UTC time zones, calculating time differences across world cities, and cross-date flight problems',
    },
    learningObjectives: [
      {
        bm: 'Mengenal pasti punca perbezaan waktu dunia berdasarkan putaran Bumi.',
        en: 'Identify why world time zones differ based on Earth’s rotation.',
      },
      {
        bm: 'Menentukan waktu dan hari di sesuatu bandar berdasarkan zon masa UTC.',
        en: 'Determine the local time and day of a city using UTC offsets.',
      },
      {
        bm: 'Menyelesaikan masalah perjalanan dan komunikasi antarabangsa melibatkan zon masa.',
        en: 'Solve international travel and communication problems involving time zones.',
      },
    ],
    estimatedMinutes: 25,
    notes: [
      {
        id: 'y6-c4-n1',
        heading: {
          bm: 'Zon Masa Dunia (UTC / GMT)',
          en: 'World Time Zones (UTC / GMT)',
        },
        body: {
          bm: 'Bumi berputar dari barat ke timur, mengambil masa 24 jam untuk satu putaran lengkap 360° (bersamaan 15° longitud setiap 1 jam). Bandar di sebelah timur mempunyai waktu yang lebih awal (tambah jam), manakala bandar di sebelah barat mempunyai waktu yang lebih lewat (tolak jam).',
          en: 'The Earth rotates from west to east, taking 24 hours for a full 360° turn (15° of longitude per hour). Cities to the east are ahead in time (add hours), while cities to the west are behind in time (subtract hours).',
        },
        keyPoints: [
          {
            bm: 'Malaysia menggunakan Waktu Piawai Malaysia iaitu UTC+8 (8 jam lebih awal daripada London UTC+0).',
            en: 'Malaysia uses Malaysian Standard Time at UTC+8 (8 hours ahead of London UTC+0).',
          },
        ],
      },
      {
        id: 'y6-c4-n2',
        heading: {
          bm: 'Jadual Rujukan Zon Masa Bandar Utama',
          en: 'Reference Table of Major City Time Zones',
        },
        body: {
          bm: 'Untuk mencari beza waktu antara dua bandar, tolakkan nilai offset UTC bandar kedua daripada bandar pertama pada garis nombor masa.',
          en: 'To find the time difference between two cities, subtract the UTC offsets on the time number line.',
        },
        formula: 'Beza Waktu / Time Difference = UTC_B - UTC_A',
        table: {
          headers: [
            { bm: 'Bandar', en: 'City' },
            { bm: 'Zon Masa', en: 'Time Zone' },
            { bm: 'Beza dari Kuala Lumpur', en: 'Difference from Kuala Lumpur' },
          ],
          rows: [
            ['New York', 'UTC-5', '-13 jam / hours'],
            ['London', 'UTC+0', '-8 jam / hours'],
            ['Dubai', 'UTC+4', '-4 jam / hours'],
            ['Kuala Lumpur', 'UTC+8', '0 jam / hours'],
            ['Tokyo', 'UTC+9', '+1 jam / hour'],
            ['Sydney', 'UTC+10', '+2 jam / hours'],
          ],
        },
      },
      {
        id: 'y6-c4-n3',
        heading: {
          bm: 'Masalah Penerbangan Merentas Zon Masa',
          en: 'Flight Problems Across Time Zones',
        },
        body: {
          bm: 'Cara paling selamat mengira waktu ketibaan penerbangan ialah menukarkan waktu berlepas kepada waktu tempatan destinasi terlebih dahulu, kemudian tambahkan tempoh penerbangan. Jika jumlah jam mencapai atau melebihi 24:00, tolak 24 jam dan anjak kepada hari berikutnya.',
          en: 'The safest way to calculate flight arrival time is to convert the departure time into the destination’s local time first, then add the flight duration. If total hours reach or exceed 24:00, subtract 24 hours and advance to the next day.',
        },
        formula: 'Waktu Tiba = Waktu Berlepas (dalam zon destinasi) + Tempoh Penerbangan',
      },
    ],
    workedExamples: [
      {
        id: 'y6-c4-ex1',
        title: {
          bm: 'Menentukan Waktu di London dari Kuala Lumpur',
          en: 'Finding London Time from Kuala Lumpur',
        },
        problem: {
          bm: 'Jika waktu di Kuala Lumpur (UTC+8) ialah jam 14:30 hari Isnin, pukul berapakah di London (UTC+0)?',
          en: 'If the time in Kuala Lumpur (UTC+8) is 14:30 on Monday, what time is it in London (UTC+0)?',
        },
        tpLevel: 3,
        steps: [
          {
            title: { bm: 'Tentukan beza waktu', en: 'Determine the time difference' },
            math: '8 - 0 = 8 jam lewat / hours behind',
            explanation: {
              bm: 'London berada di barat Kuala Lumpur, jadi tolak 8 jam.',
              en: 'London is west of Kuala Lumpur, so subtract 8 hours.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
          {
            title: { bm: 'Tolak 8 jam daripada 14:30', en: 'Subtract 8 hours from 14:30' },
            math: '14:30 - 8 jam / h = 06:30 Isnin / Monday',
            explanation: {
              bm: 'Harinya masih hari Isnin.',
              en: 'The day remains Monday.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
        ],
        finalAnswer: { bm: '06:30 (6:30 pagi), Isnin', en: '06:30 (6:30 a.m.), Monday' },
        finalMath: '06:30',
      },
      {
        id: 'y6-c4-ex2',
        title: {
          bm: 'Membandingkan Tokyo, Dubai, dan Sydney',
          en: 'Comparing Tokyo, Dubai, and Sydney',
        },
        problem: {
          bm: 'Apabila waktu di Tokyo (UTC+9) ialah 21:15 hari Selasa, nyatakan waktu dan hari di Dubai (UTC+4) dan Sydney (UTC+10).',
          en: 'When the time in Tokyo (UTC+9) is 21:15 on Tuesday, state the time and day in Dubai (UTC+4) and Sydney (UTC+10).',
        },
        tpLevel: 4,
        steps: [
          {
            title: { bm: 'Waktu di Dubai (5 jam lewat)', en: 'Time in Dubai (5 hours behind)' },
            math: '21:15 - 5 jam / h = 16:15 Selasa / Tuesday',
            explanation: {
              bm: '9 - 4 = 5 jam ke belakang.',
              en: '9 - 4 = 5 hours behind.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
          {
            title: { bm: 'Waktu di Sydney (1 jam awal)', en: 'Time in Sydney (1 hour ahead)' },
            math: '21:15 + 1 jam / h = 22:15 Selasa / Tuesday',
            explanation: {
              bm: '10 - 9 = 1 jam ke hadapan.',
              en: '10 - 9 = 1 hour ahead.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
        ],
        finalAnswer: { bm: 'Dubai: 16:15 Selasa; Sydney: 22:15 Selasa', en: 'Dubai: 16:15 Tuesday; Sydney: 22:15 Tuesday' },
        finalMath: '16:15, 22:15',
      },
      {
        id: 'y6-c4-ex3',
        title: {
          bm: 'Penerbangan Merentas Hari ke Dubai',
          en: 'Overnight Flight to Dubai',
        },
        problem: {
          bm: 'Sebuah pesawat berlepas dari Kuala Lumpur (UTC+8) pada jam 23:20 hari Jumaat menuju ke Dubai (UTC+4). Tempoh penerbangan ialah 7 jam 45 minit. Pukul berapakah dan hari apakah pesawat itu tiba mengikut waktu tempatan Dubai?',
          en: 'A flight departs Kuala Lumpur (UTC+8) at 23:20 on Friday for Dubai (UTC+4). The flight duration is 7 hours 45 minutes. What is the arrival time and day in Dubai local time?',
        },
        tpLevel: 5,
        steps: [
          {
            title: { bm: 'Tukar waktu berlepas kepada waktu Dubai', en: 'Convert departure time to Dubai time' },
            math: '23:20 - 4 jam / h = 19:20 Jumaat / Friday',
            explanation: {
              bm: 'Dubai (UTC+4) adalah 4 jam lewat berbanding Kuala Lumpur (UTC+8).',
              en: 'Dubai (UTC+4) is 4 hours behind Kuala Lumpur (UTC+8).',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
          {
            title: { bm: 'Tambah tempoh penerbangan', en: 'Add flight duration' },
            math: '19:20 + 7 jam 45 min = 26:65 = 27:05 -> 03:05 Sabtu / Saturday',
            explanation: {
              bm: 'Melepasi jam 24:00 bermaksud beralih ke hari Sabtu.',
              en: 'Passing 24:00 advances the day to Saturday.',
            },
            markHint: { bm: '2 markah', en: '2 marks' },
          },
        ],
        finalAnswer: { bm: '03:05 pagi, hari Sabtu', en: '03:05 a.m., Saturday' },
        finalMath: '03:05',
      },
    ],
    tips: [
      {
        id: 'y6-c4-t1',
        kind: 'tip',
        title: { bm: 'Lukis Garis Nombor Zon Masa UTC', en: 'Draw a UTC Time Zone Number Line' },
        content: {
          bm: 'Apabila mengira beza waktu antara zon negatif (seperti UTC-5) dengan zon positif (seperti UTC+8), letakkan kedua-duanya di atas garis nombor. Jaraknya ialah 5 + 8 = 13 jam!',
          en: 'When finding the difference between a negative zone (like UTC-5) and a positive zone (like UTC+8), plot both on a number line. Their distance is 5 + 8 = 13 hours!',
        },
      },
      {
        id: 'y6-c4-t2',
        kind: 'mistake',
        title: { bm: 'Kesilapan Lazim: Terlupa Menukar Hari Apabila Melintasi 00:00', en: 'Common Mistake: Forgetting to Update the Day Across Midnight' },
        content: {
          bm: 'Sentiasa semak sama ada penambahan melepasi 24:00 (hari bertambah satu) atau penolakan turun di bawah 00:00 (hari berkurang satu).',
          en: 'Always check whether adding hours crosses 24:00 (advance by one day) or subtracting hours drops below 00:00 (step back one day).',
        },
      },
      {
        id: 'y6-c4-t3',
        kind: 'kbat',
        title: { bm: 'Tukar Zon Masa Sebelum Menambah Tempoh Penerbangan', en: 'Convert Time Zone Before Adding Flight Time' },
        content: {
          bm: 'Menukar waktu berlepas ke zon destinasi pada langkah pertama memastikan anda hanya melakukan penambahan waktu dalam satu zon masa yang sama.',
          en: 'Converting departure time into the destination’s time zone in step one ensures all remaining addition happens inside a single time zone.',
        },
      },
    ],
    flashcards: [
      {
        id: 'y6-c4-fc1',
        front: { bm: 'Mengapakah waktu di timur lebih awal daripada di barat?', en: 'Why are eastern cities ahead in time compared to western cities?' },
        back: { bm: 'Kerana Bumi berputar pada paksinya dari barat ke timur, maka bahagian timur menghadap Matahari dahulu.', en: 'Because the Earth rotates from west to east, so eastern regions face the Sun earlier.' },
      },
      {
        id: 'y6-c4-fc2',
        front: { bm: 'Berapakah beza waktu antara New York (UTC-5) dengan Kuala Lumpur (UTC+8)?', en: 'What is the time difference between New York (UTC-5) and Kuala Lumpur (UTC+8)?' },
        back: { bm: '13 jam (Kuala Lumpur 13 jam lebih awal daripada New York).', en: '13 hours (Kuala Lumpur is 13 hours ahead of New York).' },
        backMath: '13 h',
      },
      {
        id: 'y6-c4-fc3',
        front: { bm: 'Berapa darjah longitud bersamaan dengan 1 jam beza masa?', en: 'How many degrees of longitude correspond to 1 hour of time difference?' },
        back: { bm: '15° longitud (360° ÷ 24 jam = 15°).', en: '15° of longitude (360° ÷ 24 hours = 15°).' },
        backMath: '15°',
      },
      {
        id: 'y6-c4-fc4',
        front: { bm: 'Jika London (UTC+0) jam 22:40 Khamis, pukul berapakah di Kuala Lumpur (UTC+8)?', en: 'If London (UTC+0) is 22:40 Thursday, what time is it in Kuala Lumpur (UTC+8)?' },
        back: { bm: '06:40 hari Jumaat.', en: '06:40 on Friday.' },
        backMath: '06:40',
      },
    ],
    quiz: [
      {
        id: 'y6-c4-q1',
        tpLevel: 2,
        prompt: {
          bm: 'Mengapakah bandar di sebelah timur mengalami waktu siang lebih awal daripada bandar di sebelah barat?',
          en: 'Why do cities in the east experience daylight earlier than cities in the west?',
        },
        options: [
          { bm: 'Bumi berputar dari timur ke barat', en: 'Earth rotates from east to west' },
          { bm: 'Bumi berputar dari barat ke timur', en: 'Earth rotates from west to east' },
          { bm: 'Matahari bergerak mengelilingi Bumi', en: 'The Sun orbits around the Earth' },
          { bm: 'Bandar di timur lebih dekat dengan garisan khatulistiwa', en: 'Eastern cities are closer to the equator' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Putaran Bumi dari barat ke timur menyebabkan kawasan timur menerima cahaya Matahari terlebih dahulu.',
          en: 'Earth’s west-to-east rotation causes eastern regions to receive sunlight first.',
        },
        steps: [
          { bm: 'Ingat arah putaran Bumi: dari barat ke timur.', en: 'Recall Earth’s rotation direction: from west to east.' },
          { bm: 'Kawasan timur menghadap Matahari lebih awal.', en: 'Eastern regions face the Sun earlier.' },
        ],
      },
      {
        id: 'y6-c4-q2',
        tpLevel: 3,
        prompt: {
          bm: 'Jika waktu di Kuala Lumpur (UTC+8) ialah 10:00 pagi hari Rabu, pukul berapakah di Tokyo (UTC+9)?',
          en: 'If it is 10:00 a.m. Wednesday in Kuala Lumpur (UTC+8), what time is it in Tokyo (UTC+9)?',
        },
        options: [
          { bm: '09:00 Rabu', en: '09:00 Wednesday' },
          { bm: '11:00 Rabu', en: '11:00 Wednesday' },
          { bm: '12:00 Rabu', en: '12:00 Wednesday' },
          { bm: '11:00 Selasa', en: '11:00 Tuesday' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Tokyo adalah 1 jam lebih awal daripada Kuala Lumpur, maka 10:00 + 1 jam = 11:00 Rabu.',
          en: 'Tokyo is 1 hour ahead of Kuala Lumpur, so 10:00 + 1 hour = 11:00 Wednesday.',
        },
        steps: [
          { bm: 'Beza zon masa: UTC+9 - UTC+8 = +1 jam.', en: 'Time zone offset: UTC+9 - UTC+8 = +1 hour.' },
          { bm: '10:00 + 1 jam = 11:00 Rabu.', en: '10:00 + 1 hour = 11:00 Wednesday.' },
        ],
      },
      {
        id: 'y6-c4-q3',
        tpLevel: 4,
        prompt: {
          bm: 'Waktu di London (UTC+0) ialah jam 22:40 hari Khamis. Nyatakan waktu dan hari di Kuala Lumpur (UTC+8).',
          en: 'The time in London (UTC+0) is 22:40 on Thursday. State the time and day in Kuala Lumpur (UTC+8).',
        },
        options: [
          { bm: '14:40 Khamis', en: '14:40 Thursday' },
          { bm: '06:40 Khamis', en: '06:40 Thursday' },
          { bm: '06:40 Jumaat', en: '06:40 Friday' },
          { bm: '08:40 Jumaat', en: '08:40 Friday' },
        ],
        correctIndex: 2,
        explanation: {
          bm: '22:40 + 8 jam = 30:40 -> tolak 24:00 menjadi 06:40 hari berikutnya iaitu hari Jumaat.',
          en: '22:40 + 8 hours = 30:40 -> subtract 24:00 to get 06:40 on the next day, Friday.',
        },
        steps: [
          { bm: 'Kuala Lumpur 8 jam lebih awal: 22:40 + 8 jam = 30:40.', en: 'Kuala Lumpur is 8 hours ahead: 22:40 + 8 hours = 30:40.' },
          { bm: 'Tolak 24:00 untuk beralih ke hari berikutnya: 06:40 Jumaat.', en: 'Subtract 24:00 to advance to the next day: 06:40 Friday.' },
        ],
      },
      {
        id: 'y6-c4-q4',
        tpLevel: 5,
        prompt: {
          bm: 'Apabila waktu di New York (UTC-5) ialah 09:30 pagi hari Isnin, pukul berapakah dan hari apakah di Kuala Lumpur (UTC+8)?',
          en: 'When it is 09:30 a.m. Monday in New York (UTC-5), what is the time and day in Kuala Lumpur (UTC+8)?',
        },
        options: [
          { bm: '12:30 tengah hari Isnin', en: '12:30 p.m. Monday' },
          { bm: '21:30 Isnin', en: '21:30 Monday' },
          { bm: '22:30 Isnin', en: '22:30 Monday' },
          { bm: '02:30 Selasa', en: '02:30 Tuesday' },
        ],
        correctIndex: 2,
        explanation: {
          bm: 'Beza waktu = 8 - (-5) = 13 jam lebih awal. 09:30 + 13 jam = 22:30 hari Isnin.',
          en: 'Time difference = 8 - (-5) = 13 hours ahead. 09:30 + 13 hours = 22:30 Monday.',
        },
        steps: [
          { bm: 'Beza waktu = 8 - (-5) = 13 jam.', en: 'Time difference = 8 - (-5) = 13 hours.' },
          { bm: '09:30 + 13 jam = 22:30 Isnin.', en: '09:30 + 13 hours = 22:30 Monday.' },
        ],
      },
      {
        id: 'y6-c4-q5',
        tpLevel: 6,
        prompt: {
          bm: 'Satu panggilan video bermula pada jam 09:00 waktu Sydney (UTC+10) dan tamat selepas 2 jam 30 minit. Pukul berapakah panggilan itu tamat mengikut waktu London (UTC+0)?',
          en: 'A video call starts at 09:00 Sydney time (UTC+10) and ends 2 hours 30 minutes later. What time does the call end in London time (UTC+0)?',
        },
        options: [
          { bm: '01:30 pada hari yang sama', en: '01:30 on the same day' },
          { bm: '03:30 pada hari yang sama', en: '03:30 on the same day' },
          { bm: '21:30 pada hari sebelumnya', en: '21:30 on the previous day' },
          { bm: '23:30 pada hari sebelumnya', en: '23:30 on the previous day' },
        ],
        correctIndex: 0,
        explanation: {
          bm: 'Panggilan tamat pada 09:00 + 2 jam 30 min = 11:30 waktu Sydney. Waktu London adalah 10 jam lebih lewat: 11:30 - 10 jam = 01:30 pada hari yang sama.',
          en: 'The call ends at 09:00 + 2 h 30 min = 11:30 Sydney time. London is 10 hours behind: 11:30 - 10 h = 01:30 on the same day.',
        },
        steps: [
          { bm: 'Waktu tamat di Sydney: 09:00 + 2 jam 30 min = 11:30.', en: 'End time in Sydney: 09:00 + 2 h 30 min = 11:30.' },
          { bm: 'Tolak beza 10 jam untuk waktu London: 11:30 - 10 jam = 01:30 hari sama.', en: 'Subtract 10 hours for London time: 11:30 - 10 h = 01:30 same day.' },
        ],
      },
    ],
  },
  {
    id: 'y6-c5',
    year: 6,
    strandId: 'measurement',
    kssrArea: 'measurement-geometry',
    labId: 'measurement',
    dskpCode: '5.1',
    title: {
      bm: 'Sukatan & Penyelesaian Masalah KBAT',
      en: 'Measurement & HOTS Multi-Step Problem Solving',
    },
    subtitle: {
      bm: 'Menggabungkan panjang, jisim, dan isi padu cecair dengan pecahan, peratus, nisbah, serta kadar',
      en: 'Integrating length, mass, and liquid volume with fractions, percentages, ratios, and rates',
    },
    learningObjectives: [
      {
        bm: 'Menghubungkaitkan sukatan panjang, jisim, dan isi padu cecair dalam masalah berbilang langkah.',
        en: 'Relate length, mass, and liquid volume in multi-step word problems.',
      },
      {
        bm: 'Mengaplikasikan kadar unitari, nisbah, pecahan, dan peratus dalam konteks sukatan.',
        en: 'Apply unitary rates, ratios, fractions, and percentages in measurement contexts.',
      },
      {
        bm: 'Menggunakan hubungan isi padu pepejal dan cecair (1 cm^3 = 1 ml) untuk menyelesaikan masalah.',
        en: 'Use the solid-liquid volume link (1 cm^3 = 1 ml) to solve problems.',
      },
    ],
    estimatedMinutes: 35,
    notes: [
      {
        id: 'y6-c5-n1',
        heading: {
          bm: 'Strategi Polya untuk Masalah Sukatan KBAT',
          en: 'Polya Strategy for HOTS Measurement Problems',
        },
        body: {
          bm: 'Soalan KBAT Tahun 6 sering menggabungkan dua atau tiga ukuran berbeza (contohnya jarak perjalanan dengan isi padu petrol, atau panjang dawai dengan jisimnya). Ikuti empat langkah: fahami kuantiti yang berkait, seragamkan unit, kira kadar bagi 1 unit, dan semak kewajaran jawapan.',
          en: 'Year 6 HOTS problems frequently link two or three different measures (such as travel distance with petrol volume, or rod length with mass). Follow four steps: identify the linked quantities, standardise units, compute the unit rate, and check reasonableness.',
        },
        keyPoints: [
          {
            bm: 'Sentiasa perhatikan unit pada jawapan akhir yang diminta (contohnya kg, g, l, atau ml).',
            en: 'Always check the required output unit in the final question (e.g., kg, g, l, or ml).',
          },
        ],
      },
      {
        id: 'y6-c5-n2',
        heading: {
          bm: 'Jambatan Unit antara Panjang, Jisim & Isi Padu',
          en: 'Unit Bridges Across Length, Mass & Volume',
        },
        body: {
          bm: 'Selain penukaran asas metrik, pelajar Tahun 6 menggunakan hubungan antara isi padu ruang (cm^3) dengan isi padu cecair (ml atau l) bagi menyelesaikan masalah tangki dan bekas.',
          en: 'Beyond standard metric conversions, Year 6 pupils use the bridge between cubic volume (cm^3) and liquid capacity (ml or l) to solve tank and container problems.',
        },
        formula: '1 000 cm^3 = 1 000 ml = 1 l',
        table: {
          headers: [
            { bm: 'Pasangan Ukuran', en: 'Measurement Pair' },
            { bm: 'Hubungan Kadar', en: 'Rate Relationship' },
            { bm: 'Contoh', en: 'Example' },
          ],
          rows: [
            ['Panjang & Jisim / Length & Mass', 'kg/m atau g/cm', '1 m kabel = 2.4 kg'],
            ['Jarak & Isi Padu / Distance & Volume', 'l/km', '100 km guna 8 l'],
            ['Ruang & Cecair / Space & Liquid', '1 cm^3 = 1 ml', '60 000 cm^3 = 60 l'],
          ],
        },
      },
      {
        id: 'y6-c5-n3',
        heading: {
          bm: 'Menggabungkan Peratus dan Nisbah dalam Sukatan',
          en: 'Combining Percentages and Ratios in Measurement',
        },
        body: {
          bm: 'Apabila sebahagian bahan dipindahkan daripada satu bekas ke bekas lain, jejak baki setiap bekas langkah demi langkah supaya pecahan atau peratus yang digunakan pada langkah berikutnya merujuk kepada jumlah terkini yang tepat.',
          en: 'When part of a substance is transferred from one container to another, track each container’s updated total step by step so subsequent fractions or percentages apply to the exact new amount.',
        },
      },
    ],
    workedExamples: [
      {
        id: 'y6-c5-ex1',
        title: {
          bm: 'Kadar Penggunaan Petrol mengikut Jarak',
          en: 'Petrol Consumption Rate by Distance',
        },
        problem: {
          bm: 'Sebuah kereta menggunakan 6.4 l petrol bagi setiap 80 km perjalanan. Berapakah isi padu petrol dalam liter yang diperlukan untuk perjalanan sejauh 275 km?',
          en: 'A car uses 6.4 l of petrol for every 80 km travelled. How many litres of petrol are needed for a 275 km trip?',
        },
        tpLevel: 4,
        steps: [
          {
            title: { bm: 'Cari kadar petrol per km', en: 'Find petrol rate per km' },
            math: '6.4 l ÷ 80 km = 0.08 l/km',
            explanation: {
              bm: 'Setiap 1 km memerlukan 0.08 l petrol (atau 0.8 l bagi setiap 10 km).',
              en: 'Each 1 km uses 0.08 l of petrol (or 0.8 l per 10 km).',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
          {
            title: { bm: 'Darab dengan 275 km', en: 'Multiply by 275 km' },
            math: '275 × 0.08 = 22 l',
            explanation: {
              bm: '275 × 8 = 2 200; letak dua tempat perpuluhan menjadi 22.00 l.',
              en: '275 × 8 = 2 200; two decimal places give 22.00 l.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
        ],
        finalAnswer: { bm: '22 l', en: '22 l' },
        finalMath: '22 l',
      },
      {
        id: 'y6-c5-ex2',
        title: {
          bm: 'Menghubungkan Panjang Batang Keluli dengan Jisim',
          en: 'Linking Steel Rod Length to Mass',
        },
        problem: {
          bm: 'Sebatang keluli sepanjang 4.5 m mempunyai jisim 10.8 kg. Sebahagian sepanjang 125 cm dipotong keluar. Hitung jisim baki batang keluli itu dalam kg.',
          en: 'A 4.5 m steel rod has a mass of 10.8 kg. A piece 125 cm long is cut off. Find the mass of the remaining rod in kg.',
        },
        tpLevel: 5,
        steps: [
          {
            title: { bm: 'Cari panjang baki dalam meter', en: 'Find remaining length in metres' },
            math: '4.5 m - 1.25 m = 3.25 m',
            explanation: {
              bm: '125 cm = 1.25 m.',
              en: '125 cm = 1.25 m.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
          {
            title: { bm: 'Cari jisim per meter dan jisim baki', en: 'Find mass per metre and remaining mass' },
            math: '10.8 ÷ 4.5 = 2.4 kg/m; 3.25 × 2.4 = 7.8 kg',
            explanation: {
              bm: 'Setiap meter keluli berjisim 2.4 kg.',
              en: 'Every metre of the steel rod has a mass of 2.4 kg.',
            },
            markHint: { bm: '2 markah', en: '2 marks' },
          },
        ],
        finalAnswer: { bm: '7.8 kg', en: '7.8 kg' },
        finalMath: '7.8 kg',
      },
      {
        id: 'y6-c5-ex3',
        title: {
          bm: 'Tangki Pepejal kepada Kapasiti Cecair',
          en: 'Solid Tank Dimensions to Liquid Capacity',
        },
        problem: {
          bm: 'Sebuah tangki berbentuk kuboid berukuran 50 cm × 40 cm × 30 cm diisi 3/4 penuh dengan air sirap. Sebanyak 12 botol 750 ml dan 8 botol 1.5 l diisi daripada tangki tersebut. Berapakah baki air sirap dalam liter?',
          en: 'A cuboid tank measuring 50 cm × 40 cm × 30 cm is 3/4 full of syrup. 12 bottles of 750 ml and 8 bottles of 1.5 l are filled from it. How many litres of syrup remain?',
        },
        tpLevel: 6,
        steps: [
          {
            title: { bm: 'Hitung isi padu sirap awal dalam liter', en: 'Calculate initial syrup volume in litres' },
            math: '50 × 40 × 30 = 60 000 cm^3 = 60 l; frac(3,4) × 60 = 45 l',
            explanation: {
              bm: 'Gunakan 1 000 cm^3 = 1 l.',
              en: 'Use 1 000 cm^3 = 1 l.',
            },
            markHint: { bm: '2 markah', en: '2 marks' },
          },
          {
            title: { bm: 'Tolak jumlah sirap yang dibotolkan', en: 'Subtract bottled syrup' },
            math: '(12 × 0.75) + (8 × 1.5) = 9 + 12 = 21 l; 45 - 21 = 24 l',
            explanation: {
              bm: '750 ml = 0.75 l.',
              en: '750 ml = 0.75 l.',
            },
            markHint: { bm: '2 markah', en: '2 marks' },
          },
        ],
        finalAnswer: { bm: '24 l', en: '24 l' },
        finalMath: '24 l',
      },
    ],
    tips: [
      {
        id: 'y6-c5-t1',
        kind: 'tip',
        title: { bm: 'Catat Unit pada Setiap Langkah Pengiraan', en: 'Write Units Beside Every Step' },
        content: {
          bm: 'Menulis unit seperti kg, m, atau ml pada setiap baris kerja membantu anda melihat dengan jelas apabila sesuatu kuantiti belum ditukar unit.',
          en: 'Writing units such as kg, m, or ml on every line of working helps you spot immediately when a quantity still needs conversion.',
        },
      },
      {
        id: 'y6-c5-t2',
        kind: 'mistake',
        title: { bm: 'Kesilapan Lazim: Mengira Pecahan Cecair daripada Kapasiti Penuh yang Salah', en: 'Common Mistake: Taking a Used Fraction from the Wrong Base' },
        content: {
          bm: 'Jika bekas hanya diisi 3/4 penuh, pastikan anda mencari isi padu sebenar cecair itu dahulu sebelum mengagihkannya ke dalam botol.',
          en: 'If a tank is only 3/4 full, be sure to compute the actual liquid volume first before pouring into bottles.',
        },
      },
      {
        id: 'y6-c5-t3',
        kind: 'kbat',
        title: { bm: 'Lukis Rajah Aliran untuk Pemindahan Bahan', en: 'Draw a Flow Diagram for Transfers Between Containers' },
        content: {
          bm: 'Bagi masalah yang memindahkan tepung atau air dari Bekas A ke Bekas B, lukis kotak A dan B serta anak panah bertanda kuantiti yang dipindahkan supaya tiada nilai tertinggal.',
          en: 'For problems transferring flour or water from Container A to B, draw boxes A and B with a labelled arrow so no value is missed.',
        },
      },
    ],
    flashcards: [
      {
        id: 'y6-c5-fc1',
        front: { bm: '1 000 cm^3 bersamaan berapa liter?', en: '1 000 cm^3 equals how many litres?' },
        frontMath: '1 000 cm^3',
        back: { bm: '1 liter (1 000 ml).', en: '1 litre (1 000 ml).' },
        backMath: '1 l',
      },
      {
        id: 'y6-c5-fc2',
        front: { bm: 'Jika 2.4 m dawai berjisim 600 g, berapakah jisim 1 m dawai?', en: 'If 2.4 m of wire has mass 600 g, what is the mass of 1 m?' },
        back: { bm: '250 g/m (600 ÷ 2.4 = 250).', en: '250 g/m (600 ÷ 2.4 = 250).' },
        backMath: '250 g/m',
      },
      {
        id: 'y6-c5-fc3',
        front: { bm: 'Tukarkan 3 jam 20 minit kepada minit.', en: 'Convert 3 hours 20 minutes to minutes.' },
        back: { bm: '200 minit (3 × 60 + 20).', en: '200 minutes (3 × 60 + 20).' },
        backMath: '200 min',
      },
      {
        id: 'y6-c5-fc4',
        front: { bm: 'Apakah langkah pertama menyelesaikan masalah KBAT sukatan?', en: 'What is the first step in HOTS measurement problems?' },
        back: { bm: 'Kenal pasti kuantiti yang diberi, seragamkan unit, dan tentukan unit jawapan akhir.', en: 'Identify given quantities, standardise units, and check the required final unit.' },
      },
    ],
    quiz: [
      {
        id: 'y6-c5-q1',
        tpLevel: 3,
        prompt: {
          bm: 'Dawai kuprum sepanjang 2.4 m berjisim 600 g. Berapakah jisim bagi 1.8 m dawai kuprum yang sama?',
          en: '2.4 m of copper wire weighs 600 g. What is the mass of 1.8 m of the same wire?',
        },
        options: [
          { bm: '400 g', en: '400 g' },
          { bm: '450 g', en: '450 g' },
          { bm: '480 g', en: '480 g' },
          { bm: '500 g', en: '500 g' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Jisim per meter = 600 ÷ 2.4 = 250 g/m. Untuk 1.8 m = 1.8 × 250 = 450 g.',
          en: 'Mass per metre = 600 ÷ 2.4 = 250 g/m. For 1.8 m = 1.8 × 250 = 450 g.',
        },
        steps: [
          { bm: 'Jisim 1 m = 600 ÷ 2.4 = 250 g.', en: 'Mass of 1 m = 600 ÷ 2.4 = 250 g.' },
          { bm: 'Jisim 1.8 m = 1.8 × 250 = 450 g.', en: 'Mass of 1.8 m = 1.8 × 250 = 450 g.' },
        ],
      },
      {
        id: 'y6-c5-q2',
        tpLevel: 4,
        prompt: {
          bm: 'Sebuah jag mengandungi 2.4 l pati sirap. Air kosong ditambah mengikut nisbah 1 : 4 (pati sirap : air). Berapakah jumlah isi padu minuman dalam ml?',
          en: 'A jug holds 2.4 l of cordial. Water is added in the ratio 1 : 4 (cordial : water). What is the total volume of the drink in ml?',
        },
        options: [
          { bm: '9 600 ml', en: '9 600 ml' },
          { bm: '10 000 ml', en: '10 000 ml' },
          { bm: '12 000 ml', en: '12 000 ml' },
          { bm: '14 400 ml', en: '14 400 ml' },
        ],
        correctIndex: 2,
        explanation: {
          bm: '1 bahagian = 2 400 ml. Jumlah bahagian = 1 + 4 = 5 bahagian = 5 × 2 400 = 12 000 ml.',
          en: '1 part = 2 400 ml. Total parts = 1 + 4 = 5 parts = 5 × 2 400 = 12 000 ml.',
        },
        steps: [
          { bm: '1 bahagian = 2.4 l = 2 400 ml.', en: '1 part = 2.4 l = 2 400 ml.' },
          { bm: 'Jumlah = (1 + 4) × 2 400 ml = 12 000 ml.', en: 'Total = (1 + 4) × 2 400 ml = 12 000 ml.' },
        ],
      },
      {
        id: 'y6-c5-q3',
        tpLevel: 5,
        prompt: {
          bm: 'Sebuah kotak kosong berjisim 350 g diisi dengan 12 buah buku berjisim 425 g setiap satu dan 5 buah majalah berjisim 180 g setiap satu. Hitung jumlah jisim bungkusan itu dalam kg.',
          en: 'An empty parcel box weighs 350 g. Packed inside are 12 books of 425 g each and 5 magazines of 180 g each. Calculate the total mass in kg.',
        },
        options: [
          { bm: '5.95 kg', en: '5.95 kg' },
          { bm: '6.00 kg', en: '6.00 kg' },
          { bm: '6.35 kg', en: '6.35 kg' },
          { bm: '6.55 kg', en: '6.55 kg' },
        ],
        correctIndex: 2,
        explanation: {
          bm: 'Jumlah jisim = 350 + (12 × 425) + (5 × 180) = 350 + 5 100 + 900 = 6 350 g = 6.35 kg.',
          en: 'Total mass = 350 + (12 × 425) + (5 × 180) = 350 + 5 100 + 900 = 6 350 g = 6.35 kg.',
        },
        steps: [
          { bm: 'Buku: 12 × 425 = 5 100 g; Majalah: 5 × 180 = 900 g.', en: 'Books: 12 × 425 = 5 100 g; Magazines: 5 × 180 = 900 g.' },
          { bm: 'Jumlah = 350 + 5 100 + 900 = 6 350 g = 6.35 kg.', en: 'Total = 350 + 5 100 + 900 = 6 350 g = 6.35 kg.' },
        ],
      },
      {
        id: 'y6-c5-q4',
        tpLevel: 5,
        prompt: {
          bm: 'Sebatang paip bocor menitis sebanyak 45 ml air setiap minit. Berapa literkah air yang membazir dalam tempoh 3 jam 20 minit?',
          en: 'A leaking pipe drips 45 ml of water every minute. How many litres of water are wasted in 3 hours 20 minutes?',
        },
        options: [
          { bm: '7.5 l', en: '7.5 l' },
          { bm: '8.1 l', en: '8.1 l' },
          { bm: '9 l', en: '9 l' },
          { bm: '10.8 l', en: '10.8 l' },
        ],
        correctIndex: 2,
        explanation: {
          bm: '3 jam 20 min = 200 minit. Isi padu = 200 × 45 ml = 9 000 ml = 9 l.',
          en: '3 hours 20 min = 200 minutes. Volume = 200 × 45 ml = 9 000 ml = 9 l.',
        },
        steps: [
          { bm: 'Tukar tempoh kepada minit: (3 × 60) + 20 = 200 minit.', en: 'Convert duration to minutes: (3 × 60) + 20 = 200 minutes.' },
          { bm: '200 × 45 ml = 9 000 ml = 9 l.', en: '200 × 45 ml = 9 000 ml = 9 l.' },
        ],
      },
      {
        id: 'y6-c5-q5',
        tpLevel: 6,
        prompt: {
          bm: 'Bekas A mengandungi 4.8 kg tepung. Sebanyak 35% daripadanya dipindahkan ke dalam Bekas B yang asalnya mempunyai 1.72 kg tepung. Kemudian 2/5 daripada jumlah baharu dalam Bekas B digunakan untuk membuat kek. Berapakah baki tepung dalam Bekas B dalam gram?',
          en: 'Container A holds 4.8 kg of flour. 35% of it is moved into Container B, which originally had 1.72 kg of flour. Then 2/5 of Container B’s new total is used to bake cakes. How much flour remains in Container B in grams?',
        },
        options: [
          { bm: '1 360 g', en: '1 360 g' },
          { bm: '1 840 g', en: '1 840 g' },
          { bm: '2 040 g', en: '2 040 g' },
          { bm: '2 400 g', en: '2 400 g' },
        ],
        correctIndex: 2,
        explanation: {
          bm: 'Dipindahkan = 35% × 4.8 kg = 1.68 kg. Jumlah baharu B = 1.72 + 1.68 = 3.40 kg. Baki = 3/5 × 3.40 kg = 2.04 kg = 2 040 g.',
          en: 'Transferred = 35% × 4.8 kg = 1.68 kg. Container B new total = 1.72 + 1.68 = 3.40 kg. Remaining = 3/5 × 3.40 kg = 2.04 kg = 2 040 g.',
        },
        steps: [
          { bm: 'Dipindahkan = 35% × 4.8 kg = 1.68 kg; Bekas B baharu = 1.72 + 1.68 = 3.40 kg.', en: 'Moved = 35% × 4.8 kg = 1.68 kg; Container B new = 1.72 + 1.68 = 3.40 kg.' },
          { bm: 'Baki = (1 - 2/5) × 3.40 kg = 3/5 × 3.40 = 2.04 kg = 2 040 g.', en: 'Remaining = (1 - 2/5) × 3.40 kg = 3/5 × 3.40 = 2.04 kg = 2 040 g.' },
        ],
      },
    ],
  },
  {
    id: 'y6-c6',
    year: 6,
    strandId: 'geometry',
    kssrArea: 'measurement-geometry',
    labId: 'geometry',
    dskpCode: '6.1 - 6.3',
    title: {
      bm: 'Ruang: Bulatan & Sudut Pedalaman Poligon',
      en: 'Space: Circles & Interior Angles of Polygons',
    },
    subtitle: {
      bm: 'Pusat, jejari, diameter, lilitan, luas bulatan serta jumlah sudut pedalaman poligon',
      en: 'Centre, radius, diameter, circumference, and area of circles plus interior angles of polygons',
    },
    learningObjectives: [
      {
        bm: 'Mengenal pasti pusat, jejari, dan diameter bulatan serta hubungan d = 2r.',
        en: 'Identify the centre, radius, and diameter of a circle and apply d = 2r.',
      },
      {
        bm: 'Menghitung lilitan dan luas bulatan menggunakan π = 22/7 atau 3.14.',
        en: 'Calculate circumference and area of circles using π = 22/7 or 3.14.',
      },
      {
        bm: 'Menentukan jumlah sudut pedalaman dan sudut setiap bucu bagi poligon.',
        en: 'Determine the sum of interior angles and individual vertex angles of polygons.',
      },
    ],
    estimatedMinutes: 35,
    notes: [
      {
        id: 'y6-c6-n1',
        heading: {
          bm: 'Bahagian Bulatan: Pusat, Jejari & Diameter',
          en: 'Parts of a Circle: Centre, Radius & Diameter',
        },
        body: {
          bm: 'Pusat bulatan ialah titik tengah yang sama jaraknya dari semua titik pada lilitan. Jejari (r) ialah garis lurus dari pusat ke lilitan, manakala diameter (d) ialah garis lurus yang melalui pusat dari satu sisi lilitan ke sisi bertentangan.',
          en: 'The centre of a circle is the midpoint equidistant from every point on the boundary. The radius (r) is a straight line from the centre to the circumference, while the diameter (d) passes through the centre from edge to edge.',
        },
        formula: 'd = 2r,   r = frac(d,2)',
        table: {
          headers: [
            { bm: 'Unsur Bulatan', en: 'Circle Feature' },
            { bm: 'Formula', en: 'Formula' },
            { bm: 'Contoh (r = 7 cm, π = 22/7)', en: 'Example (r = 7 cm, π = 22/7)' },
          ],
          rows: [
            ['Diameter (d)', '2 × r', '14 cm'],
            ['Lilitan / Circumference (C)', '2 × π × r atau π × d', '44 cm'],
            ['Luas / Area (A)', 'π × r^2', '154 cm^2'],
          ],
        },
      },
      {
        id: 'y6-c6-n2',
        heading: {
          bm: 'Lilitan & Luas Bulatan serta Gabungan',
          en: 'Circumference & Area of Circles and Composites',
        },
        body: {
          bm: 'Lilitan ialah jarak mengelilingi sempadan luar bulatan, manakala luas ialah ruang di dalam bulatan. Bagi separuh bulatan (semibulatan), bahagikan formula luas dengan 2, tetapi ingat untuk menambah diameter jika mengira perimeter penuh semibulatan.',
          en: 'Circumference is the distance around a circle, whereas area is the enclosed surface inside. For a semicircle, divide the area formula by 2, and remember to include the straight diameter when finding a closed semicircle’s perimeter.',
        },
        formula: 'C = πd,   A = πr^2   (π = frac(22,7) atau / or 3.14)',
        keyPoints: [
          {
            bm: 'Bagi suku bulatan (kuadran), darab lilitan penuh atau luas penuh dengan 1/4.',
            en: 'For a quadrant (quarter circle), multiply full circumference or full area by 1/4.',
          },
        ],
      },
      {
        id: 'y6-c6-n3',
        heading: {
          bm: 'Sudut Pedalaman Poligon',
          en: 'Interior Angles of Polygons',
        },
        body: {
          bm: 'Sebarang poligon bersisi n boleh dibahagikan kepada (n - 2) buah segi tiga dari satu bucu. Oleh itu, jumlah sudut pedalaman poligon ialah (n - 2) × 180°. Bagi poligon sekata, semua sudut pedalamannya sama besar.',
          en: 'Any n-sided polygon can be divided into (n - 2) triangles from one vertex. Hence the sum of interior angles is (n - 2) × 180°. In a regular polygon, every interior angle is equal.',
        },
        formula: 'Jumlah Sudut = (n - 2) × 180°',
      },
    ],
    workedExamples: [
      {
        id: 'y6-c6-ex1',
        title: {
          bm: 'Lilitan dan Luas Bulatan Berjejari 14 cm',
          en: 'Circumference and Area of a Circle with Radius 14 cm',
        },
        problem: {
          bm: 'Sebuah bulatan mempunyai jejari r = 14 cm. Dengan menggunakan π = 22/7, hitung diameter, lilitan, dan luas bulatan itu.',
          en: 'A circle has radius r = 14 cm. Using π = 22/7, calculate its diameter, circumference, and area.',
        },
        tpLevel: 3,
        steps: [
          {
            title: { bm: 'Hitung diameter dan lilitan', en: 'Calculate diameter and circumference' },
            math: 'd = 2 × 14 = 28 cm; C = frac(22,7) × 28 = 88 cm',
            explanation: {
              bm: 'Permudahkan 28 ÷ 7 = 4, kemudian 22 × 4 = 88 cm.',
              en: 'Simplify 28 ÷ 7 = 4, then 22 × 4 = 88 cm.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
          {
            title: { bm: 'Hitung luas bulatan', en: 'Calculate area of the circle' },
            math: 'A = frac(22,7) × 14 × 14 = 44 × 14 = 616 cm^2',
            explanation: {
              bm: 'Gunakan rumus A = πr^2.',
              en: 'Apply the formula A = πr^2.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
        ],
        finalAnswer: { bm: 'd = 28 cm, C = 88 cm, A = 616 cm^2', en: 'd = 28 cm, C = 88 cm, A = 616 cm^2' },
        finalMath: '28 cm, 88 cm, 616 cm^2',
      },
      {
        id: 'y6-c6-ex2',
        title: {
          bm: 'Sudut Pedalaman Nonagon dan Dekagon Sekata',
          en: 'Interior Angles of Regular Nonagons and Decagons',
        },
        problem: {
          bm: 'Hitung nilai satu sudut pedalaman bagi sebuah nonagon sekata (9 sisi) dan sebuah dekagon sekata (10 sisi).',
          en: 'Calculate one interior angle of a regular nonagon (9 sides) and a regular decagon (10 sides).',
        },
        tpLevel: 4,
        steps: [
          {
            title: { bm: 'Nonagon sekata (n = 9)', en: 'Regular nonagon (n = 9)' },
            math: '(9 - 2) × 180° = 1 260°; 1 260° ÷ 9 = 140°',
            explanation: {
              bm: 'Jumlah sudut ialah 1 260° dibahagi sama rata kepada 9 bucu.',
              en: 'Angle sum is 1 260° divided equally among 9 vertices.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
          {
            title: { bm: 'Dekagon sekata (n = 10)', en: 'Regular decagon (n = 10)' },
            math: '(10 - 2) × 180° = 1 440°; 1 440° ÷ 10 = 144°',
            explanation: {
              bm: 'Jumlah sudut ialah 1 440° dibahagi 10.',
              en: 'Angle sum is 1 440° divided by 10.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
        ],
        finalAnswer: { bm: 'Nonagon: 140°, Dekagon: 144°', en: 'Nonagon: 140°, Decagon: 144°' },
        finalMath: '140°, 144°',
      },
      {
        id: 'y6-c6-ex3',
        title: {
          bm: 'Perimeter dan Luas Gabungan Segi Empat Tepat & Semibulatan',
          en: 'Perimeter and Area of a Combined Rectangle & Semicircle',
        },
        problem: {
          bm: 'Sebuah semibulatan berdiameter 14 cm dicantumkan pada sisi 14 cm sebuah segi empat tepat berukuran 14 cm × 10 cm. Menggunakan π = 22/7, hitung perimeter dan luas bentuk gabungan tersebut.',
          en: 'A semicircle of diameter 14 cm is attached along the 14 cm edge of a 14 cm × 10 cm rectangle. Using π = 22/7, find the perimeter and area of the composite figure.',
        },
        tpLevel: 5,
        steps: [
          {
            title: { bm: 'Hitung panjang lengkok semibulatan dan perimeter', en: 'Find semicircle arc and perimeter' },
            math: 'Lengkok / Arc = frac(1,2) × frac(22,7) × 14 = 22 cm; Perimeter = 14 + 10 + 10 + 22 = 56 cm',
            explanation: {
              bm: 'Sisi cantuman 14 cm di tengah tidak dimasukkan dalam perimeter luar.',
              en: 'The shared internal 14 cm join is excluded from the outer perimeter.',
            },
            markHint: { bm: '2 markah', en: '2 marks' },
          },
          {
            title: { bm: 'Hitung jumlah luas (r = 7 cm)', en: 'Calculate total area (r = 7 cm)' },
            math: '(14 × 10) + frac(1,2) × frac(22,7) × 7 × 7 = 140 + 77 = 217 cm^2',
            explanation: {
              bm: 'Jumlahkan luas segi empat tepat dengan luas semibulatan.',
              en: 'Sum the rectangle area and the semicircle area.',
            },
            markHint: { bm: '2 markah', en: '2 marks' },
          },
        ],
        finalAnswer: { bm: 'Perimeter = 56 cm, Luas = 217 cm^2', en: 'Perimeter = 56 cm, Area = 217 cm^2' },
        finalMath: '56 cm, 217 cm^2',
      },
    ],
    tips: [
      {
        id: 'y6-c6-t1',
        kind: 'tip',
        title: { bm: 'Tukar Diameter kepada Jejari Sebelum Kira Luas', en: 'Convert Diameter to Radius Before Finding Area' },
        content: {
          bm: 'Rumus luas menggunakan jejari (r = d ÷ 2), bukan diameter! Sentiasa bahagi diameter dengan 2 dahulu sebelum mengkuasadua dalam πr^2.',
          en: 'The area formula uses radius (r = d ÷ 2), not diameter! Always halve the diameter first before squaring in πr^2.',
        },
      },
      {
        id: 'y6-c6-t2',
        kind: 'mistake',
        title: { bm: 'Kesilapan Lazim: Mengira r^2 sebagai 2 × r', en: 'Common Mistake: Computing r^2 as 2 × r' },
        content: {
          bm: 'r^2 bermaksud r × r, bukannya 2 × r! Contohnya jika r = 7 cm, r^2 = 7 × 7 = 49 cm^2, bukannya 14.',
          en: 'r^2 means r × r, not 2 × r! For example, if r = 7 cm, r^2 = 7 × 7 = 49 cm^2, not 14.',
        },
      },
      {
        id: 'y6-c6-t3',
        kind: 'kbat',
        title: { bm: 'Kawasan Berlorek = Bentuk Luar - Bentuk Dalam', en: 'Shaded Area = Outer Shape - Inner Shape' },
        content: {
          bm: 'Untuk mencari luas kawasan di luar kuadran tetapi di dalam segi empat sama, hitung luas penuh segi empat sama dahulu lalu tolak luas kuadran itu.',
          en: 'To find the area outside a quadrant inside a square, compute the full square area first and subtract the quadrant area.',
        },
      },
    ],
    flashcards: [
      {
        id: 'y6-c6-fc1',
        front: { bm: 'Apakah hubungan antara diameter dengan jejari?', en: 'How are diameter and radius related?' },
        back: { bm: 'Diameter adalah dua kali ganda jejari (d = 2r).', en: 'Diameter is twice the radius (d = 2r).' },
        backMath: 'd = 2r',
      },
      {
        id: 'y6-c6-fc2',
        front: { bm: 'Nyatakan formula lilitan dan luas bulatan.', en: 'State the formulas for circumference and area of a circle.' },
        back: { bm: 'Lilitan = 2πr (atau πd); Luas = πr^2.', en: 'Circumference = 2πr (or πd); Area = πr^2.' },
      },
      {
        id: 'y6-c6-fc3',
        front: { bm: 'Apakah jumlah sudut pedalaman bagi heptagon (7 sisi)?', en: 'What is the sum of interior angles of a heptagon (7 sides)?' },
        back: { bm: '900° (kerana (7 - 2) × 180° = 5 × 180° = 900°).', en: '900° (because (7 - 2) × 180° = 5 × 180° = 900°).' },
        backMath: '900°',
      },
      {
        id: 'y6-c6-fc4',
        front: { bm: 'Kira luas bulatan berjejari 7 cm (π = 22/7).', en: 'Find the area of a circle with radius 7 cm (π = 22/7).' },
        frontMath: 'frac(22,7) × 7^2',
        back: { bm: '154 cm^2.', en: '154 cm^2.' },
        backMath: '154 cm^2',
      },
    ],
    quiz: [
      {
        id: 'y6-c6-q1',
        tpLevel: 2,
        prompt: {
          bm: 'Jika diameter sebuah bulatan ialah 24 cm, berapakah jejarinya?',
          en: 'If the diameter of a circle is 24 cm, what is its radius?',
        },
        options: [
          { bm: '6 cm', en: '6 cm' },
          { bm: '12 cm', en: '12 cm' },
          { bm: '24 cm', en: '24 cm' },
          { bm: '48 cm', en: '48 cm' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Jejari = diameter ÷ 2 = 24 ÷ 2 = 12 cm.',
          en: 'Radius = diameter ÷ 2 = 24 ÷ 2 = 12 cm.',
        },
        steps: [
          { bm: 'Gunakan hubungan r = d ÷ 2.', en: 'Use the relation r = d ÷ 2.' },
          { bm: '24 ÷ 2 = 12 cm.', en: '24 ÷ 2 = 12 cm.' },
        ],
      },
      {
        id: 'y6-c6-q2',
        tpLevel: 3,
        prompt: {
          bm: 'Hitung lilitan bulatan berdiameter 21 cm menggunakan π = 22/7.',
          en: 'Calculate the circumference of a circle with diameter 21 cm using π = 22/7.',
        },
        options: [
          { bm: '44 cm', en: '44 cm' },
          { bm: '66 cm', en: '66 cm' },
          { bm: '88 cm', en: '88 cm' },
          { bm: '132 cm', en: '132 cm' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Lilitan = π × d = 22/7 × 21 = 66 cm.',
          en: 'Circumference = π × d = 22/7 × 21 = 66 cm.',
        },
        steps: [
          { bm: 'Gunakan rumus C = π × d.', en: 'Apply formula C = π × d.' },
          { bm: '22/7 × 21 = 22 × 3 = 66 cm.', en: '22/7 × 21 = 22 × 3 = 66 cm.' },
        ],
      },
      {
        id: 'y6-c6-q3',
        tpLevel: 4,
        prompt: {
          bm: 'Cari luas bulatan yang mempunyai jejari 7 cm (guna π = 22/7).',
          en: 'Find the area of a circle with radius 7 cm (use π = 22/7).',
        },
        options: [
          { bm: '44 cm^2', en: '44 cm^2' },
          { bm: '77 cm^2', en: '77 cm^2' },
          { bm: '154 cm^2', en: '154 cm^2' },
          { bm: '308 cm^2', en: '308 cm^2' },
        ],
        optionMaths: ['44 cm^2', '77 cm^2', '154 cm^2', '308 cm^2'],
        correctIndex: 2,
        explanation: {
          bm: 'Luas = πr^2 = 22/7 × 7 × 7 = 154 cm^2.',
          en: 'Area = πr^2 = 22/7 × 7 × 7 = 154 cm^2.',
        },
        steps: [
          { bm: 'Gunakan rumus A = π × r × r.', en: 'Apply formula A = π × r × r.' },
          { bm: '22/7 × 7 × 7 = 154 cm^2.', en: '22/7 × 7 × 7 = 154 cm^2.' },
        ],
      },
      {
        id: 'y6-c6-q4',
        tpLevel: 5,
        prompt: {
          bm: 'Berapakah jumlah sudut pedalaman bagi sebuah heptagon (poligon 7 sisi)?',
          en: 'What is the sum of the interior angles of a heptagon (7-sided polygon)?',
        },
        options: [
          { bm: '720°', en: '720°' },
          { bm: '900°', en: '900°' },
          { bm: '1 080°', en: '1 080°' },
          { bm: '1 260°', en: '1 260°' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Jumlah sudut = (7 - 2) × 180° = 5 × 180° = 900°.',
          en: 'Angle sum = (7 - 2) × 180° = 5 × 180° = 900°.',
        },
        steps: [
          { bm: 'Gunakan rumus (n - 2) × 180° dengan n = 7.', en: 'Use formula (n - 2) × 180° with n = 7.' },
          { bm: '5 × 180° = 900°.', en: '5 × 180° = 900°.' },
        ],
      },
      {
        id: 'y6-c6-q5',
        tpLevel: 6,
        prompt: {
          bm: 'Sebuah segi empat sama bersisi 14 cm mengandungi satu suku bulatan (kuadran) berjejari 14 cm di dalamnya. Hitung luas kawasan tidak berlorek di luar suku bulatan itu (guna π = 22/7).',
          en: 'A square of side 14 cm contains a quadrant (quarter circle) of radius 14 cm inside it. Find the area of the unshaded region outside the quadrant (use π = 22/7).',
        },
        options: [
          { bm: '38 cm^2', en: '38 cm^2' },
          { bm: '42 cm^2', en: '42 cm^2' },
          { bm: '49 cm^2', en: '49 cm^2' },
          { bm: '56 cm^2', en: '56 cm^2' },
        ],
        optionMaths: ['38 cm^2', '42 cm^2', '49 cm^2', '56 cm^2'],
        correctIndex: 1,
        explanation: {
          bm: 'Luas segi empat sama = 14 × 14 = 196 cm^2. Luas kuadran = 1/4 × 22/7 × 14 × 14 = 154 cm^2. Baki luas = 196 - 154 = 42 cm^2.',
          en: 'Square area = 14 × 14 = 196 cm^2. Quadrant area = 1/4 × 22/7 × 14 × 14 = 154 cm^2. Remaining area = 196 - 154 = 42 cm^2.',
        },
        steps: [
          { bm: 'Luas segi empat sama = 14 × 14 = 196 cm^2.', en: 'Square area = 14 × 14 = 196 cm^2.' },
          { bm: 'Luas kuadran = 1/4 × 22/7 × 14 × 14 = 154 cm^2.', en: 'Quadrant area = 1/4 × 22/7 × 14 × 14 = 154 cm^2.' },
          { bm: 'Luas tidak berlorek = 196 - 154 = 42 cm^2.', en: 'Unshaded area = 196 - 154 = 42 cm^2.' },
        ],
      },
    ],
  },
  {
    id: 'y6-c7',
    year: 6,
    strandId: 'coordinates',
    kssrArea: 'relationship-algebra',
    labId: 'coordinates-ratio',
    dskpCode: '7.1 - 7.4',
    title: {
      bm: 'Koordinat, Nisbah, Skala & Kadaran KBAT',
      en: 'Coordinates, Ratio, Scale & HOTS Proportion',
    },
    subtitle: {
      bm: 'Skala peta dan pelan, pergerakan pada satah Cartes, nisbah berangkai, dan masalah kadaran KBAT',
      en: 'Map and plan scales, movement on the Cartesian plane, combined ratios, and HOTS proportion problems',
    },
    learningObjectives: [
      {
        bm: 'Menentukan jarak sebenar dan jarak lukisan berdasarkan skala 1 : n.',
        en: 'Determine actual distance and drawing distance using a 1 : n scale.',
      },
      {
        bm: 'Menentukan koordinat baharu selepas translasi mengufuk dan mencancang.',
        en: 'Determine new coordinates after horizontal and vertical translations.',
      },
      {
        bm: 'Menyelesaikan masalah KBAT yang melibatkan nisbah berangkai dan perubahan nisbah.',
        en: 'Solve HOTS problems involving combined ratios and changing ratios.',
      },
    ],
    estimatedMinutes: 30,
    notes: [
      {
        id: 'y6-c7-n1',
        heading: {
          bm: 'Skala Peta & Pelan Lantai',
          en: 'Map & Floor Plan Scale',
        },
        body: {
          bm: 'Skala 1 : n bermaksud 1 unit pada peta atau pelan mewakili n unit yang sama pada ukuran sebenar. Oleh itu, skala 1 : 100 000 bermaksud 1 cm pada peta bersamaan 100 000 cm = 1 000 m = 1 km jarak sebenar.',
          en: 'A scale of 1 : n means 1 unit on the map or plan represents n of the same units in reality. Thus, a 1 : 100 000 scale means 1 cm on the map equals 100 000 cm = 1 000 m = 1 km actual distance.',
        },
        formula: 'Jarak Sebenar = Jarak Peta × Faktor Skala',
        table: {
          headers: [
            { bm: 'Skala', en: 'Scale' },
            { bm: '1 cm pada Peta', en: '1 cm on Map' },
            { bm: 'Jarak Sebenar bagi 5 cm', en: 'Actual Distance for 5 cm' },
          ],
          rows: [
            ['1 : 50 000', '0.5 km', '2.5 km'],
            ['1 : 100 000', '1 km', '5 km'],
            ['1 : 200 000', '2 km', '10 km'],
            ['1 : 300', '3 m', '15 m'],
          ],
        },
      },
      {
        id: 'y6-c7-n2',
        heading: {
          bm: 'Pergerakan Koordinat pada Satah Cartes',
          en: 'Coordinate Movement on the Cartesian Plane',
        },
        body: {
          bm: 'Bergerak ke kanan menambah nilai x, bergerak ke kiri menolak nilai x; bergerak ke atas menambah nilai y, manakala bergerak ke bawah menolak nilai y.',
          en: 'Moving right adds to x, moving left subtracts from x; moving up adds to y, while moving down subtracts from y.',
        },
        formula: '(x, y) -> (x + dx, y + dy)',
      },
      {
        id: 'y6-c7-n3',
        heading: {
          bm: 'Nisbah Berangkai & Nisbah Berubah',
          en: 'Combined Ratios & Changing Ratios',
        },
        body: {
          bm: 'Apabila diberi dua nisbah seperti A : B dan B : C, samakan nilai bahagian bagi kuantiti sepunya B menggunakan gandaan sepunya terkecil (GSTK) sebelum menggabungkan menjadi A : B : C. Jika hanya satu kuantiti berubah, samakan nisbah kuantiti yang tidak berubah!',
          en: 'When given two ratios such as A : B and B : C, equalise the common quantity B using the lowest common multiple (LCM) before combining into A : B : C. When only one quantity changes, equalise the ratio parts of the unchanged quantity!',
        },
        formula: 'A : B = 2 : 3 = 8 : 12   dan / and   B : C = 4 : 5 = 12 : 15  =>  A : B : C = 8 : 12 : 15',
      },
    ],
    workedExamples: [
      {
        id: 'y6-c7-ex1',
        title: {
          bm: 'Mencari Jarak Sebenar daripada Skala Peta',
          en: 'Finding Actual Distance from a Map Scale',
        },
        problem: {
          bm: 'Skala pada sebuah peta ialah 1 : 50 000. Jarak antara dua buah bandar di atas peta itu ialah 6.4 cm. Hitung jarak sebenar antara kedua-dua bandar itu dalam km.',
          en: 'The scale on a map is 1 : 50 000. Two towns are 6.4 cm apart on the map. Calculate the actual distance between the two towns in km.',
        },
        tpLevel: 3,
        steps: [
          {
            title: { bm: 'Darab jarak peta dengan 50 000', en: 'Multiply map distance by 50 000' },
            math: '6.4 × 50 000 = 320 000 cm',
            explanation: {
              bm: 'Setiap 1 cm pada peta mewakili 50 000 cm sebenar.',
              en: 'Each 1 cm on the map represents 50 000 cm in reality.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
          {
            title: { bm: 'Tukar cm kepada km', en: 'Convert cm to km' },
            math: '320 000 cm ÷ 100 000 = 3.2 km',
            explanation: {
              bm: '1 km = 1 000 m = 100 000 cm.',
              en: '1 km = 1 000 m = 100 000 cm.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
        ],
        finalAnswer: { bm: '3.2 km', en: '3.2 km' },
        finalMath: '3.2 km',
      },
      {
        id: 'y6-c7-ex2',
        title: {
          bm: 'Koordinat Baharu dan Jarak Berskala',
          en: 'New Coordinates and Scaled Grid Distance',
        },
        problem: {
          bm: 'Pada suatu satah Cartes dengan skala 1 unit = 5 m, sebuah dron bermula di (2, 1), kemudian terbang 6 unit ke timur (kanan) dan 8 unit ke utara (atas). Nyatakan koordinat baharunya dan jumlah jarak laluan mengufuk serta mencancang dalam meter.',
          en: 'On a Cartesian plane with scale 1 unit = 5 m, a drone starts at (2, 1), flies 6 units east (right) and 8 units north (up). State its new coordinates and the total horizontal-plus-vertical grid distance in metres.',
        },
        tpLevel: 4,
        steps: [
          {
            title: { bm: 'Tentukan koordinat baharu', en: 'Determine new coordinates' },
            math: '(2 + 6, 1 + 8) = (8, 9)',
            explanation: {
              bm: 'Ke timur menambah x; ke utara menambah y.',
              en: 'East increases x; north increases y.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
          {
            title: { bm: 'Hitung jumlah jarak dalam meter', en: 'Calculate total distance in metres' },
            math: '(6 + 8) × 5 m = 14 × 5 m = 70 m',
            explanation: {
              bm: 'Darab jumlah unit pergerakan dengan nilai skala 5 m.',
              en: 'Multiply total grid units moved by the 5 m scale.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
        ],
        finalAnswer: { bm: 'Koordinat (8, 9), Jarak = 70 m', en: 'Coordinates (8, 9), Distance = 70 m' },
        finalMath: '(8, 9), 70 m',
      },
      {
        id: 'y6-c7-ex3',
        title: {
          bm: 'Nisbah Berangkai bagi Tiga Kuantiti',
          en: 'Combined Ratio Across Three Quantities',
        },
        problem: {
          bm: 'Nisbah guli Ali kepada guli Bala ialah 2 : 3, manakala nisbah guli Bala kepada guli Chong ialah 4 : 5. Jumlah guli mereka bertiga ialah 105 biji. Berapakah bilangan guli Chong?',
          en: 'The ratio of Ali’s marbles to Bala’s is 2 : 3, while Bala’s to Chong’s is 4 : 5. Together they have 105 marbles. How many marbles does Chong have?',
        },
        tpLevel: 5,
        steps: [
          {
            title: { bm: 'Samakan bahagian Bala (GSTK bagi 3 dan 4 ialah 12)', en: 'Equalise Bala’s parts (LCM of 3 and 4 is 12)' },
            math: 'A : B = 8 : 12; B : C = 12 : 15 => A : B : C = 8 : 12 : 15',
            explanation: {
              bm: 'Darab nisbah pertama dengan 4 dan nisbah kedua dengan 3.',
              en: 'Multiply the first ratio by 4 and the second ratio by 3.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
          {
            title: { bm: 'Hitung nilai 1 bahagian dan guli Chong', en: 'Find 1 part and Chong’s marbles' },
            math: '8 + 12 + 15 = 35 bahagian / parts; 105 ÷ 35 = 3; Chong = 15 × 3 = 45',
            explanation: {
              bm: 'Setiap 1 bahagian mewakili 3 biji guli.',
              en: 'Each 1 part represents 3 marbles.',
            },
            markHint: { bm: '2 markah', en: '2 marks' },
          },
        ],
        finalAnswer: { bm: '45 biji guli', en: '45 marbles' },
        finalMath: '45',
      },
    ],
    tips: [
      {
        id: 'y6-c7-t1',
        kind: 'tip',
        title: { bm: '1 km = 100 000 cm untuk Skala Peta', en: '1 km = 100 000 cm for Map Scales' },
        content: {
          bm: 'Untuk menukar skala peta 1 : n terus kepada km per cm, potong lima angka sifar dari belakang (bahagi 100 000)! Contoh: 1 : 200 000 menjadi 1 cm : 2 km.',
          en: 'To convert a 1 : n map scale directly into km per cm, drop five zeros from the end (divide by 100 000)! Example: 1 : 200 000 becomes 1 cm : 2 km.',
        },
      },
      {
        id: 'y6-c7-t2',
        kind: 'mistake',
        title: { bm: 'Kesilapan Lazim: Menganggap Nisbah Lama Tetap Sama Selepas Penambahan', en: 'Common Mistake: Adding Directly Without Equalising the Constant Term' },
        content: {
          bm: 'Jika hanya P bertambah manakala Q tidak berubah, samakan nombor nisbah bagi Q dahulu sebelum menolak bahagian lama daripada bahagian baharu P.',
          en: 'If only P increases while Q remains unchanged, equalise Q’s ratio number first before subtracting P’s old parts from its new parts.',
        },
      },
      {
        id: 'y6-c7-t3',
        kind: 'kbat',
        title: { bm: 'Strategi Kuantiti Kekal dalam Nisbah Berubah', en: 'Unchanged-Quantity Strategy in Changing Ratios' },
        content: {
          bm: 'Cari siapa yang bilangannya TIDAK berubah dalam cerita soalan, jadikan bahagian nisbahnya sama pada sebelum dan selepas, kemudian selisih bahagian satu lagi mewakili jumlah yang ditambah atau dibuang.',
          en: 'Spot whichever quantity stays UNCHANGED in the story, scale both ratios so its parts match before and after, and the difference in the other quantity equals the added or removed amount.',
        },
      },
    ],
    flashcards: [
      {
        id: 'y6-c7-fc1',
        front: { bm: 'Pada peta berskala 1 : 200 000, 1 cm mewakili berapa km?', en: 'On a 1 : 200 000 map, 1 cm represents how many km?' },
        back: { bm: '2 km (200 000 cm ÷ 100 000 = 2 km).', en: '2 km (200 000 cm ÷ 100 000 = 2 km).' },
        backMath: '2 km',
      },
      {
        id: 'y6-c7-fc2',
        front: { bm: 'Titik K(3, 5) bergerak 4 unit ke kanan dan 2 unit ke bawah. Apakah koordinat baharunya?', en: 'Point K(3, 5) moves 4 units right and 2 units down. What are its new coordinates?' },
        back: { bm: '(7, 3).', en: '(7, 3).' },
        backMath: '(7, 3)',
      },
      {
        id: 'y6-c7-fc3',
        front: { bm: 'Gabungkan A : B = 2 : 3 dan B : C = 4 : 5.', en: 'Combine A : B = 2 : 3 and B : C = 4 : 5.' },
        back: { bm: 'A : B : C = 8 : 12 : 15 (samakan B kepada 12).', en: 'A : B : C = 8 : 12 : 15 (equalise B to 12).' },
        backMath: '8 : 12 : 15',
      },
      {
        id: 'y6-c7-fc4',
        front: { bm: 'Panjang sebenar dewan ialah 36 m pada skala 1 : 300. Berapa cm pada pelan?', en: 'Actual hall length is 36 m at scale 1 : 300. How many cm on the plan?' },
        back: { bm: '12 cm (3 600 cm ÷ 300 = 12 cm).', en: '12 cm (3 600 cm ÷ 300 = 12 cm).' },
        backMath: '12 cm',
      },
    ],
    quiz: [
      {
        id: 'y6-c7-q1',
        tpLevel: 2,
        prompt: {
          bm: 'Skala sebuah peta ialah 1 : 200 000. Berapakah jarak sebenar dalam km yang diwakili oleh 1 cm pada peta?',
          en: 'The scale of a map is 1 : 200 000. What actual distance in km does 1 cm on the map represent?',
        },
        options: [
          { bm: '0.2 km', en: '0.2 km' },
          { bm: '2 km', en: '2 km' },
          { bm: '20 km', en: '20 km' },
          { bm: '200 km', en: '200 km' },
        ],
        correctIndex: 1,
        explanation: {
          bm: '200 000 cm = 2 000 m = 2 km.',
          en: '200 000 cm = 2 000 m = 2 km.',
        },
        steps: [
          { bm: '1 cm mewakili 200 000 cm.', en: '1 cm represents 200 000 cm.' },
          { bm: '200 000 cm ÷ 100 000 = 2 km.', en: '200 000 cm ÷ 100 000 = 2 km.' },
        ],
      },
      {
        id: 'y6-c7-q2',
        tpLevel: 3,
        prompt: {
          bm: 'Panjang sebenar sebuah dewan ialah 36 m. Menggunakan skala 1 : 300, berapakah panjang dewan itu pada pelan lantai dalam cm?',
          en: 'The actual length of a hall is 36 m. Using a scale of 1 : 300, what is its length on the floor plan in cm?',
        },
        options: [
          { bm: '9 cm', en: '9 cm' },
          { bm: '12 cm', en: '12 cm' },
          { bm: '18 cm', en: '18 cm' },
          { bm: '120 cm', en: '120 cm' },
        ],
        correctIndex: 1,
        explanation: {
          bm: '36 m = 3 600 cm. Panjang pada pelan = 3 600 ÷ 300 = 12 cm.',
          en: '36 m = 3 600 cm. Plan length = 3 600 ÷ 300 = 12 cm.',
        },
        steps: [
          { bm: 'Tukar 36 m kepada cm: 36 × 100 = 3 600 cm.', en: 'Convert 36 m to cm: 36 × 100 = 3 600 cm.' },
          { bm: 'Bahagi dengan 300: 3 600 ÷ 300 = 12 cm.', en: 'Divide by 300: 3 600 ÷ 300 = 12 cm.' },
        ],
      },
      {
        id: 'y6-c7-q3',
        tpLevel: 4,
        prompt: {
          bm: 'Titik K(3, 5) digerakkan 4 unit ke kanan dan 2 unit ke bawah ke titik L. Apakah koordinat bagi titik L?',
          en: 'Point K(3, 5) moves 4 units right and 2 units down to point L. What are the coordinates of L?',
        },
        options: [
          { bm: '(1, 7)', en: '(1, 7)' },
          { bm: '(5, 9)', en: '(5, 9)' },
          { bm: '(7, 3)', en: '(7, 3)' },
          { bm: '(3, 7)', en: '(3, 7)' },
        ],
        correctIndex: 2,
        explanation: {
          bm: 'x = 3 + 4 = 7, dan y = 5 - 2 = 3. Koordinat L ialah (7, 3).',
          en: 'x = 3 + 4 = 7, and y = 5 - 2 = 3. Coordinates of L are (7, 3).',
        },
        steps: [
          { bm: '4 unit ke kanan: x = 3 + 4 = 7.', en: '4 units right: x = 3 + 4 = 7.' },
          { bm: '2 unit ke bawah: y = 5 - 2 = 3, menjadi (7, 3).', en: '2 units down: y = 5 - 2 = 3, giving (7, 3).' },
        ],
      },
      {
        id: 'y6-c7-q4',
        tpLevel: 5,
        prompt: {
          bm: 'Nisbah jisim tepung kepada gula ialah 5 : 2. Jika 350 g tepung digunakan, berapakah jumlah jisim tepung dan gula kesemuanya?',
          en: 'The ratio of flour to sugar by mass is 5 : 2. If 350 g of flour is used, find the total mass of flour and sugar.',
        },
        options: [
          { bm: '140 g', en: '140 g' },
          { bm: '420 g', en: '420 g' },
          { bm: '490 g', en: '490 g' },
          { bm: '560 g', en: '560 g' },
        ],
        correctIndex: 2,
        explanation: {
          bm: '5 bahagian = 350 g, maka 1 bahagian = 70 g. Jumlah bahagian = 5 + 2 = 7 bahagian = 7 × 70 = 490 g.',
          en: '5 parts = 350 g, so 1 part = 70 g. Total parts = 5 + 2 = 7 parts = 7 × 70 = 490 g.',
        },
        steps: [
          { bm: '1 bahagian = 350 ÷ 5 = 70 g.', en: '1 part = 350 ÷ 5 = 70 g.' },
          { bm: 'Jumlah = (5 + 2) × 70 = 490 g.', en: 'Total = (5 + 2) × 70 = 490 g.' },
        ],
      },
      {
        id: 'y6-c7-q5',
        tpLevel: 6,
        prompt: {
          bm: 'Nisbah pelekat P kepada Q ialah 3 : 5. Selepas P menerima 12 keping pelekat lagi dan Q tidak berubah, nisbah baharu menjadi 9 : 10. Berapakah bilangan asal pelekat P?',
          en: 'The ratio of stickers P to Q is 3 : 5. After P receives 12 more stickers while Q stays unchanged, the new ratio becomes 9 : 10. How many stickers did P have originally?',
        },
        options: [
          { bm: '18', en: '18' },
          { bm: '24', en: '24' },
          { bm: '30', en: '30' },
          { bm: '36', en: '36' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Samakan Q: 3 : 5 = 6 : 10. Pertambahan P = 9 - 6 = 3 bahagian = 12, maka 1 bahagian = 4. Bilangan asal P = 6 × 4 = 24.',
          en: 'Equalise Q: 3 : 5 = 6 : 10. Increase in P = 9 - 6 = 3 parts = 12, so 1 part = 4. Original P = 6 × 4 = 24.',
        },
        steps: [
          { bm: 'Samakan bahagian Q: 3 : 5 = 6 : 10.', en: 'Equalise Q’s parts: 3 : 5 = 6 : 10.' },
          { bm: 'Perubahan P = 9 - 6 = 3 bahagian = 12, jadi 1 bahagian = 4.', en: 'Change in P = 9 - 6 = 3 parts = 12, so 1 part = 4.' },
          { bm: 'Asal P = 6 × 4 = 24.', en: 'Original P = 6 × 4 = 24.' },
        ],
      },
    ],
  },
  {
    id: 'y6-c8',
    year: 6,
    strandId: 'data',
    kssrArea: 'statistics-probability',
    labId: 'data-probability',
    dskpCode: '8.1 - 8.3',
    title: {
      bm: 'Pengurusan Data & Kebolehjadian Peristiwa',
      en: 'Data Handling & Likelihood of Events',
    },
    subtitle: {
      bm: 'Sudut dan peratus carta pai serta lima tahap kebolehjadian peristiwa harian',
      en: 'Pie chart angles and percentages plus the five likelihood levels of daily events',
    },
    learningObjectives: [
      {
        bm: 'Mengira sudut sektor, peratus, dan kekerapan daripada carta pai berdasarkan putaran penuh 360°.',
        en: 'Calculate sector angles, percentages, and frequencies from pie charts using the full 360° circle.',
      },
      {
        bm: 'Menyatakan sama ada suatu peristiwa mustahil, kecil kemungkinan, sama kemungkinan, besar kemungkinan, atau pasti berlaku.',
        en: 'Classify events as impossible, unlikely, equally likely, likely, or certain.',
      },
      {
        bm: 'Menyelesaikan masalah gabungan carta pai dan kebolehjadian.',
        en: 'Solve combined pie chart and probability problems.',
      },
    ],
    estimatedMinutes: 30,
    notes: [
      {
        id: 'y6-c8-n1',
        heading: {
          bm: 'Sudut Sektor & Peratus Carta Pai',
          en: 'Pie Chart Sector Angles & Percentages',
        },
        body: {
          bm: 'Satu bulatan penuh dalam carta pai mempunyai sudut 360° yang mewakili 100% atau jumlah keseluruhan data. Kita boleh menukar antara kekerapan, peratus, dan sudut sektor menggunakan hubungan perkadaran daripada 360°.',
          en: 'A full circle in a pie chart measures 360°, representing 100% or the total dataset. You can convert between frequency, percentage, and sector angle using proportions of 360°.',
        },
        formula: 'Sudut Sektor = frac(Nilai Sektor, Jumlah Data) × 360°',
        table: {
          headers: [
            { bm: 'Sudut Sektor', en: 'Sector Angle' },
            { bm: 'Pecahan Bulatan', en: 'Fraction of Circle' },
            { bm: 'Peratus', en: 'Percentage' },
          ],
          rows: [
            ['180°', '1/2', '50%'],
            ['90°', '1/4', '25%'],
            ['72°', '1/5', '20%'],
            ['45°', '1/8', '12.5%'],
            ['36°', '1/10', '10%'],
          ],
        },
      },
      {
        id: 'y6-c8-n2',
        heading: {
          bm: 'Lima Tahap Kebolehjadian Peristiwa',
          en: 'The Five Likelihood Levels of Events',
        },
        body: {
          bm: 'Kebolehjadian mengukur kemungkinan sesuatu peristiwa berlaku menggunakan lima peringkat daripada 0% hingga 100%: Mustahil (0%), Kecil Kemungkinan (> 0% tetapi < 50%), Sama Kemungkinan (tepat 50%), Besar Kemungkinan (> 50% tetapi < 100%), dan Pasti (100%).',
          en: 'Likelihood measures how probable an event is on a five-level scale from 0% to 100%: Impossible (0%), Unlikely (> 0% and < 50%), Equally Likely (exactly 50%), Likely (> 50% and < 100%), and Certain (100%).',
        },
        keyPoints: [
          {
            bm: 'Peristiwa "Sama Kemungkinan" hanya berlaku apabila kedua-dua hasil mempunyai peluang tepat 50% (seperti melambung duit syiling adil).',
            en: 'An "Equally Likely" event occurs only when outcomes split the probability at exactly 50% (such as tossing a fair coin).',
          },
        ],
      },
      {
        id: 'y6-c8-n3',
        heading: {
          bm: 'Menghubungkan Carta Pai dengan Kebolehjadian',
          en: 'Connecting Pie Charts to Likelihood',
        },
        body: {
          bm: 'Jika seorang individu dipilih secara rawak daripada populasi dalam carta pai, kebolehjadian memilih kategori tertentu bergantung kepada saiz sudutnya berbanding 180° (separuh bulatan) dan 360° (bulatan penuh).',
          en: 'When an item is chosen at random from a pie chart population, the likelihood of picking a given category depends on its sector angle compared to 180° (half circle) and 360° (full circle).',
        },
      },
    ],
    workedExamples: [
      {
        id: 'y6-c8-ex1',
        title: {
          bm: 'Mencari Sudut Baki dan Kekerapan Carta Pai',
          en: 'Finding Missing Angle and Frequency in a Pie Chart',
        },
        problem: {
          bm: 'Carta pai menunjukkan 180 buah kenderaan di kawasan parkir: Kereta 120°, Motosikal 90°, Van 54°, dan selebihnya Bas. Hitung sudut bagi Bas dan bilangan bas yang ada.',
          en: 'A pie chart shows 180 vehicles in a car park: Cars 120°, Motorcycles 90°, Vans 54°, and the rest are Buses. Find the angle for Buses and the number of buses.',
        },
        tpLevel: 3,
        steps: [
          {
            title: { bm: 'Hitung sudut sektor Bas', en: 'Calculate the Bus sector angle' },
            math: '360° - (120° + 90° + 54°) = 360° - 264° = 96°',
            explanation: {
              bm: 'Jumlah sudut satu bulatan ialah 360°.',
              en: 'Total angle in a circle is 360°.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
          {
            title: { bm: 'Hitung bilangan bas', en: 'Calculate the number of buses' },
            math: 'frac(96°,360°) × 180 = 48 buah / buses',
            explanation: {
              bm: 'Permudahkan 180 ÷ 360 = 1/2, lalu 96 ÷ 2 = 48.',
              en: 'Simplify 180 ÷ 360 = 1/2, then 96 ÷ 2 = 48.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
        ],
        finalAnswer: { bm: 'Sudut Bas = 96°, Bilangan = 48 buah bas', en: 'Bus angle = 96°, Count = 48 buses' },
        finalMath: '96°, 48',
      },
      {
        id: 'y6-c8-ex2',
        title: {
          bm: 'Mengelaskan Tiga Peristiwa Harian mengikut Skala Kebolehjadian',
          en: 'Classifying Three Events on the Likelihood Scale',
        },
        problem: {
          bm: 'Nyatakan tahap kebolehjadian bagi: (a) Mendapat nombor 7 apabila membaling dadu adil 6 sisi; (b) Mendapat gambar kepala apabila melambung syiling adil; (c) Mengambil guli merah dari beg berisi 9 guli merah dan 1 guli biru.',
          en: 'State the likelihood of: (a) Rolling a 7 on a standard 6-sided die; (b) Getting heads when tossing a fair coin; (c) Drawing a red marble from a bag with 9 red and 1 blue marble.',
        },
        tpLevel: 4,
        steps: [
          {
            title: { bm: 'Nilai peristiwa (a) dan (b)', en: 'Evaluate events (a) and (b)' },
            math: '(a) 0/6 -> Mustahil / Impossible; (b) 1/2 -> Sama kemungkinan / Equally likely',
            explanation: {
              bm: 'Dadu hanya mempunyai nombor 1 hingga 6; syiling adil mempunyai 2 hasil yang sama banyak.',
              en: 'A standard die only has faces 1 to 6; a fair coin has 2 equally balanced outcomes.',
            },
            markHint: { bm: '2 markah', en: '2 marks' },
          },
          {
            title: { bm: 'Nilai peristiwa (c)', en: 'Evaluate event (c)' },
            math: '(c) 9/10 (90%) -> Besar kemungkinan / Likely',
            explanation: {
              bm: 'Bilangan guli merah jauh melebihi separuh, tetapi masih ada 1 guli biru jadi bukan pasti.',
              en: 'Red marbles far exceed half, yet 1 blue marble remains so it is not certain.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
        ],
        finalAnswer: {
          bm: '(a) Mustahil, (b) Sama kemungkinan, (c) Besar kemungkinan',
          en: '(a) Impossible, (b) Equally likely, (c) Likely',
        },
      },
      {
        id: 'y6-c8-ex3',
        title: {
          bm: 'Mencari Jumlah Keseluruhan daripada Sudut Carta Pai',
          en: 'Finding Total Frequency from a Pie Chart Angle',
        },
        problem: {
          bm: 'Dalam carta pai genre buku, sektor Fiksyen mempunyai sudut 144° dan mewakili 120 buah buku. Sektor Sains pula ialah 25% daripada keseluruhan buku. Berapakah bilangan buku Sains?',
          en: 'In a pie chart of book genres, Fiction has a 144° sector representing 120 books. Science is 25% of all books. How many Science books are there?',
        },
        tpLevel: 5,
        steps: [
          {
            title: { bm: 'Cari jumlah buku keseluruhan', en: 'Find total number of books' },
            math: 'frac(144°,360°) = frac(2,5); Jumlah / Total = 120 ÷ frac(2,5) = 300 buah / books',
            explanation: {
              bm: '2 bahagian bersamaan 120 buku, jadi 5 bahagian bersamaan 300 buku.',
              en: '2 parts equal 120 books, so 5 parts equal 300 books.',
            },
            markHint: { bm: '2 markah', en: '2 marks' },
          },
          {
            title: { bm: 'Hitung 25% untuk buku Sains', en: 'Calculate 25% for Science books' },
            math: '25% × 300 = 75 buah / books',
            explanation: {
              bm: 'Suku daripada 300 ialah 75 buah buku Sains.',
              en: 'One quarter of 300 is 75 Science books.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
        ],
        finalAnswer: { bm: '75 buah buku Sains', en: '75 Science books' },
        finalMath: '75',
      },
    ],
    tips: [
      {
        id: 'y6-c8-t1',
        kind: 'tip',
        title: { bm: '3.6° Mewakili 1% dalam Carta Pai', en: '3.6° Equals 1% in Any Pie Chart' },
        content: {
          bm: 'Oleh sebab 360° ÷ 100 = 3.6°, darabkan peratus dengan 3.6 untuk mendapat sudut, atau bahagi sudut dengan 3.6 untuk mendapat peratus dengan cepat!',
          en: 'Because 360° ÷ 100 = 3.6°, multiply a percentage by 3.6 to get its angle, or divide an angle by 3.6 to get its percentage fast!',
        },
      },
      {
        id: 'y6-c8-t2',
        kind: 'mistake',
        title: { bm: 'Kesilapan Lazim: Menggelar Peristiwa 90% sebagai "Pasti"', en: 'Common Mistake: Calling a 90% Event "Certain"' },
        content: {
          bm: 'Selagi terdapat walaupun satu hasil lain yang mungkin berlaku, peristiwa itu ialah "Besar kemungkinan", bukan "Pasti". "Pasti" hanya untuk peluang 100%.',
          en: 'As long as even one alternative outcome exists, the event is "Likely", not "Certain". "Certain" applies strictly to 100% probability.',
        },
      },
      {
        id: 'y6-c8-t3',
        kind: 'kbat',
        title: { bm: 'Gunakan Garis 180° untuk Menilai Kebolehjadian', en: 'Use 180° as the Halfway Benchmark for Likelihood' },
        content: {
          bm: 'Sudut sektor di bawah 180° (tetapi > 0°) bermaksud kecil kemungkinan, tepat 180° bermaksud sama kemungkinan, dan melebihi 180° (tetapi < 360°) bermaksud besar kemungkinan.',
          en: 'A sector angle below 180° (above 0°) is unlikely, exactly 180° is equally likely, and above 180° (below 360°) is likely.',
        },
      },
    ],
    flashcards: [
      {
        id: 'y6-c8-fc1',
        front: { bm: 'Namakan lima tahap kebolehjadian peristiwa.', en: 'Name the five likelihood levels of an event.' },
        back: { bm: 'Mustahil, Kecil kemungkinan, Sama kemungkinan, Besar kemungkinan, Pasti.', en: 'Impossible, Unlikely, Equally likely, Likely, Certain.' },
      },
      {
        id: 'y6-c8-fc2',
        front: { bm: 'Sudut 108° dalam carta pai mewakili berapa peratus?', en: 'A 108° sector in a pie chart represents what percentage?' },
        frontMath: 'frac(108°,360°) × 100%',
        back: { bm: '30% (kerana 108 ÷ 3.6 = 30).', en: '30% (because 108 ÷ 3.6 = 30).' },
        backMath: '30%',
      },
      {
        id: 'y6-c8-fc3',
        front: { bm: 'Sudut sektor bagi 1/5 data dalam carta pai', en: 'Sector angle for 1/5 of data in a pie chart' },
        back: { bm: '72° (1/5 × 360° = 72°).', en: '72° (1/5 × 360° = 72°).' },
        backMath: '72°',
      },
      {
        id: 'y6-c8-fc4',
        front: { bm: 'Bilakah suatu peristiwa dikatakan "Sama kemungkinan"?', en: 'When is an event called "Equally likely"?' },
        back: { bm: 'Apabila peluangnya berlaku dan tidak berlaku adalah tepat 50% setiap satu.', en: 'When the chance of occurring and not occurring is exactly 50% each.' },
      },
    ],
    quiz: [
      {
        id: 'y6-c8-q1',
        tpLevel: 2,
        prompt: {
          bm: 'Sebuah beg mengandungi 8 biji bola hijau dan 2 biji bola kuning. Apakah kebolehjadian sebiji bola hijau dipilih secara rawak?',
          en: 'A bag contains 8 green balls and 2 yellow balls. What is the likelihood of picking a green ball at random?',
        },
        options: [
          { bm: 'Kecil kemungkinan', en: 'Unlikely' },
          { bm: 'Sama kemungkinan', en: 'Equally likely' },
          { bm: 'Besar kemungkinan', en: 'Likely' },
          { bm: 'Pasti', en: 'Certain' },
        ],
        correctIndex: 2,
        explanation: {
          bm: '8 daripada 10 bola (80%) berwarna hijau, namun masih ada 2 bola kuning, jadi ia besar kemungkinan.',
          en: '8 out of 10 balls (80%) are green, yet 2 yellow balls remain, so it is likely.',
        },
        steps: [
          { bm: 'Kira nisbah hijau: 8/10 = 80% (> 50%).', en: 'Find green proportion: 8/10 = 80% (> 50%).' },
          { bm: 'Masih ada bola kuning (< 100%), maka besar kemungkinan.', en: 'Yellow balls still exist (< 100%), so it is likely.' },
        ],
      },
      {
        id: 'y6-c8-q2',
        tpLevel: 3,
        prompt: {
          bm: 'Berapakah peratus yang diwakili oleh sektor bersudut 108° dalam sebuah carta pai?',
          en: 'What percentage of a pie chart does a 108° sector represent?',
        },
        options: [
          { bm: '25%', en: '25%' },
          { bm: '30%', en: '30%' },
          { bm: '32%', en: '32%' },
          { bm: '36%', en: '36%' },
        ],
        correctIndex: 1,
        explanation: {
          bm: '(108° ÷ 360°) × 100% = 30%.',
          en: '(108° ÷ 360°) × 100% = 30%.',
        },
        steps: [
          { bm: 'Tulis pecahan sudut: 108° / 360°.', en: 'Write the angle fraction: 108° / 360°.' },
          { bm: 'Darab dengan 100%: 0.3 × 100% = 30%.', en: 'Multiply by 100%: 0.3 × 100% = 30%.' },
        ],
      },
      {
        id: 'y6-c8-q3',
        tpLevel: 4,
        prompt: {
          bm: 'Peristiwa manakah yang mempunyai tahap kebolehjadian "Sama kemungkinan"?',
          en: 'Which event has the likelihood "Equally likely"?',
        },
        options: [
          { bm: 'Matahari terbit di sebelah barat esok', en: 'The Sun rising in the west tomorrow' },
          { bm: 'Memilih kad bernombor genap daripada kad bernombor 1 hingga 10', en: 'Drawing an even-numbered card from cards numbered 1 to 10' },
          { bm: 'Memilih huruf vokal daripada perkataan "MATEMATIK"', en: 'Picking a vowel from the word "MATHEMATICS"' },
          { bm: 'Hari Khamis datang selepas hari Rabu', en: 'Thursday coming after Wednesday' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Daripada nombor 1 hingga 10, terdapat 5 nombor genap (2, 4, 6, 8, 10) dan 5 nombor ganjil (1, 3, 5, 7, 9), iaitu tepat 50%.',
          en: 'From 1 to 10, there are 5 even numbers (2, 4, 6, 8, 10) and 5 odd numbers (1, 3, 5, 7, 9), which is exactly 50%.',
        },
        steps: [
          { bm: 'Kira peluang kad genap dari 1 hingga 10: 5 daripada 10.', en: 'Count even cards from 1 to 10: 5 out of 10.' },
          { bm: '5/10 = 50% = Sama kemungkinan.', en: '5/10 = 50% = Equally likely.' },
        ],
      },
      {
        id: 'y6-c8-q4',
        tpLevel: 5,
        prompt: {
          bm: 'Carta pai menunjukkan cara 240 orang murid datang ke sekolah. Sudut sektor bagi berbasikal ialah 54°. Berapakah bilangan murid yang berbasikal?',
          en: 'A pie chart shows how 240 pupils travel to school. The sector angle for cycling is 54°. How many pupils cycle?',
        },
        options: [
          { bm: '27', en: '27' },
          { bm: '32', en: '32' },
          { bm: '36', en: '36' },
          { bm: '45', en: '45' },
        ],
        correctIndex: 2,
        explanation: {
          bm: '(54° ÷ 360°) × 240 = 3/20 × 240 = 36 orang murid.',
          en: '(54° ÷ 360°) × 240 = 3/20 × 240 = 36 pupils.',
        },
        steps: [
          { bm: 'Permudahkan pecahan sudut: 54° / 360° = 3/20.', en: 'Simplify the angle fraction: 54° / 360° = 3/20.' },
          { bm: '3/20 × 240 = 36 orang murid.', en: '3/20 × 240 = 36 pupils.' },
        ],
      },
      {
        id: 'y6-c8-q5',
        tpLevel: 6,
        prompt: {
          bm: 'Dalam tinjauan ke atas 360 orang, 90 memilih Teh, 135 memilih Kopi, 90 memilih Jus, dan selebihnya memilih Susu. Berapakah sudut sektor Susu, dan apakah kebolehjadian seseorang yang dipilih secara rawak memilih Kopi?',
          en: 'In a survey of 360 people, 90 chose Tea, 135 chose Coffee, 90 chose Juice, and the rest chose Milk. What is the angle for Milk, and what is the likelihood that a randomly chosen person chose Coffee?',
        },
        options: [
          { bm: '45°, Kecil kemungkinan', en: '45°, Unlikely' },
          { bm: '45°, Sama kemungkinan', en: '45°, Equally likely' },
          { bm: '60°, Kecil kemungkinan', en: '60°, Unlikely' },
          { bm: '45°, Besar kemungkinan', en: '45°, Likely' },
        ],
        correctIndex: 0,
        explanation: {
          bm: 'Susu = 360 - (90 + 135 + 90) = 45 orang, iaitu sudut 45°. Kopi ialah 135/360 = 37.5% (< 50%), maka kebolehjadiannya ialah Kecil kemungkinan.',
          en: 'Milk = 360 - (90 + 135 + 90) = 45 people, giving 45°. Coffee is 135/360 = 37.5% (< 50%), so its likelihood is Unlikely.',
        },
        steps: [
          { bm: 'Bilangan Susu = 360 - 315 = 45 orang; sudut = (45/360) × 360° = 45°.', en: 'Milk count = 360 - 315 = 45 people; angle = (45/360) × 360° = 45°.' },
          { bm: 'Kopi = 135/360 = 37.5% (< 50%), maka kebolehjadian ialah Kecil kemungkinan.', en: 'Coffee = 135/360 = 37.5% (< 50%), so likelihood is Unlikely.' },
        ],
      },
    ],
  },
];
