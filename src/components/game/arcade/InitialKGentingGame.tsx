import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  Camera,
  Car,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CloudRain,
  CornerUpLeft,
  CornerUpRight,
  Flame,
  Gauge,
  Lock,
  Moon,
  Palette,
  Pause,
  Play,
  RotateCcw,
  Settings2,
  ShieldAlert,
  Sparkles,
  Star,
  Sun,
  Sunset,
  Trophy,
  Unlock,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import {
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useApp } from '../../../context/AppContext';
import { CAR_SPECS, PAINT_PRESETS, getCarSpec, getPaintPreset, isCarUnlocked } from '../../../games/initialKGenting/cars';
import { detectLane } from '../../../games/initialKGenting/physics';
import { evaluateRewardGate } from '../../../games/initialKGenting/rewardGate';
import { InitialKSceneController } from '../../../games/initialKGenting/sceneController';
import {
  filterLeaderboard,
  readInitialKStorage,
  recordRunToStorage,
  updatePreferences,
  writeInitialKStorage,
} from '../../../games/initialKGenting/storage';
import type {
  CameraMode,
  CarId,
  ControlScheme,
  GameMode,
  GamePhase,
  GameRunConfig,
  GraphicsQuality,
  HudSnapshot,
  InitialKStorageState,
  PaintId,
  RunCompletePayload,
  SceneWeather,
  TrackLengthId,
} from '../../../games/initialKGenting/types';
import { pickText } from '../../../i18n/ui';
import type { YearLevel } from '../../../types/math';
import type { ArcadeGameComponentProps } from './ArcadeRegistry';

const REWARD_YEARS: YearLevel[] = [1, 2, 3, 4, 5, 6];

type LobbyDrawer = 'none' | 'garage' | 'settings' | 'leaderboard';

interface SummaryMeta {
  payload: RunCompletePayload;
  xpEarned: number;
  isNewBest: boolean;
  rank: number | null;
  newlyUnlockedCars: CarId[];
}

function formatRaceTime(ms: number): string {
  const safe = Math.max(0, Math.floor(ms));
  const mins = Math.floor(safe / 60000);
  const secs = Math.floor((safe % 60000) / 1000);
  const millis = safe % 1000;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(millis).padStart(3, '0')}`;
}

function detectTouchViewport(): boolean {
  if (typeof window === 'undefined') return false;
  const coarse =
    typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  return coarse || window.innerWidth < 768;
}

const SCENE_OPTIONS: {
  id: SceneWeather;
  bm: string;
  en: string;
  icon: typeof Sun;
}[] = [
  { id: 'day', bm: 'Pagi', en: 'Day', icon: Sun },
  { id: 'sunset', bm: 'Senja', en: 'Sunset', icon: Sunset },
  { id: 'night', bm: 'Malam', en: 'Night', icon: Moon },
  { id: 'rain', bm: 'Hujan', en: 'Rain', icon: CloudRain },
];

const GRAPHICS_OPTIONS: { id: GraphicsQuality; bm: string; en: string }[] = [
  { id: 'auto', bm: 'Auto', en: 'Auto' },
  { id: 'lite', bm: 'Lite', en: 'Lite' },
  { id: 'medium', bm: 'Sederhana', en: 'Balanced' },
  { id: 'high', bm: 'Tinggi', en: 'High' },
];

const TACH_SEGMENTS = 12;

function getCarUnlockBadge(
  carId: CarId,
  lang: 'bm' | 'en',
  storage: InitialKStorageState,
  mathTotalStars: number,
  unlockAllMode: boolean
): { unlocked: boolean; label: string } {
  const spec = getCarSpec(carId);
  const unlocked = isCarUnlocked(carId, storage, mathTotalStars, unlockAllMode);
  if (unlocked) {
    return { unlocked: true, label: lang === 'bm' ? 'Terbuka' : 'Unlocked' };
  }
  const parts: string[] = [];
  if (spec.unlock.requiredMathStars > 0) {
    parts.push(`${spec.unlock.requiredMathStars}★`);
  }
  if (spec.unlock.requiredRuns > 0) {
    parts.push(
      lang === 'bm'
        ? `${spec.unlock.requiredRuns} Lumba`
        : `${spec.unlock.requiredRuns} ${spec.unlock.requiredRuns === 1 ? 'Run' : 'Runs'}`
    );
  }
  if (spec.unlock.requiresThreeStarRun) {
    parts.push(lang === 'bm' ? '3★ Podium' : '3★ Podium');
  }
  return { unlocked: false, label: parts.join(' / ') };
}

function getCameraLabel(mode: CameraMode, lang: 'bm' | 'en'): string {
  if (mode === 'chase-close') return lang === 'bm' ? 'Dekat' : 'Close';
  if (mode === 'chase-far') return lang === 'bm' ? 'Jauh' : 'Far';
  if (mode === 'bumper') return 'Bumper';
  if (mode === 'orbit') return 'Orbit';
  return lang === 'bm' ? 'Bonet' : 'Hood';
}

export function InitialKGentingGame({
  difficulty,
  soundEnabled,
  lang,
  onScoreChange,
}: ArcadeGameComponentProps) {
  const isBm = lang === 'bm';
  const {
    progress,
    selectedYear,
    setSelectedYear,
    hasParentPin,
    setParentPin,
    verifyParentPin,
    setQuestUnlockAll,
    recordArcadeResult,
    recordSkillAttempt,
  } = useApp();

  const rewardGate = useMemo(
    () => evaluateRewardGate(progress, selectedYear),
    [progress, selectedYear]
  );

  const [pinPanelOpen, setPinPanelOpen] = useState(false);
  const [parentCheckInput, setParentCheckInput] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [pinConfirmInput, setPinConfirmInput] = useState('');
  const [pinError, setPinError] = useState('');

  const mathTotalStars = useMemo(() => {
    const questStars = Object.values(progress.quest.stageStars).reduce((sum, s) => sum + s, 0);
    const arcadeStars = Object.values(progress.quest.arcadeRecords ?? {}).reduce(
      (sum, rec) => sum + rec.bestStars,
      0
    );
    return questStars + arcadeStars;
  }, [progress.quest.arcadeRecords, progress.quest.stageStars]);

  const unlockAllMode = progress.quest.unlockAllMode;

  const [storage, setStorage] = useState<InitialKStorageState>(() => readInitialKStorage());
  const [config, setConfig] = useState<GameRunConfig>(() => {
    const initial = readInitialKStorage();
    const prefs = initial.preferences;
    const validCar = isCarUnlocked(prefs.carId, initial, 0, false) ? prefs.carId : 'kira-v-gt';
    return {
      scene: prefs.scene,
      mode: prefs.mode,
      trackLength: prefs.trackLength,
      difficulty,
      carId: validCar,
      paintId: prefs.paintId,
      graphics: prefs.graphics,
      controls: prefs.controls,
      musicEnabled: soundEnabled ? prefs.musicEnabled : false,
      sfxEnabled: soundEnabled ? prefs.sfxEnabled : false,
      motionBlur: prefs.motionBlur,
      nickname: prefs.nickname,
      plateText: prefs.plateText || 'KSR 2026',
    };
  });

  const [snapshot, setSnapshot] = useState<HudSnapshot | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [drawer, setDrawer] = useState<LobbyDrawer>('none');
  const [summaryMeta, setSummaryMeta] = useState<SummaryMeta | null>(null);
  const [isTouchViewport, setIsTouchViewport] = useState<boolean>(detectTouchViewport);

  // Leaderboard filters
  const [lbTrack, setLbTrack] = useState<TrackLengthId | 'all'>('all');
  const [lbScene, setLbScene] = useState<SceneWeather | 'all'>('all');
  const [lbMode, setLbMode] = useState<GameMode | 'all'>('all');

  // Touch steering slider visual state
  const [steerValue, setSteerValue] = useState(0);
  const [touchState, setTouchState] = useState({
    gas: false,
    brake: false,
    drift: false,
    boost: false,
  });

  const gameRootRef = useRef<HTMLDivElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const minimapCanvasRef = useRef<HTMLCanvasElement>(null);
  const controllerRef = useRef<InitialKSceneController | null>(null);
  const steerSliderRef = useRef<HTMLDivElement>(null);
  const steerPointerIdRef = useRef<number | null>(null);

  // Keep latest callbacks/state in refs for controller event handlers
  const storageRef = useRef(storage);
  const configRef = useRef(config);
  const mathTotalStarsRef = useRef(mathTotalStars);
  const onScoreChangeRef = useRef(onScoreChange);
  const recordArcadeResultRef = useRef(recordArcadeResult);
  const recordSkillAttemptRef = useRef(recordSkillAttempt);
  const isBmRef = useRef(isBm);
  const lastReportedScoreRef = useRef(-1);
  const lastReportedPhaseRef = useRef<GamePhase>('lobby');
  const lastRunRecordedKeyRef = useRef<string | null>(null);

  storageRef.current = storage;
  configRef.current = config;
  mathTotalStarsRef.current = mathTotalStars;
  onScoreChangeRef.current = onScoreChange;
  recordArcadeResultRef.current = recordArcadeResult;
  recordSkillAttemptRef.current = recordSkillAttempt;
  isBmRef.current = isBm;

  // Ensure saved carId unlocks once mathTotalStars/unlockAllMode are known
  useEffect(() => {
    const savedCar = storage.preferences.carId;
    if (
      savedCar !== config.carId &&
      isCarUnlocked(savedCar, storage, mathTotalStars, unlockAllMode)
    ) {
      setConfig((prev) => ({ ...prev, carId: savedCar }));
      controllerRef.current?.updateConfig({ carId: savedCar });
    }
    // Only run on mount / unlock state change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mathTotalStars, unlockAllMode]);

  // Listen to viewport / coarse pointer changes for handheld controls visibility
  useEffect(() => {
    const onResize = () => setIsTouchViewport(detectTouchViewport());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Mount & cleanly destroy InitialKSceneController (StrictMode safe; skip WebGL mount while locked)
  useEffect(() => {
    if (!rewardGate.unlocked) return;
    const host = canvasHostRef.current;
    if (!host) return;

    let controller: InitialKSceneController | null = null;
    try {
      controller = new InitialKSceneController(host, minimapCanvasRef.current, configRef.current, {
        onSnapshot: (snap) => {
          setSnapshot(snap);
          if (snap.webglError) {
            setWebglError(snap.webglError);
          }
          const scoreVal = Math.round(snap.physics.totalDriftScore + snap.physics.driftScore * snap.physics.driftCombo);
          if (scoreVal !== lastReportedScoreRef.current || snap.phase !== lastReportedPhaseRef.current) {
            lastReportedScoreRef.current = scoreVal;
            lastReportedPhaseRef.current = snap.phase;
            const roundLabel =
              snap.phase === 'racing' || snap.phase === 'countdown' || snap.phase === 'paused'
                ? `${(snap.physics.s / 1000).toFixed(1)} / ${(snap.trackLength === 'full' ? 8.0 : 3.2).toFixed(1)} km`
                : undefined;
            onScoreChangeRef.current(scoreVal, roundLabel);
          }
        },
        onPhaseChange: (phase) => {
          if (phase === 'lobby' || phase === 'countdown') {
            setSummaryMeta(null);
            lastRunRecordedKeyRef.current = null;
          }
        },
        onWebglError: (message) => {
          setWebglError(message);
        },
        onRunComplete: (payload) => {
          const runKey = `${payload.outcome}-${payload.mode}-${payload.timeMs}-${payload.score}-${payload.mathCorrect}`;
          if (lastRunRecordedKeyRef.current === runKey) return;
          lastRunRecordedKeyRef.current = runKey;

          const activeCfg = configRef.current;
          const recorded = recordRunToStorage(
            storageRef.current,
            payload,
            activeCfg.nickname.trim(),
            activeCfg.plateText.trim() || 'KSR 2026',
            mathTotalStarsRef.current
          );
          writeInitialKStorage(recorded.next);
          setStorage(recorded.next);

          const arcadeRes = recordArcadeResultRef.current({
            gameId: 'initial-k-genting',
            score: payload.score,
            stars: payload.stars,
            xpReward: 100,
          });

          if (payload.mode === 'turbo-sifir') {
            recordSkillAttemptRef.current({
              skillId: 'sifir_2_9',
              questionId: `initial-k-turbo-${Date.now()}`,
              correct:
                payload.mathTotal > 0
                  ? payload.mathCorrect >= Math.ceil(payload.mathTotal * 0.6)
                  : payload.outcome === 'finished',
              hintLevel: 0,
            });
          }

          onScoreChangeRef.current(
            payload.score,
            payload.outcome === 'busted'
              ? isBmRef.current
                ? 'Ditangkap'
                : 'Busted'
              : isBmRef.current
                ? 'Tamat'
                : 'Finished'
          );

          setSummaryMeta({
            payload,
            xpEarned: arcadeRes.xpEarned,
            isNewBest: recorded.isNewBest || arcadeRes.isNewBest,
            rank: recorded.rank,
            newlyUnlockedCars: recorded.newlyUnlockedCars,
          });
        },
      });
      controllerRef.current = controller;
      setSnapshot(controller.getSnapshot());
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'WebGL initialization failed';
      setWebglError(msg);
    }

    return () => {
      controller?.destroy();
      controllerRef.current = null;
    };
  }, [rewardGate.unlocked]);

  // Re-attach minimap canvas whenever phase enters racing / canvas element mounts
  const phase: GamePhase = snapshot?.phase ?? 'lobby';
  useEffect(() => {
    controllerRef.current?.setMinimapCanvas(minimapCanvasRef.current);
  }, [phase]);

  // Smoothly pan lobby hero car left out from behind right drawer (Tetapan / Garaj / Carta)
  useEffect(() => {
    if (!rewardGate.unlocked) return;
    if (phase !== 'lobby') {
      controllerRef.current?.setLobbyDrawerOffset(0);
      return;
    }
    const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 640;
    const offset = !isDesktop ? 0 : drawer !== 'none' ? 1.05 : -0.78;
    controllerRef.current?.setLobbyDrawerOffset(offset);
  }, [drawer, phase, isTouchViewport, rewardGate.unlocked]);

  // Sync ArcadeGameShell difficulty prop into controller
  useEffect(() => {
    setConfig((prev) => {
      if (prev.difficulty === difficulty) return prev;
      const next = { ...prev, difficulty };
      controllerRef.current?.updateConfig({ difficulty });
      return next;
    });
  }, [difficulty]);

  // Sync ArcadeGameShell global soundEnabled toggle cleanly
  useEffect(() => {
    setConfig((prev) => {
      const prefs = storageRef.current.preferences;
      const nextMusic = soundEnabled ? prefs.musicEnabled : false;
      const nextSfx = soundEnabled ? prefs.sfxEnabled : false;
      if (prev.musicEnabled === nextMusic && prev.sfxEnabled === nextSfx) return prev;
      controllerRef.current?.updateConfig({ musicEnabled: nextMusic, sfxEnabled: nextSfx });
      return { ...prev, musicEnabled: nextMusic, sfxEnabled: nextSfx };
    });
  }, [soundEnabled]);

  const applyConfigPatch = useCallback((patch: Partial<GameRunConfig>, persist = true) => {
    setConfig((prev) => {
      const next = { ...prev, ...patch };
      controllerRef.current?.updateConfig(patch);
      if (persist) {
        const nextStorage = updatePreferences(storageRef.current, {
          ...(patch.scene !== undefined ? { scene: patch.scene } : {}),
          ...(patch.mode !== undefined ? { mode: patch.mode } : {}),
          ...(patch.trackLength !== undefined ? { trackLength: patch.trackLength } : {}),
          ...(patch.difficulty !== undefined ? { difficulty: patch.difficulty } : {}),
          ...(patch.graphics !== undefined ? { graphics: patch.graphics } : {}),
          ...(patch.controls !== undefined ? { controls: patch.controls } : {}),
          ...(patch.musicEnabled !== undefined ? { musicEnabled: patch.musicEnabled } : {}),
          ...(patch.sfxEnabled !== undefined ? { sfxEnabled: patch.sfxEnabled } : {}),
          ...(patch.motionBlur !== undefined ? { motionBlur: patch.motionBlur } : {}),
          ...(patch.carId !== undefined ? { carId: patch.carId } : {}),
          ...(patch.paintId !== undefined ? { paintId: patch.paintId } : {}),
          ...(patch.nickname !== undefined ? { nickname: patch.nickname } : {}),
          ...(patch.plateText !== undefined ? { plateText: patch.plateText } : {}),
        });
        writeInitialKStorage(nextStorage);
        setStorage(nextStorage);
      }
      return next;
    });
  }, []);

  const scrollBelowNavbar = useCallback(() => {
    const el = gameRootRef.current;
    if (!el || typeof window === 'undefined') return;
    const headerH = document.querySelector('header')?.getBoundingClientRect().height ?? 64;
    const rect = el.getBoundingClientRect();
    const targetTop = Math.max(0, rect.top + window.scrollY - headerH - 8);
    window.scrollTo({ top: targetTop, behavior: 'auto' });
  }, []);

  const launchMode = useCallback(
    (mode: GameMode) => {
      setDrawer('none');
      setSummaryMeta(null);
      lastRunRecordedKeyRef.current = null;
      applyConfigPatch({ mode });
      controllerRef.current?.startRace();
      scrollBelowNavbar();
    },
    [applyConfigPatch, scrollBelowNavbar]
  );

  const handleCarSelect = useCallback(
    (carId: CarId) => {
      if (!isCarUnlocked(carId, storage, mathTotalStars, unlockAllMode)) return;
      const spec = getCarSpec(carId);
      applyConfigPatch({ carId, paintId: spec.defaultPaint });
    },
    [applyConfigPatch, mathTotalStars, storage, unlockAllMode]
  );

  const handleRestart = useCallback(() => {
    setSummaryMeta(null);
    lastRunRecordedKeyRef.current = null;
    controllerRef.current?.restart();
    scrollBelowNavbar();
  }, [scrollBelowNavbar]);

  const handleReturnToLobby = useCallback(() => {
    setSummaryMeta(null);
    lastRunRecordedKeyRef.current = null;
    controllerRef.current?.returnToLobby();
  }, []);

  // Touch steering slider pointer capture handlers
  const updateSteerFromPointer = useCallback((clientX: number) => {
    const el = steerSliderRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const rel = (clientX - rect.left) / rect.width;
    const clamped = Math.max(-1, Math.min(1, rel * 2 - 1));
    setSteerValue(clamped);
    controllerRef.current?.setVirtualInput({ steer: clamped });
  }, []);

  const handleSteerPointerDown = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.currentTarget.setPointerCapture?.(e.pointerId);
      steerPointerIdRef.current = e.pointerId;
      updateSteerFromPointer(e.clientX);
    },
    [updateSteerFromPointer]
  );

  const handleSteerPointerMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (steerPointerIdRef.current !== e.pointerId) return;
      e.preventDefault();
      updateSteerFromPointer(e.clientX);
    },
    [updateSteerFromPointer]
  );

  const handleSteerPointerUp = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    if (steerPointerIdRef.current !== null && steerPointerIdRef.current !== e.pointerId) return;
    steerPointerIdRef.current = null;
    setSteerValue(0);
    controllerRef.current?.setVirtualInput({ steer: 0 });
  }, []);

  const setPadState = useCallback(
    (key: 'gas' | 'brake' | 'drift' | 'boost', pressed: boolean) => {
      setTouchState((prev) => ({ ...prev, [key]: pressed }));
      if (key === 'gas') controllerRef.current?.setVirtualInput({ throttle: pressed ? 1 : 0 });
      if (key === 'brake') controllerRef.current?.setVirtualInput({ brake: pressed ? 1 : 0 });
      if (key === 'drift') controllerRef.current?.setVirtualInput({ drift: pressed });
      if (key === 'boost') controllerRef.current?.setVirtualInput({ boost: pressed });
    },
    []
  );

  // Release any held touch inputs if leaving racing phase or window loses focus
  useEffect(() => {
    const clearTouchInputs = () => {
      setSteerValue(0);
      setTouchState({ gas: false, brake: false, drift: false, boost: false });
      controllerRef.current?.setVirtualInput({
        steer: 0,
        throttle: 0,
        brake: 0,
        drift: false,
        boost: false,
      });
    };

    if (phase !== 'racing' && phase !== 'countdown') {
      clearTouchInputs();
    }

    const onVisibilityChange = () => {
      if (document.hidden) clearTouchInputs();
    };
    window.addEventListener('blur', clearTouchInputs);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.removeEventListener('blur', clearTouchInputs);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [phase]);

  const filteredEntries = useMemo(
    () =>
      filterLeaderboard(storage.leaderboard, {
        trackLength: lbTrack,
        scene: lbScene,
        mode: lbMode,
      }).slice(0, 10),
    [lbMode, lbScene, lbTrack, storage.leaderboard]
  );

  const physics = snapshot?.physics;
  const nextPaceNote = snapshot?.nextPaceNote ?? null;
  const activeGate = physics?.activeMathGate ?? null;
  const isGateSlowMo =
    config.mode === 'turbo-sifir' &&
    phase === 'racing' &&
    (physics?.gateTimeScale ?? 1) < 0.92;
  const currentLane = physics ? detectLane(physics.lateral) : 'center';
  const showHandheldControls =
    (phase === 'racing' || phase === 'countdown') &&
    (config.controls === 'handheld' || isTouchViewport);
  const trackTotalKm = (snapshot?.trackLength ?? config.trackLength) === 'full' ? 8.0 : 3.2;

  const isPenaltyFlash =
    physics !== undefined &&
    physics.penaltyMs > 0 &&
    physics.lastPenaltyAtMs > 0 &&
    physics.elapsedMs - physics.lastPenaltyAtMs < 1100;

  const lastGateFlash =
    physics?.lastGateResult && physics.elapsedMs - physics.lastGateResult.timestampMs < 1700
      ? physics.lastGateResult
      : null;

  const isPoliceUrgent =
    config.mode === 'pursuit' && physics !== undefined && physics.policeDistanceM < 18;

  const currentCarSpec = getCarSpec(config.carId);
  const currentPaint = getPaintPreset(config.paintId);

  const toggleAudio = useCallback(() => {
    const anyOn = config.musicEnabled || config.sfxEnabled;
    applyConfigPatch({ musicEnabled: !anyOn, sfxEnabled: !anyOn });
  }, [applyConfigPatch, config.musicEnabled, config.sfxEnabled]);

  const activeTachBars = physics
    ? Math.max(1, Math.min(TACH_SEGMENTS, Math.round(physics.rpm * TACH_SEGMENTS)))
    : 2;

  const isHairpin =
    nextPaceNote?.direction === 'hairpin-left' || nextPaceNote?.direction === 'hairpin-right';

  const handlePinUnlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasParentPin) {
      if (parentCheckInput.trim() !== '84') {
        setPinError(
          isBm
            ? 'Jawapan semakan ibu bapa belum tepat. Cuba kira semula 14 × 6.'
            : 'Parent check answer is not quite right. Please recalculate 14 × 6.'
        );
        return;
      }
      if (!/^\d{4}$/.test(pinInput)) {
        setPinError(
          isBm
            ? 'Sila masukkan PIN tepat 4 digit nombor (contoh: 2468).'
            : 'Please enter an exact 4-digit numeric PIN (e.g. 2468).'
        );
        return;
      }
      if (pinConfirmInput !== pinInput) {
        setPinError(
          isBm
            ? 'Pengesahan PIN tidak sepadan. Sila semak semula.'
            : 'PIN confirmation does not match. Please try again.'
        );
        return;
      }
      setParentPin(pinInput);
      setQuestUnlockAll(true);
      setPinPanelOpen(false);
      setPinError('');
      setParentCheckInput('');
      setPinInput('');
      setPinConfirmInput('');
      return;
    }

    if (!/^\d{4}$/.test(pinInput) || !verifyParentPin(pinInput)) {
      setPinError(
        isBm
          ? 'PIN tidak sah. Sila cuba PIN 4 digit yang telah ditetapkan.'
          : 'Incorrect PIN. Please enter the 4-digit PIN you previously set.'
      );
      return;
    }
    setQuestUnlockAll(true);
    setPinPanelOpen(false);
    setPinError('');
    setPinInput('');
  };

  if (!rewardGate.unlocked) {
    return (
      <section
        data-testid="initial-k-locked-gate"
        className="w-full overflow-hidden rounded-2xl border-2 border-[#FACC15] bg-slate-950 p-4 text-white shadow-[var(--shadow-md)] sm:p-6"
      >
        <div className="space-y-5">
          {/* Header */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0 space-y-2">
              <div className="inline-flex items-center gap-2 rounded-md bg-[#FACC15] px-2.5 py-1 text-[11px] font-black tracking-wide text-slate-950 uppercase">
                <Lock aria-hidden="true" className="h-3.5 w-3.5" />
                <span>
                  {isBm
                    ? `HADIAH TERKUNCI · TAHUN ${rewardGate.year}`
                    : `REWARD LOCKED · YEAR ${rewardGate.year}`}
                </span>
              </div>
              <h2 className="font-display text-2xl font-black italic tracking-tight sm:text-3xl">
                INITIAL <span className="text-[#FACC15]">K</span>: Genting Drift 3D
              </h2>
              <p className="max-w-2xl text-xs leading-relaxed text-slate-200 sm:text-sm">
                {isBm
                  ? `Lulus semua ${rewardGate.totalChapters} Kuiz Bab (≥60%) dan Kertas UASA Tahun ${rewardGate.year} (Gred A/B/C) untuk membuka permainan lumba 3D ini.`
                  : `Pass all ${rewardGate.totalChapters} Chapter Quizzes (≥60%) and the Year ${rewardGate.year} UASA Exam (Grade A/B/C) to unlock this 3D racing reward.`}
              </p>
            </div>
            <div className="shrink-0 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-center tabular-nums">
              <div className="text-[11px] font-bold text-slate-300 uppercase">
                {isBm ? 'Kemajuan' : 'Progress'}
              </div>
              <div className="font-display text-2xl font-black text-[#FACC15]">
                {rewardGate.progressPercent}%
              </div>
              <div className="text-[11px] font-semibold text-slate-200">
                {rewardGate.passedChaptersCount}/{rewardGate.totalChapters}{' '}
                {isBm ? 'Kuiz' : 'Quizzes'} · {rewardGate.uasaPassed ? '1/1' : '0/1'} UASA
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div
            role="progressbar"
            aria-valuenow={rewardGate.progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={isBm ? 'Kemajuan membuka hadiah' : 'Reward unlock progress'}
            className="h-3 w-full overflow-hidden rounded-full bg-slate-800"
          >
            <div
              className="h-full rounded-full bg-[#FACC15] transition-[width] duration-300"
              style={{ width: `${rewardGate.progressPercent}%` }}
            />
          </div>

          {/* Year Selector Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-300">
              {isBm ? 'Pilih Tahun:' : 'Select Year:'}
            </span>
            {REWARD_YEARS.map((y) => {
              const active = y === selectedYear;
              return (
                <button
                  key={y}
                  type="button"
                  onClick={() => setSelectedYear(y)}
                  aria-pressed={active}
                  className={`min-h-[36px] rounded-lg border px-3 py-1 text-xs font-extrabold transition-colors ${
                    active
                      ? 'border-[#FACC15] bg-[#FACC15] text-slate-950'
                      : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-slate-500'
                  }`}
                >
                  {isBm ? `Tahun ${y}` : `Year ${y}`}
                </button>
              );
            })}
          </div>

          {/* 9-Item Exam Checklist: 8 Chapter Quizzes + 1 UASA */}
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {rewardGate.chapters.map((ch) => (
              <a
                key={ch.id}
                href={`#/chapter/${ch.id}`}
                className={`flex items-center justify-between gap-3 rounded-xl border p-3 transition-colors ${
                  ch.passed
                    ? 'border-emerald-500/70 bg-emerald-950/60 text-white hover:bg-emerald-900/60'
                    : 'border-slate-700 bg-slate-900 text-white hover:border-[#FACC15]'
                }`}
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="text-[11px] font-extrabold tracking-wide text-slate-300">
                    {ch.dskpCode}
                  </div>
                  <div className="truncate text-xs font-bold text-white sm:text-sm">
                    {pickText(ch.title, lang)}
                  </div>
                  <div
                    className={`text-[11px] font-semibold ${
                      ch.passed ? 'text-emerald-300' : 'text-amber-300'
                    }`}
                  >
                    {ch.passed
                      ? `${isBm ? 'Lulus' : 'Passed'} · ${ch.bestPercent}%`
                      : ch.attempted
                        ? `${isBm ? 'Belum lulus' : 'Not passed'} · ${ch.bestPercent}% (≥60%)`
                        : isBm
                          ? 'Ambil Kuiz (≥60%)'
                          : 'Take Quiz (≥60%)'}
                  </div>
                </div>
                {ch.passed ? (
                  <CheckCircle2 aria-hidden="true" className="h-5 w-5 shrink-0 text-emerald-400" />
                ) : (
                  <Lock aria-hidden="true" className="h-4 w-4 shrink-0 text-amber-300" />
                )}
              </a>
            ))}

            {/* UASA Card */}
            <a
              href="#/uasa"
              className={`flex items-center justify-between gap-3 rounded-xl border p-3 transition-colors ${
                rewardGate.uasaPassed
                  ? 'border-emerald-500/70 bg-emerald-950/60 text-white hover:bg-emerald-900/60'
                  : 'border-amber-400/70 bg-amber-950/40 text-white hover:border-[#FACC15]'
              }`}
            >
              <div className="min-w-0 space-y-0.5">
                <div className="text-[11px] font-extrabold tracking-wide text-amber-300 uppercase">
                  {isBm ? `Ujian Akhir · Tahun ${rewardGate.year}` : `Final Exam · Year ${rewardGate.year}`}
                </div>
                <div className="truncate text-xs font-bold text-white sm:text-sm">
                  {isBm ? `Kertas UASA Tahun ${rewardGate.year}` : `Year ${rewardGate.year} UASA Paper`}
                </div>
                <div
                  className={`text-[11px] font-semibold ${
                    rewardGate.uasaPassed ? 'text-emerald-300' : 'text-amber-200'
                  }`}
                >
                  {rewardGate.uasaPassed && rewardGate.bestUasa
                    ? `${isBm ? 'Lulus' : 'Passed'} · ${isBm ? 'Gred' : 'Grade'} ${rewardGate.bestUasa.grade} (${rewardGate.bestUasa.percentage}%)`
                    : rewardGate.bestUasa
                      ? `${isBm ? 'Terbaik' : 'Best'}: ${isBm ? 'Gred' : 'Grade'} ${rewardGate.bestUasa.grade} (${rewardGate.bestUasa.percentage}%) · ${isBm ? 'Perlu A/B/C' : 'Need A/B/C'}`
                      : isBm
                        ? `Ambil UASA Tahun ${rewardGate.year} (Gred A/B/C)`
                        : `Take Year ${rewardGate.year} UASA (Grade A/B/C)`}
                </div>
              </div>
              {rewardGate.uasaPassed ? (
                <CheckCircle2 aria-hidden="true" className="h-5 w-5 shrink-0 text-emerald-400" />
              ) : (
                <Lock aria-hidden="true" className="h-4 w-4 shrink-0 text-amber-300" />
              )}
            </a>
          </div>

          {/* Parent / Teacher / Tester PIN Bypass */}
          <div className="border-t border-slate-800 pt-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                data-testid="initial-k-pin-unlock-trigger"
                onClick={() => {
                  setPinPanelOpen((prev) => !prev);
                  setPinError('');
                }}
                aria-expanded={pinPanelOpen}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-600 bg-slate-900 px-4 py-2 text-xs font-bold text-slate-100 transition-colors hover:border-[#FACC15] hover:text-[#FACC15] sm:text-sm"
              >
                <Unlock aria-hidden="true" className="h-4 w-4" />
                <span>
                  {isBm
                    ? 'Buka Dengan PIN Guru / Ibu Bapa (Mod Uji)'
                    : 'Unlock with Teacher / Parent PIN (Test Mode)'}
                </span>
              </button>
              <a
                href="#/quest/arcade"
                className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-white"
              >
                <ArrowLeft aria-hidden="true" className="h-4 w-4" />
                <span>{isBm ? 'Kembali ke Arkade' : 'Back to Arcade'}</span>
              </a>
            </div>

            {pinPanelOpen && (
              <form
                data-testid="initial-k-pin-form"
                onSubmit={handlePinUnlockSubmit}
                className="mt-4 max-w-md space-y-3 rounded-xl border border-slate-700 bg-slate-900 p-4"
              >
                <p className="text-xs leading-relaxed text-slate-200">
                  {!hasParentPin
                    ? isBm
                      ? 'Kali pertama: jawab soalan semakan ibu bapa dan tetapkan PIN 4 digit untuk membuka Mod Uji.'
                      : 'First time: answer the parent check and set a 4-digit PIN to enable Test Mode.'
                    : isBm
                      ? 'Masukkan PIN 4 digit ibu bapa / guru yang telah ditetapkan.'
                      : 'Enter your 4-digit parent / teacher PIN.'}
                </p>

                {!hasParentPin && (
                  <label className="block space-y-1">
                    <span className="text-xs font-bold text-slate-200">
                      {isBm ? 'Semakan Ibu Bapa: Berapa 14 × 6?' : 'Parent Check: What is 14 × 6?'}
                    </span>
                    <input
                      data-testid="initial-k-parent-check"
                      type="text"
                      inputMode="numeric"
                      value={parentCheckInput}
                      onChange={(e) => setParentCheckInput(e.target.value)}
                      placeholder="84"
                      className="w-full rounded-lg border border-slate-600 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-[#FACC15] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FACC15]"
                    />
                  </label>
                )}

                <label className="block space-y-1">
                  <span className="text-xs font-bold text-slate-200">
                    {isBm ? 'PIN 4 Digit' : '4-Digit PIN'}
                  </span>
                  <input
                    data-testid="initial-k-pin-input"
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    placeholder="••••"
                    className="w-full rounded-lg border border-slate-600 bg-slate-950 px-3 py-2 text-sm tracking-widest text-white placeholder-slate-500 focus:border-[#FACC15] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FACC15]"
                  />
                </label>

                {!hasParentPin && (
                  <label className="block space-y-1">
                    <span className="text-xs font-bold text-slate-200">
                      {isBm ? 'Sahkan PIN 4 Digit' : 'Confirm 4-Digit PIN'}
                    </span>
                    <input
                      data-testid="initial-k-pin-confirm"
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      value={pinConfirmInput}
                      onChange={(e) =>
                        setPinConfirmInput(e.target.value.replace(/\D/g, '').slice(0, 4))
                      }
                      placeholder="••••"
                      className="w-full rounded-lg border border-slate-600 bg-slate-950 px-3 py-2 text-sm tracking-widest text-white placeholder-slate-500 focus:border-[#FACC15] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FACC15]"
                    />
                  </label>
                )}

                {pinError && (
                  <p
                    role="alert"
                    className="rounded-lg border border-rose-500/60 bg-rose-950/70 px-3 py-2 text-xs font-semibold text-rose-200"
                  >
                    {pinError}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="submit"
                    data-testid="initial-k-pin-submit"
                    className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#FACC15] px-4 py-2 text-xs font-black text-slate-950 hover:bg-yellow-300"
                  >
                    <Unlock aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>{isBm ? 'Buka Permainan' : 'Unlock Game'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPinPanelOpen(false);
                      setPinError('');
                    }}
                    className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-slate-700 px-4 py-2 text-xs font-bold text-slate-200 hover:border-slate-500"
                  >
                    {isBm ? 'Batal' : 'Cancel'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <div
      ref={gameRootRef}
      data-testid="initial-k-root"
      className="relative h-[620px] max-h-[82dvh] w-full scroll-mt-20 overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 text-white select-none sm:h-auto sm:max-h-none sm:aspect-[16/10] sm:min-h-[540px] lg:min-h-[600px]"
    >
      {/* Live 3D WebGL Canvas Mount */}
      <div
        ref={canvasHostRef}
        role="region"
        className="absolute inset-0 h-full w-full"
        aria-label={isBm ? 'Paparan lumba 3D Genting Highlands' : 'Genting Highlands 3D racing viewport'}
      />

      {/* WebGL Error Graceful Fallback */}
      {webglError && (
        <div
          role="alert"
          className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/95 p-6 text-center"
        >
          <div className="max-w-md space-y-4 rounded-2xl border border-amber-400/50 bg-slate-900 p-6 shadow-2xl">
            <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl bg-amber-400/20 text-amber-300">
              <ShieldAlert aria-hidden="true" className="h-6 w-6" />
            </div>
            <h2 className="font-display text-xl font-black text-white">
              {isBm ? 'Mod 3D Tidak Tersedia' : '3D WebGL Unavailable'}
            </h2>
            <p className="text-xs leading-relaxed text-slate-300 sm:text-sm">
              {isBm
                ? 'Pelayar atau peranti ini tidak dapat memulakan grafik 3D WebGL. Cuba aktifkan pecutan perkakasan atau kembali ke menu Arkade.'
                : 'This browser or device could not start 3D WebGL graphics. Try enabling hardware acceleration or return to the Arcade menu.'}
            </p>
            <p className="rounded-lg bg-slate-950/80 px-3 py-1.5 font-mono text-[11px] text-amber-300 break-words">
              {webglError}
            </p>
            <a
              href="#/quest/arcade"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#FACC15] px-5 py-2.5 text-sm font-black text-slate-950"
            >
              <ArrowLeft aria-hidden="true" className="h-4 w-4" />
              <span>{isBm ? 'Kembali ke Arkade' : 'Back to Arcade'}</span>
            </a>
          </div>
        </div>
      )}

      {/* ==================== LOBBY OVERLAY ==================== */}
      {!webglError && phase === 'lobby' && (
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-3 sm:p-5">
          {/* Subtle left scrim to keep hero car & Genting vista bright and clear */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-full bg-gradient-to-r from-slate-950/78 via-slate-950/34 to-transparent sm:w-[48%]"
          />

          {/* Top Bar: Racing stripe eyebrow + Star Pill */}
          <div className="relative flex flex-wrap items-center justify-between gap-2">
            <div className="pointer-events-auto inline-flex items-center gap-2 rounded-lg bg-slate-950/80 px-2.5 py-1.5 backdrop-blur-sm border border-white/15">
              <span
                aria-hidden="true"
                className="h-4 w-2 -skew-x-12 rounded-xs bg-[#FACC15]"
              />
              <span className="text-[10px] font-black tracking-widest text-amber-300 uppercase sm:text-[11px]">
                {isBm
                  ? 'GENTING HIGHLANDS · HADIAH PELAJAR KSSR'
                  : 'GENTING HIGHLANDS · KSSR STUDENT REWARD'}
              </span>
            </div>

            <div className="pointer-events-auto inline-flex items-center gap-2">
              {snapshot?.gamepadConnected && (
                <span
                  data-testid="initial-k-gamepad-badge"
                  className="inline-flex items-center gap-1 rounded-full border border-cyan-400/60 bg-slate-950/85 px-2.5 py-1 text-[11px] font-bold text-cyan-200 backdrop-blur-sm"
                >
                  <span>{isBm ? 'Gamepad Aktif' : 'Gamepad'}</span>
                </span>
              )}
              {snapshot?.liteMode && (
                <span
                  data-testid="initial-k-lite-badge"
                  className="inline-flex items-center gap-1 rounded-full border border-emerald-400/60 bg-slate-950/85 px-2.5 py-1 text-[11px] font-bold text-emerald-200 backdrop-blur-sm"
                >
                  <span>Lite</span>
                </span>
              )}
              {rewardGate.bypassedByUnlockAll && !rewardGate.examsAllPassed && (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/60 bg-slate-950/85 px-2.5 py-1 text-[11px] font-bold text-emerald-300 backdrop-blur-sm">
                  <Unlock aria-hidden="true" className="h-3 w-3" />
                  <span>{isBm ? 'Mod Uji Guru / Ibu Bapa' : 'Teacher / Parent Unlock'}</span>
                </span>
              )}
              <span className="inline-flex items-center gap-1 rounded-full border border-[#FACC15]/60 bg-slate-950/85 px-2.5 py-1 text-xs font-extrabold text-[#FACC15] tabular-nums backdrop-blur-sm">
                <Star aria-hidden="true" className="h-3.5 w-3.5 fill-current" />
                <span>
                  {mathTotalStars} {isBm ? 'Bintang' : 'Stars'}
                </span>
              </span>
              <button
                type="button"
                onClick={toggleAudio}
                aria-label={
                  config.musicEnabled || config.sfxEnabled
                    ? isBm
                      ? 'Senyapkan audio permainan'
                      : 'Mute game audio'
                    : isBm
                      ? 'Aktifkan audio permainan'
                      : 'Enable game audio'
                }
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-slate-950/80 text-white backdrop-blur-sm transition-colors hover:border-[#FACC15] hover:text-[#FACC15]"
              >
                {config.musicEnabled || config.sfxEnabled ? (
                  <Volume2 aria-hidden="true" className="h-4 w-4" />
                ) : (
                  <VolumeX aria-hidden="true" className="h-4 w-4 text-slate-400" />
                )}
              </button>
            </div>
          </div>

          {/* Center-Left Hero Title & 4 Mode CTAs */}
          <div className="relative flex min-h-0 flex-1 items-center gap-4 py-2">
            <div className="pointer-events-auto flex w-full max-w-[330px] flex-col gap-3 sm:max-w-[360px]">
              {/* Skewed Motorsport Wordmark */}
              <div className="space-y-0.5">
                <div className="-skew-x-12 font-display text-4xl font-black tracking-tighter text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.85)] sm:text-6xl leading-none">
                  INITIAL <span className="text-[#FACC15]">K</span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold text-slate-200 drop-shadow">
                  <span>{pickText(currentCarSpec.name, lang)}</span>
                  <span className="text-white/50">·</span>
                  <span
                    className="inline-flex items-center gap-1 rounded bg-slate-950/75 px-1.5 py-0.5 font-mono text-[10px] font-extrabold text-[#FACC15] border border-white/15"
                  >
                    {config.plateText || 'KSR 2026'}
                  </span>
                </div>
              </div>

              {/* Primary + 3 Mode CTAs */}
              <div className="grid grid-cols-1 gap-2">
                <button
                  type="button"
                  data-testid="initial-k-mode-ranked"
                  onClick={() => launchMode('ranked')}
                  className="group flex min-h-[46px] -skew-x-6 items-center justify-between rounded-xl bg-[#FACC15] px-4 py-2.5 text-left text-slate-950 shadow-[0_6px_20px_rgba(250,204,21,0.35)] transition-transform hover:bg-yellow-300 active:scale-[0.98]"
                >
                  <span className="skew-x-6 flex items-center gap-2">
                    <Trophy aria-hidden="true" className="h-4 w-4 shrink-0" />
                    <span className="font-display text-sm font-black italic tracking-tight sm:text-base">
                      {isBm ? 'LUMBA MASA' : 'RANKED RUN'}
                    </span>
                  </span>
                  <span className="skew-x-6 font-black text-base transition-transform group-hover:translate-x-0.5">
                    &gt;&gt;
                  </span>
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    data-testid="initial-k-mode-turbo-sifir"
                    onClick={() => launchMode('turbo-sifir')}
                    className="flex min-h-[44px] -skew-x-6 items-center justify-center gap-1.5 rounded-xl border border-cyan-300/70 bg-gradient-to-r from-emerald-600/95 to-cyan-600/95 px-2.5 py-2 text-white shadow-lg transition-transform hover:brightness-110 active:scale-[0.98]"
                  >
                    <span className="skew-x-6 flex items-center gap-1.5">
                      <Zap aria-hidden="true" className="h-4 w-4 shrink-0 text-yellow-200" />
                      <span className="font-display text-xs font-black italic sm:text-sm">
                        Turbo Sifir
                      </span>
                    </span>
                  </button>

                  <button
                    type="button"
                    data-testid="initial-k-mode-pursuit"
                    onClick={() => launchMode('pursuit')}
                    className="flex min-h-[44px] -skew-x-6 items-center justify-center gap-1.5 rounded-xl border border-white/30 bg-gradient-to-r from-red-600/95 via-slate-900/90 to-blue-600/95 px-2.5 py-2 text-white shadow-lg transition-transform hover:brightness-110 active:scale-[0.98]"
                  >
                    <span className="skew-x-6 flex items-center gap-1.5">
                      <ShieldAlert aria-hidden="true" className="h-4 w-4 shrink-0 text-amber-200" />
                      <span className="font-display text-xs font-black italic sm:text-sm">
                        {isBm ? 'Kejar Polis' : 'Hot Pursuit'}
                      </span>
                    </span>
                  </button>
                </div>

                <button
                  type="button"
                  data-testid="initial-k-mode-free"
                  onClick={() => launchMode('free')}
                  className="flex min-h-[44px] -skew-x-6 items-center justify-between rounded-xl border border-white/25 bg-slate-950/80 px-4 py-1.5 text-white backdrop-blur-sm transition-colors hover:border-[#FACC15] hover:bg-slate-900/90 active:scale-[0.98]"
                >
                  <span className="skew-x-6 flex items-center gap-2 text-xs font-extrabold sm:text-sm">
                    <Play aria-hidden="true" className="h-3.5 w-3.5 text-[#FACC15]" />
                    <span>{isBm ? 'Pemanduan Bebas' : 'Free Drive'}</span>
                  </span>
                  <span className="skew-x-6 text-[11px] font-bold text-slate-300">
                    {config.trackLength === 'full' ? '8.0 KM' : '3.2 KM'}
                  </span>
                </button>

                {/* Progressive Asset Loading Bar + Student Phone Lite Start */}
                {snapshot?.assetLoadState === 'loading' && (
                  <div
                    role="progressbar"
                    aria-label={isBm ? 'Memuatkan model kereta 3D' : 'Loading 3D hero car'}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={snapshot.assetLoadProgress}
                    className="rounded-xl border border-white/20 bg-slate-950/85 p-2 text-xs text-slate-200 backdrop-blur-sm"
                  >
                    <div className="mb-1 flex items-center justify-between text-[11px] font-bold">
                      <span>{isBm ? 'Memuatkan Hero 3D...' : 'Loading Hero 3D...'}</span>
                      <span className="tabular-nums text-[#FACC15]">{snapshot.assetLoadProgress}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                      <div
                        className="h-full rounded-full bg-[#FACC15] transition-[width] duration-150"
                        style={{ width: `${snapshot.assetLoadProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    data-testid="initial-k-lite-start"
                    onClick={() => {
                      applyConfigPatch({ graphics: 'lite' });
                      controllerRef.current?.launchLite();
                    }}
                    className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 py-1.5 text-[11px] font-extrabold backdrop-blur-sm transition-colors ${
                      snapshot?.liteMode
                        ? 'border-emerald-300 bg-emerald-500/25 text-emerald-100'
                        : 'border-white/25 bg-slate-950/75 text-slate-200 hover:border-emerald-300 hover:text-emerald-100'
                    }`}
                  >
                    <Sparkles aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>{isBm ? 'Mula Lite' : 'Lite Start'}</span>
                  </button>
                  <button
                    type="button"
                    data-testid="initial-k-photo-toggle"
                    onClick={() => controllerRef.current?.togglePhotoMode()}
                    className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 py-1.5 text-[11px] font-extrabold backdrop-blur-sm transition-colors ${
                      snapshot?.photoMode
                        ? 'border-[#FACC15] bg-[#FACC15] text-slate-950'
                        : 'border-white/25 bg-slate-950/75 text-slate-200 hover:border-[#FACC15] hover:text-[#FACC15]'
                    }`}
                  >
                    <Camera aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>{isBm ? 'Mod Foto' : 'Photo Mode'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Collapsible Right-Side Drawer (Garage / Settings / Leaderboard) */}
            {drawer !== 'none' && (
              <div
                role="region"
                aria-label={
                  drawer === 'garage'
                    ? isBm
                      ? 'Garaj dan cat kereta'
                      : 'Garage and paint'
                    : drawer === 'settings'
                      ? isBm
                        ? 'Tetapan perlumbaan'
                        : 'Race settings'
                      : isBm
                        ? 'Papan pendahulu'
                        : 'Leaderboard'
                }
                className="pointer-events-auto absolute inset-0 z-30 flex flex-col overflow-hidden rounded-2xl border border-white/20 bg-slate-950/92 p-3.5 shadow-2xl backdrop-blur-md sm:inset-auto sm:right-0 sm:top-0 sm:bottom-0 sm:w-[370px] sm:p-4"
              >
                <div className="mb-3 flex items-center justify-between border-b border-white/15 pb-2.5">
                  <h3 className="flex items-center gap-2 font-display text-sm font-black italic text-[#FACC15] uppercase">
                    {drawer === 'garage' && (
                      <>
                        <Palette aria-hidden="true" className="h-4 w-4" />
                        <span>{isBm ? 'Garaj & Cat' : 'Garage & Paint'}</span>
                      </>
                    )}
                    {drawer === 'settings' && (
                      <>
                        <Settings2 aria-hidden="true" className="h-4 w-4" />
                        <span>{isBm ? 'Tetapan' : 'Settings'}</span>
                      </>
                    )}
                    {drawer === 'leaderboard' && (
                      <>
                        <Trophy aria-hidden="true" className="h-4 w-4" />
                        <span>{isBm ? 'Papan Pendahulu' : 'Leaderboard'}</span>
                      </>
                    )}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setDrawer('none')}
                    aria-label={isBm ? 'Tutup panel' : 'Close panel'}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 bg-slate-900 text-white hover:border-[#FACC15]"
                  >
                    <X aria-hidden="true" className="h-4 w-4" />
                  </button>
                </div>

                {/* Scrollable Drawer Body */}
                <div className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-0.5">
                  {drawer === 'garage' && (
                    <>
                      {/* 4 Car Cards */}
                      <div className="grid grid-cols-1 gap-2">
                        {CAR_SPECS.map((car) => {
                          const selected = config.carId === car.id;
                          const unlockInfo = getCarUnlockBadge(
                            car.id,
                            lang,
                            storage,
                            mathTotalStars,
                            unlockAllMode
                          );
                          return (
                            <button
                              key={car.id}
                              type="button"
                              disabled={!unlockInfo.unlocked}
                              onClick={() => handleCarSelect(car.id)}
                              className={`flex flex-col gap-2 rounded-xl border p-2.5 text-left transition-[border-color,background-color] ${
                                selected
                                  ? 'border-[#FACC15] bg-[#FACC15]/15'
                                  : unlockInfo.unlocked
                                    ? 'border-white/15 bg-slate-900/80 hover:border-white/40'
                                    : 'cursor-not-allowed border-white/10 bg-slate-900/45 opacity-70'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <span className="truncate font-display text-sm font-extrabold text-white">
                                      {pickText(car.name, lang)}
                                    </span>
                                    {selected && (
                                      <Check aria-hidden="true" className="h-3.5 w-3.5 text-[#FACC15]" />
                                    )}
                                  </div>
                                  <p className="truncate text-[11px] text-slate-300">
                                    {pickText(car.flavor, lang)}
                                  </p>
                                </div>
                                <span
                                  className={`inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-extrabold ${
                                    unlockInfo.unlocked
                                      ? 'bg-emerald-500/20 text-emerald-300'
                                      : 'bg-amber-500/20 text-amber-300'
                                  }`}
                                >
                                  {!unlockInfo.unlocked && <Lock aria-hidden="true" className="h-2.5 w-2.5" />}
                                  <span>{unlockInfo.label}</span>
                                </span>
                              </div>

                              {/* Mini Spec Bars */}
                              <div className="grid grid-cols-3 gap-2 text-[10px] font-bold text-slate-300">
                                {[
                                  { label: isBm ? 'Laju' : 'SPD', val: car.stats.speed },
                                  { label: 'DRF', val: car.stats.drift },
                                  { label: 'NTR', val: car.stats.nitro },
                                ].map((bar) => (
                                  <div key={bar.label} className="space-y-0.5">
                                    <div className="flex justify-between">
                                      <span>{bar.label}</span>
                                      <span className="tabular-nums text-white">{bar.val}</span>
                                    </div>
                                    <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
                                      <div
                                        className="h-full rounded-full bg-[#FACC15]"
                                        style={{ width: `${Math.min(100, Math.max(0, bar.val))}%` }}
                                      />
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      {/* 5 Paint Swatches */}
                      <div className="space-y-1.5 rounded-xl border border-white/15 bg-slate-900/70 p-2.5">
                        <div className="text-[11px] font-extrabold text-slate-200">
                          {isBm ? 'Warna Cat' : 'Paint Livery'}:{' '}
                          <span className="text-[#FACC15]">{pickText(currentPaint.label, lang)}</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {PAINT_PRESETS.map((paint) => {
                            const active = config.paintId === paint.id;
                            return (
                              <button
                                key={paint.id}
                                type="button"
                                aria-label={pickText(paint.label, lang)}
                                title={pickText(paint.label, lang)}
                                onClick={() => applyConfigPatch({ paintId: paint.id as PaintId })}
                                className={`h-10 w-10 rounded-full border-2 transition-transform ${
                                  active
                                    ? 'scale-110 border-[#FACC15] ring-2 ring-[#FACC15]/50'
                                    : 'border-white/40 hover:scale-105'
                                }`}
                                style={{
                                  background: `linear-gradient(135deg, ${paint.primary} 55%, ${paint.accent} 55%)`,
                                }}
                              />
                            );
                          })}
                        </div>
                      </div>

                      {/* Nickname & Plate Inputs */}
                      <div className="grid grid-cols-2 gap-2">
                        <label className="space-y-1 text-[11px] font-bold text-slate-200">
                          <span>{isBm ? 'Nama Panggilan' : 'Nickname'}</span>
                          <input
                            type="text"
                            maxLength={14}
                            value={config.nickname}
                            onChange={(e) => applyConfigPatch({ nickname: e.target.value })}
                            placeholder={isBm ? 'Pelumba' : 'Racer'}
                            className="w-full rounded-lg border border-white/20 bg-slate-900 px-2.5 py-1.5 text-xs font-bold text-white placeholder:text-slate-500 focus:border-[#FACC15] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FACC15]"
                          />
                        </label>
                        <label className="space-y-1 text-[11px] font-bold text-slate-200">
                          <span>{isBm ? 'Plat Kereta' : 'License Plate'}</span>
                          <input
                            type="text"
                            maxLength={10}
                            value={config.plateText}
                            onChange={(e) =>
                              applyConfigPatch({ plateText: e.target.value.toUpperCase() })
                            }
                            placeholder="KSR 2026"
                            className="w-full rounded-lg border border-white/20 bg-slate-900 px-2.5 py-1.5 font-mono text-xs font-black tracking-wider text-[#FACC15] placeholder:text-slate-500 focus:border-[#FACC15] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FACC15]"
                          />
                        </label>
                      </div>
                    </>
                  )}

                  {drawer === 'settings' && (
                    <div className="space-y-3 text-xs">
                      {/* Controls */}
                      <div className="space-y-1.5">
                        <div className="font-extrabold text-slate-200">
                          {isBm ? 'Kawalan' : 'Controls'}
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          {(
                            [
                              { id: 'keyboard', bm: 'Papan Kekunci', en: 'Keyboard' },
                              { id: 'handheld', bm: 'Sentuh / Handheld', en: 'Handheld Touch' },
                            ] as { id: ControlScheme; bm: string; en: string }[]
                          ).map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              aria-pressed={config.controls === opt.id}
                              onClick={() => applyConfigPatch({ controls: opt.id })}
                              className={`min-h-[44px] rounded-lg border px-2 py-1.5 font-bold ${
                                config.controls === opt.id
                                  ? 'border-[#FACC15] bg-[#FACC15] text-slate-950'
                                  : 'border-white/20 bg-slate-900 text-white hover:border-white/40'
                              }`}
                            >
                              {isBm ? opt.bm : opt.en}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Graphics */}
                      <div className="space-y-1.5">
                        <div className="font-extrabold text-slate-200">
                          {isBm ? 'Kualiti Grafik' : 'Graphics Quality'}
                        </div>
                        <div className="grid grid-cols-4 gap-1.5">
                          {GRAPHICS_OPTIONS.map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              aria-pressed={config.graphics === opt.id}
                              onClick={() => applyConfigPatch({ graphics: opt.id })}
                              className={`min-h-[40px] rounded-lg border px-1.5 py-1 text-[11px] font-bold ${
                                config.graphics === opt.id
                                  ? 'border-[#FACC15] bg-[#FACC15] text-slate-950'
                                  : 'border-white/20 bg-slate-900 text-white hover:border-white/40'
                              }`}
                            >
                              {isBm ? opt.bm : opt.en}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Toggles */}
                      <div className="space-y-2 rounded-xl border border-white/15 bg-slate-900/70 p-2.5">
                        {[
                          {
                            label: isBm ? 'Muzik Latar' : 'Music',
                            checked: config.musicEnabled,
                            toggle: () => applyConfigPatch({ musicEnabled: !config.musicEnabled }),
                          },
                          {
                            label: 'SFX',
                            checked: config.sfxEnabled,
                            toggle: () => applyConfigPatch({ sfxEnabled: !config.sfxEnabled }),
                          },
                          {
                            label: isBm ? 'Kesan Laju (Motion Blur)' : 'Motion Blur',
                            checked: config.motionBlur,
                            toggle: () => applyConfigPatch({ motionBlur: !config.motionBlur }),
                          },
                        ].map((item) => (
                          <button
                            key={item.label}
                            type="button"
                            role="switch"
                            aria-checked={item.checked}
                            onClick={item.toggle}
                            className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 hover:bg-white/5"
                          >
                            <span className="font-bold text-slate-100">{item.label}</span>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase ${
                                item.checked
                                  ? 'bg-[#FACC15] text-slate-950'
                                  : 'bg-slate-800 text-slate-400'
                              }`}
                            >
                              {item.checked ? 'ON' : 'OFF'}
                            </span>
                          </button>
                        ))}
                      </div>

                      {/* Keyboard Legend */}
                      <div className="rounded-xl border border-white/10 bg-slate-950/70 p-2.5 text-[11px] text-slate-300 space-y-1">
                        <div className="font-extrabold text-amber-300">
                          {isBm ? 'Kekunci Pantas' : 'Keyboard Shortcuts'}
                        </div>
                        <div className="flex justify-between">
                          <span>WASD / ↑↓←→</span>
                          <span className="text-white">{isBm ? 'Pandu & Brek' : 'Drive & Brake'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Space</span>
                          <span className="text-white">Drift</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Shift</span>
                          <span className="text-white">Nitro Boost</span>
                        </div>
                        <div className="flex justify-between">
                          <span>C / B / R / Esc</span>
                          <span className="text-white">
                            {isBm ? 'Kamera / Belakang / Reset / Jeda' : 'Cam / Look Back / Reset / Pause'}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {drawer === 'leaderboard' && (
                    <div className="space-y-2.5 text-xs">
                      <div className="grid grid-cols-3 gap-1.5">
                        <select
                          aria-label={isBm ? 'Tapis laluan' : 'Filter track'}
                          value={lbTrack}
                          onChange={(e) => setLbTrack(e.target.value as TrackLengthId | 'all')}
                          className="rounded-lg border border-white/20 bg-slate-900 px-1.5 py-1.5 text-[11px] font-bold text-white"
                        >
                          <option value="all">{isBm ? 'Semua Laluan' : 'All Tracks'}</option>
                          <option value="sprint">Sprint 3.2</option>
                          <option value="full">{isBm ? 'Penuh 8.0' : 'Full 8.0'}</option>
                        </select>
                        <select
                          aria-label={isBm ? 'Tapis cuaca' : 'Filter scene'}
                          value={lbScene}
                          onChange={(e) => setLbScene(e.target.value as SceneWeather | 'all')}
                          className="rounded-lg border border-white/20 bg-slate-900 px-1.5 py-1.5 text-[11px] font-bold text-white"
                        >
                          <option value="all">{isBm ? 'Semua Cuaca' : 'All Scenes'}</option>
                          <option value="day">{isBm ? 'Pagi' : 'Day'}</option>
                          <option value="sunset">{isBm ? 'Senja' : 'Sunset'}</option>
                          <option value="night">{isBm ? 'Malam' : 'Night'}</option>
                          <option value="rain">{isBm ? 'Hujan' : 'Rain'}</option>
                        </select>
                        <select
                          aria-label={isBm ? 'Tapis mod' : 'Filter mode'}
                          value={lbMode}
                          onChange={(e) => setLbMode(e.target.value as GameMode | 'all')}
                          className="rounded-lg border border-white/20 bg-slate-900 px-1.5 py-1.5 text-[11px] font-bold text-white"
                        >
                          <option value="all">{isBm ? 'Semua Mod' : 'All Modes'}</option>
                          <option value="ranked">{isBm ? 'Lumba Masa' : 'Ranked'}</option>
                          <option value="turbo-sifir">Turbo Sifir</option>
                          <option value="pursuit">{isBm ? 'Kejar Polis' : 'Pursuit'}</option>
                          <option value="free">{isBm ? 'Bebas' : 'Free'}</option>
                        </select>
                      </div>

                      {filteredEntries.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-white/20 bg-slate-900/60 p-6 text-center text-slate-300">
                          <Trophy aria-hidden="true" className="mx-auto mb-2 h-7 w-7 text-amber-300/70" />
                          <p className="font-bold">
                            {isBm ? 'Belum ada rekod lagi!' : 'No records yet!'}
                          </p>
                          <p className="mt-1 text-[11px] text-slate-400">
                            {isBm
                              ? 'Tamatkan perlumbaan pertama anda untuk menduduki carta Top 10.'
                              : 'Finish your first run to claim a spot in the Top 10.'}
                          </p>
                        </div>
                      ) : (
                        <ol className="space-y-1.5">
                          {filteredEntries.map((entry, idx) => (
                            <li
                              key={entry.id}
                              className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-slate-900/80 px-2.5 py-2"
                            >
                              <div className="flex min-w-0 items-center gap-2">
                                <span
                                  className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded font-black text-[10px] tabular-nums ${
                                    idx === 0
                                      ? 'bg-[#FACC15] text-slate-950'
                                      : 'bg-slate-800 text-slate-200'
                                  }`}
                                >
                                  {idx + 1}
                                </span>
                                <div className="min-w-0">
                                  <div className="truncate font-bold text-white">
                                    {entry.nickname || (isBm ? 'Pelumba' : 'Racer')}{' '}
                                    <span className="font-mono text-[10px] text-amber-300">
                                      {entry.plateText}
                                    </span>
                                  </div>
                                  <div className="text-[10px] text-slate-400 uppercase">
                                    {entry.trackLength === 'full' ? '8.0km' : '3.2km'} · {entry.scene} ·{' '}
                                    {entry.mode}
                                  </div>
                                </div>
                              </div>
                              <div className="shrink-0 text-right tabular-nums">
                                <div className="font-black text-[#FACC15]">{entry.score}</div>
                                <div className="font-mono text-[10px] text-slate-300">
                                  {formatRaceTime(entry.timeMs + entry.penaltyMs)}
                                </div>
                              </div>
                            </li>
                          ))}
                        </ol>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Bottom Strip: Scene & Track quick selectors + Drawer Tabs */}
          <div className="relative flex flex-wrap items-center justify-between gap-2">
            {/* Scene & Track Pills */}
            <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 rounded-xl border border-white/15 bg-slate-950/80 p-1 backdrop-blur-sm">
              {SCENE_OPTIONS.map((sc) => {
                const Icon = sc.icon;
                const active = config.scene === sc.id;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => applyConfigPatch({ scene: sc.id })}
                    className={`inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold transition-colors ${
                      active
                        ? 'bg-[#FACC15] text-slate-950'
                        : 'text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    <Icon aria-hidden="true" className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{isBm ? sc.bm : sc.en}</span>
                  </button>
                );
              })}
              <span aria-hidden="true" className="mx-0.5 h-5 w-px bg-white/15" />
              {(['sprint', 'full'] as TrackLengthId[]).map((len) => {
                const active = config.trackLength === len;
                return (
                  <button
                    key={len}
                    type="button"
                    aria-pressed={active}
                    onClick={() => applyConfigPatch({ trackLength: len })}
                    className={`min-h-[34px] rounded-lg px-2 py-1 text-[11px] font-extrabold tabular-nums transition-colors ${
                      active
                        ? 'bg-cyan-400 text-slate-950'
                        : 'text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    {len === 'sprint' ? '3.2 KM' : '8.0 KM'}
                  </button>
                );
              })}
            </div>

            {/* Garage / Leaderboard / Settings Drawer Buttons */}
            <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'garage', icon: Car, bm: 'Garaj', en: 'Garage' },
                  { id: 'leaderboard', icon: Trophy, bm: 'Carta', en: 'Ranks' },
                  { id: 'settings', icon: Settings2, bm: 'Tetapan', en: 'Setup' },
                ] as { id: LobbyDrawer; icon: typeof Car; bm: string; en: string }[]
              ).map((tab) => {
                const Icon = tab.icon;
                const active = drawer === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-expanded={active}
                    onClick={() => setDrawer(active ? 'none' : tab.id)}
                    className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-extrabold backdrop-blur-sm transition-colors ${
                      active
                        ? 'border-[#FACC15] bg-[#FACC15] text-slate-950'
                        : 'border-white/25 bg-slate-950/80 text-white hover:border-[#FACC15]'
                    }`}
                  >
                    <Icon aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>{isBm ? tab.bm : tab.en}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ==================== STUDIO PHOTO MODE OVERLAY ==================== */}
      {!webglError && snapshot?.photoMode && (
        <div
          data-testid="initial-k-photo-bar"
          className="pointer-events-auto absolute bottom-3 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-2xl border border-[#FACC15]/70 bg-slate-950/90 px-3 py-2 shadow-2xl backdrop-blur-md"
        >
          <span className="hidden text-xs font-bold text-slate-200 sm:inline">
            {isBm ? 'Seret untuk putar 360°' : 'Drag to orbit 360°'}
          </span>
          <button
            type="button"
            data-testid="initial-k-photo-save"
            onClick={() => controllerRef.current?.capturePhoto(true)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#FACC15] px-3.5 py-2 text-xs font-black text-slate-950 hover:bg-yellow-300"
          >
            <Camera aria-hidden="true" className="h-4 w-4" />
            <span>{isBm ? 'Simpan PNG' : 'Save PNG'}</span>
          </button>
          <button
            type="button"
            data-testid="initial-k-photo-exit"
            onClick={() => controllerRef.current?.togglePhotoMode(false)}
            className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-white/25 bg-slate-900 px-3 py-2 text-xs font-bold text-white hover:border-[#FACC15]"
          >
            <X aria-hidden="true" className="h-4 w-4" />
            <span>{isBm ? 'Tutup' : 'Exit'}</span>
          </button>
        </div>
      )}

      {/* ==================== COUNTDOWN OVERLAY ==================== */}
      {!webglError && phase === 'countdown' && snapshot && (
        <div
          aria-live="assertive"
          className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center"
        >
          <div className="-skew-x-12 rounded-2xl border-2 border-[#FACC15] bg-slate-950/75 px-8 py-4 text-center shadow-2xl backdrop-blur-xs">
            <div className="skew-x-12 font-display text-6xl font-black italic tracking-tight text-[#FACC15] drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)] sm:text-8xl">
              {snapshot.countdownValue > 0 ? snapshot.countdownValue : isBm ? 'MULA!' : 'GO!'}
            </div>
          </div>
        </div>
      )}

      {/* ==================== IN-RACE MOTORSPORT HUD ==================== */}
      {!webglError && isGateSlowMo && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 border-4 border-cyan-400/45 shadow-[inset_0_0_90px_rgba(34,211,238,0.32)] transition-opacity duration-200 motion-reduce:hidden"
        />
      )}
      {!webglError &&
        !snapshot?.photoMode &&
        (phase === 'racing' || phase === 'countdown' || phase === 'paused') &&
        physics && (
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-2.5 sm:p-4">
          {/* Top Row: Controls | Pace Note & Mode HUD | Timer & Minimap */}
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-2 gap-y-1.5 sm:grid-cols-[auto_minmax(0,1fr)_auto]">
            {/* Top-Left Circular Action Buttons */}
            <div className="pointer-events-auto col-start-1 row-start-1 flex shrink-0 gap-1 sm:gap-2">
              <button
                type="button"
                aria-label={isBm ? 'Jeda permainan (Esc)' : 'Pause game (Esc)'}
                onClick={() => controllerRef.current?.pause()}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-slate-950/80 text-white backdrop-blur-sm transition-colors hover:border-[#FACC15] hover:text-[#FACC15] sm:h-10 sm:w-10"
              >
                <Pause aria-hidden="true" className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </button>
              <button
                type="button"
                aria-label={`${isBm ? 'Tukar kamera' : 'Cycle camera'} (${getCameraLabel(snapshot?.cameraMode ?? 'chase-close', lang)})`}
                title={getCameraLabel(snapshot?.cameraMode ?? 'chase-close', lang)}
                onClick={() => controllerRef.current?.cycleCamera()}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-slate-950/80 text-white backdrop-blur-sm transition-colors hover:border-[#FACC15] hover:text-[#FACC15] sm:h-10 sm:w-10"
              >
                <Camera aria-hidden="true" className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </button>
              <button
                type="button"
                data-testid="initial-k-hud-photo"
                aria-label={isBm ? 'Mod Foto Studio' : 'Studio Photo Mode'}
                onClick={() => controllerRef.current?.togglePhotoMode()}
                className={`inline-flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-sm transition-colors sm:h-10 sm:w-10 ${
                  snapshot?.photoMode
                    ? 'border-[#FACC15] bg-[#FACC15] text-slate-950'
                    : 'border-white/25 bg-slate-950/80 text-white hover:border-[#FACC15] hover:text-[#FACC15]'
                }`}
              >
                <Sparkles aria-hidden="true" className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </button>
              <button
                type="button"
                aria-label={isBm ? 'Betulkan kereta ke jalan (R)' : 'Reset car to road (R)'}
                onClick={() => controllerRef.current?.resetCar()}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-slate-950/80 text-white backdrop-blur-sm transition-colors hover:border-[#FACC15] hover:text-[#FACC15] sm:h-10 sm:w-10"
              >
                <RotateCcw aria-hidden="true" className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </button>
              <button
                type="button"
                aria-label={
                  config.musicEnabled || config.sfxEnabled
                    ? isBm
                      ? 'Senyapkan audio'
                      : 'Mute audio'
                    : isBm
                      ? 'Aktifkan audio'
                      : 'Unmute audio'
                }
                onClick={toggleAudio}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-slate-950/80 text-white backdrop-blur-sm transition-colors hover:border-[#FACC15] hover:text-[#FACC15] sm:h-10 sm:w-10"
              >
                {config.musicEnabled || config.sfxEnabled ? (
                  <Volume2 aria-hidden="true" className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                ) : (
                  <VolumeX aria-hidden="true" className="h-3.5 w-3.5 text-slate-400 sm:h-4 sm:w-4" />
                )}
              </button>
            </div>

            {/* Center (Desktop) / Second Row Left (Mobile): Rally Pace Note + Police Proximity + Turbo Sifir Gate */}
            <div className="col-start-1 row-start-2 flex min-w-0 flex-col items-start gap-1.5 sm:col-start-2 sm:row-start-1 sm:row-span-2 sm:items-center sm:px-2">
              {nextPaceNote && (
                <div
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1 text-xs font-black tabular-nums shadow-lg backdrop-blur-sm sm:px-3 sm:py-1.5 sm:text-sm ${
                    isHairpin
                      ? 'animate-pulse motion-reduce:animate-none border-red-400 bg-red-600/90 text-white'
                      : 'border-amber-300/70 bg-slate-950/85 text-amber-300'
                  }`}
                >
                  {nextPaceNote.direction === 'left' && (
                    <ChevronLeft aria-hidden="true" className="h-4 w-4 sm:h-5 sm:w-5" />
                  )}
                  {nextPaceNote.direction === 'right' && (
                    <ChevronRight aria-hidden="true" className="h-4 w-4 sm:h-5 sm:w-5" />
                  )}
                  {nextPaceNote.direction === 'hairpin-left' && (
                    <CornerUpLeft aria-hidden="true" className="h-4 w-4 sm:h-5 sm:w-5" />
                  )}
                  {nextPaceNote.direction === 'hairpin-right' && (
                    <CornerUpRight aria-hidden="true" className="h-4 w-4 sm:h-5 sm:w-5" />
                  )}
                  <span>{Math.max(0, Math.round(nextPaceNote.distanceAheadM))} m</span>
                </div>
              )}

              {/* Hot Pursuit Police Proximity Badge */}
              {config.mode === 'pursuit' && (
                <div
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-black tracking-wide uppercase tabular-nums shadow-lg ${
                    isPoliceUrgent
                      ? 'animate-pulse motion-reduce:animate-none border-red-300 bg-gradient-to-r from-red-600 to-blue-600 text-white'
                      : 'border-blue-400/60 bg-slate-950/85 text-sky-300'
                  }`}
                >
                  <ShieldAlert aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>
                    {isBm ? 'POLIS' : 'POLICE'} {Math.max(0, Math.round(physics.policeDistanceM))} m
                  </span>
                </div>
              )}

              {/* Turbo Sifir Active Overhead Prompt HUD Pill */}
              {config.mode === 'turbo-sifir' && activeGate && (
                <div
                  className={`w-full max-w-[260px] rounded-xl border-2 bg-slate-950/90 px-2 py-1.5 text-center shadow-2xl backdrop-blur-md transition-colors sm:max-w-[360px] sm:px-3 sm:py-2 ${
                    isGateSlowMo ? 'border-[#FACC15] shadow-cyan-500/30' : 'border-cyan-300'
                  }`}
                >
                  <div className="mb-0.5 flex items-center justify-between gap-2 text-[9px] font-black tracking-wide sm:text-[10px]">
                    {isGateSlowMo ? (
                      <span className="rounded-full bg-cyan-400 px-2 py-0.5 text-slate-950">
                        {isBm ? 'FOKUS PERLAHAN' : 'SLOW-MO FOCUS'}
                      </span>
                    ) : (
                      <span className="text-cyan-300">
                        {isBm ? 'TURBO SIFIR' : 'TURBO TABLES'}
                      </span>
                    )}
                    <span className="font-mono text-slate-200 tabular-nums">
                      {Math.max(0, Math.round(physics?.activeGateDistanceM ?? 0))} m
                    </span>
                  </div>
                  <div className="font-display text-sm font-black tracking-wide text-[#FACC15] sm:text-lg">
                    {activeGate.prompt}
                  </div>
                  <div className="mt-1 grid grid-cols-3 gap-1 text-[10px] font-black sm:gap-1.5 sm:text-xs">
                    {(
                      [
                        { id: 'left' as const, lane: isBm ? 'KIRI' : 'LEFT', val: activeGate.choices[0] },
                        { id: 'center' as const, lane: isBm ? 'TENGAH' : 'CTR', val: activeGate.choices[1] },
                        { id: 'right' as const, lane: isBm ? 'KANAN' : 'RIGHT', val: activeGate.choices[2] },
                      ]
                    ).map((opt) => {
                      const isActive = currentLane === opt.id;
                      return (
                        <div
                          key={opt.id}
                          className={`rounded-lg border px-1 py-0.5 tabular-nums transition-colors ${
                            isActive
                              ? 'border-[#FACC15] bg-emerald-700/90 text-white ring-2 ring-[#FACC15]/70'
                              : 'border-cyan-400/50 bg-cyan-950/80 text-white'
                          }`}
                        >
                          <div
                            className={`text-[8px] font-bold sm:text-[9px] ${
                              isActive ? 'text-[#FACC15]' : 'text-cyan-300'
                            }`}
                          >
                            {opt.lane}
                          </div>
                          <div className="text-xs font-black sm:text-sm">{opt.val}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Turbo Sifir Gate Feedback Flash */}
              {config.mode === 'turbo-sifir' && lastGateFlash && (
                <div
                  className={`rounded-full border px-3 py-1 text-xs font-black shadow-lg ${
                    lastGateFlash.correct
                      ? 'border-cyan-300 bg-emerald-600/95 text-white'
                      : 'border-amber-300 bg-slate-900/95 text-amber-200'
                  }`}
                >
                  {lastGateFlash.correct
                    ? `+${lastGateFlash.bonusNitro} NITRO! +${lastGateFlash.bonusScore}`
                    : isBm
                      ? 'Teruskan! Cuba pintu seterusnya'
                      : 'Keep going! Try next gate'}
                </div>
              )}
            </div>

            {/* Top-Right: Timer, Distance & Altitude */}
            <div className="col-start-2 row-start-1 shrink-0 justify-self-end rounded-xl border border-white/20 bg-slate-950/82 px-2 py-1 text-right backdrop-blur-sm sm:col-start-3 sm:px-2.5 sm:py-1.5">
              <div
                className={`font-mono text-xs font-black tabular-nums sm:text-base ${
                  isPenaltyFlash ? 'text-red-400' : 'text-white'
                }`}
              >
                {formatRaceTime(physics.elapsedMs + physics.penaltyMs)}
                {isPenaltyFlash && (
                  <span className="ml-1 rounded bg-red-600 px-1 py-0.5 text-[9px] text-white">
                    +1.0s
                  </span>
                )}
              </div>
              <div className="flex items-center justify-end gap-1 text-[9px] font-bold text-slate-300 tabular-nums sm:gap-1.5 sm:text-[11px]">
                <span>
                  {(physics.s / 1000).toFixed(1)} / {trackTotalKm.toFixed(1)} km
                </span>
                <span className="text-white/40">·</span>
                <span className="text-amber-300">{Math.round(physics.altitudeM)} m</span>
              </div>
            </div>

            {/* Road-Ribbon Minimap (2x backing resolution) */}
            <canvas
              ref={minimapCanvasRef}
              width={192}
              height={192}
              aria-label={isBm ? 'Peta mini laluan' : 'Track minimap'}
              className="col-start-2 row-start-2 h-[68px] w-[68px] justify-self-end rounded-xl border border-white/25 bg-slate-950/80 shadow-lg backdrop-blur-sm sm:col-start-3 sm:h-[96px] sm:w-[96px]"
            />
          </div>

          {/* Bottom Row: Drift & Nitro | Tachometer, Gear & Speed (lifted on touch controls) */}
          <div
            className={`flex items-end justify-between gap-2 transition-[margin] ${
              showHandheldControls ? 'mb-[148px] sm:mb-[152px]' : ''
            }`}
          >
            {/* Bottom-Left: Live Drift Score & Nitro Bar */}
            <div className="flex flex-col items-start gap-1.5">
              {(physics.isDrifting || physics.driftScore > 0) && (
                <div className="-skew-x-6 rounded-lg border border-[#FACC15]/80 bg-slate-950/85 px-2.5 py-1 shadow-lg">
                  <div className="skew-x-6 flex items-center gap-1.5 font-display text-xs font-black italic text-[#FACC15] tabular-nums sm:text-sm">
                    <Flame aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>
                      DRIFT +{Math.round(physics.driftScore)} · x{physics.driftCombo}
                    </span>
                  </div>
                </div>
              )}

              <div className="w-[126px] rounded-xl border border-white/20 bg-slate-950/82 px-2.5 py-1.5 backdrop-blur-sm sm:w-[170px]">
                <div className="mb-1 flex items-center justify-between text-[10px] font-black tracking-wider uppercase">
                  <span className={physics.isBoosting ? 'text-cyan-300' : 'text-slate-200'}>
                    NITRO
                  </span>
                  <span className="tabular-nums text-white">{Math.round(physics.nitro)}%</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full rounded-full transition-[width] duration-75 ${
                      physics.isBoosting || physics.nitro >= 30
                        ? 'bg-gradient-to-r from-cyan-400 to-sky-300 shadow-[0_0_12px_rgba(34,211,238,0.8)]'
                        : 'bg-amber-400'
                    }`}
                    style={{ width: `${Math.min(100, Math.max(0, physics.nitro))}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Bottom-Right: Slanted 12-Bar Tachometer, Gear & Speedometer */}
            <div className="rounded-xl border border-white/20 bg-slate-950/85 px-2.5 py-1.5 text-right backdrop-blur-sm sm:px-4 sm:py-2.5">
              {/* 12 Slanted Segmented RPM Bars */}
              <div
                aria-hidden="true"
                className="mb-1 flex items-end justify-end gap-[3px]"
              >
                {Array.from({ length: TACH_SEGMENTS }).map((_, idx) => {
                  const lit = idx < activeTachBars;
                  let colorCls = 'bg-slate-800';
                  if (lit) {
                    if (physics.isBoosting) {
                      colorCls = 'bg-cyan-300 shadow-[0_0_8px_rgba(34,211,238,0.9)]';
                    } else if (idx >= 9) {
                      colorCls = 'bg-red-500';
                    } else if (idx >= 6) {
                      colorCls = 'bg-[#FACC15]';
                    } else {
                      colorCls = 'bg-white';
                    }
                  }
                  return (
                    <span
                      key={idx}
                      className={`block w-1.5 -skew-x-12 rounded-[1px] transition-colors sm:w-2 ${colorCls}`}
                      style={{ height: `${8 + idx * 1.15}px` }}
                    />
                  );
                })}
              </div>

              <div className="flex items-baseline justify-end gap-2.5">
                <div className="flex items-center gap-1 rounded-md bg-slate-900 px-1.5 py-0.5">
                  <span className="text-[9px] font-bold text-slate-400 uppercase">G</span>
                  <span className="font-display text-lg font-black italic leading-none text-[#FACC15] tabular-nums sm:text-xl">
                    {physics.gear}
                  </span>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="font-display text-2xl font-black italic leading-none text-white tabular-nums sm:text-4xl">
                    {Math.round(physics.speedKmh)}
                  </span>
                  <span className="text-[10px] font-extrabold text-slate-300 italic uppercase">
                    km/h
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* ==================== HANDHELD / MOBILE TOUCH CONTROLS ==================== */}
          {showHandheldControls && (
            <div className="pointer-events-none absolute inset-x-2.5 bottom-2.5 flex items-end justify-between gap-2 sm:inset-x-4 sm:bottom-3.5">
              {/* Bottom-Left Smooth Steering Slider (Pointer Capture) */}
              <div
                ref={steerSliderRef}
                data-testid="initial-k-steer"
                role="slider"
                aria-label={isBm ? 'Pelaras stereng' : 'Steering slider'}
                aria-valuemin={-100}
                aria-valuemax={100}
                aria-valuenow={Math.round(steerValue * 100)}
                onPointerDown={handleSteerPointerDown}
                onPointerMove={handleSteerPointerMove}
                onPointerUp={handleSteerPointerUp}
                onPointerCancel={handleSteerPointerUp}
                className="pointer-events-auto relative flex h-[58px] w-[164px] touch-none items-center justify-center rounded-2xl border border-white/30 bg-slate-950/75 px-3 backdrop-blur-sm sm:h-[64px] sm:w-[210px]"
              >
                <div className="flex w-full items-center justify-between text-white/45">
                  <ChevronLeft aria-hidden="true" className="h-5 w-5" />
                  <div className="h-1.5 flex-1 rounded-full bg-white/20 mx-1" />
                  <ChevronRight aria-hidden="true" className="h-5 w-5" />
                </div>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 h-11 w-11 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#FACC15] bg-[#FACC15]/85 shadow-lg transition-transform duration-75"
                  style={{ left: `${50 + steerValue * 34}%` }}
                />
              </div>

              {/* Bottom-Right 2x2 Translucent Pads (>= 48x48px each!) */}
              <div className="pointer-events-auto grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  data-testid="initial-k-btn-drift"
                  aria-label="Drift"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    setPadState('drift', true);
                  }}
                  onPointerUp={() => setPadState('drift', false)}
                  onPointerCancel={() => setPadState('drift', false)}
                  onPointerLeave={() => setPadState('drift', false)}
                  className={`flex h-12 min-w-[68px] touch-none flex-col items-center justify-center rounded-xl border text-[10px] font-black uppercase backdrop-blur-sm sm:h-14 sm:min-w-[78px] ${
                    touchState.drift
                      ? 'border-[#FACC15] bg-amber-500/80 text-slate-950 ring-2 ring-[#FACC15]'
                      : 'border-white/30 bg-slate-950/70 text-amber-200'
                  }`}
                >
                  <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                  <span>Drift</span>
                </button>
                <button
                  type="button"
                  data-testid="initial-k-btn-boost"
                  aria-label="Boost"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    setPadState('boost', true);
                  }}
                  onPointerUp={() => setPadState('boost', false)}
                  onPointerCancel={() => setPadState('boost', false)}
                  onPointerLeave={() => setPadState('boost', false)}
                  className={`flex h-12 min-w-[68px] touch-none flex-col items-center justify-center rounded-xl border text-[10px] font-black uppercase backdrop-blur-sm sm:h-14 sm:min-w-[78px] ${
                    touchState.boost
                      ? 'border-[#FACC15] bg-cyan-400/90 text-slate-950 ring-2 ring-[#FACC15]'
                      : 'border-cyan-300/50 bg-slate-950/70 text-cyan-200'
                  }`}
                >
                  <Zap aria-hidden="true" className="h-4 w-4" />
                  <span>Boost</span>
                </button>
                <button
                  type="button"
                  data-testid="initial-k-btn-brake"
                  aria-label={isBm ? 'Brek' : 'Brake'}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    setPadState('brake', true);
                  }}
                  onPointerUp={() => setPadState('brake', false)}
                  onPointerCancel={() => setPadState('brake', false)}
                  onPointerLeave={() => setPadState('brake', false)}
                  className={`flex h-12 min-w-[68px] touch-none flex-col items-center justify-center rounded-xl border text-[10px] font-black uppercase backdrop-blur-sm sm:h-14 sm:min-w-[78px] ${
                    touchState.brake
                      ? 'border-[#FACC15] bg-red-500/85 text-white ring-2 ring-[#FACC15]'
                      : 'border-white/30 bg-slate-950/70 text-red-200'
                  }`}
                >
                  <ChevronDown aria-hidden="true" className="h-4 w-4" />
                  <span>{isBm ? 'Brek' : 'Brake'}</span>
                </button>
                <button
                  type="button"
                  data-testid="initial-k-btn-gas"
                  aria-label={isBm ? 'Minyak' : 'Gas'}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    setPadState('gas', true);
                  }}
                  onPointerUp={() => setPadState('gas', false)}
                  onPointerCancel={() => setPadState('gas', false)}
                  onPointerLeave={() => setPadState('gas', false)}
                  className={`flex h-12 min-w-[68px] touch-none flex-col items-center justify-center rounded-xl border text-[10px] font-black uppercase backdrop-blur-sm sm:h-14 sm:min-w-[78px] ${
                    touchState.gas
                      ? 'border-[#FACC15] bg-emerald-400/90 text-slate-950 ring-2 ring-[#FACC15]'
                      : 'border-emerald-300/50 bg-slate-950/70 text-emerald-200'
                  }`}
                >
                  <ChevronUp aria-hidden="true" className="h-4 w-4" />
                  <span>{isBm ? 'Gas' : 'Gas'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== PAUSE MODAL ==================== */}
      {!webglError && phase === 'paused' && !snapshot?.photoMode && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={isBm ? 'Permainan dijeda' : 'Game paused'}
          className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-xs space-y-3 rounded-2xl border-2 border-[#FACC15] bg-slate-900/95 p-5 text-center shadow-2xl">
            <h2 className="-skew-x-6 font-display text-2xl font-black italic text-[#FACC15] uppercase">
              {isBm ? 'DIJEDA' : 'PAUSED'}
            </h2>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => controllerRef.current?.resume()}
                className="flex min-h-[44px] w-full -skew-x-6 items-center justify-center gap-2 rounded-xl bg-[#FACC15] px-4 py-2 text-sm font-black italic text-slate-950 hover:bg-yellow-300"
              >
                <span className="skew-x-6">
                  {isBm ? 'SAMBUNG >>' : 'RESUME >>'}
                </span>
              </button>
              <button
                type="button"
                onClick={handleRestart}
                className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-white/25 bg-slate-800 px-4 py-2 text-xs font-extrabold text-white hover:border-[#FACC15]"
              >
                <RotateCcw aria-hidden="true" className="h-4 w-4" />
                <span>{isBm ? 'MULA SEMULA' : 'RESTART'}</span>
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  role="switch"
                  aria-checked={config.musicEnabled}
                  onClick={() => applyConfigPatch({ musicEnabled: !config.musicEnabled })}
                  className={`min-h-[44px] rounded-xl border px-2 py-1 text-[11px] font-bold ${
                    config.musicEnabled
                      ? 'border-[#FACC15] bg-[#FACC15]/20 text-[#FACC15]'
                      : 'border-white/15 bg-slate-950 text-slate-400'
                  }`}
                >
                  {isBm ? 'MUZIK' : 'MUSIC'}: {config.musicEnabled ? 'ON' : 'OFF'}
                </button>
                <button
                  type="button"
                  role="switch"
                  aria-checked={config.motionBlur}
                  onClick={() => applyConfigPatch({ motionBlur: !config.motionBlur })}
                  className={`min-h-[44px] rounded-xl border px-2 py-1 text-[11px] font-bold ${
                    config.motionBlur
                      ? 'border-cyan-300 bg-cyan-400/20 text-cyan-200'
                      : 'border-white/15 bg-slate-950 text-slate-400'
                  }`}
                >
                  BLUR: {config.motionBlur ? 'ON' : 'OFF'}
                </button>
              </div>
              <button
                type="button"
                onClick={handleReturnToLobby}
                className="flex min-h-[44px] w-full items-center justify-center rounded-xl border border-white/15 bg-transparent px-4 py-2 text-xs font-bold text-slate-300 hover:border-white/40 hover:text-white"
              >
                MENU
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== END-OF-RUN SUMMARY MODAL ==================== */}
      {!webglError && (phase === 'finished' || phase === 'busted') && summaryMeta && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={
            phase === 'busted'
              ? isBm
                ? 'Ditangkap'
                : 'Busted'
              : isBm
                ? 'Perlumbaan tamat'
                : 'Race finished'
          }
          className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-sm sm:p-5"
        >
          <div className="w-full max-w-md space-y-3 overflow-y-auto max-h-full rounded-2xl border-2 border-white/20 bg-slate-900/95 p-4 text-center shadow-2xl sm:p-5">
            {/* Split White / Gold (or Red) Italic Banner */}
            <div
              className={`-skew-x-6 rounded-xl px-4 py-2 shadow-lg ${
                phase === 'busted'
                  ? 'bg-gradient-to-r from-white via-white to-red-500 text-slate-950'
                  : 'bg-gradient-to-r from-white via-white to-[#FACC15] text-slate-950'
              }`}
            >
              <div className="skew-x-6 font-display text-2xl font-black italic tracking-tight uppercase sm:text-3xl">
                {phase === 'busted'
                  ? isBm
                    ? 'DITANGKAP!'
                    : 'BUSTED!'
                  : isBm
                    ? 'TAMAT!'
                    : 'FINISHED!'}
              </div>
            </div>

            {/* Stars & XP */}
            <div className="flex items-center justify-center gap-4">
              <div
                role="img"
                aria-label={`${summaryMeta.payload.stars}/3 ${isBm ? 'bintang' : 'stars'}`}
                className="inline-flex items-center gap-1"
              >
                {[1, 2, 3].map((n) => (
                  <Star
                    key={n}
                    aria-hidden="true"
                    className={`h-7 w-7 ${
                      n <= summaryMeta.payload.stars
                        ? 'fill-[#FACC15] text-[#FACC15]'
                        : 'text-slate-700'
                    }`}
                  />
                ))}
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-black text-emerald-300 tabular-nums">
                <Sparkles aria-hidden="true" className="h-3.5 w-3.5" />+{summaryMeta.xpEarned} XP
              </span>
              {summaryMeta.isNewBest && (
                <span className="rounded-full bg-[#FACC15] px-2.5 py-0.5 text-[10px] font-black text-slate-950 uppercase">
                  {isBm ? 'Rekod!' : 'Best!'}
                </span>
              )}
            </div>

            {/* Newly Unlocked Car Celebration */}
            {summaryMeta.newlyUnlockedCars.length > 0 && (
              <div className="flex items-center justify-center gap-2 rounded-xl border border-[#FACC15] bg-[#FACC15]/15 px-3 py-2 text-xs font-extrabold text-[#FACC15]">
                <Award aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>
                  {isBm ? 'Kereta Baharu Dibuka:' : 'New Car Unlocked:'}{' '}
                  {summaryMeta.newlyUnlockedCars
                    .map((id) => pickText(getCarSpec(id).name, lang))
                    .join(', ')}
                </span>
              </div>
            )}

            {/* Stats Grid */}
            <div className="grid grid-cols-3 gap-2 text-xs tabular-nums">
              <div className="rounded-xl border border-white/10 bg-slate-950/75 p-2">
                <div className="text-[10px] font-bold text-slate-400">
                  {isBm ? 'Masa' : 'Time'}
                </div>
                <div className="font-mono text-xs font-black text-white sm:text-sm">
                  {formatRaceTime(summaryMeta.payload.timeMs)}
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-slate-950/75 p-2">
                <div className="text-[10px] font-bold text-slate-400">
                  {isBm ? 'Penalti' : 'Penalty'}
                </div>
                <div className="font-mono text-xs font-black text-red-300 sm:text-sm">
                  +{(summaryMeta.payload.penaltyMs / 1000).toFixed(1)}s
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-slate-950/75 p-2">
                <div className="text-[10px] font-bold text-slate-400">
                  {isBm ? 'Laju Max' : 'Top Speed'}
                </div>
                <div className="font-display text-xs font-black text-cyan-300 sm:text-sm">
                  {Math.round(summaryMeta.payload.topSpeedKmh)} km/h
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-slate-950/75 p-2">
                <div className="text-[10px] font-bold text-slate-400">Drift</div>
                <div className="font-display text-xs font-black text-[#FACC15] sm:text-sm">
                  {Math.round(summaryMeta.payload.driftScore)}
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-slate-950/75 p-2">
                <div className="text-[10px] font-bold text-slate-400">
                  {isBm ? 'Skor' : 'Score'}
                </div>
                <div className="font-display text-xs font-black text-white sm:text-sm">
                  {summaryMeta.payload.score}
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-slate-950/75 p-2">
                <div className="text-[10px] font-bold text-slate-400">
                  {summaryMeta.payload.mode === 'turbo-sifir'
                    ? isBm
                      ? 'Pintu Sifir'
                      : 'Math Gates'
                    : isBm
                      ? 'Carta'
                      : 'Rank'}
                </div>
                <div className="flex items-center justify-center gap-1 font-display text-xs font-black text-emerald-300 sm:text-sm">
                  {summaryMeta.payload.mode === 'turbo-sifir' ? (
                    <span>
                      {summaryMeta.payload.mathCorrect}/{summaryMeta.payload.mathTotal}
                    </span>
                  ) : (
                    <>
                      <Gauge aria-hidden="true" className="h-3.5 w-3.5" />
                      <span>{summaryMeta.rank ? `#${summaryMeta.rank}` : '-'}</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col gap-2 pt-1 sm:flex-row">
              <button
                type="button"
                onClick={handleRestart}
                className="flex min-h-[44px] flex-1 -skew-x-6 items-center justify-center gap-2 rounded-xl bg-[#FACC15] px-4 py-2 text-sm font-black italic text-slate-950 hover:bg-yellow-300"
              >
                <span className="skew-x-6">
                  {isBm ? 'PANDU LAGI >>' : 'DRIVE AGAIN >>'}
                </span>
              </button>
              <button
                type="button"
                onClick={handleReturnToLobby}
                className="flex min-h-[44px] items-center justify-center rounded-xl border border-white/25 bg-slate-800 px-5 py-2 text-xs font-extrabold text-white hover:border-[#FACC15]"
              >
                MENU
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
