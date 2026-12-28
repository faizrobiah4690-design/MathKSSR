import { useEffect, useId, useState } from 'react';
import { shuffleLabOptions } from '../../utils/answerShuffle';
import { CheckCircle2, HelpCircle, Sparkles, Trophy, XCircle } from 'lucide-react';
import type { Lang } from '../../types/math';

export interface GeometryLabProps {
  lang: Lang;
  initialPreset?: number;
}

type GeoTab = '2d' | '3d';
type Shape2D = 'square' | 'rectangle' | 'triangle' | 'pentagon' | 'hexagon' | 'octagon' | 'circle';
type Solid3D = 'cube' | 'cuboid' | 'prism';

function regularPolygonPoints(sides: number, cx: number, cy: number, r: number): string {
  const pts: string[] = [];
  for (let i = 0; i < sides; i++) {
    const angle = (2 * Math.PI * i) / sides - Math.PI / 2;
    pts.push(`${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`);
  }
  return pts.join(' ');
}

interface GeoChallenge {
  id: number;
  tab: GeoTab;
  promptBm: string;
  promptEn: string;
  hintBm: string;
  hintEn: string;
  options: { label: string; isCorrect: boolean }[];
}

function buildGeoChallenge(seed: number): GeoChallenge {
  const list: GeoChallenge[] = [
    {
      id: 0,
      tab: '2d',
      promptBm: 'Sebuah segi empat tepat berukuran panjang 9 cm dan lebar 4 cm. Berapakah perimeter dan luasnya?',
      promptEn: 'A rectangle has length 9 cm and width 4 cm. What are its perimeter and area?',
      hintBm: 'Perimeter = 2 × (9 + 4) cm. Luas = 9 × 4 cm².',
      hintEn: 'Perimeter = 2 × (9 + 4) cm. Area = 9 × 4 cm².',
      options: shuffleLabOptions([
        { label: '26 cm, 36 cm²', isCorrect: true },
        { label: '13 cm, 36 cm²', isCorrect: false },
        { label: '36 cm, 26 cm²', isCorrect: false },
        { label: '22 cm, 32 cm²', isCorrect: false },
      ], 'geometry', seed),
    },
    {
      id: 1,
      tab: '2d',
      promptBm: 'Berapakah nilai satu sudut pedalaman bagi sebuah heksagon sekata (6 sisi)?',
      promptEn: 'What is the size of one interior angle of a regular hexagon (6 sides)?',
      hintBm: 'Jumlah sudut pedalaman = (6 − 2) × 180° = 720°. Bahagikan dengan 6.',
      hintEn: 'Sum of interior angles = (6 − 2) × 180° = 720°. Divide by 6.',
      options: shuffleLabOptions([
        { label: '120°', isCorrect: true },
        { label: '108°', isCorrect: false },
        { label: '135°', isCorrect: false },
        { label: '90°', isCorrect: false },
      ], 'geometry', seed),
    },
    {
      id: 2,
      tab: '3d',
      promptBm: 'Sebuah kuboid berukuran 6 cm × 4 cm × 5 cm. Berapakah isi padunya?',
      promptEn: 'A cuboid measures 6 cm × 4 cm × 5 cm. What is its volume?',
      hintBm: 'Isi padu kuboid = panjang × lebar × tinggi.',
      hintEn: 'Volume of cuboid = length × width × height.',
      options: shuffleLabOptions([
        { label: '120 cm³', isCorrect: true },
        { label: '15 cm³', isCorrect: false },
        { label: '148 cm³', isCorrect: false },
        { label: '60 cm³', isCorrect: false },
      ], 'geometry', seed),
    },
    {
      id: 3,
      tab: '2d',
      promptBm: 'Sebuah bulatan mempunyai jejari 7 cm. Hitung lilitannya menggunakan π = 22/7.',
      promptEn: 'A circle has radius 7 cm. Calculate its circumference using π = 22/7.',
      hintBm: 'Lilitan = 2 × π × j = 2 × (22/7) × 7.',
      hintEn: 'Circumference = 2 × π × r = 2 × (22/7) × 7.',
      options: shuffleLabOptions([
        { label: '44 cm', isCorrect: true },
        { label: '22 cm', isCorrect: false },
        { label: '154 cm', isCorrect: false },
        { label: '14 cm', isCorrect: false },
      ], 'geometry', seed),
    },
  ];
  return list[seed % list.length];
}

export function GeometryLab({ lang, initialPreset }: GeometryLabProps) {
  const [tab, setTab] = useState<GeoTab>('2d');
  const [shape2D, setShape2D] = useState<Shape2D>('rectangle');
  const [dimA, setDimA] = useState(8); // side / length / base / radius
  const [dimB, setDimB] = useState(5); // width / height
  const [piMode, setPiMode] = useState<'22/7' | '3.142'>('22/7');

  // 3D state
  const [solid, setSolid] = useState<Solid3D>('cuboid');
  const [view3D, setView3D] = useState<'solid' | 'net'>('solid');
  const [len3D, setLen3D] = useState(6);
  const [wid3D, setWid3D] = useState(4);
  const [hei3D, setHei3D] = useState(5);

  // Challenge state
  const [challengeOpen, setChallengeOpen] = useState(false);
  const [seed, setSeed] = useState(0);
  const [challenge, setChallenge] = useState<GeoChallenge>(() => buildGeoChallenge(0));
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [showHint, setShowHint] = useState(false);
  const [score, setScore] = useState(0);

  const aId = useId();
  const bId = useId();
  const l3Id = useId();
  const w3Id = useId();
  const h3Id = useId();

  useEffect(() => {
    if (initialPreset === 1 || initialPreset === 2) {
      setTab('2d');
      setShape2D('square');
      setDimA(6);
    } else if (initialPreset === 3 || initialPreset === 4) {
      setTab('2d');
      setShape2D('rectangle');
      setDimA(9);
      setDimB(4);
    } else if (initialPreset === 5) {
      setTab('3d');
      setSolid('cuboid');
    } else if (initialPreset === 6) {
      setTab('2d');
      setShape2D('circle');
      setDimA(7);
    }
  }, [initialPreset]);

  const piVal = piMode === '22/7' ? 22 / 7 : 3.142;

  // 2D calculations
  const compute2D = () => {
    switch (shape2D) {
      case 'square':
        return {
          sides: 4,
          vertices: 4,
          symmetry: 4,
          interiorAngle: 90,
          angleTotal: 360,
          perimeter: 4 * dimA,
          area: dimA * dimA,
          perimeterFormula: `4 × ${dimA}`,
          areaFormula: `${dimA} × ${dimA}`,
        };
      case 'rectangle':
        return {
          sides: 4,
          vertices: 4,
          symmetry: 2,
          interiorAngle: 90,
          angleTotal: 360,
          perimeter: 2 * (dimA + dimB),
          area: dimA * dimB,
          perimeterFormula: `2 × (${dimA} + ${dimB})`,
          areaFormula: `${dimA} × ${dimB}`,
        };
      case 'triangle': {
        const hyp = Math.sqrt(dimA * dimA + dimB * dimB);
        return {
          sides: 3,
          vertices: 3,
          symmetry: dimA === dimB ? 1 : 0,
          interiorAngle: 90,
          angleTotal: 180,
          perimeter: dimA + dimB + hyp,
          area: 0.5 * dimA * dimB,
          perimeterFormula: `${dimA} + ${dimB} + ${hyp.toFixed(2)}`,
          areaFormula: `½ × ${dimA} × ${dimB}`,
        };
      }
      case 'pentagon':
        return {
          sides: 5,
          vertices: 5,
          symmetry: 5,
          interiorAngle: 108,
          angleTotal: 540,
          perimeter: 5 * dimA,
          area: (5 * dimA * dimA) / (4 * Math.tan(Math.PI / 5)),
          perimeterFormula: `5 × ${dimA}`,
          areaFormula: `1.7205 × ${dimA}²`,
        };
      case 'hexagon':
        return {
          sides: 6,
          vertices: 6,
          symmetry: 6,
          interiorAngle: 120,
          angleTotal: 720,
          perimeter: 6 * dimA,
          area: ((3 * Math.sqrt(3)) / 2) * dimA * dimA,
          perimeterFormula: `6 × ${dimA}`,
          areaFormula: `2.598 × ${dimA}²`,
        };
      case 'octagon':
        return {
          sides: 8,
          vertices: 8,
          symmetry: 8,
          interiorAngle: 135,
          angleTotal: 1080,
          perimeter: 8 * dimA,
          area: 2 * (1 + Math.SQRT2) * dimA * dimA,
          perimeterFormula: `8 × ${dimA}`,
          areaFormula: `4.828 × ${dimA}²`,
        };
      case 'circle':
        return {
          sides: 0,
          vertices: 0,
          symmetry: Infinity,
          interiorAngle: 360,
          angleTotal: 360,
          perimeter: 2 * piVal * dimA,
          area: piVal * dimA * dimA,
          perimeterFormula: `2 × ${piMode} × ${dimA}`,
          areaFormula: `${piMode} × ${dimA}²`,
        };
    }
  };

  const geo2D = compute2D();

  // 3D calculations
  const compute3D = () => {
    if (solid === 'cube') {
      return {
        faces: 6,
        edges: 12,
        vertices: 8,
        volume: len3D ** 3,
        surfaceArea: 6 * len3D ** 2,
        volFormula: `${len3D} × ${len3D} × ${len3D}`,
        saFormula: `6 × (${len3D} × ${len3D})`,
      };
    }
    if (solid === 'cuboid') {
      return {
        faces: 6,
        edges: 12,
        vertices: 8,
        volume: len3D * wid3D * hei3D,
        surfaceArea: 2 * (len3D * wid3D + len3D * hei3D + wid3D * hei3D),
        volFormula: `${len3D} × ${wid3D} × ${hei3D}`,
        saFormula: `2(${len3D}×${wid3D} + ${len3D}×${hei3D} + ${wid3D}×${hei3D})`,
      };
    }
    const hyp = Math.sqrt(wid3D * wid3D + hei3D * hei3D);
    return {
      faces: 5,
      edges: 9,
      vertices: 6,
      volume: 0.5 * wid3D * hei3D * len3D,
      surfaceArea: wid3D * hei3D + (wid3D + hei3D + hyp) * len3D,
      volFormula: `(½ × ${wid3D} × ${hei3D}) × ${len3D}`,
      saFormula: `${wid3D}×${hei3D} + (${wid3D}+${hei3D}+${hyp.toFixed(1)})×${len3D}`,
    };
  };

  const geo3D = compute3D();

  const shapeNames: Record<Shape2D, { bm: string; en: string }> = {
    square: { bm: 'Segi Empat Sama', en: 'Square' },
    rectangle: { bm: 'Segi Empat Tepat', en: 'Rectangle' },
    triangle: { bm: 'Segi Tiga Tegak', en: 'Right Triangle' },
    pentagon: { bm: 'Pentagon Sekata', en: 'Regular Pentagon' },
    hexagon: { bm: 'Heksagon Sekata', en: 'Regular Hexagon' },
    octagon: { bm: 'Oktagon Sekata', en: 'Regular Octagon' },
    circle: { bm: 'Bulatan', en: 'Circle' },
  };

  const solidNames: Record<Solid3D, { bm: string; en: string }> = {
    cube: { bm: 'Kubus', en: 'Cube' },
    cuboid: { bm: 'Kuboid', en: 'Cuboid' },
    prism: { bm: 'Prisma Segi Tiga', en: 'Triangular Prism' },
  };

  const t =
    lang === 'bm'
      ? {
          title: 'Makmal Geometri 2D, 3D, Bulatan & Sudut',
          tab2d: 'Bentuk 2D & Bulatan',
          tab3d: 'Bentuk 3D & Bentangan',
          challengeBtn: 'Cabaran Mini',
          sideLabel: shape2D === 'circle' ? 'Jejari (r, cm)' : shape2D === 'rectangle' ? 'Panjang (cm)' : shape2D === 'triangle' ? 'Tapak (cm)' : 'Sisi (cm)',
          dimBLabel: shape2D === 'rectangle' ? 'Lebar (cm)' : 'Tinggi (cm)',
          perimeter: shape2D === 'circle' ? 'Lilitan (C)' : 'Perimeter',
          area: 'Luas',
          interiorAngle: 'Sudut Pedalaman',
          symmetry: 'Paksi Simetri',
          infinite: 'Tidak terhingga',
          diameter: 'Diameter (d)',
          angleType:
            geo2D.interiorAngle < 90
              ? 'Sudut Tirus (<90°)'
              : geo2D.interiorAngle === 90
                ? 'Sudut Tegak (90°)'
                : 'Sudut Cakah (>90°)',
          viewSolid: 'Pandangan 3D',
          viewNet: 'Bentangan 2D (Net)',
          lengthLabel: solid === 'cube' ? 'Sisi (cm)' : 'Panjang (cm)',
          widthLabel: solid === 'prism' ? 'Tapak Segi Tiga (cm)' : 'Lebar (cm)',
          heightLabel: 'Tinggi (cm)',
          volume: 'Isi Padu',
          surfaceArea: 'Luas Permukaan',
          faces: 'Muka',
          edges: 'Tepi',
          vertices: 'Bucu',
          checkAnswer: 'Semak Jawapan',
          nextPuzzle: 'Soalan Seterusnya',
          hint: 'Petunjuk',
          scoreLabel: 'Skor',
          correctMsg: 'Syabas! Pengiraan geometri anda tepat.',
          wrongMsg: 'Belum tepat. Semak formula perimeter, luas, sudut atau isi padu.',
        }
      : {
          title: '2D Polygons, Circles & 3D Geometry Lab',
          tab2d: '2D Shapes & Circles',
          tab3d: '3D Solids & Nets',
          challengeBtn: 'Mini Challenge',
          sideLabel: shape2D === 'circle' ? 'Radius (r, cm)' : shape2D === 'rectangle' ? 'Length (cm)' : shape2D === 'triangle' ? 'Base (cm)' : 'Side (cm)',
          dimBLabel: shape2D === 'rectangle' ? 'Width (cm)' : 'Height (cm)',
          perimeter: shape2D === 'circle' ? 'Circumference (C)' : 'Perimeter',
          area: 'Area',
          interiorAngle: 'Interior Angle',
          symmetry: 'Axes of Symmetry',
          infinite: 'Infinite',
          diameter: 'Diameter (d)',
          angleType:
            geo2D.interiorAngle < 90
              ? 'Acute Angle (<90°)'
              : geo2D.interiorAngle === 90
                ? 'Right Angle (90°)'
                : 'Obtuse Angle (>90°)',
          viewSolid: '3D Solid View',
          viewNet: '2D Net View',
          lengthLabel: solid === 'cube' ? 'Side (cm)' : 'Length (cm)',
          widthLabel: solid === 'prism' ? 'Triangle Base (cm)' : 'Width (cm)',
          heightLabel: 'Height (cm)',
          volume: 'Volume',
          surfaceArea: 'Surface Area',
          faces: 'Faces',
          edges: 'Edges',
          vertices: 'Vertices',
          checkAnswer: 'Check Answer',
          nextPuzzle: 'Next Puzzle',
          hint: 'Hint',
          scoreLabel: 'Score',
          correctMsg: 'Awesome! Your geometry calculation is spot on.',
          wrongMsg: 'Not quite yet. Review the perimeter, area, angle, or volume formula.',
        };

  return (
    <section
      className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-6 shadow-[var(--shadow-sm)]"
      aria-label={t.title}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h3 className="font-display text-lg sm:text-xl font-bold text-[var(--text-primary)]">
          {t.title}
        </h3>
        <button
          type="button"
          onClick={() => setChallengeOpen((o) => !o)}
          aria-pressed={challengeOpen}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold border transition-colors ${
            challengeOpen
              ? 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)] border-[var(--accent-amber)]'
              : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] border-[var(--border-subtle)]'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          {t.challengeBtn}
        </button>
      </div>

      {/* 2D vs 3D Tabs */}
      <div className="flex flex-wrap gap-1.5 mb-5 p-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]">
        <button
          type="button"
          onClick={() => setTab('2d')}
          aria-pressed={tab === '2d'}
          className={`flex-1 min-w-[140px] px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold ${
            tab === '2d'
              ? 'bg-[var(--brand-soft)] text-[var(--brand-strong)] border border-[var(--brand-primary)]'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          {t.tab2d}
        </button>
        <button
          type="button"
          onClick={() => setTab('3d')}
          aria-pressed={tab === '3d'}
          className={`flex-1 min-w-[140px] px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold ${
            tab === '3d'
              ? 'bg-[var(--brand-soft)] text-[var(--brand-strong)] border border-[var(--brand-primary)]'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          {t.tab3d}
        </button>
      </div>

      {/* Mini Challenge */}
      {challengeOpen && (
        <div className="mb-5 rounded-xl border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--accent-amber)]">
              <Trophy className="w-4 h-4" aria-hidden="true" />
              {t.challengeBtn}
            </span>
            <span className="text-xs font-bold tabular-nums px-2.5 py-0.5 rounded-full bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)]">
              {t.scoreLabel}: {score}
            </span>
          </div>
          <p className="text-sm sm:text-base font-semibold text-[var(--text-primary)] mb-3">
            {lang === 'bm' ? challenge.promptBm : challenge.promptEn}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
            {challenge.options.map((opt, idx) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => {
                  setSelectedOpt(idx);
                  setFeedback('idle');
                }}
                aria-pressed={selectedOpt === idx}
                className={`py-2 px-3 rounded-lg font-bold tabular-nums text-xs sm:text-sm border ${
                  selectedOpt === idx
                    ? 'bg-[var(--brand-soft)] text-[var(--brand-strong)] border-[var(--brand-primary)]'
                    : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-subtle)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (selectedOpt === null) return;
                if (challenge.options[selectedOpt]?.isCorrect) {
                  setFeedback('correct');
                  setScore((s) => s + 1);
                } else {
                  setFeedback('wrong');
                }
              }}
              className="px-4 py-2 rounded-lg text-sm font-bold bg-[#086840] text-white dark:bg-[#2DD48F] dark:text-[#0B1612] hover:opacity-90"
            >
              {t.checkAnswer}
            </button>
            <button
              type="button"
              onClick={() => setShowHint((h) => !h)}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
            >
              <HelpCircle className="w-4 h-4" aria-hidden="true" />
              {t.hint}
            </button>
            <button
              type="button"
              onClick={() => {
                const ns = seed + 1;
                const ch = buildGeoChallenge(ns);
                setSeed(ns);
                setChallenge(ch);
                setTab(ch.tab);
                setSelectedOpt(null);
                setFeedback('idle');
                setShowHint(false);
              }}
              className="px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
            >
              {t.nextPuzzle}
            </button>
          </div>

          {showHint && (
            <p className="mt-2.5 text-xs sm:text-sm text-[var(--text-secondary)] bg-[var(--bg-surface)] rounded-lg px-3 py-2 border border-[var(--border-subtle)]">
              {lang === 'bm' ? challenge.hintBm : challenge.hintEn}
            </p>
          )}

          <div aria-live="polite" className="mt-2.5">
            {feedback === 'correct' && (
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--brand-strong)] bg-[var(--brand-soft)] rounded-lg px-3 py-2 border border-[var(--brand-primary)]">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t.correctMsg}</span>
              </div>
            )}
            {feedback === 'wrong' && (
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--danger)] bg-[var(--danger-soft)] rounded-lg px-3 py-2 border border-[var(--danger)]">
                <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t.wrongMsg}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 1: 2D SHAPES & CIRCLE */}
      {tab === '2d' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(shapeNames) as Shape2D[]).map((sh) => (
              <button
                key={sh}
                type="button"
                onClick={() => setShape2D(sh)}
                aria-pressed={shape2D === sh}
                className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold border ${
                  shape2D === sh
                    ? 'bg-[var(--brand-soft)] text-[var(--brand-strong)] border-[var(--brand-primary)]'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                }`}
              >
                {lang === 'bm' ? shapeNames[sh].bm : shapeNames[sh].en}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            {/* SVG Canvas */}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 flex flex-col items-center">
              <svg
                viewBox="0 0 280 220"
                className="w-full max-w-[280px] h-auto"
                role="img"
                aria-label={lang === 'bm' ? shapeNames[shape2D].bm : shapeNames[shape2D].en}
              >
                {shape2D === 'square' && (() => {
                  const s = 90 + dimA * 4.5;
                  const x = (280 - s) / 2;
                  const y = (220 - s) / 2;
                  return (
                    <g>
                      <rect
                        x={x}
                        y={y}
                        width={s}
                        height={s}
                        fill="var(--brand-primary)"
                        fillOpacity={0.22}
                        stroke="var(--brand-strong)"
                        strokeWidth={2.5}
                      />
                      <rect x={x} y={y + s - 16} width={16} height={16} fill="none" stroke="var(--accent-amber)" strokeWidth={2} />
                      <text x={140} y={y + s + 18} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--text-primary)">
                        {dimA} cm
                      </text>
                    </g>
                  );
                })()}

                {shape2D === 'rectangle' && (() => {
                  const maxSide = Math.max(dimA, dimB, 1);
                  const w = (dimA / maxSide) * 165;
                  const h = (dimB / maxSide) * 130;
                  const x = (280 - w) / 2;
                  const y = (220 - h) / 2;
                  return (
                    <g>
                      <rect
                        x={x}
                        y={y}
                        width={w}
                        height={h}
                        fill="var(--brand-primary)"
                        fillOpacity={0.22}
                        stroke="var(--brand-strong)"
                        strokeWidth={2.5}
                      />
                      <rect x={x} y={y + h - 14} width={14} height={14} fill="none" stroke="var(--accent-amber)" strokeWidth={2} />
                      <text x={140} y={y + h + 18} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--text-primary)">
                        {dimA} cm
                      </text>
                      <text x={x - 10} y={114} textAnchor="end" fontSize="12" fontWeight="700" fill="var(--text-primary)">
                        {dimB} cm
                      </text>
                    </g>
                  );
                })()}

                {shape2D === 'triangle' && (() => {
                  const maxSide = Math.max(dimA, dimB, 1);
                  const w = (dimA / maxSide) * 155;
                  const h = (dimB / maxSide) * 135;
                  const x0 = (280 - w) / 2;
                  const y0 = 180;
                  return (
                    <g>
                      <polygon
                        points={`${x0},${y0} ${x0 + w},${y0} ${x0},${y0 - h}`}
                        fill="var(--brand-primary)"
                        fillOpacity={0.22}
                        stroke="var(--brand-strong)"
                        strokeWidth={2.5}
                      />
                      <rect x={x0} y={y0 - 14} width={14} height={14} fill="none" stroke="var(--accent-amber)" strokeWidth={2} />
                      <text x={x0 + w / 2} y={y0 + 18} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--text-primary)">
                        {dimA} cm
                      </text>
                      <text x={x0 - 10} y={y0 - h / 2} textAnchor="end" fontSize="12" fontWeight="700" fill="var(--text-primary)">
                        {dimB} cm
                      </text>
                    </g>
                  );
                })()}

                {(shape2D === 'pentagon' || shape2D === 'hexagon' || shape2D === 'octagon') && (() => {
                  const sides = shape2D === 'pentagon' ? 5 : shape2D === 'hexagon' ? 6 : 8;
                  const r = 74;
                  return (
                    <g>
                      <polygon
                        points={regularPolygonPoints(sides, 140, 110, r)}
                        fill="var(--brand-primary)"
                        fillOpacity={0.22}
                        stroke="var(--brand-strong)"
                        strokeWidth={2.5}
                      />
                      <text x={140} y={115} textAnchor="middle" fontSize="13" fontWeight="800" fill="var(--text-primary)">
                        {geo2D.interiorAngle}°
                      </text>
                      <text x={140} y={204} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--text-secondary)">
                        {sides} × {dimA} cm
                      </text>
                    </g>
                  );
                })()}

                {shape2D === 'circle' && (() => {
                  const r = 46 + dimA * 3;
                  return (
                    <g>
                      <circle
                        cx={140}
                        cy={110}
                        r={r}
                        fill="var(--brand-primary)"
                        fillOpacity={0.2}
                        stroke="var(--brand-strong)"
                        strokeWidth={2.5}
                      />
                      {/* Diameter dashed */}
                      <line
                        x1={140 - r}
                        y1={110}
                        x2={140 + r}
                        y2={110}
                        stroke="var(--text-secondary)"
                        strokeWidth={1.6}
                        strokeDasharray="4 3"
                      />
                      {/* Radius solid */}
                      <line x1={140} y1={110} x2={140 + r} y2={110} stroke="var(--accent-amber)" strokeWidth={3} />
                      <circle cx={140} cy={110} r={4} fill="var(--text-primary)" />
                      <text x={140 + r / 2} y={102} textAnchor="middle" fontSize="12" fontWeight="800" fill="var(--accent-amber)">
                        r = {dimA} cm
                      </text>
                      <text x={140} y={128} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-secondary)">
                        d = {dimA * 2} cm
                      </text>
                    </g>
                  );
                })()}
              </svg>
            </div>

            {/* Sliders + Readouts */}
            <div className="space-y-3">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-3">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label htmlFor={aId} className="text-xs font-semibold text-[var(--text-secondary)]">
                      {t.sideLabel}: <strong className="tabular-nums text-[var(--text-primary)]">{dimA} cm</strong>
                    </label>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setDimA((v) => Math.max(2, v - 1))}
                        aria-label={`${t.sideLabel} -1`}
                        className="min-h-[44px] min-w-[44px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-bold text-[var(--text-primary)]"
                      >
                        −
                      </button>
                      <button
                        type="button"
                        onClick={() => setDimA((v) => Math.min(14, v + 1))}
                        aria-label={`${t.sideLabel} +1`}
                        className="min-h-[44px] min-w-[44px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-bold text-[var(--text-primary)]"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <input
                    id={aId}
                    type="range"
                    min={2}
                    max={14}
                    value={dimA}
                    onChange={(e) => setDimA(Number(e.target.value))}
                    className="w-full min-h-[44px] cursor-pointer accent-[var(--brand-primary)]"
                  />
                </div>

                {(shape2D === 'rectangle' || shape2D === 'triangle') && (
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <label htmlFor={bId} className="text-xs font-semibold text-[var(--text-secondary)]">
                        {t.dimBLabel}: <strong className="tabular-nums text-[var(--text-primary)]">{dimB} cm</strong>
                      </label>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => setDimB((v) => Math.max(2, v - 1))}
                          aria-label={`${t.dimBLabel} -1`}
                          className="min-h-[44px] min-w-[44px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-bold text-[var(--text-primary)]"
                        >
                          −
                        </button>
                        <button
                          type="button"
                          onClick={() => setDimB((v) => Math.min(12, v + 1))}
                          aria-label={`${t.dimBLabel} +1`}
                          className="min-h-[44px] min-w-[44px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-bold text-[var(--text-primary)]"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <input
                      id={bId}
                      type="range"
                      min={2}
                      max={12}
                      value={dimB}
                      onChange={(e) => setDimB(Number(e.target.value))}
                      className="w-full min-h-[44px] cursor-pointer accent-[var(--brand-primary)]"
                    />
                  </div>
                )}

                {shape2D === 'circle' && (
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="text-xs font-semibold text-[var(--text-secondary)]">π:</span>
                    <div className="flex gap-1.5">
                      {(['22/7', '3.142'] as const).map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setPiMode(p)}
                          aria-pressed={piMode === p}
                          className={`px-2.5 py-1 rounded text-xs font-bold border ${
                            piMode === p
                              ? 'bg-[var(--brand-soft)] text-[var(--brand-strong)] border-[var(--brand-primary)]'
                              : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-subtle)]'
                          }`}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3">
                  <div className="text-xs font-semibold text-[var(--text-secondary)]">{t.perimeter}</div>
                  <div className="text-xl font-display font-extrabold tabular-nums text-[var(--brand-strong)] mt-0.5">
                    {Number(geo2D.perimeter.toFixed(2))} cm
                  </div>
                  <div className="text-[11px] tabular-nums text-[var(--text-secondary)] mt-0.5">
                    {geo2D.perimeterFormula}
                  </div>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3">
                  <div className="text-xs font-semibold text-[var(--text-secondary)]">{t.area}</div>
                  <div className="text-xl font-display font-extrabold tabular-nums text-[var(--accent-amber)] mt-0.5">
                    {Number(geo2D.area.toFixed(2))} cm²
                  </div>
                  <div className="text-[11px] tabular-nums text-[var(--text-secondary)] mt-0.5">
                    {geo2D.areaFormula}
                  </div>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3">
                  <div className="text-xs font-semibold text-[var(--text-secondary)]">
                    {shape2D === 'circle' ? t.diameter : t.interiorAngle}
                  </div>
                  <div className="text-lg font-bold tabular-nums text-[var(--text-primary)] mt-0.5">
                    {shape2D === 'circle' ? `${dimA * 2} cm` : `${geo2D.interiorAngle}°`}
                  </div>
                  {shape2D !== 'circle' && (
                    <div className="text-[11px] text-[var(--text-secondary)]">{t.angleType}</div>
                  )}
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3">
                  <div className="text-xs font-semibold text-[var(--text-secondary)]">{t.symmetry}</div>
                  <div className="text-lg font-bold tabular-nums text-[var(--text-primary)] mt-0.5">
                    {geo2D.symmetry === Infinity ? t.infinite : geo2D.symmetry}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: 3D SOLIDS & NETS */}
      {tab === '3d' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(solidNames) as Solid3D[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSolid(s)}
                  aria-pressed={solid === s}
                  className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold border ${
                    solid === s
                      ? 'bg-[var(--brand-soft)] text-[var(--brand-strong)] border-[var(--brand-primary)]'
                      : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                  }`}
                >
                  {lang === 'bm' ? solidNames[s].bm : solidNames[s].en}
                </button>
              ))}
            </div>

            <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-0.5">
              <button
                type="button"
                onClick={() => setView3D('solid')}
                aria-pressed={view3D === 'solid'}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
                  view3D === 'solid'
                    ? 'bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                {t.viewSolid}
              </button>
              <button
                type="button"
                onClick={() => setView3D('net')}
                aria-pressed={view3D === 'net'}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
                  view3D === 'net'
                    ? 'bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                {t.viewNet}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            {/* 3D / Net SVG */}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 flex justify-center">
              <svg
                viewBox="0 0 280 220"
                className="w-full max-w-[280px] h-auto"
                role="img"
                aria-label={lang === 'bm' ? solidNames[solid].bm : solidNames[solid].en}
              >
                {view3D === 'solid' && (solid === 'cube' || solid === 'cuboid') && (() => {
                  const w = solid === 'cube' ? 92 : 68 + len3D * 6;
                  const h = solid === 'cube' ? 92 : 52 + hei3D * 6;
                  const dx = solid === 'cube' ? 32 : 22 + wid3D * 3;
                  const dy = 28;
                  const x = (280 - w - dx) / 2;
                  const y = (220 - h + dy) / 2;
                  return (
                    <g>
                      {/* Top face */}
                      <polygon
                        points={`${x},${y} ${x + dx},${y - dy} ${x + w + dx},${y - dy} ${x + w},${y}`}
                        fill="var(--brand-primary)"
                        fillOpacity={0.28}
                        stroke="var(--brand-strong)"
                        strokeWidth={2}
                      />
                      {/* Right face */}
                      <polygon
                        points={`${x + w},${y} ${x + w + dx},${y - dy} ${x + w + dx},${y + h - dy} ${x + w},${y + h}`}
                        fill="var(--brand-primary)"
                        fillOpacity={0.42}
                        stroke="var(--brand-strong)"
                        strokeWidth={2}
                      />
                      {/* Front face */}
                      <rect
                        x={x}
                        y={y}
                        width={w}
                        height={h}
                        fill="var(--brand-primary)"
                        fillOpacity={0.18}
                        stroke="var(--brand-strong)"
                        strokeWidth={2}
                      />
                      <text x={x + w / 2} y={y + h + 16} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-primary)">
                        {len3D} cm
                      </text>
                      <text x={x - 6} y={y + h / 2} textAnchor="end" fontSize="11" fontWeight="700" fill="var(--text-primary)">
                        {solid === 'cube' ? len3D : hei3D} cm
                      </text>
                      <text x={x + w + dx / 2 + 12} y={y + h - dy / 2 + 12} fontSize="11" fontWeight="700" fill="var(--accent-amber)">
                        {solid === 'cube' ? len3D : wid3D} cm
                      </text>
                    </g>
                  );
                })()}

                {view3D === 'solid' && solid === 'prism' && (
                  <g>
                    {/* Back triangle */}
                    <polygon
                      points="115,45 195,125 115,125"
                      fill="none"
                      stroke="var(--text-secondary)"
                      strokeWidth={1.5}
                      strokeDasharray="4 3"
                    />
                    {/* Slanted side */}
                    <polygon
                      points="65,85 115,45 195,125 145,165"
                      fill="var(--brand-primary)"
                      fillOpacity={0.3}
                      stroke="var(--brand-strong)"
                      strokeWidth={2}
                    />
                    {/* Front triangle */}
                    <polygon
                      points="65,85 145,165 65,165"
                      fill="var(--brand-primary)"
                      fillOpacity={0.18}
                      stroke="var(--brand-strong)"
                      strokeWidth={2.2}
                    />
                    <text x={105} y={182} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-primary)">
                      {wid3D} cm
                    </text>
                    <text x={55} y={130} textAnchor="end" fontSize="11" fontWeight="700" fill="var(--text-primary)">
                      {hei3D} cm
                    </text>
                    <text x={175} y={155} fontSize="11" fontWeight="700" fill="var(--accent-amber)">
                      {len3D} cm
                    </text>
                  </g>
                )}

                {view3D === 'net' && (solid === 'cube' || solid === 'cuboid') && (
                  <g>
                    {/* Classic cross net of 6 faces */}
                    {[
                      { x: 115, y: 20, w: 44, h: 38 },
                      { x: 71, y: 58, w: 44, h: 46 },
                      { x: 115, y: 58, w: 44, h: 46 },
                      { x: 159, y: 58, w: 44, h: 46 },
                      { x: 115, y: 104, w: 44, h: 38 },
                      { x: 115, y: 142, w: 44, h: 46 },
                    ].map((face, idx) => (
                      <rect
                        key={idx}
                        x={face.x}
                        y={face.y}
                        width={face.w}
                        height={face.h}
                        fill="var(--brand-primary)"
                        fillOpacity={idx === 2 ? 0.35 : 0.2}
                        stroke="var(--brand-strong)"
                        strokeWidth={1.8}
                      />
                    ))}
                    <text x={140} y={206} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-secondary)">
                      6 {t.faces}
                    </text>
                  </g>
                )}

                {view3D === 'net' && solid === 'prism' && (
                  <g>
                    <rect x={45} y={78} width={58} height={64} fill="var(--brand-primary)" fillOpacity={0.2} stroke="var(--brand-strong)" strokeWidth={1.8} />
                    <rect x={103} y={78} width={74} height={64} fill="var(--brand-primary)" fillOpacity={0.32} stroke="var(--brand-strong)" strokeWidth={1.8} />
                    <rect x={177} y={78} width={58} height={64} fill="var(--brand-primary)" fillOpacity={0.2} stroke="var(--brand-strong)" strokeWidth={1.8} />
                    <polygon points="103,78 177,78 140,34" fill="var(--accent-amber)" fillOpacity={0.28} stroke="var(--accent-amber)" strokeWidth={1.8} />
                    <polygon points="103,142 177,142 140,186" fill="var(--accent-amber)" fillOpacity={0.28} stroke="var(--accent-amber)" strokeWidth={1.8} />
                  </g>
                )}
              </svg>
            </div>

            {/* 3D Sliders + Readouts */}
            <div className="space-y-3">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-2.5">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label htmlFor={l3Id} className="text-xs font-semibold text-[var(--text-secondary)]">
                      {t.lengthLabel}: <strong className="tabular-nums text-[var(--text-primary)]">{len3D} cm</strong>
                    </label>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setLen3D((v) => Math.max(2, v - 1))}
                        aria-label={`${t.lengthLabel} -1`}
                        className="min-h-[44px] min-w-[44px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-bold text-[var(--text-primary)]"
                      >
                        −
                      </button>
                      <button
                        type="button"
                        onClick={() => setLen3D((v) => Math.min(12, v + 1))}
                        aria-label={`${t.lengthLabel} +1`}
                        className="min-h-[44px] min-w-[44px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-bold text-[var(--text-primary)]"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <input
                    id={l3Id}
                    type="range"
                    min={2}
                    max={12}
                    value={len3D}
                    onChange={(e) => setLen3D(Number(e.target.value))}
                    className="w-full min-h-[44px] cursor-pointer accent-[var(--brand-primary)]"
                  />
                </div>
                {solid !== 'cube' && (
                  <>
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <label htmlFor={w3Id} className="text-xs font-semibold text-[var(--text-secondary)]">
                          {t.widthLabel}: <strong className="tabular-nums text-[var(--text-primary)]">{wid3D} cm</strong>
                        </label>
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => setWid3D((v) => Math.max(2, v - 1))}
                            aria-label={`${t.widthLabel} -1`}
                            className="min-h-[44px] min-w-[44px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-bold text-[var(--text-primary)]"
                          >
                            −
                          </button>
                          <button
                            type="button"
                            onClick={() => setWid3D((v) => Math.min(10, v + 1))}
                            aria-label={`${t.widthLabel} +1`}
                            className="min-h-[44px] min-w-[44px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-bold text-[var(--text-primary)]"
                          >
                            +
                          </button>
                        </div>
                      </div>
                      <input
                        id={w3Id}
                        type="range"
                        min={2}
                        max={10}
                        value={wid3D}
                        onChange={(e) => setWid3D(Number(e.target.value))}
                        className="w-full min-h-[44px] cursor-pointer accent-[var(--brand-primary)]"
                      />
                    </div>
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <label htmlFor={h3Id} className="text-xs font-semibold text-[var(--text-secondary)]">
                          {t.heightLabel}: <strong className="tabular-nums text-[var(--text-primary)]">{hei3D} cm</strong>
                        </label>
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => setHei3D((v) => Math.max(2, v - 1))}
                            aria-label={`${t.heightLabel} -1`}
                            className="min-h-[44px] min-w-[44px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-bold text-[var(--text-primary)]"
                          >
                            −
                          </button>
                          <button
                            type="button"
                            onClick={() => setHei3D((v) => Math.min(10, v + 1))}
                            aria-label={`${t.heightLabel} +1`}
                            className="min-h-[44px] min-w-[44px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-bold text-[var(--text-primary)]"
                          >
                            +
                          </button>
                        </div>
                      </div>
                      <input
                        id={h3Id}
                        type="range"
                        min={2}
                        max={10}
                        value={hei3D}
                        onChange={(e) => setHei3D(Number(e.target.value))}
                        className="w-full min-h-[44px] cursor-pointer accent-[var(--brand-primary)]"
                      />
                    </div>
                  </>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3">
                  <div className="text-xs font-semibold text-[var(--text-secondary)]">{t.volume}</div>
                  <div className="text-xl font-display font-extrabold tabular-nums text-[var(--brand-strong)] mt-0.5">
                    {Number(geo3D.volume.toFixed(2))} cm³
                  </div>
                  <div className="text-[11px] tabular-nums text-[var(--text-secondary)] mt-0.5">
                    {geo3D.volFormula}
                  </div>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3">
                  <div className="text-xs font-semibold text-[var(--text-secondary)]">{t.surfaceArea}</div>
                  <div className="text-xl font-display font-extrabold tabular-nums text-[var(--accent-amber)] mt-0.5">
                    {Number(geo3D.surfaceArea.toFixed(2))} cm²
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 flex justify-around text-center">
                <div>
                  <div className="text-xs text-[var(--text-secondary)]">{t.faces}</div>
                  <div className="text-lg font-bold tabular-nums text-[var(--text-primary)]">{geo3D.faces}</div>
                </div>
                <div>
                  <div className="text-xs text-[var(--text-secondary)]">{t.edges}</div>
                  <div className="text-lg font-bold tabular-nums text-[var(--text-primary)]">{geo3D.edges}</div>
                </div>
                <div>
                  <div className="text-xs text-[var(--text-secondary)]">{t.vertices}</div>
                  <div className="text-lg font-bold tabular-nums text-[var(--text-primary)]">{geo3D.vertices}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
