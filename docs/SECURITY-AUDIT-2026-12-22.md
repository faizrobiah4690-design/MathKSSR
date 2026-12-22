# KiraCerdas (MathKSSR) — Security Audit Report

- **Date:** 2026-12-22
- **Auditor:** `security-auditor` (6-phase `/bug-hunter` workflow)
- **Branch:** `swarm-security-auditor-e9ffc478`
- **Authorization & Scope:** Local workspace `d:\CHROME\Project\MathKSSR` and local preview target `http://127.0.0.1:4173` (external domains explicitly out-of-scope and not probed)
- **Artifacts (D-drive scratch):**
  - `D:\AntigravityStorage\scratch\mathkssr-qa\scope.json` (validated via `check-scope.mjs`: `IN_SCOPE`, `readOnly: true`)
  - `D:\AntigravityStorage\scratch\mathkssr-qa\coverage-ledger.json`
  - `D:\AntigravityStorage\scratch\mathkssr-qa\npm-audit.json`

---

## Executive Summary

KiraCerdas is a 100% client-side static React/Vite/Phaser application with zero backend, zero accounts, zero analytics/telemetry requests, zero `dangerouslySetInnerHTML`/`innerHTML`/`eval` sinks, and **0 production dependency vulnerabilities** (`npm audit --omit=dev`).

The audit confirmed **2 concrete CSP/header mismatches** (fixed in [`public/_headers`](file:///d:/CHROME/Project/MathKSSR/public/_headers) to the extent possible without modifying `index.html`), **1 latent polynomial ReDoS** in `MathExpr.tsx` (currently unreachable from untrusted user input), and **4 low/informational defense-in-depth observations** in `src/` and dev dependencies. No critical or high-severity exploitable vulnerabilities were found in production code.

| ID | Severity | Status | Evidence Basis | Surface | Summary |
| --- | --- | --- | --- | --- | --- |
| SEC-01 | Medium | Mitigated in `_headers`; recommend follow-up in `index.html` | Observed | [`index.html`](file:///d:/CHROME/Project/MathKSSR/index.html#L49-L71), [`public/_headers`](file:///d:/CHROME/Project/MathKSSR/public/_headers#L6-L9) | Inline theme-init `<script>` was blocked by `script-src 'self'` (no hash/nonce). Fixed via exact LF SHA-256 hash in `public/_headers`. |
| SEC-02 | Low | Mitigated in `_headers`; recommend self-hosting fonts | Observed | [`index.html`](file:///d:/CHROME/Project/MathKSSR/index.html#L43-L48), [`public/_headers`](file:///d:/CHROME/Project/MathKSSR/public/_headers#L9) | Google Fonts origins were blocked by `style-src 'self' 'unsafe-inline'` and `font-src 'self' data:`. Allowed explicitly in `public/_headers` (or self-host fonts to keep zero third-party requests). |
| SEC-03 | Low (Latent) | Reported to `@coordinator` (`src/` untouched) | Derived (benchmarked) | [`src/components/MathExpr.tsx`](file:///d:/CHROME/Project/MathKSSR/src/components/MathExpr.tsx#L4-L5) | `TOKEN_PATTERN` exhibits O(n²) backtracking on long alphanumeric/`^`-free runs (`50k` chars ≈ `3.86s`). Currently unreachable from untrusted input. |
| SEC-04 | Info / Hardening | Reported to `@coordinator` (`src/` untouched) | Observed | [`src/utils/storage.ts`](file:///d:/CHROME/Project/MathKSSR/src/utils/storage.ts#L428) | Minor backup/storage hardening: UTF-16 length vs UTF-8 bytes at line 794; unbounded string/array lengths for `completedNotes`/`masteredFlashcards` at lines 507–512; unallowlisted `recommendedGameId` string at line 428. |
| SEC-05 | Info (Dev-only) | Observed (`prod: 0`) | Observed | [`package.json`](file:///d:/CHROME/Project/MathKSSR/package.json#L18-L32) | `npm audit --omit=dev` reports **0** vulnerabilities. Full dev+prod audit reports 5 advisories strictly in dev/test tooling (`vitest`, `tinypool`, `@vitest/mocker`, `jsdom`, `parse5`). |

---

## Confirmed Findings & 7-Question Gate

### SEC-01 — CSP `script-src 'self'` Blocked Inline Theme-Init Script
- **Evidence Basis:** Observed ([`index.html`](file:///d:/CHROME/Project/MathKSSR/index.html#L49-L71), built `dist/index.html` with LF endings, and original [`public/_headers`](file:///d:/CHROME/Project/MathKSSR/public/_headers)).
- **7-Question Gate:**
  1. *Real sink/policy flaw?* Yes — browsers enforcing `public/_headers` block the inline `<script>` on every page load, breaking pre-paint dark-theme restoration and logging a CSP violation.
  2. *Untrusted input reaches it?* No (availability/UX + CSP hygiene issue; we intentionally did **not** add `'unsafe-inline'`).
  3. *Mitigation applied?* Added the exact LF SHA-256 hash (`'sha256-WVQyp4taTIT2+/8hJnO7SdS11YOAqkm/uLufUEGV6Qk='`) to `script-src` in `public/_headers` (verified against `dist/index.html`, where `hasCRLF: false`).
  4. *Follow-up `src`/`index.html` recommendation:* Move the inline script into `public/theme-init.js` and reference `<script src="./theme-init.js"></script>` in `index.html`, then remove the SHA-256 hash from `public/_headers` so line-ending or whitespace edits never break CSP.

  > Note: Source checkout on Windows uses CRLF (`sha256-G9MeqzPyiQgs3tN1YEs/K7O8QEGdMQkE6lShCAZFn7o=`), whereas Vite's built `dist/index.html` uses LF (`sha256-WVQyp4taTIT2+/8hJnO7SdS11YOAqkm/uLufUEGV6Qk=`). Moving it to an external file eliminates this fragility entirely.

### SEC-02 — CSP Blocked Google Fonts & Missing Hardening Directives
- **Evidence Basis:** Observed ([`index.html`](file:///d:/CHROME/Project/MathKSSR/index.html#L43-L48), [`public/_headers`](file:///d:/CHROME/Project/MathKSSR/public/_headers), [`src/pages/AboutPage.tsx`](file:///d:/CHROME/Project/MathKSSR/src/pages/AboutPage.tsx#L64-L86)).
- **Details:**
  - `index.html` loads `Bricolage Grotesque` and `Plus Jakarta Sans` from `https://fonts.googleapis.com` / `https://fonts.gstatic.com`, which the previous CSP (`style-src 'self' 'unsafe-inline'; font-src 'self' data:`) blocked in production.
  - Original `_headers` also omitted `object-src 'none'`, `connect-src 'self'`, `blob:` on `img-src`/`media-src` (for Phaser canvas/blob compatibility), `Strict-Transport-Security`, `Cross-Origin-Opener-Policy`, and `Cross-Origin-Resource-Policy`.
- **Mitigation applied:** Updated `public/_headers` with all safe hardening headers and allowed Google Fonts origins so current typography works cleanly under CSP.
- **Privacy recommendation:** Self-hosting the two Google Fonts locally under `public/fonts/` would remove the only external browser request on page load, fully aligning with the zero-third-party-request privacy posture described in `AboutPage.tsx`.

### SEC-03 — Latent Polynomial ReDoS in `MathExpr.tsx` `TOKEN_PATTERN` (`src/` Untouched)
- **Evidence Basis:** Derived (empirically benchmarked in Node v22.22.3 against the exact regex in [`src/components/MathExpr.tsx`](file:///d:/CHROME/Project/MathKSSR/src/components/MathExpr.tsx#L4-L5)).
- **Vulnerable Pattern:**
  ```ts
  const TOKEN_PATTERN =
    /(mixed\([^,()]+,[^,()]+,[^,()]+\)|frac\([^,()]+,[^,()]+\)|lazim\([^,()]+,[^,()]+,[^,()]+(?:,[^,()]+){0,2}\)|[A-Za-z0-9\u00B0)]+\^(?:\{[^}]+\}|[0-9A-Za-z-]+))/g;
  ```
- **Empirical Timing Benchmark (`[...input.matchAll(TOKEN_PATTERN)]`):**
  | Input | Length | Matches | Elapsed |
  | --- | ---: | ---: | ---: |
  | `'a'.repeat(10000)` | 10,000 | 0 | 140.60 ms |
  | `'a'.repeat(30000)` | 30,000 | 0 | 1,564.62 ms |
  | `'a'.repeat(50000)` | 50,000 | 0 | 3,859.80 ms |
  | `')'.repeat(50000)` | 50,000 | 0 | 3,488.88 ms |
  | `'a^{'.repeat(10000)` | 30,000 | 0 | 317.30 ms |
  | `'frac('.repeat(2000)` | 10,000 | 0 | 0.19 ms |
- **7-Question Gate:**
  1. *Root cause?* Missing negative-lookbehind/boundary anchor before `[A-Za-z0-9\u00B0)]+\^` causes O(n²) retries from every character of a non-matching run.
  2. *Reachable from untrusted input today?* **No.** All current callers in `src/` pass bundled curriculum/generated strings. Neither `UasaPage` `workings`, `profileName`, `reflectionText`, nor imported JSON fields flow into `MathExpr`.
  3. *Severity?* **Low (Latent)** — exported `tokenizeMathExpr` could stall the UI thread if future callers pass long untrusted strings.
  4. *Minimal recommended patch (`src/components/MathExpr.tsx`):*
     ```ts
     const TOKEN_PATTERN =
       /(mixed\([^,()]+,[^,()]+,[^,()]+\)|frac\([^,()]+,[^,()]+\)|lazim\([^,()]+,[^,()]+,[^,()]+(?:,[^,()]+){0,2}\)|(?<![A-Za-z0-9\u00B0)])[A-Za-z0-9\u00B0)]+\^(?:\{[^}]+\}|[0-9A-Za-z-]+))/g;
     ```
     Adding `(?<![A-Za-z0-9\u00B0)])` ensures each run is tried once (O(n)). Also consider guarding `expr.length` or avoiding unbounded matching on huge strings.

### SEC-04 — Minor Storage & Backup Hardening Notes (`src/` Untouched)
- **Evidence Basis:** Observed in [`src/utils/storage.ts`](file:///d:/CHROME/Project/MathKSSR/src/utils/storage.ts).
- **Details (non-exploitable under current design, recommended defense-in-depth):**
  1. `src/utils/storage.ts:794`: `raw.length > MAX_IMPORT_BYTES` checks UTF-16 code units, not UTF-8 byte length (a 512k multi-byte string can reach ~1.5–2 MB UTF-8). Minimal patch: `new TextEncoder().encode(raw).length > MAX_IMPORT_BYTES`.
  2. `src/utils/storage.ts:507-512`: `completedNotes` and `masteredFlashcards` do not cap array length or per-item string length (still bounded by the 512KB import check). Minimal patch: cap item length (`<= 120`) and array length (`<= 500` / `<= 2000`) with deduplication.
  3. `src/utils/storage.ts:428`: `recommendedGameId` accepts any string and is interpolated into a hash fragment `href={'#/quest/play/' + diagnosticResult.recommendedGameId}` in [`PlacementModal.tsx`](file:///d:/CHROME/Project/MathKSSR/src/components/game/PlacementModal.tsx#L362) (remains same-origin hash fragment; cannot execute `javascript:`). Minimal patch: restrict to `/^[a-z0-9_-]{1,80}$/i`.
  4. Note on API symmetry: `src/games/superKiraBros/storage.ts` sanitizes inline inside `loadMarioSave()` rather than exporting a standalone `sanitizeMarioSave()` helper like `sanitizePhaserSave()` in `src/games/kiraCerdasPhaser/storage.ts`.

### SEC-05 — Dependency Audit (`npm audit`)
- **Production dependencies (`npm audit --omit=dev`):** **0 vulnerabilities** across 7 production packages (`lucide-react`, `phaser`, `react`, `react-dom`, etc.).
- **Dev/test dependencies (`npm audit`):** 5 advisories strictly in devDependencies (not shipped in `dist/`):
  - `vitest` (critical, direct) / `tinypool` (critical, transitive) / `@vitest/mocker` (moderate, transitive) — fix requires semver-major upgrade (`vitest@5.1.2`).
  - `jsdom` (high, direct) / `parse5` (high, transitive) — fix requires semver-major upgrade (`jsdom@31.3.0`).
  - Recommendation: track planned dev-dependency upgrade separately during test-runner maintenance.

---

## Disproved / Clean Security Candidates

| Area | Files Checked | Result |
| --- | --- | --- |
| XSS / DOM Injection | Entire `src/` tree | **Clean.** Zero `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `document.write`, `insertAdjacentHTML`, `eval`, or `new Function`. `MathExpr` renders all tokens via React JSX text nodes. |
| Reverse Tabnabbing | [`BrollPlayer.tsx`](file:///d:/CHROME/Project/MathKSSR/src/components/BrollPlayer.tsx#L82-L84), [`BrollPlayer.tsx`](file:///d:/CHROME/Project/MathKSSR/src/components/BrollPlayer.tsx#L138-L140), [`Footer.tsx`](file:///d:/CHROME/Project/MathKSSR/src/components/layout/Footer.tsx#L93-L95) | **Clean.** All 3 `target="_blank"` anchors set `rel="noopener noreferrer"`. |
| Media Credits & Mixed Content | [`src/data/mediaAssets.ts`](file:///d:/CHROME/Project/MathKSSR/src/data/mediaAssets.ts) | **Clean.** All 20 `ALL_MEDIA_CREDITS` `sourceUrl` values use `https://commons.wikimedia.org/`; all `localPath` entries are safe relative paths. |
| Prototype Pollution in Storage & Routing | [`src/utils/storage.ts`](file:///d:/CHROME/Project/MathKSSR/src/utils/storage.ts), [`src/games/kiraCerdasPhaser/storage.ts`](file:///d:/CHROME/Project/MathKSSR/src/games/kiraCerdasPhaser/storage.ts), [`src/games/superKiraBros/storage.ts`](file:///d:/CHROME/Project/MathKSSR/src/games/superKiraBros/storage.ts), [`src/pages/LabsPage.tsx`](file:///d:/CHROME/Project/MathKSSR/src/pages/LabsPage.tsx#L18-L19) | **Clean.** All storage sanitizers reject `__proto__`, `constructor`, and `prototype`; `LabsPage` checks `Object.prototype.hasOwnProperty.call(LAB_META, id)`. |
| `UasaPage` Regex ReDoS | [`src/pages/UasaPage.tsx`](file:///d:/CHROME/Project/MathKSSR/src/pages/UasaPage.tsx#L38) | **Clean.** All 5 regexes ran in `< 0.3 ms` on 50,000-character inputs. |
| Phaser / Web Audio / Blob Export | [`src/games/kiraCerdasPhaser/createGame.ts`](file:///d:/CHROME/Project/MathKSSR/src/games/kiraCerdasPhaser/createGame.ts), [`src/games/superKiraBros/createGame.ts`](file:///d:/CHROME/Project/MathKSSR/src/games/superKiraBros/createGame.ts), [`src/pages/MasteryPage.tsx`](file:///d:/CHROME/Project/MathKSSR/src/pages/MasteryPage.tsx#L135-L143) | **Clean.** Phaser uses `noAudio: true` and procedural canvas textures; Web Audio uses oscillators only; JSON backup export revokes its `Blob` URL immediately. |
| Secrets, PII, Telemetry | Entire `src/` tree | **Clean.** Zero API keys/tokens, zero `fetch`/`XMLHttpRequest`/`WebSocket`/`sendBeacon`/`postMessage`/`document.cookie` calls in `src/`. |

---

## `public/_headers` Diff

```diff
 /*
   X-Content-Type-Options: nosniff
   X-Frame-Options: DENY
   Referrer-Policy: strict-origin-when-cross-origin
-  Permissions-Policy: camera=(), microphone=(), geolocation=()
-  Content-Security-Policy: default-src 'self'; img-src 'self' data:; media-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'; font-src 'self' data:; frame-ancestors 'none'; base-uri 'self'; form-action 'self'
+  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()
+  Cross-Origin-Opener-Policy: same-origin
+  Cross-Origin-Resource-Policy: same-origin
+  Strict-Transport-Security: max-age=31536000; includeSubDomains
+  Content-Security-Policy: default-src 'self'; script-src 'self' 'sha256-WVQyp4taTIT2+/8hJnO7SdS11YOAqkm/uLufUEGV6Qk='; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob:; media-src 'self' data: blob:; connect-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'
```

> Note: `Strict-Transport-Security` is ignored by browsers over plain HTTP (`http://127.0.0.1:4173`) per RFC 6797 §7.2 and applies automatically on Cloudflare Pages/Workers HTTPS deployments. `upgrade-insecure-requests` was intentionally omitted so local HTTP preview testing remains unaffected.

---

## Verification

- **Scope check:**
  ```powershell
  node "C:\Users\sklei\.gemini\config\plugins\bug-hunter\scripts\check-scope.mjs" --scope "D:\AntigravityStorage\scratch\mathkssr-qa\scope.json" --target http://127.0.0.1:4173
  ```
  Result: `{"ok":true,"status":"IN_SCOPE","target":"127.0.0.1:4173/","method":"GET","matchedRule":"http://127.0.0.1:4173","readOnly":true}`
- **Production dependency audit:**
  ```powershell
  npm audit --omit=dev --json
  ```
  Result: `0` vulnerabilities across `7` production dependencies.
- **Security regression tests:**
  ```powershell
  npx vitest run tests/securityAudit.test.ts
  ```
  (Executed in this symlinked worktree via `node --preserve-symlinks-main --preserve-symlinks node_modules/vitest/vitest.mjs run tests/securityAudit.test.ts` against the shared `d:\CHROME\Project\MathKSSR\node_modules`.)
  Result: `1 passed (1)`, `9 passed (9)` in `105ms` (exit `0`).
- **Type-check:**
  ```powershell
  npx tsc --noEmit
  ```
  Result: `TSC_EXIT=0` (clean).
