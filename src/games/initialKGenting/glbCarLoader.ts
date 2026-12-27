import * as THREE from 'three';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { CarVisualRig, CarWheelRig } from './carMesh';
import type { TextureLibrary } from './textures';
import type { CarId, CarSpec, PaintPreset } from './types';

export const HERO_GLB_URLS: Partial<Record<CarId, string>> = {
  'kira-v-gt': './assets/initial-k/kira-v-gt.glb',
};

const templateCache = new Map<string, Promise<GLTF>>();

function loadGltfCached(
  url: string,
  onProgress?: (percent: number) => void
): Promise<GLTF> {
  const existing = templateCache.get(url);
  if (existing) {
    onProgress?.(100);
    return existing;
  }

  const loader = new GLTFLoader();
  if (MeshoptDecoder) {
    loader.setMeshoptDecoder(MeshoptDecoder);
  }

  const promise = new Promise<GLTF>((resolve, reject) => {
    loader.load(
      url,
      (gltf) => {
        onProgress?.(100);
        resolve(gltf);
      },
      (event) => {
        if (event.total > 0) {
          onProgress?.(Math.min(99, Math.round((event.loaded / event.total) * 100)));
        } else {
          onProgress?.(50);
        }
      },
      (err) => {
        templateCache.delete(url);
        reject(err);
      }
    );
  });

  templateCache.set(url, promise);
  return promise;
}

export function hasHeroGlbForCar(carId: CarId): boolean {
  return Boolean(HERO_GLB_URLS[carId]);
}

function upgradeMaterial(
  mat: THREE.Material,
  paint: PaintPreset
): { next: THREE.Material; kind: 'primary' | 'roof' | 'accent' | 'caliper' | 'head' | 'tail' | 'other' } {
  const name = (mat.name || '').toLowerCase();
  if (name.includes('paint_primary')) {
    return {
      kind: 'primary',
      next: new THREE.MeshPhysicalMaterial({
        name: mat.name,
        color: paint.primary,
        metalness: 0.56,
        roughness: 0.2,
        clearcoat: 0.94,
        clearcoatRoughness: 0.07,
        reflectivity: 0.92,
      }),
    };
  }
  if (name.includes('paint_roof')) {
    return {
      kind: 'roof',
      next: new THREE.MeshPhysicalMaterial({
        name: mat.name,
        color: paint.roof,
        metalness: 0.46,
        roughness: 0.19,
        clearcoat: 0.92,
        clearcoatRoughness: 0.06,
      }),
    };
  }
  if (name.includes('paint_accent')) {
    return {
      kind: 'accent',
      next: new THREE.MeshPhysicalMaterial({
        name: mat.name,
        color: paint.accent,
        metalness: 0.4,
        roughness: 0.28,
        clearcoat: 0.65,
        clearcoatRoughness: 0.1,
      }),
    };
  }
  if (name.includes('brake_caliper')) {
    return {
      kind: 'caliper',
      next: new THREE.MeshStandardMaterial({
        name: mat.name,
        color: paint.caliper,
        metalness: 0.48,
        roughness: 0.3,
      }),
    };
  }
  if (name.includes('headlight_emissive')) {
    return {
      kind: 'head',
      next: new THREE.MeshStandardMaterial({
        name: mat.name,
        color: 0xffffff,
        emissive: new THREE.Color(0xfff4d6),
        emissiveIntensity: 2.2,
        roughness: 0.12,
        metalness: 0.0,
        toneMapped: false,
      }),
    };
  }
  if (name.includes('taillight_emissive')) {
    return {
      kind: 'tail',
      next: new THREE.MeshStandardMaterial({
        name: mat.name,
        color: 0xff2233,
        emissive: new THREE.Color(0xff1122),
        emissiveIntensity: 2.1,
        roughness: 0.15,
        metalness: 0.0,
        toneMapped: false,
      }),
    };
  }
  return { kind: 'other', next: mat.clone() };
}

export async function loadHeroGlbCarRig(
  spec: CarSpec,
  paint: PaintPreset,
  plateText: string,
  textures: TextureLibrary,
  onProgress?: (percent: number) => void
): Promise<CarVisualRig> {
  const url = HERO_GLB_URLS[spec.id];
  if (!url) {
    throw new Error(`No hero GLB configured for ${spec.id}`);
  }

  const gltf = await loadGltfCached(url, onProgress);

  const root = new THREE.Group();
  root.name = `car-glb-${spec.id}`;
  const bodyGroup = new THREE.Group();
  bodyGroup.name = 'bodyGroup';
  root.add(bodyGroup);

  const modelClone = gltf.scene.clone(true);
  const ownedMatCache = new Map<THREE.Material, THREE.Material>();
  let headLightMat: THREE.MeshStandardMaterial | null = null;
  let tailLightMat: THREE.MeshStandardMaterial | null = null;

  modelClone.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.geometry = mesh.geometry.clone();
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    const applyMat = (src: THREE.Material): THREE.Material => {
      const cached = ownedMatCache.get(src);
      if (cached) return cached;
      const upgraded = upgradeMaterial(src, paint);
      ownedMatCache.set(src, upgraded.next);
      if (upgraded.kind === 'head' && upgraded.next instanceof THREE.MeshStandardMaterial) {
        headLightMat = upgraded.next;
      }
      if (upgraded.kind === 'tail' && upgraded.next instanceof THREE.MeshStandardMaterial) {
        tailLightMat = upgraded.next;
      }
      return upgraded.next;
    };

    if (Array.isArray(mesh.material)) {
      mesh.material = mesh.material.map(applyMat);
    } else if (mesh.material) {
      mesh.material = applyMat(mesh.material);
    }
  });

  // Extract semantic wheel nodes & wrap each in { pivot, spin, isFront }
  const wheelTargets: Array<{ name: string; isFront: boolean }> = [
    { name: 'wheel_FL', isFront: true },
    { name: 'wheel_FR', isFront: true },
    { name: 'wheel_RL', isFront: false },
    { name: 'wheel_RR', isFront: false },
  ];
  const wheels: CarWheelRig[] = [];
  for (const wt of wheelTargets) {
    const found = modelClone.getObjectByName(wt.name);
    if (!found) continue;
    const pivot = new THREE.Group();
    pivot.name = `${wt.name}_pivot`;
    pivot.position.copy(found.position);
    const spin = new THREE.Group();
    spin.name = `${wt.name}_spin`;
    pivot.add(spin);
    found.parent?.remove(found);
    found.position.set(0, 0, 0);
    spin.add(found);
    root.add(pivot);
    wheels.push({ pivot, spin, isFront: wt.isFront });
  }

  bodyGroup.add(modelClone);

  const L = spec.dimensions.length;
  const W = spec.dimensions.width;

  // Grounded AO contact shadow decal (richly planted look)
  const aoShadowMat = new THREE.MeshBasicMaterial({
    map: textures.contactShadow,
    transparent: true,
    opacity: 0.94,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
  const aoShadow = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.32, L * 1.24), aoShadowMat);
  aoShadow.rotation.x = -Math.PI / 2;
  aoShadow.position.set(0, 0.045, 0);
  root.add(aoShadow);

  // Night underglow plane
  const underglowMat = new THREE.MeshBasicMaterial({
    map: textures.sparkSprite,
    color: new THREE.Color(paint.underglow),
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const underglowPlane = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.15, L * 1.08), underglowMat);
  underglowPlane.rotation.x = -Math.PI / 2;
  underglowPlane.position.set(0, 0.04, 0);
  underglowPlane.visible = false;
  bodyGroup.add(underglowPlane);

  // Headlight beam pools
  const beamGeo = new THREE.PlaneGeometry(1.15, 7.6);
  const headlightCones: THREE.Mesh[] = [];
  for (const sx of [-0.62, 0.62]) {
    const beamMat = new THREE.MeshBasicMaterial({
      map: textures.headlightBeam,
      color: new THREE.Color(0xfff1c9),
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const beam = new THREE.Mesh(beamGeo, beamMat);
    beam.rotation.x = -Math.PI / 2;
    beam.position.set(sx, 0.06, -L / 2 - 3.6);
    beam.visible = false;
    bodyGroup.add(beam);
    headlightCones.push(beam);
  }

  const headlightPoint = new THREE.PointLight(0xffe8b0, 0, 26, 1.8);
  headlightPoint.position.set(0, 0.9, -L / 2 - 2.2);
  bodyGroup.add(headlightPoint);

  // Twin HDR nitro flame cones
  const flameMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0.45, 2.2, 3.2),
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
  const flameGeo = new THREE.ConeGeometry(0.11, 0.88, 10);
  flameGeo.rotateX(Math.PI / 2);
  flameGeo.translate(0, 0, 0.44);
  const flameCones: THREE.Mesh[] = [];
  for (const sx of [-0.42, 0.42]) {
    const cone = new THREE.Mesh(flameGeo, flameMat);
    cone.position.set(sx, 0.24, L / 2 + 0.06);
    cone.visible = false;
    bodyGroup.add(cone);
    flameCones.push(cone);
  }

  // Malaysian rear license plate decal
  const plateMat = new THREE.MeshBasicMaterial({
    map: textures.getLicensePlate(plateText),
  });
  const plateMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.11), plateMat);
  plateMesh.position.set(0, 0.47, L / 2 + 0.045);
  bodyGroup.add(plateMesh);

  return {
    root,
    bodyGroup,
    wheels,
    headLightMat:
      headLightMat ??
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: new THREE.Color(0xfff4d6),
        emissiveIntensity: 2.0,
      }),
    tailLightMat:
      tailLightMat ??
      new THREE.MeshStandardMaterial({
        color: 0xff2233,
        emissive: new THREE.Color(0xff1122),
        emissiveIntensity: 2.0,
      }),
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
