import Phaser from 'phaser';
import { getAdventureWorldById, getNextAdventureWorld } from '../adventureEngine';
import type { KiraCerdasController } from '../controller';
import { MODE_META } from '../engine';
import { gameSfx } from '../sfx';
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
import { burstCelebration, ensureProceduralTextures } from '../vfx';

export class ResultScene extends Phaser.Scene {
  private ctrl!: KiraCerdasController;

  constructor() {
    super('ResultScene');
  }

  create(): void {
    this.ctrl = this.registry.get('controller') as KiraCerdasController;
    ensureProceduralTextures(this);
    drawBackdropPattern(this);

    const res = this.ctrl.lastResult;
    const isBm = this.ctrl.lang === 'bm';
    const stars = res?.stars ?? 1;

    gameSfx.result(stars, this.ctrl.muted);
    burstCelebration(this, GAME_W / 2, 128, 'victory');

    // Top-right Mute Button
    const muteBtn = createMuteButton(
      this,
      GAME_W - 36,
      36,
      () => this.ctrl.muted,
      () => {
        this.ctrl.toggleMute();
        gameSfx.tap(this.ctrl.muted);
        this.ctrl.publishSnapshot({ scene: 'result', stars });
      }
    );

    // New Best or New World Unlocked Ribbon
    const isAdv = this.ctrl.lastSessionKind === 'adventure';
    const currentWorld = isAdv ? getAdventureWorldById(this.ctrl.selectedAdventureWorld) : null;
    const nextWorld = isAdv ? getNextAdventureWorld(this.ctrl.selectedAdventureWorld) : null;

    if (isAdv && this.ctrl.lastUnlockedNextWorld && nextWorld) {
      const rib = this.add.graphics();
      rib.fillStyle(PALETTE.purple, 1);
      rib.fillRoundedRect(GAME_W / 2 - 112, 22, 224, 30, 15);
      this.add
        .text(
          GAME_W / 2,
          37,
          isBm ? `🔓 ${nextWorld.nameBm} Dibuka!` : `🔓 ${nextWorld.nameEn} Unlocked!`,
          {
            fontFamily: FONT_DISPLAY,
            fontSize: '12px',
            fontStyle: 'bold',
            color: '#FFFFFF',
          }
        )
        .setOrigin(0.5);
    } else if (this.ctrl.lastIsNewBest) {
      const rib = this.add.graphics();
      rib.fillStyle(PALETTE.amber, 1);
      rib.fillRoundedRect(GAME_W / 2 - 84, 22, 168, 30, 15);
      this.add
        .text(GAME_W / 2, 37, isBm ? '🏆 REKOD BAHARU!' : '🏆 NEW HIGH SCORE!', {
          fontFamily: FONT_DISPLAY,
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#FFFFFF',
        })
        .setOrigin(0.5);
    }

    // 1-3 Animated Stars
    const starXs = [GAME_W / 2 - 64, GAME_W / 2, GAME_W / 2 + 64];
    starXs.forEach((sx, idx) => {
      const earned = idx < stars;
      const starTxt = this.add
        .text(sx, 108, earned ? '★' : '☆', {
          fontFamily: FONT_DISPLAY,
          fontSize: idx === 1 ? '62px' : '50px',
          color: earned ? '#F59E0B' : '#CBD5E1',
          stroke: '#FFFFFF',
          strokeThickness: 4,
        })
        .setOrigin(0.5);

      if (earned && !prefersReducedMotion()) {
        starTxt.setScale(0.2);
        this.tweens.add({
          targets: starTxt,
          scale: 1,
          duration: 360,
          delay: idx * 140,
          ease: 'Back.easeOut',
        });
      }
    });

    // Headline
    const headline =
      stars === 3
        ? isBm
          ? 'CEMERLANG SEKALI!'
          : 'OUTSTANDING!'
        : stars === 2
          ? isBm
            ? 'HEBAT! TERUSKAN!'
            : 'GREAT JOB!'
          : isBm
            ? 'SYABAS, CUBA LAGI!'
            : 'NICE EFFORT!';

    this.add
      .text(GAME_W / 2, 174, headline, {
        fontFamily: FONT_DISPLAY,
        fontSize: '28px',
        fontStyle: '800',
        color: PALETTE.ink,
      })
      .setOrigin(0.5);

    const modeMeta = MODE_META[res?.mode ?? this.ctrl.selectedMode];
    const subtitleLabel =
      isAdv && currentWorld
        ? isBm
          ? `🗺️ ${currentWorld.nameBm} • ${currentWorld.bossNameBm} Ditewaskan!`
          : `🗺️ ${currentWorld.nameEn} • ${currentWorld.bossNameEn} Defeated!`
        : isBm
          ? `Mod ${modeMeta.labelBm}`
          : `${modeMeta.labelEn} Mode`;
    this.add
      .text(GAME_W / 2, 206, subtitleLabel, {
        fontFamily: FONT_BODY,
        fontSize: '13px',
        fontStyle: 'bold',
        color: PALETTE.mutedInk,
      })
      .setOrigin(0.5);

    // Summary Card
    const cardX = 22;
    const cardY = 230;
    const cardW = GAME_W - 44;
    const cardH = 228;
    const card = this.add.graphics();
    card.fillStyle(PALETTE.cardWhite, 1);
    card.fillRoundedRect(cardX, cardY, cardW, cardH, 20);
    card.lineStyle(2, PALETTE.cardBorder, 1);
    card.strokeRoundedRect(cardX, cardY, cardW, cardH, 20);

    const statItems = [
      {
        label: isBm ? 'Skor Sesi' : 'Score',
        value: String(res?.score ?? 0),
        color: '#087246',
      },
      {
        label: isBm ? 'Ketepatan' : 'Accuracy',
        value: `${res?.accuracyPct ?? 0}%`,
        color: '#0284C7',
      },
      {
        label: isBm ? 'Kombo Terbaik' : 'Best Combo',
        value: `×${res?.bestStreak ?? 0}`,
        color: '#D97706',
      },
      {
        label: isBm ? 'Aras Adaptif' : 'Adaptive Tier',
        value: isBm ? `Aras ${res?.adaptiveTierReached ?? 1}` : `Tier ${res?.adaptiveTierReached ?? 1}`,
        color: '#7C3AED',
      },
    ];

    statItems.forEach((st, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const bx = cardX + 16 + col * ((cardW - 42) / 2 + 10);
      const by = cardY + 16 + row * 68;
      const bw = (cardW - 42) / 2;

      card.fillStyle(PALETTE.softSurface, 1);
      card.fillRoundedRect(bx, by, bw, 58, 12);

      this.add
        .text(bx + bw / 2, by + 20, st.value, {
          fontFamily: FONT_DISPLAY,
          fontSize: '21px',
          fontStyle: 'bold',
          color: st.color,
        })
        .setOrigin(0.5);
      this.add
        .text(bx + bw / 2, by + 44, st.label, {
          fontFamily: FONT_BODY,
          fontSize: '11px',
          fontStyle: '600',
          color: PALETTE.mutedInk,
        })
        .setOrigin(0.5);
    });

    // Review note for weak facts
    const missed = res?.missedSummaries ?? [];
    const reviewText =
      missed.length > 0
        ? (isBm ? 'Disimpan untuk ulangan: ' : 'Saved for review: ') +
          missed.slice(0, 3).join('  •  ')
        : isBm
          ? '✨ Semua soalan dijawab tepat! Mantap!'
          : '✨ All questions answered cleanly!';
    this.add
      .text(GAME_W / 2, cardY + 188, reviewText, {
        fontFamily: FONT_BODY,
        fontSize: '11px',
        fontStyle: 'bold',
        color: missed.length > 0 ? '#78350F' : '#065534',
        align: 'center',
        wordWrap: { width: cardW - 24 },
      })
      .setOrigin(0.5);

    // Primary CTA (>=48px): Replay or Advance to Next Adventure World
    const primaryAction = () => {
      gameSfx.tap(this.ctrl.muted);
      if (isAdv && nextWorld) {
        this.ctrl.selectedAdventureWorld = nextWorld.id;
        this.ctrl.selectedMode = nextWorld.mode;
        this.scene.start('AdventurePlayScene');
      } else if (isAdv) {
        this.scene.start('AdventurePlayScene');
      } else {
        this.scene.start('PlayScene');
      }
    };

    createTactileButton(this, {
      x: GAME_W / 2,
      y: 506,
      width: 326,
      height: 56,
      label:
        isAdv && nextWorld
          ? isBm
            ? `KEMBARA: ${nextWorld.nameBm.toUpperCase()} ▶`
            : `NEXT: ${nextWorld.nameEn.toUpperCase()} ▶`
          : isBm
            ? 'MAIN SEMULA  ↻'
            : 'PLAY AGAIN  ↻',
      fill: PALETTE.emerald,
      shadow: PALETTE.emeraldDark,
      fontSize: isAdv && nextWorld ? 16 : 19,
      radius: 16,
      onClick: primaryAction,
    });

    // Secondary CTA (>=48px)
    createTactileButton(this, {
      x: GAME_W / 2,
      y: 576,
      width: 326,
      height: 50,
      label: isAdv
        ? isBm
          ? '🗺️ PETA DUNIA KEMBARA'
          : '🗺️ ADVENTURE WORLD MAP'
        : isBm
          ? 'TUKAR MOD & TAHAP'
          : 'CHANGE MODE & LEVEL',
      fill: isAdv ? PALETTE.purple : PALETTE.sky,
      shadow: isAdv ? PALETTE.purpleDark : PALETTE.skyDark,
      fontSize: 16,
      radius: 16,
      onClick: () => {
        gameSfx.tap(this.ctrl.muted);
        this.scene.start(isAdv ? 'AdventureMapScene' : 'SelectScene');
      },
    });

    // Tertiary CTA: LAMAN UTAMA (>=48px)
    createTactileButton(this, {
      x: GAME_W / 2,
      y: 638,
      width: 200,
      height: 48,
      label: isBm ? 'Laman Utama' : 'Title Screen',
      fill: PALETTE.cardWhite,
      shadow: PALETTE.cardBorder,
      textColor: PALETTE.ink,
      fontSize: 14,
      radius: 14,
      onClick: () => {
        gameSfx.tap(this.ctrl.muted);
        this.scene.start('TitleScene');
      },
    });

    attachSceneKeydown(this, (ev: KeyboardEvent) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        primaryAction();
      } else if (ev.key.toLowerCase() === 'm') {
        this.ctrl.toggleMute();
        muteBtn.updateLabel();
        this.ctrl.publishSnapshot({ scene: 'result', stars });
      }
    });

    this.ctrl.publishSnapshot({
      scene: 'result',
      score: res?.score ?? 0,
      stars,
    });
    this.ctrl.announce(
      isBm
        ? `Tamat! Anda mendapat ${stars} bintang dan skor ${res?.score ?? 0}.`
        : `Finished! You earned ${stars} stars and scored ${res?.score ?? 0}.`
    );
  }
}
