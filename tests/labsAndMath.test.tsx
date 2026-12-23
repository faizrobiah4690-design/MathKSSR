import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { ChapterVisualGuide } from '../src/components/ChapterVisualGuide';
import { LazimTable, MathExpr } from '../src/components/MathExpr';
import { ClockDurationLab } from '../src/components/labs/ClockDurationLab';
import { CoordinatesRatioLab } from '../src/components/labs/CoordinatesRatioLab';
import { DataProbabilityLab } from '../src/components/labs/DataProbabilityLab';
import { FractionLab } from '../src/components/labs/FractionLab';
import { GeometryLab } from '../src/components/labs/GeometryLab';
import { MeasurementLab } from '../src/components/labs/MeasurementLab';
import { PlaceValueLab } from '../src/components/labs/PlaceValueLab';
import { RinggitLab } from '../src/components/labs/RinggitLab';
import { AppProvider } from '../src/context/AppContext';
import { loadYearChapters } from '../src/data/curriculumMeta';
import { ChapterPage } from '../src/pages/ChapterPage';
import { LabsPage } from '../src/pages/LabsPage';
import type { StrandId } from '../src/types/math';

beforeAll(async () => {
  await loadYearChapters(6);
});

afterEach(() => {
  cleanup();
});

describe('MathExpr & LazimTable rendering', () => {
  it('renders frac(3,4), mixed(2,1,5), and ^2 cleanly without raw token leaks', () => {
    const { container } = render(
      <div>
        <MathExpr expr="Hasil ialah frac(3,4) dan mixed(2,1,5) serta luas 5^2 cm^2." />
      </div>
    );

    const text = container.textContent ?? '';
    expect(text).not.toContain('frac(');
    expect(text).not.toContain('mixed(');
    expect(text).toContain('3');
    expect(text).toContain('4');
    expect(text).toContain('2');
    expect(text).toContain('1');
    expect(text).toContain('5');

    const stackedFracs = container.querySelectorAll('[aria-label*="per"]');
    expect(stackedFracs.length).toBe(2);
    expect(stackedFracs[0]).toHaveAttribute('aria-label', '3 per 4');
    expect(stackedFracs[1]).toHaveAttribute('aria-label', '1 per 5');

    const sups = container.querySelectorAll('sup');
    expect(sups.length).toBe(2);
    expect(sups[0].textContent).toBe('2');
  });

  it('renders LazimTable for addition and division cleanly', () => {
    const { container } = render(
      <div>
        <LazimTable
          layout={{
            operator: '+',
            top: '345',
            bottom: '128',
            result: '473',
            carry: ' 1 ',
          }}
          caption="Tambah bentuk lazim"
        />
        <LazimTable
          layout={{
            operator: '÷',
            top: '84',
            bottom: '4',
            result: '21',
          }}
          caption="Bahagi bentuk lazim"
        />
      </div>
    );

    expect(screen.getByText('Tambah bentuk lazim')).toBeInTheDocument();
    expect(screen.getByText('Bahagi bentuk lazim')).toBeInTheDocument();
    expect(container.querySelectorAll('table').length).toBe(1);
    expect(container.textContent).toContain('21');
  });
});

describe('Interactive Math Labs (BM & EN smoke + interactions)', () => {
  const labs = [
    { name: 'PlaceValueLab', Component: PlaceValueLab },
    { name: 'FractionLab', Component: FractionLab },
    { name: 'RinggitLab', Component: RinggitLab },
    { name: 'ClockDurationLab', Component: ClockDurationLab },
    { name: 'MeasurementLab', Component: MeasurementLab },
    { name: 'GeometryLab', Component: GeometryLab },
    { name: 'CoordinatesRatioLab', Component: CoordinatesRatioLab },
    { name: 'DataProbabilityLab', Component: DataProbabilityLab },
  ];

  for (const { name, Component } of labs) {
    for (const lang of ['bm', 'en'] as const) {
      it(`renders and interacts cleanly with ${name} in '${lang}'`, () => {
        const { container } = render(<Component lang={lang} initialPreset={4} />);
        expect(container.firstChild).not.toBeNull();
        expect(container.textContent?.trim().length).toBeGreaterThan(20);
        expect(container.textContent).not.toContain('frac(');
        expect(container.textContent).not.toContain('mixed(');

        const buttons = Array.from(container.querySelectorAll('button')).filter(
          (btn) => !btn.disabled
        );
        expect(buttons.length).toBeGreaterThan(0);

        // Click up to 6 interactive buttons (tabs, increments, challenge toggles) to verify zero crashes
        for (const btn of buttons.slice(0, 6)) {
          fireEvent.click(btn);
        }

        expect(container.textContent).not.toContain('frac(');
        expect(container.textContent).not.toContain('mixed(');
      });
    }
  }

  it('supports FractionLab Area-Grid multiplication mode interaction', () => {
    const { container } = render(<FractionLab lang="en" initialPreset={6} />);
    const multiplyBtn = screen.getByRole('button', { name: /Multiply|Area Grid/i });
    fireEvent.click(multiplyBtn);

    expect(container.textContent).toContain('Area Grid');
    expect(container.textContent).not.toContain('frac(');
    expect(container.textContent).not.toContain('mixed(');
  });

  it('produces 4 unique options in FractionLab Area-Grid multiplication challenge (no duplicate 3/10)', () => {
    const { container } = render(<FractionLab lang="en" initialPreset={6} />);
    fireEvent.click(screen.getByRole('button', { name: /Mini Challenge/i }));

    for (let step = 1; step <= 9; step += 1) {
      fireEvent.click(screen.getByRole('button', { name: /Next Puzzle/i }));
      const optionButtons = Array.from(container.querySelectorAll('button')).filter((btn) =>
        btn.querySelector('[aria-label*="per"], span') && btn.closest('.grid.grid-cols-2')
      );
      if (optionButtons.length > 0) {
        expect(optionButtons).toHaveLength(4);
        const labels = optionButtons.map((btn) => {
          const fracEl = btn.querySelector('[aria-label]');
          return fracEl?.getAttribute('aria-label') ?? btn.textContent?.trim() ?? '';
        });
        expect(new Set(labels).size).toBe(4);
      }
    }
  });

  it('handles invalid numeric input in RinggitLab cleanly without NaN', () => {
    const { container } = render(<RinggitLab lang="en" initialPreset={6} />);
    fireEvent.click(screen.getByRole('button', { name: /Discount & Profit/i }));

    const numberInputs = Array.from(container.querySelectorAll('input[type="number"]'));
    expect(numberInputs.length).toBeGreaterThanOrEqual(3);
    for (const input of numberInputs) {
      fireEvent.change(input, { target: { value: 'abc' } });
      expect(container.textContent).not.toContain('NaN');
      fireEvent.change(input, { target: { value: '' } });
      expect(container.textContent).not.toContain('NaN');
    }
  });

  it('ignores prototype keys like #/labs/toString and constructor in LabsPage', async () => {
    for (const badId of ['toString', 'constructor', 'prototype']) {
      render(
        <AppProvider>
          <LabsPage initialLabId={badId} />
        </AppProvider>
      );
      // Falls back safely to default PlaceValueLab instead of rendering blank
      expect(
        await screen.findByRole('heading', { name: /Makmal Nilai Tempat/i })
      ).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Makmal Nilai Tempat/i })).toHaveAttribute('aria-pressed', 'true');
      cleanup();
    }
  });
});

describe('ChapterVisualGuide & ChapterPage Tab 3 (Tip & KBAT)', () => {
  const STRANDS: StrandId[] = [
    'numbers',
    'fractions',
    'money',
    'time',
    'measurement',
    'geometry',
    'coordinates',
    'data',
  ];

  it('renders ChapterVisualGuide SVG cleanly for all 8 StrandIds in BM and EN', () => {
    for (const strandId of STRANDS) {
      for (const lang of ['bm', 'en'] as const) {
        const { container } = render(
          <ChapterVisualGuide strandId={strandId} year={6} lang={lang} />
        );
        const svg = container.querySelector('svg[role="img"]');
        expect(svg).not.toBeNull();
        expect(svg?.getAttribute('aria-label')?.trim().length).toBeGreaterThan(0);
        expect(container.textContent?.trim().length).toBeGreaterThan(10);
        cleanup();
      }
    }
  });

  it('renders Strand Visual Concept Map and TipVisualBadge cues inside ChapterPage Tab 3 (Tip & KBAT)', async () => {
    const { container } = render(
      <AppProvider>
        <ChapterPage chapterId="y6-c2" />
      </AppProvider>
    );
    await waitFor(() =>
      expect(screen.queryByText(/Memuatkan makmal interaktif|Loading interactive lab/i)).toBeNull()
    );

    const tipsTab = screen.getByRole('tab', { name: /Tip & KBAT/i });
    fireEvent.click(tipsTab);

    expect(container.querySelector('svg[role="img"]')).not.toBeNull();
    expect(screen.getByText(/Peta Visual/i)).toBeInTheDocument();
    expect(screen.getByText(/Cara Betul/i)).toBeInTheDocument();
    expect(screen.getByText(/Elak Silap Ini/i)).toBeInTheDocument();
  });
});
