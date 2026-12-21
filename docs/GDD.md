# 1-Page GDD — Kira Cerdas: Arena Pintar (Phaser 3)

## 1. Identiti & Pinned Tech Stack (Jimat RAM)
- **Tajuk:** Kira Cerdas — Arena Pintar (Mod Permainan 2D Phaser 3 dalam aplikasi Kira Cerdas KSSR)
- **Lokasi Integrasi:** `D:\CHROME\Project\MathKSSR` (laluan `#/quest/arcade/kira-cerdas-phaser`, dipaparkan dalam tab Arkade & boleh diakses terus)
- **Enjin Dipin (Pin 1 Engine + Version):** `phaser` **3.88.2** (`MIT`) + Vite `6.2.0` + TypeScript `5.7.3` + React `19` (pembungkus `React.lazy`)
- **Bajet RAM & Prestasi:**
  - **Lazy Chunk:** Phaser 3 hanya dimuat turun ke memori apabila pemain membuka game ini.
  - **Zero Memory Leak:** `game.destroy(true)` + buang pendengar papan kekunci & tekstur prosedural serta-merta bila keluar skrin.
  - **Renderer Selamat:** `Phaser.AUTO` (WebGL dengan fallback automatik ke Canvas 2D; elak skrin hitam pada GPU rendah / headless).
  - **Aset Prosedural (< 4 MB):** Tiada fail imej/MP3 berat; semua bentuk, bintang, partikel gaya *pixelfx* & SFX dijana melalui Canvas 2D + Web Audio API (`src/utils/sound.ts`). Kolam partikel dihadkan `<= 32` objek aktif.

## 2. Sasaran & Pedagogi (KSSR Tahun 1–6, Bahasa Melayu)
- **Sasaran:** Murid sekolah rendah Malaysia (7–12 tahun), antaramuka Bahasa Melayu mesra kanak-kanak (turut peka tetapan bahasa app).
- **5 Mod Operasi:**
  1. **Tambah (+)** — julat menaik dari 1-digit hingga 3-digit mengumpul semula.
  2. **Tolak (−)** — sentiasa hasil `>= 0` (tiada nombor negatif), menaik secara berperingkat.
  3. **Darab (× Sifir 2–12)** — boleh main semua sifir 2–12 atau fokus sifir lemah; setiap fakta sifir direkodkan tahap penguasaannya.
  4. **Bahagi (÷)** — bahagi tepat tanpa baki untuk aras awal, selari dengan pasangan sifir 2–12.
  5. **Mod Campuran** — gabungan seimbang `+`, `−`, `×`, `÷` mengikut tahap murid.
- **3 Tahap Permulaan:** **Mudah** (Tahun 1–2), **Sederhana** (Tahun 3–4), **Cabar** (Tahun 5–6).
- **Enjin Kesukaran Adaptif (Pure TS, Boleh Diuji Unit):**
  - **Naik Tahap Perlahan:** Setiap **3 jawapan betul berturut-turut**, aras mikro meningkat (`Tier 1 → 5`), meluaskan julat nombor & bonus kombo.
  - **Tiada Hukuman Keras Bila Salah:** Tiada *instant game over* dan skor tidak ditolak ke negatif. Permainan memaparkan **Petunjuk Visual Ringkas** (blok puluh/sa untuk Tambah/Tolak, grid kumpulan barisan×lajur untuk Darab/Bahagi) supaya murid faham cara mengira, lalu beri peluang teruskan dengan yakin.
  - **Ulangan Pintar Soalan Lemah (Weak-Question Queue):** Soalan yang dijawab salah disimpan ke barisan ulangan dan dimunculkan semula selepas **2–3 soalan** (serta disimpan dalam `localStorage` untuk sesi seterusnya sehingga dijawab betul 2 kali).
- **Simpanan Tanpa Login (`localStorage`):**
  - `kiracerdas_phaser_v1`: skor tertinggi setiap mod, jumlah bintang terkumpul, rekod penguasaan **Sifir 2–12** (`betul / cubaan`), barisan soalan lemah, dan keutamaan mute.
  - Disegerakkan ke rekod Arkade utama (`kiracerdas_state_v1`) untuk XP, bintang (1–3) & skor terbaik.

## 3. Core Loop (30-Saat Seronok) & Aliran Skrin
`TitleScene` → `SelectScene` (Mod & Tahap) → `PlayScene` (10 Soalan + Ulangan Lemah) → `ResultScene` (Bintang, Skor & Rekod Sifir) → `Main Semula / Tukar Mod`

1. **TitleScene:** Tajuk *Kira Cerdas*, maskot/lencana bintang, ringkasan Skor Tertinggi & kemajuan Sifir 2–12, butang **Mula Main**, dan butang **Mute**.
2. **SelectScene:** 5 kad mod berwarna kontras tinggi (`Tambah`, `Tolak`, `Darab 2–12`, `Bahagi`, `Campuran`) + pemilih Tahap (`Tahun 1–2`, `Tahun 3–4`, `Tahun 5–6`).
3. **PlayScene (Sesi 10 Soalan):**
   - **HUD Atas:** Progres soalan (`3/10`), Aras Adaptif (`Aras 2`), Lencana Kombo (`🔥 x3`), Skor, dan butang **Mute** & **Keluar**.
   - **Kad Soalan + Papan Visual:** Persamaan besar jelas (`7 × 8 = ?`) + ruang animasi petunjuk visual (kumpulan blok/titik) apabila murid perlukan bantuan atau tersilap.
   - **Kawalan Dual (Sentuh + Numpad):**
     - **Mod Pilihan Pantas (4 Butang `>=48px`)** untuk kelancaran telefon pintar (`390×844`) ATAU togol ke **Pad Nombor (`0–9`, Padam, Semak)** untuk menaip jawapan terus.
     - **Papan Kekunci Desktop/Chromebook:** Kekunci `0–9` / `Numpad0–9`, `Enter` (Semak/Mula), `Backspace` (Padam), `1–4` (pilih jawapan pantas), dan `M` (Mute).
4. **ResultScene:** Animasi **1–3 Bintang** (`>=50%` 1★, `>=75%` 2★, `>=90%` 3★), skor akhir, kombo terbaik, ketepatan, lencana Sifir yang meningkat / perlu diulang, butang **Main Semula** & **Pilih Mod**.

## 4. Reka Bentuk Visual, Aksesibiliti & Game Feel ("Juice")
- **Orientasi & Saiz:** Mobile-first portrait kanvas logikal **`390×680`** (`Phaser.Scale.FIT`, `CENTER_BOTH`) — muat kemas pada skrin `390×844` bersama bar atas app tanpa skrol/terpotong, serta tajam di desktop/Chromebook. Semua sasaran sentuh **`>= 48×48 px`**.
- **Gaya Visual Anti-Slop:** Ceria, taktil, kontras tinggi (WCAG AA `>= 4.5:1`), warna mesra kanak-kanak selaras dengan identiti Kira Cerdas:
  - Latar Krim Hangat `#FAF8F3` | Kad Putih `#FFFFFF` | Hijau Zamrud `#087246` | Kuning Matahari `#F59E0B` | Biru Langit `#0284C7` | Ungu Ceria `#7C3AED` | Karang Lembut `#E11D48`.
- **Game Feel ("Juice"):**
  - **Betul:** Pop-up bintang melayang, letusan partikel gaya *pixelfx* prosedural, teks terapung `+100` / `HEBAT!`, *pulse* kad, dan nada arpeggio Web Audio yang semakin tinggi mengikut kombo.
  - **Combo Streak (`x2`, `x3`, `x5+`):** Lencana kombo membesar + kilauan emas + bunyi naik oktaf.
  - **Salah (Mesra):** *Screen shake* lembut (`120ms`, amplitud rendah, dimatikan jika `prefers-reduced-motion`), nada lembut (bukan buzzer kasar), petunjuk visual blok/grid terus muncul + mesej dorongan (*"Cuba lihat petunjuk ini!"*).
  - **Audio:** 100% Web Audio API synth (0 KB aset), **butang Mute wajib sentiasa kelihatan** di setiap skrin.

## 5. Pelan Pelaksanaan & Gerbang Verifikasi (Aliran Kerja Wajib)
1. **Fasa 1 (Sekarang — Semakan):** Pengesahan 1-Page GDD (`docs/GDD.md`) oleh pengguna sebelum mula kod.
2. **Fasa 2 (Greybox Playable Vertical Slice):** Pasang `phaser@3.88.2`, bina enjin pedagogi adaptif + simpanan `localStorage` + ujian unit Vitest, dan laluan lengkap `Title → Pilih Tahap → Jawab → Combo/Salah + Petunjuk → Tamat & Bintang → Main Semula`.
3. **Fasa 3 (Visual Polish, SFX & Kesan Kanvas):** Palet warna ceria kontras tinggi, grafik blok/grid petunjuk visual, tekstur partikel *pixelfx* prosedural, *screen shake* lembut, kombo animasi, dan SFX Web Audio + butang Mute.
4. **Fasa 4 (Auto-Playtest Playwright — 1 Tab, RAM Efisien):**
   - Jalankan dengan `$env:NODE_OPTIONS='--max-old-space-size=2048'` dan **1 tab Playwright sahaja** (`ctx.close()`), matikan pelayan `vite` sejurus selepas ujian.
   - Uji **Desktop (`1280×720`)** + **Mobile Portrait (`390×844`)**, sahkan **0 `console.error`/`pageerror`**, kanvas bukan hitam, tiada teks/butang terpotong, input sentuh + numpad berfungsi, dan keseluruhan kitaran `Title → Pilih Mod → Jawab Betul/Salah → Tamat & Bintang → Main Semula` berjaya.

## 6. Mod Mini-Game #2 — Dunia Kembara (Adventure World)
- **Konsep & Core Loop:** `TitleScene → AdventureMapScene (Peta 5 Bioma) → AdventurePlayScene (4 Halangan Laluan + Pertarungan Penjaga Boss 3-Hit) → ResultScene (Bintang, Buka Bioma Seterusnya & Peta Dunia)`
- **5 Bioma Kembara Malaysia (Progresif, Tanpa Login):**
  1. **Pulau Tambah** (Tambah `+` • Boss: *Ketam Tambah*) — terbuka dari awal.
  2. **Lembah Tolak** (Tolak `−` • Boss: *Buaya Tolak*) — terbuka selepas menewaskan Pulau Tambah.
  3. **Hutan Sifir** (Darab `×` Sifir 2–12 • Boss: *Harimau Sifir*) — terbuka selepas Lembah Tolak.
  4. **Puncak Bahagi** (Bahagi `÷` • Boss: *Enggang Bahagi*) — terbuka selepas Hutan Sifir.
  5. **Istana Campuran** (Campuran `+ − × ÷` • Boss: *Naga Campuran*) — cabaran muktamad.
- **Aksi 2D & Game Feel ("Juice"):**
  - Pentas 2D sisi (*side-scroll*) di bahagian atas kanvas `390×680` dengan latar bioma prosedural, Kira-Bot melompat di atas batu laluan, pancaran bintang *pixelfx* bila menjawab betul, bar nyawa Boss (`3 HP`), dan **Perisai Ilmu** mesra kanak-kanak apabila salah (tiada hukuman keras; terus tunjuk **Petunjuk Visual** dan simpan soalan lemah ke `weakQueue`).
  - Simpanan `localStorage` (`kiracerdas_phaser_v1.adventure`): dunia tertinggi dibuka, bintang setiap bioma (`0–3★`), dan skor terbaik setiap bioma.

