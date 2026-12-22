import * as THREE from 'three';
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

function makeRoundedBox(
  w: number,
  h: number,
  d: number,
  color: THREE.ColorRepresentation,
  metalness = 0.65,
  roughness = 0.24
): THREE.Mesh {
  const geo = new THREE.BoxGeometry(w, h, d);
  const mat = new THREE.MeshStandardMaterial({ color, metalness, roughness });
  return new THREE.Mesh(geo, mat);
}

function createWheel(
  radius: number,
  width: number,
  caliperHex: string,
  isFront: boolean
): CarWheelRig {
  const pivot = new THREE.Group();
  const spin = new THREE.Group();
  pivot.add(spin);

  // Tire rubber cylinder oriented sideways (axle along X)
  const tireGeo = new THREE.CylinderGeometry(radius, radius, width, 18);
  tireGeo.rotateZ(Math.PI / 2);
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x15181e,
    roughness: 0.86,
    metalness: 0.06,
  });
  const tire = new THREE.Mesh(tireGeo, tireMat);
  spin.add(tire);

  // Sporty metallic alloy rim barrel
  const rimGeo = new THREE.CylinderGeometry(radius * 0.68, radius * 0.68, width + 0.02, 14);
  rimGeo.rotateZ(Math.PI / 2);
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xd4dbe5,
    metalness: 0.88,
    roughness: 0.22,
  });
  const rim = new THREE.Mesh(rimGeo, rimMat);
  spin.add(rim);

  // Dark inner wheel well disc for depth
  const discGeo = new THREE.CylinderGeometry(radius * 0.54, radius * 0.54, width + 0.025, 12);
  discGeo.rotateZ(Math.PI / 2);
  const discMat = new THREE.MeshStandardMaterial({
    color: 0x262c36,
    metalness: 0.5,
    roughness: 0.45,
  });
  spin.add(new THREE.Mesh(discGeo, discMat));

  // 5-spoke star hub
  const spokeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.9,
    roughness: 0.2,
  });
  const spokeGeo = new THREE.BoxGeometry(width + 0.04, radius * 1.24, 0.055);
  for (let i = 0; i < 3; i++) {
    const spoke = new THREE.Mesh(spokeGeo, spokeMat);
    spoke.rotation.x = (i / 3) * Math.PI;
    spin.add(spoke);
  }

  // Non-spinning red/painted brake caliper peeking on outer wheel side
  const calGeo = new THREE.BoxGeometry(width * 0.55, radius * 0.48, radius * 0.3);
  const calMat = new THREE.MeshStandardMaterial({
    color: caliperHex,
    metalness: 0.45,
    roughness: 0.35,
    emissive: new THREE.Color(caliperHex),
    emissiveIntensity: 0.14,
  });
  const caliper = new THREE.Mesh(calGeo, calMat);
  caliper.position.set(0, radius * 0.18, radius * 0.34);
  pivot.add(caliper);

  return { pivot, spin, isFront };
}

function addSharedCabinInterior(bodyGroup: THREE.Group, bodyY: number, cabinZ: number, width: number): void {
  // Dashboard (visible through tinted glass / look-back)
  const dash = makeRoundedBox(width * 0.78, 0.24, 0.34, 0x161a22, 0.15, 0.75);
  dash.position.set(0, bodyY + 0.36, cabinZ - 0.52);
  bodyGroup.add(dash);

  // RHD Steering wheel on right (+X) side for authentic Malaysian car!
  const steerGeo = new THREE.TorusGeometry(0.11, 0.022, 6, 12);
  const steerMat = new THREE.MeshStandardMaterial({ color: 0x0f1218, roughness: 0.6 });
  const steer = new THREE.Mesh(steerGeo, steerMat);
  steer.position.set(width * 0.2, bodyY + 0.44, cabinZ - 0.36);
  steer.rotation.x = -0.35;
  bodyGroup.add(steer);

  // Twin racing bucket seats (dark charcoal + crimson bolster)
  const seatGeo = new THREE.BoxGeometry(0.38, 0.52, 0.22);
  const seatMat = new THREE.MeshStandardMaterial({ color: 0x1e2430, roughness: 0.78 });
  const stripeGeo = new THREE.BoxGeometry(0.28, 0.08, 0.24);
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.55 });
  for (const sx of [-width * 0.21, width * 0.21]) {
    const seat = new THREE.Mesh(seatGeo, seatMat);
    seat.position.set(sx, bodyY + 0.44, cabinZ + 0.18);
    seat.rotation.x = -0.18;
    bodyGroup.add(seat);
    const sStripe = new THREE.Mesh(stripeGeo, stripeMat);
    sStripe.position.set(sx, bodyY + 0.62, cabinZ + 0.2);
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

  const paintMat = new THREE.MeshStandardMaterial({
    color: paint.primary,
    metalness: 0.72,
    roughness: 0.2,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    color: paint.roof,
    metalness: 0.62,
    roughness: 0.22,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: paint.accent,
    metalness: 0.55,
    roughness: 0.28,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x12161c,
    metalness: 0.35,
    roughness: 0.62,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x0d1b2a,
    metalness: 0.9,
    roughness: 0.08,
    transparent: true,
    opacity: 0.78,
  });

  const isHyper = spec.bodyStyle === 'hyper-gt';
  const isSedan = spec.bodyStyle === 'retro-sedan';
  const isWide = spec.bodyStyle === 'wide-hatch';

  const wheelRadius = isHyper ? 0.33 : 0.32;
  const wheelWidth = isHyper || isWide ? 0.28 : 0.24;
  const bodyH = isHyper ? H * 0.42 : H * 0.44;
  const bodyY = wheelRadius + bodyH * 0.38;

  // Main sculpted lower chassis
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(W, bodyH, L), paintMat);
  chassis.position.set(0, bodyY, 0);
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  bodyGroup.add(chassis);

  // Subtle racing stripe decal along hood/roof
  const stripeTex = textures.getLiveryStripe(paint.accent);
  const stripeMat = new THREE.MeshBasicMaterial({
    map: stripeTex,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  });
  const hoodStripe = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.56, L * 0.36), stripeMat);
  hoodStripe.rotation.x = -Math.PI / 2;
  hoodStripe.position.set(0, bodyY + bodyH / 2 + 0.008, -L * 0.28);
  bodyGroup.add(hoodStripe);

  // Aggressive side skirts + front splitter + rear diffuser
  const skirtGeo = new THREE.BoxGeometry(W + 0.08, 0.14, L * 0.66);
  const skirt = new THREE.Mesh(skirtGeo, trimMat);
  skirt.position.set(0, wheelRadius + 0.03, 0);
  bodyGroup.add(skirt);

  const splitter = new THREE.Mesh(new THREE.BoxGeometry(W + 0.1, 0.09, 0.38), accentMat);
  splitter.position.set(0, wheelRadius - 0.02, -L / 2 + 0.08);
  bodyGroup.add(splitter);

  const diffuser = new THREE.Mesh(new THREE.BoxGeometry(W * 0.86, 0.18, 0.22), trimMat);
  diffuser.position.set(0, wheelRadius + 0.05, L / 2 - 0.05);
  bodyGroup.add(diffuser);

  // Front grille & fog intake
  const grille = new THREE.Mesh(new THREE.BoxGeometry(W * 0.66, bodyH * 0.36, 0.08), trimMat);
  grille.position.set(0, bodyY - bodyH * 0.12, -L / 2 - 0.02);
  bodyGroup.add(grille);

  // Cabin silhouette per bodyStyle
  const cabinW = isHyper ? W * 0.8 : W * 0.84;
  const cabinH = isHyper ? H * 0.32 : H * 0.4;
  const cabinL = isHyper ? L * 0.42 : isSedan ? L * 0.48 : L * 0.54;
  const cabinZ = isHyper ? 0.08 : isSedan ? 0.12 : 0.36;

  // Interior visible behind glass
  addSharedCabinInterior(bodyGroup, bodyY, cabinZ, cabinW);

  const glassBlock = new THREE.Mesh(new THREE.BoxGeometry(cabinW, cabinH, cabinL), glassMat);
  glassBlock.position.set(0, bodyY + bodyH / 2 + cabinH * 0.46, cabinZ);
  bodyGroup.add(glassBlock);

  // Contrasting painted roof cap (signature black roof on Myvi-inspired hatchback!)
  const roofCap = new THREE.Mesh(
    new THREE.BoxGeometry(cabinW * 0.96, 0.1, cabinL * (spec.bodyStyle === 'hatchback' ? 0.98 : 0.86)),
    roofMat
  );
  roofCap.position.set(0, bodyY + bodyH / 2 + cabinH * 0.93, cabinZ + (isHyper ? 0.05 : 0.02));
  bodyGroup.add(roofCap);

  // Sloped windshield + rear window accent bevels
  const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(cabinW * 0.92, cabinH * 0.86, 0.08), glassMat);
  frontGlass.position.set(0, bodyY + bodyH / 2 + cabinH * 0.42, cabinZ - cabinL * 0.5 - 0.08);
  frontGlass.rotation.x = isHyper ? -0.68 : -0.45;
  bodyGroup.add(frontGlass);

  const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(cabinW * 0.9, cabinH * 0.82, 0.08), glassMat);
  rearGlass.position.set(0, bodyY + bodyH / 2 + cabinH * 0.4, cabinZ + cabinL * 0.5 + 0.07);
  rearGlass.rotation.x = isHyper ? 0.7 : spec.bodyStyle === 'hatchback' ? 0.24 : 0.48;
  bodyGroup.add(rearGlass);

  // Body-specific aero features
  if (spec.bodyStyle === 'wide-hatch' || spec.bodyStyle === 'hyper-gt') {
    const hoodScoop = new THREE.Mesh(new THREE.BoxGeometry(W * 0.34, 0.11, 0.52), trimMat);
    hoodScoop.position.set(0, bodyY + bodyH / 2 + 0.04, -L * 0.26);
    bodyGroup.add(hoodScoop);
  }

  if (spec.bodyStyle === 'hyper-gt') {
    // Dramatic wide GT wing
    const wingY = bodyY + bodyH / 2 + 0.56;
    const wingBlade = new THREE.Mesh(new THREE.BoxGeometry(W * 1.12, 0.065, 0.34), trimMat);
    wingBlade.position.set(0, wingY, L / 2 - 0.16);
    wingBlade.rotation.x = 0.12;
    bodyGroup.add(wingBlade);
    const endplateGeo = new THREE.BoxGeometry(0.05, 0.22, 0.38);
    for (const sx of [-W * 0.56, W * 0.56]) {
      const ep = new THREE.Mesh(endplateGeo, accentMat);
      ep.position.set(sx, wingY - 0.01, L / 2 - 0.16);
      bodyGroup.add(ep);
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.46, 0.16), trimMat);
      strut.position.set(sx * 0.62, wingY - 0.24, L / 2 - 0.18);
      bodyGroup.add(strut);
    }
  } else if (spec.bodyStyle === 'wide-hatch') {
    // Sport roof-edge touge wing
    const wing = new THREE.Mesh(new THREE.BoxGeometry(W * 0.88, 0.075, 0.28), accentMat);
    wing.position.set(0, bodyY + bodyH / 2 + cabinH + 0.08, cabinZ + cabinL * 0.48);
    wing.rotation.x = 0.16;
    bodyGroup.add(wing);
  } else if (spec.bodyStyle === 'retro-sedan') {
    // Classic ducktail trunk spoiler
    const duck = new THREE.Mesh(new THREE.BoxGeometry(W * 0.86, 0.14, 0.2), accentMat);
    duck.position.set(0, bodyY + bodyH / 2 + 0.08, L / 2 - 0.12);
    duck.rotation.x = 0.32;
    bodyGroup.add(duck);
  } else {
    // Sleek hot-hatch roof lip spoiler
    const lip = new THREE.Mesh(new THREE.BoxGeometry(W * 0.78, 0.06, 0.2), roofMat);
    lip.position.set(0, bodyY + bodyH / 2 + cabinH + 0.02, cabinZ + cabinL * 0.5);
    bodyGroup.add(lip);
  }

  // Wing mirrors
  const mirrorGeo = new THREE.BoxGeometry(0.18, 0.11, 0.14);
  for (const sx of [-1, 1]) {
    const mirror = new THREE.Mesh(mirrorGeo, roofMat);
    mirror.position.set(sx * (W * 0.52), bodyY + bodyH * 0.58, cabinZ - cabinL * 0.34);
    bodyGroup.add(mirror);
  }

  // LED Headlights
  const headLightMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: new THREE.Color(0xe0f2fe),
    emissiveIntensity: 1.5,
    roughness: 0.1,
  });
  const hlGeo = new THREE.BoxGeometry(W * 0.26, 0.12, 0.06);
  for (const sx of [-1, 1]) {
    const hl = new THREE.Mesh(hlGeo, headLightMat);
    hl.position.set(sx * (W * 0.32), bodyY + bodyH * 0.14, -L / 2 - 0.02);
    bodyGroup.add(hl);
  }

  // Soft feathered road-hugging headlight beam pools (zero hard polygon edges!)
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

  // Rear LED taillights + high-mount third brake light
  const tailLightMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: new THREE.Color(0xff1a1a),
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });
  const tlGeo = new THREE.BoxGeometry(W * 0.3, 0.14, 0.07);
  for (const sx of [-1, 1]) {
    const tl = new THREE.Mesh(tlGeo, tailLightMat);
    tl.position.set(sx * (W * 0.31), bodyY + bodyH * 0.15, L / 2 + 0.02);
    bodyGroup.add(tl);
  }
  const brakeBar = new THREE.Mesh(new THREE.BoxGeometry(W * 0.34, 0.06, 0.06), tailLightMat);
  brakeBar.position.set(0, bodyY + bodyH / 2 + cabinH * 0.86, cabinZ + cabinL * 0.5 + 0.04);
  bodyGroup.add(brakeBar);

  // Subtle neon underglow plane (glows brightly at night!)
  const underglowMat = new THREE.MeshBasicMaterial({
    color: paint.underglow,
    transparent: true,
    opacity: 0.28,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const underglow = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.12, L * 0.92), underglowMat);
  underglow.rotation.x = -Math.PI / 2;
  underglow.position.set(0, 0.07, 0);
  bodyGroup.add(underglow);

  // Dynamic Malaysian license plate quad (rear & front)
  const plateTex = textures.getLicensePlate(plateText);
  const plateMat = new THREE.MeshBasicMaterial({ map: plateTex });
  const plateGeo = new THREE.PlaneGeometry(0.56, 0.14);
  const rearPlate = new THREE.Mesh(plateGeo, plateMat);
  rearPlate.position.set(0, bodyY - bodyH * 0.14, L / 2 + 0.04);
  bodyGroup.add(rearPlate);

  const frontPlate = new THREE.Mesh(plateGeo, plateMat);
  frontPlate.position.set(0, bodyY - bodyH * 0.26, -L / 2 - 0.04);
  frontPlate.rotation.y = Math.PI;
  bodyGroup.add(frontPlate);

  // Twin exhaust tips + animated nitro flame cones
  const exGeo = new THREE.CylinderGeometry(0.065, 0.075, 0.2, 10);
  exGeo.rotateX(Math.PI / 2);
  const exMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, metalness: 0.92, roughness: 0.25 });
  const flameCones: THREE.Mesh[] = [];
  const flameMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const flameGeo = new THREE.ConeGeometry(0.11, 1.15, 10);
  flameGeo.rotateX(Math.PI / 2);
  for (const sx of [-0.34, 0.34]) {
    const tip = new THREE.Mesh(exGeo, exMat);
    tip.position.set(sx, wheelRadius + 0.04, L / 2 + 0.08);
    bodyGroup.add(tip);

    const flame = new THREE.Mesh(flameGeo, flameMat);
    flame.position.set(sx, wheelRadius + 0.04, L / 2 + 0.68);
    flame.visible = false;
    bodyGroup.add(flame);
    flameCones.push(flame);
  }

  // 4 independent alloy wheels (front pair steers!)
  const wheels: CarWheelRig[] = [];
  const halfTrack = W / 2 - 0.03;
  const halfWB = WB / 2;
  const wheelPositions: Array<[number, number, boolean]> = [
    [-halfTrack, -halfWB, true],
    [halfTrack, -halfWB, true],
    [-halfTrack, halfWB, false],
    [halfTrack, halfWB, false],
  ];
  for (const [wx, wz, isFront] of wheelPositions) {
    const wRig = createWheel(wheelRadius, wheelWidth, paint.caliper, isFront);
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
 * Malaysian Highway Police Interceptor (PDRM-inspired white/blue/gold livery + pulsing roof lightbar)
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
    dimensions: { length: 4.35, width: 1.82, height: 1.4, wheelbase: 2.62 },
    unlock: { requiredMathStars: 0, requiredRuns: 0, alwaysUnlocked: true },
    stats: { speed: 85, drift: 70, nitro: 80 },
  };
  const policePaint: PaintPreset = {
    id: 'myvi-blue',
    label: { bm: 'Polis', en: 'Police' },
    primary: '#f1f5f9',
    accent: '#1d4ed8',
    roof: '#f8fafc',
    caliper: '#2563eb',
    underglow: '#3b82f6',
  };
  const rig = createCarMesh(policeSpec, policePaint, 'PDRM 999', textures);
  rig.isPolice = true;

  // Blue & yellow highway patrol side stripe
  const stripeBlue = new THREE.Mesh(
    new THREE.BoxGeometry(1.88, 0.14, 3.6),
    new THREE.MeshStandardMaterial({ color: 0x1e40af, roughness: 0.3, metalness: 0.4 })
  );
  stripeBlue.position.set(0, 0.54, 0);
  rig.bodyGroup.add(stripeBlue);

  const stripeGold = new THREE.Mesh(
    new THREE.BoxGeometry(1.89, 0.055, 3.4),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 })
  );
  stripeGold.position.set(0, 0.63, 0);
  rig.bodyGroup.add(stripeGold);

  // Roof lightbar with alternating red/blue LEDs
  const bar = new THREE.Mesh(
    new THREE.BoxGeometry(1.06, 0.08, 0.24),
    new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.5 })
  );
  bar.position.set(0, 1.56, 0.08);
  rig.bodyGroup.add(bar);

  const sirenRedMat = new THREE.MeshBasicMaterial({ color: 0xff2222 });
  const sirenBlueMat = new THREE.MeshBasicMaterial({ color: 0x2288ff });
  const redLed = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.11, 0.22), sirenRedMat);
  redLed.position.set(-0.27, 1.61, 0.08);
  rig.bodyGroup.add(redLed);

  const blueLed = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.11, 0.22), sirenBlueMat);
  blueLed.position.set(0.27, 1.61, 0.08);
  rig.bodyGroup.add(blueLed);

  const sirenLight = new THREE.PointLight(0xff2222, 6, 18, 1.4);
  sirenLight.position.set(0, 2.0, 0.08);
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
  // Steering pivots (front wheels) & spinning rims
  for (const w of rig.wheels) {
    if (w.isFront) {
      w.pivot.rotation.y = -u.wheelSteerAngle;
    }
    w.spin.rotation.x = -u.wheelSpinAngle;
  }

  // Body roll / pitch suspension feel
  rig.bodyGroup.rotation.z = u.bodyRoll ?? 0;
  rig.bodyGroup.rotation.x = u.bodyPitch ?? 0;

  // Headlights & feathered beam pools scale cleanly with sunset/night/rain darkness
  const beamOpacity =
    u.nightFactor < 0.25 ? 0 : Math.min(0.46, (u.nightFactor - 0.2) * 0.56);
  rig.headLightMat.emissiveIntensity = 0.9 + u.nightFactor * 2.2;
  for (const cone of rig.headlightCones) {
    const mat = cone.material as THREE.MeshBasicMaterial;
    mat.opacity = beamOpacity;
    cone.visible = beamOpacity > 0.02;
  }
  if (rig.headlightPoint) {
    rig.headlightPoint.intensity = u.nightFactor * 14;
  }

  // Tail lights intensify when braking
  rig.tailLightMat.emissiveIntensity = 1.1 + u.nightFactor * 0.9 + u.brake * 3.0;

  // Night underglow
  if (rig.underglowMat) {
    rig.underglowMat.opacity = rig.isPolice ? 0.16 : 0.12 + u.nightFactor * 0.42;
  }

  // Animated twin nitro flame cones
  rig.flamePhase += u.dt * 38;
  for (const flame of rig.flameCones) {
    flame.visible = u.isBoosting;
    if (u.isBoosting) {
      const pulse = 0.8 + Math.sin(rig.flamePhase + (flame.position.x > 0 ? 1.7 : 0)) * 0.3;
      flame.scale.set(0.95, 0.95, pulse * 1.45);
      rig.flameMat.color.setHex(Math.sin(rig.flamePhase * 1.6) > 0 ? 0x38bdf8 : 0xfde047);
    }
  }

  // Police roof siren alternating red/blue strobe
  if (rig.isPolice && rig.sirenRedMat && rig.sirenBlueMat && rig.sirenLight) {
    rig.sirenPhase += u.dt * 11;
    const redOn = Math.sin(rig.sirenPhase) > 0;
    rig.sirenRedMat.color.setHex(redOn ? 0xff1e2d : 0x33080d);
    rig.sirenBlueMat.color.setHex(redOn ? 0x081833 : 0x258cff);
    rig.sirenLight.color.setHex(redOn ? 0xff2233 : 0x2288ff);
    rig.sirenLight.intensity = 7 + Math.abs(Math.sin(rig.sirenPhase)) * 5;
  }
}

export function disposeCarRig(rig: CarVisualRig): void {
  rig.root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      if (Array.isArray(mesh.material)) {
        for (const m of mesh.material) m.dispose();
      } else {
        mesh.material.dispose();
      }
    }
  });
}
