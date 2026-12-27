import type * as THREE from 'three';
import type { SceneWeather } from './types';

export interface RoadShaderController {
  setWeatherState: (weather: SceneWeather, enabled: boolean) => void;
  update: (dt: number) => void;
}

const WEATHER_WETNESS: Record<SceneWeather, number> = {
  day: 0.0,
  sunset: 0.06,
  night: 0.44,
  rain: 1.0,
};

export function enhanceRoadMaterialWithWetness(
  roadMat: THREE.MeshStandardMaterial
): RoadShaderController {
  const uniforms = {
    uWetness: { value: 0.0 },
    uTime: { value: 0.0 },
    uPuddleContrast: { value: 1.0 },
  };

  roadMat.customProgramCacheKey = () => 'initialk-road-wet-puddle-v1';
  roadMat.onBeforeCompile = (shader) => {
    shader.uniforms.uWetness = uniforms.uWetness;
    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uPuddleContrast = uniforms.uPuddleContrast;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vRoadWorldPos;`
      )
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
        vec4 ikWp = vec4( transformed, 1.0 );
        #ifdef USE_INSTANCING
          ikWp = instanceMatrix * ikWp;
        #endif
        ikWp = modelMatrix * ikWp;
        vRoadWorldPos = ikWp.xyz;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uWetness;
        uniform float uTime;
        uniform float uPuddleContrast;
        varying vec3 vRoadWorldPos;
        float ikHash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }
        float ikNoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(ikHash(i + vec2(0.0, 0.0)), ikHash(i + vec2(1.0, 0.0)), u.x),
            mix(ikHash(i + vec2(0.0, 1.0)), ikHash(i + vec2(1.0, 1.0)), u.x),
            u.y
          );
        }`
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        if (uWetness > 0.02) {
          float n1 = ikNoise(vRoadWorldPos.xz * 0.09);
          float n2 = ikNoise(vRoadWorldPos.xz * 0.24 + vec2(11.3, 4.7));
          float puddle = smoothstep(0.46, 0.78, (n1 * 0.7 + n2 * 0.3) * uPuddleContrast) * uWetness;
          float ripple = 0.0;
          if (uWetness > 0.6) {
            vec2 rCell = floor(vRoadWorldPos.xz * 1.4);
            vec2 rUv = fract(vRoadWorldPos.xz * 1.4) - 0.5;
            float phase = fract(uTime * 1.3 + ikHash(rCell) * 6.28);
            float ring = abs(length(rUv) - phase * 0.48);
            ripple = smoothstep(0.05, 0.0, ring) * (1.0 - phase) * puddle * 0.14;
          }
          roughnessFactor = mix(roughnessFactor, 0.09, puddle * 0.85);
          diffuseColor.rgb *= mix(1.0, 0.76, puddle * 0.72);
          diffuseColor.rgb += vec3(0.45, 0.62, 0.82) * ripple;
        }`
      );
  };

  return {
    setWeatherState(weather: SceneWeather, enabled: boolean): void {
      uniforms.uWetness.value = enabled ? WEATHER_WETNESS[weather] : 0.0;
      uniforms.uPuddleContrast.value = weather === 'rain' ? 1.15 : 0.92;
    },
    update(dt: number): void {
      if (uniforms.uWetness.value > 0.6) {
        uniforms.uTime.value += dt;
      }
    },
  };
}
