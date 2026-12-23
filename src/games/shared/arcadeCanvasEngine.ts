export type ArcadeStageTheme =
  | 'orchard'
  | 'observatory'
  | 'vault'
  | 'labyrinth'
  | 'kampung'
  | 'tikar'
  | 'logic-tower'
  | 'lightning-dojo'
  | 'coliseum';

export type ParticleStyle = 'spark' | 'star' | 'confetti' | 'petal';

export interface ArcadeStageFxHandle {
  burst: (
    normX: number,
    normY: number,
    color?: string,
    count?: number,
    style?: ParticleStyle
  ) => void;
  shockwave: (normX: number, normY: number, color?: string) => void;
  floatText: (normX: number, normY: number, text: string, color?: string) => void;
  shake: (trauma: number) => void;
  triggerHitstop: (ms?: number) => void;
  setFever: (active: boolean) => void;
  setDanger: (active: boolean) => void;
  setTheme: (theme: ArcadeStageTheme) => void;
  setIntensity: (level: number) => void;
  setDark: (dark: boolean) => void;
  destroy: () => void;
}

export interface ArcadeStageEngineOptions {
  theme: ArcadeStageTheme;
  dark?: boolean;
  fever?: boolean;
  danger?: boolean;
  intensity?: number;
}

export const FIXED_DT = 1 / 60;
export const MAX_DT = 0.05;
export const MAX_PARTICLES = 96;
export const MAX_SHOCKWAVES = 12;
export const MAX_FLOATING_TEXTS = 16;

const AMBIENT_COUNT = 28;
const MAX_DPR = 2;

export function stepFixedAccumulator(
  acc: number,
  rawDt: number,
  fixedDt: number,
  stepFn: (dt: number) => void
): number {
  if (!Number.isFinite(fixedDt) || fixedDt <= 0) return acc;
  if (!Number.isFinite(rawDt) || rawDt <= 0) return acc;
  const clamped = Math.min(rawDt, MAX_DT);
  let nextAcc = acc + clamped;
  while (nextAcc + 1e-9 >= fixedDt) {
    stepFn(fixedDt);
    nextAcc = Math.max(0, nextAcc - fixedDt);
  }
  return nextAcc;
}

interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  rotation: number;
  spin: number;
  color: string;
  style: ParticleStyle;
}

interface Shockwave {
  active: boolean;
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
}

interface FloatingText {
  active: boolean;
  x: number;
  y: number;
  vy: number;
  life: number;
  maxLife: number;
  text: string;
  color: string;
}

interface AmbientMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  alpha: number;
}

interface ThemePalette {
  bgTopLight: string;
  bgBotLight: string;
  bgTopDark: string;
  bgBotDark: string;
  accentLight: string;
  accentDark: string;
  accent2Light: string;
  accent2Dark: string;
  moteLight: string;
  moteDark: string;
}

const THEME_PALETTES: Record<ArcadeStageTheme, ThemePalette> = {
  orchard: {
    bgTopLight: '#F4FBE9',
    bgBotLight: '#E1F2D8',
    bgTopDark: '#0D2118',
    bgBotDark: '#122E20',
    accentLight: '#2F855A',
    accentDark: '#38B27A',
    accent2Light: '#D97706',
    accent2Dark: '#F6AD55',
    moteLight: '#68A357',
    moteDark: '#6EE7B7',
  },
  observatory: {
    bgTopLight: '#EDF3FB',
    bgBotLight: '#DCE7F6',
    bgTopDark: '#091224',
    bgBotDark: '#11213A',
    accentLight: '#2B6CB0',
    accentDark: '#63B3ED',
    accent2Light: '#B7791F',
    accent2Dark: '#F6E05E',
    moteLight: '#3B82F6',
    moteDark: '#93C5FD',
  },
  vault: {
    bgTopLight: '#F7F4EC',
    bgBotLight: '#EAE3D2',
    bgTopDark: '#121B17',
    bgBotDark: '#1D2922',
    accentLight: '#0F766E',
    accentDark: '#2DD4BF',
    accent2Light: '#B45309',
    accent2Dark: '#F59E0B',
    moteLight: '#0D9488',
    moteDark: '#5EEAD4',
  },
  labyrinth: {
    bgTopLight: '#EEF6F1',
    bgBotLight: '#DCECE2',
    bgTopDark: '#0C1C16',
    bgBotDark: '#162C23',
    accentLight: '#087246',
    accentDark: '#34D399',
    accent2Light: '#924D00',
    accent2Dark: '#FBBF24',
    moteLight: '#059669',
    moteDark: '#6EE7B7',
  },
  kampung: {
    bgTopLight: '#FDF6E7',
    bgBotLight: '#F2E5C6',
    bgTopDark: '#1A1610',
    bgBotDark: '#262015',
    accentLight: '#B45309',
    accentDark: '#F59E0B',
    accent2Light: '#087246',
    accent2Dark: '#34D399',
    moteLight: '#D97706',
    moteDark: '#FCD34D',
  },
  tikar: {
    bgTopLight: '#FAF5EB',
    bgBotLight: '#EFE4D0',
    bgTopDark: '#161A14',
    bgBotDark: '#21261C',
    accentLight: '#8B5A2B',
    accentDark: '#D69E2E',
    accent2Light: '#087246',
    accent2Dark: '#48BB78',
    moteLight: '#B7791F',
    moteDark: '#F6E05E',
  },
  'logic-tower': {
    bgTopLight: '#F0F5F9',
    bgBotLight: '#DFEAEE',
    bgTopDark: '#0D1720',
    bgBotDark: '#152530',
    accentLight: '#0F766E',
    accentDark: '#2DD4BF',
    accent2Light: '#475569',
    accent2Dark: '#94A3B8',
    moteLight: '#0284C7',
    moteDark: '#38BDF8',
  },
  'lightning-dojo': {
    bgTopLight: '#FEF9EC',
    bgBotLight: '#F7EBD0',
    bgTopDark: '#14151B',
    bgBotDark: '#1F2029',
    accentLight: '#B45309',
    accentDark: '#FBBF24',
    accent2Light: '#C53030',
    accent2Dark: '#F87171',
    moteLight: '#D97706',
    moteDark: '#FDE047',
  },
  coliseum: {
    bgTopLight: '#F5F2EB',
    bgBotLight: '#E5EFE8',
    bgTopDark: '#101815',
    bgBotDark: '#182620',
    accentLight: '#087246',
    accentDark: '#2DD48F',
    accent2Light: '#924D00',
    accent2Dark: '#F5A623',
    moteLight: '#087246',
    moteDark: '#6EE7B7',
  },
};

function createNoopHandle(): ArcadeStageFxHandle {
  return {
    burst: () => {},
    shockwave: () => {},
    floatText: () => {},
    shake: () => {},
    triggerHitstop: () => {},
    setFever: () => {},
    setDanger: () => {},
    setTheme: () => {},
    setIntensity: () => {},
    setDark: () => {},
    destroy: () => {},
  };
}

function seededRand(index: number): number {
  const s = Math.sin(index * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function clamp(v: number, min: number, max: number): number {
  if (!Number.isFinite(v)) return min;
  return v < min ? min : v > max ? max : v;
}

function drawStarPath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  points: number
): void {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / points - Math.PI / 2;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

export function createArcadeStageEngine(
  canvas: HTMLCanvasElement,
  options: ArcadeStageEngineOptions
): ArcadeStageFxHandle {
  let ctx: CanvasRenderingContext2D | null = null;
  try {
    ctx = canvas.getContext('2d');
  } catch {
    ctx = null;
  }
  if (!ctx) return createNoopHandle();

  const context = ctx;

  let theme: ArcadeStageTheme = options.theme;
  let dark = Boolean(options.dark);
  let fever = Boolean(options.fever);
  let danger = Boolean(options.danger);
  let intensity = clamp(options.intensity ?? 1, 0, 2);

  let width = 1;
  let height = 1;
  let dpr = 1;

  let time = 0;
  let accumulator = 0;
  let lastFrameMs = 0;
  let rafId = 0;
  let destroyed = false;
  let paused = typeof document !== 'undefined' ? document.hidden : false;
  let blurred = false;

  let trauma = 0;
  let hitstopSec = 0;

  let reducedMotion = false;
  let motionQuery: MediaQueryList | null = null;
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotion = motionQuery.matches;
  }

  // Pre-allocated object pools (zero GC churn per frame)
  const particles: Particle[] = Array.from({ length: MAX_PARTICLES }, () => ({
    active: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    life: 0,
    maxLife: 0.6,
    size: 4,
    rotation: 0,
    spin: 0,
    color: '#2DD48F',
    style: 'spark',
  }));
  let particleCursor = 0;

  const shockwaves: Shockwave[] = Array.from({ length: MAX_SHOCKWAVES }, () => ({
    active: false,
    x: 0,
    y: 0,
    radius: 0,
    maxRadius: 80,
    life: 0,
    maxLife: 0.45,
    color: '#2DD48F',
  }));
  let shockwaveCursor = 0;

  const floatingTexts: FloatingText[] = Array.from({ length: MAX_FLOATING_TEXTS }, () => ({
    active: false,
    x: 0,
    y: 0,
    vy: -40,
    life: 0,
    maxLife: 0.9,
    text: '',
    color: '#087246',
  }));
  let floatCursor = 0;

  const motes: AmbientMote[] = Array.from({ length: AMBIENT_COUNT }, (_, i) => ({
    x: seededRand(i * 3 + 1),
    y: seededRand(i * 3 + 2),
    vx: (seededRand(i * 5 + 3) - 0.5) * 0.02,
    vy: -0.008 - seededRand(i * 7 + 4) * 0.022,
    size: 1.8 + seededRand(i * 11 + 5) * 3.4,
    phase: seededRand(i * 13 + 6) * Math.PI * 2,
    alpha: 0.22 + seededRand(i * 17 + 7) * 0.35,
  }));

  function syncSize(): void {
    if (destroyed) return;
    const rect = canvas.getBoundingClientRect();
    const cssW = Math.max(1, Math.round(rect.width || canvas.clientWidth || 1));
    const cssH = Math.max(1, Math.round(rect.height || canvas.clientHeight || 1));
    const nextDpr = Math.min(
      typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1,
      MAX_DPR
    );
    if (cssW !== width || cssH !== height || nextDpr !== dpr) {
      width = cssW;
      height = cssH;
      dpr = nextDpr;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    if (reducedMotion) {
      render();
    }
  }

  function stepSimulation(dt: number): void {
    if (hitstopSec > 0 && !reducedMotion) {
      hitstopSec = Math.max(0, hitstopSec - dt);
      trauma = Math.max(0, trauma - dt * 1.1);
      return;
    }

    const speedFactor = (fever ? 1.55 : 1) * (0.65 + intensity * 0.35);
    time += dt * speedFactor;

    if (reducedMotion) {
      trauma = 0;
    } else {
      trauma = Math.max(0, trauma - dt * 2.2);
    }

    // Ambient motes
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      m.x += m.vx * dt * speedFactor;
      m.y += m.vy * dt * speedFactor;
      if (m.y < -0.05) {
        m.y = 1.05;
        m.x = (m.x + 0.37) % 1;
      }
      if (m.x < -0.05) m.x = 1.05;
      else if (m.x > 1.05) m.x = -0.05;
    }

    // Particles
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (!p.active) continue;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        continue;
      }
      const gravity = p.style === 'petal' ? 38 : p.style === 'confetti' ? 165 : 220;
      const drag = p.style === 'petal' ? 0.96 : 0.98;
      p.vx *= drag;
      p.vy = p.vy * drag + gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.style === 'petal') {
        p.x += Math.sin(time * 3 + i) * 14 * dt;
      }
      p.rotation += p.spin * dt;
    }

    // Shockwaves
    for (let i = 0; i < shockwaves.length; i++) {
      const sw = shockwaves[i];
      if (!sw.active) continue;
      sw.life += dt;
      if (sw.life >= sw.maxLife) {
        sw.active = false;
        continue;
      }
      const t = sw.life / sw.maxLife;
      const easeOut = 1 - (1 - t) * (1 - t);
      sw.radius = sw.maxRadius * easeOut;
    }

    // Floating texts
    for (let i = 0; i < floatingTexts.length; i++) {
      const ft = floatingTexts[i];
      if (!ft.active) continue;
      ft.life += dt;
      if (ft.life >= ft.maxLife) {
        ft.active = false;
        continue;
      }
      ft.y += ft.vy * dt;
      ft.vy *= 0.95;
    }
  }

  function renderBackdrop(pal: ThemePalette): void {
    const grad = context.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, dark ? pal.bgTopDark : pal.bgTopLight);
    grad.addColorStop(1, dark ? pal.bgBotDark : pal.bgBotLight);
    context.fillStyle = grad;
    context.fillRect(0, 0, width, height);

    const accent = dark ? pal.accentDark : pal.accentLight;
    const accent2 = dark ? pal.accent2Dark : pal.accent2Light;
    const alphaBase = dark ? 0.14 : 0.11;

    context.save();
    switch (theme) {
      case 'orchard': {
        // Gentle sunbeam glow
        const sunGrad = context.createRadialGradient(
          width * 0.82,
          height * 0.16,
          10,
          width * 0.82,
          height * 0.16,
          Math.max(width, height) * 0.55
        );
        sunGrad.addColorStop(0, dark ? 'rgba(246, 224, 94, 0.14)' : 'rgba(245, 158, 11, 0.16)');
        sunGrad.addColorStop(1, 'rgba(0,0,0,0)');
        context.fillStyle = sunGrad;
        context.fillRect(0, 0, width, height);

        // Rolling orchard hills
        context.globalAlpha = dark ? 0.22 : 0.16;
        context.fillStyle = accent;
        context.beginPath();
        context.moveTo(0, height);
        context.quadraticCurveTo(
          width * 0.28,
          height * (0.72 + Math.sin(time * 0.35) * 0.015),
          width * 0.6,
          height * 0.84
        );
        context.quadraticCurveTo(width * 0.85, height * 0.92, width, height * 0.78);
        context.lineTo(width, height);
        context.closePath();
        context.fill();

        context.globalAlpha = dark ? 0.16 : 0.1;
        context.fillStyle = accent2;
        context.beginPath();
        context.moveTo(0, height);
        context.quadraticCurveTo(width * 0.35, height * 0.92, width * 0.72, height * 0.8);
        context.quadraticCurveTo(width * 0.9, height * 0.74, width, height * 0.86);
        context.lineTo(width, height);
        context.closePath();
        context.fill();
        break;
      }

      case 'observatory': {
        // Twinkling constellation web
        context.strokeStyle = accent;
        context.lineWidth = 1;
        context.globalAlpha = dark ? 0.18 : 0.12;
        context.beginPath();
        for (let i = 0; i < 8; i++) {
          const sx = (0.08 + seededRand(i * 19 + 1) * 0.84) * width;
          const sy = (0.08 + seededRand(i * 23 + 2) * 0.78) * height;
          if (i === 0) context.moveTo(sx, sy);
          else if (i % 3 !== 0) context.lineTo(sx, sy);
          else context.moveTo(sx, sy);
        }
        context.stroke();

        // Stars
        for (let i = 0; i < 18; i++) {
          const sx = (0.04 + seededRand(i * 29 + 3) * 0.92) * width;
          const sy = (0.04 + seededRand(i * 31 + 4) * 0.86) * height;
          const pulse = reducedMotion ? 1 : 0.55 + 0.45 * Math.sin(time * 2 + i);
          context.globalAlpha = (dark ? 0.45 : 0.25) * pulse;
          context.fillStyle = i % 4 === 0 ? accent2 : accent;
          context.beginPath();
          context.arc(sx, sy, 1.5 + (i % 3) * 0.8, 0, Math.PI * 2);
          context.fill();
        }
        break;
      }

      case 'vault': {
        // Precision geometric diamond lattice
        const step = Math.max(44, Math.min(72, width / 11));
        context.strokeStyle = accent;
        context.lineWidth = 1;
        context.globalAlpha = dark ? 0.12 : 0.08;
        const drift = reducedMotion ? 0 : (time * 6) % step;
        for (let x = -step; x < width + step * 2; x += step) {
          context.beginPath();
          context.moveTo(x + drift * 0.5, 0);
          context.lineTo(x + drift * 0.5 - height * 0.35, height);
          context.stroke();
        }
        // Subtle corner vault arcs
        context.globalAlpha = alphaBase;
        context.strokeStyle = accent2;
        context.lineWidth = 1.5;
        context.beginPath();
        context.arc(width * 0.5, height * 0.5, Math.min(width, height) * 0.42, 0, Math.PI * 2);
        context.stroke();
        break;
      }

      case 'labyrinth': {
        // Diagonal light shafts + stepped ruins horizon
        const shaftGrad = context.createLinearGradient(0, 0, width * 0.7, height);
        shaftGrad.addColorStop(0, dark ? 'rgba(52,211,153,0.12)' : 'rgba(8,114,70,0.09)');
        shaftGrad.addColorStop(1, 'rgba(0,0,0,0)');
        context.fillStyle = shaftGrad;
        context.fillRect(0, 0, width, height);

        context.fillStyle = accent;
        context.globalAlpha = dark ? 0.13 : 0.08;
        const blocks = 6;
        const bw = width / blocks;
        for (let i = 0; i < blocks; i++) {
          const bh = (0.1 + ((i * 7) % 4) * 0.045) * height;
          context.fillRect(i * bw, height - bh, bw - 3, bh);
        }
        break;
      }

      case 'kampung': {
        // Warm horizon lantern glow + subtle swaying palm silhouette
        const glow = context.createRadialGradient(
          width * 0.5,
          height * 0.92,
          20,
          width * 0.5,
          height * 0.92,
          Math.max(width, height) * 0.65
        );
        glow.addColorStop(0, dark ? 'rgba(245,158,11,0.18)' : 'rgba(217,119,6,0.16)');
        glow.addColorStop(1, 'rgba(0,0,0,0)');
        context.fillStyle = glow;
        context.fillRect(0, 0, width, height);

        // Wooden deck planks at bottom
        context.strokeStyle = accent;
        context.lineWidth = 1;
        context.globalAlpha = dark ? 0.14 : 0.1;
        const plankY = height * 0.86;
        context.beginPath();
        context.moveTo(0, plankY);
        context.lineTo(width, plankY);
        context.stroke();
        for (let x = 0; x < width; x += 38) {
          context.beginPath();
          context.moveTo(x, plankY);
          context.lineTo(x - 14, height);
          context.stroke();
        }
        break;
      }

      case 'tikar': {
        // Woven mengkuang pandan diagonal weave
        const cell = 36;
        context.strokeStyle = accent;
        context.lineWidth = 1;
        context.globalAlpha = dark ? 0.1 : 0.075;
        for (let x = -height; x < width + height; x += cell) {
          context.beginPath();
          context.moveTo(x, 0);
          context.lineTo(x + height, height);
          context.stroke();

          context.beginPath();
          context.moveTo(x + height, 0);
          context.lineTo(x, height);
          context.stroke();
        }
        // Subtle diamond flower knots
        context.fillStyle = accent2;
        context.globalAlpha = dark ? 0.12 : 0.09;
        for (let gx = cell; gx < width; gx += cell * 2) {
          for (let gy = cell; gy < height; gy += cell * 2) {
            context.beginPath();
            context.arc(gx, gy, 2.5, 0, Math.PI * 2);
            context.fill();
          }
        }
        break;
      }

      case 'logic-tower': {
        // Crisp architectural grid
        const g = 40;
        context.strokeStyle = accent;
        context.lineWidth = 1;
        context.globalAlpha = dark ? 0.11 : 0.075;
        for (let x = 0; x < width; x += g) {
          context.beginPath();
          context.moveTo(x, 0);
          context.lineTo(x, height);
          context.stroke();
        }
        for (let y = 0; y < height; y += g) {
          context.beginPath();
          context.moveTo(0, y);
          context.lineTo(width, y);
          context.stroke();
        }
        // Moving prism beam
        const beamX = reducedMotion
          ? width * 0.35
          : ((Math.sin(time * 0.35) + 1) * 0.5) * width;
        const beamGrad = context.createLinearGradient(beamX - 80, 0, beamX + 80, 0);
        beamGrad.addColorStop(0, 'rgba(0,0,0,0)');
        beamGrad.addColorStop(0.5, dark ? 'rgba(45,212,191,0.12)' : 'rgba(15,118,110,0.08)');
        beamGrad.addColorStop(1, 'rgba(0,0,0,0)');
        context.globalAlpha = 1;
        context.fillStyle = beamGrad;
        context.fillRect(beamX - 80, 0, 160, height);
        break;
      }

      case 'lightning-dojo': {
        // Diagonal dojo energy speed-lines
        context.strokeStyle = fever ? accent2 : accent;
        context.lineWidth = fever ? 2 : 1.25;
        const lines = fever ? 14 : 7;
        for (let i = 0; i < lines; i++) {
          const offset = reducedMotion ? i * 95 : ((i * 95 + time * (fever ? 210 : 60)) % (width + height));
          context.globalAlpha = fever ? (dark ? 0.16 : 0.12) : dark ? 0.09 : 0.06;
          context.beginPath();
          context.moveTo(offset - height * 0.35, 0);
          context.lineTo(offset, height);
          context.stroke();
        }
        break;
      }

      case 'coliseum': {
        // Twin arena spotlights
        const swing = reducedMotion ? 0 : Math.sin(time * 0.55) * width * 0.08;
        context.globalAlpha = dark ? 0.12 : 0.08;
        context.fillStyle = accent;
        context.beginPath();
        context.moveTo(width * 0.1, 0);
        context.lineTo(width * 0.35 + swing, height);
        context.lineTo(width * 0.55 + swing, height);
        context.closePath();
        context.fill();

        context.fillStyle = accent2;
        context.beginPath();
        context.moveTo(width * 0.9, 0);
        context.lineTo(width * 0.65 - swing, height);
        context.lineTo(width * 0.45 - swing, height);
        context.closePath();
        context.fill();

        // Arena arch rings
        context.strokeStyle = accent;
        context.lineWidth = 1.5;
        context.globalAlpha = dark ? 0.16 : 0.1;
        context.beginPath();
        context.arc(width * 0.5, height * 1.15, Math.max(width * 0.55, 220), Math.PI, Math.PI * 2);
        context.stroke();
        break;
      }
    }
    context.restore();
  }

  function renderMotes(pal: ThemePalette): void {
    const color = dark ? pal.moteDark : pal.moteLight;
    const count = Math.round(Math.min(AMBIENT_COUNT, AMBIENT_COUNT * (0.5 + intensity * 0.5)));
    context.save();
    context.fillStyle = color;
    for (let i = 0; i < count; i++) {
      const m = motes[i];
      const twinkle = reducedMotion ? 0.7 : 0.55 + 0.45 * Math.sin(time * 2.2 + m.phase);
      context.globalAlpha = m.alpha * twinkle * (fever ? 1.3 : 1);
      context.beginPath();
      context.arc(m.x * width, m.y * height, m.size, 0, Math.PI * 2);
      context.fill();
    }
    context.restore();
  }

  function renderStateOverlays(): void {
    if (fever) {
      const pulse = reducedMotion ? 0.18 : 0.14 + 0.08 * Math.sin(time * 5.2);
      const vg = context.createRadialGradient(
        width * 0.5,
        height * 0.5,
        Math.min(width, height) * 0.28,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.7
      );
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(
        1,
        dark ? `rgba(245, 166, 35, ${pulse})` : `rgba(146, 77, 0, ${pulse * 0.8})`
      );
      context.fillStyle = vg;
      context.fillRect(0, 0, width, height);
    }

    if (danger) {
      const pulse = reducedMotion ? 0.18 : 0.12 + 0.1 * Math.abs(Math.sin(time * 4.4));
      const vg = context.createRadialGradient(
        width * 0.5,
        height * 0.5,
        Math.min(width, height) * 0.25,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.7
      );
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(
        1,
        dark ? `rgba(248, 113, 113, ${pulse})` : `rgba(197, 48, 48, ${pulse * 0.85})`
      );
      context.fillStyle = vg;
      context.fillRect(0, 0, width, height);
    }
  }

  function renderFx(): void {
    // Shockwaves
    for (let i = 0; i < shockwaves.length; i++) {
      const sw = shockwaves[i];
      if (!sw.active) continue;
      const alpha = (1 - sw.life / sw.maxLife) * 0.65;
      context.save();
      context.globalAlpha = Math.max(0, alpha);
      context.strokeStyle = sw.color;
      context.lineWidth = Math.max(1.5, 4 * (1 - sw.life / sw.maxLife));
      context.beginPath();
      context.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
      context.stroke();
      context.restore();
    }

    // Particles
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (!p.active) continue;
      const alpha = 1 - p.life / p.maxLife;
      context.save();
      context.globalAlpha = Math.max(0, alpha);
      context.fillStyle = p.color;
      context.translate(p.x, p.y);
      context.rotate(p.rotation);
      if (p.style === 'star') {
        drawStarPath(context, 0, 0, p.size * 1.25, p.size * 0.5, 5);
        context.fill();
      } else if (p.style === 'confetti') {
        context.fillRect(-p.size, -p.size * 0.45, p.size * 2, p.size * 0.9);
      } else if (p.style === 'petal') {
        context.beginPath();
        context.ellipse(0, 0, p.size * 1.2, p.size * 0.55, 0, 0, Math.PI * 2);
        context.fill();
      } else {
        context.beginPath();
        context.arc(0, 0, p.size, 0, Math.PI * 2);
        context.fill();
      }
      context.restore();
    }

    // Floating texts
    context.save();
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.font = '800 18px "Bricolage Grotesque", system-ui, sans-serif';
    for (let i = 0; i < floatingTexts.length; i++) {
      const ft = floatingTexts[i];
      if (!ft.active) continue;
      const t = ft.life / ft.maxLife;
      const alpha = t < 0.7 ? 1 : (1 - t) / 0.3;
      context.globalAlpha = Math.max(0, alpha);
      context.fillStyle = dark ? '#0B1612' : '#FFFFFF';
      context.fillText(ft.text, ft.x + 1, ft.y + 1);
      context.fillStyle = ft.color;
      context.fillText(ft.text, ft.x, ft.y);
    }
    context.restore();
  }

  function render(): void {
    if (destroyed) return;
    const pal = THEME_PALETTES[theme];
    context.save();

    if (!reducedMotion && trauma > 0.001) {
      const mag = trauma * trauma * 10;
      const sx = (Math.sin(time * 57) * 0.6 + Math.cos(time * 83) * 0.4) * mag;
      const sy = (Math.cos(time * 61) * 0.6 + Math.sin(time * 97) * 0.4) * mag;
      context.translate(sx, sy);
    }

    renderBackdrop(pal);
    renderMotes(pal);
    renderStateOverlays();
    renderFx();
    context.restore();
  }

  function hasActiveFx(): boolean {
    for (let i = 0; i < particles.length; i++) if (particles[i].active) return true;
    for (let i = 0; i < shockwaves.length; i++) if (shockwaves[i].active) return true;
    for (let i = 0; i < floatingTexts.length; i++) if (floatingTexts[i].active) return true;
    return false;
  }

  function tick(nowMs: number): void {
    if (destroyed || paused || blurred) {
      rafId = 0;
      return;
    }

    if (lastFrameMs === 0) {
      lastFrameMs = nowMs;
    }
    const rawDt = Math.max(0, (nowMs - lastFrameMs) / 1000);
    lastFrameMs = nowMs;

    accumulator = stepFixedAccumulator(accumulator, rawDt, FIXED_DT, stepSimulation);
    render();

    if (reducedMotion && !hasActiveFx()) {
      rafId = 0;
      return;
    }
    rafId = requestAnimationFrame(tick);
  }

  function ensureLoop(): void {
    if (destroyed || paused || blurred) return;
    if (rafId === 0) {
      lastFrameMs = 0;
      rafId = requestAnimationFrame(tick);
    }
  }

  function onVisibilityChange(): void {
    paused = typeof document !== 'undefined' ? document.hidden : false;
    if (paused) {
      if (rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastFrameMs = 0;
    } else {
      ensureLoop();
    }
  }

  function onBlur(): void {
    blurred = true;
    if (rafId !== 0) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    lastFrameMs = 0;
  }

  function onFocus(): void {
    blurred = false;
    if (!paused) {
      ensureLoop();
    }
  }

  function onMotionChange(e: MediaQueryListEvent): void {
    reducedMotion = e.matches;
    if (reducedMotion) {
      trauma = 0;
      render();
    } else {
      ensureLoop();
    }
  }

  let resizeObserver: ResizeObserver | null = null;
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => syncSize());
    resizeObserver.observe(canvas);
  } else if (typeof window !== 'undefined') {
    window.addEventListener('resize', syncSize);
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', onVisibilityChange);
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('blur', onBlur);
    window.addEventListener('focus', onFocus);
  }
  if (motionQuery) {
    if (typeof motionQuery.addEventListener === 'function') {
      motionQuery.addEventListener('change', onMotionChange);
    }
  }

  syncSize();
  render();
  ensureLoop();

  return {
    burst(normX, normY, color, count = 14, style = 'spark') {
      if (destroyed) return;
      const cx = clamp(normX, 0, 1) * width;
      const cy = clamp(normY, 0, 1) * height;
      const pal = THEME_PALETTES[theme];
      const baseColor = color ?? (dark ? pal.accentDark : pal.accentLight);
      const n = reducedMotion ? Math.min(count, 6) : clamp(Math.round(count), 1, 32);

      for (let i = 0; i < n; i++) {
        const p = particles[particleCursor];
        particleCursor = (particleCursor + 1) % MAX_PARTICLES;
        const angle = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.45;
        const speed = (reducedMotion ? 35 : 85) + Math.random() * (reducedMotion ? 40 : 145);
        p.active = true;
        p.x = cx;
        p.y = cy;
        p.vx = Math.cos(angle) * speed;
        p.vy = Math.sin(angle) * speed - (style === 'petal' ? 20 : 65);
        p.life = 0;
        p.maxLife = 0.42 + Math.random() * 0.38;
        p.size = style === 'confetti' ? 4 + Math.random() * 3 : 3 + Math.random() * 3.5;
        p.rotation = Math.random() * Math.PI * 2;
        p.spin = (Math.random() - 0.5) * 9;
        p.color = baseColor;
        p.style = style;
      }
      ensureLoop();
    },

    shockwave(normX, normY, color) {
      if (destroyed) return;
      const pal = THEME_PALETTES[theme];
      const sw = shockwaves[shockwaveCursor];
      shockwaveCursor = (shockwaveCursor + 1) % MAX_SHOCKWAVES;
      sw.active = true;
      sw.x = clamp(normX, 0, 1) * width;
      sw.y = clamp(normY, 0, 1) * height;
      sw.radius = 6;
      sw.maxRadius = Math.max(58, Math.min(width, height) * 0.22);
      sw.life = 0;
      sw.maxLife = reducedMotion ? 0.25 : 0.46;
      sw.color = color ?? (dark ? pal.accent2Dark : pal.accent2Light);
      ensureLoop();
    },

    floatText(normX, normY, text, color) {
      if (destroyed || !text) return;
      const pal = THEME_PALETTES[theme];
      const ft = floatingTexts[floatCursor];
      floatCursor = (floatCursor + 1) % MAX_FLOATING_TEXTS;
      ft.active = true;
      ft.x = clamp(normX, 0.08, 0.92) * width;
      ft.y = clamp(normY, 0.08, 0.92) * height;
      ft.vy = reducedMotion ? -18 : -54;
      ft.life = 0;
      ft.maxLife = 0.85;
      ft.text = text;
      ft.color = color ?? (dark ? pal.accent2Dark : pal.accentLight);
      ensureLoop();
    },

    shake(amount) {
      if (destroyed || reducedMotion) {
        trauma = 0;
        return;
      }
      trauma = clamp(trauma + clamp(amount, 0, 1), 0, 1);
      ensureLoop();
    },

    triggerHitstop(ms = 40) {
      if (destroyed || reducedMotion) return;
      hitstopSec = Math.max(hitstopSec, clamp(ms, 0, 180) / 1000);
    },

    setFever(active) {
      if (fever === active) return;
      fever = active;
      if (reducedMotion) render();
      else ensureLoop();
    },

    setDanger(active) {
      if (danger === active) return;
      danger = active;
      if (reducedMotion) render();
      else ensureLoop();
    },

    setTheme(nextTheme) {
      if (theme === nextTheme) return;
      theme = nextTheme;
      render();
    },

    setIntensity(level) {
      intensity = clamp(level, 0, 2);
      if (reducedMotion) render();
    },

    setDark(nextDark) {
      if (dark === nextDark) return;
      dark = nextDark;
      render();
    },

    destroy() {
      if (destroyed) return;
      destroyed = true;
      if (rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (resizeObserver) {
        resizeObserver.disconnect();
        resizeObserver = null;
      } else if (typeof window !== 'undefined') {
        window.removeEventListener('resize', syncSize);
      }
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', onVisibilityChange);
      }
      if (typeof window !== 'undefined') {
        window.removeEventListener('blur', onBlur);
        window.removeEventListener('focus', onFocus);
      }
      if (motionQuery && typeof motionQuery.removeEventListener === 'function') {
        motionQuery.removeEventListener('change', onMotionChange);
      }
    },
  };
}
