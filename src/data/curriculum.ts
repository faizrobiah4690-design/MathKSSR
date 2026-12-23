import type { ChapterData, YearLevel } from '../types/math';
import { YEAR1_CHAPTERS } from './year1';
import { YEAR2_CHAPTERS } from './year2';
import { YEAR3_CHAPTERS } from './year3';
import { YEAR4_CHAPTERS } from './year4';
import { YEAR5_CHAPTERS } from './year5';
import { YEAR6_CHAPTERS } from './year6';

export {
  KSSR_AREAS,
  KSSR_STRANDS,
  type KssrAreaMeta,
  type KssrStrandMeta,
} from './curriculumMeta';

export const CHAPTERS_BY_YEAR: Record<YearLevel, ChapterData[]> = {
  1: YEAR1_CHAPTERS,
  2: YEAR2_CHAPTERS,
  3: YEAR3_CHAPTERS,
  4: YEAR4_CHAPTERS,
  5: YEAR5_CHAPTERS,
  6: YEAR6_CHAPTERS,
};

export const ALL_CHAPTERS: ChapterData[] = [
  ...YEAR1_CHAPTERS,
  ...YEAR2_CHAPTERS,
  ...YEAR3_CHAPTERS,
  ...YEAR4_CHAPTERS,
  ...YEAR5_CHAPTERS,
  ...YEAR6_CHAPTERS,
];

const CHAPTER_MAP = new Map<string, ChapterData>(ALL_CHAPTERS.map((ch) => [ch.id, ch]));

export function getChapterById(id: string): ChapterData | undefined {
  return CHAPTER_MAP.get(id);
}
