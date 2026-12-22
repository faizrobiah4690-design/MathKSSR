import Phaser from 'phaser';

type CanvasDrawFn = (ctx: CanvasRenderingContext2D, w: number, h: number) => void;

/**
 * Generates crisp, zero-asset procedural Canvas 2D textures with 3-tone shading,
 * specular highlights, soft outlines, and subtle texture (works in WebGL & Canvas!).
 */
function createCanvasTexture(
  scene: Phaser.Scene,
  key: string,
  w: number,
  h: number,
  draw: CanvasDrawFn
): void {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, w, h);
  if (!tex) return;
  const ctx = tex.getContext();
  if (!ctx) return;
  ctx.save();
  ctx.clearRect(0, 0, w, h);
  draw(ctx, w, h);
  ctx.restore();
  tex.refresh();
}

function rrect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawHeroFrame(
  ctx: CanvasRenderingContext2D,
  pose: 'idle' | 'run1' | 'run2' | 'jump',
  starMode: boolean
): void {
  const capTop = starMode ? '#FEF08A' : '#FF5A67';
  const capMid = starMode ? '#F59E0B' : '#E11D48';
  const capDark = starMode ? '#B45309' : '#9F1239';
  const overallTop = starMode ? '#38BDF8' : '#3B82F6';
  const overallMid = starMode ? '#0284C7' : '#2563EB';
  const overallDark = starMode ? '#075985' : '#1E3A8A';
  const scarfMain = starMode ? '#FB7185' : '#FACC15';
  const scarfShade = starMode ? '#BE123C' : '#CA8A04';
  const outline = '#1E1B4B';

  // Flowing scarf/cape tail behind Kira (gives motion & silhouette richness)
  ctx.save();
  const tailLift = pose === 'jump' ? -3 : pose === 'run1' ? -1.5 : pose === 'run2' ? 1 : 0;
  ctx.beginPath();
  ctx.moveTo(8, 13);
  ctx.quadraticCurveTo(3, 14 + tailLift, 1, 18 + tailLift);
  ctx.quadraticCurveTo(4, 21 + tailLift, 8.5, 17);
  ctx.closePath();
  const scarfGrad = ctx.createLinearGradient(1, 12, 9, 20);
  scarfGrad.addColorStop(0, scarfMain);
  scarfGrad.addColorStop(1, scarfShade);
  ctx.fillStyle = scarfGrad;
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = outline;
  ctx.stroke();
  ctx.restore();

  // Legs & glossy boots
  const leftLeg =
    pose === 'run1'
      ? { x: 4, y: 21, w: 5.5, h: 5.5 }
      : pose === 'run2'
        ? { x: 7.5, y: 20, w: 5, h: 5 }
        : pose === 'jump'
          ? { x: 4.5, y: 20.5, w: 5.5, h: 5 }
          : { x: 6, y: 21, w: 5, h: 5.5 };
  const rightLeg =
    pose === 'run1'
      ? { x: 14.5, y: 20, w: 5.5, h: 6 }
      : pose === 'run2'
        ? { x: 12, y: 21, w: 5.5, h: 5 }
        : pose === 'jump'
          ? { x: 14.5, y: 18.5, w: 5.5, h: 5 }
          : { x: 13, y: 21, w: 5, h: 5.5 };

  const drawBoot = (x: number, y: number, w: number, h: number) => {
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, '#B45309');
    bg.addColorStop(0.55, '#7C2D12');
    bg.addColorStop(1, '#451A03');
    rrect(ctx, x, y, w, h, 2.3);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = outline;
    ctx.stroke();
    // Tiny specular toe glint
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillRect(x + 1.4, y + 1, Math.max(1.5, w - 3), 1.1);
  };
  drawBoot(leftLeg.x, leftLeg.y, leftLeg.w, leftLeg.h);
  drawBoot(rightLeg.x, rightLeg.y, rightLeg.w, rightLeg.h);

  // Back arm / sleeve
  const armBackY = pose === 'jump' ? 12 : pose === 'run1' ? 15 : 14;
  ctx.fillStyle = capDark;
  rrect(ctx, 3, armBackY, 5, 4.5, 2);
  ctx.fill();
  ctx.strokeStyle = outline;
  ctx.lineWidth = 0.9;
  ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(3.8, armBackY + 2.4, 2.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Torso (3-tone shaded shirt + denim overalls)
  const shirtGrad = ctx.createLinearGradient(6, 13, 18, 20);
  shirtGrad.addColorStop(0, capTop);
  shirtGrad.addColorStop(1, capDark);
  rrect(ctx, 6, 13, 12, 8.5, 3);
  ctx.fillStyle = shirtGrad;
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = outline;
  ctx.stroke();

  const ovGrad = ctx.createLinearGradient(7, 14, 17, 23);
  ovGrad.addColorStop(0, overallTop);
  ovGrad.addColorStop(0.55, overallMid);
  ovGrad.addColorStop(1, overallDark);
  rrect(ctx, 6.8, 15.2, 10.4, 7.6, 2.6);
  ctx.fillStyle = ovGrad;
  ctx.fill();
  ctx.strokeStyle = outline;
  ctx.lineWidth = 0.9;
  ctx.stroke();
  // Overall straps
  ctx.fillStyle = overallMid;
  ctx.fillRect(8.2, 13.5, 2.2, 3);
  ctx.fillRect(13.6, 13.5, 2.2, 3);
  // Shaded gold buttons
  ctx.fillStyle = '#FEF08A';
  ctx.beginPath();
  ctx.arc(9.3, 16.4, 1.15, 0, Math.PI * 2);
  ctx.arc(14.7, 16.4, 1.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#B45309';
  ctx.fillRect(9.1, 16.9, 0.8, 0.6);
  ctx.fillRect(14.5, 16.9, 0.8, 0.6);

  // Scarf collar band
  ctx.fillStyle = scarfMain;
  rrect(ctx, 6.6, 12.6, 10.8, 2.4, 1.2);
  ctx.fill();
  ctx.strokeStyle = outline;
  ctx.lineWidth = 0.8;
  ctx.stroke();

  // Head (warm shaded skin gradient)
  const skinGrad = ctx.createRadialGradient(13, 8.2, 1, 12, 9.6, 6.5);
  skinGrad.addColorStop(0, '#FFE4C7');
  skinGrad.addColorStop(0.65, '#FDBA8C');
  skinGrad.addColorStop(1, '#E59560');
  rrect(ctx, 6.2, 5.2, 12.2, 8.6, 4.2);
  ctx.fillStyle = skinGrad;
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = outline;
  ctx.stroke();

  // Soft rosy cheeks
  ctx.fillStyle = 'rgba(244, 63, 94, 0.35)';
  ctx.beginPath();
  ctx.ellipse(8.2, 11.2, 1.4, 0.9, 0, 0, Math.PI * 2);
  ctx.ellipse(16.6, 11.2, 1.4, 0.9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Expressive eyes with bright specular catchlights
  const drawEye = (ex: number, ey: number) => {
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(ex, ey, 1.85, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.ellipse(ex + 0.35, ey + 0.15, 1.1, 1.5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Crisp catchlight
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(ex + 0.05, ey - 0.55, 0.6, 0, Math.PI * 2);
    ctx.fill();
  };
  drawEye(10.6, 9.8);
  drawEye(15.2, 9.8);

  // Cute smile
  ctx.strokeStyle = '#7C2D12';
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.arc(13.1, 11.1, 1.6, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  // Front arm / waving glove on jump
  const frontArmX = pose === 'jump' ? 16.2 : pose === 'run1' ? 16 : 15.6;
  const frontArmY = pose === 'jump' ? 8.5 : pose === 'run1' ? 14.5 : 14.2;
  ctx.fillStyle = capMid;
  rrect(ctx, frontArmX, frontArmY, 4.5, 4.2, 2);
  ctx.fill();
  ctx.strokeStyle = outline;
  ctx.lineWidth = 0.9;
  ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(pose === 'jump' ? 19.6 : frontArmX + 4, pose === 'jump' ? 7.4 : frontArmY + 2.2, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Iconic 3-tone shaded Cap with specular sheen & gold emblem
  const capGrad = ctx.createLinearGradient(5, 0.5, 19, 7.5);
  capGrad.addColorStop(0, capTop);
  capGrad.addColorStop(0.55, capMid);
  capGrad.addColorStop(1, capDark);
  ctx.beginPath();
  ctx.moveTo(4.8, 6.2);
  ctx.quadraticCurveTo(5.8, 0.8, 12.2, 0.8);
  ctx.quadraticCurveTo(18.5, 0.8, 19.2, 6);
  ctx.closePath();
  ctx.fillStyle = capGrad;
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = outline;
  ctx.stroke();

  // Cap visor brim
  const brimGrad = ctx.createLinearGradient(10, 5.5, 21.5, 7.5);
  brimGrad.addColorStop(0, capMid);
  brimGrad.addColorStop(1, capDark);
  rrect(ctx, 7.8, 5.2, 12.8, 2.5, 1.3);
  ctx.fillStyle = brimGrad;
  ctx.fill();
  ctx.stroke();

  // Glossy cap highlight arc
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(11.6, 4.4, 3.6, Math.PI * 1.1, Math.PI * 1.65);
  ctx.stroke();

  // Cap white emblem badge with mini gold star dot
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(13.2, 3.6, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = starMode ? '#0284C7' : '#F59E0B';
  ctx.beginPath();
  ctx.arc(13.2, 3.6, 1, 0, Math.PI * 2);
  ctx.fill();

  // Subtle golden sparkle halo for Super Bintang mode
  if (starMode) {
    ctx.strokeStyle = 'rgba(254, 249, 195, 0.9)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(12, 13, 10.6, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawEnemyFrame(
  ctx: CanvasRenderingContext2D,
  frame: 1 | 2 | 'flat'
): void {
  const outline = '#2E1065';
  if (frame === 'flat') {
    // Squashed cute beetle
    const sg = ctx.createLinearGradient(2, 9, 2, 16);
    sg.addColorStop(0, '#C084FC');
    sg.addColorStop(0.55, '#7E22CE');
    sg.addColorStop(1, '#4C1D95');
    rrect(ctx, 1.5, 9, 17, 7, 3.2);
    ctx.fillStyle = sg;
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = outline;
    ctx.stroke();
    // Dizzy line eyes
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(5.5, 11.5);
    ctx.lineTo(8.5, 13.5);
    ctx.moveTo(8.5, 11.5);
    ctx.lineTo(5.5, 13.5);
    ctx.moveTo(11.5, 11.5);
    ctx.lineTo(14.5, 13.5);
    ctx.moveTo(14.5, 11.5);
    ctx.lineTo(11.5, 13.5);
    ctx.stroke();
    return;
  }

  // Animated amber feet
  const lOff = frame === 1 ? -1 : 1;
  const drawFoot = (fx: number, fy: number) => {
    const fg = ctx.createLinearGradient(fx, fy, fx, fy + 4);
    fg.addColorStop(0, '#FDE047');
    fg.addColorStop(1, '#D97706');
    rrect(ctx, fx, fy, 5.5, 4, 2);
    ctx.fillStyle = fg;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#78350F';
    ctx.stroke();
  };
  drawFoot(3 + lOff, 13.5);
  drawFoot(11.5 - lOff, 13.5);

  // Glossy 3-tone beetle dome
  const dome = ctx.createRadialGradient(8, 5, 1.5, 10, 9, 10);
  dome.addColorStop(0, '#D8B4FE');
  dome.addColorStop(0.5, '#9333EA');
  dome.addColorStop(1, '#581C87');
  ctx.beginPath();
  ctx.moveTo(2, 13.5);
  ctx.quadraticCurveTo(2, 2, 10, 2);
  ctx.quadraticCurveTo(18, 2, 18, 13.5);
  ctx.closePath();
  ctx.fillStyle = dome;
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = outline;
  ctx.stroke();

  // Shell specular curve
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.arc(9, 7.6, 4.6, Math.PI * 1.12, Math.PI * 1.58);
  ctx.stroke();

  // Belly rim
  ctx.fillStyle = '#F5D0FE';
  rrect(ctx, 4.2, 12.2, 11.6, 2.2, 1.1);
  ctx.fill();

  // Expressive eyes with catchlights
  const eye = (ex: number) => {
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(ex, 8.8, 2.2, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.ellipse(ex - 0.3, 9, 1.15, 1.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(ex - 0.7, 8.3, 0.65, 0, Math.PI * 2);
    ctx.fill();
  };
  eye(7.1);
  eye(12.9);

  // Cute furrowed brows
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(5.2, 6.2);
  ctx.lineTo(8.8, 7.2);
  ctx.moveTo(14.8, 6.2);
  ctx.lineTo(11.2, 7.2);
  ctx.stroke();
}

function drawBossFrame(
  ctx: CanvasRenderingContext2D,
  frame: 1 | 2 | 'hurt'
): void {
  const isHurt = frame === 'hurt';
  const outline = '#1E1B4B';
  const capeTop = isHurt ? '#FEF08A' : '#EF4444';
  const capeDark = isHurt ? '#EA580C' : '#7F1D1D';

  // Royal billowing crimson cape
  ctx.beginPath();
  ctx.moveTo(8, 22);
  ctx.quadraticCurveTo(2, 34, 4, 40);
  ctx.lineTo(44, 40);
  ctx.quadraticCurveTo(46, 34, 40, 22);
  ctx.closePath();
  const capeG = ctx.createLinearGradient(0, 22, 0, 41);
  capeG.addColorStop(0, capeTop);
  capeG.addColorStop(1, capeDark);
  ctx.fillStyle = capeG;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = outline;
  ctx.stroke();

  // Steel-armored legs & claws
  const step = frame === 1 ? -1.5 : frame === 2 ? 1.5 : 0;
  const drawClaw = (cx: number, cy: number) => {
    const cg = ctx.createLinearGradient(cx, cy, cx, cy + 8);
    cg.addColorStop(0, '#94A3B8');
    cg.addColorStop(0.5, '#475569');
    cg.addColorStop(1, '#1E293B');
    rrect(ctx, cx, cy, 11, 7.5, 3);
    ctx.fillStyle = cg;
    ctx.fill();
    ctx.lineWidth = 1.3;
    ctx.strokeStyle = outline;
    ctx.stroke();
    // Bright claw spikes
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.moveTo(cx + 2, cy + 7.5);
    ctx.lineTo(cx + 3.5, cy + 4.8);
    ctx.lineTo(cx + 5, cy + 7.5);
    ctx.moveTo(cx + 6, cy + 7.5);
    ctx.lineTo(cx + 7.5, cy + 4.8);
    ctx.lineTo(cx + 9, cy + 7.5);
    ctx.fill();
  };
  drawClaw(9 + step, 36.5);
  drawClaw(28 - step, 36.5);

  // Spiked armored shoulder pauldrons
  const drawSpike = (sx: number, sy: number, dir: number) => {
    const sg = ctx.createLinearGradient(sx, sy - 6, sx + dir * 7, sy + 4);
    sg.addColorStop(0, '#FEF08A');
    sg.addColorStop(1, '#DC2626');
    ctx.beginPath();
    ctx.moveTo(sx, sy - 4);
    ctx.lineTo(sx + dir * 7.5, sy);
    ctx.lineTo(sx, sy + 4.5);
    ctx.closePath();
    ctx.fillStyle = sg;
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = outline;
    ctx.stroke();
  };
  drawSpike(7, 22, -1);
  drawSpike(41, 22, 1);

  // Heavy 3-tone metallic purple carapace body
  const shellGrad = ctx.createRadialGradient(20, 18, 4, 24, 25, 22);
  if (isHurt) {
    shellGrad.addColorStop(0, '#FFFFFF');
    shellGrad.addColorStop(0.55, '#FEF08A');
    shellGrad.addColorStop(1, '#F97316');
  } else {
    shellGrad.addColorStop(0, '#C084FC');
    shellGrad.addColorStop(0.45, '#7E22CE');
    shellGrad.addColorStop(1, '#3B0764');
  }
  rrect(ctx, 7, 11.5, 34, 26.5, 11);
  ctx.fillStyle = shellGrad;
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = outline;
  ctx.stroke();

  // Shell ridge specular highlight
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(22, 22, 12.5, Math.PI * 1.15, Math.PI * 1.65);
  ctx.stroke();

  // Golden armored belly plate
  const bellyGrad = ctx.createLinearGradient(14, 25, 14, 37);
  bellyGrad.addColorStop(0, '#FEF08A');
  bellyGrad.addColorStop(0.55, '#F59E0B');
  bellyGrad.addColorStop(1, '#B45309');
  rrect(ctx, 13.5, 26, 21, 11, 5);
  ctx.fillStyle = bellyGrad;
  ctx.fill();
  ctx.lineWidth = 1.1;
  ctx.strokeStyle = '#78350F';
  ctx.stroke();
  // Horizontal armor segments
  ctx.strokeStyle = 'rgba(120, 53, 15, 0.45)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(15, 30);
  ctx.lineTo(33, 30);
  ctx.moveTo(15, 33.5);
  ctx.lineTo(33, 33.5);
  ctx.stroke();

  // Fierce glowing eyes + angled eyebrows
  const drawBossEye = (ex: number, side: -1 | 1) => {
    ctx.fillStyle = '#1E1B4B';
    ctx.beginPath();
    ctx.ellipse(ex, 19.5, 4.6, 4.1, side * -0.15, 0, Math.PI * 2);
    ctx.fill();
    const eg = ctx.createRadialGradient(ex - 0.5, 19, 0.5, ex, 19.5, 3.6);
    eg.addColorStop(0, '#FFFFFF');
    eg.addColorStop(0.45, '#FEF08A');
    eg.addColorStop(1, '#F97316');
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.ellipse(ex, 19.8, 3.2, 2.7, 0, 0, Math.PI * 2);
    ctx.fill();
    // Slit pupil + glint
    ctx.fillStyle = '#7F1D1D';
    ctx.fillRect(ex - 0.7, 18.1, 1.4, 3.4);
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(ex - 1.2, 18.6, 0.9, 0, Math.PI * 2);
    ctx.fill();
  };
  drawBossEye(17.5, -1);
  drawBossEye(30.5, 1);

  // Scowling brow ridge
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(12, 15.8);
  ctx.lineTo(22.2, 18.2);
  ctx.moveTo(36, 15.8);
  ctx.lineTo(25.8, 18.2);
  ctx.stroke();

  // Royal toothy grin
  ctx.fillStyle = '#1E1B4B';
  rrect(ctx, 16, 23.2, 16, 3.4, 1.5);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(18, 23.2);
  ctx.lineTo(19.6, 25.9);
  ctx.lineTo(21.2, 23.2);
  ctx.moveTo(26.8, 23.2);
  ctx.lineTo(28.4, 25.9);
  ctx.lineTo(30, 23.2);
  ctx.fill();

  // Glowing jeweled royal gold crown
  const crHalo = ctx.createRadialGradient(24, 7, 2, 24, 7, 14);
  crHalo.addColorStop(0, 'rgba(254, 240, 138, 0.55)');
  crHalo.addColorStop(1, 'rgba(254, 240, 138, 0)');
  ctx.fillStyle = crHalo;
  ctx.beginPath();
  ctx.arc(24, 7, 14, 0, Math.PI * 2);
  ctx.fill();

  const crG = ctx.createLinearGradient(13, 2, 35, 13);
  crG.addColorStop(0, '#FEF9C3');
  crG.addColorStop(0.5, '#FACC15');
  crG.addColorStop(1, '#B45309');
  ctx.beginPath();
  ctx.moveTo(13.5, 12.5);
  ctx.lineTo(12, 3.5);
  ctx.lineTo(19, 8.2);
  ctx.lineTo(24, 1.5);
  ctx.lineTo(29, 8.2);
  ctx.lineTo(36, 3.5);
  ctx.lineTo(34.5, 12.5);
  ctx.closePath();
  ctx.fillStyle = crG;
  ctx.fill();
  ctx.lineWidth = 1.3;
  ctx.strokeStyle = '#78350F';
  ctx.stroke();

  // Crown jewels (ruby & emerald)
  ctx.fillStyle = '#EF4444';
  ctx.beginPath();
  ctx.arc(24, 9.2, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#38BDF8';
  ctx.beginPath();
  ctx.arc(17.5, 9.8, 1.2, 0, Math.PI * 2);
  ctx.arc(30.5, 9.8, 1.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(23.5, 8.6, 0.65, 0, Math.PI * 2);
  ctx.fill();
}

export function ensureMarioTextures(scene: Phaser.Scene): void {
  // 1. Shaded expressive Kira hero sprites (exact 24×28 hitbox compatibility!)
  createCanvasTexture(scene, 'hero_idle', 24, 28, (ctx) => drawHeroFrame(ctx, 'idle', false));
  createCanvasTexture(scene, 'hero_run1', 24, 28, (ctx) => drawHeroFrame(ctx, 'run1', false));
  createCanvasTexture(scene, 'hero_run2', 24, 28, (ctx) => drawHeroFrame(ctx, 'run2', false));
  createCanvasTexture(scene, 'hero_jump', 24, 28, (ctx) => drawHeroFrame(ctx, 'jump', false));
  createCanvasTexture(scene, 'hero_star_idle', 24, 28, (ctx) => drawHeroFrame(ctx, 'idle', true));
  createCanvasTexture(scene, 'hero_star_jump', 24, 28, (ctx) => drawHeroFrame(ctx, 'jump', true));

  // 2. Glossy Kumbang Nombor beetle sprites (exact 20×18!)
  createCanvasTexture(scene, 'enemy_1', 20, 18, (ctx) => drawEnemyFrame(ctx, 1));
  createCanvasTexture(scene, 'enemy_2', 20, 18, (ctx) => drawEnemyFrame(ctx, 2));
  createCanvasTexture(scene, 'enemy_flat', 20, 18, (ctx) => drawEnemyFrame(ctx, 'flat'));

  // 3. Detailed armored Raja Angka Boss sprites (exact 48×45!)
  createCanvasTexture(scene, 'boss_1', 48, 45, (ctx) => drawBossFrame(ctx, 1));
  createCanvasTexture(scene, 'boss_2', 48, 45, (ctx) => drawBossFrame(ctx, 2));
  createCanvasTexture(scene, 'boss_hurt', 48, 45, (ctx) => drawBossFrame(ctx, 'hurt'));

  // 4. Sparkling faceted gold coins (16×16) with diagonal shine slash
  const drawCoin = (key: string, rx: number) => {
    createCanvasTexture(scene, key, 16, 16, (ctx) => {
      // Soft ambient glow
      const glow = ctx.createRadialGradient(8, 8, 2, 8, 8, 8);
      glow.addColorStop(0, 'rgba(254, 240, 138, 0.5)');
      glow.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, 16, 16);

      // Outer bronze rim
      const outer = ctx.createLinearGradient(8 - rx, 1, 8 + rx, 15);
      outer.addColorStop(0, '#FEF08A');
      outer.addColorStop(0.45, '#F59E0B');
      outer.addColorStop(1, '#92400E');
      ctx.beginPath();
      ctx.ellipse(8, 8, rx, 6.8, 0, 0, Math.PI * 2);
      ctx.fillStyle = outer;
      ctx.fill();
      ctx.lineWidth = 0.9;
      ctx.strokeStyle = '#78350F';
      ctx.stroke();

      // Inner embossed facet
      if (rx >= 4) {
        const inner = ctx.createLinearGradient(8 - rx * 0.65, 3, 8 + rx * 0.65, 13);
        inner.addColorStop(0, '#FEF9C3');
        inner.addColorStop(0.6, '#FACC15');
        inner.addColorStop(1, '#D97706');
        ctx.beginPath();
        ctx.ellipse(8, 8, rx * 0.66, 4.7, 0, 0, Math.PI * 2);
        ctx.fillStyle = inner;
        ctx.fill();
        ctx.strokeStyle = '#B45309';
        ctx.lineWidth = 0.7;
        ctx.stroke();
      }

      // Diagonal shine slash
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(8, 8, Math.max(1.5, rx - 0.8), 5.9, 0, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.beginPath();
      ctx.moveTo(4, 1);
      ctx.lineTo(7, 1);
      ctx.lineTo(3, 15);
      ctx.lineTo(0, 15);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Crisp specular glint star
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(8 - rx * 0.35, 4.2, 1.15, 0, Math.PI * 2);
      ctx.fill();
    });
  };
  drawCoin('coin_1', 6.4);
  drawCoin('coin_2', 3.4);

  // 5. Super Bintang power-up (20×20) — faceted gleaming star with cute eyes
  createCanvasTexture(scene, 'powerup_star', 20, 20, (ctx) => {
    const drawStarPath = (cx: number, cy: number, outerR: number, innerR: number) => {
      ctx.beginPath();
      for (let i = 0; i < 10; i += 1) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const r = i % 2 === 0 ? outerR : innerR;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    const halo = ctx.createRadialGradient(10, 10, 2, 10, 10, 10);
    halo.addColorStop(0, 'rgba(254, 249, 195, 0.75)');
    halo.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, 20, 20);

    const sg = ctx.createLinearGradient(2, 2, 18, 18);
    sg.addColorStop(0, '#FEF9C3');
    sg.addColorStop(0.5, '#FACC15');
    sg.addColorStop(1, '#D97706');
    drawStarPath(10, 10.2, 8.6, 4.1);
    ctx.fillStyle = sg;
    ctx.fill();
    ctx.lineWidth = 1.1;
    ctx.strokeStyle = '#78350F';
    ctx.stroke();

    // Eyes
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(7.6, 8.5, 1.3, 3.1);
    ctx.fillRect(11.1, 8.5, 1.3, 3.1);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(7.8, 8.7, 0.6, 0.9);
    ctx.fillRect(11.3, 8.7, 0.6, 0.9);
  });

  // 6. Lush mossy brick/stone ground tiles (32×32) with grass tufts & tiny flowers
  const makeGroundTile = (
    key: string,
    opts: {
      topLight: string;
      topMid: string;
      topDark: string;
      bodyLight: string;
      bodyMid: string;
      bodyDark: string;
      mortar: string;
      flowers?: string[];
      specks?: string;
    }
  ) => {
    createCanvasTexture(scene, key, 32, 32, (ctx) => {
      // Shaded stone/earth brick body
      const bodyG = ctx.createLinearGradient(0, 8, 0, 32);
      bodyG.addColorStop(0, opts.bodyLight);
      bodyG.addColorStop(0.55, opts.bodyMid);
      bodyG.addColorStop(1, opts.bodyDark);
      ctx.fillStyle = bodyG;
      ctx.fillRect(0, 0, 32, 32);

      // Subtle stone grain texture
      ctx.fillStyle = opts.specks ?? 'rgba(255,255,255,0.08)';
      ctx.fillRect(4, 13, 3, 2);
      ctx.fillRect(21, 15, 2, 2);
      ctx.fillRect(11, 24, 3, 2);
      ctx.fillRect(26, 26, 2, 2);
      ctx.fillStyle = 'rgba(0,0,0,0.1)';
      ctx.fillRect(8, 17, 2, 2);
      ctx.fillRect(25, 12, 2, 2);
      ctx.fillRect(3, 27, 2, 2);

      // Brick mortar grooves + top edge highlights
      ctx.fillStyle = opts.mortar;
      ctx.fillRect(0, 19, 32, 1.8);
      ctx.fillRect(15, 9, 1.8, 10);
      ctx.fillRect(6, 20.5, 1.8, 11.5);
      ctx.fillRect(23, 20.5, 1.8, 11.5);
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.fillRect(0, 20.8, 32, 1);
      ctx.fillRect(1, 10, 13, 1);
      ctx.fillRect(17, 10, 14, 1);

      // Shadow cast under overhanging mossy cap
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(0, 8, 32, 3);

      // Scalloped lush turf / stone cap
      const capG = ctx.createLinearGradient(0, 0, 0, 10);
      capG.addColorStop(0, opts.topLight);
      capG.addColorStop(0.55, opts.topMid);
      capG.addColorStop(1, opts.topDark);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(32, 0);
      ctx.lineTo(32, 7.5);
      ctx.quadraticCurveTo(28, 11.2, 24, 8);
      ctx.quadraticCurveTo(20, 11.8, 16, 7.6);
      ctx.quadraticCurveTo(12, 11.2, 8, 8);
      ctx.quadraticCurveTo(4, 11, 0, 7.5);
      ctx.closePath();
      ctx.fillStyle = capG;
      ctx.fill();

      // Sunlit rim highlight across top
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fillRect(0, 0, 32, 1.8);

      // Grass blade tufts
      ctx.strokeStyle = opts.topLight;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(5, 3.5);
      ctx.lineTo(4, 1);
      ctx.moveTo(7, 3.5);
      ctx.lineTo(8.5, 1.2);
      ctx.moveTo(22, 3.2);
      ctx.lineTo(21, 0.8);
      ctx.moveTo(24.2, 3.2);
      ctx.lineTo(25.5, 1.2);
      ctx.stroke();

      // Tiny flowers / glowing moss specks
      if (opts.flowers && opts.flowers.length > 0) {
        opts.flowers.forEach((fc, idx) => {
          const fx = idx === 0 ? 11 : 27;
          const fy = idx === 0 ? 4.2 : 3.6;
          ctx.fillStyle = fc;
          ctx.beginPath();
          ctx.arc(fx, fy, 1.25, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FEF08A';
          ctx.beginPath();
          ctx.arc(fx, fy, 0.5, 0, Math.PI * 2);
          ctx.fill();
        });
      }
    });
  };

  makeGroundTile('tile_ground_sunny', {
    topLight: '#86EFAC',
    topMid: '#22C55E',
    topDark: '#15803D',
    bodyLight: '#D97736',
    bodyMid: '#B45309',
    bodyDark: '#7C2D12',
    mortar: '#542009',
    flowers: ['#FFFBEB', '#FDA4AF'],
  });
  makeGroundTile('tile_ground_underground', {
    topLight: '#7DD3FC',
    topMid: '#0EA5E9',
    topDark: '#0369A1',
    bodyLight: '#334E7B',
    bodyMid: '#1E3A5F',
    bodyDark: '#0F172A',
    mortar: '#09111F',
    specks: 'rgba(125,211,252,0.2)',
    flowers: ['#BAE6FD'],
  });
  makeGroundTile('tile_ground_sunset', {
    topLight: '#FEF08A',
    topMid: '#F59E0B',
    topDark: '#B45309',
    bodyLight: '#C2410C',
    bodyMid: '#9A3412',
    bodyDark: '#5B1F06',
    mortar: '#3B1304',
    flowers: ['#FEF9C3'],
  });
  makeGroundTile('tile_ground_castle', {
    topLight: '#CBD5E1',
    topMid: '#64748B',
    topDark: '#334155',
    bodyLight: '#475569',
    bodyMid: '#334155',
    bodyDark: '#1E293B',
    mortar: '#0F172A',
    specks: 'rgba(249,115,22,0.16)',
  });

  // 7. 3-tone beveled masonry brick tiles (32×32)
  const makeBrickTile = (
    key: string,
    light: string,
    mid: string,
    dark: string,
    mortar: string
  ) => {
    createCanvasTexture(scene, key, 32, 32, (ctx) => {
      ctx.fillStyle = mortar;
      ctx.fillRect(0, 0, 32, 32);

      const drawBrick = (bx: number, by: number, bw: number, bh: number) => {
        const bg = ctx.createLinearGradient(bx, by, bx, by + bh);
        bg.addColorStop(0, light);
        bg.addColorStop(0.45, mid);
        bg.addColorStop(1, dark);
        rrect(ctx, bx, by, bw, bh, 2);
        ctx.fillStyle = bg;
        ctx.fill();
        // Top specular lip
        ctx.fillStyle = 'rgba(255,255,255,0.32)';
        ctx.fillRect(bx + 1.5, by + 1, Math.max(2, bw - 3), 1.6);
        // Subtle texture chip
        ctx.fillStyle = 'rgba(0,0,0,0.09)';
        ctx.fillRect(bx + bw * 0.4, by + bh * 0.6, 2, 1.5);
      };

      drawBrick(1.5, 1.5, 13.5, 13);
      drawBrick(17, 1.5, 13.5, 13);
      drawBrick(1.5, 16.5, 7, 14);
      drawBrick(10.5, 16.5, 13, 14);
      drawBrick(25.5, 16.5, 5, 14);
    });
  };
  makeBrickTile('tile_brick_sunny', '#FCD34D', '#D97706', '#92400E', '#542009');
  makeBrickTile('tile_brick_underground', '#7DD3FC', '#0284C7', '#075985', '#082F49');
  makeBrickTile('tile_brick_sunset', '#FDBA74', '#EA580C', '#9A3412', '#451A03');
  makeBrickTile('tile_brick_castle', '#94A3B8', '#475569', '#1E293B', '#090D16');

  // 8. Embossed gleaming gold `?` blocks (38×36) with corner rivets & warm specular bevel
  const makeQuestionBlock = (
    key: string,
    light: string,
    mid: string,
    dark: string,
    border: string,
    rivet: string,
    shineAlpha = 0.45
  ) => {
    createCanvasTexture(scene, key, 38, 36, (ctx) => {
      // Soft outer bevel rim
      rrect(ctx, 0.5, 0.5, 37, 35, 6);
      ctx.fillStyle = border;
      ctx.fill();

      // Main 3-tone metallic body
      const bg = ctx.createLinearGradient(2, 2, 36, 34);
      bg.addColorStop(0, light);
      bg.addColorStop(0.5, mid);
      bg.addColorStop(1, dark);
      rrect(ctx, 2, 2, 34, 32, 4.5);
      ctx.fillStyle = bg;
      ctx.fill();

      // Warm embossed inner recess
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 1.4;
      rrect(ctx, 4.5, 4.5, 29, 27, 3.2);
      ctx.stroke();

      // Top-left diagonal sheen
      ctx.save();
      rrect(ctx, 2, 2, 34, 32, 4.5);
      ctx.clip();
      ctx.fillStyle = `rgba(255,255,255,${shineAlpha})`;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(24, 0);
      ctx.lineTo(4, 22);
      ctx.lineTo(0, 14);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Bottom inner shadow lip
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.fillRect(5, 31, 28, 2.2);

      // 4 shaded metallic corner rivets with specular dots
      const rivets = [
        [6, 6],
        [32, 6],
        [6, 30],
        [32, 30],
      ];
      for (const [rx, ry] of rivets) {
        ctx.fillStyle = rivet;
        ctx.beginPath();
        ctx.arc(rx, ry, 2.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.beginPath();
        ctx.arc(rx - 0.6, ry - 0.6, 0.8, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  };
  makeQuestionBlock('block_q_active', '#FEF08A', '#F59E0B', '#B45309', '#78350F', '#78350F', 0.42);
  makeQuestionBlock('block_q_glow', '#FFFFFF', '#FCD34D', '#D97706', '#78350F', '#92400E', 0.58);
  makeQuestionBlock('block_q_hint', '#DCFCE7', '#34D399', '#059669', '#064E3B', '#065F46', 0.5);
  makeQuestionBlock('block_q_correct', '#86EFAC', '#16A34A', '#14532D', '#052E16', '#052E16', 0.35);
  makeQuestionBlock('block_q_wrong', '#CBD5E1', '#94A3B8', '#475569', '#334155', '#334155', 0.25);

  // 9. Locked Gate Barrier block (32×32) with embossed brass padlock
  createCanvasTexture(scene, 'tile_gate', 32, 32, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 32, 32);
    g.addColorStop(0, '#FB923C');
    g.addColorStop(0.55, '#C2410C');
    g.addColorStop(1, '#7C2D12');
    rrect(ctx, 1, 1, 30, 30, 4);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = '#451A03';
    ctx.stroke();

    // Inner bevel frame
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.35)';
    ctx.lineWidth = 1.2;
    rrect(ctx, 4, 4, 24, 24, 2.5);
    ctx.stroke();

    // Padlock shackle
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(16, 13.5, 4.5, Math.PI, 0);
    ctx.stroke();

    // Brass lock body
    const lg = ctx.createLinearGradient(10, 13, 22, 24);
    lg.addColorStop(0, '#FEF08A');
    lg.addColorStop(0.6, '#F59E0B');
    lg.addColorStop(1, '#92400E');
    rrect(ctx, 10.5, 13.5, 11, 10, 2.5);
    ctx.fillStyle = lg;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#451A03';
    ctx.stroke();

    // Keyhole
    ctx.fillStyle = '#451A03';
    ctx.beginPath();
    ctx.arc(16, 17.5, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(15.2, 18.2, 1.6, 3.2);
  });

  // 10. Glossy curved metallic-shaded green warp pipes (exact 44×18 & 38×32!)
  createCanvasTexture(scene, 'pipe_top', 44, 18, (ctx) => {
    const pg = ctx.createLinearGradient(0, 0, 44, 0);
    pg.addColorStop(0, '#064E3B');
    pg.addColorStop(0.14, '#16A34A');
    pg.addColorStop(0.28, '#BBF7D0');
    pg.addColorStop(0.4, '#4ADE80');
    pg.addColorStop(0.68, '#16A34A');
    pg.addColorStop(0.88, '#14532D');
    pg.addColorStop(1, '#052E16');
    rrect(ctx, 0.8, 0.8, 42.4, 16.4, 3);
    ctx.fillStyle = pg;
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = '#052E16';
    ctx.stroke();

    // Rim specular top strip
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillRect(4, 2.2, 22, 2.2);
    // Subtle dark recess band under rim edge
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(2, 14, 40, 2.2);
  });

  createCanvasTexture(scene, 'pipe_body', 38, 32, (ctx) => {
    const pg = ctx.createLinearGradient(0, 0, 38, 0);
    pg.addColorStop(0, '#052E16');
    pg.addColorStop(0.15, '#15803D');
    pg.addColorStop(0.29, '#86EFAC');
    pg.addColorStop(0.4, '#22C55E');
    pg.addColorStop(0.7, '#15803D');
    pg.addColorStop(0.9, '#14532D');
    pg.addColorStop(1, '#052E16');
    ctx.fillStyle = pg;
    ctx.fillRect(0.8, 0, 36.4, 32);

    // Subtle specular metallic sheen vertical streak
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.fillRect(8.5, 0, 3.2, 32);

    // Soft cast shadow directly under pipe lip overhang
    const lipShadow = ctx.createLinearGradient(0, 0, 0, 6);
    lipShadow.addColorStop(0, 'rgba(0,0,0,0.42)');
    lipShadow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = lipShadow;
    ctx.fillRect(1, 0, 36, 6);

    // Side dark outlines
    ctx.fillStyle = '#052E16';
    ctx.fillRect(0, 0, 1.5, 32);
    ctx.fillRect(36.5, 0, 1.5, 32);
  });

  // 11. Moving platform (64×16) — beveled golden girder
  createCanvasTexture(scene, 'moving_plat', 64, 16, (ctx) => {
    const mg = ctx.createLinearGradient(0, 1, 0, 15);
    mg.addColorStop(0, '#FEF08A');
    mg.addColorStop(0.45, '#F59E0B');
    mg.addColorStop(1, '#92400E');
    rrect(ctx, 1, 1, 62, 14, 5);
    ctx.fillStyle = mg;
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = '#78350F';
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillRect(6, 2.8, 52, 2.2);
    // Bolts
    for (const bx of [8, 22, 42, 56]) {
      ctx.fillStyle = '#78350F';
      ctx.beginPath();
      ctx.arc(bx, 9, 1.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FEF9C3';
      ctx.beginPath();
      ctx.arc(bx - 0.5, 8.5, 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  // 12. Bouncy safety cloud (96×22) — fluffy shaded pillow cloud
  createCanvasTexture(scene, 'bounce_cloud', 96, 22, (ctx) => {
    const cg = ctx.createLinearGradient(0, 2, 0, 21);
    cg.addColorStop(0, '#FFFFFF');
    cg.addColorStop(0.68, '#E0F2FE');
    cg.addColorStop(1, '#7DD3FC');
    ctx.beginPath();
    ctx.arc(16, 13, 8, Math.PI * 0.5, Math.PI * 1.4);
    ctx.arc(30, 9.5, 8.5, Math.PI, Math.PI * 1.85);
    ctx.arc(48, 8.5, 9.5, Math.PI * 1.1, Math.PI * 1.9);
    ctx.arc(66, 9.5, 8.5, Math.PI * 1.15, Math.PI * 2);
    ctx.arc(80, 13, 8, Math.PI * 1.6, Math.PI * 0.5);
    ctx.closePath();
    ctx.fillStyle = cg;
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = '#0EA5E9';
    ctx.stroke();
    // Bounce chevron bar
    ctx.fillStyle = '#38BDF8';
    rrect(ctx, 26, 17, 44, 2.5, 1.2);
    ctx.fill();
  });

  // 13. Fluffy multi-puff shaded background cloud (76×36)
  createCanvasTexture(scene, 'cloud_bg', 76, 36, (ctx) => {
    const cg = ctx.createLinearGradient(0, 4, 0, 34);
    cg.addColorStop(0, '#FFFFFF');
    cg.addColorStop(0.7, '#F8FAFC');
    cg.addColorStop(1, '#BAE6FD');
    ctx.beginPath();
    ctx.arc(18, 22, 10, Math.PI * 0.5, Math.PI * 1.45);
    ctx.arc(30, 14, 11.5, Math.PI, Math.PI * 1.82);
    ctx.arc(46, 13, 12.5, Math.PI * 1.15, Math.PI * 1.9);
    ctx.arc(60, 21, 10.5, Math.PI * 1.4, Math.PI * 0.5);
    ctx.closePath();
    ctx.fillStyle = cg;
    ctx.fill();
    // Crisp bright puff rims
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.beginPath();
    ctx.arc(31, 12, 6, 0, Math.PI * 2);
    ctx.arc(45, 10, 6.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // 14. Flagpole & Pennant
  createCanvasTexture(scene, 'flag_pole', 18, 180, (ctx) => {
    const pg = ctx.createLinearGradient(6, 0, 12, 0);
    pg.addColorStop(0, '#14532D');
    pg.addColorStop(0.35, '#86EFAC');
    pg.addColorStop(0.7, '#16A34A');
    pg.addColorStop(1, '#052E16');
    ctx.fillStyle = pg;
    ctx.fillRect(6, 14, 6, 166);
    // Gleaming golden finial orb
    const og = ctx.createRadialGradient(7, 6.5, 1, 9, 9, 8);
    og.addColorStop(0, '#FEF9C3');
    og.addColorStop(0.5, '#FACC15');
    og.addColorStop(1, '#B45309');
    ctx.beginPath();
    ctx.arc(9, 9, 7.6, 0, Math.PI * 2);
    ctx.fillStyle = og;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#78350F';
    ctx.stroke();
  });

  createCanvasTexture(scene, 'flag_pennant', 36, 24, (ctx) => {
    const fg = ctx.createLinearGradient(0, 0, 34, 24);
    fg.addColorStop(0, '#FF5A67');
    fg.addColorStop(0.6, '#E11D48');
    fg.addColorStop(1, '#9F1239');
    ctx.beginPath();
    ctx.moveTo(0, 1);
    ctx.lineTo(35, 12);
    ctx.lineTo(0, 23);
    ctx.closePath();
    ctx.fillStyle = fg;
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = '#881337';
    ctx.stroke();
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(10.5, 12, 4, 0, Math.PI * 2);
    ctx.fill();
  });

  // 15. Shaded Royal Istana Castle (96×96)
  createCanvasTexture(scene, 'castle_tex', 96, 96, (ctx) => {
    // Upper tower
    const tg = ctx.createLinearGradient(26, 8, 70, 38);
    tg.addColorStop(0, '#F59E0B');
    tg.addColorStop(0.6, '#D97706');
    tg.addColorStop(1, '#92400E');
    ctx.fillStyle = tg;
    ctx.fillRect(26, 10, 44, 28);
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(26, 10, 44, 28);

    // Upper battlements
    for (const bx of [26, 40, 54]) {
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(bx, 2, 11, 10);
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fillRect(bx + 1, 3, 9, 2);
      ctx.strokeRect(bx, 2, 11, 10);
    }

    // Main base
    const bg = ctx.createLinearGradient(8, 36, 88, 96);
    bg.addColorStop(0, '#F59E0B');
    bg.addColorStop(0.5, '#C2670E');
    bg.addColorStop(1, '#78350F');
    ctx.fillStyle = bg;
    ctx.fillRect(8, 36, 80, 60);
    ctx.strokeRect(8, 36, 80, 60);

    // Subtle stone course lines
    ctx.strokeStyle = 'rgba(69,26,3,0.22)';
    ctx.lineWidth = 1;
    for (let y = 48; y < 92; y += 11) {
      ctx.beginPath();
      ctx.moveTo(9, y);
      ctx.lineTo(87, y);
      ctx.stroke();
    }

    // Lower battlements
    for (let x = 8; x < 84; x += 16) {
      ctx.fillStyle = '#FBBF24';
      ctx.fillRect(x, 26, 12, 12);
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.fillRect(x + 1, 27, 10, 2);
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(x, 26, 12, 12);
    }

    // Warm lit lancet windows
    const drawWin = (wx: number, wy: number) => {
      const wg = ctx.createLinearGradient(wx, wy, wx, wy + 12);
      wg.addColorStop(0, '#FEF08A');
      wg.addColorStop(1, '#EA580C');
      ctx.fillStyle = wg;
      rrect(ctx, wx, wy, 9, 12, 4.5);
      ctx.fill();
      ctx.strokeStyle = '#451A03';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    };
    drawWin(34, 19);
    drawWin(53, 19);

    // Arched royal dark doorway
    const dg = ctx.createLinearGradient(35, 52, 35, 96);
    dg.addColorStop(0, '#0F172A');
    dg.addColorStop(1, '#1E293B');
    ctx.fillStyle = dg;
    ctx.beginPath();
    ctx.moveTo(35, 96);
    ctx.lineTo(35, 62);
    ctx.arc(48, 62, 13, Math.PI, 0);
    ctx.lineTo(61, 96);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  });

  // 16. Boss Lava Bridge Plank (32×18)
  createCanvasTexture(scene, 'tile_bridge', 32, 18, (ctx) => {
    const pg = ctx.createLinearGradient(0, 0, 0, 14);
    pg.addColorStop(0, '#FDE047');
    pg.addColorStop(0.35, '#D97706');
    pg.addColorStop(1, '#78350F');
    rrect(ctx, 0.5, 0.5, 31, 12.5, 2.5);
    ctx.fillStyle = pg;
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = '#451A03';
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.fillRect(2, 2, 28, 2);
    // Iron chains beneath
    ctx.fillStyle = '#475569';
    rrect(ctx, 4, 11.5, 4.5, 6, 1.5);
    ctx.fill();
    rrect(ctx, 23.5, 11.5, 4.5, 6, 1.5);
    ctx.fill();
  });

  // 17. Glowing Lava Tile (32×32)
  createCanvasTexture(scene, 'lava_tile', 32, 32, (ctx) => {
    const lg = ctx.createLinearGradient(0, 2, 0, 32);
    lg.addColorStop(0, '#FEF08A');
    lg.addColorStop(0.22, '#F97316');
    lg.addColorStop(0.6, '#DC2626');
    lg.addColorStop(1, '#7F1D1D');
    ctx.fillStyle = lg;
    ctx.fillRect(0, 4, 32, 28);
    // Bubbling glowing crust waves
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(8, 6.5, 4, Math.PI, 0);
    ctx.arc(22, 6.5, 5, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = 'rgba(254, 240, 138, 0.55)';
    rrect(ctx, 3, 15, 11, 3.5, 1.5);
    ctx.fill();
    rrect(ctx, 18, 22, 10, 3.2, 1.5);
    ctx.fill();
  });

  // 18. Flickering Castle Wall Torch (14×26)
  const drawTorch = (key: string, rx: number, ry: number) => {
    createCanvasTexture(scene, key, 14, 26, (ctx) => {
      // Soft radial torch glow
      const halo = ctx.createRadialGradient(7, 8, 1, 7, 8, 9);
      halo.addColorStop(0, 'rgba(254, 240, 138, 0.7)');
      halo.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, 14, 18);

      // Bracket + wooden handle
      ctx.fillStyle = '#78350F';
      ctx.fillRect(5.2, 13, 3.6, 12);
      ctx.fillStyle = '#64748B';
      rrect(ctx, 3, 12, 8, 3.2, 1);
      ctx.fill();

      // Flame layers
      ctx.fillStyle = '#F97316';
      ctx.beginPath();
      ctx.ellipse(7, 8.2, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.ellipse(7, 9.2, Math.max(2, rx * 0.58), Math.max(2.5, ry * 0.62), 0, 0, Math.PI * 2);
      ctx.fill();
    });
  };
  drawTorch('torch_1', 4.8, 6.2);
  drawTorch('torch_2', 3.9, 5.2);

  // 19. Boss Fireball Orb (18×18)
  createCanvasTexture(scene, 'boss_fireball', 18, 18, (ctx) => {
    const fg = ctx.createRadialGradient(7.5, 7.5, 1.5, 9, 9, 8.6);
    fg.addColorStop(0, '#FFFFFF');
    fg.addColorStop(0.32, '#FEF08A');
    fg.addColorStop(0.68, '#F97316');
    fg.addColorStop(1, '#DC2626');
    ctx.beginPath();
    ctx.arc(9, 9, 8.4, 0, Math.PI * 2);
    ctx.fillStyle = fg;
    ctx.fill();
  });

  // 20. Hero Star Blast projectile (22×22)
  createCanvasTexture(scene, 'star_blast', 22, 22, (ctx) => {
    const halo = ctx.createRadialGradient(11, 11, 2, 11, 11, 11);
    halo.addColorStop(0, 'rgba(255,255,255,0.95)');
    halo.addColorStop(0.45, 'rgba(250,204,21,0.85)');
    halo.addColorStop(0.8, 'rgba(56,189,248,0.45)');
    halo.addColorStop(1, 'rgba(56,189,248,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, 22, 22);
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(11, 2);
    ctx.lineTo(13.5, 8.5);
    ctx.lineTo(20, 11);
    ctx.lineTo(13.5, 13.5);
    ctx.lineTo(11, 20);
    ctx.lineTo(8.5, 13.5);
    ctx.lineTo(2, 11);
    ctx.lineTo(8.5, 8.5);
    ctx.closePath();
    ctx.fill();
  });

  // 21. Golden Bridge Axe (26×30)
  createCanvasTexture(scene, 'kapak_axe', 26, 30, (ctx) => {
    // Handle
    const hg = ctx.createLinearGradient(10, 0, 16, 0);
    hg.addColorStop(0, '#92400E');
    hg.addColorStop(0.5, '#D97706');
    hg.addColorStop(1, '#78350F');
    rrect(ctx, 10.5, 4, 5, 24, 2);
    ctx.fillStyle = hg;
    ctx.fill();
    // Blade
    const bg = ctx.createLinearGradient(2, 3, 24, 18);
    bg.addColorStop(0, '#FEF9C3');
    bg.addColorStop(0.5, '#FACC15');
    bg.addColorStop(1, '#B45309');
    rrect(ctx, 2, 4, 22, 13.5, 5);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.lineWidth = 1.3;
    ctx.strokeStyle = '#78350F';
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.fillRect(5, 6, 15, 2.5);
  });

  // 22. Golden Trophy Star (28×30)
  createCanvasTexture(scene, 'trophy_star', 28, 30, (ctx) => {
    ctx.fillStyle = '#78350F';
    rrect(ctx, 6, 24, 16, 5, 1.5);
    ctx.fill();
    const tg = ctx.createLinearGradient(4, 3, 24, 20);
    tg.addColorStop(0, '#FEF9C3');
    tg.addColorStop(0.45, '#FACC15');
    tg.addColorStop(1, '#B45309');
    ctx.fillStyle = tg;
    ctx.fillRect(11, 17, 6, 8);
    rrect(ctx, 4, 3, 20, 15, 6);
    ctx.fill();
    ctx.lineWidth = 1.3;
    ctx.strokeStyle = '#78350F';
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    rrect(ctx, 7.5, 5.5, 5, 9, 2);
    ctx.fill();
  });

  // 23. VFX Particles & Grounded Contact Shadow
  createCanvasTexture(scene, 'px_spark', 10, 10, (ctx) => {
    ctx.fillStyle = '#FEF9C3';
    ctx.beginPath();
    ctx.moveTo(5, 0);
    ctx.lineTo(6.4, 3.6);
    ctx.lineTo(10, 5);
    ctx.lineTo(6.4, 6.4);
    ctx.lineTo(5, 10);
    ctx.lineTo(3.6, 6.4);
    ctx.lineTo(0, 5);
    ctx.lineTo(3.6, 3.6);
    ctx.closePath();
    ctx.fill();
  });

  createCanvasTexture(scene, 'px_brick_bit', 8, 8, (ctx) => {
    const bg = ctx.createLinearGradient(0, 0, 8, 8);
    bg.addColorStop(0, '#FCD34D');
    bg.addColorStop(0.5, '#EA580C');
    bg.addColorStop(1, '#9A3412');
    rrect(ctx, 0.5, 0.5, 7, 7, 1.5);
    ctx.fillStyle = bg;
    ctx.fill();
  });

  createCanvasTexture(scene, 'shadow_ellipse', 40, 12, (ctx) => {
    const sg = ctx.createRadialGradient(20, 6, 2, 20, 6, 19);
    sg.addColorStop(0, 'rgba(15, 23, 42, 0.42)');
    sg.addColorStop(0.65, 'rgba(15, 23, 42, 0.18)');
    sg.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.ellipse(20, 6, 19, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  createCanvasTexture(scene, 'ambient_sparkle', 10, 10, (ctx) => {
    const g = ctx.createRadialGradient(5, 5, 0.5, 5, 5, 5);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.45, 'rgba(254,240,138,0.8)');
    g.addColorStop(1, 'rgba(254,240,138,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 10, 10);
  });

  createCanvasTexture(scene, 'ambient_ember', 8, 8, (ctx) => {
    const g = ctx.createRadialGradient(4, 4, 0.5, 4, 4, 4);
    g.addColorStop(0, 'rgba(254,249,195,1)');
    g.addColorStop(0.5, 'rgba(249,115,22,0.85)');
    g.addColorStop(1, 'rgba(220,38,38,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 8, 8);
  });
}
