import { Menu, Moon, Sun, X } from 'lucide-react';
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
  const { lang, theme, selectedYear, yearChosen, t, setLang, toggleTheme } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navItems = [
    { href: '#/curriculum', label: t.nav.curriculum, match: (h: string) => h.startsWith('#/curriculum') || h.startsWith('#/chapter') },
    { href: '#/quest', label: t.nav.quest, match: (h: string) => h.startsWith('#/quest') },
    { href: '#/labs', label: t.nav.labs, match: (h: string) => h.startsWith('#/labs') },
    { href: '#/uasa', label: t.nav.uasa, match: (h: string) => h.startsWith('#/uasa') },
    { href: '#/vault', label: t.nav.vault, match: (h: string) => h.startsWith('#/vault') },
    { href: '#/mastery', label: t.nav.mastery, match: (h: string) => h.startsWith('#/mastery') },
    { href: '#/guide', label: t.nav.guide, match: (h: string) => h.startsWith('#/guide') || h.startsWith('#/panduan') },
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
          </div>
        </nav>
      )}
    </header>
  );
}
