import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { InitialKAudioEngine } from './audio';
import {
  createCarMesh,
  createPoliceCarMesh,
  disposeCarRig,
  updateCarPlate,
  updateCarVisuals,
  type CarVisualRig,
} from './carMesh';
import { getCarSpec, getPaintPreset } from './cars';
import { GamepadInputPoller } from './gamepad';
import { hasHeroGlbForCar, loadHeroGlbCarRig } from './glbCarLoader';
import {
  computeArcadeScore,
  computeRunStars,
  createInitialPhysicsState,
  resetCarToRoad,
  stepPhysics,
} from './physics';
import { PhotoModeController } from './photoMode';
import {
  getQualityProfile,
  resolveQualityTier,
  toLegacyQuality,
  type QualityProfile,
  type QualityTier,
} from './qualityTier';
import { TextureLibrary } from './textures';
import { generateTrack, getNextPaceNote, sampleTrackAtDistance } from './track';
import type {
  AssetLoadState,
  CameraMode,
  GamePhase,
  GameRunConfig,
  GraphicsQuality,
  HudSnapshot,
  InitialKCallbacks,
  InitialKDebugHandle,
  InputState,
  PhysicsState,
  RunCompletePayload,
  SceneWeather,
  TrackData,
  TrackSample,
} from './types';
import { VfxSystem } from './vfx';
import { buildWorld, type WorldBuildResult } from './worldMesh';

const SOFTWARE_RENDER_SCALE = 0.55;

const WEATHER_ENV_INTENSITY: Record<SceneWeather, number> = {
  day: 0.72,
  sunset: 0.68,
  night: 0.52,
  rain: 0.68,
};

const WEATHER_BLOOM_STRENGTH: Record<SceneWeather, number> = {
  day: 0.08,
  sunset: 0.12,
  night: 0.28,
  rain: 0.14,
};

function detectSoftwareWebGL(renderer: THREE.WebGLRenderer): boolean {
  try {
    const gl = renderer.getContext();
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    if (!dbg) return false;
    const gpu = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
    return /swiftshader|llvmpipe|software/i.test(gpu);
  } catch {
    return false;
  }
}

const CAMERA_CYCLE: CameraMode[] = ['chase-close', 'chase-far', 'hood', 'bumper', 'orbit'];
const FIXED_DT = 1 / 60;
const EMPTY_INPUT: InputState = {
  throttle: 0,
  brake: 0,
  steer: 0,
  drift: false,
  boost: false,
  lookBack: false,
};

export class InitialKSceneController {
  private readonly container: HTMLElement;
  private minimapCanvas: HTMLCanvasElement | null;
  private config: GameRunConfig;
  private readonly callbacks: InitialKCallbacks;

  private renderer: THREE.WebGLRenderer | null = null;
  private scene: THREE.Scene | null = null;
  private camera: THREE.PerspectiveCamera | null = null;
  private envRenderTarget: THREE.WebGLRenderTarget | null = null;
  private composer: EffectComposer | null = null;
  private composerRenderTarget: THREE.WebGLRenderTarget | null = null;
  private renderPass: RenderPass | null = null;
  private bloomPass: UnrealBloomPass | null = null;
  private outputPass: OutputPass | null = null;
  private lobbyKeyLight: THREE.DirectionalLight | null = null;
  private lobbyRimLight: THREE.DirectionalLight | null = null;
  private lobbyDrawerOffsetTarget = 0;
  private lobbyDrawerOffsetCurrent = 0;
  private isSoftwareRenderer = false;
  private timer: THREE.Timer | null = null;
  private textures: TextureLibrary | null = null;
  private world: WorldBuildResult | null = null;
  private playerRig: CarVisualRig | null = null;
  private policeRig: CarVisualRig | null = null;
  private vfx: VfxSystem | null = null;
  private readonly audio = new InitialKAudioEngine();
  private readonly gamepad = new GamepadInputPoller();
  private readonly photoModeCtrl = new PhotoModeController();
  private gamepadInput: InputState = { ...EMPTY_INPUT };
  private gamepadConnected = false;
  private gamepadName: string | null = null;
  private physicsAccumulator = 0;
  private trauma = 0;
  private assetLoadState: AssetLoadState = 'idle';
  private assetLoadProgress = 0;
  private usingHeroGlb = false;
  private carLoadSeq = 0;
  private gateStreak = 0;
  private qualityTier: QualityTier = 'high';
  private qualityProfile: QualityProfile = getQualityProfile('high', false);
  private prePhotoPhase: GamePhase | null = null;

  private track: TrackData;
  private physics: PhysicsState;
  private phase: GamePhase = 'lobby';
  private cameraMode: CameraMode = 'chase-close';
  private countdownTimer = 0;
  private lastCountdownShown = 0;
  private lobbyAngle = 0;
  private nightFactor = 0.45;
  private webglError: string | null = null;
  private disposed = false;

  private keyboardInput: InputState = { ...EMPTY_INPUT };
  private virtualInput: InputState = { ...EMPTY_INPUT };
  private keyState = new Set<string>();

  private lastSnapshotAt = 0;
  private lastFpsAt = 0;
  private fpsFrames = 0;
  private currentFps = 60;
  private lowFpsWindows = 0;
  private adaptiveStepDownApplied = false;
  private lastPassedGateCount = 0;
  private lastGuardrailHits = 0;
  private shakeTimer = 0;
  private shakeIntensity = 0;
  private reducedMotion = false;
  private runReported = false;
  private activeQuality: 'low' | 'medium' | 'high' = 'medium';

  // Reusable scratch objects (zero per-frame allocations)
  private readonly tmpPos = new THREE.Vector3();
  private readonly tmpRight = new THREE.Vector3();
  private readonly tmpUp = new THREE.Vector3();
  private readonly tmpFwd = new THREE.Vector3();
  private readonly tmpCarFwd = new THREE.Vector3();
  private readonly tmpCarRight = new THREE.Vector3();
  private readonly tmpPRight = new THREE.Vector3();
  private readonly tmpAxisY = new THREE.Vector3(0, 1, 0);
  private readonly tmpCamTarget = new THREE.Vector3();
  private readonly tmpCamPos = new THREE.Vector3();
  private readonly tmpLookAt = new THREE.Vector3();
  private readonly tmpViewDir = new THREE.Vector3();
  private readonly tmpCamRight = new THREE.Vector3();
  private readonly tmpQuat = new THREE.Quaternion();
  private readonly tmpYawQuat = new THREE.Quaternion();
  private readonly tmpBasisRight = new THREE.Vector3();
  private readonly tmpBasisUp = new THREE.Vector3();
  private readonly tmpBasisNegFwd = new THREE.Vector3();
  private readonly tmpBasisMat = new THREE.Matrix4();
  private readonly smoothCamPos = new THREE.Vector3();
  private readonly smoothLookAt = new THREE.Vector3();
  private camInitialized = false;

  private resizeObserver: ResizeObserver | null = null;
  private mediaMotionQuery: MediaQueryList | null = null;

  constructor(
    container: HTMLElement,
    minimapCanvas: HTMLCanvasElement | null,
    initialConfig: GameRunConfig,
    callbacks: InitialKCallbacks = {}
  ) {
    this.container = container;
    this.minimapCanvas = minimapCanvas;
    this.config = { ...initialConfig };
    this.callbacks = callbacks;

    this.qualityTier = resolveQualityTier(this.config.graphics);
    this.qualityProfile = getQualityProfile(this.qualityTier, false);
    this.activeQuality = toLegacyQuality(this.qualityTier);
    this.track = generateTrack(this.config.trackLength, this.config.difficulty);
    this.physics = createInitialPhysicsState(this.track);

    if (typeof window !== 'undefined' && window.matchMedia) {
      this.mediaMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      this.reducedMotion = this.mediaMotionQuery.matches;
      this.mediaMotionQuery.addEventListener?.('change', this.onMotionPrefChange);
    }

    this.initRenderer();
    this.bindEvents();
    this.installDebugHandle();
    this.emitSnapshot(true);
  }

  private initRenderer(): void {
    try {
      const width = Math.max(320, this.container.clientWidth || 800);
      const height = Math.max(240, this.container.clientHeight || 480);

      const renderer = new THREE.WebGLRenderer({
        antialias: this.qualityProfile.antialias,
        powerPreference: 'high-performance',
        alpha: false,
      });
      this.isSoftwareRenderer = detectSoftwareWebGL(renderer);
      this.qualityProfile = getQualityProfile(this.qualityTier, this.isSoftwareRenderer);
      const initW = this.isSoftwareRenderer ? Math.max(320, Math.round(width * SOFTWARE_RENDER_SCALE)) : width;
      const initH = this.isSoftwareRenderer ? Math.max(200, Math.round(height * SOFTWARE_RENDER_SCALE)) : height;
      const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
      renderer.setPixelRatio(
        this.isSoftwareRenderer ? 1 : Math.min(dpr, this.qualityProfile.pixelRatioCap)
      );
      renderer.setSize(initW, initH, false);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 0.94;
      renderer.shadowMap.enabled = this.qualityProfile.shadowsEnabled;
      renderer.shadowMap.type = THREE.PCFShadowMap;

      const canvas = renderer.domElement;
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      canvas.style.display = 'block';
      canvas.setAttribute('aria-hidden', 'true');
      canvas.addEventListener('webglcontextlost', this.onWebglContextLost, false);
      canvas.addEventListener('webglcontextrestored', this.onWebglContextRestored, false);

      this.container.appendChild(canvas);
      this.photoModeCtrl.attach(canvas);
      this.renderer = renderer;

      const scene = new THREE.Scene();
      scene.background = new THREE.Color('#0f172a');
      this.scene = scene;

      // Procedural Studio/Sky IBL (PMREMGenerator + RoomEnvironment) for glossy clearcoat reflections!
      try {
        const pmrem = new THREE.PMREMGenerator(renderer);
        pmrem.compileEquirectangularShader();
        const roomEnv = new RoomEnvironment();
        this.envRenderTarget = pmrem.fromScene(roomEnv, 0.04);
        scene.environment = this.envRenderTarget.texture;
        scene.environmentIntensity = WEATHER_ENV_INTENSITY[this.config.scene];
        roomEnv.dispose();
        pmrem.dispose();
      } catch {
        // Fallback gracefully if PMREM fails on restricted WebGL context
      }

      // Dedicated warm key + cool/magenta rim lights for flattering lobby car hero framing
      const lobbyKey = new THREE.DirectionalLight(0xfff1dc, 2.35);
      lobbyKey.name = 'lobby-key-light';
      const lobbyRim = new THREE.DirectionalLight(0xa5c8ff, 1.35);
      lobbyRim.name = 'lobby-rim-light';
      scene.add(lobbyKey, lobbyKey.target, lobbyRim, lobbyRim.target);
      this.lobbyKeyLight = lobbyKey;
      this.lobbyRimLight = lobbyRim;

      const camera = new THREE.PerspectiveCamera(62, width / height, 0.35, 1300);
      this.camera = camera;

      const timer = new THREE.Timer();
      timer.connect(document);
      this.timer = timer;

      const maxAniso = renderer.capabilities.getMaxAnisotropy?.() ?? 4;
      this.textures = new TextureLibrary(maxAniso);

      this.rebuildWorld();
      this.rebuildPlayerCar();
      this.rebuildPoliceCar();
      this.rebuildVfx();
      this.rebuildComposer(width, height);
      this.applyEnvironmentAndBloom(this.config.scene);

      // Immediate first placement
      this.syncVehicleTransforms(0.016);
      this.updateCamera(0.016, true);

      // Pre-warm shaders before first animated frame to prevent race-start stutter
      try {
        renderer.compile(scene, camera);
      } catch {
        // Best-effort shader pre-warm
      }

      renderer.setAnimationLoop(this.tick);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'WebGL tidak disokong pada peranti ini / WebGL is not available on this device.';
      this.webglError = message;
      this.callbacks.onWebglError?.(message);
    }
  }

  private rebuildWorld(): void {
    if (!this.scene || !this.textures) return;
    if (this.world) {
      this.scene.remove(this.world.group);
      this.world.dispose();
      this.world = null;
    }
    this.textures.clearGateTextures();
    const world = buildWorld(
      this.track,
      this.textures,
      this.config.mode,
      this.activeQuality,
      this.config.scene,
      {
        shadowsEnabled: this.qualityProfile.shadowsEnabled,
        shadowMapSize: this.qualityProfile.shadowMapSize,
        roadShaderEnabled: this.qualityProfile.roadShaderEnabled,
      }
    );
    this.scene.add(world.group);
    this.nightFactor = world.setWeather(this.config.scene);
    this.world = world;
    this.applyEnvironmentAndBloom(this.config.scene);
  }

  private applyEnvironmentAndBloom(weather: SceneWeather): void {
    if (this.scene) {
      this.scene.environmentIntensity = WEATHER_ENV_INTENSITY[weather];
    }
    if (this.bloomPass) {
      this.bloomPass.strength = WEATHER_BLOOM_STRENGTH[weather];
    }
    if (this.lobbyKeyLight && this.lobbyRimLight) {
      if (weather === 'sunset') {
        this.lobbyKeyLight.color.set('#ffe4c4');
        this.lobbyKeyLight.intensity = 0.92;
        this.lobbyRimLight.color.set('#e9d5ff');
        this.lobbyRimLight.intensity = 0.42;
      } else if (weather === 'night') {
        this.lobbyKeyLight.color.set('#dbeafe');
        this.lobbyKeyLight.intensity = 0.78;
        this.lobbyRimLight.color.set('#fdba74');
        this.lobbyRimLight.intensity = 0.6;
      } else if (weather === 'rain') {
        this.lobbyKeyLight.color.set('#e2e8f0');
        this.lobbyKeyLight.intensity = 0.82;
        this.lobbyRimLight.color.set('#7dd3fc');
        this.lobbyRimLight.intensity = 0.42;
      } else {
        this.lobbyKeyLight.color.set('#fff8eb');
        this.lobbyKeyLight.intensity = 0.88;
        this.lobbyRimLight.color.set('#93c5fd');
        this.lobbyRimLight.intensity = 0.34;
      }
    }
  }

  private disposeComposer(): void {
    this.renderPass?.dispose?.();
    this.bloomPass?.dispose?.();
    this.outputPass?.dispose?.();
    this.composerRenderTarget?.dispose();
    this.composer?.dispose?.();
    this.renderPass = null;
    this.bloomPass = null;
    this.outputPass = null;
    this.composerRenderTarget = null;
    this.composer = null;
  }

  private rebuildComposer(width: number, height: number): void {
    this.disposeComposer();
    if (!this.renderer || !this.scene || !this.camera) return;
    // Hardware GPUs get full EffectComposer + quarter-res selective bloom;
    // Lite tier or software rasterizers (SwiftShader/llvmpipe CI) fall back to crisp direct ACES rendering.
    if (!this.qualityProfile.bloomEnabled || this.isSoftwareRenderer || this.adaptiveStepDownApplied) return;

    try {
      const rt = new THREE.WebGLRenderTarget(width, height, {
        type: THREE.HalfFloatType,
      });
      const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
      const pr =
        this.isSoftwareRenderer || this.adaptiveStepDownApplied
          ? 1
          : Math.min(dpr, this.qualityProfile.pixelRatioCap);
      const qW = Math.max(1, Math.floor(width / 4));
      const qH = Math.max(1, Math.floor(height / 4));
      const composer = new EffectComposer(this.renderer, rt);
      composer.setPixelRatio(pr);
      composer.setSize(width, height);

      const renderPass = new RenderPass(this.scene, this.camera);
      // Threshold 1.58 ensures ONLY true HDR emissives (>1.6) bloom — zero clearcoat/guardrail flare!
      // Quarter-res Gaussian blur is visually indistinguishable and 4x faster on mobile & SwiftShader.
      const bloomPass = new UnrealBloomPass(
        new THREE.Vector2(qW, qH),
        WEATHER_BLOOM_STRENGTH[this.config.scene],
        0.34,
        1.58
      );
      const outputPass = new OutputPass();

      composer.addPass(renderPass);
      composer.addPass(bloomPass);
      composer.addPass(outputPass);
      bloomPass.setSize(qW, qH);

      this.composerRenderTarget = rt;
      this.renderPass = renderPass;
      this.bloomPass = bloomPass;
      this.outputPass = outputPass;
      this.composer = composer;
    } catch {
      // Graceful fallback to direct renderer.render when HalfFloat / composer isn't supported
      this.disposeComposer();
    }
  }

  private rebuildPlayerCar(): void {
    if (!this.scene || !this.textures) return;
    const seq = ++this.carLoadSeq;
    if (this.playerRig) {
      this.scene.remove(this.playerRig.root);
      disposeCarRig(this.playerRig);
      this.playerRig = null;
    }
    const spec = getCarSpec(this.config.carId);
    const paint = getPaintPreset(this.config.paintId);
    // Instant procedural hero car first so Lite mode & initial frame appear in <100ms
    const procRig = createCarMesh(spec, paint, this.config.plateText, this.textures);
    this.scene.add(procRig.root);
    this.playerRig = procRig;
    this.usingHeroGlb = false;
    this.syncVehicleTransforms(0.016);

    if (!this.qualityProfile.useHeroGlb || !hasHeroGlbForCar(spec.id)) {
      this.assetLoadState = 'idle';
      this.assetLoadProgress = 100;
      this.emitSnapshot(true);
      return;
    }

    this.assetLoadState = 'loading';
    this.assetLoadProgress = 10;
    this.emitSnapshot(true);

    const targetPlate = this.config.plateText;
    const texLib = this.textures;
    void loadHeroGlbCarRig(spec, paint, targetPlate, texLib, (pct) => {
      if (this.disposed || seq !== this.carLoadSeq) return;
      this.assetLoadProgress = pct;
      this.emitSnapshot(false);
    })
      .then((glbRig) => {
        if (this.disposed || seq !== this.carLoadSeq || !this.scene || !this.qualityProfile.useHeroGlb) {
          disposeCarRig(glbRig);
          return;
        }
        if (this.playerRig) {
          this.scene.remove(this.playerRig.root);
          disposeCarRig(this.playerRig);
        }
        this.scene.add(glbRig.root);
        this.playerRig = glbRig;
        this.usingHeroGlb = true;
        this.assetLoadState = 'ready';
        this.assetLoadProgress = 100;
        this.syncVehicleTransforms(0.016);
        this.emitSnapshot(true);
      })
      .catch(() => {
        if (this.disposed || seq !== this.carLoadSeq) return;
        this.assetLoadState = 'fallback';
        this.assetLoadProgress = 100;
        this.usingHeroGlb = false;
        this.emitSnapshot(true);
      });
  }

  private rebuildPoliceCar(): void {
    if (!this.scene || !this.textures) return;
    if (this.policeRig) {
      this.scene.remove(this.policeRig.root);
      disposeCarRig(this.policeRig);
      this.policeRig = null;
    }
    const rig = createPoliceCarMesh(this.textures);
    rig.root.visible = this.config.mode === 'pursuit' && this.phase !== 'lobby';
    this.scene.add(rig.root);
    this.policeRig = rig;
  }

  private rebuildVfx(): void {
    if (!this.scene || !this.textures) return;
    if (this.vfx) {
      this.scene.remove(this.vfx.group);
      this.vfx.dispose();
      this.vfx = null;
    }
    const vfx = new VfxSystem(this.textures, this.activeQuality);
    this.scene.add(vfx.group);
    this.vfx = vfx;
  }

  private onMotionPrefChange = (e: MediaQueryListEvent): void => {
    this.reducedMotion = e.matches;
  };

  private onWebglContextLost = (e: Event): void => {
    e.preventDefault();
    this.webglError = 'Sambungan WebGL terputus / WebGL context lost.';
    this.renderer?.setAnimationLoop(null);
    this.callbacks.onWebglError?.(this.webglError);
    this.emitSnapshot(true);
  };

  private onWebglContextRestored = (): void => {
    this.webglError = null;
    this.timer?.reset();
    this.renderer?.setAnimationLoop(this.tick);
    this.emitSnapshot(true);
  };

  private onResize = (): void => {
    if (this.disposed || !this.renderer || !this.camera) return;
    const width = Math.max(240, this.container.clientWidth || 800);
    const height = Math.max(200, this.container.clientHeight || 480);
    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    const pr =
      this.isSoftwareRenderer || this.adaptiveStepDownApplied
        ? 1
        : Math.min(dpr, this.qualityProfile.pixelRatioCap);
    const renderW = this.isSoftwareRenderer ? Math.max(320, Math.round(width * SOFTWARE_RENDER_SCALE)) : width;
    const renderH = this.isSoftwareRenderer ? Math.max(200, Math.round(height * SOFTWARE_RENDER_SCALE)) : height;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(pr);
    this.renderer.setSize(renderW, renderH, false);
    if (this.composer) {
      this.composer.setPixelRatio(pr);
      this.composer.setSize(width, height);
    }
    if (this.bloomPass) {
      this.bloomPass.setSize(Math.max(1, Math.floor(width / 4)), Math.max(1, Math.floor(height / 4)));
    }
  };

  private isInputElementFocused(): boolean {
    const el = document.activeElement;
    if (!el) return false;
    const tag = el.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (el as HTMLElement).isContentEditable;
  }

  private onKeyDown = (e: KeyboardEvent): void => {
    if (this.disposed) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    this.audio.unlock();

    if (this.isInputElementFocused()) return;

    const code = e.code;
    const isGameKey =
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight' ||
      code === 'Space' ||
      code === 'KeyW' ||
      code === 'KeyA' ||
      code === 'KeyS' ||
      code === 'KeyD' ||
      code === 'ShiftLeft' ||
      code === 'ShiftRight' ||
      code === 'KeyB' ||
      code === 'KeyC' ||
      code === 'KeyR' ||
      code === 'KeyP' ||
      code === 'Escape';

    if (!isGameKey) return;

    if (this.phase === 'countdown' || this.phase === 'racing') {
      e.preventDefault();
    }

    if (code === 'Escape' || code === 'KeyP') {
      if (this.phase === 'racing' || this.phase === 'countdown') {
        this.pause();
      } else if (this.phase === 'paused') {
        this.resume();
      }
      return;
    }

    if (code === 'KeyC' && !e.repeat) {
      if (this.phase === 'racing' || this.phase === 'countdown') {
        this.cycleCamera();
      }
      return;
    }

    if (code === 'KeyR' && !e.repeat) {
      if (this.phase === 'racing') {
        this.resetCar();
      }
      return;
    }

    this.keyState.add(code);
    this.recomputeKeyboardInput();
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.keyState.delete(e.code);
    this.recomputeKeyboardInput();
  };

  private onWindowBlur = (): void => {
    this.keyState.clear();
    this.keyboardInput = { ...EMPTY_INPUT };
    this.virtualInput = { ...EMPTY_INPUT };
  };

  private onVisibilityChange = (): void => {
    if (document.hidden) {
      this.onWindowBlur();
      this.renderer?.setAnimationLoop(null);
    } else {
      this.timer?.reset();
      this.physicsAccumulator = 0;
      this.lastFpsAt = performance.now();
      this.fpsFrames = 0;
      this.lowFpsWindows = 0;
      if (!this.disposed && !this.webglError) {
        this.renderer?.setAnimationLoop(this.tick);
      }
    }
  };

  private recomputeKeyboardInput(): void {
    const ks = this.keyState;
    const up = ks.has('KeyW') || ks.has('ArrowUp');
    const down = ks.has('KeyS') || ks.has('ArrowDown');
    const left = ks.has('KeyA') || ks.has('ArrowLeft');
    const right = ks.has('KeyD') || ks.has('ArrowRight');
    this.keyboardInput = {
      throttle: up ? 1 : 0,
      brake: down ? 1 : 0,
      steer: (right ? 1 : 0) - (left ? 1 : 0),
      drift: ks.has('Space'),
      boost: ks.has('ShiftLeft') || ks.has('ShiftRight'),
      lookBack: ks.has('KeyB'),
    };
  }

  private getMergedInput(): InputState {
    const k = this.keyboardInput;
    const v = this.virtualInput;
    const g = this.gamepadInput;
    let steer = k.steer;
    if (Math.abs(v.steer) > Math.abs(steer)) steer = v.steer;
    if (Math.abs(g.steer) > Math.abs(steer)) steer = g.steer;
    return {
      throttle: Math.max(k.throttle, v.throttle, g.throttle),
      brake: Math.max(k.brake, v.brake, g.brake),
      steer: Math.max(-1, Math.min(1, steer)),
      drift: k.drift || v.drift || g.drift,
      boost: k.boost || v.boost || g.boost,
      lookBack: k.lookBack || v.lookBack || g.lookBack,
    };
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.onResize);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onWindowBlur);
    document.addEventListener('visibilitychange', this.onVisibilityChange);
    this.gamepad.bind();

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.onResize());
      this.resizeObserver.observe(this.container);
    }
  }

  private setPhase(next: GamePhase): void {
    if (this.phase === next) return;
    this.phase = next;
    this.callbacks.onPhaseChange?.(next);
    this.emitSnapshot(true);
  }

  private tick = (timestamp?: number): void => {
    if (this.disposed || !this.renderer || !this.scene || !this.camera || !this.timer) return;

    this.timer.update(timestamp);
    const rawDt = this.timer.getDelta();
    const dt = Math.min(0.05, Math.max(0.001, rawDt || 0.016));

    // Poll Gamepad API (Triple-Input Parity)
    const gp = this.gamepad.poll();
    this.gamepadInput = gp.input;
    this.gamepadConnected = gp.connected;
    this.gamepadName = gp.name;
    if (gp.cycleCameraPressed && (this.phase === 'racing' || this.phase === 'countdown')) {
      this.cycleCamera();
    }
    if (gp.pausePressed) {
      if (this.phase === 'racing' || this.phase === 'countdown') this.pause();
      else if (this.phase === 'paused') this.resume();
    }

    // FPS tracking
    this.fpsFrames++;
    const now = performance.now();
    if (now - this.lastFpsAt >= 500) {
      this.currentFps = Math.round((this.fpsFrames * 1000) / Math.max(1, now - this.lastFpsAt));
      this.fpsFrames = 0;
      this.lastFpsAt = now;

      if (
        !this.adaptiveStepDownApplied &&
        this.phase === 'racing' &&
        this.config.graphics === 'auto' &&
        !this.isSoftwareRenderer
      ) {
        if (this.currentFps < 24) {
          this.lowFpsWindows++;
          if (this.lowFpsWindows >= 5) {
            this.adaptiveStepDownApplied = true;
            this.disposeComposer();
            this.renderer.shadowMap.enabled = false;
            this.renderer.setPixelRatio(1);
            this.onResize();
          }
        } else {
          this.lowFpsWindows = 0;
        }
      } else if (this.phase !== 'racing') {
        this.lowFpsWindows = 0;
      }
    }

    if (this.phase === 'lobby') {
      this.lobbyAngle += dt * (this.reducedMotion ? 0.14 : 0.42);
    } else if (this.phase === 'countdown') {
      this.countdownTimer -= dt;
      const step = Math.max(0, Math.ceil(this.countdownTimer));
      if (step !== this.lastCountdownShown && step >= 1 && step <= 3) {
        this.lastCountdownShown = step;
        this.audio.playCountdown(step, this.config.sfxEnabled);
        this.emitSnapshot(true);
      }
      if (this.countdownTimer <= 0) {
        this.countdownTimer = 0;
        this.audio.playCountdown(0, this.config.sfxEnabled);
        this.setPhase('racing');
      }
    } else if (this.phase === 'racing') {
      const car = getCarSpec(this.config.carId);
      const input = this.getMergedInput();
      this.physicsAccumulator = Math.min(this.physicsAccumulator + dt, FIXED_DT * 4);
      while (this.physicsAccumulator >= FIXED_DT) {
        this.physics = stepPhysics(this.physics, this.track, car, this.config, input, FIXED_DT);
        this.physicsAccumulator -= FIXED_DT;
      }

      // Subtle kerb rumble trauma
      if (this.physics.surface === 'kerb' && this.physics.speedKmh > 30 && !this.reducedMotion) {
        this.trauma = Math.min(1, this.trauma + dt * 0.45);
      }

      // Guardrail hit audio + trauma^2 camera shake
      if (this.physics.guardrailHits > this.lastGuardrailHits) {
        this.lastGuardrailHits = this.physics.guardrailHits;
        this.audio.playGuardrailHit(this.config.sfxEnabled, this.physics.lastGuardrailSide);
        if (!this.reducedMotion) {
          this.trauma = Math.min(1, this.trauma + 0.62);
          this.shakeTimer = 0.28;
          this.shakeIntensity = 0.42;
        }
      }

      // Turbo Sifir gate feedback starburst + ascending semitone combo chime
      if (this.physics.passedGateIds.length > this.lastPassedGateCount) {
        this.lastPassedGateCount = this.physics.passedGateIds.length;
        const result = this.physics.lastGateResult;
        if (result) {
          if (result.correct) {
            this.gateStreak += 1;
            if (!this.reducedMotion) this.trauma = Math.min(1, this.trauma + 0.32);
          } else {
            this.gateStreak = 0;
          }
          this.audio.playGateResult(result.correct, this.config.sfxEnabled, this.gateStreak);
          if (this.vfx && this.world) {
            const gm = this.world.gateMarkers.find((m) => m.gate.id === result.gateId);
            if (gm) {
              this.vfx.triggerGateBurst(gm.pos, result.correct);
            } else {
              this.vfx.triggerGateBurst(this.tmpPos, result.correct);
            }
          }
        }
      }

      if (this.physics.busted) {
        this.audio.playBusted(this.config.sfxEnabled);
        this.setPhase('busted');
        this.reportRunComplete('busted');
      } else if (this.physics.finished) {
        this.audio.playFinish(this.config.sfxEnabled);
        this.setPhase('finished');
        this.reportRunComplete('finished');
      }
    }

    // Update vehicle visual poses & effects
    const simVisualDt = this.phase === 'racing' ? dt * this.physics.gateTimeScale : dt;
    this.syncVehicleTransforms(simVisualDt);
    this.photoModeCtrl.update(dt, false);
    this.updateCamera(dt, false);
    this.world?.updateShadowTarget(this.tmpPos);
    this.world?.update(simVisualDt, this.camera.position);

    if (this.vfx) {
      this.camera.getWorldDirection(this.tmpFwd);
      this.vfx.update({
        dt: simVisualDt,
        scene: this.config.scene,
        carPos: this.tmpPos,
        carRight: this.tmpCarRight,
        carForward: this.tmpCarFwd,
        carUp: this.tmpUp,
        cameraPos: this.camera.position,
        cameraForward: this.tmpFwd,
        speedKmh: this.physics.speedKmh,
        isDrifting: this.phase === 'racing' && this.physics.isDrifting,
        driftCombo: this.physics.driftCombo,
        isBoosting: this.phase === 'racing' && this.physics.isBoosting,
        hitSparkTimer: this.physics.hitSparkTimer,
        lastGuardrailSide: this.physics.lastGuardrailSide,
        reducedMotion: this.reducedMotion,
        motionBlur: this.config.motionBlur,
      });
    }

    this.audio.update(
      {
        active: this.phase === 'racing',
        rpm: this.physics.rpm,
        gear: this.physics.gear,
        speedKmh: this.physics.speedKmh,
        isDrifting: this.physics.isDrifting,
        driftAngle: this.physics.driftAngle,
        isBoosting: this.physics.isBoosting,
        isPursuit: this.config.mode === 'pursuit',
        policeDistanceM: this.physics.policeDistanceM,
        policeLateralOffset: this.physics.policeLateral - this.physics.lateral,
        sfxEnabled: this.config.sfxEnabled,
        musicEnabled: this.config.musicEnabled,
        timeScale: this.phase === 'racing' ? this.physics.gateTimeScale : 1,
      },
      dt
    );

    this.drawMinimap();
    if (this.composer) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }

    // Emit HUD snapshots ~20Hz during racing, slower in lobby
    const interval = this.phase === 'racing' || this.phase === 'countdown' ? 50 : 250;
    if (now - this.lastSnapshotAt >= interval) {
      this.emitSnapshot(false);
    }
  };

  private fillBasisFromSample(sample: TrackSample, outMat: THREE.Matrix4): THREE.Matrix4 {
    this.tmpBasisRight.set(sample.right[0], sample.right[1], sample.right[2]).normalize();
    this.tmpBasisUp.set(sample.up[0], sample.up[1], sample.up[2]).normalize();
    this.tmpBasisNegFwd.set(-sample.tangent[0], -sample.tangent[1], -sample.tangent[2]).normalize();
    return outMat.makeBasis(this.tmpBasisRight, this.tmpBasisUp, this.tmpBasisNegFwd);
  }

  private syncVehicleTransforms(dt: number): void {
    // During lobby showcase, park the hero car along the scenic opening overlook (s=110)
    // so lush tropical trees, W-beam guardrails, streetlights & Genting ridges frame behind it!
    const visualS =
      this.phase === 'lobby'
        ? Math.min(110, this.track.totalLengthM * 0.05)
        : this.physics.s;
    const sample = sampleTrackAtDistance(this.track, visualS);
    this.tmpRight.set(sample.right[0], sample.right[1], sample.right[2]).normalize();
    this.tmpUp.set(sample.up[0], sample.up[1], sample.up[2]).normalize();
    this.tmpFwd.set(sample.tangent[0], sample.tangent[1], sample.tangent[2]).normalize();

    this.tmpPos
      .set(sample.pos[0], sample.pos[1], sample.pos[2])
      .addScaledVector(this.tmpRight, this.physics.lateral);

    const basis = this.fillBasisFromSample(sample, this.tmpBasisMat);
    this.tmpQuat.setFromRotationMatrix(basis);

    // Apply heading offset + arcade drift yaw around track UP axis
    const totalYaw = -(this.physics.headingOffset + this.physics.driftAngle * 0.45);
    this.tmpYawQuat.setFromAxisAngle(this.tmpAxisY, totalYaw);
    this.tmpQuat.multiply(this.tmpYawQuat);

    this.tmpCarFwd.set(0, 0, -1).applyQuaternion(this.tmpQuat).normalize();
    this.tmpCarRight.set(1, 0, 0).applyQuaternion(this.tmpQuat).normalize();

    if (this.playerRig) {
      this.playerRig.root.position.copy(this.tmpPos);
      this.playerRig.root.quaternion.copy(this.tmpQuat);
      const mergedInput = this.getMergedInput();
      updateCarVisuals(this.playerRig, {
        wheelSteerAngle: this.physics.wheelSteerAngle,
        wheelSpinAngle: this.physics.wheelSpinAngle,
        brake: this.phase === 'racing' ? mergedInput.brake : 0,
        isBoosting: this.phase === 'racing' && this.physics.isBoosting,
        nightFactor: this.nightFactor,
        bodyRoll: -this.physics.bodyRoll,
        bodyPitch: this.physics.bodyPitch,
        dt,
      });
    }

    if (this.policeRig) {
      const showPolice = this.config.mode === 'pursuit' && this.phase !== 'lobby';
      this.policeRig.root.visible = showPolice;
      if (showPolice) {
        const policeS = Math.max(0, this.physics.s - this.physics.policeDistanceM);
        const visualGap = this.physics.s - policeS;
        const pSample = sampleTrackAtDistance(this.track, policeS);
        const pRight = this.tmpPRight.set(pSample.right[0], pSample.right[1], pSample.right[2]).normalize();
        // Keep pursuing police car flanked out of the chase-camera centerline when close/at launch
        let effectivePoliceLat = this.physics.policeLateral;
        if (visualGap < 18) {
          const blend = 1 - Math.max(0, visualGap) / 18;
          const flankSide = this.physics.lateral > 0.6 ? -1 : 1;
          const targetFlank = flankSide * Math.min(pSample.roadHalfWidth - 1.9, 3.6);
          effectivePoliceLat = THREE.MathUtils.lerp(
            this.physics.policeLateral,
            targetFlank,
            Math.max(0.65, blend)
          );
        }
        this.policeRig.root.position
          .set(pSample.pos[0], pSample.pos[1], pSample.pos[2])
          .addScaledVector(pRight, effectivePoliceLat);
        this.policeRig.root.quaternion.setFromRotationMatrix(
          this.fillBasisFromSample(pSample, this.tmpBasisMat)
        );
        updateCarVisuals(this.policeRig, {
          wheelSteerAngle: 0,
          wheelSpinAngle: this.physics.wheelSpinAngle,
          brake: 0,
          isBoosting: false,
          nightFactor: this.nightFactor,
          dt,
        });
      }
    }
  }

  private updateCamera(dt: number, snap: boolean): void {
    if (!this.camera) return;

    const merged = this.getMergedInput();
    const isLookBack = this.phase === 'racing' && merged.lookBack;

    let targetFov = 62;
    const isLobby = this.phase === 'lobby';
    if (this.lobbyKeyLight && this.lobbyRimLight) {
      this.lobbyKeyLight.visible = isLobby;
      this.lobbyRimLight.visible = isLobby;
    }

    if (this.photoModeCtrl.isEnabled() || this.cameraMode === 'orbit') {
      const { yaw, pitch, distance } = this.photoModeCtrl.orbit;
      const horiz = Math.cos(pitch) * distance;
      const vert = Math.sin(pitch) * distance;
      const ox = Math.sin(yaw) * horiz;
      const oz = Math.cos(yaw) * horiz;
      this.tmpCamPos
        .copy(this.tmpPos)
        .addScaledVector(this.tmpRight, ox)
        .addScaledVector(this.tmpFwd, oz)
        .addScaledVector(this.tmpUp, Math.max(0.65, vert + 0.72));
      this.tmpLookAt.copy(this.tmpPos).addScaledVector(this.tmpUp, 0.78);
      targetFov = 46;
    } else if (isLobby) {
      // Flattering 3/4 front-left hero showcase framing glossy clearcoat car curves & Genting vista!
      const sweep = this.reducedMotion ? 0 : Math.sin(this.lobbyAngle) * 0.22;
      const heroAzimuth = -0.62 + sweep; // negative sin -> car's left flank, positive cos -> car's front nose
      const radius = 6.2;
      const elevation = 1.66;
      const ox = Math.sin(heroAzimuth) * radius;
      const oz = Math.cos(heroAzimuth) * radius;
      this.tmpCamPos
        .copy(this.tmpPos)
        .addScaledVector(this.tmpRight, ox)
        .addScaledVector(this.tmpFwd, oz)
        .addScaledVector(this.tmpUp, elevation);
      this.tmpLookAt
        .copy(this.tmpPos)
        .addScaledVector(this.tmpUp, 0.84);

      // Smooth lateral pan (positive offsetX shifts hero car LEFT into open space when right drawer opens)
      const panLerp = snap ? 1 : 1 - Math.exp(-7.5 * dt);
      this.lobbyDrawerOffsetCurrent = THREE.MathUtils.lerp(
        this.lobbyDrawerOffsetCurrent,
        this.lobbyDrawerOffsetTarget,
        panLerp
      );
      if (Math.abs(this.lobbyDrawerOffsetCurrent) > 0.002) {
        this.tmpViewDir.copy(this.tmpLookAt).sub(this.tmpCamPos).normalize();
        this.tmpCamRight.crossVectors(this.tmpViewDir, this.tmpUp).normalize();
        this.tmpCamPos.addScaledVector(this.tmpCamRight, this.lobbyDrawerOffsetCurrent);
        this.tmpLookAt.addScaledVector(this.tmpCamRight, this.lobbyDrawerOffsetCurrent);
      }

      // Position warm key & rim lights around hero car so clearcoat paint gleams (never silhouetted!)
      if (this.lobbyKeyLight && this.lobbyRimLight) {
        this.lobbyKeyLight.position
          .copy(this.tmpPos)
          .addScaledVector(this.tmpRight, -8)
          .addScaledVector(this.tmpFwd, 9)
          .addScaledVector(this.tmpUp, 6.5);
        this.lobbyKeyLight.target.position.copy(this.tmpPos);
        this.lobbyKeyLight.target.updateMatrixWorld();

        this.lobbyRimLight.position
          .copy(this.tmpPos)
          .addScaledVector(this.tmpRight, 8)
          .addScaledVector(this.tmpFwd, -7)
          .addScaledVector(this.tmpUp, 4.5);
        this.lobbyRimLight.target.position.copy(this.tmpPos);
        this.lobbyRimLight.target.updateMatrixWorld();
      }
      targetFov = 44;
    } else if (isLookBack) {
      // Look straight back at rear cabin & pursuing highway police!
      this.tmpCamPos
        .copy(this.tmpPos)
        .addScaledVector(this.tmpCarFwd, 2.2)
        .addScaledVector(this.tmpUp, 1.85);
      this.tmpLookAt
        .copy(this.tmpPos)
        .addScaledVector(this.tmpCarFwd, -24)
        .addScaledVector(this.tmpUp, 1.0);
      targetFov = 68;
    } else if (this.cameraMode === 'bumper') {
      this.tmpCamPos
        .copy(this.tmpPos)
        .addScaledVector(this.tmpCarFwd, 2.15)
        .addScaledVector(this.tmpUp, 0.62);
      this.tmpLookAt
        .copy(this.tmpPos)
        .addScaledVector(this.tmpCarFwd, 36)
        .addScaledVector(this.tmpUp, 0.72);
      targetFov = this.physics.isBoosting ? 82 : 72;
    } else if (this.cameraMode === 'hood') {
      this.tmpCamPos
        .copy(this.tmpPos)
        .addScaledVector(this.tmpCarFwd, 0.55)
        .addScaledVector(this.tmpUp, 1.38);
      this.tmpLookAt
        .copy(this.tmpPos)
        .addScaledVector(this.tmpCarFwd, 28)
        .addScaledVector(this.tmpUp, 0.95);
      targetFov = this.physics.isBoosting ? 80 : 68;
    } else {
      const isFar = this.cameraMode === 'chase-far';
      const distBack = isFar ? 9.6 : 6.9;
      const height = isFar ? 3.85 : 2.8;
      const lookAhead = isFar ? 24 : 20;

      // Slight trailing lateral bias during drift for thrilling touge camera swing
      const driftSwing = this.reducedMotion ? 0 : this.physics.driftAngle * -1.45;
      this.tmpCamPos
        .copy(this.tmpPos)
        .addScaledVector(this.tmpFwd, -distBack)
        .addScaledVector(this.tmpRight, driftSwing)
        .addScaledVector(this.tmpUp, height);
      this.tmpLookAt
        .copy(this.tmpPos)
        .addScaledVector(this.tmpFwd, lookAhead)
        .addScaledVector(this.tmpUp, 1.2);
      targetFov = this.physics.isBoosting ? 78 : 62 + Math.min(8, (this.physics.speedKmh / 240) * 8);
    }

    // Subtle focus FOV tightening during Turbo Sifir slow-motion approach
    if (
      this.phase === 'racing' &&
      !isLookBack &&
      !this.reducedMotion &&
      this.physics.gateTimeScale < 0.95
    ) {
      const focusFactor = Math.min(1, (1 - this.physics.gateTimeScale) / 0.62);
      targetFov -= focusFactor * 5;
    }

    if (snap || !this.camInitialized || this.cameraMode === 'hood' || isLookBack) {
      this.smoothCamPos.copy(this.tmpCamPos);
      this.smoothLookAt.copy(this.tmpLookAt);
      this.camInitialized = true;
    } else {
      const lerpAmt = 1 - Math.exp(-8.5 * dt);
      this.smoothCamPos.lerp(this.tmpCamPos, lerpAmt);
      this.smoothLookAt.lerp(this.tmpLookAt, lerpAmt);
    }

    this.tmpCamTarget.copy(this.smoothCamPos);
    if (this.trauma > 0.001 && !this.reducedMotion) {
      const shakeAmt = this.trauma * this.trauma * 0.45;
      this.tmpCamTarget.x += (Math.random() - 0.5) * shakeAmt;
      this.tmpCamTarget.y += (Math.random() - 0.5) * shakeAmt * 0.8;
      this.trauma = THREE.MathUtils.damp(this.trauma, 0, 4.2, dt);
    } else if (this.shakeTimer > 0 && !this.reducedMotion) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      const mag = this.shakeIntensity * (this.shakeTimer / 0.28);
      this.tmpCamTarget.x += (Math.random() - 0.5) * mag;
      this.tmpCamTarget.y += (Math.random() - 0.5) * mag;
    }

    this.camera.position.copy(this.tmpCamTarget);
    this.camera.lookAt(this.smoothLookAt);

    // Subtle dynamic FOV kick on boost (scaled down / capped when motion blur is off or reduced motion)
    const fovLerp = 1 - Math.exp(-6 * dt);
    const effectiveFov =
      this.reducedMotion || !this.config.motionBlur ? Math.min(targetFov, 64) : targetFov;
    this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, effectiveFov, fovLerp);
    this.camera.updateProjectionMatrix();
  }

  private drawMinimap(): void {
    const canvas = this.minimapCanvas;
    if (!canvas || this.phase === 'lobby') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Subtle dark glass backing
    ctx.fillStyle = 'rgba(10, 16, 28, 0.72)';
    ctx.fillRect(0, 0, w, h);

    const pts = this.track.minimapPoints;
    if (pts.length < 2) return;

    const { minX, maxX, minZ, maxZ } = this.track.bounds;
    const pad = Math.min(w, h) * 0.14;
    const spanX = Math.max(1, maxX - minX);
    const spanZ = Math.max(1, maxZ - minZ);
    const scale = Math.min((w - pad * 2) / spanX, (h - pad * 2) / spanZ);
    const ox = (w - spanX * scale) / 2;
    const oz = (h - spanZ * scale) / 2;

    const toPx = (x: number, z: number): [number, number] => [
      ox + (x - minX) * scale,
      oz + (z - minZ) * scale,
    ];

    // Road ribbon outline
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.35)';
    ctx.lineWidth = Math.max(4, w * 0.055);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    pts.forEach((p, idx) => {
      const [px, py] = toPx(p.x, p.z);
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();

    // Inner bright line
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.85)';
    ctx.lineWidth = Math.max(1.8, w * 0.02);
    ctx.stroke();

    // Turbo Sifir gate dots (green)
    if (this.config.mode === 'turbo-sifir') {
      for (const gate of this.track.mathGates) {
        if (this.physics.passedGateIds.includes(gate.id)) continue;
        const s = sampleTrackAtDistance(this.track, gate.s);
        const [gx, gy] = toPx(s.pos[0], s.pos[2]);
        ctx.fillStyle = '#34d399';
        ctx.beginPath();
        ctx.arc(gx, gy, Math.max(2.5, w * 0.024), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Police dot in pursuit mode
    if (this.config.mode === 'pursuit') {
      const pDist = Math.max(0, this.physics.s - this.physics.policeDistanceM);
      const ps = sampleTrackAtDistance(this.track, pDist);
      const [ppx, ppy] = toPx(ps.pos[0], ps.pos[2]);
      const flash = Math.floor(performance.now() / 160) % 2 === 0;
      ctx.fillStyle = flash ? '#ef4444' : '#3b82f6';
      ctx.beginPath();
      ctx.arc(ppx, ppy, Math.max(3.6, w * 0.036), 0, Math.PI * 2);
      ctx.fill();
    }

    // Player gold arrow dot
    const curSample = sampleTrackAtDistance(this.track, this.physics.s);
    const [cx, cy] = toPx(curSample.pos[0], curSample.pos[2]);
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(4.5, w * 0.044), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  private reportRunComplete(outcome: 'finished' | 'busted'): void {
    if (this.runReported) return;
    this.runReported = true;
    const stars = outcome === 'busted' ? 1 : computeRunStars(this.physics, this.config);
    const score = computeArcadeScore(this.physics, this.config);
    const payload: RunCompletePayload = {
      outcome,
      mode: this.config.mode,
      scene: this.config.scene,
      trackLength: this.config.trackLength,
      difficulty: this.config.difficulty,
      carId: this.config.carId,
      paintId: this.config.paintId,
      timeMs: Math.round(this.physics.elapsedMs),
      penaltyMs: Math.round(this.physics.penaltyMs),
      driftScore: Math.round(this.physics.totalDriftScore),
      topSpeedKmh: Math.round(this.physics.topSpeedKmh),
      maxCombo: this.physics.maxCombo,
      guardrailHits: this.physics.guardrailHits,
      mathCorrect: this.physics.mathCorrectCount,
      mathTotal: this.physics.mathTotalGates,
      stars,
      score,
    };
    this.callbacks.onRunComplete?.(payload);
  }

  private emitSnapshot(force: boolean): void {
    if (!force && this.disposed) return;
    this.lastSnapshotAt = performance.now();
    this.callbacks.onSnapshot?.(this.getSnapshot());
  }

  private installDebugHandle(): void {
    const handle: InitialKDebugHandle = {
      getSnapshot: () => this.getSnapshot(),
      getPhase: () => this.phase,
      getStats: () => ({
        drawCalls: this.renderer?.info.render.calls ?? 0,
        triangles: this.renderer?.info.render.triangles ?? 0,
        geometries: this.renderer?.info.memory.geometries ?? 0,
        textures: this.renderer?.info.memory.textures ?? 0,
      }),
      getTrackInfo: () => ({
        lengthId: this.track.lengthId,
        totalLengthM: this.track.totalLengthM,
        sampleCount: this.track.samples.length,
        gateCount: this.track.mathGates.length,
      }),
      setInput: (partial) => this.setVirtualInput(partial),
      clearInput: () => {
        this.keyState.clear();
        this.keyboardInput = { ...EMPTY_INPUT };
        this.virtualInput = { ...EMPTY_INPUT };
      },
      setProgress: (progress) => {
        const clamped = Math.max(0, Math.min(1, progress));
        this.physics = {
          ...this.physics,
          s: clamped * this.track.totalLengthM,
          progress: clamped,
          altitudeM: sampleTrackAtDistance(this.track, clamped * this.track.totalLengthM).altitudeM,
        };
        this.syncVehicleTransforms(0.016);
        this.emitSnapshot(true);
      },
      setCameraMode: (mode) => this.setCameraMode(mode),
      setScene: (scene) => this.updateConfig({ scene }),
      setQuality: (quality) => this.setQuality(quality),
      launchLite: () => this.launchLite(),
      togglePhotoMode: (enabled) => this.togglePhotoMode(enabled),
      capturePhoto: () => this.capturePhoto(false),
      forceFinish: (outcome = 'finished') => {
        this.physics = {
          ...this.physics,
          finished: outcome === 'finished',
          busted: outcome === 'busted',
          progress: outcome === 'finished' ? 1 : this.physics.progress,
          s: outcome === 'finished' ? this.track.totalLengthM : this.physics.s,
        };
        this.setPhase(outcome);
        this.reportRunComplete(outcome);
      },
      skipCountdown: () => {
        if (this.phase === 'countdown') {
          this.countdownTimer = 0;
          this.setPhase('racing');
        }
      },
    };
    window.__INITIAL_K__ = handle;
  }

  // --- Public API ---

  setMinimapCanvas(canvas: HTMLCanvasElement | null): void {
    this.minimapCanvas = canvas;
  }

  /**
   * Smoothly pans the lobby hero camera laterally in screen space.
   * Positive offsetX shifts the car LEFT into open viewport space when a right-side drawer opens;
   * negative offsetX frames the car RIGHT of the left title panel.
   */
  setLobbyDrawerOffset(offsetX: number): void {
    this.lobbyDrawerOffsetTarget = Number.isFinite(offsetX) ? THREE.MathUtils.clamp(offsetX, -2.2, 2.2) : 0;
  }

  updateConfig(partial: Partial<GameRunConfig>): void {
    const prev = this.config;
    this.config = { ...this.config, ...partial };

    const newTier = resolveQualityTier(this.config.graphics, this.isSoftwareRenderer);
    const qualityChanged = newTier !== this.qualityTier;
    this.qualityTier = newTier;
    this.qualityProfile = getQualityProfile(newTier, this.isSoftwareRenderer);
    this.activeQuality = toLegacyQuality(newTier);

    const trackChanged =
      prev.trackLength !== this.config.trackLength ||
      prev.difficulty !== this.config.difficulty;
    const modeChanged = prev.mode !== this.config.mode;
    const carChanged =
      prev.carId !== this.config.carId || prev.paintId !== this.config.paintId;
    const plateChanged = prev.plateText !== this.config.plateText;
    const sceneChanged = prev.scene !== this.config.scene;

    if (trackChanged) {
      this.track = generateTrack(this.config.trackLength, this.config.difficulty);
      if (this.phase === 'lobby') {
        this.physics = createInitialPhysicsState(this.track);
      }
    }

    if (trackChanged || modeChanged || qualityChanged) {
      this.rebuildWorld();
      this.rebuildVfx();
    } else if (sceneChanged && this.world) {
      this.nightFactor = this.world.setWeather(this.config.scene);
      this.applyEnvironmentAndBloom(this.config.scene);
    }

    if (carChanged || qualityChanged) {
      this.rebuildPlayerCar();
    } else if (plateChanged && this.playerRig && this.textures) {
      updateCarPlate(this.playerRig, this.config.plateText, this.textures);
    }

    if (modeChanged && this.policeRig) {
      this.policeRig.root.visible = this.config.mode === 'pursuit' && this.phase !== 'lobby';
    }

    if (qualityChanged && this.renderer) {
      const width = Math.max(240, this.container.clientWidth || 800);
      const height = Math.max(200, this.container.clientHeight || 480);
      const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
      this.renderer.shadowMap.enabled = this.qualityProfile.shadowsEnabled;
      this.renderer.setPixelRatio(
        this.isSoftwareRenderer ? 1 : Math.min(dpr, this.qualityProfile.pixelRatioCap)
      );
      this.rebuildComposer(width, height);
      this.applyEnvironmentAndBloom(this.config.scene);
      this.onResize();
    }

    this.emitSnapshot(true);
  }

  startRace(): void {
    this.audio.unlock();
    this.runReported = false;
    this.track = generateTrack(this.config.trackLength, this.config.difficulty);
    this.physics = createInitialPhysicsState(this.track);
    this.lastPassedGateCount = 0;
    this.lastGuardrailHits = 0;
    this.gateStreak = 0;
    this.physicsAccumulator = 0;
    this.trauma = 0;
    this.shakeTimer = 0;
    this.photoModeCtrl.setEnabled(false);
    this.prePhotoPhase = null;
    this.keyState.clear();
    this.keyboardInput = { ...EMPTY_INPUT };
    this.virtualInput = { ...EMPTY_INPUT };

    this.rebuildWorld();
    this.rebuildPoliceCar();
    this.rebuildVfx();
    this.camInitialized = false;
    this.syncVehicleTransforms(0.016);

    this.countdownTimer = 2.99;
    this.lastCountdownShown = 3;
    this.audio.playCountdown(3, this.config.sfxEnabled);
    this.setPhase('countdown');
  }

  pause(): void {
    if (this.phase === 'racing' || this.phase === 'countdown') {
      this.setPhase('paused');
    }
  }

  resume(): void {
    if (this.phase === 'paused') {
      this.timer?.reset();
      this.physicsAccumulator = 0;
      this.setPhase(this.countdownTimer > 0 ? 'countdown' : 'racing');
    }
  }

  restart(): void {
    this.startRace();
  }

  returnToLobby(): void {
    this.runReported = false;
    this.keyState.clear();
    this.keyboardInput = { ...EMPTY_INPUT };
    this.virtualInput = { ...EMPTY_INPUT };
    this.physics = createInitialPhysicsState(this.track);
    this.camInitialized = false;
    if (this.policeRig) this.policeRig.root.visible = false;
    this.syncVehicleTransforms(0.016);
    this.setPhase('lobby');
  }

  cycleCamera(): CameraMode {
    const idx = CAMERA_CYCLE.indexOf(this.cameraMode);
    this.cameraMode = CAMERA_CYCLE[(idx + 1) % CAMERA_CYCLE.length];
    this.photoModeCtrl.setEnabled(this.cameraMode === 'orbit');
    this.emitSnapshot(true);
    return this.cameraMode;
  }

  setCameraMode(mode: CameraMode): void {
    this.cameraMode = mode;
    this.photoModeCtrl.setEnabled(mode === 'orbit' || this.photoModeCtrl.isEnabled());
    this.emitSnapshot(true);
  }

  setQuality(quality: GraphicsQuality): void {
    this.updateConfig({ graphics: quality });
  }

  launchLite(): void {
    this.updateConfig({ graphics: 'lite' });
  }

  togglePhotoMode(enabled?: boolean): void {
    const next = typeof enabled === 'boolean' ? enabled : !this.photoModeCtrl.isEnabled();
    this.photoModeCtrl.setEnabled(next);
    if (next) {
      this.photoModeCtrl.resetOrbit();
      if (this.phase === 'racing') {
        this.prePhotoPhase = 'racing';
        this.setPhase('paused');
        return;
      }
    } else if (this.prePhotoPhase === 'racing' && this.phase === 'paused') {
      this.prePhotoPhase = null;
      this.timer?.reset();
      this.physicsAccumulator = 0;
      this.setPhase('racing');
      return;
    }
    this.emitSnapshot(true);
  }

  capturePhoto(download = true): string | null {
    if (!this.renderer || !this.scene || !this.camera) return null;
    if (download) {
      return this.photoModeCtrl.downloadPng(
        this.renderer,
        this.scene,
        this.camera,
        `initial-k-${this.config.carId}-${this.config.scene}.png`
      );
    }
    return this.photoModeCtrl.captureDataUrl(this.renderer, this.scene, this.camera);
  }

  resetCar(): void {
    resetCarToRoad(this.physics);
    this.syncVehicleTransforms(0.016);
    this.emitSnapshot(true);
  }

  setVirtualInput(partial: Partial<InputState>): void {
    this.audio.unlock();
    this.virtualInput = { ...this.virtualInput, ...partial };
  }

  getSnapshot(): HudSnapshot {
    const nextPaceNote =
      this.phase === 'lobby' ? null : getNextPaceNote(this.track, this.physics.s);
    const merged = this.getMergedInput();
    return {
      phase: this.phase,
      countdownValue: Math.max(0, Math.ceil(this.countdownTimer)),
      scene: this.config.scene,
      mode: this.config.mode,
      trackLength: this.config.trackLength,
      difficulty: this.config.difficulty,
      carId: this.config.carId,
      paintId: this.config.paintId,
      cameraMode: this.cameraMode,
      lookBack: merged.lookBack,
      fps: this.currentFps,
      physics: { ...this.physics },
      nextPaceNote,
      minimapPoints: this.track.minimapPoints,
      motionBlurEnabled: this.config.motionBlur,
      musicEnabled: this.config.musicEnabled,
      sfxEnabled: this.config.sfxEnabled,
      controlScheme: this.config.controls,
      graphicsQuality: this.config.graphics,
      qualityTier: this.qualityTier,
      liteMode: this.qualityTier === 'lite',
      photoMode: this.photoModeCtrl.isEnabled(),
      gamepadConnected: this.gamepadConnected,
      gamepadName: this.gamepadName,
      assetLoadState: this.assetLoadState,
      assetLoadProgress: this.assetLoadProgress,
      usingHeroGlb: this.usingHeroGlb,
      webglError: this.webglError,
    };
  }

  destroy(): void {
    if (this.disposed) return;
    this.disposed = true;

    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onWindowBlur);
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    this.mediaMotionQuery?.removeEventListener?.('change', this.onMotionPrefChange);
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    this.gamepad.dispose();
    this.photoModeCtrl.detach();

    if (window.__INITIAL_K__) {
      delete window.__INITIAL_K__;
    }

    if (this.renderer) {
      this.renderer.setAnimationLoop(null);
      const canvas = this.renderer.domElement;
      canvas.removeEventListener('webglcontextlost', this.onWebglContextLost);
      canvas.removeEventListener('webglcontextrestored', this.onWebglContextRestored);
    }

    this.timer?.dispose();
    this.timer = null;

    this.audio.dispose();

    if (this.playerRig) {
      this.scene?.remove(this.playerRig.root);
      disposeCarRig(this.playerRig);
      this.playerRig = null;
    }
    if (this.policeRig) {
      this.scene?.remove(this.policeRig.root);
      disposeCarRig(this.policeRig);
      this.policeRig = null;
    }
    if (this.vfx) {
      this.scene?.remove(this.vfx.group);
      this.vfx.dispose();
      this.vfx = null;
    }
    if (this.world) {
      this.scene?.remove(this.world.group);
      this.world.dispose();
      this.world = null;
    }
    this.textures?.dispose();
    this.textures = null;

    this.disposeComposer();

    if (this.lobbyKeyLight) {
      this.scene?.remove(this.lobbyKeyLight, this.lobbyKeyLight.target);
      this.lobbyKeyLight.dispose();
      this.lobbyKeyLight = null;
    }
    if (this.lobbyRimLight) {
      this.scene?.remove(this.lobbyRimLight, this.lobbyRimLight.target);
      this.lobbyRimLight.dispose();
      this.lobbyRimLight = null;
    }

    if (this.envRenderTarget) {
      if (this.scene) this.scene.environment = null;
      this.envRenderTarget.dispose();
      this.envRenderTarget = null;
    }

    if (this.renderer) {
      this.renderer.dispose();
      const canvas = this.renderer.domElement;
      if (canvas.parentElement === this.container) {
        this.container.removeChild(canvas);
      }
      this.renderer = null;
    }
    this.scene = null;
    this.camera = null;
  }
}
