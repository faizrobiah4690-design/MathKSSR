import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Compass,
  FlaskConical,
  Gamepad2,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { prefetchRoute } from '../utils/routePrefetch';

export interface GuideToStartSectionProps {
  onOpenDiagnostic: () => void;
}

type GuideAudience = 'student' | 'parent';

export function GuideToStartSection({ onOpenDiagnostic }: GuideToStartSectionProps) {
  const { lang } = useApp();
  const isBm = lang === 'bm';
  const [audience, setAudience] = useState<GuideAudience>('student');

  const scrollToYearChapters = () => {
    const el = document.getElementById('year-chapters');
    if (!el) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <section
      aria-labelledby="guide-to-start-heading"
      className="mx-auto max-w-7xl px-4 sm:px-6"
    >
      <div className="space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0 space-y-1">
            <h2
              id="guide-to-start-heading"
              className="font-display text-2xl font-bold text-[var(--text-primary)] sm:text-3xl"
            >
              {isBm ? 'Panduan Mula Dalam 3 Langkah' : 'Guide to Start in 3 Steps'}
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              {isBm
                ? 'Langkah ringkas supaya pelajar, ibu bapa, dan guru terus tahu tempat mula.'
                : 'A quick path so students, parents, and teachers know exactly where to begin.'}
            </p>
          </div>

          <div
            role="group"
            aria-label={isBm ? 'Pilih panduan mengikut peranan' : 'Choose guide by role'}
            className="inline-flex w-full shrink-0 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-1 sm:w-auto"
          >
            <button
              type="button"
              onClick={() => setAudience('student')}
              aria-pressed={audience === 'student'}
              className={`min-h-[44px] flex-1 rounded-lg px-4 py-2 text-xs font-extrabold transition-colors sm:flex-none sm:text-sm ${
                audience === 'student'
                  ? 'bg-[var(--brand-primary)] text-[var(--bg-surface)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {isBm ? 'Untuk Pelajar' : 'For Students'}
            </button>
            <button
              type="button"
              onClick={() => setAudience('parent')}
              aria-pressed={audience === 'parent'}
              className={`min-h-[44px] flex-1 rounded-lg px-4 py-2 text-xs font-extrabold transition-colors sm:flex-none sm:text-sm ${
                audience === 'parent'
                  ? 'bg-[var(--brand-primary)] text-[var(--bg-surface)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {isBm ? 'Untuk Ibu Bapa & Guru' : 'For Parents & Teachers'}
            </button>
          </div>
        </div>

        {audience === 'student' ? (
          <div className="grid gap-4 md:grid-cols-[repeat(3,minmax(0,1fr))]">
            <article className="flex min-w-0 flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-[var(--brand-strong)]">
                  <Compass aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <span>{isBm ? 'Langkah 1' : 'Step 1'}</span>
                </div>
                <h3 className="font-display text-lg font-extrabold text-[var(--text-primary)]">
                  {isBm
                    ? 'Pilih Tahun atau Semak Tahap (5 Min)'
                    : 'Pick Your Year or Check Level (5 Min)'}
                </h3>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  {isBm
                    ? 'Mulakan dengan kuiz diagnostik ringkas tanpa tekanan, atau terus pilih Tahun 1 hingga Tahun 6.'
                    : 'Start with a calm 5-minute check to find your starting point, or jump straight to Year 1 through Year 6.'}
                </p>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onOpenDiagnostic}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-xs font-extrabold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors"
                >
                  {isBm ? 'Semak Tahap' : 'Start Check'}
                </button>
                <button
                  type="button"
                  onClick={scrollToYearChapters}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)] transition-colors"
                >
                  {isBm ? 'Pilih Tahun' : 'Pick Year'}
                </button>
              </div>
            </article>

            <article className="flex min-w-0 flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-[var(--brand-strong)]">
                  <BookOpen aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <span>{isBm ? 'Langkah 2' : 'Step 2'}</span>
                </div>
                <h3 className="font-display text-lg font-extrabold text-[var(--text-primary)]">
                  {isBm ? 'Belajar 10-15 Minit Sehari' : 'Learn 10-15 Minutes a Day'}
                </h3>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  {isBm
                    ? 'Baca nota infografik dan tonton video bab di Kurikulum, kemudian cuba Misi Harian mengikut rentak sendiri.'
                    : 'Read visual notes and watch chapter videos in Curriculum, then complete a calm Daily Mission at your own pace.'}
                </p>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <a
                  href="#/curriculum"
                  onPointerEnter={() => prefetchRoute('#/curriculum')}
                  onFocus={() => prefetchRoute('#/curriculum')}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[var(--brand-primary)] bg-[var(--brand-soft)] px-4 py-2 text-xs font-extrabold text-[var(--brand-strong)] hover:bg-[var(--bg-canvas)] transition-colors"
                >
                  {isBm ? 'Kurikulum' : 'Curriculum'}
                </a>
                <a
                  href="#/quest/mission"
                  onPointerEnter={() => prefetchRoute('#/quest/mission')}
                  onFocus={() => prefetchRoute('#/quest/mission')}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)] transition-colors"
                >
                  {isBm ? 'Misi Harian' : 'Daily Mission'}
                </a>
              </div>
            </article>

            <article className="flex min-w-0 flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-[var(--brand-strong)]">
                  <FlaskConical aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <span>{isBm ? 'Langkah 3' : 'Step 3'}</span>
                </div>
                <h3 className="font-display text-lg font-extrabold text-[var(--text-primary)]">
                  {isBm
                    ? 'Uji di Makmal, Main Game & Kumpul Bintang'
                    : 'Test in Labs, Play Games & Earn Stars'}
                </h3>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  {isBm
                    ? 'Teroka pecahan, wang, jam dan bentuk secara visual, kemudian kukuhkan kemahiran di Arkade Mini.'
                    : 'Explore fractions, money, clocks, and shapes visually, then build mastery in the Mini Arcade.'}
                </p>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <a
                  href="#/labs"
                  onPointerEnter={() => prefetchRoute('#/labs')}
                  onFocus={() => prefetchRoute('#/labs')}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[var(--brand-primary)] bg-[var(--brand-soft)] px-4 py-2 text-xs font-extrabold text-[var(--brand-strong)] hover:bg-[var(--bg-canvas)] transition-colors"
                >
                  {isBm ? 'Makmal Visual' : 'Visual Labs'}
                </a>
                <a
                  href="#/quest/arcade"
                  onPointerEnter={() => prefetchRoute('#/quest/arcade')}
                  onFocus={() => prefetchRoute('#/quest/arcade')}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)] transition-colors"
                >
                  {isBm ? 'Arkade Mini' : 'Mini Arcade'}
                </a>
              </div>
            </article>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-[repeat(3,minmax(0,1fr))]">
            <article className="flex min-w-0 flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-[var(--brand-strong)]">
                  <BarChart3 aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <span>{isBm ? 'Langkah 1' : 'Step 1'}</span>
                </div>
                <h3 className="font-display text-lg font-extrabold text-[var(--text-primary)]">
                  {isBm
                    ? 'Semak Peta Kemahiran (Hijau/Kuning/Merah)'
                    : 'Check Skill Map (Green/Yellow/Red)'}
                </h3>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  {isBm
                    ? 'Jalankan ujian diagnostik atau buka Penguasaan PBD untuk melihat topik yang sudah kukuh dan yang perlukan bimbingan.'
                    : 'Run the diagnostic check or open Mastery PBD to see which topics are strong and which need gentle practice.'}
                </p>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <a
                  href="#/mastery"
                  onPointerEnter={() => prefetchRoute('#/mastery')}
                  onFocus={() => prefetchRoute('#/mastery')}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-xs font-extrabold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors"
                >
                  {isBm ? 'Penguasaan PBD' : 'Mastery PBD'}
                </a>
                <button
                  type="button"
                  onClick={onOpenDiagnostic}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)] transition-colors"
                >
                  {isBm ? 'Diagnostik 5 Min' : '5-Min Diagnostic'}
                </button>
              </div>
            </article>

            <article className="flex min-w-0 flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-[var(--brand-strong)]">
                  <Users aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <span>{isBm ? 'Langkah 2' : 'Step 2'}</span>
                </div>
                <h3 className="font-display text-lg font-extrabold text-[var(--text-primary)]">
                  {isBm
                    ? 'Sediakan Profil Berbilang Anak & Sandaran (.json)'
                    : 'Set Up Multi-Child Profiles & Backup (.json)'}
                </h3>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  {isBm
                    ? 'Simpan rekod berasingan bagi setiap anak di pelayar yang sama dan eksport fail sandaran .json bila-bila masa.'
                    : 'Keep separate progress for each child in the same browser and export a .json backup file anytime.'}
                </p>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <a
                  href="#/mastery"
                  onPointerEnter={() => prefetchRoute('#/mastery')}
                  onFocus={() => prefetchRoute('#/mastery')}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[var(--brand-primary)] bg-[var(--brand-soft)] px-4 py-2 text-xs font-extrabold text-[var(--brand-strong)] hover:bg-[var(--bg-canvas)] transition-colors"
                >
                  {isBm ? 'Urus Profil & Sandaran' : 'Manage Profiles & Backup'}
                </a>
              </div>
            </article>

            <article className="flex min-w-0 flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-[var(--brand-strong)]">
                  <ShieldCheck aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <span>{isBm ? 'Langkah 3' : 'Step 3'}</span>
                </div>
                <h3 className="font-display text-lg font-extrabold text-[var(--text-primary)]">
                  {isBm
                    ? 'Guna Mod Tenang, Mod Guru (PIN) & Latihan UASA'
                    : 'Use Calm Mode, Teacher Mode (PIN) & UASA Practice'}
                </h3>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  {isBm
                    ? 'Buka semua tahap dengan PIN ibu bapa untuk sesi kelas, dan latih murid Tahap 2 dengan kertas UASA serta skema markah.'
                    : 'Unlock all stages with a parent PIN for class demos, and prepare Level 2 learners with UASA papers and marking guides.'}
                </p>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <a
                  href="#/quest"
                  onPointerEnter={() => prefetchRoute('#/quest')}
                  onFocus={() => prefetchRoute('#/quest')}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[var(--brand-primary)] bg-[var(--brand-soft)] px-4 py-2 text-xs font-extrabold text-[var(--brand-strong)] hover:bg-[var(--bg-canvas)] transition-colors"
                >
                  <Gamepad2 aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>{isBm ? 'Kembara & Mod Guru' : 'Quest & Teacher Mode'}</span>
                </a>
                <a
                  href="#/uasa"
                  onPointerEnter={() => prefetchRoute('#/uasa')}
                  onFocus={() => prefetchRoute('#/uasa')}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)] transition-colors"
                >
                  {isBm ? 'Latihan UASA' : 'UASA Practice'}
                </a>
              </div>
            </article>
          </div>
        )}

        <div className="flex justify-start sm:justify-end">
          <a
            href="#/guide"
            onPointerEnter={() => prefetchRoute('#/guide')}
            onFocus={() => prefetchRoute('#/guide')}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-1 text-sm font-bold text-[var(--brand-strong)] hover:underline"
          >
            <span>
              {isBm
                ? 'Buka Panduan Lengkap (Jadual 15 Minit & Situasi Anak)'
                : 'Open Full Guide (15-Min Routine & Child Paths)'}
            </span>
            <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
          </a>
        </div>
      </div>
    </section>
  );
}
