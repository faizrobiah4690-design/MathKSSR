import type { ChapterData } from '../types/math';

export const YEAR2_CHAPTERS: ChapterData[] = [
  // 1. Whole Numbers <= 1000
  {
    id: 'y2-c1',
    year: 2,
    strandId: 'numbers',
    kssrArea: 'numbers-ops',
    labId: 'place-value',
    dskpCode: '1.1 – 1.8',
    title: {
      bm: 'Nombor Bulat Hingga 1000',
      en: 'Whole Numbers up to 1000',
    },
    subtitle: {
      bm: 'Nilai tempat ratus, mencerakin, membanding, membundar, dan pola nombor hingga 1000.',
      en: 'Hundreds place value, partitioning, comparing, rounding, and number patterns up to 1000.',
    },
    learningObjectives: [
      {
        bm: 'Membaca, menyebut, dan menulis nombor bulat hingga 1000 dalam angka dan perkataan.',
        en: 'Read, state, and write whole numbers up to 1000 in numerals and words.',
      },
      {
        bm: 'Menentukan nilai tempat dan nilai digit serta mencerakin nombor tiga digit.',
        en: 'Determine place value and digit value, and partition three-digit numbers.',
      },
      {
        bm: 'Membanding dan menyusun nombor hingga 1000 mengikut tertib menaik dan menurun.',
        en: 'Compare and arrange numbers up to 1000 in ascending and descending order.',
      },
      {
        bm: 'Membundarkan nombor kepada puluh dan ratus terdekat serta melengkapkan pola nombor.',
        en: 'Round numbers to the nearest ten and hundred, and complete number patterns.',
      },
    ],
    estimatedMinutes: 25,
    notes: [
      {
        id: 'y2-c1-n1',
        heading: {
          bm: 'Nilai Tempat Hingga Ribu dan Cerakinan',
          en: 'Place Value up to Thousands and Partitioning',
        },
        body: {
          bm: 'Nombor tiga digit mempunyai tiga nilai tempat: ratus, puluh, dan sa. Digit sifar (0) di tengah mesti ditulis sebagai pemegang tempat, misalnya 308 bermaksud 3 ratus, 0 puluh, dan 8 sa.',
          en: 'Three-digit numbers have three place values: hundreds, tens, and ones. A zero (0) in the middle must be kept as a placeholder, for example 308 means 3 hundreds, 0 tens, and 8 ones.',
        },
        formula: '684 = 600 + 80 + 4',
        table: {
          headers: [
            { bm: 'Nombor', en: 'Number' },
            { bm: 'Ribu', en: 'Thousands' },
            { bm: 'Ratus', en: 'Hundreds' },
            { bm: 'Puluh', en: 'Tens' },
            { bm: 'Sa', en: 'Ones' },
          ],
          rows: [
            ['308', '0', '3', '0', '8'],
            ['450', '0', '4', '5', '0'],
            ['729', '0', '7', '2', '9'],
            ['1000', '1', '0', '0', '0'],
          ],
        },
      },
      {
        id: 'y2-c1-n2',
        heading: {
          bm: 'Membanding dan Menyusun Nombor Tiga Digit',
          en: 'Comparing and Ordering Three-Digit Numbers',
        },
        body: {
          bm: 'Bandingkan digit di tempat ratus dahulu. Jika digit ratus sama, bandingkan digit puluh. Jika digit puluh juga sama, bandingkan digit sa.',
          en: 'Compare the hundreds digits first. If the hundreds digits are equal, compare the tens digits. If the tens digits are also equal, compare the ones digits.',
        },
        formula: '489 < 498 < 512 < 521',
        keyPoints: [
          {
            bm: 'Bilangan digit yang lebih banyak sentiasa bernilai lebih besar (1000 > 999).',
            en: 'A number with more digits is always larger (1000 > 999).',
          },
        ],
      },
      {
        id: 'y2-c1-n3',
        heading: {
          bm: 'Membundar kepada Puluh dan Ratus Terdekat',
          en: 'Rounding to the Nearest Ten and Hundred',
        },
        body: {
          bm: 'Untuk membundar kepada puluh terdekat, lihat digit sa. Untuk membundar kepada ratus terdekat, lihat digit puluh. Jika digit rujukan ialah 0 hingga 4, bundar ke bawah; jika 5 hingga 9, bundar ke atas.',
          en: 'To round to the nearest ten, check the ones digit. To round to the nearest hundred, check the tens digit. If the guiding digit is 0 to 4, round down; if 5 to 9, round up.',
        },
        formula: '468 ≈ 470,  468 ≈ 500',
        keyPoints: [
          {
            bm: 'Digit di sebelah kanan nilai tempat yang dibundarkan akan menjadi 0.',
            en: 'Digits to the right of the rounded place value become 0.',
          },
        ],
      },
    ],
    workedExamples: [
      {
        id: 'y2-c1-ex1',
        title: {
          bm: 'Mencerakin Nombor Tiga Digit',
          en: 'Partitioning a Three-Digit Number',
        },
        problem: {
          bm: 'Cerakinkan 745 mengikut nilai tempat dan nilai digit.',
          en: 'Partition 745 by place value and by digit value.',
        },
        problemMath: '745',
        tpLevel: 2,
        steps: [
          {
            title: { bm: 'Cerakinan nilai tempat', en: 'Place value partition' },
            explanation: {
              bm: '7 berada di ratus, 4 di puluh, dan 5 di sa: 7 ratus + 4 puluh + 5 sa.',
              en: '7 is in hundreds, 4 in tens, and 5 in ones: 7 hundreds + 4 tens + 5 ones.',
            },
          },
          {
            title: { bm: 'Cerakinan nilai digit', en: 'Digit value partition' },
            math: '745 = 700 + 40 + 5',
            explanation: {
              bm: 'Tukar setiap tempat kepada nilainya: 700 + 40 + 5.',
              en: 'Convert each place into its value: 700 + 40 + 5.',
            },
          },
        ],
        finalAnswer: {
          bm: '7 ratus + 4 puluh + 5 sa; 700 + 40 + 5',
          en: '7 hundreds + 4 tens + 5 ones; 700 + 40 + 5',
        },
        finalMath: '700 + 40 + 5',
      },
      {
        id: 'y2-c1-ex2',
        title: {
          bm: 'Membundar kepada Puluh dan Ratus Terdekat',
          en: 'Rounding to Nearest Ten and Hundred',
        },
        problem: {
          bm: 'Bundarkan 638 kepada puluh terdekat dan ratus terdekat.',
          en: 'Round 638 to the nearest ten and nearest hundred.',
        },
        problemMath: '638',
        tpLevel: 4,
        steps: [
          {
            title: { bm: 'Bundar kepada puluh terdekat', en: 'Round to nearest ten' },
            math: '638 → 640',
            explanation: {
              bm: 'Digit sa ialah 8 (5 atau lebih), jadi 3 puluh naik menjadi 4 puluh: 640.',
              en: 'The ones digit is 8 (5 or more), so 3 tens rounds up to 4 tens: 640.',
            },
          },
          {
            title: { bm: 'Bundar kepada ratus terdekat', en: 'Round to nearest hundred' },
            math: '638 → 600',
            explanation: {
              bm: 'Digit puluh ialah 3 (kurang daripada 5), jadi 6 ratus kekal: 600.',
              en: 'The tens digit is 3 (less than 5), so 6 hundreds stays: 600.',
            },
          },
        ],
        finalAnswer: {
          bm: 'Puluh terdekat: 640; Ratus terdekat: 600',
          en: 'Nearest ten: 640; Nearest hundred: 600',
        },
        finalMath: '640, 600',
      },
      {
        id: 'y2-c1-ex3',
        title: {
          bm: 'Pola Nombor dan Membentuk Nombor Terbesar',
          en: 'Number Patterns and Forming Largest Numbers',
        },
        problem: {
          bm: 'Lengkapkan pola 320, 340, 360, __, 400 dan bentuk nombor tiga digit terbesar daripada angka 2, 9, 5.',
          en: 'Complete the pattern 320, 340, 360, __, 400 and form the largest 3-digit number from digits 2, 9, 5.',
        },
        tpLevel: 5,
        steps: [
          {
            title: { bm: 'Cari nombor dalam pola', en: 'Find the missing pattern number' },
            math: '360 + 20 = 380',
            explanation: {
              bm: 'Setiap langkah bertambah 20, maka 360 + 20 = 380.',
              en: 'Each step increases by 20, so 360 + 20 = 380.',
            },
          },
          {
            title: { bm: 'Susun angka dari besar ke kecil', en: 'Arrange digits from largest to smallest' },
            math: '9 > 5 > 2 → 952',
            explanation: {
              bm: 'Letakkan digit terbesar di tempat ratus dan terkecil di tempat sa: 952.',
              en: 'Put the largest digit in hundreds and smallest in ones: 952.',
            },
          },
        ],
        finalAnswer: { bm: '380 dan 952', en: '380 and 952' },
        finalMath: '380, 952',
      },
    ],
    tips: [
      {
        id: 'y2-c1-t1',
        kind: 'tip',
        title: { bm: 'Lihat Satu Digit di Sebelah Kanan', en: 'Look One Digit to the Right' },
        content: {
          bm: 'Semasa membundarkan kepada ratus terdekat, sentiasa periksa digit puluh (bukan digit sa).',
          en: 'When rounding to the nearest hundred, always check the tens digit (not the ones digit).',
        },
        example: '449 ≈ 400',
      },
      {
        id: 'y2-c1-t2',
        kind: 'mistake',
        title: { bm: 'Tertinggal Sifar Pemegang Tempat', en: 'Dropping the Zero Placeholder' },
        content: {
          bm: 'Empat ratus lima ditulis sebagai 405, bukan 45. Sifar di tempat puluh menunjukkan tiada puluh.',
          en: 'Four hundred and five is written as 405, not 45. The zero in the tens place holds the empty tens position.',
        },
        example: '405 = 400 + 5',
      },
      {
        id: 'y2-c1-t3',
        kind: 'kbat',
        title: { bm: 'Membina Nombor Terkecil dengan Sifar', en: 'Forming the Smallest Number with Zero' },
        content: {
          bm: 'Untuk membentuk nombor tiga digit terkecil daripada 0, 4, 7, sifar tidak boleh diletakkan di tempat ratus. Letakkan 4 di ratus dan 0 di puluh: 407.',
          en: 'To form the smallest 3-digit number from 0, 4, 7, zero cannot sit in the hundreds place. Put 4 in hundreds and 0 in tens: 407.',
        },
        example: '407',
      },
    ],
    flashcards: [
      {
        id: 'y2-c1-fc1',
        front: { bm: 'Apakah nilai digit bagi 6 dalam 682?', en: 'What is the digit value of 6 in 682?' },
        frontMath: '682',
        back: { bm: '600', en: '600' },
        backMath: '600',
        hint: { bm: 'Digit 6 berada di tempat ratus.', en: 'Digit 6 is in the hundreds place.' },
      },
      {
        id: 'y2-c1-fc2',
        front: { bm: 'Bundarkan 549 kepada ratus terdekat.', en: 'Round 549 to the nearest hundred.' },
        frontMath: '549 ≈ ?',
        back: { bm: '500', en: '500' },
        backMath: '500',
        hint: { bm: 'Lihat digit puluh, iaitu 4.', en: 'Check the tens digit, which is 4.' },
      },
      {
        id: 'y2-c1-fc3',
        front: { bm: 'Bundarkan 385 kepada puluh terdekat.', en: 'Round 385 to the nearest ten.' },
        frontMath: '385 ≈ ?',
        back: { bm: '390', en: '390' },
        backMath: '390',
        hint: { bm: 'Digit sa ialah 5, jadi bundar ke atas.', en: 'The ones digit is 5, so round up.' },
      },
      {
        id: 'y2-c1-fc4',
        front: { bm: 'Tulis dalam angka: 8 ratus + 0 puluh + 3 sa.', en: 'Write in numerals: 8 hundreds + 0 tens + 3 ones.' },
        back: { bm: '803', en: '803' },
        backMath: '803',
        hint: { bm: 'Letakkan 0 di tempat puluh.', en: 'Keep 0 in the tens place.' },
      },
    ],
    quiz: [
      {
        id: 'y2-c1-q1',
        tpLevel: 2,
        prompt: {
          bm: 'Apakah nilai digit bagi 5 dalam nombor 853?',
          en: 'What is the digit value of 5 in the number 853?',
        },
        promptMath: '853',
        options: [
          { bm: '5', en: '5' },
          { bm: '50', en: '50' },
          { bm: '500', en: '500' },
          { bm: '800', en: '800' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Digit 5 berada di nilai tempat puluh, maka nilai digitnya ialah 50.',
          en: 'Digit 5 is in the tens place, so its digit value is 50.',
        },
        steps: [
          { bm: 'Kenal pasti nilai tempat 5: puluh.', en: 'Identify the place of 5: tens.' },
          { bm: '5 puluh bersamaan 50.', en: '5 tens equals 50.' },
        ],
      },
      {
        id: 'y2-c1-q2',
        tpLevel: 3,
        prompt: {
          bm: 'Tulis 600 + 9 sebagai satu nombor.',
          en: 'Write 600 + 9 as a single number.',
        },
        promptMath: '600 + 9 = ?',
        options: [
          { bm: '69', en: '69' },
          { bm: '609', en: '609' },
          { bm: '690', en: '690' },
          { bm: '906', en: '906' },
        ],
        correctIndex: 1,
        explanation: {
          bm: '600 ialah 6 ratus, tiada puluh (0), dan 9 sa, iaitu 609.',
          en: '600 is 6 hundreds, 0 tens, and 9 ones, which is 609.',
        },
        steps: [
          { bm: 'Ratus = 6, Puluh = 0, Sa = 9.', en: 'Hundreds = 6, Tens = 0, Ones = 9.' },
          { bm: 'Gabungkan menjadi 609.', en: 'Combine them to get 609.' },
        ],
      },
      {
        id: 'y2-c1-q3',
        tpLevel: 4,
        prompt: {
          bm: 'Bundarkan 462 kepada ratus terdekat.',
          en: 'Round 462 to the nearest hundred.',
        },
        promptMath: '462 ≈ ?',
        options: [
          { bm: '400', en: '400' },
          { bm: '460', en: '460' },
          { bm: '500', en: '500' },
          { bm: '470', en: '470' },
        ],
        correctIndex: 2,
        explanation: {
          bm: 'Digit puluh ialah 6 (5 atau lebih), jadi 462 dibundarkan ke atas menjadi 500.',
          en: 'The tens digit is 6 (5 or more), so 462 rounds up to 500.',
        },
        steps: [
          { bm: 'Perhatikan digit puluh: 6.', en: 'Look at the tens digit: 6.' },
          { bm: 'Oleh sebab 6 >= 5, bundar ke atas menjadi 500.', en: 'Since 6 >= 5, round up to 500.' },
        ],
      },
      {
        id: 'y2-c1-q4',
        tpLevel: 4,
        prompt: {
          bm: 'Susun 512, 489, 521, 498 mengikut tertib menurun.',
          en: 'Arrange 512, 489, 521, 498 in descending order.',
        },
        options: [
          { bm: '521, 512, 498, 489', en: '521, 512, 498, 489' },
          { bm: '489, 498, 512, 521', en: '489, 498, 512, 521' },
          { bm: '512, 521, 498, 489', en: '512, 521, 498, 489' },
          { bm: '521, 498, 512, 489', en: '521, 498, 512, 489' },
        ],
        correctIndex: 0,
        explanation: {
          bm: 'Tertib menurun bermula daripada nombor terbesar hingga terkecil: 521, 512, 498, 489.',
          en: 'Descending order starts from the largest number to the smallest: 521, 512, 498, 489.',
        },
        steps: [
          { bm: 'Bandingkan nombor 500-an: 521 > 512.', en: 'Compare the 500s: 521 > 512.' },
          { bm: 'Bandingkan nombor 400-an: 498 > 489.', en: 'Compare the 400s: 498 > 489.' },
        ],
      },
      {
        id: 'y2-c1-q5',
        tpLevel: 5,
        prompt: {
          bm: 'Bentuk nombor tiga digit yang paling kecil menggunakan semua digit 0, 7, dan 3.',
          en: 'Form the smallest three-digit number using all the digits 0, 7, and 3.',
        },
        options: [
          { bm: '037', en: '037' },
          { bm: '307', en: '307' },
          { bm: '370', en: '370' },
          { bm: '703', en: '703' },
        ],
        correctIndex: 1,
        explanation: {
          bm: '037 ialah nombor dua digit (37). Maka tempat ratus diisi dengan 3, puluh dengan 0, dan sa dengan 7 untuk mendapat 307.',
          en: '037 is only a two-digit number (37). So put 3 in hundreds, 0 in tens, and 7 in ones to get 307.',
        },
        steps: [
          { bm: 'Pilih digit bukan sifar terkecil untuk tempat ratus: 3.', en: 'Pick the smallest non-zero digit for hundreds: 3.' },
          { bm: 'Letakkan 0 di puluh dan 7 di sa: 307.', en: 'Place 0 in tens and 7 in ones: 307.' },
        ],
      },
    ],
  },

  // 2. Add, Sub, Mul & Div
  {
    id: 'y2-c2',
    year: 2,
    strandId: 'numbers',
    kssrArea: 'numbers-ops',
    labId: 'place-value',
    dskpCode: '2.1 – 2.5',
    title: {
      bm: 'Tambah, Tolak, Darab dan Bahagi',
      en: 'Addition, Subtraction, Multiplication & Division',
    },
    subtitle: {
      bm: 'Operasi asas dalam lingkungan 1000, sifir darab 0 hingga 10, dan bahagi berbaki.',
      en: 'Basic operations within 1000, multiplication tables 0 to 10, and division with remainders.',
    },
    learningObjectives: [
      {
        bm: 'Menambah dan menolak nombor dalam lingkungan 1000 dengan mengumpul semula.',
        en: 'Add and subtract numbers within 1000 with regrouping.',
      },
      {
        bm: 'Menguasai fakta asas darab bagi sifir 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, dan 10.',
        en: 'Master basic multiplication facts for tables 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, and 10.',
      },
      {
        bm: 'Membahagi nombor dengan 1 digit dan 10 tanpa baki serta berbaki.',
        en: 'Divide numbers by 1-digit numbers and 10 without and with remainders.',
      },
    ],
    estimatedMinutes: 35,
    notes: [
      {
        id: 'y2-c2-n1',
        heading: {
          bm: 'Tambah dan Tolak dalam Lingkungan 1000',
          en: 'Addition and Subtraction Within 1000',
        },
        body: {
          bm: 'Susun digit mengikut tempat sa, puluh, dan ratus. Kira daripada lajur sa ke kiri. Dalam penambahan, 10 sa dikumpul menjadi 1 puluh dan 10 puluh menjadi 1 ratus.',
          en: 'Align digits by ones, tens, and hundreds. Calculate from the ones column to the left. In addition, 10 ones regroup into 1 ten and 10 tens into 1 hundred.',
        },
        formula: '468 + 257 = 725',
        lazim: {
          operator: '+',
          top: '468',
          bottom: '257',
          result: '725',
          carry: '11 ',
          caption: {
            bm: 'Tambah tiga digit: 8 + 7 = 15 (bawa 1), 1 + 6 + 5 = 12 (bawa 1)',
            en: 'Three-digit addition: 8 + 7 = 15 (carry 1), 1 + 6 + 5 = 12 (carry 1)',
          },
        },
      },
      {
        id: 'y2-c2-n2',
        heading: {
          bm: 'Penolakan dengan Mengumpul Semula',
          en: 'Subtraction with Regrouping',
        },
        body: {
          bm: 'Jika digit di atas lebih kecil daripada digit di bawah, pinjam 1 daripada nilai tempat di sebelah kirinya. Contohnya, untuk 634 - 278, pinjam di sa dan di puluh.',
          en: 'If the top digit is smaller than the bottom digit, borrow 1 from the place value immediately to its left. For example, in 634 - 278, regroup at both ones and tens.',
        },
        formula: '634 - 278 = 356',
        lazim: {
          operator: '-',
          top: '634',
          bottom: '278',
          result: '356',
          caption: {
            bm: 'Bentuk lazim tolak: 634 - 278 = 356',
            en: 'Vertical subtraction: 634 - 278 = 356',
          },
        },
      },
      {
        id: 'y2-c2-n3',
        heading: {
          bm: 'Konsep Darab dan Sifir Asas',
          en: 'Multiplication Concept and Basic Tables',
        },
        body: {
          bm: 'Darab ialah tambah berulang bagi kumpulan yang sama saiz: bilangan kumpulan × bilangan objek dalam setiap kumpulan. Sebarang nombor didarab dengan 0 menghasilkan 0, manakala didarab dengan 1 mengekalkan nombor itu.',
          en: 'Multiplication is repeated addition of equal groups: number of groups × items in each group. Any number multiplied by 0 equals 0, while multiplying by 1 keeps the number unchanged.',
        },
        formula: '4 × 6 = 24,  7 × 0 = 0,  8 × 1 = 8',
        keyPoints: [
          {
            bm: 'Tertib pendaraban boleh diterbalikkan: 4 × 6 = 6 × 4 = 24.',
            en: 'Multiplication order can be swapped: 4 × 6 = 6 × 4 = 24.',
          },
        ],
      },
      {
        id: 'y2-c2-n4',
        heading: {
          bm: 'Bahagi Tanpa Baki dan Bahagi Berbaki',
          en: 'Division Without and With Remainder',
        },
        body: {
          bm: 'Bahagi ialah pengongsian sama rata atau pengumpulan sama banyak. Bahagi ialah songsangan bagi darab. Jika tidak dapat diagih sama rata sepenuhnya, lebihannya disebut baki (dan baki mestilah lebih kecil daripada pembahagi).',
          en: 'Division means equal sharing or equal grouping, and it is the inverse of multiplication. Any leftover amount that cannot form a full group is called the remainder (always smaller than the divisor).',
        },
        formula: '28 ÷ 4 = 7,  38 = (7 × 5) + 3',
        lazim: {
          operator: '÷',
          top: '28',
          bottom: '4',
          result: '7',
          caption: {
            bm: 'Bahagi bentuk lazim: 28 ÷ 4 = 7',
            en: 'Long division layout: 28 ÷ 4 = 7',
          },
        },
      },
    ],
    workedExamples: [
      {
        id: 'y2-c2-ex1',
        title: {
          bm: 'Tambah Nombor Tiga Digit',
          en: 'Adding Three-Digit Numbers',
        },
        problem: {
          bm: 'Hitung 376 + 285.',
          en: 'Calculate 376 + 285.',
        },
        problemMath: '376 + 285 = ?',
        tpLevel: 3,
        steps: [
          {
            title: { bm: 'Tambah sa', en: 'Add ones' },
            math: '6 + 5 = 11',
            explanation: {
              bm: 'Tulis 1 di sa dan bawa 1 puluh ke lajur puluh.',
              en: 'Write 1 in ones and carry 1 ten to the tens column.',
            },
          },
          {
            title: { bm: 'Tambah puluh', en: 'Add tens' },
            math: '1 + 7 + 8 = 16',
            explanation: {
              bm: 'Tulis 6 di puluh dan bawa 1 ratus ke lajur ratus.',
              en: 'Write 6 in tens and carry 1 hundred to the hundreds column.',
            },
          },
          {
            title: { bm: 'Tambah ratus', en: 'Add hundreds' },
            math: '1 + 3 + 2 = 6',
            explanation: {
              bm: 'Jumlah ratus ialah 6, maka jawapannya 661.',
              en: 'The hundreds sum to 6, giving 661.',
            },
          },
        ],
        finalAnswer: { bm: '661', en: '661' },
        finalMath: '661',
      },
      {
        id: 'y2-c2-ex2',
        title: {
          bm: 'Tolak Melibatkan Sifar di Tengah',
          en: 'Subtraction Across Zero',
        },
        problem: {
          bm: 'Cari nilai 503 - 147.',
          en: 'Find the value of 503 - 147.',
        },
        problemMath: '503 - 147 = ?',
        tpLevel: 4,
        steps: [
          {
            title: { bm: 'Pinjam daripada ratusan melalui puluhan', en: 'Regroup from hundreds through tens' },
            math: '503 = 400 + 90 + 13',
            explanation: {
              bm: 'Pinjam 1 ratus daripada 5 ratus menjadi 4 ratus 10 puluh, kemudian pinjam 1 puluh menjadi 9 puluh 13 sa.',
              en: 'Borrow 1 hundred from 5 hundreds to make 4 hundreds 10 tens, then borrow 1 ten to make 9 tens 13 ones.',
            },
          },
          {
            title: { bm: 'Tolak setiap lajur', en: 'Subtract each column' },
            math: '13 - 7 = 6,  9 - 4 = 5,  4 - 1 = 3',
            explanation: {
              bm: 'Susun hasil tolakan mengikut tempat nilai untuk mendapat 356.',
              en: 'Combine the column results to get 356.',
            },
          },
        ],
        finalAnswer: { bm: '356', en: '356' },
        finalMath: '356',
      },
      {
        id: 'y2-c2-ex3',
        title: {
          bm: 'Masalah Bahagi Berbaki',
          en: 'Division with Remainder Problem',
        },
        problem: {
          bm: '38 biji gula-gula dibahagikan sama rata kepada 5 orang kanak-kanak. Berapakah biji gula-gula yang diterima setiap orang dan berapakah bakinya?',
          en: '38 sweets are shared equally among 5 children. How many sweets does each child get and how many are left over?',
        },
        problemMath: '38 ÷ 5 = ?',
        tpLevel: 5,
        steps: [
          {
            title: { bm: 'Cari gandaan 5 paling hampir kurang daripada 38', en: 'Find the closest multiple of 5 below 38' },
            math: '7 × 5 = 35',
            explanation: {
              bm: 'Setiap kanak-kanak mendapat 7 biji gula-gula, menggunakan 35 biji.',
              en: 'Each child receives 7 sweets, using 35 sweets.',
            },
          },
          {
            title: { bm: 'Kira baki yang tinggal', en: 'Calculate the remainder' },
            math: '38 - 35 = 3',
            explanation: {
              bm: 'Terdapat baki 3 biji gula-gula yang tidak mencukupi untuk diagih sama rata lagi.',
              en: 'There are 3 sweets remaining, which is not enough for another equal round.',
            },
          },
        ],
        finalAnswer: {
          bm: '7 biji setiap seorang, baki 3 biji',
          en: '7 sweets each, remainder 3',
        },
        finalMath: '38 = (7 × 5) + 3',
      },
    ],
    tips: [
      {
        id: 'y2-c2-t1',
        kind: 'tip',
        title: { bm: 'Peraturan Darab dengan 0 dan 1', en: 'Rules for Multiplying by 0 and 1' },
        content: {
          bm: 'Sebarang nombor × 0 = 0. Sebarang nombor × 1 = nombor itu sendiri.',
          en: 'Any number × 0 = 0. Any number × 1 = that same number.',
        },
        example: '9 × 0 = 0,  9 × 1 = 9',
      },
      {
        id: 'y2-c2-t2',
        kind: 'mistake',
        title: { bm: 'Terlupa Mengurangkan Sifar yang Dipinjamkan', en: 'Forgetting to Reduce Borrowed Tens Across Zero' },
        content: {
          bm: 'Dalam 503 - 147, selepas puluh menjadi 10 dan dipinjam 1 kepada sa, tempat puluh tinggal 9 (bukan 10).',
          en: 'In 503 - 147, after tens becomes 10 and lends 1 to ones, the tens place becomes 9 (not 10).',
        },
        example: '503 - 147 = 356',
      },
      {
        id: 'y2-c2-t3',
        kind: 'kbat',
        title: { bm: 'Semak Jawapan Bahagi dengan Darab', en: 'Check Division Using Multiplication' },
        content: {
          bm: 'Untuk menyemak 47 ÷ 6 = 7 baki 5, kira (7 × 6) + 5 = 42 + 5 = 47.',
          en: 'To check 47 ÷ 6 = 7 remainder 5, calculate (7 × 6) + 5 = 42 + 5 = 47.',
        },
        example: '(7 × 6) + 5 = 47',
      },
    ],
    flashcards: [
      {
        id: 'y2-c2-fc1',
        front: { bm: 'Apakah hasil darab 6 × 7?', en: 'What is 6 × 7?' },
        frontMath: '6 × 7 = ?',
        back: { bm: '42', en: '42' },
        backMath: '42',
        hint: { bm: '6 × 6 = 36, tambah 6 lagi.', en: '6 × 6 = 36, plus 6 more.' },
      },
      {
        id: 'y2-c2-fc2',
        front: { bm: 'Apakah hasil darab 9 × 8?', en: 'What is 9 × 8?' },
        frontMath: '9 × 8 = ?',
        back: { bm: '72', en: '72' },
        backMath: '72',
        hint: { bm: '10 × 8 = 80, tolak 8.', en: '10 × 8 = 80, minus 8.' },
      },
      {
        id: 'y2-c2-fc3',
        front: { bm: 'Kira 56 ÷ 8.', en: 'Calculate 56 ÷ 8.' },
        frontMath: '56 ÷ 8 = ?',
        back: { bm: '7', en: '7' },
        backMath: '7',
        hint: { bm: '8 × 7 = 56.', en: '8 × 7 = 56.' },
      },
      {
        id: 'y2-c2-fc4',
        front: { bm: 'Apakah nilai 8 × 0?', en: 'What is 8 × 0?' },
        frontMath: '8 × 0 = ?',
        back: { bm: '0', en: '0' },
        backMath: '0',
        hint: { bm: '8 kumpulan kosong tetap kosong.', en: '8 groups of nothing is still zero.' },
      },
    ],
    quiz: [
      {
        id: 'y2-c2-q1',
        tpLevel: 2,
        prompt: { bm: 'Hitung 467 + 258.', en: 'Calculate 467 + 258.' },
        promptMath: '467 + 258 = ?',
        options: [
          { bm: '715', en: '715' },
          { bm: '725', en: '725' },
          { bm: '625', en: '625' },
          { bm: '724', en: '724' },
        ],
        correctIndex: 1,
        explanation: {
          bm: '7 + 8 = 15 (bawa 1). 1 + 6 + 5 = 12 (bawa 1). 1 + 4 + 2 = 7. Jawapannya 725.',
          en: '7 + 8 = 15 (carry 1). 1 + 6 + 5 = 12 (carry 1). 1 + 4 + 2 = 7. Answer: 725.',
        },
        steps: [
          { bm: 'Sa: 7 + 8 = 15; Puluh: 1 + 6 + 5 = 12.', en: 'Ones: 7 + 8 = 15; Tens: 1 + 6 + 5 = 12.' },
          { bm: 'Ratus: 1 + 4 + 2 = 7. Jumlah = 725.', en: 'Hundreds: 1 + 4 + 2 = 7. Total = 725.' },
        ],
      },
      {
        id: 'y2-c2-q2',
        tpLevel: 3,
        prompt: { bm: 'Cari nilai 702 - 346.', en: 'Find the value of 702 - 346.' },
        promptMath: '702 - 346 = ?',
        options: [
          { bm: '356', en: '356' },
          { bm: '366', en: '366' },
          { bm: '456', en: '456' },
          { bm: '444', en: '444' },
        ],
        correctIndex: 0,
        explanation: {
          bm: '702 menjadi 6 ratus, 9 puluh, 12 sa. 12 - 6 = 6, 9 - 4 = 5, 6 - 3 = 3, maka 356.',
          en: '702 becomes 6 hundreds, 9 tens, 12 ones. 12 - 6 = 6, 9 - 4 = 5, 6 - 3 = 3, giving 356.',
        },
        steps: [
          { bm: 'Kumpul semula 702 kepada 6 ratus 9 puluh 12 sa.', en: 'Regroup 702 into 6 hundreds 9 tens 12 ones.' },
          { bm: 'Tolak setiap lajur: 356.', en: 'Subtract each column: 356.' },
        ],
      },
      {
        id: 'y2-c2-q3',
        tpLevel: 3,
        prompt: { bm: 'Apakah hasil darab 9 × 6?', en: 'What is 9 × 6?' },
        promptMath: '9 × 6 = ?',
        options: [
          { bm: '45', en: '45' },
          { bm: '48', en: '48' },
          { bm: '54', en: '54' },
          { bm: '63', en: '63' },
        ],
        correctIndex: 2,
        explanation: {
          bm: '9 × 6 = 54.',
          en: '9 × 6 = 54.',
        },
        steps: [
          { bm: 'Gunakan sifir 6 atau sifir 9: 10 × 6 = 60.', en: 'Use the 6 or 9 times table: 10 × 6 = 60.' },
          { bm: '60 - 6 = 54.', en: '60 - 6 = 54.' },
        ],
      },
      {
        id: 'y2-c2-q4',
        tpLevel: 4,
        prompt: { bm: 'Kira 47 ÷ 6.', en: 'Calculate 47 ÷ 6.' },
        promptMath: '47 ÷ 6 = ?',
        options: [
          { bm: '7 baki 5', en: '7 remainder 5' },
          { bm: '7 baki 4', en: '7 remainder 4' },
          { bm: '8 baki 1', en: '8 remainder 1' },
          { bm: '6 baki 5', en: '6 remainder 5' },
        ],
        correctIndex: 0,
        explanation: {
          bm: '6 × 7 = 42, dan bakinya ialah 47 - 42 = 5.',
          en: '6 × 7 = 42, and the remainder is 47 - 42 = 5.',
        },
        steps: [
          { bm: 'Cari gandaan 6 paling hampir: 6 × 7 = 42.', en: 'Find the closest multiple of 6: 6 × 7 = 42.' },
          { bm: '47 - 42 = 5, jadi 7 baki 5.', en: '47 - 42 = 5, so 7 remainder 5.' },
        ],
      },
      {
        id: 'y2-c2-q5',
        tpLevel: 5,
        prompt: {
          bm: 'Seorang pembuat roti meletakkan 8 biji ban ke dalam setiap kotak. Berapakah kotak yang diperlukan untuk 64 biji ban?',
          en: 'A baker puts 8 buns into each box. How many boxes are needed for 64 buns?',
        },
        promptMath: '64 ÷ 8 = ?',
        options: [
          { bm: '6', en: '6' },
          { bm: '7', en: '7' },
          { bm: '8', en: '8' },
          { bm: '9', en: '9' },
        ],
        correctIndex: 2,
        explanation: {
          bm: '64 ÷ 8 = 8 buah kotak.',
          en: '64 ÷ 8 = 8 boxes.',
        },
        steps: [
          { bm: 'Bahagikan jumlah ban dengan 8: 64 ÷ 8.', en: 'Divide total buns by 8: 64 ÷ 8.' },
          { bm: 'Oleh sebab 8 × 8 = 64, jawapannya ialah 8 kotak.', en: 'Since 8 × 8 = 64, the answer is 8 boxes.' },
        ],
      },
    ],
  },

  // 3. Fractions & Decimals
  {
    id: 'y2-c3',
    year: 2,
    strandId: 'fractions',
    kssrArea: 'numbers-ops',
    labId: 'fractions',
    dskpCode: '3.1 – 3.5',
    title: {
      bm: 'Pecahan dan Perpuluhan',
      en: 'Fractions & Decimals',
    },
    subtitle: {
      bm: 'Pecahan wajar hingga penyebut 10, membanding pecahan, perpuluhan persepuluh (0.1–0.9), dan hubungannya.',
      en: 'Proper fractions up to denominator 10, comparing fractions, tenths decimals (0.1–0.9), and relationships.',
    },
    learningObjectives: [
      {
        bm: 'Mengenal pasti dan menulis pecahan wajar dengan penyebut sehingga 10.',
        en: 'Identify and write proper fractions with denominators up to 10.',
      },
      {
        bm: 'Membandingkan nilai dua pecahan wajar.',
        en: 'Compare the values of two proper fractions.',
      },
      {
        bm: 'Menukar pecahan persepuluh kepada perpuluhan 0.1 hingga 0.9 dan membandingkannya.',
        en: 'Convert tenths fractions to decimals 0.1 to 0.9 and compare them.',
      },
    ],
    estimatedMinutes: 25,
    notes: [
      {
        id: 'y2-c3-n1',
        heading: {
          bm: 'Pecahan Wajar dan Perbandingan Pecahan',
          en: 'Proper Fractions and Comparing Fractions',
        },
        body: {
          bm: 'Pecahan wajar mempunyai pengangka yang lebih kecil daripada penyebut. Apabila penyebut sama, pengangka lebih besar bermaksud nilai lebih besar. Apabila pengangka ialah 1, penyebut lebih kecil menghasilkan bahagian yang lebih besar.',
          en: 'A proper fraction has a numerator smaller than its denominator. When denominators match, a larger numerator means a greater fraction. When the numerator is 1, a smaller denominator produces a larger piece.',
        },
        formula: 'frac(5,8) > frac(3,8),  frac(1,3) > frac(1,6)',
      },
      {
        id: 'y2-c3-n2',
        heading: {
          bm: 'Pecahan Persepuluh kepada Perpuluhan',
          en: 'Tenths Fractions to Decimals',
        },
        body: {
          bm: 'Apabila satu keseluruhan dibahagikan kepada 10 bahagian sama besar, setiap bahagian bernilai satu persepuluh atau sifar perpuluhan satu (0.1). Titik di tengah disebut titik perpuluhan.',
          en: 'When a whole is divided into 10 equal parts, each part equals one tenth or zero point one (0.1). The dot is called the decimal point.',
        },
        formula: 'frac(1,10) = 0.1,  frac(9,10) = 0.9',
        table: {
          headers: [
            { bm: 'Pecahan Persepuluh', en: 'Tenths Fraction' },
            { bm: 'Perpuluhan', en: 'Decimal' },
          ],
          rows: [
            ['frac(1,10)', '0.1'],
            ['frac(3,10)', '0.3'],
            ['frac(5,10)', '0.5'],
            ['frac(7,10)', '0.7'],
            ['frac(9,10)', '0.9'],
          ],
        },
      },
      {
        id: 'y2-c3-n3',
        heading: {
          bm: 'Membanding Pecahan dan Perpuluhan',
          en: 'Comparing Fractions and Decimals',
        },
        body: {
          bm: 'Untuk membandingkan pecahan persepuluh dengan perpuluhan, tukar kedua-duanya kepada bentuk yang sama. Ingat juga bahawa lima persepuluh (0.5) sama nilai dengan satu perdua.',
          en: 'To compare a tenths fraction with a decimal, convert both into the same form. Also remember that five tenths (0.5) is equal to one half.',
        },
        formula: '0.8 > 0.6,  frac(5,10) = 0.5 = frac(1,2)',
      },
    ],
    workedExamples: [
      {
        id: 'y2-c3-ex1',
        title: {
          bm: 'Membanding Dua Pecahan Unit',
          en: 'Comparing Two Unit Fractions',
        },
        problem: {
          bm: 'Antara frac(1,4) dan frac(1,8), pecahan manakah yang lebih besar?',
          en: 'Between frac(1,4) and frac(1,8), which fraction is larger?',
        },
        problemMath: 'frac(1,4)  vs  frac(1,8)',
        tpLevel: 3,
        steps: [
          {
            title: { bm: 'Bandingkan saiz setiap potongan', en: 'Compare the size of each piece' },
            explanation: {
              bm: 'Satu kek dipotong kepada 4 bahagian menghasilkan potongan yang lebih besar daripada kek sama yang dipotong kepada 8 bahagian.',
              en: 'Cutting a cake into 4 equal pieces gives bigger slices than cutting the same cake into 8 equal pieces.',
            },
          },
        ],
        finalAnswer: { bm: 'Satu perempat lebih besar', en: 'One quarter is larger' },
        finalMath: 'frac(1,4) > frac(1,8)',
      },
      {
        id: 'y2-c3-ex2',
        title: {
          bm: 'Menukar Pecahan kepada Perpuluhan dan Membanding',
          en: 'Converting a Fraction to a Decimal and Comparing',
        },
        problem: {
          bm: 'Tukarkan frac(7,10) kepada perpuluhan dan bandingkan dengan 0.5.',
          en: 'Convert frac(7,10) to a decimal and compare it with 0.5.',
        },
        problemMath: 'frac(7,10)  vs  0.5',
        tpLevel: 4,
        steps: [
          {
            title: { bm: 'Tukar frac(7,10) kepada perpuluhan', en: 'Convert frac(7,10) to a decimal' },
            math: 'frac(7,10) = 0.7',
            explanation: {
              bm: 'Tujuh persepuluh ditulis sebagai sifar perpuluhan tujuh (0.7).',
              en: 'Seven tenths is written as zero point seven (0.7).',
            },
          },
          {
            title: { bm: 'Bandingkan 0.7 dengan 0.5', en: 'Compare 0.7 with 0.5' },
            math: '0.7 > 0.5',
            explanation: {
              bm: '7 persepuluh lebih banyak daripada 5 persepuluh.',
              en: '7 tenths is greater than 5 tenths.',
            },
          },
        ],
        finalAnswer: { bm: '0.7 lebih besar daripada 0.5', en: '0.7 is greater than 0.5' },
        finalMath: '0.7 > 0.5',
      },
    ],
    tips: [
      {
        id: 'y2-c3-t1',
        kind: 'tip',
        title: { bm: 'Penukaran Pantas Persepuluh', en: 'Quick Tenths Conversion' },
        content: {
          bm: 'Sebarang pecahan dengan penyebut 10 dan pengangka 1 hingga 9 terus menjadi 0.(pengangka).',
          en: 'Any fraction with denominator 10 and numerator 1 to 9 converts directly to 0.(numerator).',
        },
        example: 'frac(4,10) = 0.4',
      },
      {
        id: 'y2-c3-t2',
        kind: 'mistake',
        title: { bm: 'Menyangka Penyebut Lebih Besar Bermaksud Pecahan Lebih Besar', en: 'Thinking a Larger Denominator Means a Larger Fraction' },
        content: {
          bm: 'Bagi pengangka 1, penyebut yang lebih besar bermaksud objek dipotong kepada lebih banyak bahagian kecil, jadi nilainya lebih kecil.',
          en: 'When the numerator is 1, a larger denominator means the whole is cut into more smaller pieces, so its value is smaller.',
        },
        example: 'frac(1,8) < frac(1,4)',
      },
      {
        id: 'y2-c3-t3',
        kind: 'kbat',
        title: { bm: 'Titik Tengah 0.5 dan Setengah', en: 'Halfway Point 0.5 and One Half' },
        content: {
          bm: '5 daripada 10 bahagian sama dengan separuh penuh, maka 0.5 dan satu perdua berada pada kedudukan yang sama pada garis nombor.',
          en: '5 out of 10 parts is exactly halfway, so 0.5 and one half sit at the exact same spot on a number line.',
        },
        example: '0.5 = frac(5,10) = frac(1,2)',
      },
    ],
    flashcards: [
      {
        id: 'y2-c3-fc1',
        front: { bm: 'Tukarkan tiga persepuluh kepada perpuluhan.', en: 'Convert three tenths to a decimal.' },
        frontMath: 'frac(3,10) = ?',
        back: { bm: '0.3', en: '0.3' },
        backMath: '0.3',
        hint: { bm: 'Sifar perpuluhan tiga.', en: 'Zero point three.' },
      },
      {
        id: 'y2-c3-fc2',
        front: { bm: 'Tukarkan 0.8 kepada pecahan.', en: 'Convert 0.8 to a fraction.' },
        frontMath: '0.8 = ?',
        back: { bm: 'Lapan persepuluh', en: 'Eight tenths' },
        backMath: 'frac(8,10)',
        hint: { bm: '8 bahagian daripada 10.', en: '8 parts out of 10.' },
      },
      {
        id: 'y2-c3-fc3',
        front: { bm: 'Antara frac(1,3) dan frac(1,5), manakah lebih besar?', en: 'Which is greater: frac(1,3) or frac(1,5)?' },
        back: { bm: 'Satu pertiga', en: 'One third' },
        backMath: 'frac(1,3)',
        hint: { bm: 'Potongan 3 bahagian lebih besar daripada 5 bahagian.', en: 'Splitting into 3 parts gives bigger pieces than 5 parts.' },
      },
      {
        id: 'y2-c3-fc4',
        front: { bm: 'Apakah pecahan mudah yang sama nilai dengan 0.5?', en: 'Which simple fraction equals 0.5?' },
        frontMath: '0.5 = ?',
        back: { bm: 'Satu perdua (atau lima persepuluh)', en: 'One half (or five tenths)' },
        backMath: 'frac(1,2)',
        hint: { bm: 'Separuh daripada keseluruhan.', en: 'Half of a whole.' },
      },
    ],
    quiz: [
      {
        id: 'y2-c3-q1',
        tpLevel: 2,
        prompt: {
          bm: 'Tulis tiga persepuluh dalam nombor perpuluhan.',
          en: 'Write three over ten as a decimal.',
        },
        promptMath: 'frac(3,10) = ?',
        options: [
          { bm: '0.03', en: '0.03' },
          { bm: '0.3', en: '0.3' },
          { bm: '3.0', en: '3.0' },
          { bm: '1.3', en: '1.3' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Tiga persepuluh bersamaan 0.3.',
          en: 'Three over ten equals 0.3.',
        },
        steps: [
          { bm: 'Penyebut ialah 10, jadi angka 3 berada di tempat persepuluh selepas titik perpuluhan.', en: 'The denominator is 10, so digit 3 sits in the tenths place right after the decimal point.' },
        ],
      },
      {
        id: 'y2-c3-q2',
        tpLevel: 3,
        prompt: {
          bm: 'Pecahan manakah lebih kecil antara frac(1,5) dan frac(1,9)?',
          en: 'Which fraction is smaller: frac(1,5) or frac(1,9)?',
        },
        options: [
          { bm: 'Satu perlima', en: 'One fifth' },
          { bm: 'Satu persembilan', en: 'One ninth' },
          { bm: 'Kedua-duanya sama', en: 'Both are equal' },
          { bm: 'Tidak dapat dibandingkan', en: 'Cannot be compared' },
        ],
        optionMaths: ['frac(1,5)', 'frac(1,9)', undefined, undefined],
        correctIndex: 1,
        explanation: {
          bm: 'Satu daripada 9 bahagian lebih kecil daripada satu daripada 5 bahagian.',
          en: 'One out of 9 parts is smaller than one out of 5 parts.',
        },
        steps: [
          { bm: 'Bandingkan penyebut bagi pengangka 1: 9 > 5.', en: 'Compare denominators when numerator is 1: 9 > 5.' },
          { bm: 'Maka satu persembilan lebih kecil.', en: 'Therefore one ninth is smaller.' },
        ],
      },
      {
        id: 'y2-c3-q3',
        tpLevel: 3,
        prompt: {
          bm: 'Sebuah petak dibahagi kepada 10 bahagian sama besar dan 7 bahagian dilorekkan. Apakah perpuluhan bahagian berlorek?',
          en: 'A grid is divided into 10 equal parts and 7 parts are shaded. What decimal represents the shaded parts?',
        },
        options: [
          { bm: '0.07', en: '0.07' },
          { bm: '0.7', en: '0.7' },
          { bm: '7.0', en: '7.0' },
          { bm: '0.3', en: '0.3' },
        ],
        correctIndex: 1,
        explanation: {
          bm: '7 daripada 10 bahagian ialah frac(7,10) = 0.7.',
          en: '7 out of 10 parts is frac(7,10) = 0.7.',
        },
        steps: [
          { bm: 'Tulis pecahan: frac(7,10).', en: 'Write the fraction: frac(7,10).' },
          { bm: 'Tukarkan kepada perpuluhan: 0.7.', en: 'Convert to decimal: 0.7.' },
        ],
      },
      {
        id: 'y2-c3-q4',
        tpLevel: 4,
        prompt: {
          bm: 'Pernyataan manakah yang BENAR?',
          en: 'Which statement is TRUE?',
        },
        options: [
          { bm: '0.4 > 0.6', en: '0.4 > 0.6' },
          { bm: 'frac(3,8) > frac(5,8)', en: 'frac(3,8) > frac(5,8)' },
          { bm: '0.8 > frac(6,10)', en: '0.8 > frac(6,10)' },
          { bm: 'frac(1,6) > frac(1,3)', en: 'frac(1,6) > frac(1,3)' },
        ],
        correctIndex: 2,
        explanation: {
          bm: 'frac(6,10) = 0.6, dan 0.8 lebih besar daripada 0.6.',
          en: 'frac(6,10) = 0.6, and 0.8 is greater than 0.6.',
        },
        steps: [
          { bm: 'Tukar frac(6,10) kepada 0.6.', en: 'Convert frac(6,10) to 0.6.' },
          { bm: '0.8 > 0.6 adalah benar.', en: '0.8 > 0.6 is true.' },
        ],
      },
      {
        id: 'y2-c3-q5',
        tpLevel: 5,
        prompt: {
          bm: 'frac(5,10) sama nilai dengan 0.5 dan juga sama nilai dengan:',
          en: 'frac(5,10) is equal to 0.5 and also equal to:',
        },
        options: [
          { bm: 'Satu perlima', en: 'One fifth' },
          { bm: 'Satu perdua', en: 'One half' },
          { bm: 'Dua perlima', en: 'Two fifths' },
          { bm: 'Satu persepuluh', en: 'One tenth' },
        ],
        optionMaths: ['frac(1,5)', 'frac(1,2)', 'frac(2,5)', 'frac(1,10)'],
        correctIndex: 1,
        explanation: {
          bm: '5 ialah separuh daripada 10, jadi frac(5,10) = frac(1,2) = 0.5.',
          en: '5 is half of 10, so frac(5,10) = frac(1,2) = 0.5.',
        },
        steps: [
          { bm: 'Separuh daripada 10 bahagian ialah 5 bahagian.', en: 'Half of 10 parts is 5 parts.' },
          { bm: 'Maka 0.5 sama nilai dengan frac(1,2).', en: 'Therefore 0.5 equals frac(1,2).' },
        ],
      },
    ],
  },

  // 4. Money <= RM100
  {
    id: 'y2-c4',
    year: 2,
    strandId: 'money',
    kssrArea: 'numbers-ops',
    labId: 'ringgit',
    dskpCode: '4.1 – 4.7',
    title: {
      bm: 'Wang Hingga RM100',
      en: 'Money up to RM100',
    },
    subtitle: {
      bm: 'Wang kertas hingga RM100, operasi tambah, tolak, darab, bahagi wang, serta simpanan dan perbelanjaan.',
      en: 'Banknotes up to RM100, adding, subtracting, multiplying, and dividing money, plus saving and spending.',
    },
    learningObjectives: [
      {
        bm: 'Mengenal pasti wang kertas RM20, RM50, dan RM100 serta menyatakan gabungan nilai wang.',
        en: 'Identify RM20, RM50, and RM100 banknotes and state equivalent combinations.',
      },
      {
        bm: 'Menambah dan menolak nilai wang hingga RM100 termasuk dalam bentuk RM dan sen.',
        en: 'Add and subtract money values up to RM100 including RM and sen notation.',
      },
      {
        bm: 'Mendarab dan membahagi nilai wang dengan nombor satu digit dan 10 dalam lingkungan RM100.',
        en: 'Multiply and divide money values by 1-digit numbers and 10 within RM100.',
      },
      {
        bm: 'Mengurus wang secara berhemat dengan membezakan keperluan, kehendak, dan simpanan.',
        en: 'Manage money wisely by distinguishing needs, wants, and savings.',
      },
    ],
    estimatedMinutes: 30,
    notes: [
      {
        id: 'y2-c4-n1',
        heading: {
          bm: 'Wang Kertas Hingga RM100 dan Tatatanda Perpuluhan',
          en: 'Banknotes up to RM100 and Decimal Notation',
        },
        body: {
          bm: 'Selain RM1, RM5, dan RM10, wang kertas Malaysia sehingga RM100 merangkumi RM20, RM50, dan RM100. Nilai gabungan ringgit dan sen ditulis menggunakan titik, seperti RM12.50 (12 ringgit dan 50 sen).',
          en: 'Beyond RM1, RM5, and RM10, Malaysian banknotes up to RM100 include RM20, RM50, and RM100. Combined ringgit and sen values are written with a dot, such as RM12.50 (12 ringgit and 50 sen).',
        },
        table: {
          headers: [
            { bm: 'Wang Kertas', en: 'Banknote' },
            { bm: 'Gabungan Setara', en: 'Equivalent Combination' },
          ],
          rows: [
            ['RM20', 'RM10 + RM10'],
            ['RM50', 'RM20 + RM20 + RM10'],
            ['RM100', 'RM50 + RM50'],
          ],
        },
      },
      {
        id: 'y2-c4-n2',
        heading: {
          bm: 'Tambah dan Tolak Wang Hingga RM100',
          en: 'Adding and Subtracting Money up to RM100',
        },
        body: {
          bm: 'Susun titik perpuluhan dalam satu garis lurus apabila menambah atau menolak RM dan sen. Gunakan dua tempat perpuluhan bagi sen (misalnya 5 sen ditulis .05).',
          en: 'Align the decimal points in a straight vertical column when adding or subtracting RM and sen. Always use two decimal places for sen (e.g., 5 sen is written as .05).',
        },
        formula: 'RM36.45 + RM28.35 = RM64.80',
        lazim: {
          operator: '+',
          top: '36.45',
          bottom: '28.35',
          result: '64.80',
          carry: '1  1 ',
          caption: {
            bm: 'Bentuk lazim tambah wang: titik perpuluhan selari',
            en: 'Vertical money addition: decimal points aligned',
          },
        },
      },
      {
        id: 'y2-c4-n3',
        heading: {
          bm: 'Darab, Bahagi Wang dan Celik Kewangan',
          en: 'Multiplying, Dividing Money and Financial Literacy',
        },
        body: {
          bm: 'Darab wang mencari jumlah harga beberapa barang yang sama, manakala bahagi wang mencari harga seunit barang atau agihan sama rata. Catat simpanan dan perbelanjaan supaya keperluan didahulukan berbanding kehendak.',
          en: 'Multiplying money finds the total cost of identical items, while dividing finds the price of one item or equal shares. Track savings and spending so needs come before wants.',
        },
        formula: '4 × RM12 = RM48,  RM60 ÷ 6 = RM10',
      },
    ],
    workedExamples: [
      {
        id: 'y2-c4-ex1',
        title: {
          bm: 'Menambah Nilai Wang RM dan Sen',
          en: 'Adding RM and Sen Values',
        },
        problem: {
          bm: 'Kira RM24.50 + RM37.80.',
          en: 'Calculate RM24.50 + RM37.80.',
        },
        problemMath: 'RM24.50 + RM37.80 = ?',
        tpLevel: 3,
        steps: [
          {
            title: { bm: 'Tambah bahagian sen', en: 'Add the sen digits' },
            math: '50 + 80 = 130 sen = RM1.30',
            explanation: {
              bm: 'Tulis .30 di tempat sen dan bawa RM1 ke tempat ringgit.',
              en: 'Write .30 in the sen places and carry RM1 to the ringgit column.',
            },
          },
          {
            title: { bm: 'Tambah bahagian ringgit', en: 'Add the ringgit digits' },
            math: '1 + 24 + 37 = 62',
            explanation: {
              bm: 'Jumlah keseluruhan ialah RM62.30.',
              en: 'The total amount is RM62.30.',
            },
          },
        ],
        finalAnswer: { bm: 'RM62.30', en: 'RM62.30' },
        finalMath: 'RM62.30',
      },
      {
        id: 'y2-c4-ex2',
        title: {
          bm: 'Menolak Wang daripada RM80.00',
          en: 'Subtracting Money from RM80.00',
        },
        problem: {
          bm: 'Ibu ada RM80.00. Dia membeli sekampit beras berharga RM34.65. Berapakah baki wangnya?',
          en: 'Mother has RM80.00. She buys a bag of rice for RM34.65. How much change does she have?',
        },
        problemMath: 'RM80.00 - RM34.65 = ?',
        tpLevel: 4,
        steps: [
          {
            title: { bm: 'Tukar RM1 kepada 100 sen', en: 'Regroup RM1 into 100 sen' },
            math: 'RM80.00 = RM79 + 100 sen',
            explanation: {
              bm: 'Pinjam RM1 daripada RM80 menjadi RM79 dan 100 sen supaya mudah menolak 65 sen.',
              en: 'Borrow RM1 from RM80 to make RM79 and 100 sen to subtract 65 sen.',
            },
          },
          {
            title: { bm: 'Tolak sen dan ringgit', en: 'Subtract sen and ringgit' },
            math: '100 - 65 = 35 sen,  79 - 34 = 45',
            explanation: {
              bm: 'Baki ialah RM45.35.',
              en: 'The remaining change is RM45.35.',
            },
          },
        ],
        finalAnswer: { bm: 'RM45.35', en: 'RM45.35' },
        finalMath: 'RM45.35',
      },
      {
        id: 'y2-c4-ex3',
        title: {
          bm: 'Bahagi dan Darab Wang',
          en: 'Dividing and Multiplying Money',
        },
        problem: {
          bm: 'Harga 5 buah buku cerita ialah RM45. Berapakah harga bagi 3 buah buku cerita yang sama?',
          en: 'The price of 5 storybooks is RM45. What is the price of 3 of the same storybooks?',
        },
        tpLevel: 5,
        steps: [
          {
            title: { bm: 'Cari harga 1 buah buku', en: 'Find the price of 1 book' },
            math: 'RM45 ÷ 5 = RM9',
            explanation: {
              bm: 'Bahagi jumlah harga dengan 5 untuk mendapat harga sebuah buku.',
              en: 'Divide the total price by 5 to get the price of one book.',
            },
          },
          {
            title: { bm: 'Darab dengan 3 buah buku', en: 'Multiply by 3 books' },
            math: '3 × RM9 = RM27',
            explanation: {
              bm: 'Harga 3 buah buku cerita ialah RM27.',
              en: 'The price of 3 storybooks is RM27.',
            },
          },
        ],
        finalAnswer: { bm: 'RM27', en: 'RM27' },
        finalMath: 'RM27',
      },
    ],
    tips: [
      {
        id: 'y2-c4-t1',
        kind: 'tip',
        title: { bm: 'Sentiasa Selaraskan Titik Perpuluhan', en: 'Always Align the Decimal Point' },
        content: {
          bm: 'Tulis RM80 sebagai RM80.00 sebelum menolak atau menambah dengan nilai yang mempunyai sen.',
          en: 'Write RM80 as RM80.00 before subtracting or adding with values that contain sen.',
        },
        example: 'RM80.00 - RM34.65 = RM45.35',
      },
      {
        id: 'y2-c4-t2',
        kind: 'mistake',
        title: { bm: 'Menulis 5 sen sebagai .50', en: 'Writing 5 sen as .50' },
        content: {
          bm: 'RM5 dan 5 sen ditulis sebagai RM5.05, bukan RM5.50. Nilai .50 ialah 50 sen.',
          en: 'RM5 and 5 sen is written as RM5.05, not RM5.50. The value .50 means 50 sen.',
        },
        example: 'RM5 + 5 sen = RM5.05',
      },
      {
        id: 'y2-c4-t3',
        kind: 'kbat',
        title: { bm: 'Utamakan Keperluan Sebelum Kehendak', en: 'Prioritise Needs Before Wants' },
        content: {
          bm: 'Keperluan ialah barang asas seperti makanan dan alat tulis sekolah, manakala kehendak ialah mainan atau snek tambahan.',
          en: 'Needs are essentials like food and school stationery, while wants are extras like toys or treats.',
        },
      },
    ],
    flashcards: [
      {
        id: 'y2-c4-fc1',
        front: { bm: 'Berapakah keping RM10 diperlukan untuk menyamai RM50?', en: 'How many RM10 notes equal RM50?' },
        back: { bm: '5 keping', en: '5 notes' },
        backMath: '5 × RM10 = RM50',
        hint: { bm: '50 ÷ 10.', en: '50 ÷ 10.' },
      },
      {
        id: 'y2-c4-fc2',
        front: { bm: 'Kira RM100 ÷ 2.', en: 'Calculate RM100 ÷ 2.' },
        frontMath: 'RM100 ÷ 2 = ?',
        back: { bm: 'RM50', en: 'RM50' },
        backMath: 'RM50',
        hint: { bm: 'Separuh daripada RM100.', en: 'Half of RM100.' },
      },
      {
        id: 'y2-c4-fc3',
        front: { bm: 'Kira 6 × RM8.', en: 'Calculate 6 × RM8.' },
        frontMath: '6 × RM8 = ?',
        back: { bm: 'RM48', en: 'RM48' },
        backMath: 'RM48',
        hint: { bm: 'Sifir 6 dan 8.', en: '6 times 8.' },
      },
      {
        id: 'y2-c4-fc4',
        front: { bm: 'Tulis RM15 dan 5 sen dalam angka.', en: 'Write RM15 and 5 sen in numerals.' },
        back: { bm: 'RM15.05', en: 'RM15.05' },
        backMath: 'RM15.05',
        hint: { bm: 'Letakkan sifar sebelum 5 sen.', en: 'Place a zero before 5 sen.' },
      },
    ],
    quiz: [
      {
        id: 'y2-c4-q1',
        tpLevel: 2,
        prompt: {
          bm: 'Gabungan wang kertas manakah yang bernilai RM70?',
          en: 'Which combination of banknotes equals RM70?',
        },
        options: [
          { bm: 'RM50 + RM10', en: 'RM50 + RM10' },
          { bm: 'RM50 + RM20', en: 'RM50 + RM20' },
          { bm: 'RM20 + RM20 + RM20', en: 'RM20 + RM20 + RM20' },
          { bm: 'RM100 - RM20', en: 'RM100 - RM20' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'RM50 + RM20 = RM70.',
          en: 'RM50 + RM20 = RM70.',
        },
        steps: [
          { bm: 'Jumlahkan 50 dan 20: 50 + 20 = 70.', en: 'Add 50 and 20: 50 + 20 = 70.' },
        ],
      },
      {
        id: 'y2-c4-q2',
        tpLevel: 3,
        prompt: { bm: 'Kira RM42.60 + RM19.75.', en: 'Calculate RM42.60 + RM19.75.' },
        promptMath: 'RM42.60 + RM19.75 = ?',
        options: [
          { bm: 'RM61.35', en: 'RM61.35' },
          { bm: 'RM62.35', en: 'RM62.35' },
          { bm: 'RM62.25', en: 'RM62.25' },
          { bm: 'RM52.35', en: 'RM52.35' },
        ],
        correctIndex: 1,
        explanation: {
          bm: '60 + 75 = 135 sen (RM1.35). RM1 + RM42 + RM19 = RM62. Jumlahnya RM62.35.',
          en: '60 + 75 = 135 sen (RM1.35). RM1 + RM42 + RM19 = RM62. Total: RM62.35.',
        },
        steps: [
          { bm: 'Sen: 60 + 75 = 135 sen = RM1.35.', en: 'Sen: 60 + 75 = 135 sen = RM1.35.' },
          { bm: 'Ringgit: 1 + 42 + 19 = 62. Jawapan: RM62.35.', en: 'Ringgit: 1 + 42 + 19 = 62. Answer: RM62.35.' },
        ],
      },
      {
        id: 'y2-c4-q3',
        tpLevel: 4,
        prompt: { bm: 'Kira RM90 - RM36.40.', en: 'Calculate RM90 - RM36.40.' },
        promptMath: 'RM90.00 - RM36.40 = ?',
        options: [
          { bm: 'RM53.60', en: 'RM53.60' },
          { bm: 'RM54.60', en: 'RM54.60' },
          { bm: 'RM53.40', en: 'RM53.40' },
          { bm: 'RM63.60', en: 'RM63.60' },
        ],
        correctIndex: 0,
        explanation: {
          bm: 'RM90.00 - RM36.40 = RM53.60. Semak: RM53.60 + RM36.40 = RM90.00.',
          en: 'RM90.00 - RM36.40 = RM53.60. Check: RM53.60 + RM36.40 = RM90.00.',
        },
        steps: [
          { bm: 'Pinjam RM1: RM89 dan 100 sen.', en: 'Regroup RM1: RM89 and 100 sen.' },
          { bm: '100 - 40 = 60 sen; 89 - 36 = 53. Baki: RM53.60.', en: '100 - 40 = 60 sen; 89 - 36 = 53. Balance: RM53.60.' },
        ],
      },
      {
        id: 'y2-c4-q4',
        tpLevel: 4,
        prompt: {
          bm: 'Harga 7 batang pen ialah RM28. Berapakah harga sebatang pen?',
          en: '7 pens cost RM28. What is the cost of 1 pen?',
        },
        promptMath: 'RM28 ÷ 7 = ?',
        options: [
          { bm: 'RM3', en: 'RM3' },
          { bm: 'RM4', en: 'RM4' },
          { bm: 'RM5', en: 'RM5' },
          { bm: 'RM6', en: 'RM6' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'RM28 ÷ 7 = RM4.',
          en: 'RM28 ÷ 7 = RM4.',
        },
        steps: [
          { bm: 'Bahagikan RM28 dengan 7.', en: 'Divide RM28 by 7.' },
          { bm: 'Oleh sebab 7 × 4 = 28, jawapannya RM4.', en: 'Since 7 × 4 = 28, the answer is RM4.' },
        ],
      },
      {
        id: 'y2-c4-q5',
        tpLevel: 5,
        prompt: {
          bm: 'Aina menyimpan RM6 setiap hari selama 8 hari. Berapakah wang lagi yang diperlukannya untuk membeli sebuah beg berharga RM65?',
          en: 'Aina saves RM6 every day for 8 days. How much more money does she need to buy a bag costing RM65?',
        },
        options: [
          { bm: 'RM15', en: 'RM15' },
          { bm: 'RM17', en: 'RM17' },
          { bm: 'RM19', en: 'RM19' },
          { bm: 'RM48', en: 'RM48' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Jumlah simpanan = 8 × RM6 = RM48. Kekurangan = RM65 - RM48 = RM17.',
          en: 'Total savings = 8 × RM6 = RM48. Amount still needed = RM65 - RM48 = RM17.',
        },
        steps: [
          { bm: 'Kira simpanan Aina: 8 × RM6 = RM48.', en: 'Calculate Aina’s savings: 8 × RM6 = RM48.' },
          { bm: 'Tolak daripada harga beg: RM65 - RM48 = RM17.', en: 'Subtract from bag price: RM65 - RM48 = RM17.' },
        ],
      },
    ],
  },

  // 5. Time: Minutes, Hour & Half/Quarter
  {
    id: 'y2-c5',
    year: 2,
    strandId: 'time',
    kssrArea: 'measurement-geometry',
    labId: 'clock',
    dskpCode: '5.1 – 5.3',
    title: {
      bm: 'Masa dan Waktu: Minit dan Jam',
      en: 'Time: Minutes & Hours',
    },
    subtitle: {
      bm: 'Senggatan 5 minit, membaca waktu hingga minit terdekat, serta perkaitan hari, jam, dan minit.',
      en: 'Five-minute graduations, telling time to the minute, and relationships between days, hours, and minutes.',
    },
    learningObjectives: [
      {
        bm: 'Mengenal senggatan minit (lima-lima dan satu-satu) pada muka jam analog.',
        en: 'Recognise minute graduations (in fives and single minutes) on an analog clock.',
      },
      {
        bm: 'Menyatakan dan menulis waktu dalam jam dan minit serta perkataan.',
        en: 'State and write time in hours and minutes, in numerals and words.',
      },
      {
        bm: 'Menyatakan perkaitan antara hari dengan jam (1 hari = 24 jam) dan jam dengan minit (1 jam = 60 minit).',
        en: 'State the relationship between days and hours (1 day = 24 hours) and hours and minutes (1 hour = 60 minutes).',
      },
    ],
    estimatedMinutes: 25,
    notes: [
      {
        id: 'y2-c5-n1',
        heading: {
          bm: 'Senggatan Lima Minit pada Muka Jam',
          en: 'Five-Minute Graduations on a Clock Face',
        },
        body: {
          bm: 'Jarak antara dua nombor berturutan pada muka jam mewakili 5 minit. Satu pusingan lengkap jarum minit dari 12 kembali ke 12 ialah 60 minit (1 jam).',
          en: 'The space between two consecutive numbers on a clock represents 5 minutes. One full turn of the minute hand from 12 back to 12 is 60 minutes (1 hour).',
        },
        formula: '1 h = 60 min',
        table: {
          headers: [
            { bm: 'Nombor Jam', en: 'Clock Number' },
            { bm: 'Senggatan Minit', en: 'Minutes' },
          ],
          rows: [
            ['1', '5'],
            ['2', '10'],
            ['3', '15'],
            ['6', '30'],
            ['9', '45'],
            ['12', '00 / 60'],
          ],
        },
      },
      {
        id: 'y2-c5-n2',
        heading: {
          bm: 'Membaca Waktu hingga Minit Terdekat',
          en: 'Telling Time to the Nearest Minute',
        },
        body: {
          bm: 'Untuk membaca waktu tepat dalam minit, bilang lima-lima sehingga nombor sebelum jarum minit, kemudian tambah senggatan kecil satu-satu. Contohnya, 2 senggatan selepas nombor 3 ialah 15 + 2 = 17 minit.',
          en: 'To read time to the exact minute, count in fives to the number just before the minute hand, then count on the small single ticks. For example, 2 ticks past 3 is 15 + 2 = 17 minutes.',
        },
        formula: '4:25,  8:40,  11:05',
      },
      {
        id: 'y2-c5-n3',
        heading: {
          bm: 'Perkaitan Hari, Jam dan Minit',
          en: 'Relationship Between Days, Hours and Minutes',
        },
        body: {
          bm: 'Dalam satu hari penuh terdapat 24 jam (jarum jam berpusing 2 pusingan lengkap). Setiap 1 jam bersamaan 60 minit; setengah jam bersamaan 30 minit; dan suku jam bersamaan 15 minit.',
          en: 'There are 24 hours in one full day (the hour hand completes 2 full turns). Each 1 hour equals 60 minutes; half an hour is 30 minutes; and a quarter hour is 15 minutes.',
        },
        formula: '24 h,  60 min',
      },
    ],
    workedExamples: [
      {
        id: 'y2-c5-ex1',
        title: {
          bm: 'Membaca Waktu Gandaan 5 Minit',
          en: 'Reading Time in 5-Minute Steps',
        },
        problem: {
          bm: 'Jarum jam melepasi nombor 6 dan jarum minit menunjuk tepat ke nombor 4. Tulis waktu dalam angka dan perkataan.',
          en: 'The hour hand is past 6 and the minute hand points directly to 4. Write the time in numerals and words.',
        },
        tpLevel: 3,
        steps: [
          {
            title: { bm: 'Tentukan jam', en: 'Determine the hour' },
            math: '6',
            explanation: {
              bm: 'Jarum jam baru melepasi 6 (belum sampai 7), jadi jamnya ialah 6.',
              en: 'The hour hand is past 6 (not yet at 7), so the hour is 6.',
            },
          },
          {
            title: { bm: 'Kira minit menggunakan sifir 5', en: 'Calculate minutes using 5s' },
            math: '4 × 5 = 20',
            explanation: {
              bm: 'Jarum minit pada nombor 4 bersamaan 20 minit.',
              en: 'The minute hand on 4 equals 20 minutes.',
            },
          },
        ],
        finalAnswer: { bm: '6:20 (pukul enam dua puluh)', en: '6:20 (six twenty)' },
        finalMath: '6:20',
      },
      {
        id: 'y2-c5-ex2',
        title: {
          bm: 'Mengira Waktu Tamat Aktiviti',
          en: 'Finding the End Time of an Activity',
        },
        problem: {
          bm: 'Sesi membaca bermula pada pukul 2:15 petang dan berlangsung selama 30 minit. Pukul berapakah sesi itu tamat?',
          en: 'A reading session starts at 2:15 p.m. and lasts for 30 minutes. What time does it end?',
        },
        problemMath: '2:15 + 30 min',
        tpLevel: 4,
        steps: [
          {
            title: { bm: 'Tambah minit', en: 'Add the minutes' },
            math: '15 + 30 = 45',
            explanation: {
              bm: 'Jam kekal 2, manakala minit bertambah daripada 15 kepada 45.',
              en: 'The hour stays 2, while minutes increase from 15 to 45.',
            },
          },
        ],
        finalAnswer: { bm: '2:45 petang', en: '2:45 p.m.' },
        finalMath: '2:45',
      },
    ],
    tips: [
      {
        id: 'y2-c5-t1',
        kind: 'tip',
        title: { bm: 'Darab Nombor Jam dengan 5 untuk Minit', en: 'Multiply the Clock Number by 5 for Minutes' },
        content: {
          bm: 'Jika jarum minit tepat pada nombor 7, darabkan 7 × 5 = 35 minit.',
          en: 'If the minute hand points right at 7, multiply 7 × 5 = 35 minutes.',
        },
        example: '7 × 5 = 35 (:35)',
      },
      {
        id: 'y2-c5-t2',
        kind: 'mistake',
        title: { bm: 'Terlupa Sifar di Hadapan Minit Satu Digit', en: 'Omitting the Leading Zero in Single-Digit Minutes' },
        content: {
          bm: 'Lima minit selepas pukul 11 ditulis sebagai 11:05, bukan 11:5.',
          en: 'Five minutes past 11 is written as 11:05, not 11:5.',
        },
        example: '11:05',
      },
      {
        id: 'y2-c5-t3',
        kind: 'kbat',
        title: { bm: 'Jarum Jam Hampir ke Nombor Seterusnya', en: 'Hour Hand Near the Next Number' },
        content: {
          bm: 'Pada pukul 3:50, jarum jam kelihatan sangat hampir dengan 4 tetapi belum melepasinya. Selagi jarum minit belum sampai ke 12, jamnya masih 3.',
          en: 'At 3:50, the hour hand looks very close to 4 but has not passed it yet. Until the minute hand reaches 12, the hour is still 3.',
        },
        example: '3:50',
      },
    ],
    flashcards: [
      {
        id: 'y2-c5-fc1',
        front: { bm: '1 jam bersamaan berapa minit?', en: '1 hour equals how many minutes?' },
        back: { bm: '60 minit', en: '60 minutes' },
        backMath: '60 min',
        hint: { bm: '12 × 5 minit.', en: '12 × 5 minutes.' },
      },
      {
        id: 'y2-c5-fc2',
        front: { bm: '1 hari bersamaan berapa jam?', en: '1 day equals how many hours?' },
        back: { bm: '24 jam', en: '24 hours' },
        backMath: '24 h',
        hint: { bm: '12 jam siang/petang + 12 jam malam/pagi.', en: 'Two 12-hour cycles.' },
      },
      {
        id: 'y2-c5-fc3',
        front: { bm: 'Jarum minit pada nombor 7 menunjukkan berapa minit?', en: 'The minute hand on 7 shows how many minutes?' },
        back: { bm: '35 minit', en: '35 minutes' },
        backMath: '7 × 5 = 35',
        hint: { bm: 'Darab 7 dengan 5.', en: 'Multiply 7 by 5.' },
      },
      {
        id: 'y2-c5-fc4',
        front: { bm: 'Jarum minit pada nombor 1 menunjukkan berapa minit?', en: 'The minute hand on 1 shows how many minutes?' },
        back: { bm: '05 minit', en: '05 minutes' },
        backMath: '1 × 5 = 5',
        hint: { bm: 'Tulis dua digit selepas tanda titik bertindih.', en: 'Write two digits after the colon.' },
      },
    ],
    quiz: [
      {
        id: 'y2-c5-q1',
        tpLevel: 2,
        prompt: { bm: 'Berapakah minit dalam 1 jam?', en: 'How many minutes are there in 1 hour?' },
        options: [
          { bm: '24', en: '24' },
          { bm: '30', en: '30' },
          { bm: '60', en: '60' },
          { bm: '100', en: '100' },
        ],
        correctIndex: 2,
        explanation: {
          bm: '1 jam bersamaan 60 minit.',
          en: '1 hour equals 60 minutes.',
        },
        steps: [
          { bm: 'Satu pusingan penuh muka jam mengandungi 60 senggatan minit.', en: 'One full turn of the clock face has 60 minute ticks.' },
        ],
      },
      {
        id: 'y2-c5-q2',
        tpLevel: 3,
        prompt: { bm: 'Berapakah jam dalam 1 hari?', en: 'How many hours are there in 1 day?' },
        options: [
          { bm: '12', en: '12' },
          { bm: '24', en: '24' },
          { bm: '48', en: '48' },
          { bm: '60', en: '60' },
        ],
        correctIndex: 1,
        explanation: {
          bm: '1 hari bersamaan 24 jam.',
          en: '1 day equals 24 hours.',
        },
        steps: [
          { bm: '12 jam a.m. + 12 jam p.m. = 24 jam.', en: '12 hours a.m. + 12 hours p.m. = 24 hours.' },
        ],
      },
      {
        id: 'y2-c5-q3',
        tpLevel: 3,
        prompt: {
          bm: 'Jarum jam berada di antara 5 dan 6, dan jarum minit menunjuk ke nombor 8. Pukul berapakah itu?',
          en: 'The hour hand is between 5 and 6, and the minute hand points to 8. What is the time?',
        },
        options: [
          { bm: '5:08', en: '5:08' },
          { bm: '5:40', en: '5:40' },
          { bm: '6:40', en: '6:40' },
          { bm: '8:25', en: '8:25' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Jam ialah 5 dan minit ialah 8 × 5 = 40, maka waktunya 5:40.',
          en: 'The hour is 5 and the minutes are 8 × 5 = 40, so the time is 5:40.',
        },
        steps: [
          { bm: 'Jarum jam antara 5 dan 6 -> jam 5.', en: 'Hour hand between 5 and 6 -> hour 5.' },
          { bm: 'Jarum minit di 8 -> 8 × 5 = 40 minit -> 5:40.', en: 'Minute hand on 8 -> 8 × 5 = 40 minutes -> 5:40.' },
        ],
      },
      {
        id: 'y2-c5-q4',
        tpLevel: 4,
        prompt: {
          bm: 'Apakah nilai minit apabila jarum minit berada 2 senggatan kecil melepasi nombor 3?',
          en: 'How many minutes is it when the minute hand is 2 small ticks past the number 3?',
        },
        options: [
          { bm: '15 minit', en: '15 minutes' },
          { bm: '17 minit', en: '17 minutes' },
          { bm: '20 minit', en: '20 minutes' },
          { bm: '32 minit', en: '32 minutes' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Nombor 3 ialah 15 minit. Tambah 2 senggatan kecil menjadi 15 + 2 = 17 minit.',
          en: 'The number 3 is 15 minutes. Add 2 small ticks to get 15 + 2 = 17 minutes.',
        },
        steps: [
          { bm: '3 × 5 = 15 minit.', en: '3 × 5 = 15 minutes.' },
          { bm: '15 + 2 = 17 minit.', en: '15 + 2 = 17 minutes.' },
        ],
      },
      {
        id: 'y2-c5-q5',
        tpLevel: 5,
        prompt: {
          bm: 'Pada pukul 8:55, jarum jam hampir sampai ke 9 dan jarum minit menunjuk ke nombor:',
          en: 'At 8:55, the hour hand is nearly at 9 and the minute hand points to:',
        },
        options: [
          { bm: '5', en: '5' },
          { bm: '9', en: '9' },
          { bm: '10', en: '10' },
          { bm: '11', en: '11' },
        ],
        correctIndex: 3,
        explanation: {
          bm: '55 ÷ 5 = 11, jadi jarum minit menunjuk ke nombor 11.',
          en: '55 ÷ 5 = 11, so the minute hand points to 11.',
        },
        steps: [
          { bm: 'Bahagikan 55 minit dengan 5.', en: 'Divide 55 minutes by 5.' },
          { bm: '11 × 5 = 55, maka pada nombor 11.', en: '11 × 5 = 55, so on number 11.' },
        ],
      },
    ],
  },

  // 6. Length cm/m, Mass g/kg, Volume ml/l
  {
    id: 'y2-c6',
    year: 2,
    strandId: 'measurement',
    kssrArea: 'measurement-geometry',
    labId: 'measurement',
    dskpCode: '6.1 – 6.4',
    title: {
      bm: 'Panjang (cm, m), Jisim (g, kg) dan Isi Padu (ml, l)',
      en: 'Length (cm, m), Mass (g, kg) & Volume (ml, l)',
    },
    subtitle: {
      bm: 'Mengenal unit piawai cm, m, g, kg, ml, dan l serta mengukur dan menganggar dengan tepat.',
      en: 'Recognising standard units cm, m, g, kg, ml, and l, and measuring and estimating accurately.',
    },
    learningObjectives: [
      {
        bm: 'Mengenal unit piawai sentimeter (cm) dan meter (m) serta mengukur panjang objek.',
        en: 'Recognise standard units centimetre (cm) and metre (m) and measure lengths.',
      },
      {
        bm: 'Mengenal unit piawai gram (g) dan kilogram (kg) serta menimbang jisim objek.',
        en: 'Recognise standard units gram (g) and kilogram (kg) and weigh masses.',
      },
      {
        bm: 'Mengenal unit piawai mililiter (ml) dan liter (l) serta menyukat isi padu cecair.',
        en: 'Recognise standard units millilitre (ml) and litre (l) and measure liquid volumes.',
      },
    ],
    estimatedMinutes: 30,
    notes: [
      {
        id: 'y2-c6-n1',
        heading: {
          bm: 'Unit Piawai Panjang: cm dan m',
          en: 'Standard Units of Length: cm and m',
        },
        body: {
          bm: 'Sentimeter (cm) digunakan untuk objek pendek seperti pensel dan buku. Meter (m) digunakan untuk objek lebih panjang atau tinggi seperti bilik darjah dan pintu. 1 meter bersamaan 100 sentimeter.',
          en: 'Centimetres (cm) are used for shorter objects like pencils and books. Metres (m) are used for longer or taller objects like classrooms and doors. 1 metre equals 100 centimetres.',
        },
        formula: '1 m = 100 cm',
      },
      {
        id: 'y2-c6-n2',
        heading: {
          bm: 'Unit Piawai Jisim: g dan kg',
          en: 'Standard Units of Mass: g and kg',
        },
        body: {
          bm: 'Gram (g) digunakan untuk objek ringan seperti epal, roti, atau cincin. Kilogram (kg) digunakan untuk objek lebih berat seperti beras, tembikai, atau berat badan. 1 kilogram bersamaan 1000 gram.',
          en: 'Grams (g) are used for lighter objects like apples, bread, or rings. Kilograms (kg) are used for heavier objects like rice bags, watermelons, or body weight. 1 kilogram equals 1000 grams.',
        },
        formula: '1 kg = 1000 g',
      },
      {
        id: 'y2-c6-n3',
        heading: {
          bm: 'Unit Piawai Isi Padu Cecair: ml dan l',
          en: 'Standard Units of Liquid Volume: ml and l',
        },
        body: {
          bm: 'Mililiter (ml) digunakan untuk sukatan kecil seperti ubat atau kotak susu kecil. Liter (l) digunakan untuk sukatan lebih besar seperti botol besar, jag, dan baldi. 1 liter bersamaan 1000 mililiter.',
          en: 'Millilitres (ml) are used for small volumes like medicine or small milk cartons. Litres (l) are used for larger volumes like big bottles, jugs, and pails. 1 litre equals 1000 millilitres.',
        },
        formula: '1 l = 1000 ml',
        table: {
          headers: [
            { bm: 'Kuantiti', en: 'Quantity' },
            { bm: 'Unit Kecil → Besar', en: 'Small → Large Unit' },
            { bm: 'Hubungan', en: 'Relationship' },
          ],
          rows: [
            ['cm / m', '100 cm', '1 m'],
            ['g / kg', '1000 g', '1 kg'],
            ['ml / l', '1000 ml', '1 l'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        id: 'y2-c6-ex1',
        title: {
          bm: 'Mengukur dengan Pembaris yang Tidak Bermula pada 0',
          en: 'Measuring When Not Starting at 0',
        },
        problem: {
          bm: 'Sebatang pensel diletakkan pada pembaris bermula dari tanda 2 cm hingga tanda 14 cm. Berapakah panjang pensel itu?',
          en: 'A pencil is placed on a ruler from the 2 cm mark to the 14 cm mark. What is the length of the pencil?',
        },
        problemMath: '14 cm - 2 cm = ?',
        tpLevel: 3,
        steps: [
          {
            title: { bm: 'Tolak bacaan mula daripada bacaan akhir', en: 'Subtract start mark from end mark' },
            math: '14 - 2 = 12',
            explanation: {
              bm: 'Panjang pensel ialah beza antara tanda akhir (14 cm) dan tanda mula (2 cm).',
              en: 'The length is the difference between the end mark (14 cm) and start mark (2 cm).',
            },
          },
        ],
        finalAnswer: { bm: '12 cm', en: '12 cm' },
        finalMath: '12 cm',
      },
      {
        id: 'y2-c6-ex2',
        title: {
          bm: 'Membanding Jisim dalam kg dan g',
          en: 'Comparing Mass in kg and g',
        },
        problem: {
          bm: 'Sebungkus tepung berjisim 2 kg dan sepaket gula berjisim 500 g. Tukarkan 2 kg kepada g dan cari beza jisimnya.',
          en: 'A bag of flour has a mass of 2 kg and a packet of sugar has a mass of 500 g. Convert 2 kg to g and find the difference in mass.',
        },
        tpLevel: 5,
        steps: [
          {
            title: { bm: 'Tukarkan 2 kg kepada gram', en: 'Convert 2 kg to grams' },
            math: '2 × 1000 = 2000 g',
            explanation: {
              bm: 'Oleh sebab 1 kg = 1000 g, maka 2 kg = 2000 g.',
              en: 'Since 1 kg = 1000 g, 2 kg = 2000 g.',
            },
          },
          {
            title: { bm: 'Tolak jisim gula', en: 'Subtract the sugar mass' },
            math: '2000 - 500 = 1500 g',
            explanation: {
              bm: 'Tepung lebih berat sebanyak 1500 g.',
              en: 'The flour is heavier by 1500 g.',
            },
          },
        ],
        finalAnswer: { bm: '2000 g; beza 1500 g', en: '2000 g; difference 1500 g' },
        finalMath: '1500 g',
      },
    ],
    tips: [
      {
        id: 'y2-c6-t1',
        kind: 'tip',
        title: { bm: 'Mulakan Ukuran pada Tanda 0', en: 'Start Measuring at the 0 Mark' },
        content: {
          bm: 'Sentiasa sejajarkan hujung objek dengan tanda 0 cm pada pembaris, bukan dengan hujung plastik pembaris.',
          en: 'Always align the start of the object with the 0 cm mark on the ruler, not the plastic edge.',
        },
      },
      {
        id: 'y2-c6-t2',
        kind: 'mistake',
        title: { bm: 'Keliru Unit Gram dengan Kilogram', en: 'Confusing Grams and Kilograms' },
        content: {
          bm: 'Seekor ayam atau seguni beras diukur dalam kg, manakala seketul sabun atau sebiji epal diukur dalam g.',
          en: 'A chicken or bag of rice is measured in kg, whereas a bar of soap or an apple is measured in g.',
        },
      },
      {
        id: 'y2-c6-t3',
        kind: 'kbat',
        title: { bm: 'Mengukur Menggunakan Pembaris Patah', en: 'Measuring with a Broken Ruler' },
        content: {
          bm: 'Jika tanda 0 patah, mulakan dari sebarang tanda nombor bulat seperti 3 cm dan tolak 3 daripada bacaan akhir.',
          en: 'If the 0 mark is broken off, start from any whole number mark like 3 cm and subtract 3 from the end reading.',
        },
        example: '19 cm - 3 cm = 16 cm',
      },
    ],
    flashcards: [
      {
        id: 'y2-c6-fc1',
        front: { bm: '1 m bersamaan berapa cm?', en: '1 m equals how many cm?' },
        back: { bm: '100 cm', en: '100 cm' },
        backMath: '1 m = 100 cm',
        hint: { bm: 'Pembaris meter panjangnya 100 cm.', en: 'A metre rule is 100 cm long.' },
      },
      {
        id: 'y2-c6-fc2',
        front: { bm: '1 kg bersamaan berapa g?', en: '1 kg equals how many g?' },
        back: { bm: '1000 g', en: '1000 g' },
        backMath: '1 kg = 1000 g',
        hint: { bm: '"Kilo" bermaksud seribu.', en: '"Kilo-" means one thousand.' },
      },
      {
        id: 'y2-c6-fc3',
        front: { bm: '1 l bersamaan berapa ml?', en: '1 l equals how many ml?' },
        back: { bm: '1000 ml', en: '1000 ml' },
        backMath: '1 l = 1000 ml',
        hint: { bm: '"Mili" bermaksud perseribu.', en: '"Milli-" means one thousandth.' },
      },
      {
        id: 'y2-c6-fc4',
        front: { bm: 'Bagaimana mengira panjang jika objek bermula pada tanda 4 cm hingga 11 cm?', en: 'How do you find length if an object starts at 4 cm and ends at 11 cm?' },
        back: { bm: '11 - 4 = 7 cm', en: '11 - 4 = 7 cm' },
        backMath: '11 - 4 = 7 cm',
        hint: { bm: 'Tolak bacaan awal daripada bacaan akhir.', en: 'Subtract the start reading from the end reading.' },
      },
    ],
    quiz: [
      {
        id: 'y2-c6-q1',
        tpLevel: 2,
        prompt: {
          bm: 'Unit manakah yang paling sesuai untuk mengukur tinggi pintu bilik darjah?',
          en: 'Which unit is most suitable to measure the height of a classroom door?',
        },
        options: [
          { bm: 'cm', en: 'cm' },
          { bm: 'm', en: 'm' },
          { bm: 'g', en: 'g' },
          { bm: 'ml', en: 'ml' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Tinggi pintu melebihi 1 meter (sekitar 2 m), jadi unit meter (m) paling sesuai.',
          en: 'A door is taller than 1 metre (about 2 m), so metres (m) is the most suitable unit.',
        },
        steps: [
          { bm: 'Pintu ialah objek tinggi (ukuran panjang besar).', en: 'A door is tall (large length).' },
          { bm: 'Unit panjang bagi objek tinggi ialah m.', en: 'The length unit for tall objects is m.' },
        ],
      },
      {
        id: 'y2-c6-q2',
        tpLevel: 3,
        prompt: {
          bm: 'Sehelai reben diletakkan dari tanda 3 cm hingga tanda 19 cm pada pembaris. Berapakah panjang reben itu?',
          en: 'A ribbon is placed from the 3 cm mark to the 19 cm mark on a ruler. What is the length of the ribbon?',
        },
        promptMath: '19 cm - 3 cm = ?',
        options: [
          { bm: '15 cm', en: '15 cm' },
          { bm: '16 cm', en: '16 cm' },
          { bm: '19 cm', en: '19 cm' },
          { bm: '22 cm', en: '22 cm' },
        ],
        correctIndex: 1,
        explanation: {
          bm: '19 cm - 3 cm = 16 cm.',
          en: '19 cm - 3 cm = 16 cm.',
        },
        steps: [
          { bm: 'Tolak tanda mula daripada tanda akhir: 19 - 3.', en: 'Subtract the start mark from the end mark: 19 - 3.' },
          { bm: 'Jawapannya 16 cm.', en: 'The answer is 16 cm.' },
        ],
      },
      {
        id: 'y2-c6-q3',
        tpLevel: 3,
        prompt: {
          bm: 'Unit manakah yang paling sesuai untuk menyukat jisim sebentuk cincin emas?',
          en: 'Which unit is best to measure the mass of a gold ring?',
        },
        options: [
          { bm: 'g', en: 'g' },
          { bm: 'kg', en: 'kg' },
          { bm: 'cm', en: 'cm' },
          { bm: 'ml', en: 'ml' },
        ],
        correctIndex: 0,
        explanation: {
          bm: 'Cincin emas sangat ringan, maka unit gram (g) paling sesuai.',
          en: 'A gold ring is very light, so grams (g) is the best unit.',
        },
        steps: [
          { bm: 'Cincin ialah objek kecil dan ringan.', en: 'A ring is a small, light object.' },
          { bm: 'Unit jisim bagi objek ringan ialah gram (g).', en: 'The mass unit for light objects is grams (g).' },
        ],
      },
      {
        id: 'y2-c6-q4',
        tpLevel: 4,
        prompt: {
          bm: '1 liter (1 l) air bersamaan berapa mililiter (ml)?',
          en: '1 litre (1 l) of water equals how many millilitres (ml)?',
        },
        options: [
          { bm: '10 ml', en: '10 ml' },
          { bm: '100 ml', en: '100 ml' },
          { bm: '1000 ml', en: '1000 ml' },
          { bm: '500 ml', en: '500 ml' },
        ],
        correctIndex: 2,
        explanation: {
          bm: '1 l = 1000 ml.',
          en: '1 l = 1000 ml.',
        },
        steps: [
          { bm: 'Hubungan piawai isi padu cecair: 1 l = 1000 ml.', en: 'Standard liquid volume relationship: 1 l = 1000 ml.' },
        ],
      },
      {
        id: 'y2-c6-q5',
        tpLevel: 5,
        prompt: {
          bm: 'Sebuah jag mengandungi 750 ml jus. Berapakah jus lagi yang diperlukan untuk memenuhi botol 1 l (1000 ml)?',
          en: 'A jug contains 750 ml of juice. How much more juice is needed to fill a 1 l (1000 ml) bottle?',
        },
        promptMath: '1000 ml - 750 ml = ?',
        options: [
          { bm: '150 ml', en: '150 ml' },
          { bm: '250 ml', en: '250 ml' },
          { bm: '350 ml', en: '350 ml' },
          { bm: '1750 ml', en: '1750 ml' },
        ],
        correctIndex: 1,
        explanation: {
          bm: '1000 ml - 750 ml = 250 ml.',
          en: '1000 ml - 750 ml = 250 ml.',
        },
        steps: [
          { bm: 'Tukar 1 l kepada 1000 ml.', en: 'Convert 1 l to 1000 ml.' },
          { bm: 'Tolak 750 ml daripada 1000 ml = 250 ml.', en: 'Subtract 750 ml from 1000 ml = 250 ml.' },
        ],
      },
    ],
  },

  // 7. 2D & 3D Shapes & Nets
  {
    id: 'y2-c7',
    year: 2,
    strandId: 'geometry',
    kssrArea: 'measurement-geometry',
    labId: 'geometry',
    dskpCode: '7.1 – 7.3',
    title: {
      bm: 'Bentuk 2D, 3D dan Bentangan',
      en: '2D & 3D Shapes & Nets',
    },
    subtitle: {
      bm: 'Ciri bentuk 3D (bucu, tepi, permukaan), bentangan bentuk 3D, dan melukis bentuk 2D.',
      en: '3D shape properties (vertices, edges, faces), nets of 3D shapes, and drawing 2D shapes.',
    },
    learningObjectives: [
      {
        bm: 'Mengenal pasti bilangan permukaan rata, permukaan melengkung, tepi, dan bucu bentuk 3D.',
        en: 'Identify the number of flat faces, curved surfaces, edges, and vertices of 3D shapes.',
      },
      {
        bm: 'Mengenal pasti pelbagai bentangan bagi kubus, kuboid, piramid bertapak segi empat sama, silinder, dan kon.',
        en: 'Identify various nets of cubes, cuboids, square-based pyramids, cylinders, and cones.',
      },
      {
        bm: 'Melukis bentuk asas 2D berdasarkan ciri sisi lurus, sisi melengkung, dan bucu.',
        en: 'Draw basic 2D shapes based on straight sides, curved sides, and corners.',
      },
    ],
    estimatedMinutes: 30,
    notes: [
      {
        id: 'y2-c7-n1',
        heading: {
          bm: 'Ciri-ciri Bentuk 3D: Permukaan, Tepi dan Bucu',
          en: 'Properties of 3D Shapes: Faces, Edges and Vertices',
        },
        body: {
          bm: 'Bentuk 3D dicirikan oleh permukaan rata, permukaan melengkung, tepi (garisan tempat dua permukaan bertemu), dan bucu (penjuru tajam tempat tepi bertemu).',
          en: '3D shapes are described by flat faces, curved surfaces, edges (lines where two faces meet), and vertices (sharp corners where edges meet).',
        },
        table: {
          headers: [
            { bm: 'Komposisi Permukaan (Bentangan)', en: 'Face Composition (Net)' },
            { bm: 'Permukaan Rata', en: 'Flat Faces' },
            { bm: 'Permukaan Melengkung', en: 'Curved Surfaces' },
            { bm: 'Tepi', en: 'Edges' },
            { bm: 'Bucu', en: 'Vertices' },
          ],
          rows: [
            ['6 × □', '6', '0', '12', '8'],
            ['6 × ▭', '6', '0', '12', '8'],
            ['4 × △ + 1 × □', '5', '0', '8', '5'],
            ['2 × ○ + 1 × ▭', '2', '1', '2', '0'],
          ],
        },
      },
      {
        id: 'y2-c7-n2',
        heading: {
          bm: 'Bentangan Bentuk 3D',
          en: 'Nets of 3D Shapes',
        },
        body: {
          bm: 'Bentangan ialah bentuk rata yang terhasil apabila sesuatu bentuk 3D dibuka dan dibentangkan rata. Apabila bentangan dilipat semula, ia membentuk bentuk 3D asal.',
          en: 'A net is the flat pattern formed when a 3D shape is unfolded and laid flat. Folding the net back recreates the original 3D shape.',
        },
        keyPoints: [
          {
            bm: 'Bentangan kubus terdiri daripada 6 segi empat sama yang bersambung.',
            en: 'A cube net consists of 6 connected squares.',
          },
          {
            bm: 'Bentangan piramid bertapak segi empat sama mempunyai 1 segi empat sama dan 4 segi tiga.',
            en: 'A square-based pyramid net has 1 square and 4 triangles.',
          },
        ],
      },
      {
        id: 'y2-c7-n3',
        heading: {
          bm: 'Melukis Bentuk 2D',
          en: 'Drawing 2D Shapes',
        },
        body: {
          bm: 'Bentuk 2D mempunyai sisi lurus (atau melengkung bagi bulatan) dan bucu. Segi empat sama mempunyai 4 sisi lurus sama panjang dan 4 bucu, segi empat tepat mempunyai 4 sisi lurus dan 4 bucu, segi tiga mempunyai 3 sisi lurus dan 3 bucu, manakala bulatan mempunyai 1 sisi melengkung.',
          en: '2D shapes have straight sides (or a curved side for a circle) and corners. A square has 4 equal straight sides and 4 corners, a rectangle has 4 straight sides and 4 corners, a triangle has 3 straight sides and 3 corners, and a circle has 1 curved side.',
        },
      },
    ],
    workedExamples: [
      {
        id: 'y2-c7-ex1',
        title: {
          bm: 'Mengira Ciri Piramid Bertapak Segi Empat Sama',
          en: 'Counting Properties of a Square Pyramid',
        },
        problem: {
          bm: 'Nyatakan bilangan permukaan rata, tepi, dan bucu bagi sebuah piramid bertapak segi empat sama.',
          en: 'State the number of flat faces, edges, and vertices of a square-based pyramid.',
        },
        tpLevel: 3,
        steps: [
          {
            title: { bm: 'Bilang permukaan rata', en: 'Count the flat faces' },
            math: '1 + 4 = 5',
            explanation: {
              bm: '1 tapak segi empat sama dan 4 muka sisi segi tiga menghasilkan 5 permukaan rata.',
              en: '1 square base plus 4 triangular side faces makes 5 flat faces.',
            },
          },
          {
            title: { bm: 'Bilang tepi dan bucu', en: 'Count the edges and vertices' },
            math: '4 + 4 = 8,  4 + 1 = 5',
            explanation: {
              bm: '4 tepi di tapak dan 4 tepi condong = 8 tepi. 4 bucu di tapak dan 1 puncak = 5 bucu.',
              en: '4 base edges plus 4 slanted edges = 8 edges. 4 base vertices plus 1 apex = 5 vertices.',
            },
          },
        ],
        finalAnswer: {
          bm: '5 permukaan rata, 8 tepi, 5 bucu',
          en: '5 flat faces, 8 edges, 5 vertices',
        },
      },
      {
        id: 'y2-c7-ex2',
        title: {
          bm: 'Mengenal Pasti Bentuk 3D daripada Bentangan',
          en: 'Identifying a 3D Shape from its Net',
        },
        problem: {
          bm: 'Satu bentangan mempunyai 2 bulatan dan 1 segi empat tepat. Bentuk 3D apakah yang terhasil apabila dilipat?',
          en: 'A net has 2 circles and 1 rectangle. Which 3D shape is formed when it is folded?',
        },
        tpLevel: 4,
        steps: [
          {
            title: { bm: 'Padankan setiap bahagian bentangan', en: 'Match each part of the net' },
            explanation: {
              bm: '2 bulatan membentuk tapak atas dan bawah yang rata, manakala segi empat tepat melengkung menjadi badan silinder.',
              en: 'The 2 circles form the flat top and bottom faces, while the rectangle wraps around to form the curved surface of a cylinder.',
            },
          },
        ],
        finalAnswer: { bm: 'Silinder', en: 'Cylinder' },
      },
    ],
    tips: [
      {
        id: 'y2-c7-t1',
        kind: 'tip',
        title: { bm: 'Ingat Pasangan Kubus dan Kuboid', en: 'Remember the Cube and Cuboid Pair' },
        content: {
          bm: 'Kedua-dua kubus dan kuboid mempunyai bilangan yang sama: 6 permukaan rata, 12 tepi, dan 8 bucu.',
          en: 'Both cubes and cuboids share the exact same counts: 6 flat faces, 12 edges, and 8 vertices.',
        },
        example: '6, 12, 8',
      },
      {
        id: 'y2-c7-t2',
        kind: 'mistake',
        title: { bm: 'Menyangka Silinder Mempunyai Bucu', en: 'Thinking a Cylinder Has Vertices' },
        content: {
          bm: 'Silinder mempunyai 2 tepi melengkung tetapi 0 bucu kerana tiada penjuru tajam tempat sisi lurus bertemu.',
          en: 'A cylinder has 2 curved edges but 0 vertices because it has no sharp corners.',
        },
      },
      {
        id: 'y2-c7-t3',
        kind: 'kbat',
        title: { bm: 'Tidak Semua Susunan 6 Segi Empat Sama Ialah Bentangan Kubus', en: 'Not Every 6-Square Layout Is a Cube Net' },
        content: {
          bm: 'Jika dua segi empat sama bertindih atau tersusun 6 sebaris lurus, ia tidak dapat dilipat menutup kubus dengan sempurna.',
          en: 'If two squares overlap or all 6 lie in one straight line, they cannot fold into a closed cube.',
        },
      },
    ],
    flashcards: [
      {
        id: 'y2-c7-fc1',
        front: { bm: 'Nyatakan bilangan permukaan, tepi, dan bucu kubus.', en: 'State the number of faces, edges, and vertices of a cube.' },
        back: { bm: '6 permukaan rata, 12 tepi, 8 bucu', en: '6 flat faces, 12 edges, 8 vertices' },
        hint: { bm: 'Sama seperti kuboid.', en: 'Same counts as a cuboid.' },
      },
      {
        id: 'y2-c7-fc2',
        front: { bm: 'Apakah bentuk 2D dalam bentangan piramid bertapak segi empat sama?', en: 'What 2D shapes make the net of a square pyramid?' },
        back: { bm: '1 segi empat sama dan 4 segi tiga', en: '1 square and 4 triangles' },
        hint: { bm: '1 tapak dan 4 muka sisi.', en: '1 base and 4 side faces.' },
      },
      {
        id: 'y2-c7-fc3',
        front: { bm: 'Apakah bentuk 2D dalam bentangan silinder?', en: 'What 2D shapes make the net of a cylinder?' },
        back: { bm: '2 bulatan dan 1 segi empat tepat', en: '2 circles and 1 rectangle' },
        hint: { bm: 'Atas, bawah, dan badan melengkung.', en: 'Top, bottom, and curved body.' },
      },
      {
        id: 'y2-c7-fc4',
        front: { bm: 'Berapakah permukaan rata, permukaan melengkung, dan bucu bagi kon?', en: 'How many flat faces, curved surfaces, and vertices does a cone have?' },
        back: { bm: '1 permukaan rata, 1 permukaan melengkung, 1 bucu', en: '1 flat face, 1 curved surface, 1 vertex' },
        hint: { bm: 'Bentuk topi parti.', en: 'Shape of a party hat.' },
      },
    ],
    quiz: [
      {
        id: 'y2-c7-q1',
        tpLevel: 2,
        prompt: {
          bm: 'Berapakah bilangan bucu dan tepi bagi sebuah kubus?',
          en: 'How many vertices and edges does a cube have?',
        },
        options: [
          { bm: '6 bucu, 12 tepi', en: '6 vertices, 12 edges' },
          { bm: '8 bucu, 12 tepi', en: '8 vertices, 12 edges' },
          { bm: '8 bucu, 8 tepi', en: '8 vertices, 8 edges' },
          { bm: '12 bucu, 8 tepi', en: '12 vertices, 8 edges' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Kubus mempunyai 8 bucu, 12 tepi, dan 6 permukaan rata.',
          en: 'A cube has 8 vertices, 12 edges, and 6 flat faces.',
        },
        steps: [
          { bm: '4 bucu di atas + 4 bucu di bawah = 8 bucu.', en: '4 top corners + 4 bottom corners = 8 vertices.' },
          { bm: '4 tepi atas + 4 tepi bawah + 4 tepi tegak = 12 tepi.', en: '4 top + 4 bottom + 4 vertical edges = 12 edges.' },
        ],
      },
      {
        id: 'y2-c7-q2',
        tpLevel: 3,
        prompt: {
          bm: 'Bentuk 3D manakah yang terhasil daripada bentangan 1 segi empat sama dan 4 segi tiga?',
          en: 'Which 3D shape is formed by a net of 1 square and 4 triangles?',
        },
        options: [
          { bm: 'Kubus', en: 'Cube' },
          { bm: 'Kuboid', en: 'Cuboid' },
          { bm: 'Piramid bertapak segi empat sama', en: 'Square-based pyramid' },
          { bm: 'Kon', en: 'Cone' },
        ],
        correctIndex: 2,
        explanation: {
          bm: 'Tapak segi empat sama dengan 4 muka segi tiga membentuk piramid bertapak segi empat sama.',
          en: 'A square base with 4 triangular faces folds into a square-based pyramid.',
        },
        steps: [
          { bm: 'Tapak = 1 segi empat sama; sisi = 4 segi tiga.', en: 'Base = 1 square; sides = 4 triangles.' },
          { bm: 'Apabila dilipat ke puncak, ia menjadi piramid.', en: 'When folded to a peak, it forms a pyramid.' },
        ],
      },
      {
        id: 'y2-c7-q3',
        tpLevel: 3,
        prompt: {
          bm: 'Berapakah permukaan rata dan permukaan melengkung bagi sebuah silinder?',
          en: 'How many flat faces and curved surfaces does a cylinder have?',
        },
        options: [
          { bm: '2 permukaan rata, 1 permukaan melengkung', en: '2 flat faces, 1 curved surface' },
          { bm: '1 permukaan rata, 1 permukaan melengkung', en: '1 flat face, 1 curved surface' },
          { bm: '3 permukaan rata, 0 permukaan melengkung', en: '3 flat faces, 0 curved surfaces' },
          { bm: '0 permukaan rata, 1 permukaan melengkung', en: '0 flat faces, 1 curved surface' },
        ],
        correctIndex: 0,
        explanation: {
          bm: 'Silinder mempunyai 2 permukaan rata berbentuk bulatan (atas dan bawah) serta 1 permukaan melengkung.',
          en: 'A cylinder has 2 flat circular faces (top and bottom) and 1 curved surface.',
        },
        steps: [
          { bm: 'Bahagian atas dan bawah rata (2 permukaan rata).', en: 'Top and bottom are flat (2 flat faces).' },
          { bm: 'Bahagian tepi melengkung (1 permukaan melengkung).', en: 'The side wraps around (1 curved surface).' },
        ],
      },
      {
        id: 'y2-c7-q4',
        tpLevel: 4,
        prompt: {
          bm: 'Bentuk 3D manakah mempunyai 1 permukaan rata berbentuk bulatan, 1 permukaan melengkung, dan 1 bucu?',
          en: 'Which 3D shape has 1 flat circular face, 1 curved surface, and 1 vertex?',
        },
        options: [
          { bm: 'Sfera', en: 'Sphere' },
          { bm: 'Silinder', en: 'Cylinder' },
          { bm: 'Kon', en: 'Cone' },
          { bm: 'Piramid', en: 'Pyramid' },
        ],
        correctIndex: 2,
        explanation: {
          bm: 'Kon mempunyai 1 tapak bulatan rata, 1 permukaan melengkung, dan 1 puncak tajam (bucu).',
          en: 'A cone has 1 flat circular base, 1 curved surface, and 1 sharp tip (vertex).',
        },
        steps: [
          { bm: 'Sfera ada 0 bucu; silinder ada 0 bucu; piramid ada 5 bucu.', en: 'Sphere has 0 vertices; cylinder has 0; pyramid has 5.' },
          { bm: 'Kon ada tepat 1 permukaan rata, 1 permukaan melengkung, dan 1 bucu.', en: 'A cone has 1 flat face, 1 curved surface, and 1 vertex.' },
        ],
      },
      {
        id: 'y2-c7-q5',
        tpLevel: 5,
        prompt: {
          bm: 'Jika kamu menyurih tapak sebuah kon di atas kertas, bentuk 2D apakah yang kamu peroleh?',
          en: 'If you trace the base of a cone onto paper, which 2D shape do you get?',
        },
        options: [
          { bm: 'Segi tiga', en: 'Triangle' },
          { bm: 'Segi empat sama', en: 'Square' },
          { bm: 'Segi empat tepat', en: 'Rectangle' },
          { bm: 'Bulatan', en: 'Circle' },
        ],
        correctIndex: 3,
        explanation: {
          bm: 'Tapak rata bagi kon berbentuk bulatan.',
          en: 'The flat base of a cone is a circle.',
        },
        steps: [
          { bm: 'Lihat permukaan rata di bawah kon.', en: 'Look at the flat face on the bottom of a cone.' },
          { bm: 'Permukaan rata itu berbentuk bulatan.', en: 'That flat face is a circle.' },
        ],
      },
    ],
  },

  // 8. Data Handling: Pictograph & Bar Chart
  {
    id: 'y2-c8',
    year: 2,
    strandId: 'data',
    kssrArea: 'statistics-probability',
    labId: 'data-probability',
    dskpCode: '8.1 – 8.3',
    title: {
      bm: 'Pengurusan Data: Piktograf dan Carta Palang',
      en: 'Data Handling: Pictograph & Bar Chart',
    },
    subtitle: {
      bm: 'Mengumpul data, mentafsir piktograf berskala serta carta palang menegak dan mengufuk.',
      en: 'Collecting data, interpreting scaled pictographs, and reading vertical and horizontal bar charts.',
    },
    learningObjectives: [
      {
        bm: 'Mengumpul dan mengelaskan data daripada situasi harian.',
        en: 'Collect and classify data from everyday situations.',
      },
      {
        bm: 'Membaca dan mentafsir piktograf dengan petunjuk (contohnya 1 simbol mewakili 2 atau 5 unit).',
        en: 'Read and interpret pictographs with a key (such as 1 symbol representing 2 or 5 units).',
      },
      {
        bm: 'Membaca dan mentafsir carta palang menegak dan mengufuk untuk menyelesaikan masalah.',
        en: 'Read and interpret vertical and horizontal bar charts to solve problems.',
      },
    ],
    estimatedMinutes: 25,
    notes: [
      {
        id: 'y2-c8-n1',
        heading: {
          bm: 'Piktograf dengan Petunjuk Berskala',
          en: 'Pictographs with Scaled Keys',
        },
        body: {
          bm: 'Dalam Tahun 2, satu simbol pada piktograf boleh mewakili lebih daripada 1 item (seperti 2, 5, atau 10). Darabkan bilangan simbol dengan nilai petunjuk untuk mendapat bilangan sebenar.',
          en: 'In Year 2, one symbol in a pictograph can represent more than 1 item (such as 2, 5, or 10). Multiply the number of symbols by the key value to find the actual count.',
        },
        formula: '4 × 2 = 8,  6 × 5 = 30',
        table: {
          headers: [
            { bm: 'Bilangan Simbol', en: 'Number of Symbols' },
            { bm: 'Nilai Jika 1 Simbol = 2', en: 'Value When 1 Symbol = 2' },
            { bm: 'Nilai Jika 1 Simbol = 5', en: 'Value When 1 Symbol = 5' },
          ],
          rows: [
            ['2', '4', '10'],
            ['3', '6', '15'],
            ['4', '8', '20'],
            ['5', '10', '25'],
          ],
        },
      },
      {
        id: 'y2-c8-n2',
        heading: {
          bm: 'Carta Palang Menegak dan Mengufuk',
          en: 'Vertical and Horizontal Bar Charts',
        },
        body: {
          bm: 'Carta palang menggunakan palang segi empat tepat untuk mewakili data. Palang boleh dilukis secara menegak (ke atas) atau mengufuk (ke kanan). Baca nilai di hujung setiap palang berpandukan paksi nombor.',
          en: 'A bar chart uses rectangular bars to represent data. Bars can be drawn vertically (upward) or horizontally (across). Read the value at the end of each bar against the number axis.',
        },
        keyPoints: [
          {
            bm: 'Perhatikan senggatan skala pada paksi nombor (sama ada naik satu-satu, dua-dua, atau lima-lima).',
            en: 'Check the scale intervals on the number axis (whether counting in 1s, 2s, or 5s).',
          },
        ],
      },
      {
        id: 'y2-c8-n3',
        heading: {
          bm: 'Menyelesaikan Masalah Piktograf dan Carta Palang',
          en: 'Solving Pictograph and Bar Chart Problems',
        },
        body: {
          bm: 'Gunakan maklumat daripada carta untuk mencari kategori paling tinggi, paling rendah, jumlah semua kategori, dan beza antara dua kategori.',
          en: 'Use chart data to find the highest category, lowest category, total across all categories, and difference between two categories.',
        },
        formula: '25 - 10 = 15',
      },
    ],
    workedExamples: [
      {
        id: 'y2-c8-ex1',
        title: {
          bm: 'Mengira Jumlah daripada Piktograf Berskala',
          en: 'Finding Total from a Scaled Pictograph',
        },
        problem: {
          bm: 'Dalam satu piktograf, 1 ikon buku mewakili 2 buah buku. Kelas 2A ada 5 ikon dan Kelas 2B ada 3 ikon. Berapakah jumlah buku yang dibaca oleh kedua-dua kelas?',
          en: 'In a pictograph, 1 book icon represents 2 books. Class 2A has 5 icons and Class 2B has 3 icons. How many books did both classes read altogether?',
        },
        tpLevel: 3,
        steps: [
          {
            title: { bm: 'Kira bilangan buku setiap kelas', en: 'Calculate books for each class' },
            math: '2A: 5 × 2 = 10,  2B: 3 × 2 = 6',
            explanation: {
              bm: 'Darab bilangan ikon dengan 2 kerana 1 ikon mewakili 2 buku.',
              en: 'Multiply the icon counts by 2 because 1 icon represents 2 books.',
            },
          },
          {
            title: { bm: 'Jumlahkan kedua-duanya', en: 'Add both totals' },
            math: '10 + 6 = 16',
            explanation: {
              bm: 'Jumlah buku yang dibaca ialah 16 buah.',
              en: 'The total number of books read is 16.',
            },
          },
        ],
        finalAnswer: { bm: '16 buah buku', en: '16 books' },
        finalMath: '16',
      },
      {
        id: 'y2-c8-ex2',
        title: {
          bm: 'Mentafsir Carta Palang Jualan Kantin',
          en: 'Interpreting a Canteen Sales Bar Chart',
        },
        problem: {
          bm: 'Carta palang menunjukkan jualan di kantin: Karipap 25, Sandwic 15, Donat 20, Ban 10. Berapakah beza antara jualan paling banyak dan paling sedikit?',
          en: 'A bar chart shows canteen sales: Curry Puff 25, Sandwich 15, Donut 20, Bun 10. What is the difference between the highest and lowest sales?',
        },
        problemMath: '25 - 10 = ?',
        tpLevel: 5,
        steps: [
          {
            title: { bm: 'Kenal pasti nilai tertinggi dan terendah', en: 'Identify highest and lowest values' },
            math: '25,  10',
            explanation: {
              bm: 'Karipap paling laris (25) dan Ban paling sedikit (10).',
              en: 'Curry Puff is highest (25) and Bun is lowest (10).',
            },
          },
          {
            title: { bm: 'Tolak nilai terendah daripada tertinggi', en: 'Subtract lowest from highest' },
            math: '25 - 10 = 15',
            explanation: {
              bm: 'Bezanya ialah 15 biji.',
              en: 'The difference is 15 items.',
            },
          },
        ],
        finalAnswer: { bm: '15 biji', en: '15 items' },
        finalMath: '15',
      },
    ],
    tips: [
      {
        id: 'y2-c8-t1',
        kind: 'tip',
        title: { bm: 'Darab dengan Nilai Petunjuk', en: 'Multiply by the Key Value' },
        content: {
          bm: 'Jangan terus menulis bilangan simbol sebagai jawapan. Sentiasa darabkan bilangan simbol dengan nilai dalam petunjuk.',
          en: 'Do not write the number of symbols directly as the answer. Always multiply the symbol count by the key value.',
        },
        example: '4 × 5 = 20',
      },
      {
        id: 'y2-c8-t2',
        kind: 'mistake',
        title: { bm: 'Mengabaikan Skala Paksi Carta Palang', en: 'Ignoring the Bar Chart Axis Scale' },
        content: {
          bm: 'Jika paksi berlabel 0, 2, 4, 6, 8, setiap satu petak bersamaan 2 unit, bukan 1 unit.',
          en: 'If the axis is labelled 0, 2, 4, 6, 8, each step represents 2 units, not 1 unit.',
        },
      },
      {
        id: 'y2-c8-t3',
        kind: 'kbat',
        title: { bm: 'Membaca Palang di Tengah-tengah Senggatan', en: 'Reading a Bar Halfway Between Ticks' },
        content: {
          bm: 'Pada skala 0, 2, 4, 6, 8, palang yang berakhir tepat di tengah-tengah antara 6 dan 8 bernilai 7.',
          en: 'On a scale of 0, 2, 4, 6, 8, a bar ending halfway between 6 and 8 represents 7.',
        },
        example: '6 ↔ 8 = 7',
      },
    ],
    flashcards: [
      {
        id: 'y2-c8-fc1',
        front: { bm: 'Jika 1 bintang = 2 murid, berapakah nilai bagi 6 bintang?', en: 'If 1 star = 2 pupils, what is the value of 6 stars?' },
        frontMath: '6 × 2 = ?',
        back: { bm: '12 orang murid', en: '12 pupils' },
        backMath: '12',
        hint: { bm: 'Darab 6 dengan 2.', en: 'Multiply 6 by 2.' },
      },
      {
        id: 'y2-c8-fc2',
        front: { bm: 'Apakah dua jenis arah lukisan carta palang?', en: 'What are the two orientations of a bar chart?' },
        back: { bm: 'Menegak dan mengufuk', en: 'Vertical and horizontal' },
        hint: { bm: 'Palang ke atas atau ke kanan.', en: 'Bars going up or going across.' },
      },
      {
        id: 'y2-c8-fc3',
        front: { bm: 'Dalam carta palang, palang paling tinggi menunjukkan kategori apa?', en: 'In a bar chart, the tallest bar shows which category?' },
        back: { bm: 'Kategori paling banyak (kekerapan tertinggi)', en: 'The most popular category (highest frequency)' },
        hint: { bm: 'Nilai paling besar.', en: 'The largest value.' },
      },
      {
        id: 'y2-c8-fc4',
        front: { bm: 'Bagaimanakah cara mencari beza antara nilai tertinggi dan terendah?', en: 'How do you find the difference between the highest and lowest values?' },
        back: { bm: 'Nilai tertinggi tolak nilai terendah', en: 'Highest value minus lowest value' },
        hint: { bm: 'Gunakan operasi tolak.', en: 'Use subtraction.' },
      },
    ],
    quiz: [
      {
        id: 'y2-c8-q1',
        tpLevel: 2,
        prompt: {
          bm: 'Dalam satu piktograf, 1 ikon senyum mewakili 2 orang murid. Berapakah murid diwakili oleh 4 ikon senyum?',
          en: 'In a pictograph, 1 smiley icon represents 2 pupils. How many pupils do 4 smiley icons represent?',
        },
        promptMath: '4 × 2 = ?',
        options: [
          { bm: '4', en: '4' },
          { bm: '6', en: '6' },
          { bm: '8', en: '8' },
          { bm: '10', en: '10' },
        ],
        correctIndex: 2,
        explanation: {
          bm: '4 × 2 = 8 orang murid.',
          en: '4 × 2 = 8 pupils.',
        },
        steps: [
          { bm: 'Setiap ikon bernilai 2.', en: 'Each icon equals 2.' },
          { bm: '4 × 2 = 8 murid.', en: '4 × 2 = 8 pupils.' },
        ],
      },
      {
        id: 'y2-c8-q2',
        tpLevel: 3,
        prompt: {
          bm: 'Carta palang menunjukkan warna kegemaran murid: Biru 12, Merah 8, Hijau 14, Kuning 6. Warna manakah paling kurang digemari?',
          en: 'A bar chart shows pupils’ favourite colours: Blue 12, Red 8, Green 14, Yellow 6. Which colour is the least popular?',
        },
        options: [
          { bm: 'Biru', en: 'Blue' },
          { bm: 'Merah', en: 'Red' },
          { bm: 'Hijau', en: 'Green' },
          { bm: 'Kuning', en: 'Yellow' },
        ],
        correctIndex: 3,
        explanation: {
          bm: 'Kuning mempunyai bilangan paling kecil, iaitu 6.',
          en: 'Yellow has the smallest count, which is 6.',
        },
        steps: [
          { bm: 'Bandingkan semua nilai: 6 < 8 < 12 < 14.', en: 'Compare all values: 6 < 8 < 12 < 14.' },
          { bm: 'Kuning ialah paling sedikit.', en: 'Yellow is the least.' },
        ],
      },
      {
        id: 'y2-c8-q3',
        tpLevel: 4,
        prompt: {
          bm: 'Berdasarkan data warna (Biru 12, Merah 8, Hijau 14, Kuning 6), berapakah jumlah semua murid yang disoal?',
          en: 'Based on the colour data (Blue 12, Red 8, Green 14, Yellow 6), how many pupils were surveyed in total?',
        },
        promptMath: '12 + 8 + 14 + 6 = ?',
        options: [
          { bm: '34', en: '34' },
          { bm: '38', en: '38' },
          { bm: '40', en: '40' },
          { bm: '42', en: '42' },
        ],
        correctIndex: 2,
        explanation: {
          bm: '12 + 8 = 20, dan 14 + 6 = 20. Jumlah keseluruhan = 20 + 20 = 40.',
          en: '12 + 8 = 20, and 14 + 6 = 20. Total = 20 + 20 = 40.',
        },
        steps: [
          { bm: 'Pasangkan nombor: (12 + 8) + (14 + 6).', en: 'Pair the numbers: (12 + 8) + (14 + 6).' },
          { bm: '20 + 20 = 40 orang murid.', en: '20 + 20 = 40 pupils.' },
        ],
      },
      {
        id: 'y2-c8-q4',
        tpLevel: 4,
        prompt: {
          bm: 'Pada carta palang dengan skala 0, 2, 4, 6, 8, 10, sebatang palang berhenti tepat di tengah-tengah antara 6 dan 8. Berapakah nilainya?',
          en: 'On a bar chart with scale 0, 2, 4, 6, 8, 10, a bar stops halfway between 6 and 8. What is its value?',
        },
        options: [
          { bm: '5', en: '5' },
          { bm: '6', en: '6' },
          { bm: '7', en: '7' },
          { bm: '8', en: '8' },
        ],
        correctIndex: 2,
        explanation: {
          bm: 'Nombor di tengah-tengah antara 6 dan 8 ialah 7.',
          en: 'The number halfway between 6 and 8 is 7.',
        },
        steps: [
          { bm: 'Jarak antara 6 dan 8 ialah 2; separuhnya ialah 1.', en: 'The gap between 6 and 8 is 2; half is 1.' },
          { bm: '6 + 1 = 7.', en: '6 + 1 = 7.' },
        ],
      },
      {
        id: 'y2-c8-q5',
        tpLevel: 5,
        prompt: {
          bm: 'Dalam satu piktograf (1 bintang = 5 mata), Pasukan A mendapat 4 bintang dan Pasukan B mendapat 6 bintang. Berapakah lebihnya mata Pasukan B berbanding Pasukan A?',
          en: 'In a pictograph (1 star = 5 points), Team A has 4 stars and Team B has 6 stars. How many more points does Team B have than Team A?',
        },
        options: [
          { bm: '2', en: '2' },
          { bm: '5', en: '5' },
          { bm: '10', en: '10' },
          { bm: '20', en: '20' },
        ],
        correctIndex: 2,
        explanation: {
          bm: 'Pasukan B = 6 × 5 = 30 mata. Pasukan A = 4 × 5 = 20 mata. Beza = 30 - 20 = 10 mata.',
          en: 'Team B = 6 × 5 = 30 points. Team A = 4 × 5 = 20 points. Difference = 30 - 20 = 10 points.',
        },
        steps: [
          { bm: 'Cari beza bintang: 6 - 4 = 2 bintang.', en: 'Find the star difference: 6 - 4 = 2 stars.' },
          { bm: 'Darab dengan 5 mata: 2 × 5 = 10 mata.', en: 'Multiply by 5 points: 2 × 5 = 10 points.' },
        ],
      },
    ],
  },
];
