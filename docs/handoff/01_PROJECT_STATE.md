# Project State

- **Baseline snapshot:** Cloned from `5frctqwvmn-ship-it/planes-hangar@c1e5dfb` on 2026-11-27.
- **GitHub Pages:** Live at `https://5frctqwvmn-ship-it.github.io/planes-hangar-v2/`.
- **Completed in v2 pass 1:**
  1. Fixed both known smoke-test regressions (`raceAgain0` cancellation guard, `showResults` 2600 ms timer cleanup) and batched DOM reads in `lnTouchTap`.
  2. Split `vo/index.json` into `vo/index-en.json` (819 KB) and `vo/index-es.json` (634 KB) with on-demand language loading in `voIndex(L)`.
  3. Added paired start-line and finish-line grandstands with confetti cannon pedestals and 3D InstancedMesh confetti bursts (`CONF3D`) on race GO and finish.
  4. Overhauled English Word Launch (`wlModel`) to speak the real whole word first, play natural Gemini 3.8 Flash (`erinome`) syllable-paced breakdowns (`vo/en-wl-nat.mp3`, 94 multi-syllable words), eliminate fake `"puh"`/`"kuh"`/`"chuh"` schwa fragments on 1-syllable cluster words, and blend back into the normal word.
  5. Upgraded character liveries (set as default via `DEFAULT_LOOK`) and added 70 new English character voice lines (14 each) for Rochelle (`bonanza`), Ishani (`longez`), Bulldog (`dh88`), El Chupacabra (`geebee`), and Ripslinger (`p51d`). All custom/new owner characters remain untouched.
- **Completed in v2 pass 2–3:**
  1. Fixed `PAINT_BODY` shader for solid opaque painted windshields behind windshield-mounted eyes on texture looks.
  2. Built bespoke `CHAR_EYES` Pixar-style windshield-eye renderer (character-colored sculpted upper eyelids, glossy radial-shaded irises, catchlights, feminine lashes for Rochelle and Ishani, subtle gasket rim) replacing the old black-outlined pill/goggle look.
  3. Expanded custom procedural `gfxRacer`/`gfxRacerWing` liveries and windshield eyes to all 12 original *Planes* (2013) roster aircraft (`dromader`, `dromaderf`, `f4u`, `p51d`, `dh88`, `geebee`, `longez`, `bonanza`, `stearman`, `cap10`, `f18`, `aerocar`), verified via 3D Chrome screenshots. All custom/new owner aircraft remain untouched.
- **Deferred to follow-up pass:** `.json` to `.glb` model compression and splitting `index.html` into native ES modules.
