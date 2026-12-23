import React, { useEffect, useRef } from 'react';
import {
  createArcadeStageEngine,
  type ArcadeStageFxHandle,
  type ArcadeStageTheme,
} from '../../../games/shared/arcadeCanvasEngine';

export interface LivingStageCanvasProps {
  theme: ArcadeStageTheme;
  fever?: boolean;
  danger?: boolean;
  intensity?: number;
  className?: string;
  fxRef?: React.MutableRefObject<ArcadeStageFxHandle | null>;
  interactiveRole?: boolean;
  ariaLabel?: string;
}

function readIsDarkTheme(): boolean {
  if (typeof document === 'undefined') return false;
  return document.documentElement.getAttribute('data-theme') === 'dark';
}

export const LivingStageCanvas: React.FC<LivingStageCanvasProps> = ({
  theme,
  fever = false,
  danger = false,
  intensity = 1,
  className = '',
  fxRef,
  interactiveRole = false,
  ariaLabel,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<ArcadeStageFxHandle | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handle = createArcadeStageEngine(canvas, {
      theme,
      dark: readIsDarkTheme(),
      fever,
      danger,
      intensity,
    });
    engineRef.current = handle;
    if (fxRef) {
      fxRef.current = handle;
    }

    let observer: MutationObserver | null = null;
    if (typeof MutationObserver !== 'undefined' && typeof document !== 'undefined') {
      observer = new MutationObserver(() => {
        handle.setDark(readIsDarkTheme());
      });
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme'],
      });
    }

    return () => {
      if (observer) {
        observer.disconnect();
        observer = null;
      }
      handle.destroy();
      engineRef.current = null;
      if (fxRef) {
        fxRef.current = null;
      }
    };
    // Intentionally mount engine once per canvas lifecycle and update props via setters below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fxRef]);

  useEffect(() => {
    engineRef.current?.setTheme(theme);
  }, [theme]);

  useEffect(() => {
    engineRef.current?.setFever(fever);
  }, [fever]);

  useEffect(() => {
    engineRef.current?.setDanger(danger);
  }, [danger]);

  useEffect(() => {
    engineRef.current?.setIntensity(intensity);
  }, [intensity]);

  const baseClass = `pointer-events-none absolute inset-0 h-full w-full ${className}`.trim();

  if (interactiveRole) {
    return (
      <canvas
        ref={canvasRef}
        role="region"
        aria-label={ariaLabel}
        className={baseClass}
      />
    );
  }

  return <canvas ref={canvasRef} aria-hidden="true" className={baseClass} />;
};
