import Phaser from 'phaser';
import { SuperKiraBrosController } from './controller';
import { GAME_H, GAME_W } from './engine';
import { PlayScene } from './scenes/PlayScene';
import { ResultScene } from './scenes/ResultScene';
import { TitleScene } from './scenes/TitleScene';
import type { MarioHostCallbacks } from './types';

export interface SuperKiraBrosHandle {
  game: Phaser.Game;
  controller: SuperKiraBrosController;
  destroy: () => void;
}

export function createSuperKiraBrosGame(
  parent: HTMLElement,
  callbacks: MarioHostCallbacks
): SuperKiraBrosHandle {
  const controller = new SuperKiraBrosController(callbacks);

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent,
    width: GAME_W,
    height: GAME_H,
    backgroundColor: '#5C94FC',
    antialias: true,
    roundPixels: true,
    audio: {
      noAudio: true,
    },
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { x: 0, y: 920 },
        debug: false,
      },
    },
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: GAME_W,
      height: GAME_H,
    },
    render: {
      antialias: true,
      powerPreference: 'low-power',
    },
    fps: {
      target: 60,
      forceSetTimeOut: false,
      smoothStep: true,
    },
    scene: [TitleScene, PlayScene, ResultScene],
  };

  const game = new Phaser.Game(config);
  game.registry.set('controller', controller);

  let destroyed = false;
  if (typeof document !== 'undefined' && document.hidden) {
    game.events.once(Phaser.Core.Events.READY, () => {
      if (!destroyed && document.hidden) {
        game.loop.pause();
      }
    });
  }

  return {
    game,
    controller,
    destroy() {
      if (destroyed) return;
      destroyed = true;
      controller.dispose();
      game.destroy(true);
    },
  };
}
