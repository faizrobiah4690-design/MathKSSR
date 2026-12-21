import { useEffect, useRef, useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { getArcadeGameById } from '../../../data/arcadeCatalog';
import { getSkillForArcadeId } from '../../../data/skillGraph';
import { createKiraCerdasPhaserGame, type KiraCerdasGameHandle } from '../../../games/kiraCerdasPhaser/createGame';
import type { ArcadeGameComponentProps } from './ArcadeRegistry';

export function KiraCerdasPhaserGame({
  difficulty,
  soundEnabled,
  lang,
  onScoreChange,
}: ArcadeGameComponentProps) {
  const { setQuestSoundEnabled, recordArcadeResult, recordSkillAttempt } = useApp();
  const mountRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<KiraCerdasGameHandle | null>(null);
  const [liveStatus, setLiveStatus] = useState<string>('');

  // Keep latest callbacks in refs so Phaser instance never unnecessarily remounts (saves RAM)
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

    const meta = getArcadeGameById('kira-cerdas-phaser');
    const xpBase = meta?.xpBase ?? 85;
    const mappedSkill = getSkillForArcadeId('kira-cerdas-phaser');

    const handle = createKiraCerdasPhaserGame(host, {
      lang,
      initialDifficulty: difficulty,
      initialMuted: !soundEnabled,
      onScoreChange: (score, roundLabel) => {
        callbacksRef.current.onScoreChange(score, roundLabel);
      },
      onMutedChange: (muted) => {
        callbacksRef.current.setQuestSoundEnabled(!muted);
      },
      onSessionRecorded: (result) => {
        callbacksRef.current.recordArcadeResult({
          gameId: 'kira-cerdas-phaser',
          score: result.score,
          stars: result.stars,
          xpReward: xpBase,
        });
        if (mappedSkill) {
          callbacksRef.current.recordSkillAttempt({
            skillId: mappedSkill.id,
            questionId: `arcade:kira-cerdas-phaser:${result.mode}:${Date.now()}`,
            correct: result.stars >= 2,
            hintLevel: result.missedSummaries.length > 0 ? 1 : 0,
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

  // Live-sync shell mute button -> Phaser controller without restarting canvas
  useEffect(() => {
    const ctrl = handleRef.current?.controller;
    if (!ctrl) return;
    ctrl.setMuted(!soundEnabled);
  }, [soundEnabled]);

  return (
    <div className="flex flex-col items-center gap-3">
      {/* Portrait mobile-first Phaser 3 stage (390x680 logical, zero clip on 390x844 & desktop) */}
      <div
        ref={mountRef}
        data-testid="kira-cerdas-phaser-stage"
        aria-label={
          lang === 'bm'
            ? 'Kanvas permainan 2D Kira Cerdas Phaser 3'
            : 'Kira Cerdas Phaser 3 2D game canvas'
        }
        className="overflow-hidden rounded-2xl border-2 border-[var(--border-subtle)] bg-[#FAF8F3] shadow-[var(--shadow-md)]"
        style={{
          width: 'min(100%, 390px, calc((100dvh - 140px) * 390 / 680))',
          aspectRatio: '390 / 680',
        }}
      />

      {/* Compact desktop/Chromebook keyboard shortcut hint */}
      <div className="hidden flex-wrap items-center justify-center gap-2 text-xs font-semibold text-[var(--text-secondary)] sm:flex">
        <span className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-1">
          {lang === 'bm' ? '1–4: Pilih jawapan' : '1–4: Pick choice'}
        </span>
        <span className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-1">
          {lang === 'bm' ? 'Numpad 0–9 + Enter: Taip jawapan' : 'Numpad 0–9 + Enter: Type answer'}
        </span>
        <span className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-1">
          {lang === 'bm' ? 'H: Petunjuk • M: Bisu' : 'H: Hint • M: Mute'}
        </span>
      </div>

      {/* Screen-reader live announcements */}
      <div className="sr-only" role="status" aria-live="polite">
        {liveStatus}
      </div>
    </div>
  );
}
