# Project State

For the current integration branch read [11_INTEGRATION.md](11_INTEGRATION.md) first. The earlier snapshot below documents the starting point. No production promotion has been approved.

Preview only: Learn > Word Pilot, Grown-Up progress link, ?quality=soft or ?quality=fast. No automatic replacement of existing races. Device validation and parent review pending.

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
- **Completed in v2 pass 4 (plane-by-plane 1:1 movie replica workflow, #1 Ripslinger):**
  1. Built custom 3D-to-UV livery baker `tools/bake_ripslinger.py` mapping every UV pixel of `models/p51d.json` to exact 3D coordinates + geometric face normals.
  2. Baked full 2048x2048 movie-accurate Ripslinger textures (`p51d-look1-t0..t4` + `-r` thumbnails) with glossy carbon-fiber black rear/wings/tail/gear/canopy, deep metallic racing green nose & spinner, carbon prop blades with green tips, twin cowl flames, diagonal checkers, organic fiery rear flames, unmirrored `13`/`RPX` on both sides, and port upper wingtip `#13`.
  3. Locked Ripslinger's emerald-green Pixar eyes dead-center on the front `windshield` mesh with a glossy carbon-black rear bubble canopy. Awaiting owner sign-off on Ripslinger before proceeding to the next original-roster aircraft.
- **Completed in v2 pass 5 (all 12 original *Planes* roster 3D-UV baked):**
  1. Built shared 3D-to-UV baking engine (`tools/uv_baker.py`) plus `tools/bake_batch_a.py` and `tools/bake_batch_bc.py` grounded in real movie stills and diecast photos.
  2. Baked 2048x2048 movie-accurate UV liveries for Dusty, Fire Dusty, Bulldog (authentic Union Jack + solid red wings/nacelles), distinct color-inverted Ned & Zed twins (no cowl checkers), Echo & Bravo (tactical grey, black/yellow Jolly Wrenches twin tails, Echo red bandana brow), Skipper Riley (Jolly Wrenches WWII Corsair), El Chupacabra (scalloped red/white wings), Ishani (sunrise gradient + gold filigree), Rochelle (pearl white + rose-pink rear + maple leaves), Leadbottom (bronze-olive fuselage + silver cowl + yellow wings), and Franz (mint-turquoise + cream two-tone).
  3. Visually verified all 12 original-roster aircraft in live Chrome renders; all newer/custom owner aircraft remain untouched.
- **Completed in v2 pass 6 (Audio cleanup, Performance optimization, Character-first naming, Age-4 learning & menu cleanup):**
  1. Removed pitch-warping `playbackRate` stretching (`opt.slow` 0.7x in Letter Race, `rate: .86` in Word Launch), added `?debug` console warning on `deviceSay()` fallback, and added English learning-clip coverage check to `tools/test/check-static.mjs`.
  2. Downscaled baked hangar textures to 1024x1024 and race-copy textures (`*-r.jpg`) to 512x512 (-4.85 MB disk, 4x-16x less VRAM); reduced `lfGrandstand` from 4x to 1 hero finish grandstand; pre-warmed `conf3dEnsure()` during course load with a pre-allocated 140-particle pool; disabled duplicate 2D `drawConfetti` when `CONF3D.on` is active; removed forced synchronous `offsetWidth` reflow in `celebrate()`; added 2-course LRU eviction with explicit `courseFree()` disposal on `rCourses`.
  3. Flipped hangar picker cards, hangar header (`#pickName`/`#pickChar`), and race-roster picker cards to lead with `def.character` and show `def.short` as muted subtitle while keeping full Build Ruler aviation vocabulary intact.
  4. Tuned Age-4 learning and menus: Number Race auto-level cap at Level 8 (Levels 9-12 behind Grown-Up toggle) and 5-streak auto-leveling; Letter Race respects Capitals-only on Level 5, gates Level 8 behind Grown-Up, shows words on Levels 7+ until 3 first-try right answers and reveals immediately on a miss, and highlights target letter slots; Say It restores gentle contrast feedback on misses; hid Control Tower, Radio Out, Sky City, and Spanish behind a Grown-Up Options toggle in the Learn sheet.
- **Completed in v2 pass 7 (Imported Otto / BV 141 from `planes-hangar@d5041b0`):**
  1. Imported Otto (`bv141`) procedural 3D model, 8 build steps, win show, Sky City traffic, `models/field/meta.json`, `tools/content/bv141/*`, `tools/tts/*`, and 14 updated `vo/*.mp3` packs cleanly with zero overlap against v2 audio packs.
  2. Merged Otto's 803 recorded voice lines into `vo/index.json` (20,365 clips), `vo/index-en.json` (12,038 clips), and `vo/index-es.json` (8,327 clips). Verified via `npm run test:static` (0 failures) and headless Chrome render.
- **Completed in v2 pass 8 (Imported Sir Loops-a-Lot / Hawk T1 from `5c825fe` & upgraded `bv141` + `hawk` eyes/mouth):**
  1. Imported BAE Systems Hawk T1 (`hawk`, renamed to `Red Arrow` with re-recorded EN/ES voice packs from `7f0f6d1`), `gfxHawk` Red Arrows livery, Tornado win show, `models/field/meta.json`, `tools/content/hawk/*`, `tools/tts/*`, and updated `vo/*.mp3` packs; merged into `vo/index.json` (21,144 clips), `vo/index-en.json` (12,436 clips), and `vo/index-es.json` (8,708 clips).
  2. Added `bv141` and `hawk` to `CHAR_EYES` and `DEFAULT_EYEJOIN` with tuned `shieldK` and `mouthK`, verified in headless Chrome.
- **Completed in v2 pass 9 (Ported Gunnar Viking & Sun Wing from `3115a44c` / `63501969` & upgraded to V2 visual standard):**
  1. Ported `extra` (Gunnar Viking, Extra 300) and `jung` (Sun Wing, Bücker Jungmeister) models, build steps, win shows, Sky City traffic, `models/field/meta.json`, `tools/content/gunnar-sunwing/*`, `tools/tts/*`, and 18 updated `vo/*.mp3` packs; merged into `vo/index.json` (22,632 clips), `vo/index-en.json` (13,198 clips), and `vo/index-es.json` (9,434 clips).
  2. Upgraded both to V2 Disney *Planes* (2013) visual standard via `GFX_RACER_IDS`, `gfxRacer`, `gfxRacerWing`, `DEFAULT_GLASS`, `DEFAULT_EYEJOIN`, and `CHAR_EYES`, verified in headless Chrome (hangar + race views, 0 errors).
- **Deferred to follow-up pass:** `.json` to `.glb` model compression, splitting `index.html` into native ES modules, and full 64-96 kbps / 44.1 kHz neural TTS re-recording of legacy Kokoro teaching packs (`en-lt1..lt5`, `en-words`, `en-wf1..wf6`).
