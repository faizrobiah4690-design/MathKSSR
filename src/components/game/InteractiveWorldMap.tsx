import type { KeyboardEvent } from 'react';
import { isStageUnlocked } from '../../data/questWorlds';
import { pickText } from '../../i18n/ui';
import type { Lang, QuestProgress, QuestWorld, WorldId } from '../../types/math';
import { PlayerAvatar } from './PlayerAvatar';

interface InteractiveWorldMapProps {
  worlds: QuestWorld[];
  questProgress: QuestProgress;
  activeWorldId: WorldId;
  lang: Lang;
  onSelectWorld: (worldId: WorldId) => void;
}

interface MapNodeCoord {
  worldId: WorldId;
  x: number;
  y: number;
}

const VIEW_W = 760;
const VIEW_H = 310;

const NODE_COORDS: MapNodeCoord[] = [
  { worldId: 0, x: 78, y: 222 },
  { worldId: 1, x: 178, y: 128 },
  { worldId: 2, x: 282, y: 222 },
  { worldId: 3, x: 386, y: 118 },
  { worldId: 4, x: 488, y: 218 },
  { worldId: 5, x: 588, y: 122 },
  { worldId: 6, x: 682, y: 192 },
];

const TRAIL_PATH =
  'M 78 222 C 122 222, 134 128, 178 128 C 228 128, 232 222, 282 222 C 334 222, 336 118, 386 118 C 438 118, 438 218, 488 218 C 538 218, 538 122, 588 122 C 636 122, 636 192, 682 192';

function LockGlyph({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x - 6}, ${y - 7})`} aria-hidden="true">
      <path d="M3 6 V4 A3 3 0 0 1 9 4 V6" stroke="var(--text-secondary)" strokeWidth="1.8" fill="none" />
      <rect x="1" y="6" width="10" height="8" rx="2" fill="var(--bg-subtle)" stroke="var(--text-secondary)" strokeWidth="1.6" />
    </g>
  );
}

function CastleGlyph({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g transform={`translate(${x - 10}, ${y - 11})`} aria-hidden="true">
      <path
        d="M2 16 V7 H5 V9 H8 V4 H12 V9 H15 V7 H18 V16 Z"
        fill={color}
        opacity="0.9"
      />
      <rect x="8.5" y="11" width="3" height="5" rx="1" fill="var(--bg-surface)" />
    </g>
  );
}

function StarGlyph({ cx, cy, filled }: { cx: number; cy: number; filled: boolean }) {
  return (
    <path
      d={`M ${cx} ${cy - 5} L ${cx + 1.5} ${cy - 1.6} L ${cx + 5} ${cy - 1.2} L ${cx + 2.4} ${cy + 1.2} L ${cx + 3.1} ${cy + 4.8} L ${cx} ${cy + 2.9} L ${cx - 3.1} ${cy + 4.8} L ${cx - 2.4} ${cy + 1.2} L ${cx - 5} ${cy - 1.2} L ${cx - 1.5} ${cy - 1.6} Z`}
      fill={filled ? 'var(--accent-amber)' : 'var(--border-subtle)'}
      aria-hidden="true"
    />
  );
}

export function InteractiveWorldMap({
  worlds,
  questProgress,
  activeWorldId,
  lang,
  onSelectWorld,
}: InteractiveWorldMapProps) {
  const handleKeyDown = (e: KeyboardEvent<SVGGElement>, worldId: WorldId) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelectWorld(worldId);
    }
  };

  const avatarWorldId: WorldId = activeWorldId;
  const avatarCoord =
    NODE_COORDS.find((c) => c.worldId === avatarWorldId) ?? NODE_COORDS[0];

  const totalStarsAll = worlds.reduce(
    (sum, w) =>
      sum + w.stages.reduce((ws, s) => ws + (questProgress.stageStars[s.id] ?? 0), 0),
    0
  );
  const maxStarsAll = worlds.reduce((sum, w) => sum + w.stages.length * 3, 0);

  return (
    <section
      aria-label={lang === 'bm' ? 'Peta Pengembaraan 7 Dunia' : '7-World Adventure Map'}
      className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 shadow-[var(--shadow-sm)] sm:p-4"
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-1">
        <div>
          <h2 className="font-display text-base font-bold text-[var(--text-primary)] sm:text-lg">
            {lang === 'bm' ? 'Peta Pulau MathQuest' : 'MathQuest Island Trail'}
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            {lang === 'bm'
              ? 'Ketik mana-mana pulau untuk membuka cabaran dunia tersebut.'
              : 'Tap any island node to jump to that world challenge.'}
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--accent-amber-soft)] px-3 py-1 text-xs font-bold text-[var(--accent-amber)] tabular-nums">
          <span>{totalStarsAll}/{maxStarsAll}</span>
          <span>{lang === 'bm' ? 'Bintang' : 'Stars'}</span>
        </div>
      </div>

      <div className="relative w-full overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]">
        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          className="block h-auto w-full select-none"
          role="group"
          aria-label={lang === 'bm' ? 'Laluan pulau 7 dunia' : 'Seven world island trail'}
        >
          {/* Decorative soft clouds & rolling hills */}
          <ellipse cx="145" cy="54" rx="46" ry="15" fill="var(--bg-surface)" opacity="0.65" />
          <ellipse cx="170" cy="48" rx="30" ry="13" fill="var(--bg-surface)" opacity="0.7" />
          <ellipse cx="485" cy="48" rx="52" ry="16" fill="var(--bg-surface)" opacity="0.6" />
          <ellipse cx="660" cy="64" rx="40" ry="13" fill="var(--bg-surface)" opacity="0.55" />

          {/* Gentle terrain contour bands */}
          <path
            d="M 0 250 Q 190 212 380 245 T 760 228 L 760 310 L 0 310 Z"
            fill="var(--brand-soft)"
            opacity="0.75"
          />
          <path
            d="M 0 278 Q 220 256 440 276 T 760 264 L 760 310 L 0 310 Z"
            fill="var(--border-subtle)"
            opacity="0.45"
          />

          {/* Winding dotted water/land bushes */}
          <circle cx="122" cy="182" r="10" fill="var(--brand-soft)" stroke="var(--border-subtle)" strokeWidth="1.5" />
          <circle cx="236" cy="158" r="8" fill="var(--brand-soft)" stroke="var(--border-subtle)" strokeWidth="1.5" />
          <circle cx="336" cy="176" r="11" fill="var(--accent-amber-soft)" opacity="0.7" />
          <circle cx="442" cy="166" r="9" fill="var(--brand-soft)" stroke="var(--border-subtle)" strokeWidth="1.5" />
          <circle cx="536" cy="174" r="10" fill="var(--brand-soft)" stroke="var(--border-subtle)" strokeWidth="1.5" />
          <circle cx="634" cy="144" r="8" fill="var(--accent-amber-soft)" opacity="0.7" />

          {/* Trail base & dashed stepping line */}
          <path
            d={TRAIL_PATH}
            stroke="var(--bg-surface)"
            strokeWidth="18"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d={TRAIL_PATH}
            stroke="var(--brand-primary)"
            strokeWidth="4"
            strokeDasharray="10 10"
            strokeLinecap="round"
            fill="none"
            opacity="0.65"
          />

          {/* 7 Island Nodes */}
          {worlds.map((world) => {
            const coord = NODE_COORDS.find((c) => c.worldId === world.id) ?? NODE_COORDS[0];
            const starsEarned = world.stages.reduce(
              (sum, s) => sum + (questProgress.stageStars[s.id] ?? 0),
              0
            );
            const maxStars = world.stages.length * 3;
            const unlocked = world.stages.some((s) => isStageUnlocked(s.id, questProgress));
            const cleared =
              world.stages.length > 0 &&
              world.stages.every((s) => (questProgress.stageStars[s.id] ?? 0) >= 1);
            const isActive = activeWorldId === world.id;
            const isCastle = world.id === 6;

            const fillColor = isActive
              ? 'var(--brand-primary)'
              : cleared
                ? 'var(--brand-soft)'
                : unlocked
                  ? 'var(--bg-surface)'
                  : 'var(--bg-subtle)';
            const strokeColor = isActive
              ? 'var(--brand-strong)'
              : isCastle && unlocked
                ? 'var(--accent-amber)'
                : unlocked
                  ? 'var(--brand-primary)'
                  : 'var(--border-subtle)';
            const shortLabel =
              world.id === 0
                ? lang === 'bm'
                  ? 'Asas'
                  : 'Start'
                : lang === 'bm'
                  ? `T${world.id}`
                  : `Y${world.id}`;
            const statusText = cleared
              ? lang === 'bm'
                ? 'Selesai'
                : 'Cleared'
              : unlocked
                ? lang === 'bm'
                  ? 'Terbuka'
                  : 'Unlocked'
                : lang === 'bm'
                  ? 'Terkunci'
                  : 'Locked';
            const ariaLabel = `${pickText(world.title, lang)} (${starsEarned}/${maxStars} ${
              lang === 'bm' ? 'bintang' : 'stars'
            }, ${statusText})`;

            return (
              <g key={world.id}>
                <g
                  role="button"
                  tabIndex={0}
                  aria-label={ariaLabel}
                  aria-pressed={isActive}
                  onClick={() => onSelectWorld(world.id)}
                  onKeyDown={(e) => handleKeyDown(e, world.id)}
                  className="cursor-pointer outline-none"
                  style={{ transformOrigin: `${coord.x}px ${coord.y}px` }}
                >
                  {/* Island base shadow plate */}
                  <ellipse
                    cx={coord.x}
                    cy={coord.y + 24}
                    rx="36"
                    ry="12"
                    fill={isActive ? 'var(--brand-soft)' : 'var(--border-subtle)'}
                    opacity={isActive ? 0.95 : 0.6}
                  />

                  {/* Active pulse ring */}
                  {isActive && (
                    <circle
                      cx={coord.x}
                      cy={coord.y}
                      r="35"
                      fill="none"
                      stroke="var(--accent-amber)"
                      strokeWidth="3"
                      strokeDasharray="6 4"
                      className="quest-pulse-ring"
                    />
                  )}

                  {/* Main node circle */}
                  <circle
                    cx={coord.x}
                    cy={coord.y}
                    r={isCastle ? 29 : 26}
                    fill={fillColor}
                    stroke={strokeColor}
                    strokeWidth={isActive ? 4 : 3}
                  />

                  {/* Node center icon content (non-text glyphs only) */}
                  {!unlocked ? (
                    <LockGlyph x={coord.x} y={coord.y} />
                  ) : isCastle ? (
                    <CastleGlyph
                      x={coord.x}
                      y={coord.y}
                      color={isActive ? 'var(--bg-surface)' : 'var(--accent-amber)'}
                    />
                  ) : null}

                  {/* Mini stars chip below node */}
                  <rect
                    x={coord.x - 28}
                    y={coord.y + 30}
                    width="56"
                    height="20"
                    rx="10"
                    fill="var(--bg-surface)"
                    stroke={cleared ? 'var(--accent-amber)' : 'var(--border-subtle)'}
                    strokeWidth="1.5"
                  />
                  <StarGlyph cx={coord.x - 16} cy={coord.y + 40} filled={starsEarned >= 1} />

                  {/* Recommended marker dot */}
                  {questProgress.recommendedWorld === world.id && !isActive && (
                    <circle
                      cx={coord.x + 20}
                      cy={coord.y - 20}
                      r="6"
                      fill="var(--accent-amber)"
                      stroke="var(--bg-surface)"
                      strokeWidth="2"
                    />
                  )}
                </g>

                {/* Visual labels outside role="button" to satisfy WCAG 2.5.3 label-content-name-mismatch */}
                <g aria-hidden="true" style={{ pointerEvents: 'none' }}>
                  {unlocked && !isCastle && (
                    <text
                      x={coord.x}
                      y={coord.y + 6}
                      textAnchor="middle"
                      fontSize="16"
                      fontWeight="800"
                      fill={isActive ? 'var(--bg-surface)' : 'var(--text-primary)'}
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {world.id}
                    </text>
                  )}

                  <text
                    x={coord.x + 6}
                    y={coord.y + 44}
                    textAnchor="middle"
                    fontSize="10.5"
                    fontWeight="700"
                    fill="var(--text-primary)"
                    className="tabular-nums"
                  >
                    {starsEarned}/{maxStars}
                  </text>

                  {/* Short world pill label below stars */}
                  <text
                    x={coord.x}
                    y={coord.y + 65}
                    textAnchor="middle"
                    fontSize="11.5"
                    fontWeight="700"
                    fill={isActive ? 'var(--brand-strong)' : 'var(--text-secondary)'}
                  >
                    {shortLabel}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>

        {/* Avatar standing above the active world node */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-full transition-transform duration-300"
          style={{
            left: `${(avatarCoord.x / VIEW_W) * 100}%`,
            top: `${((avatarCoord.y - 22) / VIEW_H) * 100}%`,
          }}
        >
          <div className="drop-shadow-sm">
            <PlayerAvatar
              avatarId={questProgress.avatarId}
              size={40}
              mood="cheer"
              crowned={totalStarsAll >= maxStarsAll && maxStarsAll > 0}
              className="h-8 w-8 sm:h-11 sm:w-11"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
