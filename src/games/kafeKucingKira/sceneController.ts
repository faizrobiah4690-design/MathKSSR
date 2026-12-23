import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { KafeAudioEngine } from './audio';
import { createCafeWorld, type CafeWorldHandle } from './cafeMesh';
import { getCafeTheme, getCatSpec } from './catalog';
import {
  createCatRig,
  disposeCatRig,
  setCatAccessory,
  updateCatRig,
  type CatRig,
} from './catMesh';
import { createKafeTextureAtlas, type KafeTextureAtlas } from './textures';
import type {
  CafeAmbiance,
  CafeCallbacks,
  CafeCameraPreset,
  CafeMode,
  CafeSnapshot,
  CafeStorageState,
  CatAccessoryId,
  CatId,
  CustomerSpec,
  DecorId,
  KafeDebugHandle,
} from './types';
import { createKafeVfxSystem, type KafeVfxSystem } from './vfx';

interface CameraPresetSpec {
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
}

const CAMERA_PRESETS: Record<CafeCameraPreset, CameraPresetSpec> = {
  overview: { position: [6.8, 5.2, 7.6], target: [-0.15, 1.35, -0.45], fov: 38 },
  counter: { position: [2.25, 2.58, 2.8], target: [0.65, 1.48, -1.65], fov: 36 },
  cats: { position: [-1.2, 2.15, 3.15], target: [-4.15, 1.18, 0.58], fov: 34 },
  decor: { position: [5.55, 5.05, 6.45], target: [0.1, 1.65, -0.95], fov: 42 },
};

const AMBIANCE_LIGHTING: Record<
  CafeAmbiance,
  {
    bg: string;
    fogColor: string;
    hemiSky: string;
    hemiGround: string;
    hemiIntensity: number;
    sunColor: string;
    sunIntensity: number;
    sunPos: [number, number, number];
    fillColor: string;
    fillIntensity: number;
    envIntensity: number;
    bloomStrength: number;
    exposure: number;
  }
> = {
  morning: {
    bg: '#EADFCC',
    fogColor: '#EADFCC',
    hemiSky: '#FFFDF8',
    hemiGround: '#C9A98A',
    hemiIntensity: 0.48,
    sunColor: '#FFE8BA',
    sunIntensity: 1.15,
    sunPos: [7.5, 10.5, 6.5],
    fillColor: '#BAE6FD',
    fillIntensity: 0.25,
    envIntensity: 0.42,
    bloomStrength: 0.14,
    exposure: 0.94,
  },
  teatime: {
    bg: '#E6CBAF',
    fogColor: '#E6CBAF',
    hemiSky: '#FFE4C0',
    hemiGround: '#A5754F',
    hemiIntensity: 0.42,
    sunColor: '#FFA85C',
    sunIntensity: 1.2,
    sunPos: [-6.5, 6.2, 5.5],
    fillColor: '#FBCFE8',
    fillIntensity: 0.22,
    envIntensity: 0.42,
    bloomStrength: 0.18,
    exposure: 0.92,
  },
  starlight: {
    bg: '#131229',
    fogColor: '#131229',
    hemiSky: '#5C54A4',
    hemiGround: '#1E1630',
    hemiIntensity: 0.22,
    sunColor: '#A78BFA',
    sunIntensity: 0.34,
    sunPos: [-4.0, 9.0, 5.0],
    fillColor: '#F59E0B',
    fillIntensity: 0.18,
    envIntensity: 0.24,
    bloomStrength: 0.28,
    exposure: 0.96,
  },
};

const BLOOM_THRESHOLD = 1.35;
const BLOOM_RADIUS = 0.35;
const SOFTWARE_RENDER_SCALE = 0.55;

export class KafeSceneController {
  private readonly container: HTMLElement;
  private readonly callbacks?: CafeCallbacks;
  private readonly audio = new KafeAudioEngine();

  private renderer: THREE.WebGLRenderer | null = null;
  private scene: THREE.Scene | null = null;
  private camera: THREE.PerspectiveCamera | null = null;
  private atlas: KafeTextureAtlas | null = null;
  private world: CafeWorldHandle | null = null;
  private vfx: KafeVfxSystem | null = null;
  private activeCatRig: CatRig | null = null;
  private timer: THREE.Timer | null = null;

  private hemiLight: THREE.HemisphereLight | null = null;
  private sunLight: THREE.DirectionalLight | null = null;
  private fillLight: THREE.DirectionalLight | null = null;
  private envRenderTarget: THREE.WebGLRenderTarget | null = null;
  private composer: EffectComposer | null = null;
  private renderPass: RenderPass | null = null;
  private bloomPass: UnrealBloomPass | null = null;
  private outputPass: OutputPass | null = null;

  // Logical state mirror for snapshots
  private mode: CafeMode;
  private ambiance: CafeAmbiance;
  private cameraPreset: CafeCameraPreset;
  private themeId: CafeStorageState['preferences']['themeId'];
  private activeCatId: CatId;
  private catAccessory: CatAccessoryId;
  private placedDecorCount = 0;
  private customerMood: CustomerSpec['mood'] = 'waiting';
  private lastPettedCatId: CatId | null = null;
  private lastPetTimestamp = 0;
  private webglError: string | null = null;

  // Runtime animation & camera orbit state
  private disposed = false;
  private contextLost = false;
  private totalTime = 0;
  private reducedMotion = false;
  private petBounceTimer = 0;
  private fps = 60;
  private fpsSamples = 0;
  private fpsElapsed = 0;
  private lastSnapshotEmit = 0;
  private isSoftwareWebgl = false;
  private resizeObserver: ResizeObserver | null = null;

  private readonly camTargetPos = new THREE.Vector3();
  private readonly camLookAtTarget = new THREE.Vector3();
  private readonly currentLookAt = new THREE.Vector3();
  private targetFov = 38;
  private orbitYaw = 0;
  private orbitPitch = 0;
  private targetOrbitYaw = 0;
  private targetOrbitPitch = 0;

  private isPointerDown = false;
  private pointerMoved = false;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private canvasRect: DOMRect | null = null;
  private lastHoverRaycastAt = 0;
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointerNdc = new THREE.Vector2();
  private readonly tempVec = new THREE.Vector3();

  // Bound event listeners
  private readonly onResizeBound: () => void;
  private readonly onScrollBound: () => void;
  private readonly onVisibilityBound: () => void;
  private readonly onBlurBound: () => void;
  private readonly onPointerDownBound: (e: PointerEvent) => void;
  private readonly onPointerMoveBound: (e: PointerEvent) => void;
  private readonly onPointerUpBound: (e: PointerEvent) => void;
  private readonly onPointerCancelBound: () => void;
  private readonly onContextLostBound: (e: Event) => void;
  private readonly onContextRestoredBound: () => void;

  constructor(
    container: HTMLElement,
    initialState: CafeStorageState,
    callbacks?: CafeCallbacks,
  ) {
    this.container = container;
    this.callbacks = callbacks;

    this.mode = initialState.preferences.mode;
    this.ambiance = initialState.preferences.ambiance;
    this.cameraPreset = initialState.preferences.cameraPreset;
    this.themeId = initialState.preferences.themeId;
    this.activeCatId = initialState.preferences.activeCatId;
    this.catAccessory = initialState.preferences.catAccessory;
    this.placedDecorCount = initialState.placedDecor.length;

    this.audio.setEnabled(
      initialState.preferences.musicEnabled,
      initialState.preferences.sfxEnabled,
    );

    this.reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.onResizeBound = () => this.handleResize();
    this.onScrollBound = () => {
      this.canvasRect = null;
    };
    this.onVisibilityBound = () => {
      if (document.hidden) {
        this.isPointerDown = false;
        this.pointerMoved = false;
        this.renderer?.setAnimationLoop(null);
      } else {
        this.timer?.reset();
        this.fpsSamples = 0;
        this.fpsElapsed = 0;
        if (!this.disposed && !this.contextLost && this.renderer) {
          this.renderer.setAnimationLoop(() => this.tick());
        }
      }
    };
    this.onBlurBound = () => {
      this.isPointerDown = false;
      this.pointerMoved = false;
    };
    this.onPointerDownBound = (e) => this.handlePointerDown(e);
    this.onPointerMoveBound = (e) => this.handlePointerMove(e);
    this.onPointerUpBound = (e) => this.handlePointerUp(e);
    this.onPointerCancelBound = () => {
      this.isPointerDown = false;
      this.pointerMoved = false;
    };
    this.onContextLostBound = (e) => {
      e.preventDefault();
      this.contextLost = true;
      this.renderer?.setAnimationLoop(null);
      this.webglError = 'WebGL context lost. Reload or switch tabs to restore.';
      this.callbacks?.onWebglError?.(this.webglError);
      this.emitSnapshot(true);
    };
    this.onContextRestoredBound = () => {
      this.contextLost = false;
      this.webglError = null;
      this.timer?.reset();
      if (!this.disposed && this.renderer) {
        this.renderer.setAnimationLoop(() => this.tick());
      }
      this.emitSnapshot(true);
    };

    this.initScene(initialState);
    this.installDebugHandle();
  }

  private getTargetDpr(width: number): number {
    if (this.isSoftwareWebgl) return 1;
    return Math.min(window.devicePixelRatio || 1, width < 640 ? 1.5 : 2);
  }

  private getBloomScale(width: number): number {
    return width < 640 ? 4 : 2;
  }

  private initScene(initialState: CafeStorageState): void {
    try {
      const width = Math.max(1, this.container.clientWidth || window.innerWidth);
      const height = Math.max(1, this.container.clientHeight || window.innerHeight);

      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
        alpha: false,
      });
      try {
        const gl = renderer.getContext();
        const dbg = gl.getExtension('WEBGL_debug_renderer_info');
        const gpuName = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '') : '';
        this.isSoftwareWebgl = /swiftshader|llvmpipe|software/i.test(gpuName);
      } catch {
        this.isSoftwareWebgl = false;
      }
      const dpr = this.getTargetDpr(width);
      const renderW = this.isSoftwareWebgl ? Math.max(320, Math.round(width * SOFTWARE_RENDER_SCALE)) : width;
      const renderH = this.isSoftwareWebgl ? Math.max(200, Math.round(height * SOFTWARE_RENDER_SCALE)) : height;
      renderer.setPixelRatio(dpr);
      if (this.isSoftwareWebgl) {
        renderer.setSize(renderW, renderH, false);
      } else {
        renderer.setSize(width, height);
      }
      renderer.shadowMap.enabled = !this.isSoftwareWebgl;
      renderer.shadowMap.type = THREE.PCFShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = AMBIANCE_LIGHTING[this.ambiance].exposure;

      this.container.innerHTML = '';
      this.container.appendChild(renderer.domElement);
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.touchAction = 'none';
      this.renderer = renderer;
      this.canvasRect = renderer.domElement.getBoundingClientRect();

      const scene = new THREE.Scene();
      this.scene = scene;

      // Warm Studio IBL (PMREMGenerator + RoomEnvironment) for glossy porcelain, glass & brass reflections
      try {
        const pmrem = new THREE.PMREMGenerator(renderer);
        pmrem.compileEquirectangularShader();
        const roomEnv = new RoomEnvironment();
        const envTarget = pmrem.fromScene(roomEnv, 0.04);
        scene.environment = envTarget.texture;
        scene.environmentIntensity = AMBIANCE_LIGHTING[this.ambiance].envIntensity;
        roomEnv.dispose();
        pmrem.dispose();
        this.envRenderTarget = envTarget;
      } catch {
        // Fallback gracefully to direct lights if PMREM compilation is unavailable
      }

      const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 60);
      this.camera = camera;

      // Selective Soft Bloom post-processing on hardware GPUs (half-res desktop, quarter-res mobile);
      // software rasterizers render directly with ACES tone mapping.
      if (!this.isSoftwareWebgl) {
        try {
          const composer = new EffectComposer(renderer);
          composer.setPixelRatio(dpr);
          composer.setSize(width, height);
          const renderPass = new RenderPass(scene, camera);
          const bloomDiv = this.getBloomScale(width);
          const bloomW = Math.max(1, Math.floor(width / bloomDiv));
          const bloomH = Math.max(1, Math.floor(height / bloomDiv));
          const bloomPass = new UnrealBloomPass(
            new THREE.Vector2(bloomW, bloomH),
            AMBIANCE_LIGHTING[this.ambiance].bloomStrength,
            BLOOM_RADIUS,
            BLOOM_THRESHOLD,
          );
          bloomPass.setSize(bloomW, bloomH);
          const outputPass = new OutputPass();
          composer.addPass(renderPass);
          composer.addPass(bloomPass);
          composer.addPass(outputPass);
          this.composer = composer;
          this.renderPass = renderPass;
          this.bloomPass = bloomPass;
          this.outputPass = outputPass;
        } catch {
          this.composer = null;
          this.renderPass = null;
          this.bloomPass = null;
          this.outputPass = null;
        }
      }

      // Studio three-point lighting
      const hemi = new THREE.HemisphereLight('#FFFDF8', '#D6B89A', 1.35);
      const sun = new THREE.DirectionalLight('#FFF4DC', 2.05);
      sun.position.set(7.5, 10.5, 6.5);
      sun.castShadow = !this.isSoftwareWebgl;
      const shadowSize = width < 640 ? 512 : 1024;
      sun.shadow.mapSize.set(shadowSize, shadowSize);
      sun.shadow.camera.near = 1;
      sun.shadow.camera.far = 28;
      sun.shadow.camera.left = -7.5;
      sun.shadow.camera.right = 7.5;
      sun.shadow.camera.top = 7.5;
      sun.shadow.camera.bottom = -7.5;
      sun.shadow.bias = -0.0005;

      const fill = new THREE.DirectionalLight('#BAE6FD', 0.72);
      fill.position.set(-7, 5, 4);

      scene.add(hemi, sun, fill);
      this.hemiLight = hemi;
      this.sunLight = sun;
      this.fillLight = fill;

      const atlas = createKafeTextureAtlas();
      this.atlas = atlas;

      const themeSpec = getCafeTheme(initialState.preferences.themeId);
      const world = createCafeWorld(atlas, themeSpec);
      world.setPlacedDecor(initialState.placedDecor);
      scene.add(world.root);
      this.world = world;

      const vfx = createKafeVfxSystem(atlas);
      vfx.setSteamOrigin(world.steamOrigin);
      scene.add(vfx.group);
      this.vfx = vfx;

      // Mount active 3D cat
      const catSpec = getCatSpec(initialState.preferences.activeCatId);
      const catRig = createCatRig(catSpec, initialState.preferences.catAccessory);
      world.catMount.add(catRig.root);
      this.activeCatRig = catRig;

      // Apply initial ambiance & camera preset immediately (no jump on first frame)
      this.applyAmbianceInternal(this.ambiance);
      const preset = CAMERA_PRESETS[this.cameraPreset];
      camera.position.set(...preset.position);
      camera.fov = preset.fov;
      camera.updateProjectionMatrix();
      this.camTargetPos.set(...preset.position);
      this.camLookAtTarget.set(...preset.target);
      this.currentLookAt.set(...preset.target);
      this.targetFov = preset.fov;
      camera.lookAt(this.currentLookAt);

      // Pre-warm shaders before first animated frame
      try {
        renderer.compile(scene, camera);
      } catch {
        // Best-effort shader pre-warm
      }

      // Attach listeners
      window.addEventListener('resize', this.onResizeBound);
      window.addEventListener('scroll', this.onScrollBound, { passive: true, capture: true });
      window.addEventListener('blur', this.onBlurBound);
      document.addEventListener('visibilitychange', this.onVisibilityBound);
      if (typeof ResizeObserver !== 'undefined') {
        this.resizeObserver = new ResizeObserver(() => this.handleResize());
        this.resizeObserver.observe(this.container);
      }
      const canvas = renderer.domElement;
      canvas.addEventListener('pointerdown', this.onPointerDownBound);
      window.addEventListener('pointermove', this.onPointerMoveBound);
      window.addEventListener('pointerup', this.onPointerUpBound);
      window.addEventListener('pointercancel', this.onPointerCancelBound);
      canvas.addEventListener('webglcontextlost', this.onContextLostBound);
      canvas.addEventListener('webglcontextrestored', this.onContextRestoredBound);

      // THREE.Timer (r186 standard; replaces deprecated THREE.Clock)
      const timer = new THREE.Timer();
      timer.connect(document);
      this.timer = timer;

      this.totalTime = 0;
      renderer.setAnimationLoop(() => this.tick());

      this.emitSnapshot(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to initialize 3D café view.';
      this.webglError = msg;
      this.callbacks?.onWebglError?.(msg);
      this.emitSnapshot(true);
    }
  }

  private tick(): void {
    if (this.disposed || this.contextLost || !this.renderer || !this.scene || !this.camera || !this.timer) {
      return;
    }
    this.timer.update();
    const dt = Math.min(0.05, Math.max(0.001, this.timer.getDelta()));
    this.totalTime += dt;

    this.fpsSamples++;
    this.fpsElapsed += dt;
    if (this.fpsElapsed >= 0.5) {
      this.fps = Math.round(this.fpsSamples / this.fpsElapsed);
      this.fpsSamples = 0;
      this.fpsElapsed = 0;
    }

    this.updateCamera(dt);
    if (this.petBounceTimer > 0) {
      this.petBounceTimer = Math.max(0, this.petBounceTimer - dt);
    }
    const animTime = this.reducedMotion ? 0 : this.totalTime;
    const bounce = this.reducedMotion ? 0 : this.petBounceTimer;
    if (this.activeCatRig) {
      updateCatRig(this.activeCatRig, {
        time: animTime,
        petBounceTimer: bounce,
        dt: this.reducedMotion ? 0 : dt,
      });
    }
    this.world?.update(animTime, this.reducedMotion ? 0 : dt);
    this.vfx?.update(animTime, this.reducedMotion ? 0 : dt);

    if (this.composer) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }

    if (this.totalTime - this.lastSnapshotEmit >= 0.8) {
      this.lastSnapshotEmit = this.totalTime;
      this.emitSnapshot(false);
    }
  }

  private applyAmbianceInternal(ambiance: CafeAmbiance): void {
    this.ambiance = ambiance;
    const cfg = AMBIANCE_LIGHTING[ambiance];
    if (this.scene) {
      if (this.scene.background instanceof THREE.Color) {
        this.scene.background.set(cfg.bg);
      } else {
        this.scene.background = new THREE.Color(cfg.bg);
      }
      if (this.scene.fog instanceof THREE.Fog) {
        this.scene.fog.color.set(cfg.fogColor);
      } else {
        this.scene.fog = new THREE.Fog(cfg.fogColor, 18, 36);
      }
      this.scene.environmentIntensity = cfg.envIntensity;
    }
    if (this.renderer) {
      this.renderer.toneMappingExposure = cfg.exposure;
    }
    if (this.bloomPass) {
      this.bloomPass.strength = cfg.bloomStrength;
      this.bloomPass.radius = BLOOM_RADIUS;
      this.bloomPass.threshold = BLOOM_THRESHOLD;
    }
    if (this.hemiLight) {
      this.hemiLight.color.set(cfg.hemiSky);
      this.hemiLight.groundColor.set(cfg.hemiGround);
      this.hemiLight.intensity = cfg.hemiIntensity;
    }
    if (this.sunLight) {
      this.sunLight.color.set(cfg.sunColor);
      this.sunLight.intensity = cfg.sunIntensity;
      this.sunLight.position.set(...cfg.sunPos);
    }
    if (this.fillLight) {
      this.fillLight.color.set(cfg.fillColor);
      this.fillLight.intensity = cfg.fillIntensity;
    }
    this.world?.applyAmbiance(ambiance);
  }

  private updateCamera(dt: number): void {
    if (!this.camera) return;
    const damp = Math.min(1, dt * 5.2);
    this.orbitYaw = THREE.MathUtils.lerp(this.orbitYaw, this.targetOrbitYaw, damp);
    this.orbitPitch = THREE.MathUtils.lerp(this.orbitPitch, this.targetOrbitPitch, damp);

    const preset = CAMERA_PRESETS[this.cameraPreset];
    this.camLookAtTarget.set(...preset.target);
    this.currentLookAt.lerp(this.camLookAtTarget, damp);

    // Apply gentle clamped pointer-drag orbit around lookAt target
    const baseOffset = this.tempVec.set(
      preset.position[0] - preset.target[0],
      preset.position[1] - preset.target[1],
      preset.position[2] - preset.target[2],
    );
    const radius = baseOffset.length();
    const baseAzimuth = Math.atan2(baseOffset.x, baseOffset.z);
    const baseElevation = Math.asin(THREE.MathUtils.clamp(baseOffset.y / radius, -0.9, 0.9));

    const yaw = baseAzimuth + this.orbitYaw;
    const pitch = THREE.MathUtils.clamp(baseElevation + this.orbitPitch, 0.16, 1.05);

    this.camTargetPos.set(
      this.currentLookAt.x + radius * Math.cos(pitch) * Math.sin(yaw),
      this.currentLookAt.y + radius * Math.sin(pitch),
      this.currentLookAt.z + radius * Math.cos(pitch) * Math.cos(yaw),
    );

    this.camera.position.lerp(this.camTargetPos, damp);
    if (Math.abs(this.camera.fov - this.targetFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, this.targetFov, damp);
      this.camera.updateProjectionMatrix();
    }
    this.camera.lookAt(this.currentLookAt);
  }

  private handleResize(): void {
    if (!this.renderer || !this.camera) return;
    const width = Math.max(1, this.container.clientWidth || window.innerWidth);
    const height = Math.max(1, this.container.clientHeight || window.innerHeight);
    const dpr = this.getTargetDpr(width);
    this.renderer.setPixelRatio(dpr);
    if (this.isSoftwareWebgl) {
      const renderW = Math.max(320, Math.round(width * SOFTWARE_RENDER_SCALE));
      const renderH = Math.max(200, Math.round(height * SOFTWARE_RENDER_SCALE));
      this.renderer.setSize(renderW, renderH, false);
    } else {
      this.renderer.setSize(width, height);
    }
    if (this.composer) {
      this.composer.setPixelRatio(dpr);
      this.composer.setSize(width, height);
    }
    if (this.bloomPass) {
      const bloomDiv = this.getBloomScale(width);
      const bloomW = Math.max(1, Math.floor(width / bloomDiv));
      const bloomH = Math.max(1, Math.floor(height / bloomDiv));
      this.bloomPass.resolution.set(bloomW, bloomH);
      this.bloomPass.setSize(bloomW, bloomH);
    }
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.canvasRect = this.renderer.domElement.getBoundingClientRect();
  }

  private updateRaycasterFromEvent(e: PointerEvent, forceRefreshRect = false): boolean {
    if (!this.renderer || !this.camera || !this.activeCatRig) return false;
    if (forceRefreshRect || !this.canvasRect) {
      this.canvasRect = this.renderer.domElement.getBoundingClientRect();
    }
    const rect = this.canvasRect;
    if (rect.width <= 0 || rect.height <= 0) return false;
    this.pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hits = this.raycaster.intersectObject(this.activeCatRig.hitMesh, false);
    return hits.length > 0;
  }

  private handlePointerDown(e: PointerEvent): void {
    this.audio.unlock();
    this.isPointerDown = true;
    this.pointerMoved = false;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
    this.canvasRect = this.renderer?.domElement.getBoundingClientRect() ?? null;
  }

  private handlePointerMove(e: PointerEvent): void {
    if (this.isPointerDown) {
      const dx = e.clientX - this.lastPointerX;
      const dy = e.clientY - this.lastPointerY;
      if (Math.hypot(dx, dy) > 3) {
        this.pointerMoved = true;
      }
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
      // Gentle ±35° diorama orbit clamp
      const maxYaw = THREE.MathUtils.degToRad(35);
      this.targetOrbitYaw = THREE.MathUtils.clamp(this.targetOrbitYaw - dx * 0.0055, -maxYaw, maxYaw);
      this.targetOrbitPitch = THREE.MathUtils.clamp(this.targetOrbitPitch + dy * 0.004, -0.22, 0.34);
    } else if (this.renderer && e.target === this.renderer.domElement) {
      const now = performance.now();
      if (now - this.lastHoverRaycastAt >= 48) {
        this.lastHoverRaycastAt = now;
        const hoveringCat = this.updateRaycasterFromEvent(e);
        this.renderer.domElement.style.cursor = hoveringCat ? 'pointer' : 'grab';
      }
    }
  }

  private handlePointerUp(e: PointerEvent): void {
    if (!this.isPointerDown) return;
    this.isPointerDown = false;
    if (!this.pointerMoved && this.updateRaycasterFromEvent(e, true)) {
      this.petActiveCat();
    }
  }

  public syncFromStorage(state: CafeStorageState): void {
    this.mode = state.preferences.mode;
    this.audio.setEnabled(state.preferences.musicEnabled, state.preferences.sfxEnabled);

    if (state.preferences.ambiance !== this.ambiance) {
      this.applyAmbianceInternal(state.preferences.ambiance);
    }
    if (state.preferences.cameraPreset !== this.cameraPreset) {
      this.setCameraPreset(state.preferences.cameraPreset);
    }
    if (state.preferences.themeId !== this.themeId) {
      this.themeId = state.preferences.themeId;
      this.world?.applyTheme(getCafeTheme(this.themeId));
    }
    if (state.preferences.activeCatId !== this.activeCatId && this.world) {
      this.activeCatId = state.preferences.activeCatId;
      if (this.activeCatRig) disposeCatRig(this.activeCatRig);
      this.activeCatRig = createCatRig(
        getCatSpec(this.activeCatId),
        state.preferences.catAccessory,
      );
      this.world.catMount.add(this.activeCatRig.root);
      this.catAccessory = state.preferences.catAccessory;
    } else if (state.preferences.catAccessory !== this.catAccessory && this.activeCatRig) {
      this.catAccessory = state.preferences.catAccessory;
      setCatAccessory(this.activeCatRig, this.catAccessory);
    }

    this.placedDecorCount = state.placedDecor.length;
    this.world?.setPlacedDecor(state.placedDecor);
    this.emitSnapshot(true);
  }

  public setAmbiance(ambiance: CafeAmbiance): void {
    this.applyAmbianceInternal(ambiance);
    this.emitSnapshot(true);
  }

  public setCameraPreset(preset: CafeCameraPreset): void {
    this.cameraPreset = preset;
    this.targetFov = CAMERA_PRESETS[preset].fov;
    this.targetOrbitYaw = 0;
    this.targetOrbitPitch = 0;
    this.emitSnapshot(true);
  }

  public setCustomer(customer: CustomerSpec | null): void {
    this.customerMood = customer?.mood ?? 'waiting';
    this.world?.setCustomer(customer);
    this.emitSnapshot(true);
  }

  public triggerOrderSuccess(): void {
    this.customerMood = 'happy';
    this.world?.triggerCustomerJoy();
    if (this.world && this.vfx) {
      this.vfx.spawnStarBurst(this.world.counterSparkleAnchor, 18);
    }
    this.audio.playOrderSuccess();
    this.emitSnapshot(true);
  }

  public triggerOrderEncourage(): void {
    this.customerMood = 'encouraging';
    this.world?.triggerCustomerEncourage();
    this.audio.playOrderEncourage();
    this.emitSnapshot(true);
  }

  public triggerDecorUnlock(decorId: DecorId): void {
    this.world?.triggerDecorBounce(decorId);
    if (this.world && this.vfx) {
      const origin = this.world.getDecorWorldPosition(decorId, this.tempVec);
      this.vfx.spawnConfetti(origin, 32);
    }
    this.audio.playDecorUnlock();
  }

  public petActiveCat(): void {
    this.petBounceTimer = 1.05;
    this.lastPettedCatId = this.activeCatId;
    this.lastPetTimestamp = Date.now();
    if (this.world && this.vfx) {
      this.vfx.spawnHearts(this.world.catWorldAnchor, 7);
    }
    this.audio.playCatMeow();
    this.callbacks?.onCatPetted?.(this.activeCatId);
    this.emitSnapshot(true);
  }

  public playClickTone(pitchIdx = 0): void {
    this.audio.playClick(pitchIdx);
  }

  public getSnapshot(): CafeSnapshot {
    return {
      mode: this.mode,
      ambiance: this.ambiance,
      cameraPreset: this.cameraPreset,
      themeId: this.themeId,
      activeCatId: this.activeCatId,
      catAccessory: this.catAccessory,
      placedDecorCount: this.placedDecorCount,
      fps: this.fps,
      activeCustomerMood: this.customerMood,
      lastPettedCatId: this.lastPettedCatId,
      lastPetTimestamp: this.lastPetTimestamp,
      webglError: this.webglError,
    };
  }

  private emitSnapshot(force: boolean): void {
    if (!force && !this.callbacks?.onSnapshot) return;
    this.callbacks?.onSnapshot?.(this.getSnapshot());
  }

  private installDebugHandle(): void {
    const handle: KafeDebugHandle = {
      getSnapshot: () => this.getSnapshot(),
      setAmbiance: (ambiance) => this.setAmbiance(ambiance),
      setCameraPreset: (preset) => this.setCameraPreset(preset),
      petCat: () => this.petActiveCat(),
      getStats: () => {
        const info = this.renderer?.info;
        return {
          drawCalls: info?.render.calls ?? 0,
          triangles: info?.render.triangles ?? 0,
          geometries: info?.memory.geometries ?? 0,
          textures: info?.memory.textures ?? 0,
        };
      },
    };
    window.__KAFE_KUCING__ = handle;
  }

  public destroy(): void {
    if (this.disposed) return;
    this.disposed = true;

    window.removeEventListener('resize', this.onResizeBound);
    window.removeEventListener('scroll', this.onScrollBound, { capture: true });
    window.removeEventListener('blur', this.onBlurBound);
    this.canvasRect = null;
    document.removeEventListener('visibilitychange', this.onVisibilityBound);
    window.removeEventListener('pointermove', this.onPointerMoveBound);
    window.removeEventListener('pointerup', this.onPointerUpBound);
    window.removeEventListener('pointercancel', this.onPointerCancelBound);
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }

    if (this.renderer) {
      const canvas = this.renderer.domElement;
      canvas.removeEventListener('pointerdown', this.onPointerDownBound);
      canvas.removeEventListener('webglcontextlost', this.onContextLostBound);
      canvas.removeEventListener('webglcontextrestored', this.onContextRestoredBound);
      this.renderer.setAnimationLoop(null);
    }

    if (this.timer) {
      this.timer.disconnect();
      this.timer.dispose();
      this.timer = null;
    }

    if (this.activeCatRig) {
      disposeCatRig(this.activeCatRig);
      this.activeCatRig = null;
    }

    this.vfx?.dispose();
    this.vfx = null;

    this.world?.dispose();
    this.world = null;

    this.atlas?.dispose();
    this.atlas = null;

    if (this.bloomPass) {
      this.bloomPass.dispose();
      this.bloomPass = null;
    }
    if (this.outputPass) {
      this.outputPass.dispose();
      this.outputPass = null;
    }
    this.renderPass?.dispose();
    this.renderPass = null;
    if (this.composer) {
      this.composer.dispose();
      this.composer = null;
    }

    if (this.envRenderTarget) {
      if (this.scene && this.scene.environment === this.envRenderTarget.texture) {
        this.scene.environment = null;
      }
      this.envRenderTarget.dispose();
      this.envRenderTarget = null;
    }

    if (this.scene) {
      const geos = new Set<THREE.BufferGeometry>();
      const mats = new Set<THREE.Material>();
      const texs = new Set<THREE.Texture>();
      this.scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Sprite) {
          if (obj instanceof THREE.Mesh) geos.add(obj.geometry);
          const list = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const m of list) {
            mats.add(m);
            const rec = m as unknown as Record<string, unknown>;
            for (const key of ['map', 'emissiveMap', 'alphaMap', 'normalMap', 'roughnessMap']) {
              const val = rec[key];
              if (val instanceof THREE.Texture) texs.add(val);
            }
          }
        }
      });
      for (const g of geos) g.dispose();
      for (const m of mats) m.dispose();
      for (const t of texs) t.dispose();
      this.scene.clear();
      this.scene = null;
    }

    this.audio.dispose();

    if (this.renderer) {
      this.renderer.dispose();
      this.renderer.domElement.parentNode?.removeChild(this.renderer.domElement);
      this.renderer = null;
    }

    if (window.__KAFE_KUCING__) {
      delete window.__KAFE_KUCING__;
    }
  }
}
