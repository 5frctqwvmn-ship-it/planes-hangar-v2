# Known Issues

- **Resolved in v2 pass 1:**
  - `raceAgain0` race condition (guarded with `RACE.run` / `RACE.on`; `known` flag removed from `smoke.mjs`).
  - `showResults` 2600 ms stale timer (tracked in `RACE.resTimer` and cleared on exit/restart; `known` flag removed from `smoke.mjs`).
  - Word Launch distorted isolated schwa breakdown clips (`wlModel` overhauled + `vo/en-wl-nat.mp3` added).
  - El Chupacabra `geebee-look1-t0.jpg` asymmetric one-sided green bug (fixed symmetrically).
  - Transparent windshields and missing/goggle-style windshield eyes on texture looks (fixed opaque `PAINT_BODY` windshield shading, `groups.cab` raycasting, and bespoke `CHAR_EYES` Pixar-style sculpted eye renderer across all 12 original-roster aircraft).
- **Resolved in v2 pass 6:**
  - Finish-line stutter from lazy `conf3dEnsure()`, 320-particle per-burst allocation, duplicate 2D `drawConfetti`, and forced `offsetWidth` reflow in `celebrate()`.
  - 4x grandstand/crowd duplication bloat and 2048x2048 VRAM overhead on baked liveries.
  - Pitch-warping `playbackRate` stretching (`opt.slow` / `rate: .86`) in Letter Race and Word Launch.
- **Remaining optimization backlog:**
  - Re-record legacy Kokoro English teaching packs (`en-lt1`–`lt5`, `en-words`, `en-words-q`, `en-wf1`–`wf6`) at 64–96 kbps / 44.1 kHz mono MP3 with whole-utterance neural TTS.
  - Remove dead `?classic=` legacy builders (`propOld_*`, `shipOld_*`, `jetOld_*`).
  - Convert large `.json` 3D meshes (`p51d.json`, `m_tree.json`, `m_island.json`, `m_fir.json`, `f18.json`) to compressed `.glb`.
  - Split `index.html` into native ES modules and self-host Three.js r128.
