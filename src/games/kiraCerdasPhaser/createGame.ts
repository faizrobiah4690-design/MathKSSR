import Phaser from 'phaser';
import { KiraCerdasController, type PhaserHostCallbacks } from './controller';
import { AdventureMapScene } from './scenes/AdventureMapScene';
import { AdventurePlayScene } from './scenes/AdventurePlayScene';
import { PlayScene } from './scenes/PlayScene';
import { ResultScene } from './scenes/ResultScene';
import { SelectScene } from './scenes/SelectScene';
import { TitleScene } from './scenes/TitleScene';
import { GAME_H, GAME_W, PALETTE } from './theme';

export interface KiraCerdasGameHandle {
  game: Phaser.Game;
  controller: KiraCerdasController;
  destroy: () => void;
}

export function createKiraCerdasPhaserGame(
  parent: HTMLElement,
  callbacks: PhaserHostCallbacks
): KiraCerdasGameHandle {
  const controller = new KiraCerdasController(callbacks);

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent,
    width: GAME_W,
    height: GAME_H,
    backgroundColor: PALETTE.bgCreamCss,
    antialias: true,
    roundPixels: true,
    // Disable Phaser's duplicate audio manager; we use our lightweight shared Web Audio synth.
    audio: {
      noAudio: true,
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
    scene: [TitleScene, SelectScene, PlayScene, AdventureMapScene, AdventurePlayScene, ResultScene],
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
