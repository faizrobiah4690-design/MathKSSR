import { ArrowRight, CheckCircle2, HeartHandshake, Lightbulb, Play, RotateCcw, Sparkles, Star, Trophy } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { getSkillById } from '../../data/skillGraph';
import type { SkillId } from '../../types/math';
import { pickText } from '../../i18n/ui';
import { playGameHaptic } from '../../utils/gameFeel';
import { buildRescueMission, computeRescueReward, type RescueChallenge } from '../../utils/rescueMission';
import { getLocalDateKey } from '../../utils/storage';
import { MathExpr } from '../MathExpr';
import { SpeakButton } from '../SpeakButton';

type Phase = 'ready' | 'playing' | 'done';

function TouchObjects({
  challenge,
  touched,
  onToggle,
  lang,
}: {
  challenge: RescueChallenge;
  touched: Set<number>;
  onToggle: (index: number) => void;
  lang: 'bm' | 'en';
}) {
  const isBm = lang === 'bm';
  return (
    <div className="space-y-2">
      <div
        role="group"
        aria-label={isBm ? 'Objek untuk disentuh dan dikira' : 'Objects to touch and count'}
        className="flex flex-wrap gap-2"
      >
        {challenge.touchLabels.map((label, index) => {
          const active = touched.has(index);
          const isMoney = challenge.visual === 'money';
          const isGroup = challenge.visual === 'groups';
          return (
            <button
              key={`${challenge.id}-${index}`}
              type="button"
              aria-pressed={active}
              aria-label={
                isBm
                  ? `Sentuh objek ${label}${active ? ', sudah disentuh' : ''}`
                  : `Touch object ${label}${active ? ', already touched' : ''}`
              }
              onClick={() => onToggle(index)}
              className={`flex min-h-[48px] items-center justify-center border-2 font-extrabold tabular-nums transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] ${
                isMoney
                  ? 'min-w-[72px] rounded-lg px-3 text-sm'
                  : isGroup
                    ? 'min-w-[64px] rounded-2xl px-3 text-base'
                    : 'h-12 w-12 rounded-full text-sm'
              } ${
                active
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--bg-surface)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>
      <p className="text-xs font-semibold text-[var(--text-secondary)]" aria-live="polite">
        {pickText(challenge.touchHint, lang)}{' '}
        <span className="tabular-nums">
          ({touched.size} {isBm ? 'disentuh' : 'touched'})
        </span>
      </p>
    </div>
  );
}

export function RescueMissionCard() {
  const { lang, progress, selectedYear, recordSkillAttempt, recordLearningEvent } = useApp();
  const isBm = lang === 'bm';
  const todayKey = useMemo(() => getLocalDateKey(), []);
  const challenges = useMemo(
    () => buildRescueMission(progress.skillMastery, todayKey, selectedYear),
    // Freeze the mission for this visit; mastery updates must not reorder it mid-play.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [todayKey],
  );
  const [phase, setPhase] = useState<Phase>('ready');
  const [index, setIndex] = useState(0);
  const [entry, setEntry] = useState('');
  const [touched, setTouched] = useState<Set<number>>(new Set());
  const [attempts, setAttempts] = useState(0);
  const [feedback, setFeedback] = useState<'hint' | 'explain' | 'correct' | null>(null);
  const [firstTryCorrect, setFirstTryCorrect] = useState(0);
  const [corrected, setCorrected] = useState(0);
  const [weakestSkillId, setWeakestSkillId] = useState<SkillId | null>(null);
  const recordedRef = useRef<Set<string>>(new Set());

  const challenge = challenges[index]!;
  const reward = computeRescueReward({ firstTryCorrect, corrected, total: challenges.length });

  const resetChallengeState = () => {
    setEntry('');
    setTouched(new Set());
    setAttempts(0);
    setFeedback(null);
  };

  const start = () => {
    recordedRef.current = new Set();
    setIndex(0);
    setFirstTryCorrect(0);
    setCorrected(0);
    setWeakestSkillId(null);
    resetChallengeState();
    setPhase('playing');
    playGameHaptic('tap', true);
  };

  const toggleTouched = (i: number) => {
    playGameHaptic('tap', true);
    setTouched((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  };

  const pressDigit = (digit: string) => {
    if (feedback === 'correct') return;
    playGameHaptic('tap', true);
    setEntry((prev) => (prev.length >= 3 ? prev : `${prev}${digit}`.replace(/^0+(?=\d)/, '')));
  };

  const check = () => {
    if (!entry || feedback === 'correct') return;
    const value = Number(entry);
    const isCorrect = value === challenge.answer;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    if (!recordedRef.current.has(challenge.id)) {
      recordedRef.current.add(challenge.id);
      recordSkillAttempt({
        skillId: challenge.skillId,
        questionId: `rescue:${challenge.id}:${todayKey}`,
        correct: isCorrect,
        hintLevel: touched.size > 0 ? 1 : 0,
        usedVisualStrategy: touched.size > 0,
        ...(isCorrect ? {} : { errorType: challenge.errorType }),
      });
      if (!isCorrect) setWeakestSkillId((prev) => prev ?? challenge.skillId);
    }

    if (isCorrect) {
      if (nextAttempts === 1) setFirstTryCorrect((n) => n + 1);
      else {
        setCorrected((n) => n + 1);
        recordSkillAttempt({
          skillId: challenge.skillId,
          questionId: `rescue:${challenge.id}:${todayKey}:correction`,
          correct: true,
          hintLevel: 1,
          wasCorrection: true,
          usedVisualStrategy: touched.size > 0,
        });
      }
      setFeedback('correct');
      playGameHaptic('correct', true);
      return;
    }

    // First miss: staged hint + second attempt. Answer is not revealed yet.
    setFeedback(nextAttempts === 1 ? 'hint' : 'explain');
    setEntry('');
    playGameHaptic(nextAttempts === 1 ? 'hint' : 'retry', true);
  };

  const next = () => {
    if (index + 1 >= challenges.length) {
      setPhase('done');
      playGameHaptic('complete', true);
      recordLearningEvent({ type: 'mission_completed' });
      return;
    }
    setIndex((i) => i + 1);
    resetChallengeState();
  };

  if (phase === 'ready') {
    return (
      <section
        id="misi-penyelamat"
        aria-labelledby="rescue-mission-heading"
        className="mx-auto max-w-7xl px-4 sm:px-6"
      >
        <div className="rounded-3xl border-2 border-[var(--brand-primary)] bg-[var(--bg-surface)] p-5 shadow-sm sm:p-7">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-2">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-soft)] px-3 py-1 text-xs font-extrabold text-[var(--brand-strong)]">
                <Sparkles aria-hidden="true" className="h-3.5 w-3.5" />
                {isBm ? 'Untuk kamu, bukan ujian' : 'For you, not a test'}
              </div>
              <h2 id="rescue-mission-heading" className="font-display text-2xl font-black text-[var(--text-primary)] sm:text-3xl">
                {isBm ? 'Main & Belajar: Misi Penyelamat 3 Minit' : 'Play & Learn: 3-Minute Rescue Mission'}
              </h2>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                {isBm
                  ? 'Sentuh objek, bina jawapan sendiri dan menang langkah kecil. Tambah, tolak, darab, bahagi, wang dan jam — asas dahulu, tanpa pemasa dan tanpa malu bila salah.'
                  : 'Touch objects, build your own answer and win small steps. Add, subtract, multiply, divide, money and clock — foundations first, no timer and no shame for mistakes.'}
              </p>
              <p className="text-xs font-bold text-[var(--text-secondary)]">
                {isBm
                  ? '6 cabaran pendek · petunjuk dan cubaan kedua · ganjaran untuk penguasaan dan usaha membetulkan'
                  : '6 short challenges · hint and second attempt · rewards for mastery and correction effort'}
              </p>
            </div>
            <button
              type="button"
              onClick={start}
              className="inline-flex min-h-[60px] shrink-0 items-center justify-center gap-2 rounded-2xl bg-[var(--brand-primary)] px-7 py-4 text-base font-black text-[var(--bg-surface)] shadow-md transition-colors hover:bg-[var(--brand-strong)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]"
            >
              <Play aria-hidden="true" className="h-5 w-5" />
              {isBm ? 'Main Sekarang' : 'Play Now'}
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (phase === 'done') {
    const focusSkill = weakestSkillId ? getSkillById(weakestSkillId) : null;
    return (
      <section id="misi-penyelamat" aria-labelledby="rescue-done-heading" className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="rounded-3xl border-2 border-[var(--brand-primary)] bg-[var(--bg-surface)] p-5 text-center shadow-sm sm:p-7">
          <Trophy aria-hidden="true" className="mx-auto h-10 w-10 text-[var(--accent-amber)]" />
          <h2 id="rescue-done-heading" className="mt-2 font-display text-2xl font-black text-[var(--text-primary)]">
            {isBm ? 'Kamu menang misi hari ini!' : 'You won today’s mission!'}
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)]">
            {pickText(reward.label, lang)}
          </p>
          <div className="mx-auto mt-4 flex max-w-lg flex-wrap items-center justify-center gap-2 text-sm font-extrabold tabular-nums">
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--brand-soft)] px-3 py-1.5 text-[var(--brand-strong)]">
              <Star aria-hidden="true" className="h-4 w-4" />
              {reward.masteryStars} {isBm ? 'bintang penguasaan' : 'mastery stars'}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-amber-soft)] px-3 py-1.5 text-[var(--accent-amber)]">
              <HeartHandshake aria-hidden="true" className="h-4 w-4" />
              {reward.effortStars} {isBm ? 'bintang usaha membetulkan' : 'correction-effort stars'}
            </span>
            <span className="rounded-full bg-[var(--bg-subtle)] px-3 py-1.5 text-[var(--text-primary)]">+{reward.xp} XP</span>
          </div>
          {focusSkill && (
            <p className="mt-3 text-sm font-bold text-[var(--text-primary)]">
              {isBm ? 'Asas seterusnya untuk dikukuhkan: ' : 'Next foundation to strengthen: '}
              {pickText(focusSkill.title, lang)}
            </p>
          )}
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <a
              href="#/misi-harian"
              className="inline-flex min-h-[52px] items-center gap-2 rounded-2xl bg-[var(--brand-primary)] px-6 py-3 text-sm font-black text-[var(--bg-surface)] hover:bg-[var(--brand-strong)]"
            >
              {isBm ? 'Terus ke Misi Hari Ini' : 'Continue to Today’s Mission'}
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </a>
            <button
              type="button"
              onClick={start}
              className="inline-flex min-h-[52px] items-center gap-2 rounded-2xl border border-[var(--border-subtle)] px-6 py-3 text-sm font-extrabold text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
            >
              <RotateCcw aria-hidden="true" className="h-4 w-4" />
              {isBm ? 'Main Semula' : 'Play Again'}
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="misi-penyelamat" aria-labelledby="rescue-play-heading" className="mx-auto max-w-7xl px-4 sm:px-6">
      <div className="rounded-3xl border-2 border-[var(--brand-primary)] bg-[var(--bg-surface)] p-5 shadow-sm sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold text-[var(--brand-strong)] tabular-nums">
          <span>
            {isBm ? `Cabaran ${index + 1} daripada ${challenges.length}` : `Challenge ${index + 1} of ${challenges.length}`}
          </span>
          <span className="inline-flex items-center gap-1">
            <Star aria-hidden="true" className="h-3.5 w-3.5" />
            {firstTryCorrect + corrected} {isBm ? 'menang' : 'won'}
          </span>
        </div>
        <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-[var(--bg-subtle)]" aria-hidden="true">
          <div
            className="h-full rounded-full bg-[var(--brand-primary)] transition-[width]"
            style={{ width: `${Math.round(((index + (feedback === 'correct' ? 1 : 0)) / challenges.length) * 100)}%` }}
          />
        </div>

        <div className="mt-5 grid gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            <div>
              <h2 id="rescue-play-heading" className="font-display text-xl font-black text-[var(--text-primary)] sm:text-2xl">
                {pickText(challenge.title, lang)}
              </h2>
              <div className="mt-2 flex items-start justify-between gap-3">
                <p className="text-base font-bold leading-relaxed text-[var(--text-primary)]">
                  {pickText(challenge.prompt, lang)}
                </p>
                <SpeakButton text={pickText(challenge.prompt, lang)} lang={lang} />
              </div>
              <div className="mt-2 font-display text-2xl font-black text-[var(--brand-strong)]">
                <MathExpr expr={challenge.promptMath} />
              </div>
            </div>
            <TouchObjects challenge={challenge} touched={touched} onToggle={toggleTouched} lang={lang} />
          </div>

          <div className="space-y-4">
            <div>
              <label htmlFor="rescue-answer" className="text-sm font-extrabold text-[var(--text-primary)]">
                {isBm ? 'Bina jawapan kamu' : 'Build your answer'}
              </label>
              <input
                id="rescue-answer"
                inputMode="numeric"
                pattern="[0-9]*"
                autoComplete="off"
                value={entry}
                onChange={(event) => setEntry(event.target.value.replace(/\D/g, '').slice(0, 3))}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') check();
                }}
                placeholder="?"
                className="mt-2 min-h-[60px] w-full rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 text-center font-display text-3xl font-black text-[var(--text-primary)] tabular-nums focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--brand-primary)]"
              />
            </div>
            <div className="grid grid-cols-5 gap-2" role="group" aria-label={isBm ? 'Papan nombor' : 'Number pad'}>
              {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((digit) => (
                <button
                  key={digit}
                  type="button"
                  onClick={() => pressDigit(digit)}
                  className="min-h-[52px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] font-display text-lg font-black text-[var(--text-primary)] tabular-nums hover:border-[var(--brand-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--brand-primary)]"
                >
                  {digit}
                </button>
              ))}
            </div>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setEntry('')}
                className="min-h-[52px] rounded-2xl border border-[var(--border-subtle)] px-4 text-sm font-extrabold text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
              >
                {isBm ? 'Padam' : 'Clear'}
              </button>
              {feedback === 'correct' ? (
                <button
                  type="button"
                  onClick={next}
                  className="inline-flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-2xl bg-[var(--brand-primary)] px-5 text-sm font-black text-[var(--bg-surface)] hover:bg-[var(--brand-strong)]"
                >
                  {index + 1 >= challenges.length
                    ? isBm
                      ? 'Lihat Kemenangan'
                      : 'See Your Win'
                    : isBm
                      ? 'Cabaran Seterusnya'
                      : 'Next Challenge'}
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!entry}
                  onClick={check}
                  className="min-h-[52px] flex-1 rounded-2xl bg-[var(--brand-primary)] px-5 text-sm font-black text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isBm ? 'Semak Jawapan' : 'Check Answer'}
                </button>
              )}
            </div>

            {feedback && (
              <div
                role="status"
                aria-live="polite"
                className={`rounded-2xl border p-4 text-sm font-semibold leading-relaxed text-[var(--text-primary)] ${
                  feedback === 'correct'
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]'
                    : 'border-[var(--accent-amber)] bg-[var(--accent-amber-soft)]'
                }`}
              >
                <div className="flex items-start gap-2">
                  {feedback === 'correct' ? (
                    <CheckCircle2 aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-[var(--brand-strong)]" />
                  ) : (
                    <Lightbulb aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-amber)]" />
                  )}
                  <p>
                    {feedback === 'correct' &&
                      (attempts === 1
                        ? isBm
                          ? 'Betul! Kamu bina jawapan itu sendiri. '
                          : 'Correct! You built that answer yourself. '
                        : isBm
                          ? 'Betul! Kamu betulkan sendiri — itu usaha yang buat asas kukuh. '
                          : 'Correct! You fixed it yourself — that effort builds strong foundations. ')}
                    {feedback === 'hint' &&
                      (isBm ? 'Belum tepat, tak apa. Cuba sekali lagi dengan petunjuk ini: ' : 'Not quite, that is okay. Try again with this hint: ')}
                    {feedback === 'explain' &&
                      (isBm ? 'Mari lihat caranya, kemudian bina jawapan yang betul: ' : 'Let’s see the method, then build the correct answer: ')}
                    {feedback === 'hint'
                      ? pickText(challenge.hint, lang)
                      : pickText(challenge.explanation, lang)}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
