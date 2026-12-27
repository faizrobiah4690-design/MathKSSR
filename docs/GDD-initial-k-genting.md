# GDD — INITIAL K: Genting Drift 3D

**Engine:** `three@0.186.0` (`MIT`) + `@types/three` (lazy-loaded `three-vendor` chunk via Vite `manualChunks`, keeping the core MathKSSR and `phaser-vendor` bundles lean).  
**Integration:** Sub-game inside `d:\CHROME\Project\MathKSSR` (`src/games/initialKGenting/`), sharing `ArcadeDifficulty`, `BilingualText` (`bm`/`en`), and `Lang` from `src/types/math.ts`.

## 1. Core Fantasy & Loop
Downhill Malaysian touge drift racer set along Genting Highlands and Karak Highway. Players chain high-angle drifts, read upcoming rally pace notes, and pass through **3-lane Math Gates** (left / center / right) aligned to KSSR difficulty to earn nitro bursts, bonus score, and time savings.

- **Lobby:** Select car, paint livery, custom plate, weather scene, mode, track length, difficulty, control scheme, and graphics quality.
- **Countdown → Racing → Finished / Busted:** Fixed-step spline physics drives visuals, audio, HUD snapshots, and leaderboard submission.

## 2. Content Matrix

### Unlockable Malaysian Reward Cars (`CarId`)
| ID | Body Style | Role | Unlock Curve (MathKSSR + Plays) |
| --- | --- | --- | --- |
| `kira-v-gt` | `hatchback` | Balanced starter hot hatch | Always unlocked (`requiredMathStars: 0`, `requiredRuns: 0`) |
| `satria-neo` | `wide-hatch` | Agile drift-specialist touge hatch | Earned via MathKSSR stars + completed runs |
| `saga-knight` | `retro-sedan` | High-speed retro highway sedan | Higher MathKSSR stars + runs milestone |
| `kira-x-hyper` | `hyper-gt` | Top-tier hyper GT reward car | High MathKSSR stars + runs + 3-star run (`requiresThreeStarRun`) |

*Students can unlock cars organically through MathKSSR stars, completed Initial K runs, and a 3-star run, or via an explicit classroom/demo **Unlock-All** toggle.*

### Paint Liveries (`PaintId`) & Custom Plate
- `myvi-blue`, `emerald-gold`, `touge-crimson`, `midnight-purple`, `solar-amber` (each defines `primary`, `accent`, `roof`, `caliper`, `underglow`).
- Custom Malaysian-style plate text persisted in preferences and shown on both car mesh and leaderboard entries.

### Weather Scenes (`SceneWeather`)
- `day` — crisp highland daylight with distant mist and bright signage.
- `sunset` — golden-hour rim light, warm sky gradient, long shadows.
- `night` — deep touge night with headlights, taillights, pagoda glow, underglow, and wet reflections.
- `rain` — low-visibility overcast fog, rain streaks, wet asphalt specular sheen, and spray cues.

### Game Modes (`GameMode`)
- `ranked` — timed downhill race with guardrail penalties, math gates, stars (1–3), and leaderboard entry.
- `free` — relaxed cruise/drift practice with no bust state.
- `pursuit` — police interceptor chase; maintain lead or get `busted` if `policeCloseTimer` expires.
- `turbo-sifir` — rapid-fire multiplication/math gate focus where consecutive right answers chain `autoBoostTimer` bursts.

### Track Lengths (`TrackLengthId`)
- `sprint` — **3.2 km** (`3200 m`) quick downhill run.
- `full` — **8.0 km** (`8000 m`) complete Genting-to-Karak descent with pagodas, cable pylons, warning boards, and hairpins.

## 3. Controls, Triple-Input Parity & 5-Camera Studio Rig
- **Keyboard:** `W`/`↑` throttle, `S`/`↓` brake/reverse, `A`/`D` or `←`/`→` steer, `Space` drift/handbrake, `Shift` nitro boost, `B` look-back, `C` cycle camera (`chase-close`, `chase-far`, `hood`, `bumper`, `orbit`), `P`/`Esc` pause. Modifier shortcuts (`ctrl`/`meta`/`alt`) are always guarded.
- **Handheld (Touch / On-Screen):** Smooth steering slider plus dedicated Gas, Brake, Drift, Boost, and Look-Back pads sized for mobile viewports (`>=48px` tap targets, `390×844` zero overflow).
- **Gamepad API:** Standard `navigator.getGamepads()` polling with `0.14` deadzone (Left stick / D-pad steer, RT/A gas, LT/B brake, X/LB drift, Y/RB boost, Start pause).
- **Studio Photo Mode:** Interactive 360° orbit camera with weather/livery preview and client-side PNG snapshot export.
- **Hybrid 3D Assets & Lite Mode:** Blender 5.3 hero `.glb` (`public/assets/initial-k/kira-v-gt.glb`, `0.126 MB`, `7,132 tris`, semantic nodes `body`, `wheel_FL..RR`, `brakeLight`, `headLight`, `glass`, `spoiler`, `licensePlate`) loaded progressively in `Balanced`/`High` tiers with dynamic car-tracking `PCFShadowMap` shadows and `onBeforeCompile` wet-puddle road shader (`customProgramCacheKey`). Student phones and explicit **Lite Start** run instant `0 MB` procedural cars (`carMesh.ts`), `dpr <= 1`, zero bloom, and zero shadows.

## 4. RAM / GPU Zero-Leak Disposal Contract
1. **Timing:** Use `THREE.Timer` (not deprecated `THREE.Clock`); reset delta on pause/visibility resume and clamp `dt`.
2. **Render Loop:** Stop with `renderer.setAnimationLoop(null)` before teardown; track and cancel any RAF/timeout handles.
3. **GPU Resources:** Dispose every created `BufferGeometry`, `Material` (and arrays of materials), `Texture`/`CanvasTexture`, `RenderTarget`, and `PMREMGenerator` / environment map on unmount or scene rebuild.
4. **Audio & Listeners:** Stop oscillators/sources, close or suspend owned `AudioContext` nodes, remove all `window`/`document` event listeners (`resize`, `keydown`, `keyup`, `blur`, `visibilitychange`, `webglcontextlost`, `webglcontextrestored`).
5. **Context Loss:** Catch `webglcontextlost` with `preventDefault()`, surface a graceful fallback message via `onWebglError` / `webglError`, and never crash the MathKSSR host shell.
6. **Renderer Teardown:** Call `renderer.dispose()` and detach the canvas cleanly.

## 5. Playwright Playtest Gates
- **Desktop (`1280x720`):** Lobby renders cleanly, WebGL canvas initializes without errors, countdown → racing transitions work, steering/drift/boost update `HudSnapshot` and physics progress, finish/pause states render.
- **Mobile (`390x844`):** Handheld controls fit with zero horizontal overflow and no overlapping HUD badges.
- **WebGL Software Rendering:** Verify under Chromium **SwiftShader** WebGL (`--use-gl=angle --use-angle=swiftshader`) with no unhandled page errors, console errors, or WebGL compile failures.
- **Accessibility:** Run `@axe-core/playwright` (`axe-core`) on lobby and HUD overlays with zero critical/serious violations.
- **Debug Handle:** Expose typed `window.__INITIAL_K__` (`InitialKDebugHandle`) for deterministic automated checks and disposal verification.
