import '@testing-library/jest-dom/vitest';
import { createElement } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { YouTubeLessonPlayer } from '../src/components/YouTubeLessonPlayer';
import { ALL_CHAPTERS } from '../src/data/curriculum';
import { loadAllVideoBundles } from '../src/data/videos';
import type { CuratedYouTubeVideo } from '../src/types/math';

const SAMPLE_VIDEO: CuratedYouTubeVideo = {
  id: 'dQw4w9WgXcQ',
  title: 'Nombor Bulat Hingga 100',
  channel: 'Cikgu Matematik MY',
  duration: '6:15',
  durationSeconds: 375,
  language: 'bm',
  hasManualCaptions: true,
  captionLanguages: ['ms', 'en'],
  isHd: true,
  thumbnailUrl: 'https://i.ytimg.com/vi/dQw4w9WgXcQ/maxresdefault.jpg',
  style: 'visual-walkthrough',
  learningFocus: {
    bm: 'Memahami nilai tempat sa dan puluh dengan contoh visual.',
    en: 'Understanding ones and tens place value with visual examples.',
  },
};

afterEach(() => {
  cleanup();
});

describe('YouTubeLessonPlayer facade and interactions', () => {
  it('renders facade thumbnail with zero eager iframe and safe external link', () => {
    const { container } = render(
      createElement(YouTubeLessonPlayer, {
        video: SAMPLE_VIDEO,
        lang: 'bm',
        variant: 'featured',
        heading: 'Video Ringkasan Bab',
      })
    );

    expect(container.querySelector('iframe')).toBeNull();
    const img = screen.getByRole('img', { name: SAMPLE_VIDEO.title });
    expect(img).toHaveAttribute('src', SAMPLE_VIDEO.thumbnailUrl);
    expect(img).toHaveAttribute('loading', 'lazy');
    expect(img).toHaveAttribute('decoding', 'async');

    const link = screen.getByRole('link', { name: /Tonton di YouTube/i });
    expect(link).toHaveAttribute('href', `https://www.youtube.com/watch?v=${SAMPLE_VIDEO.id}`);
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(link.closest('button')).toBeNull();
  });

  it('mounts youtube-nocookie iframe with cc_load_policy=1 on Play and unmounts on Close', () => {
    const { container } = render(
      createElement(YouTubeLessonPlayer, {
        video: SAMPLE_VIDEO,
        lang: 'en',
      })
    );

    expect(container.querySelector('iframe')).toBeNull();
    const playBtn = screen.getByRole('button', { name: `Play video: ${SAMPLE_VIDEO.title}` });
    fireEvent.click(playBtn);

    const iframe = container.querySelector('iframe');
    expect(iframe).not.toBeNull();
    const src = iframe!.getAttribute('src') ?? '';
    expect(src).toContain(`https://www.youtube-nocookie.com/embed/${SAMPLE_VIDEO.id}`);
    expect(src).toContain('cc_load_policy=1');
    expect(src).toContain('autoplay=1');
    expect(src).toContain('hl=en');

    const closeBtn = screen.getByRole('button', { name: /Close Player/i });
    fireEvent.click(closeBtn);
    expect(container.querySelector('iframe')).toBeNull();
    expect(
      screen.getByRole('button', { name: `Play video: ${SAMPLE_VIDEO.title}` })
    ).toBeInTheDocument();
  });

  it('falls back thumbnail once to hqdefault.jpg and then renders offline fallback', () => {
    render(
      createElement(YouTubeLessonPlayer, {
        video: SAMPLE_VIDEO,
        lang: 'bm',
        variant: 'compact',
      })
    );
    const img = screen.getByRole('img', { name: SAMPLE_VIDEO.title });
    fireEvent.error(img);
    expect(img).toHaveAttribute('src', `https://i.ytimg.com/vi/${SAMPLE_VIDEO.id}/hqdefault.jpg`);

    fireEvent.error(img);
    expect(screen.getByText(/tidak tersedia di luar talian/i)).toBeInTheDocument();
  });
});

describe('Curated YouTube video catalog integrity', () => {
  const BANNED_EN_WORDS = /\b(CPA|scaffold\w*|blueprint\w*|mock\w*)\b/i;
  const BANNED_BM_WORDS = /\b(CPA|scaffold\w*|blueprint\w*|mock\w*|denominator)\b/i;

  function assertValidVideo(video: CuratedYouTubeVideo, context: string) {
    expect(video.id, `${context}: invalid YouTube ID`).toMatch(/^[A-Za-z0-9_-]{11}$/);
    expect(video.title.trim().length, `${context}: empty title`).toBeGreaterThan(0);
    expect(video.channel.trim().length, `${context}: empty channel`).toBeGreaterThan(0);
    expect(video.isHd, `${context}: must be HD`).toBe(true);
    expect(video.durationSeconds, `${context}: durationSeconds out of range`).toBeGreaterThanOrEqual(90);
    expect(video.durationSeconds, `${context}: durationSeconds out of range`).toBeLessThanOrEqual(1200);
    expect(
      video.thumbnailUrl.startsWith(`https://i.ytimg.com/vi/${video.id}/`),
      `${context}: invalid thumbnail URL ${video.thumbnailUrl}`
    ).toBe(true);

    if (video.language === 'en') {
      expect(
        video.captionLanguages.some((c) => /^en/i.test(c)),
        `${context}: EN video must list English captions`
      ).toBe(true);
    }

    expect(video.learningFocus.bm.trim().length, `${context}: empty learningFocus.bm`).toBeGreaterThan(0);
    expect(video.learningFocus.en.trim().length, `${context}: empty learningFocus.en`).toBeGreaterThan(0);
    expect(video.learningFocus.bm, `${context}: banned word in bm`).not.toMatch(BANNED_BM_WORDS);
    expect(video.learningFocus.en, `${context}: banned word in en`).not.toMatch(BANNED_EN_WORDS);
    expect(video.title, `${context}: banned word in title`).not.toMatch(BANNED_EN_WORDS);
  }

  it('covers all 48 chapters and 145 subtopic notes with valid unique HD videos', async () => {
    const bundles = await loadAllVideoBundles();
    const totalNotes = ALL_CHAPTERS.reduce((sum, ch) => sum + ch.notes.length, 0);
    expect(ALL_CHAPTERS.length).toBe(48);
    expect(totalNotes).toBe(145);

    const idsByYear = new Map<number, Set<string>>();

    for (const ch of ALL_CHAPTERS) {
      const bundle = bundles[ch.id];
      expect(bundle, `Missing video bundle for chapter ${ch.id}`).toBeDefined();
      expect(bundle!.chapterId).toBe(ch.id);

      let yearIds = idsByYear.get(ch.year);
      if (!yearIds) {
        yearIds = new Set<string>();
        idsByYear.set(ch.year, yearIds);
      }

      const chapterIds = new Set<string>();

      assertValidVideo(bundle!.overview, `${ch.id}.overview`);
      expect(chapterIds.has(bundle!.overview.id), `${ch.id}: duplicate overview ID`).toBe(false);
      expect(yearIds.has(bundle!.overview.id), `y${ch.year}: duplicate video ID ${bundle!.overview.id}`).toBe(false);
      chapterIds.add(bundle!.overview.id);
      yearIds.add(bundle!.overview.id);

      for (const note of ch.notes) {
        const sub = bundle!.subtopics[note.id];
        expect(sub, `Missing subtopic video for ${ch.id}.${note.id}`).toBeDefined();
        assertValidVideo(sub!, `${ch.id}.subtopics.${note.id}`);
        expect(chapterIds.has(sub!.id), `${ch.id}: duplicate video ID ${sub!.id}`).toBe(false);
        expect(yearIds.has(sub!.id), `y${ch.year}: duplicate video ID ${sub!.id}`).toBe(false);
        chapterIds.add(sub!.id);
        yearIds.add(sub!.id);
      }
    }
  });
});
