import type { ChapterData } from '../types/math';

export const YEAR4_CHAPTERS: ChapterData[] = [
  {
    id: 'y4-c1',
    year: 4,
    strandId: 'numbers',
    kssrArea: 'numbers-ops',
    labId: 'place-value',
    dskpCode: '1.1 – 1.9',
    title: {
      bm: 'Nombor Bulat Hingga 100 000 & Operasi',
      en: 'Whole Numbers Up to 100 000 & Operations',
    },
    subtitle: {
      bm: 'Nombor genap dan ganjil, pembundaran hingga puluh ribu, serta operasi bergabung.',
      en: 'Even and odd numbers, rounding up to ten thousands, and combined operations.',
    },
    learningObjectives: [
      {
        bm: 'Membaca, menulis, dan mencerakinkan nombor bulat hingga 100 000.',
        en: 'Read, write, and partition whole numbers up to 100 000.',
      },
      {
        bm: 'Mencirikan dan mengelaskan nombor genap dan nombor ganjil.',
        en: 'Characterize and classify even and odd numbers.',
      },
      {
        bm: 'Membundarkan nombor bulat hingga puluh ribu terdekat.',
        en: 'Round whole numbers up to the nearest ten thousand.',
      },
      {
        bm: 'Menyelesaikan operasi asas dan operasi bergabung (tambah, tolak, darab, bahagi) dalam lingkungan 100 000.',
        en: 'Solve basic and combined operations (addition, subtraction, multiplication, division) within 100 000.',
      },
    ],
    estimatedMinutes: 35,
    notes: [
      {
        id: 'y4-c1-n1',
        heading: {
          bm: 'Nilai Tempat Hingga Puluh Ribu dan Nombor Genap/Ganjil',
          en: 'Place Value Up to Ten Thousands and Even/Odd Numbers',
        },
        body: {
          bm: 'Nombor 5-digit menambah nilai tempat puluh ribu di sebelah kiri tempat ribu. Nombor genap sentiasa berakhir dengan digit sa 0, 2, 4, 6, atau 8 dan boleh dibahagi tepat dengan 2, manakala nombor ganjil berakhir dengan 1, 3, 5, 7, atau 9.',
          en: '5-digit numbers add the ten thousands place to the left of thousands. Even numbers always end in 0, 2, 4, 6, or 8 and are divisible by 2, whereas odd numbers end in 1, 3, 5, 7, or 9.',
        },
        formula: '64 829 = 60 000 + 4 000 + 800 + 20 + 9',
        table: {
          headers: [
            { bm: 'Puluh Ribu', en: 'Ten Thousands' },
            { bm: 'Ribu', en: 'Thousands' },
            { bm: 'Ratus', en: 'Hundreds' },
            { bm: 'Puluh', en: 'Tens' },
            { bm: 'Sa', en: 'Ones' },
          ],
          rows: [
            ['6', '4', '8', '2', '9'],
            ['60 000', '4 000', '800', '20', '9'],
          ],
        },
      },
      {
        id: 'y4-c1-n2',
        heading: {
          bm: 'Penambahan & Penolakan Hingga 100 000',
          en: 'Addition & Subtraction Up to 100 000',
        },
        body: {
          bm: 'Susun nombor 5-digit mengikut lajur nilai tempat dari sa ke puluh ribu sebelum menambah atau menolak. Apabila mengira pembundaran kepada puluh ribu terdekat, semak digit di tempat ribu.',
          en: 'Align 5-digit numbers by place value from ones to ten thousands before adding or subtracting. When rounding to the nearest ten thousand, check the digit in the thousands place.',
        },
        formula: '46 875 + 28 549 = 75 424',
        lazim: {
          operator: '+',
          top: '46875',
          bottom: '28549',
          result: '75424',
          carry: '1111 ',
          caption: {
            bm: 'Tambah 5-digit dalam bentuk lazim dengan kumpul semula.',
            en: '5-digit vertical addition with regrouping.',
          },
        },
      },
      {
        id: 'y4-c1-n3',
        heading: {
          bm: 'Operasi Bergabung dan Tertib Operasi',
          en: 'Combined Operations and Order of Operations',
        },
        body: {
          bm: 'Dalam ayat matematik yang menggabungkan darab atau bahagi dengan tambah atau tolak, selesaikan operasi darab (×) atau bahagi (÷) terlebih dahulu sebelum tambah (+) atau tolak (-). Jika hanya ada tambah dan tolak, atau hanya darab dan bahagi, kira dari kiri ke kanan.',
          en: 'In expressions mixing multiplication or division with addition or subtraction, perform multiplication (×) or division (÷) first before addition (+) or subtraction (-). When only add/subtract or only multiply/divide appear, calculate from left to right.',
        },
        formula: '2 450 + 320 × 15 = 2 450 + 4 800 = 7 250',
        keyPoints: [
          {
            bm: 'Darab dan bahagi lebih tinggi keutamaannya berbanding tambah dan tolak.',
            en: 'Multiplication and division take priority over addition and subtraction.',
          },
          {
            bm: 'Jika terdapat tanda kurung ( ), selesaikan isi dalam kurungan dahulu.',
            en: 'If brackets ( ) are present, evaluate the expression inside them first.',
          },
        ],
      },
    ],
    workedExamples: [
      {
        id: 'y4-c1-ex1',
        title: {
          bm: 'Membundar kepada Puluh Ribu dan Ribu Terdekat',
          en: 'Rounding to Nearest Ten Thousand and Thousand',
        },
        problem: {
          bm: 'Bundarkan 64 829 kepada puluh ribu terdekat dan ribu terdekat.',
          en: 'Round 64 829 to the nearest ten thousand and nearest thousand.',
        },
        problemMath: '64 829',
        tpLevel: 3,
        steps: [
          {
            title: {
              bm: 'Puluh ribu terdekat',
              en: 'Nearest ten thousand',
            },
            math: '64 829 → 60 000',
            explanation: {
              bm: 'Digit puluh ribu ialah 6 dan digit ribu ialah 4 (< 5), maka dibundar menjadi 60 000.',
              en: 'The ten thousands digit is 6 and the thousands digit is 4 (< 5), so it rounds to 60 000.',
            },
          },
          {
            title: {
              bm: 'Ribu terdekat',
              en: 'Nearest thousand',
            },
            math: '64 829 → 65 000',
            explanation: {
              bm: 'Digit ribu ialah 4 dan digit ratus ialah 8 (≥ 5), maka tambah 1 pada 4 menjadi 65 000.',
              en: 'The thousands digit is 4 and the hundreds digit is 8 (≥ 5), so add 1 to 4 giving 65 000.',
            },
          },
        ],
        finalAnswer: {
          bm: 'Puluh ribu terdekat: 60 000; Ribu terdekat: 65 000.',
          en: 'Nearest ten thousand: 60 000; Nearest thousand: 65 000.',
        },
        finalMath: '60 000; 65 000',
      },
      {
        id: 'y4-c1-ex2',
        title: {
          bm: 'Operasi Bergabung Bahagi dan Tolak',
          en: 'Combined Division and Subtraction',
        },
        problem: {
          bm: 'Hitung 84 000 ÷ 12 - 1 850.',
          en: 'Calculate 84 000 ÷ 12 - 1 850.',
        },
        problemMath: '84 000 ÷ 12 - 1 850',
        tpLevel: 4,
        steps: [
          {
            title: {
              bm: 'Selesaikan bahagi dahulu',
              en: 'Perform division first',
            },
            math: '84 000 ÷ 12 = 7 000',
            explanation: {
              bm: '84 ÷ 12 = 7, maka 84 000 ÷ 12 = 7 000.',
              en: '84 ÷ 12 = 7, so 84 000 ÷ 12 = 7 000.',
            },
          },
          {
            title: {
              bm: 'Tolak 1 850',
              en: 'Subtract 1 850',
            },
            math: '7 000 - 1 850 = 5 150',
            explanation: {
              bm: 'Semakan: 5 150 + 1 850 = 7 000.',
              en: 'Check: 5 150 + 1 850 = 7 000.',
            },
          },
        ],
        finalAnswer: {
          bm: '5 150',
          en: '5 150',
        },
        finalMath: '5 150',
      },
      {
        id: 'y4-c1-ex3',
        title: {
          bm: 'Masalah Pengeluaran Kilang',
          en: 'Factory Production Problem',
        },
        problem: {
          bm: 'Sebuah kilang membungkus 1 250 buah kotak dengan 24 batang pen setiap kotak. Kemudian 18 450 batang pen dijual. Berapakah baki pen yang tinggal?',
          en: 'A factory packs 1 250 boxes of 24 pens each, then sells 18 450 pens. How many pens remain?',
        },
        problemMath: '1 250 × 24 - 18 450',
        tpLevel: 5,
        steps: [
          {
            title: {
              bm: 'Cari jumlah pen yang dibungkus',
              en: 'Find total pens packed',
            },
            math: '1 250 × 24 = 30 000',
            explanation: {
              bm: '1 250 × 20 = 25 000 dan 1 250 × 4 = 5 000; jumlah = 30 000 batang pen.',
              en: '1 250 × 20 = 25 000 and 1 250 × 4 = 5 000; total = 30 000 pens.',
            },
          },
          {
            title: {
              bm: 'Tolak pen yang telah dijual',
              en: 'Subtract pens sold',
            },
            math: '30 000 - 18 450 = 11 550',
            explanation: {
              bm: 'Baki pen yang tinggal di kilang ialah 11 550 batang.',
              en: 'The number of pens remaining in the factory is 11 550.',
            },
          },
        ],
        finalAnswer: {
          bm: '11 550 batang pen tinggal.',
          en: '11 550 pens remain.',
        },
        finalMath: '11 550',
      },
    ],
    tips: [
      {
        id: 'y4-c1-t1',
        kind: 'tip',
        title: {
          bm: 'Gariskan Operasi Darab atau Bahagi Dahulu',
          en: 'Underline Multiply or Divide First',
        },
        content: {
          bm: 'Dalam soalan operasi bergabung seperti 18 500 - 450 × 24, lukis kurungan bayangan di sekeliling 450 × 24 supaya anda tidak tertolak dari kiri secara tidak sengaja.',
          en: 'In mixed expressions like 18 500 - 450 × 24, draw mental brackets around 450 × 24 so you do not accidentally subtract from the left first.',
        },
        example: '18 500 - (450 × 24) = 7 700',
      },
      {
        id: 'y4-c1-t2',
        kind: 'mistake',
        title: {
          bm: 'Mengabaikan Tertib Operasi',
          en: 'Ignoring Order of Operations',
        },
        content: {
          bm: 'Mengira 2 450 + 320 × 15 sebagai 2 770 × 15 menghasilkan jawapan salah yang jauh lebih besar. Darab mesti dibuat sebelum tambah.',
          en: 'Computing 2 450 + 320 × 15 as 2 770 × 15 gives a vastly inflated wrong answer. Multiplication must be done before addition.',
        },
      },
      {
        id: 'y4-c1-t3',
        kind: 'kbat',
        title: {
          bm: 'Sifat Nombor Genap dan Ganjil',
          en: 'Parity Rules of Even and Odd Numbers',
        },
        content: {
          bm: 'Hasil tambah dua nombor ganjil sentiasa genap (contoh: 3 + 5 = 8), manakala hasil tambah satu nombor genap dan satu nombor ganjil sentiasa ganjil.',
          en: 'The sum of two odd numbers is always even (e.g. 3 + 5 = 8), while the sum of an even and an odd number is always odd.',
        },
      },
    ],
    flashcards: [
      {
        id: 'y4-c1-fc1',
        front: {
          bm: 'Bagaimanakah cara mengenal pasti nombor ganjil?',
          en: 'How do you identify an odd number?',
        },
        back: {
          bm: 'Digit pada nilai tempat sa ialah 1, 3, 5, 7, atau 9.',
          en: 'Its ones digit is 1, 3, 5, 7, or 9.',
        },
      },
      {
        id: 'y4-c1-fc2',
        front: {
          bm: 'Bundarkan 76 490 kepada puluh ribu terdekat.',
          en: 'Round 76 490 to the nearest ten thousand.',
        },
        frontMath: '76 490',
        back: {
          bm: '80 000 (digit ribu ialah 6 ≥ 5).',
          en: '80 000 (the thousands digit is 6 ≥ 5).',
        },
        backMath: '80 000',
      },
      {
        id: 'y4-c1-fc3',
        front: {
          bm: 'Hitung 3 456 × 18.',
          en: 'Calculate 3 456 × 18.',
        },
        frontMath: '3 456 × 18',
        back: {
          bm: '62 208',
          en: '62 208',
        },
        backMath: '62 208',
      },
      {
        id: 'y4-c1-fc4',
        front: {
          bm: 'Apakah jawapan bagi 75 600 ÷ 25?',
          en: 'What is 75 600 ÷ 25?',
        },
        frontMath: '75 600 ÷ 25',
        back: {
          bm: '3 024',
          en: '3 024',
        },
        backMath: '3 024',
      },
    ],
    quiz: [
      {
        id: 'y4-c1-q1',
        tpLevel: 2,
        prompt: {
          bm: 'Manakah antara berikut ialah nombor ganjil di antara 54 000 dengan 55 000?',
          en: 'Which of the following is an odd number between 54 000 and 55 000?',
        },
        options: [
          { bm: '54 780', en: '54 780' },
          { bm: '54 783', en: '54 783' },
          { bm: '53 785', en: '53 785' },
          { bm: '55 781', en: '55 781' },
        ],
        correctIndex: 1,
        explanation: {
          bm: '54 783 berada di antara 54 000 dengan 55 000 dan berakhir dengan digit ganjil 3.',
          en: '54 783 lies between 54 000 and 55 000 and ends with the odd digit 3.',
        },
      },
      {
        id: 'y4-c1-q2',
        tpLevel: 3,
        prompt: {
          bm: 'Bundarkan 76 490 kepada puluh ribu terdekat.',
          en: 'Round 76 490 to the nearest ten thousand.',
        },
        promptMath: '76 490',
        options: [
          { bm: '70 000', en: '70 000' },
          { bm: '76 000', en: '76 000' },
          { bm: '77 000', en: '77 000' },
          { bm: '80 000', en: '80 000' },
        ],
        correctIndex: 3,
        explanation: {
          bm: 'Digit puluh ribu ialah 7 dan digit ribu di kanannya ialah 6 (≥ 5), jadi dibundarkan kepada 80 000.',
          en: 'The ten thousands digit is 7 and the thousands digit to its right is 6 (≥ 5), so it rounds up to 80 000.',
        },
      },
      {
        id: 'y4-c1-q3',
        tpLevel: 4,
        prompt: {
          bm: 'Cari hasil darab 3 456 × 18.',
          en: 'Find the product of 3 456 × 18.',
        },
        promptMath: '3 456 × 18',
        options: [
          { bm: '61 208', en: '61 208' },
          { bm: '62 108', en: '62 108' },
          { bm: '62 208', en: '62 208' },
          { bm: '62 308', en: '62 308' },
        ],
        correctIndex: 2,
        explanation: {
          bm: '(3 456 × 10) + (3 456 × 8) = 34 560 + 27 648 = 62 208.',
          en: '(3 456 × 10) + (3 456 × 8) = 34 560 + 27 648 = 62 208.',
        },
      },
      {
        id: 'y4-c1-q4',
        tpLevel: 4,
        prompt: {
          bm: 'Sebanyak 75 600 helai risalah diagihkan sama banyak ke dalam 25 buah kotak. Berapa helaikah risalah dalam setiap kotak?',
          en: '75 600 flyers are packed equally into 25 boxes. How many flyers are in each box?',
        },
        promptMath: '75 600 ÷ 25',
        options: [
          { bm: '3 004', en: '3 004' },
          { bm: '3 024', en: '3 024' },
          { bm: '3 204', en: '3 204' },
          { bm: '3 240', en: '3 240' },
        ],
        correctIndex: 1,
        explanation: {
          bm: '75 600 ÷ 25 = 3 024. Semakan: 3 024 × 25 = 75 600.',
          en: '75 600 ÷ 25 = 3 024. Check: 3 024 × 25 = 75 600.',
        },
      },
      {
        id: 'y4-c1-q5',
        tpLevel: 5,
        prompt: {
          bm: 'Selesaikan 18 500 - 450 × 24.',
          en: 'Solve 18 500 - 450 × 24.',
        },
        promptMath: '18 500 - 450 × 24',
        options: [
          { bm: '7 700', en: '7 700' },
          { bm: '8 700', en: '8 700' },
          { bm: '9 700', en: '9 700' },
          { bm: '433 200', en: '433 200' },
        ],
        correctIndex: 0,
        explanation: {
          bm: 'Darab dahulu: 450 × 24 = 10 800. Kemudian 18 500 - 10 800 = 7 700.',
          en: 'Multiply first: 450 × 24 = 10 800. Then 18 500 - 10 800 = 7 700.',
        },
      },
    ],
  },
  {
    id: 'y4-c2',
    year: 4,
    strandId: 'fractions',
    kssrArea: 'numbers-ops',
    labId: 'fractions',
    dskpCode: '2.1 – 2.4',
    title: {
      bm: 'Pecahan, Perpuluhan & Peratus',
      en: 'Fractions, Decimals & Percentages',
    },
    subtitle: {
      bm: 'Nombor bercampur, tambah/tolak pecahan, perpuluhan 3 tempat, dan peratus kuantiti.',
      en: 'Mixed numbers, add/subtract fractions, 3-decimal-place ops, and percentage of a quantity.',
    },
    learningObjectives: [
      {
        bm: 'Menukar pecahan tak wajar kepada nombor bercampur dan sebaliknya.',
        en: 'Convert improper fractions to mixed numbers and vice versa.',
      },
      {
        bm: 'Menambah dan menolak hingga tiga nombor melibatkan pecahan wajar, nombor bulat, dan nombor bercampur.',
        en: 'Add and subtract up to three numbers involving proper fractions, whole numbers, and mixed numbers.',
      },
      {
        bm: 'Menambah, menolak, mendarab, dan membahagi perpuluhan hingga tiga tempat perpuluhan.',
        en: 'Add, subtract, multiply, and divide decimals up to three decimal places.',
      },
      {
        bm: 'Menukar pecahan kepada peratus, peratus kepada pecahan, dan mengira peratus daripada suatu kuantiti.',
        en: 'Convert between fractions and percentages, and find a percentage of a quantity.',
      },
    ],
    estimatedMinutes: 40,
    notes: [
      {
        id: 'y4-c2-n1',
        heading: {
          bm: 'Operasi Tambah dan Tolak Pecahan & Nombor Bercampur',
          en: 'Adding and Subtracting Fractions & Mixed Numbers',
        },
        body: {
          bm: 'Untuk menukar nombor bercampur kepada pecahan tak wajar, darabkan penyebut dengan nombor bulat dan tambah pengangka. Semasa menambah atau menolak hingga tiga pecahan, tukarkan semua pecahan kepada penyebut sepunya terlebih dahulu.',
          en: 'To convert a mixed number into an improper fraction, multiply the denominator by the whole number and add the numerator. When adding or subtracting up to three fractions, express all fractions with a common denominator first.',
        },
        formula: 'mixed(3,2,5) = frac(3 × 5 + 2,5) = frac(17,5)',
        keyPoints: [
          {
            bm: 'Kira bahagian nombor bulat dan bahagian pecahan secara teratur, atau tukar semua ke pecahan tak wajar.',
            en: 'Group whole numbers and fraction parts carefully, or convert all terms to improper fractions.',
          },
          {
            bm: 'Pecahan daripada suatu kuantiti: frac(a,b) daripada N = frac(a,b) × N.',
            en: 'Fraction of a quantity: frac(a,b) of N = frac(a,b) × N.',
          },
        ],
      },
      {
        id: 'y4-c2-n2',
        heading: {
          bm: 'Perpuluhan Hingga Tiga Tempat Perpuluhan',
          en: 'Decimals Up to Three Decimal Places',
        },
        body: {
          bm: 'Tempat ketiga selepas titik perpuluhan ialah perseribu (0.001). Dalam penambahan dan penolakan, tambah sifar di hujung kanan (contohnya 24.3 = 24.300) supaya bilangan tempat perpuluhan sama panjang dan sejajar.',
          en: 'The third place after the decimal point is thousandths (0.001). In addition and subtraction, append trailing zeros (e.g. 24.3 = 24.300) so decimal places align cleanly.',
        },
        formula: '12.458 + 7.694 = 20.152',
        lazim: {
          operator: '+',
          top: '12.458',
          bottom: '7.694',
          result: '20.152',
          carry: '11 11 ',
          caption: {
            bm: 'Penambahan perpuluhan hingga perseribu dengan titik perpuluhan sejajar.',
            en: 'Decimal addition up to thousandths with aligned decimal points.',
          },
        },
      },
      {
        id: 'y4-c2-n3',
        heading: {
          bm: 'Peratus Daripada Kuantiti',
          en: 'Percentage of a Quantity',
        },
        body: {
          bm: 'Untuk menukar sebarang pecahan kepada peratus, darabkan dengan 100% (atau jadikan penyebutnya 100). Untuk mencari peratus daripada sesuatu kuantiti, tulis peratus sebagai pecahan perseratus dan darabkan dengan kuantiti tersebut.',
          en: 'To convert any fraction to a percentage, multiply by 100% (or scale the denominator to 100). To calculate a percentage of a quantity, write the percentage over 100 and multiply by the quantity.',
        },
        formula: '20% × 150 = frac(20,100) × 150 = 30',
        table: {
          headers: [
            { bm: 'Pecahan', en: 'Fraction' },
            { bm: 'Perpuluhan', en: 'Decimal' },
            { bm: 'Peratus', en: 'Percentage' },
          ],
          rows: [
            ['1/5', '0.2', '20%'],
            ['3/4', '0.75', '75%'],
            ['3/10', '0.3', '30%'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        id: 'y4-c2-ex1',
        title: {
          bm: 'Operasi Bergabung Pecahan',
          en: 'Combined Operations on Mixed Numbers',
        },
        problem: {
          bm: 'Hitung mixed(1,2,3) + mixed(2,1,6) - frac(1,2).',
          en: 'Calculate mixed(1,2,3) + mixed(2,1,6) - frac(1,2).',
        },
        problemMath: 'mixed(1,2,3) + mixed(2,1,6) - frac(1,2)',
        tpLevel: 3,
        steps: [
          {
            title: {
              bm: 'Samakan penyebut pecahan kepada 6',
              en: 'Equalize fraction denominators to 6',
            },
            math: 'mixed(1,4,6) + mixed(2,1,6) - frac(3,6)',
            explanation: {
              bm: 'frac(2,3) = frac(4,6) dan frac(1,2) = frac(3,6).',
              en: 'frac(2,3) = frac(4,6) and frac(1,2) = frac(3,6).',
            },
          },
          {
            title: {
              bm: 'Selesaikan nombor bulat dan pecahan, kemudian permudahkan',
              en: 'Compute whole numbers and fractions, then simplify',
            },
            math: '(1 + 2) + frac(4 + 1 - 3,6) = mixed(3,2,6) = mixed(3,1,3)',
            explanation: {
              bm: 'Bahagikan pengangka 2 dan penyebut 6 dengan 2 untuk mendapat bentuk termudah frac(1,3).',
              en: 'Divide numerator 2 and denominator 6 by 2 to get the simplest form frac(1,3).',
            },
          },
        ],
        finalAnswer: {
          bm: 'Tiga satu per tiga',
          en: 'Three and one-third',
        },
        finalMath: 'mixed(3,1,3)',
      },
      {
        id: 'y4-c2-ex2',
        title: {
          bm: 'Darab dan Bahagi Perpuluhan',
          en: 'Multiplying and Dividing Decimals',
        },
        problem: {
          bm: 'Hitung 14.625 × 4, kemudian bahagikan hasilnya dengan 5.',
          en: 'Calculate 14.625 × 4, then divide the result by 5.',
        },
        problemMath: '14.625 × 4 ÷ 5',
        tpLevel: 4,
        steps: [
          {
            title: {
              bm: 'Darabkan 14.625 dengan 4',
              en: 'Multiply 14.625 by 4',
            },
            math: '14.625 × 4 = 58.500 = 58.5',
            explanation: {
              bm: '14 625 × 4 = 58 500; letakkan semula 3 tempat perpuluhan menjadi 58.500.',
              en: '14 625 × 4 = 58 500; restore 3 decimal places to get 58.500.',
            },
          },
          {
            title: {
              bm: 'Bahagi 58.5 dengan 5',
              en: 'Divide 58.5 by 5',
            },
            math: '58.5 ÷ 5 = 11.7',
            explanation: {
              bm: '5 ÷ 5 = 1, 8 ÷ 5 = 1 baki 3, bawa titik perpuluhan, 35 ÷ 5 = 7.',
              en: '5 ÷ 5 = 1, 8 ÷ 5 = 1 remainder 3, keep the decimal point aligned, 35 ÷ 5 = 7.',
            },
          },
        ],
        finalAnswer: {
          bm: '58.5 dan 11.7',
          en: '58.5 and 11.7',
        },
        finalMath: '11.7',
      },
    ],
    tips: [
      {
        id: 'y4-c2-t1',
        kind: 'tip',
        title: {
          bm: 'Isi Sifar Pemegang Tempat dalam Bahagi Perpuluhan',
          en: 'Keep Zero Placeholders in Decimal Division',
        },
        content: {
          bm: 'Dalam 18.24 ÷ 6, 18 ÷ 6 = 3, kemudian 2 ÷ 6 = 0 (tulis 0 selepas titik!), barulah 24 ÷ 6 = 4. Jawapannya ialah 3.04, bukan 3.4.',
          en: 'In 18.24 ÷ 6, 18 ÷ 6 = 3, then 2 ÷ 6 = 0 (write 0 after the decimal point!), before 24 ÷ 6 = 4. The answer is 3.04, not 3.4.',
        },
        example: '18.24 ÷ 6 = 3.04',
      },
      {
        id: 'y4-c2-t2',
        kind: 'mistake',
        title: {
          bm: 'Lupa Sifar Hujung Ketika Menolak Perpuluhan',
          en: 'Forgetting Trailing Zeros in Decimal Subtraction',
        },
        content: {
          bm: 'Apabila mengira 24.3 - 8.765, tulis 24.300 dahulu. Jika tidak, angka 65 sering turun terus secara salah sebagai 15.665.',
          en: 'When computing 24.3 - 8.765, rewrite 24.3 as 24.300 first. Otherwise students often wrongly drop 65 down to get 15.665.',
        },
        example: '24.300 - 8.765 = 15.535',
      },
      {
        id: 'y4-c2-t3',
        kind: 'kbat',
        title: {
          bm: 'Menukar Pecahan kepada Peratus Secara Pantas',
          en: 'Fast Fraction-to-Percentage Conversion',
        },
        content: {
          bm: 'Daripada membahagi dahulu, cari gandaan untuk menjadikan penyebut 100. Contohnya bagi frac(3,20), darab atas dan bawah dengan 5 untuk mendapat frac(15,100) = 15%.',
          en: 'Instead of long division, scale the denominator to 100. For frac(3,20), multiply top and bottom by 5 to get frac(15,100) = 15%.',
        },
        example: 'frac(3,20) = frac(15,100) = 15%',
      },
    ],
    flashcards: [
      {
        id: 'y4-c2-fc1',
        front: {
          bm: 'Tukarkan mixed(4,3,8) kepada pecahan tak wajar.',
          en: 'Convert mixed(4,3,8) to an improper fraction.',
        },
        frontMath: 'mixed(4,3,8)',
        back: {
          bm: 'frac(35,8) kerana (4 × 8) + 3 = 35.',
          en: 'frac(35,8) because (4 × 8) + 3 = 35.',
        },
        backMath: 'frac(35,8)',
      },
      {
        id: 'y4-c2-fc2',
        front: {
          bm: 'Cari frac(4,5) daripada 350.',
          en: 'Find frac(4,5) of 350.',
        },
        frontMath: 'frac(4,5) × 350',
        back: {
          bm: '280 (350 ÷ 5 × 4 = 70 × 4 = 280)',
          en: '280 (350 ÷ 5 × 4 = 70 × 4 = 280)',
        },
        backMath: '280',
      },
      {
        id: 'y4-c2-fc3',
        front: {
          bm: 'Hitung 18.24 ÷ 6.',
          en: 'Calculate 18.24 ÷ 6.',
        },
        frontMath: '18.24 ÷ 6',
        back: {
          bm: '3.04',
          en: '3.04',
        },
        backMath: '3.04',
      },
      {
        id: 'y4-c2-fc4',
        front: {
          bm: 'Berapakah 20% daripada 150?',
          en: 'What is 20% of 150?',
        },
        frontMath: '20% × 150',
        back: {
          bm: '30',
          en: '30',
        },
        backMath: '30',
      },
    ],
    quiz: [
      {
        id: 'y4-c2-q1',
        tpLevel: 2,
        prompt: {
          bm: 'Tukarkan mixed(4,3,8) kepada pecahan tak wajar.',
          en: 'Convert mixed(4,3,8) into an improper fraction.',
        },
        promptMath: 'mixed(4,3,8)',
        options: [
          { bm: 'frac(15,8)', en: 'frac(15,8)' },
          { bm: 'frac(32,8)', en: 'frac(32,8)' },
          { bm: 'frac(35,8)', en: 'frac(35,8)' },
          { bm: 'frac(43,8)', en: 'frac(43,8)' },
        ],
        correctIndex: 2,
        explanation: {
          bm: '(4 × 8) + 3 = 32 + 3 = 35, maka pecahan tak wajarnya ialah frac(35,8).',
          en: '(4 × 8) + 3 = 32 + 3 = 35, so the improper fraction is frac(35,8).',
        },
      },
      {
        id: 'y4-c2-q2',
        tpLevel: 3,
        prompt: {
          bm: 'Hitung mixed(3,1,2) - frac(5,8).',
          en: 'Calculate mixed(3,1,2) - frac(5,8).',
        },
        promptMath: 'mixed(3,1,2) - frac(5,8)',
        options: [
          { bm: 'mixed(2,3,8)', en: 'mixed(2,3,8)' },
          { bm: 'mixed(2,5,8)', en: 'mixed(2,5,8)' },
          { bm: 'mixed(2,7,8)', en: 'mixed(2,7,8)' },
          { bm: 'mixed(3,1,8)', en: 'mixed(3,1,8)' },
        ],
        correctIndex: 2,
        explanation: {
          bm: 'mixed(3,1,2) = mixed(3,4,8) = mixed(2,12,8). Tolak frac(5,8) menghasilkan mixed(2,7,8).',
          en: 'mixed(3,1,2) = mixed(3,4,8) = mixed(2,12,8). Subtracting frac(5,8) yields mixed(2,7,8).',
        },
      },
      {
        id: 'y4-c2-q3',
        tpLevel: 4,
        prompt: {
          bm: 'Seramai 350 orang murid menyertai aktiviti kokurikulum. frac(4,5) daripada mereka ialah murid tahap dua. Berapakah bilangan murid tahap dua itu?',
          en: '350 pupils join co-curricular activities. frac(4,5) of them are upper-primary pupils. How many upper-primary pupils are there?',
        },
        promptMath: 'frac(4,5) × 350',
        options: [
          { bm: '240', en: '240' },
          { bm: '260', en: '260' },
          { bm: '280', en: '280' },
          { bm: '300', en: '300' },
        ],
        correctIndex: 2,
        explanation: {
          bm: 'frac(4,5) × 350 = 4 × 70 = 280 orang murid.',
          en: 'frac(4,5) × 350 = 4 × 70 = 280 pupils.',
        },
      },
      {
        id: 'y4-c2-q4',
        tpLevel: 4,
        prompt: {
          bm: 'Hitung 24.3 - 8.765.',
          en: 'Calculate 24.3 - 8.765.',
        },
        promptMath: '24.3 - 8.765',
        options: [
          { bm: '15.535', en: '15.535' },
          { bm: '15.545', en: '15.545' },
          { bm: '15.635', en: '15.635' },
          { bm: '16.535', en: '16.535' },
        ],
        correctIndex: 0,
        explanation: {
          bm: '24.300 - 8.765 = 15.535. Semak: 15.535 + 8.765 = 24.300.',
          en: '24.300 - 8.765 = 15.535. Check: 15.535 + 8.765 = 24.300.',
        },
      },
      {
        id: 'y4-c2-q5',
        tpLevel: 5,
        prompt: {
          bm: 'Panjang seutas tali ialah 18.24 m. Tali itu dipotong kepada 6 bahagian yang sama panjang. Berapakah panjang setiap bahagian dalam m?',
          en: 'A rope is 18.24 m long. It is cut into 6 equal pieces. What is the length of each piece in m?',
        },
        promptMath: '18.24 ÷ 6',
        options: [
          { bm: '3.4 m', en: '3.4 m' },
          { bm: '3.04 m', en: '3.04 m' },
          { bm: '3.14 m', en: '3.14 m' },
          { bm: '3.24 m', en: '3.24 m' },
        ],
        correctIndex: 1,
        explanation: {
          bm: '18.24 ÷ 6 = 3.04 m. Semak: 3.04 × 6 = 18.24.',
          en: '18.24 ÷ 6 = 3.04 m. Check: 3.04 × 6 = 18.24.',
        },
      },
    ],
  },
  {
    id: 'y4-c3',
    year: 4,
    strandId: 'money',
    kssrArea: 'numbers-ops',
    labId: 'ringgit',
    dskpCode: '3.1 – 3.7',
    title: {
      bm: 'Wang Hingga RM100 000 & Celik Kewangan',
      en: 'Money Up to RM100 000 & Financial Literacy',
    },
    subtitle: {
      bm: 'Operasi wang, bajet keperluan vs kehendak, mata wang utama dunia, dan instrumen pembayaran.',
      en: 'Money operations, budgeting needs vs wants, major world currencies, and payment instruments.',
    },
    learningObjectives: [
      {
        bm: 'Menyelesaikan operasi asas dan bergabung wang hingga RM100 000.',
        en: 'Solve basic and combined money operations up to RM100 000.',
      },
      {
        bm: 'Merancang bajet kewangan dengan membezakan keperluan dan kehendak serta merekod simpanan.',
        en: 'Plan a budget by distinguishing needs from wants and recording savings.',
      },
      {
        bm: 'Mengenal pasti mata wang utama dunia dan menukar nilainya secara anggaran.',
        en: 'Identify major world currencies and perform basic value conversions.',
      },
      {
        bm: 'Mengenal pelbagai instrumen pembayaran moden seperti kad debit, kad kredit, dan e-dompet.',
        en: 'Recognize payment instruments such as debit cards, credit cards, and e-wallets.',
      },
    ],
    estimatedMinutes: 35,
    notes: [
      {
        id: 'y4-c3-n1',
        heading: {
          bm: 'Operasi Wang Hingga RM100 000',
          en: 'Money Operations Up to RM100 000',
        },
        body: {
          bm: 'Operasi tambah, tolak, darab, dan bahagi wang sehingga RM100 000 mengikut prinsip nilai tempat yang sama, dengan memastikan nilai sen sentiasa sejajar di belakang titik perpuluhan.',
          en: 'Addition, subtraction, multiplication, and division of money up to RM100 000 follow standard place-value rules while keeping sen aligned after the decimal point.',
        },
        formula: 'RM 34 650.40 + RM 18 795.85 = RM 53 446.25',
        lazim: {
          operator: '+',
          top: '34650.40',
          bottom: '18795.85',
          result: '53446.25',
          carry: '11111   ',
          caption: {
            bm: 'Penambahan nilai wang dalam lingkungan RM100 000.',
            en: 'Money addition within RM100 000.',
          },
        },
      },
      {
        id: 'y4-c3-n2',
        heading: {
          bm: 'Bajet: Keperluan vs Kehendak',
          en: 'Budgeting: Needs vs Wants',
        },
        body: {
          bm: 'Bajet ialah pelan perbelanjaan berdasarkan pendapatan. Utamakan keperluan (makanan berkhasiat, tempat tinggal, pakaian asas, pendidikan) sebelum memenuhi kehendak (permainan, gajet hiburan) dan ketepikan simpanan tetap.',
          en: 'A budget is a spending plan based on income. Prioritize needs (nutritious food, shelter, basic clothing, education) before wants (toys, entertainment gadgets) and allocate fixed savings.',
        },
        keyPoints: [
          {
            bm: 'Simpanan = Pendapatan - Perbelanjaan (apabila pendapatan melebihi perbelanjaan).',
            en: 'Savings = Income - Expenses (when income exceeds expenses).',
          },
          {
            bm: 'Merekod pendapatan dan perbelanjaan membantu mengelakkan pembaziran dan hutang.',
            en: 'Recording income and expenses helps prevent overspending and debt.',
          },
        ],
      },
      {
        id: 'y4-c3-n3',
        heading: {
          bm: 'Mata Wang Dunia dan Instrumen Pembayaran',
          en: 'World Currencies and Payment Instruments',
        },
        body: {
          bm: 'Selain mata wang ASEAN, urus niaga antarabangsa menggunakan mata wang utama seperti Dolar Amerika (USD), Pound Sterling (GBP), Euro (EUR), dan Yen Jepun (JPY). Pembayaran kini boleh dibuat menggunakan wang tunai, kad debit, kad kredit, perbankan dalam talian, cek, atau e-dompet.',
          en: 'Beyond ASEAN currencies, international trade uses major currencies such as US Dollar (USD), Pound Sterling (GBP), Euro (EUR), and Japanese Yen (JPY). Payments can be made via cash, debit card, credit card, online banking, cheque, or e-wallet.',
        },
        table: {
          headers: [
            { bm: 'Instrumen Pembayaran', en: 'Payment Instrument' },
            { bm: 'Cara Berfungsi', en: 'How It Works' },
          ],
          rows: [
            ['Wang tunai / Cash', 'Bayaran terus menggunakan wang kertas dan syiling / Direct notes & coins'],
            ['Kad debit / Debit card', 'Ditolak terus daripada baki akaun bank / Deducted directly from bank balance'],
            ['Kad kredit / Credit card', 'Pinjaman jangka pendek bank yang perlu dibayar balik / Bank credit billed monthly'],
            ['E-dompet / E-wallet', 'Bayaran digital melalui telefon pintar menggunakan QR / Mobile QR digital wallet'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        id: 'y4-c3-ex1',
        title: {
          bm: 'Operasi Bergabung Wang',
          en: 'Combined Money Operations',
        },
        problem: {
          bm: 'Hitung RM 34 650.40 + RM 18 795.85 - RM 12 450.25.',
          en: 'Calculate RM 34 650.40 + RM 18 795.85 - RM 12 450.25.',
        },
        problemMath: 'RM 34 650.40 + RM 18 795.85 - RM 12 450.25',
        tpLevel: 3,
        steps: [
          {
            title: {
              bm: 'Tambah dua nilai pertama',
              en: 'Add the first two amounts',
            },
            math: 'RM 34 650.40 + RM 18 795.85 = RM 53 446.25',
            explanation: {
              bm: '40 sen + 85 sen = 125 sen = RM 1.25; bawa RM 1 ke lajur ringgit.',
              en: '40 sen + 85 sen = 125 sen = RM 1.25; carry RM 1 to the ringgit column.',
            },
          },
          {
            title: {
              bm: 'Tolak nilai ketiga',
              en: 'Subtract the third amount',
            },
            math: 'RM 53 446.25 - RM 12 450.25 = RM 40 996.00',
            explanation: {
              bm: '25 sen - 25 sen = 00 sen dan 53 446 - 12 450 = 40 996.',
              en: '25 sen - 25 sen = 00 sen and 53 446 - 12 450 = 40 996.',
            },
          },
        ],
        finalAnswer: {
          bm: 'RM 40 996.00',
          en: 'RM 40 996.00',
        },
        finalMath: 'RM 40 996.00',
      },
      {
        id: 'y4-c3-ex2',
        title: {
          bm: 'Merancang Bajet Bulanan',
          en: 'Planning a Monthly Budget',
        },
        problem: {
          bm: 'Pendapatan Puan Laila ialah gaji RM 4 800 dan jualan kek RM 650. Perbelanjaannya ialah sewa RM 1 400, makanan RM 950, bil utiliti RM 380, dan pengangkutan RM 420. Hitung baki simpanannya.',
          en: 'Puan Laila earns a salary of RM 4 800 and cake sales of RM 650. Her expenses are rent RM 1 400, food RM 950, utilities RM 380, and transport RM 420. Find her savings.',
        },
        tpLevel: 5,
        steps: [
          {
            title: {
              bm: 'Jumlahkan pendapatan dan perbelanjaan',
              en: 'Total up income and expenses',
            },
            math: 'Pendapatan = RM 5 450; Perbelanjaan = RM 3 150',
            explanation: {
              bm: '4 800 + 650 = 5 450; 1 400 + 950 + 380 + 420 = 3 150.',
              en: '4 800 + 650 = 5 450; 1 400 + 950 + 380 + 420 = 3 150.',
            },
          },
          {
            title: {
              bm: 'Tolak perbelanjaan daripada pendapatan',
              en: 'Subtract expenses from income',
            },
            math: 'RM 5 450 - RM 3 150 = RM 2 300',
            explanation: {
              bm: 'Baki RM 2 300 dapat disimpan ke dalam akaun simpanan.',
              en: 'The surplus of RM 2 300 can be saved.',
            },
          },
        ],
        finalAnswer: {
          bm: 'Simpanan Puan Laila ialah RM 2 300.',
          en: 'Puan Laila’s savings are RM 2 300.',
        },
        finalMath: 'RM 2 300',
      },
    ],
    tips: [
      {
        id: 'y4-c3-t1',
        kind: 'tip',
        title: {
          bm: 'Kad Debit vs Kad Kredit',
          en: 'Debit Card vs Credit Card',
        },
        content: {
          bm: 'Kad debit menggunakan wang anda sendiri yang sedia ada di bank, manakala kad kredit ialah kemudahan pinjaman yang mengenakan caj faedah jika tidak dilunaskan penuh.',
          en: 'A debit card spends your own existing bank funds, whereas a credit card is borrowed money that incurs interest if not repaid in full.',
        },
      },
      {
        id: 'y4-c3-t2',
        kind: 'mistake',
        title: {
          bm: 'Menganggap Semua Gajet sebagai Keperluan',
          en: 'Classifying Every Gadget as a Need',
        },
        content: {
          bm: 'Dalam situasi bajet peribadi, konsol permainan atau kasut edisi terhad ialah kehendak, bukan keperluan asas hidup.',
          en: 'In personal budgeting scenarios, gaming consoles or limited-edition sneakers are wants, not essential needs.',
        },
      },
      {
        id: 'y4-c3-t3',
        kind: 'kbat',
        title: {
          bm: 'Menukar Mata Wang Asing kepada RM',
          en: 'Converting Foreign Currency to RM',
        },
        content: {
          bm: 'Jika 1 USD = RM 4.50, untuk menukar USD 240 kepada Ringgit Malaysia, darabkan 240 × 4.50 = RM 1 080. Fikirkan secara mudah: (240 × 4) + separuh daripada 240 = 960 + 120 = 1 080.',
          en: 'If 1 USD = RM 4.50, to convert USD 240 to Malaysian Ringgit, compute 240 × 4.50 = RM 1 080. Mental trick: (240 × 4) + half of 240 = 960 + 120 = 1 080.',
        },
        example: 'USD 240 × 4.50 = RM 1 080',
      },
    ],
    flashcards: [
      {
        id: 'y4-c3-fc1',
        front: {
          bm: 'Apakah perbezaan utama antara keperluan dengan kehendak?',
          en: 'What is the main difference between a need and a want?',
        },
        back: {
          bm: 'Keperluan ialah asas kelangsungan hidup (makanan, pakaian, tempat tinggal); kehendak ialah keinginan tambahan untuk keselesaan atau hiburan.',
          en: 'Needs are essentials for survival (food, clothing, shelter); wants are optional desires for comfort or leisure.',
        },
      },
      {
        id: 'y4-c3-fc2',
        front: {
          bm: 'Nyatakan mata wang bagi Amerika Syarikat, United Kingdom, dan Jepun.',
          en: 'Name the currencies of the United States, United Kingdom, and Japan.',
        },
        back: {
          bm: 'USD (Dolar AS), GBP (Pound Sterling), dan JPY (Yen Jepun).',
          en: 'USD (US Dollar), GBP (Pound Sterling), and JPY (Japanese Yen).',
        },
      },
      {
        id: 'y4-c3-fc3',
        front: {
          bm: 'Hitung RM 45 600 ÷ 16.',
          en: 'Calculate RM 45 600 ÷ 16.',
        },
        frontMath: 'RM 45 600 ÷ 16',
        back: {
          bm: 'RM 2 850',
          en: 'RM 2 850',
        },
        backMath: 'RM 2 850',
      },
      {
        id: 'y4-c3-fc4',
        front: {
          bm: 'Instrumen pembayaran manakah yang memotong wang terus daripada akaun simpanan anda?',
          en: 'Which payment card deducts money directly from your savings account?',
        },
        back: {
          bm: 'Kad debit',
          en: 'Debit card',
        },
      },
    ],
    quiz: [
      {
        id: 'y4-c3-q1',
        tpLevel: 2,
        prompt: {
          bm: 'Antara berikut, manakah yang tergolong sebagai KEPERLUAN bagi seorang murid?',
          en: 'Which of the following is classified as a NEED for a pupil?',
        },
        options: [
          { bm: 'Konsol permainan video', en: 'Video game console' },
          { bm: 'Pakaian seragam sekolah dan makanan berkhasiat', en: 'School uniform and nutritious food' },
          { bm: 'Jam tangan mewah', en: 'Luxury watch' },
          { bm: 'Tiket taman tema', en: 'Theme park ticket' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Pakaian sekolah asas dan makanan berkhasiat ialah keperluan pendidikan dan kesihatan.',
          en: 'Basic school clothing and nutritious food are essential educational and health needs.',
        },
      },
      {
        id: 'y4-c3-q2',
        tpLevel: 3,
        prompt: {
          bm: 'Hitung RM 65 400 - RM 28 750.50.',
          en: 'Calculate RM 65 400 - RM 28 750.50.',
        },
        promptMath: 'RM 65 400 - RM 28 750.50',
        options: [
          { bm: 'RM 36 649.50', en: 'RM 36 649.50' },
          { bm: 'RM 36 650.50', en: 'RM 36 650.50' },
          { bm: 'RM 37 649.50', en: 'RM 37 649.50' },
          { bm: 'RM 36 749.50', en: 'RM 36 749.50' },
        ],
        correctIndex: 0,
        explanation: {
          bm: '65 400.00 - 28 750.50 = 36 649.50. Semak: 36 649.50 + 28 750.50 = 65 400.00.',
          en: '65 400.00 - 28 750.50 = 36 649.50. Check: 36 649.50 + 28 750.50 = 65 400.00.',
        },
      },
      {
        id: 'y4-c3-q3',
        tpLevel: 4,
        prompt: {
          bm: 'Sebuah syarikat membeli 16 buah komputer riba dengan jumlah harga RM 45 600. Berapakah harga sebuah komputer riba?',
          en: 'A company buys 16 laptops for a total of RM 45 600. What is the price of one laptop?',
        },
        promptMath: 'RM 45 600 ÷ 16',
        options: [
          { bm: 'RM 2 750', en: 'RM 2 750' },
          { bm: 'RM 2 850', en: 'RM 2 850' },
          { bm: 'RM 2 950', en: 'RM 2 950' },
          { bm: 'RM 3 050', en: 'RM 3 050' },
        ],
        correctIndex: 1,
        explanation: {
          bm: '45 600 ÷ 16 = 2 850. Semak: 2 850 × 16 = 45 600.',
          en: '45 600 ÷ 16 = 2 850. Check: 2 850 × 16 = 45 600.',
        },
      },
      {
        id: 'y4-c3-q4',
        tpLevel: 4,
        prompt: {
          bm: 'Diberi kadar tukaran 1 USD = RM 4.50. Berapakah nilai USD 240 dalam Ringgit Malaysia?',
          en: 'Given the exchange rate 1 USD = RM 4.50, how much is USD 240 in Malaysian Ringgit?',
        },
        promptMath: '240 × RM 4.50',
        options: [
          { bm: 'RM 960', en: 'RM 960' },
          { bm: 'RM 1 020', en: 'RM 1 020' },
          { bm: 'RM 1 080', en: 'RM 1 080' },
          { bm: 'RM 1 180', en: 'RM 1 180' },
        ],
        correctIndex: 2,
        explanation: {
          bm: '240 × 4.50 = (240 × 4) + (240 × 0.50) = 960 + 120 = RM 1 080.',
          en: '240 × 4.50 = (240 × 4) + (240 × 0.50) = 960 + 120 = RM 1 080.',
        },
      },
      {
        id: 'y4-c3-q5',
        tpLevel: 5,
        prompt: {
          bm: 'Apakah instrumen pembayaran yang menolak bayaran secara terus daripada akaun simpanan bank pembeli pada masa pembelian?',
          en: 'Which payment instrument deducts payment directly from the buyer’s bank savings account at the point of purchase?',
        },
        options: [
          { bm: 'Kad kredit', en: 'Credit card' },
          { bm: 'Kad debit', en: 'Debit card' },
          { bm: 'Wang pos', en: 'Postal order' },
          { bm: 'Baucar diskaun', en: 'Discount voucher' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Kad debit dihubungkan terus ke akaun bank simpanan/semasa pengguna dan memotong baki serta-merta.',
          en: 'A debit card links directly to the user’s savings or current bank account and deducts the balance immediately.',
        },
      },
    ],
  },
  {
    id: 'y4-c4',
    year: 4,
    strandId: 'time',
    kssrArea: 'measurement-geometry',
    labId: 'clock',
    dskpCode: '4.1 – 4.6',
    title: {
      bm: 'Masa dan Waktu: Sistem 24 Jam, Dekad & Abad',
      en: 'Time: 24-Hour System, Decades & Centuries',
    },
    subtitle: {
      bm: 'Sistem 12 jam dan 24 jam, tempoh masa, hari-minggu-bulan, serta dekad dan abad.',
      en: '12-hour and 24-hour systems, elapsed duration, and operations on decades and centuries.',
    },
    learningObjectives: [
      {
        bm: 'Menyatakan perkaitan antara sistem 12 jam dengan sistem 24 jam.',
        en: 'State the relationship between the 12-hour system and the 24-hour system.',
      },
      {
        bm: 'Menentukan tempoh masa dalam unit jam dan minit dalam hari yang sama dan merentas hari.',
        en: 'Determine duration in hours and minutes within the same day and across days.',
      },
      {
        bm: 'Menukar dan mengira operasi asas melibatkan dekad, abad, tahun, bulan, minggu, dan hari.',
        en: 'Convert and perform basic operations involving decades, centuries, years, months, weeks, and days.',
      },
    ],
    estimatedMinutes: 35,
    notes: [
      {
        id: 'y4-c4-n1',
        heading: {
          bm: 'Sistem 12 Jam dan Sistem 24 Jam',
          en: '12-Hour and 24-Hour Systems',
        },
        body: {
          bm: 'Sistem 24 jam ditulis dengan 4 digit tanpa tanda titik bertindih, didahului perkataan "Jam". Dari 1:00 p.m. hingga 11:59 p.m., tambahkan 12 pada bahagian jam untuk menukar ke sistem 24 jam.',
          en: 'The 24-hour system uses 4 digits without a colon, followed by "hours". From 1:00 p.m. to 11:59 p.m., add 12 to the hour to convert into the 24-hour format.',
        },
        formula: '4:45 p.m. → (4 + 12)45 = Jam 1645 / 1645 hours',
        table: {
          headers: [
            { bm: 'Sistem 12 Jam', en: '12-Hour System' },
            { bm: 'Sistem 24 Jam', en: '24-Hour System' },
          ],
          rows: [
            ['12:15 a.m. (tengah malam / midnight)', 'Jam 0015 / 0015 hours'],
            ['9:20 a.m.', 'Jam 0920 / 0920 hours'],
            ['12:30 p.m. (tengah hari / noon)', 'Jam 1230 / 1230 hours'],
            ['9:15 p.m.', 'Jam 2115 / 2115 hours'],
          ],
        },
      },
      {
        id: 'y4-c4-n2',
        heading: {
          bm: 'Mengira Tempoh Masa',
          en: 'Calculating Duration',
        },
        body: {
          bm: 'Tempoh masa = Waktu tamat - Waktu mula. Tukarkan kedua-dua waktu ke sistem 24 jam terlebih dahulu supaya pengiraan jam dan minit menjadi seragam tanpa keliru antara a.m. dan p.m.',
          en: 'Duration = End time - Start time. Convert both times into the 24-hour system first so hours and minutes subtract cleanly without a.m./p.m. confusion.',
        },
        formula: 'Jam 1645 - Jam 0920 = 7 jam 25 minit',
      },
      {
        id: 'y4-c4-n3',
        heading: {
          bm: 'Dekad, Abad, Tahun, Bulan, Minggu & Hari',
          en: 'Decades, Centuries, Years, Months, Weeks & Days',
        },
        body: {
          bm: 'Penukaran masa yang lebih panjang menggunakan faktor: 1 minggu = 7 hari, 1 tahun = 12 bulan, 1 dekad = 10 tahun, dan 1 abad = 100 tahun (bersamaan 10 dekad).',
          en: 'Longer time conversions use the factors: 1 week = 7 days, 1 year = 12 months, 1 decade = 10 years, and 1 century = 100 years (equal to 10 decades).',
        },
        formula: '1 dekad = 10 tahun | 1 abad = 100 tahun = 10 dekad',
        keyPoints: [
          {
            bm: 'Ketika menolak minggu dan hari, pinjam 1 minggu sebagai 7 hari.',
            en: 'When subtracting weeks and days, borrow 1 week as 7 days.',
          },
          {
            bm: 'Ketika menambah dekad dan tahun, setiap 10 tahun membentuk 1 dekad.',
            en: 'When adding decades and years, every 10 years carries as 1 decade.',
          },
        ],
      },
    ],
    workedExamples: [
      {
        id: 'y4-c4-ex1',
        title: {
          bm: 'Menukar Waktu dan Mengira Tempoh',
          en: 'Converting Time and Finding Duration',
        },
        problem: {
          bm: 'Sebuah bengkel bermula pada Jam 0920 dan tamat pada pukul 4:45 p.m. hari yang sama. Nyatakan waktu tamat dalam sistem 24 jam dan hitung tempoh bengkel itu.',
          en: 'A workshop starts at 0920 hours and ends at 4:45 p.m. on the same day. Write the end time in 24-hour format and find the duration.',
        },
        problemMath: '0920 hours → 4:45 p.m.',
        tpLevel: 3,
        steps: [
          {
            title: {
              bm: 'Tukar 4:45 p.m. kepada sistem 24 jam',
              en: 'Convert 4:45 p.m. to 24-hour format',
            },
            math: '4 + 12 = 16 → Jam 1645 / 1645 hours',
            explanation: {
              bm: 'Waktu selepas 1:00 p.m. ditambah 12 jam untuk menjadi sistem 24 jam.',
              en: 'Times from 1:00 p.m. onwards add 12 to the hour in 24-hour format.',
            },
          },
          {
            title: {
              bm: 'Tolak waktu mula daripada waktu tamat',
              en: 'Subtract start time from end time',
            },
            math: '16 jam 45 min - 9 jam 20 min = 7 jam 25 min',
            explanation: {
              bm: '45 - 20 = 25 minit dan 16 - 9 = 7 jam.',
              en: '45 - 20 = 25 minutes and 16 - 9 = 7 hours.',
            },
          },
        ],
        finalAnswer: {
          bm: 'Jam 1645; Tempoh: 7 jam 25 minit.',
          en: '1645 hours; Duration: 7 hours 25 minutes.',
        },
        finalMath: '7 h 25 min',
      },
      {
        id: 'y4-c4-ex2',
        title: {
          bm: 'Membahagi Abad dan Tahun',
          en: 'Dividing Centuries and Years',
        },
        problem: {
          bm: 'Hitung 5 abad 24 tahun ÷ 4.',
          en: 'Calculate 5 centuries 24 years ÷ 4.',
        },
        problemMath: '5 abad 24 tahun ÷ 4',
        tpLevel: 4,
        steps: [
          {
            title: {
              bm: 'Tukarkan semua kepada unit tahun',
              en: 'Convert everything into years',
            },
            math: '5 abad 24 tahun = 500 + 24 = 524 tahun',
            explanation: {
              bm: '1 abad = 100 tahun, maka 5 abad = 500 tahun.',
              en: '1 century = 100 years, so 5 centuries = 500 years.',
            },
          },
          {
            title: {
              bm: 'Bahagi dengan 4 dan tukar semula',
              en: 'Divide by 4 and convert back',
            },
            math: '524 tahun ÷ 4 = 131 tahun = 1 abad 31 tahun',
            explanation: {
              bm: 'Semakan: 131 × 4 = 524 tahun.',
              en: 'Check: 131 × 4 = 524 years.',
            },
          },
        ],
        finalAnswer: {
          bm: '1 abad 31 tahun',
          en: '1 century 31 years',
        },
        finalMath: '1 century 31 years',
      },
    ],
    tips: [
      {
        id: 'y4-c4-t1',
        kind: 'tip',
        title: {
          bm: 'Peraturan 12 Tengah Malam & Tengah Hari',
          en: 'Midnight and Noon Rule',
        },
        content: {
          bm: '12:00 a.m. ialah Jam 0000 (permulaan hari), manakala 12:00 p.m. ialah Jam 1200. Hanya 1:00 p.m. hingga 11:59 p.m. yang ditambah 12 jam!',
          en: '12:00 a.m. is 0000 hours (start of day), whereas 12:00 p.m. is 1200 hours. Only 1:00 p.m. to 11:59 p.m. add 12 hours!',
        },
      },
      {
        id: 'y4-c4-t2',
        kind: 'mistake',
        title: {
          bm: 'Jangan Guna Titik Bertindih dalam Sistem 24 Jam',
          en: 'Avoid Colons in KSSR 24-Hour Format',
        },
        content: {
          bm: 'Dalam penulisan KSSR Malaysia, sistem 24 jam ditulis dengan 4 angka rapat seperti Jam 2115, bukan 21:15 p.m.',
          en: 'In KSSR notation, 24-hour time is written as four digits without a colon or a.m./p.m., such as 2115 hours (not 21:15 p.m.).',
        },
        example: '2115 hours',
      },
      {
        id: 'y4-c4-t3',
        kind: 'kbat',
        title: {
          bm: 'Guna Faktor Berlainan bagi Setiap Unit',
          en: 'Match Each Unit Factor Correctly',
        },
        content: {
          bm: 'Sentiasa semak pasangan unit: hari ↔ jam (×24), minggu ↔ hari (×7), tahun ↔ bulan (×12), dekad ↔ tahun (×10), abad ↔ tahun (×100).',
          en: 'Always check the unit pair: days ↔ hours (×24), weeks ↔ days (×7), years ↔ months (×12), decades ↔ years (×10), centuries ↔ years (×100).',
        },
      },
    ],
    flashcards: [
      {
        id: 'y4-c4-fc1',
        front: {
          bm: 'Tukarkan Jam 2115 kepada sistem 12 jam.',
          en: 'Convert 2115 hours to the 12-hour system.',
        },
        frontMath: '2115 hours',
        back: {
          bm: '9:15 p.m. (21 - 12 = 9)',
          en: '9:15 p.m. (21 - 12 = 9)',
        },
      },
      {
        id: 'y4-c4-fc2',
        front: {
          bm: 'Berapa tahunkah dalam 1 abad dan dalam 1 dekad?',
          en: 'How many years are in 1 century and in 1 decade?',
        },
        back: {
          bm: '1 abad = 100 tahun; 1 dekad = 10 tahun.',
          en: '1 century = 100 years; 1 decade = 10 years.',
        },
      },
      {
        id: 'y4-c4-fc3',
        front: {
          bm: 'Hitung 6 minggu 4 hari - 2 minggu 6 hari.',
          en: 'Calculate 6 weeks 4 days - 2 weeks 6 days.',
        },
        frontMath: '6 weeks 4 days - 2 weeks 6 days',
        back: {
          bm: '3 minggu 5 hari (5 minggu 11 hari - 2 minggu 6 hari)',
          en: '3 weeks 5 days (5 weeks 11 days - 2 weeks 6 days)',
        },
      },
      {
        id: 'y4-c4-fc4',
        front: {
          bm: 'Hitung 3 × 2 dekad 6 tahun.',
          en: 'Calculate 3 × 2 decades 6 years.',
        },
        frontMath: '3 × 2 decades 6 years',
        back: {
          bm: '7 dekad 8 tahun (6 dekad 18 tahun)',
          en: '7 decades 8 years (6 decades 18 years)',
        },
      },
    ],
    quiz: [
      {
        id: 'y4-c4-q1',
        tpLevel: 2,
        prompt: {
          bm: 'Tukarkan Jam 2115 kepada sistem 12 jam.',
          en: 'Convert 2115 hours to the 12-hour system.',
        },
        options: [
          { bm: '9:15 a.m.', en: '9:15 a.m.' },
          { bm: '9:15 p.m.', en: '9:15 p.m.' },
          { bm: '10:15 p.m.', en: '10:15 p.m.' },
          { bm: '11:15 p.m.', en: '11:15 p.m.' },
        ],
        correctIndex: 1,
        explanation: {
          bm: '21 - 12 = 9, dan kerana jam ≥ 12 ia ialah waktu malam (p.m.): 9:15 p.m.',
          en: '21 - 12 = 9, and since hours ≥ 12 it is p.m.: 9:15 p.m.',
        },
      },
      {
        id: 'y4-c4-q2',
        tpLevel: 3,
        prompt: {
          bm: 'Sebuah kereta api bertolak pada Jam 1035 dan tiba di destinasi pada Jam 1410 hari yang sama. Berapakah tempoh perjalanan itu?',
          en: 'A train departs at 1035 hours and arrives at 1410 hours on the same day. What is the journey duration?',
        },
        options: [
          { bm: '3 jam 25 minit', en: '3 hours 25 minutes' },
          { bm: '3 jam 35 minit', en: '3 hours 35 minutes' },
          { bm: '3 jam 45 minit', en: '3 hours 45 minutes' },
          { bm: '4 jam 25 minit', en: '4 hours 25 minutes' },
        ],
        correctIndex: 1,
        explanation: {
          bm: '14 jam 10 min = 13 jam 70 min. Tolak 10 jam 35 min memberi 3 jam 35 minit.',
          en: '14 h 10 min = 13 h 70 min. Subtracting 10 h 35 min gives 3 hours 35 minutes.',
        },
      },
      {
        id: 'y4-c4-q3',
        tpLevel: 4,
        prompt: {
          bm: 'Hitung 6 minggu 4 hari - 2 minggu 6 hari.',
          en: 'Calculate 6 weeks 4 days - 2 weeks 6 days.',
        },
        options: [
          { bm: '3 minggu 2 hari', en: '3 weeks 2 days' },
          { bm: '3 minggu 5 hari', en: '3 weeks 5 days' },
          { bm: '4 minggu 2 hari', en: '4 weeks 2 days' },
          { bm: '4 minggu 5 hari', en: '4 weeks 5 days' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Pinjam 1 minggu (7 hari): 5 minggu 11 hari - 2 minggu 6 hari = 3 minggu 5 hari.',
          en: 'Borrow 1 week (7 days): 5 weeks 11 days - 2 weeks 6 days = 3 weeks 5 days.',
        },
      },
      {
        id: 'y4-c4-q4',
        tpLevel: 4,
        prompt: {
          bm: 'Hitung 3 × 2 dekad 6 tahun.',
          en: 'Calculate 3 × 2 decades 6 years.',
        },
        options: [
          { bm: '6 dekad 8 tahun', en: '6 decades 8 years' },
          { bm: '7 dekad 6 tahun', en: '7 decades 6 years' },
          { bm: '7 dekad 8 tahun', en: '7 decades 8 years' },
          { bm: '8 dekad 8 tahun', en: '8 decades 8 years' },
        ],
        correctIndex: 2,
        explanation: {
          bm: '3 × 2 dekad = 6 dekad; 3 × 6 tahun = 18 tahun = 1 dekad 8 tahun. Jumlah = 7 dekad 8 tahun.',
          en: '3 × 2 decades = 6 decades; 3 × 6 years = 18 years = 1 decade 8 years. Total = 7 decades 8 years.',
        },
      },
      {
        id: 'y4-c4-q5',
        tpLevel: 5,
        prompt: {
          bm: 'Hitung 3 abad 60 tahun ÷ 8.',
          en: 'Calculate 3 centuries 60 years ÷ 8.',
        },
        options: [
          { bm: '4 dekad 2 tahun', en: '4 decades 2 years' },
          { bm: '4 dekad 5 tahun', en: '4 decades 5 years' },
          { bm: '4 dekad 8 tahun', en: '4 decades 8 years' },
          { bm: '5 dekad 5 tahun', en: '5 decades 5 years' },
        ],
        correctIndex: 1,
        explanation: {
          bm: '3 abad 60 tahun = 360 tahun. 360 ÷ 8 = 45 tahun = 4 dekad 5 tahun.',
          en: '3 centuries 60 years = 360 years. 360 ÷ 8 = 45 years = 4 decades 5 years.',
        },
      },
    ],
  },
  {
    id: 'y4-c5',
    year: 4,
    strandId: 'measurement',
    kssrArea: 'measurement-geometry',
    labId: 'measurement',
    dskpCode: '5.1 – 5.4',
    title: {
      bm: 'Ukuran & Sukatan: mm, cm, m, km, g, kg, ml, l',
      en: 'Measurement: mm, cm, m, km, g, kg, ml, l',
    },
    subtitle: {
      bm: 'Penukaran unit panjang mm-cm-m-km, jisim g-kg, isi padu ml-l, dan operasi bergabung.',
      en: 'Unit conversions across mm-cm-m-km, g-kg, ml-l, and combined operations.',
    },
    learningObjectives: [
      {
        bm: 'Menukar unit panjang antara milimeter (mm), sentimeter (cm), meter (m), dan kilometer (km).',
        en: 'Convert length units among millimetres (mm), centimetres (cm), metres (m), and kilometres (km).',
      },
      {
        bm: 'Menambah, menolak, mendarab, dan membahagi ukuran panjang, jisim, dan isi padu cecair.',
        en: 'Add, subtract, multiply, and divide measurements of length, mass, and liquid volume.',
      },
      {
        bm: 'Menyelesaikan masalah harian pelbagai langkah melibatkan sukatan metrik.',
        en: 'Solve multi-step daily problems involving metric measurements.',
      },
    ],
    estimatedMinutes: 35,
    notes: [
      {
        id: 'y4-c5-n1',
        heading: {
          bm: 'Tangga Penukaran Unit Panjang, Jisim & Isi Padu',
          en: 'Conversion Ladder for Length, Mass & Volume',
        },
        body: {
          bm: 'Tahun 4 memperkenalkan milimeter (mm) bagi ukuran sangat kecil dan kilometer (km) bagi jarak jauh. Darab apabila menukar ke unit lebih kecil dan bahagi apabila menukar ke unit lebih besar.',
          en: 'Year 4 introduces millimetres (mm) for tiny lengths and kilometres (km) for long distances. Multiply when converting to a smaller unit and divide when converting to a larger unit.',
        },
        formula: '1 km = 1 000 m | 1 m = 100 cm | 1 cm = 10 mm',
        table: {
          headers: [
            { bm: 'Penukaran', en: 'Conversion' },
            { bm: 'Operasi', en: 'Operation' },
            { bm: 'Contoh', en: 'Example' },
          ],
          rows: [
            ['cm ↔ mm', '× 10 / ÷ 10', '9 cm 6 mm = 96 mm'],
            ['m ↔ cm', '× 100 / ÷ 100', '5 m 40 cm = 540 cm'],
            ['km ↔ m', '× 1 000 / ÷ 1 000', '8 km 450 m = 8 450 m'],
            ['kg ↔ g; l ↔ ml', '× 1 000 / ÷ 1 000', '2 l 450 ml = 2 450 ml'],
          ],
        },
      },
      {
        id: 'y4-c5-n2',
        heading: {
          bm: 'Operasi Tambah, Tolak, Darab & Bahagi Sukatan',
          en: 'Four Operations on Measurements',
        },
        body: {
          bm: 'Dalam operasi bergabung melibatkan unit berlainan, samakan unit kepada unit terkecil atau asingkan mengikut lajur unit, dan kumpul semula setiap 10 mm → 1 cm atau 1 000 m → 1 km.',
          en: 'In combined operations with mixed units, convert to the smallest unit or work column-by-column, regrouping every 10 mm → 1 cm or 1 000 m → 1 km.',
        },
        formula: '8 km 450 m + 3 km 820 m - 4 km 900 m = 7 km 370 m',
        keyPoints: [
          {
            bm: 'Semasa membahagi kg dan g atau l dan ml, tukar keseluruhan nilai kepada g atau ml dahulu.',
            en: 'When dividing kg and g or l and ml, convert the whole value to g or ml first.',
          },
          {
            bm: 'Berikan perhatian kepada unit yang dikehendaki pada jawapan akhir.',
            en: 'Check which unit the question asks for in the final answer.',
          },
        ],
      },
      {
        id: 'y4-c5-n3',
        heading: {
          bm: 'Menukar Jisim dan Isi Padu Cecair dalam Perpuluhan & Pecahan',
          en: 'Unit Conversions Across Metric Scales in Daily Problems',
        },
        body: {
          bm: 'Pastikan bahagian unit kecil ditulis dengan bilangan digit yang betul apabila digabungkan: 1 digit untuk mm (daripada cm), 2 digit untuk cm (daripada m), dan 3 digit untuk m, g, dan ml (daripada km, kg, dan l).',
          en: 'Ensure the smaller unit carries the right digit width when combined: 1 digit for mm (from cm), 2 digits for cm (from m), and 3 digits for m, g, and ml (from km, kg, and l).',
        },
        formula: '1 kg = 1 000 g | 1 l = 1 000 ml',
        keyPoints: [
          {
            bm: 'Contoh: 4 kg 50 g = 4 050 g (bukan 450 g atau 4 500 g).',
            en: 'Example: 4 kg 50 g = 4 050 g (not 450 g or 4 500 g).',
          },
          {
            bm: 'Untuk mencari baki sasaran jarak atau jisim, hitung jumlah yang telah dicapai dahulu sebelum menolak daripada sasaran.',
            en: 'To find a remaining target distance or mass, compute the achieved total first before subtracting from the target.',
          },
        ],
      },
    ],
    workedExamples: [
      {
        id: 'y4-c5-ex1',
        title: {
          bm: 'Operasi Bergabung Jarak (km dan m)',
          en: 'Combined Distance Operations (km and m)',
        },
        problem: {
          bm: 'Hitung 8 km 450 m + 3 km 820 m - 4 km 900 m.',
          en: 'Calculate 8 km 450 m + 3 km 820 m - 4 km 900 m.',
        },
        problemMath: '8 km 450 m + 3 km 820 m - 4 km 900 m',
        tpLevel: 3,
        steps: [
          {
            title: {
              bm: 'Tukar semua kepada meter untuk pengiraan tepat',
              en: 'Convert all distances into metres',
            },
            math: '8 450 m + 3 820 m = 12 270 m',
            explanation: {
              bm: '12 270 m bersamaan 12 km 270 m.',
              en: '12 270 m equals 12 km 270 m.',
            },
          },
          {
            title: {
              bm: 'Tolak 4 900 m dan tukar semula ke km dan m',
              en: 'Subtract 4 900 m and convert back to km and m',
            },
            math: '12 270 m - 4 900 m = 7 370 m = 7 km 370 m',
            explanation: {
              bm: '7 370 m dibahagikan dengan 1 000 menjadi 7 km 370 m.',
              en: '7 370 m divided by 1 000 gives 7 km 370 m.',
            },
          },
        ],
        finalAnswer: {
          bm: '7 km 370 m',
          en: '7 km 370 m',
        },
        finalMath: '7 km 370 m',
      },
      {
        id: 'y4-c5-ex2',
        title: {
          bm: 'Darab Panjang (cm dan mm) & Bahagi Jisim',
          en: 'Multiplying Length (cm, mm) & Dividing Mass',
        },
        problem: {
          bm: 'Hitung (a) 5 × 14 cm 8 mm dan (b) 6 kg 300 g ÷ 9.',
          en: 'Calculate (a) 5 × 14 cm 8 mm and (b) 6 kg 300 g ÷ 9.',
        },
        problemMath: '5 × 14 cm 8 mm | 6 kg 300 g ÷ 9',
        tpLevel: 4,
        steps: [
          {
            title: {
              bm: 'Selesaikan (a) dengan menukar setiap 10 mm kepada 1 cm',
              en: 'Solve (a) converting every 10 mm into 1 cm',
            },
            math: '5 × 148 mm = 740 mm = 74 cm',
            explanation: {
              bm: '5 × 14 cm = 70 cm dan 5 × 8 mm = 40 mm = 4 cm; jumlah = 74 cm.',
              en: '5 × 14 cm = 70 cm and 5 × 8 mm = 40 mm = 4 cm; total = 74 cm.',
            },
          },
          {
            title: {
              bm: 'Selesaikan (b) dalam gram',
              en: 'Solve (b) in grams',
            },
            math: '6 300 g ÷ 9 = 700 g',
            explanation: {
              bm: '63 ÷ 9 = 7, maka 6 300 g ÷ 9 = 700 g.',
              en: '63 ÷ 9 = 7, so 6 300 g ÷ 9 = 700 g.',
            },
          },
        ],
        finalAnswer: {
          bm: '(a) 74 cm; (b) 700 g',
          en: '(a) 74 cm; (b) 700 g',
        },
        finalMath: '74 cm; 700 g',
      },
    ],
    tips: [
      {
        id: 'y4-c5-t1',
        kind: 'tip',
        title: {
          bm: 'Hafal Faktor 10, 100, 1 000 untuk Panjang',
          en: 'Remember 10, 100, 1 000 for Length',
        },
        content: {
          bm: 'Dari mm → cm (÷10), cm → m (÷100), m → km (÷1 000). Bilangan sifar meningkat satu demi satu dari kiri tangga ke kanan tangga.',
          en: 'From mm → cm (÷10), cm → m (÷100), m → km (÷1 000). The number of zeros steps up by one at each level.',
        },
      },
      {
        id: 'y4-c5-t2',
        kind: 'mistake',
        title: {
          bm: 'Menganggap 1 cm = 100 mm',
          en: 'Thinking 1 cm = 100 mm',
        },
        content: {
          bm: 'Lihat pembaris sekolah anda: hanya ada 10 senggatan kecil di antara 0 cm dan 1 cm! Jadi 1 cm = 10 mm, bukan 100 mm.',
          en: 'Check your school ruler: there are only 10 tiny ticks between 0 cm and 1 cm! So 1 cm = 10 mm, not 100 mm.',
        },
        example: '1 cm = 10 mm',
      },
      {
        id: 'y4-c5-t3',
        kind: 'kbat',
        title: {
          bm: 'Baki Sasaran Larian',
          en: 'Finding Remaining Distance Target',
        },
        content: {
          bm: 'Jika seorang pelari berlatih 2 km 400 m sehari selama 5 hari, jumlah jaraknya ialah 5 × 2 400 m = 12 000 m = 12 km. Untuk mencapai sasaran 15 km, baki jarak ialah 3 km.',
          en: 'If a runner runs 2 km 400 m daily for 5 days, total distance is 5 × 2 400 m = 12 000 m = 12 km. To reach a 15 km goal, 3 km remains.',
        },
      },
    ],
    flashcards: [
      {
        id: 'y4-c5-fc1',
        front: {
          bm: 'Tukarkan 9 cm 6 mm kepada mm.',
          en: 'Convert 9 cm 6 mm to mm.',
        },
        frontMath: '9 cm 6 mm',
        back: {
          bm: '96 mm',
          en: '96 mm',
        },
        backMath: '96 mm',
      },
      {
        id: 'y4-c5-fc2',
        front: {
          bm: 'Hitung 12 km 350 m - 5 km 780 m.',
          en: 'Calculate 12 km 350 m - 5 km 780 m.',
        },
        frontMath: '12 km 350 m - 5 km 780 m',
        back: {
          bm: '6 km 570 m',
          en: '6 km 570 m',
        },
        backMath: '6 km 570 m',
      },
      {
        id: 'y4-c5-fc3',
        front: {
          bm: 'Berapakah 4 × 2 l 450 ml?',
          en: 'What is 4 × 2 l 450 ml?',
        },
        frontMath: '4 × 2 l 450 ml',
        back: {
          bm: '9 l 800 ml (9 800 ml)',
          en: '9 l 800 ml (9 800 ml)',
        },
        backMath: '9 l 800 ml',
      },
      {
        id: 'y4-c5-fc4',
        front: {
          bm: 'Hitung 8 kg 100 g ÷ 6.',
          en: 'Calculate 8 kg 100 g ÷ 6.',
        },
        frontMath: '8 kg 100 g ÷ 6',
        back: {
          bm: '1 kg 350 g (1 350 g)',
          en: '1 kg 350 g (1 350 g)',
        },
        backMath: '1 kg 350 g',
      },
    ],
    quiz: [
      {
        id: 'y4-c5-q1',
        tpLevel: 2,
        prompt: {
          bm: 'Tukarkan 9 cm 6 mm kepada milimeter (mm).',
          en: 'Convert 9 cm 6 mm into millimetres (mm).',
        },
        promptMath: '9 cm 6 mm',
        options: [
          { bm: '15 mm', en: '15 mm' },
          { bm: '96 mm', en: '96 mm' },
          { bm: '906 mm', en: '906 mm' },
          { bm: '960 mm', en: '960 mm' },
        ],
        correctIndex: 1,
        explanation: {
          bm: '9 cm = 9 × 10 = 90 mm. 90 mm + 6 mm = 96 mm.',
          en: '9 cm = 9 × 10 = 90 mm. 90 mm + 6 mm = 96 mm.',
        },
      },
      {
        id: 'y4-c5-q2',
        tpLevel: 3,
        prompt: {
          bm: 'Hitung 12 km 350 m - 5 km 780 m.',
          en: 'Calculate 12 km 350 m - 5 km 780 m.',
        },
        promptMath: '12 km 350 m - 5 km 780 m',
        options: [
          { bm: '6 km 570 m', en: '6 km 570 m' },
          { bm: '6 km 670 m', en: '6 km 670 m' },
          { bm: '7 km 430 m', en: '7 km 430 m' },
          { bm: '7 km 570 m', en: '7 km 570 m' },
        ],
        correctIndex: 0,
        explanation: {
          bm: '12 350 m - 5 780 m = 6 570 m = 6 km 570 m.',
          en: '12 350 m - 5 780 m = 6 570 m = 6 km 570 m.',
        },
      },
      {
        id: 'y4-c5-q3',
        tpLevel: 4,
        prompt: {
          bm: 'Setiap tong mengandungi 2 l 450 ml air mineral. Berapakah jumlah isi padu air dalam 4 buah tong yang sama?',
          en: 'Each container holds 2 l 450 ml of mineral water. What is the total volume of water in 4 identical containers?',
        },
        promptMath: '4 × 2 l 450 ml',
        options: [
          { bm: '8 l 800 ml', en: '8 l 800 ml' },
          { bm: '9 l 600 ml', en: '9 l 600 ml' },
          { bm: '9 l 800 ml', en: '9 l 800 ml' },
          { bm: '10 l 200 ml', en: '10 l 200 ml' },
        ],
        correctIndex: 2,
        explanation: {
          bm: '4 × 2 450 ml = 9 800 ml = 9 l 800 ml.',
          en: '4 × 2 450 ml = 9 800 ml = 9 l 800 ml.',
        },
      },
      {
        id: 'y4-c5-q4',
        tpLevel: 4,
        prompt: {
          bm: '8 kg 100 g tepung dibahagi sama banyak ke dalam 6 buah beg. Berapakah jisim tepung dalam setiap beg?',
          en: '8 kg 100 g of flour is divided equally into 6 bags. What is the mass of flour in each bag?',
        },
        promptMath: '8 kg 100 g ÷ 6',
        options: [
          { bm: '1 kg 250 g', en: '1 kg 250 g' },
          { bm: '1 kg 350 g', en: '1 kg 350 g' },
          { bm: '1 kg 450 g', en: '1 kg 450 g' },
          { bm: '1 kg 500 g', en: '1 kg 500 g' },
        ],
        correctIndex: 1,
        explanation: {
          bm: '8 100 g ÷ 6 = 1 350 g = 1 kg 350 g.',
          en: '8 100 g ÷ 6 = 1 350 g = 1 kg 350 g.',
        },
      },
      {
        id: 'y4-c5-q5',
        tpLevel: 5,
        prompt: {
          bm: 'Hafiz berlari sejauh 2 km 400 m setiap hari selama 5 hari. Jika sasaran mingguannya ialah 15 km, berapa jauh lagikah yang perlu dilari oleh Hafiz?',
          en: 'Hafiz jogs 2 km 400 m every day for 5 days. If his weekly target is 15 km, how much further must he jog?',
        },
        options: [
          { bm: '2 km', en: '2 km' },
          { bm: '2 km 600 m', en: '2 km 600 m' },
          { bm: '3 km', en: '3 km' },
          { bm: '3 km 400 m', en: '3 km 400 m' },
        ],
        correctIndex: 2,
        explanation: {
          bm: 'Jarak 5 hari = 5 × 2 400 m = 12 000 m = 12 km. Baki = 15 km - 12 km = 3 km.',
          en: '5-day distance = 5 × 2 400 m = 12 000 m = 12 km. Remaining = 15 km - 12 km = 3 km.',
        },
      },
    ],
  },
  {
    id: 'y4-c6',
    year: 4,
    strandId: 'geometry',
    kssrArea: 'measurement-geometry',
    labId: 'geometry',
    dskpCode: '6.1 – 6.5',
    title: {
      bm: 'Ruang: Sudut, Garis, Perimeter, Luas & Isi Padu',
      en: 'Space: Angles, Lines, Perimeter, Area & Volume',
    },
    subtitle: {
      bm: 'Sudut tirus/tegak/cakah, garis selari & serenjang, perimeter, luas segi tiga, dan isi padu kuboid.',
      en: 'Acute/right/obtuse angles, parallel & perpendicular lines, perimeter, triangle area, and cuboid volume.',
    },
    learningObjectives: [
      {
        bm: 'Mengenal dan menamakan sudut tegak, sudut tirus, dan sudut cakah pada bentuk 2D.',
        en: 'Identify and name right angles, acute angles, and obtuse angles on 2D shapes.',
      },
      {
        bm: 'Mengenal pasti garis selari dan garis serenjang dalam persekitaran dan rajah.',
        en: 'Recognize parallel lines and perpendicular lines in diagrams and daily life.',
      },
      {
        bm: 'Menghitung perimeter poligon serta luas segi empat sama, segi empat tepat, dan segi tiga bersudut tegak.',
        en: 'Calculate perimeter of polygons and area of squares, rectangles, and right-angled triangles.',
      },
      {
        bm: 'Menghitung isi padu kubus dan kuboid menggunakan rumus panjang × lebar × tinggi.',
        en: 'Calculate volume of cubes and cuboids using length × width × height.',
      },
    ],
    estimatedMinutes: 40,
    notes: [
      {
        id: 'y4-c6-n1',
        heading: {
          bm: 'Sudut dan Garis Selari vs Garis Serenjang',
          en: 'Angles and Parallel vs Perpendicular Lines',
        },
        body: {
          bm: 'Garis selari ialah dua atau lebih garis lurus yang sentiasa sama jarak antaranya dan tidak pernah bersilang walaupun dipanjangkan. Garis serenjang ialah dua garis lurus yang bersilang tepat pada sudut tegak 90°.',
          en: 'Parallel lines are two or more straight lines that remain the same distance apart and never intersect even when extended. Perpendicular lines are two straight lines that intersect at an exact 90° right angle.',
        },
        keyPoints: [
          {
            bm: 'Sudut tirus: < 90° | Sudut tegak: tepat 90° | Sudut cakah: > 90° dan < 180°.',
            en: 'Acute angle: < 90° | Right angle: exactly 90° | Obtuse angle: > 90° and < 180°.',
          },
          {
            bm: 'Contoh garis selari: rel kereta api; contoh garis serenjang: penjuru buku atau tiang bendera dengan lantai rata.',
            en: 'Parallel example: railway tracks; perpendicular example: book corner or a vertical flagpole meeting flat ground.',
          },
        ],
      },
      {
        id: 'y4-c6-n2',
        heading: {
          bm: 'Rumus Perimeter dan Luas Bentuk 2D',
          en: 'Perimeter and Area Formulas for 2D Shapes',
        },
        body: {
          bm: 'Perimeter ialah jumlah panjang kesemua sisi luar rajah. Luas segi empat tepat ialah panjang × lebar, manakala luas segi tiga ialah separuh daripada segi empat tepat yang mempunyai tapak dan tinggi yang sama.',
          en: 'Perimeter is the sum of all outer side lengths. Rectangle area is length × width, while triangle area is half of the rectangle sharing the same base and height.',
        },
        formula: 'Luas segi empat = p × l | Luas segi tiga = frac(1,2) × tapak × tinggi',
        table: {
          headers: [
            { bm: 'Bentuk / Ukuran', en: 'Shape / Measure' },
            { bm: 'Rumus', en: 'Formula' },
            { bm: 'Unit Piawai', en: 'Standard Unit' },
          ],
          rows: [
            ['Perimeter', 'Jumlah sisi luar / Sum of outer sides', 'cm, m'],
            ['Luas Segi Empat / Rectangle Area', 'panjang × lebar', 'cm^2, m^2'],
            ['Luas Segi Tiga / Triangle Area', 'frac(1,2) × tapak × tinggi', 'cm^2, m^2'],
            ['Isi Padu Kubus/Kuboid / Volume', 'panjang × lebar × tinggi', 'cm^3, m^3'],
          ],
        },
      },
      {
        id: 'y4-c6-n3',
        heading: {
          bm: 'Isi Padu Kubus dan Kuboid',
          en: 'Volume of Cubes and Cuboids',
        },
        body: {
          bm: 'Isi padu ialah ruang 3D yang diisi oleh sesuatu objek dan diukur dalam unit padu (cm^3 atau m^3). Bagi kubus yang semua sisinya sama panjang s, isi padunya ialah s × s × s.',
          en: 'Volume is the 3D space occupied by an object and is measured in cubic units (cm^3 or m^3). For a cube whose edges all equal s, the volume is s × s × s.',
        },
        formula: 'Isi padu kuboid = panjang × lebar × tinggi',
      },
    ],
    workedExamples: [
      {
        id: 'y4-c6-ex1',
        title: {
          bm: 'Luas Segi Tiga Bersudut Tegak',
          en: 'Area of a Right-Angled Triangle',
        },
        problem: {
          bm: 'Sebuah segi tiga bersudut tegak mempunyai tapak 10 cm dan tinggi 6 cm. Hitung luasnya.',
          en: 'A right-angled triangle has a base of 10 cm and a height of 6 cm. Calculate its area.',
        },
        problemMath: 'frac(1,2) × 10 cm × 6 cm',
        tpLevel: 3,
        steps: [
          {
            title: {
              bm: 'Gantikan nilai tapak dan tinggi ke dalam rumus',
              en: 'Substitute base and height into the formula',
            },
            math: 'Luas = frac(1,2) × 10 × 6',
            explanation: {
              bm: 'frac(1,2) × 10 = 5, kemudian 5 × 6 = 30.',
              en: 'frac(1,2) × 10 = 5, then 5 × 6 = 30.',
            },
          },
        ],
        finalAnswer: {
          bm: '30 cm^2',
          en: '30 cm^2',
        },
        finalMath: '30 cm^2',
      },
      {
        id: 'y4-c6-ex2',
        title: {
          bm: 'Isi Padu Kuboid',
          en: 'Volume of a Cuboid',
        },
        problem: {
          bm: 'Sebuah kotak kuboid berukuran panjang 8 cm, lebar 5 cm, dan tinggi 4 cm. Hitung isi padu kotak itu.',
          en: 'A cuboid box measures 8 cm long, 5 cm wide, and 4 cm high. Find its volume.',
        },
        problemMath: '8 cm × 5 cm × 4 cm',
        tpLevel: 4,
        steps: [
          {
            title: {
              bm: 'Darab panjang, lebar, dan tinggi',
              en: 'Multiply length, width, and height',
            },
            math: '8 × 5 × 4 = 40 × 4 = 160 cm^3',
            explanation: {
              bm: 'Luas tapak = 8 × 5 = 40 cm^2, kemudian darab tinggi 4 cm menjadi 160 cm^3.',
              en: 'Base area = 8 × 5 = 40 cm^2, then multiply by height 4 cm to get 160 cm^3.',
            },
          },
        ],
        finalAnswer: {
          bm: '160 cm^3',
          en: '160 cm^3',
        },
        finalMath: '160 cm^3',
      },
    ],
    tips: [
      {
        id: 'y4-c6-t1',
        kind: 'tip',
        title: {
          bm: 'Semak Pangkat Unit: cm, cm^2, cm^3',
          en: 'Check Unit Powers: cm, cm^2, cm^3',
        },
        content: {
          bm: 'Panjang/perimeter adalah 1D (cm), luas adalah 2D (cm^2), dan isi padu adalah 3D (cm^3). Bilangan dimensi sentiasa sepadan dengan eksponen unit.',
          en: 'Length/perimeter is 1D (cm), area is 2D (cm^2), and volume is 3D (cm^3). The dimension matches the exponent on the unit.',
        },
      },
      {
        id: 'y4-c6-t2',
        kind: 'mistake',
        title: {
          bm: 'Lupa Mendarab frac(1,2) untuk Luas Segi Tiga',
          en: 'Forgetting frac(1,2) in Triangle Area',
        },
        content: {
          bm: 'Luas segi tiga ialah separuh daripada segi empat tepat. Jangan lupa membahagi hasil darab tapak × tinggi dengan 2!',
          en: 'A triangle’s area is half of a rectangle. Never forget to divide base × height by 2!',
        },
        example: 'frac(1,2) × 12 × 7 = 42 cm^2',
      },
      {
        id: 'y4-c6-t3',
        kind: 'kbat',
        title: {
          bm: 'Mencari Luas daripada Perimeter Segi Empat Sama',
          en: 'Finding Area Given a Square’s Perimeter',
        },
        content: {
          bm: 'Jika perimeter segi empat sama ialah 36 cm, bahagikan dengan 4 dahulu untuk mendapat panjang satu sisi (9 cm), kemudian darabkan 9 × 9 = 81 cm^2.',
          en: 'If a square’s perimeter is 36 cm, divide by 4 first to find one side (9 cm), then multiply 9 × 9 = 81 cm^2.',
        },
        example: '36 ÷ 4 = 9 cm → 9 × 9 = 81 cm^2',
      },
    ],
    flashcards: [
      {
        id: 'y4-c6-fc1',
        front: {
          bm: 'Apakah perbezaan antara garis selari dengan garis serenjang?',
          en: 'What is the difference between parallel and perpendicular lines?',
        },
        back: {
          bm: 'Garis selari tidak pernah bersilang dan sama jarak; garis serenjang bersilang tepat pada sudut 90°.',
          en: 'Parallel lines never meet and stay equidistant; perpendicular lines intersect at 90°.',
        },
      },
      {
        id: 'y4-c6-fc2',
        front: {
          bm: 'Apakah rumus luas segi tiga?',
          en: 'What is the formula for the area of a triangle?',
        },
        back: {
          bm: 'frac(1,2) × tapak × tinggi',
          en: 'frac(1,2) × base × height',
        },
        backMath: 'frac(1,2) × b × h',
      },
      {
        id: 'y4-c6-fc3',
        front: {
          bm: 'Hitung isi padu kubus dengan panjang sisi 5 cm.',
          en: 'Calculate the volume of a cube with edge 5 cm.',
        },
        frontMath: '5 cm × 5 cm × 5 cm',
        back: {
          bm: '125 cm^3',
          en: '125 cm^3',
        },
        backMath: '125 cm^3',
      },
      {
        id: 'y4-c6-fc4',
        front: {
          bm: 'Kelaskan sudut 125°.',
          en: 'Classify a 125° angle.',
        },
        frontMath: '125°',
        back: {
          bm: 'Sudut cakah (antara 90° dan 180°).',
          en: 'Obtuse angle (between 90° and 180°).',
        },
      },
    ],
    quiz: [
      {
        id: 'y4-c6-q1',
        tpLevel: 2,
        prompt: {
          bm: 'Sudut manakah yang merupakan sudut cakah?',
          en: 'Which angle is an obtuse angle?',
        },
        options: [
          { bm: '45°', en: '45°' },
          { bm: '89°', en: '89°' },
          { bm: '90°', en: '90°' },
          { bm: '125°', en: '125°' },
        ],
        correctIndex: 3,
        explanation: {
          bm: 'Sudut cakah berukuran lebih daripada 90° dan kurang daripada 180°, iaitu 125°.',
          en: 'An obtuse angle measures greater than 90° and less than 180°, which is 125°.',
        },
      },
      {
        id: 'y4-c6-q2',
        tpLevel: 3,
        prompt: {
          bm: 'Dua garis lurus yang bersilang pada sudut 90° dikenali sebagai...',
          en: 'Two straight lines that intersect at an angle of 90° are called...',
        },
        options: [
          { bm: 'Garis selari', en: 'Parallel lines' },
          { bm: 'Garis serenjang', en: 'Perpendicular lines' },
          { bm: 'Garis melengkung', en: 'Curved lines' },
          { bm: 'Paksi simetri', en: 'Axis of symmetry' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Garis serenjang bertemu atau bersilang pada sudut tegak 90°.',
          en: 'Perpendicular lines meet or intersect at a 90° right angle.',
        },
      },
      {
        id: 'y4-c6-q3',
        tpLevel: 4,
        prompt: {
          bm: 'Hitung luas sebuah segi tiga yang mempunyai tapak 12 cm dan tinggi 7 cm.',
          en: 'Calculate the area of a triangle with base 12 cm and height 7 cm.',
        },
        promptMath: 'frac(1,2) × 12 cm × 7 cm',
        options: [
          { bm: '19 cm^2', en: '19 cm^2' },
          { bm: '38 cm^2', en: '38 cm^2' },
          { bm: '42 cm^2', en: '42 cm^2' },
          { bm: '84 cm^2', en: '84 cm^2' },
        ],
        correctIndex: 2,
        explanation: {
          bm: 'Luas = frac(1,2) × 12 × 7 = 6 × 7 = 42 cm^2.',
          en: 'Area = frac(1,2) × 12 × 7 = 6 × 7 = 42 cm^2.',
        },
      },
      {
        id: 'y4-c6-q4',
        tpLevel: 4,
        prompt: {
          bm: 'Perimeter sebuah segi empat sama ialah 36 cm. Berapakah luas segi empat sama itu?',
          en: 'The perimeter of a square is 36 cm. What is the area of the square?',
        },
        options: [
          { bm: '36 cm^2', en: '36 cm^2' },
          { bm: '72 cm^2', en: '72 cm^2' },
          { bm: '81 cm^2', en: '81 cm^2' },
          { bm: '144 cm^2', en: '144 cm^2' },
        ],
        correctIndex: 2,
        explanation: {
          bm: 'Panjang sisi = 36 ÷ 4 = 9 cm. Luas = 9 × 9 = 81 cm^2.',
          en: 'Side length = 36 ÷ 4 = 9 cm. Area = 9 × 9 = 81 cm^2.',
        },
      },
      {
        id: 'y4-c6-q5',
        tpLevel: 5,
        prompt: {
          bm: 'Sebuah kubus mempunyai panjang tepi 5 cm. Berapakah isi padunya?',
          en: 'A cube has an edge length of 5 cm. What is its volume?',
        },
        promptMath: '5^3',
        options: [
          { bm: '15 cm^3', en: '15 cm^3' },
          { bm: '25 cm^3', en: '25 cm^3' },
          { bm: '100 cm^3', en: '100 cm^3' },
          { bm: '125 cm^3', en: '125 cm^3' },
        ],
        correctIndex: 3,
        explanation: {
          bm: 'Isi padu kubus = 5 × 5 × 5 = 125 cm^3.',
          en: 'Volume of the cube = 5 × 5 × 5 = 125 cm^3.',
        },
      },
    ],
  },
  {
    id: 'y4-c7',
    year: 4,
    strandId: 'coordinates',
    kssrArea: 'relationship-algebra',
    labId: 'coordinates-ratio',
    dskpCode: '7.1 – 7.4',
    title: {
      bm: 'Koordinat, Nisbah & Kadaran',
      en: 'Coordinates, Ratio & Proportion',
    },
    subtitle: {
      bm: 'Satah Cartes sukuan pertama, nisbah 1:n, dan kaedah unitari bagi kadaran.',
      en: 'First-quadrant Cartesian plane, 1:n ratio, and unitary method for proportion.',
    },
    learningObjectives: [
      {
        bm: 'Mengenal pasti paksi-x, paksi-y, dan asalan (0, 0) serta menentukan koordinat pada sukuan pertama.',
        en: 'Identify the x-axis, y-axis, and origin (0, 0), and plot coordinates in the first quadrant.',
      },
      {
        bm: 'Mewakilkan hubungan antara dua kuantiti dalam nisbah 1:n (1:1 hingga 1:10, 1:100, 1:1 000).',
        en: 'Represent the relationship between two quantities in 1:n ratio form.',
      },
      {
        bm: 'Menentukan nilai yang belum diketahui menggunakan kaedah unitari bagi kadaran.',
        en: 'Determine unknown values using the unitary method for proportion.',
      },
    ],
    estimatedMinutes: 35,
    notes: [
      {
        id: 'y4-c7-n1',
        heading: {
          bm: 'Satah Cartes Sukuan Pertama',
          en: 'First-Quadrant Cartesian Plane',
        },
        body: {
          bm: 'Satah Cartes mempunyai dua paksi berserenjang: paksi mengufuk (paksi-x) dan paksi mencancang (paksi-y) yang bersilang di asalan O(0, 0). Koordinat suatu titik ditulis sebagai (x, y) di mana x ialah jarak dari paksi-y dan y ialah jarak dari paksi-x.',
          en: 'The Cartesian plane has two perpendicular axes: the horizontal x-axis and vertical y-axis intersecting at the origin O(0, 0). Point coordinates are written as (x, y) where x is distance along the x-axis and y is distance along the y-axis.',
        },
        formula: 'O(0, 0) | P(x, y)',
      },
      {
        id: 'y4-c7-n2',
        heading: {
          bm: 'Nisbah 1 : n',
          en: 'Ratio 1 : n',
        },
        body: {
          bm: 'Nisbah membandingkan dua kuantiti yang mempunyai unit ukuran yang sama dan ditulis menggunakan tanda titik bertindih (:). Pada Tahun 4, nisbah ditulis dalam bentuk 1 : n, seperti 1 : 4 atau 1 : 100. Urutan sebutan mesti mengikut susunan dalam soalan.',
          en: 'A ratio compares two quantities of the same kind using a colon (:). In Year 4, ratios take the form 1 : n, such as 1 : 4 or 1 : 100. The order of terms must match the order asked in the question.',
        },
        formula: '1 : 4 (1 bahagian kepada 4 bahagian)',
        keyPoints: [
          {
            bm: 'Nisbah tidak mempunyai unit apabila membandingkan kuantiti sejenis.',
            en: 'Ratios carry no units when comparing quantities of the same unit.',
          },
          {
            bm: 'Nisbah A kepada B (A : B) berbeza daripada B kepada A (B : A).',
            en: 'Ratio of A to B (A : B) differs from B to A (B : A).',
          },
        ],
      },
      {
        id: 'y4-c7-n3',
        heading: {
          bm: 'Kadaran dan Kaedah Unitari',
          en: 'Proportion and the Unitary Method',
        },
        body: {
          bm: 'Kaedah unitari menyelesaikan masalah kadaran dalam dua langkah mudah: (1) cari nilai bagi 1 unit dahulu melalui pembahagian, (2) darabkan nilai 1 unit itu dengan bilangan unit yang dikehendaki.',
          en: 'The unitary method solves proportion problems in two simple steps: (1) find the value of 1 unit first by dividing, (2) multiply that unit value by the desired number of units.',
        },
        formula: 'Nilai 1 unit = Jumlah ÷ Bilangan → Nilai k unit = Nilai 1 unit × k',
        table: {
          headers: [
            { bm: 'Bilangan Buku Nota', en: 'Number of Notebooks' },
            { bm: 'Harga (RM)', en: 'Cost (RM)' },
          ],
          rows: [
            ['5', '17.50'],
            ['1', '3.50'],
            ['8', '28.00'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        id: 'y4-c7-ex1',
        title: {
          bm: 'Koordinat dan Pergerakan pada Satah Cartes',
          en: 'Coordinates and Movements on the Cartesian Plane',
        },
        problem: {
          bm: 'Titik P berada pada (2, 5) dan titik Q pada (6, 5). Hitung jarak mengufuk dari P ke Q, dan nyatakan koordinat titik R yang berada 3 unit ke bawah dari Q.',
          en: 'Point P is at (2, 5) and Q is at (6, 5). Find the horizontal distance from P to Q, and state the coordinates of point R which is 3 units down from Q.',
        },
        problemMath: 'P(2, 5), Q(6, 5)',
        tpLevel: 3,
        steps: [
          {
            title: {
              bm: 'Cari jarak mengufuk dari P ke Q',
              en: 'Find the horizontal distance from P to Q',
            },
            math: '6 - 2 = 4 unit',
            explanation: {
              bm: 'Nilai y sama (5), jadi tolak koordinat-x untuk mendapat 4 unit ke kanan.',
              en: 'Both have y = 5, so subtract the x-coordinates to get 4 units right.',
            },
          },
          {
            title: {
              bm: 'Gerak 3 unit ke bawah dari Q(6, 5)',
              en: 'Move 3 units down from Q(6, 5)',
            },
            math: 'R(6, 5 - 3) = R(6, 2)',
            explanation: {
              bm: 'Bergerak ke bawah mengurangkan nilai y sebanyak 3 manakala x kekal 6.',
              en: 'Moving down decreases y by 3 while x remains 6.',
            },
          },
        ],
        finalAnswer: {
          bm: 'Jarak = 4 unit; R = (6, 2).',
          en: 'Distance = 4 units; R = (6, 2).',
        },
        finalMath: '4 unit; (6, 2)',
      },
      {
        id: 'y4-c7-ex2',
        title: {
          bm: 'Menyelesaikan Masalah dengan Kaedah Unitari',
          en: 'Solving Proportion with the Unitary Method',
        },
        problem: {
          bm: 'Harga 5 buah buku nota ialah RM 17.50. Hitung harga 8 buah buku nota yang sama.',
          en: '5 notebooks cost RM 17.50. Find the cost of 8 identical notebooks.',
        },
        problemMath: '5 buku → RM 17.50 | 8 buku → ?',
        tpLevel: 4,
        steps: [
          {
            title: {
              bm: 'Cari harga 1 buah buku nota (1 unit)',
              en: 'Find the price of 1 notebook (1 unit)',
            },
            math: 'RM 17.50 ÷ 5 = RM 3.50',
            explanation: {
              bm: 'Bahagikan jumlah harga dengan 5 untuk mendapat harga seunit.',
              en: 'Divide the total cost by 5 to get the unit price.',
            },
          },
          {
            title: {
              bm: 'Darab harga seunit dengan 8',
              en: 'Multiply unit price by 8',
            },
            math: 'RM 3.50 × 8 = RM 28.00',
            explanation: {
              bm: '3 × 8 = 24 dan 0.50 × 8 = 4, jumlah = RM 28.00.',
              en: '3 × 8 = 24 and 0.50 × 8 = 4, total = RM 28.00.',
            },
          },
        ],
        finalAnswer: {
          bm: 'RM 28.00',
          en: 'RM 28.00',
        },
        finalMath: 'RM 28.00',
      },
    ],
    tips: [
      {
        id: 'y4-c7-t1',
        kind: 'tip',
        title: {
          bm: 'Cari Nilai 1 Unit Terlebih Dahulu',
          en: 'Always Find 1 Unit First',
        },
        content: {
          bm: 'Walaupun bilangan sasaran bukan gandaan nombor asal (seperti 7 pen kepada 4 pen), kaedah unitari sentiasa berkesan kerana anda turun ke 1 unit dahulu.',
          en: 'Even when the target quantity is not a multiple of the original count (e.g. 7 pens to 4 pens), the unitary method always works by stepping down to 1 unit first.',
        },
        example: '7 pen = RM 14.70 → 1 pen = RM 2.10 → 4 pen = RM 8.40',
      },
      {
        id: 'y4-c7-t2',
        kind: 'mistake',
        title: {
          bm: 'Terbalikkan Urutan Nisbah',
          en: 'Reversing the Order of a Ratio',
        },
        content: {
          bm: 'Jika soalan bertanya "nisbah guli merah kepada guli biru", nilai merah mesti di kiri dan biru di kanan. Menulis 6 : 1 apabila merah = 1 dan biru = 6 adalah salah.',
          en: 'If asked for "the ratio of red marbles to blue marbles", red goes on the left and blue on the right. Writing 6 : 1 when red = 1 and blue = 6 is wrong.',
        },
      },
      {
        id: 'y4-c7-t3',
        kind: 'kbat',
        title: {
          bm: 'Menskala Resepi Menggunakan Nisbah',
          en: 'Scaling Recipes with Ratio',
        },
        content: {
          bm: 'Jika nisbah cawan gula kepada tepung ialah 1 : 4, penggunaan 3 cawan gula bermakna kita mendarab kedua-dua belah nisbah dengan 3, menghasilkan 3 : 12 (12 cawan tepung).',
          en: 'If the ratio of sugar to flour cups is 1 : 4, using 3 cups of sugar scales both parts by 3, giving 3 : 12 (12 cups of flour).',
        },
        example: '1 : 4 = 3 : 12',
      },
    ],
    flashcards: [
      {
        id: 'y4-c7-fc1',
        front: {
          bm: 'Apakah koordinat titik asalan pada satah Cartes?',
          en: 'What are the coordinates of the origin on a Cartesian plane?',
        },
        back: {
          bm: '(0, 0)',
          en: '(0, 0)',
        },
        backMath: '(0, 0)',
      },
      {
        id: 'y4-c7-fc2',
        front: {
          bm: 'Dari (3, 2), bergerak 4 unit ke kanan dan 5 unit ke atas. Apakah koordinat baharu?',
          en: 'From (3, 2), move 4 units right and 5 units up. What are the new coordinates?',
        },
        back: {
          bm: '(7, 7)',
          en: '(7, 7)',
        },
        backMath: '(7, 7)',
      },
      {
        id: 'y4-c7-fc3',
        front: {
          bm: 'Terdapat 1 biji epal merah dan 6 biji epal hijau. Nyatakan nisbah epal merah kepada epal hijau.',
          en: 'There is 1 red apple and 6 green apples. State the ratio of red apples to green apples.',
        },
        back: {
          bm: '1 : 6',
          en: '1 : 6',
        },
        backMath: '1 : 6',
      },
      {
        id: 'y4-c7-fc4',
        front: {
          bm: 'Jika 7 batang pen berharga RM 14.70, berapakah harga 4 batang pen?',
          en: 'If 7 pens cost RM 14.70, how much do 4 pens cost?',
        },
        back: {
          bm: 'RM 8.40 (1 pen = RM 2.10)',
          en: 'RM 8.40 (1 pen = RM 2.10)',
        },
        backMath: 'RM 8.40',
      },
    ],
    quiz: [
      {
        id: 'y4-c7-q1',
        tpLevel: 2,
        prompt: {
          bm: 'Apakah koordinat bagi titik asalan pada satah Cartes?',
          en: 'What are the coordinates of the origin on a Cartesian plane?',
        },
        options: [
          { bm: '(1, 1)', en: '(1, 1)' },
          { bm: '(0, 1)', en: '(0, 1)' },
          { bm: '(1, 0)', en: '(1, 0)' },
          { bm: '(0, 0)', en: '(0, 0)' },
        ],
        correctIndex: 3,
        explanation: {
          bm: 'Titik persilangan paksi-x dan paksi-y ialah asalan dengan koordinat (0, 0).',
          en: 'The intersection of the x-axis and y-axis is the origin at (0, 0).',
        },
      },
      {
        id: 'y4-c7-q2',
        tpLevel: 3,
        prompt: {
          bm: 'Sebuah robot bermula di (3, 2) lalu bergerak 4 unit ke kanan dan 5 unit ke atas. Apakah koordinat baharunya?',
          en: 'A robot starts at (3, 2) and moves 4 units right and 5 units up. What are its new coordinates?',
        },
        options: [
          { bm: '(7, 5)', en: '(7, 5)' },
          { bm: '(7, 7)', en: '(7, 7)' },
          { bm: '(8, 6)', en: '(8, 6)' },
          { bm: '(6, 7)', en: '(6, 7)' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'x = 3 + 4 = 7 dan y = 2 + 5 = 7, maka koordinat baharu ialah (7, 7).',
          en: 'x = 3 + 4 = 7 and y = 2 + 5 = 7, so the new coordinates are (7, 7).',
        },
      },
      {
        id: 'y4-c7-q3',
        tpLevel: 3,
        prompt: {
          bm: 'Di dalam sebuah kotak terdapat 1 biji guli merah dan 6 biji guli biru. Apakah nisbah bilangan guli merah kepada bilangan guli biru?',
          en: 'A box contains 1 red marble and 6 blue marbles. What is the ratio of red marbles to blue marbles?',
        },
        options: [
          { bm: '6 : 1', en: '6 : 1' },
          { bm: '1 : 7', en: '1 : 7' },
          { bm: '1 : 6', en: '1 : 6' },
          { bm: '1 : 5', en: '1 : 5' },
        ],
        correctIndex: 2,
        explanation: {
          bm: 'Bilangan guli merah ialah 1 dan guli biru ialah 6, maka nisbahnya ialah 1 : 6.',
          en: 'There is 1 red marble and 6 blue marbles, so the ratio is 1 : 6.',
        },
      },
      {
        id: 'y4-c7-q4',
        tpLevel: 4,
        prompt: {
          bm: 'Harga 7 batang pen ialah RM 14.70. Berapakah harga bagi 4 batang pen yang sama?',
          en: 'The price of 7 pens is RM 14.70. What is the price of 4 identical pens?',
        },
        options: [
          { bm: 'RM 6.30', en: 'RM 6.30' },
          { bm: 'RM 8.20', en: 'RM 8.20' },
          { bm: 'RM 8.40', en: 'RM 8.40' },
          { bm: 'RM 10.50', en: 'RM 10.50' },
        ],
        correctIndex: 2,
        explanation: {
          bm: '1 pen = RM 14.70 ÷ 7 = RM 2.10. Harga 4 pen = 4 × RM 2.10 = RM 8.40.',
          en: '1 pen = RM 14.70 ÷ 7 = RM 2.10. Cost of 4 pens = 4 × RM 2.10 = RM 8.40.',
        },
      },
      {
        id: 'y4-c7-q5',
        tpLevel: 5,
        prompt: {
          bm: 'Nisbah cawan gula kepada cawan tepung dalam satu adunan kek ialah 1 : 4. Jika 3 cawan gula digunakan, berapa cawankah tepung yang diperlukan?',
          en: 'The ratio of cups of sugar to cups of flour in a cake mix is 1 : 4. If 3 cups of sugar are used, how many cups of flour are needed?',
        },
        options: [
          { bm: '7 cawan', en: '7 cups' },
          { bm: '9 cawan', en: '9 cups' },
          { bm: '12 cawan', en: '12 cups' },
          { bm: '16 cawan', en: '16 cups' },
        ],
        correctIndex: 2,
        explanation: {
          bm: '1 bahagian = 3 cawan, jadi 4 bahagian tepung = 4 × 3 = 12 cawan.',
          en: '1 part = 3 cups, so 4 parts of flour = 4 × 3 = 12 cups.',
        },
      },
    ],
  },
  {
    id: 'y4-c8',
    year: 4,
    strandId: 'data',
    kssrArea: 'statistics-probability',
    labId: 'data-probability',
    dskpCode: '8.1 – 8.2',
    title: {
      bm: 'Pengurusan Data: Piktograf & Carta Palang',
      en: 'Data Handling: Pictographs & Bar Charts',
    },
    subtitle: {
      bm: 'Membina dan mentafsir piktograf serta carta palang mengufuk dan mencancang.',
      en: 'Constructing and interpreting pictographs and horizontal/vertical bar charts.',
    },
    learningObjectives: [
      {
        bm: 'Membina piktograf dan carta palang bagi data tak terkumpul dengan skala dan tajuk yang sesuai.',
        en: 'Construct pictographs and bar charts for ungrouped data with appropriate scales and titles.',
      },
      {
        bm: 'Mentafsir dan membanding maklumat daripada piktograf (termasuk separuh simbol) dan carta palang.',
        en: 'Interpret and compare information from pictographs (including half-icons) and bar charts.',
      },
      {
        bm: 'Menyelesaikan masalah harian berdasarkan perwakilan data piktograf dan carta palang.',
        en: 'Solve daily problems based on pictograph and bar chart displays.',
      },
    ],
    estimatedMinutes: 30,
    notes: [
      {
        id: 'y4-c8-n1',
        heading: {
          bm: 'Membina Piktograf dan Carta Palang',
          en: 'Constructing Pictographs and Bar Charts',
        },
        body: {
          bm: 'Setiap piktograf dan carta palang yang lengkap memerlukan empat komponen: (1) tajuk carta yang jelas, (2) label kategori pada paksi, (3) skala atau kekunci yang seragam (contohnya 1 simbol = 10 unit atau skala 0, 20, 40, 60), dan (4) palang atau simbol yang kemas serta sama lebar.',
          en: 'Every complete pictograph and bar chart requires four elements: (1) a clear title, (2) category labels on the axis, (3) a uniform key or scale (such as 1 icon = 10 items or scale 0, 20, 40, 60), and (4) evenly spaced bars or icons.',
        },
        keyPoints: [
          {
            bm: 'Separuh simbol dalam piktograf mewakili separuh daripada nilai kekunci.',
            en: 'A half-icon in a pictograph represents half of the key’s value.',
          },
          {
            bm: 'Carta palang boleh dilukis secara mencancang (menegak) atau mengufuk (melintang).',
            en: 'Bar charts can be drawn vertically (upright) or horizontally (sideways).',
          },
        ],
      },
      {
        id: 'y4-c8-n2',
        heading: {
          bm: 'Mentafsir Skala dan Nilai Tengah',
          en: 'Interpreting Scales and Midpoints',
        },
        body: {
          bm: 'Apabila hujung sesuatu palang berhenti tepat di tengah antara dua senggatan skala, nilainya ialah titik tengah antara kedua-dua nombor itu. Contohnya, di antara 40 dengan 60 ialah 50.',
          en: 'When a bar ends halfway between two scale marks, its value is the midpoint between those two numbers. For example, halfway between 40 and 60 is 50.',
        },
        table: {
          headers: [
            { bm: 'Hari', en: 'Day' },
            { bm: 'Pengunjung Perpustakaan', en: 'Library Visitors' },
          ],
          rows: [
            ['Isnin / Mon', '40'],
            ['Selasa / Tue', '55'],
            ['Rabu / Wed', '35'],
            ['Khamis / Thu', '60'],
            ['Jumaat / Fri', '50'],
          ],
        },
      },
      {
        id: 'y4-c8-n3',
        heading: {
          bm: 'Membanding dan Menjana Kesimpulan daripada Data',
          en: 'Comparing and Drawing Conclusions from Data',
        },
        body: {
          bm: 'Data daripada piktograf dan carta palang digunakan untuk mengenal pasti kategori tertinggi (mod), kategori terendah, jumlah keseluruhan, beza antara dua kategori, serta nilai kategori yang belum diketahui apabila jumlah diberi.',
          en: 'Data from pictographs and bar charts helps identify the highest category (mode), lowest category, overall total, difference between two categories, and any missing category value when the total is known.',
        },
        formula: 'Nilai Hilang = Jumlah Keseluruhan - Jumlah Kategori Diketahui',
        keyPoints: [
          {
            bm: 'Sentiasa semak unit pada kekunci piktograf atau skala paksi sebelum membuat perbandingan.',
            en: 'Always verify the pictograph key or axis scale before comparing values.',
          },
          {
            bm: 'Gunakan operasi tambah dan tolak untuk mengesahkan jumlah keseluruhan sepadan dengan setiap palang.',
            en: 'Use addition and subtraction to verify that individual bars sum to the overall total.',
          },
        ],
      },
    ],
    workedExamples: [
      {
        id: 'y4-c8-ex1',
        title: {
          bm: 'Mentafsir Data Carta Palang',
          en: 'Interpreting Bar Chart Data',
        },
        problem: {
          bm: 'Jadual pengunjung perpustakaan di atas menunjukkan: Isnin 40, Selasa 55, Rabu 35, Khamis 60, Jumaat 50. Hitung jumlah pengunjung dan beza antara hari tertinggi dengan terendah.',
          en: 'The library visitor table above shows: Mon 40, Tue 55, Wed 35, Thu 60, Fri 50. Find total visitors and the difference between the highest and lowest days.',
        },
        tpLevel: 3,
        steps: [
          {
            title: {
              bm: 'Jumlahkan semua kekerapan',
              en: 'Add all frequencies',
            },
            math: '40 + 55 + 35 + 60 + 50 = 240',
            explanation: {
              bm: 'Gabungkan pasangan mudah dahulu: (40 + 60) + (55 + 35) + 50 = 100 + 90 + 50 = 240.',
              en: 'Group friendly pairs first: (40 + 60) + (55 + 35) + 50 = 100 + 90 + 50 = 240.',
            },
          },
          {
            title: {
              bm: 'Cari beza tertinggi dan terendah',
              en: 'Find highest minus lowest',
            },
            math: '60 - 35 = 25',
            explanation: {
              bm: 'Tertinggi ialah Khamis (60) dan terendah ialah Rabu (35).',
              en: 'Highest is Thursday (60) and lowest is Wednesday (35).',
            },
          },
        ],
        finalAnswer: {
          bm: 'Jumlah = 240 pengunjung; Beza = 25 pengunjung.',
          en: 'Total = 240 visitors; Difference = 25 visitors.',
        },
        finalMath: '240; 25',
      },
      {
        id: 'y4-c8-ex2',
        title: {
          bm: 'Piktograf dengan Separuh Simbol',
          en: 'Pictograph with Half-Icons',
        },
        problem: {
          bm: 'Dalam satu piktograf kitar semula (1 simbol = 10 tin), kelas 4A ada 4.5 simbol, 4B ada 6 simbol, dan 4C ada 5 simbol. Hitung jumlah tin yang dikumpul.',
          en: 'In a recycling pictograph (1 icon = 10 cans), Year 4A has 4.5 icons, 4B has 6 icons, and 4C has 5 icons. Find the total cans collected.',
        },
        tpLevel: 4,
        steps: [
          {
            title: {
              bm: 'Tukar setiap bilangan simbol kepada nilai sebenar',
              en: 'Convert each icon count to actual cans',
            },
            math: '4A = 45, 4B = 60, 4C = 50',
            explanation: {
              bm: '4.5 × 10 = 45 (4 simbol penuh = 40, separuh simbol = 5).',
              en: '4.5 × 10 = 45 (4 full icons = 40, half icon = 5).',
            },
          },
          {
            title: {
              bm: 'Jumlahkan kesemua kelas',
              en: 'Sum across all classes',
            },
            math: '45 + 60 + 50 = 155 tin',
            explanation: {
              bm: 'Jumlah keseluruhan tin aluminium ialah 155.',
              en: 'The total number of aluminium cans is 155.',
            },
          },
        ],
        finalAnswer: {
          bm: '155 tin',
          en: '155 cans',
        },
        finalMath: '155',
      },
    ],
    tips: [
      {
        id: 'y4-c8-t1',
        kind: 'tip',
        title: {
          bm: 'Pilih Skala yang Membahagi Data dengan Kemas',
          en: 'Pick a Scale That Fits Your Numbers',
        },
        content: {
          bm: 'Jika data anda ialah 20, 35, 50, dan 65, pilih skala sifir 5 atau 10 pada paksi supaya palang mudah dilukis dan dibaca tepat.',
          en: 'If your data values are 20, 35, 50, and 65, pick an axis scale in steps of 5 or 10 so bars plot cleanly.',
        },
      },
      {
        id: 'y4-c8-t2',
        kind: 'mistake',
        title: {
          bm: 'Mengira Separuh Simbol sebagai Satu Simbol Penuh',
          en: 'Counting a Half-Icon as a Full Icon',
        },
        content: {
          bm: 'Sentiasa perhatikan sama ada suatu ikon pada piktograf dilukis penuh atau separuh. Jika 1 ikon = 8 kek cawan, separuh ikon bernilai 4 kek cawan.',
          en: 'Always inspect whether a pictograph icon is whole or halved. If 1 icon = 8 cupcakes, a half-icon equals 4 cupcakes.',
        },
        example: '4.5 × 8 = 36',
      },
      {
        id: 'y4-c8-t3',
        kind: 'kbat',
        title: {
          bm: 'Mencari Kategori yang Hilang daripada Jumlah',
          en: 'Finding a Missing Category from Total',
        },
        content: {
          bm: 'Apabila jumlah keseluruhan diketahui (contohnya 140 murid) tetapi satu palang belum dilukis, jumlahkan semua palang yang sedia ada dahulu lalu tolak daripada 140.',
          en: 'When the overall total is given (e.g. 140 pupils) and one bar is missing, sum the known bars first and subtract from 140.',
        },
        example: '140 - (32 + 38 + 34) = 36',
      },
    ],
    flashcards: [
      {
        id: 'y4-c8-fc1',
        front: {
          bm: 'Apakah empat bahagian wajib semasa membina carta palang?',
          en: 'What are four essential parts when constructing a bar chart?',
        },
        back: {
          bm: 'Tajuk, label kategori pada paksi, skala nombor yang seragam, dan palang sama lebar.',
          en: 'Title, category axis labels, uniform number scale, and equal-width bars.',
        },
      },
      {
        id: 'y4-c8-fc2',
        front: {
          bm: 'Skala carta palang ialah 0, 20, 40, 60, 80. Apakah nilai palang yang berhenti di tengah antara 40 dan 60?',
          en: 'A bar chart scale reads 0, 20, 40, 60, 80. What value lies halfway between 40 and 60?',
        },
        back: {
          bm: '50',
          en: '50',
        },
        backMath: '50',
      },
      {
        id: 'y4-c8-fc3',
        front: {
          bm: 'Jika 1 simbol = 8 biji kek cawan, berapakah nilai bagi 4.5 simbol?',
          en: 'If 1 icon = 8 cupcakes, what value do 4.5 icons represent?',
        },
        frontMath: '4.5 × 8',
        back: {
          bm: '36 biji kek cawan',
          en: '36 cupcakes',
        },
        backMath: '36',
      },
      {
        id: 'y4-c8-fc4',
        front: {
          bm: 'Apakah maksud "mod" atau kategori tertinggi pada carta palang?',
          en: 'Which bar represents the highest frequency in a bar chart?',
        },
        back: {
          bm: 'Palang yang paling tinggi (atau paling panjang bagi carta palang mengufuk).',
          en: 'The tallest bar (or longest bar in a horizontal bar chart).',
        },
      },
    ],
    quiz: [
      {
        id: 'y4-c8-q1',
        tpLevel: 2,
        prompt: {
          bm: 'Dalam suatu carta palang, apakah yang diwakili oleh ketinggian atau panjang setiap palang?',
          en: 'In a bar chart, what does the height or length of each bar represent?',
        },
        options: [
          { bm: 'Lebar kertas graf', en: 'Width of the graph paper' },
          { bm: 'Kekerapan atau nilai bagi setiap kategori', en: 'The frequency or value of each category' },
          { bm: 'Bilangan warna yang digunakan', en: 'The number of colours used' },
          { bm: 'Tajuk graf', en: 'The chart title' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Ketinggian atau panjang palang menunjukkan kekerapan atau nilai berangka sesuatu kategori berpandukan skala paksi.',
          en: 'The height or length of each bar represents the frequency or numerical value of its category against the axis scale.',
        },
      },
      {
        id: 'y4-c8-q2',
        tpLevel: 3,
        prompt: {
          bm: 'Skala pada paksi mencancang carta palang ialah 0, 20, 40, 60, 80. Sebatang palang berhenti tepat di tengah-tengah antara 40 dengan 60. Berapakah nilainya?',
          en: 'The vertical scale on a bar chart reads 0, 20, 40, 60, 80. A bar stops halfway between 40 and 60. What is its value?',
        },
        options: [
          { bm: '45', en: '45' },
          { bm: '50', en: '50' },
          { bm: '55', en: '55' },
          { bm: '48', en: '48' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Titik tengah di antara 40 dan 60 ialah (40 + 60) ÷ 2 = 50.',
          en: 'The midpoint between 40 and 60 is (40 + 60) ÷ 2 = 50.',
        },
      },
      {
        id: 'y4-c8-q3',
        tpLevel: 4,
        prompt: {
          bm: 'Dalam satu piktograf, 1 simbol mewakili 8 biji kek cawan. Jualan Coklat ada 6 simbol dan Vanila ada 4.5 simbol. Berapakah jumlah kedua-dua perisa itu?',
          en: 'In a pictograph, 1 icon represents 8 cupcakes. Chocolate has 6 icons and Vanilla has 4.5 icons. What is the combined total?',
        },
        options: [
          { bm: '80', en: '80' },
          { bm: '84', en: '84' },
          { bm: '86', en: '86' },
          { bm: '88', en: '88' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Coklat = 6 × 8 = 48; Vanila = 4.5 × 8 = 36. Jumlah = 48 + 36 = 84.',
          en: 'Chocolate = 6 × 8 = 48; Vanilla = 4.5 × 8 = 36. Total = 48 + 36 = 84.',
        },
      },
      {
        id: 'y4-c8-q4',
        tpLevel: 5,
        prompt: {
          bm: 'Jumlah murid di 4 buah kelas Tahun 4 ialah 140 orang. Carta palang menunjukkan 4A = 32 orang, 4B = 38 orang, dan 4C = 34 orang. Berapakah bilangan murid kelas 4D?',
          en: 'The total number of pupils across 4 Year 4 classes is 140. A bar chart shows 4A = 32, 4B = 38, and 4C = 34. How many pupils are in 4D?',
        },
        options: [
          { bm: '34', en: '34' },
          { bm: '36', en: '36' },
          { bm: '38', en: '38' },
          { bm: '40', en: '40' },
        ],
        correctIndex: 1,
        explanation: {
          bm: 'Jumlah 4A, 4B, 4C = 32 + 38 + 34 = 104. Kelas 4D = 140 - 104 = 36 orang murid.',
          en: 'Sum of 4A, 4B, 4C = 32 + 38 + 34 = 104. Class 4D = 140 - 104 = 36 pupils.',
        },
      },
    ],
  },
];
