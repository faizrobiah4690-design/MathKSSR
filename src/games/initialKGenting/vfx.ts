import * as THREE from 'three';
import type { GraphicsQuality, SceneWeather } from './types';
import type { TextureLibrary } from './textures';

interface SmokeParticle {
  sprite: THREE.Sprite;
  active: boolean;
  age: number;
  life: number;
  vx: number;
  vy: number;
  vz: number;
  baseScale: number;
}

interface SparkParticle {
  mesh: THREE.Mesh;
  active: boolean;
  age: number;
  life: number;
  vx: number;
  vy: number;
  vz: number;
}

export interface VfxUpdateParams {
  dt: number;
  scene: SceneWeather;
  carPos: THREE.Vector3;
  carRight: THREE.Vector3;
  carForward: THREE.Vector3;
  carUp: THREE.Vector3;
  cameraPos: THREE.Vector3;
  cameraForward: THREE.Vector3;
  speedKmh: number;
  isDrifting: boolean;
  driftCombo: number;
  isBoosting: boolean;
  hitSparkTimer: number;
  lastGuardrailSide: -1 | 0 | 1;
  reducedMotion: boolean;
  motionBlur?: boolean;
}

export class VfxSystem {
  readonly group = new THREE.Group();

  private readonly smokePool: SmokeParticle[] = [];
  private readonly smokeMats: THREE.SpriteMaterial[] = [];
  private smokeCursor = 0;
  private smokeEmitAccum = 0;

  private readonly sparkPool: SparkParticle[] = [];
  private readonly sparkGeom = new THREE.BoxGeometry(0.11, 0.06, 0.42);
  private readonly sparkMatGold = new THREE.MeshBasicMaterial({
    color: new THREE.Color(2.4, 1.65, 0.35),
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
  private readonly sparkMatCyan = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0.45, 2.1, 2.6),
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
  private readonly sparkMatGreen = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0.55, 2.4, 1.0),
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
  private sparkCursor = 0;
  private sparkEmitAccum = 0;

  private rainPoints: THREE.Points | null = null;
  private rainGeom: THREE.BufferGeometry | null = null;
  private rainMat: THREE.PointsMaterial | null = null;
  private readonly tmpCamUp = new THREE.Vector3();
  private rainCount = 0;

  private speedLinesMesh: THREE.LineSegments | null = null;
  private speedLinesGeom: THREE.BufferGeometry | null = null;
  private speedLinesMat: THREE.LineBasicMaterial | null = null;
  private readonly speedLinePositions: Float32Array;
  private readonly speedLineSeeds: Float32Array;
  private readonly speedLineCount = 44;

  private readonly tmpVec = new THREE.Vector3();

  constructor(textures: TextureLibrary, quality: GraphicsQuality) {
    this.group.name = 'vfx-system';

    const smokeMax = quality === 'low' ? 24 : quality === 'medium' ? 42 : 60;
    for (let i = 0; i < smokeMax; i++) {
      const mat = new THREE.SpriteMaterial({
        map: textures.smokeSprite,
        color: 0xe2e8f0,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.visible = false;
      this.group.add(sprite);
      this.smokeMats.push(mat);
      this.smokePool.push({
        sprite,
        active: false,
        age: 0,
        life: 0.7,
        vx: 0,
        vy: 0,
        vz: 0,
        baseScale: 0.9,
      });
    }

    const sparkMax = quality === 'low' ? 32 : quality === 'medium' ? 56 : 84;
    for (let i = 0; i < sparkMax; i++) {
      const mesh = new THREE.Mesh(this.sparkGeom, this.sparkMatGold);
      mesh.visible = false;
      this.group.add(mesh);
      this.sparkPool.push({
        mesh,
        active: false,
        age: 0,
        life: 0.35,
        vx: 0,
        vy: 0,
        vz: 0,
      });
    }

    // Rain particle field surrounding camera
    this.rainCount = quality === 'low' ? 450 : quality === 'medium' ? 950 : 1500;
    const rainPos = new Float32Array(this.rainCount * 3);
    for (let i = 0; i < this.rainCount; i++) {
      rainPos[i * 3] = (Math.random() - 0.5) * 70;
      rainPos[i * 3 + 1] = Math.random() * 26;
      rainPos[i * 3 + 2] = (Math.random() - 0.5) * 70;
    }
    this.rainGeom = new THREE.BufferGeometry();
    this.rainGeom.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
    this.rainMat = new THREE.PointsMaterial({
      color: 0xcbe3ff,
      size: 0.2,
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.rainPoints = new THREE.Points(this.rainGeom, this.rainMat);
    this.rainPoints.visible = false;
    this.rainPoints.frustumCulled = false;
    this.group.add(this.rainPoints);

    // 3D high-speed / nitro speed lines
    this.speedLinePositions = new Float32Array(this.speedLineCount * 6);
    this.speedLineSeeds = new Float32Array(this.speedLineCount * 3);
    for (let i = 0; i < this.speedLineCount; i++) {
      const angle = (i / this.speedLineCount) * Math.PI * 2 + Math.random() * 0.2;
      const radius = 3.2 + Math.random() * 5.2;
      this.speedLineSeeds[i * 3] = Math.cos(angle) * radius;
      this.speedLineSeeds[i * 3 + 1] = Math.sin(angle) * radius * 0.68;
      this.speedLineSeeds[i * 3 + 2] = Math.random() * 26;
    }
    this.speedLinesGeom = new THREE.BufferGeometry();
    this.speedLinesGeom.setAttribute(
      'position',
      new THREE.BufferAttribute(this.speedLinePositions, 3)
    );
    this.speedLinesMat = new THREE.LineBasicMaterial({
      color: 0xdbeafe,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.speedLinesMesh = new THREE.LineSegments(this.speedLinesGeom, this.speedLinesMat);
    this.speedLinesMesh.frustumCulled = false;
    this.speedLinesMesh.visible = false;
    this.group.add(this.speedLinesMesh);
  }

  private spawnSmoke(pos: THREE.Vector3, vx: number, vy: number, vz: number, scale: number, tint: number): void {
    const p = this.smokePool[this.smokeCursor];
    this.smokeCursor = (this.smokeCursor + 1) % this.smokePool.length;
    p.active = true;
    p.age = 0;
    p.life = 0.52 + Math.random() * 0.28;
    p.vx = vx;
    p.vy = vy;
    p.vz = vz;
    p.baseScale = scale;
    p.sprite.position.copy(pos);
    p.sprite.scale.setScalar(scale);
    p.sprite.visible = true;
    const mat = p.sprite.material as THREE.SpriteMaterial;
    mat.color.setHex(tint);
    mat.opacity = 0.52;
  }

  private spawnSpark(
    pos: THREE.Vector3,
    vx: number,
    vy: number,
    vz: number,
    life: number,
    mat: THREE.MeshBasicMaterial
  ): void {
    const p = this.sparkPool[this.sparkCursor];
    this.sparkCursor = (this.sparkCursor + 1) % this.sparkPool.length;
    p.active = true;
    p.age = 0;
    p.life = life;
    p.vx = vx;
    p.vy = vy;
    p.vz = vz;
    p.mesh.material = mat;
    p.mesh.position.copy(pos);
    p.mesh.visible = true;
  }

  triggerGateBurst(pos: THREE.Vector3, correct: boolean): void {
    const count = correct ? 26 : 8;
    const mat = correct ? this.sparkMatGreen : this.sparkMatGold;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2;
      const spd = correct ? 8 + Math.random() * 14 : 4 + Math.random() * 6;
      this.spawnSpark(
        pos,
        Math.cos(ang) * spd,
        3 + Math.random() * (correct ? 12 : 5),
        Math.sin(ang) * spd,
        correct ? 0.65 + Math.random() * 0.35 : 0.35,
        mat
      );
    }
  }

  update(params: VfxUpdateParams): void {
    const {
      dt,
      scene,
      carPos,
      carRight,
      carForward,
      carUp,
      cameraPos,
      cameraForward,
      speedKmh,
      isDrifting,
      driftCombo,
      isBoosting,
      hitSparkTimer,
      lastGuardrailSide,
      reducedMotion,
      motionBlur = true,
    } = params;

    // 1. Rear tire drift smoke
    if (isDrifting && speedKmh > 30) {
      this.smokeEmitAccum += dt;
      const interval = scene === 'rain' ? 0.045 : 0.032;
      while (this.smokeEmitAccum >= interval) {
        this.smokeEmitAccum -= interval;
        const tint = scene === 'rain' ? 0xbdd4ee : scene === 'night' ? 0xaab4c7 : 0xf1f5f9;
        for (const side of [-0.82, 0.82]) {
          this.tmpVec
            .copy(carPos)
            .addScaledVector(carRight, side)
            .addScaledVector(carForward, -1.35)
            .addScaledVector(carUp, 0.22);
          this.spawnSmoke(
            this.tmpVec,
            (Math.random() - 0.5) * 1.8 - carForward.x * 2,
            0.9 + Math.random() * 1.2,
            (Math.random() - 0.5) * 1.8 - carForward.z * 2,
            0.65 + Math.random() * 0.35,
            tint
          );
        }
      }
    } else {
      this.smokeEmitAccum = 0;
    }

    for (let i = 0; i < this.smokePool.length; i++) {
      const p = this.smokePool[i];
      if (!p.active) continue;
      p.age += dt;
      if (p.age >= p.life) {
        p.active = false;
        p.sprite.visible = false;
        continue;
      }
      const t = p.age / p.life;
      p.sprite.position.x += p.vx * dt;
      p.sprite.position.y += p.vy * dt;
      p.sprite.position.z += p.vz * dt;
      const scale = p.baseScale * (1 + t * 2.5);
      p.sprite.scale.setScalar(scale);
      (p.sprite.material as THREE.SpriteMaterial).opacity = (1 - t) * 0.44;
    }

    // 2. Guardrail & high-combo drift sparks
    if (hitSparkTimer > 0 && lastGuardrailSide !== 0) {
      this.sparkEmitAccum += dt;
      while (this.sparkEmitAccum >= 0.018) {
        this.sparkEmitAccum -= 0.018;
        this.tmpVec
          .copy(carPos)
          .addScaledVector(carRight, lastGuardrailSide * 1.05)
          .addScaledVector(carUp, 0.55);
        this.spawnSpark(
          this.tmpVec,
          -carForward.x * (8 + Math.random() * 8) - carRight.x * lastGuardrailSide * (3 + Math.random() * 5),
          2.5 + Math.random() * 5.5,
          -carForward.z * (8 + Math.random() * 8) - carRight.z * lastGuardrailSide * (3 + Math.random() * 5),
          0.26 + Math.random() * 0.18,
          this.sparkMatGold
        );
      }
    } else if (isDrifting && driftCombo >= 3 && speedKmh > 60) {
      this.sparkEmitAccum += dt;
      if (this.sparkEmitAccum >= 0.055) {
        this.sparkEmitAccum = 0;
        const side = Math.random() > 0.5 ? 0.85 : -0.85;
        this.tmpVec
          .copy(carPos)
          .addScaledVector(carRight, side)
          .addScaledVector(carForward, -1.45)
          .addScaledVector(carUp, 0.2);
        this.spawnSpark(
          this.tmpVec,
          -carForward.x * 9 + (Math.random() - 0.5) * 3,
          1.4 + Math.random() * 2.6,
          -carForward.z * 9 + (Math.random() - 0.5) * 3,
          0.2 + Math.random() * 0.12,
          driftCombo >= 4 ? this.sparkMatCyan : this.sparkMatGold
        );
      }
    } else {
      this.sparkEmitAccum = 0;
    }

    for (let i = 0; i < this.sparkPool.length; i++) {
      const p = this.sparkPool[i];
      if (!p.active) continue;
      p.age += dt;
      if (p.age >= p.life) {
        p.active = false;
        p.mesh.visible = false;
        continue;
      }
      p.vy -= 18 * dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      const target = this.tmpVec.set(
        p.mesh.position.x + p.vx,
        p.mesh.position.y + p.vy,
        p.mesh.position.z + p.vz
      );
      p.mesh.lookAt(target);
      const s = 1 - p.age / p.life;
      p.mesh.scale.set(1, 1, 0.6 + s * 1.4);
    }

    // 3. Rain streaks around camera
    if (this.rainPoints && this.rainGeom) {
      const showRain = scene === 'rain';
      this.rainPoints.visible = showRain;
      if (showRain) {
        const attr = this.rainGeom.getAttribute('position') as THREE.BufferAttribute;
        const arr = attr.array as Float32Array;
        const cx = cameraPos.x;
        const cy = cameraPos.y;
        const cz = cameraPos.z;
        const fall = (reducedMotion ? 16 : 36) * dt;
        const wind = 4.5 * dt;
        for (let i = 0; i < this.rainCount; i++) {
          const idx = i * 3;
          arr[idx] += wind;
          arr[idx + 1] -= fall;
          if (arr[idx + 1] < cy - 5) {
            arr[idx] = cx + (Math.random() - 0.5) * 68;
            arr[idx + 1] = cy + 16 + Math.random() * 14;
            arr[idx + 2] = cz + (Math.random() - 0.5) * 68;
          }
          if (arr[idx] < cx - 36) arr[idx] += 72;
          else if (arr[idx] > cx + 36) arr[idx] -= 72;
          if (arr[idx + 2] < cz - 36) arr[idx + 2] += 72;
          else if (arr[idx + 2] > cz + 36) arr[idx + 2] -= 72;
        }
        attr.needsUpdate = true;
      }
    }

    // 4. High-speed / Nitro speed lines
    if (this.speedLinesMesh && this.speedLinesGeom && this.speedLinesMat) {
      const intensity =
        reducedMotion || !motionBlur
          ? 0
          : isBoosting
          ? 0.55
          : speedKmh > 175
          ? Math.min(0.4, ((speedKmh - 175) / 65) * 0.4)
          : 0;
      this.speedLinesMesh.visible = intensity > 0.02;
      if (intensity > 0.02) {
        this.speedLinesMat.opacity = intensity;
        this.speedLinesMat.color.setHex(isBoosting ? 0x7dd3fc : 0xe2e8f0);
        const right = this.tmpVec.crossVectors(cameraForward, THREE.Object3D.DEFAULT_UP).normalize();
        const camUp = this.tmpCamUp.crossVectors(right, cameraForward).normalize();
        const attr = this.speedLinesGeom.getAttribute('position') as THREE.BufferAttribute;
        const arr = attr.array as Float32Array;
        const streakLen = isBoosting ? 4.8 : 2.6;
        const travel = (isBoosting ? 62 : 42) * dt;
        for (let i = 0; i < this.speedLineCount; i++) {
          const sx = this.speedLineSeeds[i * 3];
          const sy = this.speedLineSeeds[i * 3 + 1];
          let sz = this.speedLineSeeds[i * 3 + 2] - travel;
          if (sz < 1.2) sz += 26;
          this.speedLineSeeds[i * 3 + 2] = sz;

          const base = i * 6;
          arr[base] = cameraPos.x + cameraForward.x * sz + right.x * sx + camUp.x * sy;
          arr[base + 1] = cameraPos.y + cameraForward.y * sz + right.y * sx + camUp.y * sy;
          arr[base + 2] = cameraPos.z + cameraForward.z * sz + right.z * sx + camUp.z * sy;
          arr[base + 3] = arr[base] + cameraForward.x * streakLen;
          arr[base + 4] = arr[base + 1] + cameraForward.y * streakLen;
          arr[base + 5] = arr[base + 2] + cameraForward.z * streakLen;
        }
        attr.needsUpdate = true;
      }
    }
  }

  dispose(): void {
    for (const mat of this.smokeMats) mat.dispose();
    this.smokeMats.length = 0;
    this.smokePool.length = 0;

    this.sparkGeom.dispose();
    this.sparkMatGold.dispose();
    this.sparkMatCyan.dispose();
    this.sparkMatGreen.dispose();
    this.sparkPool.length = 0;

    this.rainGeom?.dispose();
    this.rainMat?.dispose();
    this.speedLinesGeom?.dispose();
    this.speedLinesMat?.dispose();
    this.rainPoints = null;
    this.speedLinesMesh = null;
  }
}
