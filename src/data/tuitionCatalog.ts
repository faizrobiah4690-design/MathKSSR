import type { SkillId } from '../types/math';
import { TUITION_LESSONS_PART_B } from './tuitionCatalogApps';
import {
  TUITION_LESSONS_PART_A,
  type TuitionExamCheckQuestion,
  type TuitionLessonSpec,
  type TuitionWeDoStep,
  type TuitionWorkedStep,
} from './tuitionCatalogCore';

export type {
  TuitionExamCheckQuestion,
  TuitionLessonSpec,
  TuitionWeDoStep,
  TuitionWorkedStep,
};

export const TUITION_CATALOG: Record<SkillId, TuitionLessonSpec> = {
  ...TUITION_LESSONS_PART_A,
  ...TUITION_LESSONS_PART_B,
};

export const TUITION_LESSON_SKILL_IDS: SkillId[] = Object.keys(TUITION_CATALOG) as SkillId[];

export function getTuitionLesson(skillId: SkillId): TuitionLessonSpec {
  return TUITION_CATALOG[skillId];
}

export function isValidTuitionSkillId(value: string): value is SkillId {
  return value in TUITION_CATALOG;
}
