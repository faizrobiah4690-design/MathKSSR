import Phaser from 'phaser';

// Helper to draw a miniature pixel grid onto a crisp Phaser texture (0 KB external assets!)
function createPixelTexture(
  scene: Phaser.Scene,
  key: string,
  grid: string[],
  palette: Record<string, number>,
  pixelSize = 2
): void {
  if (scene.textures.exists(key)) return;
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  const g = scene.make.graphics({ x: 0, y: 0 });

  for (let r = 0; r < rows; r += 1) {
    const line = grid[r]!;
    for (let c = 0; c < cols; c += 1) {
      const ch = line[c];
      if (!ch || ch === '.') continue;
      const color = palette[ch];
      if (color === undefined) continue;
      g.fillStyle(color, 1);
      g.fillRect(c * pixelSize, r * pixelSize, pixelSize, pixelSize);
    }
  }

  g.generateTexture(key, cols * pixelSize, rows * pixelSize);
  g.destroy();
}

export function ensureMarioTextures(scene: Phaser.Scene): void {
  const heroPalette: Record<string, number> = {
    R: 0xe63946, // Red cap / songkok band
    D: 0x9b1c26, // Dark cap shade
    S: 0xffd1a9, // Skin
    E: 0x1e293b, // Eyes / dark outline
    W: 0xffffff, // White gloves / emblem
    B: 0x2563eb, // Blue overalls
    N: 0x1d4ed8, // Deep blue overall shadow
    Y: 0xfacc15, // Gold buttons / star
    K: 0x7c2d12, // Boots
  };

  const heroStarPalette: Record<string, number> = {
    ...heroPalette,
    R: 0xfacc15,
    D: 0xd97706,
    B: 0x0ea5e9,
    N: 0x0284c7,
  };

  const heroIdleGrid = [
    '...RRRRRR...',
    '..RRRRRRRR..',
    '..DDDWWDDD..',
    '..SSSSSSSS..',
    '.SSSESSSESS.',
    '..SSSSSSSS..',
    '..RRBBBBBR..',
    '.RRBYBBYBRR.',
    '.WWBBBBBBWW.',
    '..BBBBBBBB..',
    '..BBN..NBB..',
    '..BBN..NBB..',
    '.KKKK..KKKK.',
    '.KKKK..KKKK.',
  ];

  const heroRun1Grid = [
    '...RRRRRR...',
    '..RRRRRRRR..',
    '..DDDWWDDD..',
    '..SSSSSSSS..',
    '.SSSESSSESS.',
    '..SSSSSSSS..',
    '.RRRBBBBRR..',
    'WW.BYBBYB.R.',
    '...BBBBBBWW.',
    '..BBBBBBBB..',
    '.BBN....NBB.',
    '.KKK....NBB.',
    'KKK.....KKKK',
    '........KKKK',
  ];

  const heroRun2Grid = [
    '...RRRRRR...',
    '..RRRRRRRR..',
    '..DDDWWDDD..',
    '..SSSSSSSS..',
    '.SSSESSSESS.',
    '..SSSSSSSS..',
    '..RRBBBBBR..',
    '..RBYBBYBR..',
    '..WBBBBBBW..',
    '..BBBBBBBB..',
    '...BBN.NBB..',
    '...KKK.KKK..',
    '...KKK.KKK..',
    '............',
  ];

  const heroJumpGrid = [
    '...RRRRRR.WW',
    '..RRRRRRRRWW',
    '..DDDWWDDDR.',
    '..SSSSSSSS..',
    '.SSSESSSESS.',
    '..SSSSSSSS..',
    '.RRRBBBBBR..',
    'WW.BYBBYB...',
    '...BBBBBB...',
    '..BBBBBBBB..',
    '.BBN....NBB.',
    'KKKK....KKKK',
    'KKKK........',
    '............',
  ];

  createPixelTexture(scene, 'hero_idle', heroIdleGrid, heroPalette, 2);
  createPixelTexture(scene, 'hero_run1', heroRun1Grid, heroPalette, 2);
  createPixelTexture(scene, 'hero_run2', heroRun2Grid, heroPalette, 2);
  createPixelTexture(scene, 'hero_jump', heroJumpGrid, heroPalette, 2);
  createPixelTexture(scene, 'hero_star_idle', heroIdleGrid, heroStarPalette, 2);
  createPixelTexture(scene, 'hero_star_jump', heroJumpGrid, heroStarPalette, 2);

  // Cute Goomba-inspired Kumbang Nombor beetle (20x18)
  const enemyPalette: Record<string, number> = {
    P: 0x7e22ce, // Purple shell
    L: 0xa855f7, // Highlight shell
    D: 0x4c1d95, // Dark outline
    W: 0xffffff, // Eye white
    E: 0x0f172a, // Pupil
    F: 0xfbbf24, // Feet / cheeks
  };

  const enemyWalk1 = [
    '...DDDD...',
    '..DPPPPD..',
    '.DPLLLPPD.',
    'DPWWPPWWPD',
    'DPWEPPWEPD',
    'DPPPPPPPPD',
    '.DDDDDDDD.',
    '.FF....FF.',
    'FFF....FFF',
  ];

  const enemyWalk2 = [
    '...DDDD...',
    '..DPPPPD..',
    '.DPLLLPPD.',
    'DPWWPPWWPD',
    'DPWEPPWEPD',
    'DPPPPPPPPD',
    '.DDDDDDDD.',
    '..FF..FF..',
    '..FF..FF..',
  ];

  const enemyFlat = [
    '..........',
    '..........',
    '..........',
    '..........',
    '.DDDDDDDD.',
    'DPWEPPWEPD',
    'DPPPPPPPPD',
    '.DDDDDDDD.',
    '.FFF..FFF.',
  ];

  createPixelTexture(scene, 'enemy_1', enemyWalk1, enemyPalette, 2);
  createPixelTexture(scene, 'enemy_2', enemyWalk2, enemyPalette, 2);
  createPixelTexture(scene, 'enemy_flat', enemyFlat, enemyPalette, 2);

  // Gold Coin (16x16)
  const coinPalette: Record<string, number> = {
    O: 0xb45309,
    Y: 0xfacc15,
    L: 0xfef08a,
    W: 0xffffff,
  };
  createPixelTexture(
    scene,
    'coin_1',
    [
      '..OOOO..',
      '.OYYYYO.',
      'OYWLLYYO',
      'OYWLYYYO',
      'OYWLYYYO',
      'OYLLYYYO',
      '.OYYYYO.',
      '..OOOO..',
    ],
    coinPalette,
    2
  );
  createPixelTexture(
    scene,
    'coin_2',
    [
      '...OO...',
      '..OYYO..',
      '..OWYO..',
      '..OWYO..',
      '..OWYO..',
      '..OYYO..',
      '..OYYO..',
      '...OO...',
    ],
    coinPalette,
    2
  );

  // Super Bintang power-up (20x20)
  const starPalette: Record<string, number> = {
    O: 0xb45309,
    Y: 0xfacc15,
    W: 0xfef9c3,
    E: 0x0f172a,
  };
  createPixelTexture(
    scene,
    'powerup_star',
    [
      '....OO....',
      '...OYYO...',
      '..OYWYYO..',
      'OOYYYYYYOO',
      'OYYEYYEYYO',
      '.OYYYYYYO.',
      '..OYYYYO..',
      '.OYYOOYYO.',
      '.OO....OO.',
      '..........',
    ],
    starPalette,
    2
  );

  // Ground tiles (32x32) for 3 themes
  const makeGroundTile = (
    key: string,
    topColor: number,
    topLight: number,
    bodyColor: number,
    mortarColor: number
  ) => {
    if (scene.textures.exists(key)) return;
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(bodyColor, 1);
    g.fillRect(0, 0, 32, 32);
    // Grass / stone cap
    g.fillStyle(topColor, 1);
    g.fillRect(0, 0, 32, 8);
    g.fillStyle(topLight, 1);
    g.fillRect(0, 0, 32, 3);
    // Brick seams
    g.fillStyle(mortarColor, 1);
    g.fillRect(0, 8, 32, 2);
    g.fillRect(0, 20, 32, 2);
    g.fillRect(15, 8, 2, 12);
    g.fillRect(4, 20, 2, 12);
    g.fillRect(24, 20, 2, 12);
    g.generateTexture(key, 32, 32);
    g.destroy();
  };

  makeGroundTile('tile_ground_sunny', 0x22c55e, 0x86efac, 0xc86428, 0x7c2d12);
  makeGroundTile('tile_ground_underground', 0x0ea5e9, 0x7dd3fc, 0x1e3a5f, 0x0f172a);
  makeGroundTile('tile_ground_sunset', 0xfacc15, 0xfef08a, 0x9a3412, 0x451a03);
  makeGroundTile('tile_ground_castle', 0x64748b, 0x94a3b8, 0x334155, 0x0f172a);

  // Brick tiles (32x32) for 3 themes
  const makeBrickTile = (
    key: string,
    fill: number,
    highlight: number,
    mortar: number
  ) => {
    if (scene.textures.exists(key)) return;
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(mortar, 1);
    g.fillRect(0, 0, 32, 32);
    g.fillStyle(fill, 1);
    g.fillRect(2, 2, 13, 12);
    g.fillRect(17, 2, 13, 12);
    g.fillRect(2, 17, 7, 13);
    g.fillRect(11, 17, 13, 13);
    g.fillRect(26, 17, 4, 13);
    g.fillStyle(highlight, 1);
    g.fillRect(2, 2, 13, 2);
    g.fillRect(17, 2, 13, 2);
    g.fillRect(11, 17, 13, 2);
    g.generateTexture(key, 32, 32);
    g.destroy();
  };

  makeBrickTile('tile_brick_sunny', 0xd97706, 0xfbbf24, 0x78350f);
  makeBrickTile('tile_brick_underground', 0x0284c7, 0x38bdf8, 0x0c4a6e);
  makeBrickTile('tile_brick_sunset', 0xea580c, 0xfb923c, 0x7c2d12);
  makeBrickTile('tile_brick_castle', 0x475569, 0x94a3b8, 0x1e293b);

  // ? Answer blocks (36x36 for spacious readable numbers!)
  const makeQuestionBlock = (
    key: string,
    bg: number,
    border: number,
    hi: number,
    rivet: number
  ) => {
    if (scene.textures.exists(key)) return;
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(border, 1);
    g.fillRoundedRect(0, 0, 38, 36, 5);
    g.fillStyle(bg, 1);
    g.fillRoundedRect(2, 2, 34, 32, 4);
    g.fillStyle(hi, 1);
    g.fillRect(4, 3, 30, 3);
    // Corner rivets
    g.fillStyle(rivet, 1);
    g.fillRect(4, 4, 3, 3);
    g.fillRect(31, 4, 3, 3);
    g.fillRect(4, 29, 3, 3);
    g.fillRect(31, 29, 3, 3);
    g.generateTexture(key, 38, 36);
    g.destroy();
  };

  makeQuestionBlock('block_q_active', 0xf59e0b, 0x78350f, 0xfef08a, 0x92400e);
  makeQuestionBlock('block_q_glow', 0xfbbf24, 0x78350f, 0xffffff, 0xb45309);
  makeQuestionBlock('block_q_hint', 0x34d399, 0x065f46, 0xfef9c3, 0x047857);
  makeQuestionBlock('block_q_correct', 0x16a34a, 0x14532d, 0x86efac, 0x14532d);
  makeQuestionBlock('block_q_wrong', 0x94a3b8, 0x475569, 0xcbd5e1, 0x475569);

  // Locked Gate Barrier block (32x32)
  if (!scene.textures.exists('tile_gate')) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0x7c2d12, 1);
    g.fillRect(0, 0, 32, 32);
    g.fillStyle(0xea580c, 1);
    g.fillRect(2, 2, 28, 28);
    g.fillStyle(0xfef08a, 1);
    g.fillRect(12, 8, 8, 6);
    g.fillRect(10, 14, 12, 10);
    g.fillStyle(0x7c2d12, 1);
    g.fillRect(14, 17, 4, 5);
    g.generateTexture('tile_gate', 32, 32);
    g.destroy();
  }

  // Green Mario-style warp pipe segments
  if (!scene.textures.exists('pipe_top')) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0x14532d, 1);
    g.fillRect(0, 0, 44, 18);
    g.fillStyle(0x22c55e, 1);
    g.fillRect(2, 2, 40, 14);
    g.fillStyle(0x86efac, 1);
    g.fillRect(6, 2, 7, 14);
    g.fillStyle(0x15803d, 1);
    g.fillRect(30, 2, 10, 14);
    g.generateTexture('pipe_top', 44, 18);
    g.destroy();
  }
  if (!scene.textures.exists('pipe_body')) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0x14532d, 1);
    g.fillRect(0, 0, 38, 32);
    g.fillStyle(0x22c55e, 1);
    g.fillRect(2, 0, 34, 32);
    g.fillStyle(0x86efac, 1);
    g.fillRect(5, 0, 6, 32);
    g.fillStyle(0x15803d, 1);
    g.fillRect(26, 0, 10, 32);
    g.generateTexture('pipe_body', 38, 32);
    g.destroy();
  }

  // Moving platform (64x16)
  if (!scene.textures.exists('moving_plat')) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0x78350f, 1);
    g.fillRoundedRect(0, 0, 64, 16, 4);
    g.fillStyle(0xfbbf24, 1);
    g.fillRoundedRect(2, 2, 60, 12, 3);
    g.fillStyle(0xfef08a, 1);
    g.fillRect(4, 3, 56, 3);
    g.generateTexture('moving_plat', 64, 16);
    g.destroy();
  }

  // Bouncy safety cloud (96x22)
  if (!scene.textures.exists('bounce_cloud')) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0xe0f2fe, 1);
    g.fillRoundedRect(4, 6, 88, 16, 8);
    g.fillStyle(0xffffff, 1);
    g.fillCircle(24, 10, 10);
    g.fillCircle(48, 8, 12);
    g.fillCircle(72, 10, 10);
    g.fillStyle(0x38bdf8, 1);
    g.fillRect(20, 18, 56, 3);
    g.generateTexture('bounce_cloud', 96, 22);
    g.destroy();
  }

  // Background cloud
  if (!scene.textures.exists('cloud_bg')) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0xffffff, 0.92);
    g.fillRoundedRect(6, 14, 52, 16, 8);
    g.fillCircle(20, 14, 10);
    g.fillCircle(34, 10, 12);
    g.fillCircle(46, 15, 9);
    g.generateTexture('cloud_bg', 64, 32);
    g.destroy();
  }

  // Flagpole & Pennant
  if (!scene.textures.exists('flag_pole')) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0x16a34a, 1);
    g.fillRect(6, 14, 6, 166);
    g.fillStyle(0x86efac, 1);
    g.fillRect(7, 14, 2, 166);
    g.fillStyle(0xfacc15, 1);
    g.fillCircle(9, 9, 8);
    g.fillStyle(0xfef9c3, 1);
    g.fillCircle(7, 7, 3);
    g.generateTexture('flag_pole', 18, 180);
    g.destroy();
  }
  if (!scene.textures.exists('flag_pennant')) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0xe63946, 1);
    g.fillTriangle(0, 0, 34, 12, 0, 24);
    g.fillStyle(0xfacc15, 1);
    g.fillCircle(10, 12, 4);
    g.generateTexture('flag_pennant', 36, 24);
    g.destroy();
  }

  // Retro Pixel Istana (Castle) 96x96
  if (!scene.textures.exists('castle_tex')) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    // Main base
    g.fillStyle(0xb45309, 1);
    g.fillRect(8, 36, 80, 60);
    g.fillStyle(0xd97706, 1);
    g.fillRect(10, 38, 76, 58);
    // Battlements
    for (let x = 8; x < 84; x += 16) {
      g.fillStyle(0xb45309, 1);
      g.fillRect(x, 26, 12, 12);
      g.fillStyle(0xf59e0b, 1);
      g.fillRect(x + 2, 28, 8, 8);
    }
    // Upper tower
    g.fillStyle(0xb45309, 1);
    g.fillRect(26, 10, 44, 28);
    g.fillStyle(0xd97706, 1);
    g.fillRect(28, 12, 40, 26);
    for (let x = 26; x < 66; x += 14) {
      g.fillStyle(0xb45309, 1);
      g.fillRect(x, 2, 10, 10);
      g.fillStyle(0xf59e0b, 1);
      g.fillRect(x + 2, 4, 6, 6);
    }
    // Arched dark castle doorway
    g.fillStyle(0x1e293b, 1);
    g.fillRect(36, 60, 24, 36);
    g.fillCircle(48, 60, 12);
    // Windows
    g.fillStyle(0x1e293b, 1);
    g.fillRect(35, 20, 8, 11);
    g.fillRect(53, 20, 8, 11);
    g.generateTexture('castle_tex', 96, 96);
    g.destroy();
  }

  // Tiny spark & brick debris particles
  if (!scene.textures.exists('px_spark')) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0xfef08a, 1);
    g.fillRect(0, 0, 6, 6);
    g.generateTexture('px_spark', 6, 6);
    g.destroy();
  }
  if (!scene.textures.exists('px_brick_bit')) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0xea580c, 1);
    g.fillRect(0, 0, 8, 8);
    g.fillStyle(0xfbbf24, 1);
    g.fillRect(1, 1, 6, 2);
    g.generateTexture('px_brick_bit', 8, 8);
    g.destroy();
  }

  // ================================================================
  // WORLD 1-4 BOSS CASTLE PROCEDURAL PIXEL SPRITES (0 KB EXTERNAL!)
  // ================================================================
  // Raja Angka — Royal Spiked Number Beetle King (48x45 at pixelSize=3)
  const bossPalette: Record<string, number> = {
    Y: 0xfacc15, // Gold crown / horns
    L: 0xfef08a, // Crown highlight
    R: 0xdc2626, // Royal crimson cape / spikes
    P: 0x6b21a8, // Deep purple armor shell
    V: 0x9333ea, // Shell highlight
    D: 0x1e1b4b, // Dark obsidian outline
    W: 0xffffff, // Fierce eyes / teeth
    O: 0xf97316, // Fiery pupils / belly glow
    G: 0x475569, // Steel claws
  };
  const bossHurtPalette: Record<string, number> = {
    ...bossPalette,
    P: 0xfef08a,
    V: 0xffffff,
    R: 0xf97316,
  };

  const bossWalk1 = [
    '....Y..LY..Y....',
    '....YYYYYYYY....',
    '...DDYYYYYYDD...',
    '..DPVVVVVVVVPD..',
    '.DRPWWD..DWWPRD.',
    '.DPPWOD..DOWPPD.',
    '.DPPPPPPPPPPPPD.',
    'DRPPW.W..W.WPPRD',
    '.DDPYYYYYYYYPDD.',
    '..DPVYYYYYYVPD..',
    '.RRPPYYYYYYPPRR.',
    'RR.DPPPPPPPPD.RR',
    '...DDDD..DDDD...',
    '..GGG......GGG..',
    '..GGG......GGG..',
  ];

  const bossWalk2 = [
    '....Y..LY..Y....',
    '....YYYYYYYY....',
    '...DDYYYYYYDD...',
    '..DPVVVVVVVVPD..',
    '.DRPWWD..DWWPRD.',
    '.DPPWOD..DOWPPD.',
    '.DPPPPPPPPPPPPD.',
    'DRPPW.W..W.WPPRD',
    '.DDPYYYYYYYYPDD.',
    '..DPVYYYYYYVPD..',
    '.RRPPYYYYYYPPRR.',
    '..RDPPPPPPPPDR..',
    '....DDD..DDD....',
    '....GGG..GGG....',
    '................',
  ];

  createPixelTexture(scene, 'boss_1', bossWalk1, bossPalette, 3);
  createPixelTexture(scene, 'boss_2', bossWalk2, bossPalette, 3);
  createPixelTexture(scene, 'boss_hurt', bossWalk1, bossHurtPalette, 3);

  // Boss Lava Bridge Plank (32x18)
  if (!scene.textures.exists('tile_bridge')) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0x78350f, 1);
    g.fillRect(0, 0, 32, 16);
    g.fillStyle(0xd97706, 1);
    g.fillRect(2, 2, 28, 10);
    g.fillStyle(0xfef08a, 1);
    g.fillRect(2, 2, 28, 3);
    // Iron rivets / chain links
    g.fillStyle(0x475569, 1);
    g.fillRect(4, 12, 4, 6);
    g.fillRect(24, 12, 4, 6);
    g.generateTexture('tile_bridge', 32, 18);
    g.destroy();
  }

  // Glowing Lava Tile (32x32)
  if (!scene.textures.exists('lava_tile')) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0xdc2626, 1);
    g.fillRect(0, 8, 32, 24);
    g.fillStyle(0xf97316, 1);
    g.fillRect(0, 4, 32, 10);
    g.fillStyle(0xfef08a, 1);
    g.fillCircle(8, 6, 4);
    g.fillCircle(22, 7, 5);
    g.fillStyle(0xfacc15, 0.85);
    g.fillRect(4, 16, 10, 4);
    g.fillRect(18, 22, 10, 4);
    g.generateTexture('lava_tile', 32, 32);
    g.destroy();
  }

  // Flickering Castle Wall Torch (14x26)
  if (!scene.textures.exists('torch_1')) {
    const drawTorch = (key: string, flameW: number, flameH: number) => {
      const g = scene.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0x78350f, 1);
      g.fillRect(5, 13, 4, 12);
      g.fillStyle(0x475569, 1);
      g.fillRect(3, 12, 8, 3);
      g.fillStyle(0xf97316, 1);
      g.fillEllipse(7, 8, flameW, flameH);
      g.fillStyle(0xfef08a, 1);
      g.fillEllipse(7, 9, Math.max(4, flameW - 4), Math.max(4, flameH - 4));
      g.generateTexture(key, 14, 26);
      g.destroy();
    };
    drawTorch('torch_1', 10, 12);
    drawTorch('torch_2', 8, 10);
  }

  // Boss Fireball Orb (18x18)
  if (!scene.textures.exists('boss_fireball')) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0xdc2626, 1);
    g.fillCircle(9, 9, 8);
    g.fillStyle(0xf97316, 1);
    g.fillCircle(9, 9, 6);
    g.fillStyle(0xfef08a, 1);
    g.fillCircle(8, 8, 3);
    g.generateTexture('boss_fireball', 18, 18);
    g.destroy();
  }

  // Hero Star Blast projectile (22x22)
  if (!scene.textures.exists('star_blast')) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0x38bdf8, 0.55);
    g.fillCircle(11, 11, 10);
    g.fillStyle(0xfacc15, 1);
    g.fillCircle(11, 11, 7);
    g.fillStyle(0xffffff, 1);
    g.fillCircle(11, 11, 4);
    g.generateTexture('star_blast', 22, 22);
    g.destroy();
  }

  // Classic Mario 1-4 Golden Bridge Axe (26x30)
  if (!scene.textures.exists('kapak_axe')) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    // Wooden handle
    g.fillStyle(0x78350f, 1);
    g.fillRect(11, 4, 4, 24);
    // Gleaming golden blade
    g.fillStyle(0xd97706, 1);
    g.fillRoundedRect(2, 4, 22, 14, 5);
    g.fillStyle(0xfacc15, 1);
    g.fillRoundedRect(4, 6, 18, 10, 4);
    g.fillStyle(0xfef9c3, 1);
    g.fillRect(6, 7, 14, 3);
    g.generateTexture('kapak_axe', 26, 30);
    g.destroy();
  }

  // Golden Trophy Star (28x30)
  if (!scene.textures.exists('trophy_star')) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0x78350f, 1);
    g.fillRect(7, 24, 14, 5);
    g.fillStyle(0xd97706, 1);
    g.fillRect(11, 17, 6, 8);
    g.fillStyle(0xfacc15, 1);
    g.fillRoundedRect(4, 3, 20, 15, 6);
    g.fillStyle(0xfef9c3, 1);
    g.fillRect(8, 5, 6, 9);
    g.generateTexture('trophy_star', 28, 30);
    g.destroy();
  }
}
