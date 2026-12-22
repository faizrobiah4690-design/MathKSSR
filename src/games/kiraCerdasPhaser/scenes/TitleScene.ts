import Phaser from 'phaser';
import type { KiraCerdasController } from '../controller';
import { SIFIR_TABLES } from '../engine';
import { gameSfx } from '../sfx';
import { getHighestScoreAcrossModes, getMasteredSifirCount } from '../storage';
import {
  attachSceneKeydown,
  createMuteButton,
  createTactileButton,
  drawBackdropPattern,
  drawGlossyCard,
  FONT_BODY,
  FONT_DISPLAY,
  GAME_W,
  PALETTE,
  prefersReducedMotion,
} from '../theme';
import { ensureProceduralTextures } from '../vfx';

export class TitleScene extends Phaser.Scene {
  private ctrl!: KiraCerdasController;

  constructor() {
    super('TitleScene');
  }

  create(): void {
    this.ctrl = this.registry.get('controller') as KiraCerdasController;
    ensureProceduralTextures(this);
    drawBackdropPattern(this);

    const save = this.ctrl.save;
    const isBm = this.ctrl.lang === 'bm';

    // Top-right Mute Button (>=48x48)
    const muteBtn = createMuteButton(
      this,
      GAME_W - 36,
      36,
      () => this.ctrl.muted,
      () => {
        this.ctrl.toggleMute();
        gameSfx.tap(this.ctrl.muted);
        this.ctrl.publishSnapshot({ scene: 'title' });
      }
    );

    // Top-left glossy KSSR badge
    const badgeBg = this.add.graphics();
    drawGlossyCard(badgeBg, 18, 18, 170, 34, 17, PALETTE.emeraldSoft, PALETTE.emerald, 0.08);
    this.add
      .text(103, 35, isBm ? 'KSSR Tahun 1–6' : 'KSSR Year 1–6', {
        fontFamily: FONT_BODY,
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#065534',
      })
      .setOrigin(0.5);

    // Grounded soft shadow beneath mascot
    const mascotShadow = this.add
      .image(GAME_W / 2, 182, 'shadow_ellipse')
      .setScale(1.45, 0.95)
      .setAlpha(0.75);

    // Procedural Illustrated Kira-Bot Mascot Emblem
    const mascot = this.buildMascotEmblem(GAME_W / 2, 134);
    if (!prefersReducedMotion()) {
      this.tweens.add({
        targets: mascot,
        y: 126,
        duration: 1500,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
      this.tweens.add({
        targets: mascotShadow,
        scaleX: 1.2,
        alpha: 0.45,
        duration: 1500,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }

    // Floating faceted star medals & diamond sparkles around mascot
    const starPositions = [
      { x: 94, y: 102, scale: 1.0, tex: 'px_star' },
      { x: GAME_W - 94, y: 108, scale: 0.9, tex: 'px_star' },
      { x: 118, y: 164, scale: 0.85, tex: 'px_spark' },
      { x: GAME_W - 114, y: 160, scale: 0.9, tex: 'px_spark' },
    ];
    for (const sp of starPositions) {
      const s = this.add.image(sp.x, sp.y, sp.tex).setScale(sp.scale).setAlpha(0.92);
      if (sp.tex === 'px_spark') s.setTint(0xfbbf24);
      if (!prefersReducedMotion()) {
        this.tweens.add({
          targets: s,
          angle: { from: -12, to: 12 },
          scale: { from: sp.scale * 0.88, to: sp.scale * 1.12 },
          duration: 1300 + Math.floor(sp.x * 3),
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        });
      }
    }

    // Main Title
    this.add
      .text(GAME_W / 2, 214, 'KIRA CERDAS', {
        fontFamily: FONT_DISPLAY,
        fontSize: '36px',
        fontStyle: '800',
        color: PALETTE.ink,
      })
      .setOrigin(0.5);

    this.add
      .text(
        GAME_W / 2,
        248,
        isBm ? 'Latihan Matematik Adaptif • 5 Operasi' : 'Adaptive Math Arena • 5 Operations',
        {
          fontFamily: FONT_BODY,
          fontSize: '14px',
          fontStyle: '600',
          color: PALETTE.mutedInk,
        }
      )
      .setOrigin(0.5);

    // Glossy High-Contrast Stats Summary Card
    const cardX = 20;
    const cardY = 276;
    const cardW = GAME_W - 40;
    const cardH = 196;
    const card = this.add.graphics();
    drawGlossyCard(card, cardX, cardY, cardW, cardH, 20, PALETTE.cardWhite, PALETTE.cardBorder, 0.12);

    const bestScore = getHighestScoreAcrossModes(save);
    const masteredCount = getMasteredSifirCount(save);

    const statCols = [
      {
        x: cardX + cardW * 0.2,
        label: isBm ? 'Skor Terbaik' : 'Best Score',
        value: String(bestScore),
        color: '#087246',
      },
      {
        x: cardX + cardW * 0.5,
        label: isBm ? 'Jumlah Bintang' : 'Total Stars',
        value: `★ ${save.totalStars}`,
        color: '#B45309',
      },
      {
        x: cardX + cardW * 0.8,
        label: isBm ? 'Sifir Kuasai' : 'Tables',
        value: `${masteredCount}/11`,
        color: '#0284C7',
      },
    ];

    for (const st of statCols) {
      this.add
        .text(st.x, cardY + 32, st.value, {
          fontFamily: FONT_DISPLAY,
          fontSize: '22px',
          fontStyle: 'bold',
          color: st.color,
        })
        .setOrigin(0.5);
      this.add
        .text(st.x, cardY + 56, st.label, {
          fontFamily: FONT_BODY,
          fontSize: '11px',
          fontStyle: '600',
          color: PALETTE.mutedInk,
        })
        .setOrigin(0.5);
    }

    // Divider line
    card.lineStyle(1, PALETTE.cardBorder, 1);
    card.lineBetween(cardX + 16, cardY + 76, cardX + cardW - 16, cardY + 76);

    // Sifir 2–12 Mastery Strip with tactile glossy pills
    this.add
      .text(
        cardX + 16,
        cardY + 90,
        isBm ? 'Rekod Sifir 2–12 (Disimpan Automatik):' : 'Sifir 2–12 Mastery (Auto-Saved):',
        {
          fontFamily: FONT_BODY,
          fontSize: '12px',
          fontStyle: 'bold',
          color: PALETTE.ink,
        }
      )
      .setOrigin(0, 0.5);

    const pillW = 26;
    const pillGap = 3.5;
    const stripW = SIFIR_TABLES.length * pillW + (SIFIR_TABLES.length - 1) * pillGap;
    const startX = GAME_W / 2 - stripW / 2 + pillW / 2;

    SIFIR_TABLES.forEach((tbl, idx) => {
      const stat = save.sifirMastery[String(tbl)];
      const attempts = stat?.attempts ?? 0;
      const pct = attempts > 0 ? (stat!.correct / attempts) * 100 : -1;
      const pillFill =
        attempts >= 3 && pct >= 80
          ? PALETTE.emerald
          : attempts > 0
            ? PALETTE.amber
            : PALETTE.softSurface;
      const pillShadow =
        attempts >= 3 && pct >= 80
          ? PALETTE.emeraldDark
          : attempts > 0
            ? PALETTE.amberDark
            : PALETTE.cardBorder;
      const pillText = attempts > 0 ? '#FFFFFF' : PALETTE.mutedInk;

      const px = startX + idx * (pillW + pillGap);
      const py = cardY + 124;
      const g = this.add.graphics();
      g.fillStyle(pillShadow, 0.45);
      g.fillRoundedRect(px - pillW / 2, py - 14, pillW, 32, 8);
      g.fillStyle(pillFill, 1);
      g.fillRoundedRect(px - pillW / 2, py - 16, pillW, 32, 8);
      g.fillStyle(0xffffff, attempts > 0 ? 0.25 : 0.6);
      g.fillRoundedRect(px - pillW / 2 + 2, py - 14, pillW - 4, 10, 5);

      this.add
        .text(px, py, String(tbl), {
          fontFamily: FONT_DISPLAY,
          fontSize: '12px',
          fontStyle: 'bold',
          color: pillText,
        })
        .setOrigin(0.5);
    });

    // Weak queue friendly note
    const weakCount = save.weakQueue.length;
    const queueNote =
      weakCount > 0
        ? isBm
          ? `📌 ${weakCount} soalan ulangan sedia membantu kamu kuasai semula`
          : `📌 ${weakCount} practice items ready for gentle review`
        : isBm
          ? '✨ Tiada login wajib • Skor & bintang disimpan di peranti ini'
          : '✨ No login needed • Scores & stars saved on this device';
    this.add
      .text(GAME_W / 2, cardY + 168, queueNote, {
        fontFamily: FONT_BODY,
        fontSize: '11.5px',
        fontStyle: '600',
        color: PALETTE.mutedInk,
        align: 'center',
        wordWrap: { width: cardW - 24 },
      })
      .setOrigin(0.5);

    // Primary CTA: MULA MAIN (>=48px tall)
    const startGame = () => {
      gameSfx.tap(this.ctrl.muted);
      this.scene.start('SelectScene');
    };

    createTactileButton(this, {
      x: GAME_W / 2,
      y: 526,
      width: 320,
      height: 60,
      label: isBm ? 'MULA MAIN  ▶' : 'START PLAYING  ▶',
      fill: PALETTE.emerald,
      shadow: PALETTE.emeraldDark,
      fontSize: 21,
      radius: 18,
      onClick: startGame,
    });

    // Secondary CTA: Adventure World Mini-Game Mode (>=48px)
    const openAdventure = () => {
      gameSfx.tap(this.ctrl.muted);
      this.scene.start('AdventureMapScene');
    };

    createTactileButton(this, {
      x: GAME_W / 2,
      y: 600,
      width: 320,
      height: 52,
      label: isBm ? '🗺️ DUNIA KEMBARA (5 BOSS)' : '🗺️ ADVENTURE WORLD (5 BOSS)',
      fill: PALETTE.purple,
      shadow: PALETTE.purpleDark,
      textColor: '#FFFFFF',
      fontSize: 16,
      radius: 16,
      onClick: openAdventure,
    });

    this.add
      .text(
        GAME_W / 2,
        652,
        isBm
          ? 'Sentuh skrin atau guna Enter / A (Kembara) / Numpad'
          : 'Tap screen or press Enter / A (Adventure) / Numpad',
        {
          fontFamily: FONT_BODY,
          fontSize: '12px',
          fontStyle: '600',
          color: PALETTE.mutedInk,
        }
      )
      .setOrigin(0.5);

    attachSceneKeydown(this, (ev: KeyboardEvent) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        startGame();
      } else if (ev.key.toLowerCase() === 'a') {
        ev.preventDefault();
        openAdventure();
      } else if (ev.key.toLowerCase() === 'm') {
        this.ctrl.toggleMute();
        muteBtn.updateLabel();
        this.ctrl.publishSnapshot({ scene: 'title' });
      }
    });

    this.ctrl.publishSnapshot({ scene: 'title' });
    this.ctrl.announce(
      isBm ? 'Kira Cerdas sedia dimainkan. Tekan Mula Main.' : 'Kira Cerdas ready.'
    );
  }

  private buildMascotEmblem(x: number, y: number): Phaser.GameObjects.Container {
    const c = this.add.container(x, y);
    const g = this.add.graphics();
    // Layered soft glowing emerald halo
    g.fillStyle(PALETTE.emeraldSoft, 0.7);
    g.fillCircle(0, 0, 56);
    g.fillStyle(0xa7f3d0, 0.6);
    g.fillCircle(0, 0, 46);
    // Ear pods
    g.fillStyle(PALETTE.emeraldDark, 1);
    g.fillRoundedRect(-42, -12, 10, 22, 5);
    g.fillRoundedRect(32, -12, 10, 22, 5);
    // 3-tone shaded bot head
    g.fillStyle(PALETTE.emeraldDark, 1);
    g.fillRoundedRect(-36, -28, 72, 62, 21);
    g.fillStyle(PALETTE.emerald, 1);
    g.fillRoundedRect(-36, -31, 72, 59, 20);
    // Glossy crown sheen
    g.fillStyle(0x34d399, 0.45);
    g.fillRoundedRect(-30, -28, 60, 16, 12);
    // Antenna with glowing gold orb
    g.lineStyle(4, PALETTE.amberDark, 1);
    g.lineBetween(0, -30, 0, -45);
    g.fillStyle(0xfef08a, 0.45);
    g.fillCircle(0, -47, 11);
    g.fillStyle(PALETTE.gold, 1);
    g.fillCircle(0, -47, 6.5);
    g.fillStyle(0xffffff, 0.85);
    g.fillCircle(-2, -49, 2);
    // Glossy glass visor screen
    g.fillStyle(0xe2e8f0, 1);
    g.fillRoundedRect(-26, -17, 52, 28, 11);
    g.fillStyle(0xffffff, 1);
    g.fillRoundedRect(-25, -16, 50, 26, 10);
    // Diagonal glass reflection
    g.fillStyle(0xbae6fd, 0.25);
    g.fillTriangle(-20, -15, -2, -15, -20, 4);
    // Expressive eyes with dual catchlights
    g.fillStyle(PALETTE.inkHex, 1);
    g.fillCircle(-11, -4, 4.8);
    g.fillCircle(11, -4, 4.8);
    g.fillStyle(0xffffff, 1);
    g.fillCircle(-9.5, -5.8, 1.8);
    g.fillCircle(12.5, -5.8, 1.8);
    g.fillCircle(-12.2, -2.5, 0.9);
    g.fillCircle(9.8, -2.5, 0.9);
    // Soft rosy cheeks
    g.fillStyle(0xfb7185, 0.35);
    g.fillEllipse(-17, 4, 8, 5);
    g.fillEllipse(17, 4, 8, 5);
    // Warm smile arc
    g.lineStyle(3, PALETTE.emeraldDark, 1);
    g.beginPath();
    g.arc(0, 13, 9, 0.15 * Math.PI, 0.85 * Math.PI, false);
    g.strokePath();
    c.add(g);
    return c;
  }
}
