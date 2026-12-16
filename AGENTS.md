# Project Token & Quality Guard — MathKSSR (general)

1. **Targeted Reads:** Locate symbols via `batch_search`/`rg` first; read only `<=200`-line slices instead of whole files.
2. **Batched Tools & Quiet Verify:** Use `agy-fast` (`batch_search`/`apply_edits`/`run_checks` compact mode) and quiet flags (`-q`); cap inline outputs `<=8.8 KB`.
3. **Model Tiering:** Offload scans/boilerplate to `flash_lite` and browser/QA/routine edits to `flash`; keep Frontier (`pro`/`inherit`) for architecture, root-cause fixes & final review.
4. **Filter Data in Code:** Filter large JSON/CSV/SQL outputs in Node/Python; inspect counts and `<=5` sample rows only.
5. **D-Drive Scratch & Cache Hygiene:** Route temp renders/logs to `D:\AntigravityStorage\scratch`; never toggle model/Plan-Mode mid-session; halt after 2 identical failures to diagnose root cause.
6. **Terse Prose, Full Rigor:** Skip conversational filler and repeated code blocks while keeping 100% edge-case handling, security gates, and fresh verification output.
