import { ExternalLink, Pause, Play, VolumeX } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { pickText } from '../i18n/ui';
import { ALL_MEDIA_CREDITS } from '../data/mediaAssets';
import type { StrandMediaBundle } from '../types/math';

export interface BrollPlayerProps {
  media: StrandMediaBundle;
  compact?: boolean;
}

export function BrollPlayer({ media, compact = false }: BrollPlayerProps) {
  const { lang, t } = useApp();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);

  useEffect(() => {
    setImgLoaded(false);
  }, [media.imagePath]);

  const imageCredit = ALL_MEDIA_CREDITS.find((c) => c.id === media.imageCreditId);
  const videoCredit = ALL_MEDIA_CREDITS.find((c) => c.id === media.videoCreditId);

  useEffect(() => {
    if (typeof window === 'undefined' || !videoRef.current) return;
    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || compact) {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  }, [compact, media.videoPath]);

  const togglePlay = async () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      try {
        await vid.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    } else {
      vid.pause();
      setIsPlaying(false);
    }
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {/* Real-world reference photograph */}
      <figure className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col">
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--bg-subtle)]">
          <img
            src={media.imagePath}
            alt={pickText(media.alt, lang)}
            loading="lazy"
            decoding="async"
            onLoad={() => setImgLoaded(true)}
            className={`h-full w-full object-cover transition-opacity duration-300 ${
              imgLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
          <span className="absolute left-3 top-3 rounded-md bg-[var(--bg-surface)]/90 px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)] backdrop-blur-sm">
            {t.media.realWorldContext}
          </span>
        </div>
        <figcaption className="flex flex-1 flex-col justify-between gap-2 p-4">
          <p className="text-sm leading-relaxed text-[var(--text-primary)]">
            {pickText(media.realWorldNote, lang)}
          </p>
          {imageCredit && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-[var(--text-secondary)]">
              <span>
                {imageCredit.author} · {imageCredit.license}
              </span>
              <a
                href={imageCredit.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[var(--brand-strong)] hover:underline"
              >
                {t.media.sourceLabel}
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          )}
        </figcaption>
      </figure>

      {/* Playable silent B-roll clip */}
      <figure className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col">
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--bg-subtle)]">
          <video
            ref={videoRef}
            src={media.videoPath}
            poster={media.posterPath}
            muted
            loop
            playsInline
            preload="metadata"
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            className="h-full w-full object-cover"
          />
          <span className="absolute left-3 top-3 rounded-md bg-[var(--bg-surface)]/90 px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)] backdrop-blur-sm">
            {lang === 'bm' ? 'Klip Konteks Pilihan' : 'Optional Context Clip'}
          </span>
          <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={togglePlay}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--bg-surface)]/95 px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] shadow-sm backdrop-blur-sm hover:bg-[var(--brand-primary)] hover:text-[var(--bg-canvas)] transition-colors"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {isPlaying ? t.media.pauseVideo : t.media.playVideo}
            </button>
            <span className="inline-flex items-center gap-1 rounded-md bg-[var(--bg-surface)]/90 px-2 py-1 text-xs font-medium text-[var(--text-secondary)] backdrop-blur-sm">
              <VolumeX className="h-3.5 w-3.5" />
              {t.media.silentLoopBadge}
            </span>
          </div>
        </div>
        <figcaption className="flex flex-1 flex-col justify-between gap-2 p-4">
          <p className="text-sm leading-relaxed text-[var(--text-primary)]">
            {pickText(media.videoCaption, lang)}
          </p>
          {videoCredit && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-[var(--text-secondary)]">
              <span>
                {videoCredit.author} · {videoCredit.license}
              </span>
              <a
                href={videoCredit.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[var(--brand-strong)] hover:underline"
              >
                {t.media.sourceLabel}
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          )}
        </figcaption>
      </figure>
    </div>
  );
}
