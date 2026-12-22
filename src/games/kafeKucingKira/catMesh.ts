import * as THREE from 'three';
import type { CatAccessoryId, CatSpec } from './types';

export interface CatRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  headPivot: THREE.Group;
  tailPivot: THREE.Group;
  leftEar: THREE.Group;
  rightEar: THREE.Group;
  leftEyelid: THREE.Mesh;
  rightEyelid: THREE.Mesh;
  hitMesh: THREE.Mesh;
  accessoryAnchorHead: THREE.Group;
  accessoryAnchorNeck: THREE.Group;
  accessoryGroup: THREE.Group | null;
  accessoryId: CatAccessoryId;
  spec: CatSpec;
  blinkCooldown: number;
  blinkProgress: number;
}

function createMat(
  color: string,
  roughness = 0.72,
  metalness = 0.02,
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function createFurMat(
  color: string,
  roughness = 0.76,
  sheenColor = '#FFF3E2',
  sheen = 0.78,
): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness,
    metalness: 0.0,
    sheen,
    sheenRoughness: 0.58,
    sheenColor: new THREE.Color(sheenColor),
  });
}

function disposeObjectSubtree(root: THREE.Object3D): void {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      geometries.add(obj.geometry);
      if (Array.isArray(obj.material)) {
        for (const m of obj.material) materials.add(m);
      } else {
        materials.add(obj.material);
      }
    }
  });
  for (const g of geometries) g.dispose();
  for (const m of materials) m.dispose();
}

function buildAccessory(accessory: CatAccessoryId, rig: CatRig): THREE.Group | null {
  if (accessory === 'none') return null;
  const g = new THREE.Group();
  g.name = `cat-accessory-${accessory}`;

  if (accessory === 'chef-hat') {
    const whiteMat = createMat('#FFFDF9', 0.85);
    const bandMat = createMat('#F4ECE2', 0.78);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.17, 0.11, 18), bandMat);
    band.position.y = 0.05;
    band.castShadow = true;
    g.add(band);

    // Puffy chef toque crown built from overlapping soft spheres
    const puffCoords: [number, number, number, number][] = [
      [0, 0.19, 0, 0.165],
      [0.11, 0.16, 0, 0.115],
      [-0.11, 0.16, 0, 0.115],
      [0, 0.16, 0.105, 0.11],
      [0, 0.16, -0.105, 0.11],
      [0.075, 0.17, 0.075, 0.095],
      [-0.075, 0.17, 0.075, 0.095],
      [0.075, 0.17, -0.075, 0.095],
      [-0.075, 0.17, -0.075, 0.095],
    ];
    for (const [x, y, z, r] of puffCoords) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), whiteMat);
      puff.position.set(x, y, z);
      puff.castShadow = true;
      g.add(puff);
    }
    rig.accessoryAnchorHead.add(g);
    g.position.set(0, 0.24, -0.02);
    g.rotation.z = -0.12;
  } else if (accessory === 'rose-ribbon') {
    const roseMat = createMat('#E11D64', 0.55);
    const goldMat = createMat('#FBBF24', 0.35, 0.55);
    const makeBow = (scale: number) => {
      const bow = new THREE.Group();
      const leftLoop = new THREE.Mesh(new THREE.SphereGeometry(0.065 * scale, 12, 10), roseMat);
      leftLoop.scale.set(1.25, 0.8, 0.55);
      leftLoop.position.x = -0.065 * scale;
      leftLoop.rotation.z = 0.22;
      const rightLoop = leftLoop.clone();
      rightLoop.position.x = 0.065 * scale;
      rightLoop.rotation.z = -0.22;
      const knot = new THREE.Mesh(new THREE.SphereGeometry(0.032 * scale, 10, 10), goldMat);
      bow.add(leftLoop, rightLoop, knot);
      return bow;
    };

    const neckBow = makeBow(1.15);
    g.add(neckBow);
    // Tiny collar band
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.024, 10, 24), roseMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, 0.03, -0.16);
    g.add(collar);

    rig.accessoryAnchorNeck.add(g);
    g.position.set(0, 0.01, 0.17);
  } else if (accessory === 'star-crown') {
    const goldMat = createMat('#F59E0B', 0.26, 0.78);
    const gemPink = createMat('#F43F85', 0.2, 0.25);
    const gemMint = createMat('#34D399', 0.2, 0.25);

    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.125, 0.085, 16, 1, true), goldMat);
    rim.material.side = THREE.DoubleSide;
    rim.position.y = 0.04;
    g.add(rim);

    const baseRing = new THREE.Mesh(new THREE.TorusGeometry(0.126, 0.018, 8, 20), goldMat);
    baseRing.rotation.x = Math.PI / 2;
    baseRing.position.y = 0.005;
    g.add(baseRing);

    for (let i = 0; i < 5; i++) {
      const ang = (i / 5) * Math.PI * 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.105, 4), goldMat);
      spike.position.set(Math.cos(ang) * 0.125, 0.125, Math.sin(ang) * 0.125);
      spike.rotation.y = -ang;
      g.add(spike);

      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.019, 8, 8), i % 2 === 0 ? gemPink : gemMint);
      pearl.position.set(Math.cos(ang) * 0.135, 0.055, Math.sin(ang) * 0.135);
      g.add(pearl);
    }
    rig.accessoryAnchorHead.add(g);
    g.position.set(0, 0.26, 0.01);
    g.rotation.z = 0.14;
  } else if (accessory === 'glasses') {
    const frameMat = createMat('#6B4423', 0.35, 0.52);
    const lensMat = new THREE.MeshPhysicalMaterial({
      color: '#E0F2FE',
      transparent: true,
      opacity: 0.35,
      roughness: 0.08,
      metalness: 0.1,
    });
    for (const side of [-1, 1]) {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.012, 8, 22), frameMat);
      rim.position.set(side * 0.115, 0, 0);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.072, 18), lensMat);
      lens.position.set(side * 0.115, 0, 0.002);
      g.add(rim, lens);
    }
    const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.08, 8), frameMat);
    bridge.rotation.z = Math.PI / 2;
    bridge.position.set(0, 0.01, 0);
    g.add(bridge);

    rig.accessoryAnchorHead.add(g);
    g.position.set(0, 0.035, 0.295);
  }

  return g;
}

export function createCatRig(spec: CatSpec, accessory: CatAccessoryId = 'none'): CatRig {
  const root = new THREE.Group();
  root.name = `kafe-cat-${spec.id}`;

  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const sheenTint = spec.id === 'bintang' ? '#E9D5FF' : '#FFF4E0';
  const coatMat = createFurMat(spec.coatColor, 0.74, sheenTint, 0.85);
  const patternMat = createFurMat(spec.patternColor, 0.78, sheenTint, 0.72);
  const bellyMat = createFurMat(spec.bellyColor, 0.8, '#FFFFFF', 0.9);
  const innerEarMat = createFurMat(spec.earInnerColor, 0.82, '#FFE4E6', 0.65);
  const earPuffMat = createFurMat(spec.bellyColor, 0.86, '#FFFDF9', 0.95);
  const toeBeanMat = createMat('#F9A8D4', 0.45);
  const eyeMat = new THREE.MeshPhysicalMaterial({
    color: spec.eyeColor,
    roughness: 0.05,
    metalness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    reflectivity: 0.95,
  });
  const irisGlowMat = new THREE.MeshBasicMaterial({
    color: spec.id === 'bintang' ? '#FDE68A' : spec.id === 'matcha' ? '#A7F3D0' : '#FCD34D',
    transparent: true,
    opacity: 0.48,
  });
  const sparkleMat = new THREE.MeshBasicMaterial({ color: '#FFFFFF', toneMapped: false });
  const noseMat = new THREE.MeshPhysicalMaterial({
    color: '#F472B6',
    roughness: 0.34,
    metalness: 0.02,
    clearcoat: 0.55,
    clearcoatRoughness: 0.25,
  });
  const mouthMat = createMat('#5B3A32', 0.7);
  const whiskerMat = new THREE.MeshBasicMaterial({ color: '#3E322C' });

  // Plump seated body
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.32, 22, 18), coatMat);
  torso.scale.set(1.0, 1.06, 0.96);
  torso.position.set(0, 0.31, 0);
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyPivot.add(torso);

  // Soft chest/belly patch
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 14), bellyMat);
  belly.scale.set(0.86, 0.95, 0.56);
  belly.position.set(0, 0.29, 0.205);
  bodyPivot.add(belly);

  // Cute chunky paws with sculpted toes
  const pawPositions: [number, number, number, boolean, boolean][] = [
    [-0.145, 0.075, 0.22, spec.id === 'bintang', true],
    [0.145, 0.075, 0.22, spec.id === 'bintang', true],
    [-0.22, 0.095, -0.05, false, false],
    [0.22, 0.095, -0.05, false, false],
  ];
  for (const [px, py, pz, whiteSock, isFront] of pawPositions) {
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.088, 16, 14), whiteSock ? bellyMat : coatMat);
    paw.scale.set(0.98, 0.72, 1.26);
    paw.position.set(px, py, pz);
    paw.castShadow = true;
    bodyPivot.add(paw);
    if (isFront) {
      for (const tx of [-0.036, 0, 0.036]) {
        const toe = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), whiteSock ? bellyMat : coatMat);
        toe.position.set(px + tx, py - 0.015, pz + 0.088 + (tx === 0 ? 0.012 : 0));
        bodyPivot.add(toe);
      }
      const pad = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), toeBeanMat);
      pad.scale.set(1.2, 0.7, 0.5);
      pad.position.set(px, py - 0.038, pz + 0.092);
      bodyPivot.add(pad);
    }
  }

  // Articulated curled wagging tail
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.16, -0.27);
  bodyPivot.add(tailPivot);

  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.08, 0.14, -0.18),
    new THREE.Vector3(0.22, 0.34, -0.12),
    new THREE.Vector3(0.18, 0.48, -0.02),
  ]);
  const tailMesh = new THREE.Mesh(
    new THREE.TubeGeometry(tailCurve, 18, 0.056, 10, false),
    spec.id === 'boba' || spec.id === 'mochi' ? patternMat : coatMat,
  );
  tailMesh.castShadow = true;
  tailPivot.add(tailMesh);
  const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 10), spec.id === 'bintang' ? bellyMat : patternMat);
  tailTip.position.set(0.18, 0.48, -0.02);
  tailPivot.add(tailTip);

  // Back pattern spots/stripes
  if (spec.id === 'mochi') {
    const spot1 = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), patternMat);
    spot1.scale.set(0.9, 0.85, 0.65);
    spot1.position.set(0.18, 0.42, -0.16);
    const spot2 = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), createMat('#3F312B', 0.82));
    spot2.scale.set(0.85, 0.75, 0.55);
    spot2.position.set(-0.2, 0.35, -0.14);
    bodyPivot.add(spot1, spot2);
  } else if (spec.id === 'boba') {
    for (let i = 0; i < 3; i++) {
      const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.26 - i * 0.02, 0.026, 8, 16, Math.PI * 0.9), patternMat);
      stripe.rotation.x = Math.PI * 0.45;
      stripe.rotation.z = Math.PI * 0.05;
      stripe.position.set(0, 0.42 - i * 0.09, -0.11);
      bodyPivot.add(stripe);
    }
  }

  // Head pivot
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.76, 0.07);
  bodyPivot.add(headPivot);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.295, 24, 20), coatMat);
  head.scale.set(1.12, 0.96, 1.0);
  head.castShadow = true;
  head.receiveShadow = true;
  headPivot.add(head);

  // Plush contoured Pixar cheeks + soft rounded muzzle whisker pads + rosy blush
  const muzzleMat = spec.id === 'bintang' || spec.id === 'mochi' ? bellyMat : coatMat;
  for (const side of [-1, 1]) {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.125, 18, 14), spec.id === 'bintang' ? bellyMat : coatMat);
    cheek.scale.set(1.18, 0.88, 0.84);
    cheek.position.set(side * 0.165, -0.055, 0.186);
    headPivot.add(cheek);

    // Sculpted plush muzzle cushion (forms adorable :3 snout contour)
    const muzzlePad = new THREE.Mesh(new THREE.SphereGeometry(0.072, 16, 12), muzzleMat);
    muzzlePad.scale.set(1.16, 0.88, 0.9);
    muzzlePad.position.set(side * 0.056, -0.068, 0.242);
    headPivot.add(muzzlePad);

    // Soft layered rosy blush glow
    const blushOuter = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 12, 10),
      new THREE.MeshBasicMaterial({ color: '#FBCFE8', transparent: true, opacity: 0.36 }),
    );
    blushOuter.scale.set(1.3, 0.82, 0.25);
    blushOuter.position.set(side * 0.195, -0.042, 0.252);
    const blush = new THREE.Mesh(
      new THREE.SphereGeometry(0.036, 10, 8),
      new THREE.MeshBasicMaterial({ color: '#FB7185', transparent: true, opacity: 0.56 }),
    );
    blush.scale.set(1.25, 0.72, 0.25);
    blush.position.set(side * 0.195, -0.042, 0.258);
    headPivot.add(blushOuter, blush);
  }
  // Tiny soft chin puff uniting the muzzle pads
  const chinPuff = new THREE.Mesh(new THREE.SphereGeometry(0.058, 14, 10), muzzleMat);
  chinPuff.scale.set(1.2, 0.72, 0.8);
  chinPuff.position.set(0, -0.105, 0.232);
  headPivot.add(chinPuff);

  // Cute forehead tuft fluff for extra animated-film silhouette
  const foreheadTuft = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), coatMat);
  foreheadTuft.scale.set(0.85, 1.15, 0.65);
  foreheadTuft.position.set(0, 0.245, 0.145);
  foreheadTuft.rotation.x = 0.25;
  headPivot.add(foreheadTuft);

  // Head pattern patch for mochi/matcha/bintang
  if (spec.id === 'mochi' || spec.id === 'matcha') {
    const headSpot = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), patternMat);
    headSpot.scale.set(1.0, 0.85, 0.7);
    headSpot.position.set(0.13, 0.16, 0.09);
    headPivot.add(headSpot);
  } else if (spec.id === 'bintang') {
    const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.118, 16, 12), bellyMat);
    muzzle.scale.set(1.18, 0.85, 0.78);
    muzzle.position.set(0, -0.06, 0.21);
    headPivot.add(muzzle);
  }

  // Ears with sculpted fluffy inner ear tufts (Matcha stays an adorable gentle fold ear!)
  const makeEar = (side: -1 | 1): THREE.Group => {
    const earGroup = new THREE.Group();
    earGroup.position.set(side * 0.21, 0.22, -0.02);
    const outer = new THREE.Mesh(
      new THREE.ConeGeometry(0.115, 0.22, 6),
      side === 1 && spec.id === 'mochi' ? patternMat : coatMat,
    );
    outer.scale.set(1.0, 1.0, 0.68);
    outer.rotation.y = Math.PI * 0.25;
    outer.castShadow = true;
    const earTip = new THREE.Mesh(
      new THREE.SphereGeometry(0.032, 10, 8),
      side === 1 && spec.id === 'mochi' ? patternMat : coatMat,
    );
    earTip.position.set(0, 0.098, 0);
    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.072, 0.15, 6), innerEarMat);
    inner.scale.set(1.0, 1.0, 0.55);
    inner.rotation.y = Math.PI * 0.25;
    inner.position.set(0, -0.014, 0.032);

    // Sculpted fluffy ear-tuft puffs tucked right at the ear base
    const puffA = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 10), earPuffMat);
    puffA.scale.set(1.2, 0.78, 0.7);
    puffA.position.set(side * -0.022, -0.048, 0.058);
    const puffB = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), earPuffMat);
    puffB.scale.set(1.1, 0.85, 0.65);
    puffB.position.set(side * 0.02, -0.06, 0.062);

    earGroup.add(outer, earTip, inner, puffA, puffB);

    if (spec.id === 'matcha') {
      earGroup.rotation.z = side * -0.78;
      earGroup.rotation.x = 0.28;
      earGroup.position.set(side * 0.24, 0.18, 0.02);
    } else {
      earGroup.rotation.z = side * -0.26;
      earGroup.rotation.x = 0.08;
    }
    headPivot.add(earGroup);
    return earGroup;
  };
  const leftEar = makeEar(-1);
  const rightEar = makeEar(1);

  // Glossy animated-film eyes + lower iris glow + dual crisp white specular catchlights + blinking eyelids
  const makeEye = (side: -1 | 1) => {
    const cx = side * 0.115;
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.058, 18, 16), eyeMat);
    eye.scale.set(0.94, 1.14, 0.62);
    eye.position.set(cx, 0.038, 0.256);
    headPivot.add(eye);

    // Subtle warm crescent bounce glow in lower iris (Pixar soulfulness!)
    const lowerGlow = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 10), irisGlowMat);
    lowerGlow.scale.set(1.25, 0.62, 0.4);
    lowerGlow.position.set(cx, 0.012, 0.282);
    headPivot.add(lowerGlow);

    // Dual crisp white specular catchlights aligned to studio key light direction
    const sparkleBig = new THREE.Mesh(new THREE.SphereGeometry(0.019, 10, 10), sparkleMat);
    sparkleBig.scale.set(1.05, 1.18, 0.65);
    sparkleBig.position.set(cx + 0.018, 0.062, 0.289);
    const sparkleSmall = new THREE.Mesh(new THREE.SphereGeometry(0.01, 10, 10), sparkleMat);
    sparkleSmall.scale.set(1.0, 1.0, 0.65);
    sparkleSmall.position.set(cx - 0.017, 0.018, 0.288);
    headPivot.add(sparkleBig, sparkleSmall);

    const eyelid = new THREE.Mesh(new THREE.SphereGeometry(0.064, 14, 12), coatMat);
    eyelid.scale.set(1.06, 0.1, 0.7);
    eyelid.position.set(cx, 0.078, 0.262);
    eyelid.visible = false;
    headPivot.add(eyelid);
    return eyelid;
  };
  const leftEyelid = makeEye(-1);
  const rightEyelid = makeEye(1);

  // Tiny glossy heart-like pink nose + delicate :3 smile + whiskers
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 10), noseMat);
  nose.scale.set(1.26, 0.82, 0.68);
  nose.position.set(0, -0.022, 0.296);
  headPivot.add(nose);

  for (const side of [-1, 1]) {
    const smileArc = new THREE.Mesh(
      new THREE.TorusGeometry(0.024, 0.0055, 6, 12, Math.PI * 0.85),
      mouthMat,
    );
    smileArc.rotation.z = Math.PI + (side === -1 ? 0.15 : 0.3);
    smileArc.position.set(side * 0.022, -0.056, 0.292);
    headPivot.add(smileArc);
  }

  for (const side of [-1, 1]) {
    for (const [dy, rotZ] of [[-0.028, 0.14], [-0.055, -0.1]] as const) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.14, 6), whiskerMat);
      w.rotation.z = Math.PI / 2 + side * rotZ;
      w.position.set(side * 0.21, dy, 0.25);
      headPivot.add(w);
    }
  }

  // Accessory anchors
  const accessoryAnchorHead = new THREE.Group();
  headPivot.add(accessoryAnchorHead);

  const accessoryAnchorNeck = new THREE.Group();
  accessoryAnchorNeck.position.set(0, 0.52, 0.09);
  bodyPivot.add(accessoryAnchorNeck);

  // Generous invisible raycast collider so clicking/tapping the cat is effortless
  const hitMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.68, 12, 10),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
  );
  hitMesh.position.set(0, 0.52, 0.04);
  hitMesh.userData = { isCat: true, catId: spec.id };
  root.add(hitMesh);

  const rig: CatRig = {
    root,
    bodyPivot,
    headPivot,
    tailPivot,
    leftEar,
    rightEar,
    leftEyelid,
    rightEyelid,
    hitMesh,
    accessoryAnchorHead,
    accessoryAnchorNeck,
    accessoryGroup: null,
    accessoryId: 'none',
    spec,
    blinkCooldown: 2.2 + Math.random() * 2.5,
    blinkProgress: -1,
  };

  setCatAccessory(rig, accessory);
  return rig;
}

export function setCatAccessory(rig: CatRig, accessory: CatAccessoryId): void {
  if (rig.accessoryId === accessory && rig.accessoryGroup) return;
  if (rig.accessoryGroup) {
    rig.accessoryGroup.parent?.remove(rig.accessoryGroup);
    disposeObjectSubtree(rig.accessoryGroup);
    rig.accessoryGroup = null;
  }
  rig.accessoryId = accessory;
  rig.accessoryGroup = buildAccessory(accessory, rig);
}

export function updateCatRig(
  rig: CatRig,
  params: { time: number; petBounceTimer: number; dt: number },
): void {
  const { time, petBounceTimer, dt } = params;

  // Cozy idle breathing & subtle head sway
  const breath = Math.sin(time * 2.3) * 0.024;
  rig.bodyPivot.scale.set(1 - breath * 0.5, 1 + breath, 1 - breath * 0.5);
  rig.headPivot.rotation.z = Math.sin(time * 1.1) * 0.045;
  rig.headPivot.rotation.y = Math.sin(time * 0.72) * 0.12;
  rig.tailPivot.rotation.y = Math.sin(time * 3.1) * 0.34;
  rig.tailPivot.rotation.x = Math.cos(time * 2.4) * 0.08;

  // Joyful bounce when petted!
  if (petBounceTimer > 0) {
    const p = petBounceTimer;
    const bounce = Math.abs(Math.sin(p * 14)) * 0.16 * Math.min(1, p * 1.4);
    rig.bodyPivot.position.y = bounce;
    rig.bodyPivot.rotation.z = Math.sin(p * 18) * 0.08 * Math.min(1, p);
    rig.tailPivot.rotation.y += Math.sin(p * 26) * 0.48;
    const earTwitch = Math.sin(p * 22) * 0.18;
    rig.leftEar.rotation.x = 0.08 + earTwitch;
    rig.rightEar.rotation.x = 0.08 - earTwitch;
  } else {
    rig.bodyPivot.position.y = THREE.MathUtils.lerp(rig.bodyPivot.position.y, 0, Math.min(1, dt * 10));
    rig.bodyPivot.rotation.z = THREE.MathUtils.lerp(rig.bodyPivot.rotation.z, 0, Math.min(1, dt * 10));
    const baseEarX = rig.spec.id === 'matcha' ? 0.28 : 0.08;
    rig.leftEar.rotation.x = baseEarX;
    rig.rightEar.rotation.x = baseEarX;
  }

  // Cute periodic eye blink
  if (rig.blinkProgress >= 0) {
    rig.blinkProgress += dt * 7.5;
    const closed = rig.blinkProgress < 1
      ? Math.sin(rig.blinkProgress * Math.PI)
      : 0;
    const isVisible = closed > 0.15;
    rig.leftEyelid.visible = isVisible;
    rig.rightEyelid.visible = isVisible;
    rig.leftEyelid.scale.y = Math.max(0.1, closed * 1.15);
    rig.rightEyelid.scale.y = Math.max(0.1, closed * 1.15);
    rig.leftEyelid.position.y = 0.075 - closed * 0.04;
    rig.rightEyelid.position.y = 0.075 - closed * 0.04;
    if (rig.blinkProgress >= 1) {
      rig.blinkProgress = -1;
      rig.blinkCooldown = 2.8 + Math.random() * 3.2;
    }
  } else {
    rig.blinkCooldown -= dt;
    if (rig.blinkCooldown <= 0) {
      rig.blinkProgress = 0;
    }
  }
}

export function disposeCatRig(rig: CatRig): void {
  rig.root.parent?.remove(rig.root);
  disposeObjectSubtree(rig.root);
}
