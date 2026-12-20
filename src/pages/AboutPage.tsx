import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Download,
  GraduationCap,
  HelpCircle,
  HeartHandshake,
  Lock,
  Mail,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export function AboutPage() {
  const { lang } = useApp();
  const isBm = lang === 'bm';

  const audience = isBm
    ? [
        {
          icon: GraduationCap,
          title: 'Murid Tahun 1–6 (Termasuk yang Perlukan Asas)',
          desc: 'Bina kefahaman visual melalui blok nilai tempat, garis nombor, gambar rajah pecahan, dan langkah kerja berperingkat tanpa rasa malu atau tekanan masa.',
        },
        {
          icon: HeartHandshake,
          title: 'Ibu Bapa di Rumah',
          desc: 'Lihat Peta Penguasaan Hijau/Kuning/Merah, kenali pola kesilapan sebenar anak, dan dapatkan satu cadangan aktiviti 5 minit yang praktikal setiap minggu.',
        },
        {
          icon: Users,
          title: 'Guru & Fasilitator',
          desc: 'Gunakan mod Papan Pintar, mod Buka Semua Tahap, serta 42 permainan berasaskan 10 enjin untuk pengukuhan atau pemulihan dalam bilik darjah.',
        },
      ]
    : [
        {
          icon: GraduationCap,
          title: 'Years 1–6 Students (Including Struggling Learners)',
          desc: 'Build visual understanding with base-ten blocks, number lines, fraction bars, and calm step-by-step hints without shame or forced speed pressure.',
        },
        {
          icon: HeartHandshake,
          title: 'Parents at Home',
          desc: 'Check the Green/Yellow/Red Skill Map, spot recurring error patterns, and follow one simple 5-minute parent coaching action each week.',
        },
        {
          icon: Users,
          title: 'Teachers & Tutors',
          desc: 'Use Smartboard mode, Unlock-All teacher mode, and 42 games across 10 engines for classroom warm-ups, enrichment, or targeted intervention.',
        },
      ];

  const faqs = isBm
    ? [
        {
          q: 'Adakah KiraCerdas benar-benar percuma dan tanpa akaun?',
          a: 'Ya. Semua nota, makmal interaktif, kuiz, simulasi UASA, 9 arkade mini, dan 42 permainan penguasaan boleh digunakan terus tanpa pendaftaran, tanpa kata laluan, dan tanpa bayaran tersembunyi.',
        },
        {
          q: 'Di manakah kemajuan latihan anak saya disimpan?',
          a: 'Semua data disimpan secara setempat dalam pelayar peranti ini sahaja (localStorage). Tiada data peribadi anak dihantar ke pelayan luar dan tiada penjejakan iklan pihak ketiga.',
        },
        {
          q: 'Bagaimana jika saya tukar telefon, tablet, atau kosongkan pelayar?',
          a: 'Buka halaman Penguasaan PBD, kemudian tekan "Muat Turun Sandaran (.json)". Simpan fail tersebut dan gunakan "Pulihkan Sandaran (.json)" pada peranti baharu untuk menyambung semula kemajuan.',
        },
        {
          q: 'Adakah KiraCerdas disahkan secara rasmi oleh KPM?',
          a: 'Tidak. KiraCerdas ialah alat bantu belajar bebas yang disusun berpandukan DSKP KSSR Semakan (Matematik Tahun 1–6) dan format latihan umum UASA sebagai rujukan pendidikan semata-mata.',
        },
        {
          q: 'Bolehkah aplikasi ini menjamin anak pasti mendapat A dalam UASA?',
          a: 'Tidak ada aplikasi yang boleh menjamin gred tertentu. KiraCerdas memfokuskan binaan asas yang kukuh, tabiat menyemak langkah kerja, dan latihan konsisten 10–15 minit sehari mengikut rentak anak.',
        },
      ]
    : [
        {
          q: 'Is KiraCerdas really free with no account required?',
          a: 'Yes. Every visual note, interactive lab, quiz, UASA practice set, 9 mini arcade games, and 42 mastery games work immediately with zero sign-up, zero passwords, and zero paywalls.',
        },
        {
          q: 'Where is my child’s learning progress stored?',
          a: 'All progress is stored strictly inside this browser on your device (localStorage). Nothing is uploaded to an external server and there is no third-party tracking.',
        },
        {
          q: 'What if we switch devices or clear browser data?',
          a: 'Go to the Mastery PBD page and tap "Download Backup (.json)". Save that file safely, then use "Restore Backup (.json)" on the new browser or device to bring everything back.',
        },
        {
          q: 'Is KiraCerdas officially endorsed by MOE Malaysia (KPM)?',
          a: 'No. KiraCerdas is an independent learning companion structured around the DSKP KSSR Semakan (Years 1–6 Mathematics) syllabus and general UASA practice formats for educational reference.',
        },
        {
          q: 'Does KiraCerdas guarantee an A grade in UASA?',
          a: 'No honest tool can guarantee an exam grade. KiraCerdas focuses on deep foundational understanding, calm error recovery, and consistent 10–15 minute daily practice at your child’s pace.',
        },
      ];

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6">
      <div className="space-y-3">
        <a
          href="#/"
          className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[var(--brand-strong)] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          {isBm ? 'Kembali ke Laman Utama' : 'Back to Home'}
        </a>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-[var(--brand-soft)] px-3 py-1 text-xs font-extrabold text-[var(--brand-strong)]">
            <ShieldCheck className="h-4 w-4" />
            <span>
              {isBm
                ? 'Tentang, Kejujuran Pedagogi, Privasi & FAQ'
                : 'About, Pedagogical Honesty, Privacy & FAQ'}
            </span>
          </div>
          <h1 className="font-display text-3xl font-extrabold text-[var(--text-primary)] sm:text-4xl">
            {isBm
              ? 'Tentang KiraCerdas KSSR'
              : 'About KiraCerdas KSSR'}
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            {isBm
              ? 'KiraCerdas dibina supaya murid sekolah rendah di Malaysia boleh mengukuhkan asas Matematik KSSR Tahun 1–6 dalam dwibahasa (BM & EN) dengan pendekatan visual, tenang, dan jujur.'
              : 'KiraCerdas helps Malaysian primary students strengthen Years 1–6 KSSR Mathematics foundations in Bahasa Melayu and English through calm, visual, and honest learning tools.'}
          </p>
        </div>
      </div>

      {/* Audience */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
          {isBm ? 'Untuk Siapa KiraCerdas?' : 'Who Is KiraCerdas For?'}
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {audience.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.title}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-2.5"
              >
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand-strong)]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-base font-extrabold text-[var(--text-primary)]">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  {item.desc}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Pedagogical Honesty & Local Privacy */}
      <section className="grid gap-4 md:grid-cols-2">
        <article className="rounded-2xl border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] p-6 space-y-3">
          <div className="inline-flex items-center gap-2 text-sm font-extrabold text-[var(--accent-amber)]">
            <BookOpen className="h-4 w-4" />
            <span>
              {isBm ? 'Dasar Kejujuran Pedagogi & Claim' : 'Pedagogical Honesty & Claims Policy'}
            </span>
          </div>
          <ul className="space-y-2 text-sm leading-relaxed text-[var(--text-primary)] list-disc pl-5">
            <li>
              {isBm
                ? 'Tiada janji "pasti dapat A" atau keputusan segera dalam beberapa hari.'
                : 'No "guaranteed A" or overnight miracle claims.'}
            </li>
            <li>
              {isBm
                ? 'Ketepatan diutamakan sebelum kelajuan — mod laju (60s) sentiasa pilihan tambahan selepas konsep kukuh.'
                : 'Accuracy comes before speed — timed blitz drills are strictly optional after understanding.'}
            </li>
            <li>
              {isBm
                ? 'Rujukan kepada KSSR, DSKP, UASA, KBAT, DLP dan PBD adalah untuk penyelarasan pembelajaran kendiri dan bukan pengesahan rasmi daripada Kementerian Pendidikan Malaysia (KPM).'
                : 'References to KSSR, DSKP, UASA, KBAT, DLP and PBD reflect syllabus alignment for independent study — not official endorsement by the Ministry of Education Malaysia (MOE).'}
            </li>
          </ul>
        </article>

        <article className="rounded-2xl border border-[var(--brand-primary)] bg-[var(--brand-soft)] p-6 space-y-3">
          <div className="inline-flex items-center gap-2 text-sm font-extrabold text-[var(--brand-strong)]">
            <Lock className="h-4 w-4" />
            <span>
              {isBm ? 'Privasi Setempat 100%' : '100% Local-First Privacy'}
            </span>
          </div>
          <ul className="space-y-2 text-sm leading-relaxed text-[var(--text-primary)] list-disc pl-5">
            <li>
              {isBm
                ? 'Percuma sepenuhnya tanpa pendaftaran akaun, e-mel, atau nombor telefon.'
                : 'Completely free with no account sign-up, email, or phone number required.'}
            </li>
            <li>
              {isBm
                ? 'Tiada penjejakan analitik pelayan atau iklan yang menyasarkan kanak-kanak.'
                : 'Zero server-side analytics tracking and zero ads targeting children.'}
            </li>
            <li>
              {isBm
                ? 'Semua skor, lencana, dan laporan mingguan dijana terus dalam pelayar peranti anda.'
                : 'All scores, skill statuses, and weekly reports are computed locally in your browser.'}
            </li>
          </ul>
          <a
            href="#/mastery"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-xs font-extrabold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors"
          >
            <Download className="h-4 w-4" />
            <span>
              {isBm ? 'Urus Sandaran Data (JSON)' : 'Manage Data Backup (JSON)'}
            </span>
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </article>
      </section>

      {/* FAQ */}
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-[var(--text-primary)]">
          <HelpCircle className="h-5 w-5 text-[var(--brand-primary)]" />
          <span>{isBm ? 'Soalan Lazim (FAQ)' : 'Frequently Asked Questions (FAQ)'}</span>
        </h2>
        <div className="space-y-3">
          {faqs.map((item) => (
            <details
              key={item.q}
              className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
            >
              <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-3 font-display text-base font-bold text-[var(--text-primary)]">
                <span>{item.q}</span>
                <span className="shrink-0 text-lg font-extrabold text-[var(--brand-strong)] group-open:rotate-45 transition-transform">
                  +
                </span>
              </summary>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* Contact / Feedback */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-sm font-extrabold text-[var(--brand-strong)]">
            <Mail className="h-4 w-4" />
            <span>{isBm ? 'Maklum Balas & Cadangan Penambahbaikan' : 'Feedback & Suggestions'}</span>
          </div>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            {isBm
              ? 'Jumpa ralat soalan, istilah DLP yang kurang tepat, atau idea aktiviti untuk anak? Kongsi dengan pasukan KiraCerdas bersama nama bab atau kod permainan (contoh: tambah-kumpul-semula).'
              : 'Spotted a question typo, DLP term nuance, or a helpful classroom idea? Share the chapter ID or game code (e.g. tambah-kumpul-semula) with the KiraCerdas team.'}
          </p>
        </div>
        <a
          href="#/quest"
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl border border-[var(--brand-primary)] bg-[var(--brand-soft)] px-4 py-2.5 text-sm font-bold text-[var(--brand-strong)] hover:bg-[var(--brand-primary)] hover:text-[var(--bg-surface)] transition-colors"
        >
          {isBm ? 'Teroka Permainan' : 'Explore Games'}
          <ArrowRight className="h-4 w-4" />
        </a>
      </section>
    </div>
  );
}
