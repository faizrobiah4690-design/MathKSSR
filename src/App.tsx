import { Loader2, RotateCcw } from 'lucide-react';
import { Component, type ErrorInfo, lazy, type ReactNode, Suspense, useEffect, useState } from 'react';
import { Footer } from './components/layout/Footer';
import { MobileBottomNav } from './components/layout/MobileBottomNav';
import { Navbar } from './components/layout/Navbar';
import { AppProvider, useApp } from './context/AppContext';
import { HomePage } from './pages/HomePage';
import {
  loadAboutPage,
  loadChapterPage,
  loadCurriculumPage,
  loadGuidePage,
  loadLabsPage,
  loadMasteryPage,
  loadQuestPage,
  loadTuitionClassPage,
  loadUasaPage,
  loadVaultPage,
  scheduleIdlePrefetch,
} from './utils/routePrefetch';

const AboutPage = lazy(loadAboutPage);
const ChapterPage = lazy(loadChapterPage);
const CurriculumPage = lazy(loadCurriculumPage);
const GuidePage = lazy(loadGuidePage);
const LabsPage = lazy(loadLabsPage);
const MasteryPage = lazy(loadMasteryPage);
const QuestPage = lazy(loadQuestPage);
const TuitionClassPage = lazy(loadTuitionClassPage);
const UasaPage = lazy(loadUasaPage);
const VaultPage = lazy(loadVaultPage);

function getNormalizedHash(): string {
  if (typeof window === 'undefined') return '#/';
  const raw = window.location.hash || '#/';
  return raw.startsWith('#') ? raw : `#${raw}`;
}

interface ChunkErrorBoundaryState {
  hasError: boolean;
}

class ChunkErrorBoundary extends Component<
  { children: ReactNode; lang: 'bm' | 'en' },
  ChunkErrorBoundaryState
> {
  state: ChunkErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ChunkErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Error UI handled in render.
  }

  render() {
    if (this.state.hasError) {
      const isBm = this.props.lang === 'bm';
      return (
        <div
          role="alert"
          className="mx-auto flex min-h-[50vh] max-w-lg flex-col items-center justify-center gap-4 px-4 py-12 text-center"
        >
          <h2 className="font-display text-xl font-extrabold text-[var(--text-primary)]">
            {isBm ? 'Gagal memuatkan halaman' : 'Failed to load page'}
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            {isBm
              ? 'Sambungan mungkin terputus atau versi baharu tersedia. Sila muat semula halaman.'
              : 'The connection may have dropped or a new version is available. Please reload.'}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 py-2.5 text-sm font-bold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors"
          >
            <RotateCcw aria-hidden="true" className="h-4 w-4" />
            <span>{isBm ? 'Muat semula / Reload' : 'Reload / Muat semula'}</span>
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function RouteLoadingFallback({ lang }: { lang: 'bm' | 'en' }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[50vh] flex-col items-center justify-center gap-3 px-4 py-12 text-center"
    >
      <Loader2
        aria-hidden="true"
        className="h-8 w-8 animate-spin text-[var(--brand-primary)]"
      />
      <span className="text-sm font-bold text-[var(--text-secondary)]">
        {lang === 'bm' ? 'Memuatkan halaman…' : 'Loading page…'}
      </span>
    </div>
  );
}

function AppShell() {
  const { lang, t } = useApp();
  const [hash, setHash] = useState<string>(getNormalizedHash);

  useEffect(() => {
    const onHashChange = () => {
      setHash(getNormalizedHash());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    scheduleIdlePrefetch();
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === 'bm' ? 'ms' : 'en';
    document.title = `${t.brand.name} — ${t.brand.tagline}`;
  }, [lang, t]);

  const routePath = hash.replace(/^#/, '') || '/';

  const renderPage = () => {
    if (routePath === '/' || routePath === '') {
      return <HomePage />;
    }
    if (routePath.startsWith('/curriculum')) {
      return <CurriculumPage />;
    }
    if (routePath === '/about' || routePath.startsWith('/about/')) {
      return <AboutPage />;
    }
    if (
      routePath === '/guide' ||
      routePath.startsWith('/guide/') ||
      routePath === '/panduan' ||
      routePath.startsWith('/panduan/')
    ) {
      return <GuidePage />;
    }
    if (routePath === '/tuition' || routePath === '/tuisyen') {
      return <TuitionClassPage />;
    }
    if (routePath.startsWith('/tuition/') || routePath.startsWith('/tuisyen/')) {
      const prefix = routePath.startsWith('/tuition/') ? '/tuition/' : '/tuisyen/';
      const skillId = routePath.slice(prefix.length).split('/')[0];
      return <TuitionClassPage skillId={skillId} />;
    }
    if (routePath === '/diagnostik') {
      return <QuestPage />;
    }
    if (routePath === '/misi-harian') {
      return <QuestPage missionMode />;
    }
    if (routePath === '/hadiah' || routePath.startsWith('/hadiah/')) {
      return <QuestPage initialTab="arcade" arcadeGameId="initial-k-genting" />;
    }
    if (routePath === '/hadiah-kafe' || routePath.startsWith('/hadiah-kafe/')) {
      return <QuestPage initialTab="arcade" arcadeGameId="kafe-kucing-kira" />;
    }
    if (routePath.startsWith('/permainan/')) {
      const gameId = routePath.slice('/permainan/'.length).split('/')[0];
      return <QuestPage blueprintGameId={gameId} />;
    }
    if (routePath === '/quest' || routePath.startsWith('/quest/')) {
      const rest = routePath.startsWith('/quest/')
        ? routePath.slice('/quest/'.length).split('/').filter(Boolean)
        : [];
      if (rest.length === 0) {
        return <QuestPage />;
      }
      if (rest[0] === 'mission') {
        return <QuestPage missionMode />;
      }
      if (rest[0] === 'mastery-games') {
        return rest[1]
          ? <QuestPage blueprintGameId={rest[1]} />
          : <QuestPage initialTab="mastery-games" />;
      }
      if (rest[0] === 'play' && rest[1]) {
        return <QuestPage blueprintGameId={rest[1]} />;
      }
      if (rest[0] === 'arcade') {
        return <QuestPage initialTab="arcade" arcadeGameId={rest[1]} />;
      }
      return <QuestPage stageId={rest[0]} />;
    }
    if (routePath.startsWith('/chapter/')) {
      const chapterId = routePath.slice('/chapter/'.length).split('/')[0];
      return <ChapterPage chapterId={chapterId} />;
    }
    if (routePath === '/labs' || routePath.startsWith('/labs/')) {
      const labId = routePath.startsWith('/labs/')
        ? routePath.slice('/labs/'.length).split('/')[0]
        : undefined;
      return <LabsPage initialLabId={labId} />;
    }
    if (routePath.startsWith('/uasa')) {
      return <UasaPage />;
    }
    if (routePath.startsWith('/vault')) {
      return <VaultPage />;
    }
    if (routePath.startsWith('/mastery')) {
      return <MasteryPage />;
    }
    return <HomePage />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Navbar currentHash={hash} />
      <main id="main-content" className="flex-1 min-w-0">
        <ChunkErrorBoundary key={routePath} lang={lang}>
          <Suspense fallback={<RouteLoadingFallback lang={lang} />}>
            {renderPage()}
          </Suspense>
        </ChunkErrorBoundary>
      </main>
      <Footer />
      <MobileBottomNav currentHash={hash} />
    </div>
  );
}

export function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}

export default App;
