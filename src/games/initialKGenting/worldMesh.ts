import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { enhanceRoadMaterialWithWetness } from './roadShader';
import type { GameMode, GraphicsQuality, MathGate, SceneWeather, TrackData, TrackSample } from './types';
import type { TextureLibrary } from './textures';

export interface WorldShadowOptions {
  shadowsEnabled?: boolean;
  shadowMapSize?: 0 | 1024 | 2048;
  roadShaderEnabled?: boolean;
}

interface MovingGondola {
  mesh: THREE.Group;
  a: THREE.Vector3;
  b: THREE.Vector3;
  phase: number;
  speed: number;
}

export interface WorldGateMarker {
  gate: MathGate;
  pos: THREE.Vector3;
  group: THREE.Group;
  screenMat: THREE.MeshBasicMaterial;
}

export interface WorldBuildResult {
  group: THREE.Group;
  roadMat: THREE.MeshStandardMaterial;
  skyMesh: THREE.Mesh;
  skyUniforms: {
    uTopColor: { value: THREE.Color };
    uMidColor: { value: THREE.Color };
    uHorizonColor: { value: THREE.Color };
    uSunDir: { value: THREE.Vector3 };
    uSunColor: { value: THREE.Color };
    uSunGlow: { value: number };
  };
  lampBulbMat: THREE.MeshBasicMaterial;
  pagodaGlowMat: THREE.MeshBasicMaterial;
  hemiLight: THREE.HemisphereLight;
  sunLight: THREE.DirectionalLight;
  rimLight: THREE.DirectionalLight;
  gondolas: MovingGondola[];
  gateMarkers: WorldGateMarker[];
  setWeather: (scene: SceneWeather) => number;
  updateShadowTarget: (carPos: THREE.Vector3) => void;
  update: (dt: number, cameraPos: THREE.Vector3) => void;
  dispose: () => void;
}

function sampleBasisMatrix(sample: TrackSample): THREE.Matrix4 {
  const right = new THREE.Vector3(sample.right[0], sample.right[1], sample.right[2]).normalize();
  const up = new THREE.Vector3(sample.up[0], sample.up[1], sample.up[2]).normalize();
  const negForward = new THREE.Vector3(-sample.tangent[0], -sample.tangent[1], -sample.tangent[2]).normalize();
  return new THREE.Matrix4().makeBasis(right, up, negForward);
}

function getSampleAt(track: TrackData, s: number): TrackSample {
  const idx = Math.max(0, Math.min(track.samples.length - 1, Math.round(s / track.sampleStepM)));
  return track.samples[idx];
}

function buildRibbon(
  samples: TrackSample[],
  offsetLeft: number,
  offsetRight: number,
  heightLeft: number,
  heightRight: number,
  uLeft: number,
  uRight: number,
  vScale: number
): THREE.BufferGeometry {
  const n = samples.length;
  const positions = new Float32Array(n * 2 * 3);
  const uvs = new Float32Array(n * 2 * 2);
  const indices: number[] = [];

  for (let i = 0; i < n; i++) {
    const s = samples[i];
    const px = s.pos[0], py = s.pos[1], pz = s.pos[2];
    const rx = s.right[0], ry = s.right[1], rz = s.right[2];
    const ux = s.up[0], uy = s.up[1], uz = s.up[2];

    const i2 = i * 2;
    positions[i2 * 3] = px + rx * offsetLeft + ux * heightLeft;
    positions[i2 * 3 + 1] = py + ry * offsetLeft + uy * heightLeft;
    positions[i2 * 3 + 2] = pz + rz * offsetLeft + uz * heightLeft;

    positions[(i2 + 1) * 3] = px + rx * offsetRight + ux * heightRight;
    positions[(i2 + 1) * 3 + 1] = py + ry * offsetRight + uy * heightRight;
    positions[(i2 + 1) * 3 + 2] = pz + rz * offsetRight + uz * heightRight;

    const v = s.s * vScale;
    uvs[i2 * 2] = uLeft;
    uvs[i2 * 2 + 1] = v;
    uvs[(i2 + 1) * 2] = uRight;
    uvs[(i2 + 1) * 2 + 1] = v;

    if (i < n - 1) {
      const a = i2;
      const b = i2 + 1;
      const c = i2 + 2;
      const d = i2 + 3;
      // Right-handed upward-facing quads when advancing along tangent with right = tangent × up
      indices.push(a, b, c, b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildWallRibbon(
  samples: TrackSample[],
  lateralOffset: number,
  yBottom: number,
  yTop: number,
  faceInward: boolean,
  vScale: number
): THREE.BufferGeometry {
  const n = samples.length;
  const positions = new Float32Array(n * 2 * 3);
  const uvs = new Float32Array(n * 2 * 2);
  const indices: number[] = [];

  for (let i = 0; i < n; i++) {
    const s = samples[i];
    const px = s.pos[0], py = s.pos[1], pz = s.pos[2];
    const rx = s.right[0], ry = s.right[1], rz = s.right[2];
    const ux = s.up[0], uy = s.up[1], uz = s.up[2];

    const bx = px + rx * lateralOffset;
    const by = py + ry * lateralOffset;
    const bz = pz + rz * lateralOffset;

    const i2 = i * 2;
    positions[i2 * 3] = bx + ux * yBottom;
    positions[i2 * 3 + 1] = by + uy * yBottom;
    positions[i2 * 3 + 2] = bz + uz * yBottom;

    positions[(i2 + 1) * 3] = bx + ux * yTop;
    positions[(i2 + 1) * 3 + 1] = by + uy * yTop;
    positions[(i2 + 1) * 3 + 2] = bz + uz * yTop;

    const u = s.s * vScale;
    uvs[i2 * 2] = u;
    uvs[i2 * 2 + 1] = 0;
    uvs[(i2 + 1) * 2] = u;
    uvs[(i2 + 1) * 2 + 1] = 1;

    if (i < n - 1) {
      const a = i2;
      const b = i2 + 1;
      const c = i2 + 2;
      const d = i2 + 3;
      if (faceInward) {
        indices.push(a, c, b, b, c, d);
      } else {
        indices.push(a, b, c, b, d, c);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function mergeAndDispose(geos: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const nonIndexed = geos.map((g) => (g.index ? g.toNonIndexed() : g));
  for (const g of geos) {
    if (g.index) g.dispose();
  }
  const merged = mergeGeometries(nonIndexed, false);
  for (const g of nonIndexed) g.dispose();
  if (!merged) {
    throw new Error('Failed to merge pagoda sub-geometries');
  }
  return merged;
}

function buildChinSweePagoda(
  glowMat: THREE.MeshBasicMaterial,
  lanternMat: THREE.MeshBasicMaterial
): THREE.Group {
  const g = new THREE.Group();
  const baseMat = new THREE.MeshLambertMaterial({ color: 0x991f17 });
  const pillarMat = new THREE.MeshLambertMaterial({ color: 0x7f1d1d });
  const roofMat = new THREE.MeshLambertMaterial({ color: 0xd97706 });
  const trimMat = new THREE.MeshLambertMaterial({ color: 0xfde047 });
  const terraceMat = new THREE.MeshLambertMaterial({ color: 0x475569 });

  // Multi-stepped stone terrace base
  const terrace = new THREE.Mesh(new THREE.CylinderGeometry(11.4, 13.8, 5.2, 8), terraceMat);
  terrace.position.y = 2.6;
  g.add(terrace);

  const bodyGeos: THREE.BufferGeometry[] = [];
  const winGeos: THREE.BufferGeometry[] = [];
  const roofGeos: THREE.BufferGeometry[] = [];
  const trimGeos: THREE.BufferGeometry[] = [];

  const bal = new THREE.TorusGeometry(11.1, 0.32, 5, 8);
  bal.rotateX(Math.PI / 2);
  bal.translate(0, 5.4, 0);
  trimGeos.push(bal);

  const pillarMatrices: THREE.Matrix4[] = [];
  const lanternMatrices: THREE.Matrix4[] = [];
  const tmpMat = new THREE.Matrix4();
  const tmpPos = new THREE.Vector3();
  const tmpQuat = new THREE.Quaternion();
  const tmpScale = new THREE.Vector3(1, 1, 1);

  let y = 5.2;
  const tiers = 7;
  for (let i = 0; i < tiers; i++) {
    const scale = 1 - i * 0.088;
    const bodyR = 5.4 * scale;
    const bodyH = 4.6;

    const body = new THREE.CylinderGeometry(bodyR * 0.94, bodyR, bodyH, 8);
    body.translate(0, y + bodyH / 2, 0);
    bodyGeos.push(body);

    const win = new THREE.CylinderGeometry(bodyR * 0.985, bodyR * 0.985, 1.45, 8);
    win.translate(0, y + bodyH * 0.52, 0);
    winGeos.push(win);

    for (let k = 0; k < 8; k++) {
      const ang = (k / 8) * Math.PI * 2;
      tmpPos.set(Math.cos(ang) * (bodyR * 1.02), y + bodyH / 2, Math.sin(ang) * (bodyR * 1.02));
      tmpScale.set(1, 1, 1);
      tmpMat.compose(tmpPos, tmpQuat, tmpScale);
      pillarMatrices.push(tmpMat.clone());

      if (i < 5) {
        tmpPos.set(Math.cos(ang) * (bodyR * 1.46), y + bodyH - 0.55, Math.sin(ang) * (bodyR * 1.46));
        tmpScale.set(1, 1.25, 1);
        tmpMat.compose(tmpPos, tmpQuat, tmpScale);
        lanternMatrices.push(tmpMat.clone());
      }
    }

    const roof = new THREE.ConeGeometry(bodyR * 1.62, 2.25, 8);
    roof.translate(0, y + bodyH + 0.55, 0);
    roofGeos.push(roof);

    const lowerEave = new THREE.CylinderGeometry(bodyR * 1.18, bodyR * 1.68, 0.52, 8);
    lowerEave.translate(0, y + bodyH + 0.02, 0);
    roofGeos.push(lowerEave);

    const goldRing = new THREE.TorusGeometry(bodyR * 1.18, 0.14, 4, 12);
    goldRing.rotateX(Math.PI / 2);
    goldRing.translate(0, y + bodyH, 0);
    trimGeos.push(goldRing);

    y += bodyH + 0.9;
  }

  const spire = new THREE.ConeGeometry(0.95, 7.6, 8);
  spire.translate(0, y + 3.6, 0);
  trimGeos.push(spire);

  const orb = new THREE.SphereGeometry(0.65, 8, 6);
  orb.translate(0, y + 7.4, 0);
  winGeos.push(orb);

  // Merge tier meshes & instance all 56 pillars + 40 lanterns -> only 8 draw calls total (down from ~131)!
  g.add(new THREE.Mesh(mergeAndDispose(bodyGeos), baseMat));
  g.add(new THREE.Mesh(mergeAndDispose(winGeos), glowMat));
  g.add(new THREE.Mesh(mergeAndDispose(roofGeos), roofMat));
  g.add(new THREE.Mesh(mergeAndDispose(trimGeos), trimMat));

  const pillarMesh = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.24, 0.28, 4.6, 5),
    pillarMat,
    pillarMatrices.length
  );
  pillarMatrices.forEach((m, idx) => pillarMesh.setMatrixAt(idx, m));
  pillarMesh.instanceMatrix.needsUpdate = true;
  g.add(pillarMesh);

  const lanternMesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.42, 6, 5),
    lanternMat,
    lanternMatrices.length
  );
  lanternMatrices.forEach((m, idx) => lanternMesh.setMatrixAt(idx, m));
  lanternMesh.instanceMatrix.needsUpdate = true;
  g.add(lanternMesh);

  return g;
}

/**
 * Builds a procedural panoramic mountain range ridge ring for dramatic layered highland depth.
 */
function buildMountainRidge(
  radius: number,
  baseY: number,
  peakHeight: number,
  segments: number,
  seed: number,
  mat: THREE.MeshBasicMaterial
): THREE.Mesh {
  const positions = new Float32Array((segments + 1) * 2 * 3);
  const indices: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const ang = t * Math.PI * 2;
    const cx = Math.cos(ang) * radius;
    const cz = Math.sin(ang) * radius;
    // Layered harmonic ridge peaks inspired by Titiwangsa / Genting highlands
    const n =
      Math.abs(Math.sin(ang * 5 + seed)) * 0.48 +
      Math.abs(Math.sin(ang * 11 + seed * 1.7)) * 0.3 +
      Math.abs(Math.cos(ang * 19 + seed * 2.9)) * 0.15 +
      Math.sin(ang * 3 - seed * 0.8) * 0.12;
    const h = baseY + Math.max(0.08, n) * peakHeight;

    const i2 = i * 2;
    positions[i2 * 3] = cx;
    positions[i2 * 3 + 1] = baseY - 120;
    positions[i2 * 3 + 2] = cz;

    positions[(i2 + 1) * 3] = cx;
    positions[(i2 + 1) * 3 + 1] = h;
    positions[(i2 + 1) * 3 + 2] = cz;

    if (i < segments) {
      const a = i2;
      const b = i2 + 1;
      const c = i2 + 2;
      const d = i2 + 3;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  return mesh;
}

function buildCablePylon(): THREE.Group {
  const g = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.72, roughness: 0.35 });
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.85, 22, 8), steelMat);
  mast.position.y = 11;
  g.add(mast);

  const arm = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.85, 0.85), steelMat);
  arm.position.y = 20.8;
  g.add(arm);

  const cap = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.4, 1.2), new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 }));
  cap.position.y = 21.4;
  g.add(cap);
  return g;
}

function buildGondolaCar(): THREE.Group {
  const g = new THREE.Group();
  const hanger = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.2, 6), new THREE.MeshStandardMaterial({ color: 0x334155 }));
  hanger.position.y = -1.1;
  g.add(hanger);

  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 2.0, 2.8),
    new THREE.MeshStandardMaterial({ color: 0xe11d48, metalness: 0.35, roughness: 0.35 })
  );
  cabin.position.y = -2.8;
  g.add(cabin);

  const win = new THREE.Mesh(
    new THREE.BoxGeometry(2.46, 0.9, 2.2),
    new THREE.MeshBasicMaterial({ color: 0xfef3c7 })
  );
  win.position.y = -2.5;
  g.add(win);
  return g;
}

export function buildWorld(
  track: TrackData,
  textures: TextureLibrary,
  mode: GameMode,
  quality: GraphicsQuality,
  initialScene: SceneWeather,
  shadowOpts: WorldShadowOptions = {}
): WorldBuildResult {
  const shadowsEnabled = Boolean(shadowOpts.shadowsEnabled && (shadowOpts.shadowMapSize ?? 0) > 0);
  const shadowMapSize = shadowOpts.shadowMapSize ?? 1024;
  const roadShaderEnabled = Boolean(shadowOpts.roadShaderEnabled);
  const group = new THREE.Group();
  group.name = 'genting-world';

  // --- Procedural Sky Dome Shader (with crisp night stars!) ---
  const skyUniforms = {
    uTopColor: { value: new THREE.Color('#1d4ed8') },
    uMidColor: { value: new THREE.Color('#60a5fa') },
    uHorizonColor: { value: new THREE.Color('#dbeafe') },
    uSunDir: { value: new THREE.Vector3(0.45, 0.25, -0.85).normalize() },
    uSunColor: { value: new THREE.Color('#fff4d6') },
    uSunGlow: { value: 1.0 },
    uStars: { value: 0.0 },
  };
  const skyGeo = new THREE.SphereGeometry(900, 28, 18);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: skyUniforms,
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uMidColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform float uSunGlow;
      uniform float uStars;
      varying vec3 vWorldDir;
      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }
      void main() {
        vec3 d = normalize(vWorldDir);
        float h = clamp(d.y, -0.15, 1.0);
        vec3 col = mix(uHorizonColor, uMidColor, smoothstep(-0.04, 0.26, h));
        col = mix(col, uTopColor, smoothstep(0.22, 0.85, h));
        float sunAmt = max(dot(d, normalize(uSunDir)), 0.0);
        col += uSunColor * pow(sunAmt, 12.0) * 0.45 * uSunGlow;
        col += uSunColor * pow(sunAmt, 110.0) * 1.15 * uSunGlow;
        if (uStars > 0.01 && h > 0.08) {
          vec2 starUv = vec2(atan(d.z, d.x) * 140.0, d.y * 180.0);
          vec2 cell = floor(starUv);
          vec2 gv = fract(starUv) - 0.5;
          float n = hash(cell);
          if (n > 0.985) {
            float star = smoothstep(0.16, 0.0, length(gv));
            float twinkle = (n - 0.985) / 0.015;
            col += vec3(0.88, 0.94, 1.0) * star * twinkle * uStars * smoothstep(0.08, 0.35, h);
          }
        }
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  const skyMesh = new THREE.Mesh(skyGeo, skyMat);
  skyMesh.frustumCulled = false;
  group.add(skyMesh);

  // --- Glowing Sun / Moon Disc with Soft Volumetric Halo ---
  const sunGroup = new THREE.Group();
  const sunDiscMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(2.4, 1.9, 1.1),
    fog: false,
    depthWrite: false,
    toneMapped: false,
  });
  const sunDisc = new THREE.Mesh(new THREE.SphereGeometry(24, 16, 12), sunDiscMat);
  sunGroup.add(sunDisc);

  const sunHaloMat = new THREE.SpriteMaterial({
    map: textures.sunHalo,
    color: new THREE.Color('#ffcf75'),
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  });
  const sunHalo = new THREE.Sprite(sunHaloMat);
  sunHalo.scale.set(220, 220, 1);
  sunGroup.add(sunHalo);
  group.add(sunGroup);

  // --- Layered Misty Genting Mountain Range Ridges (3 concentric depth bands!) ---
  const horizonGroup = new THREE.Group();
  const ridgeMats = [
    new THREE.MeshBasicMaterial({ color: '#475569', fog: false, side: THREE.DoubleSide }),
    new THREE.MeshBasicMaterial({ color: '#334155', fog: false, side: THREE.DoubleSide }),
    new THREE.MeshBasicMaterial({ color: '#1e293b', fog: false, side: THREE.DoubleSide }),
  ];
  const ridgeFar = buildMountainRidge(640, -18, 125, 96, 0.5, ridgeMats[0]);
  const ridgeMid = buildMountainRidge(470, -28, 92, 96, 2.3, ridgeMats[1]);
  const ridgeNear = buildMountainRidge(320, -34, 62, 84, 4.1, ridgeMats[2]);
  horizonGroup.add(ridgeFar, ridgeMid, ridgeNear);
  group.add(horizonGroup);

  // --- Drifting Soft Volumetric Clouds ---
  const cloudGroup = new THREE.Group();
  const cloudMat = new THREE.SpriteMaterial({
    map: textures.cloudSprite,
    color: new THREE.Color('#ffe0c2'),
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    fog: false,
  });
  const cloudSpecs: Array<{ angle: number; dist: number; height: number; speed: number; sx: number; sy: number }> = [];
  const cloudSprites: THREE.Sprite[] = [];
  for (let i = 0; i < 16; i++) {
    const sp = new THREE.Sprite(cloudMat);
    const angle = (i / 16) * Math.PI * 2 + (i % 3) * 0.14;
    const dist = 340 + (i % 4) * 55;
    const height = 82 + (i % 5) * 26;
    const sx = 120 + (i % 3) * 48;
    const sy = 56 + (i % 3) * 18;
    sp.scale.set(sx, sy, 1);
    sp.position.set(Math.cos(angle) * dist, height, Math.sin(angle) * dist);
    cloudGroup.add(sp);
    cloudSprites.push(sp);
    cloudSpecs.push({ angle, dist, height, speed: 0.008 + (i % 4) * 0.0025, sx, sy });
  }
  group.add(cloudGroup);

  // --- Lights ---
  const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x1e3a2f, 0.9);
  group.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff1d6, 1.65);
  sunLight.position.set(160, 220, -140);
  if (shadowsEnabled) {
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(shadowMapSize, shadowMapSize);
    sunLight.shadow.camera.near = 5;
    sunLight.shadow.camera.far = 160;
    const half = 22;
    sunLight.shadow.camera.left = -half;
    sunLight.shadow.camera.right = half;
    sunLight.shadow.camera.top = half;
    sunLight.shadow.camera.bottom = -half;
    sunLight.shadow.bias = -0.0006;
    sunLight.shadow.normalBias = 0.025;
  }
  group.add(sunLight);
  group.add(sunLight.target);

  const rimLight = new THREE.DirectionalLight(0xfb923c, 0.45);
  rimLight.position.set(-140, 80, 120);
  group.add(rimLight);

  // --- Road Ribbon (with subtle PBR asphalt normal map!) ---
  const hw = track.samples[0]?.roadHalfWidth ?? 6.5;
  const roadGeo = buildRibbon(track.samples, -hw, hw, 0, 0, 0, 1, 0.085);
  const roadMat = new THREE.MeshStandardMaterial({
    map: textures.roadColor,
    roughnessMap: textures.roadRoughnessDry,
    normalMap: textures.asphaltNormal,
    normalScale: new THREE.Vector2(0.2, 0.2),
    roughness: 0.92,
    metalness: 0.02,
  });
  const roadMesh = new THREE.Mesh(roadGeo, roadMat);
  roadMesh.receiveShadow = true;
  const roadShaderCtrl = roadShaderEnabled ? enhanceRoadMaterialWithWetness(roadMat) : null;
  group.add(roadMesh);

  // --- Left & Right Malaysian Yellow-Black Kerb Strips ---
  const kerbMat = new THREE.MeshLambertMaterial({
    map: textures.kerb,
  });
  const leftKerb = new THREE.Mesh(
    buildRibbon(track.samples, -hw - 0.85, -hw + 0.02, 0.09, 0.02, 0, 1, 0.25),
    kerbMat
  );
  const rightKerb = new THREE.Mesh(
    buildRibbon(track.samples, hw - 0.02, hw + 0.85, 0.02, 0.09, 0, 1, 0.25),
    kerbMat
  );
  group.add(leftKerb, rightKerb);

  // --- Continuous Galvanized W-Beam Guardrail Ribbons (with corrugated normal map!) ---
  const railMat = new THREE.MeshStandardMaterial({
    map: textures.guardrail,
    normalMap: textures.guardrailNormal,
    normalScale: new THREE.Vector2(0.85, 0.85),
    metalness: 0.44,
    roughness: 0.48,
    side: THREE.DoubleSide,
  });
  const railOffset = hw + 0.65;
  const leftRail = new THREE.Mesh(
    buildWallRibbon(track.samples, -railOffset, 0.38, 0.92, true, 0.14),
    railMat
  );
  const rightRail = new THREE.Mesh(
    buildWallRibbon(track.samples, railOffset, 0.38, 0.92, false, 0.14),
    railMat
  );
  group.add(leftRail, rightRail);

  // --- Guardrail Steel Posts (InstancedMesh) ---
  const postStep = 3; // every ~12m
  const postPairs = Math.floor(track.samples.length / postStep);
  const postGeo = new THREE.BoxGeometry(0.14, 0.96, 0.14);
  const postMat = new THREE.MeshLambertMaterial({ color: 0x64748b });
  const postsMesh = new THREE.InstancedMesh(postGeo, postMat, postPairs * 2);
  const dummy = new THREE.Object3D();
  let pIdx = 0;
  for (let i = 0; i < track.samples.length; i += postStep) {
    if (pIdx >= postPairs * 2) break;
    const s = track.samples[i];
    const basis = sampleBasisMatrix(s);
    for (const side of [-1, 1]) {
      if (pIdx >= postPairs * 2) break;
      dummy.position.set(
        s.pos[0] + s.right[0] * side * (railOffset + 0.14) + s.up[0] * 0.42,
        s.pos[1] + s.right[1] * side * (railOffset + 0.14) + s.up[1] * 0.42,
        s.pos[2] + s.right[2] * side * (railOffset + 0.14) + s.up[2] * 0.42
      );
      dummy.quaternion.setFromRotationMatrix(basis);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      postsMesh.setMatrixAt(pIdx++, dummy.matrix);
    }
  }
  postsMesh.count = pIdx;
  postsMesh.instanceMatrix.needsUpdate = true;
  group.add(postsMesh);

  // --- Mountain Cliff (Inner Side) & Valley Slope (Outer Side) Terrain Skirts ---
  const rockMat = new THREE.MeshLambertMaterial({
    map: textures.rockColor,
    side: THREE.DoubleSide,
  });
  const grassMat = new THREE.MeshLambertMaterial({
    map: textures.grassColor,
    side: THREE.DoubleSide,
  });

  // Dramatic Genting highland cliff rising on left, lush slope dropping into misty valley on right
  const cliffLower = new THREE.Mesh(
    buildRibbon(track.samples, -hw - 26, -hw - 0.7, 16, -0.05, 0, 2, 0.03),
    rockMat
  );
  const cliffUpper = new THREE.Mesh(
    buildRibbon(track.samples, -hw - 90, -hw - 26, 62, 16, 0, 3, 0.02),
    grassMat
  );
  const valleyDrop = new THREE.Mesh(
    buildRibbon(track.samples, hw + 0.7, hw + 38, -0.05, -18, 0, 2, 0.03),
    grassMat
  );
  const valleyAbyss = new THREE.Mesh(
    buildRibbon(track.samples, hw + 38, hw + 135, -18, -86, 0, 4, 0.015),
    grassMat
  );
  group.add(cliffLower, cliffUpper, valleyDrop, valleyAbyss);

  // --- Lush Multi-Tier Tropical Highland Trees (InstancedMesh, ZERO triangle cones!) ---
  const treeStep = quality === 'low' ? 10 : quality === 'medium' ? 7 : 5;
  const maxTrees = Math.ceil(track.samples.length / treeStep) * 2;
  const CLUSTERS_PER_TREE = 3;
  const trunkGeo = new THREE.CylinderGeometry(0.18, 0.35, 4.4, 6);
  const trunkMat = new THREE.MeshLambertMaterial({
    color: 0x523a28,
  });
  // Organic rounded tropical canopy puff geometry (36-tri dodecahedron, matte Lambert shading for natural leaves & high FPS)
  const canopyGeo = new THREE.DodecahedronGeometry(1.62, 0);
  const canopyMat = new THREE.MeshLambertMaterial({
    color: 0xffffff,
  });
  const tropicalShades = [
    new THREE.Color('#1b5e35'), // deep rainforest canopy green
    new THREE.Color('#2a7241'), // vibrant highland foliage
    new THREE.Color('#3f8a4b'), // sunlit young leaf crown
  ];
  const shadeTmp = new THREE.Color();

  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, maxTrees);
  const canopies = new THREE.InstancedMesh(canopyGeo, canopyMat, maxTrees * CLUSTERS_PER_TREE);
  let tIdx = 0;
  let cIdx = 0;

  const addTreeAt = (baseX: number, baseY: number, baseZ: number, sc: number, seed: number): void => {
    if (tIdx >= maxTrees) return;
    const leanX = Math.sin(seed * 1.3) * 0.07;
    const leanZ = Math.cos(seed * 1.7) * 0.07;
    dummy.position.set(baseX, baseY + 2.0 * sc, baseZ);
    dummy.rotation.set(leanX, seed % (Math.PI * 2), leanZ);
    dummy.scale.set(sc, sc * 1.08, sc);
    dummy.updateMatrix();
    trunks.setMatrixAt(tIdx++, dummy.matrix);

    // 3 overlapping organic foliage puffs forming a lush multi-tier tropical crown
    const puffOffsets: Array<[number, number, number, number, number, number]> = [
      [Math.cos(seed) * 0.95, 3.9, Math.sin(seed) * 0.95, 1.25, 0.85, 1.22],
      [Math.cos(seed + 2.3) * 0.9, 4.15, Math.sin(seed + 2.3) * 0.9, 1.12, 0.8, 1.1],
      [Math.cos(seed + 4.5) * 0.35, 5.2, Math.sin(seed + 4.5) * 0.35, 1.06, 0.78, 1.04],
    ];
    for (let k = 0; k < CLUSTERS_PER_TREE; k++) {
      const [ox, oy, oz, sx, sy, sz] = puffOffsets[k];
      dummy.position.set(baseX + ox * sc, baseY + oy * sc, baseZ + oz * sc);
      dummy.rotation.set((seed + k) * 0.35, (seed + k * 1.4) % (Math.PI * 2), (seed - k) * 0.25);
      dummy.scale.set(sc * sx, sc * sy, sc * sz);
      dummy.updateMatrix();
      canopies.setMatrixAt(cIdx, dummy.matrix);
      // Darker green underneath, brighter sunlit green on upper crown puff
      const baseColor = tropicalShades[(Math.floor(seed * 3) + k) % tropicalShades.length];
      shadeTmp.copy(baseColor);
      if (k === 2) shadeTmp.offsetHSL(0.01, 0.03, 0.04);
      else if (k === 0) shadeTmp.offsetHSL(-0.01, 0.0, -0.03);
      canopies.setColorAt(cIdx, shadeTmp);
      cIdx++;
    }
  };

  for (let i = 0; i < track.samples.length; i += treeStep) {
    const s = track.samples[i];
    // Left cliff lush highland trees
    const offL = -(hw + 8.5 + ((i * 37) % 14));
    const hL = 1.6 + ((i * 19) % 5) * 0.85;
    const scL = 0.88 + ((i * 23) % 7) * 0.14;
    addTreeAt(
      s.pos[0] + s.right[0] * offL,
      s.pos[1] + hL,
      s.pos[2] + s.right[2] * offL,
      scL,
      i * 1.73
    );
    // Right valley trees (below road edge so valley & mountain vista remain panoramic!)
    if (i % (treeStep * 2) === 0) {
      const offR = hw + 9.5 + ((i * 29) % 15);
      const dropR = -5.2 - ((i * 13) % 6) * 0.85;
      const scR = 0.96 + ((i * 17) % 6) * 0.15;
      addTreeAt(
        s.pos[0] + s.right[0] * offR,
        s.pos[1] + dropR,
        s.pos[2] + s.right[2] * offR,
        scR,
        i * 2.19 + 0.7
      );
    }
  }
  trunks.count = tIdx;
  canopies.count = cIdx;
  trunks.instanceMatrix.needsUpdate = true;
  canopies.instanceMatrix.needsUpdate = true;
  if (canopies.instanceColor) canopies.instanceColor.needsUpdate = true;
  group.add(trunks, canopies);

  // --- Curved Highway Streetlights (InstancedMesh, HDR bloom-ready amber bulbs!) ---
  const lampStep = 14; // every ~56m
  const maxLamps = Math.ceil(track.samples.length / lampStep);
  const lampPoleGeo = new THREE.BoxGeometry(0.18, 7.6, 0.18);
  const lampPoleMat = new THREE.MeshLambertMaterial({ color: 0x475569 });
  const lampArmGeo = new THREE.BoxGeometry(2.6, 0.16, 0.16);
  const lampBulbGeo = new THREE.BoxGeometry(0.82, 0.2, 0.42);
  const lampBulbMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(2.4, 1.65, 0.55),
    toneMapped: false,
  });

  const lampPoles = new THREE.InstancedMesh(lampPoleGeo, lampPoleMat, maxLamps);
  const lampArms = new THREE.InstancedMesh(lampArmGeo, lampPoleMat, maxLamps);
  const lampBulbs = new THREE.InstancedMesh(lampBulbGeo, lampBulbMat, maxLamps);
  let lIdx = 0;
  for (let i = 4; i < track.samples.length - 4; i += lampStep) {
    if (lIdx >= maxLamps) break;
    const s = track.samples[i];
    const side = (Math.floor(i / lampStep) % 2 === 0) ? -1 : 1;
    const basis = sampleBasisMatrix(s);
    const lat = side * (railOffset + 0.5);
    dummy.position.set(
      s.pos[0] + s.right[0] * lat,
      s.pos[1] + 3.8,
      s.pos[2] + s.right[2] * lat
    );
    dummy.quaternion.setFromRotationMatrix(basis);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    lampPoles.setMatrixAt(lIdx, dummy.matrix);

    const armLat = side * (railOffset - 0.75);
    dummy.position.set(
      s.pos[0] + s.right[0] * armLat,
      s.pos[1] + 7.5,
      s.pos[2] + s.right[2] * armLat
    );
    dummy.updateMatrix();
    lampArms.setMatrixAt(lIdx, dummy.matrix);

    const bulbLat = side * (railOffset - 1.65);
    dummy.position.set(
      s.pos[0] + s.right[0] * bulbLat,
      s.pos[1] + 7.34,
      s.pos[2] + s.right[2] * bulbLat
    );
    dummy.updateMatrix();
    lampBulbs.setMatrixAt(lIdx, dummy.matrix);
    lIdx++;
  }
  lampPoles.count = lIdx;
  lampArms.count = lIdx;
  lampBulbs.count = lIdx;
  lampPoles.instanceMatrix.needsUpdate = true;
  lampArms.instanceMatrix.needsUpdate = true;
  lampBulbs.instanceMatrix.needsUpdate = true;
  group.add(lampPoles, lampArms, lampBulbs);

  // --- Corner Warning Chevron Boards along every PaceNote bend (InstancedMesh -> 2 draw calls!) ---
  const chevronRWMat = new THREE.MeshBasicMaterial({ map: textures.chevronRedWhite, side: THREE.DoubleSide });
  const chevronYBMat = new THREE.MeshBasicMaterial({ map: textures.chevronYellowBlack, side: THREE.DoubleSide });
  const chevGeo = new THREE.PlaneGeometry(1.75, 0.9);
  const rwMatrices: THREE.Matrix4[] = [];
  const ybMatrices: THREE.Matrix4[] = [];
  const chevMat4 = new THREE.Matrix4();
  const chevFlipY = new THREE.Matrix4().makeRotationY(Math.PI);
  for (const note of track.paceNotes) {
    const isLeftTurn = note.direction === 'left' || note.direction === 'hairpin-left';
    const outerSide: -1 | 1 = isLeftTurn ? 1 : -1;
    const isHairpin = note.severity >= 3;
    const count = isHairpin ? 6 : note.severity === 2 ? 4 : 3;
    for (let k = 0; k < count; k++) {
      const dist = note.sStart + k * 22;
      if (dist >= track.totalLengthM - 20) break;
      const s = getSampleAt(track, dist);
      chevMat4.copy(sampleBasisMatrix(s));
      chevMat4.setPosition(
        s.pos[0] + s.right[0] * outerSide * (railOffset + 0.35),
        s.pos[1] + 1.65,
        s.pos[2] + s.right[2] * outerSide * (railOffset + 0.35)
      );
      if (isLeftTurn) {
        chevMat4.multiply(chevFlipY);
      }
      if (isHairpin) rwMatrices.push(chevMat4.clone());
      else ybMatrices.push(chevMat4.clone());
    }
  }
  if (rwMatrices.length > 0) {
    const rwInst = new THREE.InstancedMesh(chevGeo, chevronRWMat, rwMatrices.length);
    rwMatrices.forEach((m, idx) => rwInst.setMatrixAt(idx, m));
    rwInst.instanceMatrix.needsUpdate = true;
    group.add(rwInst);
  }
  if (ybMatrices.length > 0) {
    const ybInst = new THREE.InstancedMesh(chevGeo, chevronYBMat, ybMatrices.length);
    ybMatrices.forEach((m, idx) => ybInst.setMatrixAt(idx, m));
    ybInst.instanceMatrix.needsUpdate = true;
    group.add(ybInst);
  }
  if (rwMatrices.length === 0 && ybMatrices.length === 0) {
    chevGeo.dispose();
    chevronRWMat.dispose();
    chevronYBMat.dispose();
  }

  // --- Landmarks: Chin Swee Pagoda, Cable Car Pylons + Moving Gondolas, Highway Signs ---
  const pagodaGlowMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(2.2, 1.65, 0.65),
    toneMapped: false,
  });
  const lanternMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(2.8, 0.75, 0.25),
    toneMapped: false,
  });
  const cablePositions: THREE.Vector3[] = [];
  const gondolas: MovingGondola[] = [];

  for (const lm of track.landmarks) {
    const s = getSampleAt(track, lm.s);
    const basis = sampleBasisMatrix(s);
    const wx = s.pos[0] + s.right[0] * lm.side * lm.lateralOffset;
    const wy = s.pos[1];
    const wz = s.pos[2] + s.right[2] * lm.side * lm.lateralOffset;

    if (lm.kind === 'pagoda') {
      const pagoda = buildChinSweePagoda(pagodaGlowMat, lanternMat);
      pagoda.position.set(wx, wy - 4.0, wz);
      group.add(pagoda);
    } else if (lm.kind === 'cable-pylon') {
      const pylon = buildCablePylon();
      pylon.position.set(wx, wy - 2.0, wz);
      pylon.setRotationFromMatrix(basis);
      group.add(pylon);
      cablePositions.push(new THREE.Vector3(wx, wy + 19.2, wz));
    } else if (lm.kind === 'sign-genting' || lm.kind === 'sign-karak') {
      const gantry = new THREE.Group();
      const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 7.6, 8), lampPoleMat);
      postL.position.set(-hw - 1.2, 3.8, 0);
      const postR = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 7.6, 8), lampPoleMat);
      postR.position.set(hw + 1.2, 3.8, 0);
      const truss = new THREE.Mesh(new THREE.BoxGeometry(hw * 2 + 2.8, 0.55, 0.55), lampPoleMat);
      truss.position.set(0, 7.2, 0);
      const boardTex = lm.kind === 'sign-genting' ? textures.signGenting : textures.signKarak;
      const board = new THREE.Mesh(
        new THREE.PlaneGeometry(8.2, 3.6),
        new THREE.MeshBasicMaterial({ map: boardTex, side: THREE.DoubleSide })
      );
      board.position.set(0, 6.8, 0.32);
      gantry.add(postL, postR, truss, board);
      gantry.position.set(s.pos[0], s.pos[1], s.pos[2]);
      gantry.setRotationFromMatrix(basis);
      group.add(gantry);
    } else if (lm.kind === 'sign-warning') {
      const sg = new THREE.Group();
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 3.1, 6), lampPoleMat);
      pole.position.y = 1.55;
      const board = new THREE.Mesh(
        new THREE.PlaneGeometry(1.9, 1.9),
        new THREE.MeshBasicMaterial({ map: textures.signWarning, side: THREE.DoubleSide })
      );
      board.position.set(0, 2.9, 0.05);
      sg.add(pole, board);
      sg.position.set(wx, wy, wz);
      sg.setRotationFromMatrix(basis);
      group.add(sg);
    }
  }

  // Always add one dramatic hero Chin Swee Pagoda overlooking start vista if none was placed early
  if (!track.landmarks.some((l) => l.kind === 'pagoda')) {
    const heroSample = getSampleAt(track, Math.min(260, track.totalLengthM * 0.1));
    const heroPagoda = buildChinSweePagoda(pagodaGlowMat, lanternMat);
    heroPagoda.position.set(
      heroSample.pos[0] + heroSample.right[0] * 34,
      heroSample.pos[1] + 2,
      heroSample.pos[2] + heroSample.right[2] * 34
    );
    group.add(heroPagoda);
  }

  // Cable car wire spans + animated red gondolas!
  if (cablePositions.length >= 2) {
    const cableMat = new THREE.LineBasicMaterial({ color: 0x1f2937 });
    for (let i = 0; i < cablePositions.length - 1; i++) {
      const a = cablePositions[i];
      const b = cablePositions[i + 1];
      if (a.distanceTo(b) > 420) continue;
      const lineGeo = new THREE.BufferGeometry().setFromPoints([a, b]);
      group.add(new THREE.Line(lineGeo, cableMat));
      const gond = buildGondolaCar();
      group.add(gond);
      gondolas.push({
        mesh: gond,
        a,
        b,
        phase: i * 0.31,
        speed: 0.055 + (i % 3) * 0.012,
      });
    }
  }

  // --- Checkered Finish Line Gantry Arch ---
  const finishSample = track.samples[track.samples.length - 1];
  const finishGroup = new THREE.Group();
  const fPostL = new THREE.Mesh(new THREE.BoxGeometry(0.9, 8.6, 0.9), new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 }));
  fPostL.position.set(-hw - 0.8, 4.3, 0);
  const fPostR = new THREE.Mesh(new THREE.BoxGeometry(0.9, 8.6, 0.9), new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 }));
  fPostR.position.set(hw + 0.8, 4.3, 0);
  const fBanner = new THREE.Mesh(
    new THREE.PlaneGeometry(hw * 2 + 2.4, 3.2),
    new THREE.MeshBasicMaterial({ map: textures.finishBanner, side: THREE.DoubleSide })
  );
  fBanner.position.set(0, 7.2, 0);
  const fLine = new THREE.Mesh(
    new THREE.PlaneGeometry(hw * 2, 2.8),
    new THREE.MeshBasicMaterial({ map: textures.finishBanner })
  );
  fLine.rotation.x = -Math.PI / 2;
  fLine.position.set(0, 0.04, 0);
  finishGroup.add(fPostL, fPostR, fBanner, fLine);
  finishGroup.position.set(finishSample.pos[0], finishSample.pos[1], finishSample.pos[2]);
  finishGroup.setRotationFromMatrix(sampleBasisMatrix(finishSample));
  group.add(finishGroup);

  // --- Turbo Sifir Overhead Math Gantry Arches ---
  const gateMarkers: WorldGateMarker[] = [];
  if (mode === 'turbo-sifir') {
    const pillarMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.72,
      roughness: 0.3,
    });
    const neonStripMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(0.4, 1.9, 2.8),
      toneMapped: false,
    });
    for (const gate of track.mathGates) {
      const s = getSampleAt(track, gate.s);
      const gateGroup = new THREE.Group();
      const postGeoG = new THREE.BoxGeometry(0.65, 8.4, 0.65);
      const pL = new THREE.Mesh(postGeoG, pillarMat);
      pL.position.set(-hw - 0.6, 4.2, 0);
      const pR = new THREE.Mesh(postGeoG, pillarMat);
      pR.position.set(hw + 0.6, 4.2, 0);
      const nL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 7.4, 0.72), neonStripMat);
      nL.position.set(-hw - 0.6, 3.8, 0);
      const nR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 7.4, 0.72), neonStripMat);
      nR.position.set(hw + 0.6, 3.8, 0);

      const tex = textures.createMathGateTexture(gate);
      const screenMat = new THREE.MeshBasicMaterial({
        map: tex,
        side: THREE.DoubleSide,
      });
      const board = new THREE.Mesh(new THREE.PlaneGeometry(hw * 2 + 1.2, 4.2), screenMat);
      board.position.set(0, 6.2, 0);

      // Subtle glowing lane divider strips painted onto road right under the gantry
      const laneDivGeo = new THREE.PlaneGeometry(0.24, 9.5);
      for (const lx of [-2.1, 2.1]) {
        const div = new THREE.Mesh(laneDivGeo, neonStripMat);
        div.rotation.x = -Math.PI / 2;
        div.position.set(lx, 0.055, 0);
        gateGroup.add(div);
      }

      gateGroup.add(pL, pR, nL, nR, board);
      gateGroup.position.set(s.pos[0], s.pos[1], s.pos[2]);
      gateGroup.setRotationFromMatrix(sampleBasisMatrix(s));
      group.add(gateGroup);

      gateMarkers.push({
        gate,
        pos: new THREE.Vector3(s.pos[0], s.pos[1] + 2.2, s.pos[2]),
        group: gateGroup,
        screenMat,
      });
    }
  }

  // --- Weather Preset Controller ---
  let sceneRefFog: THREE.FogExp2 | null = null;
  let skyElapsed = 0;
  const setWeather = (scene: SceneWeather): number => {
    let nightFactor = 0;
    if (scene === 'day') {
      skyUniforms.uTopColor.value.set('#1e56b3');
      skyUniforms.uMidColor.value.set('#6fb1fc');
      skyUniforms.uHorizonColor.value.set('#dbeafe');
      skyUniforms.uSunDir.value.set(0.42, 0.52, -0.74).normalize();
      skyUniforms.uSunColor.value.set('#fff6de');
      skyUniforms.uSunGlow.value = 0.95;
      skyUniforms.uStars.value = 0.0;
      sunDiscMat.color.setRGB(2.0, 1.85, 1.45);
      sunHaloMat.color.set('#fff4d6');
      sunHaloMat.opacity = 0.65;
      sunDisc.visible = true;
      sunHalo.visible = true;
      cloudMat.color.set('#f8fafc');
      cloudMat.opacity = 0.58;
      ridgeMats[0].color.set('#89aad2');
      ridgeMats[1].color.set('#567ca8');
      ridgeMats[2].color.set('#2c5548');
      hemiLight.color.set('#b4dbff');
      hemiLight.groundColor.set('#27523a');
      hemiLight.intensity = 0.72;
      sunLight.color.set('#fff4dc');
      sunLight.intensity = 1.25;
      rimLight.color.set('#93c5fd');
      rimLight.intensity = 0.32;
      roadMat.roughnessMap = textures.roadRoughnessDry;
      roadMat.normalScale.set(0.22, 0.22);
      roadMat.roughness = 0.94;
      roadMat.metalness = 0.02;
      lampBulbMat.color.setRGB(0.45, 0.5, 0.58);
      pagodaGlowMat.color.setRGB(1.1, 0.9, 0.56);
      lanternMat.color.setRGB(1.3, 0.34, 0.14);
      sceneRefFog = new THREE.FogExp2('#c6dcf4', 0.0024);
      nightFactor = 0.05;
    } else if (scene === 'sunset') {
      // Hero golden-amber/magenta Chin Swee sunset look!
      skyUniforms.uTopColor.value.set('#281b59');
      skyUniforms.uMidColor.value.set('#c44569');
      skyUniforms.uHorizonColor.value.set('#faa94e');
      skyUniforms.uSunDir.value.set(0.28, 0.16, -0.94).normalize();
      skyUniforms.uSunColor.value.set('#ffd27a');
      skyUniforms.uSunGlow.value = 1.3;
      skyUniforms.uStars.value = 0.0;
      sunDiscMat.color.setRGB(2.4, 1.65, 0.75);
      sunHaloMat.color.set('#ffb85c');
      sunHaloMat.opacity = 0.78;
      sunDisc.visible = true;
      sunHalo.visible = true;
      cloudMat.color.set('#ffcf9e');
      cloudMat.opacity = 0.58;
      ridgeMats[0].color.set('#8f5678');
      ridgeMats[1].color.set('#5a3560');
      ridgeMats[2].color.set('#2c2142');
      hemiLight.color.set('#f8a878');
      hemiLight.groundColor.set('#2b2142');
      hemiLight.intensity = 0.62;
      sunLight.color.set('#ffb566');
      sunLight.intensity = 1.22;
      rimLight.color.set('#d8b4fe');
      rimLight.intensity = 0.45;
      roadMat.roughnessMap = textures.roadRoughnessDry;
      roadMat.normalScale.set(0.2, 0.2);
      roadMat.roughness = 0.92;
      roadMat.metalness = 0.03;
      lampBulbMat.color.setRGB(2.2, 1.45, 0.48);
      pagodaGlowMat.color.setRGB(2.1, 1.55, 0.62);
      lanternMat.color.setRGB(2.4, 0.62, 0.2);
      sceneRefFog = new THREE.FogExp2('#c27a6c', 0.0029);
      nightFactor = 0.48;
    } else if (scene === 'night') {
      skyUniforms.uTopColor.value.set('#030612');
      skyUniforms.uMidColor.value.set('#0c1736');
      skyUniforms.uHorizonColor.value.set('#1f3260');
      skyUniforms.uSunDir.value.set(-0.32, 0.36, -0.88).normalize();
      skyUniforms.uSunColor.value.set('#bfdbfe');
      skyUniforms.uSunGlow.value = 0.55;
      skyUniforms.uStars.value = 1.0;
      sunDiscMat.color.setRGB(1.7, 1.9, 2.3);
      sunHaloMat.color.set('#93c5fd');
      sunHaloMat.opacity = 0.46;
      sunDisc.visible = true;
      sunHalo.visible = true;
      cloudMat.color.set('#2a3f66');
      cloudMat.opacity = 0.28;
      ridgeMats[0].color.set('#162344');
      ridgeMats[1].color.set('#0f1933');
      ridgeMats[2].color.set('#091022');
      hemiLight.color.set('#6889c8');
      hemiLight.groundColor.set('#161e36');
      hemiLight.intensity = 0.56;
      sunLight.color.set('#bed8ff');
      sunLight.intensity = 0.72;
      rimLight.color.set('#fb923c');
      rimLight.intensity = 0.56;
      roadMat.roughnessMap = textures.roadRoughnessWet;
      roadMat.normalScale.set(0.18, 0.18);
      roadMat.roughness = 0.4;
      roadMat.metalness = 0.16;
      lampBulbMat.color.setRGB(2.4, 1.65, 0.6);
      pagodaGlowMat.color.setRGB(2.3, 1.7, 0.58);
      lanternMat.color.setRGB(2.6, 0.58, 0.18);
      sceneRefFog = new THREE.FogExp2('#101d3b', 0.0042);
      nightFactor = 1.0;
    } else {
      // Rain — moody slate-blue overcast + sleek reflective wet asphalt!
      skyUniforms.uTopColor.value.set('#1e293b');
      skyUniforms.uMidColor.value.set('#334a66');
      skyUniforms.uHorizonColor.value.set('#5a738e');
      skyUniforms.uSunDir.value.set(0.2, 0.6, -0.78).normalize();
      skyUniforms.uSunColor.value.set('#cbd5e1');
      skyUniforms.uSunGlow.value = 0.18;
      skyUniforms.uStars.value = 0.0;
      sunDisc.visible = false;
      sunHalo.visible = false;
      cloudMat.color.set('#52657c');
      cloudMat.opacity = 0.65;
      ridgeMats[0].color.set('#475e78');
      ridgeMats[1].color.set('#354a60');
      ridgeMats[2].color.set('#223242');
      hemiLight.color.set('#9ab6d4');
      hemiLight.groundColor.set('#1e293b');
      hemiLight.intensity = 0.64;
      sunLight.color.set('#dbeafe');
      sunLight.intensity = 0.74;
      rimLight.color.set('#38bdf8');
      rimLight.intensity = 0.42;
      roadMat.roughnessMap = textures.roadRoughnessWet;
      roadMat.normalScale.set(0.16, 0.16);
      roadMat.roughness = 0.24;
      roadMat.metalness = 0.22;
      lampBulbMat.color.setRGB(2.2, 1.65, 0.72);
      pagodaGlowMat.color.setRGB(2.0, 1.55, 0.62);
      lanternMat.color.setRGB(2.3, 0.62, 0.22);
      sceneRefFog = new THREE.FogExp2('#486078', 0.0056);
      nightFactor = 0.78;
    }
    sunGroup.position.copy(skyUniforms.uSunDir.value).multiplyScalar(760);
    roadShaderCtrl?.setWeatherState(scene, roadShaderEnabled);
    roadMat.needsUpdate = true;
    // Propagate fog to parent THREE.Scene if attached
    if (group.parent && group.parent instanceof THREE.Scene) {
      group.parent.fog = sceneRefFog;
    }
    return nightFactor;
  };

  setWeather(initialScene);

  const updateShadowTarget = (carPos: THREE.Vector3): void => {
    if (!shadowsEnabled) return;
    sunLight.target.position.copy(carPos);
    sunLight.position.set(
      carPos.x + skyUniforms.uSunDir.value.x * 48,
      carPos.y + Math.max(24, skyUniforms.uSunDir.value.y * 56),
      carPos.z + skyUniforms.uSunDir.value.z * 48
    );
    sunLight.target.updateMatrixWorld();
  };

  const update = (dt: number, cameraPos: THREE.Vector3): void => {
    skyElapsed += dt;
    roadShaderCtrl?.update(dt);
    skyMesh.position.copy(cameraPos);
    sunGroup.position.set(
      cameraPos.x + skyUniforms.uSunDir.value.x * 760,
      cameraPos.y + skyUniforms.uSunDir.value.y * 760,
      cameraPos.z + skyUniforms.uSunDir.value.z * 760
    );
    horizonGroup.position.set(cameraPos.x, cameraPos.y - 24, cameraPos.z);
    cloudGroup.position.set(cameraPos.x, cameraPos.y, cameraPos.z);
    for (let i = 0; i < cloudSprites.length; i++) {
      const sp = cloudSprites[i];
      const spec = cloudSpecs[i];
      const a = spec.angle + skyElapsed * spec.speed;
      sp.position.set(Math.cos(a) * spec.dist, spec.height, Math.sin(a) * spec.dist);
    }
    for (const g of gondolas) {
      g.phase = (g.phase + dt * g.speed) % 2;
      const t = g.phase <= 1 ? g.phase : 2 - g.phase;
      g.mesh.position.lerpVectors(g.a, g.b, t);
    }
  };

  const dispose = (): void => {
    const geos = new Set<THREE.BufferGeometry>();
    const mats = new Set<THREE.Material>();
    group.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.geometry) geos.add(mesh.geometry);
      if (mesh.material) {
        if (Array.isArray(mesh.material)) {
          for (const m of mesh.material) mats.add(m);
        } else {
          mats.add(mesh.material);
        }
      }
    });
    for (const g of geos) g.dispose();
    for (const m of mats) m.dispose();
  };

  return {
    group,
    roadMat,
    skyMesh,
    skyUniforms,
    lampBulbMat,
    pagodaGlowMat,
    hemiLight,
    sunLight,
    rimLight,
    gondolas,
    gateMarkers,
    setWeather,
    updateShadowTarget,
    update,
    dispose,
  };
}
