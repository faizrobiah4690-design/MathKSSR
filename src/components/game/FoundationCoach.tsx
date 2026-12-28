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
  const [picked, setPicked] = useState<boolean | null>(null);
  const steps = [copy.concrete, copy.represent, copy.abstract];
  const labels = lang === 'bm' ? ['1 Sentuh objek', '2 Lihat gambar', '3 Tulis simbol'] : ['1 Touch objects', '2 See picture', '3 Write symbols'];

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
      <div className="flex items-center gap-2" aria-hidden="true">
        {Array.from({ length: topic === 'divide' || topic === 'multiply' ? 10 : 8 }).map((_, i) => (
          <span key={i} className={`h-4 w-4 rounded-full ${i < 5 ? 'bg-[var(--brand-primary)]' : 'bg-[var(--accent-amber)]'}`} />
        ))}
      </div>
      <p className="text-sm font-semibold text-[var(--text-primary)]">{steps[step]![idx]}</p>
      <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
        <p className="text-sm font-bold text-[var(--text-primary)]">{copy.check[idx]}</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {[true, false].map((isCorrect) => (
            <button key={String(isCorrect)} type="button" aria-pressed={picked === isCorrect} onClick={() => setPicked(isCorrect)} className={`min-h-[46px] rounded-xl border px-3 py-2 text-left text-sm font-bold ${picked === isCorrect ? isCorrect ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-strong)]' : 'border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)]' : 'border-[var(--border-subtle)] text-[var(--text-primary)]'}`}>
              {isCorrect ? copy.correct[idx] : copy.wrong[idx]}
            </button>
          ))}
        </div>
        {picked !== null && (
          <p role="status" aria-live="polite" className="rounded-lg bg-[var(--accent-amber-soft)] px-3 py-2 text-xs font-bold text-[var(--text-primary)]">
            {picked ? (lang === 'bm' ? 'Betul. ' : 'Correct. ') : (lang === 'bm' ? 'Belum tepat. ' : 'Not quite. ')}{copy.feedback[idx]}
          </p>
        )}
      </div>
    </section>
  );
}
