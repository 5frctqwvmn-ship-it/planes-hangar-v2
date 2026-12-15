# File Map

- progress.html: standalone local session viewer/export; no uploads, no game initialization. V1/V2 can share the same origin.

- `index.html` — Main game HTML/CSS/JS.
- `models/` — Aircraft `.json` meshes, textures (`-t*.jpg/.png`), `-city.json` LODs, and `field/*.webp` icons.
- `env/` — Course terrain, sky, prop meshes/textures, and flag manifests.
- `vo/` — Audio sprite `.mp3` packs and `index.json`.
- `tools/test/` — `check-static.mjs` and Playwright `smoke.mjs`.
- `tools/bake_ripslinger.py` — 3D-to-UV livery texture baker for Ripslinger (`models/p51d.json` -> `models/p51d-look1-t{0..4}`).
- `tools/uv_baker.py`, `tools/bake_batch_a.py`, `tools/bake_batch_bc.py` — Shared 3D-to-UV baking engine and movie-reference livery bakers for the remaining 11 original *Planes* roster aircraft.
- `tools/content/{bv141,hawk,gunnar-sunwing}/` & `tools/tts/` — Dialogue scripts, voice recipes, and Kokoro/TTS helper tools ported from V1 for Otto, Red Arrow, Gunnar Viking, and Sun Wing.
- `docs/handoff/` & `docs/WORK_LOG.md` — Durable repo context and append-only change journal.
