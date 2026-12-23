import { Loader2 } from 'lucide-react';
import { type ComponentType, lazy, type LazyExoticComponent, Suspense } from 'react';
import type { LabId, Lang } from '../../types/math';
import { LAB_LIST, LAB_META, type LabMeta, type LabProps } from './labMeta';

export { LAB_LIST, LAB_META, type LabMeta, type LabProps };

type LabModule = { default: ComponentType<LabProps> };

const LAB_LOADERS: Record<LabId, () => Promise<LabModule>> = {
  'place-value': () =>
    import('./PlaceValueLab').then((m) => ({ default: m.PlaceValueLab })),
  fractions: () =>
    import('./FractionLab').then((m) => ({ default: m.FractionLab })),
  ringgit: () =>
    import('./RinggitLab').then((m) => ({ default: m.RinggitLab })),
  clock: () =>
    import('./ClockDurationLab').then((m) => ({ default: m.ClockDurationLab })),
  measurement: () =>
    import('./MeasurementLab').then((m) => ({ default: m.MeasurementLab })),
  geometry: () =>
    import('./GeometryLab').then((m) => ({ default: m.GeometryLab })),
  'coordinates-ratio': () =>
    import('./CoordinatesRatioLab').then((m) => ({ default: m.CoordinatesRatioLab })),
  'data-probability': () =>
    import('./DataProbabilityLab').then((m) => ({ default: m.DataProbabilityLab })),
};

const labPromiseCache = new Map<LabId, Promise<LabModule>>();

function loadLab(labId: LabId): Promise<LabModule> {
  const cached = labPromiseCache.get(labId);
  if (cached) return cached;
  const promise = LAB_LOADERS[labId]().catch((err) => {
    labPromiseCache.delete(labId);
    throw err;
  });
  labPromiseCache.set(labId, promise);
  return promise;
}

const LAZY_LABS: Record<LabId, LazyExoticComponent<ComponentType<LabProps>>> = {
  'place-value': lazy(() => loadLab('place-value')),
  fractions: lazy(() => loadLab('fractions')),
  ringgit: lazy(() => loadLab('ringgit')),
  clock: lazy(() => loadLab('clock')),
  measurement: lazy(() => loadLab('measurement')),
  geometry: lazy(() => loadLab('geometry')),
  'coordinates-ratio': lazy(() => loadLab('coordinates-ratio')),
  'data-probability': lazy(() => loadLab('data-probability')),
};

function shouldSkipPrefetch(): boolean {
  if (typeof navigator === 'undefined') return true;
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return Boolean(conn?.saveData);
}

export function prefetchLab(labId: LabId): void {
  if (shouldSkipPrefetch()) return;
  if (!Object.prototype.hasOwnProperty.call(LAB_LOADERS, labId)) return;
  void loadLab(labId).catch(() => {});
}

export interface InteractiveLabHostProps {
  labId: LabId;
  lang: Lang;
  initialPreset?: number;
  className?: string;
}

export function InteractiveLabHost({
  labId,
  lang,
  initialPreset,
  className = '',
}: InteractiveLabHostProps) {
  const safeLabId: LabId = Object.prototype.hasOwnProperty.call(LAZY_LABS, labId)
    ? labId
    : 'place-value';
  const LazyLab = LAZY_LABS[safeLabId];

  return (
    <div className={`w-full min-w-0 ${className}`}>
      <Suspense
        fallback={
          <div
            role="status"
            aria-live="polite"
            className="flex min-h-[280px] flex-col items-center justify-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-center"
          >
            <Loader2
              aria-hidden="true"
              className="h-7 w-7 animate-spin text-[var(--brand-primary)]"
            />
            <span className="text-sm font-bold text-[var(--text-secondary)]">
              {lang === 'bm' ? 'Memuatkan makmal interaktif…' : 'Loading interactive lab…'}
            </span>
          </div>
        }
      >
        <LazyLab lang={lang} initialPreset={initialPreset} />
      </Suspense>
    </div>
  );
}

export const LabRegistry = {
  LAB_META,
  LAB_LIST,
  InteractiveLabHost,
  prefetchLab,
};
