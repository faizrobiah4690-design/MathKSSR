import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { LazimTable, MathExpr } from '../src/components/MathExpr';
import {
  ClockDurationLab,
  CoordinatesRatioLab,
  DataProbabilityLab,
  FractionLab,
  GeometryLab,
  MeasurementLab,
  PlaceValueLab,
  RinggitLab,
} from '../src/components/labs/LabRegistry';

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
});
