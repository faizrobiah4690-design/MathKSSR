import * as THREE from 'three';
import type { KafeTextureAtlas } from './textures';

interface SpriteParticle {
  sprite: THREE.Sprite;
  active: boolean;
  age: number;
  life: number;
  vx: number;
  vy: number;
  vz: number;
  baseScale: number;
  growScale: number;
  rotSpeed: number;
  wobbleSeed: number;
  gravity: number;
}

interface ConfettiParticle {
  mesh: THREE.Mesh;
  active: boolean;
  age: number;
  life: number;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
  rz: number;
}

const CONFETTI_COLORS = [
  '#FB7185',
  '#FBBF24',
  '#34D399',
  '#A78BFA',
  '#60A5FA',
  '#FDE68A',
];

export interface KafeVfxSystem {
  group: THREE.Group;
  spawnHearts: (origin: THREE.Vector3, count?: number) => void;
  spawnStarBurst: (origin: THREE.Vector3, count?: number) => void;
  spawnConfetti: (origin: THREE.Vector3, count?: number) => void;
  setSteamOrigin: (origin: THREE.Vector3) => void;
  update: (time: number, dt: number) => void;
  dispose: () => void;
}

export function createKafeVfxSystem(atlas: KafeTextureAtlas): KafeVfxSystem {
  const group = new THREE.Group();
  group.name = 'kafe-vfx-pool';

  const heartPool: SpriteParticle[] = [];
  const starPool: SpriteParticle[] = [];
  const steamPool: SpriteParticle[] = [];
  const motePool: SpriteParticle[] = [];
  const confettiPool: ConfettiParticle[] = [];

  const ownedMaterials: THREE.Material[] = [];
  const ownedGeometries: THREE.BufferGeometry[] = [];

  const makeSpritePool = (
    texture: THREE.CanvasTexture,
    count: number,
    blending: THREE.Blending,
  ): SpriteParticle[] => {
    const list: SpriteParticle[] = [];
    for (let i = 0; i < count; i++) {
      const mat = new THREE.SpriteMaterial({
        map: texture,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending,
      });
      ownedMaterials.push(mat);
      const sprite = new THREE.Sprite(mat);
      sprite.visible = false;
      group.add(sprite);
      list.push({
        sprite,
        active: false,
        age: 0,
        life: 1,
        vx: 0,
        vy: 0,
        vz: 0,
        baseScale: 0.25,
        growScale: 0.25,
        rotSpeed: 0,
        wobbleSeed: i * 1.73,
        gravity: 0,
      });
    }
    return list;
  };

  heartPool.push(...makeSpritePool(atlas.heartSprite, 20, THREE.NormalBlending));
  starPool.push(...makeSpritePool(atlas.starSprite, 28, THREE.AdditiveBlending));
  steamPool.push(...makeSpritePool(atlas.steamSprite, 16, THREE.NormalBlending));
  motePool.push(...makeSpritePool(atlas.glowSprite, 18, THREE.AdditiveBlending));

  // Pre-seed cozy floating sunbeam dust motes drifting across the arched window lounge
  for (let i = 0; i < motePool.length; i++) {
    const p = motePool[i];
    p.active = true;
    p.age = (i / motePool.length) * 6.0;
    p.life = 5.5 + (i % 4) * 1.1;
    p.vx = 0.06 + (i % 3) * 0.025;
    p.vy = 0.045 + ((i * 3) % 5) * 0.015;
    p.vz = ((i % 2) === 0 ? 1 : -1) * 0.035;
    p.baseScale = 0.055 + (i % 3) * 0.028;
    p.growScale = 0.025;
    p.gravity = 0;
    p.rotSpeed = 0;
    p.sprite.position.set(
      -4.7 + (i * 0.71) % 3.6,
      0.85 + ((i * 1.37) % 2.45),
      -0.9 + ((i * 1.91) % 3.1),
    );
    p.sprite.visible = true;
  }

  const confettiGeo = new THREE.PlaneGeometry(0.11, 0.065);
  ownedGeometries.push(confettiGeo);

  for (let i = 0; i < 42; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 1,
    });
    ownedMaterials.push(mat);
    const mesh = new THREE.Mesh(confettiGeo, mat);
    mesh.visible = false;
    group.add(mesh);
    confettiPool.push({
      mesh,
      active: false,
      age: 0,
      life: 1.5,
      vx: 0,
      vy: 0,
      vz: 0,
      rx: 0,
      ry: 0,
      rz: 0,
    });
  }

  const steamOrigin = new THREE.Vector3(1.75, 1.52, -1.9);
  let steamTimer = 0;

  const acquireSprite = (pool: SpriteParticle[]): SpriteParticle | null => {
    for (const p of pool) {
      if (!p.active) return p;
    }
    return pool[0] ?? null;
  };

  const spawnHearts = (origin: THREE.Vector3, count = 6) => {
    for (let i = 0; i < count; i++) {
      const p = acquireSprite(heartPool);
      if (!p) return;
      p.active = true;
      p.age = -i * 0.06;
      p.life = 1.2 + Math.random() * 0.45;
      p.vx = (Math.random() - 0.5) * 0.55;
      p.vy = 0.85 + Math.random() * 0.55;
      p.vz = (Math.random() - 0.5) * 0.45;
      p.baseScale = 0.16 + Math.random() * 0.08;
      p.growScale = 0.16;
      p.gravity = 0;
      p.rotSpeed = (Math.random() - 0.5) * 0.4;
      p.sprite.position.set(
        origin.x + (Math.random() - 0.5) * 0.35,
        origin.y + Math.random() * 0.25,
        origin.z + (Math.random() - 0.5) * 0.25,
      );
      p.sprite.material.rotation = 0;
      p.sprite.material.opacity = 0;
      p.sprite.visible = true;
    }
  };

  const spawnStarBurst = (origin: THREE.Vector3, count = 16) => {
    for (let i = 0; i < count; i++) {
      const p = acquireSprite(starPool);
      if (!p) return;
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.3;
      const speed = 1.2 + Math.random() * 1.4;
      p.active = true;
      p.age = 0;
      p.life = 0.85 + Math.random() * 0.4;
      p.vx = Math.cos(angle) * speed * 0.75;
      p.vy = 1.25 + Math.random() * 1.35;
      p.vz = Math.sin(angle) * speed * 0.75;
      p.baseScale = 0.18 + Math.random() * 0.12;
      p.growScale = -0.1;
      p.gravity = 2.6;
      p.rotSpeed = (Math.random() - 0.5) * 6;
      p.sprite.position.set(origin.x, origin.y, origin.z);
      p.sprite.material.opacity = 1;
      p.sprite.scale.setScalar(p.baseScale);
      p.sprite.visible = true;
    }
  };

  const spawnConfetti = (origin: THREE.Vector3, count = 30) => {
    let spawned = 0;
    for (const c of confettiPool) {
      if (spawned >= count) break;
      if (c.active) continue;
      c.active = true;
      c.age = 0;
      c.life = 1.45 + Math.random() * 0.75;
      const angle = Math.random() * Math.PI * 2;
      const radial = 0.8 + Math.random() * 1.7;
      c.vx = Math.cos(angle) * radial;
      c.vy = 2.2 + Math.random() * 1.8;
      c.vz = Math.sin(angle) * radial;
      c.rx = (Math.random() - 0.5) * 10;
      c.ry = (Math.random() - 0.5) * 10;
      c.rz = (Math.random() - 0.5) * 8;
      c.mesh.position.set(
        origin.x + (Math.random() - 0.5) * 0.25,
        origin.y + Math.random() * 0.25,
        origin.z + (Math.random() - 0.5) * 0.25,
      );
      c.mesh.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
      const mat = c.mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = 1;
      c.mesh.visible = true;
      spawned++;
    }
  };

  const setSteamOrigin = (origin: THREE.Vector3) => {
    steamOrigin.copy(origin);
  };

  const updateSpritePool = (
    pool: SpriteParticle[],
    time: number,
    dt: number,
    wobbleAmp: number,
    peakOpacity: number,
  ) => {
    for (const p of pool) {
      if (!p.active) continue;
      p.age += dt;
      if (p.age < 0) {
        p.sprite.visible = false;
        continue;
      }
      if (p.age >= p.life) {
        p.active = false;
        p.sprite.visible = false;
        continue;
      }
      p.sprite.visible = true;
      const t = p.age / p.life;
      p.vy -= p.gravity * dt;
      p.sprite.position.x += (p.vx + Math.sin(time * 3.5 + p.wobbleSeed) * wobbleAmp) * dt;
      p.sprite.position.y += p.vy * dt;
      p.sprite.position.z += p.vz * dt;
      p.sprite.material.rotation += p.rotSpeed * dt;

      const fadeIn = Math.min(1, t * 5);
      const fadeOut = 1 - Math.pow(t, 1.8);
      p.sprite.material.opacity = fadeIn * fadeOut * peakOpacity;
      const s = Math.max(0.01, p.baseScale + p.growScale * t);
      p.sprite.scale.setScalar(s);
    }
  };

  const update = (time: number, dt: number) => {
    // Emit delicate espresso steam curls every ~0.26s
    steamTimer += dt;
    if (steamTimer >= 0.26) {
      steamTimer = 0;
      const p = acquireSprite(steamPool);
      if (p) {
        p.active = true;
        p.age = 0;
        p.life = 1.9 + Math.random() * 0.5;
        p.vx = (Math.random() - 0.5) * 0.08;
        p.vy = 0.42 + Math.random() * 0.14;
        p.vz = (Math.random() - 0.5) * 0.08;
        p.baseScale = 0.14;
        p.growScale = 0.34;
        p.gravity = 0;
        p.rotSpeed = (Math.random() - 0.5) * 0.5;
        p.sprite.position.set(
          steamOrigin.x + (Math.random() - 0.5) * 0.09,
          steamOrigin.y,
          steamOrigin.z + (Math.random() - 0.5) * 0.09,
        );
        p.sprite.material.opacity = 0;
        p.sprite.visible = true;
      }
    }

    updateSpritePool(heartPool, time, dt, 0.28, 0.96);
    updateSpritePool(starPool, time, dt, 0.12, 1.0);
    updateSpritePool(steamPool, time, dt, 0.14, 0.42);

    // Respawn gentle floating golden dust motes seamlessly inside sunbeam zone
    for (let i = 0; i < motePool.length; i++) {
      const p = motePool[i];
      p.age += dt;
      if (p.age >= p.life) {
        p.age = 0;
        p.sprite.position.set(
          -4.9 + ((i * 0.53 + Math.sin(time + i)) % 3.0 + 3.0) % 3.0,
          0.7 + ((i * 0.41) % 1.9),
          -0.8 + ((i * 0.89) % 2.8),
        );
      }
      const t = p.age / p.life;
      p.sprite.position.x += (p.vx + Math.sin(time * 0.9 + p.wobbleSeed) * 0.04) * dt;
      p.sprite.position.y += (p.vy + Math.cos(time * 1.1 + p.wobbleSeed) * 0.03) * dt;
      p.sprite.position.z += p.vz * dt;
      const fade = Math.sin(t * Math.PI);
      const twinkle = 0.65 + 0.35 * Math.sin(time * 2.6 + p.wobbleSeed * 2.1);
      p.sprite.material.opacity = fade * twinkle * 0.28;
      p.sprite.scale.setScalar(p.baseScale + p.growScale * fade);
      p.sprite.visible = true;
    }

    for (const c of confettiPool) {
      if (!c.active) continue;
      c.age += dt;
      if (c.age >= c.life) {
        c.active = false;
        c.mesh.visible = false;
        continue;
      }
      const t = c.age / c.life;
      c.vy -= 4.2 * dt;
      c.vx *= 0.985;
      c.vz *= 0.985;
      c.mesh.position.x += c.vx * dt;
      c.mesh.position.y = Math.max(0.04, c.mesh.position.y + c.vy * dt);
      c.mesh.position.z += c.vz * dt;
      c.mesh.rotation.x += c.rx * dt;
      c.mesh.rotation.y += c.ry * dt;
      c.mesh.rotation.z += c.rz * dt;
      const mat = c.mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = t > 0.65 ? Math.max(0, 1 - (t - 0.65) / 0.35) : 1;
    }
  };

  const dispose = () => {
    for (const geo of ownedGeometries) geo.dispose();
    for (const mat of ownedMaterials) mat.dispose();
    ownedGeometries.length = 0;
    ownedMaterials.length = 0;
  };

  return {
    group,
    spawnHearts,
    spawnStarBurst,
    spawnConfetti,
    setSteamOrigin,
    update,
    dispose,
  };
}
