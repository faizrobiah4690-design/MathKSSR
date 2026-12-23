import { getChapterSummaryById, prefetchYearChapters } from '../data/curriculumMeta';

function shouldSkipPrefetch(): boolean {
  if (typeof navigator === 'undefined') return true;
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return Boolean(conn?.saveData);
}

function createCachedLoader<T>(factory: () => Promise<T>): () => Promise<T> {
  let promise: Promise<T> | null = null;
  return () => {
    if (!promise) {
      promise = factory().catch((err) => {
        promise = null;
        throw err;
      });
    }
    return promise;
  };
}

export const loadCurriculumPage = createCachedLoader(() =>
  import('../pages/CurriculumPage').then((m) => ({ default: m.CurriculumPage }))
);

export const loadAboutPage = createCachedLoader(() =>
  import('../pages/AboutPage').then((m) => ({ default: m.AboutPage }))
);

export const loadQuestPage = createCachedLoader(() =>
  import('../pages/QuestPage').then((m) => ({ default: m.QuestPage }))
);

export const loadChapterPage = createCachedLoader(() =>
  import('../pages/ChapterPage').then((m) => ({ default: m.ChapterPage }))
);

export const loadLabsPage = createCachedLoader(() =>
  import('../pages/LabsPage').then((m) => ({ default: m.LabsPage }))
);

export const loadUasaPage = createCachedLoader(() =>
  import('../pages/UasaPage').then((m) => ({ default: m.UasaPage }))
);

export const loadVaultPage = createCachedLoader(() =>
  import('../pages/VaultPage').then((m) => ({ default: m.VaultPage }))
);

export const loadMasteryPage = createCachedLoader(() =>
  import('../pages/MasteryPage').then((m) => ({ default: m.MasteryPage }))
);

export function prefetchRoute(hash: string): void {
  if (shouldSkipPrefetch()) return;
  const routePath = (hash.startsWith('#') ? hash.slice(1) : hash) || '/';

  if (routePath.startsWith('/curriculum')) {
    void loadCurriculumPage().catch(() => {});
    return;
  }
  if (routePath.startsWith('/chapter/')) {
    const chapterId = routePath.slice('/chapter/'.length).split('/')[0];
    void loadChapterPage().catch(() => {});
    if (chapterId) {
      const summary = getChapterSummaryById(chapterId);
      if (summary) {
        prefetchYearChapters(summary.year);
      }
    }
    return;
  }
  if (
    routePath === '/quest' ||
    routePath.startsWith('/quest/') ||
    routePath === '/diagnostik' ||
    routePath === '/misi-harian' ||
    routePath === '/hadiah' ||
    routePath.startsWith('/hadiah/') ||
    routePath === '/hadiah-kafe' ||
    routePath.startsWith('/hadiah-kafe/') ||
    routePath.startsWith('/permainan/')
  ) {
    void loadQuestPage().catch(() => {});
    return;
  }
  if (routePath === '/labs' || routePath.startsWith('/labs/')) {
    void loadLabsPage().catch(() => {});
    return;
  }
  if (routePath.startsWith('/uasa')) {
    void loadUasaPage().catch(() => {});
    return;
  }
  if (routePath.startsWith('/vault')) {
    void loadVaultPage().catch(() => {});
    return;
  }
  if (routePath.startsWith('/mastery')) {
    void loadMasteryPage().catch(() => {});
    return;
  }
  if (routePath === '/about' || routePath.startsWith('/about/')) {
    void loadAboutPage().catch(() => {});
  }
}

let idleScheduled = false;

export function scheduleIdlePrefetch(): void {
  if (idleScheduled || typeof window === 'undefined' || shouldSkipPrefetch()) return;
  idleScheduled = true;

  const runWarmup = () => {
    if (shouldSkipPrefetch()) return;
    // Warm only high-probability entry routes; never prefetch Phaser, Three, or UASA.
    void loadQuestPage().catch(() => {});
    void loadCurriculumPage().catch(() => {});
  };

  const queueIdle = () => {
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    };
    if (typeof win.requestIdleCallback === 'function') {
      win.requestIdleCallback(runWarmup, { timeout: 1800 });
    } else {
      window.setTimeout(runWarmup, 1800);
    }
  };

  if (document.readyState === 'complete') {
    queueIdle();
  } else {
    window.addEventListener('load', queueIdle, { once: true });
  }
}
