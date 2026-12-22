# GDD — KAFE KUCING KIRA 3D (*Kira's 3D Cat Café & Patisserie*)

**Engine:** `three@0.186.0` (`MIT`) + `@types/three` (shared lazy `three-vendor` chunk via Vite `manualChunks`, **0 new npm packages**).  
**Integration:** Student reward sub-game inside `d:\CHROME\Project\MathKSSR` (`src/games/kafeKucingKira/`), sharing `ArcadeDifficulty`, `BilingualText` (`bm`/`en`), and `Lang` from `src/types/math.ts`.

## 1. Visual Direction & Palette
Warm artisanal Malaysian patisserie with high-legibility UI and tactile 3D bakery props. All interactive foreground/background text pairs must maintain **WCAG AA contrast `>= 4.5:1`**.

| Token | Hex | Role |
| --- | --- | --- |
| Vanilla Cream | `#FFF9F2` | Base café walls, cards, soft panel background |
| Matcha Sage | `#1F6E58` | Primary action buttons, positive feedback, herb accents |
| Berry Rose | `#C93B6B` | Pastry glaze, combo highlights, cat ribbon accents |
| Caramel Gold | `#D97706` | RM coin counter, tips, warm pendant highlights |
| Espresso Ink | `#231815` | Primary body text, crisp outlines, menu ink |

## 2. Core Loop & Game Modes (`CafeMode`)
Customers arrive at the counter with a bilingual order tied to one of four KSSR Math tactile stations. Correct orders earn RM, combo tips, and boost active cat happiness; players spend RM in Studio/Shop to adopt cats, unlock café themes, place 3D decor, and dress cats.

- **`cozy`** — Unhurried café service with unlimited patience, gentle hints, and free cat petting.
- **`rush`** — Timed peak-hour shift building combos and recording `bestRushScore` and `bestCombo`.
- **`studio`** — Decorating sandbox to switch themes, arrange placed 3D decor, style cat accessories, and preview camera presets/lighting.

### Ambiances (`CafeAmbiance`) & Cameras (`CafeCameraPreset`)
- **Ambiances:** `morning` (bright daylight through bakery windows), `teatime` (warm golden afternoon glow), `starlight` (twilight indigo sky with fairy lights and chandelier bloom).
- **Camera Presets:** `overview` (full patisserie diorama), `counter` (close-up pastry & register view), `cats` (cozy lounge & petting focus), `decor` (interior layout framing for studio placement).

## 3. Four KSSR Math Tactile Stations (`StationKind`)
| Station | Mechanic | KSSR Concept |
| --- | --- | --- |
| `fraction` | Select slices of a cake/tart divided into equal parts (`bahagian sama besar`, matching `penyebut`) to fill the requested fraction. | Pecahan wajar & setara (*fractions*) |
| `measurement` | Pour liquids or scoop ingredients (`ml` / `g`) using preset scoop sizes up to the target line in a boba cup or mixing bowl. | Isipadu cecair & jisim (*measurement*) |
| `array` | Arrange rows × columns of pastries on a baking tray to hit the target total. | Darab sebagai susunan baris & lajur (*arrays*) |
| `money` | Count out Ringgit/sen change denominations at the register from amount paid minus item price. | Wang & baki (*money & change*) |

**Menu Items (`MenuItemId`, 8 items):** `kek-pandan`, `tart-strawberi`, `teh-boba`, `macaron-matcha`, `karipap-emas`, `kek-lapis`, `muffin-beri`, `ais-krim-coklat`.

## 4. Content Matrix
- **4 Interactive 3D Cats (`CatId`):** `mochi` (starter, `alwaysUnlocked`), `boba`, `matcha`, `bintang` — unlockable via RM balance and MathKSSR stars (`requiredMathStars`), each with custom coat, pattern, belly, inner ear, and eye colors plus petting animation & happiness meter.
- **4 Café Themes (`CafeThemeId`):** `vanilla-berry` (starter, `alwaysUnlocked`), `matcha-garden`, `batik-moden`, `starlight-velvet` — swaps walls, floor, floor accents, counter, striped awnings, trim, and UI accent.
- **8 3D Decor Items (`DecorId`):**
  - *Lounge:* `cat-tower`, `bookshelf`
  - *Wall:* `floral-arch`, `neon-sign`
  - *Lighting:* `fairy-lights`, `chandelier`
  - *Display:* `mini-fountain`, `pastry-cart`
- **4 Cat Accessories (`CatAccessoryId`, plus `none`):** `chef-hat`, `rose-ribbon`, `star-crown`, `glasses`.

## 5. Reward Gate (Shared Option 1 Exam Gate)
Access reuses **`evaluateRewardGate(progress, year)`** from `src/games/initialKGenting/rewardGate.ts`:
- **Unlocked organically** when all Year chapter quizzes pass (`>= 60%`) **and** at least one UASA paper passes (grade `A`/`B`/`C` or `>= 50%`).
- **Classroom / Demo bypass** only through the explicit `unlockAllMode` toggle in student quest progress.

## 6. RAM / GPU Zero-Leak Disposal Contract
1. **Timing:** Use `THREE.Timer` (not deprecated `THREE.Clock`); clamp delta and reset on pause/visibility resume.
2. **Render Loop:** Stop via `renderer.setAnimationLoop(null)` before teardown; cancel any pending timeouts or animation handles.
3. **GPU Disposal:** Traverse the scene on unmount/rebuild to dispose every `BufferGeometry`, `Material` (single or array), `Texture`/`CanvasTexture`, `RenderTarget`, and environment map.
4. **Audio & Listeners:** Stop active Web Audio nodes/oscillators, close/suspend owned audio context, and remove all `window`/`document`/canvas listeners (`resize`, `pointerdown`, `visibilitychange`, `webglcontextlost`, `webglcontextrestored`).
5. **Context Loss:** Intercept `webglcontextlost` with `preventDefault()`, emit a graceful message via `onWebglError` / `CafeSnapshot.webglError`, and keep the MathKSSR host shell responsive.
6. **Renderer Teardown:** Call `renderer.dispose()` and detach the canvas cleanly.

## 7. Playwright 3D QC Gates
- **Desktop (`1280×720`):** Café renders cleanly in WebGL, all 4 stations accept tactile input and score orders, cats can be petted, ambiance/theme/decor/accessory toggles update the 3D scene and `localStorage` state.
- **Mobile (`390×844`):** Zero horizontal overflow, readable order card and `>= 44px` tap targets without overlapping HUD chips.
- **SwiftShader WebGL:** Run headless Chromium with `--use-gl=angle --use-angle=swiftshader`; zero console errors, page errors, or shader compile failures.
- **Accessibility:** `@axe-core/playwright` (`axe-core`) check yields zero critical/serious violations on café lobby, active counter HUD, and studio panels.
- **Debug Handle:** Expose typed `window.__KAFE_KUCING__` (`KafeDebugHandle`) for deterministic snapshots, ambiance/camera switching, cat petting, and GPU resource stats (`drawCalls`, `triangles`, `geometries`, `textures`).
