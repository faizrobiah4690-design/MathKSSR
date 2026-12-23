import type { NoteInfographicEntry, YearLevel, YearNoteVisualMap } from '../../types/math';

const yearLoaders: Record<YearLevel, () => Promise<YearNoteVisualMap>> = {
  1: async () => (await import('./year1Visuals')).YEAR1_NOTE_VISUALS,
  2: async () => (await import('./year2Visuals')).YEAR2_NOTE_VISUALS,
  3: async () => (await import('./year3Visuals')).YEAR3_NOTE_VISUALS,
  4: async () => (await import('./year4Visuals')).YEAR4_NOTE_VISUALS,
  5: async () => (await import('./year5Visuals')).YEAR5_NOTE_VISUALS,
  6: async () => (await import('./year6Visuals')).YEAR6_NOTE_VISUALS,
};

const yearCache = new Map<YearLevel, YearNoteVisualMap>();
const inFlight = new Map<YearLevel, Promise<YearNoteVisualMap>>();

function parseYearFromChapterId(chapterId: string): YearLevel | null {
  const m = /^y([1-6])-c[1-8]$/.exec(chapterId);
  if (!m) return null;
  return Number(m[1]) as YearLevel;
}

export async function loadYearNoteVisuals(year: YearLevel): Promise<YearNoteVisualMap> {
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

export function getCachedYearNoteVisuals(chapterOrYear: string | YearLevel): YearNoteVisualMap | undefined {
  const year =
    typeof chapterOrYear === 'number'
      ? chapterOrYear
      : parseYearFromChapterId(chapterOrYear);
  if (!year) return undefined;
  return yearCache.get(year);
}

export async function loadChapterNoteVisuals(
  chapterId: string
): Promise<Record<string, NoteInfographicEntry>> {
  const year = parseYearFromChapterId(chapterId);
  if (!year) return {};
  const map = await loadYearNoteVisuals(year);
  const prefix = `${chapterId}-`;
  const result: Record<string, NoteInfographicEntry> = {};
  for (const [k, v] of Object.entries(map)) {
    if (k.startsWith(prefix)) {
      result[k] = v;
    }
  }
  return result;
}

export async function loadAllNoteVisuals(): Promise<YearNoteVisualMap> {
  const years: YearLevel[] = [1, 2, 3, 4, 5, 6];
  const maps = await Promise.all(years.map((y) => loadYearNoteVisuals(y)));
  return Object.assign({}, ...maps) as YearNoteVisualMap;
}
