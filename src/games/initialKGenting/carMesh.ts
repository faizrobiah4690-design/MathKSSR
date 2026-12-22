import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { CarSpec, PaintPreset } from './types';
import type { TextureLibrary } from './textures';

export interface CarWheelRig {
  pivot: THREE.Group;
  spin: THREE.Group;
  isFront: boolean;
}

export interface CarVisualRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  wheels: CarWheelRig[];
  tailLightMat: THREE.MeshStandardMaterial;
  headLightMat: THREE.MeshStandardMaterial;
  headlightCones: THREE.Mesh[];
  headlightPoint: THREE.PointLight | null;
  underglowMat: THREE.MeshBasicMaterial | null;
  flameCones: THREE.Mesh[];
  flameMat: THREE.MeshBasicMaterial;
  plateMat: THREE.MeshBasicMaterial;
  sirenRedMat?: THREE.MeshBasicMaterial;
  sirenBlueMat?: THREE.MeshBasicMaterial;
  sirenLight?: THREE.PointLight;
  isPolice?: boolean;
  flamePhase: number;
  sirenPhase: number;
}

export interface CarVisualUpdate {
  wheelSteerAngle: number;
  wheelSpinAngle: number;
  brake: number;
  isBoosting: boolean;
  nightFactor: number;
  bodyRoll?: number;
  bodyPitch?: number;
  dt: number;
}

interface BodyProfile {
  bodyShape: THREE.Shape;
  cabinShape: THREE.Shape;
  frontNoseY: number;
  rearTailY: number;
  beltY: number;
  roofY: number;
  windshieldTopX: number;
  windshieldBotX: number;
  windshieldBotY: number;
  windshieldTopY: number;
  rearGlassTopX: number;
  rearGlassBotX: number;
  rearGlassBotY: number;
  rearGlassTopY: number;
  mirrorX: number;
  mirrorY: number;
  cabinWFactor: number;
  spoilerX: number;
  spoilerY: number;
}

/**
 * Helper to create a smooth beveled ExtrudeGeometry aligned to car coords:
 * Shape +X -> car -Z (front), Shape +Y -> car +Y (up), extrusion width -> car X.
 */
function mergeCarGeos(geos: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const nonIndexed = geos.map((g) => (g.index ? g.toNonIndexed() : g));
  for (const g of geos) {
    if (g.index) g.dispose();
  }
  const merged = mergeGeometries(nonIndexed, false);
  for (const g of nonIndexed) g.dispose();
  if (!merged) {
    throw new Error('Failed to merge wheel sub-geometries');
  }
  return merged;
}

function extrudeSideProfile(
  shape: THREE.Shape,
  totalWidth: number,
  bevelThickness = 0.08,
  bevelSize = 0.06,
  bevelSegments = 2
): THREE.ExtrudeGeometry {
  const innerDepth = Math.max(0.2, totalWidth - bevelThickness * 2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: innerDepth,
    bevelEnabled: true,
    bevelThickness,
    bevelSize,
    bevelSegments,
    curveSegments: 8,
  });
  geo.translate(0, 0, -innerDepth / 2);
  geo.rotateY(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

function buildBodyProfile(
  style: CarSpec['bodyStyle'],
  L: number,
  H: number,
  wheelRadius: number
): BodyProfile {
  const hf = L / 2;
  const sillY = wheelRadius - 0.09;

  if (style === 'hyper-gt') {
    const beltY = sillY + H * 0.44;
    const roofY = H + 0.02;
    const body = new THREE.Shape();
    body.moveTo(-hf + 0.12, sillY + 0.04);
    body.lineTo(hf - 0.18, sillY);
    body.quadraticCurveTo(hf + 0.04, sillY + 0.06, hf + 0.02, sillY + 0.24);
    body.quadraticCurveTo(hf - 0.08, beltY - 0.08, hf * 0.56, beltY - 0.02);
    body.lineTo(-hf * 0.34, beltY + 0.07);
    body.quadraticCurveTo(-hf * 0.88, beltY + 0.06, -hf + 0.02, beltY - 0.02);
    body.lineTo(-hf + 0.0, sillY + 0.24);
    body.quadraticCurveTo(-hf + 0.02, sillY + 0.05, -hf + 0.12, sillY + 0.04);

    const cabin = new THREE.Shape();
    cabin.moveTo(-hf * 0.62, beltY + 0.01);
    cabin.lineTo(hf * 0.44, beltY - 0.04);
    cabin.quadraticCurveTo(hf * 0.26, roofY - 0.02, hf * 0.02, roofY);
    cabin.lineTo(-hf * 0.18, roofY - 0.02);
    cabin.quadraticCurveTo(-hf * 0.46, beltY + 0.19, -hf * 0.62, beltY + 0.01);

    return {
      bodyShape: body,
      cabinShape: cabin,
      frontNoseY: sillY + 0.3,
      rearTailY: beltY - 0.08,
      beltY,
      roofY,
      windshieldTopX: hf * 0.08,
      windshieldBotX: hf * 0.42,
      windshieldBotY: beltY + 0.01,
      windshieldTopY: roofY - 0.02,
      rearGlassTopX: -hf * 0.16,
      rearGlassBotX: -hf * 0.58,
      rearGlassBotY: beltY + 0.04,
      rearGlassTopY: roofY - 0.03,
      mirrorX: hf * 0.34,
      mirrorY: beltY + 0.04,
      cabinWFactor: 0.78,
      spoilerX: -hf + 0.18,
      spoilerY: beltY + 0.42,
    };
  }

  if (style === 'retro-sedan') {
    const beltY = sillY + H * 0.42;
    const roofY = H + 0.05;
    const body = new THREE.Shape();
    body.moveTo(-hf + 0.1, sillY + 0.02);
    body.lineTo(hf - 0.12, sillY);
    body.quadraticCurveTo(hf + 0.02, sillY + 0.06, hf + 0.01, sillY + 0.32);
    body.quadraticCurveTo(hf - 0.05, beltY - 0.03, hf * 0.55, beltY - 0.01);
    body.lineTo(-hf * 0.48, beltY + 0.02);
    body.lineTo(-hf + 0.08, beltY + 0.03);
    body.quadraticCurveTo(-hf - 0.02, beltY - 0.02, -hf, sillY + 0.28);
    body.quadraticCurveTo(-hf + 0.02, sillY + 0.04, -hf + 0.1, sillY + 0.02);

    const cabin = new THREE.Shape();
    cabin.moveTo(-hf * 0.58, beltY);
    cabin.lineTo(hf * 0.42, beltY - 0.01);
    cabin.lineTo(hf * 0.18, roofY - 0.01);
    cabin.quadraticCurveTo(-hf * 0.06, roofY + 0.02, -hf * 0.3, roofY - 0.02);
    cabin.lineTo(-hf * 0.58, beltY);

    return {
      bodyShape: body,
      cabinShape: cabin,
      frontNoseY: sillY + 0.36,
      rearTailY: beltY - 0.09,
      beltY,
      roofY,
      windshieldTopX: hf * 0.19,
      windshieldBotX: hf * 0.42,
      windshieldBotY: beltY + 0.02,
      windshieldTopY: roofY - 0.02,
      rearGlassTopX: -hf * 0.29,
      rearGlassBotX: -hf * 0.56,
      rearGlassBotY: beltY + 0.02,
      rearGlassTopY: roofY - 0.03,
      mirrorX: hf * 0.35,
      mirrorY: beltY + 0.06,
      cabinWFactor: 0.82,
      spoilerX: -hf + 0.14,
      spoilerY: beltY + 0.09,
    };
  }

  if (style === 'wide-hatch') {
    const beltY = sillY + H * 0.45;
    const roofY = H + 0.05;
    const body = new THREE.Shape();
    body.moveTo(-hf + 0.1, sillY + 0.02);
    body.lineTo(hf - 0.12, sillY);
    body.quadraticCurveTo(hf + 0.03, sillY + 0.06, hf + 0.01, sillY + 0.32);
    body.quadraticCurveTo(hf - 0.08, beltY - 0.04, hf * 0.52, beltY - 0.01);
    body.lineTo(-hf * 0.72, beltY + 0.04);
    body.quadraticCurveTo(-hf, beltY + 0.03, -hf + 0.01, sillY + 0.26);
    body.quadraticCurveTo(-hf + 0.02, sillY + 0.04, -hf + 0.1, sillY + 0.02);

    const cabin = new THREE.Shape();
    cabin.moveTo(-hf * 0.82, beltY + 0.02);
    cabin.lineTo(hf * 0.46, beltY - 0.01);
    cabin.lineTo(hf * 0.18, roofY - 0.01);
    cabin.quadraticCurveTo(-hf * 0.2, roofY + 0.03, -hf * 0.56, roofY - 0.02);
    cabin.lineTo(-hf * 0.82, beltY + 0.02);

    return {
      bodyShape: body,
      cabinShape: cabin,
      frontNoseY: sillY + 0.36,
      rearTailY: beltY - 0.07,
      beltY,
      roofY,
      windshieldTopX: hf * 0.18,
      windshieldBotX: hf * 0.46,
      windshieldBotY: beltY + 0.02,
      windshieldTopY: roofY - 0.02,
      rearGlassTopX: -hf * 0.55,
      rearGlassBotX: -hf * 0.8,
      rearGlassBotY: beltY + 0.05,
      rearGlassTopY: roofY - 0.02,
      mirrorX: hf * 0.36,
      mirrorY: beltY + 0.07,
      cabinWFactor: 0.82,
      spoilerX: -hf * 0.62,
      spoilerY: roofY + 0.05,
    };
  }

  // Default: sporty compact hatchback (kira-v-gt / Myvi-inspired)
  const beltY = sillY + H * 0.44;
  const roofY = H + 0.05;
  const body = new THREE.Shape();
  body.moveTo(-hf + 0.1, sillY + 0.02);
  body.lineTo(hf - 0.12, sillY);
  body.quadraticCurveTo(hf + 0.03, sillY + 0.06, hf + 0.01, sillY + 0.35);
  body.quadraticCurveTo(hf - 0.09, beltY - 0.04, hf * 0.52, beltY);
  body.lineTo(-hf * 0.78, beltY + 0.04);
  body.quadraticCurveTo(-hf + 0.01, beltY + 0.02, -hf + 0.01, sillY + 0.25);
  body.quadraticCurveTo(-hf + 0.02, sillY + 0.04, -hf + 0.1, sillY + 0.02);

  const cabin = new THREE.Shape();
  cabin.moveTo(-hf * 0.88, beltY + 0.02);
  cabin.lineTo(hf * 0.48, beltY - 0.01);
  cabin.lineTo(hf * 0.2, roofY - 0.02);
  cabin.quadraticCurveTo(-hf * 0.22, roofY + 0.03, -hf * 0.68, roofY - 0.02);
  cabin.lineTo(-hf * 0.88, beltY + 0.02);

  return {
    bodyShape: body,
    cabinShape: cabin,
    frontNoseY: sillY + 0.38,
    rearTailY: beltY - 0.07,
    beltY,
    roofY,
    windshieldTopX: hf * 0.2,
    windshieldBotX: hf * 0.48,
    windshieldBotY: beltY + 0.02,
    windshieldTopY: roofY - 0.02,
    rearGlassTopX: -hf * 0.67,
    rearGlassBotX: -hf * 0.86,
    rearGlassBotY: beltY + 0.05,
    rearGlassTopY: roofY - 0.02,
    mirrorX: hf * 0.38,
    mirrorY: beltY + 0.08,
    cabinWFactor: 0.84,
    spoilerX: -hf * 0.73,
    spoilerY: roofY + 0.02,
  };
}

/**
 * Adds a glossy sloped glass pane spanning between shape X/Y points (mapped to car Z/Y).
 */
function addSlopedGlassPane(
  parent: THREE.Group,
  topShapeX: number,
  topY: number,
  botShapeX: number,
  botY: number,
  width: number,
  mat: THREE.Material,
  zOffset = 0
): void {
  const topZ = -topShapeX;
  const botZ = -botShapeX;
  const dz = topZ - botZ;
  const dy = topY - botY;
  const len = Math.hypot(dz, dy);
  const pane = new THREE.Mesh(new RoundedBoxGeometry(width, len, 0.032, 2, 0.01), mat);
  pane.position.set(0, (topY + botY) * 0.5, (topZ + botZ) * 0.5 + zOffset);
  // Right-hand rule around +X maps local +Y -> (0, cos(a), sin(a)), so atan2(topZ - botZ, topY - botY) aligns flush!
  pane.rotation.x = Math.atan2(dz, dy);
  parent.add(pane);
}

/**
 * Sporty low-profile tire with 5-spoke Y-alloy rim, machined lip, metallic brake disc & vivid red caliper.
 */
function createWheel(
  radius: number,
  width: number,
  isFront: boolean,
  isLeftSide: boolean
): CarWheelRig {
  const pivot = new THREE.Group();
  const spin = new THREE.Group();
  pivot.add(spin);

  const sideSign = isLeftSide ? -1 : 1;

  // Low-profile rubber tire + rounded shoulder rings merged into 1 draw call
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x161920,
    roughness: 0.86,
    metalness: 0.05,
  });
  const tireParts: THREE.BufferGeometry[] = [];
  const mainTire = new THREE.CylinderGeometry(radius, radius, width, 16);
  mainTire.rotateZ(Math.PI / 2);
  tireParts.push(mainTire);
  for (const s of [-1, 1]) {
    const sh = new THREE.TorusGeometry(radius * 0.86, radius * 0.14, 5, 16);
    sh.rotateY(Math.PI / 2);
    sh.translate(s * (width * 0.36), 0, 0);
    tireParts.push(sh);
  }
  spin.add(new THREE.Mesh(mergeCarGeos(tireParts), tireMat));

  // Dark recessed inner rim barrel
  const rimOuterR = radius * 0.69;
  const barrelGeo = new THREE.CylinderGeometry(rimOuterR, rimOuterR, width * 0.86, 14);
  barrelGeo.rotateZ(Math.PI / 2);
  const barrelMat = new THREE.MeshStandardMaterial({
    color: 0x1f2633,
    metalness: 0.72,
    roughness: 0.35,
  });
  spin.add(new THREE.Mesh(barrelGeo, barrelMat));

  // Metallic brake rotor disc (visible behind Y-spokes!)
  const rotorGeo = new THREE.CylinderGeometry(radius * 0.52, radius * 0.52, 0.032, 14);
  rotorGeo.rotateZ(Math.PI / 2);
  const rotorMat = new THREE.MeshStandardMaterial({
    color: 0x9aa4b4,
    metalness: 0.88,
    roughness: 0.28,
  });
  const rotor = new THREE.Mesh(rotorGeo, rotorMat);
  rotor.position.x = sideSign * (width * 0.16);
  spin.add(rotor);

  // Merged 5-spoke Y-alloy rim (lip + center hub + 5 Y-fork spokes = 1 single draw call per wheel!)
  const alloyMat = new THREE.MeshStandardMaterial({
    color: 0xdde4ee,
    metalness: 0.92,
    roughness: 0.16,
  });
  const alloyParts: THREE.BufferGeometry[] = [];
  const lip = new THREE.TorusGeometry(rimOuterR, 0.022, 5, 16);
  lip.rotateY(Math.PI / 2);
  lip.translate(sideSign * (width * 0.44), 0, 0);
  alloyParts.push(lip);

  const hub = new THREE.CylinderGeometry(radius * 0.18, radius * 0.2, 0.07, 10);
  hub.rotateZ(Math.PI / 2);
  hub.translate(sideSign * (width * 0.42), 0, 0);
  alloyParts.push(hub);

  const rotMat = new THREE.Matrix4();
  for (let i = 0; i < 5; i++) {
    const baseAngle = (i / 5) * Math.PI * 2;
    rotMat.makeRotationX(baseAngle);

    const stem = new THREE.BoxGeometry(0.036, radius * 0.24, 0.036);
    stem.translate(sideSign * (width * 0.4), radius * 0.26, 0);
    stem.applyMatrix4(rotMat);
    alloyParts.push(stem);

    for (const fork of [-1, 1]) {
      const arm = new THREE.BoxGeometry(0.034, radius * 0.34, 0.026);
      const forkAng = fork * 0.34;
      arm.rotateX(forkAng);
      arm.translate(
        sideSign * (width * 0.42),
        radius * 0.51,
        Math.sin(forkAng) * radius * 0.14
      );
      arm.applyMatrix4(rotMat);
      alloyParts.push(arm);
    }
  }
  spin.add(new THREE.Mesh(mergeCarGeos(alloyParts), alloyMat));

  const hubCapGeo = new THREE.CylinderGeometry(radius * 0.09, radius * 0.09, 0.085, 8);
  hubCapGeo.rotateZ(Math.PI / 2);
  const hubCapMat = new THREE.MeshStandardMaterial({
    color: 0xe11d48,
    metalness: 0.5,
    roughness: 0.25,
  });
  const hubCap = new THREE.Mesh(hubCapGeo, hubCapMat);
  hubCap.position.x = sideSign * (width * 0.43);
  spin.add(hubCap);

  // Vivid red performance brake caliper (non-spinning, anchored on pivot!)
  const calGeo = new RoundedBoxGeometry(0.075, radius * 0.42, radius * 0.24, 1, 0.02);
  const calMat = new THREE.MeshPhysicalMaterial({
    color: 0xe11d48,
    metalness: 0.35,
    roughness: 0.24,
    clearcoat: 0.9,
    clearcoatRoughness: 0.08,
    emissive: new THREE.Color(0x991b1b),
    emissiveIntensity: 0.22,
  });
  const caliper = new THREE.Mesh(calGeo, calMat);
  caliper.position.set(sideSign * (width * 0.24), radius * 0.14, isFront ? radius * 0.34 : -radius * 0.32);
  pivot.add(caliper);

  return { pivot, spin, isFront };
}

function addSharedCabinInterior(bodyGroup: THREE.Group, beltY: number, width: number): void {
  const dashMat = new THREE.MeshStandardMaterial({ color: 0x161a24, roughness: 0.72, metalness: 0.18 });
  const dash = new THREE.Mesh(new RoundedBoxGeometry(width * 0.74, 0.18, 0.32, 2, 0.04), dashMat);
  dash.position.set(0, beltY + 0.06, -0.46);
  bodyGroup.add(dash);

  // RHD Steering wheel on right (+X) side for authentic Malaysian car
  const steerGeo = new THREE.TorusGeometry(0.1, 0.02, 6, 12);
  const steerMat = new THREE.MeshStandardMaterial({ color: 0x0f1218, roughness: 0.6 });
  const steer = new THREE.Mesh(steerGeo, steerMat);
  steer.position.set(width * 0.2, beltY + 0.14, -0.32);
  steer.rotation.x = -0.35;
  bodyGroup.add(steer);

  // Twin racing bucket seats with crimson shoulder bolsters
  const seatGeo = new RoundedBoxGeometry(0.36, 0.44, 0.18, 2, 0.04);
  const seatMat = new THREE.MeshStandardMaterial({ color: 0x1c222e, roughness: 0.8 });
  const stripeGeo = new RoundedBoxGeometry(0.28, 0.07, 0.2, 2, 0.02);
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 });
  for (const sx of [-width * 0.2, width * 0.2]) {
    const seat = new THREE.Mesh(seatGeo, seatMat);
    seat.position.set(sx, beltY + 0.12, 0.16);
    seat.rotation.x = -0.18;
    bodyGroup.add(seat);
    const sStripe = new THREE.Mesh(stripeGeo, stripeMat);
    sStripe.position.set(sx, beltY + 0.28, 0.19);
    bodyGroup.add(sStripe);
  }
}

export function createCarMesh(
  spec: CarSpec,
  paint: PaintPreset,
  plateText: string,
  textures: TextureLibrary
): CarVisualRig {
  const root = new THREE.Group();
  root.name = `car-${spec.id}`;
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const L = spec.dimensions.length;
  const W = spec.dimensions.width;
  const H = spec.dimensions.height;
  const WB = spec.dimensions.wheelbase;

  const isHyper = spec.bodyStyle === 'hyper-gt';
  const isWide = spec.bodyStyle === 'wide-hatch';
  const isSedan = spec.bodyStyle === 'retro-sedan';

  const wheelRadius = isHyper ? 0.34 : 0.32;
  const wheelWidth = isHyper || isWide ? 0.28 : 0.24;

  // Rich deeply saturated automotive clearcoat physical paint materials (no milky blowout!)
  const paintMat = new THREE.MeshPhysicalMaterial({
    color: paint.primary,
    metalness: 0.52,
    roughness: 0.22,
    clearcoat: 0.92,
    clearcoatRoughness: 0.08,
    reflectivity: 0.9,
  });
  const roofMat = new THREE.MeshPhysicalMaterial({
    color: paint.roof,
    metalness: 0.44,
    roughness: 0.2,
    clearcoat: 0.9,
    clearcoatRoughness: 0.07,
  });
  const accentMat = new THREE.MeshPhysicalMaterial({
    color: paint.accent,
    metalness: 0.38,
    roughness: 0.32,
    clearcoat: 0.55,
    clearcoatRoughness: 0.12,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x131720,
    metalness: 0.34,
    roughness: 0.56,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.96,
    roughness: 0.1,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0a1526,
    metalness: 0.12,
    roughness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    transparent: true,
    opacity: 0.84,
  });
  const grilleMat = new THREE.MeshStandardMaterial({
    map: textures.honeycombGrille,
    color: 0x94a3b8,
    metalness: 0.55,
    roughness: 0.42,
  });

  // Baked soft feathered AO contact shadow decal directly beneath car (planted look!)
  const aoShadowMat = new THREE.MeshBasicMaterial({
    map: textures.contactShadow,
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const aoShadow = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.24, L * 1.18), aoShadowMat);
  aoShadow.rotation.x = -Math.PI / 2;
  aoShadow.position.set(0, 0.025, 0);
  root.add(aoShadow);

  // Build sculpted side-profile body & greenhouse
  const profile = buildBodyProfile(spec.bodyStyle, L, H, wheelRadius);

  const bodyGeo = extrudeSideProfile(profile.bodyShape, W, 0.08, 0.06, 2);
  const bodyMesh = new THREE.Mesh(bodyGeo, paintMat);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  bodyGroup.add(bodyMesh);

  // Sculpted side-profile greenhouse with tinted glass wrap & contrasting painted roof cap
  const cabinW = W * profile.cabinWFactor;
  const cabinGeo = extrudeSideProfile(profile.cabinShape, cabinW, 0.07, 0.04, 2);
  const cabinMesh = new THREE.Mesh(cabinGeo, glassMat);
  bodyGroup.add(cabinMesh);

  // Contrasting glossy roof shell cap hugging the cabin crown
  const roofLen = isHyper ? L * 0.24 : isSedan ? L * 0.31 : L * 0.44;
  const roofCenterZ = isHyper ? 0.14 : isSedan ? 0.18 : 0.44;
  const roofCap = new THREE.Mesh(
    new RoundedBoxGeometry(cabinW * 0.94, 0.075, roofLen, 3, 0.03),
    roofMat
  );
  roofCap.position.set(0, profile.roofY + 0.02, roofCenterZ);
  bodyGroup.add(roofCap);

  // Interior visible behind glass
  addSharedCabinInterior(bodyGroup, profile.beltY, cabinW);

  // Crisp glossy raked front windshield & rear window overlay panes sitting flush on cabin bevel
  addSlopedGlassPane(
    bodyGroup,
    profile.windshieldTopX,
    profile.windshieldTopY,
    profile.windshieldBotX,
    profile.windshieldBotY,
    cabinW * 0.88,
    glassMat,
    -0.018
  );
  addSlopedGlassPane(
    bodyGroup,
    profile.rearGlassTopX,
    profile.rearGlassTopY,
    profile.rearGlassBotX,
    profile.rearGlassBotY,
    cabinW * 0.86,
    glassMat,
    0.018
  );

  // Sculpted hood racing stripe hugging upper hood contour
  const stripeTex = textures.getLiveryStripe(paint.accent);
  const stripeMat = new THREE.MeshBasicMaterial({
    map: stripeTex,
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
  });
  const hoodStripe = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.54, L * 0.28), stripeMat);
  hoodStripe.rotation.x = -Math.PI / 2 + (isHyper ? 0.11 : 0.05);
  hoodStripe.position.set(0, profile.beltY + 0.055, -L * 0.3);
  bodyGroup.add(hoodStripe);

  // Contoured flared wheel-arch fenders & dark wheel-well inner liners
  const halfTrack = W / 2 - 0.02;
  const halfWB = WB / 2;
  const wheelPositions: Array<[number, number, boolean, boolean]> = [
    [-halfTrack, -halfWB, true, true],
    [halfTrack, -halfWB, true, false],
    [-halfTrack, halfWB, false, true],
    [halfTrack, halfWB, false, false],
  ];
  const archFlareGeo = new THREE.TorusGeometry(wheelRadius + 0.055, 0.065, 8, 18, Math.PI);
  archFlareGeo.rotateY(Math.PI / 2);
  const wellGeo = new THREE.CylinderGeometry(wheelRadius + 0.04, wheelRadius + 0.04, 0.32, 16);
  wellGeo.rotateZ(Math.PI / 2);

  for (const [wx, wz, , isLeft] of wheelPositions) {
    const sign = isLeft ? -1 : 1;
    const flare = new THREE.Mesh(archFlareGeo, paintMat);
    flare.position.set(sign * (W * 0.5 - 0.02), wheelRadius, wz);
    flare.scale.set(1.0, 1.0, 1.08);
    bodyGroup.add(flare);

    const well = new THREE.Mesh(wellGeo, trimMat);
    well.position.set(wx - sign * 0.09, wheelRadius, wz);
    bodyGroup.add(well);
  }

  // Aggressive side skirts + rounded front splitter + finned rear diffuser
  const skirt = new THREE.Mesh(
    new RoundedBoxGeometry(W + 0.09, 0.1, L * 0.58, 2, 0.025),
    trimMat
  );
  skirt.position.set(0, wheelRadius - 0.07, 0);
  bodyGroup.add(skirt);

  const splitter = new THREE.Mesh(
    new RoundedBoxGeometry(W + 0.08, 0.065, 0.42, 2, 0.02),
    accentMat
  );
  splitter.position.set(0, wheelRadius - 0.11, -L / 2 + 0.08);
  bodyGroup.add(splitter);

  const diffuser = new THREE.Mesh(
    new RoundedBoxGeometry(W * 0.84, 0.17, 0.24, 2, 0.03),
    trimMat
  );
  diffuser.position.set(0, wheelRadius - 0.02, L / 2 - 0.03);
  bodyGroup.add(diffuser);

  const finGeo = new THREE.BoxGeometry(0.03, 0.16, 0.16);
  for (const fx of [-0.42, -0.16, 0.16, 0.42]) {
    const fin = new THREE.Mesh(finGeo, accentMat);
    fin.position.set(fx, wheelRadius - 0.02, L / 2 + 0.06);
    bodyGroup.add(fin);
  }

  // Honeycomb front grille + lower side brake intakes
  const grilleH = isHyper ? 0.2 : 0.22;
  const grille = new THREE.Mesh(
    new RoundedBoxGeometry(W * 0.56, grilleH, 0.08, 2, 0.02),
    grilleMat
  );
  grille.position.set(0, wheelRadius + 0.06, -L / 2 - 0.065);
  bodyGroup.add(grille);

  const intakeGeo = new RoundedBoxGeometry(W * 0.18, grilleH * 0.72, 0.08, 2, 0.02);
  for (const sx of [-1, 1]) {
    const intake = new THREE.Mesh(intakeGeo, grilleMat);
    intake.position.set(sx * (W * 0.36), wheelRadius + 0.06, -L / 2 - 0.05);
    bodyGroup.add(intake);
  }

  // Aerodynamic side mirrors on angled stalks
  const mirrorCapGeo = new RoundedBoxGeometry(0.18, 0.1, 0.15, 3, 0.04);
  const mirrorStalkGeo = new THREE.BoxGeometry(0.09, 0.04, 0.05);
  for (const sx of [-1, 1]) {
    const mirror = new THREE.Mesh(mirrorCapGeo, roofMat);
    mirror.position.set(sx * (W * 0.53), profile.mirrorY, -profile.mirrorX);
    mirror.rotation.y = sx * -0.18;
    bodyGroup.add(mirror);

    const stalk = new THREE.Mesh(mirrorStalkGeo, trimMat);
    stalk.position.set(sx * (W * 0.45), profile.mirrorY - 0.02, -profile.mirrorX + 0.02);
    bodyGroup.add(stalk);
  }

  // Body-specific aero spoilers & hood scoop
  if (isWide || isHyper) {
    const hoodScoop = new THREE.Mesh(
      new RoundedBoxGeometry(W * 0.32, 0.08, 0.48, 2, 0.025),
      trimMat
    );
    hoodScoop.position.set(0, profile.beltY + 0.055, -L * 0.25);
    bodyGroup.add(hoodScoop);
  }

  if (isHyper) {
    const wingY = profile.spoilerY;
    const wingBlade = new THREE.Mesh(
      new RoundedBoxGeometry(W * 1.12, 0.055, 0.34, 2, 0.02),
      trimMat
    );
    wingBlade.position.set(0, wingY, -profile.spoilerX);
    wingBlade.rotation.x = 0.12;
    bodyGroup.add(wingBlade);
    const endplateGeo = new RoundedBoxGeometry(0.04, 0.22, 0.38, 2, 0.015);
    for (const sx of [-W * 0.56, W * 0.56]) {
      const ep = new THREE.Mesh(endplateGeo, accentMat);
      ep.position.set(sx, wingY - 0.01, -profile.spoilerX);
      bodyGroup.add(ep);
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.42, 0.16), trimMat);
      strut.position.set(sx * 0.58, wingY - 0.2, -profile.spoilerX - 0.03);
      strut.rotation.x = -0.18;
      bodyGroup.add(strut);
    }
  } else if (isWide) {
    const wing = new THREE.Mesh(
      new RoundedBoxGeometry(W * 0.86, 0.07, 0.28, 2, 0.025),
      accentMat
    );
    wing.position.set(0, profile.spoilerY, -profile.spoilerX);
    wing.rotation.x = 0.15;
    bodyGroup.add(wing);
  } else if (isSedan) {
    const duck = new THREE.Mesh(
      new RoundedBoxGeometry(W * 0.86, 0.1, 0.2, 2, 0.03),
      accentMat
    );
    duck.position.set(0, profile.spoilerY, -profile.spoilerX);
    duck.rotation.x = 0.32;
    bodyGroup.add(duck);
  } else {
    const lip = new THREE.Mesh(
      new RoundedBoxGeometry(W * 0.78, 0.06, 0.2, 2, 0.025),
      roofMat
    );
    lip.position.set(0, profile.spoilerY, -profile.spoilerX);
    bodyGroup.add(lip);
  }

  // HDR LED DRL Light-Blades + Projector Headlights (crisp selective bloom!)
  const headLightMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: new THREE.Color(0xdbeafe),
    emissiveIntensity: 1.55,
    roughness: 0.08,
    toneMapped: false,
  });
  const housingMat = new THREE.MeshStandardMaterial({ color: 0x0a0d14, roughness: 0.3, metalness: 0.6 });
  const hlHousingGeo = new RoundedBoxGeometry(W * 0.28, 0.14, 0.1, 2, 0.02);
  const drlBladeGeo = new RoundedBoxGeometry(W * 0.26, 0.036, 0.06, 2, 0.012);
  const projectorGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.06, 12);
  projectorGeo.rotateX(Math.PI / 2);

  for (const sx of [-1, 1]) {
    const housing = new THREE.Mesh(hlHousingGeo, housingMat);
    housing.position.set(sx * (W * 0.32), profile.frontNoseY, -L / 2 - 0.035);
    housing.rotation.y = sx * -0.14;
    bodyGroup.add(housing);

    const drl = new THREE.Mesh(drlBladeGeo, headLightMat);
    drl.position.set(sx * (W * 0.32), profile.frontNoseY + 0.045, -L / 2 - 0.072);
    drl.rotation.y = sx * -0.14;
    bodyGroup.add(drl);

    for (const px of [-0.055, 0.055]) {
      const proj = new THREE.Mesh(projectorGeo, headLightMat);
      proj.position.set(sx * (W * 0.32) + px, profile.frontNoseY - 0.015, -L / 2 - 0.072);
      bodyGroup.add(proj);
    }
  }

  // Soft feathered road-hugging headlight beam pools
  const headlightCones: THREE.Mesh[] = [];
  const beamGeo = new THREE.PlaneGeometry(3.8, 22);
  const beamMat = new THREE.MeshBasicMaterial({
    map: textures.headlightBeam,
    color: 0xf4f9ff,
    transparent: true,
    opacity: 0.34,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  for (const sx of [-1, 1]) {
    const beam = new THREE.Mesh(beamGeo, beamMat);
    beam.rotation.x = -Math.PI / 2;
    beam.position.set(sx * (W * 0.34), 0.085, -L / 2 - 10.6);
    bodyGroup.add(beam);
    headlightCones.push(beam);
  }

  const headlightPoint = new THREE.PointLight(0xeef6ff, 0, 22, 1.5);
  headlightPoint.position.set(0, 1.1, -L / 2 - 2.4);
  bodyGroup.add(headlightPoint);

  // Full-width HDR glowing rear LED tail lightbar + outer lamp pods + high-mount brake strip
  const tailLightMat = new THREE.MeshStandardMaterial({
    color: 0xff2b2b,
    emissive: new THREE.Color(0xff1414),
    emissiveIntensity: 1.85,
    roughness: 0.14,
    toneMapped: false,
  });
  const tailHousing = new THREE.Mesh(
    new RoundedBoxGeometry(W * 0.88, 0.13, 0.08, 2, 0.02),
    housingMat
  );
  tailHousing.position.set(0, profile.rearTailY, L / 2 + 0.045);
  bodyGroup.add(tailHousing);

  const fullBar = new THREE.Mesh(
    new RoundedBoxGeometry(W * 0.84, 0.042, 0.055, 2, 0.015),
    tailLightMat
  );
  fullBar.position.set(0, profile.rearTailY + 0.01, L / 2 + 0.075);
  bodyGroup.add(fullBar);

  const tlPodGeo = new RoundedBoxGeometry(W * 0.22, 0.095, 0.06, 2, 0.02);
  for (const sx of [-1, 1]) {
    const tl = new THREE.Mesh(tlPodGeo, tailLightMat);
    tl.position.set(sx * (W * 0.31), profile.rearTailY, L / 2 + 0.075);
    bodyGroup.add(tl);
  }

  const thirdBrake = new THREE.Mesh(
    new RoundedBoxGeometry(W * 0.34, 0.045, 0.05, 2, 0.012),
    tailLightMat
  );
  thirdBrake.position.set(0, profile.roofY - 0.01, -profile.rearGlassTopX + 0.1);
  bodyGroup.add(thirdBrake);

  // Soft feathered radial neon underglow (zero hard rectangle edges; glows mainly at night/rain!)
  const underglowMat = new THREE.MeshBasicMaterial({
    map: textures.sparkSprite,
    color: paint.underglow,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const underglow = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.45, L * 1.25), underglowMat);
  underglow.rotation.x = -Math.PI / 2;
  underglow.position.set(0, 0.042, 0);
  bodyGroup.add(underglow);

  // Dynamic Malaysian license plate quad (rear & front)
  const plateTex = textures.getLicensePlate(plateText);
  const plateMat = new THREE.MeshBasicMaterial({ map: plateTex });
  const plateGeo = new THREE.PlaneGeometry(0.56, 0.14);
  const rearPlate = new THREE.Mesh(plateGeo, plateMat);
  rearPlate.position.set(0, wheelRadius + 0.24, L / 2 + 0.088);
  bodyGroup.add(rearPlate);

  const frontPlate = new THREE.Mesh(plateGeo, plateMat);
  frontPlate.position.set(0, wheelRadius + 0.06, -L / 2 - 0.112);
  frontPlate.rotation.y = Math.PI;
  bodyGroup.add(frontPlate);

  // Dual chrome exhaust tips (outer lip + dark inner bore) + HDR nitro flame cones
  const exOuterGeo = new THREE.CylinderGeometry(0.068, 0.072, 0.22, 16);
  exOuterGeo.rotateX(Math.PI / 2);
  const exInnerGeo = new THREE.CylinderGeometry(0.048, 0.048, 0.23, 14);
  exInnerGeo.rotateX(Math.PI / 2);
  const exInnerMat = new THREE.MeshBasicMaterial({ color: 0x050608 });

  const flameCones: THREE.Mesh[] = [];
  const flameMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0.5, 2.2, 3.0),
    transparent: true,
    opacity: 0.92,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
  const flameGeo = new THREE.ConeGeometry(0.11, 1.25, 12);
  flameGeo.rotateX(Math.PI / 2);

  for (const sx of [-0.36, 0.36]) {
    const tipOuter = new THREE.Mesh(exOuterGeo, chromeMat);
    tipOuter.position.set(sx, wheelRadius - 0.02, L / 2 + 0.1);
    bodyGroup.add(tipOuter);

    const tipInner = new THREE.Mesh(exInnerGeo, exInnerMat);
    tipInner.position.set(sx, wheelRadius - 0.02, L / 2 + 0.105);
    bodyGroup.add(tipInner);

    const flame = new THREE.Mesh(flameGeo, flameMat);
    flame.position.set(sx, wheelRadius - 0.02, L / 2 + 0.72);
    flame.visible = false;
    bodyGroup.add(flame);
    flameCones.push(flame);
  }

  // 4 independent 5-spoke Y-alloy wheels (front pair steers!)
  const wheels: CarWheelRig[] = [];
  for (const [wx, wz, isFront, isLeft] of wheelPositions) {
    const wRig = createWheel(wheelRadius, wheelWidth, isFront, isLeft);
    wRig.pivot.position.set(wx, wheelRadius, wz);
    root.add(wRig.pivot);
    wheels.push(wRig);
  }

  return {
    root,
    bodyGroup,
    wheels,
    tailLightMat,
    headLightMat,
    headlightCones,
    headlightPoint,
    underglowMat,
    flameCones,
    flameMat,
    plateMat,
    flamePhase: 0,
    sirenPhase: 0,
  };
}

/**
 * Malaysian Highway Police Interceptor (PDRM-inspired white/blue/gold livery + HDR pulsing roof lightbar)
 */
export function createPoliceCarMesh(textures: TextureLibrary): CarVisualRig {
  const policeSpec: CarSpec = {
    id: 'saga-knight',
    name: { bm: 'Peronda Lebuhraya', en: 'Highway Interceptor' },
    flavor: { bm: '', en: '' },
    bodyStyle: 'retro-sedan',
    defaultPaint: 'myvi-blue',
    topSpeedKmh: 230,
    accelRate: 18,
    brakeRate: 28,
    driftGrip: 0.9,
    turnRate: 2.2,
    nitroCapacity: 100,
    nitroDrainRate: 20,
    nitroChargeRate: 20,
    dimensions: { length: 4.38, width: 1.84, height: 1.38, wheelbase: 2.66 },
    unlock: { requiredMathStars: 0, requiredRuns: 0, alwaysUnlocked: true },
    stats: { speed: 85, drift: 70, nitro: 80 },
  };
  const policePaint: PaintPreset = {
    id: 'myvi-blue',
    label: { bm: 'Polis', en: 'Police' },
    primary: '#f1f5f9',
    accent: '#1d4ed8',
    roof: '#f8fafc',
    caliper: '#e11d48',
    underglow: '#3b82f6',
  };
  const rig = createCarMesh(policeSpec, policePaint, 'PDRM 999', textures);
  rig.isPolice = true;

  // Blue & gold highway patrol contoured side stripes
  const stripeBlue = new THREE.Mesh(
    new RoundedBoxGeometry(1.9, 0.13, 3.65, 2, 0.02),
    new THREE.MeshPhysicalMaterial({ color: 0x1e40af, roughness: 0.22, metalness: 0.45, clearcoat: 0.9 })
  );
  stripeBlue.position.set(0, 0.54, 0);
  rig.bodyGroup.add(stripeBlue);

  const stripeGold = new THREE.Mesh(
    new RoundedBoxGeometry(1.91, 0.05, 3.5, 2, 0.015),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.28, metalness: 0.5 })
  );
  stripeGold.position.set(0, 0.63, 0);
  rig.bodyGroup.add(stripeGold);

  // Aerodynamic roof strobe lightbar with HDR alternating red/blue LED pods
  const bar = new THREE.Mesh(
    new RoundedBoxGeometry(1.12, 0.08, 0.26, 2, 0.025),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.6 })
  );
  bar.position.set(0, 1.5, 0.12);
  rig.bodyGroup.add(bar);

  const sirenRedMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(3.0, 0.25, 0.35),
    toneMapped: false,
  });
  const sirenBlueMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0.2, 1.2, 3.2),
    toneMapped: false,
  });
  const redLed = new THREE.Mesh(new RoundedBoxGeometry(0.44, 0.1, 0.22, 2, 0.025), sirenRedMat);
  redLed.position.set(-0.28, 1.55, 0.12);
  rig.bodyGroup.add(redLed);

  const blueLed = new THREE.Mesh(new RoundedBoxGeometry(0.44, 0.1, 0.22, 2, 0.025), sirenBlueMat);
  blueLed.position.set(0.28, 1.55, 0.12);
  rig.bodyGroup.add(blueLed);

  const sirenLight = new THREE.PointLight(0xff2233, 8, 20, 1.4);
  sirenLight.position.set(0, 1.95, 0.12);
  rig.bodyGroup.add(sirenLight);

  rig.sirenRedMat = sirenRedMat;
  rig.sirenBlueMat = sirenBlueMat;
  rig.sirenLight = sirenLight;
  return rig;
}

export function updateCarPlate(rig: CarVisualRig, plateText: string, textures: TextureLibrary): void {
  rig.plateMat.map = textures.getLicensePlate(plateText);
  rig.plateMat.needsUpdate = true;
}

export function updateCarVisuals(rig: CarVisualRig, u: CarVisualUpdate): void {
  // Steering pivots (front wheels) & spinning Y-alloy rims
  for (const w of rig.wheels) {
    if (w.isFront) {
      w.pivot.rotation.y = -u.wheelSteerAngle;
    }
    w.spin.rotation.x = -u.wheelSpinAngle;
  }

  // Body roll / pitch suspension feel
  rig.bodyGroup.rotation.z = u.bodyRoll ?? 0;
  rig.bodyGroup.rotation.x = u.bodyPitch ?? 0;

  // HDR headlights & feathered beam pools scale cleanly with sunset/night/rain darkness
  const beamOpacity =
    u.nightFactor < 0.25 ? 0 : Math.min(0.46, (u.nightFactor - 0.2) * 0.56);
  rig.headLightMat.emissiveIntensity = 1.75 + u.nightFactor * 1.05;
  for (const cone of rig.headlightCones) {
    const mat = cone.material as THREE.MeshBasicMaterial;
    mat.opacity = beamOpacity;
    cone.visible = beamOpacity > 0.02;
  }
  if (rig.headlightPoint) {
    rig.headlightPoint.intensity = u.nightFactor * 12;
  }

  // Full-width HDR LED tail lightbar intensifies dramatically when braking
  rig.tailLightMat.emissiveIntensity = 1.72 + u.nightFactor * 0.65 + u.brake * 2.2;

  // Soft radial night underglow (hidden in day/sunset so grounded AO contact shadow stays crisp!)
  if (rig.underglowMat) {
    const glow =
      u.nightFactor < 0.55 ? 0 : Math.min(0.5, (u.nightFactor - 0.55) * 1.1);
    rig.underglowMat.opacity = rig.isPolice ? glow * 0.35 : glow;
    for (const child of rig.bodyGroup.children) {
      if ((child as THREE.Mesh).material === rig.underglowMat) {
        child.visible = rig.underglowMat.opacity > 0.01;
      }
    }
  }

  // Animated twin HDR nitro flame cones
  rig.flamePhase += u.dt * 38;
  for (const flame of rig.flameCones) {
    flame.visible = u.isBoosting;
    if (u.isBoosting) {
      const pulse = 0.8 + Math.sin(rig.flamePhase + (flame.position.x > 0 ? 1.7 : 0)) * 0.3;
      flame.scale.set(0.95, 0.95, pulse * 1.48);
      if (Math.sin(rig.flamePhase * 1.6) > 0) {
        rig.flameMat.color.setRGB(0.45, 2.2, 3.2);
      } else {
        rig.flameMat.color.setRGB(3.0, 2.3, 0.5);
      }
    }
  }

  // Police roof siren alternating HDR red/blue strobe
  if (rig.isPolice && rig.sirenRedMat && rig.sirenBlueMat && rig.sirenLight) {
    rig.sirenPhase += u.dt * 11;
    const redOn = Math.sin(rig.sirenPhase) > 0;
    if (redOn) {
      rig.sirenRedMat.color.setRGB(3.4, 0.22, 0.32);
      rig.sirenBlueMat.color.setRGB(0.08, 0.18, 0.4);
      rig.sirenLight.color.setHex(0xff2233);
    } else {
      rig.sirenRedMat.color.setRGB(0.35, 0.06, 0.1);
      rig.sirenBlueMat.color.setRGB(0.25, 1.35, 3.4);
      rig.sirenLight.color.setHex(0x2288ff);
    }
    rig.sirenLight.intensity = 8 + Math.abs(Math.sin(rig.sirenPhase)) * 6;
  }
}

export function disposeCarRig(rig: CarVisualRig): void {
  const geos = new Set<THREE.BufferGeometry>();
  const mats = new Set<THREE.Material>();
  rig.root.traverse((obj) => {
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
}
