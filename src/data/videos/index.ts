import type { ChapterVideoBundle, YearLevel } from '../../types/math';

const yearLoaders: Record<YearLevel, () => Promise<Record<string, ChapterVideoBundle>>> = {
  1: async () => (await import('./year1Videos')).YEAR1_VIDEOS,
  2: async () => (await import('./year2Videos')).YEAR2_VIDEOS,
  3: async () => (await import('./year3Videos')).YEAR3_VIDEOS,
  4: async () => (await import('./year4Videos')).YEAR4_VIDEOS,
  5: async () => (await import('./year5Videos')).YEAR5_VIDEOS,
  6: async () => (await import('./year6Videos')).YEAR6_VIDEOS,
};

const yearCache = new Map<YearLevel, Record<string, ChapterVideoBundle>>();
const inFlight = new Map<YearLevel, Promise<Record<string, ChapterVideoBundle>>>();

function parseYearFromChapterId(chapterId: string): YearLevel | null {
  const m = /^y([1-6])-c[1-8]$/.exec(chapterId);
  if (!m) return null;
  return Number(m[1]) as YearLevel;
}

export async function loadYearVideos(year: YearLevel): Promise<Record<string, ChapterVideoBundle>> {
  const cached = yearCache.get(year);
  if (cached) return cached;

  const existing = inFlight.get(year);
  if (existing) return existing;

  const promise = yearLoaders[year]()
    .then((data) => {
      yearCache.set(year, data);
      inFlight.delete(year);
      return data;
    })
    .catch((err) => {
      inFlight.delete(year);
      throw err;
    });

  inFlight.set(year, promise);
  return promise;
}

export function getCachedChapterVideos(chapterId: string): ChapterVideoBundle | undefined {
  const year = parseYearFromChapterId(chapterId);
  if (!year) return undefined;
  return yearCache.get(year)?.[chapterId];
}

export async function loadChapterVideos(chapterId: string): Promise<ChapterVideoBundle | undefined> {
  const year = parseYearFromChapterId(chapterId);
  if (!year) return undefined;
  const map = await loadYearVideos(year);
  return map[chapterId];
}

export async function loadAllVideoBundles(): Promise<Record<string, ChapterVideoBundle>> {
  const years: YearLevel[] = [1, 2, 3, 4, 5, 6];
  const maps = await Promise.all(years.map((y) => loadYearVideos(y)));
  return Object.assign({}, ...maps) as Record<string, ChapterVideoBundle>;
}
