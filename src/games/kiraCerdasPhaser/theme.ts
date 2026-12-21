import Phaser from 'phaser';

export const GAME_W = 390;
export const GAME_H = 680;

export const PALETTE = {
  bgCream: 0xfaf8f3,
  bgCreamCss: '#FAF8F3',
  cardWhite: 0xffffff,
  cardBorder: 0xd5e2da,
  softSurface: 0xf0f5f1,
  ink: '#0F291E',
  inkHex: 0x0f291e,
  mutedInk: '#3B5549',
  emerald: 0x087246,
  emeraldDark: 0x065534,
  emeraldSoft: 0xe5f6ee,
  emeraldCss: '#087246',
  amber: 0xf59e0b,
  amberDark: 0xb45309,
  amberSoft: 0xfef3dc,
  amberCss: '#B45309',
  sky: 0x0284c7,
  skyDark: 0x0369a1,
  skySoft: 0xe0f2fe,
  purple: 0x7c3aed,
  purpleDark: 0x5b21b6,
  purpleSoft: 0xf3e8ff,
  coral: 0xe11d48,
  coralDark: 0x9f1239,
  coralSoft: 0xffe4e6,
  coralCss: '#BE123C',
  gold: 0xfbbf24,
} as const;

export const FONT_DISPLAY = '"Bricolage Grotesque", "Plus Jakarta Sans", system-ui, sans-serif';
export const FONT_BODY = '"Plus Jakarta Sans", system-ui, -apple-system, sans-serif';

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

export interface TactileButton {
  container: Phaser.GameObjects.Container;
  labelObj: Phaser.GameObjects.Text;
  subLabelObj?: Phaser.GameObjects.Text;
  setEnabled: (enabled: boolean) => void;
  setColors: (fill: number, shadow: number, textColor?: string) => void;
  destroy: () => void;
}

export function createTactileButton(
  scene: Phaser.Scene,
  opts: {
    x: number;
    y: number;
    width: number;
    height: number;
    label: string;
    subLabel?: string;
    fill?: number;
    shadow?: number;
    textColor?: string;
    fontSize?: number;
    radius?: number;
    onClick: () => void;
  }
): TactileButton {
  const height = Math.max(48, opts.height);
  const width = Math.max(48, opts.width);
  const radius = opts.radius ?? 16;
  let fill = opts.fill ?? PALETTE.emerald;
  let shadow = opts.shadow ?? PALETTE.emeraldDark;
  let enabled = true;
  let pressed = false;

  const container = scene.add.container(opts.x, opts.y);
  const gfx = scene.add.graphics();

  const draw = (isPressed: boolean, isHovered: boolean) => {
    gfx.clear();
    const lip = isPressed ? 2 : 5;
    const offsetY = isPressed ? 3 : 0;
    const alpha = enabled ? 1 : 0.45;

    // 3D bottom lip shadow
    gfx.fillStyle(shadow, alpha);
    gfx.fillRoundedRect(-width / 2, -height / 2 + 4, width, height, radius);

    // Main tactile cap
    gfx.fillStyle(fill, alpha);
    gfx.fillRoundedRect(-width / 2, -height / 2 + offsetY, width, height - (lip - 2), radius);

    // Subtle top gloss / hover highlight
    gfx.lineStyle(isHovered && enabled ? 2.5 : 1.5, 0xffffff, isHovered && enabled ? 0.5 : 0.22);
    gfx.strokeRoundedRect(-width / 2 + 1, -height / 2 + offsetY + 1, width - 2, height - (lip - 2) - 2, radius - 1);
  };

  draw(false, false);
  container.add(gfx);

  const labelY = opts.subLabel ? -9 : 0;
  const labelObj = scene.add
    .text(0, labelY, opts.label, {
      fontFamily: FONT_DISPLAY,
      fontSize: `${opts.fontSize ?? 19}px`,
      fontStyle: 'bold',
      color: opts.textColor ?? '#FFFFFF',
      align: 'center',
    })
    .setOrigin(0.5);
  container.add(labelObj);

  let subLabelObj: Phaser.GameObjects.Text | undefined;
  if (opts.subLabel) {
    subLabelObj = scene.add
      .text(0, 12, opts.subLabel, {
        fontFamily: FONT_BODY,
        fontSize: '12px',
        fontStyle: '600',
        color: opts.textColor ?? '#FFFFFF',
        align: 'center',
      })
      .setAlpha(0.92)
      .setOrigin(0.5);
    container.add(subLabelObj);
  }

  const hitZone = scene.add
    .zone(0, 0, width, height)
    .setOrigin(0.5)
    .setInteractive({ useHandCursor: true });
  container.add(hitZone);

  hitZone.on('pointerover', () => {
    if (!enabled) return;
    draw(pressed, true);
  });

  hitZone.on('pointerout', () => {
    pressed = false;
    labelObj.setY(labelY);
    if (subLabelObj) subLabelObj.setY(12);
    draw(false, false);
  });

  hitZone.on('pointerdown', () => {
    if (!enabled) return;
    pressed = true;
    labelObj.setY(labelY + 3);
    if (subLabelObj) subLabelObj.setY(15);
    draw(true, true);
  });

  hitZone.on('pointerup', () => {
    if (!enabled) return;
    const wasPressed = pressed;
    pressed = false;
    labelObj.setY(labelY);
    if (subLabelObj) subLabelObj.setY(12);
    draw(false, true);
    if (wasPressed) {
      opts.onClick();
    }
  });

  return {
    container,
    labelObj,
    subLabelObj,
    setEnabled(next: boolean) {
      enabled = next;
      pressed = false;
      if (hitZone.input) {
        hitZone.input.enabled = next;
      }
      draw(false, false);
    },
    setColors(nextFill: number, nextShadow: number, nextTextColor?: string) {
      fill = nextFill;
      shadow = nextShadow;
      if (nextTextColor) {
        labelObj.setColor(nextTextColor);
        if (subLabelObj) subLabelObj.setColor(nextTextColor);
      }
      draw(pressed, false);
    },
    destroy() {
      container.destroy(true);
    },
  };
}

export function drawBackdropPattern(scene: Phaser.Scene): void {
  const bg = scene.add.graphics();
  bg.fillStyle(PALETTE.bgCream, 1);
  bg.fillRect(0, 0, GAME_W, GAME_H);

  // Soft sunlit header glow
  bg.fillStyle(0xe5f6ee, 0.55);
  bg.fillCircle(42, 34, 96);
  bg.fillStyle(0xfef3dc, 0.65);
  bg.fillCircle(GAME_W - 28, 72, 82);
  bg.fillStyle(0xe0f2fe, 0.45);
  bg.fillCircle(GAME_W - 44, GAME_H - 54, 110);

  // Subtle geometric dot grid (anti-slop warm notebook feel)
  bg.fillStyle(0x087246, 0.055);
  for (let y = 24; y < GAME_H; y += 28) {
    for (let x = 20; x < GAME_W; x += 28) {
      bg.fillCircle(x, y, 1.5);
    }
  }
}

export function createMuteButton(
  scene: Phaser.Scene,
  x: number,
  y: number,
  getMuted: () => boolean,
  onToggle: () => void
): { updateLabel: () => void; container: Phaser.GameObjects.Container } {
  const btn = createTactileButton(scene, {
    x,
    y,
    width: 48,
    height: 48,
    label: getMuted() ? '🔇' : '🔊',
    fill: PALETTE.cardWhite,
    shadow: PALETTE.cardBorder,
    textColor: PALETTE.ink,
    fontSize: 20,
    radius: 14,
    onClick: () => {
      onToggle();
      btn.labelObj.setText(getMuted() ? '🔇' : '🔊');
    },
  });

  return {
    container: btn.container,
    updateLabel: () => {
      btn.labelObj.setText(getMuted() ? '🔇' : '🔊');
    },
  };
}

/**
 * Attaches a deterministic synchronous DOM keydown listener scoped strictly to a Phaser scene's lifecycle.
 * Avoids Phaser KeyboardPlugin frame-queue drops on rapid Numpad/keyboard typing and guarantees cleanup.
 */
export function attachSceneKeydown(
  scene: Phaser.Scene,
  handler: (ev: KeyboardEvent) => void
): void {
  if (typeof window === 'undefined') return;
  const wrapped = (ev: KeyboardEvent) => {
    if (ev.repeat) return;
    const tag = (ev.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    handler(ev);
  };
  window.addEventListener('keydown', wrapped);
  const cleanup = () => {
    window.removeEventListener('keydown', wrapped);
  };
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, cleanup);
  scene.events.once(Phaser.Scenes.Events.DESTROY, cleanup);
}
