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

    // Winding Adventure Trail Path connecting the 5 biome cards
    const startY = 122;
    const stepY = 104;
    const trailGfx = this.add.graphics();
    trailGfx.lineStyle(5, PALETTE.emerald, 0.25);
    for (let i = 0; i < ADVENTURE_WORLDS.length - 1; i++) {
      const y1 = startY + i * stepY;
      const y2 = startY + (i + 1) * stepY;
      const x1 = i % 2 === 0 ? 74 : GAME_W - 74;
      const x2 = (i + 1) % 2 === 0 ? 74 : GAME_W - 74;
      trailGfx.lineBetween(x1, y1 + 36, x2, y2 - 36);
    }

    // Render 5 Biome Nodes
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
      const alpha = unlocked ? 1 : 0.62;

      // Shadow
      g.fillStyle(unlocked ? world.accentDarkHex : PALETTE.cardBorder, 0.25);
      g.fillRoundedRect(-cardW / 2, -cardH / 2 + 4, cardW, cardH, 18);

      // Card body
      g.fillStyle(unlocked ? PALETTE.cardWhite : PALETTE.softSurface, alpha);
      g.fillRoundedRect(-cardW / 2, -cardH / 2 + oy, cardW, cardH - 2, 18);

      // Biome sky strip on left
      g.fillStyle(unlocked ? world.skyHex : 0xe2e8f0, alpha);
      g.fillRoundedRect(-cardW / 2 + 8, -cardH / 2 + 8 + oy, 64, cardH - 18, 13);

      // Mini hill silhouette inside emblem
      g.fillStyle(unlocked ? world.hillHex : 0xcbd5e1, alpha);
      g.fillRoundedRect(-cardW / 2 + 12, 8 + oy, 56, 20, 8);

      // Border
      const borderCol = isCurrentFrontier
        ? world.accentHex
        : hovered && unlocked
          ? world.accentHex
          : PALETTE.cardBorder;
      g.lineStyle(isCurrentFrontier || (hovered && unlocked) ? 2.5 : 1.5, borderCol, 1);
      g.strokeRoundedRect(-cardW / 2, -cardH / 2 + oy, cardW, cardH - 2, 18);
    };

    draw(false, false);
    c.add(g);

    // Order Number / Lock Icon inside left emblem
    const emblemTxt = this.add
      .text(-cardW / 2 + 40, -6, unlocked ? String(world.order) : '🔒', {
        fontFamily: FONT_DISPLAY,
        fontSize: unlocked ? '24px' : '22px',
        fontStyle: '800',
        color: unlocked ? world.accentCss : '#64748B',
      })
      .setOrigin(0.5);
    c.add(emblemTxt);

    // Biome Title
    c.add(
      this.add
        .text(-cardW / 2 + 84, -18, isBm ? world.nameBm : world.nameEn, {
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
        .text(-cardW / 2 + 84, 5, subStr, {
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
        .text(-cardW / 2 + 84, 24, tagStr, {
          fontFamily: FONT_BODY,
          fontSize: '11px',
          fontStyle: 'bold',
          color: isCurrentFrontier ? world.accentCss : PALETTE.mutedInk,
        })
        .setOrigin(0, 0.5)
    );

    // Right Stars
    const starStr = `${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}`;
    c.add(
      this.add
        .text(cardW / 2 - 14, -12, unlocked ? starStr : '🔒', {
          fontFamily: FONT_BODY,
          fontSize: '15px',
          color: stars > 0 ? '#D97706' : '#94A3B8',
        })
        .setOrigin(1, 0.5)
    );

    // Animated Hero Beacon on the active frontier world
    if (isCurrentFrontier) {
      const heroDot = this.add.image(cardW / 2 - 26, 18, 'px_star').setScale(1.1);
      c.add(heroDot);
      if (!prefersReducedMotion()) {
        this.tweens.add({
          targets: heroDot,
          y: 12,
          scale: 1.25,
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
