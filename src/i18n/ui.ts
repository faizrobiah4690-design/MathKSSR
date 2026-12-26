import { ARCADE_GAMES } from '../data/arcadeCatalog';
import type { BilingualText, KssrAreaId, LabId, Lang, StrandId, TpLevel } from '../types/math';

export interface UiStrings {
  brand: {
    name: string;
    tagline: string;
    kssrBadge: string;
    disclaimer: string;
  };
  nav: {
    home: string;
    tuition: string;
    topicsAndLabs: string;
    arcade: string;
    uasaExam: string;
    report: string;
    curriculum: string;
    quest: string;
    labs: string;
    uasa: string;
    vault: string;
    mastery: string;
    guide: string;
    about: string;
    skipToContent: string;
    menuOpen: string;
    menuClose: string;
  };
  controls: {
    language: string;
    switchToBm: string;
    switchToEn: string;
    themeLight: string;
    themeDark: string;
    toggleTheme: string;
    yearPrefix: string;
    tahap1: string;
    tahap2: string;
    allYears: string;
    allStrands: string;
    allAreas: string;
    searchPlaceholder: string;
    clearSearch: string;
    back: string;
    next: string;
    previous: string;
    close: string;
    reset: string;
    resetProgress: string;
    resetConfirm: string;
    confirmAction: string;
    cancel: string;
  };
  home: {
    heroTitle: string;
    heroSubtitle: string;
    startLearning: string;
    questBannerTitle: string;
    questBannerSubtitle: string;
    questBannerCta: string;
    yearPickerTitle: string;
    yearPickerSubtitle: string;
    chaptersCompletedOf: string;
    labsPreviewTitle: string;
    labsPreviewSubtitle: string;
    viewAllLabs: string;
    brollGalleryTitle: string;
    brollGallerySubtitle: string;
    openChapter: string;
    openLab: string;
  };
  curriculum: {
    title: string;
    subtitle: string;
    chaptersCount: string;
    minutesUnit: string;
    filterByYear: string;
    filterByArea: string;
    filterByStrand: string;
    noResults: string;
    completedBadge: string;
    bestScoreBadge: string;
    objectivesTitle: string;
    realWorldTitle: string;
    watchConceptVideo: string;
    backToCurriculum: string;
    breadcrumbYear: string;
    chapterPrefix: string;
  };
  chapterTabs: {
    notes: string;
    videos: string;
    examples: string;
    tips: string;
    flashcards: string;
    quiz: string;
    liveLabTitle: string;
    liveLabSubtitle: string;
    openFullLab: string;
  };
  videoLessons: {
    overviewHeading: string;
    subtopicsHeading: string;
    loading: string;
    unavailable: string;
    watchSubtopic: string;
    hideVideo: string;
    closePlayer: string;
    playVideoPrefix: string;
    watchOnYouTube: string;
    offlineFallback: string;
  };
  notes: {
    markAsRead: string;
    markedAsRead: string;
    formulaLabel: string;
    keyPointsLabel: string;
    lazimLabel: string;
    infographicBadge: string;
    memoryCueLabel: string;
  };
  examples: {
    stepLabel: string;
    revealNextStep: string;
    revealAllSteps: string;
    hideSteps: string;
    markHintLabel: string;
    finalAnswerLabel: string;
    noExamples: string;
  };
  tips: {
    tipBadge: string;
    mistakeBadge: string;
    kbatBadge: string;
    mistakeWarningLabel: string;
    kbatFrameworkTitle: string;
    kbatStep1: string;
    kbatStep2: string;
    kbatStep3: string;
    visualGuideBtn: string;
    visualGuideHideBtn: string;
    visualMapTitle: string;
  };
  flashcards: {
    tapToFlip: string;
    frontLabel: string;
    backLabel: string;
    hintLabel: string;
    iKnowThis: string;
    masteredDone: string;
    stillLearning: string;
    masteredCount: string;
    shuffle: string;
    cardOf: string;
  };
  quiz: {
    questionLabel: string;
    tpBadgePrefix: string;
    submitAnswer: string;
    nextQuestion: string;
    finishQuiz: string;
    retryQuiz: string;
    correctFeedback: string;
    incorrectFeedback: string;
    explanationLabel: string;
    whyRightLabel: string;
    stepsLabel: string;
    scoreSummaryTitle: string;
    scoreLabel: string;
    earnedXp: string;
    selectOptionPrompt: string;
    unlimitedNotice: string;
  };
  labs: {
    title: string;
    subtitle: string;
    selectLab: string;
    yearPresetLabel: string;
    linkedChapters: string;
    tryChallenge: string;
    resetLab: string;
  };
  uasa: {
    title: string;
    subtitle: string;
    selectPaper: string;
    speedDrillTag: string;
    uasaSetTag: string;
    sectionA: string;
    sectionB: string;
    marksUnit: string;
    durationLabel: string;
    questionsUnit: string;
    startExam: string;
    submitExam: string;
    reviewAnswers: string;
    retakeExam: string;
    timeRemaining: string;
    pauseTimer: string;
    resumeTimer: string;
    pausedBadge: string;
    markingSchemeTitle: string;
    gradeLabel: string;
    recentResults: string;
    noResultsYet: string;
    answeredProgress: string;
    unansweredPrompt: string;
    yourChoice: string;
    correctChoice: string;
    notAnswered: string;
  };
  vault: {
    title: string;
    subtitle: string;
    formulasTab: string;
    glossaryTab: string;
    exampleLabel: string;
    yearsLabel: string;
    noMatches: string;
    bmTermLabel: string;
    enTermLabel: string;
    formulasCount: string;
    termsCount: string;
  };
  mastery: {
    title: string;
    subtitle: string;
    xpLabel: string;
    streakLabel: string;
    daysUnit: string;
    notesDoneLabel: string;
    flashcardsMasteredLabel: string;
    pbdBandLabel: string;
    noQuizYetHint: string;
    basedOnQuizzes: string;
    yearBreakdownTitle: string;
    strandBreakdownTitle: string;
    milestonesTitle: string;
    uasaHistoryTitle: string;
    noActivityYet: string;
    chaptersUnit: string;
    avgScoreLabel: string;
    badges: {
      firstNote: { title: string; desc: string };
      quizStarter: { title: string; desc: string };
      flashcardTen: { title: string; desc: string };
      uasaFinisher: { title: string; desc: string };
      tpFourPlus: { title: string; desc: string };
      xpTwoFifty: { title: string; desc: string };
    };
  };
  quest: {
    title: string;
    subtitle: string;
    totalStarsLabel: string;
    rankLabel: string;
    ranks: {
      seedling: string;
      explorer: string;
      knight: string;
      champion: string;
    };
    soundOn: string;
    soundOff: string;
    unlockAllLabel: string;
    unlockAllHint: string;
    placementTrigger: string;
    placementTitle: string;
    placementSubtitle: string;
    placementQuestionLabel: string;
    placementCompleteTitle: string;
    placementRecommendedPrefix: string;
    placementStartBtn: string;
    placementSkipBtn: string;
    stageLabel: string;
    bossTag: string;
    lockedTag: string;
    playStage: string;
    replayStage: string;
    completedStars: string;
    backToMap: string;
    questionProgress: string;
    bossShieldLabel: string;
    comboLabel: string;
    hintBtn: string;
    hint1Title: string;
    hint2Title: string;
    gentleRetry: string;
    correctPraise: string;
    nextQuestion: string;
    finishStage: string;
    victoryTitle: string;
    victoryBossTitle: string;
    accuracyLabel: string;
    xpEarnedLabel: string;
    starsEarnedLabel: string;
    reviewNotesBtn: string;
    openLabBtn: string;
    replayNewNumbers: string;
    nextStageBtn: string;
    worldBadgeUnlocked: string;
    masteryCardTitle: string;
    masteryCardSubtitle: string;
    worldsClearedLabel: string;
    openQuestBtn: string;
    upNextBadge: string;
    upNextCta: string;
    difficultyLabel: string;
    difficultyEasy: string;
    difficultyMedium: string;
    difficultyHard: string;
    warmupBadge: string;
    warmupTitle: string;
    warmupStartBtn: string;
    warmupSkipBtn: string;
    hopForwardBtn: string;
    hopBackwardBtn: string;
    autoHopBtn: string;
    resetBoardBtn: string;
    hopsCountLabel: string;
    tapEmptyHint: string;
    addedDotsLabel: string;
    tapRowSkipHint: string;
    showTileNumbersBtn: string;
    showFenceSidesBtn: string;
    keepInHeadLabel: string;
    countFingersLabel: string;
    placeValueTens: string;
    placeValueOnes: string;
    regroupArrowLabel: string;
    tapFingerPrompt: string;
    tapHereChip: string;
    fingersTappedLabel: string;
    tapDotCountHint: string;
    countedDotsLabel: string;
    tapNoteCountHint: string;
    liveTotalRmLabel: string;
    regroupBtnAdd: string;
    regroupBtnSub: string;
    countMinuteStepBtn: string;
    tapNextSideBtn: string;
    fillNextRowBtn: string;
    tapSliceHint: string;
    warmupTryPrompt: string;
    warmupTryFingers: string;
    warmupTryJump: string;
    warmupTryCandidates: string;
    warmupTryTenFrame: string;
    warmupTryBaseTen: string;
    warmupTryArray: string;
    warmupTryFraction: string;
    warmupTryMoneyClock: string;
    warmupTryGeometry: string;
    warmupTryData: string;
  };
  arcade: {
    worldsTab: string;
    arcadeTab: string;
    filters: {
      all: string;
      preschool: string;
      tahap1: string;
      tahap2: string;
      heritage: string;
    };
    arcadeHeading: string;
    arcadeSubtitle: string;
    spotlightTitle: string;
    spotlightSubtitle: string;
    spotlightCta: string;
    playGameBtn: string;
    replayGameBtn: string;
    bestScoreLabel: string;
    playsLabel: string;
    twoPlayerTag: string;
    fullscreenEnter: string;
    fullscreenExit: string;
    masteryArcadeStarsLabel: string;
    masteryArcadePlayedLabel: string;
    openArcadeBtn: string;
    loadingGame: string;
  };
  media: {
    playVideo: string;
    pauseVideo: string;
    silentLoopBadge: string;
    realWorldContext: string;
    conceptPhoto: string;
    conceptVideo: string;
    sourceLink: string;
    creditsTrigger: string;
    creditsTitle: string;
    creditsSubtitle: string;
    licenseLabel: string;
    authorLabel: string;
    sourceLabel: string;
    localFileLabel: string;
    imageKind: string;
    videoKind: string;
  };
  pbd: Record<
    TpLevel,
    {
      code: string;
      title: string;
      summary: string;
    }
  >;
  strands: Record<StrandId, string>;
  labNames: Record<LabId, { title: string; subtitle: string }>;
  kssrAreas: Record<KssrAreaId, string>;
}

export const UI_STRINGS: Record<Lang, UiStrings> = {
  bm: {
    brand: {
      name: 'KiraCerdas KSSR',
      tagline: 'Matematik Sekolah Rendah Tahun 1–6',
      kssrBadge: 'Selaras DSKP KSSR Semakan & UASA',
      disclaimer:
        'Alat bantu belajar bebas yang disusun berpandukan DSKP KSSR Semakan (Matematik Tahun 1–6) — bukan pengesahan rasmi KPM. Semua kemajuan disimpan setempat dalam pelayar anda.',
    },
    nav: {
      home: 'Utama',
      tuition: 'Tuisyen',
      topicsAndLabs: 'Topik & Makmal',
      arcade: 'Arkade',
      uasaExam: 'Exam UASA',
      report: 'Laporan',
      curriculum: 'Kurikulum',
      quest: 'Kembara Game',
      labs: 'Makmal Interaktif',
      uasa: 'UASA & KBAT',
      vault: 'Rumus & Glosari DLP',
      mastery: 'Penguasaan PBD',
      guide: 'Panduan Mula',
      about: 'Tentang, FAQ & Privasi',
      skipToContent: 'Langkau ke kandungan utama',
      menuOpen: 'Buka menu navigasi',
      menuClose: 'Tutup menu navigasi',
    },
    controls: {
      language: 'Bahasa',
      switchToBm: 'BM',
      switchToEn: 'EN',
      themeLight: 'Mod Cerah',
      themeDark: 'Mod Gelap',
      toggleTheme: 'Tukar tema paparan',
      yearPrefix: 'Tahun',
      tahap1: 'Tahap 1 (Tahun 1–3)',
      tahap2: 'Tahap 2 (Tahun 4–6)',
      allYears: 'Semua Tahun',
      allStrands: 'Semua Bidang',
      allAreas: 'Semua Bidang DSKP',
      searchPlaceholder: 'Cari topik, istilah, atau rumus...',
      clearSearch: 'Padam carian',
      back: 'Kembali',
      next: 'Seterusnya',
      previous: 'Sebelumnya',
      close: 'Tutup',
      reset: 'Set Semula',
      resetProgress: 'Set Semula Kemajuan',
      resetConfirm: 'Adakah anda pasti mahu memadam semua skor kuiz, kad imbas, dan XP tempatan?',
      confirmAction: 'Ya, Padam Kemajuan',
      cancel: 'Batal',
    },
    home: {
      heroTitle: 'Bantu anak bina asas Matematik KSSR Tahun 1–6, langkah demi langkah.',
      heroSubtitle:
        'Latihan visual dwibahasa (BM & EN) dengan nota bergambar, 8 makmal interaktif, dan 42 permainan penguasaan. Tenang secara lalai mengikut rentak anak, dengan cabaran bermasa pilihan.',
      startLearning: 'Mula Ujian Diagnostik 5 Minit',
      questBannerTitle: 'Perlukan Latihan Asas yang Lebih Tenang? Cuba Kembara Game!',
      questBannerSubtitle:
        'Belajar langkah demi langkah dari Asas Mengira 1–10 (Pulau Permulaan) hingga Tahun 6 dengan bantuan visual & tanpa tekanan.',
      questBannerCta: 'Mula Kembara Game',
      yearPickerTitle: 'Pilih Tahun & Teroka 8 Bab KSSR',
      yearPickerSubtitle: 'Susunan topik mengikut DSKP KSSR Semakan (Tahap 1 & Tahap 2).',
      chaptersCompletedOf: 'bab selesai',
      labsPreviewTitle: '8 Makmal Manipulatif Interaktif',
      labsPreviewSubtitle: 'Uji konsep Konkrit–Gambar–Abstrak secara langsung di skrin anda.',
      viewAllLabs: 'Buka Studio Makmal',
      brollGalleryTitle: 'Matematik dalam Dunia Sebenar',
      brollGallerySubtitle: 'Klip konsep dan foto sebenar bagi kesemua 8 bidang pembelajaran KSSR.',
      openChapter: 'Buka Bab',
      openLab: 'Buka Makmal',
    },
    curriculum: {
      title: 'Kurikulum Matematik KSSR',
      subtitle: 'Terokai semua 48 bab Tahun 1–6 berserta nota visual, contoh kerja, kad imbas, dan kuiz TP.',
      chaptersCount: 'bab tersedia',
      minutesUnit: 'min',
      filterByYear: 'Tahun Persekolahan',
      filterByArea: 'Bidang Utama DSKP',
      filterByStrand: 'Bidang Topik',
      noResults: 'Tiada bab sepadan dengan penapis atau carian anda.',
      completedBadge: 'Selesai',
      bestScoreBadge: 'Skor Terbaik',
      objectivesTitle: 'Objektif Pembelajaran (DSKP)',
      realWorldTitle: 'Aplikasi Dunia Sebenar',
      watchConceptVideo: 'Video Konsep Ringkas',
      backToCurriculum: 'Kurikulum',
      breadcrumbYear: 'Tahun',
      chapterPrefix: 'Bab',
    },
    chapterTabs: {
      notes: 'Nota Visual',
      videos: 'Video Pelajaran',
      examples: 'Jalan Kira',
      tips: 'Tip & KBAT',
      flashcards: 'Kad Imbas',
      quiz: 'Latihan Topikal',
      liveLabTitle: 'Cuba Secara Langsung',
      liveLabSubtitle: 'Ubah nilai di makmal ini untuk melihat konsep matematik beraksi secara visual.',
      openFullLab: 'Buka Makmal Penuh',
    },
    videoLessons: {
      overviewHeading: 'Video Ringkasan Bab',
      subtopicsHeading: 'Video Mengikut Subtopik',
      loading: 'Memuatkan video pelajaran…',
      unavailable: 'Video pelajaran untuk bab ini belum tersedia lagi.',
      watchSubtopic: 'Tonton Video Subtopik',
      hideVideo: 'Tutup Video',
      closePlayer: 'Tutup Pemain',
      playVideoPrefix: 'Mainkan video:',
      watchOnYouTube: 'Tonton di YouTube',
      offlineFallback: 'Pratonton video tidak tersedia di luar talian.',
    },
    notes: {
      markAsRead: 'Semak Faham & Selesai Nota (+25 XP)',
      markedAsRead: 'Nota Selesai',
      formulaLabel: 'Rumus / Hubungan Utama',
      keyPointsLabel: 'Isi Penting',
      lazimLabel: 'Bentuk Lazim',
      infographicBadge: 'Infografik Visual',
      memoryCueLabel: 'Tip Ingat Mudah:',
    },
    examples: {
      stepLabel: 'Langkah',
      revealNextStep: 'Tunjuk Langkah Seterusnya',
      revealAllSteps: 'Tunjuk Semua Langkah',
      hideSteps: 'Sembunyikan Langkah',
      markHintLabel: 'Tip Pemarkahan UASA',
      finalAnswerLabel: 'Jawapan Akhir',
      noExamples: 'Tiada contoh kerja tersedia.',
    },
    tips: {
      tipBadge: 'Tip Pantas',
      mistakeBadge: 'Kesilapan Lazim',
      kbatBadge: 'Cabaran KBAT',
      mistakeWarningLabel: 'Elakkan Perangkap Ini',
      kbatFrameworkTitle: 'Strategi 3-Langkah KBAT',
      kbatStep1: '1. Garis Data Penting',
      kbatStep2: '2. Bulat Soalan Utama',
      kbatStep3: '3. Pilih Operasi & Semak',
      visualGuideBtn: 'Bantuan Visual Konsep',
      visualGuideHideBtn: 'Tutup Bantuan Visual',
      visualMapTitle: 'Peta Konsep Visual Bidang Ini',
    },
    flashcards: {
      tapToFlip: 'Ketik kad atau tekan Space/Enter untuk membalikkan',
      frontLabel: 'Soalan / Konsep',
      backLabel: 'Jawapan / Penerangan',
      hintLabel: 'Petunjuk',
      iKnowThis: 'Sudah Kuasai (+10 XP)',
      masteredDone: 'Telah Dikuasai',
      stillLearning: 'Perlu Ulang Kaji',
      masteredCount: 'dikuasai',
      shuffle: 'Kocok Kad',
      cardOf: 'Kad',
    },
    quiz: {
      questionLabel: 'Soalan',
      tpBadgePrefix: 'TP',
      submitAnswer: 'Semak Jawapan',
      nextQuestion: 'Soalan Seterusnya',
      finishQuiz: 'Lihat Keputusan',
      retryQuiz: 'Cuba Lagi',
      correctFeedback: 'Syabas! Jawapan anda tepat.',
      incorrectFeedback: 'Hampir tepat! Semak penerangan langkah kerja di bawah.',
      explanationLabel: 'Mengapa jawapan ini betul?',
      whyRightLabel: 'Mengapa jawapan ini betul?',
      stepsLabel: 'Jalan Kerja Langkah Demi Langkah',
      scoreSummaryTitle: 'Keputusan Latihan Topikal',
      scoreLabel: 'Skor Anda',
      earnedXp: 'XP Diperoleh',
      selectOptionPrompt: 'Pilih satu jawapan dahulu.',
      unlimitedNotice: 'Percubaan tanpa had — belajar daripada setiap langkah kerja.',
    },
    labs: {
      title: 'Studio Makmal Manipulatif Interaktif',
      subtitle: 'Pendekatan Konkrit–Gambar–Abstrak (CPA) untuk membina kefahaman konsep yang kukuh.',
      selectLab: 'Pilih Makmal',
      yearPresetLabel: 'Praset Tahap Tahun',
      linkedChapters: 'Bab Berkaitan',
      tryChallenge: 'Cabaran Mini',
      resetLab: 'Set Semula Makmal',
    },
    uasa: {
      title: 'Simulasi Pentaksiran UASA & KBAT',
      subtitle: 'Latih tubi pantas Tahap 1 dan set UASA Bahagian A & B Tahap 2 berserta skema pemarkahan.',
      selectPaper: 'Pilih Kertas Pentaksiran',
      speedDrillTag: 'Latih Tubi Pantas',
      uasaSetTag: 'Set Format UASA',
      sectionA: 'Bahagian A (Teras & Struktur)',
      sectionB: 'Bahagian B (Penyelesaian Masalah & KBAT)',
      marksUnit: 'markah',
      durationLabel: 'Tempoh',
      questionsUnit: 'soalan',
      startExam: 'Mula Pentaksiran',
      submitExam: 'Hantar Kertas Jawapan',
      reviewAnswers: 'Skema Pemarkahan & Semakan',
      retakeExam: 'Ulang Kertas Ini',
      timeRemaining: 'Baki Masa',
      pauseTimer: 'Jeda Masa',
      resumeTimer: 'Sambung Masa',
      pausedBadge: 'Dijeda',
      markingSchemeTitle: 'Skema Pemarkahan',
      gradeLabel: 'Gred',
      recentResults: 'Rekod Pentaksiran UASA',
      noResultsYet: 'Belum ada kertas UASA yang diselesaikan.',
      answeredProgress: 'soalan dijawab',
      unansweredPrompt: 'Anda masih mempunyai soalan yang belum dijawab. Tetap hantar?',
      yourChoice: 'Jawapan Anda',
      correctChoice: 'Jawapan Tepat',
      notAnswered: 'Tidak dijawab',
    },
    vault: {
      title: 'Bank Rumus & Glosari DLP',
      subtitle: 'Rujukan pantas rumus matematik, penukaran unit, dan kamus istilah BM ↔ EN Tahun 1–6.',
      formulasTab: 'Bank Rumus & Unit',
      glossaryTab: 'Glosari Istilah DLP (BM ↔ EN)',
      exampleLabel: 'Contoh',
      yearsLabel: 'Tahun',
      noMatches: 'Tiada rumus atau istilah sepadan ditemui.',
      bmTermLabel: 'Bahasa Melayu',
      enTermLabel: 'English (DLP)',
      formulasCount: 'rumus',
      termsCount: 'istilah',
    },
    mastery: {
      title: 'Papan Pemuka Penguasaan PBD (TP1–TP6)',
      subtitle: 'Semua statistik di bawah dikira secara langsung daripada aktiviti sebenar anda dalam pelayar ini.',
      xpLabel: 'Jumlah XP',
      streakLabel: 'Streak Harian',
      daysUnit: 'hari',
      notesDoneLabel: 'Nota Selesai',
      flashcardsMasteredLabel: 'Kad Imbas Dikuasai',
      pbdBandLabel: 'Tahap Penguasaan PBD',
      noQuizYetHint: 'Lengkapkan kuiz bab untuk mengira Tahap Penguasaan (TP1–TP6) sebenar anda.',
      basedOnQuizzes: 'Berdasarkan purata skor kuiz',
      yearBreakdownTitle: 'Penguasaan Mengikut Tahun (Tahun 1–6)',
      strandBreakdownTitle: 'Penguasaan Mengikut 8 Bidang KSSR',
      milestonesTitle: 'Lencana Pencapaian',
      uasaHistoryTitle: 'Sejarah Keputusan UASA',
      noActivityYet: 'Belum ada rekod latihan lagi — mulakan mana-mana bab atau kuiz!',
      chaptersUnit: 'bab',
      avgScoreLabel: 'Purata Kuiz',
      badges: {
        firstNote: { title: 'Pembaca Pertama', desc: 'Tanda sekurang-kurangnya 1 nota bab selesai.' },
        quizStarter: { title: 'Penjelajah Kuiz', desc: 'Selesaikan sekurang-kurangnya 1 kuiz topikal.' },
        flashcardTen: { title: 'Ingatan Tajam', desc: 'Kuasai sekurang-kurangnya 10 kad imbas.' },
        uasaFinisher: { title: 'Calon UASA Bersedia', desc: 'Lengkapkan sekurang-kurangnya 1 kertas UASA.' },
        tpFourPlus: { title: 'Kompeten Sistematik', desc: 'Capai tahap penguasaan TP4 atau lebih tinggi.' },
        xpTwoFifty: { title: 'Bintang KiraCerdas', desc: 'Kumpul sekurang-kurangnya 250 XP.' },
      },
    },
    quest: {
      title: 'Kembara Kira — Permainan Matematik Bertahap',
      subtitle:
        'Mula dari asas paling mudah hingga ke tahap Juara Tahun 6. Setiap kesilapan dibimbing dengan petunjuk visual supaya anda faham, bukan menghafal.',
      totalStarsLabel: 'Jumlah Bintang',
      rankLabel: 'Pangkat Kembara',
      ranks: {
        seedling: 'Perintis Asas',
        explorer: 'Penjelajah Kira',
        knight: 'Pendekar Nombor',
        champion: 'Juara KSSR',
      },
      soundOn: 'Bunyi Aktif',
      soundOff: 'Bunyi Senyap',
      unlockAllLabel: 'Buka Semua Tahap (Mod Guru/Ibu Bapa)',
      unlockAllHint: 'Benarkan murid melompat ke mana-mana dunia tanpa perlu habiskan tahap awal.',
      placementTrigger: 'Ujian Diagnostik 5 Minit (Cari Laluan Anak)',
      placementTitle: 'Ujian Diagnostik Adaptif 5 Minit (12–15 Soalan)',
      placementSubtitle:
        'Jawab soalan bergambar dengan tenang. Tiada markah gagal — kami bina Peta Skill dan cadangkan misi pertama paling sesuai untuk kamu!',
      placementQuestionLabel: 'Soalan Diagnostik',
      placementCompleteTitle: 'Cadangan Dunia Permulaan Anda',
      placementRecommendedPrefix: 'Kami cadangkan anda mula di',
      placementStartBtn: 'Terus ke Dunia Disyorkan',
      placementSkipBtn: 'Mula dari Pulau Permulaan (Asas 1–10)',
      stageLabel: 'Tahap',
      bossTag: 'Cabaran Boss',
      lockedTag: 'Terkunci',
      playStage: 'Main Sekarang',
      replayStage: 'Main Semula',
      completedStars: 'Bintang Terbaik',
      backToMap: 'Kembali ke Peta Dunia',
      questionProgress: 'Soalan',
      bossShieldLabel: 'Perisai Boss',
      comboLabel: 'Kombo',
      hintBtn: 'Bantuan Visual',
      hint1Title: 'Petunjuk Visual (Langkah 1)',
      hint2Title: 'Cara Kira Pantas (Langkah 2)',
      gentleRetry: 'Tidak mengapa! Cuba lihat petunjuk visual di atas dan pilih jawapan lain.',
      correctPraise: 'Hebat! Jawapan anda tepat sekali.',
      nextQuestion: 'Soalan Seterusnya',
      finishStage: 'Lihat Ganjaran Tahap',
      victoryTitle: 'Tahniah! Tahap Berjaya Ditawan',
      victoryBossTitle: 'Hebat! Boss Dunia Berjaya Dikalahkan',
      accuracyLabel: 'Ketepatan',
      xpEarnedLabel: 'XP Diperoleh',
      starsEarnedLabel: 'Bintang Diperoleh',
      reviewNotesBtn: 'Ulang Kaji Nota Bab',
      openLabBtn: 'Cuba Makmal Interaktif',
      replayNewNumbers: 'Main Lagi (Nombor Baharu)',
      nextStageBtn: 'Tahap Seterusnya',
      worldBadgeUnlocked: 'Lencana Dunia',
      masteryCardTitle: 'Kemajuan Kembara Game (Asas → Tahun 6)',
      masteryCardSubtitle: 'Kumpul 3 bintang setiap tahap dengan bimbingan visual langkah demi langkah.',
      worldsClearedLabel: 'Dunia Ditawan',
      openQuestBtn: 'Buka Kembara Game',
      upNextBadge: 'Seterusnya untuk Anda',
      upNextCta: 'Terus Main Tahap Ini',
      difficultyLabel: 'Tahap Kesukaran',
      difficultyEasy: 'Asas & Mesra',
      difficultyMedium: 'Pertengahan',
      difficultyHard: 'Cabaran Lanjutan',
      warmupBadge: 'Pelajaran Kilat Cikgu Kira (10 Saat)',
      warmupTitle: 'Lihat Contoh Visual Sebelum Mula',
      warmupStartBtn: 'Faham! Mula Main',
      warmupSkipBtn: 'Langkau terus ke soalan',
      hopForwardBtn: 'Lompat +1',
      hopBackwardBtn: 'Undur -1',
      autoHopBtn: 'Tunjuk Semua',
      resetBoardBtn: 'Mula Semula',
      hopsCountLabel: 'Lompatan',
      tapEmptyHint: 'Ketik petak kosong untuk letak titik bantuan',
      addedDotsLabel: 'Titik ditambah',
      tapRowSkipHint: 'Ketik mana-mana baris untuk bilang lompat',
      showTileNumbersBtn: 'Nombor Petak Luas',
      showFenceSidesBtn: 'Ukuran Pagar Luar',
      keepInHeadLabel: 'Simpan di Kepala',
      countFingersLabel: 'Bilang dengan Jari',
      placeValueTens: 'Puluh',
      placeValueOnes: 'Sa',
      regroupArrowLabel: '10 Sa → 1 Puluh',
      tapFingerPrompt: 'Tekan jari yang menyala satu demi satu untuk mengira!',
      tapHereChip: 'Tekan!',
      fingersTappedLabel: 'Jari dikira',
      tapDotCountHint: 'Ketik setiap titik hijau untuk mengira satu per satu!',
      countedDotsLabel: 'Dikira',
      tapNoteCountHint: 'Ketik setiap wang kertas untuk mengira jumlah:',
      liveTotalRmLabel: 'Jumlah Dikira',
      regroupBtnAdd: 'Tukar 10 Sa → 1 Puluh',
      regroupBtnSub: 'Pinjam 1 Puluh → 10 Sa',
      countMinuteStepBtn: 'Kira Minit (+5)',
      tapNextSideBtn: 'Kira Sisi (+1 Sisi)',
      fillNextRowBtn: 'Isi Baris Seterusnya',
      tapSliceHint: 'Ketik bahagian berlorek satu demi satu:',
      warmupTryPrompt: 'Cuba tekan jari di bawah satu demi satu untuk melihat caranya!',
      warmupTryFingers: 'Cuba tekan jari di bawah satu demi satu untuk melihat caranya!',
      warmupTryJump: 'Tekan butang lompat untuk lihat penukaran unit!',
      warmupTryCandidates: 'Ketik nombor calon atau uji bahagi (÷2, ÷3, ÷5) di bawah!',
      warmupTryTenFrame: 'Ketik titik atau petak kosong untuk mengira bersama!',
      warmupTryBaseTen: 'Tekan butang tukar blok untuk lihat kumpul semula!',
      warmupTryArray: 'Ketik baris demi baris pada grid untuk bilang lompat!',
      warmupTryFraction: 'Ketik bahagian berlorek untuk mengira pecahan!',
      warmupTryMoneyClock: 'Ketik wang kertas RM atau butang minit untuk mengira!',
      warmupTryGeometry: 'Tekan butang sisi / baris untuk ukur bentuk ini!',
      warmupTryData: 'Ketik palang atau titik skala untuk meneroka data!',
    },
    arcade: {
      worldsTab: 'Peta Kembara (7 Dunia · 28 Tahap)',
      arcadeTab: `Arkade Mini (${ARCADE_GAMES.length} Permainan)`,
      filters: {
        all: 'Semua',
        preschool: 'Prasekolah 3-6',
        tahap1: 'Tahap 1',
        tahap2: 'Tahap 2',
        heritage: 'Tradisional MY',
      },
      arcadeHeading: `Arkade Mini Matematik (${ARCADE_GAMES.length} Permainan)`,
      arcadeSubtitle:
        'Pilih permainan ikut umur daripada prasekolah hingga Tahap 2, termasuk permainan warisan Malaysia seperti Congkak dan Batu Seremban.',
      spotlightTitle: `Cuba ${ARCADE_GAMES.length} Permainan Arkade Mini Ikut Umur`,
      spotlightSubtitle:
        'Kira Epal Prasekolah, Congkak, Batu Seremban, Sudoku Mini, Kilat Sifir, dan Arena Kuiz OX.',
      spotlightCta: 'Buka Arkade Mini',
      playGameBtn: 'Main',
      replayGameBtn: 'Main Lagi',
      bestScoreLabel: 'Skor Terbaik',
      playsLabel: 'kali main',
      twoPlayerTag: '2 Pemain',
      fullscreenEnter: 'Skrin Penuh',
      fullscreenExit: 'Keluar Skrin Penuh',
      masteryArcadeStarsLabel: 'Bintang Arkade',
      masteryArcadePlayedLabel: 'Permainan Dicuba',
      openArcadeBtn: 'Buka Arkade',
      loadingGame: 'Memuatkan permainan...',
    },
    media: {
      playVideo: 'Mainkan Klip',
      pauseVideo: 'Jeda Klip',
      silentLoopBadge: 'Gelung Senyap',
      realWorldContext: 'Konteks Dunia Sebenar',
      conceptPhoto: 'Foto Rujukan',
      conceptVideo: 'Klip Konsep',
      sourceLink: 'Sumber Wikimedia Commons',
      creditsTrigger: 'Kredit & Lesen Media',
      creditsTitle: 'Kredit & Lesen Media Tempatan',
      creditsSubtitle: 'Semua gambar dan klip video dihoskan secara tempatan dengan lesen bebas royalti.',
      licenseLabel: 'Lesen',
      authorLabel: 'Pencipta',
      sourceLabel: 'Sumber',
      localFileLabel: 'Fail Tempatan',
      imageKind: 'Foto',
      videoKind: 'Video',
    },
    pbd: {
      1: {
        code: 'TP1',
        title: 'Tahu (Asas)',
        summary: 'Mengenal pasti nombor, simbol, dan pengetahuan asas matematik.',
      },
      2: {
        code: 'TP2',
        title: 'Tahu & Faham',
        summary: 'Menerangkan konsep asas dan melakukan pengiraan mudah dengan bimbingan.',
      },
      3: {
        code: 'TP3',
        title: 'Tahu, Faham & Boleh Buat',
        summary: 'Mengaplikasikan konsep serta algoritma bentuk lazim bagi masalah rutin.',
      },
      4: {
        code: 'TP4',
        title: 'Berkebolehan Sistematik',
        summary: 'Menyelesaikan masalah harian rutin secara tepat dan tersusun.',
      },
      5: {
        code: 'TP5',
        title: 'Berkebolehan Terpuji',
        summary: 'Menggunakan pelbagai strategi penyelesaian masalah rutin yang lebih kompleks.',
      },
      6: {
        code: 'TP6',
        title: 'Mithali (KBAT & Kreatif)',
        summary: 'Menyelesaikan masalah bukan rutin secara kreatif, inovatif, dan menaakul dengan jelas.',
      },
    },
    strands: {
      numbers: 'Nombor & Operasi',
      fractions: 'Pecahan, Perpuluhan & Peratus',
      money: 'Wang (RM & Sen)',
      time: 'Masa & Waktu',
      measurement: 'Panjang, Jisim & Isi Padu',
      geometry: 'Ruang & Geometri',
      coordinates: 'Koordinat, Nisbah & Kadaran',
      data: 'Pengurusan Data & Kebolehjadian',
    },
    labNames: {
      'place-value': {
        title: 'Makmal Nilai Tempat & Abakus',
        subtitle: 'Teroka blok asas-10, cerakinan nombor, dan bentuk lazim.',
      },
      fractions: {
        title: 'Makmal Pecahan, Perpuluhan & Peratus',
        subtitle: 'Bandingkan pecahan setara dan tukar bentuk secara visual.',
      },
      ringgit: {
        title: 'Makmal Wang Malaysia (RM)',
        subtitle: 'Susun wang kertas & syiling serta kira baki dan diskaun.',
      },
      clock: {
        title: 'Makmal Jam Analog & 24-Jam',
        subtitle: 'Gerakkan jarum jam dan kira tempoh masa antara waktu.',
      },
      measurement: {
        title: 'Makmal Penukaran Unit Sukatan',
        subtitle: 'Tukar unit mm, cm, m, km, g, kg, ml, dan l serta-merta.',
      },
      geometry: {
        title: 'Makmal Bentuk 2D, 3D & Sudut',
        subtitle: 'Ukur perimeter, luas, isi padu, dan jenis sudut secara interaktif.',
      },
      'coordinates-ratio': {
        title: 'Makmal Satah Cartes & Nisbah',
        subtitle: 'Plot titik (x, y) pada sukuan pertama dan uji nisbah setara.',
      },
      'data-probability': {
        title: 'Makmal Graf Data & Kebolehjadian',
        subtitle: 'Bina piktograf/carta palang, kira min/mod/median, dan uji kebolehjadian.',
      },
    },
    kssrAreas: {
      'numbers-ops': 'Nombor dan Operasi',
      'measurement-geometry': 'Sukatan dan Geometri',
      'relationship-algebra': 'Perkaitan dan Algebra',
      'statistics-probability': 'Statistik dan Kebarangkalian',
      discrete: 'Matematik Diskret',
    },
  },
  en: {
    brand: {
      name: 'KiraCerdas KSSR',
      tagline: 'Primary School Mathematics Years 1–6',
      kssrBadge: 'Aligned with DSKP KSSR Semakan & UASA',
      disclaimer:
        'Independent KSSR Semakan Primary Mathematics (Years 1–6) learning companion — not officially endorsed by MOE Malaysia. All progress is stored locally in your browser.',
    },
    nav: {
      home: 'Home',
      tuition: 'Tuition',
      topicsAndLabs: 'Topics & Labs',
      arcade: 'Arcade',
      uasaExam: 'UASA Exam',
      report: 'Report',
      curriculum: 'Curriculum',
      quest: 'Math Quest',
      labs: 'Interactive Labs',
      uasa: 'UASA & HOTS',
      vault: 'Formula & DLP Glossary',
      mastery: 'Mastery PBD',
      guide: 'Start Guide',
      about: 'About, FAQ & Privacy',
      skipToContent: 'Skip to main content',
      menuOpen: 'Open navigation menu',
      menuClose: 'Close navigation menu',
    },
    controls: {
      language: 'Language',
      switchToBm: 'BM',
      switchToEn: 'EN',
      themeLight: 'Light Mode',
      themeDark: 'Dark Mode',
      toggleTheme: 'Toggle color theme',
      yearPrefix: 'Year',
      tahap1: 'Level 1 (Years 1–3)',
      tahap2: 'Level 2 (Years 4–6)',
      allYears: 'All Years',
      allStrands: 'All Strands',
      allAreas: 'All DSKP Areas',
      searchPlaceholder: 'Search topics, terms, or formulas...',
      clearSearch: 'Clear search',
      back: 'Back',
      next: 'Next',
      previous: 'Previous',
      close: 'Close',
      reset: 'Reset',
      resetProgress: 'Reset Progress',
      resetConfirm: 'Are you sure you want to clear all your local quiz scores, flashcards, and XP?',
      confirmAction: 'Yes, Clear Progress',
      cancel: 'Cancel',
    },
    home: {
      heroTitle: 'Help your child build strong KSSR Math foundations (Years 1–6), step by step.',
      heroSubtitle:
        'Bilingual (BM & EN) visual learning with clear notes, 8 interactive manipulative labs, and 42 mastery games. Calm self-paced practice by default, with optional timed challenges.',
      startLearning: 'Start 5-Min Diagnostic',
      questBannerTitle: 'Building Confidence Step by Step? Try Progressive Math Quest!',
      questBannerSubtitle:
        'Level up calmly from Counting 1–10 (Starter Island) all the way to Year 6 with visual hints and zero pressure.',
      questBannerCta: 'Start Math Quest',
      yearPickerTitle: 'Pick Your Year & Explore 8 KSSR Chapters',
      yearPickerSubtitle: 'Topics structured by MOE DSKP KSSR Semakan (Level 1 & Level 2).',
      chaptersCompletedOf: 'chapters completed',
      labsPreviewTitle: '8 Interactive Manipulative Labs',
      labsPreviewSubtitle: 'Test Concrete–Pictorial–Abstract concepts live on your screen.',
      viewAllLabs: 'Open Lab Studio',
      brollGalleryTitle: 'Mathematics in Real Life',
      brollGallerySubtitle: 'Concept clips and real photographs across all 8 KSSR learning strands.',
      openChapter: 'Open Chapter',
      openLab: 'Open Lab',
    },
    curriculum: {
      title: 'KSSR Mathematics Curriculum',
      subtitle: 'Browse all 48 Year 1–6 chapters with visual notes, worked examples, flashcards, and TP quizzes.',
      chaptersCount: 'chapters available',
      minutesUnit: 'min',
      filterByYear: 'School Year',
      filterByArea: 'DSKP Learning Area',
      filterByStrand: 'Topic Strand',
      noResults: 'No chapters match your current filters or search.',
      completedBadge: 'Done',
      bestScoreBadge: 'Best Score',
      objectivesTitle: 'Learning Objectives (DSKP)',
      realWorldTitle: 'Real-World Connection',
      watchConceptVideo: 'Concept Micro-Video',
      backToCurriculum: 'Curriculum',
      breadcrumbYear: 'Year',
      chapterPrefix: 'Chapter',
    },
    chapterTabs: {
      notes: 'Visual Notes',
      videos: 'Video Lessons',
      examples: 'Worked Steps',
      tips: 'Tips & HOTS',
      flashcards: 'Flashcards',
      quiz: 'Practice Quiz',
      liveLabTitle: 'Try It Live',
      liveLabSubtitle: 'Adjust values in this manipulative to see the mathematics update visually.',
      openFullLab: 'Open Full Lab',
    },
    videoLessons: {
      overviewHeading: 'Chapter Overview Video',
      subtopicsHeading: 'Subtopic Videos',
      loading: 'Loading lesson videos…',
      unavailable: 'Lesson videos for this chapter are not available yet.',
      watchSubtopic: 'Watch Subtopic Video',
      hideVideo: 'Hide Video',
      closePlayer: 'Close Player',
      playVideoPrefix: 'Play video:',
      watchOnYouTube: 'Watch on YouTube',
      offlineFallback: 'Video preview unavailable offline.',
    },
    notes: {
      markAsRead: 'Quick Check & Complete Notes (+25 XP)',
      markedAsRead: 'Notes Complete',
      formulaLabel: 'Key Formula / Rule',
      keyPointsLabel: 'Key Takeaways',
      lazimLabel: 'Vertical Algorithm',
      infographicBadge: 'Visual Infographic',
      memoryCueLabel: 'Easy Memory Tip:',
    },
    examples: {
      stepLabel: 'Step',
      revealNextStep: 'Reveal Next Step',
      revealAllSteps: 'Show All Steps',
      hideSteps: 'Hide Steps',
      markHintLabel: 'UASA Marking Hint',
      finalAnswerLabel: 'Final Answer',
      noExamples: 'No worked examples available.',
    },
    tips: {
      tipBadge: 'Quick Tip',
      mistakeBadge: 'Common Mistake',
      kbatBadge: 'HOTS Challenge',
      mistakeWarningLabel: 'Avoid This Trap',
      kbatFrameworkTitle: '3-Step HOTS Problem Strategy',
      kbatStep1: '1. Underline Key Data',
      kbatStep2: '2. Circle Target Question',
      kbatStep3: '3. Choose Operations & Check',
      visualGuideBtn: 'Visual Concept Guide',
      visualGuideHideBtn: 'Hide Visual Guide',
      visualMapTitle: 'Strand Visual Concept Map',
    },
    flashcards: {
      tapToFlip: 'Click card or press Space/Enter to flip',
      frontLabel: 'Prompt / Concept',
      backLabel: 'Answer / Explanation',
      hintLabel: 'Hint',
      iKnowThis: 'Mark Mastered (+10 XP)',
      masteredDone: 'Mastered',
      stillLearning: 'Still Learning',
      masteredCount: 'mastered',
      shuffle: 'Shuffle Cards',
      cardOf: 'Card',
    },
    quiz: {
      questionLabel: 'Question',
      tpBadgePrefix: 'TP',
      submitAnswer: 'Check Answer',
      nextQuestion: 'Next Question',
      finishQuiz: 'View Results',
      retryQuiz: 'Try Again',
      correctFeedback: 'Well done! That is correct.',
      incorrectFeedback: 'Not quite! Review the worked solution below.',
      explanationLabel: 'Why is this right?',
      whyRightLabel: 'Why is this right?',
      stepsLabel: 'Step-by-Step Working',
      scoreSummaryTitle: 'Chapter Quiz Summary',
      scoreLabel: 'Your Score',
      earnedXp: 'XP Earned',
      selectOptionPrompt: 'Please select an answer first.',
      unlimitedNotice: 'Unlimited attempts — learn from every worked explanation.',
    },
    labs: {
      title: 'Interactive Manipulative Lab Studio',
      subtitle: 'Concrete–Pictorial–Abstract (CPA) explorations to build deep conceptual understanding.',
      selectLab: 'Select Lab',
      yearPresetLabel: 'Year Level Preset',
      linkedChapters: 'Linked Chapters',
      tryChallenge: 'Mini Challenge',
      resetLab: 'Reset Lab',
    },
    uasa: {
      title: 'UASA & HOTS Assessment Simulator',
      subtitle: 'Level 1 speed drills and Level 2 Section A & B UASA sets with step-by-step marking schemes.',
      selectPaper: 'Select Assessment Paper',
      speedDrillTag: 'Speed Drill',
      uasaSetTag: 'UASA Format Set',
      sectionA: 'Section A (Core & Structured)',
      sectionB: 'Section B (Problem Solving & HOTS)',
      marksUnit: 'marks',
      durationLabel: 'Duration',
      questionsUnit: 'questions',
      startExam: 'Start Assessment',
      submitExam: 'Submit Paper',
      reviewAnswers: 'Marking Scheme & Review',
      retakeExam: 'Retake This Paper',
      timeRemaining: 'Time Remaining',
      pauseTimer: 'Pause Timer',
      resumeTimer: 'Resume Timer',
      pausedBadge: 'Paused',
      markingSchemeTitle: 'Marking Scheme',
      gradeLabel: 'Grade',
      recentResults: 'Recent UASA Results',
      noResultsYet: 'No UASA papers completed yet.',
      answeredProgress: 'questions answered',
      unansweredPrompt: 'You still have unanswered questions. Submit anyway?',
      yourChoice: 'Your Answer',
      correctChoice: 'Correct Answer',
      notAnswered: 'Not answered',
    },
    vault: {
      title: 'Formula Vault & DLP Glossary',
      subtitle: 'Quick reference of key mathematics formulas, unit conversions, and BM ↔ EN DLP terms for Years 1–6.',
      formulasTab: 'Formula & Unit Bank',
      glossaryTab: 'DLP Glossary (BM ↔ EN)',
      exampleLabel: 'Example',
      yearsLabel: 'Years',
      noMatches: 'No matching formulas or terms found.',
      bmTermLabel: 'Bahasa Melayu',
      enTermLabel: 'English (DLP)',
      formulasCount: 'formulas',
      termsCount: 'terms',
    },
    mastery: {
      title: 'PBD Mastery Dashboard (TP1–TP6)',
      subtitle: 'All metrics below are computed directly from your real stored activity in this browser.',
      xpLabel: 'Total XP',
      streakLabel: 'Daily Streak',
      daysUnit: 'days',
      notesDoneLabel: 'Notes Done',
      flashcardsMasteredLabel: 'Flashcards Mastered',
      pbdBandLabel: 'PBD Mastery Band',
      noQuizYetHint: 'Complete chapter quizzes to calculate your real PBD Mastery Level (TP1–TP6).',
      basedOnQuizzes: 'Based on average quiz accuracy',
      yearBreakdownTitle: 'Mastery by School Year (Years 1–6)',
      strandBreakdownTitle: 'Mastery Across 8 KSSR Strands',
      milestonesTitle: 'Achievement Milestones',
      uasaHistoryTitle: 'UASA Assessment History',
      noActivityYet: 'No practice activity recorded yet — start any chapter or quiz!',
      chaptersUnit: 'chapters',
      avgScoreLabel: 'Avg Quiz',
      badges: {
        firstNote: { title: 'First Reader', desc: 'Complete at least 1 chapter note.' },
        quizStarter: { title: 'Quiz Explorer', desc: 'Complete at least 1 topical quiz.' },
        flashcardTen: { title: 'Sharp Memory', desc: 'Master at least 10 flashcards.' },
        uasaFinisher: { title: 'UASA Ready', desc: 'Complete at least 1 UASA assessment paper.' },
        tpFourPlus: { title: 'Systematic Thinker', desc: 'Reach PBD Mastery Band TP4 or higher.' },
        xpTwoFifty: { title: 'KiraCerdas Star', desc: 'Earn at least 250 XP.' },
      },
    },
    quest: {
      title: 'KiraCerdas Math Quest — Progressive Adventure',
      subtitle:
        'Start calmly from foundational basics and climb to Year 6. Every mistake unlocks visual scaffolding so you truly understand.',
      totalStarsLabel: 'Total Stars',
      rankLabel: 'Quest Rank',
      ranks: {
        seedling: 'Foundation Sprout',
        explorer: 'Number Explorer',
        knight: 'Math Ranger',
        champion: 'KSSR Champion',
      },
      soundOn: 'Sound On',
      soundOff: 'Muted',
      unlockAllLabel: 'Unlock All Stages (Parent/Teacher Mode)',
      unlockAllHint: 'Allow learners to jump directly into any world without clearing earlier stages.',
      placementTrigger: '5-Min Diagnostic (Find Your Path)',
      placementTitle: 'Adaptive 5-Min Diagnostic (12–15 Questions)',
      placementSubtitle:
        'Answer calm visual questions at your own pace. There is no failing score — we map your strengths and recommend your best first mission!',
      placementQuestionLabel: 'Diagnostic Check',
      placementCompleteTitle: 'Your Recommended Starting World',
      placementRecommendedPrefix: 'We recommend starting at',
      placementStartBtn: 'Jump to Recommended World',
      placementSkipBtn: 'Start from Starter Island (Basics 1–10)',
      stageLabel: 'Stage',
      bossTag: 'Boss Challenge',
      lockedTag: 'Locked',
      playStage: 'Play Now',
      replayStage: 'Play Again',
      completedStars: 'Best Stars',
      backToMap: 'Back to World Map',
      questionProgress: 'Question',
      bossShieldLabel: 'Boss Shield',
      comboLabel: 'Combo',
      hintBtn: 'Visual Hint',
      hint1Title: 'Visual Clue (Step 1)',
      hint2Title: 'Quick Strategy (Step 2)',
      gentleRetry: 'No worries! Look at the highlighted visual clue above and try another choice.',
      correctPraise: 'Awesome! You nailed it.',
      nextQuestion: 'Next Question',
      finishStage: 'Claim Stage Reward',
      victoryTitle: 'Stage Cleared!',
      victoryBossTitle: 'World Boss Defeated!',
      accuracyLabel: 'Accuracy',
      xpEarnedLabel: 'XP Earned',
      starsEarnedLabel: 'Stars Earned',
      reviewNotesBtn: 'Review Chapter Notes',
      openLabBtn: 'Open Interactive Lab',
      replayNewNumbers: 'Play Again (Fresh Numbers)',
      nextStageBtn: 'Next Stage',
      worldBadgeUnlocked: 'World Badge',
      masteryCardTitle: 'Math Quest Progress (Basics → Year 6)',
      masteryCardSubtitle: 'Collect up to 3 stars per stage with guided visual scaffolding.',
      worldsClearedLabel: 'Worlds Cleared',
      openQuestBtn: 'Open Math Quest',
      upNextBadge: 'Up Next for You',
      upNextCta: 'Play This Stage Now',
      difficultyLabel: 'Difficulty',
      difficultyEasy: 'Gentle Basics',
      difficultyMedium: 'Intermediate',
      difficultyHard: 'Advanced Challenge',
      warmupBadge: "Coach Kira's 10-Second Visual Trick",
      warmupTitle: 'See How It Works Before You Play',
      warmupStartBtn: "Got It! Let's Play",
      warmupSkipBtn: 'Skip straight to questions',
      hopForwardBtn: 'Hop +1',
      hopBackwardBtn: 'Hop -1',
      autoHopBtn: 'Auto Hop',
      resetBoardBtn: 'Reset',
      hopsCountLabel: 'Hops',
      tapEmptyHint: 'Tap empty squares to place helper dots',
      addedDotsLabel: 'Helper dots added',
      tapRowSkipHint: 'Tap any row to skip-count',
      showTileNumbersBtn: 'Number Area Tiles',
      showFenceSidesBtn: 'Show Perimeter Sides',
      keepInHeadLabel: 'Keep in Head',
      countFingersLabel: 'Count on Fingers',
      placeValueTens: 'Tens',
      placeValueOnes: 'Ones',
      regroupArrowLabel: '10 Ones → 1 Ten',
      tapFingerPrompt: 'Tap each glowing finger one by one to count!',
      tapHereChip: 'Tap!',
      fingersTappedLabel: 'Fingers tapped',
      tapDotCountHint: 'Tap each green dot to count one by one!',
      countedDotsLabel: 'Counted',
      tapNoteCountHint: 'Tap each banknote to add to your stack:',
      liveTotalRmLabel: 'Running Total',
      regroupBtnAdd: 'Trade 10 Ones → 1 Ten',
      regroupBtnSub: 'Borrow 1 Ten → 10 Ones',
      countMinuteStepBtn: 'Count Minutes (+5)',
      tapNextSideBtn: 'Count Next Side',
      fillNextRowBtn: 'Fill Next Row',
      tapSliceHint: 'Tap shaded parts one by one:',
      warmupTryPrompt: 'Try tapping each finger below one by one to see how it works!',
      warmupTryFingers: 'Try tapping each finger below one by one to see how it works!',
      warmupTryJump: 'Tap the jump button to see the unit conversion!',
      warmupTryCandidates: 'Tap a candidate number or test divisibility (÷2, ÷3, ÷5) below!',
      warmupTryTenFrame: 'Tap dots or empty slots to count along!',
      warmupTryBaseTen: 'Tap the trade button to see regrouping live!',
      warmupTryArray: 'Tap row by row on the grid to skip-count!',
      warmupTryFraction: 'Tap the shaded parts to count the fraction!',
      warmupTryMoneyClock: 'Tap each RM note or minute step to count!',
      warmupTryGeometry: 'Tap the side / row button to measure this shape!',
      warmupTryData: 'Tap bars or scale points to explore the data!',
    },
    arcade: {
      worldsTab: 'Quest Map (7 Worlds · 28 Stages)',
      arcadeTab: `Mini Arcade (${ARCADE_GAMES.length} Games)`,
      filters: {
        all: 'All',
        preschool: 'Preschool 3-6',
        tahap1: 'Stage 1',
        tahap2: 'Stage 2',
        heritage: 'MY Heritage',
      },
      arcadeHeading: `Math Mini Arcade (${ARCADE_GAMES.length} Games)`,
      arcadeSubtitle:
        'Pick age-appropriate games from preschool to Stage 2, including Malaysian heritage classics Congkak and Batu Seremban.',
      spotlightTitle: `Try ${ARCADE_GAMES.length} Age-Based Mini Arcade Games`,
      spotlightSubtitle:
        'Preschool Apple Counter, Congkak, Batu Seremban, Logic Sudoku, Mental Math Sprint, and OX Arena.',
      spotlightCta: 'Open Mini Arcade',
      playGameBtn: 'Play',
      replayGameBtn: 'Play Again',
      bestScoreLabel: 'Best Score',
      playsLabel: 'plays',
      twoPlayerTag: '2 Players',
      fullscreenEnter: 'Fullscreen',
      fullscreenExit: 'Exit Fullscreen',
      masteryArcadeStarsLabel: 'Arcade Stars',
      masteryArcadePlayedLabel: 'games played',
      openArcadeBtn: 'Open Arcade',
      loadingGame: 'Loading game...',
    },
    media: {
      playVideo: 'Play Clip',
      pauseVideo: 'Pause Clip',
      silentLoopBadge: 'Silent Loop',
      realWorldContext: 'Real-World Context',
      conceptPhoto: 'Reference Photo',
      conceptVideo: 'Concept Clip',
      sourceLink: 'Wikimedia Commons Source',
      creditsTrigger: 'Media Credits & Licenses',
      creditsTitle: 'Local Media Credits & Licenses',
      creditsSubtitle: 'All photographs and video clips are bundled locally under royalty-free licenses.',
      licenseLabel: 'License',
      authorLabel: 'Creator',
      sourceLabel: 'Source',
      localFileLabel: 'Local Asset',
      imageKind: 'Photo',
      videoKind: 'Video',
    },
    pbd: {
      1: {
        code: 'TP1',
        title: 'Know (Foundational)',
        summary: 'Recognizes numbers, mathematical symbols, and basic facts.',
      },
      2: {
        code: 'TP2',
        title: 'Know & Understand',
        summary: 'Explains basic concepts and performs simple calculations with guidance.',
      },
      3: {
        code: 'TP3',
        title: 'Know, Understand & Do',
        summary: 'Applies concepts and standard algorithms accurately to routine tasks.',
      },
      4: {
        code: 'TP4',
        title: 'Systematic Competence',
        summary: 'Solves daily routine problems systematically and accurately.',
      },
      5: {
        code: 'TP5',
        title: 'Commendable Competence',
        summary: 'Applies multiple strategies to solve complex routine problems.',
      },
      6: {
        code: 'TP6',
        title: 'Exemplary (HOTS & Creative)',
        summary: 'Solves non-routine problems creatively, innovatively, and reasons clearly.',
      },
    },
    strands: {
      numbers: 'Numbers & Operations',
      fractions: 'Fractions, Decimals & Percentages',
      money: 'Money (RM & Sen)',
      time: 'Time',
      measurement: 'Length, Mass & Volume',
      geometry: 'Space & Geometry',
      coordinates: 'Coordinates, Ratio & Proportion',
      data: 'Data Handling & Probability',
    },
    labNames: {
      'place-value': {
        title: 'Place Value & Abacus Lab',
        subtitle: 'Explore base-10 blocks, number partitioning, and vertical algorithms.',
      },
      fractions: {
        title: 'Fractions, Decimals & % Lab',
        subtitle: 'Compare equivalent fractions and convert representations visually.',
      },
      ringgit: {
        title: 'Malaysian Ringgit (RM) Lab',
        subtitle: 'Combine banknotes & coins, calculate change, and test discounts.',
      },
      clock: {
        title: 'Analog & 24-Hour Clock Lab',
        subtitle: 'Drag clock hands and compute elapsed duration between times.',
      },
      measurement: {
        title: 'Metric Unit Converter Lab',
        subtitle: 'Convert mm, cm, m, km, g, kg, ml, and l interactively.',
      },
      geometry: {
        title: '2D, 3D Shapes & Angles Lab',
        subtitle: 'Measure perimeter, area, volume, and angle types dynamically.',
      },
      'coordinates-ratio': {
        title: 'Cartesian Plane & Ratio Lab',
        subtitle: 'Plot (x, y) coordinates in the first quadrant and scale ratios.',
      },
      'data-probability': {
        title: 'Data Charts & Probability Lab',
        subtitle: 'Build pictographs/bar charts, compute mean/mode/median, and test likelihood.',
      },
    },
    kssrAreas: {
      'numbers-ops': 'Numbers and Operations',
      'measurement-geometry': 'Measurement and Geometry',
      'relationship-algebra': 'Relationship and Algebra',
      'statistics-probability': 'Statistics and Probability',
      discrete: 'Discrete Mathematics',
    },
  },
};

export function pickText(text: BilingualText, lang: Lang): string {
  return lang === 'bm' ? text.bm : text.en;
}
