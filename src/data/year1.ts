import type { ChapterData } from '../types/math';

export const YEAR1_CHAPTERS: ChapterData[] = [
  // 1. Whole Numbers <= 100
  {
    id: 'y1-c1',
    year: 1,
    strandId: 'numbers',
    kssrArea: 'numbers-ops',
    labId: 'place-value',
    dskpCode: '1.1 – 1.10',
    title: {
      bm: 'Nombor Bulat Hingga 100',
      en: 'Whole Numbers up to 100',
    },
    subtitle: {
      bm: 'Mengira, menulis, nilai tempat, membanding, dan membundar nombor hingga 100.',
      en: 'Counting, writing, place value, comparing, and rounding numbers up to 100.',
    },
    learningObjectives: [
      {
        bm: 'Menyebut, membaca, dan menulis nombor bulat sehingga 100 dalam angka dan perkataan.',
        en: 'State, read, and write whole numbers up to 100 in numerals and words.',
      },
      {
        bm: 'Menentukan nilai tempat dan nilai digit bagi sebarang nombor hingga 100.',
        en: 'Determine the place value and digit value of any number up to 100.',
      },
      {
        bm: 'Membanding dan menyusun nombor mengikut tertib menaik dan tertib menurun.',
        en: 'Compare and arrange numbers in ascending and descending order.',
      },
      {
        bm: 'Membundarkan nombor kepada puluh terdekat serta melengkapkan pola nombor.',
        en: 'Round numbers to the nearest ten and complete number patterns.',
      },
    ],
    estimatedMinutes: 25,
    notes: [
      {
        id: 'y1-c1-n1',
        heading: {
          bm: 'Nilai Tempat dan Nilai Digit',
          en: 'Place Value and Digit Value',
        },
        body: {
          bm: 'Setiap digit dalam nombor dua digit mempunyai nilai tempat (puluh atau sa) dan nilai digit. Contohnya, dalam nombor 47, digit 4 berada di tempat puluh dengan nilai digit 40, manakala digit 7 berada di tempat sa dengan nilai digit 7.',
          en: 'Each digit in a two-digit number has a place value (tens or ones) and a digit value. For example, in 47, the digit 4 is in the tens place with a digit value of 40, while the digit 7 is in the ones place with a digit value of 7.',
        },
        formula: '47 = 40 + 7',
        keyPoints: [
          {
            bm: 'Nilai tempat ditulis dalam perkataan: ratus, puluh, sa.',
            en: 'Place value is written in words: hundreds, tens, ones.',
          },
          {
            bm: 'Nilai digit ditulis dalam angka berdasarkan kedudukan digit tersebut.',
            en: 'Digit value is written in numerals based on the position of the digit.',
          },
        ],
        table: {
          headers: [
            { bm: 'Nombor', en: 'Number' },
            { bm: 'Ratus', en: 'Hundreds' },
            { bm: 'Puluh', en: 'Tens' },
            { bm: 'Sa', en: 'Ones' },
          ],
          rows: [
            ['9', '0', '0', '9'],
            ['47', '0', '4', '7'],
            ['80', '0', '8', '0'],
            ['100', '1', '0', '0'],
          ],
        },
      },
      {
        id: 'y1-c1-n2',
        heading: {
          bm: 'Membanding dan Menyusun Nombor',
          en: 'Comparing and Ordering Numbers',
        },
        body: {
          bm: 'Untuk membandingkan dua nombor dua digit, bandingkan digit di nilai tempat puluh terlebih dahulu. Jika digit puluhnya sama, barulah bandingkan digit sa.',
          en: 'To compare two two-digit numbers, compare the tens digits first. If the tens digits are equal, compare the ones digits.',
        },
        formula: '29 < 42 < 64',
        keyPoints: [
          {
            bm: 'Tertib menaik bermaksud susunan daripada nombor terkecil kepada terbesar.',
            en: 'Ascending order means arranging from the smallest number to the largest.',
          },
          {
            bm: 'Tertib menurun bermaksud susunan daripada nombor terbesar kepada terkecil.',
            en: 'Descending order means arranging from the largest number to the smallest.',
          },
        ],
      },
      {
        id: 'y1-c1-n3',
        heading: {
          bm: 'Membundar kepada Puluh Terdekat dan Pola Nombor',
          en: 'Rounding to the Nearest Ten and Number Patterns',
        },
        body: {
          bm: 'Lihat digit di tempat sa semasa membundarkan kepada puluh terdekat. Jika digit sa ialah 0, 1, 2, 3, atau 4, bundar ke bawah (puluh kekal). Jika digit sa ialah 5, 6, 7, 8, atau 9, bundar ke atas (puluh bertambah 1).',
          en: 'Look at the ones digit when rounding to the nearest ten. If the ones digit is 0, 1, 2, 3, or 4, round down (keep the tens digit). If the ones digit is 5, 6, 7, 8, or 9, round up (add 1 to the tens digit).',
        },
        formula: '67 ≈ 70,  74 ≈ 70',
        keyPoints: [
          {
            bm: 'Pola nombor membilang menaik atau menurun secara seragam seperti membilang dua-dua, lima-lima, atau sepuluh-sepuluh.',
            en: 'Number patterns count up or down uniformly, such as skip counting in twos, fives, or tens.',
          },
          {
            bm: 'Contoh pola menaik empat-empat: 14, 18, 22, 26, 30.',
            en: 'Example of counting up in fours: 14, 18, 22, 26, 30.',
          },
        ],
      },
    ],
    workedExamples: [
      {
        id: 'y1-c1-ex1',
        title: {
          bm: 'Cerakin Nombor Mengikut Nilai Tempat dan Nilai Digit',
          en: 'Partition a Number by Place Value and Digit Value',
        },
        problem: {
          bm: 'Nyatakan nilai tempat dan nilai digit bagi setiap digit dalam nombor 58, kemudian cerakinkan mengikut nilai digit.',
          en: 'State the place value and digit value of each digit in 58, then partition it by digit value.',
        },
        problemMath: '58',
        tpLevel: 2,
        steps: [
          {
            title: { bm: 'Kenal pasti digit puluh', en: 'Identify the tens digit' },
            math: '5 → 50',
            explanation: {
              bm: 'Digit 5 berada di tempat puluh, maka nilai digitnya ialah 50.',
              en: 'The digit 5 is in the tens place, so its digit value is 50.',
            },
          },
          {
            title: { bm: 'Kenal pasti digit sa', en: 'Identify the ones digit' },
            math: '8 → 8',
            explanation: {
              bm: 'Digit 8 berada di tempat sa, maka nilai digitnya ialah 8.',
              en: 'The digit 8 is in the ones place, so its digit value is 8.',
            },
          },
          {
            title: { bm: 'Tulis cerakinan', en: 'Write the partition' },
            math: '58 = 50 + 8',
            explanation: {
              bm: 'Gabungkan nilai digit puluh dan nilai digit sa dengan tanda tambah.',
              en: 'Combine the tens digit value and ones digit value with a plus sign.',
            },
            markHint: { bm: '1 markah untuk cerakinan tepat', en: '1 mark for accurate partition' },
          },
        ],
        finalAnswer: {
          bm: '5 puluh + 8 sa atau 50 + 8',
          en: '5 tens + 8 ones or 50 + 8',
        },
        finalMath: '58 = 50 + 8',
      },
      {
        id: 'y1-c1-ex2',
        title: {
          bm: 'Menyusun Nombor dalam Tertib Menaik',
          en: 'Arranging Numbers in Ascending Order',
        },
        problem: {
          bm: 'Susun nombor 42, 29, 64, dan 35 mengikut tertib menaik.',
          en: 'Arrange 42, 29, 64, and 35 in ascending order.',
        },
        tpLevel: 3,
        steps: [
          {
            title: { bm: 'Bandingkan digit puluh', en: 'Compare the tens digits' },
            math: '2 < 3 < 4 < 6',
            explanation: {
              bm: 'Digit puluh masing-masing ialah 4, 2, 6, dan 3. Digit terkecil ialah 2 dan terbesar ialah 6.',
              en: 'The tens digits are 4, 2, 6, and 3. The smallest is 2 and the largest is 6.',
            },
          },
          {
            title: { bm: 'Susun dari kecil ke besar', en: 'Order from smallest to largest' },
            math: '29, 35, 42, 64',
            explanation: {
              bm: 'Tulis nombor bermula daripada puluh terkecil hingga puluh terbesar.',
              en: 'Write the numbers starting from the smallest tens to the largest tens.',
            },
          },
        ],
        finalAnswer: { bm: '29, 35, 42, 64', en: '29, 35, 42, 64' },
        finalMath: '29, 35, 42, 64',
      },
      {
        id: 'y1-c1-ex3',
        title: {
          bm: 'Membundar dan Melengkapkan Pola Nombor',
          en: 'Rounding and Completing a Number Pattern',
        },
        problem: {
          bm: 'Bundarkan 67 kepada puluh terdekat dan lengkapkan pola: 15, 20, 25, __, 35.',
          en: 'Round 67 to the nearest ten and complete the pattern: 15, 20, 25, __, 35.',
        },
        tpLevel: 5,
        steps: [
          {
            title: { bm: 'Bundarkan 67', en: 'Round 67' },
            math: '67 → 70',
            explanation: {
              bm: 'Digit sa ialah 7 (5 atau lebih), jadi bundar ke atas daripada 6 puluh menjadi 7 puluh (70).',
              en: 'The ones digit is 7 (5 or more), so round up from 6 tens to 7 tens (70).',
            },
          },
          {
            title: { bm: 'Cari aturan pola', en: 'Find the pattern rule' },
            math: '20 - 15 = 5,  25 + 5 = 30',
            explanation: {
              bm: 'Nombor bertambah 5 setiap langkah. Tambah 5 kepada 25 untuk mendapat 30.',
              en: 'The numbers increase by 5 at each step. Add 5 to 25 to get 30.',
            },
          },
        ],
        finalAnswer: {
          bm: '67 dibundarkan menjadi 70; nombor yang tertinggal ialah 30.',
          en: '67 rounds to 70; the missing number is 30.',
        },
        finalMath: '70, 30',
      },
    ],
    tips: [
      {
        id: 'y1-c1-t1',
        kind: 'tip',
        title: { bm: 'Semak Digit Puluh Dahulu', en: 'Check the Tens Digit First' },
        content: {
          bm: 'Apabila membandingkan nombor dua digit, sentiasa lihat digit puluh di sebelah kiri sebelum melihat digit sa.',
          en: 'When comparing two-digit numbers, always look at the tens digit on the left before checking the ones digit.',
        },
        example: '71 > 69',
      },
      {
        id: 'y1-c1-t2',
        kind: 'mistake',
        title: { bm: 'Keliru Nilai Tempat dengan Nilai Digit', en: 'Confusing Place Value with Digit Value' },
        content: {
          bm: 'Soalan nilai tempat memerlukan jawapan perkataan seperti "puluh" atau "sa", bukan angka seperti "60".',
          en: 'A place value question asks for words like "tens" or "ones", not a number like "60".',
        },
        example: '63 = 60 + 3',
      },
      {
        id: 'y1-c1-t3',
        kind: 'kbat',
        title: { bm: 'Membina Nombor Terbesar dan Terkecil', en: 'Forming the Largest and Smallest Numbers' },
        content: {
          bm: 'Daripada kad angka 3 dan 8, letakkan digit lebih besar di tempat puluh untuk nombor terbesar (83), dan digit lebih kecil di tempat puluh untuk nombor terkecil (38).',
          en: 'From number cards 3 and 8, put the larger digit in the tens place for the largest number (83), and the smaller digit in the tens place for the smallest number (38).',
        },
        example: '83 > 38',
      },
    ],
    flashcards: [
      {
        id: 'y1-c1-fc1',
        front: { bm: 'Apakah nilai tempat bagi digit 7 dalam 74?', en: 'What is the place value of digit 7 in 74?' },
        frontMath: '74',
        back: { bm: 'Puluh', en: 'Tens' },
        hint: { bm: 'Digit pertama dari kiri bagi nombor dua digit.', en: 'The first digit from the left in a two-digit number.' },
      },
      {
        id: 'y1-c1-fc2',
        front: { bm: 'Apakah nilai digit bagi 5 dalam 59?', en: 'What is the digit value of 5 in 59?' },
        frontMath: '59',
        back: { bm: '50', en: '50' },
        backMath: '50',
        hint: { bm: '5 puluh bersamaan lima puluh.', en: '5 tens equals fifty.' },
      },
      {
        id: 'y1-c1-fc3',
        front: { bm: 'Bundarkan 35 kepada puluh terdekat.', en: 'Round 35 to the nearest ten.' },
        frontMath: '35 ≈ ?',
        back: { bm: '40', en: '40' },
        backMath: '40',
        hint: { bm: 'Digit sa ialah 5, jadi bundar ke atas.', en: 'The ones digit is 5, so round up.' },
      },
      {
        id: 'y1-c1-fc4',
        front: { bm: 'Apakah nombor dua digit yang paling kecil?', en: 'What is the smallest two-digit number?' },
        back: { bm: '10', en: '10' },
        backMath: '10',
        hint: { bm: 'Nombor selepas 9.', en: 'The number right after 9.' },
      },
    ],
    quiz: [
      {
        id: 'y1-c1-q1',
        tpLevel: 2,
        prompt: {
          bm: 'Apakah nilai tempat bagi digit 8 dalam nombor 84?',
          en: 'What is the place value of digit 8 in the number 84?',
        },
        promptMath: '84',
        options: [
          { bm: 'Puluh', en: 'Tens' },
          { bm: 'Sa', en: 'Ones' },
          { bm: 'Ratus', en: 'Hundreds' },
          { bm: 'Ribu', en: 'Thousands' },
        ],
        correctIndex: 0,
        explanation: {
          bm: '84 terdiri daripada 8 puluh dan 4 sa, maka digit 8 berada di nilai tempat puluh.',
          en: '84 consists of 8 tens and 4 ones, so digit 8 is in the tens place.',
        },
        steps: [
          { bm: 'Pisahkan 84 kepada puluh dan sa: 8 puluh, 4 sa.', en: 'Split 84 into tens and ones: 8 tens, 4 ones.' },
          { bm: 'Digit 8 berada di tempat puluh.', en: 'Digit 8 is in the tens place.' },
        ],
      },
      {
        id: 'y1-c1-q2',
        tpLevel: 3,
        prompt: {
          bm: 'Apakah nilai digit bagi 6 dalam nombor 96?',
          en: 'What is the digit value of 6 in the number 96?',
        },
        promptMath: '96',
        options: [
          { bm: '60', en: '60' },
          { bm: '6', en: '6' },
          { bm: '90', en: '90' },
          { bm: '9', en: '9' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Digit 6 berada di tempat sa, maka nilai digitnya ialah 6.',
          en: 'Digit 6 is in the ones place, so its digit value is 6.',
        },
        steps: [
          { bm: 'Kenal pasti tempat digit 6: tempat sa.', en: 'Identify the place of digit 6: ones place.' },
          { bm: '6 sa mempunyai nilai digit 6.', en: '6 ones has a digit value of 6.' },
        ],
      },
      {
        id: 'y1-c1-q3',
        tpLevel: 3,
        prompt: {
          bm: 'Antara berikut, nombor manakah terletak di antara 48 dan 52?',
          en: 'Which of the following numbers lies between 48 and 52?',
        },
        options: [
          { bm: '47', en: '47' },
          { bm: '50', en: '50' },
          { bm: '53', en: '53' },
          { bm: '45', en: '45' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Nombor di antara 48 dan 52 ialah 49, 50, dan 51. Maka 50 adalah tepat.',
          en: 'The numbers between 48 and 52 are 49, 50, and 51. Thus 50 is correct.',
        },
        steps: [
          { bm: 'Senaraikan nombor dari 48 hingga 52: 48, 49, 50, 51, 52.', en: 'List the numbers from 48 to 52: 48, 49, 50, 51, 52.' },
          { bm: 'Pilih nombor yang ada dalam pilihan: 50.', en: 'Choose the number shown in the options: 50.' },
        ],
      },
      {
        id: 'y1-c1-q4',
        tpLevel: 4,
        prompt: {
          bm: 'Bundarkan 74 kepada puluh terdekat.',
          en: 'Round 74 to the nearest ten.',
        },
        promptMath: '74 ≈ ?',
        options: [
          { bm: '70', en: '70' },
          { bm: '75', en: '75' },
          { bm: '80', en: '80' },
          { bm: '60', en: '60' },
        ],
        correctIndex: 0,
        explanation: {
          bm: 'Digit sa bagi 74 ialah 4 (kurang daripada 5), jadi 74 dibundarkan ke bawah menjadi 70.',
          en: 'The ones digit of 74 is 4 (less than 5), so 74 rounds down to 70.',
        },
        steps: [
          { bm: 'Perhatikan digit sa: 4.', en: 'Observe the ones digit: 4.' },
          { bm: 'Oleh sebab 4 < 5, bundar ke bawah menjadi 70.', en: 'Since 4 < 5, round down to 70.' },
        ],
      },
      {
        id: 'y1-c1-q5',
        tpLevel: 5,
        prompt: {
          bm: 'Lengkapkan pola nombor berikut: 14, 18, 22, __, 30.',
          en: 'Complete the following number pattern: 14, 18, 22, __, 30.',
        },
        promptMath: '14, 18, 22, __, 30',
        options: [
          { bm: '24', en: '24' },
          { bm: '25', en: '25' },
          { bm: '26', en: '26' },
          { bm: '28', en: '28' },
        ],
        correctIndex: 2,
        explanation: {
          bm: 'Setiap nombor bertambah 4: 22 + 4 = 26, dan 26 + 4 = 30.',
          en: 'Each number increases by 4: 22 + 4 = 26, and 26 + 4 = 30.',
        },
        steps: [
          { bm: 'Cari beza antara dua nombor berturutan: 18 - 14 = 4.', en: 'Find the difference between consecutive numbers: 18 - 14 = 4.' },
          { bm: 'Tambah 4 kepada 22: 22 + 4 = 26.', en: 'Add 4 to 22: 22 + 4 = 26.' },
        ],
      },
    ],
  },

  // 2. Basic Addition & Subtraction
  {
    id: 'y1-c2',
    year: 1,
    strandId: 'numbers',
    kssrArea: 'numbers-ops',
    labId: 'place-value',
    dskpCode: '2.1 – 2.6',
    title: {
      bm: 'Tambah dan Tolak Asas',
      en: 'Basic Addition & Subtraction',
    },
    subtitle: {
      bm: 'Penambahan dan penolakan dalam lingkungan 100 serta tambah dan tolak berturut-turut.',
      en: 'Addition and subtraction within 100, plus repeated addition and repeated subtraction.',
    },
    learningObjectives: [
      {
        bm: 'Menambah dua nombor dalam lingkungan 100 tanpa mengumpul semula dan dengan mengumpul semula.',
        en: 'Add two numbers within 100 without regrouping and with regrouping.',
      },
      {
        bm: 'Menolak dua nombor dalam lingkungan 100 tanpa mengumpul semula dan dengan mengumpul semula.',
        en: 'Subtract two numbers within 100 without regrouping and with regrouping.',
      },
      {
        bm: 'Menulis ayat matematik tambah berulang (dua-dua, lima-lima, sepuluh-sepuluh) dan tolak berturut-turut.',
        en: 'Write mathematical sentences for repeated addition (twos, fives, tens) and repeated subtraction.',
      },
      {
        bm: 'Menyelesaikan masalah harian mudah melibatkan tambah dan tolak.',
        en: 'Solve simple daily problems involving addition and subtraction.',
      },
    ],
    estimatedMinutes: 30,
    notes: [
      {
        id: 'y1-c2-n1',
        heading: {
          bm: 'Tambah dengan Mengumpul Semula',
          en: 'Addition with Regrouping',
        },
        body: {
          bm: 'Susun nombor dalam bentuk lazim mengikut nilai tempat sa dan puluh. Tambah digit sa dahulu. Jika jumlah sa ialah 10 atau lebih, kumpul semula 10 sa menjadi 1 puluh dan bawa ke lajur puluh.',
          en: 'Align numbers in vertical form by ones and tens. Add the ones digits first. If the sum of the ones is 10 or more, regroup 10 ones into 1 ten and carry it to the tens column.',
        },
        formula: '38 + 25 = 63',
        keyPoints: [
          {
            bm: '8 sa + 5 sa = 13 sa = 1 puluh + 3 sa.',
            en: '8 ones + 5 ones = 13 ones = 1 ten + 3 ones.',
          },
          {
            bm: 'Tambah 1 puluh yang dibawa: 1 + 3 + 2 = 6 puluh.',
            en: 'Add the carried 1 ten: 1 + 3 + 2 = 6 tens.',
          },
        ],
        lazim: {
          operator: '+',
          top: '38',
          bottom: '25',
          result: '63',
          carry: '1 ',
          caption: {
            bm: 'Bentuk lazim tambah: 8 + 5 = 13 (bawa 1 ke puluh)',
            en: 'Vertical addition: 8 + 5 = 13 (carry 1 to tens)',
          },
        },
      },
      {
        id: 'y1-c2-n2',
        heading: {
          bm: 'Tolak dengan Mengumpul Semula',
          en: 'Subtraction with Regrouping',
        },
        body: {
          bm: 'Semasa menolak dalam bentuk lazim, tolak digit sa dahulu. Jika digit sa di atas lebih kecil daripada di bawah, pinjam 1 puluh (bersamaan 10 sa) daripada tempat puluh sebelum menolak.',
          en: 'When subtracting in vertical form, subtract the ones digits first. If the top ones digit is smaller than the bottom one, borrow 1 ten (10 ones) from the tens place before subtracting.',
        },
        formula: '54 - 19 = 35',
        keyPoints: [
          {
            bm: '4 tidak cukup untuk menolak 9, jadi pinjam 1 puluh daripada 5 puluh supaya menjadi 4 puluh 14 sa.',
            en: '4 is too small to subtract 9, so borrow 1 ten from 5 tens to make 4 tens 14 ones.',
          },
          {
            bm: '14 - 9 = 5 di tempat sa, kemudian 4 - 1 = 3 di tempat puluh.',
            en: '14 - 9 = 5 in the ones place, then 4 - 1 = 3 in the tens place.',
          },
        ],
        lazim: {
          operator: '-',
          top: '54',
          bottom: '19',
          result: '35',
          caption: {
            bm: 'Bentuk lazim tolak: 54 - 19 = 35',
            en: 'Vertical subtraction: 54 - 19 = 35',
          },
        },
      },
      {
        id: 'y1-c2-n3',
        heading: {
          bm: 'Tambah Berulang dan Tolak Berturut-turut',
          en: 'Repeated Addition and Repeated Subtraction',
        },
        body: {
          bm: 'Tambah berulang ialah penambahan nombor yang sama berulang kali, yang menjadi asas kepada pendaraban. Tolak berturut-turut pula ialah penolakan nombor yang sama sehingga baki menjadi sifar.',
          en: 'Repeated addition is adding the same number multiple times, which forms the basis of multiplication. Repeated subtraction is subtracting the same number until zero remains.',
        },
        formula: '2 + 2 + 2 = 6,  10 - 5 - 5 = 0',
        keyPoints: [
          {
            bm: '3 kumpulan dua-dua ialah 2 + 2 + 2 = 6.',
            en: '3 groups of twos is 2 + 2 + 2 = 6.',
          },
          {
            bm: '10 ditolak 5 sebanyak 2 kali menghasilkan 0.',
            en: 'Subtracting 5 from 10 two times gives 0.',
          },
        ],
      },
    ],
    workedExamples: [
      {
        id: 'y1-c2-ex1',
        title: {
          bm: 'Tambah dengan Mengumpul Semula',
          en: 'Addition with Regrouping',
        },
        problem: {
          bm: 'Hitung hasil tambah 47 dan 26.',
          en: 'Calculate the sum of 47 and 26.',
        },
        problemMath: '47 + 26 = ?',
        tpLevel: 3,
        steps: [
          {
            title: { bm: 'Tambah tempat sa', en: 'Add the ones place' },
            math: '7 + 6 = 13',
            explanation: {
              bm: 'Tulis 3 di tempat sa dan bawa 1 puluh ke tempat puluh.',
              en: 'Write 3 in the ones place and carry 1 ten to the tens place.',
            },
          },
          {
            title: { bm: 'Tambah tempat puluh', en: 'Add the tens place' },
            math: '1 + 4 + 2 = 7',
            explanation: {
              bm: 'Jumlahkan puluh yang dibawa bersama 4 dan 2 untuk mendapat 7 puluh.',
              en: 'Add the carried ten together with 4 and 2 to get 7 tens.',
            },
            markHint: { bm: '1 markah bentuk lazim betul', en: '1 mark for correct vertical working' },
          },
        ],
        finalAnswer: { bm: '73', en: '73' },
        finalMath: '47 + 26 = 73',
      },
      {
        id: 'y1-c2-ex2',
        title: {
          bm: 'Tolak dengan Mengumpul Semula',
          en: 'Subtraction with Regrouping',
        },
        problem: {
          bm: 'Cari beza antara 62 dengan 28.',
          en: 'Find the difference between 62 and 28.',
        },
        problemMath: '62 - 28 = ?',
        tpLevel: 4,
        steps: [
          {
            title: { bm: 'Kumpul semula 1 puluh', en: 'Regroup 1 ten' },
            math: '62 = 50 + 12',
            explanation: {
              bm: 'Pinjam 1 puluh daripada 6 puluh supaya tempat sa menjadi 12 dan tempat puluh tinggal 5.',
              en: 'Borrow 1 ten from 6 tens so the ones become 12 and the tens become 5.',
            },
          },
          {
            title: { bm: 'Tolak sa dan puluh', en: 'Subtract ones and tens' },
            math: '12 - 8 = 4,  5 - 2 = 3',
            explanation: {
              bm: 'Tolak 8 daripada 12 untuk mendapat 4 sa, kemudian 5 tolak 2 untuk mendapat 3 puluh.',
              en: 'Subtract 8 from 12 to get 4 ones, then 5 minus 2 to get 3 tens.',
            },
          },
        ],
        finalAnswer: { bm: '34', en: '34' },
        finalMath: '62 - 28 = 34',
      },
      {
        id: 'y1-c2-ex3',
        title: {
          bm: 'Masalah Cerita Dua Langkah',
          en: 'Two-Step Word Problem',
        },
        problem: {
          bm: 'Ali ada 35 biji guli. Siti memberinya 18 biji guli lagi. Kemudian Ali memberikan 12 biji guli kepada Bala. Berapakah baki guli Ali?',
          en: 'Ali has 35 marbles. Siti gives him 18 more marbles. Then Ali gives 12 marbles to Bala. How many marbles does Ali have left?',
        },
        tpLevel: 5,
        steps: [
          {
            title: { bm: 'Tambah guli daripada Siti', en: 'Add marbles from Siti' },
            math: '35 + 18 = 53',
            explanation: {
              bm: 'Jumlah guli Ali selepas menerima daripada Siti ialah 53 biji.',
              en: 'Ali has 53 marbles after receiving some from Siti.',
            },
          },
          {
            title: { bm: 'Tolak guli yang diberi kepada Bala', en: 'Subtract marbles given to Bala' },
            math: '53 - 12 = 41',
            explanation: {
              bm: 'Tolak 12 daripada 53 untuk mencari baki guli Ali.',
              en: 'Subtract 12 from 53 to find the remaining marbles.',
            },
          },
        ],
        finalAnswer: { bm: '41 biji guli', en: '41 marbles' },
        finalMath: '41',
      },
    ],
    tips: [
      {
        id: 'y1-c2-t1',
        kind: 'tip',
        title: { bm: 'Susun Mengikut Lajur', en: 'Align by Columns' },
        content: {
          bm: 'Pastikan digit sa lurus dengan sa, dan digit puluh lurus dengan puluh sebelum mengira bentuk lazim.',
          en: 'Make sure ones digits line up with ones, and tens digits line up with tens before calculating vertically.',
        },
        example: '38 + 25 = 63',
      },
      {
        id: 'y1-c2-t2',
        kind: 'mistake',
        title: { bm: 'Menolak Songsang di Tempat Sa', en: 'Subtracting Upside Down in Ones' },
        content: {
          bm: 'Untuk 62 - 28, jangan buat 8 - 2 = 6. Sentiasa tolak nombor bawah daripada nombor atas dengan mengumpul semula.',
          en: 'For 62 - 28, do not calculate 8 - 2 = 6. Always subtract the bottom digit from the top digit by regrouping.',
        },
        example: '62 - 28 = 34',
      },
      {
        id: 'y1-c2-t3',
        kind: 'kbat',
        title: { bm: 'Mencari Nombor Anu', en: 'Finding an Unknown Number' },
        content: {
          bm: 'Jika 27 + __ = 45, gunakan operasi tolak terbalik: 45 - 27 = 18 untuk mencari nilai yang tertinggal.',
          en: 'If 27 + __ = 45, use inverse subtraction: 45 - 27 = 18 to find the missing value.',
        },
        example: '27 + 18 = 45',
      },
    ],
    flashcards: [
      {
        id: 'y1-c2-fc1',
        front: { bm: 'Apakah hasil tambah 9 + 7?', en: 'What is the sum of 9 + 7?' },
        frontMath: '9 + 7 = ?',
        back: { bm: '16', en: '16' },
        backMath: '16',
        hint: { bm: 'Genapkan 9 menjadi 10 dengan mengambil 1 daripada 7.', en: 'Make 9 into 10 by taking 1 from 7.' },
      },
      {
        id: 'y1-c2-fc2',
        front: { bm: 'Kira 45 + 15.', en: 'Calculate 45 + 15.' },
        frontMath: '45 + 15 = ?',
        back: { bm: '60', en: '60' },
        backMath: '60',
        hint: { bm: '5 + 5 = 10, bawa 1 puluh.', en: '5 + 5 = 10, carry 1 ten.' },
      },
      {
        id: 'y1-c2-fc3',
        front: { bm: 'Kira 50 - 16.', en: 'Calculate 50 - 16.' },
        frontMath: '50 - 16 = ?',
        back: { bm: '34', en: '34' },
        backMath: '34',
        hint: { bm: 'Pinjam 1 puluh daripada 5 puluh menjadi 10 sa.', en: 'Borrow 1 ten from 5 tens to make 10 ones.' },
      },
      {
        id: 'y1-c2-fc4',
        front: { bm: 'Tulis jumlah bagi 4 + 4 + 4.', en: 'Write the total of 4 + 4 + 4.' },
        frontMath: '4 + 4 + 4 = ?',
        back: { bm: '12', en: '12' },
        backMath: '12',
        hint: { bm: 'Tambah berulang empat-empat sebanyak 3 kali.', en: 'Repeated addition of 4 three times.' },
      },
    ],
    quiz: [
      {
        id: 'y1-c2-q1',
        tpLevel: 2,
        prompt: { bm: 'Hitung 34 + 25.', en: 'Calculate 34 + 25.' },
        promptMath: '34 + 25 = ?',
        options: [
          { bm: '58', en: '58' },
          { bm: '59', en: '59' },
          { bm: '69', en: '69' },
          { bm: '19', en: '19' },
        ],
        correctIndex: 1,
        explanation: {
          bm: '4 + 5 = 9 sa dan 3 + 2 = 5 puluh, maka jawapannya ialah 59.',
          en: '4 + 5 = 9 ones and 3 + 2 = 5 tens, so the answer is 59.',
        },
        steps: [
          { bm: 'Tambah sa: 4 + 5 = 9.', en: 'Add ones: 4 + 5 = 9.' },
          { bm: 'Tambah puluh: 3 + 2 = 5. Jawapan: 59.', en: 'Add tens: 3 + 2 = 5. Answer: 59.' },
        ],
      },
      {
        id: 'y1-c2-q2',
        tpLevel: 3,
        prompt: { bm: 'Cari hasil tambah bagi 48 + 37.', en: 'Find the sum of 48 + 37.' },
        promptMath: '48 + 37 = ?',
        options: [
          { bm: '75', en: '75' },
          { bm: '85', en: '85' },
          { bm: '86', en: '86' },
          { bm: '71', en: '71' },
        ],
        correctIndex: 1,
        explanation: {
          bm: '8 + 7 = 15 (tulis 5, bawa 1). 1 + 4 + 3 = 8. Jumlahnya ialah 85.',
          en: '8 + 7 = 15 (write 5, carry 1). 1 + 4 + 3 = 8. The total is 85.',
        },
        steps: [
          { bm: 'Tambah sa: 8 + 7 = 15 (bawa 1 puluh).', en: 'Add ones: 8 + 7 = 15 (carry 1 ten).' },
          { bm: 'Tambah puluh: 1 + 4 + 3 = 8. Jawapan: 85.', en: 'Add tens: 1 + 4 + 3 = 8. Answer: 85.' },
        ],
      },
      {
        id: 'y1-c2-q3',
        tpLevel: 3,
        prompt: { bm: 'Kira 73 - 26.', en: 'Calculate 73 - 26.' },
        promptMath: '73 - 26 = ?',
        options: [
          { bm: '47', en: '47' },
          { bm: '53', en: '53' },
          { bm: '57', en: '57' },
          { bm: '43', en: '43' },
        ],
        correctIndex: 0,
        explanation: {
          bm: 'Pinjam 1 puluh daripada 7 menjadi 6 puluh 13 sa. 13 - 6 = 7 dan 6 - 2 = 4, maka 47.',
          en: 'Borrow 1 ten from 7 to make 6 tens 13 ones. 13 - 6 = 7 and 6 - 2 = 4, giving 47.',
        },
        steps: [
          { bm: 'Kumpul semula 73 menjadi 6 puluh 13 sa.', en: 'Regroup 73 into 6 tens 13 ones.' },
          { bm: '13 - 6 = 7; 6 - 2 = 4. Jawapan: 47.', en: '13 - 6 = 7; 6 - 2 = 4. Answer: 47.' },
        ],
      },
      {
        id: 'y1-c2-q4',
        tpLevel: 4,
        prompt: {
          bm: 'Cari nombor yang tertinggal: 26 + __ = 61.',
          en: 'Find the missing number: 26 + __ = 61.',
        },
        promptMath: '26 + __ = 61',
        options: [
          { bm: '35', en: '35' },
          { bm: '45', en: '45' },
          { bm: '37', en: '37' },
          { bm: '87', en: '87' },
        ],
        correctIndex: 0,
        explanation: {
          bm: 'Gunakan operasi tolak: 61 - 26 = 35. Semak: 26 + 35 = 61.',
          en: 'Use subtraction: 61 - 26 = 35. Check: 26 + 35 = 61.',
        },
        steps: [
          { bm: 'Tulis ayat matematik terbalik: 61 - 26.', en: 'Write the inverse sentence: 61 - 26.' },
          { bm: '11 - 6 = 5 dan 5 - 2 = 3, maka jawapannya 35.', en: '11 - 6 = 5 and 5 - 2 = 3, so the answer is 35.' },
        ],
      },
      {
        id: 'y1-c2-q5',
        tpLevel: 5,
        prompt: {
          bm: 'Sebuah bakul ada 42 biji epal. 15 biji telah dimakan dan 10 biji lagi ditambah. Berapakah bilangan epal sekarang?',
          en: 'A basket has 42 apples. 15 are eaten and 10 more are added. How many apples are there now?',
        },
        options: [
          { bm: '27', en: '27' },
          { bm: '37', en: '37' },
          { bm: '47', en: '47' },
          { bm: '67', en: '67' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Mula-mula tolak epal yang dimakan: 42 - 15 = 27. Kemudian tambah 10: 27 + 10 = 37.',
          en: 'First subtract the eaten apples: 42 - 15 = 27. Then add 10: 27 + 10 = 37.',
        },
        steps: [
          { bm: '42 - 15 = 27 biji epal.', en: '42 - 15 = 27 apples.' },
          { bm: '27 + 10 = 37 biji epal.', en: '27 + 10 = 37 apples.' },
        ],
      },
    ],
  },

  // 3. Fractions 1/2 & 1/4
  {
    id: 'y1-c3',
    year: 1,
    strandId: 'fractions',
    kssrArea: 'numbers-ops',
    labId: 'fractions',
    dskpCode: '3.1 – 3.2',
    title: {
      bm: 'Pecahan: Satu Perdua dan Satu Perempat',
      en: 'Fractions: Halves & Quarters',
    },
    subtitle: {
      bm: 'Mengenal pasti satu perdua, satu perempat, dua perempat, dan tiga perempat daripada bahagian sama besar.',
      en: 'Identifying one half, one quarter, two quarters, and three quarters of equal parts.',
    },
    learningObjectives: [
      {
        bm: 'Mengenal pasti bahagian yang dibahagikan sama besar daripada satu keseluruhan.',
        en: 'Identify equal parts from a whole object or shape.',
      },
      {
        bm: 'Menyebut dan menulis pecahan satu perdua, satu perempat, dua perempat, dan tiga perempat.',
        en: 'Name and write one over two, one over four, two over four, and three over four.',
      },
      {
        bm: 'Menyelesaikan masalah harian mudah yang melibatkan pecahan.',
        en: 'Solve simple daily problems involving fractions.',
      },
    ],
    estimatedMinutes: 20,
    notes: [
      {
        id: 'y1-c3-n1',
        heading: {
          bm: 'Konsep Bahagian Sama Besar dan Satu Perdua',
          en: 'Equal Parts and One Half',
        },
        body: {
          bm: 'Pecahan hanya wujud apabila satu objek atau bentuk dibahagikan kepada bahagian yang sama besar. Satu daripada dua bahagian yang sama besar disebut satu perdua atau setengah.',
          en: 'Fractions only apply when an object or shape is divided into equal parts. One out of two equal parts is called one half (one over two).',
        },
        formula: 'frac(1,2)',
        keyPoints: [
          {
            bm: 'Nombor di atas (pengangka) menunjukkan bahagian yang dipilih atau berlorek.',
            en: 'The top number (numerator) shows the chosen or shaded parts.',
          },
          {
            bm: 'Nombor di bawah (penyebut) menunjukkan jumlah semua bahagian sama besar.',
            en: 'The bottom number (denominator) shows the total number of equal parts.',
          },
        ],
      },
      {
        id: 'y1-c3-n2',
        heading: {
          bm: 'Satu Perempat, Dua Perempat dan Tiga Perempat',
          en: 'One Quarter, Two Quarters and Three Quarters',
        },
        body: {
          bm: 'Apabila satu keseluruhan dibahagikan kepada 4 bahagian sama besar, setiap satu bahagian ialah satu perempat. Dua bahagian ialah dua perempat, dan tiga bahagian ialah tiga perempat.',
          en: 'When a whole is divided into 4 equal parts, each part is one quarter (one over four). Two parts make two quarters, and three parts make three quarters.',
        },
        formula: 'frac(1,4),  frac(2,4),  frac(3,4)',
        table: {
          headers: [
            { bm: 'Pecahan', en: 'Fraction' },
            { bm: 'Bahagian Berlorek', en: 'Shaded Parts' },
            { bm: 'Jumlah Bahagian Sama Besar', en: 'Total Equal Parts' },
          ],
          rows: [
            ['frac(1,2)', '1', '2'],
            ['frac(1,4)', '1', '4'],
            ['frac(2,4)', '2', '4'],
            ['frac(3,4)', '3', '4'],
          ],
        },
      },
      {
        id: 'y1-c3-n3',
        heading: {
          bm: 'Kesamaan Setengah dan Dua Perempat',
          en: 'Equivalence of One Half and Two Quarters',
        },
        body: {
          bm: 'Dua bahagian daripada 4 bahagian sama besar meliputi separuh daripada keseluruhan bentuk. Oleh itu, dua perempat adalah sama nilai dengan satu perdua.',
          en: 'Two parts out of 4 equal parts cover half of the whole shape. Therefore, two quarters is equal in value to one half.',
        },
        formula: 'frac(2,4) = frac(1,2)',
        keyPoints: [
          {
            bm: 'Empat perempat bersamaan satu keseluruhan penuh.',
            en: 'Four quarters equals one whole.',
          },
        ],
      },
    ],
    workedExamples: [
      {
        id: 'y1-c3-ex1',
        title: {
          bm: 'Menentukan Pecahan Bahagian yang Dimakan',
          en: 'Determining the Fraction Eaten',
        },
        problem: {
          bm: 'Sebiji piza dipotong kepada 4 bahagian sama besar. Sara makan 1 bahagian. Apakah pecahan piza yang dimakan oleh Sara?',
          en: 'A pizza is cut into 4 equal slices. Sara eats 1 slice. What fraction of the pizza did Sara eat?',
        },
        tpLevel: 2,
        steps: [
          {
            title: { bm: 'Kira jumlah bahagian sama besar', en: 'Count total equal parts' },
            math: '4',
            explanation: {
              bm: 'Piza dipotong kepada 4 bahagian sama besar, jadi penyebut ialah 4.',
              en: 'The pizza is cut into 4 equal slices, so the denominator is 4.',
            },
          },
          {
            title: { bm: 'Tulis pecahan', en: 'Write the fraction' },
            math: 'frac(1,4)',
            explanation: {
              bm: 'Sara makan 1 daripada 4 bahagian, maka pecahannya ialah satu perempat.',
              en: 'Sara eats 1 out of 4 slices, so the fraction is one over four.',
            },
          },
        ],
        finalAnswer: { bm: 'Satu perempat', en: 'One quarter' },
        finalMath: 'frac(1,4)',
      },
      {
        id: 'y1-c3-ex2',
        title: {
          bm: 'Mencari Pecahan Baki Coklat',
          en: 'Finding the Remaining Fraction of Chocolate',
        },
        problem: {
          bm: 'Sekeping coklat mempunyai 4 petak sama besar. Amir makan 2 petak dan Hana makan 1 petak. Berapakah pecahan coklat yang tinggal?',
          en: 'A chocolate bar has 4 equal pieces. Amir eats 2 pieces and Hana eats 1 piece. What fraction of the chocolate bar is left?',
        },
        tpLevel: 5,
        steps: [
          {
            title: { bm: 'Kira jumlah petak yang dimakan', en: 'Count total pieces eaten' },
            math: '2 + 1 = 3',
            explanation: {
              bm: 'Sebanyak 3 daripada 4 petak telah dimakan oleh Amir dan Hana.',
              en: 'A total of 3 out of 4 pieces were eaten by Amir and Hana.',
            },
          },
          {
            title: { bm: 'Kira petak yang tinggal', en: 'Find the remaining pieces' },
            math: '4 - 3 = 1 → frac(1,4)',
            explanation: {
              bm: 'Tinggal 1 petak daripada 4 petak asal, iaitu satu perempat.',
              en: 'Only 1 piece out of the 4 original pieces remains, which is one quarter.',
            },
          },
        ],
        finalAnswer: { bm: 'Satu perempat', en: 'One quarter' },
        finalMath: 'frac(1,4)',
      },
    ],
    tips: [
      {
        id: 'y1-c3-t1',
        kind: 'tip',
        title: { bm: 'Pastikan Bahagian Sama Besar', en: 'Check for Equal Parts' },
        content: {
          bm: 'Sebelum menamakan pecahan, periksa dahulu sama ada semua bahagian dalam gambar rajah mempunyai saiz yang sama.',
          en: 'Before naming a fraction, check first whether all parts in the diagram have the exact same size.',
        },
        example: 'frac(1,2), frac(1,4)',
      },
      {
        id: 'y1-c3-t2',
        kind: 'mistake',
        title: { bm: 'Mengira Bahagian Tidak Berlorek Sebagai Penyebut', en: 'Using Unshaded Parts as Denominator' },
        content: {
          bm: 'Jika 1 daripada 4 bahagian berlorek, pecahannya ialah satu perempat, bukan satu pertiga. Penyebut ialah jumlah SEMUA bahagian.',
          en: 'If 1 out of 4 parts is shaded, the fraction is one over four, not one over three. The denominator is the total of ALL parts.',
        },
        example: 'frac(1,4)',
      },
      {
        id: 'y1-c3-t3',
        kind: 'kbat',
        title: { bm: 'Lipatan Kertas Membentuk Pecahan', en: 'Paper Folding Forms Fractions' },
        content: {
          bm: 'Melipat sekeping kertas sama rata sekali menghasilkan setengah, dan melipatnya sekali lagi menghasilkan empat bahagian suku.',
          en: 'Folding a sheet of paper evenly once makes halves, and folding it evenly once more makes four quarters.',
        },
        example: 'frac(2,4) = frac(1,2)',
      },
    ],
    flashcards: [
      {
        id: 'y1-c3-fc1',
        front: { bm: 'Apakah nama bagi pecahan ini?', en: 'What is the name of this fraction?' },
        frontMath: 'frac(1,2)',
        back: { bm: 'Satu perdua atau setengah', en: 'One over two or one half' },
        hint: { bm: '1 daripada 2 bahagian sama besar.', en: '1 out of 2 equal parts.' },
      },
      {
        id: 'y1-c3-fc2',
        front: { bm: 'Apakah nama bagi pecahan ini?', en: 'What is the name of this fraction?' },
        frontMath: 'frac(1,4)',
        back: { bm: 'Satu perempat atau suku', en: 'One over four or one quarter' },
        hint: { bm: '1 daripada 4 bahagian sama besar.', en: '1 out of 4 equal parts.' },
      },
      {
        id: 'y1-c3-fc3',
        front: { bm: 'Apakah nama bagi pecahan ini?', en: 'What is the name of this fraction?' },
        frontMath: 'frac(3,4)',
        back: { bm: 'Tiga perempat', en: 'Three quarters' },
        hint: { bm: '3 daripada 4 bahagian sama besar.', en: '3 out of 4 equal parts.' },
      },
      {
        id: 'y1-c3-fc4',
        front: { bm: 'Pecahan perempat manakah yang sama nilai dengan setengah?', en: 'Which quarter fraction equals one half?' },
        frontMath: 'frac(1,2) = ?',
        back: { bm: 'Dua perempat', en: 'Two quarters' },
        backMath: 'frac(2,4)',
        hint: { bm: 'Separuh daripada 4 bahagian ialah 2 bahagian.', en: 'Half of 4 parts is 2 parts.' },
      },
    ],
    quiz: [
      {
        id: 'y1-c3-q1',
        tpLevel: 2,
        prompt: {
          bm: 'Sebuah bulatan dibahagikan kepada 2 bahagian sama besar dan 1 bahagian dilorekkan. Apakah pecahan bahagian berlorek?',
          en: 'A circle is divided into 2 equal parts and 1 part is shaded. What fraction is shaded?',
        },
        options: [
          { bm: 'Satu perdua', en: 'One half' },
          { bm: 'Satu perempat', en: 'One quarter' },
          { bm: 'Dua perdua', en: 'Two halves' },
          { bm: 'Tiga perempat', en: 'Three quarters' },
        ],
        optionMaths: ['frac(1,2)', 'frac(1,4)', 'frac(2,2)', 'frac(3,4)'],
        correctIndex: 0,
        explanation: {
          bm: '1 daripada 2 bahagian sama besar dilorekkan, jadi pecahannya ialah satu perdua.',
          en: '1 out of 2 equal parts is shaded, so the fraction is one half.',
        },
        steps: [
          { bm: 'Bilangan bahagian berlorek = 1.', en: 'Number of shaded parts = 1.' },
          { bm: 'Jumlah bahagian sama besar = 2, maka jawapannya satu perdua.', en: 'Total equal parts = 2, so the answer is one over two.' },
        ],
      },
      {
        id: 'y1-c3-q2',
        tpLevel: 3,
        prompt: {
          bm: 'Sebuah segi empat sama dibahagikan kepada 4 bahagian sama besar. 3 bahagian dilorekkan. Apakah pecahan yang dilorekkan?',
          en: 'A square is divided into 4 equal parts. 3 parts are shaded. What fraction is shaded?',
        },
        options: [
          { bm: 'Satu pertiga', en: 'One third' },
          { bm: 'Satu perempat', en: 'One quarter' },
          { bm: 'Tiga perempat', en: 'Three quarters' },
          { bm: 'Empat pertiga', en: 'Four thirds' },
        ],
        optionMaths: ['frac(1,3)', 'frac(1,4)', 'frac(3,4)', 'frac(4,3)'],
        correctIndex: 2,
        explanation: {
          bm: '3 daripada 4 bahagian sama besar berlorek, iaitu tiga perempat.',
          en: '3 out of 4 equal parts are shaded, which is three quarters.',
        },
        steps: [
          { bm: 'Pengangka = 3 (bahagian berlorek).', en: 'Numerator = 3 (shaded parts).' },
          { bm: 'Penyebut = 4 (jumlah bahagian), maka tiga perempat.', en: 'Denominator = 4 (total parts), so three over four.' },
        ],
      },
      {
        id: 'y1-c3-q3',
        tpLevel: 4,
        prompt: {
          bm: 'Antara pecahan berikut, yang manakah sama nilai dengan satu perdua?',
          en: 'Which of the following fractions is equal in value to one half?',
        },
        promptMath: 'frac(1,2) = ?',
        options: [
          { bm: 'Satu perempat', en: 'One quarter' },
          { bm: 'Dua perempat', en: 'Two quarters' },
          { bm: 'Tiga perempat', en: 'Three quarters' },
          { bm: 'Satu pertiga', en: 'One third' },
        ],
        optionMaths: ['frac(1,4)', 'frac(2,4)', 'frac(3,4)', 'frac(1,3)'],
        correctIndex: 1,
        explanation: {
          bm: '2 bahagian daripada 4 bahagian adalah separuh daripada keseluruhan, iaitu sama dengan satu perdua.',
          en: '2 parts out of 4 parts is half of the whole, which equals one half.',
        },
        steps: [
          { bm: 'Separuh daripada 4 bahagian ialah 2.', en: 'Half of 4 parts is 2.' },
          { bm: 'Maka dua perempat sama nilai dengan satu perdua.', en: 'Therefore two quarters equals one half.' },
        ],
      },
      {
        id: 'y1-c3-q4',
        tpLevel: 5,
        prompt: {
          bm: 'Sebiji kek dipotong kepada 4 bahagian sama besar. Mei makan 1 bahagian dan Ali makan 2 bahagian. Berapakah pecahan kek yang tinggal?',
          en: 'A cake is cut into 4 equal slices. Mei eats 1 slice and Ali eats 2 slices. What fraction of the cake is left?',
        },
        options: [
          { bm: 'Satu perempat', en: 'One quarter' },
          { bm: 'Dua perempat', en: 'Two quarters' },
          { bm: 'Tiga perempat', en: 'Three quarters' },
          { bm: 'Empat perempat', en: 'Four quarters' },
        ],
        optionMaths: ['frac(1,4)', 'frac(2,4)', 'frac(3,4)', 'frac(4,4)'],
        correctIndex: 0,
        explanation: {
          bm: '1 + 2 = 3 bahagian dimakan. Baki yang tinggal ialah 4 - 3 = 1 daripada 4 bahagian, iaitu satu perempat.',
          en: '1 + 2 = 3 slices eaten. The remainder is 4 - 3 = 1 out of 4 slices, which is one quarter.',
        },
        steps: [
          { bm: 'Jumlah bahagian dimakan: 1 + 2 = 3.', en: 'Total slices eaten: 1 + 2 = 3.' },
          { bm: 'Baki: 4 - 3 = 1 daripada 4 bahagian, iaitu satu perempat.', en: 'Remaining: 4 - 3 = 1 out of 4 slices, or one quarter.' },
        ],
      },
    ],
  },

  // 4. Money <= RM10
  {
    id: 'y1-c4',
    year: 1,
    strandId: 'money',
    kssrArea: 'numbers-ops',
    labId: 'ringgit',
    dskpCode: '4.1 – 4.3',
    title: {
      bm: 'Wang Hingga RM10',
      en: 'Money up to RM10',
    },
    subtitle: {
      bm: 'Mengenal syiling dan wang kertas Malaysia, penukaran nilai, serta tambah dan tolak wang hingga RM10.',
      en: 'Recognising Malaysian coins and notes, value conversion, and adding and subtracting money up to RM10.',
    },
    learningObjectives: [
      {
        bm: 'Mengenal pasti duit syiling 5 sen, 10 sen, 20 sen, 50 sen serta wang kertas RM1, RM5, dan RM10.',
        en: 'Identify 5 sen, 10 sen, 20 sen, 50 sen coins and RM1, RM5, and RM10 banknotes.',
      },
      {
        bm: 'Menyatakan gabungan nilai wang yang setara hingga RM1 dan hingga RM10.',
        en: 'State equivalent combinations of money up to RM1 and up to RM10.',
      },
      {
        bm: 'Menambah dan menolak nilai wang dalam sen (hingga 100 sen) dan dalam ringgit (hingga RM10).',
        en: 'Add and subtract money values in sen (up to 100 sen) and in ringgit (up to RM10).',
      },
    ],
    estimatedMinutes: 25,
    notes: [
      {
        id: 'y1-c4-n1',
        heading: {
          bm: 'Syiling dan Wang Kertas Malaysia',
          en: 'Malaysian Coins and Banknotes',
        },
        body: {
          bm: 'Mata wang Malaysia terdiri daripada sen (duit syiling) dan ringgit atau RM (wang kertas). Syiling yang digunakan ialah 5 sen, 10 sen, 20 sen, dan 50 sen. Wang kertas sehingga RM10 ialah RM1, RM5, dan RM10.',
          en: 'Malaysian currency consists of sen (coins) and ringgit or RM (banknotes). The coins used are 5 sen, 10 sen, 20 sen, and 50 sen. Banknotes up to RM10 are RM1, RM5, and RM10.',
        },
        formula: '100 sen = RM1',
        table: {
          headers: [
            { bm: 'Nilai Wang', en: 'Money Value' },
            { bm: 'Gabungan Setara', en: 'Equivalent Combination' },
          ],
          rows: [
            ['10 sen', '5 sen + 5 sen'],
            ['20 sen', '10 sen + 10 sen'],
            ['50 sen', '20 sen + 20 sen + 10 sen'],
            ['RM1', '50 sen + 50 sen'],
            ['RM5', '5 × RM1'],
            ['RM10', 'RM5 + RM5'],
          ],
        },
      },
      {
        id: 'y1-c4-n2',
        heading: {
          bm: 'Tambah dan Tolak Wang',
          en: 'Adding and Subtracting Money',
        },
        body: {
          bm: 'Operasi tambah wang digunakan untuk mengira jumlah harga barang. Operasi tolak wang digunakan untuk mencari baki wang selepas membuat bayaran.',
          en: 'Addition of money is used to find the total price of items. Subtraction of money is used to find the change after making a payment.',
        },
        formula: 'RM10 - RM4 = RM6',
        lazim: {
          operator: '+',
          top: '55',
          bottom: '35',
          result: '90',
          carry: '1 ',
          caption: {
            bm: 'Tambah dalam sen: 55 sen + 35 sen = 90 sen',
            en: 'Addition in sen: 55 sen + 35 sen = 90 sen',
          },
        },
      },
      {
        id: 'y1-c4-n3',
        heading: {
          bm: 'Sumber Wang dan Menyimpan Wang',
          en: 'Sources of Money and Saving Money',
        },
        body: {
          bm: 'Murid boleh memperoleh wang daripada wang saku, duit raya atau hadiah, serta menjual hasil kraf. Menyimpan sebahagian wang di dalam tabung melatih sikap berjimat cermat.',
          en: 'Pupils can obtain money from pocket money, festive gifts, or selling crafts. Saving part of one’s money in a coin box builds thriftiness.',
        },
        keyPoints: [
          {
            bm: 'Simpan dahulu sebelum berbelanja untuk keperluan.',
            en: 'Save first before spending on needs.',
          },
        ],
      },
    ],
    workedExamples: [
      {
        id: 'y1-c4-ex1',
        title: {
          bm: 'Menjumlahkan Duit Syiling',
          en: 'Totalling Coins',
        },
        problem: {
          bm: 'Kira jumlah nilai sekeping syiling 50 sen, sekeping syiling 20 sen, dan sekeping syiling 10 sen.',
          en: 'Calculate the total value of one 50 sen coin, one 20 sen coin, and one 10 sen coin.',
        },
        problemMath: '50 sen + 20 sen + 10 sen = ?',
        tpLevel: 3,
        steps: [
          {
            title: { bm: 'Tambah dua syiling terbesar dahulu', en: 'Add the two largest coins first' },
            math: '50 + 20 = 70',
            explanation: {
              bm: '50 sen tambah 20 sen bersamaan 70 sen.',
              en: '50 sen plus 20 sen equals 70 sen.',
            },
          },
          {
            title: { bm: 'Tambah syiling ketiga', en: 'Add the third coin' },
            math: '70 + 10 = 80',
            explanation: {
              bm: '70 sen tambah 10 sen bersamaan 80 sen.',
              en: '70 sen plus 10 sen equals 80 sen.',
            },
          },
        ],
        finalAnswer: { bm: '80 sen', en: '80 sen' },
        finalMath: '80 sen',
      },
      {
        id: 'y1-c4-ex2',
        title: {
          bm: 'Mencari Baki Wang Pembelian',
          en: 'Finding Change from a Purchase',
        },
        problem: {
          bm: 'Danial ada RM10. Dia membeli sebuah kotak pensel berharga RM6 dan seketul pemadam berharga RM2. Berapakah baki wangnya?',
          en: 'Danial has RM10. He buys a pencil case for RM6 and an eraser for RM2. How much change does he receive?',
        },
        tpLevel: 5,
        steps: [
          {
            title: { bm: 'Kira jumlah harga barang', en: 'Find the total cost' },
            math: 'RM6 + RM2 = RM8',
            explanation: {
              bm: 'Jumlah harga kotak pensel dan pemadam ialah RM8.',
              en: 'The total price of the pencil case and eraser is RM8.',
            },
          },
          {
            title: { bm: 'Tolak daripada wang yang ada', en: 'Subtract from the money paid' },
            math: 'RM10 - RM8 = RM2',
            explanation: {
              bm: 'Baki wang Danial ialah RM2.',
              en: 'Danial’s remaining change is RM2.',
            },
          },
        ],
        finalAnswer: { bm: 'RM2', en: 'RM2' },
        finalMath: 'RM2',
      },
    ],
    tips: [
      {
        id: 'y1-c4-t1',
        kind: 'tip',
        title: { bm: 'Ingat Pertukaran 100 sen = RM1', en: 'Remember 100 sen = RM1' },
        content: {
          bm: 'Setiap kali jumlah syiling mencapai 100 sen, nilainya sama dengan RM1.',
          en: 'Whenever a total in coins reaches 100 sen, its value equals RM1.',
        },
        example: '50 sen + 50 sen = RM1',
      },
      {
        id: 'y1-c4-t2',
        kind: 'mistake',
        title: { bm: 'Mencampurkan Unit sen dan RM Secara Terus', en: 'Adding sen and RM Directly' },
        content: {
          bm: 'Jangan tambah nombor sen dengan nombor RM secara terus seperti 50 sen + RM2 = 52. Asingkan atau tukar kepada unit yang sama.',
          en: 'Do not add sen numbers directly with RM numbers such as 50 sen + RM2 = 52. Keep units consistent.',
        },
        example: '100 sen = RM1',
      },
      {
        id: 'y1-c4-t3',
        kind: 'kbat',
        title: { bm: 'Pelbagai Gabungan Syiling untuk Nilai Sama', en: 'Different Coin Combinations for One Value' },
        content: {
          bm: 'Nilai 50 sen boleh dibentuk dengan 5 keping 10 sen, atau 2 keping 20 sen dan 1 keping 10 sen.',
          en: '50 sen can be formed using five 10 sen coins, or two 20 sen coins and one 10 sen coin.',
        },
        example: '20 sen + 20 sen + 10 sen = 50 sen',
      },
    ],
    flashcards: [
      {
        id: 'y1-c4-fc1',
        front: { bm: '100 sen bersamaan berapa ringgit?', en: '100 sen equals how many ringgit?' },
        frontMath: '100 sen = ?',
        back: { bm: 'RM1', en: 'RM1' },
        backMath: 'RM1',
        hint: { bm: 'Dua keping syiling 50 sen.', en: 'Two 50 sen coins.' },
      },
      {
        id: 'y1-c4-fc2',
        front: { bm: 'Berapakah 50 sen + 20 sen + 10 sen?', en: 'What is 50 sen + 20 sen + 10 sen?' },
        frontMath: '50 sen + 20 sen + 10 sen',
        back: { bm: '80 sen', en: '80 sen' },
        backMath: '80 sen',
        hint: { bm: 'Tambah 50 dan 20 dahulu, kemudian tambah 10.', en: 'Add 50 and 20 first, then add 10.' },
      },
      {
        id: 'y1-c4-fc3',
        front: { bm: 'Berapakah RM5 + RM1 + RM1?', en: 'What is RM5 + RM1 + RM1?' },
        frontMath: 'RM5 + RM1 + RM1',
        back: { bm: 'RM7', en: 'RM7' },
        backMath: 'RM7',
        hint: { bm: '5 tambah 1 tambah 1.', en: '5 plus 1 plus 1.' },
      },
      {
        id: 'y1-c4-fc4',
        front: { bm: 'Kira baki bagi RM10 - RM4.', en: 'Find the balance for RM10 - RM4.' },
        frontMath: 'RM10 - RM4',
        back: { bm: 'RM6', en: 'RM6' },
        backMath: 'RM6',
        hint: { bm: '10 tolak 4.', en: '10 minus 4.' },
      },
    ],
    quiz: [
      {
        id: 'y1-c4-q1',
        tpLevel: 2,
        prompt: {
          bm: 'Dua keping syiling 50 sen mempunyai nilai yang sama dengan:',
          en: 'Two 50 sen coins have the same value as:',
        },
        promptMath: '50 sen + 50 sen = ?',
        options: [
          { bm: '50 sen', en: '50 sen' },
          { bm: 'RM1', en: 'RM1' },
          { bm: 'RM5', en: 'RM5' },
          { bm: 'RM10', en: 'RM10' },
        ],
        correctIndex: 1,
        explanation: {
          bm: '50 sen + 50 sen = 100 sen, dan 100 sen bersamaan RM1.',
          en: '50 sen + 50 sen = 100 sen, and 100 sen equals RM1.',
        },
        steps: [
          { bm: 'Tambah nilai syiling: 50 + 50 = 100 sen.', en: 'Add the coin values: 50 + 50 = 100 sen.' },
          { bm: 'Tukarkan 100 sen kepada RM1.', en: 'Convert 100 sen to RM1.' },
        ],
      },
      {
        id: 'y1-c4-q2',
        tpLevel: 3,
        prompt: {
          bm: 'Kira jumlah bagi 20 sen + 50 sen + 10 sen.',
          en: 'Calculate the total of 20 sen + 50 sen + 10 sen.',
        },
        promptMath: '20 sen + 50 sen + 10 sen = ?',
        options: [
          { bm: '70 sen', en: '70 sen' },
          { bm: '80 sen', en: '80 sen' },
          { bm: '90 sen', en: '90 sen' },
          { bm: 'RM1', en: 'RM1' },
        ],
        correctIndex: 1,
        explanation: {
          bm: '20 + 50 = 70, kemudian 70 + 10 = 80 sen.',
          en: '20 + 50 = 70, then 70 + 10 = 80 sen.',
        },
        steps: [
          { bm: '20 sen + 50 sen = 70 sen.', en: '20 sen + 50 sen = 70 sen.' },
          { bm: '70 sen + 10 sen = 80 sen.', en: '70 sen + 10 sen = 80 sen.' },
        ],
      },
      {
        id: 'y1-c4-q3',
        tpLevel: 3,
        prompt: {
          bm: 'Harga sebuah buku cerita ialah RM7. Lina membayar menggunakan wang kertas RM10. Berapakah baki wangnya?',
          en: 'A storybook costs RM7. Lina pays with an RM10 note. How much change does she receive?',
        },
        options: [
          { bm: 'RM2', en: 'RM2' },
          { bm: 'RM3', en: 'RM3' },
          { bm: 'RM4', en: 'RM4' },
          { bm: 'RM5', en: 'RM5' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Baki wang = RM10 - RM7 = RM3.',
          en: 'Change = RM10 - RM7 = RM3.',
        },
        steps: [
          { bm: 'Tolak harga buku daripada bayaran: RM10 - RM7.', en: 'Subtract the book price from payment: RM10 - RM7.' },
          { bm: 'Baki ialah RM3.', en: 'The change is RM3.' },
        ],
      },
      {
        id: 'y1-c4-q4',
        tpLevel: 4,
        prompt: {
          bm: 'Gabungan wang kertas manakah yang bernilai RM8?',
          en: 'Which combination of banknotes equals RM8?',
        },
        options: [
          { bm: 'RM5 + RM1 + RM1', en: 'RM5 + RM1 + RM1' },
          { bm: 'RM5 + RM1 + RM1 + RM1', en: 'RM5 + RM1 + RM1 + RM1' },
          { bm: 'RM5 + RM5', en: 'RM5 + RM5' },
          { bm: 'RM1 + RM1 + RM1 + RM1', en: 'RM1 + RM1 + RM1 + RM1' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'RM5 + RM1 + RM1 + RM1 = RM8.',
          en: 'RM5 + RM1 + RM1 + RM1 = RM8.',
        },
        steps: [
          { bm: 'Jumlahkan sekeping RM5 dan tiga keping RM1: 5 + 1 + 1 + 1 = 8.', en: 'Add one RM5 note and three RM1 notes: 5 + 1 + 1 + 1 = 8.' },
          { bm: 'Jumlahnya ialah RM8.', en: 'The total is RM8.' },
        ],
      },
      {
        id: 'y1-c4-q5',
        tpLevel: 5,
        prompt: {
          bm: 'Aidil ada 90 sen. Dia membeli sebiji gula-gula berharga 35 sen. Berapakah baki wang Aidil?',
          en: 'Aidil has 90 sen. He buys a sweet for 35 sen. How much money does Aidil have left?',
        },
        promptMath: '90 sen - 35 sen = ?',
        options: [
          { bm: '45 sen', en: '45 sen' },
          { bm: '55 sen', en: '55 sen' },
          { bm: '65 sen', en: '65 sen' },
          { bm: '50 sen', en: '50 sen' },
        ],
        correctIndex: 1,
        explanation: {
          bm: '90 sen - 35 sen = 55 sen.',
          en: '90 sen - 35 sen = 55 sen.',
        },
        steps: [
          { bm: 'Kumpul semula 90 menjadi 8 puluh 10 sa.', en: 'Regroup 90 into 8 tens 10 ones.' },
          { bm: '10 - 5 = 5; 8 - 3 = 5. Baki ialah 55 sen.', en: '10 - 5 = 5; 8 - 3 = 5. Balance is 55 sen.' },
        ],
      },
    ],
  },

  // 5. Time: Days, Months, O'clock & Half Hour
  {
    id: 'y1-c5',
    year: 1,
    strandId: 'time',
    kssrArea: 'measurement-geometry',
    labId: 'clock',
    dskpCode: '5.1 – 5.3',
    title: {
      bm: 'Masa dan Waktu',
      en: 'Time: Days, Months & Clocks',
    },
    subtitle: {
      bm: 'Waktu dalam sehari, hari dalam seminggu, bulan dalam setahun, serta jam dan setengah jam.',
      en: 'Times of day, days of the week, months of the year, o’clock, and half hour.',
    },
    learningObjectives: [
      {
        bm: 'Menyatakan waktu dalam sehari (pagi, tengah hari, petang, malam).',
        en: 'State the times of day (morning, noon, afternoon, evening, night).',
      },
      {
        bm: 'Menyatakan hari dalam seminggu dan bulan dalam setahun mengikut urutan.',
        en: 'Name days of the week and months of the year in sequence.',
      },
      {
        bm: 'Membaca dan menulis waktu pada jam analog (pukul tepat, suku, setengah, dan tiga suku jam).',
        en: 'Read and write time on an analog clock (o’clock, quarter past, half past, and three quarters).',
      },
    ],
    estimatedMinutes: 25,
    notes: [
      {
        id: 'y1-c5-n1',
        heading: {
          bm: 'Hari dalam Seminggu dan Bulan dalam Setahun',
          en: 'Days of the Week and Months of the Year',
        },
        body: {
          bm: 'Terdapat 7 hari dalam seminggu: Isnin, Selasa, Rabu, Khamis, Jumaat, Sabtu, dan Ahad. Terdapat 12 bulan dalam setahun bermula daripada Januari hingga Disember.',
          en: 'There are 7 days in a week: Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, and Sunday. There are 12 months in a year starting from January to December.',
        },
        formula: '7, 12',
        keyPoints: [
          {
            bm: 'Bulan ke-5 ialah Mei dan bulan ke-12 ialah Disember.',
            en: 'The 5th month is May and the 12th month is December.',
          },
          {
            bm: 'Selepas hari Ahad, minggu baharu bermula semula pada hari Isnin.',
            en: 'After Sunday, the week cycles back to Monday.',
          },
        ],
      },
      {
        id: 'y1-c5-n2',
        heading: {
          bm: 'Membaca Muka Jam Analog',
          en: 'Reading an Analog Clock Face',
        },
        body: {
          bm: 'Muka jam mempunyai nombor 1 hingga 12 dan dua jarum utama. Jarum pendek ialah jarum jam, manakala jarum panjang ialah jarum minit.',
          en: 'An analog clock face has numbers 1 to 12 and two main hands. The short hand is the hour hand, while the long hand is the minute hand.',
        },
        table: {
          headers: [
            { bm: 'Waktu', en: 'Time' },
            { bm: 'Kedudukan Jarum Jam (Pendek)', en: 'Hour Hand (Short)' },
            { bm: 'Kedudukan Jarum Minit (Panjang)', en: 'Minute Hand (Long)' },
          ],
          rows: [
            ['3:00', '3', '12'],
            ['3:15', '3 → 4', '3'],
            ['3:30', '3 ↔ 4', '6'],
            ['3:45', '3 → 4', '9'],
          ],
        },
      },
      {
        id: 'y1-c5-n3',
        heading: {
          bm: 'Pukul Tepat, Suku, Setengah dan Tiga Suku',
          en: 'O’clock, Quarter Past, Half Past and Quarter To',
        },
        body: {
          bm: 'Apabila jarum minit menunjuk ke 12, itu ialah pukul tepat. Apabila jarum minit menunjuk ke 3, itu ialah suku jam (:15). Apabila di 6, itu ialah setengah jam (:30), dan apabila di 9, itu ialah tiga suku jam (:45).',
          en: 'When the minute hand points to 12, it is o’clock. When it points to 3, it is quarter past (:15). At 6, it is half past (:30), and at 9, it is three quarters (:45).',
        },
        keyPoints: [
          {
            bm: 'Pada pukul 9:30, jarum jam berada di tengah-tengah antara 9 dan 10.',
            en: 'At 9:30, the hour hand sits halfway between 9 and 10.',
          },
        ],
      },
    ],
    workedExamples: [
      {
        id: 'y1-c5-ex1',
        title: {
          bm: 'Membaca Jam Pukul Tepat',
          en: 'Reading O’clock Time',
        },
        problem: {
          bm: 'Jarum pendek menunjuk ke nombor 4 dan jarum panjang menunjuk ke nombor 12. Pukul berapakah sekarang?',
          en: 'The short hand points to 4 and the long hand points to 12. What time is it?',
        },
        tpLevel: 2,
        steps: [
          {
            title: { bm: 'Baca jarum pendek (jam)', en: 'Read the short hand (hour)' },
            math: '4',
            explanation: {
              bm: 'Jarum jam menunjuk ke nombor 4.',
              en: 'The hour hand points to 4.',
            },
          },
          {
            title: { bm: 'Baca jarum panjang (minit)', en: 'Read the long hand (minute)' },
            math: '12 → :00',
            explanation: {
              bm: 'Jarum minit di 12 bermaksud pukul tepat.',
              en: 'The minute hand on 12 means o’clock.',
            },
          },
        ],
        finalAnswer: { bm: 'Pukul 4:00 (empat tepat)', en: '4:00 (4 o’clock)' },
        finalMath: '4:00',
      },
      {
        id: 'y1-c5-ex2',
        title: {
          bm: 'Menentukan Hari Selepas Beberapa Hari',
          en: 'Finding the Day After Several Days',
        },
        problem: {
          bm: 'Hari ini ialah hari Rabu. Apakah hari selepas 3 hari lagi?',
          en: 'Today is Wednesday. What day will it be in 3 days?',
        },
        tpLevel: 4,
        steps: [
          {
            title: { bm: 'Bilang ke hadapan langkah demi langkah', en: 'Count forward step by step' },
            explanation: {
              bm: 'Hari ke-1 selepas Rabu ialah Khamis. Hari ke-2 ialah Jumaat. Hari ke-3 ialah Sabtu.',
              en: 'Day 1 after Wednesday is Thursday. Day 2 is Friday. Day 3 is Saturday.',
            },
          },
        ],
        finalAnswer: { bm: 'Sabtu', en: 'Saturday' },
      },
    ],
    tips: [
      {
        id: 'y1-c5-t1',
        kind: 'tip',
        title: { bm: 'Ingat Panjang Jarum Jam', en: 'Remember Hand Lengths' },
        content: {
          bm: 'Perkataan "jam" lebih pendek daripada "minit", jadi jarum pendek untuk jam dan jarum panjang untuk minit.',
          en: 'The word "hour" is shorter than "minute", so the short hand shows hours and the long hand shows minutes.',
        },
      },
      {
        id: 'y1-c5-t2',
        kind: 'mistake',
        title: { bm: 'Tertukar Jarum Jam dan Jarum Minit', en: 'Swapping Hour and Minute Hands' },
        content: {
          bm: 'Jika jarum pendek di 6 dan jarum panjang di 12, waktunya ialah 6:00, bukan 12:30.',
          en: 'If the short hand is on 6 and the long hand is on 12, the time is 6:00, not 12:30.',
        },
        example: '6:00',
      },
      {
        id: 'y1-c5-t3',
        kind: 'kbat',
        title: { bm: 'Kedudukan Jarum Jam pada Setengah Jam', en: 'Hour Hand Position at Half Past' },
        content: {
          bm: 'Pada pukul 7:30, jarum jam telah bergerak separuh jalan melepasi 7 menuju ke 8, manakala jarum minit tepat pada 6.',
          en: 'At 7:30, the hour hand has moved halfway past 7 toward 8, while the minute hand points straight at 6.',
        },
        example: '7:30',
      },
    ],
    flashcards: [
      {
        id: 'y1-c5-fc1',
        front: { bm: 'Berapakah bilangan hari dalam seminggu?', en: 'How many days are there in a week?' },
        back: { bm: '7 hari', en: '7 days' },
        backMath: '7',
        hint: { bm: 'Isnin hingga Ahad.', en: 'Monday to Sunday.' },
      },
      {
        id: 'y1-c5-fc2',
        front: { bm: 'Berapakah bilangan bulan dalam setahun?', en: 'How many months are there in a year?' },
        back: { bm: '12 bulan', en: '12 months' },
        backMath: '12',
        hint: { bm: 'Januari hingga Disember.', en: 'January to December.' },
      },
      {
        id: 'y1-c5-fc3',
        front: { bm: 'Jarum minit di nombor 6 bermaksud waktu apa?', en: 'What does the minute hand on 6 mean?' },
        back: { bm: 'Setengah jam (:30)', en: 'Half past (:30)' },
        backMath: ':30',
        hint: { bm: 'Separuh pusingan muka jam.', en: 'Halfway around the clock face.' },
      },
      {
        id: 'y1-c5-fc4',
        front: { bm: 'Jarum minit di nombor 3 bermaksud waktu apa?', en: 'What does the minute hand on 3 mean?' },
        back: { bm: 'Suku jam (:15)', en: 'Quarter past (:15)' },
        backMath: ':15',
        hint: { bm: 'Suku daripada pusingan jam.', en: 'One quarter of a turn around the clock.' },
      },
    ],
    quiz: [
      {
        id: 'y1-c5-q1',
        tpLevel: 2,
        prompt: {
          bm: 'Berapakah bilangan bulan dalam 1 tahun?',
          en: 'How many months are there in 1 year?',
        },
        options: [
          { bm: '7', en: '7' },
          { bm: '10', en: '10' },
          { bm: '12', en: '12' },
          { bm: '24', en: '24' },
        ],
        correctIndex: 2,
        explanation: {
          bm: 'Terdapat 12 bulan dalam setahun bermula dari Januari hingga Disember.',
          en: 'There are 12 months in a year from January to December.',
        },
        steps: [
          { bm: 'Bilang bulan dari Januari hingga Disember.', en: 'Count the months from January to December.' },
          { bm: 'Jumlahnya ialah 12 bulan.', en: 'The total is 12 months.' },
        ],
      },
      {
        id: 'y1-c5-q2',
        tpLevel: 3,
        prompt: {
          bm: 'Jarum jam berada di antara 9 dan 10, manakala jarum minit menunjuk ke 6. Pukul berapakah itu?',
          en: 'The hour hand is between 9 and 10, and the minute hand points to 6. What time is it?',
        },
        options: [
          { bm: '9:00', en: '9:00' },
          { bm: '9:15', en: '9:15' },
          { bm: '9:30', en: '9:30' },
          { bm: '10:30', en: '10:30' },
        ],
        correctIndex: 2,
        explanation: {
          bm: 'Jarum jam melepasi 9 dan jarum minit di 6 menunjukkan pukul 9:30 (setengah sepuluh / sembilan setengah).',
          en: 'The hour hand past 9 and minute hand on 6 show 9:30 (half past nine).',
        },
        steps: [
          { bm: 'Jarum jam di antara 9 dan 10 bermaksud jam 9.', en: 'Hour hand between 9 and 10 means hour 9.' },
          { bm: 'Jarum minit di 6 bermaksud 30 minit, jadi 9:30.', en: 'Minute hand on 6 means 30 minutes, so 9:30.' },
        ],
      },
      {
        id: 'y1-c5-q3',
        tpLevel: 3,
        prompt: {
          bm: 'Apakah hari selepas hari Jumaat?',
          en: 'What day comes right after Friday?',
        },
        options: [
          { bm: 'Khamis', en: 'Thursday' },
          { bm: 'Sabtu', en: 'Saturday' },
          { bm: 'Ahad', en: 'Sunday' },
          { bm: 'Rabu', en: 'Wednesday' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Urutan hari ialah Khamis, Jumaat, Sabtu, Ahad. Maka selepas Jumaat ialah Sabtu.',
          en: 'The day order is Thursday, Friday, Saturday, Sunday. So after Friday is Saturday.',
        },
        steps: [
          { bm: 'Sebut urutan hari bermula Isnin.', en: 'Recite the days starting from Monday.' },
          { bm: 'Hari selepas Jumaat ialah Sabtu.', en: 'The day after Friday is Saturday.' },
        ],
      },
      {
        id: 'y1-c5-q4',
        tpLevel: 4,
        prompt: {
          bm: 'Bulan manakah merupakan bulan ke-5 dalam setahun?',
          en: 'Which month is the 5th month of the year?',
        },
        options: [
          { bm: 'April', en: 'April' },
          { bm: 'Mei', en: 'May' },
          { bm: 'Jun', en: 'June' },
          { bm: 'Julai', en: 'July' },
        ],
        correctIndex: 1,
        explanation: {
          bm: '1: Januari, 2: Februari, 3: Mac, 4: April, 5: Mei.',
          en: '1: January, 2: February, 3: March, 4: April, 5: May.',
        },
        steps: [
          { bm: 'Senaraikan 5 bulan pertama: Januari, Februari, Mac, April, Mei.', en: 'List the first 5 months: January, February, March, April, May.' },
          { bm: 'Bulan ke-5 ialah Mei.', en: 'The 5th month is May.' },
        ],
      },
      {
        id: 'y1-c5-q5',
        tpLevel: 5,
        prompt: {
          bm: 'Sekolah bermula pada pukul 7:30 pagi. Ke nombor manakah jarum minit menunjuk pada pukul 7:30?',
          en: 'School starts at 7:30 in the morning. Which number does the minute hand point to at 7:30?',
        },
        options: [
          { bm: '12', en: '12' },
          { bm: '3', en: '3' },
          { bm: '6', en: '6' },
          { bm: '9', en: '9' },
        ],
        correctIndex: 2,
        explanation: {
          bm: 'Untuk minit :30 (setengah jam), jarum minit sentiasa menunjuk ke nombor 6.',
          en: 'For :30 (half past), the minute hand always points to 6.',
        },
        steps: [
          { bm: 'Kenal pasti bahagian minit: :30 ialah setengah jam.', en: 'Identify the minute part: :30 is half past.' },
          { bm: 'Setengah jam bersamaan jarum minit pada nombor 6.', en: 'Half past corresponds to the minute hand pointing at 6.' },
        ],
      },
    ],
  },

  // 6. Non-standard & Intro Length/Mass/Volume
  {
    id: 'y1-c6',
    year: 1,
    strandId: 'measurement',
    kssrArea: 'measurement-geometry',
    labId: 'measurement',
    dskpCode: '6.1 – 6.2',
    title: {
      bm: 'Panjang, Jisim dan Isi Padu Cecair',
      en: 'Length, Mass & Volume of Liquid',
    },
    subtitle: {
      bm: 'Mengukur dan membandingkan panjang, jisim, serta isi padu cecair menggunakan unit bukan piawai.',
      en: 'Measuring and comparing length, mass, and volume of liquid using non-standard units.',
    },
    learningObjectives: [
      {
        bm: 'Mengukur dan membandingkan panjang objek menggunakan unit bukan piawai seperti jengkal dan klip kertas.',
        en: 'Measure and compare object lengths using non-standard units such as hand spans and paper clips.',
      },
      {
        bm: 'Menimbang dan membandingkan jisim objek menggunakan neraca serta unit bukan piawai seperti guli.',
        en: 'Weigh and compare object masses using a balance scale and non-standard units such as marbles.',
      },
      {
        bm: 'Menyukat dan membandingkan isi padu cecair menggunakan cawan, botol, dan istilah penuh, separuh, dan kosong.',
        en: 'Measure and compare liquid volumes using cups, bottles, and terms like full, half full, and empty.',
      },
    ],
    estimatedMinutes: 25,
    notes: [
      {
        id: 'y1-c6-n1',
        heading: {
          bm: 'Mengukur Panjang dengan Unit Bukan Piawai',
          en: 'Measuring Length with Non-Standard Units',
        },
        body: {
          bm: 'Panjang boleh dibandingkan dengan istilah panjang, pendek, tinggi, dan rendah. Kita boleh mengukur panjang menggunakan anggota badan (jengkal, hasta, depa, kaki) atau objek seragam seperti klip kertas dan pemadam.',
          en: 'Length can be compared using terms such as long, short, tall, and low. We can measure length using body parts (hand span, cubit, fathom, foot) or uniform objects like paper clips and erasers.',
        },
        keyPoints: [
          {
            bm: 'Susun objek pengukur dari hujung ke hujung tanpa ruang kosong atau bertindih.',
            en: 'Place measuring objects end to end with no gaps or overlaps.',
          },
        ],
      },
      {
        id: 'y1-c6-n2',
        heading: {
          bm: 'Membandingkan Jisim dengan Neraca',
          en: 'Comparing Mass with a Balance Scale',
        },
        body: {
          bm: 'Pada dacing atau neraca dua lengan, objek yang lebih berat akan turun ke bawah manakala objek yang lebih ringan akan naik ke atas. Apabila kedua-dua lengan seimbang, jisimnya adalah sama.',
          en: 'On a two-pan balance scale, the heavier object moves down while the lighter object rises up. When both pans are level, their masses are equal.',
        },
        keyPoints: [
          {
            bm: 'Semakin banyak guli diperlukan untuk mengimbangi sesuatu objek, semakin berat objek itu.',
            en: 'The more marbles needed to balance an object, the heavier the object is.',
          },
        ],
      },
      {
        id: 'y1-c6-n3',
        heading: {
          bm: 'Menyukat Isi Padu Cecair',
          en: 'Measuring Volume of Liquid',
        },
        body: {
          bm: 'Isi padu cecair diukur dengan mengira bilangan bekas kecil yang sama saiz (seperti cawan) yang dapat dipenuhi daripada sebuah bekas besar (seperti jag).',
          en: 'Liquid volume is measured by counting how many identical small containers (such as cups) can be filled from a larger container (such as a jug).',
        },
        table: {
          headers: [
            { bm: 'Bilangan Jag', en: 'Number of Jugs' },
            { bm: 'Bilangan Cawan', en: 'Number of Cups' },
          ],
          rows: [
            ['1', '4'],
            ['2', '8'],
            ['3', '12'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        id: 'y1-c6-ex1',
        title: {
          bm: 'Membandingkan Panjang dengan Klip Kertas',
          en: 'Comparing Length Using Paper Clips',
        },
        problem: {
          bm: 'Panjang sebatang pensel ialah 5 klip kertas. Panjang sebatang berus ialah 8 klip kertas. Berapakah klip kertas lebih panjangkah berus berbanding pensel?',
          en: 'A pencil is 5 paper clips long. A brush is 8 paper clips long. How many paper clips longer is the brush than the pencil?',
        },
        problemMath: '8 - 5 = ?',
        tpLevel: 3,
        steps: [
          {
            title: { bm: 'Tolak panjang pensel daripada berus', en: 'Subtract pencil length from brush length' },
            math: '8 - 5 = 3',
            explanation: {
              bm: 'Tolak 5 daripada 8 untuk mencari perbezaan panjang.',
              en: 'Subtract 5 from 8 to find the difference in length.',
            },
          },
        ],
        finalAnswer: { bm: '3 klip kertas', en: '3 paper clips' },
        finalMath: '3',
      },
      {
        id: 'y1-c6-ex2',
        title: {
          bm: 'Menyukat Isi Padu dalam Cawan',
          en: 'Measuring Volume in Cups',
        },
        problem: {
          bm: '1 jag air dapat memenuhi 4 cawan. Berapakah cawan yang dapat dipenuhi oleh 2 jag air yang sama?',
          en: '1 jug of water fills 4 cups. How many cups can 2 identical jugs fill?',
        },
        problemMath: '4 + 4 = ?',
        tpLevel: 5,
        steps: [
          {
            title: { bm: 'Tambah bilangan cawan bagi 2 jag', en: 'Add the cups for 2 jugs' },
            math: '4 + 4 = 8',
            explanation: {
              bm: 'Setiap jag memberi 4 cawan, jadi 2 jag memberi 4 + 4 = 8 cawan.',
              en: 'Each jug gives 4 cups, so 2 jugs give 4 + 4 = 8 cups.',
            },
          },
        ],
        finalAnswer: { bm: '8 cawan', en: '8 cups' },
        finalMath: '8',
      },
    ],
    tips: [
      {
        id: 'y1-c6-t1',
        kind: 'tip',
        title: { bm: 'Mula pada Garis Permulaan yang Sama', en: 'Align at the Same Starting Point' },
        content: {
          bm: 'Semasa membandingkan dua objek secara terus, pastikan kedua-duanya bermula pada garisan hujung yang sama.',
          en: 'When comparing two objects directly, make sure both start at the exact same baseline.',
        },
      },
      {
        id: 'y1-c6-t2',
        kind: 'mistake',
        title: { bm: 'Menggunakan Unit Tidak Seragam', en: 'Using Different-Sized Units' },
        content: {
          bm: 'Jangan ukur satu objek dengan klip kertas kecil dan objek satu lagi dengan klip kertas besar semasa membandingkannya.',
          en: 'Do not measure one object with small paper clips and another with large paper clips when comparing them.',
        },
      },
      {
        id: 'y1-c6-t3',
        kind: 'kbat',
        title: { bm: 'Mengapa Jengkal Berbeza antara Individu', en: 'Why Hand Spans Differ Between People' },
        content: {
          bm: 'Jengkal guru lebih besar daripada jengkal murid, maka guru memerlukan bilangan jengkal yang lebih sedikit untuk mengukur meja yang sama.',
          en: 'A teacher’s hand span is wider than a pupil’s, so the teacher uses fewer hand spans to measure the same desk.',
        },
      },
    ],
    flashcards: [
      {
        id: 'y1-c6-fc1',
        front: { bm: 'Apakah unit bukan piawai daripada tangan yang dibuka luas?', en: 'What is the non-standard unit from an outstretched hand?' },
        back: { bm: 'Jengkal', en: 'Hand span' },
        hint: { bm: 'Dari hujung ibu jari ke hujung jari kelingking.', en: 'From thumb tip to little finger tip.' },
      },
      {
        id: 'y1-c6-fc2',
        front: { bm: 'Pada neraca, dulang yang turun ke bawah menunjukkan objek yang lebih:', en: 'On a balance scale, the pan that goes down holds the:' },
        back: { bm: 'Berat', en: 'Heavier object' },
        hint: { bm: 'Lawan bagi ringan.', en: 'Opposite of lighter.' },
      },
      {
        id: 'y1-c6-fc3',
        front: { bm: 'Nyatakan tiga aras isi padu air dalam gelas.', en: 'Name three levels of water volume in a glass.' },
        back: { bm: 'Penuh, separuh penuh, kosong', en: 'Full, half full, empty' },
        hint: { bm: 'Dari paling banyak hingga tiada air.', en: 'From maximum down to no water.' },
      },
      {
        id: 'y1-c6-fc4',
        front: { bm: 'Mengapa klip kertas perlu disusun rapat hujung ke hujung?', en: 'Why must paper clips be placed end to end?' },
        back: { bm: 'Supaya ukuran tepat tanpa ruang kosong atau bertindih.', en: 'So the measurement is accurate with no gaps or overlaps.' },
        hint: { bm: 'Mengelakkan ralat ukuran.', en: 'Avoids measurement error.' },
      },
    ],
    quiz: [
      {
        id: 'y1-c6-q1',
        tpLevel: 2,
        prompt: {
          bm: 'Lebar sebuah meja ialah 7 jengkal. Lebar sebuah bangku ialah 5 jengkal. Manakah yang lebih lebar?',
          en: 'A table is 7 hand spans wide. A bench is 5 hand spans wide. Which one is wider?',
        },
        options: [
          { bm: 'Meja', en: 'Table' },
          { bm: 'Bangku', en: 'Bench' },
          { bm: 'Sama lebar', en: 'Same width' },
          { bm: 'Tidak dapat ditentukan', en: 'Cannot be determined' },
        ],
        correctIndex: 0,
        explanation: {
          bm: '7 jengkal lebih banyak daripada 5 jengkal, maka meja adalah lebih lebar.',
          en: '7 hand spans is more than 5 hand spans, so the table is wider.',
        },
        steps: [
          { bm: 'Bandingkan 7 dan 5: 7 > 5.', en: 'Compare 7 and 5: 7 > 5.' },
          { bm: 'Oleh itu, meja lebih lebar.', en: 'Therefore, the table is wider.' },
        ],
      },
      {
        id: 'y1-c6-q2',
        tpLevel: 3,
        prompt: {
          bm: 'Pada neraca, sebiji mangga seimbang dengan 8 biji guli dan sebiji epal seimbang dengan 5 biji guli. Buah manakah lebih berat?',
          en: 'On a balance scale, 1 mango balances 8 marbles and 1 apple balances 5 marbles. Which fruit is heavier?',
        },
        options: [
          { bm: 'Epal', en: 'Apple' },
          { bm: 'Mangga', en: 'Mango' },
          { bm: 'Kedua-duanya sama berat', en: 'Both have equal mass' },
          { bm: 'Kedua-duanya ringan', en: 'Neither is heavier' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Mangga memerlukan lebih banyak guli (8 > 5), jadi mangga lebih berat.',
          en: 'The mango requires more marbles (8 > 5), so the mango is heavier.',
        },
        steps: [
          { bm: 'Mangga = 8 guli; Epal = 5 guli.', en: 'Mango = 8 marbles; Apple = 5 marbles.' },
          { bm: '8 > 5, maka mangga lebih berat.', en: '8 > 5, so the mango is heavier.' },
        ],
      },
      {
        id: 'y1-c6-q3',
        tpLevel: 4,
        prompt: {
          bm: '1 botol jus dapat mengisi 3 cawan penuh. Berapakah cawan yang dapat diisi oleh 3 botol jus yang sama?',
          en: '1 bottle of juice fills 3 full cups. How many cups can 3 identical bottles fill?',
        },
        promptMath: '3 + 3 + 3 = ?',
        options: [
          { bm: '6', en: '6' },
          { bm: '9', en: '9' },
          { bm: '12', en: '12' },
          { bm: '3', en: '3' },
        ],
        correctIndex: 1,
        explanation: {
          bm: '3 + 3 + 3 = 9 cawan.',
          en: '3 + 3 + 3 = 9 cups.',
        },
        steps: [
          { bm: '1 botol = 3 cawan.', en: '1 bottle = 3 cups.' },
          { bm: '3 botol = 3 + 3 + 3 = 9 cawan.', en: '3 bottles = 3 + 3 + 3 = 9 cups.' },
        ],
      },
      {
        id: 'y1-c6-q4',
        tpLevel: 5,
        prompt: {
          bm: 'Panjang sebatang krayon ialah 4 pemadam. Panjang sebatang pen penanda ialah 7 pemadam. Apakah beza panjang kedua-duanya?',
          en: 'A crayon is 4 erasers long. A marker pen is 7 erasers long. What is the difference in their lengths?',
        },
        promptMath: '7 - 4 = ?',
        options: [
          { bm: '2 pemadam', en: '2 erasers' },
          { bm: '3 pemadam', en: '3 erasers' },
          { bm: '4 pemadam', en: '4 erasers' },
          { bm: '11 pemadam', en: '11 erasers' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Beza panjang = 7 - 4 = 3 pemadam.',
          en: 'Difference in length = 7 - 4 = 3 erasers.',
        },
        steps: [
          { bm: 'Tolak panjang pendek daripada panjang yang lebih panjang: 7 - 4.', en: 'Subtract the shorter length from the longer length: 7 - 4.' },
          { bm: 'Jawapannya ialah 3 pemadam.', en: 'The answer is 3 erasers.' },
        ],
      },
    ],
  },

  // 7. 2D & 3D Shapes
  {
    id: 'y1-c7',
    year: 1,
    strandId: 'geometry',
    kssrArea: 'measurement-geometry',
    labId: 'geometry',
    dskpCode: '7.1 – 7.3',
    title: {
      bm: 'Bentuk 2D dan 3D',
      en: '2D & 3D Shapes',
    },
    subtitle: {
      bm: 'Mengenal bentuk tiga dimensi dan dua dimensi, ciri-ciri asas, serta pola bentuk.',
      en: 'Recognising 3D and 2D shapes, basic attributes, and shape patterns.',
    },
    learningObjectives: [
      {
        bm: 'Menamakan bentuk 3D: kubus, kuboid, piramid, kon, silinder, dan sfera.',
        en: 'Name 3D shapes: cube, cuboid, pyramid, cone, cylinder, and sphere.',
      },
      {
        bm: 'Mengenal pasti ciri permukaan rata, permukaan melengkung, bucu, dan sisi lurus bentuk 3D dan 2D.',
        en: 'Identify flat faces, curved surfaces, corners, and straight sides of 3D and 2D shapes.',
      },
      {
        bm: 'Menamakan bentuk 2D (segi empat sama, segi empat tepat, segi tiga, bulatan) serta membina pola bentuk.',
        en: 'Name 2D shapes (square, rectangle, triangle, circle) and create shape patterns.',
      },
    ],
    estimatedMinutes: 25,
    notes: [
      {
        id: 'y1-c7-n1',
        heading: {
          bm: 'Bentuk Tiga Dimensi (3D)',
          en: 'Three-Dimensional (3D) Shapes',
        },
        body: {
          bm: 'Bentuk 3D mempunyai isi ruang dan boleh dipegang. Kubus, kuboid, dan piramid hanya mempunyai permukaan rata. Sfera hanya mempunyai permukaan melengkung, manakala silinder dan kon mempunyai kedua-dua permukaan rata dan melengkung.',
          en: '3D shapes take up space and can be held. Cubes, cuboids, and pyramids have only flat faces. A sphere has only a curved surface, while cylinders and cones have both flat and curved surfaces.',
        },
        keyPoints: [
          {
            bm: 'Kubus mempunyai 6 permukaan rata berbentuk segi empat sama yang sama saiz.',
            en: 'A cube has 6 flat square faces of equal size.',
          },
          {
            bm: 'Bentuk yang ada permukaan melengkung (sfera, silinder, kon) boleh bergolek.',
            en: 'Shapes with a curved surface (sphere, cylinder, cone) can roll.',
          },
        ],
      },
      {
        id: 'y1-c7-n2',
        heading: {
          bm: 'Bentuk Dua Dimensi (2D)',
          en: 'Two-Dimensional (2D) Shapes',
        },
        body: {
          bm: 'Bentuk 2D ialah bentuk rata yang boleh disurih daripada permukaan rata bentuk 3D. Contoh bentuk 2D ialah segi empat sama (□), segi empat tepat (▭), segi tiga (△), dan bulatan (○).',
          en: '2D shapes are flat shapes that can be traced from the flat faces of 3D shapes. Examples of 2D shapes are square (□), rectangle (▭), triangle (△), and circle (○).',
        },
        table: {
          headers: [
            { bm: 'Simbol 2D', en: '2D Symbol' },
            { bm: 'Sisi Lurus', en: 'Straight Sides' },
            { bm: 'Sisi Melengkung', en: 'Curved Sides' },
            { bm: 'Bucu', en: 'Corners' },
          ],
          rows: [
            ['△', '3', '0', '3'],
            ['□', '4', '0', '4'],
            ['▭', '4', '0', '4'],
            ['○', '0', '1', '0'],
          ],
        },
      },
      {
        id: 'y1-c7-n3',
        heading: {
          bm: 'Pola Bentuk 2D dan 3D',
          en: 'Patterns of 2D and 3D Shapes',
        },
        body: {
          bm: 'Pola bentuk ialah susunan bentuk yang berulang secara teratur mengikut urutan tertentu. Kenal pasti blok ulangan terlebih dahulu untuk meramal bentuk seterusnya.',
          en: 'A shape pattern is an arrangement of shapes repeating in a regular order. Identify the repeating unit first to predict the next shape.',
        },
        formula: '□, △, ○, □, △, ○',
      },
    ],
    workedExamples: [
      {
        id: 'y1-c7-ex1',
        title: {
          bm: 'Memadankan Objek Sebenar dengan Bentuk 3D',
          en: 'Matching Real Objects to 3D Shapes',
        },
        problem: {
          bm: 'Namakan bentuk 3D bagi sebiji bola sepak dan sebuah kotak tisu.',
          en: 'Name the 3D shapes of a football and a tissue box.',
        },
        tpLevel: 2,
        steps: [
          {
            title: { bm: 'Perhatikan permukaan bola sepak', en: 'Observe the surface of a football' },
            explanation: {
              bm: 'Bola sepak bulat sepenuhnya dan hanya ada permukaan melengkung, iaitu sfera.',
              en: 'A football is completely round with only a curved surface, which is a sphere.',
            },
          },
          {
            title: { bm: 'Perhatikan permukaan kotak tisu', en: 'Observe the faces of a tissue box' },
            explanation: {
              bm: 'Kotak tisu mempunyai 6 permukaan rata berbentuk segi empat tepat, iaitu kuboid.',
              en: 'A tissue box has 6 flat rectangular faces, which is a cuboid.',
            },
          },
        ],
        finalAnswer: {
          bm: 'Bola sepak: Sfera; Kotak tisu: Kuboid',
          en: 'Football: Sphere; Tissue box: Cuboid',
        },
      },
      {
        id: 'y1-c7-ex2',
        title: {
          bm: 'Melengkapkan Pola Bentuk 2D',
          en: 'Completing a 2D Shape Pattern',
        },
        problem: {
          bm: 'Apakah bentuk yang tertinggal dalam pola ini: □, △, ○, □, △, __, □?',
          en: 'Which shape is missing in this pattern: □, △, ○, □, △, __, □?',
        },
        problemMath: '□, △, ○, □, △, __, □',
        tpLevel: 4,
        steps: [
          {
            title: { bm: 'Kenal pasti blok ulangan', en: 'Identify the repeating block' },
            math: '[□, △, ○]',
            explanation: {
              bm: 'Tiga bentuk berulang mengikut urutan: segi empat sama, segi tiga, bulatan.',
              en: 'Three shapes repeat in order: square, triangle, circle.',
            },
          },
          {
            title: { bm: 'Isi tempat kosong selepas △', en: 'Fill the blank after △' },
            math: '○',
            explanation: {
              bm: 'Selepas segi tiga (△) ialah bulatan (○).',
              en: 'After the triangle (△) comes the circle (○).',
            },
          },
        ],
        finalAnswer: { bm: 'Bulatan (○)', en: 'Circle (○)' },
      },
    ],
    tips: [
      {
        id: 'y1-c7-t1',
        kind: 'tip',
        title: { bm: 'Bezakan Segi Empat Sama dengan Segi Empat Tepat', en: 'Distinguish Square from Rectangle' },
        content: {
          bm: 'Segi empat sama mempunyai 4 sisi lurus yang semuanya SAMA panjang, manakala segi empat tepat mempunyai 2 pasang sisi bertentangan yang sama panjang.',
          en: 'A square has 4 straight sides that are all EQUAL in length, while a rectangle has 2 pairs of opposite equal sides.',
        },
      },
      {
        id: 'y1-c7-t2',
        kind: 'mistake',
        title: { bm: 'Keliru Bulatan (2D) dengan Sfera (3D)', en: 'Confusing Circle (2D) with Sphere (3D)' },
        content: {
          bm: 'Bulatan ialah bentuk 2D yang rata seperti syiling di atas kertas, manakala sfera ialah bentuk 3D seperti bola atau guli.',
          en: 'A circle is a flat 2D shape drawn on paper, whereas a sphere is a 3D shape like a ball or marble.',
        },
      },
      {
        id: 'y1-c7-t3',
        kind: 'kbat',
        title: { bm: 'Bentuk yang Boleh Ditindan dan Digolek', en: 'Shapes That Stack vs Roll' },
        content: {
          bm: 'Kubus dan kuboid mudah ditindan kerana semua permukaannya rata. Silinder boleh ditindan jika ditegakkan dan boleh bergolek jika dibaringkan.',
          en: 'Cubes and cuboids stack easily because all faces are flat. A cylinder can stack upright and roll on its curved side.',
        },
      },
    ],
    flashcards: [
      {
        id: 'y1-c7-fc1',
        front: { bm: 'Berapakah permukaan rata bagi sebuah kubus?', en: 'How many flat faces does a cube have?' },
        back: { bm: '6 permukaan rata berbentuk segi empat sama', en: '6 flat square faces' },
        backMath: '6',
        hint: { bm: 'Sama seperti dadu.', en: 'Just like a dice.' },
      },
      {
        id: 'y1-c7-fc2',
        front: { bm: 'Bentuk 3D manakah yang mempunyai 1 permukaan melengkung sahaja?', en: 'Which 3D shape has only 1 curved surface?' },
        back: { bm: 'Sfera', en: 'Sphere' },
        hint: { bm: 'Bentuk sebiji bola.', en: 'The shape of a ball.' },
      },
      {
        id: 'y1-c7-fc3',
        front: { bm: 'Berapakah sisi lurus dan bucu bagi segi tiga?', en: 'How many straight sides and corners does a triangle have?' },
        frontMath: '△',
        back: { bm: '3 sisi lurus dan 3 bucu', en: '3 straight sides and 3 corners' },
        hint: { bm: '"Tiga" merujuk kepada 3.', en: '"Tri-" means 3.' },
      },
      {
        id: 'y1-c7-fc4',
        front: { bm: 'Bentuk 2D manakah yang tiada sisi lurus dan tiada bucu?', en: 'Which 2D shape has no straight sides and no corners?' },
        frontMath: '○',
        back: { bm: 'Bulatan', en: 'Circle' },
        hint: { bm: 'Mempunyai 1 sisi melengkung sahaja.', en: 'Has 1 curved side only.' },
      },
    ],
    quiz: [
      {
        id: 'y1-c7-q1',
        tpLevel: 2,
        prompt: {
          bm: 'Bentuk 3D manakah yang mempunyai 1 permukaan melengkung dan boleh bergolek ke semua arah?',
          en: 'Which 3D shape has 1 curved surface and can roll in any direction?',
        },
        options: [
          { bm: 'Kubus', en: 'Cube' },
          { bm: 'Kuboid', en: 'Cuboid' },
          { bm: 'Sfera', en: 'Sphere' },
          { bm: 'Piramid', en: 'Pyramid' },
        ],
        correctIndex: 2,
        explanation: {
          bm: 'Sfera tidak mempunyai permukaan rata atau bucu; ia hanya ada 1 permukaan melengkung.',
          en: 'A sphere has no flat faces or corners; it has only 1 curved surface.',
        },
        steps: [
          { bm: 'Cari bentuk tanpa permukaan rata.', en: 'Look for the shape with no flat faces.' },
          { bm: 'Sfera boleh bergolek ke semua arah.', en: 'A sphere can roll in any direction.' },
        ],
      },
      {
        id: 'y1-c7-q2',
        tpLevel: 3,
        prompt: {
          bm: 'Berapakah bilangan sisi lurus dan bucu bagi sebuah segi tiga?',
          en: 'How many straight sides and corners does a triangle have?',
        },
        promptMath: '△',
        options: [
          { bm: '3 sisi lurus, 3 bucu', en: '3 straight sides, 3 corners' },
          { bm: '4 sisi lurus, 4 bucu', en: '4 straight sides, 4 corners' },
          { bm: '3 sisi lurus, 4 bucu', en: '3 straight sides, 4 corners' },
          { bm: '0 sisi lurus, 0 bucu', en: '0 straight sides, 0 corners' },
        ],
        correctIndex: 0,
        explanation: {
          bm: 'Segi tiga mempunyai 3 sisi lurus dan 3 bucu.',
          en: 'A triangle has 3 straight sides and 3 corners.',
        },
        steps: [
          { bm: 'Bilang sisi segi tiga: 3.', en: 'Count the sides of a triangle: 3.' },
          { bm: 'Bilang bucu tempat sisi bertemu: 3.', en: 'Count the corners where sides meet: 3.' },
        ],
      },
      {
        id: 'y1-c7-q3',
        tpLevel: 4,
        prompt: {
          bm: 'Bentuk 2D manakah mempunyai 4 sisi lurus yang sama panjang dan 4 bucu?',
          en: 'Which 2D shape has 4 equal straight sides and 4 corners?',
        },
        options: [
          { bm: 'Segi empat tepat', en: 'Rectangle' },
          { bm: 'Segi tiga', en: 'Triangle' },
          { bm: 'Bulatan', en: 'Circle' },
          { bm: 'Segi empat sama', en: 'Square' },
        ],
        correctIndex: 3,
        explanation: {
          bm: 'Segi empat sama mempunyai 4 sisi lurus yang sama panjang dan 4 bucu.',
          en: 'A square has 4 equal straight sides and 4 corners.',
        },
        steps: [
          { bm: '4 sisi dan 4 bucu ialah segi empat.', en: '4 sides and 4 corners means a four-sided shape.' },
          { bm: 'Semua sisi sama panjang merujuk kepada segi empat sama.', en: 'All sides equal means a square.' },
        ],
      },
      {
        id: 'y1-c7-q4',
        tpLevel: 5,
        prompt: {
          bm: 'Sambungkan pola bentuk ini: △, △, ○, △, △, ○, △, __.',
          en: 'Continue this shape pattern: △, △, ○, △, △, ○, △, __.',
        },
        promptMath: '△, △, ○, △, △, ○, △, __',
        options: [
          { bm: 'Bulatan (○)', en: 'Circle (○)' },
          { bm: 'Segi tiga (△)', en: 'Triangle (△)' },
          { bm: 'Segi empat sama (□)', en: 'Square (□)' },
          { bm: 'Segi empat tepat (▭)', en: 'Rectangle (▭)' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Unit ulangan ialah [△, △, ○]. Selepas satu △, bentuk seterusnya ialah △ kedua.',
          en: 'The repeating unit is [△, △, ○]. After the first △, the next shape is the second △.',
        },
        steps: [
          { bm: 'Kenal pasti blok ulangan: △, △, ○.', en: 'Identify the repeating block: △, △, ○.' },
          { bm: 'Bentuk selepas △ pertama ialah △.', en: 'The shape after the first △ is △.' },
        ],
      },
    ],
  },

  // 8. Data Handling: Tally & Simple Pictograph
  {
    id: 'y1-c8',
    year: 1,
    strandId: 'data',
    kssrArea: 'statistics-probability',
    labId: 'data-probability',
    dskpCode: '8.1 – 8.3',
    title: {
      bm: 'Pengurusan Data: Gundalan dan Piktograf',
      en: 'Data Handling: Tally & Pictograph',
    },
    subtitle: {
      bm: 'Mengumpul data dengan gundalan serta membaca dan mentafsir piktograf mudah.',
      en: 'Collecting data with tally marks and reading and interpreting simple pictographs.',
    },
    learningObjectives: [
      {
        bm: 'Mengumpul dan merekod data menggunakan tanda gundalan dalam kumpulan lima-lima.',
        en: 'Collect and record data using tally marks in groups of five.',
      },
      {
        bm: 'Membaca maklumat daripada piktograf mudah di mana 1 gambar mewakili 1 item.',
        en: 'Read information from a simple pictograph where 1 picture represents 1 item.',
      },
      {
        bm: 'Menjawab soalan paling banyak, paling sedikit, jumlah, dan beza daripada data.',
        en: 'Answer questions on most, least, total, and difference from data.',
      },
    ],
    estimatedMinutes: 20,
    notes: [
      {
        id: 'y1-c8-n1',
        heading: {
          bm: 'Merekod Data dengan Gundalan',
          en: 'Recording Data with Tally Marks',
        },
        body: {
          bm: 'Gundalan menggunakan garis menegak (|) untuk mewakili 1 item. Garis ke-5 dilukis melintang (||||/) untuk mengikat kumpulan 5 supaya mudah dibilang lima-lima.',
          en: 'Tally marks use vertical strokes (|) to represent 1 item. The 5th stroke is drawn diagonally across (||||/) to bundle a group of 5 for easy skip counting.',
        },
        table: {
          headers: [
            { bm: 'Gundalan', en: 'Tally Marks' },
            { bm: 'Bilangan', en: 'Count' },
          ],
          rows: [
            ['|||', '3'],
            ['||||/', '5'],
            ['||||/ |', '6'],
            ['||||/ |||', '8'],
          ],
        },
      },
      {
        id: 'y1-c8-n2',
        heading: {
          bm: 'Membaca Piktograf Mudah',
          en: 'Reading a Simple Pictograph',
        },
        body: {
          bm: 'Piktograf menggunakan gambar atau simbol untuk memaparkan maklumat. Di Tahun 1, setiap 1 simbol mewakili 1 unit data. Sentiasa baca tajuk dan petunjuk piktograf terlebih dahulu.',
          en: 'A pictograph uses pictures or symbols to display information. In Year 1, each symbol represents 1 unit of data. Always read the title and key of a pictograph first.',
        },
        keyPoints: [
          {
            bm: 'Bilang semua simbol dalam satu baris untuk mendapat kekerapan kategori itu.',
            en: 'Count all symbols in one row to find the frequency of that category.',
          },
          {
            bm: 'Untuk mencari "berapa lebihnya", tolak bilangan kecil daripada bilangan besar.',
            en: 'To find "how many more", subtract the smaller number from the larger number.',
          },
        ],
      },
      {
        id: 'y1-c8-n3',
        heading: {
          bm: 'Menyelesaikan Masalah Data',
          en: 'Solving Data Problems',
        },
        body: {
          bm: 'Daripada gundalan atau piktograf, kita boleh mencari kategori paling digemari (bilangan tertinggi), paling kurang digemari (bilangan terendah), dan jumlah keseluruhan dengan menambah semua kategori.',
          en: 'From tally charts or pictographs, we can identify the most popular category (highest count), least popular (lowest count), and overall total by adding all categories.',
        },
        formula: '8 + 4 = 12,  6 - 4 = 2',
      },
    ],
    workedExamples: [
      {
        id: 'y1-c8-ex1',
        title: {
          bm: 'Membaca Gundalan dan Mencari Jumlah',
          en: 'Reading Tally Marks and Finding Total',
        },
        problem: {
          bm: 'Carta gundalan menunjukkan ||||/ ||| bagi guli merah dan |||| bagi guli biru. Berapakah jumlah semua guli?',
          en: 'A tally chart shows ||||/ ||| for red marbles and |||| for blue marbles. How many marbles are there in total?',
        },
        tpLevel: 3,
        steps: [
          {
            title: { bm: 'Tukar gundalan kepada nombor', en: 'Convert tally marks to numbers' },
            math: '5 + 3 = 8,  4',
            explanation: {
              bm: 'Guli merah = 5 + 3 = 8 biji. Guli biru = 4 biji.',
              en: 'Red marbles = 5 + 3 = 8. Blue marbles = 4.',
            },
          },
          {
            title: { bm: 'Tambah kedua-dua bilangan', en: 'Add both counts' },
            math: '8 + 4 = 12',
            explanation: {
              bm: 'Jumlah guli merah dan biru ialah 12 biji.',
              en: 'The total number of red and blue marbles is 12.',
            },
          },
        ],
        finalAnswer: { bm: '12 biji guli', en: '12 marbles' },
        finalMath: '12',
      },
      {
        id: 'y1-c8-ex2',
        title: {
          bm: 'Mencari Beza daripada Piktograf',
          en: 'Finding the Difference from a Pictograph',
        },
        problem: {
          bm: 'Satu piktograf (1 bintang = 1 murid) menunjukkan 6 bintang bagi bola sepak, 4 bintang bagi badminton, dan 5 bintang bagi renang. Berapakah lebihnya murid yang memilih bola sepak berbanding badminton?',
          en: 'A pictograph (1 star = 1 pupil) shows 6 stars for football, 4 stars for badminton, and 5 stars for swimming. How many more pupils chose football than badminton?',
        },
        tpLevel: 5,
        steps: [
          {
            title: { bm: 'Baca nilai kategori terlibat', en: 'Read values of the two categories' },
            math: '6,  4',
            explanation: {
              bm: 'Bola sepak = 6 murid dan badminton = 4 murid.',
              en: 'Football = 6 pupils and badminton = 4 pupils.',
            },
          },
          {
            title: { bm: 'Cari beza dengan operasi tolak', en: 'Find the difference by subtracting' },
            math: '6 - 4 = 2',
            explanation: {
              bm: 'Tolak 4 daripada 6 untuk mendapat lebihnya.',
              en: 'Subtract 4 from 6 to find how many more.',
            },
          },
        ],
        finalAnswer: { bm: '2 orang murid', en: '2 pupils' },
        finalMath: '2',
      },
    ],
    tips: [
      {
        id: 'y1-c8-t1',
        kind: 'tip',
        title: { bm: 'Bilang Ikatan Lima-Lima Dahulu', en: 'Count Bundles of Five First' },
        content: {
          bm: 'Setiap ikatan gundalan ||||/ bernilai 5. Bilang lima-lima dahulu sebelum menambah garis tunggal yang tinggal.',
          en: 'Each bundled tally group ||||/ equals 5. Skip count in fives first before adding the remaining single strokes.',
        },
        example: '||||/ ||||/ || = 12',
      },
      {
        id: 'y1-c8-t2',
        kind: 'mistake',
        title: { bm: 'Mengira Garis Silang Sebagai 6', en: 'Counting the Diagonal Slash as 6' },
        content: {
          bm: 'Garis melintang dalam ||||/ ialah tanda ke-5, bukan ke-6. Empat garis tegak tambah satu garis melintang sama dengan 5.',
          en: 'The diagonal slash in ||||/ is the 5th mark, not the 6th. Four vertical strokes plus one slash equals 5.',
        },
        example: '||||/ = 5',
      },
      {
        id: 'y1-c8-t3',
        kind: 'kbat',
        title: { bm: 'Sentiasa Semak Petunjuk Piktograf', en: 'Always Check the Pictograph Key' },
        content: {
          bm: 'Walaupun lazimnya 1 gambar mewakili 1 item di Tahun 1, membiasakan diri membaca petunjuk memastikan kita tidak tersalah kira.',
          en: 'Although 1 picture usually stands for 1 item in Year 1, checking the key prevents miscounting.',
        },
      },
    ],
    flashcards: [
      {
        id: 'y1-c8-fc1',
        front: { bm: 'Apakah nilai bagi ikatan gundalan ||||/?', en: 'What is the value of one bundled tally ||||/?' },
        frontMath: '||||/',
        back: { bm: '5', en: '5' },
        backMath: '5',
        hint: { bm: '4 garis tegak dan 1 garis melintang.', en: '4 vertical lines and 1 diagonal line.' },
      },
      {
        id: 'y1-c8-fc2',
        front: { bm: 'Apakah maksud "paling tinggi kekerapannya" dalam graf?', en: 'What does "highest frequency" mean in a chart?' },
        back: { bm: 'Kategori yang paling banyak dipilih', en: 'The category chosen the most' },
        hint: { bm: 'Mempunyai bilangan paling besar.', en: 'Has the largest count.' },
      },
      {
        id: 'y1-c8-fc3',
        front: { bm: 'Bagaimanakah cara mencari jumlah keseluruhan daripada piktograf?', en: 'How do you find the overall total from a pictograph?' },
        back: { bm: 'Tambah bilangan semua kategori', en: 'Add the counts of all categories' },
        hint: { bm: 'Gabungkan semua simbol yang ada.', en: 'Combine all symbols shown.' },
      },
      {
        id: 'y1-c8-fc4',
        front: { bm: 'Operasi apakah digunakan untuk soalan "berapa lebihnya"?', en: 'Which operation answers "how many more"?' },
        back: { bm: 'Tolak', en: 'Subtraction' },
        hint: { bm: 'Mencari perbezaan antara dua nilai.', en: 'Finding the difference between two values.' },
      },
    ],
    quiz: [
      {
        id: 'y1-c8-q1',
        tpLevel: 2,
        prompt: {
          bm: 'Apakah nombor yang diwakili oleh gundalan ||||/ ||||?',
          en: 'What number does the tally ||||/ |||| represent?',
        },
        promptMath: '||||/ ||||',
        options: [
          { bm: '8', en: '8' },
          { bm: '9', en: '9' },
          { bm: '10', en: '10' },
          { bm: '11', en: '11' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Satu ikatan penuh ialah 5 dan terdapat 4 garis lagi: 5 + 4 = 9.',
          en: 'One full bundle is 5 and there are 4 more strokes: 5 + 4 = 9.',
        },
        steps: [
          { bm: 'Ikatan pertama bernilai 5.', en: 'The first bundle equals 5.' },
          { bm: 'Tambah 4 garis lagi: 5 + 4 = 9.', en: 'Add 4 more strokes: 5 + 4 = 9.' },
        ],
      },
      {
        id: 'y1-c8-q2',
        tpLevel: 3,
        prompt: {
          bm: 'Dalam piktograf (1 ikon = 1 murid), Pisang ada 7 ikon dan Epal ada 5 ikon. Berapakah lebihnya murid yang menggemari Pisang?',
          en: 'In a pictograph (1 icon = 1 pupil), Banana has 7 icons and Apple has 5 icons. How many more pupils prefer Banana?',
        },
        promptMath: '7 - 5 = ?',
        options: [
          { bm: '2', en: '2' },
          { bm: '5', en: '5' },
          { bm: '7', en: '7' },
          { bm: '12', en: '12' },
        ],
        correctIndex: 0,
        explanation: {
          bm: '7 - 5 = 2 orang murid.',
          en: '7 - 5 = 2 pupils.',
        },
        steps: [
          { bm: 'Bilangan Pisang = 7; Epal = 5.', en: 'Banana count = 7; Apple count = 5.' },
          { bm: '7 - 5 = 2 orang murid.', en: '7 - 5 = 2 pupils.' },
        ],
      },
      {
        id: 'y1-c8-q3',
        tpLevel: 4,
        prompt: {
          bm: 'Undian haiwan peliharaan menunjukkan Kucing: 6, Ikan: 3, Arnab: 4. Berapakah jumlah murid yang mengundi?',
          en: 'A pet vote shows Cat: 6, Fish: 3, Rabbit: 4. How many pupils voted altogether?',
        },
        promptMath: '6 + 3 + 4 = ?',
        options: [
          { bm: '9', en: '9' },
          { bm: '10', en: '10' },
          { bm: '13', en: '13' },
          { bm: '14', en: '14' },
        ],
        correctIndex: 2,
        explanation: {
          bm: '6 + 3 + 4 = 13 orang murid.',
          en: '6 + 3 + 4 = 13 pupils.',
        },
        steps: [
          { bm: 'Tambah Kucing dan Ikan: 6 + 3 = 9.', en: 'Add Cat and Fish: 6 + 3 = 9.' },
          { bm: 'Tambah Arnab: 9 + 4 = 13.', en: 'Add Rabbit: 9 + 4 = 13.' },
        ],
      },
      {
        id: 'y1-c8-q4',
        tpLevel: 5,
        prompt: {
          bm: 'Gundalan buku yang dipinjam pada hari Isnin ialah ||||/ | dan hari Selasa ialah ||||/ ||||/. Apakah beza antara hari Selasa dan Isnin?',
          en: 'Tally marks for books borrowed on Monday are ||||/ | and on Tuesday are ||||/ ||||/. What is the difference between Tuesday and Monday?',
        },
        options: [
          { bm: '3', en: '3' },
          { bm: '4', en: '4' },
          { bm: '5', en: '5' },
          { bm: '6', en: '6' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Isnin = 5 + 1 = 6. Selasa = 5 + 5 = 10. Beza = 10 - 6 = 4.',
          en: 'Monday = 5 + 1 = 6. Tuesday = 5 + 5 = 10. Difference = 10 - 6 = 4.',
        },
        steps: [
          { bm: 'Tukar gundalan: Isnin = 6, Selasa = 10.', en: 'Convert tallies: Monday = 6, Tuesday = 10.' },
          { bm: '10 - 6 = 4.', en: '10 - 6 = 4.' },
        ],
      },
    ],
  },
];
