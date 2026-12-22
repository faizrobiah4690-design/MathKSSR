import * as THREE from 'three';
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
import {
  computeArcadeScore,
  computeRunStars,
  createInitialPhysicsState,
  resetCarToRoad,
  stepPhysics,
} from './physics';
import { TextureLibrary } from './textures';
import { generateTrack, getNextPaceNote, sampleTrackAtDistance } from './track';
import type {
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
  TrackData,
  TrackSample,
} from './types';
import { VfxSystem } from './vfx';
import { buildWorld, type WorldBuildResult } from './worldMesh';

const CAMERA_CYCLE: CameraMode[] = ['chase-close', 'chase-far', 'hood'];
const EMPTY_INPUT: InputState = {
  throttle: 0,
  brake: 0,
  steer: 0,
  drift: false,
  boost: false,
  lookBack: false,
};

function resolveQuality(requested: GraphicsQuality): 'low' | 'medium' | 'high' {
  if (requested !== 'auto') return requested;
  const isSmall = typeof window !== 'undefined' && window.innerWidth < 640;
  const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
  if (isSmall || dpr <= 1) return 'medium';
  return 'high';
}

function getPixelRatioCap(quality: 'low' | 'medium' | 'high'): number {
  const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
  const cap = quality === 'low' ? 1.0 : quality === 'medium' ? 1.5 : 2.0;
  return Math.min(dpr, cap);
}

function basisFromSample(sample: TrackSample): THREE.Matrix4 {
  const right = new THREE.Vector3(sample.right[0], sample.right[1], sample.right[2]).normalize();
  const up = new THREE.Vector3(sample.up[0], sample.up[1], sample.up[2]).normalize();
  const negFwd = new THREE.Vector3(-sample.tangent[0], -sample.tangent[1], -sample.tangent[2]).normalize();
  return new THREE.Matrix4().makeBasis(right, up, negFwd);
}

export class InitialKSceneController {
  private readonly container: HTMLElement;
  private minimapCanvas: HTMLCanvasElement | null;
  private config: GameRunConfig;
  private readonly callbacks: InitialKCallbacks;

  private renderer: THREE.WebGLRenderer | null = null;
  private scene: THREE.Scene | null = null;
  private camera: THREE.PerspectiveCamera | null = null;
  private timer: THREE.Timer | null = null;
  private textures: TextureLibrary | null = null;
  private world: WorldBuildResult | null = null;
  private playerRig: CarVisualRig | null = null;
  private policeRig: CarVisualRig | null = null;
  private vfx: VfxSystem | null = null;
  private readonly audio = new InitialKAudioEngine();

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
  private readonly tmpQuat = new THREE.Quaternion();
  private readonly tmpYawQuat = new THREE.Quaternion();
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

    this.activeQuality = resolveQuality(this.config.graphics);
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
        antialias: this.activeQuality !== 'low',
        powerPreference: 'high-performance',
        alpha: false,
      });
      renderer.setPixelRatio(getPixelRatioCap(this.activeQuality));
      renderer.setSize(width, height, false);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.shadowMap.enabled = false; // Crisp fast rendering on mobile & SwiftShader
      renderer.shadowMap.type = THREE.PCFShadowMap;

      const canvas = renderer.domElement;
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      canvas.style.display = 'block';
      canvas.setAttribute('aria-hidden', 'true');
      canvas.addEventListener('webglcontextlost', this.onWebglContextLost, false);
      canvas.addEventListener('webglcontextrestored', this.onWebglContextRestored, false);

      this.container.appendChild(canvas);
      this.renderer = renderer;

      const scene = new THREE.Scene();
      scene.background = new THREE.Color('#0f172a');
      this.scene = scene;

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

      // Immediate first placement
      this.syncVehicleTransforms(0.016);
      this.updateCamera(0.016, true);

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
      this.config.scene
    );
    this.scene.add(world.group);
    this.nightFactor = world.setWeather(this.config.scene);
    this.world = world;
  }

  private rebuildPlayerCar(): void {
    if (!this.scene || !this.textures) return;
    if (this.playerRig) {
      this.scene.remove(this.playerRig.root);
      disposeCarRig(this.playerRig);
      this.playerRig = null;
    }
    const spec = getCarSpec(this.config.carId);
    const paint = getPaintPreset(this.config.paintId);
    const rig = createCarMesh(spec, paint, this.config.plateText, this.textures);
    this.scene.add(rig.root);
    this.playerRig = rig;
    this.syncVehicleTransforms(0.016);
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
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(getPixelRatioCap(this.activeQuality));
    this.renderer.setSize(width, height, false);
  };

  private isInputElementFocused(): boolean {
    const el = document.activeElement;
    if (!el) return false;
    const tag = el.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (el as HTMLElement).isContentEditable;
  }

  private onKeyDown = (e: KeyboardEvent): void => {
    if (this.disposed) return;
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
    } else {
      this.timer?.reset();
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
    const steer = Math.abs(v.steer) > Math.abs(k.steer) ? v.steer : k.steer;
    return {
      throttle: Math.max(k.throttle, v.throttle),
      brake: Math.max(k.brake, v.brake),
      steer: Math.max(-1, Math.min(1, steer)),
      drift: k.drift || v.drift,
      boost: k.boost || v.boost,
      lookBack: k.lookBack || v.lookBack,
    };
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.onResize);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onWindowBlur);
    document.addEventListener('visibilitychange', this.onVisibilityChange);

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

    // FPS tracking
    this.fpsFrames++;
    const now = performance.now();
    if (now - this.lastFpsAt >= 500) {
      this.currentFps = Math.round((this.fpsFrames * 1000) / Math.max(1, now - this.lastFpsAt));
      this.fpsFrames = 0;
      this.lastFpsAt = now;
    }

    if (this.phase === 'lobby') {
      this.lobbyAngle += dt * (this.reducedMotion ? 0.08 : 0.24);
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
      this.physics = stepPhysics(this.physics, this.track, car, this.config, input, dt);

      // Guardrail hit audio + camera shake
      if (this.physics.guardrailHits > this.lastGuardrailHits) {
        this.lastGuardrailHits = this.physics.guardrailHits;
        this.audio.playGuardrailHit(this.config.sfxEnabled);
        if (!this.reducedMotion) {
          this.shakeTimer = 0.28;
          this.shakeIntensity = 0.42;
        }
      }

      // Turbo Sifir gate feedback starburst + chime
      if (this.physics.passedGateIds.length > this.lastPassedGateCount) {
        this.lastPassedGateCount = this.physics.passedGateIds.length;
        const result = this.physics.lastGateResult;
        if (result) {
          this.audio.playGateResult(result.correct, this.config.sfxEnabled);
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
    this.syncVehicleTransforms(dt);
    this.updateCamera(dt, false);
    this.world?.update(dt, this.camera.position);

    if (this.vfx) {
      this.camera.getWorldDirection(this.tmpFwd);
      this.vfx.update({
        dt,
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
        sfxEnabled: this.config.sfxEnabled,
        musicEnabled: this.config.musicEnabled,
      },
      dt
    );

    this.drawMinimap();
    this.renderer.render(this.scene, this.camera);

    // Emit HUD snapshots ~20Hz during racing, slower in lobby
    const interval = this.phase === 'racing' || this.phase === 'countdown' ? 50 : 250;
    if (now - this.lastSnapshotAt >= interval) {
      this.emitSnapshot(false);
    }
  };

  private syncVehicleTransforms(dt: number): void {
    const sample = sampleTrackAtDistance(this.track, this.physics.s);
    this.tmpRight.set(sample.right[0], sample.right[1], sample.right[2]).normalize();
    this.tmpUp.set(sample.up[0], sample.up[1], sample.up[2]).normalize();
    this.tmpFwd.set(sample.tangent[0], sample.tangent[1], sample.tangent[2]).normalize();

    this.tmpPos
      .set(sample.pos[0], sample.pos[1], sample.pos[2])
      .addScaledVector(this.tmpRight, this.physics.lateral);

    const basis = basisFromSample(sample);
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
        this.policeRig.root.quaternion.setFromRotationMatrix(basisFromSample(pSample));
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
    if (this.phase === 'lobby') {
      // Dramatic rotating hero showcase framing player's car & pagoda overlook!
      const radius = 6.9;
      const elevation = 2.15;
      const ox = Math.sin(this.lobbyAngle) * radius;
      const oz = Math.cos(this.lobbyAngle) * radius;
      this.tmpCamPos
        .copy(this.tmpPos)
        .addScaledVector(this.tmpRight, ox)
        .addScaledVector(this.tmpFwd, oz)
        .addScaledVector(this.tmpUp, elevation);
      this.tmpLookAt
        .copy(this.tmpPos)
        .addScaledVector(this.tmpUp, 1.05);
      targetFov = 50;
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
    if (this.shakeTimer > 0 && !this.reducedMotion) {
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

  updateConfig(partial: Partial<GameRunConfig>): void {
    const prev = this.config;
    this.config = { ...this.config, ...partial };

    const newQuality = resolveQuality(this.config.graphics);
    const qualityChanged = newQuality !== this.activeQuality;
    this.activeQuality = newQuality;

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
    }

    if (carChanged) {
      this.rebuildPlayerCar();
    } else if (plateChanged && this.playerRig && this.textures) {
      updateCarPlate(this.playerRig, this.config.plateText, this.textures);
    }

    if (modeChanged && this.policeRig) {
      this.policeRig.root.visible = this.config.mode === 'pursuit' && this.phase !== 'lobby';
    }

    if (qualityChanged && this.renderer) {
      this.renderer.setPixelRatio(getPixelRatioCap(this.activeQuality));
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
    this.shakeTimer = 0;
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
    this.emitSnapshot(true);
    return this.cameraMode;
  }

  setCameraMode(mode: CameraMode): void {
    this.cameraMode = mode;
    this.emitSnapshot(true);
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
