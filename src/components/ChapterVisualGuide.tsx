import { Eye, Layers, Sparkles } from 'lucide-react';
import type { Lang, StrandId, YearLevel } from '../types/math';

interface ChapterVisualGuideProps {
  strandId: StrandId;
  year: YearLevel;
  lang: Lang;
  compact?: boolean;
}

interface TipVisualBadgeProps {
  kind: 'tip' | 'mistake' | 'kbat';
  strandId: StrandId;
  lang: Lang;
  year?: YearLevel;
}

function StrandDiagramSvg({
  strandId,
  year,
  lang,
}: {
  strandId: StrandId;
  year: YearLevel;
  lang: Lang;
}) {
  switch (strandId) {
    case 'numbers':
      if (year <= 2) {
        return (
          <svg
            viewBox="0 0 420 130"
            className="w-full max-w-lg mx-auto"
            role="img"
            aria-label={
              lang === 'bm'
                ? 'Diagram Blok Asas-10 Puluh dan Sa'
                : 'Base-Ten Tens and Ones Blocks Diagram'
            }
          >
            {/* Tens Rod Visual */}
            <rect x="20" y="14" width="160" height="100" rx="10" fill="var(--brand-soft)" stroke="var(--brand-primary)" strokeWidth="1.5" />
            <text x="100" y="34" textAnchor="middle" fontSize="12" fontWeight="800" fill="var(--brand-strong)">
              {lang === 'bm' ? 'Puluh (10)' : 'Tens (10)'}
            </text>
            {[0, 1, 2].map((rodIdx) => (
              <g key={rodIdx} transform={`translate(${54 + rodIdx * 34}, 42)`}>
                <rect x="0" y="0" width="16" height="50" rx="3" fill="var(--brand-primary)" stroke="var(--bg-surface)" strokeWidth="1" />
                {[10, 20, 30, 40].map((yLine) => (
                  <line key={yLine} x1="0" y1={yLine} x2="16" y2={yLine} stroke="var(--bg-surface)" strokeWidth="1" />
                ))}
              </g>
            ))}
            <text x="100" y="106" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--text-primary)">
              {lang === 'bm' ? '3 batang puluh = 30' : '3 tens rods = 30'}
            </text>

            {/* Plus sign */}
            <text x="210" y="68" textAnchor="middle" fontSize="20" fontWeight="800" fill="var(--text-secondary)">
              +
            </text>

            {/* Ones Cubes Visual */}
            <rect x="240" y="14" width="160" height="100" rx="10" fill="var(--accent-amber-soft)" stroke="var(--accent-amber)" strokeWidth="1.5" />
            <text x="320" y="34" textAnchor="middle" fontSize="12" fontWeight="800" fill="var(--accent-amber)">
              {lang === 'bm' ? 'Sa (1)' : 'Ones (1)'}
            </text>
            {[0, 1, 2, 3, 4].map((i) => (
              <rect
                key={i}
                x={262 + i * 24}
                y="56"
                width="16"
                height="16"
                rx="3"
                fill="var(--accent-amber)"
                stroke="var(--bg-surface)"
                strokeWidth="1"
              />
            ))}
            <text x="320" y="106" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--text-primary)">
              {lang === 'bm' ? '5 kiub sa = 5 (30 + 5 = 35)' : '5 ones cubes = 5 (30 + 5 = 35)'}
            </text>
          </svg>
        );
      }

      return (
        <svg
          viewBox="0 0 420 130"
          className="w-full max-w-lg mx-auto"
          role="img"
          aria-label={lang === 'bm' ? 'Diagram Nilai Tempat dan KUDABATAK' : 'Place Value and BODMAS Diagram'}
        >
          {/* Place Value Columns */}
          {[
            { label: lang === 'bm' ? 'Ribu' : 'Th', val: '1 000', x: 14, bg: 'var(--brand-soft)', fg: 'var(--brand-strong)' },
            { label: lang === 'bm' ? 'Ratus' : 'H', val: '100', x: 74, bg: 'var(--brand-soft)', fg: 'var(--brand-strong)' },
            { label: lang === 'bm' ? 'Puluh' : 'T', val: '10', x: 134, bg: 'var(--accent-amber-soft)', fg: 'var(--accent-amber)' },
            { label: lang === 'bm' ? 'Sa' : 'O', val: '1', x: 194, bg: 'var(--accent-amber-soft)', fg: 'var(--accent-amber)' },
          ].map((col) => (
            <g key={col.label}>
              <rect x={col.x} y="14" width="52" height="58" rx="8" fill={col.bg} stroke="var(--border-subtle)" strokeWidth="1.5" />
              <text x={col.x + 26} y="34" textAnchor="middle" fontSize="11" fontWeight="800" fill={col.fg}>
                {col.label}
              </text>
              <text x={col.x + 26} y="56" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-primary)">
                {col.val}
              </text>
            </g>
          ))}
          <text x="130" y="92" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--text-secondary)">
            {lang === 'bm' ? '10 unit kanan = 1 unit kiri' : '10 right units = 1 left unit'}
          </text>

          {/* KUDABATAK / BODMAS Order */}
          <rect x="262" y="14" width="144" height="98" rx="10" fill="var(--bg-subtle)" stroke="var(--border-subtle)" strokeWidth="1.5" />
          <text x="334" y="32" textAnchor="middle" fontSize="11" fontWeight="800" fill="var(--brand-strong)">
            {lang === 'bm' ? 'Tertib KUDABATAK' : 'BODMAS Order'}
          </text>
          <rect x="276" y="40" width="116" height="18" rx="5" fill="var(--brand-primary)" />
          <text x="334" y="53" textAnchor="middle" fontSize="10" fontWeight="800" fill="var(--bg-surface)">
            1. ( {lang === 'bm' ? 'Kurungan' : 'Brackets'} )
          </text>
          <rect x="276" y="63" width="116" height="18" rx="5" fill="var(--accent-amber-soft)" stroke="var(--accent-amber)" strokeWidth="1" />
          <text x="334" y="76" textAnchor="middle" fontSize="10" fontWeight="800" fill="var(--accent-amber)">
            2. ×  {lang === 'bm' ? 'atau' : 'or'}  ÷
          </text>
          <rect x="276" y="86" width="116" height="18" rx="5" fill="var(--bg-surface)" stroke="var(--border-subtle)" strokeWidth="1" />
          <text x="334" y="99" textAnchor="middle" fontSize="10" fontWeight="800" fill="var(--text-primary)">
            3. +  {lang === 'bm' ? 'atau' : 'or'}  −
          </text>
        </svg>
      );

    case 'fractions':
      if (year === 1) {
        return (
          <svg
            viewBox="0 0 420 130"
            className="w-full max-w-lg mx-auto"
            role="img"
            aria-label={
              lang === 'bm'
                ? 'Diagram Pecahan Tahun 1: Satu Perdua, Satu Perempat dan Tiga Perempat'
                : 'Year 1 Fractions Diagram: One Half, One Quarter and Three Quarters'
            }
          >
            {/* 1/2 Pie */}
            <g transform="translate(65, 52)">
              <circle cx="0" cy="0" r="34" fill="var(--bg-surface)" stroke="var(--text-primary)" strokeWidth="1.8" />
              <path d="M 0 0 L 0 -34 A 34 34 0 0 1 0 34 Z" fill="var(--brand-primary)" />
              <line x1="0" y1="-34" x2="0" y2="34" stroke="var(--text-primary)" strokeWidth="1.5" />
              <text x="0" y="52" textAnchor="middle" fontSize="11" fontWeight="800" fill="var(--brand-strong)">
                {lang === 'bm' ? '1/2 (Satu perdua)' : '1/2 (One half)'}
              </text>
            </g>

            {/* 1/4 Bar */}
            <g transform="translate(150, 22)">
              <text x="120" y="0" textAnchor="middle" fontSize="11" fontWeight="800" fill="var(--accent-amber)">
                {lang === 'bm' ? '1/4 (Satu perempat)' : '1/4 (One quarter)'}
              </text>
              {[0, 1, 2, 3].map((i) => (
                <rect
                  key={`q1-${i}`}
                  x={i * 60}
                  y="8"
                  width="58"
                  height="26"
                  rx="5"
                  fill={i < 1 ? 'var(--accent-amber)' : 'var(--bg-surface)'}
                  stroke="var(--text-primary)"
                  strokeWidth="1.4"
                />
              ))}
            </g>

            {/* 3/4 Bar */}
            <g transform="translate(150, 74)">
              <text x="120" y="0" textAnchor="middle" fontSize="11" fontWeight="800" fill="var(--brand-strong)">
                {lang === 'bm' ? '3/4 (Tiga perempat)' : '3/4 (Three quarters)'}
              </text>
              {[0, 1, 2, 3].map((i) => (
                <rect
                  key={`q3-${i}`}
                  x={i * 60}
                  y="8"
                  width="58"
                  height="26"
                  rx="5"
                  fill={i < 3 ? 'var(--brand-primary)' : 'var(--bg-surface)'}
                  stroke="var(--text-primary)"
                  strokeWidth="1.4"
                />
              ))}
            </g>
          </svg>
        );
      }

      return (
        <svg
          viewBox="0 0 420 130"
          className="w-full max-w-lg mx-auto"
          role="img"
          aria-label={lang === 'bm' ? 'Diagram Kesetaraan Pecahan, Perpuluhan dan Peratus' : 'Fractions, Decimals & Percentages Equivalence'}
        >
          {/* Whole Bar */}
          <rect x="20" y="14" width="240" height="22" rx="6" fill="var(--bg-subtle)" stroke="var(--border-subtle)" strokeWidth="1.5" />
          <text x="140" y="29" textAnchor="middle" fontSize="11" fontWeight="800" fill="var(--text-primary)">
            1 = 100% = 1.0
          </text>

          {/* Halves */}
          <rect x="20" y="44" width="119" height="24" rx="6" fill="var(--brand-primary)" />
          <rect x="141" y="44" width="119" height="24" rx="6" fill="var(--bg-surface)" stroke="var(--border-subtle)" strokeWidth="1.5" />
          <text x="80" y="60" textAnchor="middle" fontSize="11" fontWeight="800" fill="var(--bg-surface)">
            1/2 = 0.5 = 50%
          </text>

          {/* Quarters */}
          {[0, 1, 2, 3].map((i) => (
            <rect
              key={i}
              x={20 + i * 60.5}
              y="76"
              width="58.5"
              height="24"
              rx="5"
              fill={i < 2 ? 'var(--accent-amber)' : 'var(--bg-surface)'}
              stroke="var(--border-subtle)"
              strokeWidth="1.5"
            />
          ))}
          <text x="79" y="92" textAnchor="middle" fontSize="10" fontWeight="800" fill="var(--bg-surface)">
            2/4 = 1/2
          </text>

          {/* Formula callout */}
          <rect x="276" y="14" width="130" height="86" rx="10" fill="var(--brand-soft)" stroke="var(--brand-primary)" strokeWidth="1.5" />
          <text x="341" y="36" textAnchor="middle" fontSize="11" fontWeight="800" fill="var(--brand-strong)">
            {lang === 'bm' ? 'Tukar Peratus' : 'To Percent'}
          </text>
          <text x="341" y="56" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-primary)">
            {lang === 'bm' ? 'Pecahan × 100%' : 'Fraction × 100%'}
          </text>
          <text x="341" y="78" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--accent-amber)">
            {lang === 'bm' ? 'Samakan Penyebut!' : 'Match Denominator!'}
          </text>
        </svg>
      );

    case 'money':
      return (
        <svg
          viewBox="0 0 420 124"
          className="w-full max-w-lg mx-auto"
          role="img"
          aria-label={lang === 'bm' ? 'Diagram Wang RM, Sen dan Diskaun' : 'Money RM, Sen and Discount Flow'}
        >
          {/* RM1 = 100 sen */}
          <rect x="16" y="14" width="160" height="44" rx="8" fill="var(--brand-soft)" stroke="var(--brand-primary)" strokeWidth="1.5" />
          <text x="96" y="33" textAnchor="middle" fontSize="12" fontWeight="800" fill="var(--brand-strong)">
            RM1.00 = 100 sen
          </text>
          <text x="96" y="49" textAnchor="middle" fontSize="10" fontWeight="600" fill="var(--text-secondary)">
            {lang === 'bm' ? 'Selaraskan titik perpuluhan!' : 'Align the decimal point!'}
          </text>

          {/* Profit vs Discount Flow */}
          <rect x="192" y="14" width="212" height="92" rx="10" fill="var(--bg-subtle)" stroke="var(--border-subtle)" strokeWidth="1.5" />
          <text x="298" y="33" textAnchor="middle" fontSize="11" fontWeight="800" fill="var(--text-primary)">
            {lang === 'bm' ? 'Kira Diskaun & Untung' : 'Discount & Profit Flow'}
          </text>
          <rect x="206" y="44" width="84" height="24" rx="6" fill="var(--brand-primary)" />
          <text x="248" y="60" textAnchor="middle" fontSize="10" fontWeight="800" fill="var(--bg-surface)">
            {lang === 'bm' ? 'Harga Asal' : 'Original'}
          </text>
          <text x="298" y="60" textAnchor="middle" fontSize="12" fontWeight="800" fill="var(--text-secondary)">
            →
          </text>
          <rect x="306" y="44" width="84" height="24" rx="6" fill="var(--accent-amber-soft)" stroke="var(--accent-amber)" strokeWidth="1.5" />
          <text x="348" y="60" textAnchor="middle" fontSize="10" fontWeight="800" fill="var(--accent-amber)">
            {lang === 'bm' ? '− Diskaun (%)' : '− Discount (%)'}
          </text>
          <text x="298" y="92" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--brand-strong)">
            {lang === 'bm' ? 'Untung = Harga Jual − Harga Kos' : 'Profit = Selling − Cost Price'}
          </text>

          {/* Note chips */}
          <rect x="16" y="68" width="48" height="36" rx="6" fill="var(--brand-primary)" />
          <text x="40" y="90" textAnchor="middle" fontSize="11" fontWeight="800" fill="var(--bg-surface)">RM10</text>
          <rect x="72" y="68" width="48" height="36" rx="6" fill="var(--accent-amber)" />
          <text x="96" y="90" textAnchor="middle" fontSize="11" fontWeight="800" fill="var(--bg-surface)">RM20</text>
          <rect x="128" y="68" width="48" height="36" rx="6" fill="var(--brand-strong)" />
          <text x="152" y="90" textAnchor="middle" fontSize="11" fontWeight="800" fill="var(--bg-surface)">RM50</text>
        </svg>
      );

    case 'time':
      return (
        <svg
          viewBox="0 0 420 124"
          className="w-full max-w-lg mx-auto"
          role="img"
          aria-label={lang === 'bm' ? 'Diagram Masa 24 Jam dan Tempoh' : '24-Hour Time & Duration Timeline'}
        >
          {/* Timeline */}
          <line x1="28" y1="42" x2="250" y2="42" stroke="var(--brand-primary)" strokeWidth="4" strokeLinecap="round" />
          <circle cx="34" cy="42" r="7" fill="var(--brand-primary)" />
          <circle cx="140" cy="42" r="7" fill="var(--accent-amber)" />
          <circle cx="244" cy="42" r="7" fill="var(--brand-strong)" />
          <text x="34" y="24" textAnchor="middle" fontSize="10" fontWeight="800" fill="var(--text-primary)">
            {lang === 'bm' ? 'Mula' : 'Start'}
          </text>
          <text x="140" y="24" textAnchor="middle" fontSize="10" fontWeight="800" fill="var(--accent-amber)">
            {lang === 'bm' ? '+ Tempoh' : '+ Duration'}
          </text>
          <text x="244" y="24" textAnchor="middle" fontSize="10" fontWeight="800" fill="var(--brand-strong)">
            {lang === 'bm' ? 'Tamat' : 'End'}
          </text>
          <text x="138" y="72" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--text-secondary)">
            {lang === 'bm' ? '1 jam = 60 minit (bukan 100!)' : '1 hour = 60 mins (not 100!)'}
          </text>

          {/* 24h Converter */}
          <rect x="272" y="14" width="134" height="94" rx="10" fill="var(--accent-amber-soft)" stroke="var(--accent-amber)" strokeWidth="1.5" />
          <text x="339" y="34" textAnchor="middle" fontSize="11" fontWeight="800" fill="var(--accent-amber)">
            {lang === 'bm' ? 'Sistem 24 Jam' : '24-Hour Clock'}
          </text>
          <text x="339" y="56" textAnchor="middle" fontSize="11" fontWeight="800" fill="var(--text-primary)">
            2:00 p.m. → +12
          </text>
          <rect x="292" y="68" width="94" height="26" rx="6" fill="var(--bg-surface)" stroke="var(--border-subtle)" strokeWidth="1" />
          <text x="339" y="85" textAnchor="middle" fontSize="11" fontWeight="800" fill="var(--brand-strong)">
            {lang === 'bm' ? 'Jam 1400' : '1400 hrs'}
          </text>
        </svg>
      );

    case 'measurement':
      return (
        <svg
          viewBox="0 0 420 124"
          className="w-full max-w-lg mx-auto"
          role="img"
          aria-label={lang === 'bm' ? 'Tangga Penukaran Unit Metrik' : 'Metric Unit Conversion Ladder'}
        >
          {/* Unit Boxes */}
          {[
            { label: 'km / kg / l', x: 16, y: 20, bg: 'var(--brand-soft)', fg: 'var(--brand-strong)' },
            { label: 'm / g / ml', x: 166, y: 50, bg: 'var(--accent-amber-soft)', fg: 'var(--accent-amber)' },
            { label: 'cm → mm (×10)', x: 296, y: 80, bg: 'var(--bg-subtle)', fg: 'var(--text-primary)' },
          ].map((u) => (
            <g key={u.label}>
              <rect x={u.x} y={u.y} width="108" height="30" rx="8" fill={u.bg} stroke="var(--border-subtle)" strokeWidth="1.5" />
              <text x={u.x + 54} y={u.y + 19} textAnchor="middle" fontSize="11" fontWeight="800" fill={u.fg}>
                {u.label}
              </text>
            </g>
          ))}
          <path d="M 124 35 Q 150 35 166 56" fill="none" stroke="var(--brand-primary)" strokeWidth="2.2" />
          <text x="148" y="25" fontSize="10" fontWeight="800" fill="var(--brand-strong)">× 1 000</text>
          <path d="M 274 65 Q 290 65 296 86" fill="none" stroke="var(--accent-amber)" strokeWidth="2.2" />
          <text x="292" y="54" fontSize="10" fontWeight="800" fill="var(--accent-amber)">1 m = 100 cm</text>
          <text x="84" y="106" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--text-secondary)">
            {lang === 'bm' ? 'Besar → Kecil: × | Kecil → Besar: ÷' : 'Big → Small: × | Small → Big: ÷'}
          </text>
        </svg>
      );

    case 'geometry':
      return (
        <svg
          viewBox="0 0 420 128"
          className="w-full max-w-lg mx-auto"
          role="img"
          aria-label={lang === 'bm' ? 'Diagram Perimeter, Luas dan Bulatan' : 'Perimeter, Area and Circle Diagram'}
        >
          {/* Rect Perimeter vs Area */}
          <rect x="20" y="18" width="110" height="72" rx="6" fill="var(--brand-soft)" stroke="var(--accent-amber)" strokeWidth="3.5" />
          <line x1="56" y1="18" x2="56" y2="90" stroke="var(--border-subtle)" strokeWidth="1" />
          <line x1="92" y1="18" x2="92" y2="90" stroke="var(--border-subtle)" strokeWidth="1" />
          <line x1="20" y1="54" x2="130" y2="54" stroke="var(--border-subtle)" strokeWidth="1" />
          <text x="75" y="108" textAnchor="middle" fontSize="10" fontWeight="800" fill="var(--accent-amber)">
            {lang === 'bm' ? 'Pagar = Perimeter | Dalam = Luas' : 'Border = Perimeter | Inside = Area'}
          </text>

          {/* Right Angle */}
          <path d="M 166 26 L 166 88 L 228 88" fill="none" stroke="var(--brand-primary)" strokeWidth="3" strokeLinecap="round" />
          <rect x="166" y="74" width="14" height="14" fill="var(--accent-amber-soft)" stroke="var(--accent-amber)" strokeWidth="1.5" />
          <text x="198" y="108" textAnchor="middle" fontSize="10" fontWeight="800" fill="var(--text-primary)">
            {lang === 'bm' ? 'Sudut Tegak 90°' : 'Right Angle 90°'}
          </text>

          {/* Circle r & d */}
          <circle cx="332" cy="54" r="36" fill="var(--bg-subtle)" stroke="var(--brand-primary)" strokeWidth="2.5" />
          <line x1="296" y1="54" x2="368" y2="54" stroke="var(--accent-amber)" strokeWidth="2.5" />
          <circle cx="332" cy="54" r="3.5" fill="var(--brand-strong)" />
          <text x="332" y="48" textAnchor="middle" fontSize="10" fontWeight="800" fill="var(--accent-amber)">
            d = 2 × r
          </text>
          <text x="332" y="108" textAnchor="middle" fontSize="10" fontWeight="800" fill="var(--brand-strong)">
            {lang === 'bm' ? 'Jejari (r) & Diameter (d)' : 'Radius (r) & Diameter (d)'}
          </text>
        </svg>
      );

    case 'coordinates':
      return (
        <svg
          viewBox="0 0 420 128"
          className="w-full max-w-lg mx-auto"
          role="img"
          aria-label={lang === 'bm' ? 'Satah Cartes (x, y) dan Nisbah' : 'Cartesian Plane (x, y) and Ratio'}
        >
          {/* Grid axes */}
          <line x1="42" y1="18" x2="42" y2="96" stroke="var(--brand-primary)" strokeWidth="2.5" />
          <line x1="42" y1="96" x2="188" y2="96" stroke="var(--accent-amber)" strokeWidth="2.5" />
          <line x1="42" y1="42" x2="142" y2="42" stroke="var(--border-subtle)" strokeDasharray="4 3" strokeWidth="1.5" />
          <line x1="142" y1="42" x2="142" y2="96" stroke="var(--border-subtle)" strokeDasharray="4 3" strokeWidth="1.5" />
          <circle cx="142" cy="42" r="6" fill="var(--accent-amber)" />
          <text x="150" y="38" fontSize="11" fontWeight="800" fill="var(--text-primary)">(x, y)</text>
          <text x="34" y="108" fontSize="10" fontWeight="700" fill="var(--text-secondary)">O(0,0)</text>
          <text x="118" y="112" textAnchor="middle" fontSize="10" fontWeight="800" fill="var(--accent-amber)">
            {lang === 'bm' ? '1. Mengufuk (x) →' : '1. Across (x) →'}
          </text>
          <text x="20" y="58" textAnchor="middle" fontSize="10" fontWeight="800" fill="var(--brand-strong)" transform="rotate(-90 20 58)">
            {lang === 'bm' ? '2. Naik (y) ↑' : '2. Up (y) ↑'}
          </text>

          {/* Ratio Visual */}
          <rect x="224" y="18" width="180" height="86" rx="10" fill="var(--bg-subtle)" stroke="var(--border-subtle)" strokeWidth="1.5" />
          <text x="314" y="38" textAnchor="middle" fontSize="11" fontWeight="800" fill="var(--text-primary)">
            {lang === 'bm' ? 'Nisbah 2 : 3' : 'Ratio 2 : 3'}
          </text>
          {[0, 1].map((i) => (
            <rect key={`a-${i}`} x={246 + i * 24} y="50" width="18" height="18" rx="4" fill="var(--brand-primary)" />
          ))}
          <text x="298" y="64" fontSize="12" fontWeight="800" fill="var(--text-secondary)">:</text>
          {[0, 1, 2].map((i) => (
            <rect key={`b-${i}`} x={310 + i * 24} y="50" width="18" height="18" rx="4" fill="var(--accent-amber)" />
          ))}
          <text x="314" y="90" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--brand-strong)">
            {lang === 'bm' ? 'Darab / Bahagi dengan nilai sama' : 'Scale both sides equally'}
          </text>
        </svg>
      );

    case 'data':
      return (
        <svg
          viewBox="0 0 420 128"
          className="w-full max-w-lg mx-auto"
          role="img"
          aria-label={lang === 'bm' ? 'Diagram Mod, Min, Julat dan Kebolehjadian' : 'Mode, Mean, Range and Likelihood Diagram'}
        >
          {/* Mini Bar Chart */}
          <line x1="24" y1="92" x2="180" y2="92" stroke="var(--border-subtle)" strokeWidth="2" />
          {[30, 56, 56, 22].map((h, i) => (
            <rect
              key={i}
              x={34 + i * 34}
              y={92 - h}
              width="22"
              height={h}
              rx="4"
              fill={i === 1 || i === 2 ? 'var(--accent-amber)' : 'var(--brand-primary)'}
            />
          ))}
          <text x="102" y="110" textAnchor="middle" fontSize="10" fontWeight="800" fill="var(--text-primary)">
            {lang === 'bm' ? 'Mod = Paling Kerap' : 'Mode = Most Frequent'}
          </text>

          {/* Mean / Range / Likelihood summary */}
          <rect x="200" y="14" width="204" height="96" rx="10" fill="var(--bg-subtle)" stroke="var(--border-subtle)" strokeWidth="1.5" />
          <text x="302" y="34" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="var(--brand-strong)">
            {lang === 'bm' ? 'Min = Jumlah ÷ Bilangan' : 'Mean = Sum ÷ Count'}
          </text>
          <text x="302" y="54" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="var(--accent-amber)">
            {lang === 'bm' ? 'Julat = Maks − Min' : 'Range = Max − Min'}
          </text>
          <line x1="220" y1="74" x2="384" y2="74" stroke="var(--border-subtle)" strokeWidth="3" strokeLinecap="round" />
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={i} cx={224 + i * 39} cy="74" r="5" fill={i === 4 ? 'var(--brand-primary)' : i === 0 ? 'var(--danger)' : 'var(--accent-amber)'} />
          ))}
          <text x="302" y="96" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--text-secondary)">
            {lang === 'bm' ? '0% Mustahil → 100% Pasti' : '0% Impossible → 100% Certain'}
          </text>
        </svg>
      );
  }
}

export function ChapterVisualGuide({ strandId, year, lang, compact }: ChapterVisualGuideProps) {
  const titleMap: Record<StrandId, { bm: string; en: string }> = {
    numbers:
      year <= 2
        ? { bm: 'Peta Visual Puluh & Sa', en: 'Tens & Ones Visual Map' }
        : { bm: 'Peta Visual Nombor & Operasi', en: 'Numbers & Operations Visual Map' },
    fractions:
      year === 1
        ? { bm: 'Peta Visual Pecahan: 1/2 & 1/4', en: 'Fractions Visual Map: Halves & Quarters' }
        : { bm: 'Peta Visual Pecahan, Perpuluhan & Peratus', en: 'Fractions, Decimals & % Visual Map' },
    money: { bm: 'Peta Visual Wang & Kewangan', en: 'Money & Financial Visual Map' },
    time: { bm: 'Peta Visual Masa & Waktu', en: 'Time & Duration Visual Map' },
    measurement: { bm: 'Peta Visual Sukatan & Unit', en: 'Measurement & Units Visual Map' },
    geometry: { bm: 'Peta Visual Ruang & Geometri', en: 'Space & Geometry Visual Map' },
    coordinates: { bm: 'Peta Visual Koordinat & Nisbah', en: 'Coordinates & Ratio Visual Map' },
    data: { bm: 'Peta Visual Data & Kebolehjadian', en: 'Data & Likelihood Visual Map' },
  };

  return (
    <section className="rounded-2xl border border-[var(--brand-primary)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 font-display text-sm sm:text-base font-bold text-[var(--text-primary)]">
          <Eye className="h-4 w-4 text-[var(--brand-primary)]" />
          {titleMap[strandId][lang]}
        </h3>
        <span className="rounded-md bg-[var(--brand-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--brand-strong)]">
          {lang === 'bm' ? `Tahun ${year}` : `Year ${year}`}
        </span>
      </div>
      <div className={`rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] ${compact ? 'p-2.5' : 'p-3 sm:p-4'}`}>
        <StrandDiagramSvg strandId={strandId} year={year} lang={lang} />
      </div>
    </section>
  );
}

export function TipVisualBadge({ kind, strandId, lang, year }: TipVisualBadgeProps) {
  if (kind === 'mistake') {
    return (
      <div className="grid grid-cols-2 gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 text-[11px] font-bold">
        <div className="flex items-center gap-1.5 rounded-lg bg-[var(--danger-soft)] px-2.5 py-1.5 text-[var(--danger)]">
          <span>✗</span>
          <span>{lang === 'bm' ? 'Elak Silap Ini' : 'Avoid Trap'}</span>
        </div>
        <div className="flex items-center gap-1.5 rounded-lg bg-[var(--brand-soft)] px-2.5 py-1.5 text-[var(--brand-strong)]">
          <span>✓</span>
          <span>{lang === 'bm' ? 'Cara Betul' : 'Right Way'}</span>
        </div>
      </div>
    );
  }

  if (kind === 'kbat') {
    const steps =
      lang === 'bm'
        ? ['Data', 'Model', 'Semak']
        : ['Data', 'Model', 'Check'];
    return (
      <div className="flex items-center justify-between gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-[11px] font-bold">
        <Sparkles className="h-3.5 w-3.5 shrink-0 text-[var(--accent-amber)]" />
        <div className="flex flex-1 items-center justify-center gap-1.5">
          {steps.map((s, idx) => (
            <span key={s} className="inline-flex items-center gap-1">
              <span className="rounded-md bg-[var(--accent-amber-soft)] px-2 py-0.5 text-[var(--accent-amber)]">
                {s}
              </span>
              {idx < steps.length - 1 && <span className="text-[var(--text-secondary)]">→</span>}
            </span>
          ))}
        </div>
      </div>
    );
  }

  const cueMap: Record<StrandId, { bm: string; en: string }> = {
    numbers: { bm: 'Kumpul / Nilai Tempat', en: 'Group / Place Value' },
    fractions:
      year === 1
        ? { bm: 'Bahagian Sama Besar', en: 'Equal Parts' }
        : { bm: 'Samakan Penyebut', en: 'Equal Parts First' },
    money: { bm: 'Jajar Titik RM.sen', en: 'Align RM.sen Dot' },
    time: { bm: '1 Jam = 60 Minit', en: '1 Hr = 60 Mins' },
    measurement: { bm: 'Semak Unit (× / ÷)', en: 'Check Units (× / ÷)' },
    geometry: { bm: 'Lakar & Label Sisi', en: 'Sketch & Label' },
    coordinates: { bm: 'Mula (x) → Naik (y)', en: 'Across (x) → Up (y)' },
    data: { bm: 'Susun Data Dahulu', en: 'Sort Data First' },
  };

  return (
    <div className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-[11px] font-bold text-[var(--brand-strong)]">
      <Layers className="h-3.5 w-3.5 shrink-0 text-[var(--brand-primary)]" />
      <span>{cueMap[strandId][lang]}</span>
    </div>
  );
}
