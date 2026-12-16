import type { UasaPaper } from '../types/math';

export const UASA_PAPERS: UasaPaper[] = [
  // =========================================================================
  // YEAR 1 — SPEED DRILL (30 min, 10 questions, 19 marks)
  // =========================================================================
  {
    id: 'uasa-y1',
    year: 1,
    title: {
      bm: 'Latih Tubi Pantas Tahun 1',
      en: 'Year 1 Speed Drill',
    },
    subtitle: {
      bm: 'Set Pengukuhan Asas Bahagian A & B (KSSR Semakan)',
      en: 'Core & Problem-Solving Drill Sections A & B (KSSR Revised)',
    },
    durationMinutes: 30,
    totalMarks: 19,
    questions: [
      {
        id: 'uasa-y1-q1',
        section: 'A',
        questionNumber: 1,
        strandId: 'numbers',
        marks: 1,
        tpLevel: 2,
        prompt: {
          bm: 'Apakah nilai tempat bagi digit 7 dalam nombor 74?',
          en: 'What is the place value of digit 7 in the number 74?',
        },
        promptMath: '74',
        options: [
          { bm: 'Sa', en: 'Ones' },
          { bm: 'Puluh', en: 'Tens' },
          { bm: 'Ratus', en: 'Hundreds' },
          { bm: 'Ribu', en: 'Thousands' },
        ],
        correctIndex: 1,
        markingScheme: [
          {
            step: {
              bm: 'Kenal pasti digit 7 berada di kedudukan kedua dari kanan (puluh).',
              en: 'Identify digit 7 in the second position from the right (tens).',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Dalam nombor 74, digit 4 berada pada nilai tempat sa dan digit 7 berada pada nilai tempat puluh (nilai digit 70).',
          en: 'In 74, digit 4 is in the ones place and digit 7 is in the tens place (digit value 70).',
        },
      },
      {
        id: 'uasa-y1-q2',
        section: 'A',
        questionNumber: 2,
        strandId: 'numbers',
        marks: 1,
        tpLevel: 2,
        prompt: {
          bm: 'Hitung hasil tambah bagi 38 dan 27.',
          en: 'Calculate the sum of 38 and 27.',
        },
        promptMath: '38 + 27 = ?',
        options: [
          { bm: '55', en: '55' },
          { bm: '64', en: '64' },
          { bm: '65', en: '65' },
          { bm: '75', en: '75' },
        ],
        correctIndex: 2,
        markingScheme: [
          {
            step: {
              bm: 'Tambah sa (8 + 7 = 15, kumpul semula 1 puluh) dan puluh (3 + 2 + 1 = 6).',
              en: 'Add ones (8 + 7 = 15, regroup 1 ten) and tens (3 + 2 + 1 = 6).',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: '8 sa + 7 sa = 15 sa (1 puluh dan 5 sa). Kemudian 3 puluh + 2 puluh + 1 puluh = 6 puluh. Jadi 38 + 27 = 65.',
          en: '8 ones + 7 ones = 15 ones (1 ten and 5 ones). Then 3 tens + 2 tens + 1 ten = 6 tens. Thus 38 + 27 = 65.',
        },
      },
      {
        id: 'uasa-y1-q3',
        section: 'A',
        questionNumber: 3,
        strandId: 'numbers',
        marks: 2,
        tpLevel: 3,
        prompt: {
          bm: 'Cari beza antara 82 dengan 39.',
          en: 'Find the difference between 82 and 39.',
        },
        promptMath: '82 - 39 = ?',
        options: [
          { bm: '43', en: '43' },
          { bm: '47', en: '47' },
          { bm: '53', en: '53' },
          { bm: '57', en: '57' },
        ],
        correctIndex: 0,
        markingScheme: [
          {
            step: {
              bm: 'Kumpul semula 1 puluh daripada 8 puluh menjadi 7 puluh dan 12 sa.',
              en: 'Regroup 1 ten from 8 tens to get 7 tens and 12 ones.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Tolak sa (12 - 9 = 3) dan puluh (7 - 3 = 4) untuk mendapat 43.',
              en: 'Subtract ones (12 - 9 = 3) and tens (7 - 3 = 4) to get 43.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Pinjam 1 puluh daripada 8 puluh supaya 2 menjadi 12. 12 - 9 = 3 dan 7 - 3 = 4. Jawapannya ialah 43.',
          en: 'Regroup 1 ten from 8 tens so 2 becomes 12. 12 - 9 = 3 and 7 - 3 = 4. The answer is 43.',
        },
      },
      {
        id: 'uasa-y1-q4',
        section: 'A',
        questionNumber: 4,
        strandId: 'fractions',
        marks: 1,
        tpLevel: 2,
        prompt: {
          bm: 'Sebiji piza dipotong kepada 4 bahagian yang sama besar. Adam makan 1 bahagian. Apakah pecahan piza yang dimakan?',
          en: 'A pizza is cut into 4 equal slices. Adam eats 1 slice. What fraction of the pizza is eaten?',
        },
        options: [
          { bm: '1 per 2', en: '1 over 2' },
          { bm: '1 per 3', en: '1 over 3' },
          { bm: '1 per 4', en: '1 over 4' },
          { bm: '3 per 4', en: '3 over 4' },
        ],
        optionMaths: ['frac(1,2)', 'frac(1,3)', 'frac(1,4)', 'frac(3,4)'],
        correctIndex: 2,
        markingScheme: [
          {
            step: {
              bm: 'Nyatakan 1 bahagian daripada 4 bahagian sama sebagai satu perempat.',
              en: 'Write 1 part out of 4 equal parts as one quarter.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Jumlah bahagian sama ialah 4 (penyebut) dan bahagian yang dimakan ialah 1 (pengangka), iaitu suku atau satu perempat.',
          en: 'There are 4 equal parts in total (denominator) and 1 part eaten (numerator), which is one quarter.',
        },
      },
      {
        id: 'uasa-y1-q5',
        section: 'A',
        questionNumber: 5,
        strandId: 'money',
        marks: 2,
        tpLevel: 3,
        prompt: {
          bm: 'Ali ada RM 5. Dia membeli sebuah buku nota berharga RM 3 dan seketul pemadam berharga 80 sen. Berapakah baki wangnya?',
          en: 'Ali has RM 5. He buys a notebook for RM 3 and an eraser for 80 sen. How much change does he receive?',
        },
        promptMath: 'RM 5.00 - (RM 3.00 + 80 sen)',
        options: [
          { bm: 'RM 1.20', en: 'RM 1.20' },
          { bm: 'RM 1.80', en: 'RM 1.80' },
          { bm: 'RM 2.20', en: 'RM 2.20' },
          { bm: 'RM 2.80', en: 'RM 2.80' },
        ],
        correctIndex: 0,
        markingScheme: [
          {
            step: {
              bm: 'Hitung jumlah harga barang: RM 3.00 + RM 0.80 = RM 3.80.',
              en: 'Find total cost: RM 3.00 + RM 0.80 = RM 3.80.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Tolak daripada wang asal: RM 5.00 - RM 3.80 = RM 1.20.',
              en: 'Subtract from initial money: RM 5.00 - RM 3.80 = RM 1.20.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Jumlah perbelanjaan ialah RM 3 + 80 sen = RM 3.80 (380 sen). Baki wang ialah RM 5.00 - RM 3.80 = RM 1.20.',
          en: 'Total spent is RM 3 + 80 sen = RM 3.80 (380 sen). Remaining change is RM 5.00 - RM 3.80 = RM 1.20.',
        },
      },
      {
        id: 'uasa-y1-q6',
        section: 'A',
        questionNumber: 6,
        strandId: 'time',
        marks: 1,
        tpLevel: 2,
        prompt: {
          bm: 'Hari apakah yang jatuh dua hari selepas hari Rabu?',
          en: 'Which day falls two days after Wednesday?',
        },
        options: [
          { bm: 'Khamis', en: 'Thursday' },
          { bm: 'Jumaat', en: 'Friday' },
          { bm: 'Sabtu', en: 'Saturday' },
          { bm: 'Selasa', en: 'Tuesday' },
        ],
        correctIndex: 1,
        markingScheme: [
          {
            step: {
              bm: 'Bilang 2 hari selepas Rabu: Khamis (hari ke-1), Jumaat (hari ke-2).',
              en: 'Count 2 days after Wednesday: Thursday (1st day), Friday (2nd day).',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Satu hari selepas Rabu ialah Khamis, dan dua hari selepas Rabu ialah Jumaat.',
          en: 'One day after Wednesday is Thursday, and two days after Wednesday is Friday.',
        },
      },
      {
        id: 'uasa-y1-q7',
        section: 'A',
        questionNumber: 7,
        strandId: 'geometry',
        marks: 2,
        tpLevel: 3,
        prompt: {
          bm: 'Sebuah kuboid mempunyai berapa banyak muka rata?',
          en: 'How many flat faces does a cuboid have?',
        },
        options: [
          { bm: '4', en: '4' },
          { bm: '5', en: '5' },
          { bm: '6', en: '6' },
          { bm: '8', en: '8' },
        ],
        correctIndex: 2,
        markingScheme: [
          {
            step: {
              bm: 'Kenal pasti pasangan muka atas-bawah, depan-belakang, dan kiri-kanan.',
              en: 'Identify top-bottom, front-back, and left-right face pairs.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Nyatakan jumlah 6 muka rata.',
              en: 'State the total of 6 flat faces.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Kuboid mempunyai 6 muka rata (atas, bawah, depan, belakang, kiri, kanan), 12 sisi lurus, dan 8 bucu.',
          en: 'A cuboid has 6 flat faces (top, bottom, front, back, left, right), 12 straight edges, and 8 vertices.',
        },
      },
      {
        id: 'uasa-y1-q8',
        section: 'B',
        questionNumber: 8,
        strandId: 'numbers',
        marks: 3,
        tpLevel: 4,
        prompt: {
          bm: 'Siti mengumpul 26 keping pelekat. Abangnya memberi lagi 19 keping pelekat, lalu Siti menghadiahkan 12 keping kepada kawannya. Berapakah bilangan pelekat Siti sekarang?',
          en: 'Siti collected 26 stickers. Her brother gave her 19 more stickers, and then Siti gave 12 stickers to her friend. How many stickers does Siti have now?',
        },
        promptMath: '26 + 19 - 12 = ?',
        options: [
          { bm: '29', en: '29' },
          { bm: '33', en: '33' },
          { bm: '35', en: '35' },
          { bm: '57', en: '57' },
        ],
        correctIndex: 1,
        markingScheme: [
          {
            step: {
              bm: 'Tambah pelekat yang diterima: 26 + 19 = 45.',
              en: 'Add the stickers received: 26 + 19 = 45.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Tolak pelekat yang dihadiahkan: 45 - 12.',
              en: 'Subtract the stickers given away: 45 - 12.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Dapatkan jawapan akhir: 33 keping pelekat.',
              en: 'Obtain final answer: 33 stickers.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Mula-mula tambah: 26 + 19 = 45 keping. Kemudian tolak yang diberikan: 45 - 12 = 33 keping pelekat.',
          en: 'First add: 26 + 19 = 45 stickers. Then subtract those given away: 45 - 12 = 33 stickers.',
        },
      },
      {
        id: 'uasa-y1-q9',
        section: 'B',
        questionNumber: 9,
        strandId: 'money',
        marks: 3,
        tpLevel: 5,
        prompt: {
          bm: 'Sebatang pensel berharga 70 sen dan sebatang pembaris berharga RM 1.30. Lina membeli 2 batang pensel dan 1 pembaris, lalu membayar dengan wang kertas RM 5. Berapakah bakinya?',
          en: 'A pencil costs 70 sen and a ruler costs RM 1.30. Lina buys 2 pencils and 1 ruler, and pays with a RM 5 note. How much change does she get?',
        },
        promptMath: 'RM 5.00 - (2 × 70 sen + RM 1.30)',
        options: [
          { bm: 'RM 2.00', en: 'RM 2.00' },
          { bm: 'RM 2.30', en: 'RM 2.30' },
          { bm: 'RM 2.70', en: 'RM 2.70' },
          { bm: 'RM 3.00', en: 'RM 3.00' },
        ],
        correctIndex: 1,
        markingScheme: [
          {
            step: {
              bm: 'Kira harga 2 batang pensel: 70 sen + 70 sen = RM 1.40.',
              en: 'Find cost of 2 pencils: 70 sen + 70 sen = RM 1.40.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Jumlahkan harga semua alat tulis: RM 1.40 + RM 1.30 = RM 2.70.',
              en: 'Sum total cost: RM 1.40 + RM 1.30 = RM 2.70.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Tolak daripada RM 5.00: RM 5.00 - RM 2.70 = RM 2.30.',
              en: 'Subtract from RM 5.00: RM 5.00 - RM 2.70 = RM 2.30.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Harga 2 pensel = 2 × 70 sen = RM 1.40. Jumlah harga = RM 1.40 + RM 1.30 = RM 2.70. Baki = RM 5.00 - RM 2.70 = RM 2.30.',
          en: 'Cost of 2 pencils = 2 × 70 sen = RM 1.40. Total cost = RM 1.40 + RM 1.30 = RM 2.70. Change = RM 5.00 - RM 2.70 = RM 2.30.',
        },
      },
      {
        id: 'uasa-y1-q10',
        section: 'B',
        questionNumber: 10,
        strandId: 'data',
        marks: 3,
        tpLevel: 5,
        prompt: {
          bm: 'Sebuah piktograf menunjukkan jualan epal: Isnin ada 4 simbol, Selasa ada 6 simbol, dan Rabu ada 5 simbol. Jika 1 simbol mewakili 2 biji epal, berapakah lebihnya jualan hari Selasa berbanding hari Isnin?',
          en: 'A pictograph shows apple sales: Monday has 4 symbols, Tuesday has 6 symbols, and Wednesday has 5 symbols. If 1 symbol represents 2 apples, how many more apples were sold on Tuesday than on Monday?',
        },
        promptMath: '(6 - 4) × 2 = ?',
        options: [
          { bm: '2', en: '2' },
          { bm: '4', en: '4' },
          { bm: '6', en: '6' },
          { bm: '10', en: '10' },
        ],
        correctIndex: 1,
        markingScheme: [
          {
            step: {
              bm: 'Kira bilangan epal hari Isnin (4 × 2 = 8) dan hari Selasa (6 × 2 = 12).',
              en: 'Find apples on Monday (4 × 2 = 8) and Tuesday (6 × 2 = 12).',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Cari beza antara kedua-dua hari: 12 - 8.',
              en: 'Find the difference between both days: 12 - 8.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Nyatakan jawapan akhir: 4 biji epal.',
              en: 'State final answer: 4 apples.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Jualan hari Selasa = 6 × 2 = 12 biji. Jualan hari Isnin = 4 × 2 = 8 biji. Beza = 12 - 8 = 4 biji epal.',
          en: 'Tuesday sales = 6 × 2 = 12 apples. Monday sales = 4 × 2 = 8 apples. Difference = 12 - 8 = 4 apples.',
        },
      },
    ],
  },

  // =========================================================================
  // YEAR 2 — SPEED DRILL (30 min, 10 questions, 20 marks)
  // =========================================================================
  {
    id: 'uasa-y2',
    year: 2,
    title: {
      bm: 'Latih Tubi Pantas Tahun 2',
      en: 'Year 2 Speed Drill',
    },
    subtitle: {
      bm: 'Set Pengukuhan Asas Bahagian A & B (KSSR Semakan)',
      en: 'Core & Problem-Solving Drill Sections A & B (KSSR Revised)',
    },
    durationMinutes: 30,
    totalMarks: 20,
    questions: [
      {
        id: 'uasa-y2-q1',
        section: 'A',
        questionNumber: 1,
        strandId: 'numbers',
        marks: 1,
        tpLevel: 2,
        prompt: {
          bm: 'Cerakinkan nombor 608 mengikut nilai digit.',
          en: 'Partition the number 608 according to its digit values.',
        },
        promptMath: '608 = ?',
        options: [
          { bm: '60 + 8', en: '60 + 8' },
          { bm: '600 + 8', en: '600 + 8' },
          { bm: '600 + 80', en: '600 + 80' },
          { bm: '6 000 + 8', en: '6 000 + 8' },
        ],
        correctIndex: 1,
        markingScheme: [
          {
            step: {
              bm: 'Tulis nilai digit 6 ratus (600) dan 8 sa (8), tanpa nilai sifar pada puluh.',
              en: 'Write digit values 6 hundreds (600) and 8 ones (8), omitting zero tens.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Digit 6 bernilai 600, digit 0 bernilai 0, dan digit 8 bernilai 8. Maka cerakinan nilai digit ialah 600 + 8.',
          en: 'Digit 6 has value 600, digit 0 has value 0, and digit 8 has value 8. Thus digit value partitioning is 600 + 8.',
        },
      },
      {
        id: 'uasa-y2-q2',
        section: 'A',
        questionNumber: 2,
        strandId: 'numbers',
        marks: 2,
        tpLevel: 3,
        prompt: {
          bm: 'Hitung hasil darab bagi 9 dan 4.',
          en: 'Calculate the product of 9 and 4.',
        },
        promptMath: '9 × 4 = ?',
        options: [
          { bm: '32', en: '32' },
          { bm: '34', en: '34' },
          { bm: '36', en: '36' },
          { bm: '40', en: '40' },
        ],
        correctIndex: 2,
        markingScheme: [
          {
            step: {
              bm: 'Gunakan sifir 4 atau tambah berulang 4 sebanyak 9 kali.',
              en: 'Apply the 4-times table or repeated addition of 4 nine times.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Tulis jawapan tepat 36.',
              en: 'State exact answer 36.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: '9 kumpulan 4 bersamaan 9 × 4 = 36.',
          en: '9 groups of 4 equal 9 × 4 = 36.',
        },
      },
      {
        id: 'uasa-y2-q3',
        section: 'A',
        questionNumber: 3,
        strandId: 'numbers',
        marks: 2,
        tpLevel: 3,
        prompt: {
          bm: '45 biji gula-gula dikongsi sama rata antara 5 orang murid. Berapakah gula-gula yang diterima oleh setiap murid?',
          en: '45 sweets are shared equally among 5 pupils. How many sweets does each pupil receive?',
        },
        promptMath: '45 ÷ 5 = ?',
        options: [
          { bm: '7', en: '7' },
          { bm: '8', en: '8' },
          { bm: '9', en: '9' },
          { bm: '10', en: '10' },
        ],
        correctIndex: 2,
        markingScheme: [
          {
            step: {
              bm: 'Bina ayat matematik bahagi: 45 ÷ 5.',
              en: 'Set up the division sentence: 45 ÷ 5.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Hitung jawapan menggunakan sifir 5: 9 biji.',
              en: 'Compute using the 5-times table: 9 sweets.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Kerana 9 × 5 = 45, maka 45 ÷ 5 = 9 biji gula-gula seorang.',
          en: 'Since 9 × 5 = 45, we get 45 ÷ 5 = 9 sweets each.',
        },
      },
      {
        id: 'uasa-y2-q4',
        section: 'A',
        questionNumber: 4,
        strandId: 'fractions',
        marks: 1,
        tpLevel: 2,
        prompt: {
          bm: 'Tukarkan pecahan tujuh persepuluh kepada nombor perpuluhan.',
          en: 'Convert the fraction seven tenths into a decimal.',
        },
        promptMath: 'frac(7,10) = ?',
        options: [
          { bm: '0.07', en: '0.07' },
          { bm: '0.7', en: '0.7' },
          { bm: '1.7', en: '1.7' },
          { bm: '7.0', en: '7.0' },
        ],
        correctIndex: 1,
        markingScheme: [
          {
            step: {
              bm: 'Letakkan digit 7 di nilai tempat persepuluh selepas titik perpuluhan: 0.7.',
              en: 'Place digit 7 in the tenths place after the decimal point: 0.7.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: '7 persepuluh bermaksud 7 daripada 10 bahagian, ditulis sebagai 0.7 dalam perpuluhan.',
          en: '7 tenths means 7 out of 10 parts, written as 0.7 in decimal form.',
        },
      },
      {
        id: 'uasa-y2-q5',
        section: 'A',
        questionNumber: 5,
        strandId: 'money',
        marks: 2,
        tpLevel: 3,
        prompt: {
          bm: 'Hitung jumlah bagi RM 36.50 dan RM 28.75.',
          en: 'Calculate the total of RM 36.50 and RM 28.75.',
        },
        promptMath: 'RM 36.50 + RM 28.75 = ?',
        options: [
          { bm: 'RM 64.25', en: 'RM 64.25' },
          { bm: 'RM 65.15', en: 'RM 65.15' },
          { bm: 'RM 65.25', en: 'RM 65.25' },
          { bm: 'RM 66.25', en: 'RM 66.25' },
        ],
        correctIndex: 2,
        markingScheme: [
          {
            step: {
              bm: 'Tambah bahagian sen: 50 sen + 75 sen = 125 sen (RM 1.25).',
              en: 'Add the sen: 50 sen + 75 sen = 125 sen (RM 1.25).',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Tambah bahagian ringgit bersama RM 1: RM 36 + RM 28 + RM 1.25 = RM 65.25.',
              en: 'Add the ringgit with RM 1: RM 36 + RM 28 + RM 1.25 = RM 65.25.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: '50 sen + 75 sen = RM 1.25. Jumlah ringgit = RM 36 + RM 28 + RM 1 = RM 65. Maka jumlahnya RM 65.25.',
          en: '50 sen + 75 sen = RM 1.25. Total ringgit = RM 36 + RM 28 + RM 1 = RM 65. Hence total is RM 65.25.',
        },
      },
      {
        id: 'uasa-y2-q6',
        section: 'A',
        questionNumber: 6,
        strandId: 'time',
        marks: 1,
        tpLevel: 3,
        prompt: {
          bm: 'Pada jam analog, jarum jam berada selepas angka 3 dan jarum minit menunjuk tepat ke angka 7. Pukul berapakah itu?',
          en: 'On an analog clock, the hour hand is past 3 and the minute hand points directly to 7. What time is it?',
        },
        options: [
          { bm: '3:07', en: '3:07' },
          { bm: '3:25', en: '3:25' },
          { bm: '3:35', en: '3:35' },
          { bm: '3:40', en: '3:40' },
        ],
        correctIndex: 2,
        markingScheme: [
          {
            step: {
              bm: 'Darab angka 7 dengan 5 minit (7 × 5 = 35 minit) untuk mendapat 3:35.',
              en: 'Multiply 7 by 5 minutes (7 × 5 = 35 minutes) to read 3:35.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Setiap senggatan nombor pada muka jam mewakili 5 minit. Angka 7 bermaksud 7 × 5 = 35 minit, jadi waktunya ialah 3:35.',
          en: 'Each number mark on a clock represents 5 minutes. Pointing to 7 means 7 × 5 = 35 minutes, so the time is 3:35.',
        },
      },
      {
        id: 'uasa-y2-q7',
        section: 'A',
        questionNumber: 7,
        strandId: 'measurement',
        marks: 2,
        tpLevel: 3,
        prompt: {
          bm: 'Antara berikut, manakah jisim yang sama dengan 3 kg?',
          en: 'Which of the following masses is equal to 3 kg?',
        },
        promptMath: '3 kg = ? g',
        options: [
          { bm: '30 g', en: '30 g' },
          { bm: '300 g', en: '300 g' },
          { bm: '3 000 g', en: '3 000 g' },
          { bm: '30 000 g', en: '30 000 g' },
        ],
        correctIndex: 2,
        markingScheme: [
          {
            step: {
              bm: 'Gunakan hubungan 1 kg = 1 000 g.',
              en: 'Use the conversion 1 kg = 1 000 g.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Darab 3 × 1 000 = 3 000 g.',
              en: 'Multiply 3 × 1 000 = 3 000 g.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: '1 kilogram bersamaan 1 000 gram, maka 3 kg = 3 × 1 000 g = 3 000 g.',
          en: '1 kilogram equals 1 000 grams, so 3 kg = 3 × 1 000 g = 3 000 g.',
        },
      },
      {
        id: 'uasa-y2-q8',
        section: 'B',
        questionNumber: 8,
        strandId: 'numbers',
        marks: 3,
        tpLevel: 4,
        prompt: {
          bm: 'Sebuah kedai roti mengisi 8 kotak dengan 5 biji kek cawan setiap kotak. Selepas 17 biji kek cawan dijual, berapakah biji kek cawan yang masih tinggal?',
          en: 'A bakery packs 8 boxes with 5 cupcakes in each box. After 17 cupcakes are sold, how many cupcakes remain?',
        },
        promptMath: '(8 × 5) - 17 = ?',
        options: [
          { bm: '18', en: '18' },
          { bm: '23', en: '23' },
          { bm: '27', en: '27' },
          { bm: '57', en: '57' },
        ],
        correctIndex: 1,
        markingScheme: [
          {
            step: {
              bm: 'Kira jumlah kek cawan asal: 8 × 5 = 40.',
              en: 'Find initial number of cupcakes: 8 × 5 = 40.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Tolak bilangan kek cawan yang dijual: 40 - 17.',
              en: 'Subtract cupcakes sold: 40 - 17.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Dapatkan baki akhir: 23 biji kek cawan.',
              en: 'Obtain final remainder: 23 cupcakes.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Jumlah asal = 8 × 5 = 40 biji kek cawan. Baki selepas jualan = 40 - 17 = 23 biji kek cawan.',
          en: 'Initial total = 8 × 5 = 40 cupcakes. Remainder after sales = 40 - 17 = 23 cupcakes.',
        },
      },
      {
        id: 'uasa-y2-q9',
        section: 'B',
        questionNumber: 9,
        strandId: 'measurement',
        marks: 3,
        tpLevel: 5,
        prompt: {
          bm: 'Seutas reben berukuran 2 m 40 cm panjang. Mira memotong 85 cm daripadanya. Berapakah baki panjang reben itu dalam cm?',
          en: 'A ribbon is 2 m 40 cm long. Mira cuts off 85 cm from it. What is the remaining length of the ribbon in cm?',
        },
        promptMath: '2 m 40 cm - 85 cm = ? cm',
        options: [
          { bm: '145 cm', en: '145 cm' },
          { bm: '155 cm', en: '155 cm' },
          { bm: '165 cm', en: '165 cm' },
          { bm: '325 cm', en: '325 cm' },
        ],
        correctIndex: 1,
        markingScheme: [
          {
            step: {
              bm: 'Tukar 2 m 40 cm kepada sentimeter: 200 + 40 = 240 cm.',
              en: 'Convert 2 m 40 cm to centimetres: 200 + 40 = 240 cm.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Tolak panjang yang dipotong: 240 cm - 85 cm.',
              en: 'Subtract the cut length: 240 cm - 85 cm.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Nyatakan baki akhir: 155 cm.',
              en: 'State final remainder: 155 cm.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Oleh sebab 1 m = 100 cm, maka 2 m 40 cm = 240 cm. Baki panjang = 240 cm - 85 cm = 155 cm.',
          en: 'Since 1 m = 100 cm, 2 m 40 cm = 240 cm. Remaining length = 240 cm - 85 cm = 155 cm.',
        },
      },
      {
        id: 'uasa-y2-q10',
        section: 'B',
        questionNumber: 10,
        strandId: 'data',
        marks: 3,
        tpLevel: 5,
        prompt: {
          bm: 'Sebuah carta palang menunjukkan buah kegemaran murid: Mangga = 14, Pisang = 9, Oren = 12, dan Epal = 15. Berapakah jumlah keseluruhan murid yang mengundi?',
          en: 'A bar chart shows pupils’ favourite fruits: Mango = 14, Banana = 9, Orange = 12, and Apple = 15. How many pupils voted in total?',
        },
        promptMath: '14 + 9 + 12 + 15 = ?',
        options: [
          { bm: '40', en: '40' },
          { bm: '48', en: '48' },
          { bm: '50', en: '50' },
          { bm: '52', en: '52' },
        ],
        correctIndex: 2,
        markingScheme: [
          {
            step: {
              bm: 'Kenal pasti kekerapan keempat-empat buah: 14, 9, 12, dan 15.',
              en: 'Read the four frequencies: 14, 9, 12, and 15.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Jumlahkan dua pasangan: (14 + 9 = 23) dan (12 + 15 = 27).',
              en: 'Add in pairs: (14 + 9 = 23) and (12 + 15 = 27).',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Dapatkan jumlah keseluruhan: 23 + 27 = 50 orang murid.',
              en: 'Obtain total count: 23 + 27 = 50 pupils.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Jumlah undian = 14 + 9 + 12 + 15 = 23 + 27 = 50 orang murid.',
          en: 'Total votes = 14 + 9 + 12 + 15 = 23 + 27 = 50 pupils.',
        },
      },
    ],
  },

  // =========================================================================
  // YEAR 3 — SPEED DRILL (35 min, 10 questions, 21 marks)
  // =========================================================================
  {
    id: 'uasa-y3',
    year: 3,
    title: {
      bm: 'Latih Tubi Pantas Tahun 3',
      en: 'Year 3 Speed Drill',
    },
    subtitle: {
      bm: 'Set Pengukuhan Asas Bahagian A & B (KSSR Semakan)',
      en: 'Core & Problem-Solving Drill Sections A & B (KSSR Revised)',
    },
    durationMinutes: 35,
    totalMarks: 21,
    questions: [
      {
        id: 'uasa-y3-q1',
        section: 'A',
        questionNumber: 1,
        strandId: 'numbers',
        marks: 1,
        tpLevel: 2,
        prompt: {
          bm: 'Bundarkan 4 682 kepada ratus terdekat.',
          en: 'Round 4 682 to the nearest hundred.',
        },
        promptMath: '4 682 ≈ ?',
        options: [
          { bm: '4 600', en: '4 600' },
          { bm: '4 680', en: '4 680' },
          { bm: '4 700', en: '4 700' },
          { bm: '5 000', en: '5 000' },
        ],
        correctIndex: 2,
        markingScheme: [
          {
            step: {
              bm: 'Digit puluh ialah 8 (≥ 5), jadi tambah 1 pada digit ratus 6 menjadi 4 700.',
              en: 'The tens digit is 8 (≥ 5), so round up the hundreds digit 6 to get 4 700.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Untuk membundar kepada ratus terdekat, lihat digit puluh (8). Kerana 8 ≥ 5, digit ratus 6 bertambah 1 menjadi 7 dan digit selepasnya menjadi sifar: 4 700.',
          en: 'To round to the nearest hundred, check the tens digit (8). Since 8 ≥ 5, the hundreds digit 6 increases by 1 to 7 and trailing digits become zeros: 4 700.',
        },
      },
      {
        id: 'uasa-y3-q2',
        section: 'A',
        questionNumber: 2,
        strandId: 'numbers',
        marks: 2,
        tpLevel: 3,
        prompt: {
          bm: 'Selesaikan 3 845 + 2 678.',
          en: 'Solve 3 845 + 2 678.',
        },
        promptMath: '3 845 + 2 678 = ?',
        options: [
          { bm: '6 423', en: '6 423' },
          { bm: '6 513', en: '6 513' },
          { bm: '6 523', en: '6 523' },
          { bm: '6 623', en: '6 623' },
        ],
        correctIndex: 2,
        markingScheme: [
          {
            step: {
              bm: 'Tambah sa dan puluh dengan pengumpulan semula: 45 + 78 = 123.',
              en: 'Add ones and tens with regrouping: 45 + 78 = 123.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Tambah ratus dan ribu termasuk 1 ratus yang dikumpul: 3 800 + 2 600 + 123 = 6 523.',
              en: 'Add hundreds and thousands including carried hundred: 3 800 + 2 600 + 123 = 6 523.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: '5 + 8 = 13 (tulis 3, bawa 1); 4 + 7 + 1 = 12 (tulis 2, bawa 1); 8 + 6 + 1 = 15 (tulis 5, bawa 1); 3 + 2 + 1 = 6. Jawapannya 6 523.',
          en: '5 + 8 = 13 (3, carry 1); 4 + 7 + 1 = 12 (2, carry 1); 8 + 6 + 1 = 15 (5, carry 1); 3 + 2 + 1 = 6. Answer is 6 523.',
        },
      },
      {
        id: 'uasa-y3-q3',
        section: 'A',
        questionNumber: 3,
        strandId: 'fractions',
        marks: 2,
        tpLevel: 3,
        prompt: {
          bm: 'Permudahkan pecahan 12 per 16 kepada bentuk termudah.',
          en: 'Simplify the fraction 12 over 16 to its simplest form.',
        },
        promptMath: 'frac(12,16) = ?',
        options: [
          { bm: '2 per 3', en: '2 over 3' },
          { bm: '3 per 4', en: '3 over 4' },
          { bm: '4 per 6', en: '4 over 6' },
          { bm: '6 per 8', en: '6 over 8' },
        ],
        optionMaths: ['frac(2,3)', 'frac(3,4)', 'frac(4,6)', 'frac(6,8)'],
        correctIndex: 1,
        markingScheme: [
          {
            step: {
              bm: 'Bahagi pengangka dan penyebut dengan faktor sepunya terbesar iaitu 4.',
              en: 'Divide numerator and denominator by the highest common factor, 4.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Peroleh pecahan termudah 3 per 4.',
              en: 'Obtain simplest form 3 over 4.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Bahagikan kedua-dua pengangka dan penyebut dengan 4: 12 ÷ 4 = 3 dan 16 ÷ 4 = 4. Bentuk termudah ialah 3 per 4.',
          en: 'Divide both numerator and denominator by 4: 12 ÷ 4 = 3 and 16 ÷ 4 = 4. The simplest form is 3 over 4.',
        },
      },
      {
        id: 'uasa-y3-q4',
        section: 'A',
        questionNumber: 4,
        strandId: 'fractions',
        marks: 2,
        tpLevel: 3,
        prompt: {
          bm: 'Hitung hasil tambah berikut dan nyatakan dalam bentuk termudah.',
          en: 'Calculate the following sum and give your answer in simplest form.',
        },
        promptMath: 'frac(2,9) + frac(4,9) = ?',
        options: [
          { bm: '1 per 3', en: '1 over 3' },
          { bm: '2 per 3', en: '2 over 3' },
          { bm: '5 per 9', en: '5 over 9' },
          { bm: '6 per 18', en: '6 over 18' },
        ],
        optionMaths: ['frac(1,3)', 'frac(2,3)', 'frac(5,9)', 'frac(6,18)'],
        correctIndex: 1,
        markingScheme: [
          {
            step: {
              bm: 'Tambah pengangka dengan penyebut sama: (2 + 4) per 9 = 6 per 9.',
              en: 'Add numerators with common denominator: (2 + 4) over 9 = 6 over 9.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Permudahkan dengan membahagi 3: 6 ÷ 3 = 2 dan 9 ÷ 3 = 3.',
              en: 'Simplify by dividing by 3: 6 ÷ 3 = 2 and 9 ÷ 3 = 3.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: '2/9 + 4/9 = 6/9. Bahagi pengangka dan penyebut dengan 3 untuk memperoleh pecahan termudah 2/3.',
          en: '2/9 + 4/9 = 6/9. Divide numerator and denominator by 3 to get the simplest form 2/3.',
        },
      },
      {
        id: 'uasa-y3-q5',
        section: 'A',
        questionNumber: 5,
        strandId: 'money',
        marks: 2,
        tpLevel: 3,
        prompt: {
          bm: 'Harga bagi 6 buah buku nota yang sama ialah RM 27.00. Berapakah harga bagi 1 buah buku nota?',
          en: 'The price of 6 identical notebooks is RM 27.00. What is the price of 1 notebook?',
        },
        promptMath: 'RM 27.00 ÷ 6 = ?',
        options: [
          { bm: 'RM 3.50', en: 'RM 3.50' },
          { bm: 'RM 4.20', en: 'RM 4.20' },
          { bm: 'RM 4.50', en: 'RM 4.50' },
          { bm: 'RM 5.40', en: 'RM 5.40' },
        ],
        correctIndex: 2,
        markingScheme: [
          {
            step: {
              bm: 'Bahagi RM 27 dengan 6: dapat RM 4 berbaki RM 3 (300 sen).',
              en: 'Divide RM 27 by 6: get RM 4 with remainder RM 3 (300 sen).',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Bahagi 300 sen ÷ 6 = 50 sen, jumlah RM 4.50.',
              en: 'Divide 300 sen ÷ 6 = 50 sen, giving RM 4.50.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'RM 27.00 ÷ 6: 24 ÷ 6 = RM 4, baki RM 3.00 = 300 sen. 300 sen ÷ 6 = 50 sen. Jadi harga sebuah buku ialah RM 4.50.',
          en: 'RM 27.00 ÷ 6: 24 ÷ 6 = RM 4, remainder RM 3.00 = 300 sen. 300 sen ÷ 6 = 50 sen. Each notebook costs RM 4.50.',
        },
      },
      {
        id: 'uasa-y3-q6',
        section: 'A',
        questionNumber: 6,
        strandId: 'time',
        marks: 1,
        tpLevel: 2,
        prompt: {
          bm: 'Tukarkan 3 jam 25 minit kepada minit.',
          en: 'Convert 3 hours 25 minutes into minutes.',
        },
        promptMath: '(3 × 60) + 25 = ?',
        options: [
          { bm: '185 minit', en: '185 minutes' },
          { bm: '205 minit', en: '205 minutes' },
          { bm: '215 minit', en: '215 minutes' },
          { bm: '325 minit', en: '325 minutes' },
        ],
        correctIndex: 1,
        markingScheme: [
          {
            step: {
              bm: 'Tukar 3 jam = 180 minit, lalu tambah 25 minit menjadi 205 minit.',
              en: 'Convert 3 hours = 180 minutes, then add 25 minutes to get 205 minutes.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Oleh sebab 1 jam = 60 minit, 3 jam = 3 × 60 = 180 minit. 180 + 25 = 205 minit.',
          en: 'Since 1 hour = 60 minutes, 3 hours = 3 × 60 = 180 minutes. 180 + 25 = 205 minutes.',
        },
      },
      {
        id: 'uasa-y3-q7',
        section: 'A',
        questionNumber: 7,
        strandId: 'geometry',
        marks: 2,
        tpLevel: 3,
        prompt: {
          bm: 'Berapakah bilangan paksi simetri yang dipunyai oleh sebuah segi empat tepat yang bukan segi empat sama?',
          en: 'How many axes of symmetry does a non-square rectangle have?',
        },
        options: [
          { bm: '1', en: '1' },
          { bm: '2', en: '2' },
          { bm: '4', en: '4' },
          { bm: '8', en: '8' },
        ],
        correctIndex: 1,
        markingScheme: [
          {
            step: {
              bm: 'Kenal pasti lipatan tengah menegak dan lipatan tengah mendatar.',
              en: 'Identify the vertical centre fold and horizontal centre fold.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Sahkan garis pepenjuru tidak sepadan bagi segi empat tepat, maka 2 paksi simetri.',
              en: 'Verify diagonals do not fold onto themselves for a rectangle, leaving 2 axes of symmetry.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Segi empat tepat hanya mempunyai 2 paksi simetri (satu menegak dan satu mendatar melalui titik tengah sisi bertentangan).',
          en: 'A rectangle has exactly 2 axes of symmetry (one vertical and one horizontal through the midpoints of opposite sides).',
        },
      },
      {
        id: 'uasa-y3-q8',
        section: 'B',
        questionNumber: 8,
        strandId: 'numbers',
        marks: 3,
        tpLevel: 4,
        prompt: {
          bm: 'Sebuah dewan mempunyai 1 250 buah kerusi. Sebanyak 468 buah kerusi dikeluarkan dan 325 buah kerusi baharu dibawa masuk. Berapakah bilangan kerusi di dalam dewan itu sekarang?',
          en: 'A hall has 1 250 chairs. 468 chairs are moved out and 325 new chairs are brought in. How many chairs are in the hall now?',
        },
        promptMath: '1 250 - 468 + 325 = ?',
        options: [
          { bm: '1 007', en: '1 007' },
          { bm: '1 107', en: '1 107' },
          { bm: '1 117', en: '1 117' },
          { bm: '1 393', en: '1 393' },
        ],
        correctIndex: 1,
        markingScheme: [
          {
            step: {
              bm: 'Tolak kerusi yang dikeluarkan: 1 250 - 468 = 782.',
              en: 'Subtract chairs moved out: 1 250 - 468 = 782.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Tambah kerusi baharu: 782 + 325.',
              en: 'Add new chairs: 782 + 325.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Peroleh jumlah akhir: 1 107 buah kerusi.',
              en: 'Obtain final count: 1 107 chairs.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Selepas dikeluarkan: 1 250 - 468 = 782 kerusi. Selepas ditambah: 782 + 325 = 1 107 kerusi.',
          en: 'After moving out: 1 250 - 468 = 782 chairs. After adding new ones: 782 + 325 = 1 107 chairs.',
        },
      },
      {
        id: 'uasa-y3-q9',
        section: 'B',
        questionNumber: 9,
        strandId: 'measurement',
        marks: 3,
        tpLevel: 5,
        prompt: {
          bm: 'Sebotol jus mengandungi 1 l 450 ml jus. Isi padu daripada 3 botol yang sama dituang ke dalam sebuah jag, kemudian 780 ml dihidangkan. Berapakah baki jus di dalam jag itu?',
          en: 'A bottle holds 1 l 450 ml of juice. The contents of 3 identical bottles are poured into a jug, and 780 ml is served. How much juice remains in the jug?',
        },
        promptMath: '(3 × 1 l 450 ml) - 780 ml = ?',
        options: [
          { bm: '3 l 470 ml', en: '3 l 470 ml' },
          { bm: '3 l 570 ml', en: '3 l 570 ml' },
          { bm: '3 l 670 ml', en: '3 l 670 ml' },
          { bm: '4 l 130 ml', en: '4 l 130 ml' },
        ],
        correctIndex: 1,
        markingScheme: [
          {
            step: {
              bm: 'Tukar 1 l 450 ml = 1 450 ml dan darab dengan 3: 3 × 1 450 = 4 350 ml.',
              en: 'Convert 1 l 450 ml = 1 450 ml and multiply by 3: 3 × 1 450 = 4 350 ml.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Tolak jus yang dihidangkan: 4 350 - 780 = 3 570 ml.',
              en: 'Subtract juice served: 4 350 - 780 = 3 570 ml.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Tukar semula kepada liter dan mililiter: 3 l 570 ml.',
              en: 'Convert back to litres and millilitres: 3 l 570 ml.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Jumlah jus = 3 × 1 450 ml = 4 350 ml. Baki = 4 350 ml - 780 ml = 3 570 ml = 3 l 570 ml.',
          en: 'Total juice = 3 × 1 450 ml = 4 350 ml. Remaining = 4 350 ml - 780 ml = 3 570 ml = 3 l 570 ml.',
        },
      },
      {
        id: 'uasa-y3-q10',
        section: 'B',
        questionNumber: 10,
        strandId: 'time',
        marks: 3,
        tpLevel: 5,
        prompt: {
          bm: 'Perjalanan sebuah bas mengambil masa 2 jam 40 minit. Jika bas itu tiba di destinasi pada pukul 11:15 a.m., pukul berapakah bas itu bertolak?',
          en: 'A bus journey takes 2 hours 40 minutes. If the bus arrives at its destination at 11:15 a.m., at what time did it depart?',
        },
        promptMath: '11:15 a.m. - 2 j/h 40 min',
        options: [
          { bm: '8:25 a.m.', en: '8:25 a.m.' },
          { bm: '8:35 a.m.', en: '8:35 a.m.' },
          { bm: '8:45 a.m.', en: '8:45 a.m.' },
          { bm: '9:35 a.m.', en: '9:35 a.m.' },
        ],
        correctIndex: 1,
        markingScheme: [
          {
            step: {
              bm: 'Kumpul semula 1 jam daripada 11:15 a.m. menjadi 10 jam 75 minit.',
              en: 'Regroup 1 hour from 11:15 a.m. into 10 hours 75 minutes.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Tolak minit (75 - 40 = 35 minit) dan jam (10 - 2 = 8).',
              en: 'Subtract minutes (75 - 40 = 35 minutes) and hours (10 - 2 = 8).',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Nyatakan waktu bertolak: 8:35 a.m.',
              en: 'State departure time: 8:35 a.m.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Oleh sebab 15 minit tidak cukup untuk menolak 40 minit, tukar 11:15 kepada 10:75. Kemudian 10:75 - 2:40 = 8:35 a.m.',
          en: 'Since 15 minutes is less than 40 minutes, rewrite 11:15 as 10:75. Then 10:75 - 2:40 = 8:35 a.m.',
        },
      },
    ],
  },

  // =========================================================================
  // YEAR 4 — UASA SET (60 min, 12 questions: 8 Sec A + 4 Sec B, 30 marks)
  // =========================================================================
  {
    id: 'uasa-y4',
    year: 4,
    title: {
      bm: 'Set Pentaksiran UASA Tahun 4',
      en: 'Year 4 UASA Assessment Set',
    },
    subtitle: {
      bm: 'Bahagian A (8 Soalan Teras) & Bahagian B (4 Soalan KBAT)',
      en: 'Section A (8 Core Items) & Section B (4 HOTS Items)',
    },
    durationMinutes: 60,
    totalMarks: 30,
    questions: [
      {
        id: 'uasa-y4-q1',
        section: 'A',
        questionNumber: 1,
        strandId: 'numbers',
        marks: 1,
        tpLevel: 2,
        prompt: {
          bm: 'Nyatakan nilai digit bagi digit 8 dalam nombor 84 519.',
          en: 'State the digit value of digit 8 in the number 84 519.',
        },
        promptMath: '84 519',
        options: [
          { bm: '800', en: '800' },
          { bm: '8 000', en: '8 000' },
          { bm: '80 000', en: '80 000' },
          { bm: '800 000', en: '800 000' },
        ],
        correctIndex: 2,
        markingScheme: [
          {
            step: {
              bm: 'Digit 8 berada di nilai tempat puluh ribu, maka nilainya 80 000.',
              en: 'Digit 8 is in the ten thousands place, so its value is 80 000.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Dalam 84 519, digit 8 menduduki nilai tempat puluh ribu, jadi nilai digitnya ialah 8 × 10 000 = 80 000.',
          en: 'In 84 519, digit 8 occupies the ten thousands place, so its digit value is 8 × 10 000 = 80 000.',
        },
      },
      {
        id: 'uasa-y4-q2',
        section: 'A',
        questionNumber: 2,
        strandId: 'numbers',
        marks: 2,
        tpLevel: 3,
        prompt: {
          bm: 'Hitung nilai bagi operasi bergabung berikut.',
          en: 'Calculate the value of the following combined operation.',
        },
        promptMath: '48 + 72 ÷ 6 × 3 = ?',
        options: [
          { bm: '52', en: '52' },
          { bm: '60', en: '60' },
          { bm: '84', en: '84' },
          { bm: '96', en: '96' },
        ],
        correctIndex: 2,
        markingScheme: [
          {
            step: {
              bm: 'Selesaikan bahagi dan darab dari kiri ke kanan: 72 ÷ 6 = 12, kemudian 12 × 3 = 36.',
              en: 'Evaluate division and multiplication left to right: 72 ÷ 6 = 12, then 12 × 3 = 36.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Tambahkan dengan 48: 48 + 36 = 84.',
              en: 'Add to 48: 48 + 36 = 84.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Mengikut tertib operasi (KUDABATAK), selesaikan bahagi dan darab dahulu dari kiri ke kanan: 72 ÷ 6 × 3 = 12 × 3 = 36. Kemudian 48 + 36 = 84.',
          en: 'Following BODMAS, evaluate division and multiplication from left to right first: 72 ÷ 6 × 3 = 12 × 3 = 36. Then 48 + 36 = 84.',
        },
      },
      {
        id: 'uasa-y4-q3',
        section: 'A',
        questionNumber: 3,
        strandId: 'fractions',
        marks: 2,
        tpLevel: 3,
        prompt: {
          bm: 'Tukarkan nombor bercampur berikut kepada pecahan tak wajar.',
          en: 'Convert the following mixed number into an improper fraction.',
        },
        promptMath: 'mixed(3,5,8) = ?',
        options: [
          { bm: '16 per 8', en: '16 over 8' },
          { bm: '23 per 8', en: '23 over 8' },
          { bm: '29 per 8', en: '29 over 8' },
          { bm: '35 per 8', en: '35 over 8' },
        ],
        optionMaths: ['frac(16,8)', 'frac(23,8)', 'frac(29,8)', 'frac(35,8)'],
        correctIndex: 2,
        markingScheme: [
          {
            step: {
              bm: 'Darab nombor bulat dengan penyebut dan tambah pengangka: (3 × 8) + 5.',
              en: 'Multiply whole number by denominator and add numerator: (3 × 8) + 5.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Kekalkan penyebut 8 untuk mendapat 29 per 8.',
              en: 'Keep denominator 8 to obtain 29 over 8.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: '(3 × 8) + 5 = 24 + 5 = 29. Kekalkan penyebut 8, maka pecahan tak wajarnya ialah 29 per 8.',
          en: '(3 × 8) + 5 = 24 + 5 = 29. Keep denominator 8, giving the improper fraction 29 over 8.',
        },
      },
      {
        id: 'uasa-y4-q4',
        section: 'A',
        questionNumber: 4,
        strandId: 'fractions',
        marks: 2,
        tpLevel: 3,
        prompt: {
          bm: 'Selesaikan ungkapan perpuluhan berikut.',
          en: 'Solve the following decimal expression.',
        },
        promptMath: '14.6 - 5.84 + 2.3 = ?',
        options: [
          { bm: '10.06', en: '10.06' },
          { bm: '11.06', en: '11.06' },
          { bm: '11.16', en: '11.16' },
          { bm: '11.96', en: '11.96' },
        ],
        correctIndex: 1,
        markingScheme: [
          {
            step: {
              bm: 'Tolak dahulu dari kiri: 14.60 - 5.84 = 8.76.',
              en: 'Subtract first from the left: 14.60 - 5.84 = 8.76.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Tambah 2.30 kepada hasil tersebut: 8.76 + 2.30 = 11.06.',
              en: 'Add 2.30 to the result: 8.76 + 2.30 = 11.06.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Selaraskan titik perpuluhan: 14.60 - 5.84 = 8.76. Kemudian 8.76 + 2.30 = 11.06.',
          en: 'Align decimal points: 14.60 - 5.84 = 8.76. Then 8.76 + 2.30 = 11.06.',
        },
      },
      {
        id: 'uasa-y4-q5',
        section: 'A',
        questionNumber: 5,
        strandId: 'money',
        marks: 2,
        tpLevel: 3,
        prompt: {
          bm: 'Seorang peniaga membeli seutas jam tangan pada harga kos RM 185 dan menjualnya pada harga RM 240. Berapakah keuntungan yang diperoleh?',
          en: 'A trader buys a watch at a cost price of RM 185 and sells it for RM 240. What is the profit earned?',
        },
        promptMath: 'RM 240 - RM 185 = ?',
        options: [
          { bm: 'RM 45', en: 'RM 45' },
          { bm: 'RM 55', en: 'RM 55' },
          { bm: 'RM 65', en: 'RM 65' },
          { bm: 'RM 425', en: 'RM 425' },
        ],
        correctIndex: 1,
        markingScheme: [
          {
            step: {
              bm: 'Gunakan rumus Untung = Harga Jual - Harga Kos: RM 240 - RM 185.',
              en: 'Apply Profit = Selling Price - Cost Price: RM 240 - RM 185.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Dapatkan nilai untung: RM 55.',
              en: 'Obtain profit amount: RM 55.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Untung = Harga Jual - Harga Kos = RM 240 - RM 185 = RM 55.',
          en: 'Profit = Selling Price - Cost Price = RM 240 - RM 185 = RM 55.',
        },
      },
      {
        id: 'uasa-y4-q6',
        section: 'A',
        questionNumber: 6,
        strandId: 'time',
        marks: 2,
        tpLevel: 3,
        prompt: {
          bm: 'Tukarkan pukul 7:45 p.m. kepada sistem 24 jam.',
          en: 'Convert 7:45 p.m. to the 24-hour system.',
        },
        promptMath: '7:45 p.m. → ?',
        options: [
          { bm: 'Jam 0745', en: '0745 hours' },
          { bm: 'Jam 1745', en: '1745 hours' },
          { bm: 'Jam 1945', en: '1945 hours' },
          { bm: 'Jam 2045', en: '2045 hours' },
        ],
        correctIndex: 2,
        markingScheme: [
          {
            step: {
              bm: 'Tambah 12 kepada nilai jam bagi waktu p.m.: 7 + 12 = 19.',
              en: 'Add 12 to the hour for p.m. times: 7 + 12 = 19.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Tulis dalam empat digit: Jam 1945.',
              en: 'Write in four-digit format: 1945 hours.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Bagi waktu p.m. selepas 12:59 p.m., tambah 12 pada jam: 7 + 12 = 19. Kekalkan minit 45, jadi Jam 1945.',
          en: 'For p.m. times after 12:59 p.m., add 12 to the hours: 7 + 12 = 19. Keep 45 minutes, giving 1945 hours.',
        },
      },
      {
        id: 'uasa-y4-q7',
        section: 'A',
        questionNumber: 7,
        strandId: 'geometry',
        marks: 2,
        tpLevel: 3,
        prompt: {
          bm: 'Cari perimeter sebuah segi empat tepat yang mempunyai panjang 14 cm dan lebar 9 cm.',
          en: 'Find the perimeter of a rectangle with length 14 cm and width 9 cm.',
        },
        promptMath: 'P = 2 × (14 cm + 9 cm)',
        options: [
          { bm: '23 cm', en: '23 cm' },
          { bm: '37 cm', en: '37 cm' },
          { bm: '46 cm', en: '46 cm' },
          { bm: '126 cm', en: '126 cm' },
        ],
        correctIndex: 2,
        markingScheme: [
          {
            step: {
              bm: 'Tambah panjang dan lebar: 14 + 9 = 23 cm.',
              en: 'Add length and width: 14 + 9 = 23 cm.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Darab dengan 2 untuk keempat-empat sisi: 2 × 23 = 46 cm.',
              en: 'Multiply by 2 for all four sides: 2 × 23 = 46 cm.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Perimeter = 14 + 9 + 14 + 9 = 2 × (14 + 9) = 2 × 23 = 46 cm.',
          en: 'Perimeter = 14 + 9 + 14 + 9 = 2 × (14 + 9) = 2 × 23 = 46 cm.',
        },
      },
      {
        id: 'uasa-y4-q8',
        section: 'A',
        questionNumber: 8,
        strandId: 'coordinates',
        marks: 2,
        tpLevel: 3,
        prompt: {
          bm: 'Pada satah Cartes, titik P terletak 4 unit ke kanan dari asalan dan 5 unit ke atas. Apakah koordinat titik P?',
          en: 'On a Cartesian plane, point P is 4 units to the right of the origin and 5 units upwards. What are the coordinates of point P?',
        },
        options: [
          { bm: '(0, 4)', en: '(0, 4)' },
          { bm: '(4, 5)', en: '(4, 5)' },
          { bm: '(5, 4)', en: '(5, 4)' },
          { bm: '(4, 0)', en: '(4, 0)' },
        ],
        correctIndex: 1,
        markingScheme: [
          {
            step: {
              bm: 'Tentukan nilai mengufuk x = 4 dan nilai mencancang y = 5.',
              en: 'Determine horizontal x = 4 and vertical y = 5.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Tulis dalam tertib (x, y) sebagai (4, 5).',
              en: 'Write in (x, y) order as (4, 5).',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Koordinat sentiasa ditulis dengan nilai paksi-x dahulu diikuti nilai paksi-y. 4 unit ke kanan (x = 4) dan 5 unit ke atas (y = 5) memberi (4, 5).',
          en: 'Coordinates always list the x-axis value first followed by the y-axis value. 4 units right (x = 4) and 5 units up (y = 5) give (4, 5).',
        },
      },
      {
        id: 'uasa-y4-q9',
        section: 'B',
        questionNumber: 9,
        strandId: 'fractions',
        marks: 4,
        tpLevel: 5,
        prompt: {
          bm: 'Sebuah tangki mengandungi 120 l air. Sebanyak 2 per 5 daripada air itu digunakan pada waktu pagi dan 28 l lagi digunakan pada waktu petang. Berapakah liter air yang masih tinggal di dalam tangki itu?',
          en: 'A tank contains 120 l of water. 2 over 5 of the water is used in the morning and another 28 l is used in the afternoon. How many litres of water remain in the tank?',
        },
        promptMath: '120 - (frac(2,5) × 120) - 28 = ?',
        options: [
          { bm: '44 l', en: '44 l' },
          { bm: '48 l', en: '48 l' },
          { bm: '72 l', en: '72 l' },
          { bm: '76 l', en: '76 l' },
        ],
        correctIndex: 0,
        markingScheme: [
          {
            step: {
              bm: 'Kira air digunakan pada waktu pagi: (120 ÷ 5) × 2 = 24 × 2 = 48 l.',
              en: 'Calculate water used in morning: (120 ÷ 5) × 2 = 24 × 2 = 48 l.',
            },
            marks: 2,
          },
          {
            step: {
              bm: 'Jumlahkan air digunakan atau tolak berturut-turut: 120 - 48 = 72 l, lalu 72 - 28.',
              en: 'Total water used or subtract sequentially: 120 - 48 = 72 l, then 72 - 28.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Dapatkan baki air: 44 l.',
              en: 'Obtain remaining water: 44 l.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Air digunakan pagi = 2/5 × 120 = 48 l. Jumlah digunakan = 48 + 28 = 76 l. Baki air = 120 - 76 = 44 l.',
          en: 'Morning usage = 2/5 × 120 = 48 l. Total used = 48 + 28 = 76 l. Remaining water = 120 - 76 = 44 l.',
        },
      },
      {
        id: 'uasa-y4-q10',
        section: 'B',
        questionNumber: 10,
        strandId: 'geometry',
        marks: 4,
        tpLevel: 5,
        prompt: {
          bm: 'Sekeping kadbod berbentuk segi empat tepat berukuran 16 cm panjang dan 9 cm lebar. Sebuah segi empat sama bersisi 5 cm dipotong keluar daripada satu bucu. Berapakah luas kadbod yang tinggal?',
          en: 'A rectangular cardboard measures 16 cm long and 9 cm wide. A square of side 5 cm is cut out from one corner. What is the area of the remaining cardboard?',
        },
        promptMath: '(16 × 9) - 5^2 = ? cm^2',
        options: [
          { bm: '114 cm^2', en: '114 cm^2' },
          { bm: '119 cm^2', en: '119 cm^2' },
          { bm: '124 cm^2', en: '124 cm^2' },
          { bm: '169 cm^2', en: '169 cm^2' },
        ],
        optionMaths: ['114 cm^2', '119 cm^2', '124 cm^2', '169 cm^2'],
        correctIndex: 1,
        markingScheme: [
          {
            step: {
              bm: 'Kira luas segi empat tepat asal: 16 × 9 = 144 cm^2.',
              en: 'Find area of original rectangle: 16 × 9 = 144 cm^2.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Kira luas segi empat sama yang dipotong: 5 × 5 = 25 cm^2.',
              en: 'Find area of cut-out square: 5 × 5 = 25 cm^2.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Tolak luas potongan daripada luas asal: 144 - 25.',
              en: 'Subtract cut-out area from original area: 144 - 25.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Nyatakan luas baki: 119 cm^2.',
              en: 'State remaining area: 119 cm^2.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Luas asal = 16 × 9 = 144 cm persegi. Luas potongan = 5 × 5 = 25 cm persegi. Luas baki = 144 - 25 = 119 cm persegi.',
          en: 'Original area = 16 × 9 = 144 square cm. Cut-out area = 5 × 5 = 25 square cm. Remaining area = 144 - 25 = 119 square cm.',
        },
      },
      {
        id: 'uasa-y4-q11',
        section: 'B',
        questionNumber: 11,
        strandId: 'measurement',
        marks: 3,
        tpLevel: 4,
        prompt: {
          bm: 'Amir berlari sejauh 2 km 450 m pada hari Sabtu dan 1 km 850 m pada hari Ahad. Hitung jumlah jarak lariannya dalam km.',
          en: 'Amir runs 2 km 450 m on Saturday and 1 km 850 m on Sunday. Calculate his total running distance in km.',
        },
        promptMath: '2 km 450 m + 1 km 850 m = ? km',
        options: [
          { bm: '3.3 km', en: '3.3 km' },
          { bm: '4.2 km', en: '4.2 km' },
          { bm: '4.3 km', en: '4.3 km' },
          { bm: '4.4 km', en: '4.4 km' },
        ],
        correctIndex: 2,
        markingScheme: [
          {
            step: {
              bm: 'Tukar kedua-dua jarak kepada km perpuluhan: 2.45 km dan 1.85 km.',
              en: 'Convert both distances to decimal km: 2.45 km and 1.85 km.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Tambah kedua-dua jarak: 2.45 + 1.85.',
              en: 'Add both distances: 2.45 + 1.85.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Peroleh jumlah jarak: 4.3 km.',
              en: 'Obtain total distance: 4.3 km.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: '450 m + 850 m = 1 300 m = 1 km 300 m. Jumlah = 2 km + 1 km + 1 km 300 m = 4 km 300 m = 4.3 km.',
          en: '450 m + 850 m = 1 300 m = 1 km 300 m. Total = 2 km + 1 km + 1 km 300 m = 4 km 300 m = 4.3 km.',
        },
      },
      {
        id: 'uasa-y4-q12',
        section: 'B',
        questionNumber: 12,
        strandId: 'data',
        marks: 4,
        tpLevel: 5,
        prompt: {
          bm: 'Sebuah carta pai menunjukkan sukan kegemaran 80 orang murid: Bola Sepak 40%, Badminton 35%, dan Renang 25%. Berapakah lebihnya murid yang memilih Bola Sepak berbanding Renang?',
          en: 'A pie chart shows the favourite sports of 80 pupils: Football 40%, Badminton 35%, and Swimming 25%. How many more pupils chose Football than Swimming?',
        },
        promptMath: '(40% - 25%) × 80 = ?',
        options: [
          { bm: '8', en: '8' },
          { bm: '12', en: '12' },
          { bm: '15', en: '15' },
          { bm: '20', en: '20' },
        ],
        correctIndex: 1,
        markingScheme: [
          {
            step: {
              bm: 'Kira bilangan murid Bola Sepak: 40% × 80 = 32 orang.',
              en: 'Find Football pupils: 40% × 80 = 32 pupils.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Kira bilangan murid Renang: 25% × 80 = 20 orang.',
              en: 'Find Swimming pupils: 25% × 80 = 20 pupils.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Cari beza antara kedua-dua sukan: 32 - 20.',
              en: 'Find difference between both sports: 32 - 20.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Nyatakan jawapan akhir: 12 orang murid.',
              en: 'State final answer: 12 pupils.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Beza peratusan = 40% - 25% = 15%. Bilangan murid = 15/100 × 80 = 12 orang murid (atau 32 - 20 = 12).',
          en: 'Percentage difference = 40% - 25% = 15%. Number of pupils = 15/100 × 80 = 12 pupils (or 32 - 20 = 12).',
        },
      },
    ],
  },

  // =========================================================================
  // YEAR 5 — UASA SET (65 min, 12 questions: 8 Sec A + 4 Sec B, 30 marks)
  // =========================================================================
  {
    id: 'uasa-y5',
    year: 5,
    title: {
      bm: 'Set Pentaksiran UASA Tahun 5',
      en: 'Year 5 UASA Assessment Set',
    },
    subtitle: {
      bm: 'Bahagian A (8 Soalan Teras) & Bahagian B (4 Soalan KBAT)',
      en: 'Section A (8 Core Items) & Section B (4 HOTS Items)',
    },
    durationMinutes: 65,
    totalMarks: 30,
    questions: [
      {
        id: 'uasa-y5-q1',
        section: 'A',
        questionNumber: 1,
        strandId: 'numbers',
        marks: 1,
        tpLevel: 2,
        prompt: {
          bm: 'Antara nombor berikut, yang manakah nombor perdana?',
          en: 'Which of the following numbers is a prime number?',
        },
        options: [
          { bm: '21', en: '21' },
          { bm: '27', en: '27' },
          { bm: '29', en: '29' },
          { bm: '33', en: '33' },
        ],
        correctIndex: 2,
        markingScheme: [
          {
            step: {
              bm: 'Kenal pasti 29 hanya boleh dibahagi tepat dengan 1 dan 29 (21, 27, 33 boleh dibahagi dengan 3).',
              en: 'Identify 29 as divisible only by 1 and 29 (21, 27, and 33 are divisible by 3).',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: '21 = 3 × 7, 27 = 3 × 9, dan 33 = 3 × 11 kesemuanya nombor gubahan. Hanya 29 yang mempunyai tepat dua faktor iaitu 1 dan 29.',
          en: '21 = 3 × 7, 27 = 3 × 9, and 33 = 3 × 11 are all composite numbers. Only 29 has exactly two factors: 1 and 29.',
        },
      },
      {
        id: 'uasa-y5-q2',
        section: 'A',
        questionNumber: 2,
        strandId: 'numbers',
        marks: 2,
        tpLevel: 3,
        prompt: {
          bm: 'Hitung nilai ungkapan operasi bergabung di bawah.',
          en: 'Evaluate the combined operation expression below.',
        },
        promptMath: '(340 - 165) × 4 ÷ 5 = ?',
        options: [
          { bm: '120', en: '120' },
          { bm: '135', en: '135' },
          { bm: '140', en: '140' },
          { bm: '175', en: '175' },
        ],
        correctIndex: 2,
        markingScheme: [
          {
            step: {
              bm: 'Selesaikan kurungan dahulu: 340 - 165 = 175.',
              en: 'Evaluate brackets first: 340 - 165 = 175.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Darab dan bahagi dari kiri ke kanan: 175 × 4 = 700, lalu 700 ÷ 5 = 140.',
              en: 'Multiply and divide left to right: 175 × 4 = 700, then 700 ÷ 5 = 140.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Selesaikan dalam kurungan: 340 - 165 = 175. Kemudian darab dengan 4: 175 × 4 = 700. Akhir sekali bahagi dengan 5: 700 ÷ 5 = 140.',
          en: 'First evaluate inside brackets: 340 - 165 = 175. Next multiply by 4: 175 × 4 = 700. Finally divide by 5: 700 ÷ 5 = 140.',
        },
      },
      {
        id: 'uasa-y5-q3',
        section: 'A',
        questionNumber: 3,
        strandId: 'fractions',
        marks: 2,
        tpLevel: 3,
        prompt: {
          bm: 'Darabkan nombor bercampur berikut dengan 16.',
          en: 'Multiply the following mixed number by 16.',
        },
        promptMath: 'mixed(2,1,4) × 16 = ?',
        options: [
          { bm: '32', en: '32' },
          { bm: '34', en: '34' },
          { bm: '36', en: '36' },
          { bm: '40', en: '40' },
        ],
        correctIndex: 2,
        markingScheme: [
          {
            step: {
              bm: 'Tukar nombor bercampur kepada pecahan tak wajar: 9 per 4.',
              en: 'Convert mixed number to improper fraction: 9 over 4.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Darab dengan 16 (mansuh 16 ÷ 4 = 4): 9 × 4 = 36.',
              en: 'Multiply by 16 (cancel 16 ÷ 4 = 4): 9 × 4 = 36.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: '2 1/4 = 9/4. Kemudian 9/4 × 16 = 9 × (16 ÷ 4) = 9 × 4 = 36.',
          en: '2 1/4 = 9/4. Then 9/4 × 16 = 9 × (16 ÷ 4) = 9 × 4 = 36.',
        },
      },
      {
        id: 'uasa-y5-q4',
        section: 'A',
        questionNumber: 4,
        strandId: 'fractions',
        marks: 2,
        tpLevel: 3,
        prompt: {
          bm: 'Hitung 35% daripada 240.',
          en: 'Calculate 35% of 240.',
        },
        promptMath: 'frac(35,100) × 240 = ?',
        options: [
          { bm: '72', en: '72' },
          { bm: '84', en: '84' },
          { bm: '96', en: '96' },
          { bm: '105', en: '105' },
        ],
        correctIndex: 1,
        markingScheme: [
          {
            step: {
              bm: 'Tulis sebagai pecahan perseratus: (35 per 100) × 240.',
              en: 'Write as a fraction over 100: (35 over 100) × 240.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Permudahkan dan darab: (35 × 24) ÷ 10 = 840 ÷ 10 = 84.',
              en: 'Simplify and multiply: (35 × 24) ÷ 10 = 840 ÷ 10 = 84.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: '35% daripada 240 = 35/100 × 240 = (35 × 240) ÷ 100 = 8 400 ÷ 100 = 84.',
          en: '35% of 240 = 35/100 × 240 = (35 × 240) ÷ 100 = 8 400 ÷ 100 = 84.',
        },
      },
      {
        id: 'uasa-y5-q5',
        section: 'A',
        questionNumber: 5,
        strandId: 'money',
        marks: 2,
        tpLevel: 3,
        prompt: {
          bm: 'Sehelai jaket berharga RM 160 diberi diskaun sebanyak 15%. Berapakah harga jual jaket itu selepas diskaun?',
          en: 'A jacket priced at RM 160 is given a 15% discount. What is the selling price of the jacket after the discount?',
        },
        promptMath: 'RM 160 - (15% × RM 160)',
        options: [
          { bm: 'RM 128', en: 'RM 128' },
          { bm: 'RM 136', en: 'RM 136' },
          { bm: 'RM 144', en: 'RM 144' },
          { bm: 'RM 145', en: 'RM 145' },
        ],
        correctIndex: 1,
        markingScheme: [
          {
            step: {
              bm: 'Kira nilai diskaun: 15% × RM 160 = RM 24.',
              en: 'Calculate the discount amount: 15% × RM 160 = RM 24.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Tolak diskaun daripada harga asal: RM 160 - RM 24 = RM 136.',
              en: 'Subtract discount from original price: RM 160 - RM 24 = RM 136.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Diskaun = 15/100 × RM 160 = RM 24. Harga jual selepas diskaun = RM 160 - RM 24 = RM 136.',
          en: 'Discount = 15/100 × RM 160 = RM 24. Selling price after discount = RM 160 - RM 24 = RM 136.',
        },
      },
      {
        id: 'uasa-y5-q6',
        section: 'A',
        questionNumber: 6,
        strandId: 'time',
        marks: 2,
        tpLevel: 3,
        prompt: {
          bm: 'Hitung 3 dekad 4 tahun + 1 dekad 8 tahun.',
          en: 'Calculate 3 decades 4 years + 1 decade 8 years.',
        },
        options: [
          { bm: '4 dekad 2 tahun', en: '4 decades 2 years' },
          { bm: '5 dekad 2 tahun', en: '5 decades 2 years' },
          { bm: '5 dekad 12 tahun', en: '5 decades 12 years' },
          { bm: '6 dekad 2 tahun', en: '6 decades 2 years' },
        ],
        correctIndex: 1,
        markingScheme: [
          {
            step: {
              bm: 'Tambah tahun (4 + 8 = 12 tahun = 1 dekad 2 tahun) dan dekad (3 + 1 = 4 dekad).',
              en: 'Add years (4 + 8 = 12 years = 1 decade 2 years) and decades (3 + 1 = 4 decades).',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Kumpul semula menjadi 5 dekad 2 tahun.',
              en: 'Regroup to obtain 5 decades 2 years.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: '4 tahun + 8 tahun = 12 tahun. Oleh sebab 1 dekad = 10 tahun, 12 tahun = 1 dekad 2 tahun. Jumlah = (3 + 1 + 1) dekad 2 tahun = 5 dekad 2 tahun.',
          en: '4 years + 8 years = 12 years. Since 1 decade = 10 years, 12 years = 1 decade 2 years. Total = (3 + 1 + 1) decades 2 years = 5 decades 2 years.',
        },
      },
      {
        id: 'uasa-y5-q7',
        section: 'A',
        questionNumber: 7,
        strandId: 'geometry',
        marks: 2,
        tpLevel: 3,
        prompt: {
          bm: 'Berapakah hasil tambah semua sudut pedalaman bagi sebuah pentagon sekata (5 sisi)?',
          en: 'What is the sum of all interior angles of a regular pentagon (5 sides)?',
        },
        promptMath: 'S = (5 - 2) × 180°',
        options: [
          { bm: '360°', en: '360°' },
          { bm: '540°', en: '540°' },
          { bm: '720°', en: '720°' },
          { bm: '900°', en: '900°' },
        ],
        correctIndex: 1,
        markingScheme: [
          {
            step: {
              bm: 'Ganti n = 5 ke dalam rumus (n - 2) × 180° untuk mendapat 3 × 180°.',
              en: 'Substitute n = 5 into (n - 2) × 180° to get 3 × 180°.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Hitung hasil darab: 540°.',
              en: 'Compute the product: 540°.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Pentagon mempunyai 5 sisi (n = 5). Hasil tambah sudut pedalaman = (5 - 2) × 180° = 3 × 180° = 540°.',
          en: 'A pentagon has 5 sides (n = 5). Sum of interior angles = (5 - 2) × 180° = 3 × 180° = 540°.',
        },
      },
      {
        id: 'uasa-y5-q8',
        section: 'A',
        questionNumber: 8,
        strandId: 'coordinates',
        marks: 2,
        tpLevel: 3,
        prompt: {
          bm: 'Cari jarak mengufuk dan jarak mencancang dari titik A(2, 3) ke titik B(7, 9).',
          en: 'Find the horizontal distance and vertical distance from point A(2, 3) to point B(7, 9).',
        },
        promptMath: 'A(2, 3) → B(7, 9)',
        options: [
          { bm: 'Mengufuk 5 unit, mencancang 6 unit', en: 'Horizontal 5 units, vertical 6 units' },
          { bm: 'Mengufuk 6 unit, mencancang 5 unit', en: 'Horizontal 6 units, vertical 5 units' },
          { bm: 'Mengufuk 4 unit, mencancang 6 unit', en: 'Horizontal 4 units, vertical 6 units' },
          { bm: 'Mengufuk 5 unit, mencancang 7 unit', en: 'Horizontal 5 units, vertical 7 units' },
        ],
        correctIndex: 0,
        markingScheme: [
          {
            step: {
              bm: 'Kira jarak mengufuk: 7 - 2 = 5 unit.',
              en: 'Find horizontal distance: 7 - 2 = 5 units.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Kira jarak mencancang: 9 - 3 = 6 unit.',
              en: 'Find vertical distance: 9 - 3 = 6 units.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Jarak mengufuk ialah beza nilai x: 7 - 2 = 5 unit. Jarak mencancang ialah beza nilai y: 9 - 3 = 6 unit.',
          en: 'Horizontal distance is the difference in x-values: 7 - 2 = 5 units. Vertical distance is the difference in y-values: 9 - 3 = 6 units.',
        },
      },
      {
        id: 'uasa-y5-q9',
        section: 'B',
        questionNumber: 9,
        strandId: 'money',
        marks: 4,
        tpLevel: 5,
        prompt: {
          bm: 'Encik Farid menyimpan RM 4 000 di dalam bank dengan kadar faedah mudah 3.5% setahun selama 2 tahun. Berapakah jumlah wangnya pada akhir tahun kedua?',
          en: 'Encik Farid deposits RM 4 000 in a bank at a simple interest rate of 3.5% per annum for 2 years. What is the total amount of his money at the end of the second year?',
        },
        promptMath: 'RM 4 000 + (RM 4 000 × 3.5% × 2)',
        options: [
          { bm: 'RM 4 140', en: 'RM 4 140' },
          { bm: 'RM 4 240', en: 'RM 4 240' },
          { bm: 'RM 4 280', en: 'RM 4 280' },
          { bm: 'RM 4 560', en: 'RM 4 560' },
        ],
        correctIndex: 2,
        markingScheme: [
          {
            step: {
              bm: 'Kira faedah untuk 1 tahun: 3.5% × RM 4 000 = RM 140.',
              en: 'Calculate 1-year interest: 3.5% × RM 4 000 = RM 140.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Kira jumlah faedah untuk 2 tahun: RM 140 × 2 = RM 280.',
              en: 'Calculate 2-year interest: RM 140 × 2 = RM 280.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Tambah faedah kepada simpanan prinsipal: RM 4 000 + RM 280.',
              en: 'Add interest to principal deposit: RM 4 000 + RM 280.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Nyatakan jumlah akhir: RM 4 280.',
              en: 'State final amount: RM 4 280.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Faedah setahun = 3.5/100 × RM 4 000 = RM 140. Untuk 2 tahun, faedah = 2 × RM 140 = RM 280. Jumlah wang = RM 4 000 + RM 280 = RM 4 280.',
          en: 'Interest for 1 year = 3.5/100 × RM 4 000 = RM 140. For 2 years, interest = 2 × RM 140 = RM 280. Total amount = RM 4 000 + RM 280 = RM 4 280.',
        },
      },
      {
        id: 'uasa-y5-q10',
        section: 'B',
        questionNumber: 10,
        strandId: 'geometry',
        marks: 4,
        tpLevel: 5,
        prompt: {
          bm: 'Suatu bentuk gabungan terdiri daripada sebuah segi tiga bertapak 12 cm dan tinggi 9 cm yang dicantum dengan sebuah segi empat tepat berukuran 12 cm panjang dan 6 cm lebar. Hitung jumlah luas bentuk gabungan itu.',
          en: 'A composite shape consists of a triangle with base 12 cm and height 9 cm joined to a rectangle measuring 12 cm long and 6 cm wide. Calculate the total area of the composite shape.',
        },
        promptMath: '(frac(1,2) × 12 × 9) + (12 × 6) = ? cm^2',
        options: [
          { bm: '108 cm^2', en: '108 cm^2' },
          { bm: '120 cm^2', en: '120 cm^2' },
          { bm: '126 cm^2', en: '126 cm^2' },
          { bm: '180 cm^2', en: '180 cm^2' },
        ],
        optionMaths: ['108 cm^2', '120 cm^2', '126 cm^2', '180 cm^2'],
        correctIndex: 2,
        markingScheme: [
          {
            step: {
              bm: 'Kira luas segi tiga: frac(1,2) × 12 × 9 = 54 cm^2.',
              en: 'Find area of triangle: frac(1,2) × 12 × 9 = 54 cm^2.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Kira luas segi empat tepat: 12 × 6 = 72 cm^2.',
              en: 'Find area of rectangle: 12 × 6 = 72 cm^2.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Tambah kedua-dua luas: 54 + 72.',
              en: 'Add both areas: 54 + 72.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Nyatakan jumlah luas: 126 cm^2.',
              en: 'State total area: 126 cm^2.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Luas segi tiga = 1/2 × 12 × 9 = 54 cm persegi. Luas segi empat tepat = 12 × 6 = 72 cm persegi. Jumlah luas = 54 + 72 = 126 cm persegi.',
          en: 'Area of triangle = 1/2 × 12 × 9 = 54 square cm. Area of rectangle = 12 × 6 = 72 square cm. Total area = 54 + 72 = 126 square cm.',
        },
      },
      {
        id: 'uasa-y5-q11',
        section: 'B',
        questionNumber: 11,
        strandId: 'measurement',
        marks: 3,
        tpLevel: 5,
        prompt: {
          bm: 'Jumlah jisim bagi beberapa guni beras ialah 18 kg. Sebanyak 11 kg 400 g telah dijual dan bakinya dibungkus sama rata ke dalam 6 beg kecil. Berapakah jisim setiap beg kecil itu dalam gram?',
          en: 'The total mass of several sacks of rice is 18 kg. 11 kg 400 g is sold and the remainder is packed equally into 6 small bags. What is the mass of each small bag in grams?',
        },
        promptMath: '(18 kg - 11 kg 400 g) ÷ 6 = ? g',
        options: [
          { bm: '950 g', en: '950 g' },
          { bm: '1 050 g', en: '1 050 g' },
          { bm: '1 100 g', en: '1 100 g' },
          { bm: '1 200 g', en: '1 200 g' },
        ],
        correctIndex: 2,
        markingScheme: [
          {
            step: {
              bm: 'Tukar unit kepada gram dan cari baki: 18 000 g - 11 400 g = 6 600 g.',
              en: 'Convert to grams and find remainder: 18 000 g - 11 400 g = 6 600 g.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Bahagi baki kepada 6 beg sama: 6 600 g ÷ 6.',
              en: 'Divide remainder into 6 equal bags: 6 600 g ÷ 6.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Dapatkan jisim setiap beg: 1 100 g.',
              en: 'Obtain mass per bag: 1 100 g.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: '18 kg = 18 000 g dan 11 kg 400 g = 11 400 g. Baki = 18 000 - 11 400 = 6 600 g. Jisim setiap beg = 6 600 ÷ 6 = 1 100 g.',
          en: '18 kg = 18 000 g and 11 kg 400 g = 11 400 g. Remainder = 18 000 - 11 400 = 6 600 g. Mass per bag = 6 600 ÷ 6 = 1 100 g.',
        },
      },
      {
        id: 'uasa-y5-q12',
        section: 'B',
        questionNumber: 12,
        strandId: 'data',
        marks: 4,
        tpLevel: 5,
        prompt: {
          bm: 'Jisim bagi 5 orang murid ialah 38 kg, 42 kg, 38 kg, 46 kg, dan 41 kg. Cari min dan julat bagi set data tersebut.',
          en: 'The masses of 5 pupils are 38 kg, 42 kg, 38 kg, 46 kg, and 41 kg. Find the mean and the range of the data set.',
        },
        promptMath: '{38, 42, 38, 46, 41}',
        options: [
          { bm: 'Min 40 kg, Julat 8 kg', en: 'Mean 40 kg, Range 8 kg' },
          { bm: 'Min 41 kg, Julat 8 kg', en: 'Mean 41 kg, Range 8 kg' },
          { bm: 'Min 41 kg, Julat 9 kg', en: 'Mean 41 kg, Range 9 kg' },
          { bm: 'Min 42 kg, Julat 8 kg', en: 'Mean 42 kg, Range 8 kg' },
        ],
        correctIndex: 1,
        markingScheme: [
          {
            step: {
              bm: 'Jumlahkan kesemua 5 jisim: 38 + 42 + 38 + 46 + 41 = 205 kg.',
              en: 'Sum all 5 masses: 38 + 42 + 38 + 46 + 41 = 205 kg.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Kira min: 205 ÷ 5 = 41 kg.',
              en: 'Calculate mean: 205 ÷ 5 = 41 kg.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Kenal pasti nilai maksimum (46 kg) dan minimum (38 kg).',
              en: 'Identify maximum (46 kg) and minimum (38 kg) values.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Kira julat: 46 - 38 = 8 kg.',
              en: 'Calculate range: 46 - 38 = 8 kg.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Jumlah = 38 + 42 + 38 + 46 + 41 = 205 kg. Min = 205 ÷ 5 = 41 kg. Julat = nilai terbesar - nilai terkecil = 46 - 38 = 8 kg.',
          en: 'Sum = 38 + 42 + 38 + 46 + 41 = 205 kg. Mean = 205 ÷ 5 = 41 kg. Range = maximum - minimum = 46 - 38 = 8 kg.',
        },
      },
    ],
  },

  // =========================================================================
  // YEAR 6 — UASA SET (75 min, 12 questions: 8 Sec A + 4 Sec B, 31 marks)
  // =========================================================================
  {
    id: 'uasa-y6',
    year: 6,
    title: {
      bm: 'Set Pentaksiran UASA Tahun 6',
      en: 'Year 6 UASA Assessment Set',
    },
    subtitle: {
      bm: 'Bahagian A (8 Soalan Teras) & Bahagian B (4 Soalan KBAT)',
      en: 'Section A (8 Core Items) & Section B (4 HOTS Items)',
    },
    durationMinutes: 75,
    totalMarks: 31,
    questions: [
      {
        id: 'uasa-y6-q1',
        section: 'A',
        questionNumber: 1,
        strandId: 'numbers',
        marks: 1,
        tpLevel: 2,
        prompt: {
          bm: 'Tukarkan 4.35 juta kepada nombor bulat.',
          en: 'Convert 4.35 million into a whole number.',
        },
        promptMath: '4.35 × 1 000 000 = ?',
        options: [
          { bm: '435 000', en: '435 000' },
          { bm: '4 035 000', en: '4 035 000' },
          { bm: '4 350 000', en: '4 350 000' },
          { bm: '43 500 000', en: '43 500 000' },
        ],
        correctIndex: 2,
        markingScheme: [
          {
            step: {
              bm: 'Darab 4.35 dengan 1 000 000 dengan menggerakkan titik perpuluhan 6 tempat ke kanan: 4 350 000.',
              en: 'Multiply 4.35 by 1 000 000 by shifting the decimal point 6 places right: 4 350 000.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: '1 juta = 1 000 000. Gerakkan titik perpuluhan pada 4.35 sebanyak 6 tempat ke kanan untuk mendapat 4 350 000.',
          en: '1 million = 1 000 000. Shift the decimal point in 4.35 six places to the right to obtain 4 350 000.',
        },
      },
      {
        id: 'uasa-y6-q2',
        section: 'A',
        questionNumber: 2,
        strandId: 'numbers',
        marks: 2,
        tpLevel: 3,
        prompt: {
          bm: 'Senaraikan semua nombor gubahan yang terletak di antara 10 dan 16.',
          en: 'List all composite numbers located between 10 and 16.',
        },
        options: [
          { bm: '11, 13, 15', en: '11, 13, 15' },
          { bm: '12, 14, 15', en: '12, 14, 15' },
          { bm: '12, 13, 14', en: '12, 13, 14' },
          { bm: '11, 12, 14, 15', en: '11, 12, 14, 15' },
        ],
        correctIndex: 1,
        markingScheme: [
          {
            step: {
              bm: 'Senaraikan nombor antara 10 dan 16 (11, 12, 13, 14, 15) dan singkirkan nombor perdana 11 serta 13.',
              en: 'List numbers between 10 and 16 (11, 12, 13, 14, 15) and exclude primes 11 and 13.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Nyatakan nombor gubahan: 12, 14, 15.',
              en: 'State the composite numbers: 12, 14, 15.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Di antara 10 dan 16 ialah 11, 12, 13, 14, 15. Nombor 11 dan 13 ialah nombor perdana, manakala 12, 14, dan 15 mempunyai lebih daripada dua faktor (nombor gubahan).',
          en: 'Between 10 and 16 are 11, 12, 13, 14, 15. While 11 and 13 are prime numbers, 12, 14, and 15 have more than two factors (composite numbers).',
        },
      },
      {
        id: 'uasa-y6-q3',
        section: 'A',
        questionNumber: 3,
        strandId: 'fractions',
        marks: 2,
        tpLevel: 3,
        prompt: {
          bm: 'Hitung pembahagian pecahan berikut dalam bentuk nombor bercampur.',
          en: 'Calculate the following fraction division as a mixed number.',
        },
        promptMath: 'frac(3,4) ÷ frac(2,5) = ?',
        options: [
          { bm: '3 per 10', en: '3 over 10' },
          { bm: '6 per 20', en: '6 over 20' },
          { bm: '1 7 per 8', en: '1 and 7 over 8' },
          { bm: '1 5 per 8', en: '1 and 5 over 8' },
        ],
        optionMaths: ['frac(3,10)', 'frac(6,20)', 'mixed(1,7,8)', 'mixed(1,5,8)'],
        correctIndex: 2,
        markingScheme: [
          {
            step: {
              bm: 'Songsangkan pecahan kedua dan darab: (3 per 4) × (5 per 2) = 15 per 8.',
              en: 'Invert the second fraction and multiply: (3 over 4) × (5 over 2) = 15 over 8.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Tukar kepada nombor bercampur: 1 7 per 8.',
              en: 'Convert to mixed number: 1 and 7 over 8.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: '3/4 ÷ 2/5 = 3/4 × 5/2 = 15/8. Apabila 15 dibahagi dengan 8, dapat 1 berbaki 7, iaitu 1 7/8.',
          en: '3/4 ÷ 2/5 = 3/4 × 5/2 = 15/8. Dividing 15 by 8 gives 1 with remainder 7, which is 1 7/8.',
        },
      },
      {
        id: 'uasa-y6-q4',
        section: 'A',
        questionNumber: 4,
        strandId: 'fractions',
        marks: 2,
        tpLevel: 4,
        prompt: {
          bm: 'Harga sebuah buku rujukan meningkat daripada RM 20 kepada RM 25. Berapakah peratus peningkatan harga buku itu?',
          en: 'The price of a reference book increases from RM 20 to RM 25. What is the percentage increase in the price of the book?',
        },
        promptMath: 'frac(25 - 20,20) × 100% = ?',
        options: [
          { bm: '20%', en: '20%' },
          { bm: '25%', en: '25%' },
          { bm: '30%', en: '30%' },
          { bm: '80%', en: '80%' },
        ],
        correctIndex: 1,
        markingScheme: [
          {
            step: {
              bm: 'Cari kenaikan harga: RM 25 - RM 20 = RM 5.',
              en: 'Find the price increase: RM 25 - RM 20 = RM 5.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Bahagi dengan harga asal RM 20 dan darab 100%: (5 ÷ 20) × 100% = 25%.',
              en: 'Divide by original price RM 20 and multiply by 100%: (5 ÷ 20) × 100% = 25%.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Peningkatan = RM 25 - RM 20 = RM 5. Peratus peningkatan = (5 / 20) × 100% = 25%.',
          en: 'Increase = RM 25 - RM 20 = RM 5. Percentage increase = (5 / 20) × 100% = 25%.',
        },
      },
      {
        id: 'uasa-y6-q5',
        section: 'A',
        questionNumber: 5,
        strandId: 'money',
        marks: 2,
        tpLevel: 4,
        prompt: {
          bm: 'Seorang penjual membeli sebuah komputer riba pada harga RM 2 400 dan menjualnya pada harga RM 2 760. Hitung peratus keuntungan yang diperoleh.',
          en: 'A seller buys a laptop for RM 2 400 and sells it for RM 2 760. Calculate the percentage profit earned.',
        },
        promptMath: 'frac(2 760 - 2 400,2 400) × 100%',
        options: [
          { bm: '12%', en: '12%' },
          { bm: '15%', en: '15%' },
          { bm: '18%', en: '18%' },
          { bm: '20%', en: '20%' },
        ],
        correctIndex: 1,
        markingScheme: [
          {
            step: {
              bm: 'Kira untung: RM 2 760 - RM 2 400 = RM 360.',
              en: 'Find profit: RM 2 760 - RM 2 400 = RM 360.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Kira peratus untung: (360 ÷ 2 400) × 100% = 15%.',
              en: 'Calculate percentage profit: (360 ÷ 2 400) × 100% = 15%.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Untung = RM 2 760 - RM 2 400 = RM 360. Peratus untung = (360 / 2 400) × 100% = 360 ÷ 24 = 15%.',
          en: 'Profit = RM 2 760 - RM 2 400 = RM 360. Percentage profit = (360 / 2 400) × 100% = 360 ÷ 24 = 15%.',
        },
      },
      {
        id: 'uasa-y6-q6',
        section: 'A',
        questionNumber: 6,
        strandId: 'time',
        marks: 2,
        tpLevel: 4,
        prompt: {
          bm: 'Waktu di Kuala Lumpur (UTC+8) adalah 7 jam lebih awal di hadapan Paris (UTC+1). Jika sebuah penerbangan berlepas dari Paris pada pukul 10:30 a.m. hari Selasa, pukul berapakah waktu tempatan di Kuala Lumpur ketika itu?',
          en: 'Kuala Lumpur (UTC+8) is 7 hours ahead of Paris (UTC+1). If a flight departs Paris at 10:30 a.m. on Tuesday, what is the local time in Kuala Lumpur at that moment?',
        },
        promptMath: '10:30 a.m. + 7 = ?',
        options: [
          { bm: '3:30 a.m. Selasa', en: '3:30 a.m. Tuesday' },
          { bm: '4:30 p.m. Selasa', en: '4:30 p.m. Tuesday' },
          { bm: '5:30 p.m. Selasa', en: '5:30 p.m. Tuesday' },
          { bm: '6:30 p.m. Selasa', en: '6:30 p.m. Tuesday' },
        ],
        correctIndex: 2,
        markingScheme: [
          {
            step: {
              bm: 'Tambah 7 jam kepada 10:30 dalam sistem 24 jam: 10:30 + 7:00 = 17:30.',
              en: 'Add 7 hours to 10:30 in 24-hour time: 10:30 + 7:00 = 17:30.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Tukar kepada sistem 12 jam pada hari yang sama: 5:30 p.m. Selasa.',
              en: 'Convert to 12-hour time on the same day: 5:30 p.m. Tuesday.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Kuala Lumpur di sebelah timur Paris, jadi tambah 7 jam: 10:30 + 7 jam = Jam 1730 = 5:30 p.m. pada hari Selasa.',
          en: 'Kuala Lumpur is east of Paris, so add 7 hours: 10:30 + 7 hours = 1730 hours = 5:30 p.m. on Tuesday.',
        },
      },
      {
        id: 'uasa-y6-q7',
        section: 'A',
        questionNumber: 7,
        strandId: 'geometry',
        marks: 2,
        tpLevel: 3,
        prompt: {
          bm: 'Sebuah bulatan mempunyai diameter 14 cm. Hitung lilitan bulatan tersebut dengan menggunakan π = 22 per 7.',
          en: 'A circle has a diameter of 14 cm. Calculate the circumference of the circle using π = 22 over 7.',
        },
        promptMath: 'C = frac(22,7) × 14 cm',
        options: [
          { bm: '22 cm', en: '22 cm' },
          { bm: '44 cm', en: '44 cm' },
          { bm: '88 cm', en: '88 cm' },
          { bm: '154 cm', en: '154 cm' },
        ],
        correctIndex: 1,
        markingScheme: [
          {
            step: {
              bm: 'Gunakan rumus lilitan C = π × d = (22 per 7) × 14.',
              en: 'Use circumference formula C = π × d = (22 over 7) × 14.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Mansuhkan 14 ÷ 7 = 2, kemudian 22 × 2 = 44 cm.',
              en: 'Cancel 14 ÷ 7 = 2, then 22 × 2 = 44 cm.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Lilitan bulatan C = πd = 22/7 × 14 = 22 × 2 = 44 cm.',
          en: 'Circle circumference C = πd = 22/7 × 14 = 22 × 2 = 44 cm.',
        },
      },
      {
        id: 'uasa-y6-q8',
        section: 'A',
        questionNumber: 8,
        strandId: 'coordinates',
        marks: 2,
        tpLevel: 4,
        prompt: {
          bm: 'Nisbah bilangan guli merah kepada bilangan guli biru ialah 3 : 5. Jika terdapat 40 biji guli biru, berapakah bilangan guli merah?',
          en: 'The ratio of the number of red marbles to blue marbles is 3 : 5. If there are 40 blue marbles, how many red marbles are there?',
        },
        promptMath: '3 : 5 = ? : 40',
        options: [
          { bm: '15', en: '15' },
          { bm: '24', en: '24' },
          { bm: '30', en: '30' },
          { bm: '64', en: '64' },
        ],
        correctIndex: 1,
        markingScheme: [
          {
            step: {
              bm: 'Cari nilai 1 bahagian nisbah: 40 ÷ 5 = 8 biji.',
              en: 'Find the value of 1 ratio part: 40 ÷ 5 = 8 marbles.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Darab dengan 3 bahagian bagi guli merah: 3 × 8 = 24 biji.',
              en: 'Multiply by 3 parts for red marbles: 3 × 8 = 24 marbles.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: '5 bahagian mewakili 40 biji guli biru, jadi 1 bahagian = 40 ÷ 5 = 8 biji. Guli merah = 3 × 8 = 24 biji.',
          en: '5 parts represent 40 blue marbles, so 1 part = 40 ÷ 5 = 8 marbles. Red marbles = 3 × 8 = 24 marbles.',
        },
      },
      {
        id: 'uasa-y6-q9',
        section: 'B',
        questionNumber: 9,
        strandId: 'geometry',
        marks: 4,
        tpLevel: 6,
        prompt: {
          bm: 'Sebuah bulatan berjejari 7 cm dipotong keluar daripada sekeping papan segi empat sama bersisi 16 cm. Dengan menggunakan π = 22 per 7, hitung luas baki papan tersebut.',
          en: 'A circle of radius 7 cm is cut out from a square board of side 16 cm. Using π = 22 over 7, calculate the area of the remaining board.',
        },
        promptMath: '16^2 - (frac(22,7) × 7^2) = ? cm^2',
        options: [
          { bm: '92 cm^2', en: '92 cm^2' },
          { bm: '102 cm^2', en: '102 cm^2' },
          { bm: '112 cm^2', en: '112 cm^2' },
          { bm: '154 cm^2', en: '154 cm^2' },
        ],
        optionMaths: ['92 cm^2', '102 cm^2', '112 cm^2', '154 cm^2'],
        correctIndex: 1,
        markingScheme: [
          {
            step: {
              bm: 'Kira luas papan segi empat sama: 16 × 16 = 256 cm^2.',
              en: 'Calculate area of square board: 16 × 16 = 256 cm^2.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Kira luas bulatan: (22 per 7) × 7 × 7 = 154 cm^2.',
              en: 'Calculate area of circle: (22 over 7) × 7 × 7 = 154 cm^2.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Tolak luas bulatan daripada luas segi empat sama: 256 - 154.',
              en: 'Subtract circle area from square area: 256 - 154.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Nyatakan luas baki: 102 cm^2.',
              en: 'State remaining area: 102 cm^2.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Luas segi empat sama = 16 × 16 = 256 cm persegi. Luas bulatan = 22/7 × 7 × 7 = 154 cm persegi. Luas baki = 256 - 154 = 102 cm persegi.',
          en: 'Area of square = 16 × 16 = 256 square cm. Area of circle = 22/7 × 7 × 7 = 154 square cm. Remaining area = 256 - 154 = 102 square cm.',
        },
      },
      {
        id: 'uasa-y6-q10',
        section: 'B',
        questionNumber: 10,
        strandId: 'geometry',
        marks: 4,
        tpLevel: 5,
        prompt: {
          bm: 'Sebuah tangki kuboid berukuran 50 cm panjang, 30 cm lebar, dan 40 cm tinggi diisi air sehingga 3 per 4 penuh. Berapakah isi padu air di dalam tangki itu dalam unit liter?',
          en: 'A cuboid tank measures 50 cm long, 30 cm wide, and 40 cm high. It is 3 over 4 filled with water. What is the volume of water in the tank in litres?',
        },
        promptMath: 'frac(3,4) × (50 × 30 × 40) cm^3 = ? l',
        options: [
          { bm: '35 l', en: '35 l' },
          { bm: '40 l', en: '40 l' },
          { bm: '45 l', en: '45 l' },
          { bm: '60 l', en: '60 l' },
        ],
        correctIndex: 2,
        markingScheme: [
          {
            step: {
              bm: 'Kira isi padu penuh tangki: 50 × 30 × 40 = 60 000 cm^3.',
              en: 'Calculate full tank volume: 50 × 30 × 40 = 60 000 cm^3.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Tukar 60 000 cm^3 (60 000 ml) kepada liter: 60 000 ÷ 1 000 = 60 l.',
              en: 'Convert 60 000 cm^3 (60 000 ml) to litres: 60 000 ÷ 1 000 = 60 l.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Kira 3 per 4 daripada 60 l: (60 ÷ 4) × 3.',
              en: 'Find 3 over 4 of 60 l: (60 ÷ 4) × 3.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Dapatkan isi padu air: 45 l.',
              en: 'Obtain water volume: 45 l.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Isi padu penuh = 50 × 30 × 40 = 60 000 cm padu = 60 000 ml = 60 l. Isi padu air = 3/4 × 60 l = 45 l.',
          en: 'Full volume = 50 × 30 × 40 = 60 000 cubic cm = 60 000 ml = 60 l. Water volume = 3/4 × 60 l = 45 l.',
        },
      },
      {
        id: 'uasa-y6-q11',
        section: 'B',
        questionNumber: 11,
        strandId: 'money',
        marks: 4,
        tpLevel: 6,
        prompt: {
          bm: 'Puan Aminah mempunyai aset bernilai RM 85 000 dan liabiliti sebanyak RM 27 500. Dia melaburkan RM 20 000 daripada nilai bersihnya ke dalam satu dana yang memberi dividen 5% setahun. Berapakah baki nilai bersih di luar dana itu dan berapakah dividen yang diterima dalam setahun?',
          en: 'Puan Aminah has assets worth RM 85 000 and liabilities of RM 27 500. She invests RM 20 000 from her net worth into a fund paying a 5% annual dividend. What is her remaining net worth outside the fund, and how much dividend does she earn in 1 year?',
        },
        promptMath: '(RM 85 000 - RM 27 500) - RM 20 000 ; 5% × RM 20 000',
        options: [
          { bm: 'RM 37 500 ; RM 1 000', en: 'RM 37 500 ; RM 1 000' },
          { bm: 'RM 37 500 ; RM 2 000', en: 'RM 37 500 ; RM 2 000' },
          { bm: 'RM 47 500 ; RM 1 000', en: 'RM 47 500 ; RM 1 000' },
          { bm: 'RM 57 500 ; RM 1 000', en: 'RM 57 500 ; RM 1 000' },
        ],
        correctIndex: 0,
        markingScheme: [
          {
            step: {
              bm: 'Kira nilai bersih asal (Aset - Liabiliti): RM 85 000 - RM 27 500 = RM 57 500.',
              en: 'Calculate initial net worth (Assets - Liabilities): RM 85 000 - RM 27 500 = RM 57 500.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Tolak jumlah pelaburan untuk baki di luar dana: RM 57 500 - RM 20 000 = RM 37 500.',
              en: 'Subtract invested amount for remaining balance: RM 57 500 - RM 20 000 = RM 37 500.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Kira dividen tahunan: 5% × RM 20 000 = RM 1 000.',
              en: 'Calculate annual dividend: 5% × RM 20 000 = RM 1 000.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Nyatakan kedua-dua nilai dengan tepat: RM 37 500 dan RM 1 000.',
              en: 'State both values accurately: RM 37 500 and RM 1 000.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Nilai bersih = RM 85 000 - RM 27 500 = RM 57 500. Baki di luar dana = RM 57 500 - RM 20 000 = RM 37 500. Dividen 1 tahun = 5/100 × RM 20 000 = RM 1 000.',
          en: 'Net worth = RM 85 000 - RM 27 500 = RM 57 500. Outside fund = RM 57 500 - RM 20 000 = RM 37 500. Annual dividend = 5/100 × RM 20 000 = RM 1 000.',
        },
      },
      {
        id: 'uasa-y6-q12',
        section: 'B',
        questionNumber: 12,
        strandId: 'data',
        marks: 4,
        tpLevel: 6,
        prompt: {
          bm: 'Kajian terhadap 120 orang murid ditunjukkan dalam carta pai: Sains = 90°, Matematik = 150°, Bahasa Inggeris = 60°, dan selebihnya memilih Sejarah. Berapakah bilangan murid yang memilih Sejarah dan apakah pecahan kebarangkalian seorang murid yang dipilih secara rawak memilih Matematik?',
          en: 'A survey of 120 pupils is shown in a pie chart: Science = 90°, Mathematics = 150°, English = 60°, and the rest chose History. How many pupils chose History, and what is the probability fraction that a randomly selected pupil chose Mathematics?',
        },
        promptMath: '360° - (90° + 150° + 60°) ; frac(150°,360°)',
        options: [
          { bm: '20 murid ; 5 per 12', en: '20 pupils ; 5 over 12' },
          { bm: '20 murid ; 1 per 3', en: '20 pupils ; 1 over 3' },
          { bm: '25 murid ; 5 per 12', en: '25 pupils ; 5 over 12' },
          { bm: '30 murid ; 1 per 4', en: '30 pupils ; 1 over 4' },
        ],
        optionMaths: [
          '20 ; frac(5,12)',
          '20 ; frac(1,3)',
          '25 ; frac(5,12)',
          '30 ; frac(1,4)',
        ],
        correctIndex: 0,
        markingScheme: [
          {
            step: {
              bm: 'Cari sudut sektor Sejarah: 360° - (90° + 150° + 60°) = 60°.',
              en: 'Find History sector angle: 360° - (90° + 150° + 60°) = 60°.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Kira bilangan murid Sejarah: (60° ÷ 360°) × 120 = 20 orang murid.',
              en: 'Calculate History pupils: (60° ÷ 360°) × 120 = 20 pupils.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Tulis pecahan Matematik daripada keseluruhan: 150° per 360°.',
              en: 'Write Mathematics fraction of total: 150° over 360°.',
            },
            marks: 1,
          },
          {
            step: {
              bm: 'Permudahkan dengan membahagi 30°: 5 per 12.',
              en: 'Simplify by dividing by 30°: 5 over 12.',
            },
            marks: 1,
          },
        ],
        explanation: {
          bm: 'Sudut Sejarah = 360° - 300° = 60°. Bilangan murid Sejarah = 60/360 × 120 = 1/6 × 120 = 20 orang murid. Kebarangkalian memilih Matematik = 150/360 = 5/12.',
          en: 'History angle = 360° - 300° = 60°. History pupils = 60/360 × 120 = 1/6 × 120 = 20 pupils. Probability of choosing Mathematics = 150/360 = 5/12.',
        },
      },
    ],
  },
];
