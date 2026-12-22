import type {
  BilingualText,
  MediaCredit,
  StrandId,
  StrandMediaBundle,
} from '../types/math';

export interface FeaturedMediaAsset {
  id: string;
  imagePath: string;
  creditId: string;
  alt: BilingualText;
  caption: BilingualText;
}

export const ALL_MEDIA_CREDITS: MediaCredit[] = [
  // === Photographs (12) ===
  {
    id: 'img-hero',
    title: 'Cuisenaire rod experimentation',
    author: 'Annielogue',
    license: 'CC BY-SA 4.0',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Cuisenaire_rod_experimentation.jpg',
    kind: 'image',
    localPath: 'media/images/hero.jpg',
  },
  {
    id: 'img-uasa',
    title: 'Hand-writing-exam-classroom',
    author: 'Alison wood',
    license: 'CC BY 3.0',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Hand-writing-exam-classroom.jpg',
    kind: 'image',
    localPath: 'media/images/uasa.jpg',
  },
  {
    id: 'img-numbers',
    title: 'Dienes Material (Dyskalkulie)',
    author: 'Rhetos',
    license: 'CC0',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Dienes_Material_(Dyskalkulie).jpg',
    kind: 'image',
    localPath: 'media/images/numbers.jpg',
  },
  {
    id: 'img-fractions',
    title: 'Two pizza slices',
    author: 'Douglas Perkins',
    license: 'CC0',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Two_pizza_slices.jpg',
    kind: 'image',
    localPath: 'media/images/fractions.jpg',
  },
  {
    id: 'img-money',
    title: '10 sen de Malaisie 3',
    author: 'Chatsam',
    license: 'CC BY-SA 3.0',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:10_sen_de_Malaisie_3.JPG',
    kind: 'image',
    localPath: 'media/images/money.jpg',
  },
  {
    id: 'img-time',
    title: 'Cape Town (ZA), Waterfront, Clock Tower, Detail -- 2024 -- 2911',
    author: 'Dietmar Rabich',
    license: 'CC BY-SA 4.0',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Cape_Town_(ZA),_Waterfront,_Clock_Tower,_Detail_--_2024_--_2911.jpg',
    kind: 'image',
    localPath: 'media/images/time.jpg',
  },
  {
    id: 'img-measurement',
    title: 'Glass graduated cylinder-250ml 1 (horizontal)',
    author: 'Lilly_M',
    license: 'CC BY-SA 3.0',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Glass_graduated_cylinder-250ml_1_(horizontal).jpg',
    kind: 'image',
    localPath: 'media/images/measurement.jpg',
  },
  {
    id: 'img-geometry',
    title: 'Speedcube MoYu 3',
    author: '多多123',
    license: 'CC BY 4.0',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Speedcube_MoYu_3.jpg',
    kind: 'image',
    localPath: 'media/images/geometry.jpg',
  },
  {
    id: 'img-coordinates',
    title: 'Chessboard 2',
    author: 'Tiia Monto',
    license: 'CC BY-SA 4.0',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Chessboard_2.jpg',
    kind: 'image',
    localPath: 'media/images/coordinates.jpg',
  },
  {
    id: 'img-data',
    title: 'Graph-paper-10sqsm-5sqin-4sqin',
    author: 'Mikus',
    license: 'CC BY-SA 4.0',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Graph-paper-10sqsm-5sqin-4sqin.jpg',
    kind: 'image',
    localPath: 'media/images/data.jpg',
  },
  {
    id: 'img-classroom',
    title: 'Math01',
    author: 'MathKnight (via Wikimedia Commons)',
    license: 'CC BY 2.5',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Math01.jpg',
    kind: 'image',
    localPath: 'media/images/classroom.jpg',
  },
  {
    id: 'img-math-tools',
    title: 'Plastic Protractor Polarized 05375',
    author: 'Nevit Dilmen',
    license: 'CC BY-SA 3.0',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Plastic_Protractor_Polarized_05375.jpg',
    kind: 'image',
    localPath: 'media/images/math-tools.jpg',
  },

  // === Strand B-roll Videos (8) ===
  {
    id: 'vid-numbers',
    title: 'Dice-rolling-slowmotion-2018-9',
    author: 'Nesnad',
    license: 'CC BY 4.0',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Dice-rolling-slowmotion-2018-9.webm',
    kind: 'video',
    localPath: 'media/videos/numbers.mp4',
  },
  {
    id: 'vid-fractions',
    title: 'Cutting Swedish Wikipedia 20 birthday cake',
    author: 'Jan Ainali',
    license: 'CC BY-SA 4.0',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Cutting_Swedish_Wikipedia_20_birthday_cake.webm',
    kind: 'video',
    localPath: 'media/videos/fractions.mp4',
  },
  {
    id: 'vid-money',
    title: 'US Coins 20th Century',
    author: 'Maximilian Schönherr',
    license: 'CC BY 4.0',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:US_Coins_20th_Century.webm',
    kind: 'video',
    localPath: 'media/videos/money.mp4',
  },
  {
    id: 'vid-time',
    title: 'Comtoise-Uhr',
    author: 'Rhetos',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Comtoise-Uhr.webm',
    kind: 'video',
    localPath: 'media/videos/time.mp4',
  },
  {
    id: 'vid-measurement',
    title: 'Multiple-measurements',
    author: 'Mosborne01',
    license: 'CC BY-SA 3.0',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Multiple-measurements.ogv',
    kind: 'video',
    localPath: 'media/videos/measurement.mp4',
  },
  {
    id: 'vid-geometry',
    title: 'Salaryman and Rubiks Cube - Japan - 2008 2 2',
    author: 'Nesnad',
    license: 'CC BY-SA 4.0',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Salaryman_and_Rubiks_Cube_-_Japan_-_2008_2_2.webm',
    kind: 'video',
    localPath: 'media/videos/geometry.mp4',
  },
  {
    id: 'vid-coordinates',
    title: 'Ruler compass addition',
    author: 'Raminagrobis',
    license: 'CC BY-SA 4.0',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Ruler_compass_addition.ogg',
    kind: 'video',
    localPath: 'media/videos/coordinates.mp4',
  },
  {
    id: 'vid-data',
    title: 'Traffic control in Mexico City',
    author: 'Uwebart',
    license: 'CC BY-SA 3.0',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Traffic_control_in_Mexico_City.ogv',
    kind: 'video',
    localPath: 'media/videos/data.mp4',
  },
];

export const HERO_MEDIA: FeaturedMediaAsset = {
  id: 'hero',
  imagePath: 'media/images/hero.jpg',
  creditId: 'img-hero',
  alt: {
    bm: 'Rod Cuisenaire kayu berwarna-warni disusun mengikut panjang sekata di atas meja untuk meneroka nombor, pecahan dan nisbah.',
    en: 'Colourful wooden Cuisenaire counting rods arranged in equal-length rows on a desk to explore numbers, fractions, and ratios.',
  },
  caption: {
    bm: 'Pembelajaran matematik sekolah rendah berteraskan manipulatif konkrit, visual pecahan dan latihan KSSR Semakan langkah demi langkah.',
    en: 'Primary mathematics learning built on concrete manipulatives, visual fraction models, and step-by-step KSSR Semakan practice.',
  },
};

export const UASA_MEDIA: FeaturedMediaAsset = {
  id: 'uasa',
  imagePath: 'media/images/uasa.jpg',
  creditId: 'img-uasa',
  alt: {
    bm: 'Tangan murid menulis jawapan kertas peperiksaan di atas meja sekolah.',
    en: 'A student hand writing answers on an exam paper at a school desk.',
  },
  caption: {
    bm: 'Persediaan UASA dengan langkah kerja berpandu, skema pemarkahan dan soalan KBAT.',
    en: 'UASA exam readiness with guided working steps, marking schemes, and higher-order thinking problems.',
  },
};

export const EXTRA_MEDIA: FeaturedMediaAsset[] = [
  {
    id: 'classroom',
    imagePath: 'media/images/classroom.jpg',
    creditId: 'img-classroom',
    alt: {
      bm: 'Papan hitam kelas yang dipenuhi pengiraan dan rajah matematik.',
      en: 'A classroom chalkboard filled with mathematical calculations and diagrams.',
    },
    caption: {
      bm: 'Langkah kerja sistematik membantu murid mengelakkan kesilapan cuai dalam operasi nombor.',
      en: 'Systematic working steps help learners avoid careless errors during number operations.',
    },
  },
  {
    id: 'math-tools',
    imagePath: 'media/images/math-tools.jpg',
    creditId: 'img-math-tools',
    alt: {
      bm: 'Protraktor lut sinar menunjukkan senggatan darjah untuk mengukur sudut.',
      en: 'A transparent protractor showing degree markings for measuring angles.',
    },
    caption: {
      bm: 'Alat geometri seperti protraktor dan pembaris membina ketepatan dalam topik Ruang.',
      en: 'Geometric tools such as protractors and rulers build precision in Space and Geometry topics.',
    },
  },
];

export const FRACTIONS_YEAR1_NOTE: BilingualText = {
  bm: 'Apabila sekeping piza atau sebiji kek dipotong kepada 2 bahagian sama besar, setiap potong ialah satu perdua (1/2). Jika dipotong kepada 4 bahagian sama besar, setiap potong ialah satu perempat (1/4).',
  en: 'When a pizza or cake is cut into 2 equal slices, each slice is one half (1/2). When cut into 4 equal slices, each slice is one quarter (1/4).',
};

export const STRAND_MEDIA: Record<StrandId, StrandMediaBundle> = {
  numbers: {
    strandId: 'numbers',
    imagePath: 'media/images/numbers.jpg',
    imageCreditId: 'img-numbers',
    videoPath: 'media/videos/numbers.mp4',
    posterPath: 'media/videos/numbers-poster.jpg',
    videoCreditId: 'vid-numbers',
    alt: {
      bm: 'Blok asas sepuluh kayu yang mewakili sa, puluh, ratus dan ribu.',
      en: 'Wooden base-ten blocks representing ones, tens, hundreds, and thousands.',
    },
    videoCaption: {
      bm: 'Klip pilihan (konteks dunia sebenar): dadu dilambung dalam gerak perlahan — muka bernilai 1 hingga 6 untuk meneroka nombor rawak dan kebarangkalian.',
      en: 'Optional real-world clip: slow-motion dice roll — faces 1 to 6 illustrate random numbers, counting, and chance.',
    },
    realWorldNote: {
      bm: 'Di dalam kelas, blok asas sepuluh membantu murid melihat hubungan antara 10 sa dengan 1 puluh dan 100 sa dengan 1 ratus secara visual.',
      en: 'In classrooms, base-ten blocks make the regrouping of 10 ones into 1 ten and 100 ones into 1 hundred immediately visible.',
    },
  },
  fractions: {
    strandId: 'fractions',
    imagePath: 'media/images/fractions.jpg',
    imageCreditId: 'img-fractions',
    videoPath: 'media/videos/fractions.mp4',
    posterPath: 'media/videos/fractions-poster.jpg',
    videoCreditId: 'vid-fractions',
    alt: {
      bm: 'Dua keping pizza di atas pinggan yang menunjukkan bahagian daripada satu keseluruhan.',
      en: 'Two slices of pizza on a plate illustrating equal parts of a whole.',
    },
    videoCaption: {
      bm: 'Klip pilihan (konteks dunia sebenar): memotong kek hari jadi kepada kepingan — asas visual berkongsi bahagian sama besar dalam pecahan.',
      en: 'Optional real-world clip: slicing a birthday cake — a visual reminder of equal shares when introducing fractions.',
    },
    realWorldNote: {
      bm: 'Apabila sekeping pizza atau sebiji kek dipotong kepada 8 bahagian sama besar, setiap potong ialah 1/8 dan 2 potong bersamaan 2/8 atau 1/4.',
      en: 'When a pizza or cake is cut into 8 equal slices, each slice is 1/8 and 2 slices equal 2/8 or 1/4 of the whole.',
    },
  },
  money: {
    strandId: 'money',
    imagePath: 'media/images/money.jpg',
    imageCreditId: 'img-money',
    videoPath: 'media/videos/money.mp4',
    posterPath: 'media/videos/money-poster.jpg',
    videoCreditId: 'vid-money',
    alt: {
      bm: 'Syiling 10 sen Bank Negara Malaysia dengan motif bunga raya.',
      en: 'A Malaysian 10 sen coin issued by Bank Negara Malaysia featuring the hibiscus motif.',
    },
    videoCaption: {
      bm: 'Klip pilihan (konteks dunia sebenar): koleksi syiling logam AS (contoh perbandingan sejarah sahaja; latihan wang kita guna RM & sen Malaysia).',
      en: 'Optional real-world clip: historical US coins shown for counting context only (all practice tasks use Malaysian RM & sen).',
    },
    realWorldNote: {
      bm: 'Di Malaysia, 100 sen bersamaan RM1.00. Menggabungkan syiling 10 sen, 20 sen dan 50 sen melatih pengiraan wang dan baki di kantin sekolah.',
      en: 'In Malaysia, 100 sen equals RM1.00. Combining 10 sen, 20 sen, and 50 sen coins builds everyday change-making skills at the school canteen.',
    },
  },
  time: {
    strandId: 'time',
    imagePath: 'media/images/time.jpg',
    imageCreditId: 'img-time',
    videoPath: 'media/videos/time.mp4',
    posterPath: 'media/videos/time-poster.jpg',
    videoCreditId: 'vid-time',
    alt: {
      bm: 'Muka jam analog menara jam dengan jarum jam dan minit serta angka Roman.',
      en: 'An analog tower clock face displaying hour and minute hands with numerals.',
    },
    videoCaption: {
      bm: 'Klip pilihan (konteks dunia sebenar): jam bandul klasik yang berdetik — pergerakan jarum sekata untuk merasa aliran saat dan minit.',
      en: 'Optional real-world clip: ticking pendulum clock — steady motion helps children sense seconds and minutes.',
    },
    realWorldNote: {
      bm: 'Jarum minit bergerak 60 senggatan kecil untuk melengkapkan 1 jam penuh, manakala sistem 24 jam membantu jadual perjalanan tanpa kekeliruan pagi dan petang.',
      en: 'The minute hand travels 60 small intervals per full hour, while the 24-hour system keeps transport timetables clear without AM/PM ambiguity.',
    },
  },
  measurement: {
    strandId: 'measurement',
    imagePath: 'media/images/measurement.jpg',
    imageCreditId: 'img-measurement',
    videoPath: 'media/videos/measurement.mp4',
    posterPath: 'media/videos/measurement-poster.jpg',
    videoCreditId: 'vid-measurement',
    alt: {
      bm: 'Silinder penyukat kaca bersenggat 250 mililiter untuk mengukur isi padu cecair.',
      en: 'A 250-millilitre graduated glass cylinder used to measure liquid volume.',
    },
    videoCaption: {
      bm: 'Klip pilihan (konteks dunia sebenar): demo aktiviti mengukur berulang — mengingatkan kita mengapa unit piawai membantu bacaan lebih tepat.',
      en: 'Optional real-world clip: repeated measuring demo — shows why standard units keep readings consistent.',
    },
    realWorldNote: {
      bm: 'Dalam ukuran metrik, 1 liter bersamaan 1 000 mililiter, 1 kilogram bersamaan 1 000 gram, dan 1 meter bersamaan 100 sentimeter.',
      en: 'In the metric system, 1 litre equals 1,000 millilitres, 1 kilogram equals 1,000 grams, and 1 metre equals 100 centimetres.',
    },
  },
  geometry: {
    strandId: 'geometry',
    imagePath: 'media/images/geometry.jpg',
    imageCreditId: 'img-geometry',
    videoPath: 'media/videos/geometry.mp4',
    posterPath: 'media/videos/geometry-poster.jpg',
    videoCreditId: 'vid-geometry',
    alt: {
      bm: 'Kiub teka-teki berwarna yang terdiri daripada kubus-kubus kecil tiga dimensi.',
      en: 'A colourful puzzle cube composed of smaller three-dimensional unit cubes.',
    },
    videoCaption: {
      bm: 'Klip pilihan (konteks dunia sebenar): kiub teka-teki 3×3×3 diputar — melihat muka rata segi empat sama dan bucu pada objek sebenar.',
      en: 'Optional real-world clip: turning a 3×3×3 puzzle cube — spotting square faces, edges, and corners on a real 3D object.',
    },
    realWorldNote: {
      bm: 'Sebuah kiub 3×3×3 terbina daripada 27 unit kubus kecil (3 × 3 × 3 = 27) dan mempunyai 6 muka rata berbentuk segi empat sama.',
      en: 'A 3×3×3 cube is built from 27 unit cubes (3 × 3 × 3 = 27) and has 6 congruent square faces.',
    },
  },
  coordinates: {
    strandId: 'coordinates',
    imagePath: 'media/images/coordinates.jpg',
    imageCreditId: 'img-coordinates',
    videoPath: 'media/videos/coordinates.mp4',
    posterPath: 'media/videos/coordinates-poster.jpg',
    videoCreditId: 'vid-coordinates',
    alt: {
      bm: 'Papan catur kayu dengan petak lajur dan baris untuk menentukan kedudukan koordinat.',
      en: 'A wooden chessboard with column and row grid squares for locating coordinates.',
    },
    videoCaption: {
      bm: 'Klip pilihan (konteks dunia sebenar): pembinaan geometri dengan pembaris dan jangka lukis — contoh mengukur jarak pada satah.',
      en: 'Optional real-world clip: ruler-and-compass geometry — an example of marking equal distances on a plane.',
    },
    realWorldNote: {
      bm: 'Sama seperti petak papan catur atau peta bandar, setiap titik pada satah Cartes sukuan pertama ditulis sebagai pasangan tertib (x, y) dari asalan (0, 0).',
      en: 'Like chessboard squares or city maps, every point on the first-quadrant Cartesian plane is written as an ordered pair (x, y) from the origin (0, 0).',
    },
  },
  data: {
    strandId: 'data',
    imagePath: 'media/images/data.jpg',
    imageCreditId: 'img-data',
    videoPath: 'media/videos/data.mp4',
    posterPath: 'media/videos/data-poster.jpg',
    videoCreditId: 'vid-data',
    alt: {
      bm: 'Kertas graf berpetak milimeter dan sentimeter untuk melukis carta palang serta graf.',
      en: 'Metric grid graph paper used for plotting bar charts and data distributions.',
    },
    videoCaption: {
      bm: 'Klip pilihan (konteks dunia sebenar): aliran kenderaan di persimpangan — contoh situasi untuk mengumpul data kekerapan dalam jadual.',
      en: 'Optional real-world clip: intersection traffic flow — a real scene where you can tally vehicle counts into a frequency table.',
    },
    realWorldNote: {
      bm: 'Mengira bilangan jenis kenderaan yang lalu dalam 5 minit menghasilkan jadual kekerapan yang boleh dipersembahkan sebagai piktograf, carta palang atau carta pai.',
      en: 'Tallying vehicle types passing a junction in 5 minutes produces a frequency table ready for pictographs, bar charts, or pie charts.',
    },
  },
};
