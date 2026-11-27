# Work Log

## 2026-11-27 — Bootstrap `planes-hangar-v2` and durable handoff docs
- **Goal:** Create a standalone public comparison repo (`5frctqwvmn-ship-it/planes-hangar-v2`) with GitHub Pages enabled and initialize `AGENTS.md`, `docs/handoff/*`, and `docs/WORK_LOG.md`.
- **Files changed:** `AGENTS.md`, `docs/handoff/00_START_HERE.md`..`10_OPEN_QUESTIONS.md`, `docs/WORK_LOG.md`.
- **What changed:** Cloned `planes-hangar@c1e5dfb`, created public repo `planes-hangar-v2`, enabled GitHub Pages (`https://5frctqwvmn-ship-it.github.io/planes-hangar-v2/`), and wrote baseline handoff docs.
- **Verification result:** `npm run test:static` passed (0 failures, 1 pre-existing warning on EN-only UI keys).
- **Risks:** None; original `planes-hangar` repo is untouched.
- **Next step:** Phase 1 — fix `raceAgain0`, `showResults`, `lnTouchTap`, and course GPU memory LRU; verify with `test:static` and smoke test.
