import { getSkillById, getSkillsForYear } from '../data/skillGraph';
import type {
  BilingualText,
  ErrorType,
  MasteryStatus,
  SkillId,
  StudentProgress,
  TuitionPhaseId,
  TuitionProgressState,
  YearLevel,
} from '../types/math';
import { getAccuracyPercent, getDominantErrorType } from './masteryEngine';

export const TUITION_TOKEN_REWARD_FIRST = 2;
export const TUITION_TOKEN_REWARD_REPEAT = 1;
export const TUITION_TOKEN_DAILY_CAP = 6;
export const TUITION_TOKEN_MAX_BALANCE = 20;
export const ARCADE_PASS_DURATION_MS = 15 * 60 * 1000;

export type PredictedGrade = 'A' | 'B' | 'C' | 'D' | 'E';

export type TuitionNodeStatus =
  | 'recommended_next'
  | 'needs_rescue'
  | 'in_progress'
  | 'completed'
  | 'available';

export interface TuitionRoadmapNode {
  skillId: SkillId;
  phase: TuitionPhaseId;
  isPowerUp: boolean;
  masteryStatus: MasteryStatus;
  classCompleted: boolean;
  completedCount: number;
  bestExamScore: number;
  examTotal: number;
  dominantError: ErrorType | null;
  status: TuitionNodeStatus;
}

export interface TuitionPhaseGroup {
  id: TuitionPhaseId;
  title: BilingualText;
  subtitle: BilingualText;
  nodes: TuitionRoadmapNode[];
}

export interface RoadToAPlan {
  targetYear: YearLevel;
  phases: TuitionPhaseGroup[];
  allNodes: TuitionRoadmapNode[];
  nextRecommendedNode: TuitionRoadmapNode | null;
  mistakeClinicNodes: TuitionRoadmapNode[];
  completedClassCount: number;
  totalClassCount: number;
}

export interface GradePredictorResult {
  assessed: boolean;
  predictedGrade: PredictedGrade | null;
  readinessPercent: number;
  nextGrade: PredictedGrade | null;
  pointsToNextGrade: number;
  topGapSkillId: SkillId | null;
  hasUasaAttempt: boolean;
  summary: BilingualText;
}

export function isArcadePassActive(
  tuition: TuitionProgressState | undefined,
  nowMs = Date.now()
): boolean {
  return Boolean(tuition?.activePassUntil && tuition.activePassUntil > nowMs);
}

export function getArcadePassRemainingSeconds(
  tuition: TuitionProgressState | undefined,
  nowMs = Date.now()
): number {
  if (!tuition?.activePassUntil) return 0;
  const diffMs = tuition.activePassUntil - nowMs;
  if (diffMs <= 0) return 0;
  return Math.ceil(diffMs / 1000);
}

export function formatCountdownMmSs(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function computeTokenCredit(params: {
  tuition: TuitionProgressState | undefined;
  requested: number;
  todayKey: string;
}): {
  earned: number;
  nextTokens: number;
  nextTotalEarned: number;
  nextEarnedToday: number;
  nextDateKey: string;
} {
  const base = params.tuition ?? {
    tokens: 0,
    totalTokensEarned: 0,
    tokensEarnedToday: 0,
    tokensEarnedDateKey: null,
    activePassUntil: null,
    completedClasses: {},
  };
  const alreadyToday = base.tokensEarnedDateKey === params.todayKey ? base.tokensEarnedToday : 0;
  const remainingDaily = Math.max(0, TUITION_TOKEN_DAILY_CAP - alreadyToday);
  const remainingWallet = Math.max(0, TUITION_TOKEN_MAX_BALANCE - base.tokens);
  const safeReq = Math.max(0, Math.floor(params.requested));
  const earned = Math.min(safeReq, remainingDaily, remainingWallet);

  return {
    earned,
    nextTokens: base.tokens + earned,
    nextTotalEarned: base.totalTokensEarned + earned,
    nextEarnedToday: alreadyToday + earned,
    nextDateKey: params.todayKey,
  };
}

const UPPER_PRIMARY_POWERUP_CORE: SkillId[] = [
  'add_regrouping',
  'sub_borrow',
  'sifir_2_9',
  'fractions_basic',
];

function orderSkillsByPrereq(skillIds: SkillId[]): SkillId[] {
  const set = new Set<SkillId>(skillIds);
  const visited = new Set<SkillId>();
  const visiting = new Set<SkillId>();
  const result: SkillId[] = [];

  const visit = (id: SkillId) => {
    if (visited.has(id) || visiting.has(id)) return;
    visiting.add(id);
    const node = getSkillById(id);
    for (const prereq of node.prerequisiteSkills) {
      if (set.has(prereq)) visit(prereq);
    }
    visiting.delete(id);
    visited.add(id);
    result.push(id);
  };

  for (const id of skillIds) {
    visit(id);
  }
  return result;
}

export function buildRoadToAPlan(
  progress: StudentProgress,
  targetYear: YearLevel
): RoadToAPlan {
  const yearSkills = getSkillsForYear(targetYear);
  const yearSkillSet = new Set<SkillId>(yearSkills.map((s) => s.id));
  const completedClasses = progress.tuition?.completedClasses ?? {};
  const diagMap = new Map<SkillId, 'red' | 'yellow' | 'green'>();
  for (const o of progress.diagnosticResult?.outcomes ?? []) {
    diagMap.set(o.skillId, o.status);
  }

  // Phase 3: Exam Drills (word problems + application-tier skills for targetYear)
  const examDrillIds: SkillId[] = [];
  for (const skill of yearSkills) {
    if (skill.id === 'word_problems_kbat' || skill.masteryTier === 'M-C') {
      examDrillIds.push(skill.id);
    }
  }
  if (!examDrillIds.includes('word_problems_kbat')) {
    examDrillIds.push('word_problems_kbat');
  }
  const examDrillSet = new Set<SkillId>(examDrillIds);

  // Phase 2: Core Topics (targetYear skills excluding examDrillIds)
  const coreIds: SkillId[] = orderSkillsByPrereq(
    yearSkills.map((s) => s.id).filter((id) => !examDrillSet.has(id))
  );
  const coreSet = new Set<SkillId>(coreIds);

  // Phase 1: Foundation Power-Ups (stigma-free prerequisites not already in Core/Exam Drills)
  const powerUpCandidates = new Set<SkillId>();
  const considerPrereq = (prereqId: SkillId) => {
    if (coreSet.has(prereqId) || examDrillSet.has(prereqId)) return;
    const masteryStatus = progress.skillMastery[prereqId]?.status ?? 'unassessed';
    const diagStatus = diagMap.get(prereqId);
    const isCoreA = UPPER_PRIMARY_POWERUP_CORE.includes(prereqId);
    if (
      masteryStatus === 'red' ||
      masteryStatus === 'yellow' ||
      diagStatus === 'red' ||
      diagStatus === 'yellow' ||
      (targetYear >= 4 && isCoreA && masteryStatus !== 'green')
    ) {
      powerUpCandidates.add(prereqId);
    }
  };

  for (const skill of yearSkills) {
    for (const prereq of skill.prerequisiteSkills) {
      considerPrereq(prereq);
    }
  }
  if (targetYear >= 4) {
    for (const coreId of UPPER_PRIMARY_POWERUP_CORE) {
      considerPrereq(coreId);
    }
  }
  // Ensure at least any diagnosed red/yellow skill appears in Power-Ups if not in Core/Exam
  for (const [diagSkill, diagStatus] of diagMap.entries()) {
    if (
      (diagStatus === 'red' || diagStatus === 'yellow') &&
      !coreSet.has(diagSkill) &&
      !examDrillSet.has(diagSkill) &&
      !yearSkillSet.has(diagSkill)
    ) {
      powerUpCandidates.add(diagSkill);
    }
  }

  const powerUpIds = orderSkillsByPrereq(Array.from(powerUpCandidates));

  const buildNode = (skillId: SkillId, phase: TuitionPhaseId): TuitionRoadmapNode => {
    const rec = progress.skillMastery[skillId];
    const masteryStatus: MasteryStatus = rec?.status ?? 'unassessed';
    const classRec = completedClasses[skillId];
    const classCompleted = Boolean(classRec && classRec.completedCount > 0);
    const dominantError = rec ? getDominantErrorType(rec) : null;
    const diagStatus = diagMap.get(skillId);

    let status: TuitionNodeStatus = 'available';
    if (masteryStatus === 'red' || (diagStatus === 'red' && !classCompleted)) {
      status = 'needs_rescue';
    } else if (classCompleted) {
      status = 'completed';
    } else if (rec && rec.attempts > 0) {
      status = 'in_progress';
    }

    return {
      skillId,
      phase,
      isPowerUp: phase === 'foundation_powerups',
      masteryStatus,
      classCompleted,
      completedCount: classRec?.completedCount ?? 0,
      bestExamScore: classRec?.bestExamScore ?? 0,
      examTotal: classRec?.examTotal ?? 3,
      dominantError,
      status,
    };
  };

  const powerUpNodes = powerUpIds.map((id) => buildNode(id, 'foundation_powerups'));
  const coreNodes = coreIds.map((id) => buildNode(id, 'core_topics'));
  const examNodes = orderSkillsByPrereq(examDrillIds).map((id) => buildNode(id, 'exam_drills'));
  const allNodes = [...powerUpNodes, ...coreNodes, ...examNodes];

  // Pick single best recommended_next node:
  // 1. First needs_rescue node (Power-Ups first)
  // 2. First incomplete Power-Up
  // 3. First incomplete Core Topic
  // 4. First incomplete Exam Drill
  const recommendedCandidate =
    allNodes.find((n) => n.status === 'needs_rescue') ??
    powerUpNodes.find((n) => !n.classCompleted) ??
    coreNodes.find((n) => !n.classCompleted) ??
    examNodes.find((n) => !n.classCompleted) ??
    null;

  if (recommendedCandidate && recommendedCandidate.status !== 'needs_rescue') {
    recommendedCandidate.status = 'recommended_next';
  }

  const mistakeClinicNodes = allNodes
    .filter((n) => {
      const rec = progress.skillMastery[n.skillId];
      const totalErrs = rec
        ? Object.values(rec.errorCounts).reduce((sum, val) => sum + (val ?? 0), 0)
        : 0;
      return n.masteryStatus === 'red' || totalErrs >= 2;
    })
    .slice(0, 4);

  const phases: TuitionPhaseGroup[] = [
    ...(powerUpNodes.length > 0
      ? [
          {
            id: 'foundation_powerups' as const,
            title: { bm: 'Fasa 1 · Asas Kuasa', en: 'Phase 1 · Foundation Power-Ups' },
            subtitle: {
              bm: 'Kukuhkan langkah asas penting supaya topik seterusnya terasa mudah.',
              en: 'Strengthen essential building blocks so upcoming exam topics feel easy.',
            },
            nodes: powerUpNodes,
          },
        ]
      : []),
    {
      id: 'core_topics',
      title: {
        bm: powerUpNodes.length > 0 ? 'Fasa 2 · Topik Teras' : 'Fasa 1 · Topik Teras',
        en: powerUpNodes.length > 0 ? 'Phase 2 · Core Topics' : 'Phase 1 · Core Topics',
      },
      subtitle: {
        bm: 'Kelas 4 langkah: Cikgu Tunjuk → Buat Sama-Sama → Game → Semakan UASA.',
        en: '4-step class: Teacher Shows → Try Together → Game Practice → UASA Check.',
      },
      nodes: coreNodes,
    },
    {
      id: 'exam_drills',
      title: {
        bm: powerUpNodes.length > 0 ? 'Fasa 3 · Latihan Exam UASA' : 'Fasa 2 · Latihan Exam UASA',
        en: powerUpNodes.length > 0 ? 'Phase 3 · UASA Exam Drills' : 'Phase 2 · UASA Exam Drills',
      },
      subtitle: {
        bm: 'Kuasai masalah berayat multi-langkah dan teknik ambil markah penuh KBAT.',
        en: 'Master multi-step word problems and full-mark HOTS exam techniques.',
      },
      nodes: examNodes,
    },
  ];

  const completedClassCount = allNodes.filter((n) => n.classCompleted).length;

  return {
    targetYear,
    phases,
    allNodes,
    nextRecommendedNode: recommendedCandidate,
    mistakeClinicNodes,
    completedClassCount,
    totalClassCount: allNodes.length,
  };
}

function gradeFromPercent(pct: number): PredictedGrade {
  if (pct >= 80) return 'A';
  if (pct >= 65) return 'B';
  if (pct >= 50) return 'C';
  if (pct >= 40) return 'D';
  return 'E';
}

function nextGradeThreshold(grade: PredictedGrade): { next: PredictedGrade | null; target: number } {
  switch (grade) {
    case 'E':
      return { next: 'D', target: 40 };
    case 'D':
      return { next: 'C', target: 50 };
    case 'C':
      return { next: 'B', target: 65 };
    case 'B':
      return { next: 'A', target: 80 };
    case 'A':
      return { next: null, target: 100 };
  }
}

export function computeGradePredictor(
  progress: StudentProgress,
  targetYear: YearLevel
): GradePredictorResult {
  const plan = buildRoadToAPlan(progress, targetYear);
  const yearUasa = (progress.uasaResults ?? []).filter((r) => r.year === targetYear);
  const hasUasaAttempt = yearUasa.length > 0;
  const bestUasaPct = hasUasaAttempt
    ? Math.max(...yearUasa.map((r) => r.percentage))
    : 0;

  let attemptedSkillCount = 0;
  let masteryScoreSum = 0;
  let lowestSkillId: SkillId | null = null;
  let lowestSkillScore = Infinity;

  for (const node of plan.allNodes) {
    const rec = progress.skillMastery[node.skillId];
    if (rec && rec.attempts > 0) {
      attemptedSkillCount += 1;
      const acc = getAccuracyPercent(rec);
      const weight =
        rec.status === 'green' ? Math.max(85, acc) : rec.status === 'yellow' ? Math.max(55, acc) : Math.min(49, acc);
      masteryScoreSum += weight;
      if (weight < lowestSkillScore) {
        lowestSkillScore = weight;
        lowestSkillId = node.skillId;
      }
    } else if (lowestSkillId === null && node.isPowerUp) {
      lowestSkillId = node.skillId;
    }
  }

  const completedCount = plan.completedClassCount;
  const totalCount = Math.max(1, plan.totalClassCount);

  const assessed = attemptedSkillCount > 0 || completedCount > 0 || hasUasaAttempt;
  if (!assessed) {
    return {
      assessed: false,
      predictedGrade: null,
      readinessPercent: 0,
      nextGrade: 'D',
      pointsToNextGrade: 40,
      topGapSkillId: plan.nextRecommendedNode?.skillId ?? null,
      hasUasaAttempt: false,
      summary: {
        bm: 'Belum dinilai — mula Ujian Diagnostik 5 minit atau Kelas Tuisyen pertama untuk ramalan gred jujur.',
        en: 'Not yet assessed — start the 5-min Diagnostic or your first Tuition Class for an honest grade forecast.',
      },
    };
  }

  const masteryRatio =
    plan.allNodes.length > 0 ? masteryScoreSum / (plan.allNodes.length * 100) : 0;
  const classRatio = Math.min(1, completedCount / totalCount);

  let rawPercent: number;
  if (hasUasaAttempt) {
    rawPercent = Math.round(masteryRatio * 50 + classRatio * 20 + (bestUasaPct / 100) * 30);
  } else {
    // Re-normalize over Mastery (50) + Tuition Classes (20) -> capped at 79 (Grade B) until a UASA paper is attempted
    rawPercent = Math.min(79, Math.round(((masteryRatio * 50 + classRatio * 20) / 70) * 100));
  }

  const readinessPercent = Math.max(0, Math.min(100, rawPercent));
  const predictedGrade = gradeFromPercent(readinessPercent);
  const { next, target } = nextGradeThreshold(predictedGrade);
  const pointsToNextGrade = next ? Math.max(1, target - readinessPercent) : 0;
  const topGapSkillId =
    plan.mistakeClinicNodes[0]?.skillId ??
    lowestSkillId ??
    plan.nextRecommendedNode?.skillId ??
    null;

  let summary: BilingualText;
  if (predictedGrade === 'A') {
    summary = {
      bm: 'Laluan cemerlang! Teruskan latih tubi UASA untuk kekalkan Gred A.',
      en: 'Outstanding track! Keep doing UASA drills to lock in Grade A.',
    };
  } else if (!hasUasaAttempt && readinessPercent >= 70) {
    summary = {
      bm: 'Hampir Gred A! Cuba 1 kertas Exam UASA untuk buka ramalan Gred A.',
      en: 'Almost Grade A! Attempt 1 UASA Exam paper to unlock your Grade A prediction.',
    };
  } else if (next) {
    summary = {
      bm: `Perlukan +${pointsToNextGrade}% lagi untuk naik ke Gred ${next}. Selesaikan kelas tuisyen seterusnya.`,
      en: `Need +${pointsToNextGrade}% more to reach Grade ${next}. Complete your next tuition class.`,
    };
  } else {
    summary = {
      bm: 'Teruskan langkah kecil setiap hari menuju Gred A.',
      en: 'Keep taking small daily steps toward Grade A.',
    };
  }

  return {
    assessed: true,
    predictedGrade,
    readinessPercent,
    nextGrade: next,
    pointsToNextGrade,
    topGapSkillId,
    hasUasaAttempt,
    summary,
  };
}
