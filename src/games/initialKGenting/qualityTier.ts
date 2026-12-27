import type { GraphicsQuality } from './types';

export type QualityTier = 'lite' | 'balanced' | 'high';

export interface QualityProfile {
  tier: QualityTier;
  pixelRatioCap: number;
  shadowsEnabled: boolean;
  shadowMapSize: 0 | 1024 | 2048;
  bloomEnabled: boolean;
  useHeroGlb: boolean;
  roadShaderEnabled: boolean;
  antialias: boolean;
}

export function detectPhoneOrLowEndDevice(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = typeof navigator !== 'undefined'
    ? (navigator as Navigator & {
        connection?: { saveData?: boolean };
        deviceMemory?: number;
      })
    : null;
  if (nav?.connection?.saveData) return true;
  if (typeof nav?.hardwareConcurrency === 'number' && nav.hardwareConcurrency <= 4) {
    return true;
  }
  if (typeof nav?.deviceMemory === 'number' && nav.deviceMemory <= 4) {
    return true;
  }
  if (window.innerWidth < 640) return true;
  return false;
}

export function resolveQualityTier(
  requested: GraphicsQuality,
  _isSoftwareWebGL = false
): QualityTier {
  if (requested === 'lite' || requested === 'low') return 'lite';
  if (requested === 'medium') return 'balanced';
  if (requested === 'high') return 'high';
  return detectPhoneOrLowEndDevice() ? 'lite' : 'high';
}

export function getQualityProfile(
  tier: QualityTier,
  isSoftwareWebGL = false
): QualityProfile {
  if (tier === 'lite') {
    return {
      tier: 'lite',
      pixelRatioCap: 1.0,
      shadowsEnabled: false,
      shadowMapSize: 0,
      bloomEnabled: false,
      useHeroGlb: false,
      roadShaderEnabled: false,
      antialias: false,
    };
  }
  if (tier === 'balanced') {
    return {
      tier: 'balanced',
      pixelRatioCap: isSoftwareWebGL ? 1.0 : 1.5,
      shadowsEnabled: !isSoftwareWebGL,
      shadowMapSize: isSoftwareWebGL ? 0 : 1024,
      bloomEnabled: !isSoftwareWebGL,
      useHeroGlb: true,
      roadShaderEnabled: true,
      antialias: !isSoftwareWebGL,
    };
  }
  return {
    tier: 'high',
    pixelRatioCap: isSoftwareWebGL ? 1.0 : 2.0,
    shadowsEnabled: !isSoftwareWebGL,
    shadowMapSize: isSoftwareWebGL ? 0 : 2048,
    bloomEnabled: !isSoftwareWebGL,
    useHeroGlb: true,
    roadShaderEnabled: true,
    antialias: !isSoftwareWebGL,
  };
}

export function toLegacyQuality(tier: QualityTier): 'low' | 'medium' | 'high' {
  if (tier === 'lite') return 'low';
  if (tier === 'balanced') return 'medium';
  return 'high';
}
