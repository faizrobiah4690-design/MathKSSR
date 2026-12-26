import { ArrowRight, CheckCircle2, Coins, ShieldAlert, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { getSkillById } from '../../data/skillGraph';
import { pickText } from '../../i18n/ui';
import { ERROR_TYPE_LABELS } from '../../utils/masteryEngine';
import { doesAnswerMatch } from '../../utils/uasaAnswerMatcher';
import { MathExpr } from '../MathExpr';

export interface MistakeClinicPanelProps {
  maxItems?: number;
  titleOverride?: string;
}

export function MistakeClinicPanel({
  maxItems = 8,
  titleOverride,
}: MistakeClinicPanelProps) {
  const { lang, progress, markMistakeFixed } = useApp();
  const isBm = lang === 'bm';
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<
    Record<string, { ok: boolean; msg: string }>
  >({});

  const queue = progress.tuition?.mistakeQueue ?? [];
  const activeMistakes = queue.filter((m) => m.fixedAt === null).slice(0, maxItems);
  const fixedTotal = progress.tuition?.mistakesFixedCount ?? 0;

  if (activeMistakes.length === 0) {
    return null;
  }

  const handleCheckRetry = (id: string, correctAnswer: string) => {
    const val = drafts[id] ?? '';
    if (!val.trim()) return;
    if (doesAnswerMatch(val, [correctAnswer])) {
      const { bonusTokenEarned } = markMistakeFixed(id);
      setFeedback((prev) => ({
        ...prev,
        [id]: {
          ok: true,
          msg:
            bonusTokenEarned > 0
              ? isBm
                ? 'Betul! +1 Bintang Pembetulan & +1 Token Bonus Arkade!'
                : 'Correct! +1 Correction Star & +1 Bonus Arcade Token!'
              : isBm
                ? 'Betul! +1 Bintang Pembetulan diterima.'
                : 'Correct! +1 Correction Star earned.',
        },
      }));
    } else {
      setFeedback((prev) => ({
        ...prev,
        [id]: {
          ok: false,
          msg: isBm
            ? 'Belum tepat — cuba semak Kelas Baik Pulih di sebelah atau kira semula.'
            : 'Not quite yet — try the Rescue Class or check your steps again.',
        },
      }));
    }
  };

  return (
    <section
      aria-labelledby="mistake-clinic-panel-heading"
      className="rounded-2xl border border-[var(--danger)]/40 bg-[var(--danger-soft)] p-5 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[var(--danger)]">
          <ShieldAlert aria-hidden="true" className="h-5 w-5 shrink-0" />
          <h2
            id="mistake-clinic-panel-heading"
            className="font-display text-lg font-extrabold"
          >
            {titleOverride ??
              (isBm
                ? `Klinik Kesilapan Automatik (${activeMistakes.length})`
                : `Automatic Mistake Clinic (${activeMistakes.length})`)}
          </h2>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-surface)] px-3 py-1 text-[11px] font-bold text-[var(--text-primary)] tabular-nums">
          <Sparkles aria-hidden="true" className="h-3.5 w-3.5 text-[var(--accent-amber)]" />
          <span>
            {isBm
              ? `${fixedTotal} dibetulkan · +1 Token setiap 3`
              : `${fixedTotal} fixed · +1 Token per 3`}
          </span>
          <Coins aria-hidden="true" className="h-3.5 w-3.5 text-[var(--accent-amber)]" />
        </div>
      </div>

      <p className="text-xs leading-relaxed text-[var(--text-primary)]">
        {isBm
          ? 'Setiap soalan salah masuk ke sini secara automatik. Baiki dengan Kelas Tuisyen ringkas atau uji semula terus di bawah.'
          : 'Missed questions appear here automatically. Fix them in a Rescue Class or re-test right below.'}
      </p>

      <div className="grid gap-3 md:grid-cols-2">
        {activeMistakes.map((entry) => {
          const skill = getSkillById(entry.skillId);
          const fb = feedback[entry.id];
          return (
            <article
              key={entry.id}
              className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-[var(--brand-strong)]">
                    {pickText(skill.title, lang)}
                  </span>
                  <span className="rounded bg-[var(--danger-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--danger)]">
                    {pickText(ERROR_TYPE_LABELS[entry.errorType], lang)}
                  </span>
                </div>

                <p className="text-xs leading-relaxed text-[var(--text-primary)]">
                  <MathExpr expr={pickText(entry.prompt, lang)} />
                </p>

                <div className="text-[11px] font-semibold text-[var(--text-secondary)]">
                  {isBm ? 'Jawapan lepas:' : 'Previous answer:'}{' '}
                  <span className="font-bold text-[var(--danger)]">
                    {entry.studentAnswer || (isBm ? 'Kosong' : 'Blank')}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={drafts[entry.id] ?? ''}
                    onChange={(e) =>
                      setDrafts((prev) => ({ ...prev, [entry.id]: e.target.value }))
                    }
                    placeholder={isBm ? 'Cuba jawapan baharu' : 'Try new answer'}
                    aria-label={isBm ? 'Jawapan uji semula' : 'Re-test answer'}
                    className="min-h-[44px] min-w-0 flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]"
                  />
                  <button
                    type="button"
                    onClick={() => handleCheckRetry(entry.id, entry.correctAnswer)}
                    className="inline-flex min-h-[44px] items-center gap-1 rounded-xl bg-[var(--brand-primary)] px-3.5 py-2 text-xs font-extrabold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors"
                  >
                    <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                    <span>{isBm ? 'Uji Semula' : 'Re-Test'}</span>
                  </button>
                </div>

                {fb && (
                  <p
                    role="status"
                    className={`text-xs font-bold ${
                      fb.ok ? 'text-[var(--brand-strong)]' : 'text-[var(--danger)]'
                    }`}
                  >
                    {fb.msg}
                  </p>
                )}

                <a
                  href={`#/tuition/${entry.skillId}`}
                  className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-extrabold text-[var(--brand-strong)] hover:underline"
                >
                  <span>{isBm ? 'Kelas Baik Pulih' : 'Rescue Class'}</span>
                  <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
