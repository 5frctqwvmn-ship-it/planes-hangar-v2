# AGENTS.md — Planes Hangar v2

This repository (`5frctqwvmn-ship-it/planes-hangar-v2`) is a standalone public comparison copy of `5frctqwvmn-ship-it/planes-hangar` (`main@c1e5dfb`), deployed independently to GitHub Pages at `https://5frctqwvmn-ship-it.github.io/planes-hangar-v2/` so the original game remains completely untouched.

## Required Agent Workflow
1. Read `AGENTS.md` and `docs/handoff/*` before writing code.
2. After any meaningful change (code, asset, audio, bug fix, or architectural decision), append an entry to `docs/WORK_LOG.md` with date/time, goal, files changed, what changed, verification result, risks, and next step.
3. Update the relevant `docs/handoff/*` file in the SAME commit as the code change.
4. Never claim completion until automated checks (`npm run test:static` and Playwright/browser verification where applicable) pass and visual/audio changes have been inspected.
5. Keep all custom/new characters created by the owner (Ozzie, Angel, Bristles, Cabbie, Beluga, rescue fleet, etc.) untouched unless explicitly asked.
