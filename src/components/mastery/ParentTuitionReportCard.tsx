import { Award, Check, ClipboardCopy, MessageCircle, Printer } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { getSkillById } from '../../data/skillGraph';
import { pickText } from '../../i18n/ui';
import type { Lang, StudentProgress, YearLevel } from '../../types/math';
import { buildRoadToAPlan, computeGradePredictor } from '../../utils/tuitionEngine';

const GRADES = ['E', 'D', 'C', 'B', 'A'] as const;

export function buildWhatsAppTuitionSummary(
  progress: StudentProgress,
  targetYear: YearLevel,
  lang: Lang,
  yearChosen: boolean
): string {
  const isBm = lang === 'bm';
  const name = progress.profileName?.trim() || (isBm ? 'Anak Saya' : 'My Child');
  const yearLabel = yearChosen
    ? isBm
      ? `Tahun ${targetYear}`
      : `Year ${targetYear}`
    : isBm
      ? 'Tahun belum dipilih'
      : 'Year not selected yet';

  const plan = buildRoadToAPlan(progress, targetYear);
  const predictor = computeGradePredictor(progress, targetYear);
  const yearUasa = (progress.uasaResults ?? []).filter((r) => !yearChosen || r.year === targetYear);
  const bestUasa =
    yearUasa.length > 0
      ? yearUasa.reduce((b, c) => (c.percentage > b.percentage ? c : b))
      : null;
  const activeMistakes = (progress.tuition?.mistakeQueue ?? []).filter(
    (m) => m.fixedAt === null
  ).length;
  const fixedMistakes = progress.tuition?.mistakesFixedCount ?? 0;

  const focusSkills = (
    plan.mistakeClinicNodes.length > 0
      ? plan.mistakeClinicNodes
      : plan.nextRecommendedNode
        ? [plan.nextRecommendedNode]
        : []
  ).slice(0, 2);

  const tips = focusSkills.map((node) => {
    const sk = getSkillById(node.skillId);
    const tip =
      (node.dominantError ? sk.parentCoachingTip[node.dominantError] : undefined) ??
      sk.parentCoachingTip.default;
    return `• ${pickText(sk.title, lang)}: ${tip ? pickText(tip, lang) : ''}`;
  });

  const lines = isBm
    ? [
        `*Laporan Tuisyen KiraCerdas KSSR*`,
        `Murid: ${name} (${yearLabel})`,
        `Ramalan Gred UASA: ${
          predictor.assessed
            ? `Gred ${predictor.predictedGrade} (${predictor.readinessPercent}%)`
            : 'Belum dinilai'
        }`,
        `Kelas Tuisyen Selesai: ${plan.completedClassCount}/${plan.totalClassCount}`,
        bestUasa
          ? `Skor UASA Terbaik: ${bestUasa.score}/${bestUasa.totalMarks} (${bestUasa.percentage}%, Gred ${bestUasa.grade})`
          : `Skor UASA Terbaik: Belum ada percubaan`,
        `Klinik Kesilapan: ${activeMistakes} perlu dibaiki · ${fixedMistakes} telah dibetulkan`,
        `Token Arkade Semasa: ${progress.tuition?.tokens ?? 0}`,
        ...(tips.length > 0 ? ['', `*Tip Bimbingan Di Rumah:*`, ...tips] : []),
      ]
    : [
        `*KiraCerdas KSSR Tuition Report*`,
        `Student: ${name} (${yearLabel})`,
        `UASA Grade Predictor: ${
          predictor.assessed
            ? `Grade ${predictor.predictedGrade} (${predictor.readinessPercent}%)`
            : 'Not yet assessed'
        }`,
        `Tuition Classes Done: ${plan.completedClassCount}/${plan.totalClassCount}`,
        bestUasa
          ? `Best UASA Score: ${bestUasa.score}/${bestUasa.totalMarks} (${bestUasa.percentage}%, Grade ${bestUasa.grade})`
          : `Best UASA Score: No attempt yet`,
        `Mistake Clinic: ${activeMistakes} to fix · ${fixedMistakes} fixed`,
        `Current Arcade Tokens: ${progress.tuition?.tokens ?? 0}`,
        ...(tips.length > 0 ? ['', `*Home Coaching Tips:*`, ...tips] : []),
      ];

  return lines.join('\n');
}

export function ParentTuitionReportCard() {
  const { lang, progress, selectedYear, yearChosen } = useApp();
  const isBm = lang === 'bm';
  const [copied, setCopied] = useState(false);

  const plan = useMemo(
    () => buildRoadToAPlan(progress, selectedYear),
    [progress, selectedYear]
  );
  const predictor = useMemo(
    () => computeGradePredictor(progress, selectedYear),
    [progress, selectedYear]
  );
  const activeMistakes = (progress.tuition?.mistakeQueue ?? []).filter(
    (m) => m.fixedAt === null
  ).length;
  const fixedMistakes = progress.tuition?.mistakesFixedCount ?? 0;

  const waSummary = useMemo(
    () => buildWhatsAppTuitionSummary(progress, selectedYear, lang, yearChosen),
    [lang, progress, selectedYear, yearChosen]
  );
  const waHref = `https://wa.me/?text=${encodeURIComponent(waSummary)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(waSummary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      aria-labelledby="parent-tuition-card-heading"
      className="rounded-2xl border-2 border-[var(--brand-primary)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-[var(--brand-strong)]">
            <Award aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>
              {isBm
                ? 'Kad Kemajuan Tuisyen Menuju Gred A'
                : 'Road to Grade A Tuition Progress Card'}
            </span>
          </div>
          <h2
            id="parent-tuition-card-heading"
            className="font-display text-xl font-extrabold text-[var(--text-primary)] sm:text-2xl"
          >
            {progress.profileName?.trim()
              ? progress.profileName.trim()
              : isBm
                ? 'Laporan Kemajuan Murid'
                : 'Student Progress Report'}
            {yearChosen ? (isBm ? ` · Tahun ${selectedYear}` : ` · Year ${selectedYear}`) : ''}
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            {pickText(predictor.summary, lang)}
          </p>
        </div>

        <div className="flex items-center gap-1.5 tabular-nums">
          {GRADES.map((g) => {
            const active = predictor.assessed && predictor.predictedGrade === g;
            return (
              <span
                key={g}
                className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border text-sm font-black ${
                  active
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--bg-surface)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                }`}
              >
                {g}
              </span>
            );
          })}
        </div>
      </div>

      {/* Metrics grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 tabular-nums">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
          <div className="text-[11px] font-bold text-[var(--text-secondary)]">
            {isBm ? 'Kelas Tuisyen' : 'Tuition Classes'}
          </div>
          <div className="mt-1 font-display text-xl font-black text-[var(--text-primary)]">
            {plan.completedClassCount}/{plan.totalClassCount}
          </div>
        </div>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
          <div className="text-[11px] font-bold text-[var(--text-secondary)]">
            {isBm ? 'Ramalan Gred' : 'Grade Forecast'}
          </div>
          <div className="mt-1 font-display text-xl font-black text-[var(--brand-strong)]">
            {predictor.assessed
              ? `${predictor.predictedGrade} (${predictor.readinessPercent}%)`
              : '—'}
          </div>
        </div>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
          <div className="text-[11px] font-bold text-[var(--text-secondary)]">
            {isBm ? 'Klinik Kesilapan' : 'Mistake Clinic'}
          </div>
          <div className="mt-1 font-display text-xl font-black text-[var(--text-primary)]">
            {activeMistakes}{' '}
            <span className="text-xs font-bold text-[var(--text-secondary)]">
              ({fixedMistakes} ✓)
            </span>
          </div>
        </div>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
          <div className="text-[11px] font-bold text-[var(--text-secondary)]">
            {isBm ? 'Token Arkade' : 'Arcade Tokens'}
          </div>
          <div className="mt-1 font-display text-xl font-black text-[var(--accent-amber)]">
            {progress.tuition?.tokens ?? 0}
          </div>
        </div>
      </div>

      {/* Share / Print Action Row */}
      <div className="flex flex-wrap gap-2.5 print:hidden">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2 text-xs font-extrabold text-[var(--text-primary)] hover:border-[var(--brand-primary)] transition-colors"
        >
          {copied ? (
            <Check aria-hidden="true" className="h-4 w-4 text-[var(--brand-strong)]" />
          ) : (
            <ClipboardCopy aria-hidden="true" className="h-4 w-4" />
          )}
          <span>
            {copied
              ? isBm
                ? 'Disalin untuk WhatsApp!'
                : 'Copied for WhatsApp!'
              : isBm
                ? 'Salin Ringkasan WhatsApp'
                : 'Copy for WhatsApp'}
          </span>
        </button>

        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-xs font-extrabold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors"
        >
          <MessageCircle aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span>{isBm ? 'Kongsi ke WhatsApp' : 'Share via WhatsApp'}</span>
        </a>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2 text-xs font-extrabold text-[var(--text-primary)] hover:border-[var(--brand-primary)] transition-colors"
        >
          <Printer aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span>{isBm ? 'Cetak Kad Kemajuan A4' : 'Print Road-to-A Card'}</span>
        </button>
      </div>

      {/* Print-only signature line */}
      <div className="hidden print:flex justify-between gap-8 border-t border-[var(--border-subtle)] pt-8 text-xs font-semibold text-[var(--text-secondary)]">
        <div className="w-56 border-t border-[var(--text-primary)] pt-1">
          {isBm ? 'Tandatangan Ibu Bapa / Penjaga' : 'Parent / Guardian Signature'}
        </div>
        <div className="w-56 border-t border-[var(--text-primary)] pt-1">
          {isBm ? 'Tandatangan Guru / Tarikh' : 'Teacher Signature / Date'}
        </div>
      </div>
    </section>
  );
}
