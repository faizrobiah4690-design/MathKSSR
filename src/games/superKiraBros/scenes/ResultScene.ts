import Phaser from 'phaser';
import type { SuperKiraBrosController } from '../controller';
import { GAME_H, GAME_W, getMarioWorld, getNextMarioWorldId, prefersReducedMotion } from '../engine';
import { marioSfx } from '../sfx';
import { ensureMarioTextures } from '../sprites';

export class ResultScene extends Phaser.Scene {
  private ctrl!: SuperKiraBrosController;
  private keydownHandler?: (ev: KeyboardEvent) => void;

  constructor() {
    super('ResultScene');
  }

  create(): void {
    this.ctrl = this.registry.get('controller') as SuperKiraBrosController;
    ensureMarioTextures(this);

    const res = this.ctrl.lastResult;
    if (!res) {
      this.scene.start('TitleScene');
      return;
    }

    const isBm = this.ctrl.lang === 'bm';
    const worldDef = getMarioWorld(res.worldId);
    const nextWorldId = getNextMarioWorldId(res.worldId);
    const canPlayNext = nextWorldId !== null && this.ctrl.isWorldUnlocked(nextWorldId);

    this.cameras.main.setBackgroundColor(worldDef.skyHex);

    // Subtle celebration background backdrop
    this.add.image(68, 60, 'cloud_bg').setAlpha(0.75);
    this.add.image(404, 72, 'cloud_bg').setAlpha(0.75);
    this.add.image(424, GAME_H - 48, 'castle_tex').setAlpha(0.55);

    // Victory Card
    const card = this.add.graphics();
    card.fillStyle(0x0f172a, 0.3);
    card.fillRoundedRect(46, 28, 392, 306, 14);
    card.fillStyle(0xfffbeb, 1);
    card.fillRoundedRect(42, 22, 396, 306, 14);
    card.lineStyle(4, 0xd97706, 1);
    card.strokeRoundedRect(42, 22, 396, 306, 14);

    // Header pill (extra royal celebration when Boss Raja Angka is defeated!)
    const headerTitle = res.bossDefeated
      ? isBm
        ? '👑 RAJA ANGKA TEWAS! JUARA!'
        : '👑 KING NUMBER DEFEATED!'
      : isBm
        ? `DUNIA ${res.worldCode} TAMAT!`
        : `WORLD ${res.worldCode} CLEAR!`;

    this.add
      .text(GAME_W / 2, 46, headerTitle, {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: res.bossDefeated ? '19px' : '22px',
        fontStyle: 'bold',
        color: res.bossDefeated ? '#B45309' : '#15803D',
      })
      .setOrigin(0.5);

    if (res.bossDefeated) {
      this.add.image(76, 52, 'trophy_star').setScale(0.95);
      this.add.image(404, 52, 'trophy_star').setScale(0.95);
    }

    // Animated 1-3 Stars
    for (let i = 0; i < 3; i += 1) {
      const earned = i < res.stars;
      const sx = GAME_W / 2 + (i - 1) * 44;
      const starTxt = this.add
        .text(sx, 86, earned ? '★' : '☆', {
          fontFamily: 'system-ui, sans-serif',
          fontSize: '34px',
          color: earned ? '#F59E0B' : '#CBD5E1',
          stroke: earned ? '#78350F' : '#94A3B8',
          strokeThickness: 3,
        })
        .setOrigin(0.5)
        .setScale(prefersReducedMotion() ? 1 : 0.2);

      if (!prefersReducedMotion()) {
        this.tweens.add({
          targets: starTxt,
          scale: 1,
          duration: 280,
          delay: 90 + i * 110,
          ease: 'Back.easeOut',
        });
      }
    }

    // Score & Stats Grid
    const stats = [
      { label: isBm ? 'SKOR' : 'SCORE', value: String(res.score), color: '#1D4ED8' },
      { label: isBm ? 'SYILING' : 'COINS', value: `🪙 ${res.coins}`, color: '#B45309' },
      {
        label: isBm ? 'GERBANG TEPAT' : '1ST-TRY GATES',
        value: `${res.firstTryGates}/${res.totalGates}`,
        color: '#15803D',
      },
      { label: isBm ? 'KUMBANG DIPIJAK' : 'STOMPS', value: String(res.stomps), color: '#7E22CE' },
    ];

    stats.forEach((st, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const sx = 148 + col * 184;
      const sy = 140 + row * 48;

      this.add
        .rectangle(sx, sy, 168, 40, 0xfef3c7)
        .setStrokeStyle(2, 0xf59e0b);
      this.add
        .text(sx, sy - 9, st.label, {
          fontFamily: 'system-ui, -apple-system, sans-serif',
          fontSize: '9px',
          fontStyle: 'bold',
          color: '#78350F',
        })
        .setOrigin(0.5);
      this.add
        .text(sx, sy + 7, st.value, {
          fontFamily: 'system-ui, -apple-system, sans-serif',
          fontSize: '15px',
          fontStyle: 'bold',
          color: st.color,
        })
        .setOrigin(0.5);
    });

    // Newly unlocked world OR pedagogical memory recap ribbon
    const recapText =
      res.missedRecaps && res.missedRecaps.length > 0
        ? isBm
          ? `💡 Ingat Konsep: ${res.missedRecaps[0]}`
          : `💡 Remember: ${res.missedRecaps[0]}`
        : (res.weakMasteredInStage ?? 0) > 0
          ? isBm
            ? `🌟 Hebat! Kamu kuasai ${res.weakMasteredInStage} soalan ulangkaji!`
            : `🌟 Awesome! Mastered ${res.weakMasteredInStage} review question(s)!`
          : null;

    if (res.unlockedNextWorldId) {
      const nextDef = getMarioWorld(res.unlockedNextWorldId);
      this.add
        .rectangle(GAME_W / 2, 224, 360, 24, 0xdcfce7)
        .setStrokeStyle(2, 0x16a34a);
      this.add
        .text(
          GAME_W / 2,
          224,
          isBm
            ? `🔓 DUNIA ${nextDef.code} DIBUKA: ${nextDef.titleBm}!`
            : `🔓 WORLD ${nextDef.code} UNLOCKED: ${nextDef.titleEn}!`,
          {
            fontFamily: 'system-ui, -apple-system, sans-serif',
            fontSize: '10.5px',
            fontStyle: 'bold',
            color: '#14532D',
          }
        )
        .setOrigin(0.5);
    } else if (recapText) {
      this.add
        .rectangle(GAME_W / 2, 224, 360, 24, 0xe0f2fe)
        .setStrokeStyle(2, 0x0284c7);
      this.add
        .text(GAME_W / 2, 224, recapText, {
          fontFamily: 'system-ui, -apple-system, sans-serif',
          fontSize: '10.5px',
          fontStyle: 'bold',
          color: '#0C4A6E',
        })
        .setOrigin(0.5);
    }

    if (res.unlockedNextWorldId && recapText) {
      this.add
        .text(GAME_W / 2, 248, recapText, {
          fontFamily: 'system-ui, -apple-system, sans-serif',
          fontSize: '10px',
          fontStyle: 'bold',
          color: '#0369A1',
        })
        .setOrigin(0.5);
    }

    // Action Buttons
    const btnY = 282;
    const makeBtn = (
      x: number,
      w: number,
      fill: number,
      hover: number,
      label: string,
      onClick: () => void
    ) => {
      const bg = this.add
        .rectangle(x, btnY, w, 40, fill)
        .setStrokeStyle(2, 0x1e293b)
        .setInteractive({ useHandCursor: true });
      this.add
        .text(x, btnY, label, {
          fontFamily: 'system-ui, -apple-system, sans-serif',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#FFFFFF',
        })
        .setOrigin(0.5);
      bg.on('pointerover', () => bg.setFillStyle(hover));
      bg.on('pointerout', () => bg.setFillStyle(fill));
      bg.on('pointerdown', onClick);
    };

    if (canPlayNext && nextWorldId) {
      makeBtn(
        118,
        114,
        0x475569,
        0x64748b,
        isBm ? '🏠 PILIH DUNIA' : '🏠 WORLDS',
        () => {
          marioSfx.tap(this.ctrl.muted);
          this.scene.start('TitleScene');
        }
      );
      makeBtn(
        240,
        112,
        0x2563eb,
        0x3b82f6,
        isBm ? '↻ MAIN SEMULA' : '↻ REPLAY',
        () => {
          marioSfx.tap(this.ctrl.muted);
          this.scene.start('PlayScene', { worldId: res.worldId });
        }
      );
      makeBtn(
        362,
        116,
        0x16a34a,
        0x22c55e,
        isBm ? 'DUNIA BARU ▶' : 'NEXT WORLD ▶',
        () => {
          marioSfx.jump(this.ctrl.muted);
          this.ctrl.selectWorld(nextWorldId);
          this.scene.start('PlayScene', { worldId: nextWorldId });
        }
      );
    } else {
      makeBtn(
        162,
        156,
        0x475569,
        0x64748b,
        isBm ? '🏠 PILIH DUNIA' : '🏠 SELECT WORLD',
        () => {
          marioSfx.tap(this.ctrl.muted);
          this.scene.start('TitleScene');
        }
      );
      makeBtn(
        326,
        156,
        0x16a34a,
        0x22c55e,
        isBm ? '↻ MAIN SEMULA' : '↻ PLAY AGAIN',
        () => {
          marioSfx.jump(this.ctrl.muted);
          this.scene.start('PlayScene', { worldId: res.worldId });
        }
      );
    }

    this.ctrl.updateSnapshot({
      scene: 'ResultScene',
      worldId: res.worldId,
      score: res.score,
      coins: res.coins,
      stars: res.stars,
      finished: true,
      bossDefeated: Boolean(res.bossDefeated),
      visualAidVisible: false,
      visualAidKind: null,
      lastEvent: 'result_ready',
    });

    this.keydownHandler = (ev: KeyboardEvent) => {
      const target = ev.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (ev.repeat) return;
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        if (canPlayNext && nextWorldId) {
          this.ctrl.selectWorld(nextWorldId);
          this.scene.start('PlayScene', { worldId: nextWorldId });
        } else {
          this.scene.start('PlayScene', { worldId: res.worldId });
        }
      } else if (ev.key === 'Escape') {
        this.scene.start('TitleScene');
      }
    };
    window.addEventListener('keydown', this.keydownHandler);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.cleanup, this);
    this.events.once(Phaser.Scenes.Events.DESTROY, this.cleanup, this);
  }

  private cleanup(): void {
    if (this.keydownHandler) {
      window.removeEventListener('keydown', this.keydownHandler);
      this.keydownHandler = undefined;
    }
  }
}
