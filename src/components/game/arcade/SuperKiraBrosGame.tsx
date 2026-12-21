import { ArrowLeft, ArrowRight, ArrowUp, Lightbulb } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { getArcadeGameById } from '../../../data/arcadeCatalog';
import { getSkillForArcadeId } from '../../../data/skillGraph';
import {
  createSuperKiraBrosGame,
  type SuperKiraBrosHandle,
} from '../../../games/superKiraBros/createGame';
import type { ArcadeGameComponentProps } from './ArcadeRegistry';

export function SuperKiraBrosGame({
  difficulty,
  soundEnabled,
  lang,
  onScoreChange,
}: ArcadeGameComponentProps) {
  const { setQuestSoundEnabled, recordArcadeResult, recordSkillAttempt } = useApp();
  const mountRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<SuperKiraBrosHandle | null>(null);
  const [liveStatus, setLiveStatus] = useState<string>('');

  const callbacksRef = useRef({
    onScoreChange,
    setQuestSoundEnabled,
    recordArcadeResult,
    recordSkillAttempt,
  });
  callbacksRef.current = {
    onScoreChange,
    setQuestSoundEnabled,
    recordArcadeResult,
    recordSkillAttempt,
  };

  useEffect(() => {
    const host = mountRef.current;
    if (!host) return;

    const meta = getArcadeGameById('super-kira-bros');
    const xpBase = meta?.xpBase ?? 90;
    const mappedSkill = getSkillForArcadeId('super-kira-bros');

    const handle = createSuperKiraBrosGame(host, {
      lang,
      initialDifficulty: difficulty,
      initialMuted: !soundEnabled,
      onScoreChange: (score, roundLabel) => {
        callbacksRef.current.onScoreChange(score, roundLabel);
      },
      onMutedChange: (muted) => {
        callbacksRef.current.setQuestSoundEnabled(!muted);
      },
      onStageRecorded: (result) => {
        callbacksRef.current.recordArcadeResult({
          gameId: 'super-kira-bros',
          score: result.score,
          stars: result.stars,
          xpReward: xpBase,
        });
        if (mappedSkill) {
          callbacksRef.current.recordSkillAttempt({
            skillId: mappedSkill.id,
            questionId: `arcade:super-kira-bros:${result.worldId}:${Date.now()}`,
            correct: result.stars >= 2,
            hintLevel: result.firstTryGates < result.totalGates ? 1 : 0,
          });
        }
      },
      onStatusAnnouncement: (text) => {
        setLiveStatus(text);
      },
    });

    handleRef.current = handle;

    return () => {
      handle.destroy();
      handleRef.current = null;
    };
    // Intentionally recreate only on difficulty/lang mount change; soundEnabled syncs live below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [difficulty, lang]);

  useEffect(() => {
    const ctrl = handleRef.current?.controller;
    if (!ctrl) return;
    ctrl.setMuted(!soundEnabled);
  }, [soundEnabled]);

  const setControl = useCallback((control: 'left' | 'right' | 'jump', pressed: boolean) => {
    handleRef.current?.controller.setVirtualControl(control, pressed);
  }, []);

  const triggerVisualHelp = useCallback(() => {
    handleRef.current?.controller.requestVisualHelp();
  }, []);

  const isBm = lang === 'bm';

  return (
    <div className="flex flex-col items-center gap-3">
      {/* 4:3 Retro Side-Scrolling Platformer Stage (480x360 logical, crisp on mobile 390px & desktop) */}
      <div
        ref={mountRef}
        data-testid="super-kira-bros-stage"
        aria-label={
          isBm
            ? 'Kanvas permainan platformer Super Kira Bros'
            : 'Super Kira Bros platformer game canvas'
        }
        className="w-full overflow-hidden rounded-2xl border-2 border-[var(--border-subtle)] bg-[#5C94FC] shadow-[var(--shadow-md)]"
        style={{
          maxWidth: 'min(100%, 640px, calc((100dvh - 220px) * 480 / 360))',
          aspectRatio: '4 / 3',
        }}
      />

      {/* Tactile Mobile & Touchscreen Handheld Controls (>= 48px targets, multi-touch safe, zero 390px overflow) */}
      <div
        className="flex w-full max-w-[640px] select-none items-center justify-between gap-1.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2 py-2 touch-none sm:gap-3 sm:px-3 sm:py-2.5"
        aria-label={isBm ? 'Kawalan sentuh platformer' : 'Platformer touch controls'}
      >
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          <button
            type="button"
            data-testid="mario-btn-left"
            aria-label={isBm ? 'Gerak kiri' : 'Move left'}
            onPointerDown={(e) => {
              e.preventDefault();
              setControl('left', true);
            }}
            onPointerUp={() => setControl('left', false)}
            onPointerLeave={() => setControl('left', false)}
            onPointerCancel={() => setControl('left', false)}
            className="flex h-14 w-12 items-center justify-center rounded-xl border-2 border-slate-700 bg-slate-800 text-white shadow active:translate-y-0.5 active:bg-slate-700 sm:w-16"
          >
            <ArrowLeft className="h-6 w-6" aria-hidden="true" />
          </button>
          <button
            type="button"
            data-testid="mario-btn-right"
            aria-label={isBm ? 'Gerak kanan' : 'Move right'}
            onPointerDown={(e) => {
              e.preventDefault();
              setControl('right', true);
            }}
            onPointerUp={() => setControl('right', false)}
            onPointerLeave={() => setControl('right', false)}
            onPointerCancel={() => setControl('right', false)}
            className="flex h-14 w-12 items-center justify-center rounded-xl border-2 border-slate-700 bg-slate-800 text-white shadow active:translate-y-0.5 active:bg-slate-700 sm:w-16"
          >
            <ArrowRight className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>

        {/* 1-tap Visual Math Helper button + compact desktop key hint */}
        <div className="flex min-w-0 flex-1 items-center justify-center gap-2 sm:flex-none">
          <button
            type="button"
            data-testid="mario-btn-help"
            aria-label={isBm ? 'Tunjuk gambar bantuan cara kira' : 'Show visual math helper'}
            onPointerDown={(e) => {
              e.preventDefault();
              triggerVisualHelp();
            }}
            onClick={triggerVisualHelp}
            className="flex h-14 min-w-[52px] flex-1 items-center justify-center gap-1 rounded-xl border-2 border-amber-700 bg-amber-400 px-2 text-[11px] font-extrabold text-slate-950 shadow active:translate-y-0.5 active:bg-amber-300 sm:flex-none sm:min-w-[78px] sm:px-3 sm:text-xs"
          >
            <Lightbulb className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{isBm ? 'BANTU' : 'HELP'}</span>
          </button>

          <div className="hidden flex-col items-center text-center text-[11px] font-semibold text-[var(--text-secondary)] md:flex">
            <span>{isBm ? '← → / A D : Lari' : '← → / A D : Run'}</span>
            <span>{isBm ? 'SPACE/↑ : Lompat • H : Bantu' : 'SPACE/↑ : Jump • H : Help'}</span>
          </div>
        </div>

        <button
          type="button"
          data-testid="mario-btn-jump"
          aria-label={isBm ? 'Lompat' : 'Jump'}
          onPointerDown={(e) => {
            e.preventDefault();
            setControl('jump', true);
          }}
          onPointerUp={() => setControl('jump', false)}
          onPointerLeave={() => setControl('jump', false)}
          onPointerCancel={() => setControl('jump', false)}
          className="flex h-14 min-w-[84px] shrink-0 items-center justify-center gap-1 rounded-xl border-2 border-rose-800 bg-rose-600 px-2.5 text-xs font-extrabold text-white shadow active:translate-y-0.5 active:bg-rose-500 sm:min-w-[108px] sm:gap-1.5 sm:px-4 sm:text-sm"
        >
          <ArrowUp className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{isBm ? 'LOMPAT' : 'JUMP'}</span>
        </button>
      </div>

      {/* Screen-reader live announcements */}
      <div className="sr-only" role="status" aria-live="polite">
        {liveStatus}
      </div>
    </div>
  );
}
