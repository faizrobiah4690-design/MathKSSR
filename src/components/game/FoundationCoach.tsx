import { CheckCircle2, Lightbulb } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Lang, QuestVisualSpec } from '../../types/math';

type Topic = 'add' | 'subtract' | 'multiply' | 'divide' | 'money' | 'time' | 'generic';

const COPY: Record<Topic, {
  title: [string, string];
  concrete: [string, string];
  represent: [string, string];
  abstract: [string, string];
  check: [string, string];
  correct: [string, string];
  wrong: [string, string];
  feedback: [string, string];
}> = {
  add: {
    title: ['Asas Tambah', 'Addition Foundations'],
    concrete: ['Sentuh dan kira objek satu demi satu. Gabungkan dua kumpulan perlahan-lahan.', 'Touch and count objects one by one. Join the two groups slowly.'],
    represent: ['Lukis titik atau guna bingkai sepuluh. Tandakan kumpulan pertama, kemudian kumpulan kedua.', 'Draw dots or use a ten-frame. Mark the first group, then the second group.'],
    abstract: ['Baru tulis ayat matematik. Semak: jumlah akhir mesti lebih besar daripada kumpulan asal.', 'Now write the number sentence. Check: the total should be larger than each starting group.'],
    check: ['Yang mana cara tambah yang betul?', 'Which is the correct way to add?'],
    correct: ['Gabung kumpulan, kemudian kira semua', 'Join the groups, then count all'],
    wrong: ['Kira kumpulan pertama sahaja', 'Count only the first group'],
    feedback: ['Tambah bermaksud menggabungkan. Jangan berhenti pada kumpulan pertama.', 'Addition means joining. Do not stop at the first group.'],
  },
  subtract: {
    title: ['Asas Tolak', 'Subtraction Foundations'],
    concrete: ['Letak semua objek dahulu. Alih keluar bilangan yang ditolak, kemudian kira yang tinggal.', 'Start with all objects. Move away the amount taken away, then count what remains.'],
    represent: ['Lukis titik dan pangkah yang dialih keluar. Yang tidak berpangkah ialah baki.', 'Draw dots and cross out those removed. The uncrossed dots are the remainder.'],
    abstract: ['Tulis ayat matematik selepas melihat baki. Semak dengan tambah semula.', 'Write the number sentence after seeing the remainder. Check by adding back.'],
    check: ['Selepas menolak, apa yang kita kira?', 'After subtracting, what do we count?'],
    correct: ['Objek yang tinggal', 'Objects left over'],
    wrong: ['Objek yang dialih keluar', 'Objects moved away'],
    feedback: ['Jawapan tolak ialah baki yang tinggal, bukan bilangan yang dibuang.', 'The subtraction answer is what remains, not what was removed.'],
  },
  multiply: {
    title: ['Asas Darab', 'Multiplication Foundations'],
    concrete: ['Buat kumpulan yang sama besar. Sentuh setiap kumpulan dan sebut saiznya.', 'Make equal groups. Touch each group and say its size.'],
    represent: ['Lukis baris atau kumpulan. Kira lompat mengikut saiz satu kumpulan.', 'Draw rows or groups. Skip-count by the size of one group.'],
    abstract: ['Tulis darab sebagai kumpulan × saiz kumpulan. Semak semua kumpulan sama besar.', 'Write multiplication as groups × group size. Check every group is equal.'],
    check: ['Darab sesuai bila kumpulan bagaimana?', 'Multiplication fits when groups are how?'],
    correct: ['Sama besar', 'Equal in size'],
    wrong: ['Tidak semestinya sama', 'Not necessarily equal'],
    feedback: ['Darab ialah tambah berulang kumpulan yang sama besar.', 'Multiplication is repeated addition of equal groups.'],
  },
  divide: {
    title: ['Asas Bahagi', 'Division Foundations'],
    concrete: ['Ambil semua objek. Buat satu kumpulan penuh dahulu, kemudian ulang.', 'Take all objects. Make one full group first, then repeat.'],
    represent: ['Lingkarkan setiap kumpulan penuh. Objek yang tidak cukup untuk kumpulan penuh ialah baki.', 'Circle each full group. Objects not enough for a full group are the remainder.'],
    abstract: ['Tulis hasil bahagi sebagai bilangan kumpulan penuh, kemudian baki jika ada.', 'Write the quotient as the number of full groups, then the remainder if any.'],
    check: ['Baki mesti bagaimana berbanding saiz kumpulan?', 'How must the remainder compare with the group size?'],
    correct: ['Lebih kecil daripada saiz kumpulan', 'Smaller than the group size'],
    wrong: ['Boleh sama atau lebih besar', 'Can be equal or larger'],
    feedback: ['Jika baki cukup besar, masih boleh buat satu kumpulan penuh lagi.', 'If the remainder is large enough, another full group can still be made.'],
  },
  money: {
    title: ['Asas Wang', 'Money Foundations'],
    concrete: ['Sentuh wang kertas satu demi satu. Sebut nilai setiap keping sebelum jumlahkan.', 'Touch each note one by one. Say each value before adding.'],
    represent: ['Susun nilai besar ke kecil dan tulis jumlah berjalan selepas setiap keping.', 'Order values from largest to smallest and write a running total after each note.'],
    abstract: ['Tulis ayat tambah atau tolak dengan RM. Untuk baki, tolak harga daripada jumlah wang.', 'Write the addition or subtraction sentence with RM. For change, subtract price from total money.'],
    check: ['Untuk cari baki wang, apa dibuat?', 'To find change, what do we do?'],
    correct: ['Jumlah wang tolak harga', 'Total money minus price'],
    wrong: ['Harga tolak jumlah wang', 'Price minus total money'],
    feedback: ['Baki bermula dengan wang yang kita ada, kemudian tolak harga.', 'Change starts with the money we have, then subtract the price.'],
  },
  time: {
    title: ['Asas Masa', 'Time Foundations'],
    concrete: ['Tunjuk jarum pendek untuk jam dan jarum panjang untuk minit. Jangan tukar nombor jam.', 'Point to the short hand for hours and long hand for minutes. Do not change the clock numerals.'],
    represent: ['Kira minit di luar muka jam: setiap nombor yang dilalui jarum panjang ialah 5 minit.', 'Count minutes outside the clock face: each numeral passed by the long hand is 5 minutes.'],
    abstract: ['Tulis masa mula, tambah tempoh minit, kemudian semak sama ada jam berubah.', 'Write the start time, add the duration in minutes, then check whether the hour changes.'],
    check: ['Jarum panjang di nombor 3 bermaksud apa?', 'What does the long hand on numeral 3 mean?'],
    correct: ['15 minit', '15 minutes'],
    wrong: ['3 minit', '3 minutes'],
    feedback: ['Nombor jam kekal 3, tetapi kiraan minit ialah 3 × 5 = 15 minit.', 'The clock numeral stays 3, but the minute count is 3 × 5 = 15 minutes.'],
  },
  generic: {
    title: ['Asas Dulu', 'Foundations First'],
    concrete: ['Sentuh atau bayangkan objek sebenar dahulu. Sebut apa yang diketahui.', 'Touch or imagine real objects first. Say what is known.'],
    represent: ['Lukis gambar ringkas dan label bahagian penting.', 'Draw a simple picture and label the important parts.'],
    abstract: ['Baru tulis ayat matematik dan semak jawapan dengan gambar.', 'Now write the number sentence and check the answer against the picture.'],
    check: ['Langkah pertama yang paling membantu?', 'Which first step helps most?'],
    correct: ['Faham objek dan gambar dahulu', 'Understand objects and picture first'],
    wrong: ['Terus teka jawapan', 'Guess the answer immediately'],
    feedback: ['Objek dan gambar membantu otak sebelum simbol.', 'Objects and pictures help the brain before symbols.'],
  },
};


const TOUCH_TASK: Record<Topic, { prompt: [string, string]; math: string; answer: number; labels: string[] }> = {
  add: { prompt: ['Sentuh titik satu demi satu untuk gabungkan 6 dan 4. Bina jumlahnya.', 'Touch dots one by one to join 6 and 4. Build the total.'], math: '6 + 4 = ?', answer: 10, labels: ['1','2','3','4','5','6','7','8','9','10'] },
  subtract: { prompt: ['Ada 13 bintang. Sentuh 5 untuk alih keluar, kemudian bina bilangan yang tinggal.', 'There are 13 stars. Touch 5 to move away, then build how many remain.'], math: '13 - 5 = ?', answer: 8, labels: ['1','2','3','4','5','6','7','8','9','10','11','12','13'] },
  multiply: { prompt: ['Sentuh setiap kumpulan 4. Ada 3 kumpulan sama besar. Bina jumlahnya.', 'Touch each group of 4. There are 3 equal groups. Build the total.'], math: '3 × 4 = ?', answer: 12, labels: ['4','4','4'] },
  divide: { prompt: ['Sentuh objek untuk buat kumpulan 3. 12 objek jadi berapa kumpulan penuh?', 'Touch objects to make groups of 3. How many full groups from 12?'], math: '12 ÷ 3 = ?', answer: 4, labels: ['1','2','3','4','5','6','7','8','9','10','11','12'] },
  money: { prompt: ['Sentuh wang kertas RM20 kamu. Harga RM7. Bina baki dalam RM.', 'Touch your RM20 notes. The price is RM7. Build the change in RM.'], math: 'RM20 - RM7 = RM?', answer: 13, labels: ['RM10','RM5','RM5'] },
  time: { prompt: ['Sentuh nombor jam 1, 2, 3. Jarum panjang di 3 bermaksud berapa minit? Bina jawapannya.', 'Touch clock numerals 1, 2, 3. The long hand on 3 means how many minutes? Build the answer.'], math: '3 × 5 minit = ?', answer: 15, labels: ['1','2','3'] },
  generic: { prompt: ['Sentuh dan kira 5 objek. Bina bilangannya.', 'Touch and count 5 objects. Build the number.'], math: '5 = ?', answer: 5, labels: ['1','2','3','4','5'] },
};

function detectTopic(skillId?: string, visual?: QuestVisualSpec, promptMath?: string): Topic {
  const skill = skillId ?? '';
  if (visual?.kind === 'money-clock') return visual.mode === 'clock' ? 'time' : 'money';
  if (visual?.kind === 'array-groups') return visual.mode === 'divide' ? 'divide' : 'multiply';
  if (/money/.test(skill)) return 'money';
  if (/clock|time/.test(skill)) return 'time';
  if (/div/.test(skill)) return 'divide';
  if (/mul|sifir/.test(skill)) return 'multiply';
  if (promptMath?.includes('÷')) return 'divide';
  if (promptMath?.includes('×')) return 'multiply';
  if (promptMath?.includes('-')) return 'subtract';
  if (promptMath?.includes('+')) return 'add';
  if (/sub|borrow/.test(skill)) return 'subtract';
  if (/add|regroup/.test(skill)) return 'add';
  return 'generic';
}

export function FoundationCoach({ lang, skillId, visual, promptMath }: { lang: Lang; skillId?: string; visual?: QuestVisualSpec; promptMath?: string }) {
  const topic = useMemo(() => detectTopic(skillId, visual, promptMath), [skillId, visual, promptMath]);
  const copy = COPY[topic];
  const idx = lang === 'bm' ? 0 : 1;
  const [step, setStep] = useState(0);
  const [touched, setTouched] = useState<Set<number>>(new Set());
  const [entry, setEntry] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [feedback, setFeedback] = useState<'hint' | 'explain' | 'correct' | null>(null);
  const task = TOUCH_TASK[topic];
  const steps = [copy.concrete, copy.represent, copy.abstract];
  const labels = lang === 'bm' ? ['1 Sentuh objek', '2 Lihat gambar', '3 Tulis simbol'] : ['1 Touch objects', '2 See picture', '3 Write symbols'];

  const checkAnswer = () => {
    if (!entry || feedback === 'correct') return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    if (Number(entry) === task.answer) {
      setFeedback('correct');
    } else {
      setFeedback(nextAttempts === 1 ? 'hint' : 'explain');
      setEntry('');
    }
  };

  return (
    <section aria-label={copy.title[idx]} className="rounded-xl border border-[var(--brand-primary)] bg-[var(--bg-surface)] p-4 space-y-3">
      <div>
        <div className="text-xs font-extrabold uppercase tracking-wide text-[var(--brand-strong)]">
          {lang === 'bm' ? 'Asas dulu sebelum soalan susah' : 'Foundations before harder questions'}
        </div>
        <h3 className="font-display text-base font-extrabold text-[var(--text-primary)]">{copy.title[idx]}</h3>
      </div>
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label={copy.title[idx]}>
        {labels.map((label, i) => (
          <button key={label} type="button" role="tab" aria-selected={step === i} onClick={() => setStep(i)} className={`min-h-[44px] rounded-lg border px-3 py-1.5 text-xs font-bold ${step === i ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]' : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'}`}>
            {label}
          </button>
        ))}
      </div>
      <p className="text-sm font-semibold text-[var(--text-primary)]">{steps[step]![idx]}</p>
      <div className="space-y-3 border-t border-[var(--border-subtle)] pt-3">
        <p className="text-sm font-bold text-[var(--text-primary)]">{task.prompt[idx]}</p>
        <div className="font-display text-xl font-black text-[var(--brand-strong)] tabular-nums">{task.math}</div>
        <div role="group" aria-label={lang === 'bm' ? 'Objek untuk disentuh' : 'Objects to touch'} className="flex flex-wrap gap-2">
          {task.labels.map((label, i) => {
            const active = touched.has(i);
            return (
              <button
                key={`${topic}-${i}`}
                type="button"
                aria-pressed={active}
                aria-label={lang === 'bm' ? `Sentuh objek ${label}` : `Touch object ${label}`}
                onClick={() => setTouched((prev) => { const next = new Set(prev); if (next.has(i)) next.delete(i); else next.add(i); return next; })}
                className={`flex min-h-[48px] min-w-[48px] items-center justify-center border-2 px-2 font-extrabold tabular-nums transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--brand-primary)] ${label.startsWith('RM') || topic === 'multiply' ? 'rounded-xl' : 'rounded-full'} ${active ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--bg-surface)]' : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]'}`}
              >
                {label}
              </button>
            );
          })}
        </div>
        <p className="text-xs font-semibold text-[var(--text-secondary)]" aria-live="polite">
          {touched.size} {lang === 'bm' ? 'objek disentuh' : 'objects touched'}
        </p>
        <div className="flex flex-wrap items-end gap-2.5">
          <div className="min-w-[140px] flex-1">
            <label htmlFor={`foundation-answer-${topic}`} className="text-xs font-extrabold text-[var(--text-primary)]">
              {lang === 'bm' ? 'Bina jawapan kamu' : 'Build your answer'}
            </label>
            <input
              id={`foundation-answer-${topic}`}
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete="off"
              value={entry}
              onChange={(event) => setEntry(event.target.value.replace(/\D/g, '').slice(0, 3))}
              onKeyDown={(event) => { if (event.key === 'Enter') checkAnswer(); }}
              placeholder="?"
              className="mt-1 min-h-[52px] w-full rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-center font-display text-2xl font-black text-[var(--text-primary)] tabular-nums focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--brand-primary)]"
            />
          </div>
          <button
            type="button"
            disabled={!entry || feedback === 'correct'}
            onClick={checkAnswer}
            className="min-h-[52px] rounded-xl bg-[var(--brand-primary)] px-5 text-sm font-black text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {lang === 'bm' ? 'Semak' : 'Check'}
          </button>
        </div>
        {feedback && (
          <div role="status" aria-live="polite" className={`flex items-start gap-2 rounded-xl border p-3 text-sm font-semibold text-[var(--text-primary)] ${feedback === 'correct' ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]' : 'border-[var(--accent-amber)] bg-[var(--accent-amber-soft)]'}`}>
            {feedback === 'correct' ? <CheckCircle2 aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-[var(--brand-strong)]" /> : <Lightbulb aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-amber)]" />}
            <p>
              {feedback === 'correct' && (lang === 'bm' ? 'Betul! Kamu sentuh objek dan bina jawapan sendiri. ' : 'Correct! You touched the objects and built the answer yourself. ')}
              {feedback === 'hint' && (lang === 'bm' ? 'Belum tepat, tak apa. Cuba sekali lagi: ' : 'Not quite, that is okay. Try once more: ')}
              {feedback === 'explain' && (lang === 'bm' ? 'Mari lihat caranya, kemudian bina jawapan yang betul: ' : 'See the method, then build the correct answer: ')}
              {feedback === 'hint' ? steps[1]![idx] : copy.feedback[idx]}
              {feedback === 'explain' && ` ${task.math.replace('?', String(task.answer))}`}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
