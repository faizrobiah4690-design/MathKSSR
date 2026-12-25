import {
  ArrowRight,
  Award,
  BookOpen,
  Clock,
  Compass,
  Download,
  FlaskConical,
  Gamepad2,
  Home,
  Info,
  Lock,
  Maximize2,
  Play,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { lazy, Suspense, useState } from 'react';
import { useApp } from '../context/AppContext';
import type { WorldId } from '../types/math';
import { prefetchRoute } from '../utils/routePrefetch';

const PlacementModal = lazy(() =>
  import('../components/game/PlacementModal').then((m) => ({ default: m.PlacementModal }))
);

const KSSR_TERMS: { code: string; bm: string; en: string }[] = [
  {
    code: 'KSSR',
    bm: 'Kurikulum Standard Sekolah Rendah untuk murid Tahun 1 hingga Tahun 6 di Malaysia.',
    en: 'Primary School Standard Curriculum for Years 1 through 6 in Malaysia.',
  },
  {
    code: 'DSKP',
    bm: 'Dokumen Standard Kurikulum dan Pentaksiran yang menyusun tajuk dan objektif pembelajaran.',
    en: 'Curriculum and Assessment Standard Document defining topics and learning objectives.',
  },
  {
    code: 'UASA',
    bm: 'Ujian Akhir Sesi Akademik bagi Tahun 4 hingga Tahun 6 yang merangkumi Bahagian A dan B.',
    en: 'End-of-Academic-Session Test for Years 4 to 6 covering Sections A and B.',
  },
  {
    code: 'KBAT',
    bm: 'Kemahiran Berfikir Aras Tinggi yang melibatkan penyelesaian masalah beberapa langkah.',
    en: 'Higher-Order Thinking Skills focused on multi-step problem solving.',
  },
  {
    code: 'DLP',
    bm: 'Dual Language Programme untuk kelas yang belajar istilah Matematik dalam BM dan EN.',
    en: 'Dual Language Programme for learners studying Math terms in both BM and EN.',
  },
  {
    code: 'PBD',
    bm: 'Pentaksiran Bilik Darjah berasaskan Tahap Penguasaan TP1 hingga TP6.',
    en: 'Classroom-Based Assessment tracked through Mastery Levels TP1 to TP6.',
  },
];

export function GuidePage() {
  const { lang, t } = useApp();
  const isBm = lang === 'bm';
  const [diagnosticOpen, setDiagnosticOpen] = useState(false);

  const handleStartWorld = (worldId: WorldId) => {
    setDiagnosticOpen(false);
    void import('../data/questWorlds')
      .then(({ getWorldById }) => {
        const firstStage = getWorldById(worldId).stages[0];
        if (firstStage) {
          window.location.hash = `#/quest/${firstStage.id}`;
        } else {
          window.location.hash = '#/quest';
        }
      })
      .catch(() => {
        window.location.hash = '#/quest';
      });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6 sm:py-10">
      {/* Hero Header Card */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-[var(--brand-strong)]">
            <Compass aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>{isBm ? 'Panduan Mula KiraCerdas KSSR' : 'KiraCerdas KSSR Start Guide'}</span>
          </div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-4xl">
            {isBm
              ? 'Cara Mudah Guna KiraCerdas untuk Anak & Kelas'
              : 'Simple Guide to Using KiraCerdas at Home & in Class'}
          </h1>
          <p className="text-base leading-relaxed text-[var(--text-secondary)]">
            {isBm
              ? 'Ikuti laluan mengikut tahap anak, jalankan rutin 15 minit tanpa tekanan, dan urus laporan PBD terus dari pelayar tanpa akaun.'
              : 'Pick the right path for your child, follow a calm 15-minute daily routine, and manage PBD progress right in your browser with no account required.'}
          </p>
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setDiagnosticOpen(true)}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 py-2.5 text-sm font-extrabold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors"
            >
              <Compass aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>{isBm ? 'Mula Ujian Diagnostik 5 Min' : 'Start 5-Min Diagnostic'}</span>
            </button>
            <a
              href="#/curriculum"
              onPointerEnter={() => prefetchRoute('#/curriculum')}
              onFocus={() => prefetchRoute('#/curriculum')}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[var(--brand-primary)] bg-[var(--brand-soft)] px-5 py-2.5 text-sm font-bold text-[var(--brand-strong)] hover:bg-[var(--bg-canvas)] transition-colors"
            >
              <BookOpen aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>{isBm ? 'Buka Kurikulum' : 'Open Curriculum'}</span>
            </a>
            <a
              href="#/"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)] transition-colors"
            >
              <Home aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>{t.nav.home}</span>
            </a>
          </div>
        </div>
      </section>

      {/* Section 1: 4 Scenario Cards */}
      <section aria-labelledby="guide-scenarios-heading" className="space-y-4">
        <div className="space-y-1">
          <h2
            id="guide-scenarios-heading"
            className="font-display text-2xl font-bold text-[var(--text-primary)]"
          >
            {isBm
              ? '1. Pilih Laluan Mengikut Situasi Anak'
              : "1. Choose a Path for Your Child's Situation"}
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            {isBm
              ? 'Terus lompat ke bahagian paling sesuai dengan keperluan hari ini.'
              : "Jump straight to the section that best matches today's goal."}
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-[repeat(2,minmax(0,1fr))]">
          <article className="flex min-w-0 flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[var(--brand-strong)]">
                <Gamepad2 aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>{isBm ? 'Situasi A' : 'Path A'}</span>
              </div>
              <h3 className="font-display text-lg font-extrabold text-[var(--text-primary)]">
                {isBm
                  ? 'Baru mula atau lemah asas (+, -, sifir)'
                  : 'Just starting or building basics (+, -, times tables)'}
              </h3>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                {isBm
                  ? 'Mulakan di Pulau Permulaan (Asas 1-10) dengan petunjuk visual langkah demi langkah, atau ambil ujian diagnostik 5 minit.'
                  : 'Begin at Starter Island (Basics 1-10) with step-by-step visual hints, or run the 5-minute diagnostic check first.'}
              </p>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <a
                href="#/quest/w0-s1"
                onPointerEnter={() => prefetchRoute('#/quest/w0-s1')}
                onFocus={() => prefetchRoute('#/quest/w0-s1')}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-xs font-extrabold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors"
              >
                <Play aria-hidden="true" className="h-3.5 w-3.5" />
                <span>{isBm ? 'Mula Pulau Permulaan' : 'Start Starter Island'}</span>
              </a>
              <button
                type="button"
                onClick={() => setDiagnosticOpen(true)}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)] transition-colors"
              >
                {isBm ? 'Ujian Diagnostik' : 'Diagnostic Check'}
              </button>
            </div>
          </article>

          <article className="flex min-w-0 flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[var(--brand-strong)]">
                <BookOpen aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>{isBm ? 'Situasi B' : 'Path B'}</span>
              </div>
              <h3 className="font-display text-lg font-extrabold text-[var(--text-primary)]">
                {isBm
                  ? 'Ulang kaji bab sekolah hari ini'
                  : "Review today's school chapter"}
              </h3>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                {isBm
                  ? 'Akses 48 Bab Tahun 1 hingga 6 dengan 193 Video Cikgu BM HD, 145 Nota Infografik, jalan kira, kad imbas, dan kuiz topikal.'
                  : 'Browse 48 Year 1-6 chapters featuring 193 HD Malay Teacher Videos, 145 visual infographic notes, worked steps, flashcards, and quizzes.'}
              </p>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <a
                href="#/curriculum"
                onPointerEnter={() => prefetchRoute('#/curriculum')}
                onFocus={() => prefetchRoute('#/curriculum')}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-xs font-extrabold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors"
              >
                <span>{isBm ? 'Teroka 48 Bab' : 'Browse 48 Chapters'}</span>
                <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
              </a>
            </div>
          </article>

          <article className="flex min-w-0 flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[var(--brand-strong)]">
                <FlaskConical aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>{isBm ? 'Situasi C' : 'Path C'}</span>
              </div>
              <h3 className="font-display text-lg font-extrabold text-[var(--text-primary)]">
                {isBm
                  ? 'Susah faham konsep (Pecahan, Wang, Jam, Bentuk)'
                  : 'Hard to picture concepts (Fractions, Money, Clock, Shapes)'}
              </h3>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                {isBm
                  ? 'Uji terus nombor, pengangka dan penyebut pecahan, wang RM, jarum jam, sukatan, dan bentuk 2D/3D di 8 Makmal Interaktif.'
                  : 'Move numbers, fraction slices, RM notes, clock hands, units, and 2D/3D shapes directly inside the 8 Interactive Labs.'}
              </p>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <a
                href="#/labs"
                onPointerEnter={() => prefetchRoute('#/labs')}
                onFocus={() => prefetchRoute('#/labs')}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-xs font-extrabold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors"
              >
                <span>{isBm ? 'Buka 8 Makmal Interaktif' : 'Open 8 Interactive Labs'}</span>
                <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
              </a>
            </div>
          </article>

          <article className="flex min-w-0 flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[var(--brand-strong)]">
                <Award aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>{isBm ? 'Situasi D' : 'Path D'}</span>
              </div>
              <h3 className="font-display text-lg font-extrabold text-[var(--text-primary)]">
                {isBm
                  ? 'Persediaan peperiksaan UASA (Tahun 4-6)'
                  : 'UASA exam preparation (Years 4-6)'}
              </h3>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                {isBm
                  ? 'Berlatih kertas format Bahagian A dan B berserta skema markah langkah demi langkah serta rujukan pantas rumus dan istilah dwibahasa.'
                  : 'Practice Section A and B papers with step-by-step marking schemes plus quick formula sheets and bilingual DLP terms.'}
              </p>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <a
                href="#/uasa"
                onPointerEnter={() => prefetchRoute('#/uasa')}
                onFocus={() => prefetchRoute('#/uasa')}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-xs font-extrabold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors"
              >
                <span>{isBm ? 'Buka Simulasi UASA' : 'Open UASA Practice'}</span>
              </a>
              <a
                href="#/vault"
                onPointerEnter={() => prefetchRoute('#/vault')}
                onFocus={() => prefetchRoute('#/vault')}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)] transition-colors"
              >
                {isBm ? 'Rumus & Glosari DLP' : 'Formulas & DLP Glossary'}
              </a>
            </div>
          </article>
        </div>
      </section>

      {/* Section 2: 15-Minute Stress-Free Daily Routine */}
      <section
        aria-labelledby="guide-routine-heading"
        className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-5"
      >
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-[var(--brand-strong)]">
            <Clock aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>{isBm ? 'Rutin Harian' : 'Daily Habit'}</span>
          </div>
          <h2
            id="guide-routine-heading"
            className="font-display text-2xl font-bold text-[var(--text-primary)]"
          >
            {isBm
              ? '2. Rutin Harian 15 Minit Tanpa Tekanan'
              : '2. Stress-Free 15-Minute Daily Routine'}
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            {isBm
              ? 'Utamakan ketepatan dan kefahaman dahulu sebelum kelajuan. Sesi pendek tetapi konsisten jauh lebih berkesan.'
              : 'Focus on accuracy and understanding before speed. Short, consistent daily sessions beat long cramming.'}
          </p>
        </div>

        <ol className="grid gap-4 md:grid-cols-[repeat(3,minmax(0,1fr))]">
          <li className="min-w-0 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 space-y-1.5">
            <p className="font-display text-sm font-extrabold text-[var(--brand-strong)] tabular-nums">
              {isBm ? '5 Minit Pertama' : 'First 5 Minutes'}
            </p>
            <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
              {isBm ? 'Baca Nota / Tonton Video' : 'Read Note / Watch Video'}
            </h3>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              {isBm
                ? 'Pilih 1 subtopik sahaja, fahamkan infografik dan satu contoh jalan kira sebelum menjawab soalan.'
                : 'Pick just 1 subtopic, read the visual note, and walk through one worked example before answering.'}
            </p>
          </li>

          <li className="min-w-0 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 space-y-1.5">
            <p className="font-display text-sm font-extrabold text-[var(--brand-strong)] tabular-nums">
              {isBm ? '5 Minit Kedua' : 'Next 5 Minutes'}
            </p>
            <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
              {isBm ? 'Cuba di Makmal / Game' : 'Explore in Lab / Game'}
            </h3>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              {isBm
                ? 'Gerakkan blok, pecahan, wang atau jarum jam secara visual, atau main 1 permainan santai untuk bina keyakinan.'
                : 'Drag blocks, fractions, ringgit, or clock hands visually, or play 1 calm game to build confidence.'}
            </p>
          </li>

          <li className="min-w-0 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 space-y-1.5">
            <p className="font-display text-sm font-extrabold text-[var(--brand-strong)] tabular-nums">
              {isBm ? '5 Minit Akhir' : 'Final 5 Minutes'}
            </p>
            <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
              {isBm ? 'Kuiz Pendek / Misi Harian' : 'Short Quiz / Daily Mission'}
            </h3>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              {isBm
                ? 'Tutup sesi dengan beberapa soalan Misi Harian atau kuiz bab. Semak penerangan jika ada jawapan tersilap.'
                : 'Wrap up with a short Daily Mission or chapter quiz. Review step explanations calmly for any missed question.'}
            </p>
          </li>
        </ol>
      </section>

      {/* Section 3: Parents & Teachers Quick Reference */}
      <section aria-labelledby="guide-parents-heading" className="space-y-4">
        <div className="space-y-1">
          <h2
            id="guide-parents-heading"
            className="font-display text-2xl font-bold text-[var(--text-primary)]"
          >
            {isBm
              ? '3. Panduan Pantas Ibu Bapa & Guru'
              : '3. Quick Guide for Parents & Teachers'}
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            {isBm
              ? 'Alat pengurusan kelas dan keluarga yang disimpan setempat dengan selamat.'
              : 'Family and classroom tools saved safely on your device.'}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <article className="min-w-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-2">
            <ShieldCheck aria-hidden="true" className="h-5 w-5 text-[var(--brand-strong)]" />
            <h3 className="font-display text-base font-extrabold text-[var(--text-primary)]">
              {isBm ? 'Tahap TP1-TP6 & Peta Kemahiran' : 'TP1-TP6 & Skill Map'}
            </h3>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              {isBm
                ? 'Hijau bermaksud kukuh, Kuning masih berlatih, dan Merah perlukan ulang kaji asas. Semua dikira terus di Penguasaan PBD.'
                : 'Green means steady mastery, Yellow means building fluency, and Red flags topics for gentle review inside Mastery PBD.'}
            </p>
          </article>

          <article className="min-w-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-2">
            <Users aria-hidden="true" className="h-5 w-5 text-[var(--brand-strong)]" />
            <h3 className="font-display text-base font-extrabold text-[var(--text-primary)]">
              {isBm ? 'Profil Berbilang Anak' : 'Multi-Child Profiles'}
            </h3>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              {isBm
                ? 'Cipta profil berasingan bagi setiap anak di halaman Penguasaan PBD supaya bintang, XP dan sejarah UASA tidak bercampur.'
                : 'Create separate profiles for each child on the Mastery PBD page so stars, XP, and UASA records never mix.'}
            </p>
          </article>

          <article className="min-w-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-2">
            <Download aria-hidden="true" className="h-5 w-5 text-[var(--brand-strong)]" />
            <h3 className="font-display text-base font-extrabold text-[var(--text-primary)]">
              {isBm ? 'Sandaran & Pulih (.json)' : 'JSON Backup & Restore'}
            </h3>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              {isBm
                ? 'Muat turun fail sandaran .json secara berkala atau pindah rekod ke telefon, tablet, atau komputer lain.'
                : 'Download a .json backup file regularly or move your progress cleanly to another phone, tablet, or laptop.'}
            </p>
          </article>

          <article className="min-w-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-2">
            <Lock aria-hidden="true" className="h-5 w-5 text-[var(--brand-strong)]" />
            <h3 className="font-display text-base font-extrabold text-[var(--text-primary)]">
              {isBm ? 'PIN Ibu Bapa (Mod Guru)' : 'Parent PIN (Unlock-All Teacher Mode)'}
            </h3>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              {isBm
                ? 'Tetapkan PIN supaya guru atau ibu bapa boleh membuka semua tahap Kembara Game untuk demo kelas atau ulang kaji terpilih.'
                : 'Set a PIN so teachers or parents can unlock all Math Quest stages for live class demos or targeted revision.'}
            </p>
          </article>

          <article className="min-w-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-2">
            <Maximize2 aria-hidden="true" className="h-5 w-5 text-[var(--brand-strong)]" />
            <h3 className="font-display text-base font-extrabold text-[var(--text-primary)]">
              {isBm ? 'Papan Pintar & Skrin Penuh' : 'Smartboard & Fullscreen'}
            </h3>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              {isBm
                ? 'Gunakan butang Skrin Penuh di Arkade Mini dan Makmal Interaktif agar paparan jelas dilihat seluruh kelas.'
                : 'Use the Fullscreen button inside Mini Arcade and Interactive Labs so visuals stay sharp on classroom displays.'}
            </p>
          </article>

          <article className="flex min-w-0 flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--brand-soft)] p-5 space-y-3">
            <div className="space-y-1.5">
              <h3 className="font-display text-base font-extrabold text-[var(--text-primary)]">
                {isBm ? 'Urus Semua Tetapan Sekarang' : 'Open Family & Class Tools'}
              </h3>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                {isBm
                  ? 'Semua profil, sandaran .json dan laporan PBD berada di satu halaman.'
                  : 'All profiles, .json backups, and PBD reports live on one page.'}
              </p>
            </div>
            <a
              href="#/mastery"
              onPointerEnter={() => prefetchRoute('#/mastery')}
              onFocus={() => prefetchRoute('#/mastery')}
              className="inline-flex min-h-[44px] w-fit items-center justify-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-xs font-extrabold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors"
            >
              <span>{isBm ? 'Buka Penguasaan PBD' : 'Open Mastery PBD'}</span>
              <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
            </a>
          </article>
        </div>
      </section>

      {/* Section 4: KSSR Glossary */}
      <section
        aria-labelledby="guide-glossary-heading"
        className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-4"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-[var(--brand-strong)]">
              <Info aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>{isBm ? 'Bahasa Mudah' : 'Plain Language'}</span>
            </div>
            <h2
              id="guide-glossary-heading"
              className="font-display text-2xl font-bold text-[var(--text-primary)]"
            >
              {isBm ? '4. Kamus Ringkas Istilah KSSR' : '4. Quick KSSR Terms Glossary'}
            </h2>
          </div>
          <a
            href="#/about"
            onPointerEnter={() => prefetchRoute('#/about')}
            onFocus={() => prefetchRoute('#/about')}
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-[var(--brand-strong)] hover:underline"
          >
            <span>{t.nav.about}</span>
            <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
          </a>
        </div>

        <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {KSSR_TERMS.map((item) => (
            <div
              key={item.code}
              className="min-w-0 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5"
            >
              <dt className="font-display text-sm font-extrabold text-[var(--brand-strong)]">
                {item.code}
              </dt>
              <dd className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                {isBm ? item.bm : item.en}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {diagnosticOpen && (
        <Suspense fallback={null}>
          <PlacementModal
            onClose={() => setDiagnosticOpen(false)}
            onStartWorld={handleStartWorld}
          />
        </Suspense>
      )}
    </div>
  );
}
