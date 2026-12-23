import '@testing-library/jest-dom/vitest';
import { createElement } from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { NoteInfographic } from '../src/components/NoteInfographic';
import { ALL_CHAPTERS } from '../src/data/curriculum';
import { loadAllNoteVisuals } from '../src/data/noteVisuals';
import type { NoteInfographicEntry } from '../src/types/math';

const SAMPLE_ENTRIES: NoteInfographicEntry[] = [
  {
    noteId: 'sample-1',
    title: { bm: 'Nilai Tempat 45', en: 'Place Value 45' },
    memoryCue: { bm: 'Puluh di kiri, sa di kanan.', en: 'Tens left, ones right.' },
    spec: {
      kind: 'place-value-blocks',
      numberLabel: '45',
      columns: [
        { place: { bm: 'Puluh', en: 'Tens' }, digit: '4', value: '40', highlight: true },
        { place: { bm: 'Sa', en: 'Ones' }, digit: '5', value: '5' },
      ],
      expandedText: '40 + 5 = 45',
      showBlocks: { tens: 4, ones: 5 },
    },
  },
  {
    noteId: 'sample-2',
    title: { bm: 'Lompatan Garis Nombor', en: 'Number Line Jumps' },
    memoryCue: { bm: 'Ke kanan maksudnya tambah.', en: 'Right means add.' },
    spec: {
      kind: 'number-line-jump',
      min: 0,
      max: 10,
      step: 2,
      highlights: [{ value: 2, label: 'Mula' }, { value: 6, label: 'Akhir', tone: 'amber' }],
      jumps: [{ from: 2, to: 6, label: '+4' }],
      caption: { bm: '2 + 4 = 6', en: '2 + 4 = 6' },
    },
  },
  {
    noteId: 'sample-3',
    title: { bm: 'Pecahan ke Peratus', en: 'Fraction to Percent' },
    memoryCue: { bm: 'Separuh ialah 50%.', en: 'Half is 50%.' },
    spec: {
      kind: 'fraction-model',
      mode: 'equiv-bridge',
      parts: [{ label: 'Setengah', numerator: 1, denominator: 2 }],
      bridge: { fraction: '1/2', decimal: '0.5', percent: '50%' },
    },
  },
  {
    noteId: 'sample-4',
    title: { bm: 'Langkah KUDABATAK', en: 'Order of Operations' },
    memoryCue: { bm: 'Darab dulu sebelum tambah.', en: 'Multiply before add.' },
    spec: {
      kind: 'operation-steps',
      steps: [
        { badge: '1', title: { bm: 'Darab', en: 'Multiply' }, math: '2 × 3 = 6' },
        { badge: '2', title: { bm: 'Tambah', en: 'Add' }, math: '4 + 6 = 10' },
      ],
      caution: { bm: 'Jangan tambah dahulu!', en: 'Do not add first!' },
    },
  },
  {
    noteId: 'sample-5',
    title: { bm: 'Kumpulan Sama Banyak', en: 'Equal Groups' },
    memoryCue: { bm: '3 kumpulan × 4 biji = 12.', en: '3 groups × 4 items = 12.' },
    spec: {
      kind: 'array-groups',
      groups: 3,
      perGroup: 4,
      remainder: 1,
      itemShape: 'dot',
      expression: '13 ÷ 4 = 3 baki 1',
    },
  },
  {
    noteId: 'sample-6',
    title: { bm: 'Wang Ringgit Malaysia', en: 'Malaysian Ringgit' },
    memoryCue: { bm: 'RM1 = 100 sen.', en: 'RM1 = 100 sen.' },
    spec: {
      kind: 'money-visual',
      mode: 'notes-coins',
      notes: [10, 5, 1],
      coins: [50, 20],
      totalLabel: 'RM16.70',
    },
  },
  {
    noteId: 'sample-7',
    title: { bm: 'Masa Suku Jam', en: 'Quarter Hour' },
    memoryCue: { bm: 'Jarum minit di 3 = 15 minit.', en: 'Minute hand at 3 = 15 min.' },
    spec: {
      kind: 'clock-timeline',
      mode: 'clock',
      hour: 3,
      minute: 15,
      shadeSector: 'quarter',
      clockLabel: { bm: 'Pukul 3:15', en: 'Quarter past 3' },
    },
  },
  {
    noteId: 'sample-8',
    title: { bm: 'Tangga Unit Panjang', en: 'Length Unit Staircase' },
    memoryCue: { bm: 'Turun darab, naik bahagi.', en: 'Down multiply, up divide.' },
    spec: {
      kind: 'unit-staircase',
      steps: [{ unit: 'km' }, { unit: 'm' }, { unit: 'cm' }],
      downFactors: ['×1000', '×100'],
      upFactors: ['÷1000', '÷100'],
    },
  },
  {
    noteId: 'sample-9',
    title: { bm: 'Perimeter Segi Empat', en: 'Rectangle Perimeter' },
    memoryCue: { bm: 'Tambah semua sisi luar.', en: 'Add all outer sides.' },
    spec: {
      kind: 'geometry-diagram',
      shape: 'rect',
      labels: { top: '6 cm', right: '4 cm', center: 'P = 20 cm' },
      highlight: 'perimeter',
    },
  },
  {
    noteId: 'sample-10',
    title: { bm: 'Nisbah Bahagian', en: 'Ratio Tape' },
    memoryCue: { bm: 'Tulis ikut susunan soalan.', en: 'Write in question order.' },
    spec: {
      kind: 'coordinate-ratio',
      mode: 'ratio-tape',
      ratioLeft: { label: { bm: 'Epal', en: 'Apples' }, count: 2 },
      ratioRight: { label: { bm: 'Oren', en: 'Oranges' }, count: 3 },
      ratioSummary: '2 : 3',
    },
  },
  {
    noteId: 'sample-11',
    title: { bm: 'Carta Palang', en: 'Bar Chart' },
    memoryCue: { bm: 'Palang tertinggi paling ramai.', en: 'Tallest bar means most.' },
    spec: {
      kind: 'data-chart',
      mode: 'bar',
      items: [
        { label: 'Merah', value: 6, highlight: true },
        { label: 'Biru', value: 4 },
      ],
    },
  },
  {
    noteId: 'sample-12',
    title: { bm: 'Keperluan vs Kehendak', en: 'Needs vs Wants' },
    memoryCue: { bm: 'Utamakan keperluan dahulu.', en: 'Prioritise needs first.' },
    spec: {
      kind: 'comparison-cards',
      columns: [
        {
          heading: { bm: 'Keperluan', en: 'Needs' },
          points: [{ bm: 'Makanan', en: 'Food' }],
          example: 'RM5',
          tone: 'brand',
        },
        {
          heading: { bm: 'Kehendak', en: 'Wants' },
          points: [{ bm: 'Mainan', en: 'Toys' }],
          example: 'RM25',
          tone: 'amber',
        },
      ],
    },
  },
];

afterEach(() => {
  cleanup();
});

describe('NoteInfographic renders all 12 template kinds cleanly', () => {
  it('renders every spec kind in both BM and EN with accessible SVG and memory cue', () => {
    for (const entry of SAMPLE_ENTRIES) {
      for (const lang of ['bm', 'en'] as const) {
        const { unmount } = render(createElement(NoteInfographic, { entry, lang }));
        const figure = screen.getByTestId('note-infographic');
        expect(figure).toBeInTheDocument();
        const svg = figure.querySelector('svg[role="img"]');
        expect(svg, `${entry.spec.kind} (${lang}) must render svg[role="img"]`).not.toBeNull();
        expect(svg?.getAttribute('aria-label')).toContain(entry.title[lang]);
        expect(screen.getByText(lang === 'bm' ? /Infografik Visual/ : /Visual Infographic/)).toBeInTheDocument();
        expect(screen.getByText(lang === 'bm' ? /Tip Ingat Mudah:/ : /Easy Memory Tip:/)).toBeInTheDocument();
        unmount();
      }
    }
  });
});

describe('NoteInfographic full 145-note catalog integrity', () => {
  const BANNED_EN_WORDS = /\b(CPA|scaffold\w*|blueprint\w*|mock\w*)\b/i;
  const BANNED_BM_WORDS = /\b(CPA|scaffold\w*|blueprint\w*|mock\w*|denominator)\b/i;

  it('covers all 48 chapters and 145 note IDs with valid bilingual copy and spec kinds', async () => {
    const visuals = await loadAllNoteVisuals();
    const allNoteIds = ALL_CHAPTERS.flatMap((ch) => ch.notes.map((n) => n.id));
    expect(ALL_CHAPTERS.length).toBe(48);
    expect(allNoteIds.length).toBe(145);

    for (const id of allNoteIds) {
      const entry = visuals[id];
      expect(entry, `Missing infographic for note ${id}`).toBeDefined();
      expect(entry!.noteId).toBe(id);
      expect(entry!.title.bm.trim().length).toBeGreaterThan(0);
      expect(entry!.title.en.trim().length).toBeGreaterThan(0);
      expect(entry!.memoryCue.bm.trim().length).toBeGreaterThan(0);
      expect(entry!.memoryCue.en.trim().length).toBeGreaterThan(0);
      expect(entry!.title.bm).not.toMatch(BANNED_BM_WORDS);
      expect(entry!.title.en).not.toMatch(BANNED_EN_WORDS);
      expect(entry!.memoryCue.bm).not.toMatch(BANNED_BM_WORDS);
      expect(entry!.memoryCue.en).not.toMatch(BANNED_EN_WORDS);
    }
  });
});
