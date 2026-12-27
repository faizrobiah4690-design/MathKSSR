import type { ArcadeDifficulty, BilingualText, Lang } from '../../types/math';

export type { ArcadeDifficulty, BilingualText, Lang };

export type SceneWeather = 'day' | 'sunset' | 'night' | 'rain';
export type GameMode = 'ranked' | 'free' | 'pursuit' | 'turbo-sifir';
export type TrackLengthId = 'sprint' | 'full';
export type GraphicsQuality = 'auto' | 'lite' | 'low' | 'medium' | 'high';
export type ControlScheme = 'keyboard' | 'handheld';
export type CameraMode = 'chase-close' | 'chase-far' | 'hood' | 'bumper' | 'orbit';
export type SurfaceType = 'asphalt' | 'kerb' | 'wet';
export type AssetLoadState = 'idle' | 'loading' | 'ready' | 'fallback';

export type CarId = 'kira-v-gt' | 'satria-neo' | 'saga-knight' | 'kira-x-hyper';
export type PaintId =
  | 'myvi-blue'
  | 'emerald-gold'
  | 'touge-crimson'
  | 'midnight-purple'
  | 'solar-amber';
export type CarBodyStyle = 'hatchback' | 'wide-hatch' | 'retro-sedan' | 'hyper-gt';

export interface CarDimensions {
  length: number;
  width: number;
  height: number;
  wheelbase: number;
}

export interface CarUnlockRequirement {
  requiredMathStars: number;
  requiredRuns: number;
  requiresThreeStarRun?: boolean;
  alwaysUnlocked?: boolean;
}

export interface CarDisplayStats {
  /** 1-100 display bar rating */
  speed: number;
  /** 1-100 display bar rating */
  drift: number;
  /** 1-100 display bar rating */
  nitro: number;
}

export interface CarSpec {
  id: CarId;
  name: BilingualText;
  flavor: BilingualText;
  bodyStyle: CarBodyStyle;
  defaultPaint: PaintId;
  topSpeedKmh: number;
  accelRate: number;
  brakeRate: number;
  driftGrip: number;
  turnRate: number;
  nitroCapacity: number;
  nitroDrainRate: number;
  nitroChargeRate: number;
  dimensions: CarDimensions;
  unlock: CarUnlockRequirement;
  stats: CarDisplayStats;
}

export interface PaintPreset {
  id: PaintId;
  label: BilingualText;
  primary: string;
  accent: string;
  roof: string;
  caliper: string;
  underglow: string;
}

export type Vec3Tuple = [number, number, number];

export interface TrackSample {
  s: number;
  pos: Vec3Tuple;
  tangent: Vec3Tuple;
  right: Vec3Tuple;
  up: Vec3Tuple;
  curvature: number;
  bankAngle: number;
  roadHalfWidth: number;
  altitudeM: number;
}

export type PaceNoteDirection = 'left' | 'right' | 'hairpin-left' | 'hairpin-right';

export interface PaceNote {
  id: string;
  sStart: number;
  sApex: number;
  direction: PaceNoteDirection;
  severity: 1 | 2 | 3;
  distanceFromStart: number;
}

export type MathGateLane = 'left' | 'center' | 'right';

export interface MathGate {
  id: string;
  s: number;
  prompt: string;
  /** [left, center, right] answer labels */
  choices: [string, string, string];
  correctLane: MathGateLane;
  answerText: string;
  hint: BilingualText;
  difficulty: ArcadeDifficulty;
}

export type TrackLandmarkKind =
  | 'pagoda'
  | 'cable-pylon'
  | 'sign-genting'
  | 'sign-karak'
  | 'sign-warning';

export interface TrackLandmark {
  kind: TrackLandmarkKind;
  s: number;
  side: -1 | 1;
  lateralOffset: number;
  label?: string;
}

export interface MinimapPoint {
  x: number;
  z: number;
}

export interface TrackBounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface TrackData {
  lengthId: TrackLengthId;
  totalLengthM: number;
  startAltitudeM: number;
  endAltitudeM: number;
  sampleStepM: number;
  samples: TrackSample[];
  paceNotes: PaceNote[];
  mathGates: MathGate[];
  landmarks: TrackLandmark[];
  minimapPoints: MinimapPoint[];
  bounds: TrackBounds;
}

export interface InputState {
  /** 0..1 */
  throttle: number;
  /** 0..1 */
  brake: number;
  /** -1..1 */
  steer: number;
  drift: boolean;
  boost: boolean;
  lookBack: boolean;
}

export interface LastGateResult {
  gateId: string;
  correct: boolean;
  chosenLane: MathGateLane;
  correctLane: MathGateLane;
  timestampMs: number;
  bonusNitro: number;
  bonusScore: number;
}

export interface PhysicsState {
  s: number;
  lateral: number;
  speed: number;
  speedKmh: number;
  headingOffset: number;
  driftAngle: number;
  isDrifting: boolean;
  driftScore: number;
  driftCombo: number;
  driftHoldTime: number;
  driftIdleGrace: number;
  totalDriftScore: number;
  gear: 1 | 2 | 3 | 4 | 5 | 6;
  /** 0..1 */
  rpm: number;
  /** 0..100 */
  nitro: number;
  isBoosting: boolean;
  autoBoostTimer: number;
  elapsedMs: number;
  penaltyMs: number;
  lastPenaltyAtMs: number;
  altitudeM: number;
  /** 0..1 */
  progress: number;
  finished: boolean;
  busted: boolean;
  policeDistanceM: number;
  policeProgress: number;
  policeLateral: number;
  policeCloseTimer: number;
  activeMathGate: MathGate | null;
  gateTimeScale: number;
  activeGateDistanceM: number | null;
  lastGateResult: LastGateResult | null;
  mathCorrectCount: number;
  mathTotalGates: number;
  passedGateIds: string[];
  guardrailHits: number;
  lastGuardrailSide: -1 | 0 | 1;
  topSpeedKmh: number;
  maxCombo: number;
  wheelSteerAngle: number;
  wheelSpinAngle: number;
  bodyRoll: number;
  bodyPitch: number;
  hitSparkTimer: number;
  surface: SurfaceType;
  hitstopTimer: number;
}

export type GamePhase =
  | 'lobby'
  | 'countdown'
  | 'racing'
  | 'paused'
  | 'finished'
  | 'busted';

export interface HudSnapshot {
  phase: GamePhase;
  countdownValue: number;
  scene: SceneWeather;
  mode: GameMode;
  trackLength: TrackLengthId;
  difficulty: ArcadeDifficulty;
  carId: CarId;
  paintId: PaintId;
  cameraMode: CameraMode;
  lookBack: boolean;
  fps: number;
  physics: PhysicsState;
  nextPaceNote: (PaceNote & { distanceAheadM: number }) | null;
  minimapPoints: MinimapPoint[];
  motionBlurEnabled: boolean;
  musicEnabled: boolean;
  sfxEnabled: boolean;
  controlScheme: ControlScheme;
  graphicsQuality: GraphicsQuality;
  qualityTier: 'lite' | 'balanced' | 'high';
  liteMode: boolean;
  photoMode: boolean;
  gamepadConnected: boolean;
  gamepadName: string | null;
  assetLoadState: AssetLoadState;
  assetLoadProgress: number;
  usingHeroGlb: boolean;
  webglError?: string | null;
}

export interface LeaderboardEntry {
  id: string;
  nickname: string;
  plateText: string;
  carId: CarId;
  paintId: PaintId;
  mode: GameMode;
  scene: SceneWeather;
  trackLength: TrackLengthId;
  difficulty: ArcadeDifficulty;
  timeMs: number;
  penaltyMs: number;
  driftScore: number;
  mathCorrect: number;
  mathTotal: number;
  stars: 1 | 2 | 3;
  score: number;
  createdAt: string;
}

export interface InitialKPreferences {
  scene: SceneWeather;
  mode: GameMode;
  trackLength: TrackLengthId;
  difficulty: ArcadeDifficulty;
  graphics: GraphicsQuality;
  controls: ControlScheme;
  musicEnabled: boolean;
  sfxEnabled: boolean;
  motionBlur: boolean;
  carId: CarId;
  paintId: PaintId;
  nickname: string;
  plateText: string;
}

export interface InitialKStorageState {
  version: 1;
  runsCompleted: number;
  bestStarsEarned: number;
  unlockedCarIds: CarId[];
  leaderboard: LeaderboardEntry[];
  preferences: InitialKPreferences;
}

export interface GameRunConfig {
  scene: SceneWeather;
  mode: GameMode;
  trackLength: TrackLengthId;
  difficulty: ArcadeDifficulty;
  carId: CarId;
  paintId: PaintId;
  graphics: GraphicsQuality;
  controls: ControlScheme;
  musicEnabled: boolean;
  sfxEnabled: boolean;
  motionBlur: boolean;
  nickname: string;
  plateText: string;
}

export interface RunCompletePayload {
  outcome: 'finished' | 'busted';
  mode: GameMode;
  scene: SceneWeather;
  trackLength: TrackLengthId;
  difficulty: ArcadeDifficulty;
  carId: CarId;
  paintId: PaintId;
  timeMs: number;
  penaltyMs: number;
  driftScore: number;
  topSpeedKmh: number;
  maxCombo: number;
  guardrailHits: number;
  mathCorrect: number;
  mathTotal: number;
  stars: 1 | 2 | 3;
  score: number;
}

export interface InitialKCallbacks {
  onSnapshot?: (snapshot: HudSnapshot) => void;
  onRunComplete?: (payload: RunCompletePayload) => void;
  onWebglError?: (message: string) => void;
  onPhaseChange?: (phase: GamePhase) => void;
}

export interface InitialKDebugHandle {
  getSnapshot: () => HudSnapshot;
  getPhase: () => GamePhase;
  getStats?: () => {
    drawCalls: number;
    triangles: number;
    geometries: number;
    textures: number;
  };
  getTrackInfo?: () => {
    lengthId: TrackLengthId;
    totalLengthM: number;
    sampleCount: number;
    gateCount: number;
  };
  setInput?: (partial: Partial<InputState>) => void;
  clearInput?: () => void;
  setProgress?: (progress: number) => void;
  setCameraMode?: (mode: CameraMode) => void;
  setScene?: (scene: SceneWeather) => void;
  setQuality?: (quality: GraphicsQuality) => void;
  launchLite?: () => void;
  togglePhotoMode?: (enabled?: boolean) => void;
  capturePhoto?: () => string | null;
  forceFinish?: (outcome?: 'finished' | 'busted') => void;
  skipCountdown?: () => void;
}

declare global {
  interface Window {
    __INITIAL_K__?: InitialKDebugHandle;
  }
}
