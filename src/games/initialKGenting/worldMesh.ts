import * as THREE from 'three';
import type { GameMode, GraphicsQuality, MathGate, SceneWeather, TrackData, TrackSample } from './types';
import type { TextureLibrary } from './textures';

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

function buildChinSweePagoda(glowMat: THREE.MeshBasicMaterial): THREE.Group {
  const g = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x8f2318, roughness: 0.65 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.45, metalness: 0.28 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.35, metalness: 0.5 });

  // Stone terrace base
  const terrace = new THREE.Mesh(new THREE.CylinderGeometry(11, 13, 6, 8), new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.9 }));
  terrace.position.y = 3;
  g.add(terrace);

  let y = 6;
  const tiers = 7;
  for (let i = 0; i < tiers; i++) {
    const scale = 1 - i * 0.088;
    const bodyR = 5.4 * scale;
    const bodyH = 4.6;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(bodyR * 0.94, bodyR, bodyH, 8), baseMat);
    body.position.y = y + bodyH / 2;
    g.add(body);

    // Warm glowing paper windows ring
    const win = new THREE.Mesh(new THREE.CylinderGeometry(bodyR * 0.98, bodyR * 0.98, 1.35, 8), glowMat);
    win.position.y = y + bodyH * 0.52;
    g.add(win);

    // Iconic upturned pagoda eaves
    const roof = new THREE.Mesh(new THREE.ConeGeometry(bodyR * 1.56, 2.35, 8), roofMat);
    roof.position.y = y + bodyH + 0.55;
    g.add(roof);

    const goldRing = new THREE.Mesh(new THREE.TorusGeometry(bodyR * 1.15, 0.14, 6, 16), trimMat);
    goldRing.rotation.x = Math.PI / 2;
    goldRing.position.y = y + bodyH;
    g.add(goldRing);

    y += bodyH + 0.9;
  }

  // Golden spire
  const spire = new THREE.Mesh(new THREE.ConeGeometry(0.95, 7.2, 8), trimMat);
  spire.position.y = y + 3.4;
  g.add(spire);

  return g;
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
  initialScene: SceneWeather
): WorldBuildResult {
  const group = new THREE.Group();
  group.name = 'genting-world';

  // --- Procedural Sky Dome Shader ---
  const skyUniforms = {
    uTopColor: { value: new THREE.Color('#1d4ed8') },
    uMidColor: { value: new THREE.Color('#60a5fa') },
    uHorizonColor: { value: new THREE.Color('#dbeafe') },
    uSunDir: { value: new THREE.Vector3(0.45, 0.25, -0.85).normalize() },
    uSunColor: { value: new THREE.Color('#fff4d6') },
    uSunGlow: { value: 1.0 },
  };
  const skyGeo = new THREE.SphereGeometry(900, 24, 16);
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
      varying vec3 vWorldDir;
      void main() {
        float h = clamp(vWorldDir.y, -0.15, 1.0);
        vec3 col = mix(uHorizonColor, uMidColor, smoothstep(-0.04, 0.28, h));
        col = mix(col, uTopColor, smoothstep(0.22, 0.85, h));
        float sunAmt = max(dot(normalize(vWorldDir), normalize(uSunDir)), 0.0);
        col += uSunColor * pow(sunAmt, 14.0) * 0.42 * uSunGlow;
        col += uSunColor * pow(sunAmt, 140.0) * 1.15 * uSunGlow;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyMesh = new THREE.Mesh(skyGeo, skyMat);
  skyMesh.frustumCulled = false;
  group.add(skyMesh);

  // --- Lights ---
  const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x1e3a2f, 0.9);
  group.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff1d6, 1.65);
  sunLight.position.set(160, 220, -140);
  group.add(sunLight);

  const rimLight = new THREE.DirectionalLight(0xfb923c, 0.45);
  rimLight.position.set(-140, 80, 120);
  group.add(rimLight);

  // --- Road Ribbon ---
  const hw = track.samples[0]?.roadHalfWidth ?? 6.5;
  const roadGeo = buildRibbon(track.samples, -hw, hw, 0, 0, 0, 1, 0.085);
  const roadMat = new THREE.MeshStandardMaterial({
    map: textures.roadColor,
    roughnessMap: textures.roadRoughnessDry,
    roughness: 0.88,
    metalness: 0.08,
  });
  const roadMesh = new THREE.Mesh(roadGeo, roadMat);
  roadMesh.receiveShadow = true;
  group.add(roadMesh);

  // --- Left & Right Malaysian Yellow-Black Kerb Strips ---
  const kerbMat = new THREE.MeshStandardMaterial({
    map: textures.kerb,
    roughness: 0.72,
    metalness: 0.05,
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

  // --- Continuous Galvanized W-Beam Guardrail Ribbons ---
  const railMat = new THREE.MeshStandardMaterial({
    map: textures.guardrail,
    metalness: 0.68,
    roughness: 0.34,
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
  const postStep = 2; // every ~8m
  const postPairs = Math.floor(track.samples.length / postStep);
  const postGeo = new THREE.BoxGeometry(0.14, 0.96, 0.14);
  const postMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.6, roughness: 0.45 });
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
  const rockMat = new THREE.MeshStandardMaterial({
    map: textures.rockColor,
    roughness: 0.94,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });
  const grassMat = new THREE.MeshStandardMaterial({
    map: textures.grassColor,
    roughness: 0.92,
    metalness: 0.02,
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

  // --- Highland Tropical Trees & Bamboo Clusters (InstancedMesh) ---
  const treeStep = quality === 'low' ? 6 : quality === 'medium' ? 4 : 3;
  const maxTrees = Math.ceil(track.samples.length / treeStep) * 2;
  const trunkGeo = new THREE.CylinderGeometry(0.22, 0.34, 4.2, 6);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a3525, roughness: 0.95 });
  const canopyGeo = new THREE.ConeGeometry(2.6, 5.8, 7);
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0x1e5c34, roughness: 0.88 });
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, maxTrees);
  const canopies = new THREE.InstancedMesh(canopyGeo, canopyMat, maxTrees);
  let tIdx = 0;
  for (let i = 0; i < track.samples.length; i += treeStep) {
    const s = track.samples[i];
    // Left cliff trees
    if (tIdx < maxTrees) {
      const offL = -(hw + 8 + ((i * 37) % 14));
      const hL = 2.4 + ((i * 19) % 5) * 0.9;
      const sc = 0.85 + ((i * 23) % 7) * 0.14;
      dummy.position.set(
        s.pos[0] + s.right[0] * offL,
        s.pos[1] + hL,
        s.pos[2] + s.right[2] * offL
      );
      dummy.rotation.set(0, (i * 1.7) % (Math.PI * 2), 0);
      dummy.scale.set(sc, sc * 1.15, sc);
      dummy.updateMatrix();
      trunks.setMatrixAt(tIdx, dummy.matrix);
      dummy.position.y += 4.2 * sc;
      dummy.scale.set(sc * 1.15, sc * 1.15, sc * 1.15);
      dummy.updateMatrix();
      canopies.setMatrixAt(tIdx, dummy.matrix);
      tIdx++;
    }
    // Right valley trees (slightly below road so valley vista remains dramatic!)
    if (tIdx < maxTrees && i % (treeStep * 2) === 0) {
      const offR = hw + 9 + ((i * 29) % 15);
      const dropR = -3.8 - ((i * 13) % 6) * 0.8;
      const sc = 0.95 + ((i * 17) % 6) * 0.15;
      dummy.position.set(
        s.pos[0] + s.right[0] * offR,
        s.pos[1] + dropR,
        s.pos[2] + s.right[2] * offR
      );
      dummy.rotation.set(0, (i * 2.1) % (Math.PI * 2), 0);
      dummy.scale.set(sc, sc * 1.25, sc);
      dummy.updateMatrix();
      trunks.setMatrixAt(tIdx, dummy.matrix);
      dummy.position.y += 4.4 * sc;
      dummy.scale.set(sc * 1.2, sc * 1.25, sc * 1.2);
      dummy.updateMatrix();
      canopies.setMatrixAt(tIdx, dummy.matrix);
      tIdx++;
    }
  }
  trunks.count = tIdx;
  canopies.count = tIdx;
  trunks.instanceMatrix.needsUpdate = true;
  canopies.instanceMatrix.needsUpdate = true;
  group.add(trunks, canopies);

  // --- Curved Highway Streetlights (InstancedMesh) ---
  const lampStep = 14; // every ~56m
  const maxLamps = Math.ceil(track.samples.length / lampStep);
  const lampPoleGeo = new THREE.BoxGeometry(0.18, 7.6, 0.18);
  const lampPoleMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.72, roughness: 0.35 });
  const lampArmGeo = new THREE.BoxGeometry(2.6, 0.16, 0.16);
  const lampBulbGeo = new THREE.BoxGeometry(0.75, 0.18, 0.38);
  const lampBulbMat = new THREE.MeshBasicMaterial({ color: 0xffd07a });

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

  // --- Corner Warning Chevron Boards along every PaceNote bend ---
  const chevronRWMat = new THREE.MeshBasicMaterial({ map: textures.chevronRedWhite, side: THREE.DoubleSide });
  const chevronYBMat = new THREE.MeshBasicMaterial({ map: textures.chevronYellowBlack, side: THREE.DoubleSide });
  const chevGeo = new THREE.PlaneGeometry(1.75, 0.9);
  for (const note of track.paceNotes) {
    const isLeftTurn = note.direction === 'left' || note.direction === 'hairpin-left';
    const outerSide: -1 | 1 = isLeftTurn ? 1 : -1;
    const isHairpin = note.severity >= 3;
    const count = isHairpin ? 6 : note.severity === 2 ? 4 : 3;
    for (let k = 0; k < count; k++) {
      const dist = note.sStart + k * 22;
      if (dist >= track.totalLengthM - 20) break;
      const s = getSampleAt(track, dist);
      const board = new THREE.Mesh(chevGeo, isHairpin ? chevronRWMat : chevronYBMat);
      board.position.set(
        s.pos[0] + s.right[0] * outerSide * (railOffset + 0.35),
        s.pos[1] + 1.65,
        s.pos[2] + s.right[2] * outerSide * (railOffset + 0.35)
      );
      board.setRotationFromMatrix(sampleBasisMatrix(s));
      // Mirror chevron direction if turning left so arrow points inward along bend
      if (isLeftTurn) {
        board.rotateY(Math.PI);
      }
      group.add(board);
    }
  }

  // --- Landmarks: Chin Swee Pagoda, Cable Car Pylons + Moving Gondolas, Highway Signs ---
  const pagodaGlowMat = new THREE.MeshBasicMaterial({ color: 0xfde68a });
  const cablePositions: THREE.Vector3[] = [];
  const gondolas: MovingGondola[] = [];

  for (const lm of track.landmarks) {
    const s = getSampleAt(track, lm.s);
    const basis = sampleBasisMatrix(s);
    const wx = s.pos[0] + s.right[0] * lm.side * lm.lateralOffset;
    const wy = s.pos[1];
    const wz = s.pos[2] + s.right[2] * lm.side * lm.lateralOffset;

    if (lm.kind === 'pagoda') {
      const pagoda = buildChinSweePagoda(pagodaGlowMat);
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
    const heroPagoda = buildChinSweePagoda(pagodaGlowMat);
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
    const neonStripMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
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
  const setWeather = (scene: SceneWeather): number => {
    let nightFactor = 0;
    if (scene === 'day') {
      skyUniforms.uTopColor.value.set('#1e56b3');
      skyUniforms.uMidColor.value.set('#6fb1fc');
      skyUniforms.uHorizonColor.value.set('#d8e9fa');
      skyUniforms.uSunDir.value.set(0.42, 0.52, -0.74).normalize();
      skyUniforms.uSunColor.value.set('#fff6de');
      skyUniforms.uSunGlow.value = 0.9;
      hemiLight.color.set('#a8d4ff');
      hemiLight.groundColor.set('#224732');
      hemiLight.intensity = 1.05;
      sunLight.color.set('#fff4dc');
      sunLight.intensity = 1.85;
      rimLight.color.set('#93c5fd');
      rimLight.intensity = 0.4;
      roadMat.roughnessMap = textures.roadRoughnessDry;
      roadMat.roughness = 0.88;
      roadMat.metalness = 0.06;
      lampBulbMat.color.set('#64748b');
      pagodaGlowMat.color.set('#f5d08a');
      sceneRefFog = new THREE.FogExp2('#c6dcf4', 0.0028);
      nightFactor = 0.05;
    } else if (scene === 'sunset') {
      // Hero golden-amber/magenta Chin Swee sunset look!
      skyUniforms.uTopColor.value.set('#2b1e5a');
      skyUniforms.uMidColor.value.set('#c2416d');
      skyUniforms.uHorizonColor.value.set('#f9a44b');
      skyUniforms.uSunDir.value.set(0.32, 0.14, -0.94).normalize();
      skyUniforms.uSunColor.value.set('#ffcf75');
      skyUniforms.uSunGlow.value = 1.35;
      hemiLight.color.set('#f59e72');
      hemiLight.groundColor.set('#271f3b');
      hemiLight.intensity = 0.92;
      sunLight.color.set('#ffaa55');
      sunLight.intensity = 1.9;
      rimLight.color.set('#e879f9');
      rimLight.intensity = 0.65;
      roadMat.roughnessMap = textures.roadRoughnessDry;
      roadMat.roughness = 0.78;
      roadMat.metalness = 0.12;
      lampBulbMat.color.set('#ffca66');
      pagodaGlowMat.color.set('#ffe599');
      sceneRefFog = new THREE.FogExp2('#c77a6e', 0.0034);
      nightFactor = 0.45;
    } else if (scene === 'night') {
      skyUniforms.uTopColor.value.set('#030612');
      skyUniforms.uMidColor.value.set('#0c1736');
      skyUniforms.uHorizonColor.value.set('#1f2f58');
      skyUniforms.uSunDir.value.set(-0.3, 0.42, -0.86).normalize();
      skyUniforms.uSunColor.value.set('#93c5fd');
      skyUniforms.uSunGlow.value = 0.45;
      hemiLight.color.set('#5c7bb8');
      hemiLight.groundColor.set('#141b30');
      hemiLight.intensity = 0.88;
      sunLight.color.set('#b8d4ff');
      sunLight.intensity = 0.96;
      rimLight.color.set('#fb923c');
      rimLight.intensity = 0.82;
      roadMat.roughnessMap = textures.roadRoughnessWet;
      roadMat.roughness = 0.34;
      roadMat.metalness = 0.32;
      lampBulbMat.color.set('#ffdf8a');
      pagodaGlowMat.color.set('#fde047');
      sceneRefFog = new THREE.FogExp2('#0f1a36', 0.0046);
      nightFactor = 1.0;
    } else {
      // Rain — moody slate-blue overcast + glossy wet specular road sheen
      skyUniforms.uTopColor.value.set('#1e293b');
      skyUniforms.uMidColor.value.set('#334a66');
      skyUniforms.uHorizonColor.value.set('#5a738e');
      skyUniforms.uSunDir.value.set(0.2, 0.6, -0.78).normalize();
      skyUniforms.uSunColor.value.set('#cbd5e1');
      skyUniforms.uSunGlow.value = 0.18;
      hemiLight.color.set('#94b1ce');
      hemiLight.groundColor.set('#1e293b');
      hemiLight.intensity = 0.85;
      sunLight.color.set('#cbd5e1');
      sunLight.intensity = 0.9;
      rimLight.color.set('#38bdf8');
      rimLight.intensity = 0.45;
      roadMat.roughnessMap = textures.roadRoughnessWet;
      roadMat.roughness = 0.18;
      roadMat.metalness = 0.45;
      lampBulbMat.color.set('#ffe4a3');
      pagodaGlowMat.color.set('#fde68a');
      sceneRefFog = new THREE.FogExp2('#4a6078', 0.0062);
      nightFactor = 0.78;
    }
    roadMat.needsUpdate = true;
    // Propagate fog to parent THREE.Scene if attached
    if (group.parent && group.parent instanceof THREE.Scene) {
      group.parent.fog = sceneRefFog;
    }
    return nightFactor;
  };

  setWeather(initialScene);

  const update = (dt: number, cameraPos: THREE.Vector3): void => {
    skyMesh.position.copy(cameraPos);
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
    update,
    dispose,
  };
}
