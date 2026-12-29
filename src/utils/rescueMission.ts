import type { BilingualText, SkillId, SkillMasteryRecord, YearLevel } from '../types/math';

export type RescueVisualKind = 'ten-frame' | 'remove' | 'groups' | 'share' | 'money' | 'clock';

export interface RescueChallenge {
  id: string;
  skillId: SkillId;
  title: BilingualText;
  prompt: BilingualText;
  promptMath: string;
  answer: number;
  visual: RescueVisualKind;
  /** Objects the learner can touch. Their labels never change after a tap. */
  touchLabels: string[];
  touchHint: BilingualText;
  hint: BilingualText;
  explanation: BilingualText;
  errorType: 'off_by_one' | 'operation_choice' | 'careless_calc' | 'place_value';
}

const FOUNDATION_SKILLS: SkillId[] = [
  'add_sub_20',
  'sub_borrow',
  'mul_concept',
  'div_remainder',
  'money_change',
  'clock_elapsed',
];

function statusRank(record?: SkillMasteryRecord): number {
  if (!record || record.status === 'unassessed') return 1;
  if (record.status === 'red') return 0;
  if (record.status === 'yellow') return 2;
  return 3;
}

/**
 * Six short foundation challenges, weakest evidenced skill first.
 * Every challenge is build-the-answer (no options to guess from), starts
 * concrete, and is winnable without a timer. Values rotate by date so a
 * returning learner does not memorise one fixed answer set.
 */
export function buildRescueMission(
  mastery: Partial<Record<SkillId, SkillMasteryRecord>> = {},
  dateKey = 'today',
  _year: YearLevel = 3,
): RescueChallenge[] {
  const seed = [...dateKey].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  const addA = 6 + (seed % 3); // 6..8
  const addB = 4 + (seed % 2); // 4..5, crosses ten gently
  const subTotal = 12 + (seed % 4); // 12..15
  const subTake = 5 + (seed % 3); // 5..7
  const groups = 3 + (seed % 2); // 3..4
  const groupSize = 4;
  const shareTotal = 12;
  const shareSize = 3;
  const moneyTotal = 20;
  const moneyPrice = 7 + (seed % 4); // 7..10
  const clockNumeral = 3 + (seed % 4); // 3..6

  const all: RescueChallenge[] = [
    {
      id: 'rescue-add',
      skillId: 'add_sub_20',
      title: { bm: 'Tambah dengan bingkai-10', en: 'Add with a ten-frame' },
      prompt: {
        bm: `Sentuh titik untuk gabungkan ${addA} dan ${addB}. Berapa jumlahnya?`,
        en: `Touch the dots to join ${addA} and ${addB}. What is the total?`,
      },
      promptMath: `${addA} + ${addB} = ?`,
      answer: addA + addB,
      visual: 'ten-frame',
      touchLabels: Array.from({ length: addA + addB }, (_, i) => String(i + 1)),
      touchHint: {
        bm: 'Sentuh setiap titik sekali. Kira perlahan-lahan, jangan lompat.',
        en: 'Touch each dot once. Count slowly, do not skip.',
      },
      hint: {
        bm: `Penuhkan 10 dahulu: ${addA} perlu ${10 - addA} lagi, kemudian tambah bakinya.`,
        en: `Fill 10 first: ${addA} needs ${10 - addA} more, then add what is left.`,
      },
      explanation: {
        bm: `${addA} + ${10 - addA} = 10, kemudian 10 + ${addB - (10 - addA)} = ${addA + addB}.`,
        en: `${addA} + ${10 - addA} = 10, then 10 + ${addB - (10 - addA)} = ${addA + addB}.`,
      },
      errorType: 'off_by_one',
    },
    {
      id: 'rescue-subtract',
      skillId: 'sub_borrow',
      title: { bm: 'Tolak yang tinggal', en: 'Subtract what remains' },
      prompt: {
        bm: `Ada ${subTotal} bintang. Sentuh ${subTake} bintang untuk alih keluar. Berapa yang tinggal?`,
        en: `There are ${subTotal} stars. Touch ${subTake} stars to move them away. How many remain?`,
      },
      promptMath: `${subTotal} - ${subTake} = ?`,
      answer: subTotal - subTake,
      visual: 'remove',
      touchLabels: Array.from({ length: subTotal }, (_, i) => String(i + 1)),
      touchHint: {
        bm: `Sentuh tepat ${subTake} bintang, kemudian kira bintang yang belum disentuh.`,
        en: `Touch exactly ${subTake} stars, then count the untouched stars.`,
      },
      hint: {
        bm: `Turun ke 10 dahulu: ${subTotal} - ${subTotal - 10} = 10, kemudian tolak bakinya.`,
        en: `Go down to 10 first: ${subTotal} - ${subTotal - 10} = 10, then subtract the rest.`,
      },
      explanation: {
        bm: `${subTotal} - ${subTake} = ${subTotal - subTake}. Semak: ${subTotal - subTake} + ${subTake} = ${subTotal}.`,
        en: `${subTotal} - ${subTake} = ${subTotal - subTake}. Check: ${subTotal - subTake} + ${subTake} = ${subTotal}.`,
      },
      errorType: 'off_by_one',
    },
    {
      id: 'rescue-multiply',
      skillId: 'mul_concept',
      title: { bm: 'Darab kumpulan sama', en: 'Multiply equal groups' },
      prompt: {
        bm: `Sentuh setiap kumpulan. Ada ${groups} kumpulan, setiap satu ${groupSize}. Berapa jumlahnya?`,
        en: `Touch each group. There are ${groups} groups of ${groupSize}. What is the total?`,
      },
      promptMath: `${groups} × ${groupSize} = ?`,
      answer: groups * groupSize,
      visual: 'groups',
      touchLabels: Array.from({ length: groups }, () => `${groupSize}`),
      touchHint: {
        bm: `Kira lompat ${groupSize}: sentuh satu kumpulan pada satu masa.`,
        en: `Skip-count by ${groupSize}: touch one group at a time.`,
      },
      hint: {
        bm: `Tambah berulang: ${Array.from({ length: groups }, () => groupSize).join(' + ')}.`,
        en: `Repeated addition: ${Array.from({ length: groups }, () => groupSize).join(' + ')}.`,
      },
      explanation: {
        bm: `${groups} kumpulan ${groupSize} ialah ${Array.from({ length: groups }, () => groupSize).join(' + ')} = ${groups * groupSize}.`,
        en: `${groups} groups of ${groupSize} is ${Array.from({ length: groups }, () => groupSize).join(' + ')} = ${groups * groupSize}.`,
      },
      errorType: 'operation_choice',
    },
    {
      id: 'rescue-divide',
      skillId: 'div_remainder',
      title: { bm: 'Bahagi kumpulan penuh', en: 'Divide into full groups' },
      prompt: {
        bm: `Sentuh objek untuk buat kumpulan ${shareSize}. ${shareTotal} objek jadi berapa kumpulan penuh?`,
        en: `Touch objects to make groups of ${shareSize}. How many full groups from ${shareTotal}?`,
      },
      promptMath: `${shareTotal} ÷ ${shareSize} = ?`,
      answer: shareTotal / shareSize,
      visual: 'share',
      touchLabels: Array.from({ length: shareTotal }, (_, i) => String(i + 1)),
      touchHint: {
        bm: `Lingkarkan ${shareSize} objek, kemudian ulang sampai habis. Kira kumpulan, bukan objek.`,
        en: `Circle ${shareSize} objects, then repeat until none are left. Count groups, not objects.`,
      },
      hint: {
        bm: `Kira lompat ${shareSize} sampai ${shareTotal}: ${shareSize}, ${shareSize * 2}, ${shareSize * 3}, ${shareTotal}.`,
        en: `Skip-count by ${shareSize} to ${shareTotal}: ${shareSize}, ${shareSize * 2}, ${shareSize * 3}, ${shareTotal}.`,
      },
      explanation: {
        bm: `${shareTotal} objek dalam kumpulan ${shareSize} memberi ${shareTotal / shareSize} kumpulan penuh.`,
        en: `${shareTotal} objects in groups of ${shareSize} gives ${shareTotal / shareSize} full groups.`,
      },
      errorType: 'operation_choice',
    },
    {
      id: 'rescue-money',
      skillId: 'money_change',
      title: { bm: 'Baki wang', en: 'Money change' },
      prompt: {
        bm: `Kamu bayar RM${moneyTotal}. Harga barang RM${moneyPrice}. Berapa baki dalam RM?`,
        en: `You pay RM${moneyTotal}. The item costs RM${moneyPrice}. How much change in RM?`,
      },
      promptMath: `RM${moneyTotal} - RM${moneyPrice} = RM?`,
      answer: moneyTotal - moneyPrice,
      visual: 'money',
      touchLabels: ['RM10', 'RM5', 'RM5'],
      touchHint: {
        bm: 'Sentuh wang kertas dan sebut nilainya. Baki bermula dengan wang kamu, tolak harga.',
        en: 'Touch each note and say its value. Change starts with your money, minus the price.',
      },
      hint: {
        bm: `Kira naik dari RM${moneyPrice} ke RM${moneyTotal}. Jarak itu ialah baki.`,
        en: `Count up from RM${moneyPrice} to RM${moneyTotal}. That distance is the change.`,
      },
      explanation: {
        bm: `RM${moneyTotal} - RM${moneyPrice} = RM${moneyTotal - moneyPrice}. Semak: RM${moneyPrice} + RM${moneyTotal - moneyPrice} = RM${moneyTotal}.`,
        en: `RM${moneyTotal} - RM${moneyPrice} = RM${moneyTotal - moneyPrice}. Check: RM${moneyPrice} + RM${moneyTotal - moneyPrice} = RM${moneyTotal}.`,
      },
      errorType: 'careless_calc',
    },
    {
      id: 'rescue-clock',
      skillId: 'clock_elapsed',
      title: { bm: 'Jarum panjang dan minit', en: 'Long hand and minutes' },
      prompt: {
        bm: `Jarum panjang di nombor ${clockNumeral}. Berapa minit itu?`,
        en: `The long hand is on numeral ${clockNumeral}. How many minutes is that?`,
      },
      promptMath: `${clockNumeral} × 5 minit = ?`,
      answer: clockNumeral * 5,
      visual: 'clock',
      touchLabels: Array.from({ length: clockNumeral }, (_, i) => String(i + 1)),
      touchHint: {
        bm: 'Sentuh nombor jam satu demi satu. Setiap nombor yang dilalui ialah 5 minit. Nombor jam tidak berubah.',
        en: 'Touch each clock numeral. Each numeral passed is 5 minutes. The clock numeral does not change.',
      },
      hint: {
        bm: `Kira lompat 5 sebanyak ${clockNumeral} kali di luar muka jam.`,
        en: `Skip-count by 5, ${clockNumeral} times, outside the clock face.`,
      },
      explanation: {
        bm: `Nombor jam kekal ${clockNumeral}, tetapi minitnya ${clockNumeral} × 5 = ${clockNumeral * 5} minit.`,
        en: `The clock numeral stays ${clockNumeral}, but the minutes are ${clockNumeral} × 5 = ${clockNumeral * 5} minutes.`,
      },
      errorType: 'place_value',
    },
  ];

  return [...all].sort((a, b) => {
    const rank = statusRank(mastery[a.skillId]) - statusRank(mastery[b.skillId]);
    if (rank !== 0) return rank;
    return FOUNDATION_SKILLS.indexOf(a.skillId) - FOUNDATION_SKILLS.indexOf(b.skillId);
  });
}

export interface RescueReward {
  xp: number;
  masteryStars: number;
  effortStars: number;
  label: BilingualText;
}

/** Rewards attach to mastery and correction effort — never to daily streaks. */
export function computeRescueReward(params: {
  firstTryCorrect: number;
  corrected: number;
  total: number;
}): RescueReward {
  const { firstTryCorrect, corrected, total } = params;
  const xp = firstTryCorrect * 5 + corrected * 8;
  return {
    xp,
    masteryStars: firstTryCorrect,
    effortStars: corrected,
    label:
      firstTryCorrect + corrected >= total
        ? {
            bm: 'Misi selesai. Setiap asas yang kamu betulkan buat kamu lebih kukuh.',
            en: 'Mission complete. Every foundation you corrected makes you stronger.',
          }
        : {
            bm: 'Usaha yang baik. Cuba lagi bila bersedia — tiada tekanan hari berturut-turut.',
            en: 'Good effort. Try again when ready — no daily-streak pressure.',
          },
  };
}
