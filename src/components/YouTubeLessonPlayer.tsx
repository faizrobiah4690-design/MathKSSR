import { ExternalLink, Play, VideoOff, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { UI_STRINGS } from '../i18n/ui';
import type { CuratedYouTubeVideo, Lang } from '../types/math';

export interface YouTubeLessonPlayerProps {
  video: CuratedYouTubeVideo;
  lang: Lang;
  variant?: 'featured' | 'compact';
  heading?: string;
  onClose?: () => void;
}

function getCaptionLabel(video: CuratedYouTubeVideo): string {
  const hasBmCaption = video.captionLanguages.some((code) => /^(ms|bm)/i.test(code));
  if (video.hasManualCaptions) {
    return hasBmCaption ? 'CC Manual · BM' : 'CC Manual';
  }
  if (video.captionLanguages.length > 0) {
    return 'CC Auto';
  }
  return video.language === 'bm' ? 'BM' : 'EN';
}

export function YouTubeLessonPlayer({
  video,
  lang,
  variant = 'featured',
  heading,
  onClose,
}: YouTubeLessonPlayerProps) {
  const labels = UI_STRINGS[lang].videoLessons;
  const fallbackThumb = `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`;
  const [imgSrc, setImgSrc] = useState(video.thumbnailUrl);
  const [triedFallback, setTriedFallback] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    setImgSrc(video.thumbnailUrl);
    setTriedFallback(false);
    setImgFailed(false);
    setIsPlaying(false);
  }, [video.id, video.thumbnailUrl]);

  useEffect(() => {
    if (isPlaying || imgFailed) return;
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth === 0) {
      if (!triedFallback && imgSrc !== fallbackThumb) {
        setTriedFallback(true);
        setImgSrc(fallbackThumb);
      } else {
        setImgFailed(true);
      }
    }
  }, [fallbackThumb, imgFailed, imgSrc, isPlaying, triedFallback]);

  const handleImgError = () => {
    if (!triedFallback && imgSrc !== fallbackThumb) {
      setTriedFallback(true);
      setImgSrc(fallbackThumb);
    } else {
      setImgFailed(true);
    }
  };

  const handleClose = () => {
    setIsPlaying(false);
    onClose?.();
  };

  const ytLang = lang === 'bm' ? 'ms' : 'en';
  const embedSrc = `https://www.youtube-nocookie.com/embed/${video.id}?rel=0&modestbranding=1&autoplay=1&cc_load_policy=1&cc_lang_pref=${ytLang}&hl=${ytLang}`;
  const watchHref = `https://www.youtube.com/watch?v=${video.id}`;
  const captionLabel = getCaptionLabel(video);
  const isCompact = variant === 'compact';

  const metaParts = [video.channel];
  if (video.duration) metaParts.push(video.duration);
  if (video.isHd) metaParts.push('HD');
  metaParts.push(video.language === 'bm' ? 'Bahasa Melayu' : captionLabel);

  return (
    <div className="min-w-0 space-y-3">
      <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-[var(--bg-subtle)]">
        {isPlaying ? (
          <iframe
            src={embedSrc}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="h-full w-full border-0"
          />
        ) : (
          <>
            {imgFailed ? (
              <div
                role="img"
                aria-label={video.title}
                className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center text-[var(--text-secondary)]"
              >
                <VideoOff aria-hidden="true" className="h-7 w-7 opacity-70" />
                <span className="max-w-xs text-xs font-medium">{labels.offlineFallback}</span>
              </div>
            ) : (
              <img
                ref={imgRef}
                src={imgSrc}
                alt={video.title}
                loading="lazy"
                decoding="async"
                onError={handleImgError}
                className="h-full w-full object-cover"
              />
            )}
            <button
              type="button"
              onClick={() => setIsPlaying(true)}
              aria-label={`${labels.playVideoPrefix} ${video.title}`}
              className="absolute inset-0 flex h-full w-full cursor-pointer items-center justify-center bg-black/15 transition-opacity hover:bg-black/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[var(--brand-primary)] motion-reduce:transition-none"
            >
              <span className="flex min-h-[48px] min-w-[48px] items-center justify-center rounded-full bg-[var(--brand-primary)] px-4 text-[var(--bg-surface)] shadow-md ring-2 ring-[var(--bg-surface)]/80 transition-transform hover:scale-105 motion-reduce:transition-none">
                <Play aria-hidden="true" className="h-5 w-5 translate-x-[1px] fill-current" />
              </span>
            </button>
          </>
        )}
      </div>

      <div className="space-y-1.5">
        {heading && (
          <h3
            className={
              isCompact
                ? 'font-display text-sm font-bold text-[var(--text-primary)]'
                : 'font-display text-lg font-bold text-[var(--text-primary)]'
            }
          >
            {heading}
          </h3>
        )}
        <p
          className={
            isCompact
              ? 'text-sm font-semibold leading-snug text-[var(--text-primary)]'
              : 'text-base font-semibold leading-snug text-[var(--text-primary)]'
          }
        >
          {video.title}
        </p>
        <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
          {video.learningFocus[lang]}
        </p>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 pt-0.5">
          <p className="text-xs font-medium text-[var(--text-secondary)] tabular-nums">
            {metaParts.join(' · ')}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {isPlaying && (
              <button
                type="button"
                onClick={handleClose}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--brand-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]"
              >
                <X aria-hidden="true" className="h-3.5 w-3.5" />
                <span>{labels.closePlayer}</span>
              </button>
            )}
            <a
              href={watchHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-2 text-xs font-bold text-[var(--brand-strong)] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)]"
            >
              <span>{labels.watchOnYouTube}</span>
              <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
