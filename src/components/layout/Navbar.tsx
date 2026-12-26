import { Coins, Compass, Menu, Moon, Sun, X } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { prefetchRoute } from '../../utils/routePrefetch';

export interface NavbarProps {
  currentHash: string;
}

function KiraCerdasLogo() {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect
        x="2"
        y="2"
        width="28"
        height="28"
        rx="8"
        fill="var(--brand-primary)"
      />
      <path
        d="M9 11.5H15M12 8.5V14.5"
        stroke="var(--bg-surface)"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M18 11.5H23"
        stroke="var(--accent-amber-soft)"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M9.5 18.5L14.5 23.5M14.5 18.5L9.5 23.5"
        stroke="var(--bg-surface)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M18 20H23M18 23H23"
        stroke="var(--bg-surface)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Navbar({ currentHash }: NavbarProps) {
  const { lang, theme, selectedYear, yearChosen, progress, t, setLang, toggleTheme } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const tuitionTokens = progress.tuition?.tokens ?? 0;

  const navItems = [
    {
      href: '#/',
      label: t.nav.tuition,
      match: (h: string) =>
        h === '#/' ||
        h === '#' ||
        h === '' ||
        h.startsWith('#/tuition') ||
        h.startsWith('#/tuisyen'),
    },
    {
      href: '#/curriculum',
      label: t.nav.topicsAndLabs,
      match: (h: string) =>
        h.startsWith('#/curriculum') ||
        h.startsWith('#/chapter') ||
        h.startsWith('#/labs') ||
        h.startsWith('#/vault'),
    },
    {
      href: '#/quest',
      label: t.nav.arcade,
      match: (h: string) =>
        h.startsWith('#/quest') ||
        h.startsWith('#/hadiah') ||
        h.startsWith('#/permainan'),
    },
    {
      href: '#/uasa',
      label: t.nav.uasaExam,
      match: (h: string) => h.startsWith('#/uasa'),
    },
    {
      href: '#/mastery',
      label: t.nav.report,
      match: (h: string) => h.startsWith('#/mastery'),
    },
  ];

  const drawerExtraItems = [
    { href: '#/labs', label: t.nav.labs, match: (h: string) => h.startsWith('#/labs') },
    { href: '#/vault', label: t.nav.vault, match: (h: string) => h.startsWith('#/vault') },
    {
      href: '#/guide',
      label: t.nav.guide,
      match: (h: string) => h.startsWith('#/guide') || h.startsWith('#/panduan'),
    },
  ];

  const closeDrawer = () => setDrawerOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-[var(--brand-primary)] focus:px-3 focus:py-1.5 focus:text-sm focus:font-semibold focus:text-[var(--bg-canvas)]"
      >
        {t.nav.skipToContent}
      </a>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6">
        {/* Brand */}
        <a
          href="#/"
          onClick={closeDrawer}
          className="flex shrink-0 items-center gap-2 text-[var(--text-primary)] no-underline whitespace-nowrap"
        >
          <KiraCerdasLogo />
          <span className="font-display text-base font-bold tracking-tight xl:text-lg">
            KiraCerdas<span className="hidden 2xl:inline"> KSSR</span>
          </span>
        </a>

        {/* Desktop Nav */}
        <nav aria-label="Primary" className="hidden min-w-0 items-center gap-0.5 lg:flex">
          {navItems.map((item) => {
            const active = item.match(currentHash);
            return (
              <a
                key={item.href}
                href={item.href}
                onPointerEnter={() => prefetchRoute(item.href)}
                onFocus={() => prefetchRoute(item.href)}
                aria-current={active ? 'page' : undefined}
                className={`rounded-lg px-2 py-1.5 text-[12px] lg:px-2 xl:px-2.5 xl:text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[var(--brand-soft)] text-[var(--brand-strong)] font-semibold'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Controls */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {/* Tuition Token Pill */}
          {tuitionTokens > 0 && (
            <a
              href="#/quest/arcade"
              onPointerEnter={() => prefetchRoute('#/quest/arcade')}
              onFocus={() => prefetchRoute('#/quest/arcade')}
              title={lang === 'bm' ? 'Token Arkade Tuisyen' : 'Tuition Arcade Tokens'}
              aria-label={
                lang === 'bm'
                  ? `${tuitionTokens} Token Arkade`
                  : `${tuitionTokens} Arcade Tokens`
              }
              className="hidden sm:inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] px-2 text-xs font-extrabold text-[var(--accent-amber)] hover:bg-[var(--bg-canvas)] transition-colors tabular-nums whitespace-nowrap"
            >
              <Coins aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
              <span>{tuitionTokens}</span>
            </a>
          )}

          {/* Compact Guide Link */}
          <a
            href="#/guide"
            onPointerEnter={() => prefetchRoute('#/guide')}
            onFocus={() => prefetchRoute('#/guide')}
            title={t.nav.guide}
            aria-label={t.nav.guide}
            className="hidden lg:inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:border-[var(--brand-primary)] transition-colors"
          >
            <Compass aria-hidden="true" className="h-4 w-4" />
          </a>

          {/* Active Year Badge Link */}
          {yearChosen && (
            <a
              href="#/mastery"
              onPointerEnter={() => prefetchRoute('#/mastery')}
              onFocus={() => prefetchRoute('#/mastery')}
              title={`${t.controls.yearPrefix} ${selectedYear}`}
              aria-label={`${lang === 'bm' ? `T${selectedYear}` : `Y${selectedYear}`} · ${t.controls.yearPrefix} ${selectedYear} (${t.nav.mastery})`}
              className="hidden sm:inline-flex min-h-[36px] items-center justify-center rounded-lg border border-[var(--brand-primary)] bg-[var(--brand-soft)] px-2 text-xs font-extrabold text-[var(--brand-strong)] hover:bg-[var(--bg-canvas)] transition-colors tabular-nums whitespace-nowrap"
            >
              {lang === 'bm' ? `T${selectedYear}` : `Y${selectedYear}`}
            </a>
          )}

          {/* BM | EN Segmented Toggle */}
          <div
            role="group"
            aria-label={t.controls.language}
            className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-0.5"
          >
            <button
              type="button"
              onClick={() => setLang('bm')}
              aria-pressed={lang === 'bm'}
              className={`rounded-md px-2.5 py-1 text-xs font-bold transition-colors ${
                lang === 'bm'
                  ? 'bg-[var(--brand-primary)] text-[var(--bg-surface)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {t.controls.switchToBm}
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              aria-pressed={lang === 'en'}
              className={`rounded-md px-2.5 py-1 text-xs font-bold transition-colors ${
                lang === 'en'
                  ? 'bg-[var(--brand-primary)] text-[var(--bg-surface)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {t.controls.switchToEn}
            </button>
          </div>

          {/* Light | Dark Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={t.controls.toggleTheme}
            title={theme === 'light' ? t.controls.themeDark : t.controls.themeLight}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:border-[var(--brand-primary)] transition-colors"
          >
            {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>

          {/* Mobile / Tablet Drawer Trigger */}
          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            aria-expanded={drawerOpen}
            aria-label={drawerOpen ? t.nav.menuClose : t.nav.menuOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] lg:hidden"
          >
            {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Drawer */}
      {drawerOpen && (
        <nav
          aria-label="Mobile"
          className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 lg:hidden"
        >
          <div className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active = item.match(currentHash);
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={closeDrawer}
                  onPointerEnter={() => prefetchRoute(item.href)}
                  onFocus={() => prefetchRoute(item.href)}
                  aria-current={active ? 'page' : undefined}
                  className={`rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[var(--brand-soft)] text-[var(--brand-strong)] font-semibold'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <div className="my-1 border-t border-[var(--border-subtle)]" />
            {drawerExtraItems.map((item) => {
              const active = item.match(currentHash);
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={closeDrawer}
                  onPointerEnter={() => prefetchRoute(item.href)}
                  onFocus={() => prefetchRoute(item.href)}
                  aria-current={active ? 'page' : undefined}
                  className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
