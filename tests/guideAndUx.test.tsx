import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import fs from 'node:fs';
import path from 'node:path';
import { createElement } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import {
  isMobileBottomNavHidden,
  MobileBottomNav,
} from '../src/components/layout/MobileBottomNav';
import { AppProvider, useApp } from '../src/context/AppContext';
import { GuidePage } from '../src/pages/GuidePage';
import { HomePage } from '../src/pages/HomePage';

function LangToggleButton() {
  const { lang, setLang } = useApp();
  return createElement(
    'button',
    {
      type: 'button',
      'data-testid': 'test-lang-toggle',
      onClick: () => setLang(lang === 'bm' ? 'en' : 'bm'),
    },
    lang
  );
}

const wrapApp = (child: ReturnType<typeof createElement>, withLangToggle = false) =>
  createElement(
    AppProvider,
    null,
    withLangToggle ? createElement(LangToggleButton) : null,
    child
  );

function collectSourceFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectSourceFiles(full));
    } else if (/\.(ts|tsx|css|js|jsx)$/.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

describe('HomePage Guide to Start section', () => {
  it('renders 3 steps in BM and EN, toggles role="group" aria-pressed, keeps only 6 Year tabs, and links to #/guide', () => {
    render(wrapApp(createElement(HomePage), true));

    // Only the 6 Year tabs should have role="tab"
    const tabs = screen.getAllByRole('tab');
    expect(tabs).toHaveLength(6);

    // BM default view: Student
    const guideSection = screen.getByRole('region', {
      name: /Panduan Mula Dalam 3 Langkah/i,
    });
    expect(within(guideSection).getAllByRole('article')).toHaveLength(3);
    expect(
      within(guideSection).getByText(/Pilih Tahun atau Semak Tahap \(5 Min\)/i)
    ).toBeInTheDocument();

    // Role toggle group uses aria-pressed, never role="tab"
    const roleGroup = within(guideSection).getByRole('group', {
      name: /Pilih panduan mengikut peranan/i,
    });
    expect(within(roleGroup).queryAllByRole('tab')).toHaveLength(0);
    const studentBtn = within(roleGroup).getByRole('button', { name: /Untuk Pelajar/i });
    const parentBtn = within(roleGroup).getByRole('button', {
      name: /Untuk Ibu Bapa & Guru/i,
    });
    expect(studentBtn).toHaveAttribute('aria-pressed', 'true');
    expect(parentBtn).toHaveAttribute('aria-pressed', 'false');

    // Toggle to Parent/Teacher view
    fireEvent.click(parentBtn);
    expect(studentBtn).toHaveAttribute('aria-pressed', 'false');
    expect(parentBtn).toHaveAttribute('aria-pressed', 'true');
    expect(within(guideSection).getAllByRole('article')).toHaveLength(3);
    expect(
      within(guideSection).getByText(/Semak Peta Kemahiran/i)
    ).toBeInTheDocument();

    // Link to #/guide exists
    const guideLink = within(guideSection).getByRole('link', {
      name: /Buka Panduan Lengkap/i,
    });
    expect(guideLink).toHaveAttribute('href', '#/guide');

    // Switch language to EN
    fireEvent.click(screen.getByTestId('test-lang-toggle'));
    const guideSectionEn = screen.getByRole('region', {
      name: /Guide to Start in 3 Steps/i,
    });
    expect(within(guideSectionEn).getAllByRole('article')).toHaveLength(3);
    expect(
      within(guideSectionEn).getByText(/Check Skill Map/i)
    ).toBeInTheDocument();
    const enGuideLink = within(guideSectionEn).getByRole('link', {
      name: /Open Full Guide/i,
    });
    expect(enGuideLink).toHaveAttribute('href', '#/guide');
    expect(screen.getAllByRole('tab')).toHaveLength(6);

    // Switch back to Student in EN
    fireEvent.click(
      within(guideSectionEn).getByRole('button', { name: /For Students/i })
    );
    expect(
      within(guideSectionEn).getByText(/Pick Your Year or Check Level \(5 Min\)/i)
    ).toBeInTheDocument();
  });
});

describe('GuidePage', () => {
  it('renders 4 child-situation paths with valid deep links, 15-min routine, and Parent/Teacher guide in BM & EN', () => {
    render(wrapApp(createElement(GuidePage), true));

    // BM assertions
    expect(
      screen.getByRole('heading', { name: /1\. Pilih Laluan Mengikut Situasi Anak/i })
    ).toBeInTheDocument();
    const bmHrefs = screen
      .getAllByRole('link')
      .map((a) => a.getAttribute('href'));
    expect(bmHrefs).toContain('#/quest/w0-s1');
    expect(bmHrefs).toContain('#/curriculum');
    expect(bmHrefs).toContain('#/labs');
    expect(bmHrefs).toContain('#/uasa');

    expect(
      screen.getByRole('heading', { name: /2\. Rutin Harian 15 Minit Tanpa Tekanan/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/5 Minit Pertama/i)).toBeInTheDocument();
    expect(screen.getByText(/5 Minit Kedua/i)).toBeInTheDocument();
    expect(screen.getByText(/5 Minit Akhir/i)).toBeInTheDocument();

    expect(
      screen.getByRole('heading', { name: /3\. Panduan Pantas Ibu Bapa & Guru/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/Tahap TP1-TP6 & Peta Kemahiran/i)).toBeInTheDocument();
    expect(screen.getByText(/Profil Berbilang Anak/i)).toBeInTheDocument();
    expect(screen.getByText(/Sandaran & Pulih/i)).toBeInTheDocument();

    // Switch to EN
    fireEvent.click(screen.getByTestId('test-lang-toggle'));
    expect(
      screen.getByRole('heading', {
        name: /1\. Choose a Path for Your Child's Situation/i,
      })
    ).toBeInTheDocument();
    const enHrefs = screen
      .getAllByRole('link')
      .map((a) => a.getAttribute('href'));
    expect(enHrefs).toContain('#/quest/w0-s1');
    expect(enHrefs).toContain('#/curriculum');
    expect(enHrefs).toContain('#/labs');
    expect(enHrefs).toContain('#/uasa');

    expect(
      screen.getByRole('heading', {
        name: /2\. Stress-Free 15-Minute Daily Routine/i,
      })
    ).toBeInTheDocument();
    expect(screen.getByText(/First 5 Minutes/i)).toBeInTheDocument();
    expect(screen.getByText(/Next 5 Minutes/i)).toBeInTheDocument();
    expect(screen.getByText(/Final 5 Minutes/i)).toBeInTheDocument();

    expect(
      screen.getByRole('heading', {
        name: /3\. Quick Guide for Parents & Teachers/i,
      })
    ).toBeInTheDocument();
    expect(screen.getByText(/TP1-TP6 & Skill Map/i)).toBeInTheDocument();
    expect(screen.getByText(/Multi-Child Profiles/i)).toBeInTheDocument();
    expect(screen.getByText(/JSON Backup & Restore/i)).toBeInTheDocument();
  });
});

describe('MobileBottomNav', () => {
  it.each([
    { hash: '#/', activeHref: '#/' },
    { hash: '#/curriculum', activeHref: '#/curriculum' },
    { hash: '#/uasa', activeHref: '#/uasa' },
  ])('renders 5 >=44px links on $hash with aria-current="page" on $activeHref', ({ hash, activeHref }) => {
    render(wrapApp(createElement(MobileBottomNav, { currentHash: hash })));
    const nav = screen.getByRole('navigation', { name: 'Mobile Quick Navigation' });
    const links = within(nav).getAllByRole('link');
    expect(links).toHaveLength(5);

    for (const link of links) {
      const minHMatch = link.className.match(/min-h-\[(\d+)px\]/);
      expect(minHMatch).not.toBeNull();
      expect(Number(minHMatch![1])).toBeGreaterThanOrEqual(44);

      if (link.getAttribute('href') === activeHref) {
        expect(link).toHaveAttribute('aria-current', 'page');
      } else {
        expect(link).not.toHaveAttribute('aria-current');
      }
    }
  });

  it.each(['#/quest/w0-s1', '#/quest/arcade/congkak', '#/hadiah', '#/tuition/add_regrouping'])(
    'auto-hides on active gameplay route %s',
    (hash) => {
      expect(isMobileBottomNavHidden(hash)).toBe(true);
      const { container } = render(
        wrapApp(createElement(MobileBottomNav, { currentHash: hash }))
      );
      expect(container.querySelector('nav')).toBeNull();
    }
  );
});

describe('Static Hallmark regression guards', () => {
  it('has zero focus:outline-none and zero transition-all occurrences under src/', () => {
    const srcDir = path.resolve(process.cwd(), 'src');
    const files = collectSourceFiles(srcDir);
    expect(files.length).toBeGreaterThan(20);

    const focusOutlineHits: string[] = [];
    const transitionAllHits: string[] = [];

    for (const file of files) {
      const text = fs.readFileSync(file, 'utf8');
      const rel = path.relative(process.cwd(), file);
      if (text.includes('focus:outline-none')) {
        focusOutlineHits.push(rel);
      }
      if (text.includes('transition-all')) {
        transitionAllHits.push(rel);
      }
    }

    expect(focusOutlineHits).toEqual([]);
    expect(transitionAllHits).toEqual([]);
  });
});
