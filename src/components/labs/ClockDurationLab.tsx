import { useEffect, useRef, useState } from 'react';
import { shuffleValueOptions } from '../../utils/answerShuffle';
import { CheckCircle2, HelpCircle, Sparkles, Trophy, XCircle } from 'lucide-react';
import type { Lang } from '../../types/math';

export interface ClockDurationLabProps {
  lang: Lang;
  initialPreset?: number;
}

type ClockMode = 'clock' | 'duration';

function normalizeMinutes(totalMins: number): number {
  const m = totalMins % 1440;
  return m < 0 ? m + 1440 : m;
}

function format12h(totalMins: number, lang: Lang): string {
  const mNorm = normalizeMinutes(totalMins);
  const h24 = Math.floor(mNorm / 60);
  const min = mNorm % 60;
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const minStr = String(min).padStart(2, '0');
  if (lang === 'bm') {
    const period = h24 < 12 ? 'pagi' : h24 < 19 ? 'petang' : 'malam';
    return `${h12}:${minStr} ${period}`;
  }
  const period = h24 < 12 ? 'AM' : 'PM';
  return `${h12}:${minStr} ${period}`;
}

function format24h(totalMins: number, lang: Lang): string {
  const mNorm = normalizeMinutes(totalMins);
  const h24 = Math.floor(mNorm / 60);
  const min = mNorm % 60;
  const hh = String(h24).padStart(2, '0');
  const mm = String(min).padStart(2, '0');
  return lang === 'bm' ? `Jam ${hh}${mm}` : `${hh}:${mm} hrs`;
}

function formatDuration(diffMins: number, lang: Lang): string {
  const h = Math.floor(diffMins / 60);
  const m = diffMins % 60;
  if (lang === 'bm') {
    if (h > 0 && m > 0) return `${h} jam ${m} minit`;
    if (h > 0) return `${h} jam`;
    return `${m} minit`;
  }
  if (h > 0 && m > 0) return `${h} hr ${m} min`;
  if (h > 0) return `${h} hr`;
  return `${m} min`;
}

interface ClockChallenge {
  id: number;
  kind: 'set-clock' | 'mc-duration';
  targetMins: number;
  promptBm: string;
  promptEn: string;
  hintBm: string;
  hintEn: string;
  options?: { labelBm: string; labelEn: string; valueMins: number }[];
}

function buildClockChallenge(seed: number): ClockChallenge {
  const idx = seed % 4;
  if (idx === 0 || idx === 2) {
    const targets = [
      { mins: 16 * 60 + 45, bm: 'pukul 4:45 petang (Jam 1645)', en: '4:45 PM (16:45)' },
      { mins: 9 * 60 + 30, bm: 'pukul 9:30 pagi (Jam 0930)', en: '9:30 AM (09:30)' },
      { mins: 20 * 60 + 15, bm: 'pukul 8:15 malam (Jam 2015)', en: '8:15 PM (20:15)' },
      { mins: 7 * 60 + 20, bm: 'pukul 7:20 pagi (Jam 0720)', en: '7:20 AM (07:20)' },
    ];
    const t = targets[seed % targets.length];
    return {
      id: seed,
      kind: 'set-clock',
      targetMins: t.mins,
      promptBm: `Gerakkan jarum jam atau guna butang untuk menetapkan waktu ke ${t.bm}.`,
      promptEn: `Drag the clock hand or use the buttons to set the clock to ${t.en}.`,
      hintBm: 'Pastikan waktu pagi/petang/malam (AM/PM) dan kedudukan jarum minit adalah tepat.',
      hintEn: 'Make sure both AM/PM and the minute hand position match exactly.',
    };
  }
  if (idx === 1) {
    return {
      id: seed,
      kind: 'mc-duration',
      targetMins: 165,
      promptBm: 'Sebuah kelas matematik bermula pada Jam 0830 dan tamat pada Jam 1115. Berapakah tempoh masanya?',
      promptEn: 'A mathematics class starts at 08:30 and ends at 11:15. What is the elapsed duration?',
      hintBm: 'Dari 08:30 ke 11:30 ialah 3 jam, tolak 15 minit menjadi 2 jam 45 minit.',
      hintEn: 'From 08:30 to 11:30 is 3 hours; subtract 15 minutes to get 2 hr 45 min.',
      options: shuffleValueOptions([
        { labelBm: '2 jam 45 minit', labelEn: '2 hr 45 min', valueMins: 165 },
        { labelBm: '3 jam 15 minit', labelEn: '3 hr 15 min', valueMins: 195 },
        { labelBm: '2 jam 15 minit', labelEn: '2 hr 15 min', valueMins: 135 },
        { labelBm: '3 jam 45 minit', labelEn: '3 hr 45 min', valueMins: 225 },
      ], (o) => o.valueMins === 165, 'clock', seed),
    };
  }
  return {
    id: seed,
    kind: 'mc-duration',
    targetMins: 150,
    promptBm: 'Sebuah bas bertolak pada 10:45 pagi dan tiba pada 1:15 petang. Berapakah tempoh perjalanan bas itu?',
    promptEn: 'A bus departs at 10:45 AM and arrives at 1:15 PM. How long is the journey?',
    hintBm: '10:45 → 12:45 ialah 2 jam; 12:45 → 13:15 ialah 30 minit.',
    hintEn: '10:45 → 12:45 is 2 hours; 12:45 → 13:15 is 30 minutes.',
    options: shuffleValueOptions([
      { labelBm: '2 jam 30 minit', labelEn: '2 hr 30 min', valueMins: 150 },
      { labelBm: '3 jam 30 minit', labelEn: '3 hr 30 min', valueMins: 210 },
      { labelBm: '2 jam 15 minit', labelEn: '2 hr 15 min', valueMins: 135 },
      { labelBm: '1 jam 30 minit', labelEn: '1 hr 30 min', valueMins: 90 },
    ], (o) => o.valueMins === 150, 'clock', seed),
  };
}

export function ClockDurationLab({ lang, initialPreset }: ClockDurationLabProps) {
  const [mode, setMode] = useState<ClockMode>(() =>
    initialPreset && initialPreset >= 3 ? 'duration' : 'clock',
  );
  const [totalMins, setTotalMins] = useState<number>(9 * 60 + 15); // 09:15
  const [startMins, setStartMins] = useState<number>(8 * 60 + 30); // 08:30
  const [endMins, setEndMins] = useState<number>(11 * 60 + 15); // 11:15

  // Dragging state for analog clock
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [dragging, setDragging] = useState(false);

  // Mini challenge
  const [challengeOpen, setChallengeOpen] = useState(false);
  const [seed, setSeed] = useState(0);
  const [challenge, setChallenge] = useState<ClockChallenge>(() => buildClockChallenge(0));
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [showHint, setShowHint] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    if (initialPreset === 1) {
      setMode('clock');
      setTotalMins(8 * 60 + 30);
    } else if (initialPreset === 2) {
      setMode('clock');
      setTotalMins(14 * 60 + 45);
    } else if (initialPreset === 3 || initialPreset === 4) {
      setMode('duration');
      setStartMins(8 * 60 + 30);
      setEndMins(11 * 60 + 15);
    } else if (initialPreset === 5 || initialPreset === 6) {
      setMode('duration');
      setStartMins(21 * 60 + 40);
      setEndMins(6 * 60 + 15);
    }
  }, [initialPreset]);

  const h24 = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  const isPm = h24 >= 12;

  const minuteAngle = mins * 6;
  const hourAngle = ((h24 % 12) + mins / 60) * 30;

  const handleClockPointer = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;
    let angle = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
    if (angle < 0) angle += 360;
    const nextMin = Math.round(angle / 6) % 60;

    setTotalMins((prev) => {
      const prevMin = prev % 60;
      let hourDelta = 0;
      if (prevMin >= 45 && nextMin <= 15) hourDelta = 1;
      else if (prevMin <= 15 && nextMin >= 45) hourDelta = -1;
      const prevHour = Math.floor(prev / 60);
      return normalizeMinutes((prevHour + hourDelta) * 60 + nextMin);
    });
    setFeedback('idle');
  };

  const durationDiff =
    endMins >= startMins ? endMins - startMins : 1440 - startMins + endMins;
  const crossesMidnight = endMins < startMins;

  const verifyChallenge = () => {
    if (feedback === 'correct') return;
    if (challenge.kind === 'set-clock') {
      if (totalMins === challenge.targetMins) {
        setFeedback('correct');
        setScore((s) => s + 1);
      } else {
        setFeedback('wrong');
      }
    } else {
      if (selectedOpt === null) return;
      if (selectedOpt === challenge.targetMins) {
        setFeedback('correct');
        setScore((s) => s + 1);
      } else {
        setFeedback('wrong');
      }
    }
  };

  const nextChallenge = () => {
    const ns = seed + 1;
    const ch = buildClockChallenge(ns);
    setSeed(ns);
    setChallenge(ch);
    setSelectedOpt(null);
    setFeedback('idle');
    setShowHint(false);
    if (ch.kind === 'set-clock') {
      setMode('clock');
      setTotalMins(12 * 60);
    } else {
      setMode('duration');
      if (ns % 4 === 1) {
        setStartMins(8 * 60 + 30);
        setEndMins(11 * 60 + 15);
      } else {
        setStartMins(10 * 60 + 45);
        setEndMins(13 * 60 + 15);
      }
    }
  };

  const t =
    lang === 'bm'
      ? {
          title: 'Makmal Jam Analog, 24-Jam & Tempoh Masa',
          clockTab: 'Jam Analog & 24-Jam',
          durationTab: 'Garis Masa Tempoh',
          challengeBtn: 'Cabaran Mini',
          dragHint: 'Seret jarum minit pada muka jam atau guna butang kawalan:',
          system12: 'Sistem 12-Jam',
          system24: 'Sistem 24-Jam',
          toggleAmPm: 'Tukar Pagi / Petang-Malam',
          hourLabel: 'Jam',
          minLabel: 'Minit',
          startTime: 'Waktu Mula',
          endTime: 'Waktu Tamat',
          durationLabel: 'Tempoh Masa',
          overnightNote: 'Merentasi tengah malam (+1 hari)',
          sameDayNote: 'Pada hari yang sama',
          presetsLabel: 'Praset:',
          checkAnswer: 'Semak Jawapan',
          nextPuzzle: 'Soalan Seterusnya',
          hint: 'Petunjuk',
          scoreLabel: 'Skor',
          correctMsg: 'Tepat sekali! Bacaan masa dan tempoh anda betul.',
          wrongMsg: 'Belum tepat. Periksa semula jarum jam, minit dan AM/PM.',
        }
      : {
          title: 'Analog, 24-Hour Clock & Duration Lab',
          clockTab: 'Analog & 24-Hour Clock',
          durationTab: 'Duration Timeline',
          challengeBtn: 'Mini Challenge',
          dragHint: 'Drag the minute hand on the clock face or use the controls:',
          system12: '12-Hour System',
          system24: '24-Hour System',
          toggleAmPm: 'Toggle AM / PM',
          hourLabel: 'Hour',
          minLabel: 'Minute',
          startTime: 'Start Time',
          endTime: 'End Time',
          durationLabel: 'Elapsed Duration',
          overnightNote: 'Crosses midnight (+1 day)',
          sameDayNote: 'Same day',
          presetsLabel: 'Presets:',
          checkAnswer: 'Check Answer',
          nextPuzzle: 'Next Puzzle',
          hint: 'Hint',
          scoreLabel: 'Score',
          correctMsg: 'Spot on! Your clock and duration answer is correct.',
          wrongMsg: 'Not quite yet. Check the hour, minute, and AM/PM period.',
        };

  return (
    <section
      className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-6 shadow-[var(--shadow-sm)]"
      aria-label={t.title}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h3 className="font-display text-lg sm:text-xl font-bold text-[var(--text-primary)]">
          {t.title}
        </h3>
        <button
          type="button"
          onClick={() => {
            const nextOpen = !challengeOpen;
            setChallengeOpen(nextOpen);
            if (nextOpen) {
              if (challenge.kind === 'set-clock') {
                setMode('clock');
              } else {
                setMode('duration');
              }
            }
          }}
          aria-pressed={challengeOpen}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold border transition-colors ${
            challengeOpen
              ? 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)] border-[var(--accent-amber)]'
              : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] border-[var(--border-subtle)]'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          {t.challengeBtn}
        </button>
      </div>

      {/* Mode Switch */}
      <div className="flex flex-wrap gap-1.5 mb-5 p-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]">
        <button
          type="button"
          onClick={() => setMode('clock')}
          aria-pressed={mode === 'clock'}
          className={`flex-1 min-w-[140px] px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold ${
            mode === 'clock'
              ? 'bg-[var(--brand-soft)] text-[var(--brand-strong)] border border-[var(--brand-primary)]'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          {t.clockTab}
        </button>
        <button
          type="button"
          onClick={() => setMode('duration')}
          aria-pressed={mode === 'duration'}
          className={`flex-1 min-w-[140px] px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold ${
            mode === 'duration'
              ? 'bg-[var(--brand-soft)] text-[var(--brand-strong)] border border-[var(--brand-primary)]'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          {t.durationTab}
        </button>
      </div>

      {/* Mini Challenge */}
      {challengeOpen && (
        <div className="mb-5 rounded-xl border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--accent-amber)]">
              <Trophy className="w-4 h-4" aria-hidden="true" />
              {t.challengeBtn}
            </span>
            <span className="text-xs font-bold tabular-nums px-2.5 py-0.5 rounded-full bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)]">
              {t.scoreLabel}: {score}
            </span>
          </div>
          <p className="text-sm sm:text-base font-semibold text-[var(--text-primary)] mb-3">
            {lang === 'bm' ? challenge.promptBm : challenge.promptEn}
          </p>

          {challenge.kind === 'mc-duration' && challenge.options && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
              {challenge.options.map((opt) => (
                <button
                  key={opt.valueMins}
                  type="button"
                  onClick={() => {
                    setSelectedOpt(opt.valueMins);
                    setFeedback('idle');
                  }}
                  aria-pressed={selectedOpt === opt.valueMins}
                  className={`py-2 px-3 rounded-lg font-bold text-xs sm:text-sm border ${
                    selectedOpt === opt.valueMins
                      ? 'bg-[var(--brand-soft)] text-[var(--brand-strong)] border-[var(--brand-primary)]'
                      : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-subtle)]'
                  }`}
                >
                  {lang === 'bm' ? opt.labelBm : opt.labelEn}
                </button>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={verifyChallenge}
              className="px-4 py-2 rounded-lg text-sm font-bold bg-[#086840] text-white dark:bg-[#2DD48F] dark:text-[#0B1612] hover:opacity-90"
            >
              {t.checkAnswer}
            </button>
            <button
              type="button"
              onClick={() => setShowHint((h) => !h)}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
            >
              <HelpCircle className="w-4 h-4" aria-hidden="true" />
              {t.hint}
            </button>
            <button
              type="button"
              onClick={nextChallenge}
              className="px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
            >
              {t.nextPuzzle}
            </button>
          </div>

          {showHint && (
            <p className="mt-2.5 text-xs sm:text-sm text-[var(--text-secondary)] bg-[var(--bg-surface)] rounded-lg px-3 py-2 border border-[var(--border-subtle)]">
              {lang === 'bm' ? challenge.hintBm : challenge.hintEn}
            </p>
          )}

          <div aria-live="polite" className="mt-2.5">
            {feedback === 'correct' && (
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--brand-strong)] bg-[var(--brand-soft)] rounded-lg px-3 py-2 border border-[var(--brand-primary)]">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t.correctMsg}</span>
              </div>
            )}
            {feedback === 'wrong' && (
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--danger)] bg-[var(--danger-soft)] rounded-lg px-3 py-2 border border-[var(--danger)]">
                <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t.wrongMsg}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODE 1: Analog & 24-Hour Clock */}
      {mode === 'clock' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
          {/* Interactive SVG Clock */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 flex flex-col items-center">
            <p className="text-xs font-medium text-[var(--text-secondary)] mb-2 text-center">
              {t.dragHint}
            </p>
            <svg
              ref={svgRef}
              viewBox="0 0 280 280"
              className="w-56 sm:w-64 h-auto touch-none select-none cursor-grab active:cursor-grabbing"
              role="img"
              aria-label={`${format12h(totalMins, lang)} / ${format24h(totalMins, lang)}`}
              onPointerDown={(e) => {
                setDragging(true);
                e.currentTarget.setPointerCapture(e.pointerId);
                handleClockPointer(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (dragging) handleClockPointer(e.clientX, e.clientY);
              }}
              onPointerUp={() => setDragging(false)}
              onPointerCancel={() => setDragging(false)}
            >
              <circle
                cx={140}
                cy={140}
                r={124}
                fill="var(--bg-surface)"
                stroke="var(--border-subtle)"
                strokeWidth={6}
              />
              <circle
                cx={140}
                cy={140}
                r={116}
                fill="none"
                stroke="var(--brand-primary)"
                strokeOpacity={0.25}
                strokeWidth={2}
              />

              {/* 60 Ticks */}
              {Array.from({ length: 60 }).map((_, i) => {
                const rad = ((i * 6 - 90) * Math.PI) / 180;
                const isMajor = i % 5 === 0;
                const r1 = isMajor ? 102 : 109;
                const r2 = 115;
                return (
                  <line
                    key={i}
                    x1={140 + r1 * Math.cos(rad)}
                    y1={140 + r1 * Math.sin(rad)}
                    x2={140 + r2 * Math.cos(rad)}
                    y2={140 + r2 * Math.sin(rad)}
                    stroke={isMajor ? 'var(--text-primary)' : 'var(--text-secondary)'}
                    strokeWidth={isMajor ? 2.4 : 1}
                    opacity={isMajor ? 1 : 0.6}
                  />
                );
              })}

              {/* 1-12 Numbers */}
              {Array.from({ length: 12 }).map((_, i) => {
                const num = i === 0 ? 12 : i;
                const rad = ((i * 30 - 90) * Math.PI) / 180;
                const x = 140 + 86 * Math.cos(rad);
                const y = 140 + 86 * Math.sin(rad);
                return (
                  <text
                    key={num}
                    x={x}
                    y={y + 5}
                    textAnchor="middle"
                    fontSize="16"
                    fontWeight="800"
                    fill="var(--text-primary)"
                  >
                    {num}
                  </text>
                );
              })}

              {/* Hour hand */}
              <line
                x1={140}
                y1={140}
                x2={140}
                y2={74}
                stroke="var(--text-primary)"
                strokeWidth={6.5}
                strokeLinecap="round"
                transform={`rotate(${hourAngle} 140 140)`}
              />

              {/* Minute hand */}
              <line
                x1={140}
                y1={140}
                x2={140}
                y2={42}
                stroke="var(--brand-primary)"
                strokeWidth={4.2}
                strokeLinecap="round"
                transform={`rotate(${minuteAngle} 140 140)`}
              />
              {/* Draggable tip knob */}
              <circle
                cx={140}
                cy={46}
                r={7}
                fill="var(--accent-amber)"
                stroke="#FFFFFF"
                strokeWidth={1.8}
                transform={`rotate(${minuteAngle} 140 140)`}
              />

              {/* Center hub */}
              <circle cx={140} cy={140} r={7} fill="var(--text-primary)" />
            </svg>
          </div>

          {/* Digital Readouts & Controls */}
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  {t.system12}
                </span>
                <div className="mt-1 text-xl sm:text-2xl font-display font-extrabold tabular-nums text-[var(--brand-strong)]">
                  {format12h(totalMins, lang)}
                </div>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  {t.system24}
                </span>
                <div className="mt-1 text-xl sm:text-2xl font-display font-extrabold tabular-nums text-[var(--accent-amber)]">
                  {format24h(totalMins, lang)}
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  {t.hourLabel}: <strong className="tabular-nums text-[var(--text-primary)]">{String(h24).padStart(2, '0')}</strong>
                </span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setTotalMins((p) => normalizeMinutes(p - 60))}
                    className="px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-bold tabular-nums"
                  >
                    −1 {t.hourLabel}
                  </button>
                  <button
                    type="button"
                    onClick={() => setTotalMins((p) => normalizeMinutes(p + 60))}
                    className="px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-bold tabular-nums"
                  >
                    +1 {t.hourLabel}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  {t.minLabel}: <strong className="tabular-nums text-[var(--text-primary)]">{String(mins).padStart(2, '0')}</strong>
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {[-15, -5, -1, 1, 5, 15].map((delta) => (
                    <button
                      key={delta}
                      type="button"
                      onClick={() => setTotalMins((p) => normalizeMinutes(p + delta))}
                      className="px-2 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-bold tabular-nums hover:bg-[var(--brand-soft)]"
                    >
                      {delta > 0 ? `+${delta}m` : `${delta}m`}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setTotalMins((p) => normalizeMinutes(p + 720))}
                className="w-full py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs sm:text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--brand-soft)]"
              >
                {t.toggleAmPm} ({isPm ? 'PM → AM' : 'AM → PM'})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODE 2: Duration Timeline */}
      {mode === 'duration' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Start Time Controls */}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  {t.startTime}
                </span>
                <span className="text-sm font-bold tabular-nums text-[var(--brand-strong)]">
                  {format24h(startMins, lang)} ({format12h(startMins, lang)})
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[-60, -15, -5, 5, 15, 60].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setStartMins((p) => normalizeMinutes(p + d))}
                    className="px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-bold tabular-nums"
                  >
                    {d > 0 ? `+${d}m` : `${d}m`}
                  </button>
                ))}
              </div>
            </div>

            {/* End Time Controls */}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  {t.endTime}
                </span>
                <span className="text-sm font-bold tabular-nums text-[var(--accent-amber)]">
                  {format24h(endMins, lang)} ({format12h(endMins, lang)})
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[-60, -15, -5, 5, 15, 60].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setEndMins((p) => normalizeMinutes(p + d))}
                    className="px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-bold tabular-nums"
                  >
                    {d > 0 ? `+${d}m` : `${d}m`}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Visual Timeline SVG */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  {t.durationLabel}
                </span>
                <div className="text-2xl sm:text-3xl font-display font-extrabold tabular-nums text-[var(--brand-strong)]">
                  {formatDuration(durationDiff, lang)}
                </div>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
                {crossesMidnight ? t.overnightNote : t.sameDayNote}
              </span>
            </div>

            <svg viewBox="0 0 560 110" className="w-full h-auto" role="img" aria-label={t.durationLabel}>
              {/* 24-hour background bar */}
              <rect
                x={20}
                y={48}
                width={520}
                height={14}
                rx={7}
                fill="var(--bg-surface)"
                stroke="var(--border-subtle)"
                strokeWidth={1.2}
              />
              {!crossesMidnight ? (
                <rect
                  x={20 + (520 * startMins) / 1440}
                  y={48}
                  width={Math.max(4, (520 * durationDiff) / 1440)}
                  height={14}
                  rx={7}
                  fill="var(--brand-primary)"
                />
              ) : (
                <>
                  <rect
                    x={20 + (520 * startMins) / 1440}
                    y={48}
                    width={520 - (520 * startMins) / 1440}
                    height={14}
                    rx={4}
                    fill="var(--brand-primary)"
                  />
                  <rect
                    x={20}
                    y={48}
                    width={(520 * endMins) / 1440}
                    height={14}
                    rx={4}
                    fill="var(--brand-primary)"
                  />
                </>
              )}

              {/* 00, 06, 12, 18, 24 markers */}
              {[0, 6, 12, 18, 24].map((hr) => {
                const x = 20 + (520 * hr) / 24;
                return (
                  <g key={hr}>
                    <line x1={x} y1={44} x2={x} y2={68} stroke="var(--text-secondary)" strokeWidth={1.2} />
                    <text x={x} y={84} textAnchor="middle" fontSize="10" fill="var(--text-secondary)">
                      {String(hr).padStart(2, '0')}:00
                    </text>
                  </g>
                );
              })}

              {/* Start Pin */}
              <circle
                cx={20 + (520 * startMins) / 1440}
                cy={55}
                r={8}
                fill="var(--brand-strong)"
                stroke="#FFFFFF"
                strokeWidth={2}
              />
              <text
                x={20 + (520 * startMins) / 1440}
                y={28}
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill="var(--brand-strong)"
              >
                {String(Math.floor(startMins / 60)).padStart(2, '0')}:
                {String(startMins % 60).padStart(2, '0')}
              </text>

              {/* End Pin */}
              <circle
                cx={20 + (520 * endMins) / 1440}
                cy={55}
                r={8}
                fill="var(--accent-amber)"
                stroke="#FFFFFF"
                strokeWidth={2}
              />
              <text
                x={20 + (520 * endMins) / 1440}
                y={102}
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill="var(--accent-amber)"
              >
                {String(Math.floor(endMins / 60)).padStart(2, '0')}:
                {String(endMins % 60).padStart(2, '0')}
              </text>
            </svg>
          </div>
        </div>
      )}
    </section>
  );
}
