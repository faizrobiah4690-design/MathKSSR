import Phaser from 'phaser';
import { ADVENTURE_WORLDS, type AdventureBiomeMeta } from '../adventureEngine';
import type { KiraCerdasController } from '../controller';
import { gameSfx } from '../sfx';
import { getTotalAdventureStars } from '../storage';
import {
  attachSceneKeydown,
  createMuteButton,
  createTactileButton,
  drawBackdropPattern,
  drawFacetedStar,
  drawGlossyCard,
  ensureBiomeBackdropTexture,
  FONT_BODY,
  FONT_DISPLAY,
  GAME_W,
  PALETTE,
  prefersReducedMotion,
} from '../theme';
import { ensureProceduralTextures, spawnFloatingText } from '../vfx';

export class AdventureMapScene extends Phaser.Scene {
  private ctrl!: KiraCerdasController;

  constructor() {
    super('AdventureMapScene');
  }

  create(): void {
    this.ctrl = this.registry.get('controller') as KiraCerdasController;
    ensureProceduralTextures(this);
    drawBackdropPattern(this);

    const isBm = this.ctrl.lang === 'bm';
    const adv = this.ctrl.save.adventure;
    const totalStars = getTotalAdventureStars(this.ctrl.save);

    // Top-left Back Button (>=48x48)
    createTactileButton(this, {
      x: 34,
      y: 34,
      width: 48,
      height: 48,
      label: '←',
      fill: PALETTE.cardWhite,
      shadow: PALETTE.cardBorder,
      textColor: PALETTE.ink,
      fontSize: 22,
      radius: 14,
      onClick: () => {
        gameSfx.tap(this.ctrl.muted);
        this.scene.start('TitleScene');
      },
    });

    // Title & Total Stars Pill
    this.add
      .text(GAME_W / 2, 26, isBm ? 'DUNIA KEMBARA' : 'ADVENTURE WORLD', {
        fontFamily: FONT_DISPLAY,
        fontSize: '20px',
        fontStyle: '800',
        color: PALETTE.ink,
      })
      .setOrigin(0.5);

    this.add
      .text(
        GAME_W / 2,
        48,
        isBm ? `★ ${totalStars}/15 Bintang • 5 Bioma Boss` : `★ ${totalStars}/15 Stars • 5 Boss Biomes`,
        {
          fontFamily: FONT_BODY,
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#B45309',
        }
      )
      .setOrigin(0.5);

    // Top-right Mute Button
    const muteBtn = createMuteButton(
      this,
      GAME_W - 34,
      34,
      () => this.ctrl.muted,
      () => {
        this.ctrl.toggleMute();
        gameSfx.tap(this.ctrl.muted);
        this.ctrl.publishSnapshot({ scene: 'adventure-map' });
      }
    );

    // Winding Adventure Trail Path connecting the 5 biome nodes with soft shadow beads
    const startY = 122;
    const stepY = 104;
    const trailGfx = this.add.graphics();
    for (let i = 0; i < ADVENTURE_WORLDS.length - 1; i++) {
      const y1 = startY + i * stepY + 42;
      const y2 = startY + (i + 1) * stepY - 42;
      const x1 = i % 2 === 0 ? 74 : GAME_W - 74;
      const x2 = (i + 1) % 2 === 0 ? 74 : GAME_W - 74;
      const lit = i + 2 <= adv.unlockedCount;
      for (let s = 0; s <= 4; s += 1) {
        const t = s / 4;
        const bx = x1 + (x2 - x1) * t;
        const by = y1 + (y2 - y1) * t;
        trailGfx.fillStyle(lit ? PALETTE.amber : PALETTE.emerald, lit ? 0.55 : 0.2);
        trailGfx.fillCircle(bx, by, 4);
      }
    }

    // Render 5 Illustrated Biome Nodes
    ADVENTURE_WORLDS.forEach((world, idx) => {
      const unlocked = world.order <= adv.unlockedCount;
      const rec = adv.worlds[world.id] ?? { stars: 0, bestScore: 0, cleared: false };
      const isCurrentFrontier = world.order === adv.unlockedCount;
      const y = startY + idx * stepY;
      this.createBiomeCard(world, y, unlocked, isCurrentFrontier, rec.stars, rec.bestScore, isBm);
    });

    // Bottom Tip
    this.add
      .text(
        GAME_W / 2,
        652,
        isBm
          ? 'Kalahkan Penjaga Boss setiap dunia untuk buka bioma baharu! (Kekunci 1–5)'
          : 'Defeat each Biome Boss to unlock the next world! (Keys 1–5)',
        {
          fontFamily: FONT_BODY,
          fontSize: '11.5px',
          fontStyle: '600',
          color: PALETTE.mutedInk,
          align: 'center',
          wordWrap: { width: 356 },
        }
      )
      .setOrigin(0.5);

    attachSceneKeydown(this, (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        this.scene.start('TitleScene');
        return;
      }
      if (ev.key.toLowerCase() === 'm') {
        this.ctrl.toggleMute();
        muteBtn.updateLabel();
        this.ctrl.publishSnapshot({ scene: 'adventure-map' });
        return;
      }
      const num = Number(ev.key);
      if (num >= 1 && num <= ADVENTURE_WORLDS.length) {
        const target = ADVENTURE_WORLDS[num - 1]!;
        if (target.order <= this.ctrl.save.adventure.unlockedCount) {
          this.enterWorld(target);
        } else {
          gameSfx.gentleHint(this.ctrl.muted);
          spawnFloatingText(
            this,
            GAME_W / 2,
            startY + (num - 1) * stepY - 26,
            isBm ? 'Tamatkan dunia sebelumnya dulu!' : 'Clear previous world first!',
            '#B45309',
            14
          );
        }
      }
    });

    this.ctrl.publishSnapshot({ scene: 'adventure-map' });
    this.ctrl.announce(
      isBm
        ? `Peta Dunia Kembara. ${adv.unlockedCount} daripada 5 dunia dibuka.`
        : `Adventure World Map. ${adv.unlockedCount} of 5 worlds unlocked.`
    );
  }

  private enterWorld(world: AdventureBiomeMeta): void {
    gameSfx.tap(this.ctrl.muted);
    this.ctrl.selectedAdventureWorld = world.id;
    this.ctrl.selectedMode = world.mode;
    this.scene.start('AdventurePlayScene');
  }

  private createBiomeCard(
    world: AdventureBiomeMeta,
    y: number,
    unlocked: boolean,
    isCurrentFrontier: boolean,
    stars: number,
    bestScore: number,
    isBm: boolean
  ): void {
    const cardW = 346;
    const cardH = 84;
    const c = this.add.container(GAME_W / 2, y);
    const g = this.add.graphics();

    const draw = (pressed: boolean, hovered: boolean) => {
      g.clear();
      const oy = pressed ? 3 : 0;
      const borderCol = isCurrentFrontier
        ? world.accentHex
        : hovered && unlocked
          ? world.accentHex
          : PALETTE.cardBorder;
      drawGlossyCard(
        g,
        -cardW / 2,
        -cardH / 2 + oy,
        cardW,
        cardH - 2,
        18,
        unlocked ? PALETTE.cardWhite : PALETTE.softSurface,
        borderCol,
        unlocked ? 0.14 : 0.06
      );
      if (isCurrentFrontier || (hovered && unlocked)) {
        g.lineStyle(2.5, world.accentHex, 1);
        g.strokeRoundedRect(-cardW / 2, -cardH / 2 + oy, cardW, cardH - 2, 18);
      }
    };

    draw(false, false);
    c.add(g);

    // Miniature painted illustrated biome thumbnail inside left badge!
    const thumbKey = ensureBiomeBackdropTexture(this, world.id, 66, 66, 13);
    if (thumbKey) {
      const thumb = this.add
        .image(-cardW / 2 + 41, -1, thumbKey)
        .setAlpha(unlocked ? 1 : 0.42);
      c.add(thumb);
    }

    // Order Number / Lock badge centered over thumbnail
    const emblemBg = this.add.graphics();
    emblemBg.fillStyle(unlocked ? 0x0f172a : 0x334155, unlocked ? 0.35 : 0.55);
    emblemBg.fillCircle(-cardW / 2 + 41, -1, 16);
    c.add(emblemBg);

    const emblemTxt = this.add
      .text(-cardW / 2 + 41, -1, unlocked ? String(world.order) : '🔒', {
        fontFamily: FONT_DISPLAY,
        fontSize: unlocked ? '20px' : '18px',
        fontStyle: '800',
        color: '#FFFFFF',
        stroke: '#0F172A',
        strokeThickness: 2,
      })
      .setOrigin(0.5);
    c.add(emblemTxt);

    // Biome Title
    c.add(
      this.add
        .text(-cardW / 2 + 86, -18, isBm ? world.nameBm : world.nameEn, {
          fontFamily: FONT_DISPLAY,
          fontSize: '16px',
          fontStyle: 'bold',
          color: unlocked ? PALETTE.ink : '#64748B',
        })
        .setOrigin(0, 0.5)
    );

    // Boss & Trail Subtitle
    const subStr = unlocked
      ? isBm
        ? `Boss: ${world.bossNameBm} • 4 Laluan`
        : `Boss: ${world.bossNameEn} • 4 Trail Steps`
      : isBm
        ? 'Tewaskan bioma sebelumnya untuk buka'
        : 'Clear previous biome to unlock';
    c.add(
      this.add
        .text(-cardW / 2 + 86, 5, subStr, {
          fontFamily: FONT_BODY,
          fontSize: '11.5px',
          fontStyle: '600',
          color: PALETTE.mutedInk,
        })
        .setOrigin(0, 0.5)
    );

    // Tag pill on bottom-left of text area
    const tagStr = isCurrentFrontier
      ? isBm
        ? '▶ MULA KEMBARA'
        : '▶ PLAY NOW'
      : bestScore > 0
        ? `${isBm ? 'Terbaik' : 'Best'}: ${bestScore}`
        : `[${world.order}]`;
    c.add(
      this.add
        .text(-cardW / 2 + 86, 24, tagStr, {
          fontFamily: FONT_BODY,
          fontSize: '11px',
          fontStyle: 'bold',
          color: isCurrentFrontier ? world.accentCss : PALETTE.mutedInk,
        })
        .setOrigin(0, 0.5)
    );

    // Crisp faceted star medals on right side!
    if (unlocked) {
      const starGfx = this.add.graphics();
      for (let s = 0; s < 3; s += 1) {
        drawFacetedStar(starGfx, cardW / 2 - 54 + s * 19, -12, 8.2, 3.8, s < stars);
      }
      c.add(starGfx);
    } else {
      c.add(
        this.add
          .text(cardW / 2 - 14, -12, '🔒', { fontFamily: FONT_BODY, fontSize: '15px' })
          .setOrigin(1, 0.5)
      );
    }

    // Animated Faceted Star Beacon on active frontier world
    if (isCurrentFrontier) {
      const heroDot = this.add.image(cardW / 2 - 26, 18, 'px_star').setScale(1.0);
      c.add(heroDot);
      if (!prefersReducedMotion()) {
        this.tweens.add({
          targets: heroDot,
          y: 12,
          scale: 1.18,
          duration: 750,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        });
      }
    }

    const zone = this.add
      .zone(0, 0, cardW, cardH)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: unlocked });
    c.add(zone);

    let down = false;
    zone.on('pointerover', () => {
      if (unlocked) draw(down, true);
    });
    zone.on('pointerout', () => {
      down = false;
      draw(false, false);
    });
    zone.on('pointerdown', () => {
      if (!unlocked) {
        gameSfx.gentleHint(this.ctrl.muted);
        spawnFloatingText(
          this,
          GAME_W / 2,
          y - 32,
          isBm ? 'Buka dunia sebelumnya dulu!' : 'Clear previous world first!',
          '#B45309',
          14
        );
        return;
      }
      down = true;
      draw(true, true);
    });
    zone.on('pointerup', () => {
      const fire = down && unlocked;
      down = false;
      draw(false, true);
      if (fire) {
        this.enterWorld(world);
      }
    });
  }
}
