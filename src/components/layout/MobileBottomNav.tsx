import { Award, BarChart3, BookOpen, Gamepad2, GraduationCap } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { prefetchRoute } from '../../utils/routePrefetch';

export interface MobileBottomNavProps {
  currentHash: string;
}

const ACTIVE_GAME_HASH_RE =
  /^#\/(quest\/(w\d+-s\d+|play\/|mission|arcade\/.+)|permainan\/|hadiah|tuition\/.+|tuisyen\/.+)/;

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
      label: isBm ? 'Tuisyen' : 'Tuition',
      icon: GraduationCap,
      match: (h: string) =>
        h === '#/' || h === '#' || h === '' || h.startsWith('#/tuition') || h.startsWith('#/tuisyen'),
    },
    {
      href: '#/curriculum',
      label: isBm ? 'Topik' : 'Topics',
      icon: BookOpen,
      match: (h: string) =>
        h.startsWith('#/curriculum') ||
        h.startsWith('#/chapter') ||
        h.startsWith('#/labs') ||
        h.startsWith('#/vault'),
    },
    {
      href: '#/quest',
      label: isBm ? 'Arkade' : 'Arcade',
      icon: Gamepad2,
      match: (h: string) => h.startsWith('#/quest') || h.startsWith('#/hadiah'),
    },
    {
      href: '#/uasa',
      label: 'UASA',
      icon: Award,
      match: (h: string) => h.startsWith('#/uasa'),
    },
    {
      href: '#/mastery',
      label: isBm ? 'Laporan' : 'Report',
      icon: BarChart3,
      match: (h: string) => h.startsWith('#/mastery'),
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
