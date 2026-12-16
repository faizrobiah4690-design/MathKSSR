# KiraCerdas KSSR — Malaysian Primary School Mathematics (Tahun 1–6)

Interactive, dual-language (**Bahasa Melayu / English DLP**), **Light & Dark** primary mathematics learning web app aligned with Malaysia's **KSSR Semakan (DSKP Tahun 1–6)** and **UASA**.

Live site: **https://faizrobiah4690-design.github.io/MathKSSR/**

## Features

- **48 Complete KSSR Semakan Chapters (Years 1–6 × 8 Units):** Visual notes, stacked fractions & vertical *bentuk lazim* arithmetic, step-by-step worked examples with UASA marking hints, tips & common-mistake warnings, 3D flashcards, and unlimited TP2–TP6 quizzes.
- **Kembara Game / Math Quest (7 Worlds · 28 Stages):** Progressive remedial math game starting from **World 0: Starter Island (Counting 1–10 & Number Bonds)** up to **World 6: Year 6 UASA Champion Boss**, featuring tap-by-tap musical **Interactive Finger Hands**, **Coach Kira's 10-Second Visual Warm-Ups**, tactile SVG boards, and zero-shame visual hint diagrams.
- **8 Interactive Math Manipulative Labs:** Place Value & Base-10 Blocks, Fractions & Area-Grid Multiplication, Malaysian Ringgit (RM1–RM100 & sen), Analog & 24-Hour Clock + Duration, Metric Unit Conversion Ladder, 2D/3D Geometry & Circles, First-Quadrant Coordinates & Ratio Bar Model, and Data Charts & Probability.
- **UASA & KBAT Exam Simulator:** Timed Level 1 Speed Drills (Years 1–3) and Level 2 Section A & B UASA sets (Years 4–6) with step-by-step marking schemes.
- **Formula Vault & Bilingual DLP Glossary:** 29 key formulas/unit rules and 64 BM ↔ EN math terms.
- **Bundled Royalty-Free Media:** 12 CC0/CC-BY/CC-BY-SA photographs and 8 silent 720p H.264 B-roll clips stored locally under `public/media/`.
- **Local Progress Persistence:** All stars, XP, streaks, PBD bands (TP1–TP6), and UASA history are saved in `localStorage` with zero sign-up walls.

## Local Development & Verification

```bash
npm install
npm run dev
```

Run checks:

```bash
npx tsc --noEmit
npm run build
npx vitest run
```

## Cloudflare Pages Deployment (`https://kiracerdas.pages.dev`)

- **Project name:** `kiracerdas`
- **Production branch:** `main`
- **Build command:** `npm run build`
- **Build output directory:** `dist`
- **Environment variable:** `NODE_VERSION=22`

