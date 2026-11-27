# Architecture

- **Frontend:** Three.js r128 browser game served statically via GitHub Pages (`.nojekyll`, zero build step).
- **Core entry:** `index.html` (baseline 3.05 MB / 20,209 lines containing CSS, UI strings, procedural + JSON 3D aircraft builders, race courses, and learning modes).
- **3D Models:** `models/*.json` + `models/*-t*.jpg/.png` textures + `models/*-city.json` LOD copies + `models/field/*.webp` field portraits.
- **Environment:** `env/*.json`, `env/*.jpg/.webp`, `env/flags-*.json`.
- **Voiceovers:** `vo/*.mp3` audio sprites indexed by `vo/index.json` (19,413 clips across 244 packs; English and Spanish).
- **Tests:** `tools/test/check-static.mjs` (syntax + VO index + UI key parity) and `tools/test/smoke.mjs` (Playwright end-to-end smoke suite).
