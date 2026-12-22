import { useEffect, useState } from 'react';
import { Footer } from './components/layout/Footer';
import { Navbar } from './components/layout/Navbar';
import { AppProvider, useApp } from './context/AppContext';
import { AboutPage } from './pages/AboutPage';
import { ChapterPage } from './pages/ChapterPage';
import { CurriculumPage } from './pages/CurriculumPage';
import { HomePage } from './pages/HomePage';
import { LabsPage } from './pages/LabsPage';
import { MasteryPage } from './pages/MasteryPage';
import { QuestPage } from './pages/QuestPage';
import { UasaPage } from './pages/UasaPage';
import { VaultPage } from './pages/VaultPage';

function getNormalizedHash(): string {
  if (typeof window === 'undefined') return '#/';
  const raw = window.location.hash || '#/';
  return raw.startsWith('#') ? raw : `#${raw}`;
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
        {renderPage()}
      </main>
      <Footer />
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
