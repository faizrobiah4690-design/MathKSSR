import { BookOpen, Compass, FlaskConical, Gamepad2, Home } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { prefetchRoute } from '../../utils/routePrefetch';

export interface MobileBottomNavProps {
  currentHash: string;
}

const ACTIVE_GAME_HASH_RE =
  /^#\/(quest\/(w\d+-s\d+|play\/|mission|arcade\/.+)|permainan\/|hadiah)/;

export function isMobileBottomNavHidden(currentHash: string): boolean {
  return ACTIVE_GAME_HASH_RE.test(currentHash);
}

export function MobileBottomNav({ currentHash }: MobileBottomNavProps) {
  const { lang } = useApp();
  const isBm = lang === 'bm';

  if (isMobileBottomNavHidden(currentHash)) {
    return null;
  }

  const items = [
    {
      href: '#/',
      label: isBm ? 'Utama' : 'Home',
      icon: Home,
      match: (h: string) => h === '#/' || h === '#' || h === '',
    },
    {
      href: '#/curriculum',
      label: isBm ? 'Belajar' : 'Learn',
      icon: BookOpen,
      match: (h: string) => h.startsWith('#/curriculum') || h.startsWith('#/chapter'),
    },
    {
      href: '#/quest',
      label: 'Game',
      icon: Gamepad2,
      match: (h: string) => h.startsWith('#/quest'),
    },
    {
      href: '#/labs',
      label: isBm ? 'Makmal' : 'Labs',
      icon: FlaskConical,
      match: (h: string) => h.startsWith('#/labs'),
    },
    {
      href: '#/guide',
      label: isBm ? 'Panduan' : 'Guide',
      icon: Compass,
      match: (h: string) => h.startsWith('#/guide') || h.startsWith('#/panduan'),
    },
  ];

  return (
    <nav
      aria-label="Mobile Quick Navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)] md:hidden print:hidden"
    >
      <div className="grid grid-cols-[repeat(5,minmax(0,1fr))]">
        {items.map((item) => {
          const active = item.match(currentHash);
          const Icon = item.icon;
          return (
            <a
              key={item.href}
              href={item.href}
              onPointerEnter={() => prefetchRoute(item.href)}
              onFocus={() => prefetchRoute(item.href)}
              aria-current={active ? 'page' : undefined}
              className={`flex min-h-[52px] min-w-0 flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[11px] font-bold leading-tight transition-colors ${
                active
                  ? 'bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon aria-hidden="true" className="h-5 w-5 shrink-0" />
              <span className="truncate max-w-full">{item.label}</span>
            </a>
          );
        })}
      </div>
    </nav>
  );
}
