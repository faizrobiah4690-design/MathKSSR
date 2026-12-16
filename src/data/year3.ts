import type { ChapterData } from '../types/math';

export const YEAR3_CHAPTERS: ChapterData[] = [
  {
    id: 'y3-c1',
    year: 3,
    strandId: 'numbers',
    kssrArea: 'numbers-ops',
    labId: 'place-value',
    dskpCode: '1.1 – 1.8',
    title: {
      bm: 'Nombor Bulat Hingga 10 000',
      en: 'Whole Numbers Up to 10 000',
    },
    subtitle: {
      bm: 'Nilai tempat, nilai digit, cerakinan, susunan, pembundaran, dan pola nombor.',
      en: 'Place value, digit value, partitioning, comparing, rounding, and number patterns.',
    },
    learningObjectives: [
      {
        bm: 'Membaca, menyebut, dan menulis sebarang nombor bulat hingga 10 000 dalam angka dan perkataan.',
        en: 'Read, state, and write any whole number up to 10 000 in numerals and words.',
      },
      {
        bm: 'Menentukan nilai tempat dan nilai digit serta mencerakinkan nombor hingga 10 000.',
        en: 'Determine place value and digit value, and partition numbers up to 10 000.',
      },
      {
        bm: 'Membundarkan nombor bulat kepada puluh, ratus, dan ribu terdekat.',
        en: 'Round whole numbers to the nearest ten, hundred, and thousand.',
      },
      {
        bm: 'Melengkapkan pola nombor menaik dan menurun secara tertib.',
        en: 'Complete ascending and descending number patterns systematically.',
      },
    ],
    estimatedMinutes: 30,
    notes: [
      {
        id: 'y3-c1-n1',
        heading: {
          bm: 'Nilai Tempat dan Nilai Digit Hingga 10 000',
          en: 'Place Value and Digit Value Up to 10 000',
        },
        body: {
          bm: 'Setiap digit dalam nombor 4-digit mempunyai nilai tempat (sa, puluh, ratus, ribu) dan nilai digit mengikut kedudukannya. Bagi nombor 6 482, digit 6 berada di tempat ribu dengan nilai digit 6 000.',
          en: 'Every digit in a 4-digit number has a place value (ones, tens, hundreds, thousands) and a digit value based on its position. In 6 482, the digit 6 is in the thousands place with a digit value of 6 000.',
        },
        formula: '6 482 = 6 000 + 400 + 80 + 2',
        keyPoints: [
          {
            bm: 'Cerakinan nilai tempat: 6 ribu + 4 ratus + 8 puluh + 2 sa.',
            en: 'Place-value partitioning: 6 thousands + 4 hundreds + 8 tens + 2 ones.',
          },
          {
            bm: 'Cerakinan nilai digit: 6 000 + 400 + 80 + 2.',
            en: 'Digit-value partitioning: 6 000 + 400 + 80 + 2.',
          },
        ],
        table: {
          headers: [
            { bm: 'Ribu', en: 'Thousands' },
            { bm: 'Ratus', en: 'Hundreds' },
            { bm: 'Puluh', en: 'Tens' },
            { bm: 'Sa', en: 'Ones' },
          ],
          rows: [
            ['6', '4', '8', '2'],
            ['6 000', '400', '80', '2'],
          ],
        },
      },
      {
        id: 'y3-c1-n2',
        heading: {
          bm: 'Membanding dan Menyusun Nombor',
          en: 'Comparing and Ordering Numbers',
        },
        body: {
          bm: 'Untuk membandingkan dua nombor 4-digit, mulakan dari nilai tempat terbesar iaitu ribu, diikuti ratus, puluh, dan sa. Susunan tertib menaik bermula daripada nilai terkecil hingga terbesar.',
          en: 'To compare two 4-digit numbers, start from the greatest place value (thousands), followed by hundreds, tens, and ones. Ascending order goes from smallest to largest.',
        },
        formula: '3 489 < 3 512 < 4 005',
        keyPoints: [
          {
            bm: 'Bandingkan digit ribu dahulu; jika sama, lihat digit ratus dan seterusnya.',
            en: 'Compare the thousands digit first; if equal, move to hundreds and so on.',
          },
          {
            bm: 'Simbol < bermaksud kurang daripada dan > bermaksud lebih daripada.',
            en: 'The symbol < means less than and > means greater than.',
          },
        ],
      },
      {
        id: 'y3-c1-n3',
        heading: {
          bm: 'Membundarkan Nombor Bulat',
          en: 'Rounding Whole Numbers',
        },
        body: {
          bm: 'Kenal pasti digit pada nilai tempat yang hendak dibundarkan, kemudian semak digit di sebelah kanannya. Jika digit di sebelah kanan ialah 0, 1, 2, 3, atau 4, kekalkan digit sasaran. Jika 5, 6, 7, 8, atau 9, tambah 1 kepada digit sasaran.',
          en: 'Identify the target place-value digit and check the digit immediately to its right. If the right-hand digit is 0, 1, 2, 3, or 4, keep the target digit unchanged. If it is 5, 6, 7, 8, or 9, add 1 to the target digit.',
        },
        formula: '6 482 → 6 480 (puluh) | 6 500 (ratus) | 6 000 (ribu)',
        keyPoints: [
          {
            bm: 'Semua digit di sebelah kanan nilai tempat sasaran menjadi sifar (0).',
            en: 'All digits to the right of the target place value become zeros (0).',
          },
          {
            bm: 'Bundaran nombor membantu membuat anggaran pantas yang munasabah.',
            en: 'Rounding helps produce quick and reasonable estimates.',
          },
        ],
      },
    ],
    workedExamples: [
      {
        id: 'y3-c1-ex1',
        title: {
          bm: 'Cerakin dan Bundarkan Nombor',
          en: 'Partition and Round a Number',
        },
        problem: {
          bm: 'Diberi nombor 7 368. Nyatakan cerakinan nilai digit dan bundarkan kepada ratus terdekat.',
          en: 'Given the number 7 368. State its digit-value partition and round it to the nearest hundred.',
        },
        problemMath: '7 368',
        tpLevel: 3,
        steps: [
          {
            title: {
              bm: 'Kenal pasti setiap nilai digit',
              en: 'Identify each digit value',
            },
            math: '7 000 + 300 + 60 + 8',
            explanation: {
              bm: 'Digit 7 bernilai 7 000, digit 3 bernilai 300, digit 6 bernilai 60, dan digit 8 bernilai 8.',
              en: 'Digit 7 has value 7 000, digit 3 has value 300, digit 6 has value 60, and digit 8 has value 8.',
            },
            markHint: {
              bm: '1 markah untuk cerakinan yang betul.',
              en: '1 mark for the correct partition.',
            },
          },
          {
            title: {
              bm: 'Bundarkan kepada ratus terdekat',
              en: 'Round to the nearest hundred',
            },
            math: '7 368 → 7 400',
            explanation: {
              bm: 'Digit di tempat ratus ialah 3. Digit di sebelah kanannya ialah 6 (≥ 5), jadi tambah 1 pada 3 menjadi 4 dan tukar puluh serta sa kepada 0.',
              en: 'The hundreds digit is 3. The digit to its right is 6 (≥ 5), so add 1 to 3 to get 4 and replace tens and ones with 0.',
            },
            markHint: {
              bm: '1 markah untuk jawapan bundar yang tepat.',
              en: '1 mark for the accurate rounded value.',
            },
          },
        ],
        finalAnswer: {
          bm: 'Cerakinan: 7 000 + 300 + 60 + 8; ratus terdekat: 7 400.',
          en: 'Partition: 7 000 + 300 + 60 + 8; nearest hundred: 7 400.',
        },
        finalMath: '7 400',
      },
      {
        id: 'y3-c1-ex2',
        title: {
          bm: 'Melengkapkan Pola Nombor',
          en: 'Completing a Number Pattern',
        },
        problem: {
          bm: 'Tentukan nombor yang tertinggal dalam pola berikut: 4 825, 4 775, 4 725, ___, 4 625.',
          en: 'Find the missing number in the pattern: 4 825, 4 775, 4 725, ___, 4 625.',
        },
        problemMath: '4 825, 4 775, 4 725, ?, 4 625',
        tpLevel: 4,
        steps: [
          {
            title: {
              bm: 'Cari beza antara dua sebutan berturutan',
              en: 'Find the difference between consecutive terms',
            },
            math: '4 825 - 4 775 = 50',
            explanation: {
              bm: 'Nombor semakin berkurang sebanyak 50 pada setiap langkah.',
              en: 'The numbers decrease by 50 at each step.',
            },
          },
          {
            title: {
              bm: 'Tolak 50 daripada sebutan ketiga dan semak',
              en: 'Subtract 50 from the third term and verify',
            },
            math: '4 725 - 50 = 4 675',
            explanation: {
              bm: 'Semakan: 4 675 - 50 = 4 625, sepadan dengan sebutan kelima.',
              en: 'Check: 4 675 - 50 = 4 625, matching the fifth term.',
            },
          },
        ],
        finalAnswer: {
          bm: 'Nombor yang tertinggal ialah 4 675.',
          en: 'The missing number is 4 675.',
        },
        finalMath: '4 675',
      },
    ],
    tips: [
      {
        id: 'y3-c1-t1',
        kind: 'tip',
        title: {
          bm: 'Guna Jadual Nilai Tempat',
          en: 'Use a Place-Value Grid',
        },
        content: {
          bm: 'Apabila menulis nombor daripada perkataan seperti "lima ribu tiga puluh lapan", tulis tempat R, Ra, P, S dahulu dan isi sifar pada tempat ratus yang kosong.',
          en: 'When writing numbers from words like "five thousand and thirty-eight", draw Th, H, T, O columns first and place a zero in the empty hundreds column.',
        },
        example: '5 038',
      },
      {
        id: 'y3-c1-t2',
        kind: 'mistake',
        title: {
          bm: 'Kesilapan Bundar Berantai',
          en: 'Chain-Rounding Trap',
        },
        content: {
          bm: 'Jangan bundar langkah demi langkah dari sa ke puluh dahulu sebelum ke ratus. Untuk 4 649 kepada ratus terdekat, lihat digit puluh (4) sahaja, bukan digit sa (9).',
          en: 'Never round step-by-step from ones to tens before hundreds. For 4 649 to the nearest hundred, check only the tens digit (4), not the ones digit (9).',
        },
        example: '4 649 → 4 600',
      },
      {
        id: 'y3-c1-t3',
        kind: 'kbat',
        title: {
          bm: 'Membina Nombor Terbesar & Terkecil',
          en: 'Forming Largest & Smallest Numbers',
        },
        content: {
          bm: 'Untuk membentuk nombor 4-digit terkecil apabila diberi digit sifar (contohnya 3, 0, 8, 5), jangan letak 0 di depan kerana itu menjadikannya nombor 3-digit. Mulakan dengan 3 diikuti 0.',
          en: 'To form the smallest 4-digit number when given a zero (e.g. 3, 0, 8, 5), never place 0 first as that makes a 3-digit number. Start with 3 followed by 0.',
        },
        example: '3 058',
      },
    ],
    flashcards: [
      {
        id: 'y3-c1-fc1',
        front: {
          bm: 'Apakah nilai digit bagi angka 5 dalam 8 534?',
          en: 'What is the digit value of 5 in 8 534?',
        },
        frontMath: '8 534',
        back: {
          bm: '500 (tempat ratus).',
          en: '500 (hundreds place).',
        },
        backMath: '500',
        hint: {
          bm: 'Kira dari kanan: sa, puluh, ratus.',
          en: 'Count from the right: ones, tens, hundreds.',
        },
      },
      {
        id: 'y3-c1-fc2',
        front: {
          bm: 'Bundarkan 6 482 kepada ribu terdekat.',
          en: 'Round 6 482 to the nearest thousand.',
        },
        frontMath: '6 482',
        back: {
          bm: '6 000 kerana digit ratus ialah 4 (kurang daripada 5).',
          en: '6 000 because the hundreds digit is 4 (less than 5).',
        },
        backMath: '6 000',
      },
      {
        id: 'y3-c1-fc3',
        front: {
          bm: 'Tulis "sembilan ribu tujuh puluh dua" dalam angka.',
          en: 'Write "nine thousand and seventy-two" in numerals.',
        },
        back: {
          bm: '9 072',
          en: '9 072',
        },
        backMath: '9 072',
        hint: {
          bm: 'Tiada nilai ratus, jadi letakkan 0 di tempat ratus.',
          en: 'There are no hundreds, so put 0 in the hundreds place.',
        },
      },
      {
        id: 'y3-c1-fc4',
        front: {
          bm: 'Apakah beza cerakinan nilai tempat dengan cerakinan nilai digit?',
          en: 'How does place-value partitioning differ from digit-value partitioning?',
        },
        back: {
          bm: 'Nilai tempat menggunakan perkataan (ribu, ratus, puluh, sa); nilai digit menggunakan nombor dengan sifar.',
          en: 'Place-value partitioning uses words (thousands, hundreds, tens, ones); digit-value uses numbers with zeros.',
        },
      },
    ],
    quiz: [
      {
        id: 'y3-c1-q1',
        tpLevel: 2,
        prompt: {
          bm: 'Apakah nilai digit bagi angka bergaris dalam nombor 8 534 bagi digit 5?',
          en: 'What is the digit value of 5 in the number 8 534?',
        },
        promptMath: '8 534',
        options: [
          { bm: '5', en: '5' },
          { bm: '50', en: '50' },
          { bm: '500', en: '500' },
          { bm: '5 000', en: '5 000' },
        ],
        correctIndex: 2,
        explanation: {
          bm: 'Digit 5 berada pada nilai tempat ratus, maka nilai digitnya ialah 500.',
          en: 'The digit 5 is in the hundreds place, so its digit value is 500.',
        },
      },
      {
        id: 'y3-c1-q2',
        tpLevel: 3,
        prompt: {
          bm: 'Bentukkan nombor 4-digit terbesar menggunakan kesemua kad digit 3, 9, 0, dan 6.',
          en: 'Form the largest 4-digit number using all the digit cards 3, 9, 0, and 6.',
        },
        options: [
          { bm: '9 360', en: '9 360' },
          { bm: '9 630', en: '9 630' },
          { bm: '9 603', en: '9 603' },
          { bm: '6 930', en: '6 930' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Susun digit daripada terbesar ke terkecil dari kiri ke kanan: 9, 6, 3, 0 menghasilkan 9 630.',
          en: 'Arrange the digits from largest to smallest from left to right: 9, 6, 3, 0 gives 9 630.',
        },
      },
      {
        id: 'y3-c1-q3',
        tpLevel: 4,
        prompt: {
          bm: 'Bundarkan 4 649 kepada ratus terdekat.',
          en: 'Round 4 649 to the nearest hundred.',
        },
        promptMath: '4 649',
        options: [
          { bm: '4 600', en: '4 600' },
          { bm: '4 650', en: '4 650' },
          { bm: '4 700', en: '4 700' },
          { bm: '5 000', en: '5 000' },
        ],
        correctIndex: 0,
        explanation: {
          bm: 'Digit di tempat ratus ialah 6 dan digit puluh di sebelah kanannya ialah 4 (< 5), maka dibundarkan kepada 4 600.',
          en: 'The hundreds digit is 6 and the tens digit to its right is 4 (< 5), so it rounds down to 4 600.',
        },
        steps: [
          { bm: 'Kenal pasti digit ratus: 6.', en: 'Identify the hundreds digit: 6.' },
          { bm: 'Semak digit puluh: 4 kurang daripada 5, jadi kekal 4 600.', en: 'Check the tens digit: 4 is less than 5, so keep 4 600.' },
        ],
      },
      {
        id: 'y3-c1-q4',
        tpLevel: 5,
        prompt: {
          bm: 'Sebuah nombor 4-digit dibundarkan kepada ribu terdekat menjadi 6 000. Digit ratusnya ialah 4, digit sa ialah 4, dan digit puluhnya ialah dua kali digit sa. Apakah nombor itu?',
          en: 'A 4-digit number rounds to 6 000 to the nearest thousand. Its hundreds digit is 4, its ones digit is 4, and its tens digit is twice its ones digit. What is the number?',
        },
        options: [
          { bm: '6 448', en: '6 448' },
          { bm: '6 484', en: '6 484' },
          { bm: '5 484', en: '5 484' },
          { bm: '6 844', en: '6 844' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Digit ribu = 6 (kerana ratusan 4 < 5 kekal 6 000), ratus = 4, puluh = 2 × 4 = 8, sa = 4. Nombornya ialah 6 484.',
          en: 'Thousands digit = 6 (since hundreds 4 < 5 stays 6 000), hundreds = 4, tens = 2 × 4 = 8, ones = 4. The number is 6 484.',
        },
        steps: [
          { bm: 'Digit puluh = 2 × 4 = 8.', en: 'Tens digit = 2 × 4 = 8.' },
          { bm: 'Susun digit: 6 ribu, 4 ratus, 8 puluh, 4 sa = 6 484.', en: 'Assemble digits: 6 thousands, 4 hundreds, 8 tens, 4 ones = 6 484.' },
        ],
      },
    ],
  },
  {
    id: 'y3-c2',
    year: 3,
    strandId: 'numbers',
    kssrArea: 'numbers-ops',
    labId: 'place-value',
    dskpCode: '2.1 – 2.7',
    title: {
      bm: 'Operasi Asas & Operasi Bergabung',
      en: 'Basic & Combined Operations',
    },
    subtitle: {
      bm: 'Tambah, tolak, darab, bahagi, operasi bergabung tambah dan tolak, serta anu.',
      en: 'Addition, subtraction, multiplication, division, mixed add/subtract, and unknowns.',
    },
    learningObjectives: [
      {
        bm: 'Menambah dan menolak sebarang nombor dalam lingkungan 10 000 termasuk pengumpulan semula.',
        en: 'Add and subtract numbers within 10 000 including regrouping.',
      },
      {
        bm: 'Mendarab nombor hingga 4 digit dengan 1 digit, 10, 100, dan 1 000.',
        en: 'Multiply numbers up to 4 digits by 1 digit, 10, 100, and 1 000.',
      },
      {
        bm: 'Membahagi nombor dalam lingkungan 10 000 dengan 1 digit, 10, 100, dan 1 000.',
        en: 'Divide numbers within 10 000 by 1 digit, 10, 100, and 1 000.',
      },
      {
        bm: 'Menyelesaikan operasi bergabung tambah dan tolak dari kiri ke kanan serta masalah anu.',
        en: 'Solve combined addition and subtraction from left to right and unknown problems.',
      },
    ],
    estimatedMinutes: 35,
    notes: [
      {
        id: 'y3-c2-n1',
        heading: {
          bm: 'Tambah dan Tolak Dalam Bentuk Lazim',
          en: 'Addition and Subtraction in Standard Form',
        },
        body: {
          bm: 'Sentiasa sejajarkan digit mengikut nilai tempat bermula dari sa di sebelah kanan. Apabila hasil tambah sesuatu lajur mencapai 10 atau lebih, kumpul semula 1 ke lajur sebelah kiri.',
          en: 'Always align digits by place value starting from the ones column on the right. Whenever a column sum reaches 10 or more, regroup 1 to the next column on the left.',
        },
        formula: '3 678 + 2 547 = 6 225',
        keyPoints: [
          {
            bm: 'Semak jawapan tolak menggunakan operasi songsang (tambah).',
            en: 'Verify subtraction answers using the inverse operation (addition).',
          },
          {
            bm: 'Dalam penolakan melibatkan sifar seperti 8 000 - 3 465, pinjam berurutan dari ribu.',
            en: 'When subtracting across zeros like 8 000 - 3 465, regroup sequentially from thousands.',
          },
        ],
        lazim: {
          operator: '+',
          top: '3678',
          bottom: '2547',
          result: '6225',
          carry: '111 ',
          caption: {
            bm: 'Penambahan dengan pengumpulan semula pada sa, puluh, dan ratus.',
            en: 'Addition with regrouping across ones, tens, and hundreds.',
          },
        },
      },
      {
        id: 'y3-c2-n2',
        heading: {
          bm: 'Darab dan Bahagi Hingga 10 000',
          en: 'Multiplication and Division Up to 10 000',
        },
        body: {
          bm: 'Pendaraban ialah penambahan berulang, manakala pembahagian ialah pengongsian sama rata atau pengumpulan. Untuk mendarab dengan 10, 100, atau 1 000, tambahkan satu, dua, atau tiga sifar di hujung kanan.',
          en: 'Multiplication is repeated addition, while division is equal sharing or grouping. To multiply by 10, 100, or 1 000, append one, two, or three zeros on the right.',
        },
        formula: '458 × 6 = 2 748 | 5 248 ÷ 4 = 1 312',
        lazim: {
          operator: '×',
          top: '458',
          bottom: '6',
          result: '2748',
          carry: '34 ',
          caption: {
            bm: 'Darab bentuk lazim: 8 × 6 = 48 (bawa 4), 5 × 6 + 4 = 34 (bawa 3).',
            en: 'Standard multiplication: 8 × 6 = 48 (carry 4), 5 × 6 + 4 = 34 (carry 3).',
          },
        },
      },
      {
        id: 'y3-c2-n3',
        heading: {
          bm: 'Operasi Bergabung Tambah & Tolak dan Anu',
          en: 'Mixed Addition & Subtraction and Unknowns',
        },
        body: {
          bm: 'Apabila ayat matematik hanya melibatkan tambah dan tolak, selesaikan langkah demi langkah dari kiri ke kanan. Bagi soalan anu (contoh: □ + 1 250 = 3 000), gunakan operasi songsang untuk mencari nilai yang tidak diketahui.',
          en: 'When a number sentence contains only addition and subtraction, solve step by step from left to right. For unknown equations (e.g., □ + 1 250 = 3 000), use the inverse operation to find the missing value.',
        },
        formula: '4 350 + 1 820 - 2 495 = 6 170 - 2 495 = 3 675',
        keyPoints: [
          {
            bm: 'Tambah dan tolak mempunyai keutamaan sama, jadi ikut urutan kiri ke kanan.',
            en: 'Addition and subtraction have equal priority, so work strictly left to right.',
          },
          {
            bm: 'Jika a - □ = b, maka □ = a - b.',
            en: 'If a - □ = b, then □ = a - b.',
          },
        ],
      },
    ],
    workedExamples: [
      {
        id: 'y3-c2-ex1',
        title: {
          bm: 'Operasi Bergabung Tambah dan Tolak',
          en: 'Combined Addition and Subtraction',
        },
        problem: {
          bm: 'Hitung 2 745 + 3 689 - 1 450.',
          en: 'Calculate 2 745 + 3 689 - 1 450.',
        },
        problemMath: '2 745 + 3 689 - 1 450',
        tpLevel: 3,
        steps: [
          {
            title: {
              bm: 'Lakukan penambahan dari kiri dahulu',
              en: 'Perform the addition on the left first',
            },
            math: '2 745 + 3 689 = 6 434',
            explanation: {
              bm: 'Tambah mengikut nilai tempat: 5+9=14, 1+4+8=13, 1+7+6=14, 1+2+3=6.',
              en: 'Add by place value: 5+9=14, 1+4+8=13, 1+7+6=14, 1+2+3=6.',
            },
            markHint: {
              bm: '1 markah untuk hasil tambah pertama.',
              en: '1 mark for the first sum.',
            },
          },
          {
            title: {
              bm: 'Tolak 1 450 daripada hasil tersebut',
              en: 'Subtract 1 450 from that sum',
            },
            math: '6 434 - 1 450 = 4 984',
            explanation: {
              bm: 'Kumpul semula pada ratusan dan ribuan untuk menolak 450 daripada 434.',
              en: 'Regroup from hundreds and thousands to subtract 450 from 434.',
            },
          },
        ],
        finalAnswer: {
          bm: '4 984',
          en: '4 984',
        },
        finalMath: '4 984',
      },
      {
        id: 'y3-c2-ex2',
        title: {
          bm: 'Penyelesaian Masalah Perpustakaan',
          en: 'Library Inventory Word Problem',
        },
        problem: {
          bm: 'Sebuah perpustakaan mempunyai 4 250 buah buku. Perpustakaan menerima 1 380 buah buku baharu dan meminjamkan 945 buah buku. Berapakah baki buku yang ada?',
          en: 'A library has 4 250 books. It receives 1 380 new books and lends out 945 books. How many books remain?',
        },
        problemMath: '4 250 + 1 380 - 945',
        tpLevel: 5,
        steps: [
          {
            title: {
              bm: 'Jumlahkan buku asal dan buku baharu',
              en: 'Add the original and new books',
            },
            math: '4 250 + 1 380 = 5 630',
            explanation: {
              bm: 'Jumlah keseluruhan buku selepas menerima sumbangan baharu ialah 5 630.',
              en: 'The total number of books after receiving new stock is 5 630.',
            },
          },
          {
            title: {
              bm: 'Tolakkan buku yang dipinjam',
              en: 'Subtract the borrowed books',
            },
            math: '5 630 - 945 = 4 685',
            explanation: {
              bm: 'Semakan: 4 685 + 945 = 5 630.',
              en: 'Check: 4 685 + 945 = 5 630.',
            },
          },
        ],
        finalAnswer: {
          bm: '4 685 buah buku tinggal di perpustakaan.',
          en: '4 685 books remain in the library.',
        },
        finalMath: '4 685',
      },
    ],
    tips: [
      {
        id: 'y3-c2-t1',
        kind: 'tip',
        title: {
          bm: 'Semak dengan Operasi Songsang',
          en: 'Check Using Inverse Operations',
        },
        content: {
          bm: 'Selepas menyelesaikan penolakan atau pembahagian, semak semula secara terbalik dengan menambah atau mendarab hasil jawapan anda.',
          en: 'After completing subtraction or division, check backwards by adding or multiplying your answer.',
        },
        example: '3 870 ÷ 6 = 645 → 645 × 6 = 3 870',
      },
      {
        id: 'y3-c2-t2',
        kind: 'mistake',
        title: {
          bm: 'Jangan Tambah Dahulu Sebelum Operasi Kiri',
          en: 'Do Not Skip Ahead to Add First',
        },
        content: {
          bm: 'Untuk 3 420 - 1 685 + 2 140, tolak 1 685 daripada 3 420 dahulu. Mengira 1 685 + 2 140 lalu ditolak daripada 3 420 adalah salah!',
          en: 'For 3 420 - 1 685 + 2 140, subtract 1 685 from 3 420 first. Adding 1 685 + 2 140 and subtracting that total is wrong!',
        },
        example: '(3 420 - 1 685) + 2 140 = 3 875',
      },
      {
        id: 'y3-c2-t3',
        kind: 'kbat',
        title: {
          bm: 'Strategi Membahagi Secara Cerakinan',
          en: 'Partitioning Strategy for Division',
        },
        content: {
          bm: 'Jika sukar membahagi 5 248 ÷ 4 secara mental, cerakinkan kepada gandaan 4 yang mudah: 4 000 + 1 200 + 48, kemudian bahagi setiap bahagian dengan 4.',
          en: 'To divide 5 248 ÷ 4 mentally, split it into friendly multiples of 4: 4 000 + 1 200 + 48, then divide each part by 4.',
        },
        example: '1 000 + 300 + 12 = 1 312',
      },
    ],
    flashcards: [
      {
        id: 'y3-c2-fc1',
        front: {
          bm: 'Hitung 4 765 + 2 857.',
          en: 'Calculate 4 765 + 2 857.',
        },
        frontMath: '4 765 + 2 857',
        back: {
          bm: '7 622',
          en: '7 622',
        },
        backMath: '7 622',
      },
      {
        id: 'y3-c2-fc2',
        front: {
          bm: 'Apakah nilai anu P jika 6 500 - P = 2 750?',
          en: 'What is the unknown P if 6 500 - P = 2 750?',
        },
        frontMath: '6 500 - P = 2 750',
        back: {
          bm: 'P = 6 500 - 2 750 = 3 750',
          en: 'P = 6 500 - 2 750 = 3 750',
        },
        backMath: '3 750',
      },
      {
        id: 'y3-c2-fc3',
        front: {
          bm: 'Apakah hasil darab 648 × 7?',
          en: 'What is the product of 648 × 7?',
        },
        frontMath: '648 × 7',
        back: {
          bm: '4 536',
          en: '4 536',
        },
        backMath: '4 536',
      },
      {
        id: 'y3-c2-fc4',
        front: {
          bm: 'Apakah peraturan urutan bagi operasi bergabung tambah dan tolak?',
          en: 'What is the order rule for mixed addition and subtraction?',
        },
        back: {
          bm: 'Selesaikan mengikut susunan dari kiri ke kanan.',
          en: 'Solve strictly in order from left to right.',
        },
      },
    ],
    quiz: [
      {
        id: 'y3-c2-q1',
        tpLevel: 2,
        prompt: {
          bm: 'Cari hasil tambah 4 765 + 2 857.',
          en: 'Find the sum of 4 765 + 2 857.',
        },
        promptMath: '4 765 + 2 857',
        options: [
          { bm: '6 622', en: '6 622' },
          { bm: '7 522', en: '7 522' },
          { bm: '7 612', en: '7 612' },
          { bm: '7 622', en: '7 622' },
        ],
        correctIndex: 3,
        explanation: {
          bm: '4 765 + 2 857 = 7 622 selepas pengumpulan semula pada sa, puluh, dan ratus.',
          en: '4 765 + 2 857 = 7 622 after regrouping ones, tens, and hundreds.',
        },
      },
      {
        id: 'y3-c2-q2',
        tpLevel: 3,
        prompt: {
          bm: 'Hitung 8 000 - 3 465.',
          en: 'Calculate 8 000 - 3 465.',
        },
        promptMath: '8 000 - 3 465',
        options: [
          { bm: '4 535', en: '4 535' },
          { bm: '4 545', en: '4 545' },
          { bm: '4 635', en: '4 635' },
          { bm: '5 535', en: '5 535' },
        ],
        correctIndex: 0,
        explanation: {
          bm: '8 000 - 3 465 = 4 535. Semak: 4 535 + 3 465 = 8 000.',
          en: '8 000 - 3 465 = 4 535. Check: 4 535 + 3 465 = 8 000.',
        },
      },
      {
        id: 'y3-c2-q3',
        tpLevel: 4,
        prompt: {
          bm: 'Sebuah kilang menghasilkan 648 buah botol setiap hari. Berapakah jumlah botol yang dihasilkan dalam masa 7 hari?',
          en: 'A factory produces 648 bottles every day. How many bottles are produced in 7 days?',
        },
        promptMath: '648 × 7',
        options: [
          { bm: '4 486', en: '4 486' },
          { bm: '4 526', en: '4 526' },
          { bm: '4 536', en: '4 536' },
          { bm: '4 636', en: '4 636' },
        ],
        correctIndex: 2,
        explanation: {
          bm: '648 × 7 = (600 × 7) + (48 × 7) = 4 200 + 336 = 4 536.',
          en: '648 × 7 = (600 × 7) + (48 × 7) = 4 200 + 336 = 4 536.',
        },
      },
      {
        id: 'y3-c2-q4',
        tpLevel: 4,
        prompt: {
          bm: '3 870 biji gula-gula dibungkus sama banyak ke dalam 6 buah kotak. Berapakah bilangan gula-gula dalam setiap kotak?',
          en: '3 870 sweets are packed equally into 6 boxes. How many sweets are in each box?',
        },
        promptMath: '3 870 ÷ 6',
        options: [
          { bm: '635', en: '635' },
          { bm: '645', en: '645' },
          { bm: '655', en: '655' },
          { bm: '675', en: '675' },
        ],
        correctIndex: 1,
        explanation: {
          bm: '3 870 ÷ 6 = 645 kerana 645 × 6 = 3 870.',
          en: '3 870 ÷ 6 = 645 because 645 × 6 = 3 870.',
        },
      },
      {
        id: 'y3-c2-q5',
        tpLevel: 5,
        prompt: {
          bm: 'Selesaikan 3 420 - 1 685 + 2 140.',
          en: 'Solve 3 420 - 1 685 + 2 140.',
        },
        promptMath: '3 420 - 1 685 + 2 140',
        options: [
          { bm: '3 775', en: '3 775' },
          { bm: '3 865', en: '3 865' },
          { bm: '3 875', en: '3 875' },
          { bm: '3 975', en: '3 975' },
        ],
        correctIndex: 2,
        explanation: {
          bm: 'Dari kiri ke kanan: 3 420 - 1 685 = 1 735, kemudian 1 735 + 2 140 = 3 875.',
          en: 'From left to right: 3 420 - 1 685 = 1 735, then 1 735 + 2 140 = 3 875.',
        },
        steps: [
          { bm: 'Langkah 1: 3 420 - 1 685 = 1 735', en: 'Step 1: 3 420 - 1 685 = 1 735' },
          { bm: 'Langkah 2: 1 735 + 2 140 = 3 875', en: 'Step 2: 1 735 + 2 140 = 3 875' },
        ],
      },
    ],
  },
  {
    id: 'y3-c3',
    year: 3,
    strandId: 'fractions',
    kssrArea: 'numbers-ops',
    labId: 'fractions',
    dskpCode: '3.1 – 3.5',
    title: {
      bm: 'Pecahan, Perpuluhan & Peratus',
      en: 'Fractions, Decimals & Percentages',
    },
    subtitle: {
      bm: 'Pecahan wajar, tak wajar, nombor bercampur, perseratus, dan pengenalan peratus.',
      en: 'Proper & improper fractions, mixed numbers, hundredths, and intro to percentages.',
    },
    learningObjectives: [
      {
        bm: 'Mengenal pasti dan menamakan pecahan wajar, pecahan tak wajar, dan nombor bercampur.',
        en: 'Identify and name proper fractions, improper fractions, and mixed numbers.',
      },
      {
        bm: 'Menambah dan menolak dua pecahan wajar dengan penyebut sama atau berbeza hingga 10.',
        en: 'Add and subtract two proper fractions with same or related denominators up to 10.',
      },
      {
        bm: 'Menulis, membanding, menambah, dan menolak nombor perpuluhan hingga dua tempat perpuluhan.',
        en: 'Write, compare, add, and subtract decimals up to two decimal places.',
      },
      {
        bm: 'Menukar pecahan perseratus kepada perpuluhan dan peratus serta sebaliknya.',
        en: 'Convert hundredths fractions to decimals and percentages and vice versa.',
      },
    ],
    estimatedMinutes: 35,
    notes: [
      {
        id: 'y3-c3-n1',
        heading: {
          bm: 'Pecahan Wajar, Tak Wajar, dan Nombor Bercampur',
          en: 'Proper, Improper Fractions, and Mixed Numbers',
        },
        body: {
          bm: 'Pecahan wajar mempunyai pengangka lebih kecil daripada penyebut. Pecahan tak wajar mempunyai pengangka sama atau lebih besar daripada penyebut, dan boleh ditulis sebagai nombor bercampur yang menggabungkan nombor bulat dan pecahan wajar.',
          en: 'A proper fraction has a numerator smaller than its denominator. An improper fraction has a numerator equal to or greater than its denominator, and can be written as a mixed number combining a whole number and a proper fraction.',
        },
        formula: 'frac(7,4) = mixed(1,3,4) | mixed(2,1,3) = frac(7,3)',
        keyPoints: [
          {
            bm: 'Untuk menambah atau menolak pecahan berbeza penyebut, samakan penyebut dahulu menggunakan pecahan setara.',
            en: 'To add or subtract fractions with unlike denominators, equalize denominators first using equivalent fractions.',
          },
          {
            bm: 'Sentiasa permudahkan jawapan pecahan kepada bentuk termudah.',
            en: 'Always simplify fraction answers to their lowest terms.',
          },
        ],
      },
      {
        id: 'y3-c3-n2',
        heading: {
          bm: 'Perpuluhan Hingga Perseratus',
          en: 'Decimals Up to Hundredths',
        },
        body: {
          bm: 'Satu petak seratus yang dibahagikan kepada 100 bahagian sama besar mewakili perseratus. Titik perpuluhan memisahkan bahagian nombor bulat dan bahagian pecahan. Semasa menambah atau menolak, sejajarkan titik perpuluhan secara menegak.',
          en: 'A hundred-grid divided into 100 equal parts represents hundredths. The decimal point separates whole numbers from fractional parts. When adding or subtracting, align the decimal points vertically.',
        },
        formula: 'frac(48,100) = 0.48 | 0.48 + 0.37 = 0.85',
        lazim: {
          operator: '+',
          top: '0.48',
          bottom: '0.37',
          result: '0.85',
          carry: '  1 ',
          caption: {
            bm: 'Titik perpuluhan disejajarkan lurus ke bawah.',
            en: 'Decimal points are aligned straight down.',
          },
        },
      },
      {
        id: 'y3-c3-n3',
        heading: {
          bm: 'Perkaitan Pecahan, Perpuluhan, dan Peratus',
          en: 'Connecting Fractions, Decimals, and Percentages',
        },
        body: {
          bm: 'Peratus (%) bermaksud "per seratus". Pecahan dengan penyebut 100 boleh ditulis terus sebagai perpuluhan dua tempat perpuluhan dan peratus.',
          en: 'Percent (%) means "per hundred". A fraction with denominator 100 converts directly into a two-decimal-place number and a percentage.',
        },
        formula: 'frac(35,100) = 0.35 = 35%',
        table: {
          headers: [
            { bm: 'Pecahan Perseratus', en: 'Hundredths Fraction' },
            { bm: 'Perpuluhan', en: 'Decimal' },
            { bm: 'Peratus', en: 'Percentage' },
          ],
          rows: [
            ['25/100 (1/4)', '0.25', '25%'],
            ['50/100 (1/2)', '0.50', '50%'],
            ['75/100 (3/4)', '0.75', '75%'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        id: 'y3-c3-ex1',
        title: {
          bm: 'Menambah Pecahan Berbeza Penyebut',
          en: 'Adding Fractions with Related Denominators',
        },
        problem: {
          bm: 'Cari hasil tambah bagi frac(2,3) dan frac(1,6).',
          en: 'Find the sum of frac(2,3) and frac(1,6).',
        },
        problemMath: 'frac(2,3) + frac(1,6)',
        tpLevel: 3,
        steps: [
          {
            title: {
              bm: 'Tukarkan frac(2,3) kepada penyebut 6',
              en: 'Convert frac(2,3) to denominator 6',
            },
            math: 'frac(2 × 2,3 × 2) = frac(4,6)',
            explanation: {
              bm: 'Darabkan pengangka dan penyebut dengan 2 untuk mendapat penyebut yang sama iaitu 6.',
              en: 'Multiply both numerator and denominator by 2 to match the denominator 6.',
            },
          },
          {
            title: {
              bm: 'Tambah pengangka',
              en: 'Add the numerators',
            },
            math: 'frac(4,6) + frac(1,6) = frac(5,6)',
            explanation: {
              bm: 'Penyebut kekal 6 dan jumlah pengangka ialah 4 + 1 = 5.',
              en: 'The denominator remains 6 and the numerators add to 4 + 1 = 5.',
            },
          },
        ],
        finalAnswer: {
          bm: 'Lima per enam',
          en: 'Five-sixths',
        },
        finalMath: 'frac(5,6)',
      },
      {
        id: 'y3-c3-ex2',
        title: {
          bm: 'Menukar dan Menolak Perpuluhan',
          en: 'Converting and Subtracting Decimals',
        },
        problem: {
          bm: 'Tukarkan frac(45,100) kepada peratus, kemudian hitung 0.85 - 0.38.',
          en: 'Convert frac(45,100) to a percentage, then calculate 0.85 - 0.38.',
        },
        problemMath: '0.85 - 0.38',
        tpLevel: 4,
        steps: [
          {
            title: {
              bm: 'Tulis pecahan perseratus sebagai peratus',
              en: 'Write the hundredths fraction as a percentage',
            },
            math: 'frac(45,100) = 45%',
            explanation: {
              bm: '45 daripada 100 bahagian bersamaan 45%.',
              en: '45 parts out of 100 equals 45%.',
            },
          },
          {
            title: {
              bm: 'Tolak perpuluhan dengan meluruskan titik',
              en: 'Subtract the decimals with aligned decimal points',
            },
            math: '0.85 - 0.38 = 0.47',
            explanation: {
              bm: 'Pinjam 1 persepuluh (10 perseratus) daripada 8: 15 - 8 = 7 dan 7 - 3 = 4.',
              en: 'Regroup 1 tenth (10 hundredths) from 8: 15 - 8 = 7 and 7 - 3 = 4.',
            },
          },
        ],
        finalAnswer: {
          bm: '45% dan 0.47',
          en: '45% and 0.47',
        },
        finalMath: '0.47',
      },
    ],
    tips: [
      {
        id: 'y3-c3-t1',
        kind: 'tip',
        title: {
          bm: 'Petak 100 untuk Peratus',
          en: '100-Grid for Percentages',
        },
        content: {
          bm: 'Ingat bahawa 100% ialah 1 keseluruhan. Jika 32% dilorek, bahagian yang tidak dilorek ialah 100% - 32% = 68%.',
          en: 'Remember that 100% is 1 whole. If 32% is shaded, the unshaded portion is 100% - 32% = 68%.',
        },
        example: '100% - 32% = 68%',
      },
      {
        id: 'y3-c3-t2',
        kind: 'mistake',
        title: {
          bm: 'Jangan Tambah Penyebut Pecahan',
          en: 'Never Add Denominators',
        },
        content: {
          bm: 'Kesilapan lazim ialah menulis frac(1,4) + frac(2,4) = frac(3,8). Penyebut hanya menyatakan saiz bahagian dan tidak boleh ditambah!',
          en: 'A common mistake is writing frac(1,4) + frac(2,4) = frac(3,8). The denominator only names the part size and must stay unchanged!',
        },
        example: 'frac(1,4) + frac(2,4) = frac(3,4)',
      },
      {
        id: 'y3-c3-t3',
        kind: 'kbat',
        title: {
          bm: 'Bandingkan 0.5 dengan 0.25',
          en: 'Compare 0.5 and 0.25',
        },
        content: {
          bm: '0.5 lebih besar daripada 0.25 kerana 0.5 = 0.50 (50 perseratus), manakala 0.25 hanya 25 perseratus. Tambah sifar di hujung kanan untuk membandingkan dengan mudah.',
          en: '0.5 is larger than 0.25 because 0.5 = 0.50 (50 hundredths), whereas 0.25 is 25 hundredths. Pad a trailing zero to compare easily.',
        },
        example: '0.50 > 0.25',
      },
    ],
    flashcards: [
      {
        id: 'y3-c3-fc1',
        front: {
          bm: 'Tukarkan frac(7,4) kepada nombor bercampur.',
          en: 'Convert frac(7,4) to a mixed number.',
        },
        frontMath: 'frac(7,4)',
        back: {
          bm: 'Satu tiga per empat',
          en: 'One and three-quarters',
        },
        backMath: 'mixed(1,3,4)',
        hint: {
          bm: '7 ÷ 4 = 1 baki 3.',
          en: '7 ÷ 4 = 1 remainder 3.',
        },
      },
      {
        id: 'y3-c3-fc2',
        front: {
          bm: 'Apakah nilai peratus bagi 0.09?',
          en: 'What is 0.09 as a percentage?',
        },
        frontMath: '0.09',
        back: {
          bm: '9% (9 perseratus)',
          en: '9% (9 hundredths)',
        },
        backMath: '9%',
      },
      {
        id: 'y3-c3-fc3',
        front: {
          bm: 'Hitung frac(5,6) - frac(1,3).',
          en: 'Calculate frac(5,6) - frac(1,3).',
        },
        frontMath: 'frac(5,6) - frac(1,3)',
        back: {
          bm: 'Satu per dua (bentuk termudah daripada tiga per enam)',
          en: 'One-half (simplified from three-sixths)',
        },
        backMath: 'frac(1,2)',
      },
      {
        id: 'y3-c3-fc4',
        front: {
          bm: 'Berapakah hasil tambah 0.48 + 0.37?',
          en: 'What is 0.48 + 0.37?',
        },
        frontMath: '0.48 + 0.37',
        back: {
          bm: '0.85',
          en: '0.85',
        },
        backMath: '0.85',
      },
    ],
    quiz: [
      {
        id: 'y3-c3-q1',
        tpLevel: 2,
        prompt: {
          bm: 'Pecahan manakah yang setara dengan frac(3,4)?',
          en: 'Which fraction is equivalent to frac(3,4)?',
        },
        promptMath: 'frac(3,4)',
        options: [
          { bm: 'frac(4,8)', en: 'frac(4,8)' },
          { bm: 'frac(6,8)', en: 'frac(6,8)' },
          { bm: 'frac(5,8)', en: 'frac(5,8)' },
          { bm: 'frac(6,10)', en: 'frac(6,10)' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Darab pengangka dan penyebut frac(3,4) dengan 2 menghasilkan frac(6,8).',
          en: 'Multiplying numerator and denominator of frac(3,4) by 2 gives frac(6,8).',
        },
      },
      {
        id: 'y3-c3-q2',
        tpLevel: 3,
        prompt: {
          bm: 'Hitung frac(1,2) + frac(3,8).',
          en: 'Calculate frac(1,2) + frac(3,8).',
        },
        promptMath: 'frac(1,2) + frac(3,8)',
        options: [
          { bm: 'frac(4,10)', en: 'frac(4,10)' },
          { bm: 'frac(5,8)', en: 'frac(5,8)' },
          { bm: 'frac(7,8)', en: 'frac(7,8)' },
          { bm: 'frac(4,8)', en: 'frac(4,8)' },
        ],
        correctIndex: 2,
        explanation: {
          bm: 'Tukar frac(1,2) kepada frac(4,8), kemudian tambah frac(3,8) untuk mendapat frac(7,8).',
          en: 'Convert frac(1,2) to frac(4,8), then add frac(3,8) to get frac(7,8).',
        },
      },
      {
        id: 'y3-c3-q3',
        tpLevel: 3,
        prompt: {
          bm: 'Cari baki bagi frac(7,9) - frac(1,3).',
          en: 'Find the difference of frac(7,9) - frac(1,3).',
        },
        promptMath: 'frac(7,9) - frac(1,3)',
        options: [
          { bm: 'frac(6,6)', en: 'frac(6,6)' },
          { bm: 'frac(2,9)', en: 'frac(2,9)' },
          { bm: 'frac(4,9)', en: 'frac(4,9)' },
          { bm: 'frac(5,9)', en: 'frac(5,9)' },
        ],
        correctIndex: 2,
        explanation: {
          bm: 'frac(1,3) = frac(3,9). Maka frac(7,9) - frac(3,9) = frac(4,9).',
          en: 'frac(1,3) = frac(3,9). So frac(7,9) - frac(3,9) = frac(4,9).',
        },
      },
      {
        id: 'y3-c3-q4',
        tpLevel: 4,
        prompt: {
          bm: 'Jumlahkan 0.64 dan 0.29.',
          en: 'Add 0.64 and 0.29.',
        },
        promptMath: '0.64 + 0.29',
        options: [
          { bm: '0.83', en: '0.83' },
          { bm: '0.93', en: '0.93' },
          { bm: '0.95', en: '0.95' },
          { bm: '9.3', en: '9.3' },
        ],
        correctIndex: 1,
        explanation: {
          bm: '4 + 9 = 13 perseratus (bawa 1 persepuluh); 1 + 6 + 2 = 9 persepuluh, jawapannya 0.93.',
          en: '4 + 9 = 13 hundredths (carry 1 tenth); 1 + 6 + 2 = 9 tenths, giving 0.93.',
        },
      },
      {
        id: 'y3-c3-q5',
        tpLevel: 5,
        prompt: {
          bm: 'Dalam satu petak 100, sebanyak 72 petak kecil telah diwarnakan. Berapa peratuskah petak yang TIDAK diwarnakan?',
          en: 'In a 100-square grid, 72 small squares are shaded. What percentage of the grid is NOT shaded?',
        },
        options: [
          { bm: '28%', en: '28%' },
          { bm: '38%', en: '38%' },
          { bm: '72%', en: '72%' },
          { bm: '18%', en: '18%' },
        ],
        correctIndex: 0,
        explanation: {
          bm: 'Petak tidak diwarnakan ialah 100 - 72 = 28 daripada 100, iaitu 28%.',
          en: 'The unshaded squares are 100 - 72 = 28 out of 100, which is 28%.',
        },
      },
    ],
  },
  {
    id: 'y3-c4',
    year: 3,
    strandId: 'money',
    kssrArea: 'numbers-ops',
    labId: 'ringgit',
    dskpCode: '4.1 – 4.8',
    title: {
      bm: 'Wang Hingga RM10 000',
      en: 'Money Up to RM10 000',
    },
    subtitle: {
      bm: 'Operasi wang, mata wang negara ASEAN, serta asas simpanan dan pelaburan.',
      en: 'Money operations, ASEAN currencies, and basics of savings and investment.',
    },
    learningObjectives: [
      {
        bm: 'Menyelesaikan tambah, tolak, darab, bahagi, dan operasi bergabung wang hingga RM10 000.',
        en: 'Solve addition, subtraction, multiplication, division, and mixed operations up to RM10 000.',
      },
      {
        bm: 'Mengenal pasti mata wang negara-negara anggota ASEAN.',
        en: 'Identify the currencies of ASEAN member countries.',
      },
      {
        bm: 'Menjelaskan keperluan dan faedah menabung serta melabur secara berhemah.',
        en: 'Explain the importance and benefits of saving and investing wisely.',
      },
    ],
    estimatedMinutes: 30,
    notes: [
      {
        id: 'y3-c4-n1',
        heading: {
          bm: 'Operasi Wang Hingga RM10 000',
          en: 'Money Operations Up to RM10 000',
        },
        body: {
          bm: 'Apabila mengira nilai wang dalam ringgit dan sen, pastikan titik perpuluhan yang memisahkan ringgit dan sen sentiasa sejajar. Sentiasa tulis dua digit sen (contohnya .50 atau .00) pada jawapan akhir.',
          en: 'When calculating money in ringgit and sen, keep the decimal point separating ringgit and sen strictly aligned. Always write two sen digits (such as .50 or .00) in the final answer.',
        },
        formula: 'RM 4 285.60 + RM 1 945.75 = RM 6 231.35',
        lazim: {
          operator: '+',
          top: '4285.60',
          bottom: '1945.75',
          result: '6231.35',
          carry: '1111   ',
          caption: {
            bm: 'Penambahan wang dengan pengumpulan semula 100 sen kepada RM1.',
            en: 'Money addition regrouping 100 sen into RM1.',
          },
        },
      },
      {
        id: 'y3-c4-n2',
        heading: {
          bm: 'Mata Wang Negara ASEAN',
          en: 'Currencies of ASEAN Countries',
        },
        body: {
          bm: 'Setiap negara di Asia Tenggara (ASEAN) menggunakan mata wang rasmi masing-masing untuk urusan jual beli. Mengetahui mata wang ini penting ketika melancong atau membuat pertukaran wang asing.',
          en: 'Each Southeast Asian (ASEAN) country uses its own official currency for trade. Knowing these currencies helps when travelling or exchanging money.',
        },
        table: {
          headers: [
            { bm: 'Negara ASEAN', en: 'ASEAN Country' },
            { bm: 'Mata Wang', en: 'Currency' },
            { bm: 'Kod', en: 'Code' },
          ],
          rows: [
            ['Malaysia / Singapore', 'Ringgit / Dollar', 'RM / SGD'],
            ['Thailand / Indonesia', 'Baht / Rupiah', 'THB / IDR'],
            ['Brunei / Philippines', 'Dollar / Peso', 'BND / PHP'],
            ['Vietnam / Cambodia', 'Dong / Riel', 'VND / KHR'],
          ],
        },
      },
      {
        id: 'y3-c4-n3',
        heading: {
          bm: 'Simpanan dan Pelaburan',
          en: 'Savings and Investment',
        },
        body: {
          bm: 'Simpanan ialah wang yang diketepikan untuk kegunaan kecemasan atau matlamat masa hadapan seperti tabung pendidikan. Pelaburan pula ialah wang yang dilaburkan ke dalam amanah saham atau harta untuk menjana pulangan atau dividen.',
          en: 'Savings are money set aside for emergencies or future goals like education. Investment is money put into unit trusts or assets to generate returns or dividends.',
        },
        keyPoints: [
          {
            bm: 'Amalkan sikap berjimat cermat dengan mengasingkan simpanan sebelum berbelanja.',
            en: 'Practise thriftiness by setting aside savings before spending.',
          },
          {
            bm: 'Bandingkan harga dan kualiti sebelum membuat pembelian.',
            en: 'Compare prices and quality before making a purchase.',
          },
        ],
      },
    ],
    workedExamples: [
      {
        id: 'y3-c4-ex1',
        title: {
          bm: 'Operasi Bergabung Wang',
          en: 'Combined Money Operation',
        },
        problem: {
          bm: 'Hitung RM 3 450.80 + RM 2 675.50 - RM 1 890.30.',
          en: 'Calculate RM 3 450.80 + RM 2 675.50 - RM 1 890.30.',
        },
        problemMath: 'RM 3 450.80 + RM 2 675.50 - RM 1 890.30',
        tpLevel: 3,
        steps: [
          {
            title: {
              bm: 'Tambah dua nilai pertama',
              en: 'Add the first two amounts',
            },
            math: 'RM 3 450.80 + RM 2 675.50 = RM 6 126.30',
            explanation: {
              bm: '80 sen + 50 sen = 130 sen = RM1.30; bawa RM1 ke tempat ringgit.',
              en: '80 sen + 50 sen = 130 sen = RM1.30; carry RM1 to the ringgit column.',
            },
          },
          {
            title: {
              bm: 'Tolak nilai ketiga',
              en: 'Subtract the third amount',
            },
            math: 'RM 6 126.30 - RM 1 890.30 = RM 4 236.00',
            explanation: {
              bm: 'Tolak sen dahulu (30 - 30 = 00), kemudian tolak nilai ringgit.',
              en: 'Subtract sen first (30 - 30 = 00), then subtract the ringgit values.',
            },
          },
        ],
        finalAnswer: {
          bm: 'RM 4 236.00',
          en: 'RM 4 236.00',
        },
        finalMath: 'RM 4 236.00',
      },
      {
        id: 'y3-c4-ex2',
        title: {
          bm: 'Darab Nilai Wang',
          en: 'Multiplying Money Amounts',
        },
        problem: {
          bm: 'Sebuah sekolah membeli 6 buah tablet bernilai RM 1 245.50 setiap satu. Berapakah jumlah bayarannya?',
          en: 'A school buys 6 tablets costing RM 1 245.50 each. What is the total payment?',
        },
        problemMath: 'RM 1 245.50 × 6',
        tpLevel: 4,
        steps: [
          {
            title: {
              bm: 'Darab bahagian sen dan ringgit',
              en: 'Multiply the sen and ringgit parts',
            },
            math: '1 245.50 × 6 = 7 473.00',
            explanation: {
              bm: '0.50 × 6 = RM 3.00 dan 1 245 × 6 = RM 7 470, lalu jumlahkan menjadi RM 7 473.00.',
              en: '0.50 × 6 = RM 3.00 and 1 245 × 6 = RM 7 470, totalling RM 7 473.00.',
            },
          },
        ],
        finalAnswer: {
          bm: 'Jumlah bayaran ialah RM 7 473.00.',
          en: 'The total payment is RM 7 473.00.',
        },
        finalMath: 'RM 7 473.00',
      },
    ],
    tips: [
      {
        id: 'y3-c4-t1',
        kind: 'tip',
        title: {
          bm: 'Ingat Unit RM dan Dua Tempat Sen',
          en: 'Keep RM and Two Sen Digits',
        },
        content: {
          bm: 'Sentiasa tulis simbol RM di depan dan dua angka di belakang titik perpuluhan apabila melibatkan sen, contohnya RM 1 080.00 atau RM 25.40 (bukan RM 25.4).',
          en: 'Always write the RM symbol at the front and two digits after the decimal point when sen are involved, such as RM 25.40 (not RM 25.4).',
        },
        example: 'RM 25.40',
      },
      {
        id: 'y3-c4-t2',
        kind: 'mistake',
        title: {
          bm: 'Keliru Antara Rupiah dan Peso',
          en: 'Mixing Up ASEAN Currencies',
        },
        content: {
          bm: 'Indonesia menggunakan Rupiah (IDR), Filipina menggunakan Peso (PHP), manakala Thailand menggunakan Baht (THB). Jangan tertukar antara mata wang negara jiran ini.',
          en: 'Indonesia uses Rupiah (IDR), the Philippines uses Peso (PHP), and Thailand uses Baht (THB). Do not mix up neighbouring currencies.',
        },
      },
      {
        id: 'y3-c4-t3',
        kind: 'kbat',
        title: {
          bm: 'Simpanan Konsisten',
          en: 'Consistent Monthly Saving',
        },
        content: {
          bm: 'Simpanan tetap setiap bulan bertambah dengan cepat dalam setahun. Contohnya, RM 250 sebulan menghasilkan RM 3 000 dalam 12 bulan sebelum mengambil kira bonus atau dividen.',
          en: 'Fixed monthly savings grow rapidly over a year. Saving RM 250 per month builds RM 3 000 in 12 months even before dividends.',
        },
        example: 'RM 250 × 12 = RM 3 000',
      },
    ],
    flashcards: [
      {
        id: 'y3-c4-fc1',
        front: {
          bm: 'Apakah nama mata wang rasmi negara Thailand?',
          en: 'What is the official currency of Thailand?',
        },
        back: {
          bm: 'Baht (THB)',
          en: 'Baht (THB)',
        },
      },
      {
        id: 'y3-c4-fc2',
        front: {
          bm: 'Hitung RM 8 640 ÷ 8.',
          en: 'Calculate RM 8 640 ÷ 8.',
        },
        frontMath: 'RM 8 640 ÷ 8',
        back: {
          bm: 'RM 1 080',
          en: 'RM 1 080',
        },
        backMath: 'RM 1 080',
      },
      {
        id: 'y3-c4-fc3',
        front: {
          bm: 'Nyatakan mata wang bagi Vietnam dan Filipina.',
          en: 'Name the currencies of Vietnam and the Philippines.',
        },
        back: {
          bm: 'Vietnam: Dong (VND); Filipina: Peso (PHP).',
          en: 'Vietnam: Dong (VND); Philippines: Peso (PHP).',
        },
      },
      {
        id: 'y3-c4-fc4',
        front: {
          bm: 'Mengapakah kita perlu menabung sejak kecil?',
          en: 'Why should we save money from a young age?',
        },
        back: {
          bm: 'Untuk persediaan kecemasan, membeli keperluan tanpa berhutang, dan memupuk disiplin kewangan.',
          en: 'To prepare for emergencies, afford needs without debt, and build financial discipline.',
        },
      },
    ],
    quiz: [
      {
        id: 'y3-c4-q1',
        tpLevel: 2,
        prompt: {
          bm: 'Mata wang manakah yang digunakan di negara Thailand?',
          en: 'Which currency is used in Thailand?',
        },
        options: [
          { bm: 'Rupiah', en: 'Rupiah' },
          { bm: 'Baht', en: 'Baht' },
          { bm: 'Peso', en: 'Peso' },
          { bm: 'Riel', en: 'Riel' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Thailand menggunakan Baht (THB), Indonesia menggunakan Rupiah, Filipina menggunakan Peso, dan Kemboja menggunakan Riel.',
          en: 'Thailand uses Baht (THB), Indonesia uses Rupiah, the Philippines uses Peso, and Cambodia uses Riel.',
        },
      },
      {
        id: 'y3-c4-q2',
        tpLevel: 3,
        prompt: {
          bm: 'Hitung RM 5 420.40 - RM 2 765.85.',
          en: 'Calculate RM 5 420.40 - RM 2 765.85.',
        },
        promptMath: 'RM 5 420.40 - RM 2 765.85',
        options: [
          { bm: 'RM 2 654.55', en: 'RM 2 654.55' },
          { bm: 'RM 2 655.55', en: 'RM 2 655.55' },
          { bm: 'RM 2 754.55', en: 'RM 2 754.55' },
          { bm: 'RM 2 654.45', en: 'RM 2 654.45' },
        ],
        correctIndex: 0,
        explanation: {
          bm: 'Pinjam RM1 (100 sen) kepada 40 sen: 140 - 85 = 55 sen, dan RM 5 419 - RM 2 765 = RM 2 654.',
          en: 'Regroup RM1 (100 sen) to 40 sen: 140 - 85 = 55 sen, and RM 5 419 - RM 2 765 = RM 2 654.',
        },
      },
      {
        id: 'y3-c4-q3',
        tpLevel: 4,
        prompt: {
          bm: 'Encik Farid membeli 5 buah meja komputer berharga RM 1 350.25 setiap satu. Berapakah jumlah harga kesemuanya?',
          en: 'Mr Farid buys 5 computer desks costing RM 1 350.25 each. What is the total cost?',
        },
        promptMath: 'RM 1 350.25 × 5',
        options: [
          { bm: 'RM 6 750.25', en: 'RM 6 750.25' },
          { bm: 'RM 6 751.25', en: 'RM 6 751.25' },
          { bm: 'RM 6 851.25', en: 'RM 6 851.25' },
          { bm: 'RM 6 751.50', en: 'RM 6 751.50' },
        ],
        correctIndex: 1,
        explanation: {
          bm: '1 350 × 5 = 6 750 dan 0.25 × 5 = 1.25, maka jumlahnya ialah RM 6 751.25.',
          en: '1 350 × 5 = 6 750 and 0.25 × 5 = 1.25, so the total is RM 6 751.25.',
        },
      },
      {
        id: 'y3-c4-q4',
        tpLevel: 4,
        prompt: {
          bm: 'Hadiah wang berjumlah RM 8 640 dibahagi sama rata kepada 8 orang pemenang. Berapakah yang diterima setiap pemenang?',
          en: 'Prize money of RM 8 640 is shared equally among 8 winners. How much does each winner receive?',
        },
        promptMath: 'RM 8 640 ÷ 8',
        options: [
          { bm: 'RM 108', en: 'RM 108' },
          { bm: 'RM 1 008', en: 'RM 1 008' },
          { bm: 'RM 1 080', en: 'RM 1 080' },
          { bm: 'RM 1 800', en: 'RM 1 800' },
        ],
        correctIndex: 2,
        explanation: {
          bm: '8 640 ÷ 8 = 1 080. Semakan: 1 080 × 8 = 8 640.',
          en: '8 640 ÷ 8 = 1 080. Check: 1 080 × 8 = 8 640.',
        },
      },
      {
        id: 'y3-c4-q5',
        tpLevel: 5,
        prompt: {
          bm: 'Ali menabung RM 250 setiap bulan selama 12 bulan dan menerima duit raya RM 450. Dia membeli sebuah basikal berharga RM 1 280. Berapakah baki wang simpanannya?',
          en: 'Ali saves RM 250 every month for 12 months and receives RM 450 as festive gift money. He buys a bicycle for RM 1 280. How much savings remain?',
        },
        options: [
          { bm: 'RM 1 720', en: 'RM 1 720' },
          { bm: 'RM 2 070', en: 'RM 2 070' },
          { bm: 'RM 2 170', en: 'RM 2 170' },
          { bm: 'RM 3 450', en: 'RM 3 450' },
        ],
        correctIndex: 2,
        explanation: {
          bm: 'Jumlah simpanan = (250 × 12) + 450 = 3 000 + 450 = RM 3 450. Baki = 3 450 - 1 280 = RM 2 170.',
          en: 'Total savings = (250 × 12) + 450 = 3 000 + 450 = RM 3 450. Remainder = 3 450 - 1 280 = RM 2 170.',
        },
        steps: [
          { bm: 'Simpanan 12 bulan: RM 250 × 12 = RM 3 000', en: '12-month savings: RM 250 × 12 = RM 3 000' },
          { bm: 'Campur duit raya & tolak basikal: RM 3 450 - RM 1 280 = RM 2 170', en: 'Add gift & subtract bicycle: RM 3 450 - RM 1 280 = RM 2 170' },
        ],
      },
    ],
  },
  {
    id: 'y3-c5',
    year: 3,
    strandId: 'time',
    kssrArea: 'measurement-geometry',
    labId: 'clock',
    dskpCode: '5.1 – 5.9',
    title: {
      bm: 'Masa dan Waktu',
      en: 'Time and Duration',
    },
    subtitle: {
      bm: 'Kalendar, penukaran saat-minit-jam, serta tambah, tolak, darab, dan bahagi masa.',
      en: 'Calendar, converting seconds-minutes-hours, and four operations on time.',
    },
    learningObjectives: [
      {
        bm: 'Membaca kalendar serta menyatakan perkaitan antara minggu, hari, bulan, dan tahun.',
        en: 'Read calendars and state relationships between weeks, days, months, and years.',
      },
      {
        bm: 'Menukar unit masa melibatkan jam, minit, dan saat.',
        en: 'Convert units of time involving hours, minutes, and seconds.',
      },
      {
        bm: 'Menyelesaikan operasi tambah, tolak, darab, dan bahagi unit masa.',
        en: 'Solve addition, subtraction, multiplication, and division involving units of time.',
      },
    ],
    estimatedMinutes: 35,
    notes: [
      {
        id: 'y3-c5-n1',
        heading: {
          bm: 'Kalendar dan Perkaitan Unit Masa',
          en: 'Calendar and Time Unit Relationships',
        },
        body: {
          bm: 'Satu tahun mempunyai 12 bulan dengan bilangan hari sama ada 30 atau 31 hari, kecuali Februari yang mempunyai 28 hari (atau 29 hari pada tahun lompat). Penukaran antara jam, minit, dan saat menggunakan faktor 60.',
          en: 'A year has 12 months with 30 or 31 days, except February which has 28 days (or 29 days in a leap year). Converting between hours, minutes, and seconds uses a factor of 60.',
        },
        formula: '1 jam = 60 min | 1 min = 60 saat | 1 hari = 24 jam',
        table: {
          headers: [
            { bm: 'Unit Masa', en: 'Time Unit' },
            { bm: 'Nilai Setara', en: 'Equivalent Value' },
          ],
          rows: [
            ['1 min / 1 min', '60 saat / 60 s'],
            ['1 jam / 1 h', '60 min / 60 min'],
            ['1 hari / 1 day', '24 jam / 24 h'],
            ['1 minggu / 1 week', '7 hari / 7 days'],
            ['1 tahun / 1 year', '12 bulan / 12 months'],
          ],
        },
      },
      {
        id: 'y3-c5-n2',
        heading: {
          bm: 'Tambah dan Tolak Masa (Jam & Minit, Minit & Saat)',
          en: 'Adding and Subtracting Time',
        },
        body: {
          bm: 'Asingkan pengiraan mengikut lajur jam dan minit (atau minit dan saat). Apabila hasil tambah minit atau saat mencapai 60 atau lebih, tukar setiap 60 unit kepada 1 unit lebih besar di sebelah kiri. Apabila menolak, pinjam 1 jam sebagai 60 minit.',
          en: 'Compute separately in hours and minutes (or minutes and seconds) columns. Whenever minutes or seconds reach 60 or more, regroup every 60 units as 1 larger unit on the left. When subtracting, borrow 1 hour as 60 minutes.',
        },
        formula: '2 jam 45 min + 1 jam 35 min = 3 jam 80 min = 4 jam 20 min',
        keyPoints: [
          {
            bm: 'Masa berasaskan sistem 60, bukan sistem perpuluhan 100!',
            en: 'Time uses base 60, not base 100!',
          },
          {
            bm: '5 jam 15 min - 2 jam 40 min: tukar kepada 4 jam 75 min dahulu sebelum menolak.',
            en: '5 h 15 min - 2 h 40 min: regroup to 4 h 75 min before subtracting.',
          },
        ],
      },
      {
        id: 'y3-c5-n3',
        heading: {
          bm: 'Darab dan Bahagi Masa',
          en: 'Multiplying and Dividing Time',
        },
        body: {
          bm: 'Untuk mendarab masa, darab setiap unit secara berasingan dan tukar baki ≥ 60 kepada unit lebih besar. Untuk membahagi masa, bahagikan unit besar dahulu dan tukar bakinya kepada unit kecil (× 60) sebelum menyambung pembahagian.',
          en: 'To multiply time, multiply each unit separately and convert any ≥ 60 remainder to the larger unit. To divide time, divide the larger unit first and convert any remainder into the smaller unit (× 60) before continuing.',
        },
        formula: '4 × 2 min 35 s = 8 min 140 s = 10 min 20 s',
      },
    ],
    workedExamples: [
      {
        id: 'y3-c5-ex1',
        title: {
          bm: 'Menolak Masa dengan Pengumpulan Semula',
          en: 'Subtracting Time with Regrouping',
        },
        problem: {
          bm: 'Hitung 5 jam 15 minit - 2 jam 40 minit.',
          en: 'Calculate 5 hours 15 minutes - 2 hours 40 minutes.',
        },
        problemMath: '5 jam 15 min - 2 jam 40 min',
        tpLevel: 3,
        steps: [
          {
            title: {
              bm: 'Pinjam 1 jam kepada minit',
              en: 'Regroup 1 hour into minutes',
            },
            math: '5 jam 15 min = 4 jam 75 min',
            explanation: {
              bm: '15 minit tidak mencukupi untuk menolak 40 minit, jadi pinjam 1 jam = 60 minit (60 + 15 = 75 minit).',
              en: '15 minutes is less than 40 minutes, so borrow 1 hour = 60 minutes (60 + 15 = 75 minutes).',
            },
          },
          {
            title: {
              bm: 'Tolak lajur minit dan jam',
              en: 'Subtract the minutes and hours columns',
            },
            math: '4 jam 75 min - 2 jam 40 min = 2 jam 35 min',
            explanation: {
              bm: '75 - 40 = 35 minit, dan 4 - 2 = 2 jam.',
              en: '75 - 40 = 35 minutes, and 4 - 2 = 2 hours.',
            },
          },
        ],
        finalAnswer: {
          bm: '2 jam 35 minit',
          en: '2 hours 35 minutes',
        },
        finalMath: '2 jam 35 min',
      },
      {
        id: 'y3-c5-ex2',
        title: {
          bm: 'Membahagi Masa',
          en: 'Dividing Time',
        },
        problem: {
          bm: 'Sebanyak 4 buah lukisan disiapkan dalam masa yang sama berjumlah 7 jam 12 minit. Berapakah masa bagi sebuah lukisan?',
          en: '4 paintings take an equal amount of time totalling 7 hours 12 minutes. How long does one painting take?',
        },
        problemMath: '7 jam 12 min ÷ 4',
        tpLevel: 5,
        steps: [
          {
            title: {
              bm: 'Bahagi jam dan tukar baki ke minit',
              en: 'Divide hours and convert remainder to minutes',
            },
            math: '7 jam ÷ 4 = 1 jam baki 3 jam (180 min)',
            explanation: {
              bm: 'Baki 3 jam bersamaan 3 × 60 = 180 minit. Jumlahkan dengan 12 minit menjadi 192 minit.',
              en: 'The remainder of 3 hours equals 3 × 60 = 180 minutes. Add 12 minutes to get 192 minutes.',
            },
          },
          {
            title: {
              bm: 'Bahagi jumlah minit dengan 4',
              en: 'Divide total minutes by 4',
            },
            math: '192 min ÷ 4 = 48 min',
            explanation: {
              bm: 'Semakan: 1 jam 48 min × 4 = 4 jam 192 min = 7 jam 12 min.',
              en: 'Check: 1 h 48 min × 4 = 4 h 192 min = 7 h 12 min.',
            },
          },
        ],
        finalAnswer: {
          bm: '1 jam 48 minit',
          en: '1 hour 48 minutes',
        },
        finalMath: '1 jam 48 min',
      },
    ],
    tips: [
      {
        id: 'y3-c5-t1',
        kind: 'tip',
        title: {
          bm: 'Kaedah Buku Jari untuk Bilangan Hari Bulan',
          en: 'Knuckle Trick for Days in Each Month',
        },
        content: {
          bm: 'Kira pada buku jari tangan: setiap bonggol mewakili bulan dengan 31 hari (Jan, Mac, Mei, Jul, Ogos, Okt, Dis), manakala lekuk ialah 30 hari (kecuali Februari 28/29 hari).',
          en: 'Count across your knuckles: raised knuckles have 31 days (Jan, Mar, May, Jul, Aug, Oct, Dec), while dips have 30 days (except February with 28/29 days).',
        },
      },
      {
        id: 'y3-c5-t2',
        kind: 'mistake',
        title: {
          bm: 'Pinjam 60, Bukan 100!',
          en: 'Borrow 60, Not 100!',
        },
        content: {
          bm: 'Apabila menolak masa, 1 jam yang dipinjam memberi 60 minit, bukan 100 minit. Ramai murid tersilap menganggap 1 jam = 100 minit seperti nombor biasa.',
          en: 'When subtracting time, borrowing 1 hour adds 60 minutes, not 100. Many students wrongly borrow 100 as in base-10 subtraction.',
        },
        example: '1 jam = 60 minit',
      },
      {
        id: 'y3-c5-t3',
        kind: 'kbat',
        title: {
          bm: 'Mengira Waktu Tamat Melalui Garis Masa',
          en: 'Timeline Method for End Time',
        },
        content: {
          bm: 'Untuk mencari waktu tamat bermula 8:35 pagi selama 1 jam 50 minit, tambah 1 jam ke 9:35 pagi dahulu, tambah 25 minit untuk genap pukul 10:00 pagi, kemudian tambah baki 25 minit menjadi 10:25 pagi.',
          en: 'To find the end time from 8:35 a.m. lasting 1 h 50 min, jump 1 h to 9:35 a.m., add 25 min to reach 10:00 a.m., then add the remaining 25 min to get 10:25 a.m.',
        },
        example: '8:35 a.m. + 1 h 50 min = 10:25 a.m.',
      },
    ],
    flashcards: [
      {
        id: 'y3-c5-fc1',
        front: {
          bm: 'Tukarkan 3 minit 25 saat kepada saat.',
          en: 'Convert 3 minutes 25 seconds into seconds.',
        },
        frontMath: '3 min 25 s',
        back: {
          bm: '(3 × 60) + 25 = 205 saat',
          en: '(3 × 60) + 25 = 205 seconds',
        },
        backMath: '205 s',
      },
      {
        id: 'y3-c5-fc2',
        front: {
          bm: 'Berapakah bilangan hari dalam bulan Februari pada tahun lompat?',
          en: 'How many days are in February during a leap year?',
        },
        back: {
          bm: '29 hari (berlaku setiap 4 tahun sekali).',
          en: '29 days (occurs once every 4 years).',
        },
      },
      {
        id: 'y3-c5-fc3',
        front: {
          bm: 'Hitung 4 × 2 minit 35 saat.',
          en: 'Calculate 4 × 2 minutes 35 seconds.',
        },
        frontMath: '4 × 2 min 35 s',
        back: {
          bm: '10 minit 20 saat (8 min 140 s = 10 min 20 s)',
          en: '10 minutes 20 seconds (8 min 140 s = 10 min 20 s)',
        },
        backMath: '10 min 20 s',
      },
      {
        id: 'y3-c5-fc4',
        front: {
          bm: 'Hitung 10 minit 30 saat ÷ 6.',
          en: 'Calculate 10 minutes 30 seconds ÷ 6.',
        },
        frontMath: '10 min 30 s ÷ 6',
        back: {
          bm: '1 minit 45 saat (630 s ÷ 6 = 105 s)',
          en: '1 minute 45 seconds (630 s ÷ 6 = 105 s)',
        },
        backMath: '1 min 45 s',
      },
    ],
    quiz: [
      {
        id: 'y3-c5-q1',
        tpLevel: 2,
        prompt: {
          bm: 'Tukarkan 3 minit 25 saat kepada saat.',
          en: 'Convert 3 minutes 25 seconds to seconds.',
        },
        promptMath: '3 min 25 s',
        options: [
          { bm: '185 saat', en: '185 s' },
          { bm: '205 saat', en: '205 s' },
          { bm: '215 saat', en: '215 s' },
          { bm: '325 saat', en: '325 s' },
        ],
        correctIndex: 1,
        explanation: {
          bm: '3 minit = 3 × 60 = 180 saat. Jumlah = 180 + 25 = 205 saat.',
          en: '3 minutes = 3 × 60 = 180 seconds. Total = 180 + 25 = 205 seconds.',
        },
      },
      {
        id: 'y3-c5-q2',
        tpLevel: 3,
        prompt: {
          bm: 'Hitung 5 jam 15 minit - 2 jam 40 minit.',
          en: 'Calculate 5 hours 15 minutes - 2 hours 40 minutes.',
        },
        options: [
          { bm: '2 jam 35 minit', en: '2 h 35 min' },
          { bm: '2 jam 75 minit', en: '2 h 75 min' },
          { bm: '3 jam 25 minit', en: '3 h 25 min' },
          { bm: '3 jam 35 minit', en: '3 h 35 min' },
        ],
        correctIndex: 0,
        explanation: {
          bm: '4 jam 75 minit - 2 jam 40 minit = 2 jam 35 minit.',
          en: '4 hours 75 minutes - 2 hours 40 minutes = 2 hours 35 minutes.',
        },
      },
      {
        id: 'y3-c5-q3',
        tpLevel: 4,
        prompt: {
          bm: 'Setiap pusingan larian mengambil masa 2 minit 35 saat. Berapakah jumlah masa bagi 4 pusingan dengan kelajuan yang sama?',
          en: 'Each running lap takes 2 minutes 35 seconds. What is the total time for 4 laps at the same pace?',
        },
        options: [
          { bm: '9 minit 20 saat', en: '9 min 20 s' },
          { bm: '9 minit 40 saat', en: '9 min 40 s' },
          { bm: '10 minit 20 saat', en: '10 min 20 s' },
          { bm: '10 minit 40 saat', en: '10 min 40 s' },
        ],
        correctIndex: 2,
        explanation: {
          bm: '4 × 2 minit = 8 minit; 4 × 35 saat = 140 saat = 2 minit 20 saat. Jumlah = 10 minit 20 saat.',
          en: '4 × 2 minutes = 8 minutes; 4 × 35 seconds = 140 seconds = 2 minutes 20 seconds. Total = 10 minutes 20 seconds.',
        },
      },
      {
        id: 'y3-c5-q4',
        tpLevel: 4,
        prompt: {
          bm: 'Sebanyak 6 buah lagu dimainkan secara berturutan dalam tempoh 10 minit 30 saat. Jika setiap lagu sama panjang, berapakah tempoh sebuah lagu?',
          en: '6 songs of equal length play continuously in 10 minutes 30 seconds. How long is each song?',
        },
        options: [
          { bm: '1 minit 35 saat', en: '1 min 35 s' },
          { bm: '1 minit 45 saat', en: '1 min 45 s' },
          { bm: '1 minit 55 saat', en: '1 min 55 s' },
          { bm: '2 minit 15 saat', en: '2 min 15 s' },
        ],
        correctIndex: 1,
        explanation: {
          bm: '10 minit 30 saat = 630 saat. 630 ÷ 6 = 105 saat = 1 minit 45 saat.',
          en: '10 minutes 30 seconds = 630 seconds. 630 ÷ 6 = 105 seconds = 1 minute 45 seconds.',
        },
      },
      {
        id: 'y3-c5-q5',
        tpLevel: 5,
        prompt: {
          bm: 'Kelas muzik bermula pada pukul 8:35 pagi dan berlangsung selama 1 jam 50 minit. Pada pukul berapakah kelas itu tamat?',
          en: 'A music class starts at 8:35 a.m. and lasts 1 hour 50 minutes. At what time does it end?',
        },
        options: [
          { bm: '10:15 pagi', en: '10:15 a.m.' },
          { bm: '10:25 pagi', en: '10:25 a.m.' },
          { bm: '10:35 pagi', en: '10:35 a.m.' },
          { bm: '9:85 pagi', en: '9:85 a.m.' },
        ],
        correctIndex: 1,
        explanation: {
          bm: '8:35 + 1 jam = 9:35 pagi; tambah 50 minit: 9:35 + 25 min = 10:00, tambah 25 min = 10:25 pagi.',
          en: '8:35 + 1 hour = 9:35 a.m.; add 50 minutes: 9:35 + 25 min = 10:00, plus 25 min = 10:25 a.m.',
        },
      },
    ],
  },
  {
    id: 'y3-c6',
    year: 3,
    strandId: 'measurement',
    kssrArea: 'measurement-geometry',
    labId: 'measurement',
    dskpCode: '6.1 – 6.4',
    title: {
      bm: 'Panjang, Jisim & Isi Padu Cecair',
      en: 'Length, Mass & Volume of Liquid',
    },
    subtitle: {
      bm: 'Penukaran unit m dan cm, kg dan g, serta l dan ml beserta empat operasi.',
      en: 'Conversions between m and cm, kg and g, and l and ml with four operations.',
    },
    learningObjectives: [
      {
        bm: 'Menukar unit ukuran panjang melibatkan meter (m) dan sentimeter (cm).',
        en: 'Convert units of length involving metres (m) and centimetres (cm).',
      },
      {
        bm: 'Menukar unit jisim melibatkan kilogram (kg) dan gram (g).',
        en: 'Convert units of mass involving kilograms (kg) and grams (g).',
      },
      {
        bm: 'Menukar unit isi padu cecair melibatkan liter (l) dan mililiter (ml).',
        en: 'Convert units of liquid volume involving litres (l) and millilitres (ml).',
      },
      {
        bm: 'Menyelesaikan operasi tambah, tolak, darab, dan bahagi bagi sukatan metrik.',
        en: 'Solve addition, subtraction, multiplication, and division involving metric measures.',
      },
    ],
    estimatedMinutes: 30,
    notes: [
      {
        id: 'y3-c6-n1',
        heading: {
          bm: 'Jadual Penukaran Unit Metrik Tahun 3',
          en: 'Year 3 Metric Unit Conversion Table',
        },
        body: {
          bm: 'Untuk menukar unit besar kepada unit kecil, darabkan dengan 100 (bagi m kepada cm) atau 1 000 (bagi kg kepada g serta l kepada ml). Untuk menukar unit kecil kepada unit besar, bahagikan dengan faktor yang sama.',
          en: 'To convert a larger unit to a smaller unit, multiply by 100 (for m to cm) or 1 000 (for kg to g and l to ml). To convert from smaller to larger, divide by the same factor.',
        },
        formula: '1 m = 100 cm | 1 kg = 1 000 g | 1 l = 1 000 ml',
        table: {
          headers: [
            { bm: 'Sukatan', en: 'Measure' },
            { bm: 'Faktor Penukaran', en: 'Conversion Factor' },
            { bm: 'Contoh', en: 'Example' },
          ],
          rows: [
            ['m ↔ cm', '× 100 / ÷ 100', '3 m 45 cm = 345 cm'],
            ['kg ↔ g', '× 1 000 / ÷ 1 000', '4 075 g = 4 kg 75 g'],
            ['l ↔ ml', '× 1 000 / ÷ 1 000', '2 l 700 ml = 2 700 ml'],
          ],
        },
      },
      {
        id: 'y3-c6-n2',
        heading: {
          bm: 'Tambah dan Tolak Ukuran Berunit Majmuk',
          en: 'Adding and Subtracting Compound Measures',
        },
        body: {
          bm: 'Dalam penambahan atau penolakan melibatkan dua unit seperti m dan cm, kumpul semula setiap 100 cm kepada 1 m, atau setiap 1 000 g kepada 1 kg dan 1 000 ml kepada 1 l.',
          en: 'When adding or subtracting two units such as m and cm, regroup every 100 cm into 1 m, or every 1 000 g into 1 kg and 1 000 ml into 1 l.',
        },
        formula: '3 m 45 cm + 2 m 80 cm = 5 m 125 cm = 6 m 25 cm',
        keyPoints: [
          {
            bm: 'Anda juga boleh menukar semua ukuran kepada unit terkecil dahulu sebelum mengira.',
            en: 'You may also convert all measurements into the smallest unit first before calculating.',
          },
          {
            bm: 'Pastikan jawapan akhir ditukar kembali kepada unit yang diminta oleh soalan.',
            en: 'Ensure the final answer is expressed in the exact unit requested.',
          },
        ],
      },
      {
        id: 'y3-c6-n3',
        heading: {
          bm: 'Darab dan Bahagi Sukatan',
          en: 'Multiplying and Dividing Measurements',
        },
        body: {
          bm: 'Untuk membahagi ukuran seperti 7 kg 200 g ÷ 8, cara paling selamat ialah menukarnya kepada 7 200 g dahulu, membahagi dengan 8 untuk mendapat 900 g, kemudian menukarnya semula jika perlu.',
          en: 'To divide measurements like 7 kg 200 g ÷ 8, the safest approach is converting to 7 200 g first, dividing by 8 to get 900 g, then converting back if needed.',
        },
        formula: '7 kg 200 g ÷ 8 = 7 200 g ÷ 8 = 900 g',
      },
    ],
    workedExamples: [
      {
        id: 'y3-c6-ex1',
        title: {
          bm: 'Menolak Jisim dengan Kumpul Semula',
          en: 'Subtracting Mass with Regrouping',
        },
        problem: {
          bm: 'Hitung 4 kg 200 g - 1 kg 650 g.',
          en: 'Calculate 4 kg 200 g - 1 kg 650 g.',
        },
        problemMath: '4 kg 200 g - 1 kg 650 g',
        tpLevel: 4,
        steps: [
          {
            title: {
              bm: 'Tukarkan kedua-dua jisim kepada gram',
              en: 'Convert both masses into grams',
            },
            math: '4 200 g - 1 650 g',
            explanation: {
              bm: '4 kg 200 g = 4 200 g dan 1 kg 650 g = 1 650 g.',
              en: '4 kg 200 g = 4 200 g and 1 kg 650 g = 1 650 g.',
            },
          },
          {
            title: {
              bm: 'Tolak dan tukar semula ke kg dan g',
              en: 'Subtract and convert back to kg and g',
            },
            math: '4 200 g - 1 650 g = 2 550 g = 2 kg 550 g',
            explanation: {
              bm: 'Semakan: 2 550 + 1 650 = 4 200 g.',
              en: 'Check: 2 550 + 1 650 = 4 200 g.',
            },
          },
        ],
        finalAnswer: {
          bm: '2 kg 550 g',
          en: '2 kg 550 g',
        },
        finalMath: '2 kg 550 g',
      },
      {
        id: 'y3-c6-ex2',
        title: {
          bm: 'Membahagi Isi Padu Cecair',
          en: 'Dividing Liquid Volume',
        },
        problem: {
          bm: 'Sebuah jag mengandungi 3 l 600 ml jus oren dan dituang sama banyak ke dalam 4 gelas. Berapakah isi padu jus dalam setiap gelas?',
          en: 'A jug holds 3 l 600 ml of orange juice poured equally into 4 glasses. What is the volume of juice in each glass?',
        },
        problemMath: '3 l 600 ml ÷ 4',
        tpLevel: 5,
        steps: [
          {
            title: {
              bm: 'Tukarkan jumlah isi padu kepada mililiter',
              en: 'Convert total volume into millilitres',
            },
            math: '3 l 600 ml = 3 600 ml',
            explanation: {
              bm: '3 × 1 000 ml + 600 ml = 3 600 ml.',
              en: '3 × 1 000 ml + 600 ml = 3 600 ml.',
            },
          },
          {
            title: {
              bm: 'Bahagi dengan 4',
              en: 'Divide by 4',
            },
            math: '3 600 ml ÷ 4 = 900 ml',
            explanation: {
              bm: 'Setiap gelas mendapat 900 ml jus oren.',
              en: 'Each glass receives 900 ml of orange juice.',
            },
          },
        ],
        finalAnswer: {
          bm: '900 ml',
          en: '900 ml',
        },
        finalMath: '900 ml',
      },
    ],
    tips: [
      {
        id: 'y3-c6-t1',
        kind: 'tip',
        title: {
          bm: 'Perhati Bilangan Sifar Faktor',
          en: 'Watch the Number of Zeros',
        },
        content: {
          bm: 'Meter ke sentimeter hanya mempunyai 2 sifar (× 100), manakala kilogram ke gram dan liter ke mililiter mempunyai 3 sifar (× 1 000).',
          en: 'Metres to centimetres uses 2 zeros (× 100), whereas kilograms to grams and litres to millilitres use 3 zeros (× 1 000).',
        },
        example: '1 m = 100 cm | 1 kg = 1 000 g',
      },
      {
        id: 'y3-c6-t2',
        kind: 'mistake',
        title: {
          bm: 'Jangan Lupa Sifar Pemegang Tempat',
          en: 'Do Not Drop Leading Zeros in g or ml',
        },
        content: {
          bm: '4 kg 75 g ialah 4 075 g, bukan 475 g atau 4 750 g. Sentiasa pastikan bahagian gram atau mililiter mempunyai 3 digit apabila digabungkan.',
          en: '4 kg 75 g is 4 075 g, not 475 g or 4 750 g. Always pad the gram or millilitre part to 3 digits when combining.',
        },
        example: '4 kg 075 g = 4 075 g',
      },
      {
        id: 'y3-c6-t3',
        kind: 'kbat',
        title: {
          bm: 'Tukar Unit Terkecil untuk Soalan Dua Langkah',
          en: 'Convert to Smallest Unit for Multi-Step Problems',
        },
        content: {
          bm: 'Apabila soalan melibatkan gabungan darab dan tolak pada unit panjang seperti reben 5 m dipotong 3 bahagian 1 m 40 cm, tukar semua kepada cm (500 cm - 420 cm = 80 cm) supaya cepat dan bebas ralat.',
          en: 'For multi-step problems like cutting 3 pieces of 1 m 40 cm from a 5 m ribbon, convert all lengths to cm (500 cm - 420 cm = 80 cm) for speed and accuracy.',
        },
        example: '500 cm - (3 × 140 cm) = 80 cm',
      },
    ],
    flashcards: [
      {
        id: 'y3-c6-fc1',
        front: {
          bm: 'Tukarkan 4 075 g kepada kg dan g.',
          en: 'Convert 4 075 g to kg and g.',
        },
        frontMath: '4 075 g',
        back: {
          bm: '4 kg 75 g',
          en: '4 kg 75 g',
        },
        backMath: '4 kg 75 g',
      },
      {
        id: 'y3-c6-fc2',
        front: {
          bm: 'Hitung 5 m 35 cm + 1 m 85 cm.',
          en: 'Calculate 5 m 35 cm + 1 m 85 cm.',
        },
        frontMath: '5 m 35 cm + 1 m 85 cm',
        back: {
          bm: '7 m 20 cm (6 m 120 cm = 7 m 20 cm)',
          en: '7 m 20 cm (6 m 120 cm = 7 m 20 cm)',
        },
        backMath: '7 m 20 cm',
      },
      {
        id: 'y3-c6-fc3',
        front: {
          bm: 'Tukarkan 2 l 700 ml kepada ml.',
          en: 'Convert 2 l 700 ml to ml.',
        },
        frontMath: '2 l 700 ml',
        back: {
          bm: '2 700 ml',
          en: '2 700 ml',
        },
        backMath: '2 700 ml',
      },
      {
        id: 'y3-c6-fc4',
        front: {
          bm: 'Berapakah 7 kg 200 g ÷ 8?',
          en: 'What is 7 kg 200 g ÷ 8?',
        },
        frontMath: '7 kg 200 g ÷ 8',
        back: {
          bm: '900 g (7 200 g ÷ 8 = 900 g)',
          en: '900 g (7 200 g ÷ 8 = 900 g)',
        },
        backMath: '900 g',
      },
    ],
    quiz: [
      {
        id: 'y3-c6-q1',
        tpLevel: 2,
        prompt: {
          bm: 'Tukarkan 4 075 g kepada kg dan g.',
          en: 'Convert 4 075 g to kg and g.',
        },
        promptMath: '4 075 g',
        options: [
          { bm: '4 kg 750 g', en: '4 kg 750 g' },
          { bm: '40 kg 75 g', en: '40 kg 75 g' },
          { bm: '4 kg 75 g', en: '4 kg 75 g' },
          { bm: '4 kg 7 g', en: '4 kg 7 g' },
        ],
        correctIndex: 2,
        explanation: {
          bm: '4 075 g = 4 000 g + 75 g = 4 kg 75 g.',
          en: '4 075 g = 4 000 g + 75 g = 4 kg 75 g.',
        },
      },
      {
        id: 'y3-c6-q2',
        tpLevel: 3,
        prompt: {
          bm: 'Hitung 5 m 35 cm + 1 m 85 cm.',
          en: 'Calculate 5 m 35 cm + 1 m 85 cm.',
        },
        promptMath: '5 m 35 cm + 1 m 85 cm',
        options: [
          { bm: '6 m 20 cm', en: '6 m 20 cm' },
          { bm: '7 m 20 cm', en: '7 m 20 cm' },
          { bm: '7 m 10 cm', en: '7 m 10 cm' },
          { bm: '6 m 120 cm', en: '6 m 120 cm' },
        ],
        correctIndex: 1,
        explanation: {
          bm: '35 cm + 85 cm = 120 cm = 1 m 20 cm. Campur 5 m + 1 m + 1 m = 7 m 20 cm.',
          en: '35 cm + 85 cm = 120 cm = 1 m 20 cm. Add 5 m + 1 m + 1 m = 7 m 20 cm.',
        },
      },
      {
        id: 'y3-c6-q3',
        tpLevel: 4,
        prompt: {
          bm: 'Sebuah botol berisi 450 ml susu. Berapakah jumlah isi padu susu di dalam 6 botol yang sama?',
          en: 'A bottle contains 450 ml of milk. What is the total volume of milk in 6 identical bottles?',
        },
        promptMath: '6 × 450 ml',
        options: [
          { bm: '2 l 400 ml', en: '2 l 400 ml' },
          { bm: '2 l 600 ml', en: '2 l 600 ml' },
          { bm: '2 l 700 ml', en: '2 l 700 ml' },
          { bm: '27 l', en: '27 l' },
        ],
        correctIndex: 2,
        explanation: {
          bm: '6 × 450 ml = 2 700 ml = 2 l 700 ml.',
          en: '6 × 450 ml = 2 700 ml = 2 l 700 ml.',
        },
      },
      {
        id: 'y3-c6-q4',
        tpLevel: 4,
        prompt: {
          bm: 'Sebiji tembikai berjisim 7 kg 200 g dipotong kepada 8 bahagian sama berat. Berapakah jisim setiap bahagian?',
          en: 'A watermelon with mass 7 kg 200 g is cut into 8 equal pieces. What is the mass of each piece?',
        },
        promptMath: '7 kg 200 g ÷ 8',
        options: [
          { bm: '800 g', en: '800 g' },
          { bm: '900 g', en: '900 g' },
          { bm: '950 g', en: '950 g' },
          { bm: '1 kg 200 g', en: '1 kg 200 g' },
        ],
        correctIndex: 1,
        explanation: {
          bm: '7 kg 200 g = 7 200 g. 7 200 g ÷ 8 = 900 g.',
          en: '7 kg 200 g = 7 200 g. 7 200 g ÷ 8 = 900 g.',
        },
      },
      {
        id: 'y3-c6-q5',
        tpLevel: 5,
        prompt: {
          bm: 'Panjang segulung reben ialah 5 m. Siti memotong 3 utas reben berukuran 1 m 40 cm setiap satu. Berapakah baki panjang reben yang tinggal?',
          en: 'A roll of ribbon is 5 m long. Siti cuts 3 strips measuring 1 m 40 cm each. What length of ribbon remains?',
        },
        options: [
          { bm: '60 cm', en: '60 cm' },
          { bm: '80 cm', en: '80 cm' },
          { bm: '1 m 20 cm', en: '1 m 20 cm' },
          { bm: '3 m 60 cm', en: '3 m 60 cm' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Panjang dipotong = 3 × 140 cm = 420 cm. Baki = 500 cm - 420 cm = 80 cm.',
          en: 'Length cut = 3 × 140 cm = 420 cm. Remaining = 500 cm - 420 cm = 80 cm.',
        },
      },
    ],
  },
  {
    id: 'y3-c7',
    year: 3,
    strandId: 'geometry',
    kssrArea: 'measurement-geometry',
    labId: 'geometry',
    dskpCode: '7.1 – 7.5',
    title: {
      bm: 'Ruang: Prisma, Sudut, Perimeter & Luas',
      en: 'Space: Prisms, Angles, Perimeter & Area',
    },
    subtitle: {
      bm: 'Bentuk prisma dan bukan prisma, poligon sekata, sudut tegak, perimeter, dan asas luas.',
      en: 'Prisms and non-prisms, regular polygons, right angles, perimeter, and basic area.',
    },
    learningObjectives: [
      {
        bm: 'Mengenal pasti ciri-ciri prisma segi empat sama, prisma segi empat tepat, dan prisma segi tiga berbanding bukan prisma.',
        en: 'Identify characteristics of square prisms, rectangular prisms, and triangular prisms versus non-prisms.',
      },
      {
        bm: 'Mengenal poligon sekata (pentagon, heksagon, heptagon, oktagon) dan paksi simetri.',
        en: 'Recognize regular polygons (pentagon, hexagon, heptagon, octagon) and axes of symmetry.',
      },
      {
        bm: 'Mengenal sudut tegak (90°), sudut tirus, dan sudut cakah.',
        en: 'Identify right angles (90°), acute angles, and obtuse angles.',
      },
      {
        bm: 'Menentukan perimeter dan mengira asas luas bentuk menggunakan petak unit persegi.',
        en: 'Determine perimeter and find basic area using unit squares.',
      },
    ],
    estimatedMinutes: 30,
    notes: [
      {
        id: 'y3-c7-n1',
        heading: {
          bm: 'Prisma dan Bukan Prisma',
          en: 'Prisms and Non-Prisms',
        },
        body: {
          bm: 'Prisma ialah bentuk 3D yang mempunyai 5 atau lebih permukaan rata, dua tapak bertentangan yang sama bentuk dan saiz (kongruen), serta keratan rentas yang seragam. Sfera, kon, dan silinder ialah bukan prisma kerana mempunyai permukaan melengkung.',
          en: 'A prism is a 3D shape with 5 or more flat faces, two identical opposite bases of the same shape and size, and a uniform cross-section. Spheres, cones, and cylinders are non-prisms because they have curved surfaces.',
        },
        table: {
          headers: [
            { bm: 'Bentuk Prisma', en: 'Prism Shape' },
            { bm: 'Permukaan Rata', en: 'Flat Faces' },
            { bm: 'Bucu', en: 'Vertices' },
            { bm: 'Tepi', en: 'Edges' },
          ],
          rows: [
            ['Prisma segi tiga / Triangular prism', '5', '6', '9'],
            ['Prisma segi empat sama (Kubus) / Cube', '6', '8', '12'],
            ['Prisma segi empat tepat (Kuboid) / Cuboid', '6', '8', '12'],
          ],
        },
      },
      {
        id: 'y3-c7-n2',
        heading: {
          bm: 'Sudut dan Poligon Sekata',
          en: 'Angles and Regular Polygons',
        },
        body: {
          bm: 'Sudut terbentuk apabila dua garis lurus bertemu di satu bucu. Sudut tegak berukuran tepat 90° seperti bucu segi empat tepat. Sudut kurang daripada 90° ialah sudut tirus, manakala sudut antara 90° dan 180° ialah sudut cakah.',
          en: 'An angle is formed where two straight lines meet at a vertex. A right angle measures exactly 90° like the corner of a rectangle. An angle smaller than 90° is acute, while an angle between 90° and 180° is obtuse.',
        },
        keyPoints: [
          {
            bm: 'Poligon sekata mempunyai semua sisi sama panjang: pentagon (5), heksagon (6), heptagon (7), oktagon (8).',
            en: 'Regular polygons have equal sides: pentagon (5), hexagon (6), heptagon (7), octagon (8).',
          },
          {
            bm: 'Bilangan paksi simetri poligon sekata adalah sama dengan bilangan sisinya.',
            en: 'The number of axes of symmetry of a regular polygon equals its number of sides.',
          },
        ],
      },
      {
        id: 'y3-c7-n3',
        heading: {
          bm: 'Perimeter dan Asas Luas',
          en: 'Perimeter and Basic Area',
        },
        body: {
          bm: 'Perimeter ialah jumlah ukuran panjang semua sisi luar sesuatu bentuk 2D. Luas ialah ukuran besar permukaan yang dilitupi dan boleh ditentukan dengan membilang petak segi empat sama 1 cm × 1 cm (1 cm^2).',
          en: 'Perimeter is the total length around all outer sides of a 2D shape. Area measures the surface covered and can be found by counting 1 cm × 1 cm unit squares (1 cm^2).',
        },
        formula: 'Perimeter segi empat = 4 × sisi | Luas = bilangan petak 1 cm^2',
      },
    ],
    workedExamples: [
      {
        id: 'y3-c7-ex1',
        title: {
          bm: 'Perimeter dan Luas pada Grid Petak',
          en: 'Perimeter and Area on a Square Grid',
        },
        problem: {
          bm: 'Sebuah kad segi empat tepat berukuran panjang 8 cm dan lebar 5 cm. Hitung perimeter dan luasnya.',
          en: 'A rectangular card measures 8 cm long and 5 cm wide. Calculate its perimeter and area.',
        },
        problemMath: 'Panjang = 8 cm, Lebar = 5 cm',
        tpLevel: 4,
        steps: [
          {
            title: {
              bm: 'Hitung perimeter dengan menjumlahkan keempat-empat sisi',
              en: 'Find the perimeter by adding all four sides',
            },
            math: '8 + 5 + 8 + 5 = 26 cm',
            explanation: {
              bm: 'Segi empat tepat mempunyai dua sisi panjang 8 cm dan dua sisi lebar 5 cm.',
              en: 'A rectangle has two lengths of 8 cm and two widths of 5 cm.',
            },
          },
          {
            title: {
              bm: 'Kira bilangan petak 1 cm^2 untuk luas',
              en: 'Count 1 cm^2 unit squares for area',
            },
            math: '8 × 5 = 40 cm^2',
            explanation: {
              bm: 'Terdapat 5 baris dengan 8 petak setiap baris, menjadikan 40 petak 1 cm^2.',
              en: 'There are 5 rows of 8 unit squares each, making 40 squares of 1 cm^2.',
            },
          },
        ],
        finalAnswer: {
          bm: 'Perimeter = 26 cm; Luas = 40 cm^2.',
          en: 'Perimeter = 26 cm; Area = 40 cm^2.',
        },
        finalMath: '26 cm; 40 cm^2',
      },
      {
        id: 'y3-c7-ex2',
        title: {
          bm: 'Mengenal Ciri Prisma Segi Tiga',
          en: 'Identifying Triangular Prism Properties',
        },
        problem: {
          bm: 'Nyatakan bilangan permukaan rata, bucu, dan tepi bagi sebuah prisma segi tiga.',
          en: 'State the number of flat faces, vertices, and edges of a triangular prism.',
        },
        tpLevel: 3,
        steps: [
          {
            title: {
              bm: 'Kira tapak dan sisi tegak',
              en: 'Count bases and side faces',
            },
            explanation: {
              bm: 'Terdapat 2 tapak segi tiga di hujung dan 3 muka segi empat tepat di sekeliling: jumlah 5 permukaan rata.',
              en: 'There are 2 triangular bases and 3 rectangular side faces: 5 flat faces in total.',
            },
          },
          {
            title: {
              bm: 'Kira bucu dan tepi',
              en: 'Count vertices and edges',
            },
            explanation: {
              bm: 'Setiap segi tiga ada 3 bucu (3 + 3 = 6 bucu) dan 3 tepi, ditambah 3 tepi penghubung (3 + 3 + 3 = 9 tepi).',
              en: 'Each triangle has 3 vertices (3 + 3 = 6 vertices) and 3 edges, plus 3 connecting edges (3 + 3 + 3 = 9 edges).',
            },
          },
        ],
        finalAnswer: {
          bm: '5 permukaan rata, 6 bucu, 9 tepi.',
          en: '5 flat faces, 6 vertices, 9 edges.',
        },
      },
    ],
    tips: [
      {
        id: 'y3-c7-t1',
        kind: 'tip',
        title: {
          bm: 'Semak Sudut Tegak dengan Bucu Kertas',
          en: 'Test Right Angles with a Paper Corner',
        },
        content: {
          bm: 'Gunakan bucu sehelai kertas atau pembaris segi tiga untuk menyemak sama ada suatu sudut ialah sudut tegak (90°), lebih kecil (tirus), atau lebih besar (cakah).',
          en: 'Use the corner of a sheet of paper or a set square to check if an angle is a right angle (90°), smaller (acute), or larger (obtuse).',
        },
      },
      {
        id: 'y3-c7-t2',
        kind: 'mistake',
        title: {
          bm: 'Jangan Tertukar Perimeter dengan Luas',
          en: 'Do Not Confuse Perimeter and Area',
        },
        content: {
          bm: 'Perimeter mengukur panjang sempadan luar (unit cm atau m), manakala luas mengukur ruang dalaman permukaan (unit cm^2 atau m^2).',
          en: 'Perimeter measures the outer boundary length (cm or m), while area measures the flat surface inside (cm^2 or m^2).',
        },
      },
      {
        id: 'y3-c7-t3',
        kind: 'kbat',
        title: {
          bm: 'Mengapa Silinder Bukan Prisma?',
          en: 'Why Is a Cylinder Not a Prism?',
        },
        content: {
          bm: 'Walaupun silinder mempunyai dua tapak bulat yang sama saiz, tapaknya bukan poligon dan ia mempunyai satu permukaan melengkung. Prisma hanya mempunyai permukaan rata sahaja.',
          en: 'Even though a cylinder has two identical circular bases, its bases are not polygons and it has a curved surface. Prisms have flat faces only.',
        },
      },
    ],
    flashcards: [
      {
        id: 'y3-c7-fc1',
        front: {
          bm: 'Namakan tiga contoh bentuk bukan prisma.',
          en: 'Name three examples of non-prisms.',
        },
        back: {
          bm: 'Sfera, kon, dan silinder (serta piramid).',
          en: 'Sphere, cone, and cylinder (as well as pyramid).',
        },
      },
      {
        id: 'y3-c7-fc2',
        front: {
          bm: 'Berapakah sisi dan paksi simetri sebuah heptagon sekata?',
          en: 'How many sides and axes of symmetry does a regular heptagon have?',
        },
        back: {
          bm: '7 sisi dan 7 paksi simetri.',
          en: '7 sides and 7 axes of symmetry.',
        },
      },
      {
        id: 'y3-c7-fc3',
        front: {
          bm: 'Apakah ukuran satu sudut tegak?',
          en: 'What is the measure of one right angle?',
        },
        back: {
          bm: '90°',
          en: '90°',
        },
        backMath: '90°',
      },
      {
        id: 'y3-c7-fc4',
        front: {
          bm: 'Hitung perimeter segi empat sama bersisi 9 cm.',
          en: 'Calculate the perimeter of a square with side 9 cm.',
        },
        frontMath: '4 × 9 cm',
        back: {
          bm: '36 cm',
          en: '36 cm',
        },
        backMath: '36 cm',
      },
    ],
    quiz: [
      {
        id: 'y3-c7-q1',
        tpLevel: 2,
        prompt: {
          bm: 'Bentuk 3D manakah yang merupakan BUKAN prisma?',
          en: 'Which 3D shape is a NON-prism?',
        },
        options: [
          { bm: 'Kubus', en: 'Cube' },
          { bm: 'Kuboid', en: 'Cuboid' },
          { bm: 'Prisma segi tiga', en: 'Triangular prism' },
          { bm: 'Kon', en: 'Cone' },
        ],
        correctIndex: 3,
        explanation: {
          bm: 'Kon ialah bukan prisma kerana mempunyai permukaan melengkung dan hanya satu tapak.',
          en: 'A cone is a non-prism because it has a curved surface and only one base.',
        },
      },
      {
        id: 'y3-c7-q2',
        tpLevel: 3,
        prompt: {
          bm: 'Berapakah bilangan sisi sebuah oktagon sekata?',
          en: 'How many sides does a regular octagon have?',
        },
        options: [
          { bm: '5', en: '5' },
          { bm: '6', en: '6' },
          { bm: '7', en: '7' },
          { bm: '8', en: '8' },
        ],
        correctIndex: 3,
        explanation: {
          bm: 'Pentagon = 5, Heksagon = 6, Heptagon = 7, Oktagon = 8 sisi.',
          en: 'Pentagon = 5, Hexagon = 6, Heptagon = 7, Octagon = 8 sides.',
        },
      },
      {
        id: 'y3-c7-q3',
        tpLevel: 3,
        prompt: {
          bm: 'Apakah nama bagi sudut yang ukurannya lebih kecil daripada sudut tegak (90°)?',
          en: 'What is the name of an angle smaller than a right angle (90°)?',
        },
        options: [
          { bm: 'Sudut tegak', en: 'Right angle' },
          { bm: 'Sudut tirus', en: 'Acute angle' },
          { bm: 'Sudut cakah', en: 'Obtuse angle' },
          { bm: 'Sudut lurus', en: 'Straight angle' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Sudut tirus berukuran kurang daripada 90°, manakala sudut cakah melebihi 90°.',
          en: 'An acute angle measures less than 90°, while an obtuse angle is greater than 90°.',
        },
      },
      {
        id: 'y3-c7-q4',
        tpLevel: 4,
        prompt: {
          bm: 'Hitung perimeter sebuah segi empat sama yang setiap sisinya berukuran 9 cm.',
          en: 'Calculate the perimeter of a square whose sides each measure 9 cm.',
        },
        promptMath: '9 cm × 4',
        options: [
          { bm: '18 cm', en: '18 cm' },
          { bm: '27 cm', en: '27 cm' },
          { bm: '36 cm', en: '36 cm' },
          { bm: '81 cm', en: '81 cm' },
        ],
        correctIndex: 2,
        explanation: {
          bm: 'Perimeter segi empat sama = 9 + 9 + 9 + 9 = 36 cm.',
          en: 'Perimeter of a square = 9 + 9 + 9 + 9 = 36 cm.',
        },
      },
      {
        id: 'y3-c7-q5',
        tpLevel: 5,
        prompt: {
          bm: 'Sebuah taman segi empat tepat berukuran 12 m panjang dan 7 m lebar. Berapakah keping rumput bersaiz 1 m^2 yang diperlukan untuk menutup seluruh taman itu?',
          en: 'A rectangular garden is 12 m long and 7 m wide. How many 1 m^2 turf tiles are needed to cover the whole garden?',
        },
        promptMath: '12 m × 7 m',
        options: [
          { bm: '38', en: '38' },
          { bm: '74', en: '74' },
          { bm: '84', en: '84' },
          { bm: '96', en: '96' },
        ],
        correctIndex: 2,
        explanation: {
          bm: 'Luas taman = 12 m × 7 m = 84 m^2, maka 84 keping rumput 1 m^2 diperlukan.',
          en: 'Garden area = 12 m × 7 m = 84 m^2, so 84 turf tiles of 1 m^2 are required.',
        },
      },
    ],
  },
  {
    id: 'y3-c8',
    year: 3,
    strandId: 'coordinates',
    kssrArea: 'relationship-algebra',
    labId: 'coordinates-ratio',
    dskpCode: '8.1, 9.1 – 9.4',
    title: {
      bm: 'Koordinat & Pengurusan Data',
      en: 'Coordinates & Data Handling',
    },
    subtitle: {
      bm: 'Kedudukan grid sukuan pertama, piktograf, carta palang, dan pengenalan carta pai.',
      en: 'First-quadrant grid locations, pictographs, bar charts, and intro to pie charts.',
    },
    learningObjectives: [
      {
        bm: 'Menentukan dan menyatakan kedudukan objek pada grid koordinat sukuan pertama.',
        en: 'Determine and state the position of objects on a first-quadrant coordinate grid.',
      },
      {
        bm: 'Mengumpul, mengelas, dan mentafsir data daripada piktograf dengan kekunci.',
        en: 'Collect, classify, and interpret data from pictographs using a key.',
      },
      {
        bm: 'Membaca dan membandingkan maklumat daripada carta palang dan carta pai.',
        en: 'Read and compare information from bar charts and pie charts.',
      },
    ],
    estimatedMinutes: 30,
    notes: [
      {
        id: 'y3-c8-n1',
        heading: {
          bm: 'Kedudukan pada Grid Sukuan Pertama',
          en: 'Locations on a First-Quadrant Grid',
        },
        body: {
          bm: 'Koordinat ditulis sebagai pasangan tertib (x, y) bermula dari asalan O(0, 0). Baca pergerakan mengufuk (ke kanan pada paksi-x) dahulu, kemudian pergerakan mencancang (ke atas pada paksi-y).',
          en: 'Coordinates are written as an ordered pair (x, y) starting from the origin O(0, 0). Read the horizontal movement (right along the x-axis) first, followed by the vertical movement (up along the y-axis).',
        },
        formula: '(x, y) = (mengufuk, mencancang)',
        keyPoints: [
          {
            bm: 'Ingat urutan: "Masuk ke kanan (x), kemudian naik ke atas (y)".',
            en: 'Remember the order: "Walk right (x), then climb up (y)".',
          },
          {
            bm: 'Kedudukan (4, 3) berbeza daripada (3, 4).',
            en: 'The location (4, 3) is different from (3, 4).',
          },
        ],
      },
      {
        id: 'y3-c8-n2',
        heading: {
          bm: 'Piktograf dan Carta Palang',
          en: 'Pictographs and Bar Charts',
        },
        body: {
          bm: 'Piktograf menggunakan simbol atau gambar untuk mewakili data; sentiasa semak petunjuk (kekunci) di bawah carta untuk mengetahui nilai setiap simbol. Carta palang pula menggunakan palang menegak atau mengufuk dengan skala nombor pada paksi.',
          en: 'A pictograph uses symbols or pictures to represent data; always check the key at the bottom to know what each symbol stands for. A bar chart uses vertical or horizontal bars measured against a numbered scale.',
        },
        table: {
          headers: [
            { bm: 'Hari', en: 'Day' },
            { bm: 'Bilangan Simbol (1 simbol = 5 buku)', en: 'Symbols (1 icon = 5 books)' },
            { bm: 'Jumlah Buku', en: 'Total Books' },
          ],
          rows: [
            ['Isnin / Mon', '4', '20'],
            ['Selasa / Tue', '6', '30'],
            ['Rabu / Wed', '3', '15'],
            ['Khamis / Thu', '5', '25'],
          ],
        },
      },
      {
        id: 'y3-c8-n3',
        heading: {
          bm: 'Pengenalan Carta Pai',
          en: 'Introduction to Pie Charts',
        },
        body: {
          bm: 'Carta pai ialah bulatan yang dibahagikan kepada beberapa sektor untuk menunjukkan bahagian daripada keseluruhan data. Sektor paling besar mewakili kekerapan tertinggi, dan separuh bulatan mewakili frac(1,2) daripada jumlah keseluruhan.',
          en: 'A pie chart is a circle divided into sectors showing parts of a whole dataset. The largest sector represents the highest frequency, and half a circle represents frac(1,2) of the total.',
        },
        formula: 'Jumlah semua sektor = 1 bulatan penuh (100%)',
      },
    ],
    workedExamples: [
      {
        id: 'y3-c8-ex1',
        title: {
          bm: 'Menentukan Koordinat dan Jarak',
          en: 'Finding Coordinates and Grid Movement',
        },
        problem: {
          bm: 'Dari asalan (0, 0), Amir bergerak 4 unit ke kanan dan 3 unit ke atas untuk ke kantin. Nyatakan koordinat kantin dan jaraknya dari titik (1, 3).',
          en: 'From the origin (0, 0), Amir moves 4 units right and 3 units up to reach the canteen. State the canteen coordinates and its distance from (1, 3).',
        },
        problemMath: '(0, 0) → (4, 3)',
        tpLevel: 3,
        steps: [
          {
            title: {
              bm: 'Tulis pasangan koordinat kantin',
              en: 'Write the canteen coordinate pair',
            },
            math: '(4, 3)',
            explanation: {
              bm: 'Nilai mengufuk x = 4 dan nilai mencancang y = 3, maka koordinatnya ialah (4, 3).',
              en: 'The horizontal value is x = 4 and vertical value is y = 3, so the coordinates are (4, 3).',
            },
          },
          {
            title: {
              bm: 'Cari jarak dari (1, 3) ke (4, 3)',
              en: 'Find the distance from (1, 3) to (4, 3)',
            },
            math: '4 - 1 = 3 unit ke kanan',
            explanation: {
              bm: 'Kedua-dua titik pada aras y = 3 yang sama, jadi tolak nilai x sahaja.',
              en: 'Both points lie on the same y = 3 level, so subtract the x-values only.',
            },
          },
        ],
        finalAnswer: {
          bm: 'Koordinat kantin ialah (4, 3), berjarak 3 unit ke kanan dari (1, 3).',
          en: 'The canteen is at (4, 3), 3 units to the right of (1, 3).',
        },
        finalMath: '(4, 3)',
      },
      {
        id: 'y3-c8-ex2',
        title: {
          bm: 'Mentafsir Piktograf',
          en: 'Interpreting a Pictograph',
        },
        problem: {
          bm: 'Merujuk jadual piktograf buku di atas (1 simbol = 5 buku): Isnin 4 simbol, Selasa 6 simbol, Rabu 3 simbol, Khamis 5 simbol. Hitung jumlah buku dipinjam dan beza antara hari Selasa dengan Rabu.',
          en: 'Using the book pictograph above (1 icon = 5 books): Mon 4 icons, Tue 6 icons, Wed 3 icons, Thu 5 icons. Find the total books borrowed and the difference between Tuesday and Wednesday.',
        },
        tpLevel: 4,
        steps: [
          {
            title: {
              bm: 'Hitung jumlah buku kesemua 4 hari',
              en: 'Find the total books across all 4 days',
            },
            math: '(4 + 6 + 3 + 5) × 5 = 18 × 5 = 90 buku',
            explanation: {
              bm: 'Terdapat 18 simbol kesemuanya dan setiap simbol mewakili 5 buah buku.',
              en: 'There are 18 icons altogether and each icon represents 5 books.',
            },
          },
          {
            title: {
              bm: 'Cari beza antara Selasa dan Rabu',
              en: 'Find the difference between Tuesday and Wednesday',
            },
            math: '30 - 15 = 15 buku',
            explanation: {
              bm: 'Selasa = 6 × 5 = 30 buku dan Rabu = 3 × 5 = 15 buku.',
              en: 'Tuesday = 6 × 5 = 30 books and Wednesday = 3 × 5 = 15 books.',
            },
          },
        ],
        finalAnswer: {
          bm: 'Jumlah = 90 buah buku; beza = 15 buah buku.',
          en: 'Total = 90 books; difference = 15 books.',
        },
        finalMath: '90; 15',
      },
    ],
    tips: [
      {
        id: 'y3-c8-t1',
        kind: 'tip',
        title: {
          bm: 'Semak Kekunci Piktograf Dahulu',
          en: 'Check the Pictograph Key First',
        },
        content: {
          bm: 'Jangan kira bilangan gambar sebagai jawapan akhir sebelum mendarab dengan nilai pada kekunci di bahagian bawah piktograf.',
          en: 'Never give the icon count as your final answer before multiplying by the key value at the bottom of the pictograph.',
        },
      },
      {
        id: 'y3-c8-t2',
        kind: 'mistake',
        title: {
          bm: 'Tertukar Urutan (x, y)',
          en: 'Swapping x and y Coordinates',
        },
        content: {
          bm: 'Menulis (y, x) menggantikan (x, y) ialah kesilapan paling kerap berlaku. Sentiasa baca nombor pada paksi mengufuk di bawah dahulu sebelum paksi menegak di kiri.',
          en: 'Writing (y, x) instead of (x, y) is the most frequent error. Always read the bottom horizontal axis first before the left vertical axis.',
        },
        example: '(x, y) → kanan dahulu, atas kemudian',
      },
      {
        id: 'y3-c8-t3',
        kind: 'kbat',
        title: {
          bm: 'Mengaitkan Pecahan dengan Carta Pai',
          en: 'Using Fractions in Pie Charts',
        },
        content: {
          bm: 'Jika carta pai menunjukkan separuh bulatan ialah epal dan suku bulatan ialah oren, baki sektor mestilah 1 - frac(1,2) - frac(1,4) = frac(1,4) daripada jumlah keseluruhan.',
          en: 'If a pie chart shows half the circle is apples and a quarter is oranges, the remaining sector must be 1 - frac(1,2) - frac(1,4) = frac(1,4) of the total.',
        },
        example: 'frac(1,4) × 40 = 10',
      },
    ],
    flashcards: [
      {
        id: 'y3-c8-fc1',
        front: {
          bm: 'Apakah koordinat jika bergerak 5 unit ke kanan dan 2 unit ke atas dari (0, 0)?',
          en: 'What are the coordinates after moving 5 units right and 2 units up from (0, 0)?',
        },
        back: {
          bm: '(5, 2)',
          en: '(5, 2)',
        },
        backMath: '(5, 2)',
      },
      {
        id: 'y3-c8-fc2',
        front: {
          bm: 'Dalam satu piktograf, 1 bintang mewakili 4 murid. Berapa murid diwakili oleh 7 bintang?',
          en: 'In a pictograph, 1 star represents 4 pupils. How many pupils do 7 stars represent?',
        },
        frontMath: '7 × 4',
        back: {
          bm: '28 murid',
          en: '28 pupils',
        },
        backMath: '28',
      },
      {
        id: 'y3-c8-fc3',
        front: {
          bm: 'Apakah nama titik (0, 0) pada satah koordinat?',
          en: 'What is the point (0, 0) called on a coordinate plane?',
        },
        back: {
          bm: 'Asalan',
          en: 'Origin',
        },
      },
      {
        id: 'y3-c8-fc4',
        front: {
          bm: 'Apakah kegunaan carta pai?',
          en: 'What is a pie chart used for?',
        },
        back: {
          bm: 'Menunjukkan perbandingan bahagian daripada satu jumlah keseluruhan.',
          en: 'To show parts compared against a whole total.',
        },
      },
    ],
    quiz: [
      {
        id: 'y3-c8-q1',
        tpLevel: 2,
        prompt: {
          bm: 'Dari titik asalan (0, 0), Dina berjalan 5 unit ke kanan dan 2 unit ke atas. Apakah koordinat kedudukan Dina sekarang?',
          en: 'From the origin (0, 0), Dina walks 5 units right and 2 units up. What are Dina’s coordinates now?',
        },
        options: [
          { bm: '(2, 5)', en: '(2, 5)' },
          { bm: '(5, 2)', en: '(5, 2)' },
          { bm: '(5, 0)', en: '(5, 0)' },
          { bm: '(0, 2)', en: '(0, 2)' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Nilai mengufuk (kanan) ialah x = 5 dan nilai mencancang (atas) ialah y = 2, maka koordinatnya ialah (5, 2).',
          en: 'The horizontal move (right) gives x = 5 and the vertical move (up) gives y = 2, so the coordinates are (5, 2).',
        },
      },
      {
        id: 'y3-c8-q2',
        tpLevel: 3,
        prompt: {
          bm: 'Dalam suatu piktograf, 1 gambar bintang mewakili 4 orang murid. Berapakah bilangan murid yang diwakili oleh 7 gambar bintang?',
          en: 'In a pictograph, 1 star icon represents 4 pupils. How many pupils are represented by 7 star icons?',
        },
        promptMath: '7 × 4',
        options: [
          { bm: '11', en: '11' },
          { bm: '24', en: '24' },
          { bm: '28', en: '28' },
          { bm: '32', en: '32' },
        ],
        correctIndex: 2,
        explanation: {
          bm: '7 × 4 = 28 orang murid.',
          en: '7 × 4 = 28 pupils.',
        },
      },
      {
        id: 'y3-c8-q3',
        tpLevel: 4,
        prompt: {
          bm: 'Sebuah carta palang menunjukkan mata rumah sukan: Merah = 35, Biru = 45, Hijau = 25, Kuning = 40. Berapakah jumlah mata Rumah Merah dan Rumah Hijau?',
          en: 'A bar chart shows sports house points: Red = 35, Blue = 45, Green = 25, Yellow = 40. What is the combined total of Red and Green?',
        },
        promptMath: '35 + 25',
        options: [
          { bm: '50', en: '50' },
          { bm: '60', en: '60' },
          { bm: '70', en: '70' },
          { bm: '80', en: '80' },
        ],
        correctIndex: 1,
        explanation: {
          bm: '35 + 25 = 60 mata.',
          en: '35 + 25 = 60 points.',
        },
      },
      {
        id: 'y3-c8-q4',
        tpLevel: 5,
        prompt: {
          bm: 'Sebuah carta pai menunjukkan jualan 40 biji buah. Separuh ialah epal, satu perempat ialah oren, dan selebihnya ialah mangga. Berapakah bilangan mangga yang dijual?',
          en: 'A pie chart shows 40 fruits sold. Half are apples, one quarter are oranges, and the rest are mangoes. How many mangoes were sold?',
        },
        options: [
          { bm: '8', en: '8' },
          { bm: '10', en: '10' },
          { bm: '15', en: '15' },
          { bm: '20', en: '20' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Epal = frac(1,2) × 40 = 20; Oren = frac(1,4) × 40 = 10. Mangga = 40 - 20 - 10 = 10.',
          en: 'Apples = frac(1,2) × 40 = 20; Oranges = frac(1,4) × 40 = 10. Mangoes = 40 - 20 - 10 = 10.',
        },
      },
    ],
  },
];
