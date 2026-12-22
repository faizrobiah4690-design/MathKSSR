import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { KafeTextureAtlas } from './textures';
import type { CafeAmbiance, CafeThemeSpec, CustomerSpec, DecorId } from './types';

interface DecorEntry {
  id: DecorId;
  group: THREE.Group;
  targetVisible: boolean;
  scale: number;
  bounce: number;
}

export interface CafeWorldHandle {
  root: THREE.Group;
  catMount: THREE.Group;
  catWorldAnchor: THREE.Vector3;
  counterSparkleAnchor: THREE.Vector3;
  steamOrigin: THREE.Vector3;
  applyTheme: (theme: CafeThemeSpec) => void;
  applyAmbiance: (ambiance: CafeAmbiance) => void;
  setPlacedDecor: (decorIds: DecorId[]) => void;
  triggerDecorBounce: (decorId: DecorId) => void;
  getDecorWorldPosition: (decorId: DecorId, out: THREE.Vector3) => THREE.Vector3;
  setCustomer: (customer: CustomerSpec | null) => void;
  triggerCustomerJoy: () => void;
  triggerCustomerEncourage: () => void;
  update: (time: number, dt: number) => void;
  dispose: () => void;
}

function makeMat(
  color: string | number,
  roughness = 0.72,
  metalness = 0.04,
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function createScopedFactory() {
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  const dispose = () => {
    for (const g of geometries) g.dispose();
    for (const m of materials) m.dispose();
    geometries.length = 0;
    materials.length = 0;
  };

  return { trackGeo, trackMat, dispose };
}

function addBobaCup(
  parent: THREE.Group,
  x: number,
  y: number,
  z: number,
  scale: number,
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T,
  trackMat: <T extends THREE.Material>(m: T) => T,
) {
  const bobaGrp = new THREE.Group();
  bobaGrp.position.set(x, y, z);
  bobaGrp.scale.setScalar(scale);

  // Clear plastic cup outer shell
  const cupGlassMat = trackMat(new THREE.MeshPhysicalMaterial({
    color: '#FFFBEB',
    transparent: true,
    opacity: 0.34,
    roughness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    depthWrite: false,
  }));
  const teaMat = trackMat(new THREE.MeshStandardMaterial({
    color: '#D6A46E',
    roughness: 0.28,
    metalness: 0.02,
  }));
  const caramelBandMat = trackMat(new THREE.MeshStandardMaterial({
    color: '#8D4918',
    roughness: 0.24,
  }));
  const pearlMat = trackMat(new THREE.MeshPhysicalMaterial({
    color: '#2A1810',
    roughness: 0.14,
    clearcoat: 0.9,
    clearcoatRoughness: 0.08,
  }));
  const strawMat = trackMat(makeMat('#F43F85', 0.28));

  // Milk tea fill + rich gula melaka caramel swirl band
  const tea = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.062, 0.045, 0.165, 14)), teaMat);
  tea.position.y = 0.088;
  const swirl = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.054, 0.047, 0.048, 14)), caramelBandMat);
  swirl.position.y = 0.042;
  bobaGrp.add(tea, swirl);

  // Clearly visible glossy dark tapioca pearls clustered near the base rim
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const pearl = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.015, 8, 8)), pearlMat);
    pearl.position.set(
      Math.cos(ang) * 0.036,
      0.018 + (i % 2) * 0.018,
      Math.sin(ang) * 0.036,
    );
    bobaGrp.add(pearl);
  }
  const outerCup = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.067, 0.049, 0.19, 16)), cupGlassMat);
  outerCup.position.y = 0.095;
  const lid = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.067, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5)),
    cupGlassMat,
  );
  lid.scale.y = 0.65;
  lid.position.y = 0.19;
  const rim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.067, 0.006, 6, 18)), trackMat(makeMat('#FFF7ED', 0.25)));
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.19;
  const straw = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.011, 0.011, 0.24, 8)), strawMat);
  straw.position.set(0.012, 0.22, 0);
  straw.rotation.z = -0.14;
  bobaGrp.add(outerCup, lid, rim, straw);

  parent.add(bobaGrp);
}

function addPastryPlate(
  parent: THREE.Group,
  x: number,
  y: number,
  z: number,
  kind: 'pandan' | 'strawberry' | 'macaron' | 'croissant',
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T,
  trackMat: <T extends THREE.Material>(m: T) => T,
  plateMat: THREE.Material,
) {
  const plate = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.185, 0.14, 0.024, 22)), plateMat);
  plate.position.set(x, y + 0.012, z);
  plate.receiveShadow = true;
  parent.add(plate);
  const rim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.178, 0.008, 6, 24)), plateMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.set(x, y + 0.022, z);
  parent.add(rim);

  if (kind === 'pandan') {
    const cakeMat = trackMat(makeMat('#34D399', 0.78));
    const creamMat = trackMat(makeMat('#FFFDF7', 0.62));
    const leafMat = trackMat(makeMat('#15803D', 0.52));
    const cakeLower = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.115, 0.115, 0.068, 20)), cakeMat);
    cakeLower.position.set(x, y + 0.058, z);
    cakeLower.castShadow = true;
    const midCream = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.117, 0.117, 0.022, 20)), creamMat);
    midCream.position.set(x, y + 0.102, z);
    const cakeUpper = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.115, 0.115, 0.056, 20)), cakeMat);
    cakeUpper.position.set(x, y + 0.14, z);
    cakeUpper.castShadow = true;
    const icing = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.118, 0.118, 0.026, 20)), creamMat);
    icing.position.set(x, y + 0.178, z);
    parent.add(cakeLower, midCream, cakeUpper, icing);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const puff = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.026, 10, 8)), creamMat);
      puff.position.set(x + Math.cos(a) * 0.045, y + 0.2, z + Math.sin(a) * 0.045);
      parent.add(puff);
    }
    const leaf = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.028, 8, 8)), leafMat);
    leaf.scale.set(1.5, 0.45, 0.7);
    leaf.rotation.z = 0.45;
    leaf.position.set(x, y + 0.222, z);
    parent.add(leaf);
  } else if (kind === 'strawberry') {
    // Layered cream strawberry shortcake with glossy ruby berries & green calyx leaves
    const spongeMat = trackMat(makeMat('#F4D5A6', 0.8));
    const creamMat = trackMat(makeMat('#FFFBF4', 0.56));
    const berryMat = trackMat(new THREE.MeshPhysicalMaterial({
      color: '#E11D48',
      roughness: 0.18,
      clearcoat: 0.85,
      clearcoatRoughness: 0.1,
    }));
    const calyxMat = trackMat(makeMat('#16A34A', 0.6));

    const sponge1 = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.118, 0.116, 0.052, 20)), spongeMat);
    sponge1.position.set(x, y + 0.05, z);
    sponge1.castShadow = true;
    const creamMid = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.121, 0.121, 0.032, 20)), creamMat);
    creamMid.position.set(x, y + 0.09, z);
    const sponge2 = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.118, 0.118, 0.046, 20)), spongeMat);
    sponge2.position.set(x, y + 0.128, z);
    sponge2.castShadow = true;
    const creamTop = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.122, 0.122, 0.026, 20)), creamMat);
    creamTop.position.set(x, y + 0.162, z);
    parent.add(sponge1, creamMid, sponge2, creamTop);

    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + 0.35;
      const bx = x + Math.cos(ang) * 0.052;
      const bz = z + Math.sin(ang) * 0.052;
      const berry = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.032, 12, 10)), berryMat);
      berry.scale.set(0.95, 1.32, 0.95);
      berry.position.set(bx, y + 0.202, bz);
      const leaf = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.022, 0.016, 5)), calyxMat);
      leaf.position.set(bx, y + 0.238, bz);
      leaf.rotation.x = Math.PI;
      parent.add(berry, leaf);
    }
    const centerSwirl = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.03, 10, 8)), creamMat);
    centerSwirl.position.set(x, y + 0.19, z);
    parent.add(centerSwirl);
  } else if (kind === 'macaron') {
    // Filled pastel macarons: distinct rounded top & bottom shells with visible cream filling
    const specs: [string, string, number, number, number][] = [
      ['#6EE7B7', '#FFFDF7', -0.068, 0.044, 0.024],
      ['#FDA4AF', '#FFF1F2', 0.068, 0.044, 0.02],
      ['#FDE68A', '#FFFBEB', 0, 0.095, -0.024],
    ];
    for (const [shellHex, fillHex, dx, dy, dz] of specs) {
      const shellMat = trackMat(new THREE.MeshPhysicalMaterial({
        color: shellHex,
        roughness: 0.38,
        clearcoat: 0.28,
        clearcoatRoughness: 0.4,
      }));
      const fillMat = trackMat(makeMat(fillHex, 0.6));
      const bot = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.054, 16, 10)), shellMat);
      bot.scale.set(1, 0.36, 1);
      bot.position.set(x + dx, y + dy - 0.014, z + dz);
      const fill = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.05, 0.05, 0.018, 16)), fillMat);
      fill.position.set(x + dx, y + dy, z + dz);
      const top = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.054, 16, 10)), shellMat);
      top.scale.set(1, 0.38, 1);
      top.position.set(x + dx, y + dy + 0.014, z + dz);
      top.castShadow = true;
      parent.add(bot, fill, top);
    }
  } else {
    // Golden laminated crescent croissant with honey glaze
    const crustMat = trackMat(new THREE.MeshPhysicalMaterial({
      color: '#D98A2B',
      roughness: 0.32,
      clearcoat: 0.65,
      clearcoatRoughness: 0.24,
    }));
    const darkFoldMat = trackMat(makeMat('#A65A16', 0.5));
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.115, 0.032, 0.035),
      new THREE.Vector3(-0.072, 0.068, -0.038),
      new THREE.Vector3(0, 0.088, -0.055),
      new THREE.Vector3(0.072, 0.068, -0.038),
      new THREE.Vector3(0.115, 0.032, 0.035),
    ]);
    const body = new THREE.Mesh(trackGeo(new THREE.TubeGeometry(curve, 18, 0.044, 12, false)), crustMat);
    body.position.set(x, y + 0.024, z + 0.01);
    body.castShadow = true;
    parent.add(body);
    // Segmented laminated pastry ribs
    for (let i = -2; i <= 2; i++) {
      const t = 0.5 + i * 0.16;
      const pt = curve.getPoint(t);
      const rScale = 1.0 - Math.abs(i) * 0.16;
      const rib = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.052 * rScale, 12, 10)),
        i % 2 === 0 ? crustMat : darkFoldMat,
      );
      rib.scale.set(0.75, 0.92, 1.08);
      rib.position.set(x + pt.x, y + pt.y + 0.024, z + pt.z + 0.01);
      parent.add(rib);
    }
  }
}

export function createCafeWorld(
  atlas: KafeTextureAtlas,
  initialTheme: CafeThemeSpec,
): CafeWorldHandle {
  const { trackGeo, trackMat, dispose } = createScopedFactory();
  const root = new THREE.Group();
  root.name = 'kafe-kucing-diorama';

  // Theme-reactive shared PBR materials with normal maps & studio IBL clearcoat
  const wallMat = trackMat(new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0.0 }));
  const floorMat = trackMat(new THREE.MeshPhysicalMaterial({
    normalMap: atlas.floorNormal,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughness: 0.34,
    metalness: 0.05,
    clearcoat: 0.48,
    clearcoatRoughness: 0.24,
  }));
  const counterTileMat = trackMat(new THREE.MeshPhysicalMaterial({
    normalMap: atlas.counterTileNormal,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughness: 0.24,
    metalness: 0.05,
    clearcoat: 0.58,
    clearcoatRoughness: 0.18,
  }));
  const awningMat = trackMat(new THREE.MeshStandardMaterial({ roughness: 0.85, side: THREE.DoubleSide }));
  const ginghamMat = trackMat(new THREE.MeshStandardMaterial({ roughness: 0.86 }));
  const trimMat = trackMat(makeMat(initialTheme.trimColor, 0.62));
  const marbleMat = trackMat(new THREE.MeshPhysicalMaterial({
    map: atlas.marble,
    normalMap: atlas.marbleNormal,
    normalScale: new THREE.Vector2(0.24, 0.24),
    roughness: 0.14,
    metalness: 0.04,
    clearcoat: 0.78,
    clearcoatRoughness: 0.12,
  }));
  const porcelainMat = trackMat(new THREE.MeshPhysicalMaterial({
    color: '#FFFDF9',
    roughness: 0.1,
    metalness: 0.02,
    clearcoat: 0.92,
    clearcoatRoughness: 0.06,
  }));
  const brassMat = trackMat(makeMat('#D4A047', 0.18, 0.9));
  const creamWoodMat = trackMat(makeMat('#F6EBDD', 0.62));
  const warmOakMat = trackMat(makeMat('#9C6B43', 0.58));
  const darkWalnutMat = trackMat(makeMat('#5B3A26', 0.62));
  const windowBackdropMat = trackMat(new THREE.MeshBasicMaterial({ map: atlas.windowBackdrops.morning }));

  // Shared baked soft AO contact shadow plane helper (depthWrite: false)
  const aoPlaneGeo = trackGeo(new THREE.PlaneGeometry(1, 1));
  aoPlaneGeo.rotateX(-Math.PI / 2);
  const addAoShadow = (
    parent: THREE.Object3D,
    x: number,
    y: number,
    z: number,
    width: number,
    depth: number,
    opacity = 0.44,
  ) => {
    const m = trackMat(new THREE.MeshBasicMaterial({
      map: atlas.aoShadow,
      transparent: true,
      opacity,
      depthWrite: false,
    }));
    const mesh = new THREE.Mesh(aoPlaneGeo, m);
    mesh.position.set(x, y, z);
    mesh.scale.set(width, 1, depth);
    mesh.renderOrder = 1;
    parent.add(mesh);
    return mesh;
  };

  // Pendant & light emissive materials tuned for selective soft bloom (threshold 0.88)
  const pendantBulbMat = trackMat(new THREE.MeshStandardMaterial({
    color: '#FFF7DF',
    emissive: '#FBBF24',
    emissiveIntensity: 0.95,
    roughness: 0.15,
    toneMapped: false,
  }));
  const fairyBulbMat = trackMat(new THREE.MeshStandardMaterial({
    color: '#FFFBEB',
    emissive: '#FCD34D',
    emissiveIntensity: 1.25,
    roughness: 0.15,
    toneMapped: false,
  }));
  const neonMat = trackMat(new THREE.MeshStandardMaterial({
    map: atlas.neonSign,
    emissiveMap: atlas.neonSign,
    emissive: '#FFFFFF',
    emissiveIntensity: 1.35,
    roughness: 0.25,
    toneMapped: false,
  }));
  const crystalMat = trackMat(new THREE.MeshStandardMaterial({
    color: '#FEF9C3',
    emissive: '#FDE68A',
    emissiveIntensity: 1.25,
    roughness: 0.08,
    metalness: 0.2,
    toneMapped: false,
  }));

  // --- 1. ARCHITECTURAL BASE PLINTH ---
  const lowerPlinth = new THREE.Mesh(trackGeo(new RoundedBoxGeometry(11.6, 0.16, 9.2, 3, 0.045)), darkWalnutMat);
  lowerPlinth.position.set(0, -0.68, 0);
  lowerPlinth.receiveShadow = true;
  root.add(lowerPlinth);

  const upperPlinth = new THREE.Mesh(trackGeo(new RoundedBoxGeometry(11.2, 0.56, 8.8, 3, 0.05)), trimMat);
  upperPlinth.position.set(0, -0.32, 0);
  upperPlinth.receiveShadow = true;
  root.add(upperPlinth);

  // Brass edge bevel strip
  const brassPlinthTrim = new THREE.Mesh(trackGeo(new RoundedBoxGeometry(11.28, 0.045, 8.88, 2, 0.015)), brassMat);
  brassPlinthTrim.position.set(0, -0.055, 0);
  root.add(brassPlinthTrim);

  // Floor plane (y = 0)
  const floor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(11.16, 0.06, 8.76)), floorMat);
  floor.position.set(0, -0.03, 0);
  floor.receiveShadow = true;
  root.add(floor);

  // --- 2. L-SHAPED WALLS + REAL ARCHED WINDOW ---
  // Back wall (z = -4.2)
  const backWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(11.2, 4.5, 0.4)), wallMat);
  backWall.position.set(0, 2.25, -4.2);
  backWall.receiveShadow = true;
  backWall.castShadow = true;
  root.add(backWall);

  // Back wall wainscoting & rounded chair rail / crown trims
  const backWainscot = new THREE.Mesh(trackGeo(new RoundedBoxGeometry(11.0, 1.15, 0.08, 2, 0.02)), trimMat);
  backWainscot.position.set(0, 0.575, -3.96);
  backWainscot.receiveShadow = true;
  root.add(backWainscot);

  const backRail = new THREE.Mesh(trackGeo(new RoundedBoxGeometry(11.1, 0.095, 0.145, 3, 0.03)), creamWoodMat);
  backRail.position.set(0, 1.16, -3.95);
  root.add(backRail);

  const backCrown = new THREE.Mesh(trackGeo(new RoundedBoxGeometry(11.25, 0.18, 0.21, 3, 0.04)), creamWoodMat);
  backCrown.position.set(0, 4.44, -3.95);
  root.add(backCrown);

  // Left wall with arched window hole (x = -5.4, z from -4.4 to +4.4)
  const wallShape = new THREE.Shape();
  wallShape.moveTo(-4.4, 0);
  wallShape.lineTo(4.4, 0);
  wallShape.lineTo(4.4, 4.5);
  wallShape.lineTo(-4.4, 4.5);
  wallShape.closePath();

  // Arched window cutout centered around z = 0.65 (width 3.2, sill 1.15, arch top 3.6)
  const winHole = new THREE.Path();
  winHole.moveTo(-0.95, 1.15);
  winHole.lineTo(2.25, 1.15);
  winHole.lineTo(2.25, 2.55);
  winHole.absarc(0.65, 2.55, 1.6, 0, Math.PI, false);
  winHole.closePath();
  wallShape.holes.push(winHole);

  const leftWallGeo = trackGeo(new THREE.ExtrudeGeometry(wallShape, { depth: 0.4, bevelEnabled: false }));
  // rotateY(-PI/2): local (x, y, z) -> (-z, y, x) so thickness spans x ∈ [-0.4, 0] and hole centers at z = +0.65
  leftWallGeo.rotateY(-Math.PI / 2);
  leftWallGeo.computeVertexNormals();
  const leftWall = new THREE.Mesh(leftWallGeo, wallMat);
  leftWall.position.set(-5.2, 0, 0);
  leftWall.receiveShadow = true;
  leftWall.castShadow = true;
  root.add(leftWall);

  // Window sill & brass mullions (centered at world z = 0.65, width 3.2)
  const sill = new THREE.Mesh(trackGeo(new RoundedBoxGeometry(0.68, 0.125, 3.55, 3, 0.032)), creamWoodMat);
  sill.position.set(-5.32, 1.15, 0.65);
  sill.castShadow = true;
  root.add(sill);

  const mullionV = new THREE.Mesh(trackGeo(new RoundedBoxGeometry(0.08, 2.95, 0.08, 2, 0.015)), creamWoodMat);
  mullionV.position.set(-5.36, 2.65, 0.65);
  const mullionH = new THREE.Mesh(trackGeo(new RoundedBoxGeometry(0.08, 0.08, 3.16, 2, 0.015)), creamWoodMat);
  mullionH.position.set(-5.36, 2.52, 0.65);
  root.add(mullionV, mullionH);

  // Arch trim ring
  const archFrame = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(1.62, 0.11, 12, 32, Math.PI)),
    creamWoodMat,
  );
  archFrame.rotation.y = Math.PI / 2;
  archFrame.position.set(-5.2, 2.55, 0.65);
  root.add(archFrame);

  // Left wall wainscoting & rounded crown
  const leftWainscot = new THREE.Mesh(trackGeo(new RoundedBoxGeometry(0.08, 1.12, 8.4, 2, 0.02)), trimMat);
  leftWainscot.position.set(-5.16, 0.56, 0);
  root.add(leftWainscot);
  const leftCrown = new THREE.Mesh(trackGeo(new RoundedBoxGeometry(0.21, 0.18, 8.8, 3, 0.04)), creamWoodMat);
  leftCrown.position.set(-5.18, 4.44, 0);
  root.add(leftCrown);

  // Sky + Garden backdrop panel right outside arched window
  const gardenBackdrop = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(4.4, 3.7)), windowBackdropMat);
  gardenBackdrop.rotation.y = Math.PI / 2;
  gardenBackdrop.position.set(-6.05, 2.55, 0.65);
  root.add(gardenBackdrop);

  // Volumetric additive golden sunbeam shafts streaming through the arched window
  const sunbeamGroup = new THREE.Group();
  sunbeamGroup.name = 'window-sunbeams';
  const sunbeamMat = trackMat(new THREE.MeshBasicMaterial({
    map: atlas.sunbeam,
    color: '#FFE6A8',
    transparent: true,
    opacity: 0.1,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  }));
  const beamConfigs: [number, number, number, number, number, number, number][] = [
    [-3.15, 1.72, 0.05, 1.65, 4.95, 0.12, 0.92],
    [-2.75, 1.62, 0.72, 2.1, 5.25, 0.04, 0.98],
    [-3.25, 1.56, 1.38, 1.45, 4.65, -0.06, 0.94],
  ];
  for (const [bx, by, bz, bw, bh, rotY, rotZ] of beamConfigs) {
    const beam = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(bw, bh)), sunbeamMat);
    beam.position.set(bx, by, bz);
    beam.rotation.set(0.08, rotY, rotZ);
    beam.renderOrder = 4;
    sunbeamGroup.add(beam);
  }
  root.add(sunbeamGroup);
  let targetSunbeamOpacity = 0.1;

  // Exterior flower box right beneath window sill
  const flowerBox = new THREE.Mesh(trackGeo(new RoundedBoxGeometry(0.45, 0.24, 2.8, 3, 0.035)), warmOakMat);
  flowerBox.position.set(-5.78, 1.12, 0.65);
  root.add(flowerBox);
  const bushMat = trackMat(makeMat('#4D9B60', 0.85));
  const petalPink = trackMat(makeMat('#FB7185', 0.7));
  const petalCream = trackMat(makeMat('#FEF08A', 0.7));
  for (let i = 0; i < 9; i++) {
    const zPos = -0.5 + i * 0.29;
    const tuft = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.18, 10, 8)), bushMat);
    tuft.position.set(-5.78, 1.32, zPos);
    root.add(tuft);
    const blossom = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.055, 8, 8)), i % 2 === 0 ? petalPink : petalCream);
    blossom.position.set(-5.66, 1.44 + (i % 2) * 0.05, zPos + 0.06);
    root.add(blossom);
  }

  // Interior scalloped window awning
  const makeScallopedAwning = (width: number, depth: number) => {
    const grp = new THREE.Group();
    const slopeGeo = trackGeo(new THREE.PlaneGeometry(width, depth));
    const slope = new THREE.Mesh(slopeGeo, awningMat);
    const slopeAngle = -Math.PI * 0.34;
    slope.rotation.x = slopeAngle;
    slope.castShadow = true;
    grp.add(slope);

    // Scalloped front valance flaps flush with lower front edge
    const flapCount = Math.round(width * 2.4);
    const flapR = (width / flapCount) * 0.5;
    const edgeY = (-depth / 2) * Math.cos(slopeAngle);
    const edgeZ = (-depth / 2) * Math.sin(slopeAngle);
    for (let i = 0; i < flapCount; i++) {
      const fx = -width / 2 + flapR + i * (flapR * 2);
      const flap = new THREE.Mesh(
        trackGeo(new THREE.CircleGeometry(flapR, 12, Math.PI, Math.PI)),
        awningMat,
      );
      flap.position.set(fx, edgeY, edgeZ);
      grp.add(flap);
    }
    return grp;
  };

  // Back bar scalloped café awning (mounted high so chalkboard & neon stay 100% clear)
  const mainAwning = makeScallopedAwning(5.1, 1.05);
  mainAwning.position.set(0.85, 3.62, -3.55);
  root.add(mainAwning);

  // Small exterior window awning
  const winAwning = makeScallopedAwning(3.5, 0.72);
  winAwning.rotation.y = Math.PI / 2;
  winAwning.position.set(-5.55, 3.85, 0.65);
  root.add(winAwning);

  // --- 3. BACK BAR CREDENZA, CHALKBOARD & SHELVES ---
  const backBar = new THREE.Mesh(trackGeo(new RoundedBoxGeometry(4.6, 0.98, 0.68, 3, 0.04)), warmOakMat);
  backBar.position.set(0.85, 0.49, -3.62);
  backBar.castShadow = true;
  backBar.receiveShadow = true;
  root.add(backBar);
  addAoShadow(root, 0.85, 0.004, -3.55, 5.2, 1.35, 0.46);

  const backBarTop = new THREE.Mesh(trackGeo(new RoundedBoxGeometry(4.72, 0.09, 0.76, 3, 0.028)), marbleMat);
  backBarTop.position.set(0.85, 1.01, -3.6);
  root.add(backBarTop);

  // Framed Chalkboard menu on back wall
  const boardFrame = new THREE.Mesh(trackGeo(new RoundedBoxGeometry(2.56, 1.52, 0.11, 3, 0.032)), darkWalnutMat);
  boardFrame.position.set(0.85, 2.38, -3.95);
  boardFrame.castShadow = true;
  root.add(boardFrame);

  const boardFace = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(2.3, 1.26)),
    trackMat(new THREE.MeshStandardMaterial({ map: atlas.chalkboard, roughness: 0.9 })),
  );
  boardFace.position.set(0.85, 2.38, -3.888);
  root.add(boardFace);

  // Floating shelves flanking the chalkboard with syrup bottles & jars
  for (const sx of [-0.98, 2.68]) {
    const shelf = new THREE.Mesh(trackGeo(new RoundedBoxGeometry(0.95, 0.075, 0.34, 2, 0.02)), warmOakMat);
    shelf.position.set(sx, 2.15, -3.8);
    shelf.castShadow = true;
    root.add(shelf);
    const jarColors = ['#34D399', '#F472B6', '#FBBF24', '#93C5FD'];
    for (let j = 0; j < 3; j++) {
      const jar = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.065, 0.065, 0.22 + (j % 2) * 0.08, 14)),
        trackMat(new THREE.MeshPhysicalMaterial({
          color: jarColors[(j + (sx > 0 ? 1 : 0)) % jarColors.length],
          roughness: 0.16,
          clearcoat: 0.85,
          clearcoatRoughness: 0.08,
        })),
      );
      jar.position.set(sx - 0.24 + j * 0.24, 2.3 + (j % 2) * 0.04, -3.78);
      root.add(jar);
    }
  }

  // --- 4. MARBLE-TOP PASTRY COUNTER + GLASS CLOCHE + ESPRESSO MACHINE + BAR STOOLS ---
  const counterBase = new THREE.Mesh(trackGeo(new RoundedBoxGeometry(4.8, 0.98, 1.08, 3, 0.045)), counterTileMat);
  counterBase.position.set(0.85, 0.49, -1.85);
  counterBase.castShadow = true;
  counterBase.receiveShadow = true;
  root.add(counterBase);
  addAoShadow(root, 0.85, 0.004, -1.82, 5.75, 2.15, 0.52);

  const counterKick = new THREE.Mesh(trackGeo(new RoundedBoxGeometry(4.86, 0.095, 1.14, 2, 0.025)), brassMat);
  counterKick.position.set(0.85, 0.045, -1.85);
  root.add(counterKick);

  const counterTop = new THREE.Mesh(trackGeo(new RoundedBoxGeometry(5.04, 0.11, 1.28, 4, 0.04)), marbleMat);
  counterTop.position.set(0.85, 1.03, -1.85);
  counterTop.castShadow = true;
  counterTop.receiveShadow = true;
  root.add(counterTop);

  // Two cozy rounded counter bar stools on the right end
  for (const stoolX of [1.85, 2.85]) {
    const stool = new THREE.Group();
    stool.position.set(stoolX, 0, -0.82);
    addAoShadow(stool, 0, 0.004, 0, 0.82, 0.82, 0.4);
    const baseRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.18, 0.018, 8, 22)), brassMat);
    baseRing.rotation.x = Math.PI / 2;
    baseRing.position.y = 0.24;
    stool.add(baseRing);
    for (const [lx, lz] of [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14]] as const) {
      const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.02, 0.016, 0.64, 10)), darkWalnutMat);
      leg.position.set(lx, 0.32, lz);
      leg.castShadow = true;
      stool.add(leg);
    }
    const stoolRim = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.22, 0.04, 22)), warmOakMat);
    stoolRim.position.y = 0.635;
    const plushSeat = new THREE.Mesh(
      trackGeo(new RoundedBoxGeometry(0.44, 0.11, 0.44, 4, 0.052)),
      trackMat(new THREE.MeshPhysicalMaterial({
        color: '#FBCFE8',
        roughness: 0.78,
        sheen: 0.75,
        sheenRoughness: 0.55,
        sheenColor: new THREE.Color('#FFF1F2'),
      })),
    );
    plushSeat.position.y = 0.695;
    plushSeat.castShadow = true;
    stool.add(stoolRim, plushSeat);
    root.add(stool);
  }

  // Curved glass pastry cloche showcase with clearcoat specular reflections
  const caseGlassMat = trackMat(new THREE.MeshPhysicalMaterial({
    color: '#F0F9FF',
    transparent: true,
    opacity: 0.24,
    roughness: 0.08,
    metalness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    reflectivity: 0.96,
    ior: 1.48,
    depthWrite: false,
  }));
  const caseTray = new THREE.Mesh(trackGeo(new RoundedBoxGeometry(1.82, 0.055, 0.84, 3, 0.018)), warmOakMat);
  caseTray.position.set(-0.45, 1.105, -1.82);
  caseTray.receiveShadow = true;
  root.add(caseTray);

  // Curved glass cover (half cylinder + curved end caps)
  const glassDome = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.42, 0.42, 1.76, 26, 1, false, 0, Math.PI)),
    caseGlassMat,
  );
  glassDome.rotation.z = Math.PI / 2;
  glassDome.rotation.y = Math.PI;
  glassDome.position.set(-0.45, 1.38, -1.82);
  glassDome.renderOrder = 3;
  root.add(glassDome);

  // Brass corner struts for showcase
  for (const dx of [-0.88, 0.88]) {
    const rim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.42, 0.018, 10, 24, Math.PI)), brassMat);
    rim.rotation.y = Math.PI / 2;
    rim.position.set(-0.45 + dx, 1.38, -1.82);
    root.add(rim);
  }
  const topBar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.016, 0.016, 1.76, 10)), brassMat);
  topBar.rotation.z = Math.PI / 2;
  topBar.position.set(-0.45, 1.8, -1.82);
  root.add(topBar);

  // 4 detailed 3D pastries inside showcase (pandan chiffon, strawberry shortcake, filled macarons, golden croissant)!
  addPastryPlate(root, -0.98, 1.132, -1.78, 'pandan', trackGeo, trackMat, porcelainMat);
  addPastryPlate(root, -0.58, 1.132, -1.78, 'strawberry', trackGeo, trackMat, porcelainMat);
  addPastryPlate(root, -0.2, 1.132, -1.78, 'macaron', trackGeo, trackMat, porcelainMat);
  addPastryPlate(root, 0.14, 1.132, -1.78, 'croissant', trackGeo, trackMat, porcelainMat);

  // Hero caramel boba cup on marble counter right beside service bell!
  addBobaCup(root, 0.36, 1.085, -1.48, 1.25, trackGeo, trackMat);

  // Vintage Brass & Cream Espresso Machine
  const espGroup = new THREE.Group();
  espGroup.position.set(1.98, 1.08, -1.94);
  const espBody = new THREE.Mesh(trackGeo(new RoundedBoxGeometry(0.86, 0.62, 0.56, 3, 0.055)), creamWoodMat);
  espBody.position.y = 0.31;
  espBody.castShadow = true;
  const espBase = new THREE.Mesh(trackGeo(new RoundedBoxGeometry(0.92, 0.08, 0.64, 3, 0.025)), brassMat);
  espBase.position.y = 0.04;
  const espTop = new THREE.Mesh(trackGeo(new RoundedBoxGeometry(0.88, 0.06, 0.58, 3, 0.02)), brassMat);
  espTop.position.y = 0.64;
  espGroup.add(espBody, espBase, espTop);

  // Dual portafilters & pressure gauge
  for (const px of [-0.18, 0.18]) {
    const groupHead = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.065, 0.065, 0.1, 14)), brassMat);
    groupHead.position.set(px, 0.34, 0.31);
    const handle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.02, 0.022, 0.24, 10)), darkWalnutMat);
    handle.rotation.x = Math.PI * 0.42;
    handle.position.set(px, 0.28, 0.44);
    espGroup.add(groupHead, handle);
  }
  const steamWand = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.012, 0.012, 0.26, 8)), brassMat);
  steamWand.rotation.x = 0.3;
  steamWand.position.set(0.35, 0.28, 0.32);
  espGroup.add(steamWand);
  const gauge = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.065, 0.065, 0.03, 16)), porcelainMat);
  gauge.rotation.x = Math.PI / 2;
  gauge.position.set(0, 0.5, 0.29);
  espGroup.add(gauge);

  // Glossy porcelain mugs stacked on espresso cup warmer
  for (let i = 0; i < 3; i++) {
    const cup = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.048, 0.09, 16)), porcelainMat);
    cup.position.set(-0.2 + i * 0.19, 0.715, -0.02);
    espGroup.add(cup);
  }
  root.add(espGroup);

  // Register + cute service bell at center-right
  const posStand = new THREE.Mesh(trackGeo(new RoundedBoxGeometry(0.42, 0.3, 0.26, 3, 0.03)), darkWalnutMat);
  posStand.position.set(0.95, 1.23, -1.86);
  posStand.castShadow = true;
  root.add(posStand);
  const posScreen = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.34, 0.18)), trackMat(makeMat('#1F6E58', 0.22)));
  posScreen.position.set(0.95, 1.24, -1.725);
  root.add(posScreen);
  const bell = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.065, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55)), brassMat);
  bell.position.set(0.6, 1.09, -1.56);
  root.add(bell);

  // Export exact espresso steam world position
  const steamOrigin = new THREE.Vector3(2.33, 1.48, -1.58);
  const counterSparkleAnchor = new THREE.Vector3(0.7, 1.85, -1.45);

  // --- 5. HANGING PENDANT LAMPS ---
  const pendantLights: THREE.PointLight[] = [];
  for (const lx of [-0.45, 0.85, 2.05]) {
    const cord = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.012, 0.012, 1.55, 8)), brassMat);
    cord.position.set(lx, 3.68, -1.8);
    root.add(cord);

    const shade = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.28, 0.22, 18, 1, true)),
      brassMat,
    );
    shade.material.side = THREE.DoubleSide;
    shade.position.set(lx, 2.86, -1.8);
    shade.castShadow = true;
    root.add(shade);

    const bulb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.095, 12, 10)), pendantBulbMat);
    bulb.position.set(lx, 2.74, -1.8);
    root.add(bulb);

    if (lx === 0.85) {
      const pLight = new THREE.PointLight('#FFCF75', 1.4, 8.5, 1.6);
      pLight.position.set(lx, 2.6, -1.8);
      root.add(pLight);
      pendantLights.push(pLight);
    }
  }

  // --- 6. COZY CAT WINDOW LOUNGE NOOK ---
  const rug = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.55, 1.55, 0.025, 28)), ginghamMat);
  rug.position.set(-3.3, 0.012, 0.72);
  rug.receiveShadow = true;
  root.add(rug);

  const benchBase = new THREE.Mesh(trackGeo(new RoundedBoxGeometry(1.52, 0.44, 2.65, 3, 0.04)), warmOakMat);
  benchBase.position.set(-4.32, 0.22, 0.65);
  benchBase.castShadow = true;
  benchBase.receiveShadow = true;
  root.add(benchBase);
  addAoShadow(root, -4.18, 0.005, 0.65, 2.05, 3.1, 0.46);

  const benchCushion = new THREE.Mesh(
    trackGeo(new RoundedBoxGeometry(1.58, 0.15, 2.7, 4, 0.06)),
    trackMat(new THREE.MeshPhysicalMaterial({
      color: '#FFE4E6',
      roughness: 0.85,
      sheen: 0.65,
      sheenRoughness: 0.6,
      sheenColor: new THREE.Color('#FFFFFF'),
    })),
  );
  benchCushion.position.set(-4.32, 0.5, 0.65);
  benchCushion.receiveShadow = true;
  root.add(benchCushion);

  // Throw pillows at both ends of window bench
  for (const [pz, pColor, rotY] of [
    [-0.36, '#FDE68A', 0.22],
    [1.68, '#A7F3D0', -0.25],
  ] as const) {
    const pillow = new THREE.Mesh(
      trackGeo(new RoundedBoxGeometry(0.46, 0.36, 0.22, 4, 0.085)),
      trackMat(new THREE.MeshPhysicalMaterial({
        color: pColor,
        roughness: 0.86,
        sheen: 0.7,
        sheenRoughness: 0.6,
        sheenColor: new THREE.Color('#FFFBEB'),
      })),
    );
    pillow.position.set(-4.52, 0.74, pz);
    pillow.rotation.set(0, rotY, -0.18);
    pillow.castShadow = true;
    root.add(pillow);
  }

  // Round knitted cat bed cushion with baked AO contact shadow on bench
  addAoShadow(root, -4.15, 0.579, 0.58, 1.38, 1.38, 0.42);
  const catBedMat = trackMat(new THREE.MeshPhysicalMaterial({
    color: '#FBCFE8',
    roughness: 0.9,
    sheen: 0.85,
    sheenRoughness: 0.55,
    sheenColor: new THREE.Color('#FFF1F2'),
  }));
  const catBedRim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.54, 0.1, 12, 28)), catBedMat);
  catBedRim.rotation.x = Math.PI / 2;
  catBedRim.position.set(-4.15, 0.62, 0.58);
  const catBedCenter = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.52, 0.52, 0.08, 24)), trackMat(makeMat('#FFF1F2', 0.92)));
  catBedCenter.position.set(-4.15, 0.59, 0.58);
  root.add(catBedRim, catBedCenter);

  // Cat mount group — hero cat sits comfortably facing the café camera!
  const catMount = new THREE.Group();
  catMount.position.set(-4.15, 0.63, 0.58);
  catMount.rotation.y = 0.88;
  root.add(catMount);

  const catWorldAnchor = new THREE.Vector3(-4.15, 1.45, 0.58);

  // Cute yarn ball & treat bowl on rug
  const bowl = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.14, 0.1, 16)), trackMat(makeMat('#6EE7B7', 0.28)));
  bowl.position.set(-3.12, 0.05, 1.62);
  root.add(bowl);
  const yarn = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.12, 14, 12)), trackMat(makeMat('#F472B6', 0.85)));
  yarn.position.set(-2.98, 0.12, 0.08);
  yarn.castShadow = true;
  root.add(yarn);

  // --- 7. TWO COZY ROUND CAFÉ TABLES & CHAIRS ---
  const addCafeTable = (x: number, z: number, withCake: boolean) => {
    const tGrp = new THREE.Group();
    tGrp.position.set(x, 0, z);

    const pedBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.36, 0.06, 22)), darkWalnutMat);
    pedBase.position.y = 0.03;
    addAoShadow(tGrp, 0, 0.004, 0, 1.48, 1.48, 0.44);
    const pedStem = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.065, 0.72, 14)), brassMat);
    pedStem.position.y = 0.4;
    const top = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.66, 0.65, 0.06, 28)), marbleMat);
    top.position.y = 0.78;
    top.castShadow = true;
    top.receiveShadow = true;
    const topLip = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.655, 0.024, 10, 32)), marbleMat);
    topLip.rotation.x = Math.PI / 2;
    topLip.position.y = 0.78;
    const cloth = new THREE.Mesh(trackGeo(new RoundedBoxGeometry(0.68, 0.025, 0.68, 3, 0.01)), ginghamMat);
    cloth.rotation.y = Math.PI * 0.25;
    cloth.position.y = 0.812;
    tGrp.add(pedBase, pedStem, top, topLip, cloth);

    // Mini glossy porcelain bud vase
    const vase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.045, 0.06, 0.18, 16)), porcelainMat);
    vase.position.set(0, 0.9, 0);
    const stem = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.008, 0.008, 0.14, 6)), bushMat);
    stem.position.set(0, 1.02, 0);
    const bloom = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.05, 10, 8)), petalPink);
    bloom.position.set(0, 1.08, 0);
    tGrp.add(vase, stem, bloom);

    if (withCake) {
      addPastryPlate(tGrp, -0.24, 0.818, 0.18, 'strawberry', trackGeo, trackMat, porcelainMat);
      addBobaCup(tGrp, 0.24, 0.822, -0.14, 1.0, trackGeo, trackMat);
    } else {
      for (const [cx, cz] of [[-0.26, 0.12], [0.22, -0.18]] as const) {
        const cup = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.045, 0.08, 16)), porcelainMat);
        cup.position.set(cx, 0.86, cz);
        const saucer = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.095, 0.08, 0.02, 16)), porcelainMat);
        saucer.position.set(cx, 0.825, cz);
        tGrp.add(cup, saucer);
      }
    }

    // Two bentwood chairs facing the table with soft AO contact shadows & rounded cushions
    for (const side of [-1, 1]) {
      const chair = new THREE.Group();
      chair.position.set(side * 0.88, 0, side * 0.12);
      chair.rotation.y = side === -1 ? Math.PI * 0.5 : -Math.PI * 0.5;
      addAoShadow(chair, 0, 0.004, 0, 0.88, 0.88, 0.36);
      const seat = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.28, 0.055, 20)), warmOakMat);
      seat.position.y = 0.45;
      seat.castShadow = true;
      const seatCushion = new THREE.Mesh(
        trackGeo(new RoundedBoxGeometry(0.42, 0.045, 0.42, 3, 0.022)),
        ginghamMat,
      );
      seatCushion.position.y = 0.488;
      chair.add(seat, seatCushion);
      for (const [lx, lz] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]] as const) {
        const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.022, 0.018, 0.45, 8)), darkWalnutMat);
        leg.position.set(lx, 0.225, lz);
        chair.add(leg);
      }
      const back = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.24, 0.028, 8, 16, Math.PI)), warmOakMat);
      back.position.set(0, 0.66, -0.2);
      chair.add(back);
      tGrp.add(chair);
    }

    root.add(tGrp);
  };

  addCafeTable(1.95, 1.85, false);
  addCafeTable(-0.95, 2.35, true);

  // --- 8. STYLIZED 3D CUSTOMER AT COUNTER ---
  const customerRoot = new THREE.Group();
  customerRoot.position.set(0.55, 0, -0.45);
  customerRoot.rotation.y = Math.PI + 0.18; // faces counter & shows profile nicely
  addAoShadow(customerRoot, 0, 0.004, 0, 0.95, 0.85, 0.46);
  root.add(customerRoot);

  const custShirtMat = trackMat(makeMat('#E11D64', 0.72));
  const custHairMat = trackMat(makeMat('#3B271F', 0.8));
  const custSkinMat = trackMat(makeMat('#F4C9A5', 0.68));
  const custPantsMat = trackMat(makeMat('#334155', 0.8));

  const custBody = new THREE.Group();
  customerRoot.add(custBody);

  // Legs
  for (const lx of [-0.11, 0.11]) {
    const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.072, 0.56, 12)), custPantsMat);
    leg.position.set(lx, 0.28, 0);
    leg.castShadow = true;
    const shoe = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.088, 10, 8)), darkWalnutMat);
    shoe.scale.set(1, 0.6, 1.35);
    shoe.position.set(lx, 0.05, 0.04);
    custBody.add(leg, shoe);
  }
  // Torso
  const torso = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.21, 0.34, 8, 14)), custShirtMat);
  torso.position.y = 0.84;
  torso.castShadow = true;
  custBody.add(torso);

  // Articulated arms for happy wave!
  const custLeftArm = new THREE.Group();
  custLeftArm.position.set(-0.26, 0.98, 0);
  const custRightArm = new THREE.Group();
  custRightArm.position.set(0.26, 0.98, 0);
  for (const armGrp of [custLeftArm, custRightArm]) {
    const sleeve = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.068, 0.28, 6, 10)), custShirtMat);
    sleeve.position.y = -0.18;
    const hand = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.068, 10, 8)), custSkinMat);
    hand.position.y = -0.36;
    armGrp.add(sleeve, hand);
    custBody.add(armGrp);
  }

  // Head + Hair + Eyes
  const custHead = new THREE.Group();
  custHead.position.y = 1.34;
  custBody.add(custHead);

  const cHeadMesh = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.23, 18, 16)), custSkinMat);
  cHeadMesh.castShadow = true;
  custHead.add(cHeadMesh);
  const cHairCap = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.245, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.62)), custHairMat);
  cHairCap.position.set(0, 0.03, -0.02);
  custHead.add(cHairCap);
  const cHairBack = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.21, 14, 12)), custHairMat);
  cHairBack.position.set(0, -0.06, -0.09);
  custHead.add(cHairBack);

  const cEyeMat = trackMat(new THREE.MeshBasicMaterial({ color: '#1F2937' }));
  for (const ex of [-0.08, 0.08]) {
    const e = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.026, 8, 8)), cEyeMat);
    e.position.set(ex, 0.01, 0.205);
    custHead.add(e);
  }

  // --- 9. ALL 8 TOGGLEABLE 3D DECOR PROPS ---
  const decorMap = new Map<DecorId, DecorEntry>();
  const registerDecor = (id: DecorId, group: THREE.Group, pos: THREE.Vector3) => {
    group.name = `decor-${id}`;
    group.position.copy(pos);
    group.visible = false;
    group.scale.setScalar(0.001);
    root.add(group);
    decorMap.set(id, { id, group, targetVisible: false, scale: 0, bounce: 0 });
  };

  // (1) cat-tower (left back corner)
  {
    const g = new THREE.Group();
    const plush = trackMat(new THREE.MeshPhysicalMaterial({
      color: '#FDE68A',
      roughness: 0.88,
      sheen: 0.72,
      sheenRoughness: 0.6,
      sheenColor: new THREE.Color('#FFFBEB'),
    }));
    const sisal = trackMat(makeMat('#C49A6C', 0.95));
    addAoShadow(g, 0, 0.004, 0, 1.55, 1.55, 0.46);
    const base = new THREE.Mesh(trackGeo(new RoundedBoxGeometry(1.15, 0.13, 1.15, 3, 0.045)), plush);
    base.position.y = 0.065;
    base.castShadow = true;
    g.add(base);
    // Condo box
    const condo = new THREE.Mesh(trackGeo(new RoundedBoxGeometry(0.72, 0.66, 0.72, 3, 0.055)), trackMat(makeMat('#FEF3C7', 0.88)));
    condo.position.set(-0.14, 0.45, -0.1);
    condo.castShadow = true;
    const hole = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.2, 16)), darkWalnutMat);
    hole.position.set(-0.14, 0.42, 0.27);
    g.add(condo, hole);
    // Sisal scratching posts
    const post1 = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.085, 0.085, 1.45, 12)), sisal);
    post1.position.set(0.32, 0.84, 0.24);
    const post2 = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.085, 0.085, 2.05, 12)), sisal);
    post2.position.set(-0.22, 1.12, -0.22);
    g.add(post1, post2);
    // Mid platform & top plush perch
    const mid = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.42, 0.42, 0.09, 18)), plush);
    mid.position.set(0.28, 1.56, 0.2);
    const top = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.46, 0.42, 0.16, 18)), trackMat(makeMat('#FBCFE8', 0.92)));
    top.position.set(-0.22, 2.15, -0.22);
    const pom = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.09, 12, 10)), trackMat(makeMat('#F472B6', 0.85)));
    pom.position.set(0.08, 1.88, -0.05);
    g.add(mid, top, pom);
    registerDecor('cat-tower', g, new THREE.Vector3(-4.15, 0, -2.92));
  }

  // (2) bookshelf (back wall left of counter)
  {
    const g = new THREE.Group();
    addAoShadow(g, 0, 0.004, 0.08, 1.85, 0.95, 0.46);
    const frame = new THREE.Mesh(trackGeo(new RoundedBoxGeometry(1.52, 2.35, 0.44, 3, 0.04)), warmOakMat);
    frame.position.y = 1.175;
    frame.castShadow = true;
    g.add(frame);
    const back = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.38, 2.2, 0.04)), creamWoodMat);
    back.position.set(0, 1.175, -0.17);
    g.add(back);
    const bookColors = ['#F472B6', '#34D399', '#60A5FA', '#FBBF24', '#A78BFA', '#FB7185'];
    for (let row = 0; row < 4; row++) {
      const sy = 0.34 + row * 0.54;
      const shelf = new THREE.Mesh(trackGeo(new RoundedBoxGeometry(1.42, 0.065, 0.42, 2, 0.015)), darkWalnutMat);
      shelf.position.set(0, sy, 0.02);
      g.add(shelf);
      for (let b = 0; b < 6; b++) {
        if ((row + b) % 5 === 3) continue;
        const bh = 0.28 + ((b * 7 + row * 3) % 4) * 0.04;
        const book = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.14, bh, 0.28)),
          trackMat(makeMat(bookColors[(row * 2 + b) % bookColors.length], 0.72)),
        );
        book.position.set(-0.48 + b * 0.19, sy + 0.03 + bh / 2, 0.05);
        g.add(book);
      }
    }
    // Cute potted plant on top of bookshelf
    const pot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.15, 0.11, 0.2, 12)), trackMat(makeMat('#D97706', 0.68)));
    pot.position.set(0.35, 2.45, 0);
    const foliage = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.24, 12, 10)), bushMat);
    foliage.position.set(0.35, 2.68, 0);
    g.add(pot, foliage);
    registerDecor('bookshelf', g, new THREE.Vector3(-2.65, 0, -3.72));
  }

  // (3) floral-arch (right front entrance)
  {
    const g = new THREE.Group();
    const archTube = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.22, 0.055, 10, 28, Math.PI)),
      brassMat,
    );
    archTube.position.y = 1.65;
    g.add(archTube);
    for (const side of [-1, 1]) {
      addAoShadow(g, side * 1.22, 0.004, 0, 0.78, 0.78, 0.36);
      const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.05, 0.06, 1.65, 10)), brassMat);
      leg.position.set(side * 1.22, 0.825, 0);
      leg.castShadow = true;
      const basePot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.26, 0.2, 0.34, 16)), porcelainMat);
      basePot.position.set(side * 1.22, 0.17, 0);
      g.add(leg, basePot);
    }
    const fPalette = ['#FDA4AF', '#FFF1F2', '#FDE68A', '#C4B5FD'];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      const ang = t * Math.PI;
      const fx = Math.cos(ang) * 1.24;
      const fy = 1.65 + Math.sin(ang) * 1.24;
      const leaf = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.14, 10, 8)), bushMat);
      leaf.position.set(fx + (i % 2 === 0 ? 0.06 : -0.06), fy, (i % 3 - 1) * 0.08);
      const flower = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.1 + (i % 3) * 0.02, 10, 8)),
        trackMat(makeMat(fPalette[i % fPalette.length], 0.7)),
      );
      flower.position.set(fx, fy + 0.04, 0.09 + (i % 2) * 0.05);
      g.add(leaf, flower);
    }
    g.rotation.y = -Math.PI * 0.36;
    registerDecor('floral-arch', g, new THREE.Vector3(4.35, 0, 2.05));
  }

  // (4) neon-sign (back wall right of awning)
  {
    const g = new THREE.Group();
    const frame = new THREE.Mesh(trackGeo(new RoundedBoxGeometry(2.18, 1.12, 0.12, 3, 0.03)), trackMat(makeMat('#241422', 0.45)));
    const face = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(2.05, 0.98)), neonMat);
    face.position.z = 0.064;
    g.add(frame, face);
    registerDecor('neon-sign', g, new THREE.Vector3(4.15, 2.55, -3.9));
  }

  // (5) fairy-lights (catenary golden bulb strings along both walls)
  {
    const g = new THREE.Group();
    const wireMat = trackMat(makeMat('#475569', 0.5));
    const curves = [
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-5.05, 3.6, -3.88),
        new THREE.Vector3(-2.6, 3.2, -3.88),
        new THREE.Vector3(0.0, 3.6, -3.88),
        new THREE.Vector3(2.6, 3.2, -3.88),
        new THREE.Vector3(5.15, 3.65, -3.88),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-5.08, 3.6, 3.6),
        new THREE.Vector3(-5.08, 3.25, 1.8),
        new THREE.Vector3(-5.08, 3.6, 0.0),
        new THREE.Vector3(-5.08, 3.25, -1.9),
        new THREE.Vector3(-5.08, 3.6, -3.88),
      ]),
    ];
    for (const c of curves) {
      const wire = new THREE.Mesh(trackGeo(new THREE.TubeGeometry(c, 32, 0.012, 6, false)), wireMat);
      g.add(wire);
      for (let i = 1; i < 14; i++) {
        const pt = c.getPoint(i / 14);
        const bulb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.065, 10, 8)), fairyBulbMat);
        bulb.position.set(pt.x, pt.y - 0.06, pt.z);
        g.add(bulb);
      }
    }
    registerDecor('fairy-lights', g, new THREE.Vector3(0, 0, 0));
  }

  // (6) mini-fountain (right mid edge)
  const fountainRings: THREE.Mesh[] = [];
  {
    const g = new THREE.Group();
    addAoShadow(g, 0, 0.004, 0, 1.65, 1.65, 0.42);
    const stoneMat = trackMat(makeMat('#E7E5E4', 0.62));
    const waterMat = trackMat(makeMat('#38BDF8', 0.14, 0.1));
    const basin = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.68, 0.56, 0.34, 22)), stoneMat);
    basin.position.y = 0.17;
    basin.castShadow = true;
    const waterPool = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.58, 0.58, 0.06, 22)), waterMat);
    waterPool.position.y = 0.32;
    const pillar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.22, 0.68, 16)), stoneMat);
    pillar.position.y = 0.56;
    const upperBowl = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.36, 0.14, 0.18, 18)), trackMat(makeMat('#6EE7B7', 0.28)));
    upperBowl.position.y = 0.94;
    const spout = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.09, 12, 10)), waterMat);
    spout.position.y = 1.1;
    g.add(basin, waterPool, pillar, upperBowl, spout);

    for (let r = 0; r < 2; r++) {
      const ring = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.22 + r * 0.18, 0.015, 6, 22)),
        trackMat(new THREE.MeshBasicMaterial({ color: '#E0F2FE', transparent: true, opacity: 0.72 })),
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.365;
      g.add(ring);
      fountainRings.push(ring);
    }
    registerDecor('mini-fountain', g, new THREE.Vector3(4.15, 0, -0.35));
  }

  // (7) pastry-cart (rolling tiered cake trolley)
  {
    const g = new THREE.Group();
    addAoShadow(g, 0, 0.004, 0, 1.48, 1.08, 0.4);
    // 4 spoked wheels
    for (const [wx, wz] of [[-0.44, -0.28], [0.44, -0.28], [-0.44, 0.28], [0.44, 0.28]] as const) {
      const wheel = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.14, 0.025, 10, 18)), brassMat);
      wheel.position.set(wx, 0.15, wz);
      g.add(wheel);
      const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.022, 0.022, 0.85, 10)), brassMat);
      leg.position.set(wx, 0.56, wz);
      g.add(leg);
    }
    const lowerShelf = new THREE.Mesh(trackGeo(new RoundedBoxGeometry(1.08, 0.055, 0.7, 3, 0.02)), marbleMat);
    lowerShelf.position.y = 0.42;
    const upperShelf = new THREE.Mesh(trackGeo(new RoundedBoxGeometry(1.08, 0.055, 0.7, 3, 0.02)), marbleMat);
    upperShelf.position.y = 0.94;
    upperShelf.castShadow = true;
    const handle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.02, 0.02, 0.62, 10)), darkWalnutMat);
    handle.rotation.x = Math.PI / 2;
    handle.position.set(0.56, 1.04, 0);
    g.add(lowerShelf, upperShelf, handle);

    addPastryPlate(g, -0.24, 0.968, 0, 'pandan', trackGeo, trackMat, porcelainMat);
    addPastryPlate(g, 0.24, 0.968, 0, 'strawberry', trackGeo, trackMat, porcelainMat);
    addPastryPlate(g, 0, 0.448, 0, 'macaron', trackGeo, trackMat, porcelainMat);
    g.rotation.y = -0.35;
    registerDecor('pastry-cart', g, new THREE.Vector3(4.05, 0, -2.2));
  }

  // (8) chandelier (overhead sparkling brass & crystal centerpiece)
  let chandelierGroupRef: THREE.Group | null = null;
  {
    const g = new THREE.Group();
    const chain = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.02, 0.02, 0.9, 8)), brassMat);
    chain.position.y = 0.65;
    const hub = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.16, 14, 12)), brassMat);
    const hoop = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.68, 0.026, 8, 28)), brassMat);
    hoop.rotation.x = Math.PI / 2;
    g.add(chain, hub, hoop);

    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const cx = Math.cos(ang) * 0.68;
      const cz = Math.sin(ang) * 0.68;
      const spoke = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.014, 0.014, 0.68, 6)), brassMat);
      spoke.rotation.z = Math.PI / 2;
      spoke.rotation.y = -ang;
      spoke.position.set(cx * 0.5, 0, cz * 0.5);
      const candle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.032, 0.032, 0.16, 8)), creamWoodMat);
      candle.position.set(cx, 0.1, cz);
      const flame = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.045, 8, 8)), crystalMat);
      flame.position.set(cx, 0.22, cz);
      const drop = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.075)), crystalMat);
      drop.position.set(cx, -0.14, cz);
      g.add(spoke, candle, flame, drop);
    }
    const centerDrop = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.13)), crystalMat);
    centerDrop.position.y = -0.26;
    g.add(centerDrop);
    chandelierGroupRef = g;
    registerDecor('chandelier', g, new THREE.Vector3(0.7, 3.65, 0.7));
  }

  // --- LIVE THEME / AMBIANCE / CUSTOMER STATE ---
  let customerMood: CustomerSpec['mood'] = 'waiting';
  let customerReactionTimer = 0;

  const applyTheme = (theme: CafeThemeSpec) => {
    const t = atlas.getThemeTextures(theme);
    wallMat.map = t.wallpaper;
    wallMat.needsUpdate = true;
    floorMat.map = t.floor;
    floorMat.needsUpdate = true;
    counterTileMat.map = t.counterTile;
    counterTileMat.needsUpdate = true;
    awningMat.map = t.awning;
    awningMat.needsUpdate = true;
    ginghamMat.map = t.gingham;
    ginghamMat.needsUpdate = true;
    trimMat.color.set(theme.trimColor);
  };

  const applyAmbiance = (ambiance: CafeAmbiance) => {
    windowBackdropMat.map = atlas.windowBackdrops[ambiance];
    windowBackdropMat.needsUpdate = true;

    if (ambiance === 'morning') {
      pendantBulbMat.emissiveIntensity = 1.25;
      fairyBulbMat.emissiveIntensity = 1.45;
      neonMat.emissiveIntensity = 1.4;
      crystalMat.emissiveIntensity = 1.35;
      sunbeamMat.color.set('#FFE6A8');
      targetSunbeamOpacity = 0.1;
      sunbeamGroup.visible = true;
      for (const l of pendantLights) l.intensity = 0.45;
    } else if (ambiance === 'teatime') {
      pendantBulbMat.emissiveIntensity = 1.55;
      fairyBulbMat.emissiveIntensity = 1.75;
      neonMat.emissiveIntensity = 1.65;
      crystalMat.emissiveIntensity = 1.55;
      sunbeamMat.color.set('#FFC166');
      targetSunbeamOpacity = 0.14;
      sunbeamGroup.visible = true;
      for (const l of pendantLights) l.intensity = 1.0;
    } else {
      pendantBulbMat.emissiveIntensity = 1.95;
      fairyBulbMat.emissiveIntensity = 2.15;
      neonMat.emissiveIntensity = 1.9;
      crystalMat.emissiveIntensity = 2.0;
      targetSunbeamOpacity = 0;
      sunbeamMat.opacity = 0;
      sunbeamGroup.visible = false;
      for (const l of pendantLights) l.intensity = 1.55;
    }
  };

  const setPlacedDecor = (decorIds: DecorId[]) => {
    const active = new Set(decorIds);
    for (const entry of decorMap.values()) {
      entry.targetVisible = active.has(entry.id);
    }
  };

  const triggerDecorBounce = (decorId: DecorId) => {
    const entry = decorMap.get(decorId);
    if (entry) {
      entry.targetVisible = true;
      entry.scale = 0.25;
      entry.bounce = 1.0;
    }
  };

  const getDecorWorldPosition = (decorId: DecorId, out: THREE.Vector3): THREE.Vector3 => {
    const entry = decorMap.get(decorId);
    if (!entry) return out.set(0, 1.5, 0);
    if (decorId === 'fairy-lights') return out.set(0, 3.3, -3.5);
    out.copy(entry.group.position);
    out.y += decorId === 'chandelier' ? -0.1 : 1.1;
    return out;
  };

  const setCustomer = (customer: CustomerSpec | null) => {
    if (!customer) {
      customerRoot.visible = false;
      return;
    }
    customerRoot.visible = true;
    custShirtMat.color.set(customer.shirtColor);
    custHairMat.color.set(customer.hairColor);
    custSkinMat.color.set(customer.skinTone);
    customerMood = customer.mood;
  };

  const triggerCustomerJoy = () => {
    customerMood = 'happy';
    customerReactionTimer = 1.8;
  };

  const triggerCustomerEncourage = () => {
    customerMood = 'encouraging';
    customerReactionTimer = 1.2;
  };

  applyTheme(initialTheme);
  applyAmbiance('morning');

  const update = (time: number, dt: number) => {
    // Animate customer idle / happy / encouraging motion
    if (customerReactionTimer > 0) {
      customerReactionTimer = Math.max(0, customerReactionTimer - dt);
      if (customerReactionTimer === 0) customerMood = 'waiting';
    }
    if (customerMood === 'happy') {
      const hop = Math.abs(Math.sin(time * 11)) * 0.22;
      custBody.position.y = hop;
      custLeftArm.rotation.z = -2.4 + Math.sin(time * 16) * 0.25;
      custRightArm.rotation.z = 2.4 - Math.sin(time * 16) * 0.25;
      custHead.rotation.z = Math.sin(time * 9) * 0.08;
    } else if (customerMood === 'encouraging') {
      custBody.position.y = THREE.MathUtils.lerp(custBody.position.y, 0, Math.min(1, dt * 8));
      custHead.rotation.x = Math.sin(time * 7) * 0.14;
      custLeftArm.rotation.z = THREE.MathUtils.lerp(custLeftArm.rotation.z, -0.3, Math.min(1, dt * 8));
      custRightArm.rotation.z = THREE.MathUtils.lerp(custRightArm.rotation.z, 0.3, Math.min(1, dt * 8));
    } else {
      custBody.position.y = Math.sin(time * 2.2) * 0.03;
      custHead.rotation.x = Math.sin(time * 1.3) * 0.04;
      custHead.rotation.z = Math.cos(time * 1.1) * 0.03;
      custLeftArm.rotation.z = THREE.MathUtils.lerp(custLeftArm.rotation.z, -0.14, Math.min(1, dt * 6));
      custRightArm.rotation.z = THREE.MathUtils.lerp(custRightArm.rotation.z, 0.14, Math.min(1, dt * 6));
    }

    // Spring pop-in animation for decor items
    for (const entry of decorMap.values()) {
      const target = entry.targetVisible ? 1 : 0;
      const speed = entry.targetVisible ? 8.5 : 10;
      entry.scale = THREE.MathUtils.lerp(entry.scale, target, Math.min(1, dt * speed));
      if (entry.bounce > 0) {
        entry.bounce = Math.max(0, entry.bounce - dt * 1.8);
      }
      const overshoot = entry.bounce > 0 ? Math.sin(entry.bounce * Math.PI * 3) * 0.12 * entry.bounce : 0;
      const s = Math.max(0.001, entry.scale + overshoot);
      entry.group.scale.setScalar(s);
      entry.group.visible = entry.scale > 0.02 || entry.targetVisible;
    }

    // Gentle breathing shimmer on window sunbeam shafts
    if (sunbeamGroup.visible && targetSunbeamOpacity > 0) {
      const shimmer = 0.92 + 0.08 * Math.sin(time * 0.7);
      sunbeamMat.opacity = THREE.MathUtils.lerp(
        sunbeamMat.opacity,
        targetSunbeamOpacity * shimmer,
        Math.min(1, dt * 4.5 + (dt === 0 ? 1 : 0)),
      );
    }

    // Gentle sparkle sway on chandelier & fountain ripple
    if (chandelierGroupRef && chandelierGroupRef.visible) {
      chandelierGroupRef.rotation.y = Math.sin(time * 0.65) * 0.08;
    }
    fountainRings.forEach((ring, i) => {
      const phase = ((time * 0.8 + i * 0.5) % 1);
      ring.scale.setScalar(0.6 + phase * 1.35);
      (ring.material as THREE.MeshBasicMaterial).opacity = (1 - phase) * 0.72;
    });
  };

  return {
    root,
    catMount,
    catWorldAnchor,
    counterSparkleAnchor,
    steamOrigin,
    applyTheme,
    applyAmbiance,
    setPlacedDecor,
    triggerDecorBounce,
    getDecorWorldPosition,
    setCustomer,
    triggerCustomerJoy,
    triggerCustomerEncourage,
    update,
    dispose,
  };
}
