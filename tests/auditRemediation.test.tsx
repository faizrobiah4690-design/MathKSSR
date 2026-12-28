import '@testing-library/jest-dom/vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createElement } from 'react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { BrollPlayer } from '../src/components/BrollPlayer';
import { ChapterVisualGuide } from '../src/components/ChapterVisualGuide';
import { KiraEpalGame } from '../src/components/game/arcade/KiraEpalGame';
import { PlacementModal } from '../src/components/game/PlacementModal';
import { FractionLab } from '../src/components/labs/FractionLab';
import { SpeakButton } from '../src/components/SpeakButton';
import { AppProvider } from '../src/context/AppContext';
import { ARCADE_GAMES, getArcadeGameById } from '../src/data/arcadeCatalog';
import { getChapterById } from '../src/data/curriculum';
import { loadYearChapters } from '../src/data/curriculumMeta';
import { DIAGNOSTIC_BANK, getNextDiagnosticItem } from '../src/data/diagnosticEngine';
import { FORMULAS } from '../src/data/formulas';
import { STRAND_MEDIA } from '../src/data/mediaAssets';
import { isStageUnlocked } from '../src/data/questWorlds';
import { AboutPage } from '../src/pages/AboutPage';
import { ChapterPage } from '../src/pages/ChapterPage';
import { HomePage } from '../src/pages/HomePage';
import { LabsPage } from '../src/pages/LabsPage';
import { MasteryPage } from '../src/pages/MasteryPage';
import { QuestPage } from '../src/pages/QuestPage';
import { UasaPage } from '../src/pages/UasaPage';
import { VaultPage } from '../src/pages/VaultPage';
import {
  applySkillAttempt,
  createEmptySkillRecord,
  getHonestMasteryLabel,
} from '../src/utils/masteryEngine';
import {
  createChildProfile,
  DEFAULT_QUEST_PROGRESS,
  deleteChildProfile,
  hasParentPin,
  readProgress,
  setParentPinHash,
  STORAGE_KEY,
  switchChildProfile,
  verifyParentPin,
} from '../src/utils/storage';
import { formatMathForSpeech } from '../src/utils/tts';

const wrapApp = (child: ReturnType<typeof createElement>) =>
  createElement(AppProvider, null, child);

beforeAll(async () => {
  await loadYearChapters(1);
});

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  vi.restoreAllMocks();
});

describe('P0 #1 — Honest Fresh State, Mastery Labels & Zero-Answer UASA Guard', () => {
  it('starts fresh readProgress() at 0 XP, empty records, and yearChosen: false', () => {
    const fresh = readProgress();
    expect(fresh.xp).toBe(0);
    expect(fresh.completedNotes).toEqual([]);
    expect(fresh.quizScores).toEqual({});
    expect(fresh.uasaResults).toEqual([]);
    expect(fresh.skillMastery).toEqual({});
    expect(fresh.yearChosen).toBe(false);
  });

  it('marks 1 wrong answer as red ("Perlu latih") and never headlines 100% for 1-2 attempts', () => {
    const wrongRes = applySkillAttempt(
      {},
      {
        skillId: 'counting_100',
        questionId: 'q-wrong-1',
        correct: false,
        hintLevel: 0,
        errorType: 'off_by_one',
        dateKey: '2026-12-22',
      }
    );
    expect(wrongRes.updatedRecord.status).toBe('red');
    expect(getHonestMasteryLabel(wrongRes.updatedRecord, 'bm')).toMatch(/Perlu latih/i);
    expect(getHonestMasteryLabel(wrongRes.updatedRecord, 'bm')).not.toContain('100%');

    const oneRight = {
      ...createEmptySkillRecord('counting_100'),
      attempts: 1,
      correct: 1,
    };
    const twoRight = {
      ...createEmptySkillRecord('counting_100'),
      attempts: 2,
      correct: 2,
    };
    const threeRight = {
      ...createEmptySkillRecord('counting_100'),
      attempts: 3,
      correct: 3,
    };
    expect(getHonestMasteryLabel(oneRight, 'bm')).not.toContain('100%');
    expect(getHonestMasteryLabel(oneRight, 'en')).not.toContain('100%');
    expect(getHonestMasteryLabel(twoRight, 'bm')).not.toContain('100%');
    expect(getHonestMasteryLabel(threeRight, 'bm')).toContain('100%');
  });

  it('does NOT log Grade E or XP when submitting a 0-answered UASA paper', () => {
    window.scrollTo = (() => {}) as typeof window.scrollTo;
    render(wrapApp(createElement(UasaPage)));

    fireEvent.click(screen.getAllByRole('button', { name: /Mula Pentaksiran|Start Assessment/i })[0]!);
    fireEvent.click(screen.getByRole('button', { name: /Hantar Kertas Jawapan|Submit Paper/i }));
    fireEvent.click(screen.getByRole('button', { name: /Ya, Hantar Sekarang|Yes, Submit Now/i }));

    const saved = readProgress();
    expect(saved.uasaResults).toHaveLength(0);
    expect(saved.xp).toBe(0);
    expect(screen.getByText(/Rekod tidak disimpan sebagai Gred E|not saved as Grade E/i)).toBeInTheDocument();
  });
});

describe('P0 #2 — Diagnostic Guiding Feedback & Mid-Way Close Guard', () => {
  it('stays on item with warm guiding feedback, explanation, and prerequisite CTA on wrong answer, and saves nothing when closed mid-way', () => {
    const onClose = vi.fn();
    const onStartWorld = vi.fn();
    render(wrapApp(createElement(PlacementModal, { onClose, onStartWorld })));

    // Pick Year 3 (not pre-selected)
    const startBtn = screen.getByRole('button', { name: /Mula Ujian Diagnostik 5 Minit|Start 5-Min Diagnostic/i });
    expect(startBtn).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: /Tahun\s*3|Year\s*3/i }));
    expect(startBtn).toBeEnabled();
    fireEvent.click(startBtn);

    const firstItem = getNextDiagnosticItem(3, [])!;
    expect(firstItem).not.toBeNull();
    const wrongIdx = (firstItem.correctIndex + 1) % firstItem.options.length;
    const wrongOpt = firstItem.options[wrongIdx]!.bm;

    // Select a wrong answer
    const optionButtons = screen.getAllByRole('button').filter((b) => b.textContent?.trim() === wrongOpt);
    fireEvent.click(optionButtons[0]!);

    // Must stay on the same question with warm feedback + explanation
    expect(screen.getByText(/Tak apa! Mari kita lihat cara mengiranya langkah demi langkah/i)).toBeInTheDocument();
    expect(screen.getByText(firstItem.explanation.bm)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Cuba Soalan Prasyarat Lebih Mudah|Soalan Seterusnya/i })
    ).toBeInTheDocument();

    // Closing mid-way must NOT persist diagnostic results or unlock worlds
    fireEvent.click(screen.getByRole('button', { name: /Tutup|Close/i }));
    expect(onClose).toHaveBeenCalledTimes(1);
    const saved = readProgress();
    expect(saved.diagnosticResult).toBeNull();
    expect(saved.quest.placementCompleted).toBe(false);
    expect(saved.xp).toBe(0);
  });
});

describe('P0 #3 — No Pre-Selected Year 4 & Calm/Explore Defaults', () => {
  it('has no Year 4 pre-selected in PlacementModal, LabsPage, and UasaPage for fresh users', () => {
    render(wrapApp(createElement(PlacementModal, { onClose: () => {}, onStartWorld: () => {} })));
    const y4Btn = screen.getByRole('button', { name: /Tahun\s*4|Year\s*4/i });
    expect(y4Btn).toHaveAttribute('aria-pressed', 'false');
    cleanup();

    render(wrapApp(createElement(LabsPage)));
    expect(screen.getByText(/Pilih Tahun|Choose Year/i)).toBeInTheDocument();
    const labYear4Btns = screen.queryAllByRole('button', { name: /Tahun\s*4|Year\s*4/i });
    for (const btn of labYear4Btns) {
      if (btn.hasAttribute('aria-pressed')) {
        expect(btn).toHaveAttribute('aria-pressed', 'false');
      }
    }
    cleanup();

    render(wrapApp(createElement(UasaPage)));
    const practiceBtn = screen.getByRole('button', { name: /Mod Latihan|Practice Mode/i });
    expect(practiceBtn).toHaveAttribute('aria-pressed', 'true');
    const uasaYear4 = screen.queryAllByRole('button', { name: /^Tahun 4$|^Year 4$/i });
    for (const btn of uasaYear4) {
      if (btn.hasAttribute('aria-pressed')) {
        expect(btn).toHaveAttribute('aria-pressed', 'false');
      }
    }
  });

  it('defaults FractionLab to explore with Predict-First enabled, while initialPreset=6 opens multiply', () => {
    render(createElement(FractionLab, { lang: 'bm' }));
    expect(screen.getByText(/Ramal Dahulu \(Predict First\)/i)).toBeInTheDocument();
    const autoShowToggle = screen.getByRole('button', { name: /Tunjuk terus \(Mod Guru\)/i });
    expect(autoShowToggle).toHaveAttribute('aria-pressed', 'false');
    const exploreTab = screen.getByRole('button', { name: /Bar, Pai & Setara/i });
    expect(exploreTab).toHaveAttribute('aria-pressed', 'true');
    cleanup();

    render(createElement(FractionLab, { lang: 'bm', initialPreset: 6 }));
    const multTab = screen.getByRole('button', { name: /Darab Pecahan \(Grid Luas\)/i });
    expect(multTab).toHaveAttribute('aria-pressed', 'true');
  });
});

describe('P1 #4 — Dynamic Arcade Counts, Optional Timer Badge, Progressive Unlock & PIN Gate', () => {
  it('displays dynamic 13 arcade count and 39 stars on Home & Quest, and flags kilat-sifir as isTimedOptional', () => {
    expect(ARCADE_GAMES.length).toBe(13);
    expect(getArcadeGameById('kilat-sifir')?.isTimedOptional).toBe(true);

    render(wrapApp(createElement(HomePage)));
    expect(screen.getAllByText(/13 Arkade Mini/i).length).toBeGreaterThan(0);
    cleanup();

    render(wrapApp(createElement(QuestPage, { initialTab: 'arcade' })));
    expect(screen.getByText(/0 \/ 13/i)).toBeInTheDocument();
    expect(screen.getByText(/0 \/ 39/i)).toBeInTheDocument();
  });

  it('locks stages 2+ progressively for new users and triggers Parent/Teacher PIN gate on Unlock All', () => {
    expect(isStageUnlocked('w0-s1', DEFAULT_QUEST_PROGRESS)).toBe(true);
    expect(isStageUnlocked('w0-s2', DEFAULT_QUEST_PROGRESS)).toBe(false);
    expect(isStageUnlocked('w1-s1', DEFAULT_QUEST_PROGRESS)).toBe(false);
    expect(isStageUnlocked('w4-s1', DEFAULT_QUEST_PROGRESS)).toBe(false);

    render(wrapApp(createElement(QuestPage)));
    const unlockSwitch = screen.getByRole('switch');
    expect(unlockSwitch).toHaveAttribute('aria-checked', 'false');
    fireEvent.click(unlockSwitch);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText(/14 × 6/i)).toBeInTheDocument();
    expect(screen.getAllByLabelText(/PIN 4 Digit/i).length).toBeGreaterThanOrEqual(2);
  });
});

describe('P1 #5 & #6 — CPA Visuals, Year 1 Fractions Guard & Formula Quality', () => {
  it('gives Year 1 y1-c3-q1 a pie diagram and keeps Year 1 ChapterVisualGuide free of 100%, 0.5, 1/8', () => {
    const y1c3 = getChapterById('y1-c3')!;
    const q1 = y1c3.quiz.find((q) => q.id === 'y1-c3-q1')!;
    expect(q1.visual).toEqual({ kind: 'fraction-visual', mode: 'pie', num: 1, den: 2 });

    const { container } = render(
      createElement(ChapterVisualGuide, { strandId: 'fractions', year: 1, lang: 'bm' })
    );
    const txt = container.textContent ?? '';
    expect(txt).not.toContain('100%');
    expect(txt).not.toContain('0.5');
    expect(txt).not.toContain('1/8');
  });

  it('renders VaultPage worked example before formula in DOM order', () => {
    render(wrapApp(createElement(VaultPage)));
    const articles = screen.getAllByRole('article');
    expect(articles.length).toBe(FORMULAS.length);

    const first = articles[0]!;
    const text = first.textContent ?? '';
    const examplePos = text.indexOf('Contoh Kerja Visual');
    const formulaPos = text.indexOf('Rumus');
    expect(examplePos).toBeGreaterThan(-1);
    expect(formulaPos).toBeGreaterThan(examplePos);
  });

  it('ensures all 29 FORMULAS have workedExample and accurate units/clarity', () => {
    expect(FORMULAS).toHaveLength(29);
    for (const fm of FORMULAS) {
      expect(fm.workedExample).toBeDefined();
      expect(fm.workedExample!.problem.bm.trim().length).toBeGreaterThan(0);
      expect(fm.workedExample!.problem.en.trim().length).toBeGreaterThan(0);
      expect(fm.workedExample!.steps.length).toBeGreaterThan(0);
    }

    const shortTime = FORMULAS.find((f) => f.id === 'fm-time-short-units')!;
    expect(shortTime.formula).not.toMatch(/60\s*min\s*=\s*1\s*\(/i);
    expect(shortTime.formula).toMatch(/1\s*jam\s*=\s*60\s*min/i);

    const pv = FORMULAS.find((f) => f.id === 'fm-place-value-partition')!;
    expect(pv.formula).toContain('1 000 000');
    expect(pv.explanation.bm).toMatch(/7 digit|juta/i);

    const longTime = FORMULAS.find((f) => f.id === 'fm-time-long-units')!;
    expect(longTime.formula).toMatch(/1 dekad = 10 tahun/i);
    expect(longTime.formula).toMatch(/1 abad = 100 tahun/i);

    const profitLoss = FORMULAS.find((f) => f.id === 'fm-profit-loss')!;
    expect(profitLoss.formula).not.toContain('Δ');
    expect(profitLoss.explanation.bm).not.toContain('Δ');
  });
});

describe('P1 #7 & #8 — Zero Internal Jargon / BM Leaks & Anti-Spoiler Prompts', () => {
  it('renders Home, Quest, Mastery, and Arcade free of internal jargon and BM "denominator" leak', () => {
    const jargonRe = /\b(MVP|Phaser|Super Mario|ZEP-Style|M-A|M-B|M-C|E1–E10|E1-E10)\b/;
    const pages = [
      createElement(HomePage),
      createElement(QuestPage),
      createElement(QuestPage, { initialTab: 'arcade' }),
      createElement(MasteryPage),
    ];

    for (const page of pages) {
      const { container } = render(wrapApp(page));
      const txt = container.textContent ?? '';
      expect(txt).not.toMatch(jargonRe);
      expect(txt.toLowerCase()).not.toContain('denominator');
      cleanup();
    }
  });

  it('hides live basket and tree counts in KiraEpalGame before Check Answer and omits spoilers in diag-money/diag-clock', () => {
    render(
      createElement(KiraEpalGame, {
        difficulty: 'easy',
        seed: 42,
        soundEnabled: false,
        avatarId: 'kira-bot',
        lang: 'bm',
        onScoreChange: () => {},
        onComplete: () => {},
      })
    );
    const treeApples = screen.getAllByRole('button', { name: /Petik epal/i });
    fireEvent.click(treeApples[0]!);
    const questionBadges = screen.getAllByText('?');
    expect(questionBadges.length).toBeGreaterThanOrEqual(2);

    const diagMoney = DIAGNOSTIC_BANK.find((d) => d.id === 'diag-money')!;
    expect(diagMoney.prompt.bm).not.toContain('RM35');
    expect(diagMoney.prompt.en).not.toContain('RM35');

    const diagClock = DIAGNOSTIC_BANK.find((d) => d.id === 'diag-clock')!;
    expect(diagClock.prompt.bm).not.toContain('3:15');
    expect(diagClock.prompt.en).not.toContain('3:15');
  });
});

describe('P2 #9–#13 — Speech, Multi-Child Profiles, PIN, Feedback, BrollPlayer & Recall Gate', () => {
  it('formats math for speech and calls SpeechSynthesis safely from SpeakButton', () => {
    expect(formatMathForSpeech('frac(3,4) + mixed(1,1,2) × 2', 'bm')).toContain('3 per 4');
    expect(formatMathForSpeech('frac(3,4) + mixed(1,1,2) × 2', 'en')).toContain('3 over 4');

    const speakMock = vi.fn();
    const cancelMock = vi.fn();
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        speaking: false,
        pending: false,
        paused: false,
        speak: speakMock,
        cancel: cancelMock,
        resume: vi.fn(),
        getVoices: () => [],
      },
    });
    class MockUtterance {
      text: string;
      lang = '';
      rate = 1;
      voice: unknown = null;
      onend: (() => void) | null = null;
      onerror: ((ev?: { error?: string }) => void) | null = null;
      constructor(text: string) {
        this.text = text;
      }
    }
    vi.stubGlobal('SpeechSynthesisUtterance', MockUtterance);

    render(createElement(SpeakButton, { text: 'frac(1,2) + frac(1,4)', lang: 'bm' }));
    const btn = screen.getByRole('button', { name: /Baca kuat/i });
    expect(btn).toBeEnabled();
    fireEvent.click(btn);
    expect(cancelMock).not.toHaveBeenCalled();
    expect(speakMock).toHaveBeenCalledTimes(1);

    // Simulate synthesis error -> shows inline status note
    const utt = speakMock.mock.calls[0]![0] as MockUtterance;
    act(() => {
      utt.onerror?.({ error: 'synthesis-unavailable' });
    });
    expect(screen.getByRole('status')).toHaveTextContent(/Audio suara peranti tidak tersedia/i);

    vi.unstubAllGlobals();
  });

  it('supports multi-child profile create/switch/delete and parent PIN hashing cleanly', () => {
    // Seed existing progress on default child
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ xp: 200, profileName: 'Aina', selectedYear: 3, yearChosen: true })
    );
    const created = createChildProfile('Amir');
    expect(created.progress.profileName).toBe('Amir');
    expect(created.progress.xp).toBe(0);
    expect(created.vault.profiles).toHaveLength(2);

    const defaultId = created.vault.profiles.find((p) => p.id !== created.vault.activeProfileId)!.id;
    const switchedBack = switchChildProfile(defaultId);
    expect(switchedBack.progress.xp).toBe(200);

    const deleted = deleteChildProfile(created.vault.activeProfileId);
    expect(deleted).not.toBeNull();
    expect(deleted!.vault.profiles).toHaveLength(1);

    expect(hasParentPin()).toBe(false);
    const hash = setParentPinHash('2468');
    expect(hash).not.toBeNull();
    expect(hash).not.toBe('2468');
    expect(hasParentPin()).toBe(true);
    expect(verifyParentPin('2468')).toBe(true);
    expect(verifyParentPin('1111')).toBe(false);
  });

  it('renders working Feedback form on AboutPage with mailto link and copy action', () => {
    render(wrapApp(createElement(AboutPage)));
    const textarea = screen.getByRole('textbox', { name: /Mesej Maklum Balas|Feedback Message/i });
    fireEvent.change(textarea, { target: { value: 'Soalan contoh sangat membantu!' } });

    const mailLink = screen.getByRole('link', {
      name: /Hantar E-mel \(Aplikasi Peranti\)|Send Email \(Device App\)/i,
    });
    const mailHref = mailLink.getAttribute('href') ?? '';
    expect(mailHref).toMatch(/^mailto:maklumbalas@kiracerdas\.my\?/i);
    expect(mailHref).toContain(encodeURIComponent('Soalan contoh sangat membantu!'));
    expect(mailHref).toContain('%0D%0A');
    expect(mailHref.length).toBeLessThanOrEqual(1800);

    const gmailLink = screen.getByRole('link', { name: /Buka dalam Gmail Web|Open in Gmail Web/i });
    const gmailHref = gmailLink.getAttribute('href') ?? '';
    expect(gmailHref).toMatch(/^https:\/\/mail\.google\.com\/mail\/\?view=cm&fs=1/i);
    expect(gmailHref).toContain('&su=');
    expect(gmailHref).toContain('&body=');
    expect(gmailHref).toContain(encodeURIComponent('Soalan contoh sangat membantu!'));
    expect(gmailLink).toHaveAttribute('target', '_blank');
    expect(gmailLink).toHaveAttribute('rel', 'noopener noreferrer');

    // Multi-line message preserves RFC 6068 %0D%0A in mailto: and body= in Gmail Web
    const multiLine = 'Baris pertama.\nBaris kedua.';
    fireEvent.change(textarea, { target: { value: multiLine } });
    const updatedMailHref = mailLink.getAttribute('href') ?? '';
    expect(updatedMailHref).toContain('body=Baris%20pertama.%0D%0ABaris%20kedua.');
    const updatedGmailUrl = new URL(gmailLink.getAttribute('href') ?? '');
    expect(updatedGmailUrl.searchParams.get('su')).toContain('[KiraCerdas]');
    expect(updatedGmailUrl.searchParams.get('body')).toContain('Baris pertama.\r\nBaris kedua.');

    expect(screen.getByText(/Pratonton Draf E-mel|Email Draft Preview/i)).toBeInTheDocument();

    const copyBtn = screen.getByRole('button', { name: /Salin Teks|Copy Text/i });
    expect(copyBtn).toBeEnabled();
  });

  it('renders visible image without opacity-0 and zero autoplay video in BrollPlayer', () => {
    const { container } = render(
      wrapApp(createElement(BrollPlayer, { media: STRAND_MEDIA.fractions, year: 1 }))
    );
    const img = container.querySelector('img')!;
    expect(img).not.toBeNull();
    expect(img.className).not.toContain('opacity-0');

    const video = container.querySelector('video')!;
    expect(video).not.toBeNull();
    expect(video.hasAttribute('autoplay')).toBe(false);
  });

  it('keeps ChapterPage notes incomplete after only 1 recall question and completes after all 2-3', async () => {
    const ch = getChapterById('y1-c3')!;
    render(wrapApp(createElement(ChapterPage, { chapterId: 'y1-c3' })));
    await waitFor(() =>
      expect(screen.queryByText(/Memuatkan makmal interaktif|Loading interactive lab/i)).toBeNull()
    );
    fireEvent.click(screen.getByRole('button', { name: /Semak Faham & Selesai Nota/i }));

    const totalRecall = Math.min(3, Math.max(2, ch.quiz.length));
    expect(totalRecall).toBeGreaterThanOrEqual(2);

    // Answer Q1 only
    const q0 = ch.quiz[0]!;
    fireEvent.click(screen.getByRole('button', { name: new RegExp(`^[A-D] ${q0.options[q0.correctIndex]!.bm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`) }));
    fireEvent.click(screen.getByRole('button', { name: /Sahkan Jawapan/i }));
    expect(readProgress().completedNotes).not.toContain('y1-c3');

    // Finish remaining recall questions
    for (let i = 1; i < totalRecall; i += 1) {
      fireEvent.click(screen.getByRole('button', { name: /Soalan Seterusnya/i }));
      const qi = ch.quiz[i]!;
      fireEvent.click(screen.getByRole('button', { name: new RegExp(`^[A-D] ${qi.options[qi.correctIndex]!.bm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`) }));
      fireEvent.click(screen.getByRole('button', { name: /Sahkan Jawapan/i }));
    }
    expect(readProgress().completedNotes).toContain('y1-c3');
  });
});

describe('Re-Audit 2026-12-22 — Zero Year-4 Default, Legacy Cleanup & Banner', () => {
  it('hides Year 4 chapters and highlights no year tab on HomePage before yearChosen', () => {
    render(wrapApp(createElement(HomePage)));
    expect(screen.getByText(/Belum pilih tahun/i)).toBeInTheDocument();
    expect(screen.queryByText(/Tahun 4: 0\/8/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/y4-c1/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Bab 1.*Nombor hingga 100 000/i })).not.toBeInTheDocument();
    const tabs = screen.getAllByRole('tab');
    for (const tab of tabs) {
      expect(tab).toHaveAttribute('aria-selected', 'false');
    }
    fireEvent.click(tabs[1]!); // Tahun 2
    expect(tabs[1]).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText(/Tahun 2: 0\/8/i)).toBeInTheDocument();
  });

  it('defaults MasteryPage skill map to all 23 skills and avoids Year 4 in report header before yearChosen', () => {
    render(wrapApp(createElement(MasteryPage)));
    expect(screen.getByText(/Tahun belum dipilih/i)).toBeInTheDocument();
    expect(screen.queryByText(/Ringkasan Anak · Tahun 4/i)).not.toBeInTheDocument();
    expect(screen.getByText(/Menunjukkan semua 23 kemahiran/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Latih Sekarang/i)).toHaveLength(23);
    const y4Btns = screen.queryAllByRole('button', { name: /^Tahun 4$|^Year 4$/i });
    for (const btn of y4Btns) {
      if (btn.hasAttribute('aria-pressed')) {
        expect(btn).toHaveAttribute('aria-pressed', 'false');
      }
    }
  });

  it('warms voices, handles voiceschanged, speaks ms-MY/en-MY, and surfaces onError cleanly in tts.ts', async () => {
    const listeners = new Map<string, Array<() => void>>();
    let voices: Array<{ lang: string; name: string }> = [];
    const getVoicesMock = vi.fn(() => voices);
    const speakMock = vi.fn();
    const cancelMock = vi.fn();
    const addEventListenerMock = vi.fn((event: string, cb: () => void) => {
      const list = listeners.get(event) ?? [];
      list.push(cb);
      listeners.set(event, list);
    });

    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        speaking: false,
        pending: false,
        paused: false,
        speak: speakMock,
        cancel: cancelMock,
        resume: vi.fn(),
        getVoices: getVoicesMock,
        addEventListener: addEventListenerMock,
      },
    });
    class MockUtterance {
      text: string;
      lang = '';
      rate = 1;
      voice: { lang: string; name: string } | null = null;
      onend: (() => void) | null = null;
      onerror: ((ev?: { error?: string }) => void) | null = null;
      constructor(text: string) {
        this.text = text;
      }
    }
    vi.stubGlobal('SpeechSynthesisUtterance', MockUtterance);

    vi.resetModules();
    const freshTts = await import('../src/utils/tts');

    // Warmed eagerly and subscribed to voiceschanged
    expect(getVoicesMock).toHaveBeenCalled();
    expect(addEventListenerMock).toHaveBeenCalledWith('voiceschanged', expect.any(Function));

    // Populate voices asynchronously via voiceschanged
    voices = [
      { lang: 'ms-MY', name: 'Malay MY' },
      { lang: 'en-MY', name: 'English MY' },
    ];
    for (const cb of listeners.get('voiceschanged') ?? []) {
      cb();
    }

    const onError = vi.fn();
    const onEnd = vi.fn();
    expect(freshTts.speakText('frac(1,2) + frac(1,4)', 'bm', onEnd, onError)).toBe(true);
    const bmUtt = speakMock.mock.calls[0]![0] as MockUtterance;
    expect(bmUtt.lang).toBe('ms-MY');
    expect(bmUtt.voice?.lang).toBe('ms-MY');

    expect(freshTts.speakText('frac(1,2) + frac(1,4)', 'en', onEnd, onError)).toBe(true);
    const enUtt = speakMock.mock.calls[1]![0] as MockUtterance;
    expect(enUtt.lang).toBe('en-MY');
    expect(enUtt.voice?.lang).toBe('en-MY');

    enUtt.onerror?.({ error: 'network' } as SpeechSynthesisErrorEvent);
    expect(onError).toHaveBeenCalledWith('network');
    expect(onEnd).toHaveBeenCalledTimes(1);

    vi.unstubAllGlobals();
  });

  it('migrates legacy pre-v2 ghost data (130 XP, 0/31 Grade E, 1/1 green skill) and resets cleanly from banner', () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        xp: 130,
        uasaResults: [
          {
            paperId: 'uasa-y4',
            year: 4,
            score: 0,
            totalMarks: 31,
            percentage: 0,
            grade: 'E',
            completedAt: '2026-01-01T00:00:00.000Z',
          },
        ],
        skillMastery: {
          counting_100: {
            skillId: 'counting_100',
            attempts: 1,
            correct: 1,
            freshQuestionIds: ['q1'],
            sessionDates: ['2026-01-01'],
            noFullHintCorrect: 1,
            wordProblemCorrect: 0,
            bossPassed: false,
            errorCounts: {},
            recentAccuracyHistory: [100],
            status: 'green',
            reviewStage: 0,
            nextReviewAt: null,
            lastPracticedAt: null,
          },
        },
      })
    );

    const migrated = readProgress();
    expect(migrated.dataVersion).toBe(2);
    expect(migrated.legacyNoticePending).toBe(true);
    expect(migrated.uasaResults).toHaveLength(0);
    expect(migrated.skillMastery.counting_100?.status).toBe('yellow');

    // Verify 1-click Reset banner appears and works on MasteryPage
    render(wrapApp(createElement(MasteryPage)));
    expect(screen.getByText(/Rekod daripada versi lama dikesan/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Set Semula & Mula Bersih \(0 XP\)/i }));
    const resetAfterMastery = readProgress();
    expect(resetAfterMastery.xp).toBe(0);
    expect(resetAfterMastery.legacyNoticePending).toBe(false);
    expect(resetAfterMastery.yearChosen).toBe(false);
    expect(resetAfterMastery.dataVersion).toBe(2);
  });
});
