import { ExternalLink, X } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ALL_MEDIA_CREDITS } from '../../data/mediaAssets';
import { prefetchRoute } from '../../utils/routePrefetch';

export function Footer() {
  const { t } = useApp();
  const [creditsOpen, setCreditsOpen] = useState(false);

  return (
    <>
      <footer className="mt-16 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 pt-6 pb-24 text-sm text-[var(--text-secondary)] sm:flex-row sm:items-center sm:justify-between sm:px-6 md:pb-6">
          <p className="min-w-0">
            <span className="font-semibold text-[var(--text-primary)]">{t.brand.name}</span>
            {' · '}
            {t.brand.disclaimer}
          </p>
          <div className="flex shrink-0 flex-wrap items-center gap-2 self-start sm:self-auto">
            <a
              href="#/guide"
              onPointerEnter={() => prefetchRoute('#/guide')}
              onFocus={() => prefetchRoute('#/guide')}
              className="inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--brand-primary)] transition-colors"
            >
              {t.nav.guide}
            </a>
            <a
              href="#/about"
              className="inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--brand-primary)] transition-colors"
            >
              {t.nav.about}
            </a>
            <button
              type="button"
              onClick={() => setCreditsOpen(true)}
              className="inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--brand-primary)] transition-colors"
            >
              {t.media.creditsTrigger} ({ALL_MEDIA_CREDITS.length})
            </button>
          </div>
        </div>
      </footer>

      {creditsOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="media-credits-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setCreditsOpen(false)}
        >
          <div
            className="max-h-[85vh] w-full max-w-3xl overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] px-5 py-4">
              <div>
                <h2
                  id="media-credits-title"
                  className="font-display text-lg font-bold text-[var(--text-primary)]"
                >
                  {t.media.creditsTitle}
                </h2>
                <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
                  {t.media.creditsSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCreditsOpen(false)}
                aria-label={t.controls.close}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-1.5 text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="overflow-y-auto px-5 py-4">
              <div className="divide-y divide-[var(--border-subtle)]">
                {ALL_MEDIA_CREDITS.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col gap-1.5 py-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-[var(--brand-soft)] px-2 py-0.5 text-xs font-semibold text-[var(--brand-strong)]">
                          {item.kind === 'image' ? t.media.imageKind : t.media.videoKind}
                        </span>
                        <span className="font-semibold text-sm text-[var(--text-primary)] break-words">
                          {item.title}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">
                        {t.media.authorLabel}: {item.author} · {t.media.licenseLabel}: {item.license} ·{' '}
                        {t.media.localFileLabel}: <code className="text-[var(--text-primary)]">{item.localPath}</code>
                      </p>
                    </div>
                    <a
                      href={item.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[var(--brand-strong)] hover:underline"
                    >
                      {t.media.sourceLabel}
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
