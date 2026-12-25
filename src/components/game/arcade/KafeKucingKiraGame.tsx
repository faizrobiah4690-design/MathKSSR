import {
  ArrowLeft,
  Camera,
  Check,
  CheckCircle2,
  Coffee,
  Eye,
  Heart,
  Lock,
  Moon,
  Palette,
  Play,
  RotateCcw,
  Sparkles,
  Star,
  Store,
  Sun,
  Sunset,
  Timer,
  Trash2,
  Trophy,
  Unlock,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { evaluateRewardGate } from '../../../games/initialKGenting/rewardGate';
import {
  CAFE_THEMES,
  CAT_ACCESSORIES,
  CAT_SPECS,
  DECOR_ITEMS,
  getCafeTheme,
  getCatSpec,
  isCatUnlocked,
} from '../../../games/kafeKucingKira/catalog';
import {
  computeCafeArcadeScore,
  computeCafeStars,
  evaluateArrayAnswer,
  evaluateFractionAnswer,
  evaluateMeasurementAnswer,
  evaluateMoneyAnswer,
  formatRm,
  generateCafeOrder,
} from '../../../games/kafeKucingKira/orderEngine';
import { KafeSceneController } from '../../../games/kafeKucingKira/sceneController';
import {
  applyOrderMiss,
  applyOrderSuccess,
  purchaseAccessory,
  purchaseCat,
  purchaseDecorItem,
  purchaseTheme,
  readKafeStorage,
  recordCatPet,
  toggleDecorPlaced,
  updateCafePreferences,
  writeKafeStorage,
} from '../../../games/kafeKucingKira/storage';
import type {
  CafeAmbiance,
  CafeCameraPreset,
  CafeMode,
  CafeOrder,
  CafeSnapshot,
  CafeStorageState,
  CafeThemeId,
  CatAccessoryId,
  CatId,
  DecorId,
  OrderCheckResult,
  StationKind,
} from '../../../games/kafeKucingKira/types';
import { pickText } from '../../../i18n/ui';
import type { YearLevel } from '../../../types/math';
import type { ArcadeGameComponentProps } from './ArcadeRegistry';

const REWARD_YEARS: YearLevel[] = [1, 2, 3, 4, 5, 6];
const RUSH_DURATION_SEC = 90;

type PanelTab = 'orders' | 'cats' | 'decor';

interface RushSummary {
  ordersServed: number;
  attempts: number;
  accuracy: number;
  rmEarned: number;
  bestCombo: number;
  rushScore: number;
  stars: 1 | 2 | 3;
  xpEarned: number;
  isNewBest: boolean;
}

const CAMERA_PRESETS: { id: CafeCameraPreset; bm: string; en: string }[] = [
  { id: 'overview', bm: 'Penuh', en: 'Full' },
  { id: 'counter', bm: 'Kaunter', en: 'Counter' },
  { id: 'cats', bm: 'Kucing', en: 'Cats' },
  { id: 'decor', bm: 'Hias', en: 'Decor' },
];

const AMBIANCE_OPTIONS: {
  id: CafeAmbiance;
  bm: string;
  en: string;
  icon: typeof Sun;
}[] = [
  { id: 'morning', bm: 'Pagi', en: 'Morning', icon: Sun },
  { id: 'teatime', bm: 'Senja', en: 'Sunset', icon: Sunset },
  { id: 'starlight', bm: 'Malam', en: 'Night', icon: Moon },
];

const STATION_META: Record<
  StationKind,
  { bm: string; en: string; shortBm: string; shortEn: string; toneClass: string }
> = {
  fraction: {
    bm: 'Potong Kek',
    en: 'Slice Cake',
    shortBm: 'Pecahan',
    shortEn: 'Fractions',
    toneClass: 'bg-[#FCE7F3] text-[#9D174D] border-[#F9A8D4]',
  },
  measurement: {
    bm: 'Sukat Bahan',
    en: 'Measure',
    shortBm: 'Sukatan',
    shortEn: 'Measure',
    toneClass: 'bg-[#E6F4EF] text-[#1F6E58] border-[#A7D7C5]',
  },
  array: {
    bm: 'Dulang Kuih',
    en: 'Pastry Tray',
    shortBm: 'Sifir',
    shortEn: 'Arrays',
    toneClass: 'bg-[#FEF3C7] text-[#92400E] border-[#FCD34D]',
  },
  money: {
    bm: 'Juruwang RM',
    en: 'RM Cashier',
    shortBm: 'Wang RM',
    shortEn: 'RM Money',
    toneClass: 'bg-[#EFEBE9] text-[#4E342E] border-[#D7CCC8]',
  },
};

function getMoneyChipStyle(sen: number): string {
  if (sen >= 5000) return 'bg-[#0F766E] text-white border-[#0D5C56]';
  if (sen >= 2000) return 'bg-[#C2410C] text-white border-[#9A3412]';
  if (sen >= 1000) return 'bg-[#BE123C] text-white border-[#9F1239]';
  if (sen >= 500) return 'bg-[#15803D] text-white border-[#166534]';
  if (sen >= 100) return 'bg-[#1D4ED8] text-white border-[#1E40AF]';
  if (sen >= 50) return 'bg-[#D97706] text-white border-[#B45309]';
  return 'bg-[#F5EBE0] text-[#231815] border-[#C7B299]';
}

function getMoneyChipLabel(sen: number): string {
  if (sen >= 100) {
    return sen % 100 === 0 ? `RM ${sen / 100}` : `RM ${(sen / 100).toFixed(2)}`;
  }
  return `${sen} sen`;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeCakeWedge(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number
): string {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
}

function formatClock(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function KafeKucingKiraGame({
  difficulty,
  seed,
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

  // PIN gate state (matches InitialKGentingGame Option 1 UX)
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

  const [storage, setStorage] = useState<CafeStorageState>(() => {
    const loaded = readKafeStorage();
    if (!soundEnabled && (loaded.preferences.sfxEnabled || loaded.preferences.musicEnabled)) {
      return {
        ...loaded,
        preferences: {
          ...loaded.preferences,
          sfxEnabled: false,
          musicEnabled: false,
        },
      };
    }
    return loaded;
  });

  const [panelTab, setPanelTab] = useState<PanelTab>('orders');
  const [stationFilter, setStationFilter] = useState<StationKind | 'all'>('all');
  const [orderIndex, setOrderIndex] = useState(0);
  const [combo, setCombo] = useState(0);
  const [feedback, setFeedback] = useState<OrderCheckResult | null>(null);
  const [hintOpen, setHintOpen] = useState(false);
  const [petToast, setPetToast] = useState<string | null>(null);
  const [shopNotice, setShopNotice] = useState<string | null>(null);

  // Active math station interactive states
  const [selectedSlices, setSelectedSlices] = useState<number[]>([]);
  const [measuredAmount, setMeasuredAmount] = useState(0);
  const [arrayRows, setArrayRows] = useState(2);
  const [arrayCols, setArrayCols] = useState(2);
  const [changeChips, setChangeChips] = useState<number[]>([]);

  // Rush mode state
  const [rushActive, setRushActive] = useState(false);
  const [rushTimeLeft, setRushTimeLeft] = useState(RUSH_DURATION_SEC);
  const [rushServed, setRushServed] = useState(0);
  const [rushAttempts, setRushAttempts] = useState(0);
  const [rushRmEarned, setRushRmEarned] = useState(0);
  const [rushScore, setRushScore] = useState(0);
  const [rushBestCombo, setRushBestCombo] = useState(0);
  const [rushSummary, setRushSummary] = useState<RushSummary | null>(null);

  // Cozy periodic sync counter
  const cozyBatchRef = useRef(0);

  // WebGL controller state
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<KafeSceneController | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [, setSnapshot] = useState<CafeSnapshot | null>(null);

  // Refs for stable callbacks inside Three.js event handlers
  const storageRef = useRef(storage);
  const isBmRef = useRef(isBm);
  const onScoreChangeRef = useRef(onScoreChange);
  const recordArcadeResultRef = useRef(recordArcadeResult);
  const recordSkillAttemptRef = useRef(recordSkillAttempt);
  const rushEndedRef = useRef(false);
  const autoAdvanceTimerRef = useRef<number | null>(null);
  const petToastTimerRef = useRef<number | null>(null);
  const shopNoticeTimerRef = useRef<number | null>(null);
  const prevSoundEnabledRef = useRef(soundEnabled);

  storageRef.current = storage;
  isBmRef.current = isBm;
  onScoreChangeRef.current = onScoreChange;
  recordArcadeResultRef.current = recordArcadeResult;
  recordSkillAttemptRef.current = recordSkillAttempt;

  const persistStorage = useCallback((next: CafeStorageState) => {
    storageRef.current = next;
    setStorage(next);
    writeKafeStorage(next);
    controllerRef.current?.syncFromStorage(next);
  }, []);

  const showPetToast = useCallback((msg: string) => {
    if (petToastTimerRef.current !== null) {
      window.clearTimeout(petToastTimerRef.current);
    }
    setPetToast(msg);
    petToastTimerRef.current = window.setTimeout(() => {
      petToastTimerRef.current = null;
      setPetToast(null);
    }, 2200);
  }, []);

  const currentOrder: CafeOrder = useMemo(
    () =>
      generateCafeOrder(
        difficulty,
        seed + orderIndex * 37,
        stationFilter === 'all' ? undefined : stationFilter
      ),
    [difficulty, orderIndex, seed, stationFilter]
  );
  const currentOrderRef = useRef(currentOrder);
  currentOrderRef.current = currentOrder;

  const resetStationInputs = useCallback((order: CafeOrder) => {
    setSelectedSlices([]);
    setMeasuredAmount(0);
    setArrayRows(order.station === 'array' ? 1 : 2);
    setArrayCols(order.station === 'array' ? 1 : 2);
    setChangeChips([]);
    setFeedback(null);
    setHintOpen(false);
  }, []);

  // Reset tactile inputs when order changes
  useEffect(() => {
    resetStationInputs(currentOrder);
  }, [currentOrder, resetStationInputs]);

  // Sync current customer into 3D scene
  useEffect(() => {
    if (!rewardGate.unlocked) return;
    controllerRef.current?.setCustomer(currentOrder.customer);
  }, [currentOrder, rewardGate.unlocked]);

  // Sync arcade header score
  useEffect(() => {
    const scoreVal =
      storage.preferences.mode === 'rush' ? rushScore : storage.totalOrdersServed * 20;
    const roundLabel =
      storage.preferences.mode === 'rush'
        ? formatClock(rushTimeLeft)
        : formatRm(storage.rmBalance * 100);
    onScoreChangeRef.current(scoreVal, roundLabel);
  }, [rushScore, rushTimeLeft, storage.preferences.mode, storage.rmBalance, storage.totalOrdersServed]);

  // Sync global shell mute toggle into Kafe audio & storage when toggled
  useEffect(() => {
    if (prevSoundEnabledRef.current === soundEnabled) return;
    prevSoundEnabledRef.current = soundEnabled;
    const next = updateCafePreferences(storageRef.current, {
      sfxEnabled: soundEnabled,
      musicEnabled: soundEnabled,
    });
    persistStorage(next);
  }, [persistStorage, soundEnabled]);

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      if (autoAdvanceTimerRef.current !== null) {
        window.clearTimeout(autoAdvanceTimerRef.current);
        autoAdvanceTimerRef.current = null;
      }
      if (petToastTimerRef.current !== null) {
        window.clearTimeout(petToastTimerRef.current);
        petToastTimerRef.current = null;
      }
      if (shopNoticeTimerRef.current !== null) {
        window.clearTimeout(shopNoticeTimerRef.current);
        shopNoticeTimerRef.current = null;
      }
    };
  }, []);

  // Mount Three.js scene ONLY when unlocked (saves GPU/RAM behind exam gate!)
  useEffect(() => {
    if (!rewardGate.unlocked) return;
    const host = canvasHostRef.current;
    if (!host) return;

    let controller: KafeSceneController | null = null;
    try {
      controller = new KafeSceneController(host, storageRef.current, {
        onSnapshot: (snap) => {
          setSnapshot(snap);
          if (snap.webglError) setWebglError(snap.webglError);
        },
        onCatPetted: (catId) => {
          const next = recordCatPet(storageRef.current, catId);
          storageRef.current = next;
          setStorage(next);
          writeKafeStorage(next);
          const spec = getCatSpec(catId);
          showPetToast(
            isBmRef.current
              ? `${spec.name.bm} gembira dibelai! ♥ (${next.catHappiness[catId]}%)`
              : `${spec.name.en} loved that pet! ♥ (${next.catHappiness[catId]}%)`
          );
        },
        onWebglError: (msg) => {
          setWebglError(msg);
        },
      });
      controller.setCustomer(currentOrderRef.current.customer);
      controllerRef.current = controller;
      setWebglError(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'WebGL unavailable';
      setWebglError(msg);
    }

    return () => {
      if (controller) {
        controller.destroy();
      }
      controllerRef.current = null;
    };
  }, [rewardGate.unlocked, showPetToast]);

  // Rush hour countdown loop
  useEffect(() => {
    if (!rewardGate.unlocked || storage.preferences.mode !== 'rush' || !rushActive) return;
    const id = window.setInterval(() => {
      setRushTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [rewardGate.unlocked, rushActive, storage.preferences.mode]);

  // Finalize Rush Hour shift when timer reaches 0
  useEffect(() => {
    if (
      storage.preferences.mode !== 'rush' ||
      !rushActive ||
      rushTimeLeft > 0 ||
      rushEndedRef.current
    ) {
      return;
    }
    rushEndedRef.current = true;
    if (autoAdvanceTimerRef.current !== null) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
    setRushActive(false);

    const accuracyRatio = rushAttempts > 0 ? rushServed / rushAttempts : 0;
    const accuracy = Math.round(accuracyRatio * 100);
    const stars = computeCafeStars(rushServed, accuracyRatio, rushScore, 'rush');
    const arcadeScore = computeCafeArcadeScore(rushServed, rushBestCombo, rushScore, 'rush');
    const { xpEarned, isNewBest } = recordArcadeResultRef.current({
      gameId: 'kafe-kucing-kira',
      score: arcadeScore,
      stars,
      xpReward: 100,
    });

    recordSkillAttemptRef.current({
      skillId: 'fractions_basic',
      questionId: `kafe-rush:${Date.now()}`,
      correct: stars >= 2,
      hintLevel: 0,
    });

    setRushSummary({
      ordersServed: rushServed,
      attempts: rushAttempts,
      accuracy,
      rmEarned: rushRmEarned,
      bestCombo: rushBestCombo,
      rushScore,
      stars,
      xpEarned,
      isNewBest,
    });
  }, [
    rushActive,
    rushAttempts,
    rushBestCombo,
    rushRmEarned,
    rushScore,
    rushServed,
    rushTimeLeft,
    storage.preferences.mode,
  ]);

  const startRushShift = useCallback(() => {
    if (autoAdvanceTimerRef.current !== null) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
    rushEndedRef.current = false;
    setRushSummary(null);
    setRushTimeLeft(RUSH_DURATION_SEC);
    setRushServed(0);
    setRushAttempts(0);
    setRushRmEarned(0);
    setRushScore(0);
    setRushBestCombo(0);
    setCombo(0);
    setRushActive(true);
    setPanelTab('orders');
    setOrderIndex((i) => i + 1);
  }, []);

  const handleModeChange = (mode: CafeMode) => {
    if (autoAdvanceTimerRef.current !== null) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
    const next = updateCafePreferences(storageRef.current, { mode });
    persistStorage(next);
    controllerRef.current?.playClickTone(mode === 'rush' ? 3 : 1);
    if (mode === 'rush') {
      startRushShift();
    } else {
      setRushActive(false);
      setRushSummary(null);
      if (mode === 'studio') {
        setPanelTab('decor');
      }
    }
  };

  const handleAmbianceChange = (ambiance: CafeAmbiance) => {
    const next = updateCafePreferences(storageRef.current, { ambiance });
    persistStorage(next);
    controllerRef.current?.setAmbiance(ambiance);
    controllerRef.current?.playClickTone(2);
  };

  const handleCameraPreset = (preset: CafeCameraPreset) => {
    const next = updateCafePreferences(storageRef.current, { cameraPreset: preset });
    persistStorage(next);
    controllerRef.current?.setCameraPreset(preset);
    controllerRef.current?.playClickTone(1);
  };

  const handleToggleAudio = () => {
    const enabled = !(storage.preferences.sfxEnabled || storage.preferences.musicEnabled);
    const next = updateCafePreferences(storageRef.current, {
      sfxEnabled: enabled,
      musicEnabled: enabled,
    });
    persistStorage(next);
  };

  const handlePetActiveCat = () => {
    if (controllerRef.current) {
      controllerRef.current.petActiveCat();
      return;
    }
    const activeCatId = storageRef.current.preferences.activeCatId;
    const next = recordCatPet(storageRef.current, activeCatId);
    persistStorage(next);
    const spec = getCatSpec(activeCatId);
    showPetToast(
      isBm
        ? `${spec.name.bm} gembira dibelai! ♥ (${next.catHappiness[activeCatId]}%)`
        : `${spec.name.en} loved that pet! ♥ (${next.catHappiness[activeCatId]}%)`
    );
  };

  const handleToggleSlice = (idx: number) => {
    if (feedback?.correct) return;
    controllerRef.current?.playClickTone(idx % 4);
    setSelectedSlices((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const handleAddScoop = (amt: number) => {
    if (feedback?.correct || !currentOrder.measurement) return;
    controllerRef.current?.playClickTone(1);
    setMeasuredAmount((prev) => Math.min(currentOrder.measurement!.maxAmount, prev + amt));
  };

  const handleAddMoneyChip = (sen: number) => {
    if (feedback?.correct) return;
    controllerRef.current?.playClickTone(2);
    setChangeChips((prev) => [...prev, sen]);
  };

  const handleRemoveMoneyChip = (index: number) => {
    if (feedback?.correct) return;
    setChangeChips((prev) => prev.filter((_, idx) => idx !== index));
  };

  const givenChangeSen = useMemo(
    () => changeChips.reduce((sum, v) => sum + v, 0),
    [changeChips]
  );

  const handleAdvanceOrder = useCallback(() => {
    if (autoAdvanceTimerRef.current !== null) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
    setOrderIndex((prev) => prev + 1);
  }, []);

  const handleSubmitOrder = () => {
    if (feedback?.correct) {
      handleAdvanceOrder();
      return;
    }

    const activeCatHappy =
      storage.catHappiness[storage.preferences.activeCatId] ?? 50;
    const catBonusTip = activeCatHappy >= 80 ? 2 : 0;

    let result: OrderCheckResult;
    if (currentOrder.station === 'fraction') {
      result = evaluateFractionAnswer(currentOrder, selectedSlices.length, combo, catBonusTip);
    } else if (currentOrder.station === 'measurement') {
      result = evaluateMeasurementAnswer(currentOrder, measuredAmount, combo, catBonusTip);
    } else if (currentOrder.station === 'array') {
      result = evaluateArrayAnswer(currentOrder, arrayRows, arrayCols, combo, catBonusTip);
    } else {
      result = evaluateMoneyAnswer(currentOrder, givenChangeSen, combo, catBonusTip);
    }

    setFeedback(result);

    const skillMap: Record<StationKind, 'fractions_basic' | 'measurement_units' | 'sifir_2_9' | 'money_change'> = {
      fraction: 'fractions_basic',
      measurement: 'measurement_units',
      array: 'sifir_2_9',
      money: 'money_change',
    };

    recordSkillAttempt({
      skillId: skillMap[currentOrder.station],
      questionId: `kafe:${currentOrder.id}`,
      correct: result.correct,
      hintLevel: hintOpen ? 1 : 0,
    });

    if (storage.preferences.mode === 'rush' && rushActive) {
      setRushAttempts((a) => a + 1);
    }

    if (result.correct) {
      const nextCombo = result.combo;
      const mult = Math.min(5, Math.max(1, nextCombo));
      const addedRushScore =
        storage.preferences.mode === 'rush' && rushActive ? 100 * mult : 0;

      const updated = applyOrderSuccess(
        storageRef.current,
        currentOrder.station,
        result.earnedRm,
        result.tipRm,
        nextCombo,
        storage.preferences.mode === 'rush' && rushActive
          ? rushScore + addedRushScore
          : undefined
      );
      persistStorage(updated);
      setCombo(nextCombo);
      controllerRef.current?.triggerOrderSuccess();

      if (storage.preferences.mode === 'rush' && rushActive) {
        setRushServed((s) => s + 1);
        setRushRmEarned((r) => r + result.earnedRm + result.tipRm);
        setRushScore((sc) => sc + addedRushScore);
        setRushBestCombo((bc) => Math.max(bc, nextCombo));
        autoAdvanceTimerRef.current = window.setTimeout(() => {
          setOrderIndex((prev) => prev + 1);
        }, 900);
      } else {
        cozyBatchRef.current += 1;
        const nextCount = cozyBatchRef.current;
        if (nextCount % 5 === 0) {
          const stars = computeCafeStars(nextCount, 0.85, 0, 'cozy');
          const scoreVal = computeCafeArcadeScore(updated.totalOrdersServed, nextCombo, 0, 'cozy');
          recordArcadeResult({
            gameId: 'kafe-kucing-kira',
            score: scoreVal,
            stars,
            xpReward: 40,
          });
        }
      }
    } else {
      const updated = applyOrderMiss(storageRef.current, currentOrder.station);
      persistStorage(updated);
      setCombo(0);
      controllerRef.current?.triggerOrderEncourage();
    }
  };

  const flashShopNotice = (msg: string) => {
    if (shopNoticeTimerRef.current !== null) {
      window.clearTimeout(shopNoticeTimerRef.current);
    }
    setShopNotice(msg);
    shopNoticeTimerRef.current = window.setTimeout(() => {
      shopNoticeTimerRef.current = null;
      setShopNotice(null);
    }, 2400);
  };

  const handleBuyOrSelectCat = (catId: CatId) => {
    const spec = getCatSpec(catId);
    const unlocked = isCatUnlocked(catId, storage, mathTotalStars, unlockAllMode);
    if (unlocked) {
      const next = updateCafePreferences(storageRef.current, { activeCatId: catId });
      persistStorage(next);
      controllerRef.current?.playClickTone(3);
      flashShopNotice(
        isBm ? `${spec.name.bm} kini menemani kafe!` : `${spec.name.en} is now in the café!`
      );
      return;
    }
    const { next, ok } = purchaseCat(storageRef.current, catId);
    if (ok) {
      persistStorage(next);
      controllerRef.current?.triggerDecorUnlock('cat-tower');
      flashShopNotice(
        isBm ? `Tahniah! ${spec.name.bm} menyertai kafe!` : `Yay! ${spec.name.en} joined the café!`
      );
    } else {
      flashShopNotice(
        isBm
          ? `Perlu RM ${spec.priceRm} atau ${spec.requiredMathStars}★ MathKSSR.`
          : `Needs RM ${spec.priceRm} or ${spec.requiredMathStars}★ MathKSSR.`
      );
    }
  };

  const handleBuyOrEquipAccessory = (accId: CatAccessoryId) => {
    if (storage.unlockedAccessories.includes(accId)) {
      const next = updateCafePreferences(storageRef.current, { catAccessory: accId });
      persistStorage(next);
      controllerRef.current?.playClickTone(2);
      return;
    }
    const { next, ok } = purchaseAccessory(storageRef.current, accId);
    if (ok) {
      persistStorage(next);
      controllerRef.current?.playClickTone(4);
      flashShopNotice(isBm ? 'Aksesori kucing dipasang!' : 'Cat accessory equipped!');
    } else {
      flashShopNotice(isBm ? 'Baki RM belum mencukupi.' : 'Not enough RM balance yet.');
    }
  };

  const handleBuyOrEquipTheme = (themeId: CafeThemeId) => {
    if (storage.unlockedThemes.includes(themeId)) {
      const next = updateCafePreferences(storageRef.current, { themeId });
      persistStorage(next);
      controllerRef.current?.playClickTone(2);
      return;
    }
    const { next, ok } = purchaseTheme(storageRef.current, themeId);
    if (ok) {
      persistStorage(next);
      controllerRef.current?.triggerDecorUnlock('fairy-lights');
      flashShopNotice(isBm ? 'Tema kafe baharu dipasang!' : 'New café theme applied!');
    } else {
      flashShopNotice(isBm ? 'Baki RM belum mencukupi.' : 'Not enough RM balance yet.');
    }
  };

  const handleBuyOrToggleDecor = (decorId: DecorId) => {
    if (storage.unlockedDecor.includes(decorId)) {
      const next = toggleDecorPlaced(storageRef.current, decorId);
      persistStorage(next);
      controllerRef.current?.playClickTone(1);
      return;
    }
    const { next, ok } = purchaseDecorItem(storageRef.current, decorId);
    if (ok) {
      persistStorage(next);
      controllerRef.current?.triggerDecorUnlock(decorId);
      flashShopNotice(isBm ? 'Hiasan baharu dipasang di kafe 3D!' : 'New decor placed in the 3D café!');
    } else {
      flashShopNotice(isBm ? 'Baki RM belum mencukupi.' : 'Not enough RM balance yet.');
    }
  };

  // PIN unlock form submit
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

  // =========================================================================
  // LOCKED REWARD VAULT GATE (Option 1 — Shared Exam Gate, Zero WebGL Mount)
  // =========================================================================
  if (!rewardGate.unlocked) {
    return (
      <section
        data-testid="kafe-locked-gate"
        className="w-full overflow-hidden rounded-2xl border-2 border-[#C93B6B] bg-[#FFF9F2] p-4 text-[#231815] shadow-[var(--shadow-md)] sm:p-6"
      >
        <div className="space-y-5">
          {/* Header */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0 space-y-2">
              <div className="inline-flex items-center gap-2 rounded-md bg-[#C93B6B] px-2.5 py-1 text-[11px] font-black tracking-wide text-white uppercase">
                <Lock aria-hidden="true" className="h-3.5 w-3.5" />
                <span>
                  {isBm
                    ? `HADIAH TERKUNCI · TAHUN ${rewardGate.year}`
                    : `REWARD LOCKED · YEAR ${rewardGate.year}`}
                </span>
              </div>
              <h2 className="font-display text-2xl font-black tracking-tight text-[#231815] sm:text-3xl">
                Kafe <span className="text-[#C93B6B]">Kucing Kira</span> 3D
              </h2>
              <p className="max-w-2xl text-xs leading-relaxed text-[#4E3B35] sm:text-sm">
                {isBm
                  ? `Lulus semua ${rewardGate.totalChapters} Kuiz Bab (≥60%) dan Kertas UASA Tahun ${rewardGate.year} (Gred A/B/C) untuk membuka kafe kucing 3D ini.`
                  : `Pass all ${rewardGate.totalChapters} Chapter Quizzes (≥60%) and the Year ${rewardGate.year} UASA Exam (Grade A/B/C) to unlock this 3D cat café reward.`}
              </p>
            </div>
            <div className="shrink-0 rounded-xl border border-[#D97706]/40 bg-[#FEF3C7] px-4 py-3 text-center tabular-nums">
              <div className="text-[11px] font-bold text-[#78350F] uppercase">
                {isBm ? 'Kemajuan' : 'Progress'}
              </div>
              <div className="font-display text-2xl font-black text-[#92400E]">
                {rewardGate.progressPercent}%
              </div>
              <div className="text-[11px] font-semibold text-[#78350F]">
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
            aria-label={isBm ? 'Kemajuan membuka kafe' : 'Café unlock progress'}
            className="h-3 w-full overflow-hidden rounded-full bg-[#EFE0D0]"
          >
            <div
              className="h-full rounded-full bg-[#1F6E58] transition-[width] duration-300"
              style={{ width: `${rewardGate.progressPercent}%` }}
            />
          </div>

          {/* Year Selector Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-[#4E3B35]">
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
                  className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-xs font-extrabold transition-colors ${
                    active
                      ? 'border-[#1F6E58] bg-[#1F6E58] text-white'
                      : 'border-[#E6D5C3] bg-white text-[#231815] hover:border-[#C93B6B]'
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
                className={`flex min-h-[64px] items-center justify-between gap-3 rounded-xl border p-3 transition-colors ${
                  ch.passed
                    ? 'border-[#1F6E58] bg-[#E6F4EF] text-[#231815] hover:bg-[#D4EBE3]'
                    : 'border-[#E6D5C3] bg-white text-[#231815] hover:border-[#C93B6B]'
                }`}
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="text-[11px] font-extrabold tracking-wide text-[#4E3B35]">
                    {ch.dskpCode}
                  </div>
                  <div className="truncate text-xs font-bold text-[#231815] sm:text-sm">
                    {pickText(ch.title, lang)}
                  </div>
                  <div
                    className={`text-[11px] font-semibold ${
                      ch.passed ? 'text-[#1F6E58]' : 'text-[#92400E]'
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
                  <CheckCircle2 aria-hidden="true" className="h-5 w-5 shrink-0 text-[#1F6E58]" />
                ) : (
                  <Lock aria-hidden="true" className="h-4 w-4 shrink-0 text-[#B45309]" />
                )}
              </a>
            ))}

            {/* UASA Card */}
            <a
              href="#/uasa"
              className={`flex min-h-[64px] items-center justify-between gap-3 rounded-xl border p-3 transition-colors ${
                rewardGate.uasaPassed
                  ? 'border-[#1F6E58] bg-[#E6F4EF] text-[#231815] hover:bg-[#D4EBE3]'
                  : 'border-[#D97706]/60 bg-[#FEF3C7] text-[#231815] hover:border-[#C93B6B]'
              }`}
            >
              <div className="min-w-0 space-y-0.5">
                <div className="text-[11px] font-extrabold tracking-wide text-[#78350F] uppercase">
                  {isBm
                    ? `Ujian Akhir · Tahun ${rewardGate.year}`
                    : `Final Exam · Year ${rewardGate.year}`}
                </div>
                <div className="truncate text-xs font-bold text-[#231815] sm:text-sm">
                  {isBm
                    ? `Kertas UASA Tahun ${rewardGate.year}`
                    : `Year ${rewardGate.year} UASA Paper`}
                </div>
                <div
                  className={`text-[11px] font-semibold ${
                    rewardGate.uasaPassed ? 'text-[#1F6E58]' : 'text-[#78350F]'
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
                <CheckCircle2 aria-hidden="true" className="h-5 w-5 shrink-0 text-[#1F6E58]" />
              ) : (
                <Lock aria-hidden="true" className="h-4 w-4 shrink-0 text-[#92400E]" />
              )}
            </a>
          </div>

          {/* Parent / Teacher / Tester PIN Bypass */}
          <div className="border-t border-[#E6D5C3] pt-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                data-testid="kafe-pin-unlock-trigger"
                onClick={() => {
                  setPinPanelOpen((prev) => !prev);
                  setPinError('');
                }}
                aria-expanded={pinPanelOpen}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#C93B6B] bg-white px-4 py-2 text-xs font-bold text-[#9D174D] transition-colors hover:bg-[#FCE7F3] sm:text-sm"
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
                className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-bold text-[#4E3B35] hover:text-[#231815]"
              >
                <ArrowLeft aria-hidden="true" className="h-4 w-4" />
                <span>{isBm ? 'Kembali ke Arkade' : 'Back to Arcade'}</span>
              </a>
            </div>

            {pinPanelOpen && (
              <form
                data-testid="kafe-pin-form"
                onSubmit={handlePinUnlockSubmit}
                className="mt-4 max-w-md space-y-3 rounded-xl border border-[#E6D5C3] bg-white p-4"
              >
                <p className="text-xs leading-relaxed text-[#4E3B35]">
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
                    <span className="text-xs font-bold text-[#231815]">
                      {isBm ? 'Semakan Ibu Bapa: Berapa 14 × 6?' : 'Parent Check: What is 14 × 6?'}
                    </span>
                    <input
                      data-testid="kafe-parent-check"
                      type="text"
                      inputMode="numeric"
                      value={parentCheckInput}
                      onChange={(e) => setParentCheckInput(e.target.value)}
                      placeholder="84"
                      className="min-h-[44px] w-full rounded-lg border border-[#D4C2AE] bg-[#FFF9F2] px-3 py-2 text-sm text-[#231815] placeholder-[#9C867A] focus:border-[#1F6E58] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F6E58]"
                    />
                  </label>
                )}

                <label className="block space-y-1">
                  <span className="text-xs font-bold text-[#231815]">
                    {isBm ? 'PIN 4 Digit' : '4-Digit PIN'}
                  </span>
                  <input
                    data-testid="kafe-pin-input"
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    placeholder="••••"
                    className="min-h-[44px] w-full rounded-lg border border-[#D4C2AE] bg-[#FFF9F2] px-3 py-2 text-sm tracking-widest text-[#231815] placeholder-[#9C867A] focus:border-[#1F6E58] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F6E58]"
                  />
                </label>

                {!hasParentPin && (
                  <label className="block space-y-1">
                    <span className="text-xs font-bold text-[#231815]">
                      {isBm ? 'Sahkan PIN 4 Digit' : 'Confirm 4-Digit PIN'}
                    </span>
                    <input
                      data-testid="kafe-pin-confirm"
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      value={pinConfirmInput}
                      onChange={(e) =>
                        setPinConfirmInput(e.target.value.replace(/\D/g, '').slice(0, 4))
                      }
                      placeholder="••••"
                      className="min-h-[44px] w-full rounded-lg border border-[#D4C2AE] bg-[#FFF9F2] px-3 py-2 text-sm tracking-widest text-[#231815] placeholder-[#9C867A] focus:border-[#1F6E58] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F6E58]"
                    />
                  </label>
                )}

                {pinError && (
                  <p
                    role="alert"
                    className="rounded-lg border border-[#C93B6B] bg-[#FCE7F3] px-3 py-2 text-xs font-semibold text-[#9D174D]"
                  >
                    {pinError}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="submit"
                    data-testid="kafe-pin-submit"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#1F6E58] px-4 py-2 text-xs font-black text-white hover:bg-[#175544]"
                  >
                    <Unlock aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>{isBm ? 'Buka Kafe' : 'Unlock Café'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPinPanelOpen(false);
                      setPinError('');
                    }}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#E6D5C3] bg-[#FFF9F2] px-4 py-2 text-xs font-bold text-[#4E3B35] hover:border-[#C93B6B]"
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

  // =========================================================================
  // UNLOCKED ARTISANAL PATISSERIE CAFÉ UI
  // =========================================================================
  const activeTheme = getCafeTheme(storage.preferences.themeId);
  const activeCat = getCatSpec(storage.preferences.activeCatId);
  const stationMeta = STATION_META[currentOrder.station];
  const audioOn = storage.preferences.sfxEnabled || storage.preferences.musicEnabled;

  return (
    <div
      data-testid="kafe-game-root"
      className="w-full scroll-mt-20 overflow-x-hidden rounded-2xl border-2 border-[#E6D5C3] bg-[#FFF9F2] text-[#231815] shadow-[var(--shadow-md)]"
    >
      {/* Compact Top Bar */}
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6D5C3] bg-[#FBF2E6] px-3 py-2 sm:gap-2.5 sm:px-5 sm:py-2.5">
        <div className="flex w-full min-w-0 items-center justify-between gap-2 sm:w-auto">
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#C93B6B] text-white">
              <Coffee aria-hidden="true" className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <h2 className="truncate font-display text-base font-black tracking-tight text-[#231815] sm:text-lg">
                  Kafe Kucing Kira 3D
                </h2>
                {rewardGate.bypassedByUnlockAll && (
                  <span className="rounded-md bg-[#FEF3C7] px-2 py-0.5 text-[11px] font-bold text-[#78350F]">
                    {isBm ? 'Mod Uji Guru / Ibu Bapa' : 'Teacher / Parent Test Mode'}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#4E3B35] tabular-nums">
                <span
                  data-testid="kafe-rm-balance"
                  className="inline-flex items-center gap-1 rounded-md bg-[#E6F4EF] px-2 py-0.5 font-extrabold text-[#1F6E58]"
                >
                  {formatRm(storage.rmBalance * 100)}
                </span>
                <span>
                  {isBm ? 'Layan' : 'Served'}: {storage.totalOrdersServed}
                </span>
                <span>
                  {isBm ? 'Kombo' : 'Streak'}: ×{Math.max(1, Math.min(5, combo))}
                </span>
                {storage.preferences.mode === 'rush' && rushActive && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-[#FCE7F3] px-2 py-0.5 font-extrabold text-[#9D174D]">
                    <Timer aria-hidden="true" className="h-3.5 w-3.5" />
                    {formatClock(rushTimeLeft)}
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleToggleAudio}
            aria-label={audioOn ? (isBm ? 'Senyapkan audio' : 'Mute audio') : isBm ? 'Hidupkan audio' : 'Enable audio'}
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border border-[#E6D5C3] bg-white text-[#231815] hover:border-[#1F6E58] sm:hidden"
          >
            {audioOn ? (
              <Volume2 aria-hidden="true" className="h-4 w-4 text-[#1F6E58]" />
            ) : (
              <VolumeX aria-hidden="true" className="h-4 w-4 text-[#9D174D]" />
            )}
          </button>
        </div>

        {/* Mode + Ambiance + Audio controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div
            role="group"
            aria-label={isBm ? 'Mod permainan' : 'Game mode'}
            className="inline-flex rounded-xl border border-[#E6D5C3] bg-white p-0.5"
          >
            {(
              [
                { id: 'cozy', bm: 'Santai', en: 'Cozy' },
                { id: 'rush', bm: 'Sibuk 90s', en: 'Rush 90s' },
                { id: 'studio', bm: 'Studio', en: 'Studio' },
              ] as { id: CafeMode; bm: string; en: string }[]
            ).map((m) => {
              const active = storage.preferences.mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => handleModeChange(m.id)}
                  aria-pressed={active}
                  className={`min-h-[44px] rounded-lg px-2.5 text-xs font-extrabold transition-colors sm:px-3 ${
                    active
                      ? 'bg-[#1F6E58] text-white'
                      : 'text-[#4E3B35] hover:bg-[#F5EBE0]'
                  }`}
                >
                  {isBm ? m.bm : m.en}
                </button>
              );
            })}
          </div>

          <div
            role="group"
            aria-label={isBm ? 'Suasana kafe' : 'Café ambiance'}
            className="inline-flex rounded-xl border border-[#E6D5C3] bg-white p-0.5"
          >
            {AMBIANCE_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const active = storage.preferences.ambiance === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleAmbianceChange(opt.id)}
                  aria-pressed={active}
                  aria-label={isBm ? opt.bm : opt.en}
                  title={isBm ? opt.bm : opt.en}
                  className={`inline-flex min-h-[44px] min-w-[40px] items-center justify-center gap-1 rounded-lg px-2 text-xs font-bold transition-colors sm:min-w-0 ${
                    active
                      ? 'bg-[#C93B6B] text-white'
                      : 'text-[#4E3B35] hover:bg-[#F5EBE0]'
                  }`}
                >
                  <Icon aria-hidden="true" className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{isBm ? opt.bm : opt.en}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleToggleAudio}
            aria-label={audioOn ? (isBm ? 'Senyapkan audio' : 'Mute audio') : isBm ? 'Hidupkan audio' : 'Enable audio'}
            className="hidden min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#E6D5C3] bg-white text-[#231815] hover:border-[#1F6E58] sm:inline-flex"
          >
            {audioOn ? (
              <Volume2 aria-hidden="true" className="h-4 w-4 text-[#1F6E58]" />
            ) : (
              <VolumeX aria-hidden="true" className="h-4 w-4 text-[#9D174D]" />
            )}
          </button>
        </div>
      </header>

      {/* Responsive Split Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(360px,0.9fr)]">
        {/* LEFT: Live 3D WebGL Diorama */}
        <div className="relative flex min-w-0 flex-col border-b border-[#E6D5C3] bg-[#F5EBE0] lg:border-b-0 lg:border-r">
          <div className="relative w-full flex-1">
            <div
              ref={canvasHostRef}
              role="region"
              aria-label={isBm ? 'Paparan 3D Kafe Kucing Kira' : "Kira's 3D Cat Café Diorama"}
              className="relative h-[250px] w-full overflow-hidden lg:h-full lg:min-h-[460px]"
            />

            {/* Graceful WebGL fallback */}
            {webglError && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#FFF9F2]/95 p-5 text-center">
                <Coffee aria-hidden="true" className="h-10 w-10 text-[#C93B6B]" />
                <p className="text-sm font-extrabold text-[#231815]">
                  {isBm
                    ? 'Paparan 3D tidak tersedia pada peranti ini — anda masih boleh bermain penuh!'
                    : '3D view is unavailable on this device — you can still play everything!'}
                </p>
                <p className="text-xs text-[#4E3B35]">
                  {isBm
                    ? `Tema aktif: ${activeTheme.name.bm} · Kucing: ${activeCat.name.bm}`
                    : `Active theme: ${activeTheme.name.en} · Cat: ${activeCat.name.en}`}
                </p>
              </div>
            )}

            {/* Top-left floating Pet Toast */}
            {petToast && (
              <div
                role="status"
                className="pointer-events-none absolute left-3 top-3 rounded-xl bg-[#C93B6B] px-3 py-1.5 text-xs font-extrabold text-white shadow-md"
              >
                {petToast}
              </div>
            )}
          </div>

          {/* Camera pills + Pet button: static strip below canvas on < sm, floating overlay on sm+ */}
          <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-[#E6D5C3] bg-[#FBF2E6] px-2.5 py-2 sm:absolute sm:inset-x-2.5 sm:bottom-2.5 sm:gap-2 sm:border-t-0 sm:bg-transparent sm:p-0">
            <div
              role="group"
              aria-label={isBm ? 'Sudut kamera' : 'Camera angle'}
              className="inline-flex flex-wrap items-center gap-0.5 rounded-xl bg-white p-1 shadow-sm sm:gap-1 sm:bg-[#FFF9F2]/92 sm:backdrop-blur-sm"
            >
              <Camera aria-hidden="true" className="ml-1.5 hidden h-3.5 w-3.5 text-[#4E3B35] sm:block" />
              {CAMERA_PRESETS.map((p) => {
                const active = storage.preferences.cameraPreset === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleCameraPreset(p.id)}
                    aria-pressed={active}
                    className={`min-h-[40px] rounded-lg px-2 text-[11px] font-extrabold transition-colors sm:px-2.5 ${
                      active
                        ? 'bg-[#231815] text-white'
                        : 'text-[#4E3B35] hover:bg-[#EFE0D0]'
                    }`}
                  >
                    {isBm ? p.bm : p.en}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              data-testid="kafe-pet-btn"
              onClick={handlePetActiveCat}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#C93B6B] px-3 py-2 text-xs font-black text-white shadow-md transition-transform hover:bg-[#AD2D59] active:scale-95 sm:px-3.5"
            >
              <Heart aria-hidden="true" className="h-4 w-4 fill-current" />
              <span className="sm:hidden">{isBm ? 'Belai' : 'Pet'}</span>
              <span className="hidden sm:inline">{isBm ? 'Belai Kucing' : 'Pet Cat'}</span>
            </button>
          </div>
        </div>

        {/* RIGHT: Cream-paper Order & Boutique Panel */}
        <div className="flex min-w-0 flex-col bg-[#FFF9F2]">
          {/* Panel Tabs */}
          <nav
            role="tablist"
            aria-label={isBm ? 'Bahagian kafe' : 'Café sections'}
            className="grid grid-cols-3 border-b border-[#E6D5C3] bg-[#FBF2E6]"
          >
            {(
              [
                { id: 'orders', testId: 'kafe-tab-orders', bm: 'Pesanan', en: 'Orders', icon: Coffee },
                { id: 'cats', testId: 'kafe-tab-cats', bm: 'Kucing', en: 'Cats', icon: Heart },
                { id: 'decor', testId: 'kafe-tab-decor', bm: 'Hias', en: 'Decor', icon: Palette },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = panelTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  data-testid={tab.testId}
                  aria-selected={active}
                  onClick={() => {
                    setPanelTab(tab.id);
                    controllerRef.current?.playClickTone(0);
                  }}
                  className={`inline-flex min-h-[48px] items-center justify-center gap-1.5 border-b-2 text-xs font-black transition-colors sm:text-sm ${
                    active
                      ? 'border-[#C93B6B] bg-[#FFF9F2] text-[#9D174D]'
                      : 'border-transparent text-[#4E3B35] hover:bg-[#F5EBE0]'
                  }`}
                >
                  <Icon aria-hidden="true" className="h-4 w-4" />
                  <span>{isBm ? tab.bm : tab.en}</span>
                </button>
              );
            })}
          </nav>

          {/* Panel Content */}
          <div className="min-w-0 flex-1 space-y-4 p-4 sm:p-5">
            {shopNotice && (
              <div
                role="status"
                className="rounded-xl border border-[#1F6E58] bg-[#E6F4EF] px-3 py-2 text-xs font-bold text-[#1F6E58]"
              >
                {shopNotice}
              </div>
            )}

            {/* ================= TAB 1: ORDERS ================= */}
            {panelTab === 'orders' && (
              <div className="space-y-4">
                {/* Station practice selector */}
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'all', bm: 'Semua', en: 'All' },
                      { id: 'fraction', bm: 'Pecahan', en: 'Fractions' },
                      { id: 'measurement', bm: 'Sukatan', en: 'Measure' },
                      { id: 'array', bm: 'Sifir', en: 'Arrays' },
                      { id: 'money', bm: 'Wang RM', en: 'RM Money' },
                    ] as { id: StationKind | 'all'; bm: string; en: string }[]
                  ).map((f) => {
                    const active = stationFilter === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => {
                          setStationFilter(f.id);
                          setOrderIndex((i) => i + 1);
                        }}
                        aria-pressed={active}
                        className={`min-h-[40px] rounded-lg border px-2.5 text-[11px] font-bold transition-colors ${
                          active
                            ? 'border-[#231815] bg-[#231815] text-white'
                            : 'border-[#E6D5C3] bg-white text-[#4E3B35] hover:border-[#C93B6B]'
                        }`}
                      >
                        {isBm ? f.bm : f.en}
                      </button>
                    );
                  })}
                </div>

                {/* Rush Idle Callout */}
                {storage.preferences.mode === 'rush' && !rushActive && !rushSummary && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#C93B6B] bg-[#FCE7F3] px-3.5 py-2.5">
                    <span className="text-xs font-extrabold text-[#9D174D]">
                      {isBm
                        ? 'Sedia untuk cabaran 90 saat?'
                        : 'Ready for the 90-second rush?'}
                    </span>
                    <button
                      type="button"
                      onClick={startRushShift}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#C93B6B] px-3.5 py-1.5 text-xs font-black text-white hover:bg-[#AD2D59]"
                    >
                      <Play aria-hidden="true" className="h-3.5 w-3.5 fill-current" />
                      <span>{isBm ? 'Mula Syif 90s' : 'Start 90s Shift'}</span>
                    </button>
                  </div>
                )}

                {/* Customer Prompt Header */}
                <div className="space-y-2 border-b border-[#E6D5C3] pb-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-black text-white"
                        style={{ backgroundColor: currentOrder.customer.shirtColor }}
                      >
                        {currentOrder.customer.name.charAt(0)}
                      </span>
                      <span className="text-sm font-black text-[#231815]">
                        {currentOrder.customer.name}
                      </span>
                      <span
                        className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${stationMeta.toneClass}`}
                      >
                        {isBm ? stationMeta.bm : stationMeta.en}
                      </span>
                    </div>
                    <span className="rounded-md bg-[#FEF3C7] px-2 py-0.5 text-xs font-extrabold text-[#92400E] tabular-nums">
                      +RM {currentOrder.rewardRm}
                    </span>
                  </div>
                  <p className="text-sm font-bold leading-snug text-[#231815]">
                    {pickText(currentOrder.prompt, lang)}
                  </p>
                </div>

                {/* ---------- STATION 1: FRACTION (POTONG KEK) ---------- */}
                {currentOrder.station === 'fraction' && currentOrder.fraction && (
                  <div className="space-y-3">
                    <div className="flex flex-col items-center gap-3">
                      <svg
                        viewBox="0 0 220 220"
                        className="h-52 w-52 select-none drop-shadow-sm sm:h-56 sm:w-56"
                        role="group"
                        aria-label={
                          isBm
                            ? `Kek dibahagi kepada ${currentOrder.fraction.displaySlices} bahagian sama besar`
                            : `Cake divided into ${currentOrder.fraction.displaySlices} equal slices`
                        }
                      >
                        <circle
                          cx="110"
                          cy="110"
                          r="102"
                          fill="#F5EBE0"
                          stroke="#D4C2AE"
                          strokeWidth="3"
                        />
                        {Array.from({ length: currentOrder.fraction.displaySlices }).map(
                          (_, idx) => {
                            const total = currentOrder.fraction!.displaySlices;
                            const step = 360 / total;
                            const startAngle = idx * step;
                            const endAngle = (idx + 1) * step;
                            const isSelected = selectedSlices.includes(idx);
                            const path = describeCakeWedge(110, 110, 92, startAngle, endAngle);
                            return (
                              <path
                                key={idx}
                                data-testid={`kafe-slice-${idx}`}
                                d={path}
                                role="button"
                                tabIndex={0}
                                aria-pressed={isSelected}
                                aria-label={
                                  isBm
                                    ? `Potongan kek ${idx + 1} daripada ${total}`
                                    : `Cake slice ${idx + 1} of ${total}`
                                }
                                onClick={() => handleToggleSlice(idx)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    handleToggleSlice(idx);
                                  }
                                }}
                                fill={
                                  isSelected
                                    ? currentOrder.fraction!.flavorColor
                                    : '#FFFFFF'
                                }
                                stroke={
                                  isSelected ? '#231815' : '#D4C2AE'
                                }
                                strokeWidth={isSelected ? '2.5' : '1.8'}
                                className="cursor-pointer transition-colors hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F6E58]"
                              />
                            );
                          }
                        )}
                        {/* Center readout */}
                        <circle
                          cx="110"
                          cy="110"
                          r="30"
                          fill="#FFF9F2"
                          stroke="#E6D5C3"
                          strokeWidth="2"
                        />
                        <text
                          x="110"
                          y="115"
                          textAnchor="middle"
                          fontSize="16"
                          fontWeight="900"
                          fill="#231815"
                        >
                          {selectedSlices.length} / {currentOrder.fraction.displaySlices}
                        </text>
                      </svg>
                      <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-bold text-[#4E3B35]">
                        <span>
                          {isBm ? 'Sasaran:' : 'Target:'}{' '}
                          <strong className="text-[#9D174D]">
                            {currentOrder.fraction.targetFractionLabel}
                          </strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => setSelectedSlices([])}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#E6D5C3] bg-white px-2.5 text-xs font-bold text-[#4E3B35] hover:border-[#C93B6B]"
                        >
                          <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                          <span>{isBm ? 'Kosongkan' : 'Clear'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* ---------- STATION 2: MEASUREMENT (SUKAT) ---------- */}
                {currentOrder.station === 'measurement' && currentOrder.measurement && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-center gap-5">
                      <svg
                        viewBox="0 0 150 180"
                        className="h-44 w-36 shrink-0"
                        role="img"
                        aria-label={
                          isBm
                            ? `Bekas sukatan berisi ${measuredAmount} ${currentOrder.measurement.unit}`
                            : `Measuring vessel filled to ${measuredAmount} ${currentOrder.measurement.unit}`
                        }
                      >
                        <defs>
                          <clipPath id="kafe-jug-clip">
                            <rect x="28" y="24" width="94" height="136" rx="14" />
                          </clipPath>
                        </defs>
                        {/* Liquid fill */}
                        {(() => {
                          const meas = currentOrder.measurement!;
                          const fillRatio = Math.min(1, measuredAmount / meas.maxAmount);
                          const fillHeight = Math.round(fillRatio * 136);
                          const targetRatio = Math.min(1, meas.targetAmount / meas.maxAmount);
                          const targetY = 160 - Math.round(targetRatio * 136);
                          return (
                            <>
                              <g clipPath="url(#kafe-jug-clip)">
                                <rect x="28" y="24" width="94" height="136" fill="#FFFFFF" />
                                <rect
                                  x="28"
                                  y={160 - fillHeight}
                                  width="94"
                                  height={fillHeight}
                                  fill={meas.liquidColor}
                                  opacity="0.88"
                                />
                              </g>
                              {/* Target dashed line */}
                              <line
                                x1="22"
                                y1={targetY}
                                x2="128"
                                y2={targetY}
                                stroke="#C93B6B"
                                strokeWidth="2.5"
                                strokeDasharray="6 4"
                              />
                              <rect
                                x="28"
                                y="24"
                                width="94"
                                height="136"
                                rx="14"
                                fill="none"
                                stroke="#4E3B35"
                                strokeWidth="3"
                              />
                              {/* Scale ticks */}
                              {[0.25, 0.5, 0.75, 1].map((frac) => {
                                const y = 160 - Math.round(frac * 136);
                                return (
                                  <line
                                    key={frac}
                                    x1="28"
                                    y1={y}
                                    x2="44"
                                    y2={y}
                                    stroke="#4E3B35"
                                    strokeWidth="1.5"
                                  />
                                );
                              })}
                            </>
                          );
                        })()}
                      </svg>

                      <div className="space-y-2 tabular-nums">
                        <div className="text-xs font-bold text-[#4E3B35]">
                          {isBm ? 'Jumlah Semasa' : 'Current Total'}
                        </div>
                        <div className="font-display text-2xl font-black text-[#1F6E58]">
                          {measuredAmount} {currentOrder.measurement.unit}
                        </div>
                        <div className="text-xs font-bold text-[#9D174D]">
                          {isBm ? 'Sasaran:' : 'Target:'}{' '}
                          {currentOrder.measurement.displayTargetLabel}
                        </div>
                        <button
                          type="button"
                          onClick={() => setMeasuredAmount(0)}
                          className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#E6D5C3] bg-white px-3 text-xs font-bold text-[#4E3B35] hover:border-[#C93B6B]"
                        >
                          <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
                          <span>{isBm ? 'Kosongkan' : 'Reset'}</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {currentOrder.measurement.scoops.map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          data-testid={`kafe-scoop-${amt}`}
                          onClick={() => handleAddScoop(amt)}
                          className="min-h-[44px] rounded-xl border border-[#1F6E58] bg-[#E6F4EF] px-2 py-2 text-xs font-black text-[#1F6E58] transition-colors hover:bg-[#1F6E58] hover:text-white tabular-nums"
                        >
                          +{amt} {currentOrder.measurement!.unit}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* ---------- STATION 3: ARRAY (DULANG KUIH) ---------- */}
                {currentOrder.station === 'array' && currentOrder.array && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-center gap-4">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-extrabold text-[#4E3B35]">
                          {isBm ? 'Baris' : 'Rows'}
                        </span>
                        <button
                          type="button"
                          data-testid="kafe-rows-dec"
                          onClick={() => setArrayRows((r) => Math.max(1, r - 1))}
                          aria-label={isBm ? 'Kurangkan baris' : 'Decrease rows'}
                          className="min-h-[44px] min-w-[44px] rounded-xl border border-[#E6D5C3] bg-white text-lg font-black text-[#231815] hover:border-[#C93B6B]"
                        >
                          −
                        </button>
                        <span className="min-w-[24px] text-center font-display text-lg font-black tabular-nums">
                          {arrayRows}
                        </span>
                        <button
                          type="button"
                          data-testid="kafe-rows-inc"
                          onClick={() =>
                            setArrayRows((r) => Math.min(currentOrder.array!.maxRows, r + 1))
                          }
                          aria-label={isBm ? 'Tambah baris' : 'Increase rows'}
                          className="min-h-[44px] min-w-[44px] rounded-xl border border-[#E6D5C3] bg-white text-lg font-black text-[#231815] hover:border-[#1F6E58]"
                        >
                          +
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-xs font-extrabold text-[#4E3B35]">
                          {isBm ? 'Lajur' : 'Cols'}
                        </span>
                        <button
                          type="button"
                          data-testid="kafe-cols-dec"
                          onClick={() => setArrayCols((c) => Math.max(1, c - 1))}
                          aria-label={isBm ? 'Kurangkan lajur' : 'Decrease columns'}
                          className="min-h-[44px] min-w-[44px] rounded-xl border border-[#E6D5C3] bg-white text-lg font-black text-[#231815] hover:border-[#C93B6B]"
                        >
                          −
                        </button>
                        <span className="min-w-[24px] text-center font-display text-lg font-black tabular-nums">
                          {arrayCols}
                        </span>
                        <button
                          type="button"
                          data-testid="kafe-cols-inc"
                          onClick={() =>
                            setArrayCols((c) => Math.min(currentOrder.array!.maxCols, c + 1))
                          }
                          aria-label={isBm ? 'Tambah lajur' : 'Increase columns'}
                          className="min-h-[44px] min-w-[44px] rounded-xl border border-[#E6D5C3] bg-white text-lg font-black text-[#231815] hover:border-[#1F6E58]"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {/* Visual Baking Tray */}
                    <div className="overflow-x-auto rounded-xl border-2 border-[#D4C2AE] bg-[#F5EBE0] p-3">
                      <div
                        className="mx-auto grid w-fit gap-1.5"
                        style={{
                          gridTemplateColumns: `repeat(${arrayCols}, minmax(20px, 28px))`,
                        }}
                      >
                        {Array.from({ length: arrayRows * arrayCols }).map((_, idx) => (
                          <div
                            key={idx}
                            aria-hidden="true"
                            className="flex aspect-square items-center justify-center rounded-full border border-[#4E3B35]/20 shadow-sm"
                            style={{ backgroundColor: currentOrder.array!.treatColor }}
                          >
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{ backgroundColor: currentOrder.array!.treatAccent }}
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="text-center font-display text-base font-black text-[#231815] tabular-nums">
                      {arrayRows} × {arrayCols} ={' '}
                      <span className="text-[#1F6E58]">{arrayRows * arrayCols}</span>
                    </div>
                  </div>
                )}

                {/* ---------- STATION 4: MONEY (JURUWANG RM) ---------- */}
                {currentOrder.station === 'money' && currentOrder.money && (
                  <div className="space-y-3">
                    {/* Receipt */}
                    <div className="rounded-xl border border-dashed border-[#BFA894] bg-white px-3.5 py-2.5 text-xs tabular-nums">
                      <div className="flex items-center justify-between font-semibold text-[#4E3B35]">
                        <span>{isBm ? 'Harga Pesanan' : 'Order Price'}</span>
                        <span className="font-black text-[#231815]">
                          {formatRm(currentOrder.money.itemPriceSen)}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center justify-between font-semibold text-[#4E3B35]">
                        <span>{isBm ? 'Pelanggan Bayar' : 'Customer Paid'}</span>
                        <span className="font-black text-[#1F6E58]">
                          {formatRm(currentOrder.money.paidSen)}
                        </span>
                      </div>
                    </div>

                    {/* Change Tray */}
                    <div className="flex min-h-[52px] flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E6D5C3] bg-[#F5EBE0] px-3 py-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {changeChips.length === 0 ? (
                          <span className="text-xs font-semibold text-[#4E3B35]">
                            {isBm ? 'Ketuk wang untuk beri baki' : 'Tap notes/coins to give change'}
                          </span>
                        ) : (
                          changeChips.map((chip, idx) => (
                            <button
                              key={`${chip}-${idx}`}
                              type="button"
                              onClick={() => handleRemoveMoneyChip(idx)}
                              aria-label={isBm ? `Buang ${getMoneyChipLabel(chip)}` : `Remove ${getMoneyChipLabel(chip)}`}
                              className={`min-h-[36px] min-w-[36px] rounded-md border px-2 text-[11px] font-black ${getMoneyChipStyle(chip)}`}
                            >
                              {getMoneyChipLabel(chip)} ×
                            </button>
                          ))
                        )}
                      </div>
                      <div className="flex items-center gap-2 tabular-nums">
                        <span className="font-display text-sm font-black text-[#231815]">
                          {formatRm(givenChangeSen)}
                        </span>
                        {changeChips.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setChangeChips([])}
                            className="inline-flex min-h-[36px] items-center rounded-lg border border-[#E6D5C3] bg-white px-2 text-[11px] font-bold text-[#9D174D]"
                          >
                            {isBm ? 'Padam' : 'Clear'}
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Malaysian Notes & Coins */}
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                      {currentOrder.money.denominationsSen.map((sen) => (
                        <button
                          key={sen}
                          type="button"
                          data-testid={`kafe-money-${sen}`}
                          onClick={() => handleAddMoneyChip(sen)}
                          className={`min-h-[44px] rounded-xl border px-2 py-2 text-xs font-black shadow-sm transition-transform active:scale-95 tabular-nums ${getMoneyChipStyle(sen)}`}
                        >
                          {getMoneyChipLabel(sen)}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Hint Drawer */}
                {hintOpen && (
                  <div className="rounded-xl border border-[#D97706]/50 bg-[#FEF3C7] px-3.5 py-2.5 text-xs font-semibold text-[#78350F]">
                    {pickText(currentOrder.hint, lang)}
                  </div>
                )}

                {/* Warm Zero-Shame Feedback Banner */}
                {feedback && (
                  <div
                    data-testid="kafe-feedback"
                    role="status"
                    className={`space-y-1 rounded-xl border px-3.5 py-2.5 text-xs font-bold ${
                      feedback.correct
                        ? 'border-[#1F6E58] bg-[#E6F4EF] text-[#1F6E58]'
                        : 'border-[#D97706] bg-[#FEF3C7] text-[#78350F]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span>{pickText(feedback.feedback, lang)}</span>
                      {feedback.correct && (
                        <span className="rounded-md bg-[#1F6E58] px-2 py-0.5 text-[11px] font-black text-white tabular-nums">
                          +RM {feedback.earnedRm}
                          {feedback.tipRm > 0 ? ` (+RM ${feedback.tipRm} tip)` : ''}
                        </span>
                      )}
                    </div>
                    {feedback.hint && (
                      <p className="text-[11px] font-semibold">
                        {pickText(feedback.hint, lang)}
                      </p>
                    )}
                  </div>
                )}

                {/* Primary Submit / Hint Action Bar */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    data-testid="kafe-submit-btn"
                    onClick={handleSubmitOrder}
                    className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#1F6E58] px-5 py-3 text-sm font-black text-white shadow-sm transition-transform hover:bg-[#175544] active:scale-95"
                  >
                    <Check aria-hidden="true" className="h-4 w-4" />
                    <span>
                      {feedback?.correct
                        ? isBm
                          ? 'Pesanan Seterusnya'
                          : 'Next Order'
                        : currentOrder.station === 'fraction'
                          ? isBm
                            ? 'Hantar Kek'
                            : 'Serve Cake'
                          : currentOrder.station === 'measurement'
                            ? isBm
                              ? 'Tuang & Hidang'
                              : 'Pour & Serve'
                            : currentOrder.station === 'array'
                              ? isBm
                                ? 'Bungkus Kotak'
                                : 'Pack Box'
                              : isBm
                                ? 'Beri Baki'
                                : 'Give Change'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setHintOpen((o) => !o)}
                    aria-expanded={hintOpen}
                    className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border border-[#E6D5C3] bg-white px-3.5 py-2 text-xs font-extrabold text-[#4E3B35] hover:border-[#D97706]"
                  >
                    <Eye aria-hidden="true" className="h-4 w-4" />
                    <span>{isBm ? 'Petunjuk' : 'Hint'}</span>
                  </button>
                </div>
              </div>
            )}

            {/* ================= TAB 2: CAT LOUNGE ================= */}
            {panelTab === 'cats' && (
              <div className="space-y-4">
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {CAT_SPECS.map((cat) => {
                    const unlocked = isCatUnlocked(cat.id, storage, mathTotalStars, unlockAllMode);
                    const active = storage.preferences.activeCatId === cat.id;
                    const happy = storage.catHappiness[cat.id] ?? 60;
                    return (
                      <div
                        key={cat.id}
                        className={`flex flex-col justify-between gap-2.5 rounded-xl border p-3 ${
                          active
                            ? 'border-[#C93B6B] bg-[#FCE7F3]/50'
                            : 'border-[#E6D5C3] bg-white'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <span
                            className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[#231815]/15"
                            style={{ backgroundColor: cat.coatColor }}
                          >
                            <span
                              className="h-3.5 w-3.5 rounded-full"
                              style={{ backgroundColor: cat.patternColor }}
                            />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1">
                              <h3 className="truncate text-sm font-black text-[#231815]">
                                {pickText(cat.name, lang)}
                              </h3>
                              {active && (
                                <span className="rounded bg-[#C93B6B] px-1.5 py-0.5 text-[10px] font-black text-white">
                                  {isBm ? 'AKTIF' : 'ACTIVE'}
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] font-semibold text-[#4E3B35]">
                              {pickText(cat.breed, lang)}
                            </p>
                            {/* Happiness bar */}
                            <div className="mt-1.5 flex items-center gap-1.5 text-[11px] font-bold text-[#9D174D] tabular-nums">
                              <Heart aria-hidden="true" className="h-3 w-3 fill-current" />
                              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#EFE0D0]">
                                <div
                                  className="h-full rounded-full bg-[#C93B6B]"
                                  style={{ width: `${Math.min(100, happy)}%` }}
                                />
                              </div>
                              <span>{happy}%</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleBuyOrSelectCat(cat.id)}
                            className={`inline-flex min-h-[40px] flex-1 items-center justify-center gap-1 rounded-lg px-2.5 text-xs font-black transition-colors ${
                              active
                                ? 'bg-[#1F6E58] text-white'
                                : unlocked
                                  ? 'border border-[#1F6E58] bg-[#E6F4EF] text-[#1F6E58] hover:bg-[#1F6E58] hover:text-white'
                                  : 'bg-[#FEF3C7] text-[#78350F] hover:bg-[#FDE68A]'
                            }`}
                          >
                            {!unlocked && <Lock aria-hidden="true" className="h-3 w-3" />}
                            <span>
                              {active
                                ? isBm
                                  ? 'Sedang Bermain'
                                  : 'Active'
                                : unlocked
                                  ? isBm
                                    ? 'Pilih'
                                    : 'Select'
                                  : `RM ${cat.priceRm} / ${cat.requiredMathStars}★`}
                            </span>
                          </button>
                          {unlocked && (
                            <button
                              type="button"
                              onClick={() => {
                                if (!active) {
                                  const next = updateCafePreferences(storageRef.current, {
                                    activeCatId: cat.id,
                                  });
                                  persistStorage(next);
                                }
                                handlePetActiveCat();
                              }}
                              aria-label={isBm ? `Belai ${cat.name.bm}` : `Pet ${cat.name.en}`}
                              className="inline-flex min-h-[40px] min-w-[44px] items-center justify-center rounded-lg bg-[#C93B6B] text-white hover:bg-[#AD2D59]"
                            >
                              <Heart aria-hidden="true" className="h-4 w-4 fill-current" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Accessories */}
                <div className="space-y-2 border-t border-[#E6D5C3] pt-3">
                  <div className="flex items-center gap-1.5 text-xs font-black text-[#231815]">
                    <Sparkles aria-hidden="true" className="h-4 w-4 text-[#D97706]" />
                    <span>{isBm ? 'Aksesori Comel' : 'Cute Accessories'}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {CAT_ACCESSORIES.map((acc) => {
                      const owned = storage.unlockedAccessories.includes(acc.id);
                      const equipped = storage.preferences.catAccessory === acc.id;
                      return (
                        <button
                          key={acc.id}
                          type="button"
                          onClick={() => handleBuyOrEquipAccessory(acc.id)}
                          aria-pressed={equipped}
                          className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-extrabold transition-colors ${
                            equipped
                              ? 'border-[#C93B6B] bg-[#C93B6B] text-white'
                              : owned
                                ? 'border-[#E6D5C3] bg-white text-[#231815] hover:border-[#1F6E58]'
                                : 'border-[#D97706]/50 bg-[#FEF3C7] text-[#78350F] hover:bg-[#FDE68A]'
                          }`}
                        >
                          {pickText(acc.name, lang)}
                          {!owned ? ` · RM ${acc.priceRm}` : ''}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* ================= TAB 3: DECOR & THEMES ================= */}
            {panelTab === 'decor' && (
              <div className="space-y-4">
                {/* 4 Café Themes */}
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-black text-[#231815]">
                    <Palette aria-hidden="true" className="h-4 w-4 text-[#C93B6B]" />
                    <span>{isBm ? 'Tema Kafe 3D' : '3D Café Themes'}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {CAFE_THEMES.map((theme) => {
                      const owned = storage.unlockedThemes.includes(theme.id);
                      const equipped = storage.preferences.themeId === theme.id;
                      return (
                        <button
                          key={theme.id}
                          type="button"
                          onClick={() => handleBuyOrEquipTheme(theme.id)}
                          aria-pressed={equipped}
                          className={`flex min-h-[56px] items-center gap-2.5 rounded-xl border p-2.5 text-left transition-colors ${
                            equipped
                              ? 'border-[#1F6E58] bg-[#E6F4EF]'
                              : 'border-[#E6D5C3] bg-white hover:border-[#C93B6B]'
                          }`}
                        >
                          <span
                            className="h-8 w-8 shrink-0 rounded-lg border border-[#231815]/15"
                            style={{ backgroundColor: theme.awningPrimary }}
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-xs font-black text-[#231815]">
                              {pickText(theme.name, lang)}
                            </span>
                            <span className="block text-[11px] font-bold text-[#4E3B35]">
                              {equipped
                                ? isBm
                                  ? 'Aktif'
                                  : 'Active'
                                : owned
                                  ? isBm
                                    ? 'Guna'
                                    : 'Apply'
                                  : `RM ${theme.priceRm}`}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 8 3D Decor Items */}
                <div className="space-y-2 border-t border-[#E6D5C3] pt-3">
                  <div className="flex items-center gap-1.5 text-xs font-black text-[#231815]">
                    <Store aria-hidden="true" className="h-4 w-4 text-[#1F6E58]" />
                    <span>{isBm ? 'Hiasan 3D (Beli & Pasang)' : '3D Decor (Buy & Place)'}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {DECOR_ITEMS.map((item) => {
                      const owned = storage.unlockedDecor.includes(item.id);
                      const placed = storage.placedDecor.includes(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleBuyOrToggleDecor(item.id)}
                          aria-pressed={placed}
                          className={`flex min-h-[60px] flex-col justify-between rounded-xl border p-2.5 text-left transition-colors ${
                            placed
                              ? 'border-[#1F6E58] bg-[#E6F4EF]'
                              : owned
                                ? 'border-[#E6D5C3] bg-white hover:border-[#1F6E58]'
                                : 'border-[#D97706]/50 bg-[#FEF3C7]/70 hover:bg-[#FDE68A]'
                          }`}
                        >
                          <span className="text-xs font-black text-[#231815]">
                            {pickText(item.name, lang)}
                          </span>
                          <span className="mt-1 text-[11px] font-bold text-[#4E3B35] tabular-nums">
                            {placed
                              ? isBm
                                ? 'Dipasang · Ketuk simpan'
                                : 'Placed · Tap hide'
                              : owned
                                ? isBm
                                  ? 'Disimpan · Ketuk pasang'
                                  : 'Stored · Tap place'
                                : `RM ${item.priceRm}`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Rush Hour End-of-Shift Summary Modal */}
      {rushSummary && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={isBm ? 'Keputusan Syif 90 Saat' : '90-Second Shift Summary'}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#231815]/60 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md space-y-4 rounded-2xl border-2 border-[#C93B6B] bg-[#FFF9F2] p-5 text-[#231815] shadow-2xl sm:p-6">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 rounded-md bg-[#C93B6B] px-2.5 py-0.5 text-[11px] font-black text-white uppercase">
                  <Trophy aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>{isBm ? 'Syif 90 Saat Tamat!' : '90s Shift Complete!'}</span>
                </div>
                <h3 className="font-display text-2xl font-black text-[#231815]">
                  {isBm ? 'Hebat, Chef Kafe!' : 'Great Work, Café Chef!'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setRushSummary(null)}
                aria-label={isBm ? 'Tutup' : 'Close'}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#E6D5C3] bg-white text-[#231815]"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center justify-center gap-2 py-1">
              {[1, 2, 3].map((n) => (
                <Star
                  key={n}
                  aria-hidden="true"
                  className={`h-8 w-8 ${
                    n <= rushSummary.stars
                      ? 'fill-[#D97706] text-[#D97706]'
                      : 'text-[#E6D5C3]'
                  }`}
                />
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-center tabular-nums">
              <div className="rounded-xl border border-[#E6D5C3] bg-white p-3">
                <div className="text-[11px] font-bold text-[#4E3B35]">
                  {isBm ? 'Pesanan' : 'Orders'}
                </div>
                <div className="font-display text-xl font-black text-[#231815]">
                  {rushSummary.ordersServed}
                </div>
              </div>
              <div className="rounded-xl border border-[#E6D5C3] bg-white p-3">
                <div className="text-[11px] font-bold text-[#4E3B35]">
                  {isBm ? 'Ketepatan' : 'Accuracy'}
                </div>
                <div className="font-display text-xl font-black text-[#1F6E58]">
                  {rushSummary.accuracy}%
                </div>
              </div>
              <div className="rounded-xl border border-[#E6D5C3] bg-white p-3">
                <div className="text-[11px] font-bold text-[#4E3B35]">
                  {isBm ? 'RM Diperoleh' : 'RM Earned'}
                </div>
                <div className="font-display text-xl font-black text-[#92400E]">
                  +RM {rushSummary.rmEarned}
                </div>
              </div>
              <div className="rounded-xl border border-[#E6D5C3] bg-white p-3">
                <div className="text-[11px] font-bold text-[#4E3B35]">XP</div>
                <div className="font-display text-xl font-black text-[#C93B6B]">
                  +{rushSummary.xpEarned}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={startRushShift}
                className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#1F6E58] px-4 py-2.5 text-sm font-black text-white hover:bg-[#175544]"
              >
                <RotateCcw aria-hidden="true" className="h-4 w-4" />
                <span>{isBm ? 'Main Lagi' : 'Play Again'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleModeChange('cozy')}
                className="inline-flex min-h-[46px] flex-1 items-center justify-center rounded-xl border border-[#E6D5C3] bg-white px-4 py-2.5 text-sm font-black text-[#231815] hover:border-[#C93B6B]"
              >
                {isBm ? 'Mod Santai' : 'Cozy Mode'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
