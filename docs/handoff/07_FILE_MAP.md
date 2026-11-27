# File Map

- `index.html` — Main game HTML/CSS/JS.
- `models/` — Aircraft `.json` meshes, textures (`-t*.jpg/.png`), `-city.json` LODs, and `field/*.webp` icons.
- `env/` — Course terrain, sky, prop meshes/textures, and flag manifests.
- `vo/` — Audio sprite `.mp3` packs and `index.json`.
- `tools/test/` — `check-static.mjs` and Playwright `smoke.mjs`.
- `tools/bake_ripslinger.py` — 3D-to-UV livery texture baker for Ripslinger (`models/p51d.json` -> `models/p51d-look1-t{0..4}`).
- `docs/handoff/` & `docs/WORK_LOG.md` — Durable repo context and append-only change journal.
