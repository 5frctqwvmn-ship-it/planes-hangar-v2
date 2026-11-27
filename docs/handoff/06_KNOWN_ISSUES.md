# Known Issues

- **Resolved in v2 pass 1:**
  - `raceAgain0` race condition (guarded with `RACE.run` / `RACE.on`; `known` flag removed from `smoke.mjs`).
  - `showResults` 2600 ms stale timer (tracked in `RACE.resTimer` and cleared on exit/restart; `known` flag removed from `smoke.mjs`).
  - Word Launch distorted isolated schwa breakdown clips (`wlModel` overhauled + `vo/en-wl-nat.mp3` added).
  - El Chupacabra `geebee-look1-t0.jpg` asymmetric one-sided green bug (fixed symmetrically).
  - Transparent windshields and missing/goggle-style windshield eyes on texture looks (fixed opaque `PAINT_BODY` windshield shading, `groups.cab` raycasting, and bespoke `CHAR_EYES` Pixar-style sculpted eye renderer across all 12 original-roster aircraft).
- **Remaining optimization backlog:**
  - Convert large `.json` 3D meshes (`p51d.json`, `m_tree.json`, `m_island.json`, `m_fir.json`, `f18.json`) to compressed `.glb`.
  - Split `index.html` into native ES modules and self-host Three.js r128.
