import type { ChapterData } from '../types/math';

export const YEAR5_CHAPTERS: ChapterData[] = [
  {
    id: 'y5-c1',
    year: 5,
    strandId: 'numbers',
    kssrArea: 'numbers-ops',
    labId: 'place-value',
    dskpCode: '1.1 - 1.9',
    title: {
      bm: 'Nombor Bulat hingga 1 000 000, Nombor Perdana & Operasi Bergabung',
      en: 'Whole Numbers up to 1 000 000, Prime Numbers & Combined Operations',
    },
    subtitle: {
      bm: 'Nilai tempat hingga juta, mengenal pasti nombor perdana serta tertib operasi bergabung',
      en: 'Place value up to one million, identifying prime numbers, and order of combined operations',
    },
    learningObjectives: [
      {
        bm: 'Membaca, menulis, mencerakinkan, dan membundarkan nombor bulat hingga 1 000 000.',
        en: 'Read, write, partition, and round whole numbers up to 1 000 000.',
      },
      {
        bm: 'Mengenal pasti nombor perdana dalam lingkungan 100 dengan tepat.',
        en: 'Accurately identify prime numbers within 100.',
      },
      {
        bm: 'Menyelesaikan ayat matematik operasi bergabung termasuk tanda kurung.',
        en: 'Solve combined operation number sentences including brackets.',
      },
      {
        bm: 'Menyelesaikan masalah harian yang melibatkan operasi bergabung hingga 1 000 000.',
        en: 'Solve daily life problems involving combined operations up to 1 000 000.',
      },
    ],
    estimatedMinutes: 30,
    notes: [
      {
        id: 'y5-c1-n1',
        heading: {
          bm: 'Nilai Tempat & Nilai Digit hingga 1 000 000',
          en: 'Place Value & Digit Value up to 1 000 000',
        },
        body: {
          bm: 'Nombor enam digit mempunyai nilai tempat dari sa hingga ratus ribu, manakala 1 000 000 ialah nombor tujuh digit pertama pada nilai tempat juta. Cerakinan nombor boleh ditulis mengikut nilai tempat atau nilai digit.',
          en: 'Six-digit numbers span from ones to hundred thousands, while 1 000 000 is the first seven-digit number in the millions place. Numbers can be partitioned by place value or digit value.',
        },
        formula: '748 295 = 700 000 + 40 000 + 8 000 + 200 + 90 + 5',
        keyPoints: [
          {
            bm: 'Nilai tempat dinyatakan dalam perkataan (contoh: puluh ribu), manakala nilai digit dinyatakan dalam angka (contoh: 40 000).',
            en: 'Place value is stated in words (e.g., ten thousands), whereas digit value is stated as a number (e.g., 40 000).',
          },
          {
            bm: 'Untuk membundarkan nombor, lihat digit di sebelah kanan nilai tempat sasaran: 0 hingga 4 dikekalkan, 5 hingga 9 ditambah 1.',
            en: 'To round a number, inspect the digit to the right of the target place: keep 0 to 4, add 1 for 5 to 9.',
          },
        ],
        table: {
          headers: [
            { bm: 'Digit', en: 'Digit' },
            { bm: 'Nilai Tempat', en: 'Place Value' },
            { bm: 'Nilai Digit', en: 'Digit Value' },
          ],
          rows: [
            ['7', 'Ratus ribu / Hundred thousands', '700 000'],
            ['4', 'Puluh ribu / Ten thousands', '40 000'],
            ['8', 'Ribu / Thousands', '8 000'],
            ['2', 'Ratus / Hundreds', '200'],
            ['9', 'Puluh / Tens', '90'],
            ['5', 'Sa / Ones', '5'],
          ],
        },
      },
      {
        id: 'y5-c1-n2',
        heading: {
          bm: 'Nombor Perdana dalam Lingkungan 100',
          en: 'Prime Numbers within 100',
        },
        body: {
          bm: 'Nombor perdana ialah nombor bulat yang lebih besar daripada 1 dan hanya boleh dibahagi tepat dengan 1 dan dirinya sendiri. Terdapat 25 nombor perdana yang kurang daripada 100.',
          en: 'A prime number is a whole number greater than 1 that is divisible only by 1 and itself. There are 25 prime numbers less than 100.',
        },
        formula: '2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97',
        keyPoints: [
          {
            bm: 'Nombor 1 bukan nombor perdana kerana hanya mempunyai satu pembahagi.',
            en: 'The number 1 is not prime because it has only one divisor.',
          },
          {
            bm: 'Nombor 2 ialah satu-satunya nombor perdana yang genap; semua nombor genap lain boleh dibahagi dengan 2.',
            en: 'The number 2 is the only even prime number; all other even numbers are divisible by 2.',
          },
        ],
      },
      {
        id: 'y5-c1-n3',
        heading: {
          bm: 'Tertib Operasi Bergabung & Bentuk Lazim',
          en: 'Order of Combined Operations & Standard Algorithm',
        },
        body: {
          bm: 'Apabila sesuatu ayat matematik mengandungi beberapa operasi, selesaikan operasi di dalam tanda kurung dahulu, diikuti darab atau bahagi dari kiri ke kanan, dan akhir sekali tambah atau tolak dari kiri ke kanan.',
          en: 'When a number sentence contains multiple operations, evaluate inside brackets first, followed by multiplication or division from left to right, and finally addition or subtraction from left to right.',
        },
        formula: '( ) -> × ÷ (kiri ke kanan / left to right) -> + - (kiri ke kanan / left to right)',
        keyPoints: [
          {
            bm: 'Jangan tambah atau tolak sebelum menyelesaikan darab atau bahagi kecuali jika operasi itu berada di dalam kurungan.',
            en: 'Never add or subtract before multiplying or dividing unless the operation is enclosed in brackets.',
          },
        ],
        lazim: {
          operator: '+',
          top: '468750',
          bottom: '284690',
          result: '753440',
          carry: '11111 ',
          caption: {
            bm: 'Penambahan bentuk lazim: kumpul semula dari nilai sa hingga ratus ribu.',
            en: 'Standard addition layout: regroup from ones through hundred thousands.',
          },
        },
      },
    ],
    workedExamples: [
      {
        id: 'y5-c1-ex1',
        title: {
          bm: 'Hasil Tambah Nombor Perdana dalam Julat',
          en: 'Sum of Prime Numbers in a Range',
        },
        problem: {
          bm: 'Senaraikan semua nombor perdana antara 30 hingga 50, kemudian hitung hasil tambahnya.',
          en: 'List all prime numbers between 30 and 50, then calculate their sum.',
        },
        tpLevel: 3,
        steps: [
          {
            title: { bm: 'Tapis nombor ganjil', en: 'Filter odd numbers' },
            math: '31, 33, 35, 37, 39, 41, 43, 45, 47, 49',
            explanation: {
              bm: 'Semua nombor genap melebihi 2 bukan nombor perdana.',
              en: 'All even numbers greater than 2 are not prime.',
            },
          },
          {
            title: { bm: 'Singkirkan nombor yang mempunyai faktor lain', en: 'Eliminate numbers with other factors' },
            math: '33 = 3 × 11, 35 = 5 × 7, 39 = 3 × 13, 45 = 5 × 9, 49 = 7 × 7',
            explanation: {
              bm: 'Nombor yang tinggal ialah 31, 37, 41, 43, dan 47.',
              en: 'The remaining numbers are 31, 37, 41, 43, and 47.',
            },
            markHint: { bm: '1 markah untuk senarai lengkap', en: '1 mark for complete list' },
          },
          {
            title: { bm: 'Jumlahkan nombor perdana', en: 'Add the prime numbers' },
            math: '31 + 37 + 41 + 43 + 47 = 199',
            explanation: {
              bm: 'Tambah kelima-lima nombor perdana tersebut secara tersusun.',
              en: 'Sum all five prime numbers systematically.',
            },
            markHint: { bm: '1 markah untuk jawapan akhir', en: '1 mark for final answer' },
          },
        ],
        finalAnswer: {
          bm: 'Nombor perdana: 31, 37, 41, 43, 47; hasil tambah = 199',
          en: 'Prime numbers: 31, 37, 41, 43, 47; sum = 199',
        },
        finalMath: '199',
      },
      {
        id: 'y5-c1-ex2',
        title: {
          bm: 'Operasi Bergabung dengan Tanda Kurung',
          en: 'Combined Operations with Brackets',
        },
        problem: {
          bm: 'Hitung nilai bagi ayat matematik berikut.',
          en: 'Calculate the value of the following number sentence.',
        },
        problemMath: '18 400 + 2 560 × 15 - (12 000 ÷ 8)',
        tpLevel: 4,
        steps: [
          {
            title: { bm: 'Selesaikan kurungan dahulu', en: 'Evaluate brackets first' },
            math: '12 000 ÷ 8 = 1 500',
            explanation: {
              bm: 'Bahagi nombor di dalam tanda kurung sebelum operasi lain.',
              en: 'Divide the numbers inside the brackets before other operations.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
          {
            title: { bm: 'Lakukan operasi darab', en: 'Perform multiplication' },
            math: '2 560 × 15 = 38 400',
            explanation: {
              bm: 'Darab dilakukan sebelum tambah dan tolak.',
              en: 'Multiplication takes precedence over addition and subtraction.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
          {
            title: { bm: 'Tambah dan tolak dari kiri ke kanan', en: 'Add and subtract from left to right' },
            math: '18 400 + 38 400 - 1 500 = 56 800 - 1 500 = 55 300',
            explanation: {
              bm: 'Selesaikan penambahan dahulu kemudian penolakan.',
              en: 'Perform addition first followed by subtraction.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
        ],
        finalAnswer: {
          bm: '55 300',
          en: '55 300',
        },
        finalMath: '55 300',
      },
      {
        id: 'y5-c1-ex3',
        title: {
          bm: 'Masalah Kilang Pelitup Muka',
          en: 'Face Mask Factory Problem',
        },
        problem: {
          bm: 'Sebuah kilang menghasilkan 425 000 pelitup muka pada bulan Januari dan 387 500 pada bulan Februari. Sebanyak 125 000 keping rosak diasingkan, dan bakinya dibungkus sama banyak ke dalam 50 kotak. Berapakah bilangan pelitup muka di dalam setiap kotak?',
          en: 'A factory produced 425 000 face masks in January and 387 500 in February. A total of 125 000 defective pieces were removed, and the remainder was packed equally into 50 boxes. How many face masks are in each box?',
        },
        tpLevel: 5,
        steps: [
          {
            title: { bm: 'Tulis ayat matematik', en: 'Write the number sentence' },
            math: '(425 000 + 387 500 - 125 000) ÷ 50',
            explanation: {
              bm: 'Gunakan kurungan kerana jumlah baki perlu dicari sebelum membahagi dengan 50.',
              en: 'Use brackets because the remaining total must be found before dividing by 50.',
            },
            markHint: { bm: '1 markah untuk ayat matematik', en: '1 mark for number sentence' },
          },
          {
            title: { bm: 'Cari jumlah pelitup muka yang elok', en: 'Find the total good masks' },
            math: '425 000 + 387 500 - 125 000 = 812 500 - 125 000 = 687 500',
            explanation: {
              bm: 'Jumlahkan pengeluaran dua bulan dan tolak yang rosak.',
              en: 'Sum the two months of production and subtract defective ones.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
          {
            title: { bm: 'Bahagikan ke dalam 50 kotak', en: 'Divide into 50 boxes' },
            math: '687 500 ÷ 50 = 13 750',
            explanation: {
              bm: 'Setiap kotak mengandungi bilangan pelitup muka yang sama.',
              en: 'Each box holds an equal number of face masks.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
        ],
        finalAnswer: {
          bm: '13 750 keping pelitup muka setiap kotak',
          en: '13 750 face masks per box',
        },
        finalMath: '13 750',
      },
    ],
    tips: [
      {
        id: 'y5-c1-t1',
        kind: 'tip',
        title: { bm: 'Uji Nombor Perdana dengan 2, 3, 5, dan 7', en: 'Test Prime Numbers with 2, 3, 5, and 7' },
        content: {
          bm: 'Untuk mana-mana nombor di bawah 100, anda hanya perlu menyemak sama ada nombor itu boleh dibahagi dengan 2, 3, 5, atau 7. Jika tidak boleh, maka nombor itu pasti nombor perdana!',
          en: 'For any number below 100, you only need to check divisibility by 2, 3, 5, or 7. If none divide it evenly, the number is definitely prime!',
        },
        example: '91 ÷ 7 = 13 (bukan perdana / not prime), tetapi 89 tidak boleh dibahagi 2, 3, 5, atau 7 (perdana / prime).',
      },
      {
        id: 'y5-c1-t2',
        kind: 'mistake',
        title: { bm: 'Kesilapan Lazim: Mengira Terus dari Kiri', en: 'Common Mistake: Calculating Strictly Left to Right' },
        content: {
          bm: 'Murid sering menyelesaikan 100 + 20 × 3 sebagai 120 × 3 = 360. Mengikut tertib operasi, darab mesti dibuat dahulu: 100 + 60 = 160.',
          en: 'Pupils often solve 100 + 20 × 3 as 120 × 3 = 360. By order of operations, multiplication must be done first: 100 + 60 = 160.',
        },
      },
      {
        id: 'y5-c1-t3',
        kind: 'kbat',
        title: { bm: 'Strategi KBAT: Letak Kurungan pada Masalah Bercerita', en: 'HOTS Strategy: Placing Brackets in Word Problems' },
        content: {
          bm: 'Apabila soalan menyebut "bakinya dibahagi sama rata" atau "jumlah kesemuanya didarab dengan", letakkan penambahan atau penolakan itu di dalam kurungan sebelum bahagi atau darab.',
          en: 'When a problem states "the remainder is shared equally" or "the total is multiplied by", enclose that addition or subtraction in brackets before dividing or multiplying.',
        },
      },
    ],
    flashcards: [
      {
        id: 'y5-c1-fc1',
        front: { bm: 'Apakah nombor perdana genap yang tunggal?', en: 'What is the only even prime number?' },
        back: { bm: '2 (hanya mempunyai dua pembahagi: 1 dan 2)', en: '2 (it has only two divisors: 1 and 2)' },
        hint: { bm: 'Nombor perdana terkecil', en: 'The smallest prime number' },
      },
      {
        id: 'y5-c1-fc2',
        front: { bm: 'Adakah 1 dan 51 nombor perdana?', en: 'Are 1 and 51 prime numbers?' },
        back: { bm: 'Tidak. 1 hanya ada satu pembahagi, manakala 51 = 3 × 17.', en: 'No. 1 has only one divisor, while 51 = 3 × 17.' },
        hint: { bm: 'Jumlah digit 5 + 1 = 6 boleh dibahagi 3', en: 'Digit sum 5 + 1 = 6 is divisible by 3' },
      },
      {
        id: 'y5-c1-fc3',
        front: { bm: 'Nyatakan tertib operasi bergabung.', en: 'State the order of combined operations.' },
        frontMath: '( ) -> × / ÷ -> + / -',
        back: { bm: 'Kurungan dahulu, diikuti darab atau bahagi (kiri ke kanan), kemudian tambah atau tolak (kiri ke kanan).', en: 'Brackets first, then multiply or divide (left to right), then add or subtract (left to right).' },
        hint: { bm: 'Ingat peraturan kurungan dahulu', en: 'Remember brackets come first' },
      },
      {
        id: 'y5-c1-fc4',
        front: { bm: 'Bundarkan 649 782 kepada puluh ribu terdekat.', en: 'Round 649 782 to the nearest ten thousand.' },
        frontMath: '649 782',
        back: { bm: '650 000 (digit ribu ialah 9, maka tambah 1 kepada 4).', en: '650 000 (the thousands digit is 9, so add 1 to 4).' },
        backMath: '650 000',
      },
    ],
    quiz: [
      {
        id: 'y5-c1-q1',
        tpLevel: 2,
        prompt: {
          bm: 'Apakah nilai digit bagi angka 6 dalam nombor 864 319?',
          en: 'What is the digit value of 6 in the number 864 319?',
        },
        options: [
          { bm: '600 000', en: '600 000' },
          { bm: '60 000', en: '60 000' },
          { bm: '6 000', en: '6 000' },
          { bm: 'Puluh ribu', en: 'Ten thousands' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Angka 6 berada pada nilai tempat puluh ribu, maka nilai digitnya ialah 60 000.',
          en: 'The digit 6 is in the ten thousands place, so its digit value is 60 000.',
        },
        steps: [
          { bm: 'Kenal pasti nilai tempat digit 6: puluh ribu.', en: 'Identify the place value of 6: ten thousands.' },
          { bm: 'Darab 6 dengan 10 000 = 60 000.', en: 'Multiply 6 by 10 000 = 60 000.' },
        ],
      },
      {
        id: 'y5-c1-q2',
        tpLevel: 3,
        prompt: {
          bm: 'Kumpulan nombor manakah yang kesemuanya terdiri daripada nombor perdana?',
          en: 'Which group of numbers consists ONLY of prime numbers?',
        },
        options: [
          { bm: '17, 21, 29, 31', en: '17, 21, 29, 31' },
          { bm: '13, 19, 27, 37', en: '13, 19, 27, 37' },
          { bm: '17, 23, 29, 31', en: '17, 23, 29, 31' },
          { bm: '11, 23, 41, 51', en: '11, 23, 41, 51' },
        ],
        correctIndex: 2,
        explanation: {
          bm: '21 = 3 × 7, 27 = 3 × 9, dan 51 = 3 × 17. Hanya 17, 23, 29, dan 31 semuanya nombor perdana.',
          en: '21 = 3 × 7, 27 = 3 × 9, and 51 = 3 × 17. Only 17, 23, 29, and 31 are all prime.',
        },
        steps: [
          { bm: 'Semak setiap pilihan untuk faktor selain 1 dan dirinya sendiri.', en: 'Check each option for divisors other than 1 and itself.' },
          { bm: '21 ÷ 3 = 7, 27 ÷ 3 = 9, 51 ÷ 3 = 17; hanya 17, 23, 29, 31 tiada pembahagi lain.', en: '21 ÷ 3 = 7, 27 ÷ 3 = 9, 51 ÷ 3 = 17; only 17, 23, 29, 31 have no other divisors.' },
        ],
      },
      {
        id: 'y5-c1-q3',
        tpLevel: 4,
        prompt: {
          bm: 'Hitung nilai bagi ayat matematik di bawah.',
          en: 'Calculate the value of the expression below.',
        },
        promptMath: '24 600 - 360 × 25 + 1 400',
        options: [
          { bm: '14 200', en: '14 200' },
          { bm: '17 000', en: '17 000' },
          { bm: '607 400', en: '607 400' },
          { bm: '15 600', en: '15 600' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Selesaikan 360 × 25 = 9 000 dahulu, kemudian 24 600 - 9 000 + 1 400 = 17 000.',
          en: 'Compute 360 × 25 = 9 000 first, then 24 600 - 9 000 + 1 400 = 17 000.',
        },
        steps: [
          { bm: '360 × 25 = 9 000', en: '360 × 25 = 9 000' },
          { bm: '24 600 - 9 000 = 15 600', en: '24 600 - 9 000 = 15 600' },
          { bm: '15 600 + 1 400 = 17 000', en: '15 600 + 1 400 = 17 000' },
        ],
      },
      {
        id: 'y5-c1-q4',
        tpLevel: 5,
        prompt: {
          bm: 'Bundarkan 649 782 kepada puluh ribu terdekat, kemudian bahagikan hasilnya dengan 50.',
          en: 'Round 649 782 to the nearest ten thousand, then divide the result by 50.',
        },
        options: [
          { bm: '12 800', en: '12 800' },
          { bm: '13 000', en: '13 000' },
          { bm: '13 200', en: '13 200' },
          { bm: '130 000', en: '130 000' },
        ],
        correctIndex: 1,
        explanation: {
          bm: '649 782 dibundarkan kepada puluh ribu terdekat menjadi 650 000. Kemudian 650 000 ÷ 50 = 13 000.',
          en: '649 782 rounded to the nearest ten thousand is 650 000. Then 650 000 ÷ 50 = 13 000.',
        },
        steps: [
          { bm: 'Bundarkan 649 782 kepada puluh ribu terdekat: 650 000.', en: 'Round 649 782 to the nearest ten thousand: 650 000.' },
          { bm: 'Bahagi 650 000 dengan 50 = 13 000.', en: 'Divide 650 000 by 50 = 13 000.' },
        ],
      },
      {
        id: 'y5-c1-q5',
        tpLevel: 6,
        prompt: {
          bm: 'Sebuah syarikat percetakan mencetak 840 000 buah buku. Sebanyak 165 000 buah dihantar ke Sabah, 225 000 buah ke Sarawak, dan bakinya diagihkan sama rata kepada 15 daerah di Semenanjung. Berapakah bilangan buku yang diterima oleh setiap daerah?',
          en: 'A printing company printed 840 000 books. 165 000 books were sent to Sabah, 225 000 to Sarawak, and the remainder was distributed equally among 15 districts in Peninsular Malaysia. How many books did each district receive?',
        },
        options: [
          { bm: '28 000', en: '28 000' },
          { bm: '30 000', en: '30 000' },
          { bm: '32 000', en: '32 000' },
          { bm: '45 000', en: '45 000' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Baki buku = 840 000 - 165 000 - 225 000 = 450 000. Agihan kepada 15 daerah = 450 000 ÷ 15 = 30 000 buah.',
          en: 'Remaining books = 840 000 - 165 000 - 225 000 = 450 000. Shared among 15 districts = 450 000 ÷ 15 = 30 000 books.',
        },
        steps: [
          { bm: '840 000 - (165 000 + 225 000) = 450 000', en: '840 000 - (165 000 + 225 000) = 450 000' },
          { bm: '450 000 ÷ 15 = 30 000', en: '450 000 ÷ 15 = 30 000' },
        ],
      },
    ],
  },
  {
    id: 'y5-c2',
    year: 5,
    strandId: 'fractions',
    kssrArea: 'numbers-ops',
    labId: 'fractions',
    dskpCode: '2.1 - 2.4',
    title: {
      bm: 'Pecahan, Perpuluhan & Peratus',
      en: 'Fractions, Decimals & Percentages',
    },
    subtitle: {
      bm: 'Pendaraban pecahan, pembundaran serta operasi perpuluhan, dan peratus melebihi 100%',
      en: 'Multiplying fractions, rounding and operating on decimals, and percentages over 100%',
    },
    learningObjectives: [
      {
        bm: 'Mendarab nombor bulat, pecahan wajar, dan nombor bercampur dengan pecahan.',
        en: 'Multiply whole numbers, proper fractions, and mixed numbers by fractions.',
      },
      {
        bm: 'Membundarkan nombor perpuluhan sehingga tiga tempat perpuluhan.',
        en: 'Round decimals up to three decimal places.',
      },
      {
        bm: 'Menambah, menolak, mendarab, dan membahagi nombor perpuluhan dengan tepat.',
        en: 'Add, subtract, multiply, and divide decimals accurately.',
      },
      {
        bm: 'Menukar nombor bercampur atau perpuluhan kepada peratus melebihi 100% dan menghitung kuantitinya.',
        en: 'Convert mixed numbers or decimals to percentages over 100% and compute their quantities.',
      },
    ],
    estimatedMinutes: 30,
    notes: [
      {
        id: 'y5-c2-n1',
        heading: {
          bm: 'Pendaraban Pecahan & Nombor Bercampur',
          en: 'Multiplying Fractions & Mixed Numbers',
        },
        body: {
          bm: 'Untuk mendarab nombor bercampur dengan pecahan wajar atau nombor bulat, tukarkan nombor bercampur kepada pecahan tak wajar terlebih dahulu. Kemudian darab pengangka dengan pengangka dan penyebut dengan penyebut.',
          en: 'To multiply a mixed number by a proper fraction or whole number, convert the mixed number into an improper fraction first. Then multiply numerator by numerator and denominator by denominator.',
        },
        formula: 'mixed(1,2,3) × frac(3,5) = frac(5,3) × frac(3,5) = 1',
        keyPoints: [
          {
            bm: 'Anda boleh mempermudah secara bersilang sebelum mendarab bagi mengelakkan nombor yang terlalu besar.',
            en: 'You can cross-simplify before multiplying to avoid unnecessarily large numbers.',
          },
          {
            bm: 'Sentiasa tulis jawapan akhir dalam bentuk pecahan termudah atau nombor bercampur.',
            en: 'Always express the final answer in simplest form or as a mixed number.',
          },
        ],
      },
      {
        id: 'y5-c2-n2',
        heading: {
          bm: 'Pembundaran & Operasi Perpuluhan',
          en: 'Rounding & Operations on Decimals',
        },
        body: {
          bm: 'Nombor perpuluhan boleh dibundarkan kepada satu, dua, atau tiga tempat perpuluhan. Dalam penambahan dan penolakan bentuk lazim, titik perpuluhan mesti disusun lurus dalam satu lajur.',
          en: 'Decimals can be rounded to one, two, or three decimal places. In standard addition and subtraction layouts, decimal points must align vertically in a single column.',
        },
        formula: '14.685 + 7.468 = 22.153',
        lazim: {
          operator: '+',
          top: '14.685',
          bottom: ' 7.468',
          result: '22.153',
          carry: '11 11 ',
          caption: {
            bm: 'Selaraskan titik perpuluhan sebelum menambah setiap nilai tempat.',
            en: 'Align decimal points before adding each place value.',
          },
        },
      },
      {
        id: 'y5-c2-n3',
        heading: {
          bm: 'Peratus Melebihi 100%',
          en: 'Percentages Greater than 100%',
        },
        body: {
          bm: 'Peratus melebihi 100% mewakili kuantiti yang lebih besar daripada satu keseluruhan. Nombor bercampur dan perpuluhan yang lebih besar daripada 1 boleh ditukar kepada peratus dengan mendarab 100%.',
          en: 'Percentages greater than 100% represent quantities larger than one whole. Mixed numbers and decimals greater than 1 can be converted to percentages by multiplying by 100%.',
        },
        formula: 'mixed(1,1,4) = 1.25 = 1.25 × 100% = 125%',
        table: {
          headers: [
            { bm: 'Nombor Bercampur', en: 'Mixed Number' },
            { bm: 'Perpuluhan', en: 'Decimal' },
            { bm: 'Peratus', en: 'Percentage' },
          ],
          rows: [
            ['1 1/4', '1.25', '125%'],
            ['1 1/2', '1.50', '150%'],
            ['2 2/5', '2.40', '240%'],
            ['2 3/4', '2.75', '275%'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        id: 'y5-c2-ex1',
        title: {
          bm: 'Mendarab Nombor Bercampur dengan Pecahan Wajar',
          en: 'Multiplying a Mixed Number by a Proper Fraction',
        },
        problem: {
          bm: 'Cari hasil darab bagi ungkapan pecahan berikut dalam bentuk termudah.',
          en: 'Find the product of the following fraction expression in simplest form.',
        },
        problemMath: 'mixed(2,1,4) × frac(2,3)',
        tpLevel: 3,
        steps: [
          {
            title: { bm: 'Tukar kepada pecahan tak wajar', en: 'Convert to an improper fraction' },
            math: 'mixed(2,1,4) = frac(2 × 4 + 1,4) = frac(9,4)',
            explanation: {
              bm: 'Darab nombor bulat dengan penyebut dan tambah pengangka.',
              en: 'Multiply the whole number by the denominator and add the numerator.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
          {
            title: { bm: 'Darab dan permudahkan', en: 'Multiply and simplify' },
            math: 'frac(9,4) × frac(2,3) = frac(18,12) = frac(3,2) = mixed(1,1,2)',
            explanation: {
              bm: 'Bahagi 18 dan 12 dengan 6, kemudian tukar kepada nombor bercampur.',
              en: 'Divide 18 and 12 by 6, then convert to a mixed number.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
        ],
        finalAnswer: { bm: '1 1/2', en: '1 1/2' },
        finalMath: 'mixed(1,1,2)',
      },
      {
        id: 'y5-c2-ex2',
        title: {
          bm: 'Membundar Perpuluhan dan Mendarab',
          en: 'Rounding a Decimal and Multiplying',
        },
        problem: {
          bm: 'Bundarkan 16.475 kepada dua tempat perpuluhan, kemudian darabkan hasilnya dengan 5.',
          en: 'Round 16.475 to two decimal places, then multiply the result by 5.',
        },
        tpLevel: 4,
        steps: [
          {
            title: { bm: 'Bundarkan kepada dua tempat perpuluhan', en: 'Round to two decimal places' },
            math: '16.475 -> 16.48',
            explanation: {
              bm: 'Digit pada tempat perseribu ialah 5, jadi tambah 1 pada tempat perseratus (7 + 1 = 8).',
              en: 'The thousandths digit is 5, so add 1 to the hundredths digit (7 + 1 = 8).',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
          {
            title: { bm: 'Darab dengan 5', en: 'Multiply by 5' },
            math: '16.48 × 5 = 82.40',
            explanation: {
              bm: '1 648 × 5 = 8 240, kemudian letakkan titik perpuluhan dua tempat dari kanan.',
              en: '1 648 × 5 = 8 240, then place the decimal point two places from the right.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
        ],
        finalAnswer: { bm: '82.4', en: '82.4' },
        finalMath: '82.4',
      },
      {
        id: 'y5-c2-ex3',
        title: {
          bm: 'Menghitung Kuantiti daripada Peratus Melebihi 100%',
          en: 'Computing Quantity from a Percentage Over 100%',
        },
        problem: {
          bm: 'Sebuah perpustakaan sekolah mempunyai 320 buah buku cerita pada tahun lalu. Pada tahun ini, bilangan buku cerita ialah 135% daripada bilangan tahun lalu. Berapakah bilangan buku cerita sekarang?',
          en: 'A school library had 320 storybooks last year. This year, the number of storybooks is 135% of last year’s count. How many storybooks are there now?',
        },
        tpLevel: 5,
        steps: [
          {
            title: { bm: 'Tulis dalam bentuk pecahan per seratus', en: 'Write as a fraction out of 100' },
            math: 'frac(135,100) × 320',
            explanation: {
              bm: '135% bermakna 135 per 100 daripada jumlah asal.',
              en: '135% means 135 per 100 of the original total.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
          {
            title: { bm: 'Hitung nilai sebenar', en: 'Calculate the actual value' },
            math: '1.35 × 320 = 432',
            explanation: {
              bm: '100% bersamaan 320 buah, dan 35% bersamaan 112 buah; jumlahnya 432 buah.',
              en: '100% equals 320 books and 35% equals 112 books; their sum is 432 books.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
        ],
        finalAnswer: { bm: '432 buah buku cerita', en: '432 storybooks' },
        finalMath: '432',
      },
    ],
    tips: [
      {
        id: 'y5-c2-t1',
        kind: 'tip',
        title: { bm: 'Pecahkan Peratus Melebihi 100%', en: 'Split Percentages Over 100%' },
        content: {
          bm: 'Untuk mengira 135% daripada sesuatu nilai dengan pantas, pecahkan kepada 100% + 35%. Nilai 100% ialah nombor asal itu sendiri!',
          en: 'To quickly calculate 135% of a value, split it into 100% + 35%. The 100% portion is simply the original number itself!',
        },
        example: '135% × 320 = 320 + (0.35 × 320) = 320 + 112 = 432',
      },
      {
        id: 'y5-c2-t2',
        kind: 'mistake',
        title: { bm: 'Kesilapan Lazim: Mendarab Terus Nombor Bulat dengan Pecahan', en: 'Common Mistake: Multiplying Whole and Fraction Parts Separately' },
        content: {
          bm: 'Jangan darab nombor bulat dengan pengangka sahaja tanpa menukar nombor bercampur kepada pecahan tak wajar, seperti menganggap 2 1/4 × 2/3 = 2 2/12.',
          en: 'Do not multiply only the fraction part while keeping the whole number untouched, such as writing 2 1/4 × 2/3 = 2 2/12.',
        },
      },
      {
        id: 'y5-c2-t3',
        kind: 'kbat',
        title: { bm: 'Semak Kewajaran Jawapan Perpuluhan', en: 'Check Reasonableness of Decimal Answers' },
        content: {
          bm: 'Anggarkan jawapan dengan nombor bulat terdekat sebelum mengira. Jika 16.48 × 5 dianggarkan sebagai 16 × 5 = 80, jawapan tepat mestilah sekitar 80 dan bukannya 8.24 atau 824.',
          en: 'Estimate with nearby whole numbers before computing. Since 16.48 × 5 is roughly 16 × 5 = 80, the exact answer must be near 80, never 8.24 or 824.',
        },
      },
    ],
    flashcards: [
      {
        id: 'y5-c2-fc1',
        front: { bm: 'Tukarkan 2 3/4 kepada peratus.', en: 'Convert 2 3/4 to a percentage.' },
        frontMath: 'mixed(2,3,4)',
        back: { bm: '275% (kerana 2.75 × 100% = 275%).', en: '275% (because 2.75 × 100% = 275%).' },
        backMath: '275%',
      },
      {
        id: 'y5-c2-fc2',
        front: { bm: 'Apakah hasil bagi 1 3/5 × 5/8?', en: 'What is 1 3/5 × 5/8?' },
        frontMath: 'mixed(1,3,5) × frac(5,8)',
        back: { bm: '1 (kerana 8/5 × 5/8 = 40/40 = 1).', en: '1 (because 8/5 × 5/8 = 40/40 = 1).' },
        backMath: '1',
      },
      {
        id: 'y5-c2-fc3',
        front: { bm: 'Bundarkan 19.3847 kepada tiga tempat perpuluhan.', en: 'Round 19.3847 to three decimal places.' },
        frontMath: '19.3847',
        back: { bm: '19.385 (digit keempat ialah 7, maka tambah 1 pada 4).', en: '19.385 (the fourth decimal digit is 7, so add 1 to 4).' },
        backMath: '19.385',
      },
      {
        id: 'y5-c2-fc4',
        front: { bm: 'Mengapakah titik perpuluhan mesti lurus semasa menambah?', en: 'Why must decimal points align vertically when adding?' },
        back: { bm: 'Supaya digit pada nilai tempat yang sama (persepuluh, perseratus, perseribu) ditambah dengan betul.', en: 'So digits of the same place value (tenths, hundredths, thousandths) are added together properly.' },
      },
    ],
    quiz: [
      {
        id: 'y5-c2-q1',
        tpLevel: 2,
        prompt: {
          bm: 'Bundarkan 19.3847 kepada tiga tempat perpuluhan.',
          en: 'Round 19.3847 to three decimal places.',
        },
        options: [
          { bm: '19.384', en: '19.384' },
          { bm: '19.385', en: '19.385' },
          { bm: '19.390', en: '19.390' },
          { bm: '19.400', en: '19.400' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Digit keempat selepas titik perpuluhan ialah 7 (≥ 5), maka digit ketiga (4) ditambah 1 menjadi 5.',
          en: 'The fourth digit after the decimal point is 7 (≥ 5), so the third digit (4) increases by 1 to 5.',
        },
        steps: [
          { bm: 'Kenal pasti digit ketiga (4) dan digit keempat (7).', en: 'Identify the third decimal digit (4) and fourth digit (7).' },
          { bm: 'Oleh sebab 7 ≥ 5, tambah 1 kepada 4 menjadi 19.385.', en: 'Since 7 ≥ 5, add 1 to 4 to get 19.385.' },
        ],
      },
      {
        id: 'y5-c2-q2',
        tpLevel: 3,
        prompt: {
          bm: 'Hitung hasil darab berikut.',
          en: 'Calculate the following product.',
        },
        promptMath: 'mixed(1,3,5) × frac(5,8)',
        options: [
          { bm: '1/2', en: '1/2' },
          { bm: '1', en: '1' },
          { bm: '1 3/8', en: '1 3/8' },
          { bm: '2', en: '2' },
        ],
        optionMaths: ['frac(1,2)', '1', 'mixed(1,3,8)', '2'],
        correctIndex: 1,
        explanation: {
          bm: '1 3/5 = 8/5. Apabila didarab dengan 5/8, hasilnya ialah 40/40 = 1.',
          en: '1 3/5 = 8/5. Multiplying by 5/8 gives 40/40 = 1.',
        },
        steps: [
          { bm: 'Tukar 1 3/5 kepada pecahan tak wajar 8/5.', en: 'Convert 1 3/5 to improper fraction 8/5.' },
          { bm: 'Darab 8/5 × 5/8 = 40/40 = 1.', en: 'Multiply 8/5 × 5/8 = 40/40 = 1.' },
        ],
      },
      {
        id: 'y5-c2-q3',
        tpLevel: 4,
        prompt: {
          bm: 'Selesaikan ungkapan perpuluhan di bawah.',
          en: 'Evaluate the decimal expression below.',
        },
        promptMath: '24.6 ÷ 12 + 3.85',
        options: [
          { bm: '5.85', en: '5.85' },
          { bm: '5.9', en: '5.9' },
          { bm: '6.05', en: '6.05' },
          { bm: '4.9', en: '4.9' },
        ],
        correctIndex: 1,
        explanation: {
          bm: '24.6 ÷ 12 = 2.05, kemudian 2.05 + 3.85 = 5.90 atau 5.9.',
          en: '24.6 ÷ 12 = 2.05, then 2.05 + 3.85 = 5.90 or 5.9.',
        },
        steps: [
          { bm: 'Bahagi dahulu: 24.6 ÷ 12 = 2.05.', en: 'Divide first: 24.6 ÷ 12 = 2.05.' },
          { bm: 'Tambah: 2.05 + 3.85 = 5.9.', en: 'Add: 2.05 + 3.85 = 5.9.' },
        ],
      },
      {
        id: 'y5-c2-q4',
        tpLevel: 4,
        prompt: {
          bm: 'Nyatakan 2 3/4 sebagai peratus.',
          en: 'Express 2 3/4 as a percentage.',
        },
        promptMath: 'mixed(2,3,4)',
        options: [
          { bm: '234%', en: '234%' },
          { bm: '240%', en: '240%' },
          { bm: '275%', en: '275%' },
          { bm: '325%', en: '325%' },
        ],
        correctIndex: 2,
        explanation: {
          bm: '2 3/4 = 2.75, dan 2.75 × 100% = 275%.',
          en: '2 3/4 = 2.75, and 2.75 × 100% = 275%.',
        },
        steps: [
          { bm: 'Tukar 2 3/4 kepada perpuluhan: 2.75.', en: 'Convert 2 3/4 to a decimal: 2.75.' },
          { bm: 'Darab dengan 100%: 2.75 × 100% = 275%.', en: 'Multiply by 100%: 2.75 × 100% = 275%.' },
        ],
      },
      {
        id: 'y5-c2-q5',
        tpLevel: 6,
        prompt: {
          bm: 'Bulan lepas Farah menyimpan RM240. Bulan ini simpanannya ialah 145% daripada simpanan bulan lepas. Berapakah jumlah simpanan Farah bagi kedua-dua bulan tersebut?',
          en: 'Last month Farah saved RM240. This month her savings are 145% of last month’s savings. What are Farah’s total savings for both months?',
        },
        options: [
          { bm: 'RM348', en: 'RM348' },
          { bm: 'RM488', en: 'RM488' },
          { bm: 'RM588', en: 'RM588' },
          { bm: 'RM628', en: 'RM628' },
        ],
        correctIndex: 2,
        explanation: {
          bm: 'Simpanan bulan ini = 1.45 × RM240 = RM348. Jumlah kedua-dua bulan = RM240 + RM348 = RM588.',
          en: 'This month’s savings = 1.45 × RM240 = RM348. Total for both months = RM240 + RM348 = RM588.',
        },
        steps: [
          { bm: 'Simpanan bulan ini: 1.45 × RM240 = RM348', en: 'This month: 1.45 × RM240 = RM348' },
          { bm: 'Jumlah simpanan: RM240 + RM348 = RM588', en: 'Total savings: RM240 + RM348 = RM588' },
        ],
      },
    ],
  },
  {
    id: 'y5-c3',
    year: 5,
    strandId: 'money',
    kssrArea: 'numbers-ops',
    labId: 'ringgit',
    dskpCode: '3.1 - 3.5',
    title: {
      bm: 'Wang: Simpanan, Pelaburan, Faedah & Dividen',
      en: 'Money: Savings, Investment, Interest & Dividend',
    },
    subtitle: {
      bm: 'Membandingkan faedah mudah, faedah kompaun, dividen, serta perancangan kewangan berhemah',
      en: 'Comparing simple interest, compound interest, dividends, and prudent financial planning',
    },
    learningObjectives: [
      {
        bm: 'Membezakan maksud simpanan dan pelaburan dalam kehidupan seharian.',
        en: 'Distinguish between savings and investment in everyday life.',
      },
      {
        bm: 'Mengira faedah mudah dan faedah kompaun bagi tempoh simpanan tertentu.',
        en: 'Calculate simple interest and compound interest for a given savings period.',
      },
      {
        bm: 'Menghitung dividen pelaburan dan membandingkan pulangan kewangan.',
        en: 'Compute investment dividends and compare financial returns.',
      },
    ],
    estimatedMinutes: 25,
    notes: [
      {
        id: 'y5-c3-n1',
        heading: {
          bm: 'Simpanan dan Pelaburan',
          en: 'Savings and Investment',
        },
        body: {
          bm: 'Simpanan ialah wang yang dimasukkan ke dalam akaun bank untuk keselamatan dan keperluan masa depan. Pelaburan pula ialah penggunaan wang untuk membeli aset atau saham unit amanah bagi menjana pulangan yang lebih tinggi dalam jangka panjang.',
          en: 'Savings is money deposited in a bank account for safety and future needs. Investment is putting money into assets or unit trusts to generate higher long-term returns.',
        },
        keyPoints: [
          {
            bm: 'Simpanan berisiko rendah dan mudah dikeluarkan apabila berlaku kecemasan.',
            en: 'Savings carry low risk and remain easily accessible during emergencies.',
          },
          {
            bm: 'Pelaburan menawarkan pulangan berpotensi lebih tinggi tetapi mempunyai tahap risiko.',
            en: 'Investments offer potentially higher returns but come with a degree of risk.',
          },
        ],
      },
      {
        id: 'y5-c3-n2',
        heading: {
          bm: 'Faedah Mudah berbanding Faedah Kompaun',
          en: 'Simple Interest versus Compound Interest',
        },
        body: {
          bm: 'Faedah mudah dikira hanya berdasarkan jumlah pokok (prinsipal) asal pada setiap tahun. Faedah kompaun pula dikira berdasarkan prinsipal ditambah faedah yang terkumpul pada tahun sebelumnya.',
          en: 'Simple interest is calculated only on the original principal each year. Compound interest is calculated on the principal plus any interest accumulated from previous years.',
        },
        formula: 'Faedah Mudah / Simple Interest = Prinsipal × Kadar × Tempoh (tahun)',
        table: {
          headers: [
            { bm: 'Tahun (Pokok RM10 000, 4%)', en: 'Year (Principal RM10 000, 4%)' },
            { bm: 'Faedah Mudah', en: 'Simple Interest' },
            { bm: 'Faedah Kompaun', en: 'Compound Interest' },
          ],
          rows: [
            ['Tahun 1 / Year 1', 'RM400 (Jumlah: RM10 400)', 'RM400 (Jumlah: RM10 400)'],
            ['Tahun 2 / Year 2', 'RM400 (Jumlah: RM10 800)', 'RM416 (Jumlah: RM10 816)'],
          ],
        },
      },
      {
        id: 'y5-c3-n3',
        heading: {
          bm: 'Dividen serta Kredit dan Hutang',
          en: 'Dividends, Credit, and Debt',
        },
        body: {
          bm: 'Dividen ialah agihan keuntungan yang dibayar kepada pelabur dalam saham atau unit amanah. Murid juga perlu memahami bahawa pembelian secara kredit mewujudkan hutang yang perlu dibayar balik mengikut tempoh.',
          en: 'A dividend is a share of profits paid to investors in stocks or unit trusts. Pupils must also understand that buying on credit creates debt that must be repaid over time.',
        },
        formula: 'Dividen / Dividend = Kadar Dividen (%) × Modal Pelaburan',
        keyPoints: [
          {
            bm: 'Faedah kompaun sentiasa memberi pulangan lebih tinggi daripada faedah mudah selepas tahun pertama pada kadar yang sama.',
            en: 'Compound interest always yields more than simple interest after the first year at the same rate.',
          },
        ],
      },
    ],
    workedExamples: [
      {
        id: 'y5-c3-ex1',
        title: {
          bm: 'Mengira Faedah Mudah',
          en: 'Calculating Simple Interest',
        },
        problem: {
          bm: 'Encik Hafiz menyimpan RM8 000 di dalam akaun simpanan dengan kadar faedah mudah 3.5% setahun selama 2 tahun. Berapakah jumlah wang Encik Hafiz selepas 2 tahun?',
          en: 'Mr Hafiz deposits RM8 000 in a savings account at a simple interest rate of 3.5% per annum for 2 years. What is his total balance after 2 years?',
        },
        tpLevel: 3,
        steps: [
          {
            title: { bm: 'Hitung faedah mudah untuk 2 tahun', en: 'Compute simple interest for 2 years' },
            math: 'RM8 000 × frac(3.5,100) × 2 = RM560',
            explanation: {
              bm: 'Faedah setahun ialah RM280, maka untuk 2 tahun ialah RM560.',
              en: 'One year of interest is RM280, so two years equals RM560.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
          {
            title: { bm: 'Tambah kepada wang pokok', en: 'Add to the principal' },
            math: 'RM8 000 + RM560 = RM8 560',
            explanation: {
              bm: 'Jumlah wang ialah gabungan modal asal dan faedah.',
              en: 'The total amount combines the original principal and interest.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
        ],
        finalAnswer: { bm: 'RM8 560', en: 'RM8 560' },
        finalMath: 'RM8 560',
      },
      {
        id: 'y5-c3-ex2',
        title: {
          bm: 'Mengira Faedah Kompaun',
          en: 'Calculating Compound Interest',
        },
        problem: {
          bm: 'Puan Mei melabur RM5 000 dengan kadar faedah kompaun 4% setahun. Hitung jumlah wangnya pada akhir tahun kedua.',
          en: 'Madam Mei invests RM5 000 at 4% compound interest per annum. Calculate her total amount at the end of the second year.',
        },
        tpLevel: 4,
        steps: [
          {
            title: { bm: 'Akhir tahun pertama', en: 'End of Year 1' },
            math: 'RM5 000 + (4% × RM5 000) = RM5 000 + RM200 = RM5 200',
            explanation: {
              bm: 'Faedah tahun pertama dikira atas RM5 000.',
              en: 'First-year interest is calculated on RM5 000.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
          {
            title: { bm: 'Akhir tahun kedua', en: 'End of Year 2' },
            math: 'RM5 200 + (4% × RM5 200) = RM5 200 + RM208 = RM5 408',
            explanation: {
              bm: 'Faedah tahun kedua dikira atas baki baharu RM5 200.',
              en: 'Second-year interest is calculated on the new balance of RM5 200.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
        ],
        finalAnswer: { bm: 'RM5 408', en: 'RM5 408' },
        finalMath: 'RM5 408',
      },
      {
        id: 'y5-c3-ex3',
        title: {
          bm: 'Membandingkan Dividen dengan Faedah Simpanan',
          en: 'Comparing Dividends with Savings Interest',
        },
        problem: {
          bm: 'Siti melabur RM12 000 dalam Unit Amanah A yang memberi dividen 6% setahun, manakala adiknya menyimpan RM12 000 di Bank B dengan faedah mudah 3.5% setahun. Hitung beza pulangan mereka selepas 1 tahun.',
          en: 'Siti invests RM12 000 in Unit Trust A giving a 6% annual dividend, while her sister deposits RM12 000 in Bank B at 3.5% simple interest per annum. Find the difference in their returns after 1 year.',
        },
        tpLevel: 5,
        steps: [
          {
            title: { bm: 'Hitung dividen Unit Amanah A', en: 'Calculate Unit Trust A dividend' },
            math: '6% × RM12 000 = RM720',
            explanation: {
              bm: 'Pulangan Siti ialah RM720.',
              en: 'Siti’s return is RM720.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
          {
            title: { bm: 'Hitung faedah Bank B dan bezanya', en: 'Calculate Bank B interest and the difference' },
            math: '3.5% × RM12 000 = RM420; RM720 - RM420 = RM300',
            explanation: {
              bm: 'Tolak pulangan yang lebih kecil daripada yang lebih besar.',
              en: 'Subtract the smaller return from the larger return.',
            },
            markHint: { bm: '2 markah', en: '2 marks' },
          },
        ],
        finalAnswer: { bm: 'RM300', en: 'RM300' },
        finalMath: 'RM300',
      },
    ],
    tips: [
      {
        id: 'y5-c3-t1',
        kind: 'tip',
        title: { bm: 'Kira Tahun demi Tahun untuk Faedah Kompaun', en: 'Compute Year by Year for Compound Interest' },
        content: {
          bm: 'Sentiasa tambahkan faedah tahun semasa kepada baki sebelum mengira faedah tahun berikutnya supaya anda tidak tertinggal kesan pengkompaunan.',
          en: 'Always add the current year’s interest to the balance before calculating the next year’s interest so you capture compounding accurately.',
        },
      },
      {
        id: 'y5-c3-t2',
        kind: 'mistake',
        title: { bm: 'Kesilapan Lazim: Mendarab Faedah Kompaun Terus dengan Bilangan Tahun', en: 'Common Mistake: Multiplying Compound Interest Directly by Years' },
        content: {
          bm: 'Cara mendarab faedah tahun pertama dengan bilangan tahun hanya sah untuk faedah mudah, bukan faedah kompaun.',
          en: 'Multiplying the first year’s interest by the number of years only works for simple interest, not compound interest.',
        },
      },
      {
        id: 'y5-c3-t3',
        kind: 'kbat',
        title: { bm: 'Bezakan Permintaan Soalan: Faedah Sahaja atau Jumlah Wang', en: 'Distinguish What Is Asked: Interest Only or Total Balance' },
        content: {
          bm: 'Baca akhir soalan dengan teliti sama ada ia meminta "jumlah faedah yang diterima" atau "jumlah wang keseluruhan selepas tempoh simpanan".',
          en: 'Read the final sentence carefully to see whether it asks for "total interest earned" or "total balance after the savings period".',
        },
      },
    ],
    flashcards: [
      {
        id: 'y5-c3-fc1',
        front: { bm: 'Apakah perbezaan utama faedah mudah dan faedah kompaun?', en: 'What is the main difference between simple and compound interest?' },
        back: { bm: 'Faedah mudah dikira atas modal asal sahaja; faedah kompaun dikira atas modal dan faedah terkumpul.', en: 'Simple interest is based on original principal only; compound interest is based on principal plus accumulated interest.' },
      },
      {
        id: 'y5-c3-fc2',
        front: { bm: 'Apakah dividen?', en: 'What is a dividend?' },
        back: { bm: 'Pulangan keuntungan yang dibayar kepada pemegang saham atau pelabur unit amanah.', en: 'A profit payout distributed to shareholders or unit trust investors.' },
      },
      {
        id: 'y5-c3-fc3',
        front: { bm: 'Hitung faedah mudah 5% setahun ke atas RM6 000 selama 3 tahun.', en: 'Find simple interest of 5% p.a. on RM6 000 for 3 years.' },
        frontMath: 'RM6 000 × 5% × 3',
        back: { bm: 'RM900 (RM300 setiap tahun × 3 tahun).', en: 'RM900 (RM300 per year × 3 years).' },
        backMath: 'RM900',
      },
      {
        id: 'y5-c3-fc4',
        front: { bm: 'Mengapakah simpanan dan pelaburan penting?', en: 'Why are savings and investments important?' },
        back: { bm: 'Simpanan melindungi dana kecemasan manakala pelaburan membantu mengembangkan kekayaan jangka panjang.', en: 'Savings protect emergency funds while investments help grow long-term wealth.' },
      },
    ],
    quiz: [
      {
        id: 'y5-c3-q1',
        tpLevel: 2,
        prompt: {
          bm: 'Antara berikut, pernyataan manakah yang betul tentang faedah kompaun?',
          en: 'Which of the following statements is true about compound interest?',
        },
        options: [
          { bm: 'Dikira atas prinsipal asal sahaja setiap tahun', en: 'Calculated on original principal only every year' },
          { bm: 'Dikira atas prinsipal ditambah faedah tahun-tahun sebelumnya', en: 'Calculated on principal plus prior years’ interest' },
          { bm: 'Sentiasa lebih rendah daripada faedah mudah', en: 'Always lower than simple interest' },
          { bm: 'Hanya dibayar kepada pinjaman kereta', en: 'Paid only on car loans' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Faedah kompaun memberikan faedah ke atas faedah yang telah terkumpul selain modal asal.',
          en: 'Compound interest earns interest on previously accumulated interest in addition to the original principal.',
        },
        steps: [
          { bm: 'Bandingkan definisi faedah mudah dan faedah kompaun.', en: 'Compare simple and compound interest definitions.' },
          { bm: 'Faedah kompaun dikira atas prinsipal dan faedah terkumpul.', en: 'Compound interest builds on principal plus accumulated interest.' },
        ],
      },
      {
        id: 'y5-c3-q2',
        tpLevel: 3,
        prompt: {
          bm: 'Hitung faedah mudah yang diperoleh daripada simpanan RM6 000 pada kadar 5% setahun selama 3 tahun.',
          en: 'Calculate the simple interest earned from saving RM6 000 at 5% per annum for 3 years.',
        },
        options: [
          { bm: 'RM300', en: 'RM300' },
          { bm: 'RM600', en: 'RM600' },
          { bm: 'RM900', en: 'RM900' },
          { bm: 'RM6 900', en: 'RM6 900' },
        ],
        correctIndex: 2,
        explanation: {
          bm: 'Faedah = RM6 000 × 0.05 × 3 = RM900.',
          en: 'Interest = RM6 000 × 0.05 × 3 = RM900.',
        },
        steps: [
          { bm: 'Faedah setahun = 5% × RM6 000 = RM300.', en: 'Annual interest = 5% × RM6 000 = RM300.' },
          { bm: 'Untuk 3 tahun = RM300 × 3 = RM900.', en: 'For 3 years = RM300 × 3 = RM900.' },
        ],
      },
      {
        id: 'y5-c3-q3',
        tpLevel: 4,
        prompt: {
          bm: 'Amir menyimpan RM10 000 dengan kadar faedah kompaun 5% setahun. Berapakah jumlah wangnya selepas 2 tahun?',
          en: 'Amir deposits RM10 000 at 5% compound interest per annum. What is his total balance after 2 years?',
        },
        options: [
          { bm: 'RM10 500', en: 'RM10 500' },
          { bm: 'RM11 000', en: 'RM11 000' },
          { bm: 'RM11 025', en: 'RM11 025' },
          { bm: 'RM11 050', en: 'RM11 050' },
        ],
        correctIndex: 2,
        explanation: {
          bm: 'Akhir Tahun 1 = RM10 500. Akhir Tahun 2 = RM10 500 + (5% × RM10 500) = RM10 500 + RM525 = RM11 025.',
          en: 'End of Year 1 = RM10 500. End of Year 2 = RM10 500 + (5% × RM10 500) = RM10 500 + RM525 = RM11 025.',
        },
        steps: [
          { bm: 'Tahun 1: RM10 000 + RM500 = RM10 500.', en: 'Year 1: RM10 000 + RM500 = RM10 500.' },
          { bm: 'Tahun 2: RM10 500 + (5% × RM10 500) = RM11 025.', en: 'Year 2: RM10 500 + (5% × RM10 500) = RM11 025.' },
        ],
      },
      {
        id: 'y5-c3-q4',
        tpLevel: 5,
        prompt: {
          bm: 'Encik Razak melabur RM15 000 dan menerima dividen sebanyak RM975 bagi tahun tersebut. Berapakah kadar dividen yang diperolehnya?',
          en: 'Mr Razak invested RM15 000 and received a dividend of RM975 for the year. What was his dividend rate?',
        },
        options: [
          { bm: '5.5%', en: '5.5%' },
          { bm: '6.0%', en: '6.0%' },
          { bm: '6.5%', en: '6.5%' },
          { bm: '7.0%', en: '7.0%' },
        ],
        correctIndex: 2,
        explanation: {
          bm: 'Kadar dividen = (975 ÷ 15 000) × 100% = 6.5%.',
          en: 'Dividend rate = (975 ÷ 15 000) × 100% = 6.5%.',
        },
        steps: [
          { bm: 'Bahagi dividen dengan modal: 975 ÷ 15 000 = 0.065.', en: 'Divide dividend by capital: 975 ÷ 15 000 = 0.065.' },
          { bm: 'Darab dengan 100% = 6.5%.', en: 'Multiply by 100% = 6.5%.' },
        ],
      },
      {
        id: 'y5-c3-q5',
        tpLevel: 6,
        prompt: {
          bm: 'Puan Lina membahagikan RM20 000 sama rata ke dalam Bank X (faedah mudah 4% setahun) dan Bank Y (faedah kompaun 4% setahun). Berapakah jumlah faedah yang diterimanya daripada kedua-dua bank selepas 2 tahun?',
          en: 'Madam Lina splits RM20 000 equally between Bank X (4% simple interest p.a.) and Bank Y (4% compound interest p.a.). What is the total interest she earns from both banks after 2 years?',
        },
        options: [
          { bm: 'RM1 600', en: 'RM1 600' },
          { bm: 'RM1 616', en: 'RM1 616' },
          { bm: 'RM1 632', en: 'RM1 632' },
          { bm: 'RM1 816', en: 'RM1 816' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Bank X (RM10 000): RM10 000 × 4% × 2 = RM800. Bank Y (RM10 000): Tahun 1 = RM400, Tahun 2 = RM416, jumlah RM816. Jumlah faedah = RM800 + RM816 = RM1 616.',
          en: 'Bank X (RM10 000): RM10 000 × 4% × 2 = RM800. Bank Y (RM10 000): Year 1 = RM400, Year 2 = RM416, total RM816. Total interest = RM800 + RM816 = RM1 616.',
        },
        steps: [
          { bm: 'Bank X: RM10 000 × 4% × 2 = RM800.', en: 'Bank X: RM10 000 × 4% × 2 = RM800.' },
          { bm: 'Bank Y: Tahun 1 RM400 + Tahun 2 (4% × RM10 400 = RM416) = RM816.', en: 'Bank Y: Year 1 RM400 + Year 2 (4% × RM10 400 = RM416) = RM816.' },
          { bm: 'Jumlah faedah = RM800 + RM816 = RM1 616.', en: 'Total interest = RM800 + RM816 = RM1 616.' },
        ],
      },
    ],
  },
  {
    id: 'y5-c4',
    year: 5,
    strandId: 'time',
    kssrArea: 'measurement-geometry',
    labId: 'clock',
    dskpCode: '4.1 - 4.4',
    title: {
      bm: 'Masa dan Waktu: Tempoh serta Penukaran Unit',
      en: 'Time: Duration and Unit Conversions',
    },
    subtitle: {
      bm: 'Mengira tempoh hari, bulan, dan tahun serta penukaran unit masa melibatkan pecahan dan perpuluhan',
      en: 'Computing duration in days, months, and years, plus time unit conversions with fractions and decimals',
    },
    learningObjectives: [
      {
        bm: 'Menentukan tempoh masa dalam hari, bulan, dan tahun termasuk tahun lompat.',
        en: 'Determine elapsed duration in days, months, and years, including leap years.',
      },
      {
        bm: 'Menukar unit masa melibatkan pecahan dan perpuluhan bagi jam, hari, tahun, dekad, dan abad.',
        en: 'Convert time units involving fractions and decimals across hours, days, years, decades, and centuries.',
      },
      {
        bm: 'Menyelesaikan operasi tambah dan tolak masa dalam bentuk pecahan dan perpuluhan.',
        en: 'Solve addition and subtraction of time expressed in fractions and decimals.',
      },
    ],
    estimatedMinutes: 30,
    notes: [
      {
        id: 'y5-c4-n1',
        heading: {
          bm: 'Menghitung Tempoh dalam Hari, Bulan & Tahun',
          en: 'Calculating Duration in Days, Months & Years',
        },
        body: {
          bm: 'Untuk mengira bilangan hari antara dua tarikh, kira baki hari pada bulan pertama, tambah bilangan hari penuh pada bulan-bulan pertengahan, dan tambah tarikh pada bulan terakhir. Ingat bahawa tahun lompat (boleh dibahagi tepat dengan 4, seperti 2024) mempunyai 29 hari pada bulan Februari.',
          en: 'To count days between two dates, find remaining days in the first month, add full days of intermediate months, and add the day count of the final month. Remember leap years (divisible by 4, such as 2024) have 29 days in February.',
        },
        keyPoints: [
          {
            bm: 'Bulan dengan 31 hari: Januari, Mac, Mei, Julai, Ogos, Oktober, Disember.',
            en: 'Months with 31 days: January, March, May, July, August, October, December.',
          },
          {
            bm: 'Jika soalan menyebut "kedua-dua tarikh termasuk" (inklusif), tambah 1 hari kepada selisih hari.',
            en: 'If a question specifies "both dates inclusive", add 1 day to the date difference.',
          },
        ],
      },
      {
        id: 'y5-c4-n2',
        heading: {
          bm: 'Penukaran Unit Masa Pecahan & Perpuluhan',
          en: 'Fraction & Decimal Time Unit Conversions',
        },
        body: {
          bm: 'Berbeza daripada sistem metrik asas 10, penukaran unit masa menggunakan faktor 60, 24, 12, 10, atau 100. Darabkan apabila menukar unit besar kepada unit kecil, dan bahagikan untuk arah sebaliknya.',
          en: 'Unlike base-10 metric units, time conversions use factors of 60, 24, 12, 10, or 100. Multiply when converting a larger unit to a smaller unit, and divide in reverse.',
        },
        formula: 'frac(3,4) jam / hour = frac(3,4) × 60 min = 45 min',
        table: {
          headers: [
            { bm: 'Penukaran Unit', en: 'Unit Conversion' },
            { bm: 'Faktor', en: 'Factor' },
            { bm: 'Contoh Pecahan / Perpuluhan', en: 'Fraction / Decimal Example' },
          ],
          rows: [
            ['Jam -> Minit / Hour -> Min', '× 60', '0.5 jam = 30 min'],
            ['Hari -> Jam / Day -> Hour', '× 24', '1 1/4 hari = 30 jam'],
            ['Tahun -> Bulan / Year -> Month', '× 12', '2 1/2 tahun = 30 bulan'],
            ['Dekad -> Tahun / Decade -> Year', '× 10', '3.6 dekad = 36 tahun'],
            ['Abad -> Tahun / Century -> Year', '× 100', '1.4 abad = 140 tahun'],
          ],
        },
      },
      {
        id: 'y5-c4-n3',
        heading: {
          bm: 'Operasi Masa dalam Perpuluhan & Pecahan',
          en: 'Time Operations in Decimals & Fractions',
        },
        body: {
          bm: 'Sebelum menambah atau menolak dua nilai masa yang berlainan unit atau bentuk, tukarkan kedua-duanya kepada unit sasaran yang sama supaya pengiraan lebih kemas dan tepat.',
          en: 'Before adding or subtracting two time values in different units or forms, convert both to the same target unit for clean and accurate computation.',
        },
        formula: '1.5 abad + 2 dekad = 150 tahun + 20 tahun = 170 tahun',
        keyPoints: [
          {
            bm: '0.5 jam ialah 30 minit, bukan 50 minit!',
            en: '0.5 hour is 30 minutes, not 50 minutes!',
          },
        ],
      },
    ],
    workedExamples: [
      {
        id: 'y5-c4-ex1',
        title: {
          bm: 'Tempoh Masa Merentas Tahun Lompat',
          en: 'Elapsed Duration in a Leap Year',
        },
        problem: {
          bm: 'Hitung tempoh masa dalam hari dari 14 Mac 2024 hingga 5 Mei 2024.',
          en: 'Calculate the duration in days from 14 March 2024 to 5 May 2024.',
        },
        tpLevel: 3,
        steps: [
          {
            title: { bm: 'Kira baki hari bulan Mac', en: 'Count remaining days in March' },
            math: '31 - 14 = 17 hari / days',
            explanation: {
              bm: 'Bulan Mac mempunyai 31 hari.',
              en: 'March has 31 days.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
          {
            title: { bm: 'Tambah hari bulan April dan Mei', en: 'Add April and May days' },
            math: '17 + 30 + 5 = 52 hari / days',
            explanation: {
              bm: 'April mempunyai 30 hari dan Mei menyumbang 5 hari.',
              en: 'April has 30 days and May contributes 5 days.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
        ],
        finalAnswer: { bm: '52 hari', en: '52 days' },
        finalMath: '52',
      },
      {
        id: 'y5-c4-ex2',
        title: {
          bm: 'Penambahan Masa Nombor Bercampur dan Minit',
          en: 'Adding Mixed-Number Hours and Minutes',
        },
        problem: {
          bm: 'Hitung jumlah masa berikut dalam unit minit.',
          en: 'Calculate the total time below in minutes.',
        },
        problemMath: 'mixed(2,3,4) jam / hours + 45 minit / minutes',
        tpLevel: 4,
        steps: [
          {
            title: { bm: 'Tukar 2 3/4 jam kepada minit', en: 'Convert 2 3/4 hours to minutes' },
            math: 'frac(11,4) × 60 = 165 min',
            explanation: {
              bm: '2 jam = 120 minit dan 3/4 jam = 45 minit; jumlahnya 165 minit.',
              en: '2 hours = 120 minutes and 3/4 hour = 45 minutes; total is 165 minutes.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
          {
            title: { bm: 'Tambah 45 minit', en: 'Add 45 minutes' },
            math: '165 + 45 = 210 min',
            explanation: {
              bm: '210 minit bersamaan juga dengan 3 jam 30 minit.',
              en: '210 minutes is also equivalent to 3 hours 30 minutes.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
        ],
        finalAnswer: { bm: '210 minit', en: '210 minutes' },
        finalMath: '210 min',
      },
      {
        id: 'y5-c4-ex3',
        title: {
          bm: 'Penolakan Abad Perpuluhan dan Dekad',
          en: 'Subtracting Decimal Centuries and Decades',
        },
        problem: {
          bm: 'Cari beza antara 1.4 abad dengan 3 dekad 8 tahun dalam unit tahun.',
          en: 'Find the difference between 1.4 centuries and 3 decades 8 years in years.',
        },
        tpLevel: 5,
        steps: [
          {
            title: { bm: 'Tukarkan kedua-dua tempoh kepada tahun', en: 'Convert both durations to years' },
            math: '1.4 × 100 = 140 tahun / years; 3 × 10 + 8 = 38 tahun / years',
            explanation: {
              bm: '1 abad = 100 tahun dan 1 dekad = 10 tahun.',
              en: '1 century = 100 years and 1 decade = 10 years.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
          {
            title: { bm: 'Tolak nilai tahun', en: 'Subtract the years' },
            math: '140 - 38 = 102 tahun / years',
            explanation: {
              bm: 'Tolak 38 tahun daripada 140 tahun.',
              en: 'Subtract 38 years from 140 years.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
        ],
        finalAnswer: { bm: '102 tahun', en: '102 years' },
        finalMath: '102',
      },
    ],
    tips: [
      {
        id: 'y5-c4-t1',
        kind: 'tip',
        title: { bm: 'Kaedah Penumbuk untuk Bilangan Hari dalam Sebulan', en: 'Knuckle Method for Days in Each Month' },
        content: {
          bm: 'Genggam tangan anda: setiap bonggol buku jari mewakili bulan 31 hari, manakala lekuk di antaranya mewakili bulan 30 hari (kecuali Februari 28 atau 29 hari).',
          en: 'Make a fist: every knuckle bump represents a 31-day month, while the valleys between them represent 30-day months (except February with 28 or 29 days).',
        },
      },
      {
        id: 'y5-c4-t2',
        kind: 'mistake',
        title: { bm: 'Kesilapan Lazim: Menganggap 1.5 Jam = 1 Jam 50 Minit', en: 'Common Mistake: Treating 1.5 Hours as 1 Hour 50 Minutes' },
        content: {
          bm: '0.5 jam ialah separuh daripada 60 minit, iaitu 30 minit. Sentiasa darab bahagian perpuluhan jam dengan 60, bukan 100.',
          en: '0.5 hours is half of 60 minutes, which is 30 minutes. Always multiply the decimal part of an hour by 60, not 100.',
        },
        example: '1.5 jam / hours = 1 jam / hour + (0.5 × 60) min = 1 jam 30 min',
      },
      {
        id: 'y5-c4-t3',
        kind: 'kbat',
        title: { bm: 'Perhatikan Kata Kunci Inklusif dan Eksklusif', en: 'Watch for Inclusive vs Elapsed Wording' },
        content: {
          bm: 'Soalan berkaitan program sekolah dari tarikh A hingga tarikh B biasanya bersifat inklusif (hari pertama turut dikira), maka tambahkan 1 hari selepas menolak tarikh.',
          en: 'Questions about a camp or seminar running from Date A to Date B are usually inclusive (the starting day counts too), so add 1 day.',
        },
      },
    ],
    flashcards: [
      {
        id: 'y5-c4-fc1',
        front: { bm: 'Tukarkan 3/5 jam kepada minit.', en: 'Convert 3/5 hour to minutes.' },
        frontMath: 'frac(3,5) jam / h',
        back: { bm: '36 minit (3/5 × 60 = 36).', en: '36 minutes (3/5 × 60 = 36).' },
        backMath: '36 min',
      },
      {
        id: 'y5-c4-fc2',
        front: { bm: 'Tukarkan 2.25 hari kepada jam.', en: 'Convert 2.25 days to hours.' },
        frontMath: '2.25 hari / days',
        back: { bm: '54 jam (2.25 × 24 = 54).', en: '54 hours (2.25 × 24 = 54).' },
        backMath: '54 h',
      },
      {
        id: 'y5-c4-fc3',
        front: { bm: 'Berapakah bilangan hari dalam bulan Februari tahun 2024?', en: 'How many days are in February 2024?' },
        back: { bm: '29 hari kerana 2024 ialah tahun lompat (2024 ÷ 4 = 506).', en: '29 days because 2024 is a leap year (2024 ÷ 4 = 506).' },
      },
      {
        id: 'y5-c4-fc4',
        front: { bm: '1 abad bersamaan berapa dekad dan berapa tahun?', en: '1 century equals how many decades and how many years?' },
        back: { bm: '1 abad = 10 dekad = 100 tahun.', en: '1 century = 10 decades = 100 years.' },
      },
    ],
    quiz: [
      {
        id: 'y5-c4-q1',
        tpLevel: 2,
        prompt: {
          bm: 'Tukarkan 3/5 jam kepada minit.',
          en: 'Convert 3/5 hour to minutes.',
        },
        promptMath: 'frac(3,5)',
        options: [
          { bm: '24 minit', en: '24 minutes' },
          { bm: '30 minit', en: '30 minutes' },
          { bm: '36 minit', en: '36 minutes' },
          { bm: '40 minit', en: '40 minutes' },
        ],
        correctIndex: 2,
        explanation: {
          bm: '3/5 × 60 minit = 36 minit.',
          en: '3/5 × 60 minutes = 36 minutes.',
        },
        steps: [
          { bm: '1 jam = 60 minit.', en: '1 hour = 60 minutes.' },
          { bm: '3/5 × 60 = 36 minit.', en: '3/5 × 60 = 36 minutes.' },
        ],
      },
      {
        id: 'y5-c4-q2',
        tpLevel: 3,
        prompt: {
          bm: 'Berapakah jam dalam 2.25 hari?',
          en: 'How many hours are in 2.25 days?',
        },
        options: [
          { bm: '48 jam', en: '48 hours' },
          { bm: '50 jam', en: '50 hours' },
          { bm: '54 jam', en: '54 hours' },
          { bm: '60 jam', en: '60 hours' },
        ],
        correctIndex: 2,
        explanation: {
          bm: '2.25 × 24 jam = 54 jam.',
          en: '2.25 × 24 hours = 54 hours.',
        },
        steps: [
          { bm: '1 hari = 24 jam.', en: '1 day = 24 hours.' },
          { bm: '2.25 × 24 = 48 + 6 = 54 jam.', en: '2.25 × 24 = 48 + 6 = 54 hours.' },
        ],
      },
      {
        id: 'y5-c4-q3',
        tpLevel: 4,
        prompt: {
          bm: 'Hitung tempoh masa dari 18 Jun 2025 hingga 12 Ogos 2025.',
          en: 'Calculate the elapsed duration from 18 June 2025 to 12 August 2025.',
        },
        options: [
          { bm: '53 hari', en: '53 days' },
          { bm: '54 hari', en: '54 days' },
          { bm: '55 hari', en: '55 days' },
          { bm: '56 hari', en: '56 days' },
        ],
        correctIndex: 2,
        explanation: {
          bm: 'Jun (30 - 18) = 12 hari, Julai = 31 hari, Ogos = 12 hari. Jumlah = 12 + 31 + 12 = 55 hari.',
          en: 'June (30 - 18) = 12 days, July = 31 days, August = 12 days. Total = 12 + 31 + 12 = 55 days.',
        },
        steps: [
          { bm: 'Baki hari Jun: 30 - 18 = 12 hari.', en: 'Remaining June days: 30 - 18 = 12 days.' },
          { bm: 'Tambah Julai (31 hari) + Ogos (12 hari) = 55 hari.', en: 'Add July (31 days) + August (12 days) = 55 days.' },
        ],
      },
      {
        id: 'y5-c4-q4',
        tpLevel: 5,
        prompt: {
          bm: 'Hitung jumlah bagi 3 1/2 dekad + 0.7 abad dalam tahun.',
          en: 'Calculate 3 1/2 decades + 0.7 century in years.',
        },
        promptMath: 'mixed(3,1,2) dekad + 0.7 abad',
        options: [
          { bm: '95 tahun', en: '95 years' },
          { bm: '105 tahun', en: '105 years' },
          { bm: '115 tahun', en: '115 years' },
          { bm: '420 tahun', en: '420 years' },
        ],
        correctIndex: 1,
        explanation: {
          bm: '3 1/2 dekad = 35 tahun dan 0.7 abad = 70 tahun. Jumlah = 35 + 70 = 105 tahun.',
          en: '3 1/2 decades = 35 years and 0.7 century = 70 years. Total = 35 + 70 = 105 years.',
        },
        steps: [
          { bm: '3 1/2 × 10 = 35 tahun; 0.7 × 100 = 70 tahun.', en: '3 1/2 × 10 = 35 years; 0.7 × 100 = 70 years.' },
          { bm: '35 + 70 = 105 tahun.', en: '35 + 70 = 105 years.' },
        ],
      },
      {
        id: 'y5-c4-q5',
        tpLevel: 6,
        prompt: {
          bm: 'Satu bengkel berlangsung dari 25 Februari 2024 hingga 10 Mac 2024 (kedua-dua tarikh termasuk). Berapa harikah bengkel itu berlangsung?',
          en: 'A workshop runs from 25 February 2024 to 10 March 2024 (both dates inclusive). How many days does the workshop last?',
        },
        options: [
          { bm: '13 hari', en: '13 days' },
          { bm: '14 hari', en: '14 days' },
          { bm: '15 hari', en: '15 days' },
          { bm: '16 hari', en: '16 days' },
        ],
        correctIndex: 2,
        explanation: {
          bm: '2024 ialah tahun lompat (Februari ada 29 hari). Dari 25 Feb hingga 29 Feb inklusif = 29 - 25 + 1 = 5 hari. Tambah 10 hari bulan Mac = 15 hari.',
          en: '2024 is a leap year (February has 29 days). From 25 Feb to 29 Feb inclusive = 29 - 25 + 1 = 5 days. Add 10 days in March = 15 days.',
        },
        steps: [
          { bm: 'Tahun 2024 ialah tahun lompat (Februari = 29 hari).', en: '2024 is a leap year (February = 29 days).' },
          { bm: 'Februari inklusif: 29 - 25 + 1 = 5 hari; Mac: 10 hari; jumlah = 15 hari.', en: 'February inclusive: 29 - 25 + 1 = 5 days; March: 10 days; total = 15 days.' },
        ],
      },
    ],
  },
  {
    id: 'y5-c5',
    year: 5,
    strandId: 'measurement',
    kssrArea: 'measurement-geometry',
    labId: 'measurement',
    dskpCode: '5.1 - 5.4',
    title: {
      bm: 'Panjang, Jisim & Isi Padu Cecair',
      en: 'Length, Mass & Volume of Liquid',
    },
    subtitle: {
      bm: 'Penukaran unit dan penyelesaian masalah sukatan menggunakan pecahan serta perpuluhan',
      en: 'Unit conversions and measurement problem solving using fractions and decimals',
    },
    learningObjectives: [
      {
        bm: 'Menukar unit panjang (mm, cm, m, km) yang melibatkan pecahan dan perpuluhan.',
        en: 'Convert units of length (mm, cm, m, km) involving fractions and decimals.',
      },
      {
        bm: 'Menukar unit jisim (g, kg) dan isi padu cecair (ml, l) dalam pecahan dan perpuluhan.',
        en: 'Convert units of mass (g, kg) and liquid volume (ml, l) in fractions and decimals.',
      },
      {
        bm: 'Menyelesaikan masalah pelbagai langkah bagi panjang, jisim, dan isi padu cecair.',
        en: 'Solve multi-step problems involving length, mass, and volume of liquid.',
      },
    ],
    estimatedMinutes: 30,
    notes: [
      {
        id: 'y5-c5-n1',
        heading: {
          bm: 'Penukaran Panjang dengan Pecahan & Perpuluhan',
          en: 'Length Conversions with Fractions & Decimals',
        },
        body: {
          bm: 'Unit panjang metrik saling berkait melalui faktor 10, 100, dan 1 000. Apabila menukar daripada unit besar kepada unit kecil, darabkan nilainya; apabila menukar daripada unit kecil kepada unit besar, bahagikan.',
          en: 'Metric length units are related by factors of 10, 100, and 1 000. Multiply when converting from a larger unit to a smaller unit; divide when converting from smaller to larger.',
        },
        formula: '1 km = 1 000 m,   1 m = 100 cm,   1 cm = 10 mm',
        table: {
          headers: [
            { bm: 'Pecahan', en: 'Fraction' },
            { bm: 'Perpuluhan', en: 'Decimal' },
            { bm: 'Unit Kecil', en: 'Smaller Unit' },
          ],
          rows: [
            ['1/2 km', '0.5 km', '500 m'],
            ['3/4 m', '0.75 m', '75 cm'],
            ['2/5 cm', '0.4 cm', '4 mm'],
            ['5/8 kg', '0.625 kg', '625 g'],
            ['1/4 l', '0.25 l', '250 ml'],
          ],
        },
      },
      {
        id: 'y5-c5-n2',
        heading: {
          bm: 'Operasi Jisim & Isi Padu Cecair',
          en: 'Mass & Liquid Volume Operations',
        },
        body: {
          bm: 'Hubungan 1 kg = 1 000 g dan 1 l = 1 000 ml memudahkan penukaran perpuluhan dengan menganjak titik perpuluhan sebanyak tiga tempat. Pastikan kedua-dua kuantiti berada dalam unit yang sama sebelum menjalankan bentuk lazim.',
          en: 'The relationships 1 kg = 1 000 g and 1 l = 1 000 ml make decimal conversion easy by shifting the decimal point three places. Ensure both quantities share the same unit before performing standard layouts.',
        },
        formula: '12.650 kg + 8.785 kg = 21.435 kg',
        lazim: {
          operator: '+',
          top: '12.650',
          bottom: ' 8.785',
          result: '21.435',
          carry: '11 11 ',
          caption: {
            bm: 'Penambahan jisim dalam kg hingga tiga tempat perpuluhan.',
            en: 'Adding mass in kg up to three decimal places.',
          },
        },
      },
      {
        id: 'y5-c5-n3',
        heading: {
          bm: 'Strategi Penyelesaian Masalah Sukatan',
          en: 'Measurement Problem-Solving Strategy',
        },
        body: {
          bm: 'Bagi soalan yang menggabungkan pecahan, perpuluhan, dan pelbagai unit, tukarkan kesemuanya kepada unit yang diminta pada jawapan akhir (atau unit terkecil seperti m, g, atau ml) sebelum mendarab atau membahagi.',
          en: 'For questions combining fractions, decimals, and mixed units, convert everything into the requested final unit (or the smallest unit such as m, g, or ml) before multiplying or dividing.',
        },
        keyPoints: [
          {
            bm: 'Ingat pasangan pecahan penting: 1/8 = 0.125, 3/8 = 0.375, 5/8 = 0.625, 7/8 = 0.875.',
            en: 'Memorise key eighth equivalents: 1/8 = 0.125, 3/8 = 0.375, 5/8 = 0.625, 7/8 = 0.875.',
          },
        ],
      },
    ],
    workedExamples: [
      {
        id: 'y5-c5-ex1',
        title: {
          bm: 'Menambah Panjang dalam Kilometer dan Meter',
          en: 'Adding Length in Kilometres and Metres',
        },
        problem: {
          bm: 'Hitung hasil tambah panjang berikut dalam unit km.',
          en: 'Calculate the following sum of lengths in km.',
        },
        problemMath: 'mixed(3,2,5) km + 1 850 m',
        tpLevel: 3,
        steps: [
          {
            title: { bm: 'Tukar kedua-dua ukuran kepada km', en: 'Convert both measurements to km' },
            math: 'mixed(3,2,5) km = 3.4 km; 1 850 m = 1.85 km',
            explanation: {
              bm: '2/5 = 0.4 dan 1 850 ÷ 1 000 = 1.85.',
              en: '2/5 = 0.4 and 1 850 ÷ 1 000 = 1.85.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
          {
            title: { bm: 'Tambah nilai dalam km', en: 'Add the values in km' },
            math: '3.40 + 1.85 = 5.25 km',
            explanation: {
              bm: 'Selaraskan titik perpuluhan sebelum menambah.',
              en: 'Align the decimal points before adding.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
        ],
        finalAnswer: { bm: '5.25 km', en: '5.25 km' },
        finalMath: '5.25 km',
      },
      {
        id: 'y5-c5-ex2',
        title: {
          bm: 'Pembahagian Jisim Pecahan',
          en: 'Fractional Mass Division Problem',
        },
        problem: {
          bm: 'Seguni beras berjisim 12.6 kg. Sebanyak 3/4 daripada beras itu dibungkus semula sama banyak ke dalam 9 beg kecil. Berapakah jisim setiap beg kecil dalam gram?',
          en: 'A sack of rice has a mass of 12.6 kg. 3/4 of the rice is repacked equally into 9 small bags. What is the mass of each small bag in grams?',
        },
        tpLevel: 4,
        steps: [
          {
            title: { bm: 'Cari jisim beras yang dibungkus', en: 'Find the mass of rice repacked' },
            math: 'frac(3,4) × 12.6 kg = 9.45 kg = 9 450 g',
            explanation: {
              bm: 'Tukar 9.45 kg kepada gram dengan mendarab 1 000.',
              en: 'Convert 9.45 kg to grams by multiplying by 1 000.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
          {
            title: { bm: 'Bahagi dengan 9 beg', en: 'Divide by 9 bags' },
            math: '9 450 g ÷ 9 = 1 050 g',
            explanation: {
              bm: 'Setiap beg mendapat jisim yang sama.',
              en: 'Each bag gets an equal mass.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
        ],
        finalAnswer: { bm: '1 050 g', en: '1 050 g' },
        finalMath: '1 050 g',
      },
      {
        id: 'y5-c5-ex3',
        title: {
          bm: 'Masalah Baki Isi Padu Cecair',
          en: 'Remaining Liquid Volume Problem',
        },
        problem: {
          bm: 'Sebuah tangki mengandungi 18.4 l jus oren. Sebanyak 6 jag berkapasiti 750 ml setiap satu dan 4 botol berkapasiti 1 1/4 l setiap satu diisi penuh. Berapakah baki jus dalam ml?',
          en: 'A tank holds 18.4 l of orange juice. 6 jugs of 750 ml each and 4 bottles of 1 1/4 l each are filled completely. How much juice remains in ml?',
        },
        tpLevel: 5,
        steps: [
          {
            title: { bm: 'Tukar semua isi padu kepada ml', en: 'Convert all volumes to ml' },
            math: '18.4 l = 18 400 ml; 1 1/4 l = 1 250 ml',
            explanation: {
              bm: 'Menukar kepada ml mengelakkan pengiraan perpuluhan.',
              en: 'Converting to ml avoids decimal arithmetic.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
          {
            title: { bm: 'Hitung jumlah jus yang dituang', en: 'Calculate total juice poured' },
            math: '(6 × 750) + (4 × 1 250) = 4 500 + 5 000 = 9 500 ml',
            explanation: {
              bm: 'Jumlahkan isi padu bagi 6 jag dan 4 botol.',
              en: 'Add the volumes for the 6 jugs and 4 bottles.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
          {
            title: { bm: 'Cari baki jus', en: 'Find remaining juice' },
            math: '18 400 - 9 500 = 8 900 ml',
            explanation: {
              bm: 'Tolak jumlah yang dituang daripada isi padu awal.',
              en: 'Subtract the poured total from the initial volume.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
        ],
        finalAnswer: { bm: '8 900 ml', en: '8 900 ml' },
        finalMath: '8 900 ml',
      },
    ],
    tips: [
      {
        id: 'y5-c5-t1',
        kind: 'tip',
        title: { bm: 'Tukarkan kepada Unit Terkecil untuk Elak Silap Titik', en: 'Convert to the Smallest Unit to Avoid Decimal Slips' },
        content: {
          bm: 'Apabila soalan melibatkan ml dan l atau g dan kg, menukar kepada ml atau g menukar semua nombor kepada nombor bulat yang lebih mudah disemak.',
          en: 'When a problem mixes ml and l or g and kg, converting to ml or g turns values into whole numbers that are easier to verify.',
        },
      },
      {
        id: 'y5-c5-t2',
        kind: 'mistake',
        title: { bm: 'Kesilapan Lazim: 1 m = 1 000 cm atau 1 cm = 100 mm', en: 'Common Mistake: 1 m = 1 000 cm or 1 cm = 100 mm' },
        content: {
          bm: 'Berhati-hati dengan unit panjang: 1 km = 1 000 m, tetapi 1 m = 100 cm dan 1 cm = 10 mm. Jangan gunakan 1 000 untuk semua penukaran panjang!',
          en: 'Be careful with length units: 1 km = 1 000 m, but 1 m = 100 cm and 1 cm = 10 mm. Do not use 1 000 for every length conversion!',
        },
      },
      {
        id: 'y5-c5-t3',
        kind: 'kbat',
        title: { bm: 'Teknik Perbandingan Nilai Baki', en: 'Compare Two States in Mass Problems' },
        content: {
          bm: 'Dalam masalah peti berisi barang yang dikeluarkan sebahagiannya, perbezaan jisim antara dua keadaan itu ialah jisim barang yang dikeluarkan sahaja (jisim peti tidak berubah).',
          en: 'In problems where items are removed from a crate, the difference in total mass equals only the removed items (the crate mass stays constant).',
        },
      },
    ],
    flashcards: [
      {
        id: 'y5-c5-fc1',
        front: { bm: 'Tukarkan 4 3/8 kg kepada gram.', en: 'Convert 4 3/8 kg to grams.' },
        frontMath: 'mixed(4,3,8) kg',
        back: { bm: '4 375 g (kerana 3/8 = 0.375).', en: '4 375 g (because 3/8 = 0.375).' },
        backMath: '4 375 g',
      },
      {
        id: 'y5-c5-fc2',
        front: { bm: 'Berapa milimeter dalam 7.2 cm?', en: 'How many millimetres are in 7.2 cm?' },
        frontMath: '7.2 cm',
        back: { bm: '72 mm (7.2 × 10 = 72).', en: '72 mm (7.2 × 10 = 72).' },
        backMath: '72 mm',
      },
      {
        id: 'y5-c5-fc3',
        front: { bm: 'Nyatakan 3/4 l dalam ml.', en: 'State 3/4 l in ml.' },
        frontMath: 'frac(3,4) l',
        back: { bm: '750 ml.', en: '750 ml.' },
        backMath: '750 ml',
      },
      {
        id: 'y5-c5-fc4',
        front: { bm: 'Bagaimana menukar m kepada km?', en: 'How do you convert m to km?' },
        back: { bm: 'Bahagi dengan 1 000 (anjak titik perpuluhan 3 tempat ke kiri).', en: 'Divide by 1 000 (shift the decimal point 3 places to the left).' },
      },
    ],
    quiz: [
      {
        id: 'y5-c5-q1',
        tpLevel: 2,
        prompt: {
          bm: 'Tukarkan 4 3/8 kg kepada gram.',
          en: 'Convert 4 3/8 kg to grams.',
        },
        promptMath: 'mixed(4,3,8) kg',
        options: [
          { bm: '4 308 g', en: '4 308 g' },
          { bm: '4 350 g', en: '4 350 g' },
          { bm: '4 375 g', en: '4 375 g' },
          { bm: '4 875 g', en: '4 875 g' },
        ],
        correctIndex: 2,
        explanation: {
          bm: '3/8 kg = 0.375 kg = 375 g, maka 4 3/8 kg = 4 375 g.',
          en: '3/8 kg = 0.375 kg = 375 g, so 4 3/8 kg = 4 375 g.',
        },
        steps: [
          { bm: '4 kg = 4 000 g dan 3/8 kg = 375 g.', en: '4 kg = 4 000 g and 3/8 kg = 375 g.' },
          { bm: '4 000 + 375 = 4 375 g.', en: '4 000 + 375 = 4 375 g.' },
        ],
      },
      {
        id: 'y5-c5-q2',
        tpLevel: 3,
        prompt: {
          bm: 'Hitung 7.2 cm - 18 mm dalam unit mm.',
          en: 'Calculate 7.2 cm - 18 mm in mm.',
        },
        options: [
          { bm: '5.4 mm', en: '5.4 mm' },
          { bm: '54 mm', en: '54 mm' },
          { bm: '64 mm', en: '64 mm' },
          { bm: '70.2 mm', en: '70.2 mm' },
        ],
        correctIndex: 1,
        explanation: {
          bm: '7.2 cm = 72 mm. Maka 72 mm - 18 mm = 54 mm.',
          en: '7.2 cm = 72 mm. Thus 72 mm - 18 mm = 54 mm.',
        },
        steps: [
          { bm: 'Tukar 7.2 cm kepada mm: 7.2 × 10 = 72 mm.', en: 'Convert 7.2 cm to mm: 7.2 × 10 = 72 mm.' },
          { bm: 'Tolak: 72 mm - 18 mm = 54 mm.', en: 'Subtract: 72 mm - 18 mm = 54 mm.' },
        ],
      },
      {
        id: 'y5-c5-q3',
        tpLevel: 4,
        prompt: {
          bm: 'Hitung 2 1/4 l ÷ 15 dalam unit ml.',
          en: 'Calculate 2 1/4 l ÷ 15 in ml.',
        },
        promptMath: 'mixed(2,1,4) l ÷ 15',
        options: [
          { bm: '125 ml', en: '125 ml' },
          { bm: '150 ml', en: '150 ml' },
          { bm: '175 ml', en: '175 ml' },
          { bm: '225 ml', en: '225 ml' },
        ],
        correctIndex: 1,
        explanation: {
          bm: '2 1/4 l = 2 250 ml. 2 250 ÷ 15 = 150 ml.',
          en: '2 1/4 l = 2 250 ml. 2 250 ÷ 15 = 150 ml.',
        },
        steps: [
          { bm: 'Tukar 2 1/4 l kepada ml: 2.25 × 1 000 = 2 250 ml.', en: 'Convert 2 1/4 l to ml: 2.25 × 1 000 = 2 250 ml.' },
          { bm: 'Bahagi dengan 15: 2 250 ÷ 15 = 150 ml.', en: 'Divide by 15: 2 250 ÷ 15 = 150 ml.' },
        ],
      },
      {
        id: 'y5-c5-q4',
        tpLevel: 5,
        prompt: {
          bm: 'Seutas reben panjangnya 6.4 m. Sebanyak 5/8 daripada reben itu digunakan untuk membuat 4 riben hiasan yang sama panjang. Berapakah panjang reben bagi 1 hiasan dalam cm?',
          en: 'A ribbon is 6.4 m long. 5/8 of the ribbon is used to make 4 identical bows. What is the length of ribbon for 1 bow in cm?',
        },
        options: [
          { bm: '80 cm', en: '80 cm' },
          { bm: '100 cm', en: '100 cm' },
          { bm: '120 cm', en: '120 cm' },
          { bm: '160 cm', en: '160 cm' },
        ],
        correctIndex: 1,
        explanation: {
          bm: '6.4 m = 640 cm. Reben digunakan = 5/8 × 640 = 400 cm. Untuk 1 hiasan = 400 ÷ 4 = 100 cm.',
          en: '6.4 m = 640 cm. Used = 5/8 × 640 = 400 cm. For 1 bow = 400 ÷ 4 = 100 cm.',
        },
        steps: [
          { bm: '6.4 m = 640 cm; 5/8 × 640 cm = 400 cm.', en: '6.4 m = 640 cm; 5/8 × 640 cm = 400 cm.' },
          { bm: '400 cm ÷ 4 = 100 cm.', en: '400 cm ÷ 4 = 100 cm.' },
        ],
      },
      {
        id: 'y5-c5-q5',
        tpLevel: 6,
        prompt: {
          bm: 'Sebuah peti berisi 8 tin susu yang sama berjisim 14.2 kg. Setelah 3 tin dikeluarkan, jumlah jisimnya menjadi 9.4 kg. Berapakah jisim peti kosong itu dalam gram?',
          en: 'A crate containing 8 identical milk tins has a mass of 14.2 kg. After 3 tins are removed, the total mass becomes 9.4 kg. What is the mass of the empty crate in grams?',
        },
        options: [
          { bm: '1 200 g', en: '1 200 g' },
          { bm: '1 400 g', en: '1 400 g' },
          { bm: '1 600 g', en: '1 600 g' },
          { bm: '1 800 g', en: '1 800 g' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Jisim 3 tin = 14.2 - 9.4 = 4.8 kg, maka 1 tin = 1.6 kg. Jisim 8 tin = 8 × 1.6 = 12.8 kg. Peti kosong = 14.2 - 12.8 = 1.4 kg = 1 400 g.',
          en: 'Mass of 3 tins = 14.2 - 9.4 = 4.8 kg, so 1 tin = 1.6 kg. Mass of 8 tins = 8 × 1.6 = 12.8 kg. Empty crate = 14.2 - 12.8 = 1.4 kg = 1 400 g.',
        },
        steps: [
          { bm: '3 tin = 14.2 kg - 9.4 kg = 4.8 kg; 1 tin = 1.6 kg', en: '3 tins = 14.2 kg - 9.4 kg = 4.8 kg; 1 tin = 1.6 kg' },
          { bm: '8 tin = 12.8 kg; peti kosong = 14.2 - 12.8 = 1.4 kg = 1 400 g', en: '8 tins = 12.8 kg; empty crate = 14.2 - 12.8 = 1.4 kg = 1 400 g' },
        ],
      },
    ],
  },
  {
    id: 'y5-c6',
    year: 5,
    strandId: 'geometry',
    kssrArea: 'measurement-geometry',
    labId: 'geometry',
    dskpCode: '6.1 - 6.5',
    title: {
      bm: 'Ruang: Poligon Sekata, Perimeter, Luas & Isi Padu Gabungan',
      en: 'Space: Regular Polygons, Composite Perimeter, Area & Volume',
    },
    subtitle: {
      bm: 'Ciri dan sudut pedalaman poligon sekata serta perimeter, luas, dan isi padu bentuk gabungan',
      en: 'Properties and interior angles of regular polygons plus perimeter, area, and volume of composite shapes',
    },
    learningObjectives: [
      {
        bm: 'Mengenal pasti ciri poligon sekata hingga lapan sisi dan menyatakan sudut pedalamannya.',
        en: 'Identify properties of regular polygons up to eight sides and state their interior angles.',
      },
      {
        bm: 'Menentukan perimeter dan luas bentuk gabungan dua dimensi.',
        en: 'Determine the perimeter and area of composite two-dimensional shapes.',
      },
      {
        bm: 'Menghitung isi padu gabungan pepejal kubus dan kuboid.',
        en: 'Calculate the volume of composite solids made of cubes and cuboids.',
      },
    ],
    estimatedMinutes: 35,
    notes: [
      {
        id: 'y5-c6-n1',
        heading: {
          bm: 'Poligon Sekata & Sudut Pedalaman',
          en: 'Regular Polygons & Interior Angles',
        },
        body: {
          bm: 'Poligon sekata ialah bentuk tertutup bersisi lurus yang semua sisinya sama panjang dan semua sudut pedalamannya sama besar. Bilangan paksi simetri bagi poligon sekata adalah sama dengan bilangan sisinya.',
          en: 'A regular polygon is a closed straight-sided figure whose sides are all equal in length and whose interior angles are all equal. Its number of lines of symmetry equals its number of sides.',
        },
        table: {
          headers: [
            { bm: 'Poligon Sekata', en: 'Regular Polygon' },
            { bm: 'Bilangan Sisi', en: 'Sides' },
            { bm: 'Sudut Pedalaman', en: 'Interior Angle' },
            { bm: 'Jumlah Sudut', en: 'Angle Sum' },
          ],
          rows: [
            ['Segi tiga sama sisi / Equilateral triangle', '3', '60°', '180°'],
            ['Segi empat sama / Square', '4', '90°', '360°'],
            ['Pentagon sekata / Regular pentagon', '5', '108°', '540°'],
            ['Heksagon sekata / Regular hexagon', '6', '120°', '720°'],
            ['Oktagon sekata / Regular octagon', '8', '135°', '1 080°'],
          ],
        },
      },
      {
        id: 'y5-c6-n2',
        heading: {
          bm: 'Perimeter & Luas Bentuk Gabungan',
          en: 'Perimeter & Area of Composite Shapes',
        },
        body: {
          bm: 'Perimeter ialah jumlah panjang semua sempadan LUAR sesuatu bentuk gabungan—sisi cantuman di bahagian dalam tidak dikira. Luas bentuk gabungan pula diperoleh dengan membahagikan bentuk kepada segi empat atau segi tiga yang berasingan lalu menjumlahkan luas masing-masing.',
          en: 'Perimeter is the total length of the OUTER boundary of a composite shape—shared internal edges are never included. Composite area is found by splitting the shape into separate rectangles or triangles and summing their areas.',
        },
        formula: 'Luas Segi Tiga / Triangle Area = frac(1,2) × tapak × tinggi',
        keyPoints: [
          {
            bm: 'Unit luas ditulis dengan kuasa dua seperti cm^2 atau m^2.',
            en: 'Area units carry a square exponent such as cm^2 or m^2.',
          },
        ],
      },
      {
        id: 'y5-c6-n3',
        heading: {
          bm: 'Isi Padu Gabungan Pepejal',
          en: 'Volume of Composite Solids',
        },
        body: {
          bm: 'Isi padu gabungan dua atau lebih kubus dan kuboid dihitung dengan membahagikan pepejal kepada bahagian yang tidak bertindih, mengira isi padu setiap bahagian (panjang × lebar × tinggi), dan menjumlahkannya.',
          en: 'The volume of combined cubes and cuboids is calculated by splitting the solid into non-overlapping blocks, computing each block’s volume (length × width × height), and adding them together.',
        },
        formula: 'V = panjang × lebar × tinggi (unit: cm^3 atau m^3)',
      },
    ],
    workedExamples: [
      {
        id: 'y5-c6-ex1',
        title: {
          bm: 'Sudut Pedalaman Heksagon Sekata',
          en: 'Interior Angle of a Regular Hexagon',
        },
        problem: {
          bm: 'Nyatakan bilangan paksi simetri, sudut pedalaman bagi setiap bucu, dan jumlah sudut pedalaman bagi sebuah heksagon sekata.',
          en: 'State the number of lines of symmetry, each interior angle, and the sum of interior angles of a regular hexagon.',
        },
        tpLevel: 3,
        steps: [
          {
            title: { bm: 'Kenal pasti bilangan sisi', en: 'Identify number of sides' },
            math: 'n = 6',
            explanation: {
              bm: 'Heksagon mempunyai 6 sisi sama panjang dan 6 paksi simetri.',
              en: 'A hexagon has 6 equal sides and 6 lines of symmetry.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
          {
            title: { bm: 'Hitung jumlah sudut dan satu sudut pedalaman', en: 'Compute angle sum and one interior angle' },
            math: '4 × 180° = 720°; 720° ÷ 6 = 120°',
            explanation: {
              bm: 'Heksagon boleh dibahagi kepada 4 segi tiga dari satu bucu.',
              en: 'A hexagon splits into 4 triangles from one vertex.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
        ],
        finalAnswer: {
          bm: '6 paksi simetri, setiap sudut 120°, jumlah sudut 720°',
          en: '6 lines of symmetry, each angle 120°, sum 720°',
        },
        finalMath: '120°',
      },
      {
        id: 'y5-c6-ex2',
        title: {
          bm: 'Perimeter dan Luas Bentuk Gabungan Segi Empat & Segi Tiga',
          en: 'Perimeter and Area of a Combined Rectangle & Triangle',
        },
        problem: {
          bm: 'Sebuah segi empat tepat berukuran 12 cm panjang dan 6 cm lebar dicantumkan pada sisi 6 cm dengan sebuah segi tiga bersudut tegak yang mempunyai tapak 8 cm, tinggi 6 cm, dan sisi sendeng 10 cm. Hitung perimeter dan luas bentuk gabungan itu.',
          en: 'A 12 cm by 6 cm rectangle is joined along its 6 cm side to a right-angled triangle of base 8 cm, height 6 cm, and slanted side 10 cm. Find the perimeter and area of the composite shape.',
        },
        tpLevel: 4,
        steps: [
          {
            title: { bm: 'Kira perimeter sisi luar', en: 'Calculate outer boundary perimeter' },
            math: '12 + 6 + (12 + 8) + 10 = 48 cm',
            explanation: {
              bm: 'Sisi cantuman 6 cm berada di dalam bentuk, jadi ia tidak dikira dalam perimeter.',
              en: 'The shared 6 cm edge lies inside the shape, so it is excluded from perimeter.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
          {
            title: { bm: 'Kira luas kedua-dua bahagian', en: 'Calculate area of both parts' },
            math: '(12 × 6) + frac(1,2) × 8 × 6 = 72 + 24 = 96 cm^2',
            explanation: {
              bm: 'Jumlahkan luas segi empat tepat dan luas segi tiga.',
              en: 'Add the area of the rectangle and the area of the triangle.',
            },
            markHint: { bm: '2 markah', en: '2 marks' },
          },
        ],
        finalAnswer: { bm: 'Perimeter = 48 cm, Luas = 96 cm^2', en: 'Perimeter = 48 cm, Area = 96 cm^2' },
        finalMath: '48 cm, 96 cm^2',
      },
      {
        id: 'y5-c6-ex3',
        title: {
          bm: 'Isi Padu Gabungan Kubus dan Kuboid',
          en: 'Volume of a Combined Cube and Cuboid',
        },
        problem: {
          bm: 'Sebuah kubus bersisi 5 cm diletakkan di atas sebuah kuboid berukuran 10 cm panjang, 5 cm lebar, dan 4 cm tinggi. Hitung jumlah isi padu pepejal gabungan itu.',
          en: 'A cube of side 5 cm sits on top of a cuboid measuring 10 cm long, 5 cm wide, and 4 cm high. Find the total volume of the composite solid.',
        },
        tpLevel: 5,
        steps: [
          {
            title: { bm: 'Hitung isi padu kubus', en: 'Calculate cube volume' },
            math: '5 × 5 × 5 = 125 cm^3',
            explanation: {
              bm: 'Semua sisi kubus sama panjang.',
              en: 'All edges of a cube are equal.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
          {
            title: { bm: 'Hitung isi padu kuboid dan jumlahkan', en: 'Calculate cuboid volume and sum' },
            math: '(10 × 5 × 4) + 125 = 200 + 125 = 325 cm^3',
            explanation: {
              bm: 'Jumlahkan kedua-dua isi padu bagi mendapatkan isi padu keseluruhan.',
              en: 'Add both volumes to obtain the total volume.',
            },
            markHint: { bm: '2 markah', en: '2 marks' },
          },
        ],
        finalAnswer: { bm: '325 cm^3', en: '325 cm^3' },
        finalMath: '325 cm^3',
      },
    ],
    tips: [
      {
        id: 'y5-c6-t1',
        kind: 'tip',
        title: { bm: 'Jejak Sempadan Luar dengan Jari', en: 'Trace the Outer Boundary with Your Finger' },
        content: {
          bm: 'Sebelum menjumlahkan sisi untuk mencari perimeter, lukis atau jejak garisan luar bentuk sahaja. Garisan putus-putus di tengah ialah garis cantuman dan mesti diabaikan.',
          en: 'Before adding sides for perimeter, trace only the outer outline of the figure. Dotted lines inside are shared joins and must be ignored.',
        },
      },
      {
        id: 'y5-c6-t2',
        kind: 'mistake',
        title: { bm: 'Kesilapan Lazim: Terlupa Membahagi 2 untuk Luas Segi Tiga', en: 'Common Mistake: Forgetting to Divide by 2 for Triangle Area' },
        content: {
          bm: 'Luas segi tiga ialah 1/2 × tapak × tinggi, bukannya tapak × tinggi sahaja. Semak juga bahawa tinggi mesti berserenjang (90°) dengan tapak.',
          en: 'Triangle area is 1/2 × base × height, not just base × height. Also verify that height is perpendicular (90°) to the base.',
        },
      },
      {
        id: 'y5-c6-t3',
        kind: 'kbat',
        title: { bm: 'Kaedah Penolakan untuk Bentuk Berlubang atau Terpotong', en: 'Subtraction Method for Cut-Out Shapes' },
        content: {
          bm: 'Untuk mencari luas bentuk L, kadangkala lebih pantas mengira luas segi empat penuh dahulu lalu menolak bahagian sudut yang terpotong!',
          en: 'To find the area of an L-shape, it is often faster to find the area of the full bounding rectangle and subtract the missing corner!',
        },
      },
    ],
    flashcards: [
      {
        id: 'y5-c6-fc1',
        front: { bm: 'Berapakah sudut pedalaman bagi setiap bucu pentagon sekata?', en: 'What is each interior angle of a regular pentagon?' },
        back: { bm: '108° (jumlah sudut 540° ÷ 5 = 108°).', en: '108° (angle sum 540° ÷ 5 = 108°).' },
        backMath: '108°',
      },
      {
        id: 'y5-c6-fc2',
        front: { bm: 'Apakah sudut pedalaman bagi oktagon sekata?', en: 'What is each interior angle of a regular octagon?' },
        back: { bm: '135° (jumlah sudut 1 080° ÷ 8 = 135°).', en: '135° (angle sum 1 080° ÷ 8 = 135°).' },
        backMath: '135°',
      },
      {
        id: 'y5-c6-fc3',
        front: { bm: 'Formula isi padu kuboid', en: 'Formula for volume of a cuboid' },
        back: { bm: 'Panjang × Lebar × Tinggi (unit padu seperti cm^3).', en: 'Length × Width × Height (cubic units such as cm^3).' },
      },
      {
        id: 'y5-c6-fc4',
        front: { bm: 'Adakah sisi cantuman dikira dalam perimeter gabungan?', en: 'Is a shared internal edge counted in composite perimeter?' },
        back: { bm: 'Tidak, perimeter hanya mengukur panjang sempadan luar.', en: 'No, perimeter measures only the outer boundary.' },
      },
    ],
    quiz: [
      {
        id: 'y5-c6-q1',
        tpLevel: 2,
        prompt: {
          bm: 'Berapakah sudut pedalaman bagi setiap bucu oktagon sekata?',
          en: 'What is the interior angle at each vertex of a regular octagon?',
        },
        options: [
          { bm: '108°', en: '108°' },
          { bm: '120°', en: '120°' },
          { bm: '135°', en: '135°' },
          { bm: '144°', en: '144°' },
        ],
        correctIndex: 2,
        explanation: {
          bm: 'Oktagon sekata mempunyai 8 sisi dengan jumlah sudut pedalaman 1 080°, maka setiap sudut ialah 1 080° ÷ 8 = 135°.',
          en: 'A regular octagon has 8 sides with an interior angle sum of 1 080°, so each angle is 1 080° ÷ 8 = 135°.',
        },
        steps: [
          { bm: 'Oktagon sekata mempunyai 8 sisi dan jumlah sudut 1 080°.', en: 'A regular octagon has 8 sides and angle sum 1 080°.' },
          { bm: '1 080° ÷ 8 = 135°.', en: '1 080° ÷ 8 = 135°.' },
        ],
      },
      {
        id: 'y5-c6-q2',
        tpLevel: 3,
        prompt: {
          bm: 'Apakah jumlah semua sudut pedalaman sebuah pentagon sekata?',
          en: 'What is the sum of all interior angles of a regular pentagon?',
        },
        options: [
          { bm: '360°', en: '360°' },
          { bm: '540°', en: '540°' },
          { bm: '720°', en: '720°' },
          { bm: '900°', en: '900°' },
        ],
        correctIndex: 1,
        explanation: {
          bm: '5 × 108° = 540°.',
          en: '5 × 108° = 540°.',
        },
        steps: [
          { bm: 'Pentagon mempunyai 5 sisi dan setiap sudut pedalaman pentagon sekata ialah 108°.', en: 'A pentagon has 5 sides and each interior angle of a regular pentagon is 108°.' },
          { bm: '5 × 108° = 540°.', en: '5 × 108° = 540°.' },
        ],
      },
      {
        id: 'y5-c6-q3',
        tpLevel: 4,
        prompt: {
          bm: 'Sebuah bentuk L terhasil daripada segi empat tepat 10 cm × 8 cm yang dipotong keluar satu sudut berukuran 4 cm × 3 cm. Berapakah luas bentuk L itu?',
          en: 'An L-shaped figure is formed from a 10 cm × 8 cm rectangle with a 4 cm × 3 cm corner cut out. What is the area of the L-shaped figure?',
        },
        options: [
          { bm: '56 cm^2', en: '56 cm^2' },
          { bm: '68 cm^2', en: '68 cm^2' },
          { bm: '72 cm^2', en: '72 cm^2' },
          { bm: '92 cm^2', en: '92 cm^2' },
        ],
        optionMaths: ['56 cm^2', '68 cm^2', '72 cm^2', '92 cm^2'],
        correctIndex: 1,
        explanation: {
          bm: 'Luas = (10 × 8) - (4 × 3) = 80 - 12 = 68 cm^2.',
          en: 'Area = (10 × 8) - (4 × 3) = 80 - 12 = 68 cm^2.',
        },
        steps: [
          { bm: 'Luas penuh = 10 × 8 = 80 cm^2.', en: 'Full area = 10 × 8 = 80 cm^2.' },
          { bm: 'Tolak sudut dipotong: 80 - (4 × 3) = 68 cm^2.', en: 'Subtract cut-out corner: 80 - (4 × 3) = 68 cm^2.' },
        ],
      },
      {
        id: 'y5-c6-q4',
        tpLevel: 5,
        prompt: {
          bm: 'Sebuah segi empat sama bersisi 6 cm dicantumkan sepanjang satu sisinya dengan sebuah segi tiga sama sisi bersisi 6 cm. Hitung perimeter bentuk gabungan itu.',
          en: 'A square of side 6 cm is joined along one full edge to an equilateral triangle of side 6 cm. Find the perimeter of the composite shape.',
        },
        options: [
          { bm: '24 cm', en: '24 cm' },
          { bm: '30 cm', en: '30 cm' },
          { bm: '36 cm', en: '36 cm' },
          { bm: '42 cm', en: '42 cm' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Bentuk gabungan mempunyai 5 sisi luar yang masing-masing sepanjang 6 cm (3 sisi segi empat sama + 2 sisi segi tiga). Perimeter = 5 × 6 = 30 cm.',
          en: 'The composite figure has 5 outer edges each of length 6 cm (3 from the square + 2 from the triangle). Perimeter = 5 × 6 = 30 cm.',
        },
        steps: [
          { bm: 'Kira bilangan sisi luar: 3 sisi segi empat sama + 2 sisi segi tiga = 5 sisi.', en: 'Count outer edges: 3 from the square + 2 from the triangle = 5 edges.' },
          { bm: 'Perimeter = 5 × 6 cm = 30 cm.', en: 'Perimeter = 5 × 6 cm = 30 cm.' },
        ],
      },
      {
        id: 'y5-c6-q5',
        tpLevel: 6,
        prompt: {
          bm: 'Dua buah kubus yang sama bersisi 4 cm dicantumkan dengan sebuah kuboid berukuran 8 cm × 4 cm × 6 cm. Berapakah jumlah isi padu gabungan pepejal itu?',
          en: 'Two identical cubes of side 4 cm are combined with a cuboid measuring 8 cm × 4 cm × 6 cm. What is the total volume of the composite solid?',
        },
        options: [
          { bm: '256 cm^3', en: '256 cm^3' },
          { bm: '300 cm^3', en: '300 cm^3' },
          { bm: '320 cm^3', en: '320 cm^3' },
          { bm: '384 cm^3', en: '384 cm^3' },
        ],
        optionMaths: ['256 cm^3', '300 cm^3', '320 cm^3', '384 cm^3'],
        correctIndex: 2,
        explanation: {
          bm: 'Isi padu 2 kubus = 2 × (4 × 4 × 4) = 128 cm^3. Isi padu kuboid = 8 × 4 × 6 = 192 cm^3. Jumlah = 128 + 192 = 320 cm^3.',
          en: 'Volume of 2 cubes = 2 × (4 × 4 × 4) = 128 cm^3. Cuboid volume = 8 × 4 × 6 = 192 cm^3. Total = 128 + 192 = 320 cm^3.',
        },
        steps: [
          { bm: '2 kubus = 2 × 64 = 128 cm^3.', en: '2 cubes = 2 × 64 = 128 cm^3.' },
          { bm: 'Kuboid = 8 × 4 × 6 = 192 cm^3; jumlah = 128 + 192 = 320 cm^3.', en: 'Cuboid = 8 × 4 × 6 = 192 cm^3; total = 128 + 192 = 320 cm^3.' },
        ],
      },
    ],
  },
  {
    id: 'y5-c7',
    year: 5,
    strandId: 'coordinates',
    kssrArea: 'relationship-algebra',
    labId: 'coordinates-ratio',
    dskpCode: '7.1 - 7.4',
    title: {
      bm: 'Koordinat, Nisbah & Kadaran',
      en: 'Coordinates, Ratio & Proportion',
    },
    subtitle: {
      bm: 'Jarak mengufuk dan mencancang pada satah Cartes, nisbah a : b, serta kaedah kadaran unitari',
      en: 'Horizontal and vertical distances on the Cartesian plane, ratio a : b, and unitary proportion',
    },
    learningObjectives: [
      {
        bm: 'Menentukan jarak mengufuk dan jarak mencancang antara dua titik pada sukuan pertama.',
        en: 'Determine horizontal and vertical distances between two points in the first quadrant.',
      },
      {
        bm: 'Mewakilkan nisbah dua kuantiti dalam bentuk a : b dan mempermudahkannya.',
        en: 'Represent the ratio of two quantities in the form a : b and simplify it.',
      },
      {
        bm: 'Menggunakan kaedah unitari bagi menyelesaikan masalah kadaran harian.',
        en: 'Use the unitary method to solve daily proportion problems.',
      },
    ],
    estimatedMinutes: 25,
    notes: [
      {
        id: 'y5-c7-n1',
        heading: {
          bm: 'Jarak Mengufuk & Mencancang pada Satah Cartes',
          en: 'Horizontal & Vertical Distance on the Cartesian Plane',
        },
        body: {
          bm: 'Kedudukan titik ditulis sebagai (x, y), dengan x ialah koordinat mengufuk dan y ialah koordinat mencancang. Jarak mengufuk antara dua titik ialah beza nilai x, manakala jarak mencancang ialah beza nilai y.',
          en: 'A point’s position is written as (x, y), where x is the horizontal coordinate and y is the vertical coordinate. Horizontal distance is the difference in x-values, and vertical distance is the difference in y-values.',
        },
        formula: 'Jarak Mengufuk = |x_2 - x_1|,   Jarak Mencancang = |y_2 - y_1|',
        keyPoints: [
          {
            bm: 'Sentiasa baca paksi-x (melintang) dahulu sebelum paksi-y (menegak).',
            en: 'Always read the x-axis (horizontal) before the y-axis (vertical).',
          },
        ],
      },
      {
        id: 'y5-c7-n2',
        heading: {
          bm: 'Nisbah a : b dan Nisbah Setara',
          en: 'Ratio a : b and Equivalent Ratios',
        },
        body: {
          bm: 'Nisbah membandingkan dua kuantiti dalam unit yang sama tanpa menulis unit pada nisbah akhir. Nisbah boleh dipermudahkan dengan membahagi kedua-dua nombor dengan faktor sepunya terbesarnya.',
          en: 'A ratio compares two quantities of the same unit without writing units in the final expression. Ratios can be simplified by dividing both terms by their highest common factor.',
        },
        formula: '18 : 24 = (18 ÷ 6) : (24 ÷ 6) = 3 : 4',
        table: {
          headers: [
            { bm: 'Jenis Perbandingan', en: 'Comparison Type' },
            { bm: 'Contoh (3 Merah, 5 Biru)', en: 'Example (3 Red, 5 Blue)' },
            { bm: 'Nisbah', en: 'Ratio' },
          ],
          rows: [
            ['Bahagian kepada bahagian / Part to part', 'Merah kepada Biru / Red to Blue', '3 : 5'],
            ['Bahagian kepada keseluruhan / Part to whole', 'Merah kepada Jumlah / Red to Total', '3 : 8'],
            ['Keseluruhan kepada bahagian / Whole to part', 'Jumlah kepada Biru / Total to Blue', '8 : 5'],
          ],
        },
      },
      {
        id: 'y5-c7-n3',
        heading: {
          bm: 'Kadaran Menggunakan Kaedah Unitari',
          en: 'Proportion Using the Unitary Method',
        },
        body: {
          bm: 'Kaedah unitari mencari nilai bagi 1 unit terlebih dahulu melalui pembahagian, kemudian mendarabkan nilai 1 unit tersebut dengan bilangan unit yang dikehendaki.',
          en: 'The unitary method finds the value of 1 unit first by division, then multiplies that single-unit value by the required number of units.',
        },
        formula: '1 unit = Jumlah Nilai ÷ Bilangan Unit',
      },
    ],
    workedExamples: [
      {
        id: 'y5-c7-ex1',
        title: {
          bm: 'Mengira Jarak Mengufuk dan Mencancang',
          en: 'Calculating Horizontal and Vertical Distance',
        },
        problem: {
          bm: 'Cari jarak mengufuk dan jarak mencancang dari titik P(2, 3) ke titik Q(9, 7).',
          en: 'Find the horizontal distance and vertical distance from point P(2, 3) to point Q(9, 7).',
        },
        tpLevel: 3,
        steps: [
          {
            title: { bm: 'Hitung jarak mengufuk (beza x)', en: 'Calculate horizontal distance (x-difference)' },
            math: '9 - 2 = 7 unit / units',
            explanation: {
              bm: 'Bergerak dari x = 2 ke x = 9 ialah 7 unit ke kanan.',
              en: 'Moving from x = 2 to x = 9 is 7 units to the right.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
          {
            title: { bm: 'Hitung jarak mencancang (beza y)', en: 'Calculate vertical distance (y-difference)' },
            math: '7 - 3 = 4 unit / units',
            explanation: {
              bm: 'Bergerak dari y = 3 ke y = 7 ialah 4 unit ke atas.',
              en: 'Moving from y = 3 to y = 7 is 4 units upward.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
        ],
        finalAnswer: { bm: '7 unit mengufuk, 4 unit mencancang', en: '7 units horizontal, 4 units vertical' },
        finalMath: '7, 4',
      },
      {
        id: 'y5-c7-ex2',
        title: {
          bm: 'Menyelesaikan Masalah Nisbah Bahagian-Jumlah',
          en: 'Solving a Part-to-Total Ratio Problem',
        },
        problem: {
          bm: 'Nisbah bilangan manik merah kepada manik biru ialah 3 : 5. Jumlah manik ialah 48 biji. Berapakah bilangan manik biru?',
          en: 'The ratio of red beads to blue beads is 3 : 5. There are 48 beads in total. How many blue beads are there?',
        },
        tpLevel: 4,
        steps: [
          {
            title: { bm: 'Cari jumlah bahagian dan nilai 1 bahagian', en: 'Find total parts and value of 1 part' },
            math: '3 + 5 = 8 bahagian / parts; 1 bahagian / part = 48 ÷ 8 = 6',
            explanation: {
              bm: '48 biji manik mewakili kesemua 8 bahagian.',
              en: '48 beads represent all 8 parts combined.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
          {
            title: { bm: 'Hitung bilangan manik biru', en: 'Calculate number of blue beads' },
            math: '5 × 6 = 30 biji / beads',
            explanation: {
              bm: 'Manik biru mewakili 5 bahagian.',
              en: 'Blue beads account for 5 parts.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
        ],
        finalAnswer: { bm: '30 biji manik biru', en: '30 blue beads' },
        finalMath: '30',
      },
      {
        id: 'y5-c7-ex3',
        title: {
          bm: 'Kadaran Unitari Harga Buku Nota',
          en: 'Unitary Proportion for Notebook Cost',
        },
        problem: {
          bm: 'Harga 7 buah buku nota ialah RM24.50. Berapakah bilangan buku nota yang dapat dibeli dengan wang sebanyak RM42.00?',
          en: '7 notebooks cost RM24.50. How many notebooks can be bought with RM42.00?',
        },
        tpLevel: 5,
        steps: [
          {
            title: { bm: 'Cari harga 1 buku nota', en: 'Find cost of 1 notebook' },
            math: 'RM24.50 ÷ 7 = RM3.50',
            explanation: {
              bm: 'Gunakan kaedah unitari untuk menentukan harga seunit.',
              en: 'Use the unitary method to find the unit price.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
          {
            title: { bm: 'Bahagi RM42.00 dengan harga seunit', en: 'Divide RM42.00 by unit price' },
            math: 'RM42.00 ÷ RM3.50 = 12',
            explanation: {
              bm: '12 buah buku nota bernilai 12 × RM3.50 = RM42.00.',
              en: '12 notebooks cost 12 × RM3.50 = RM42.00.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
        ],
        finalAnswer: { bm: '12 buah buku nota', en: '12 notebooks' },
        finalMath: '12',
      },
    ],
    tips: [
      {
        id: 'y5-c7-t1',
        kind: 'tip',
        title: { bm: 'Susunan Nisbah Mesti Ikut Ayat Soalan', en: 'Ratio Order Must Match Question Wording' },
        content: {
          bm: 'Jika soalan menyatakan "nisbah epal kepada oren", nilai epal mesti ditulis di sebelah kiri dan nilai oren di sebelah kanan. Menukar susunan mengubah maksud nisbah.',
          en: 'If a question states "ratio of apples to oranges", the apple value goes on the left and oranges on the right. Swapping order changes the ratio.',
        },
      },
      {
        id: 'y5-c7-t2',
        kind: 'mistake',
        title: { bm: 'Kesilapan Lazim: Tersalah Baca Koordinat (y, x)', en: 'Common Mistake: Reading Coordinates as (y, x)' },
        content: {
          bm: 'Koordinat sentiasa ditulis sebagai (x, y): gerak melintang dahulu di atas lantai, barulah naik ke atas secara menegak.',
          en: 'Coordinates are always (x, y): walk horizontally along the floor first, then climb vertically up.',
        },
      },
      {
        id: 'y5-c7-t3',
        kind: 'kbat',
        title: { bm: 'Skala pada Satah Cartes', en: 'Scale on the Cartesian Plane' },
        content: {
          bm: 'Apabila petak grid diberi skala (contohnya 1 unit = 2 km), kira jumlah langkah mengufuk dan mencancang dahulu, kemudian baru darab dengan nilai skala.',
          en: 'When grid squares carry a scale (e.g., 1 unit = 2 km), count horizontal and vertical steps first, then multiply by the scale value.',
        },
      },
    ],
    flashcards: [
      {
        id: 'y5-c7-fc1',
        front: { bm: 'Permudahkan nisbah 18 : 24.', en: 'Simplify the ratio 18 : 24.' },
        frontMath: '18 : 24',
        back: { bm: '3 : 4 (bahagi kedua-dua nombor dengan 6).', en: '3 : 4 (divide both numbers by 6).' },
        backMath: '3 : 4',
      },
      {
        id: 'y5-c7-fc2',
        front: { bm: 'Jarak mengufuk dan mencancang dari A(1, 2) ke B(6, 9)', en: 'Horizontal and vertical distance from A(1, 2) to B(6, 9)' },
        back: { bm: '5 unit mengufuk (6 - 1), 7 unit mencancang (9 - 2).', en: '5 units horizontal (6 - 1), 7 units vertical (9 - 2).' },
      },
      {
        id: 'y5-c7-fc3',
        front: { bm: 'Apakah langkah pertama kaedah unitari?', en: 'What is the first step of the unitary method?' },
        back: { bm: 'Mencari nilai bagi 1 unit sebelum mendarab kepada bilangan sasaran.', en: 'Finding the value of 1 unit before multiplying to the target amount.' },
      },
      {
        id: 'y5-c7-fc4',
        front: { bm: 'Jika nisbah A : B = 2 : 3, apakah nisbah A kepada jumlah?', en: 'If A : B = 2 : 3, what is the ratio of A to the total?' },
        back: { bm: '2 : 5 (kerana jumlah bahagian ialah 2 + 3 = 5).', en: '2 : 5 (because total parts equal 2 + 3 = 5).' },
        backMath: '2 : 5',
      },
    ],
    quiz: [
      {
        id: 'y5-c7-q1',
        tpLevel: 2,
        prompt: {
          bm: 'Nyatakan jarak mengufuk dan jarak mencancang dari titik A(1, 2) ke titik B(6, 9).',
          en: 'State the horizontal and vertical distances from point A(1, 2) to point B(6, 9).',
        },
        options: [
          { bm: '7 unit mengufuk, 5 unit mencancang', en: '7 units horizontal, 5 units vertical' },
          { bm: '5 unit mengufuk, 7 unit mencancang', en: '5 units horizontal, 7 units vertical' },
          { bm: '5 unit mengufuk, 6 unit mencancang', en: '5 units horizontal, 6 units vertical' },
          { bm: '6 unit mengufuk, 9 unit mencancang', en: '6 units horizontal, 9 units vertical' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Jarak mengufuk = 6 - 1 = 5 unit. Jarak mencancang = 9 - 2 = 7 unit.',
          en: 'Horizontal distance = 6 - 1 = 5 units. Vertical distance = 9 - 2 = 7 units.',
        },
        steps: [
          { bm: 'Jarak mengufuk = 6 - 1 = 5 unit.', en: 'Horizontal distance = 6 - 1 = 5 units.' },
          { bm: 'Jarak mencancang = 9 - 2 = 7 unit.', en: 'Vertical distance = 9 - 2 = 7 units.' },
        ],
      },
      {
        id: 'y5-c7-q2',
        tpLevel: 3,
        prompt: {
          bm: 'Nyatakan nisbah 18 biji epal kepada 24 biji oren dalam bentuk termudah.',
          en: 'Express the ratio of 18 apples to 24 oranges in simplest form.',
        },
        options: [
          { bm: '2 : 3', en: '2 : 3' },
          { bm: '3 : 4', en: '3 : 4' },
          { bm: '4 : 3', en: '4 : 3' },
          { bm: '9 : 12', en: '9 : 12' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Bahagi 18 dan 24 dengan 6 menghasilkan 3 : 4.',
          en: 'Dividing 18 and 24 by 6 gives 3 : 4.',
        },
        steps: [
          { bm: 'Tulis nisbah asal: 18 : 24.', en: 'Write the initial ratio: 18 : 24.' },
          { bm: 'Bahagi kedua-dua nombor dengan 6 untuk mendapat 3 : 4.', en: 'Divide both numbers by 6 to get 3 : 4.' },
        ],
      },
      {
        id: 'y5-c7-q3',
        tpLevel: 4,
        prompt: {
          bm: 'Nisbah bilangan murid lelaki kepada jumlah murid di dalam kelas ialah 4 : 9. Jika terdapat 20 orang murid lelaki, berapakah bilangan murid perempuan?',
          en: 'The ratio of boys to the total number of pupils in a class is 4 : 9. If there are 20 boys, how many girls are there?',
        },
        options: [
          { bm: '20', en: '20' },
          { bm: '25', en: '25' },
          { bm: '36', en: '36' },
          { bm: '45', en: '45' },
        ],
        correctIndex: 1,
        explanation: {
          bm: '4 bahagian = 20, maka 1 bahagian = 5. Murid perempuan = 9 - 4 = 5 bahagian = 5 × 5 = 25 orang.',
          en: '4 parts = 20, so 1 part = 5. Girls = 9 - 4 = 5 parts = 5 × 5 = 25 pupils.',
        },
        steps: [
          { bm: '4 bahagian = 20, maka 1 bahagian = 5.', en: '4 parts = 20, so 1 part = 5.' },
          { bm: 'Bahagian perempuan = 9 - 4 = 5 bahagian = 25 orang.', en: 'Girls’ parts = 9 - 4 = 5 parts = 25 pupils.' },
        ],
      },
      {
        id: 'y5-c7-q4',
        tpLevel: 5,
        prompt: {
          bm: 'Harga bagi 5 kg mangga ialah RM32.50. Hitung harga bagi 8 kg mangga yang sama.',
          en: '5 kg of mangoes cost RM32.50. Calculate the cost of 8 kg of the same mangoes.',
        },
        options: [
          { bm: 'RM48.00', en: 'RM48.00' },
          { bm: 'RM50.50', en: 'RM50.50' },
          { bm: 'RM52.00', en: 'RM52.00' },
          { bm: 'RM54.00', en: 'RM54.00' },
        ],
        correctIndex: 2,
        explanation: {
          bm: 'Harga 1 kg = RM32.50 ÷ 5 = RM6.50. Harga 8 kg = 8 × RM6.50 = RM52.00.',
          en: 'Cost of 1 kg = RM32.50 ÷ 5 = RM6.50. Cost of 8 kg = 8 × RM6.50 = RM52.00.',
        },
        steps: [
          { bm: 'Harga 1 kg = RM32.50 ÷ 5 = RM6.50.', en: 'Price of 1 kg = RM32.50 ÷ 5 = RM6.50.' },
          { bm: 'Harga 8 kg = 8 × RM6.50 = RM52.00.', en: 'Price of 8 kg = 8 × RM6.50 = RM52.00.' },
        ],
      },
      {
        id: 'y5-c7-q5',
        tpLevel: 6,
        prompt: {
          bm: 'Pada suatu grid berkoordinat (skala 1 unit = 2 km), seorang pengayuh basikal bergerak dari (1, 2) ke (7, 2) dan kemudian ke (7, 6). Berapakah jumlah jarak laluan tersebut dalam km?',
          en: 'On a coordinate grid (scale 1 unit = 2 km), a cyclist travels from (1, 2) to (7, 2) and then to (7, 6). What is the total distance travelled in km?',
        },
        options: [
          { bm: '10 km', en: '10 km' },
          { bm: '16 km', en: '16 km' },
          { bm: '20 km', en: '20 km' },
          { bm: '24 km', en: '24 km' },
        ],
        correctIndex: 2,
        explanation: {
          bm: 'Jarak mengufuk = 7 - 1 = 6 unit. Jarak mencancang = 6 - 2 = 4 unit. Jumlah = (6 + 4) × 2 km = 20 km.',
          en: 'Horizontal distance = 7 - 1 = 6 units. Vertical distance = 6 - 2 = 4 units. Total = (6 + 4) × 2 km = 20 km.',
        },
        steps: [
          { bm: 'Jarak grid = (7 - 1) + (6 - 2) = 10 unit.', en: 'Grid distance = (7 - 1) + (6 - 2) = 10 units.' },
          { bm: 'Jarak sebenar = 10 × 2 km = 20 km.', en: 'Actual distance = 10 × 2 km = 20 km.' },
        ],
      },
    ],
  },
  {
    id: 'y5-c8',
    year: 5,
    strandId: 'data',
    kssrArea: 'statistics-probability',
    labId: 'data-probability',
    dskpCode: '8.1 - 8.3',
    title: {
      bm: 'Pengurusan Data: Carta Pai, Mod, Median, Min & Julat',
      en: 'Data Handling: Pie Charts, Mode, Median, Mean & Range',
    },
    subtitle: {
      bm: 'Mentafsir carta pai dan menentukan mod, median, min, serta julat bagi set data',
      en: 'Interpreting pie charts and finding mode, median, mean, and range of datasets',
    },
    learningObjectives: [
      {
        bm: 'Mentafsir data daripada carta pai yang melibatkan peratus atau pecahan.',
        en: 'Interpret data from pie charts involving percentages or fractions.',
      },
      {
        bm: 'Menentukan mod, median, min, dan julat bagi set data tidak terkumpul.',
        en: 'Determine mode, median, mean, and range of ungrouped datasets.',
      },
      {
        bm: 'Menyelesaikan masalah harian yang melibatkan sukatan kecenderungan memusat dan julat.',
        en: 'Solve daily problems involving measures of central tendency and range.',
      },
    ],
    estimatedMinutes: 30,
    notes: [
      {
        id: 'y5-c8-n1',
        heading: {
          bm: 'Mentafsir Carta Pai',
          en: 'Interpreting Pie Charts',
        },
        body: {
          bm: 'Carta pai menggunakan bulatan penuh untuk mewakili keseluruhan data (100% atau 1 keseluruhan). Nilai setiap sektor dicari dengan mendarab pecahan atau peratus sektor tersebut dengan jumlah kekerapan keseluruhan.',
          en: 'A pie chart uses a full circle to represent the entire dataset (100% or 1 whole). Each sector’s value is found by multiplying its fraction or percentage by the total frequency.',
        },
        formula: 'Nilai Sektor / Sector Value = Peratus Sektor × Jumlah Data',
        keyPoints: [
          {
            bm: 'Jumlah semua peratus dalam sesuatu carta pai mestilah sentiasa bersamaan 100%.',
            en: 'The sum of all percentages in a pie chart must always equal 100%.',
          },
        ],
      },
      {
        id: 'y5-c8-n2',
        heading: {
          bm: 'Mod, Median, Min & Julat',
          en: 'Mode, Median, Mean & Range',
        },
        body: {
          bm: 'Empat sukatan statistik ini meringkaskan ciri sesuatu set data: mod menunjukkan kekerapan tertinggi, median ialah nilai tengah selepas disusun, min ialah purata, dan julat mengukur serakan antara nilai terbesar dengan terkecil.',
          en: 'These four statistical measures summarise a dataset: mode shows highest frequency, median is the sorted middle value, mean is the average, and range measures spread between maximum and minimum.',
        },
        formula: 'Min / Mean = Jumlah Nilai ÷ Bilangan Data',
        table: {
          headers: [
            { bm: 'Sukatan', en: 'Measure' },
            { bm: 'Takrif', en: 'Definition' },
            { bm: 'Contoh: 4, 6, 6, 8, 11', en: 'Example: 4, 6, 6, 8, 11' },
          ],
          rows: [
            ['Mod / Mode', 'Nilai paling kerap / Most frequent value', '6'],
            ['Median / Median', 'Nilai tengah (tersusun) / Middle (sorted)', '6'],
            ['Min / Mean', 'Jumlah ÷ Bilangan data / Sum ÷ Count', '35 ÷ 5 = 7'],
            ['Julat / Range', 'Maksimum - Minimum / Max - Min', '11 - 4 = 7'],
          ],
        },
      },
      {
        id: 'y5-c8-n3',
        heading: {
          bm: 'Median bagi Bilangan Data Genap',
          en: 'Median for an Even Number of Data Values',
        },
        body: {
          bm: 'Susun data secara menaik atau menurun dahulu. Jika bilangan data ialah genap, terdapat dua nilai di tengah—median ialah purata (hasil tambah bahagi 2) bagi kedua-dua nilai tengah tersebut.',
          en: 'Sort the data in ascending or descending order first. When the count of data values is even, two values sit in the middle—the median is the average (sum divided by 2) of those two middle values.',
        },
        formula: 'Median (bilangan genap / even count) = frac(tengah 1 + tengah 2, 2)',
      },
    ],
    workedExamples: [
      {
        id: 'y5-c8-ex1',
        title: {
          bm: 'Membaca Data daripada Carta Pai',
          en: 'Reading Data from a Pie Chart',
        },
        problem: {
          bm: 'Carta pai menunjukkan sukan kegemaran 200 orang murid: Bola Sepak 45%, Badminton 30%, Renang 15%, dan Catur 10%. Hitung bilangan murid yang memilih Badminton serta beza antara Bola Sepak dengan Catur.',
          en: 'A pie chart shows the favourite sports of 200 pupils: Football 45%, Badminton 30%, Swimming 15%, and Chess 10%. Calculate how many pupils chose Badminton and the difference between Football and Chess.',
        },
        tpLevel: 3,
        steps: [
          {
            title: { bm: 'Hitung bilangan pemilih Badminton', en: 'Calculate Badminton pupils' },
            math: '30% × 200 = 60 murid / pupils',
            explanation: {
              bm: 'Darab peratus sektor Badminton dengan jumlah murid.',
              en: 'Multiply Badminton’s percentage by the total pupils.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
          {
            title: { bm: 'Cari beza antara Bola Sepak dengan Catur', en: 'Find difference between Football and Chess' },
            math: '(45% - 10%) × 200 = 35% × 200 = 70 murid / pupils',
            explanation: {
              bm: '90 - 20 = 70 orang murid.',
              en: '90 - 20 = 70 pupils.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
        ],
        finalAnswer: { bm: 'Badminton: 60 murid, Beza: 70 murid', en: 'Badminton: 60 pupils, Difference: 70 pupils' },
        finalMath: '60, 70',
      },
      {
        id: 'y5-c8-ex2',
        title: {
          bm: 'Mod, Median, Min dan Julat bagi 6 Markah Ujian',
          en: 'Mode, Median, Mean and Range of 6 Test Scores',
        },
        problem: {
          bm: 'Diberi markah ujian 6 orang murid ialah 76, 84, 72, 90, 84, dan 80. Tentukan mod, median, min, dan julat.',
          en: 'The test scores of 6 pupils are 76, 84, 72, 90, 84, and 80. Determine the mode, median, mean, and range.',
        },
        tpLevel: 4,
        steps: [
          {
            title: { bm: 'Susun data secara menaik', en: 'Sort data in ascending order' },
            math: '72, 76, 80, 84, 84, 90',
            explanation: {
              bm: 'Susunan membantu mencari median, mod, dan julat dengan tepat.',
              en: 'Sorting helps identify median, mode, and range accurately.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
          {
            title: { bm: 'Tentukan mod, median, dan julat', en: 'Find mode, median, and range' },
            math: 'Mod = 84; Median = frac(80 + 84, 2) = 82; Julat / Range = 90 - 72 = 18',
            explanation: {
              bm: '84 muncul dua kali; purata dua nombor tengah ialah 82.',
              en: '84 appears twice; the average of the two middle values is 82.',
            },
            markHint: { bm: '2 markah', en: '2 marks' },
          },
          {
            title: { bm: 'Hitung min', en: 'Calculate the mean' },
            math: 'frac(72 + 76 + 80 + 84 + 84 + 90, 6) = frac(486, 6) = 81',
            explanation: {
              bm: 'Bahagi jumlah markah dengan 6.',
              en: 'Divide total marks by 6.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
        ],
        finalAnswer: { bm: 'Mod = 84, Median = 82, Min = 81, Julat = 18', en: 'Mode = 84, Median = 82, Mean = 81, Range = 18' },
        finalMath: '84, 82, 81, 18',
      },
      {
        id: 'y5-c8-ex3',
        title: {
          bm: 'Masalah Songsangan Min Bungkusan',
          en: 'Reverse Mean Parcel Mass Problem',
        },
        problem: {
          bm: 'Min jisim bagi 5 buah bungkusan ialah 3.6 kg. Apabila bungkusan ke-6 ditambah, min jisim baharu menjadi 4.0 kg. Berapakah jisim bungkusan ke-6 itu?',
          en: 'The mean mass of 5 parcels is 3.6 kg. When a 6th parcel is added, the new mean mass becomes 4.0 kg. What is the mass of the 6th parcel?',
        },
        tpLevel: 5,
        steps: [
          {
            title: { bm: 'Cari jumlah jisim 5 bungkusan', en: 'Find total mass of 5 parcels' },
            math: '5 × 3.6 = 18.0 kg',
            explanation: {
              bm: 'Jumlah = Bilangan data × Min.',
              en: 'Sum = Count × Mean.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
          {
            title: { bm: 'Cari jumlah jisim 6 bungkusan dan tolak', en: 'Find total mass of 6 parcels and subtract' },
            math: '(6 × 4.0) - 18.0 = 24.0 - 18.0 = 6.0 kg',
            explanation: {
              bm: 'Pertambahan jumlah jisim ialah jisim bungkusan ke-6.',
              en: 'The increase in total mass equals the 6th parcel’s mass.',
            },
            markHint: { bm: '1 markah', en: '1 mark' },
          },
        ],
        finalAnswer: { bm: '6.0 kg', en: '6.0 kg' },
        finalMath: '6.0 kg',
      },
    ],
    tips: [
      {
        id: 'y5-c8-t1',
        kind: 'tip',
        title: { bm: 'Susun Dahulu Sebelum Cari Median', en: 'Always Sort Before Finding Median' },
        content: {
          bm: 'Kesilapan nombor satu bagi median ialah mengambil nombor tengah daripada senarai asal yang belum disusun. Susun dari kecil ke besar terlebih dahulu!',
          en: 'The number one mistake for median is picking the middle number of an unsorted list. Always sort from smallest to largest first!',
        },
      },
      {
        id: 'y5-c8-t2',
        kind: 'mistake',
        title: { bm: 'Kesilapan Lazim: Julat Ditinggalkan sebagai "19 hingga 53"', en: 'Common Mistake: Leaving Range as "19 to 53"' },
        content: {
          bm: 'Dalam matematik sekolah rendah, julat ialah satu nilai tunggal hasil penolakan (Nilai Maksimum - Nilai Minimum), bukan julat selang bertulis.',
          en: 'In primary mathematics, range is a single number obtained by subtraction (Maximum - Minimum), not a written interval.',
        },
      },
      {
        id: 'y5-c8-t3',
        kind: 'kbat',
        title: { bm: 'Gunakan Jumlah = Min × Bilangan', en: 'Use Sum = Mean × Count' },
        content: {
          bm: 'Setiap kali soalan memberi min dan meminta nilai baharu yang ditambah atau dikeluarkan, tukarkan min kepada jumlah nilai dahulu sebelum menambah atau menolak.',
          en: 'Whenever a question gives the mean and asks for an added or removed item, convert the mean into a total sum first before adding or subtracting.',
        },
      },
    ],
    flashcards: [
      {
        id: 'y5-c8-fc1',
        front: { bm: 'Apakah itu mod?', en: 'What is the mode?' },
        back: { bm: 'Nilai yang mempunyai kekerapan paling tinggi dalam suatu set data.', en: 'The value with the highest frequency in a dataset.' },
      },
      {
        id: 'y5-c8-fc2',
        front: { bm: 'Bagaimana mengira median bagi 14, 9, 22, 17, 11, 19?', en: 'How do you find the median of 14, 9, 22, 17, 11, 19?' },
        back: { bm: 'Susun (9, 11, 14, 17, 19, 22) lalu ambil purata 14 dan 17 = 15.5.', en: 'Sort (9, 11, 14, 17, 19, 22) then average 14 and 17 = 15.5.' },
        backMath: '15.5',
      },
      {
        id: 'y5-c8-fc3',
        front: { bm: 'Apakah formula julat?', en: 'What is the formula for range?' },
        back: { bm: 'Nilai maksimum tolak nilai minimum.', en: 'Maximum value minus minimum value.' },
      },
      {
        id: 'y5-c8-fc4',
        front: { bm: 'Apakah hubungan antara jumlah, min, dan bilangan data?', en: 'How are sum, mean, and count related?' },
        back: { bm: 'Jumlah = Min × Bilangan data.', en: 'Sum = Mean × Count of values.' },
      },
    ],
    quiz: [
      {
        id: 'y5-c8-q1',
        tpLevel: 2,
        prompt: {
          bm: 'Tentukan mod bagi set data: 12, 15, 12, 18, 20, 15, 12.',
          en: 'Determine the mode of the dataset: 12, 15, 12, 18, 20, 15, 12.',
        },
        options: [
          { bm: '12', en: '12' },
          { bm: '15', en: '15' },
          { bm: '18', en: '18' },
          { bm: '20', en: '20' },
        ],
        correctIndex: 0,
        explanation: {
          bm: 'Nombor 12 muncul sebanyak 3 kali, iaitu paling kerap.',
          en: 'The number 12 appears 3 times, which is the most frequent.',
        },
        steps: [
          { bm: 'Kira kekerapan setiap nilai: 12 (3 kali), 15 (2 kali), 18 (1 kali), 20 (1 kali).', en: 'Count each value’s frequency: 12 (3 times), 15 (2 times), 18 (1 time), 20 (1 time).' },
          { bm: 'Mod ialah 12.', en: 'The mode is 12.' },
        ],
      },
      {
        id: 'y5-c8-q2',
        tpLevel: 3,
        prompt: {
          bm: 'Cari median bagi data berikut: 14, 9, 22, 17, 11, 19.',
          en: 'Find the median of the following data: 14, 9, 22, 17, 11, 19.',
        },
        options: [
          { bm: '14.5', en: '14.5' },
          { bm: '15.0', en: '15.0' },
          { bm: '15.5', en: '15.5' },
          { bm: '19.5', en: '19.5' },
        ],
        correctIndex: 2,
        explanation: {
          bm: 'Susunan menaik: 9, 11, 14, 17, 19, 22. Median = (14 + 17) ÷ 2 = 15.5.',
          en: 'Ascending order: 9, 11, 14, 17, 19, 22. Median = (14 + 17) ÷ 2 = 15.5.',
        },
        steps: [
          { bm: 'Susun data: 9, 11, 14, 17, 19, 22.', en: 'Sort data: 9, 11, 14, 17, 19, 22.' },
          { bm: 'Purata dua nilai tengah: (14 + 17) ÷ 2 = 15.5.', en: 'Average the two middle values: (14 + 17) ÷ 2 = 15.5.' },
        ],
      },
      {
        id: 'y5-c8-q3',
        tpLevel: 4,
        prompt: {
          bm: 'Sebuah carta pai menunjukkan 160 biji buah yang dijual: Mangga 35%, Epal 25%, Oren 15%, dan selebihnya Pisang. Berapakah bilangan pisang yang dijual?',
          en: 'A pie chart shows 160 fruits sold: Mangoes 35%, Apples 25%, Oranges 15%, and the rest are Bananas. How many bananas were sold?',
        },
        options: [
          { bm: '24', en: '24' },
          { bm: '32', en: '32' },
          { bm: '40', en: '40' },
          { bm: '56', en: '56' },
        ],
        correctIndex: 2,
        explanation: {
          bm: 'Peratus pisang = 100% - (35% + 25% + 15%) = 25%. Bilangan pisang = 25% × 160 = 40 biji.',
          en: 'Banana percentage = 100% - (35% + 25% + 15%) = 25%. Bananas sold = 25% × 160 = 40.',
        },
        steps: [
          { bm: 'Peratus pisang = 100% - 75% = 25%.', en: 'Banana percentage = 100% - 75% = 25%.' },
          { bm: '25% × 160 = 40 biji pisang.', en: '25% × 160 = 40 bananas.' },
        ],
      },
      {
        id: 'y5-c8-q4',
        tpLevel: 5,
        prompt: {
          bm: 'Hitung julat bagi set markah ini: 28, 45, 19, 53, 37, 24.',
          en: 'Calculate the range of this set of scores: 28, 45, 19, 53, 37, 24.',
        },
        options: [
          { bm: '24', en: '24' },
          { bm: '32', en: '32' },
          { bm: '34', en: '34' },
          { bm: '36', en: '36' },
        ],
        correctIndex: 2,
        explanation: {
          bm: 'Julat = nilai maksimum - nilai minimum = 53 - 19 = 34.',
          en: 'Range = maximum - minimum = 53 - 19 = 34.',
        },
        steps: [
          { bm: 'Kenal pasti nilai maksimum (53) dan minimum (19).', en: 'Identify the maximum (53) and minimum (19).' },
          { bm: '53 - 19 = 34.', en: '53 - 19 = 34.' },
        ],
      },
      {
        id: 'y5-c8-q5',
        tpLevel: 6,
        prompt: {
          bm: 'Min bagi 4 nombor ialah 25. Apabila satu nombor bernilai 13 dikeluarkan, berapakah min bagi 3 nombor yang tinggal?',
          en: 'The mean of 4 numbers is 25. When one number with value 13 is removed, what is the mean of the remaining 3 numbers?',
        },
        options: [
          { bm: '27', en: '27' },
          { bm: '28', en: '28' },
          { bm: '29', en: '29' },
          { bm: '31', en: '31' },
        ],
        correctIndex: 2,
        explanation: {
          bm: 'Jumlah asal = 4 × 25 = 100. Baki jumlah = 100 - 13 = 87. Min baharu = 87 ÷ 3 = 29.',
          en: 'Original sum = 4 × 25 = 100. Remaining sum = 100 - 13 = 87. New mean = 87 ÷ 3 = 29.',
        },
        steps: [
          { bm: 'Jumlah asal = 4 × 25 = 100.', en: 'Original sum = 4 × 25 = 100.' },
          { bm: 'Baki jumlah = 100 - 13 = 87; min baharu = 87 ÷ 3 = 29.', en: 'Remaining sum = 100 - 13 = 87; new mean = 87 ÷ 3 = 29.' },
        ],
      },
    ],
  },
];
