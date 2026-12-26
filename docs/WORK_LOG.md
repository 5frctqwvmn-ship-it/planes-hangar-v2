# Work Log

## 2026-11-27 — Bootstrap `planes-hangar-v2` and durable handoff docs
- **Goal:** Create a standalone public comparison repo (`5frctqwvmn-ship-it/planes-hangar-v2`) with GitHub Pages enabled and initialize `AGENTS.md`, `docs/handoff/*`, and `docs/WORK_LOG.md`.
- **Files changed:** `AGENTS.md`, `docs/handoff/00_START_HERE.md`..`10_OPEN_QUESTIONS.md`, `docs/WORK_LOG.md`.
- **What changed:** Cloned `planes-hangar@c1e5dfb`, created public repo `planes-hangar-v2`, enabled GitHub Pages (`https://5frctqwvmn-ship-it.github.io/planes-hangar-v2/`), and wrote baseline handoff docs.
- **Verification result:** `npm run test:static` passed (0 failures, 1 pre-existing warning on EN-only UI keys).
- **Risks:** None; original `planes-hangar` repo is untouched.
- **Next step:** Phase 1 — fix `raceAgain0`, `showResults`, `lnTouchTap`, and course GPU memory LRU; verify with `test:static` and smoke test.

## 2026-11-27 — Phase 1–4: Runtime fixes, movie-style grandstands + 3D confetti, natural English Word Launch TTS, and 5-character livery & English voice upgrades
- **Goal:** Ship the first complete comparison build on `planes-hangar-v2` covering known bug fixes, paired start/finish grandstands with 3D start/finish confetti cannons, natural English pronunciation breakdowns in Word Launch, language-split VO manifests, and upgraded liveries + English character voice lines for Rochelle, Ishani, Bulldog, El Chupacabra, and Ripslinger.
- **Files changed:** `index.html`, `tools/test/smoke.mjs`, `vo/index.json`, `vo/index-en.json`, `vo/index-es.json`, `vo/en-wl-nat.mp3`, `vo/en-pv-ff_siwis-bonanza-v2.mp3`, `vo/en-pv-hf_alpha-longez-v2.mp3`, `vo/en-pv-bm_george-dh88-v2.mp3`, `vo/en-pv-em_alex-geebee-v2.mp3`, `vo/en-pv-xm_rip-p51d-v2.mp3`, `models/bonanza-look1-t0*.jpg`, `models/longez-look1-t0*.jpg`, `models/dh88-look1-t0*.jpg`, `models/geebee-look1-t0*.jpg`, `models/p51d-look1-t{0,1,2}*.jpg`, `docs/WORK_LOG.md`, `docs/handoff/01_PROJECT_STATE.md`, `docs/handoff/06_KNOWN_ISSUES.md`, `docs/handoff/08_GIT_HISTORY_SUMMARY.md`.
- **What changed:**
  - Fixed `showResults` 2600 ms timer cancellation (`RACE.resTimer`) and `raceAgain0` async cancellation guard (`RACE.run` / `RACE.on`), and removed both `known` flags from `tools/test/smoke.mjs`.
  - Batched DOM reads before writes in `lnTouchTap`.
  - Split `vo/index.json` into `vo/index-en.json` (819 KB) and `vo/index-es.json` (634 KB), updating `voIndex(L)` to load only the active language manifest on startup.
  - Upgraded `lfGrandstand` to place paired grandstands on both sides of the finish straight and paired start-line grandstands along the takeoff straight, with confetti cannon pedestals and a single-draw-call `CONF3D` InstancedMesh 3D confetti burst on race GO (`raceBegin`) and finish (`celebrate`).
  - Overhauled English Word Launch (`wlModel`): always models the real whole word clearly first, plays single-utterance natural syllable-paced Gemini 3.8 Flash (`erinome`) breakdowns from `vo/en-wl-nat.mp3` (94 multi-syllable words) instead of stitched isolated schwa clips, eliminates fake `"puh"`/`"kuh"`/`"chuh"`/`"tuh"`/`"duh"` clips on 1-syllable cluster/final words, and blends back into the normal whole word.
  - Added 70 new English character voice lines (14 each) via Gemini 3.8 Flash TTS for Rochelle (`sulafat`), Ishani (`aoede`), Bulldog (`algenib`), El Chupacabra (`fenrir`), and Ripslinger (`alnilam`), all encoded to exact CBR 32 kbps 24 kHz mono MPEG-2 Layer III and verified against `voParse`.
  - Upgraded character livery textures for all 5 priority racers (including fixing El Chupacabra's asymmetric one-sided green bug and switching Ishani from purple to saffron orange) and set `look1` as their default look via `DEFAULT_LOOK`. All custom/new owner characters were left untouched.
- **Verification result:** `npm run test:static` passed (0 failures, 19,577 clips across 250 packs); all 6 new MP3 packs passed `voParse` frame-table verification; all 5 upgraded texture atlases visually inspected. Browser render + GitHub Pages live verification next.
- **Risks:** Heavy `.json` to `.glb` mesh conversion and `index.html` ES-module split deferred to a follow-up pass so this comparison build stays low-risk and immediately playable.
- **Next step:** Verify live GitHub Pages deployment and inspect rendered 3D views of the 5 upgraded aircraft + grandstands/confetti in a browser.

## 2026-11-27 — Visual replica pass: opaque windshields, joined windshield eyes, and movie-accurate character graphics for all 5 priority racers
- **Goal:** Fix transparent windshields, restore windshield-mounted joined eyes, and add full movie-accurate character graphics (stripes, flames, maple leaves, lotus scrollwork, Union Jack accents, Mexican tricolore + yellow border, racing numbers 13/22/6/11/5, and El Chupacabra's green/yellow cape) for Ripslinger, Rochelle, Ishani, Bulldog, and El Chupacabra, verified via real 3D browser screenshots.
- **Files changed:** `index.html`, `models/dh88-look1-t0.jpg`, `models/dh88-look1-t0-r.jpg`, `docs/WORK_LOG.md`, `docs/handoff/01_PROJECT_STATE.md`, `docs/handoff/08_GIT_HISTORY_SUMMARY.md`.
- **What changed:**
  - Updated `PAINT_BODY` shader so `pGlass > 0.5 && paintMix <= 0.5` renders solid opaque painted windshields behind windshield eyes even on texture looks.
  - Enabled `faceEyes: 'shield'`, `DEFAULT_GLASS`, `DEFAULT_EYEJOIN`, `DEFAULT_FACE` (`racer` for Ripslinger and El Chupacabra), and `DEFAULT_CAPE` (green/yellow for El Chupacabra) for the 5 priority aircraft.
  - Restricted windshield-eye raycasting (`gm`) to prefer `groups.cab` and added steeper canopy fallback angles, fixing Bulldog's nose-headlight eye misplacement and Ishani's missing canopy eye spot.
  - Added `gfxRacer` and `gfxRacerWing` procedural graphics in `gfxDraw` (keeping opaque windshields clean white in `gfxKinds`) for Ripslinger (`#13`), Rochelle (`#22`), Ishani (`#6`), Bulldog (`#11`), and El Chupacabra (`#5`).
  - Removed the old `34` tail badge from `models/dh88-look1-t0.jpg`.
- **Verification result:** `npm run test:static` passed (0 failures). Visually inspected real 3D Chrome renders of all 5 aircraft (`p51d`, `bonanza`, `longez`, `dh88`, `geebee`) confirming opaque windshields, properly placed joined windshield eyes, crisp character graphics, and unobstructed racing numbers.
- **Risks:** None; custom/new owner aircraft untouched.
- **Next step:** Confirm GitHub Pages deployment and CI smoke test pass, then await owner review.

## 2026-11-27 — Pixar-style windshield eyes (`CHAR_EYES`) and full 12-plane original *Planes* roster livery upgrade
- **Goal:** Replace the thick black-bordered pill/goggle windshield eyes with sculpted Pixar-style character eyes (`CHAR_EYES`), and expand bespoke procedural character liveries (`gfxRacer` / `gfxRacerWing`) beyond Design Studio stickers to the entire original *Planes* (2013) roster (Dusty, Fire Dusty, Skipper, Ripslinger, Bulldog, El Chupacabra, Ishani, Rochelle, Leadbottom, Ned & Zed, Echo & Bravo, Franz) while leaving all custom/new owner aircraft untouched.
- **Files changed:** `index.html`, `docs/WORK_LOG.md`, `docs/handoff/01_PROJECT_STATE.md`, `docs/handoff/06_KNOWN_ISSUES.md`, `docs/handoff/08_GIT_HISTORY_SUMMARY.md`.
- **What changed:**
  - Replaced the flat black-outlined pill eye look in `drawEyesJoined` with a custom `CHAR_EYES` Pixar windshield-eye renderer featuring character-colored sculpted upper eyelids, glossy radial-shaded irises matched to each character's movie eye color, catchlights, curved feminine lashes for Rochelle and Ishani, and a subtle windshield gasket rim.
  - Enabled `faceEyes: 'shield'`, `DEFAULT_LOOK`, `DEFAULT_GLASS`, `DEFAULT_EYEJOIN`, `DEFAULT_FACE`, and custom procedural `gfxRacer`/`gfxRacerWing` liveries for all 12 original-roster aircraft: `dromader` (Dusty #7), `dromaderf` (Fire Dusty #7), `f4u` (Skipper), `p51d` (Ripslinger #13), `dh88` (Bulldog #11), `geebee` (El Chupacabra #5), `longez` (Ishani #6), `bonanza` (Rochelle #22), `stearman` (Leadbottom), `cap10` (Ned & Zed #00), `f18` (Echo & Bravo), and `aerocar` (Franz).
  - Visually inspected all 12 aircraft in headless Chrome, then tuned three alignment details: centered Dusty/Fire Dusty's `#7` badge vertically (`Y(.36)`, `H*.21`), increased Ripslinger's windshield eye scale/framing (`shieldK:{size:1.38, fwd:.25, up:-.10}`), and raised/enlarged Leadbottom's windscreen eyes (`shieldK:{size:1.75, fwd:.65, up:.35}`) so they read clearly beneath the biplane upper wing.
- **Verification result:** `npm run test:static` passed (0 failures). Real 3D Chrome screenshots verified for all 12 original-roster aircraft, including re-verification of Dusty, Ripslinger, and Leadbottom after alignment tuning.
- **Risks:** None; custom/new owner aircraft remain untouched.
- **Next step:** Push commit, verify GitHub Actions Playwright smoke test and live GitHub Pages deployment, and report itemized QA to the owner.

## 2026-11-27 — Ripslinger (`p51d`) 1:1 movie-reference 3D-UV livery rebuild
- **Goal:** Follow the owner's plane-by-plane review workflow starting with Ripslinger (`p51d`). Pull real movie stills and top-down diecast reference photos of Ripslinger from *Planes* (2013), build a custom 3D-to-UV texture baker (`tools/bake_ripslinger.py`), and rebuild Ripslinger's colors, carbon-black proportions, flames, diagonal checkers, `#13` / `RPX` decals, spinner, prop blades, rear canopy, and windshield eyes to match the movie closely.
- **Files changed:** `tools/bake_ripslinger.py`, `models/p51d-look1.json`, `models/p51d-look1-t{0,1,2,4}.jpg`, `models/p51d-look1-t{0,1,2,4}-r.jpg`, `models/p51d-look1-t3.png`, `index.html`, `docs/WORK_LOG.md`, `docs/handoff/01_PROJECT_STATE.md`, `docs/handoff/07_FILE_MAP.md`, `docs/handoff/08_GIT_HISTORY_SUMMARY.md`.
- **What changed:**
  - Created `tools/bake_ripslinger.py` to rasterize every triangle of `models/p51d.json` into a 2048x2048 UV-space 3D G-buffer `(X, Y, Z, geometric face normal, part_id)` and bake distortion-free movie-accurate artwork while preserving original Mustang rivet/panel lines.
  - Rebuilt Ripslinger's color balance to match the film (~65% glossy carbon-fiber black with subtle woven twill across rear fuselage, wings, horizontal/vertical tail, and landing gear; deep metallic racing green nose cowl and matching green spinner; carbon-black contra-rotating blades with emerald-green tips; carbon-black canopy frame).
  - Painted twin fiery orange-yellow hood/cowl flames on both nose cheeks, diagonal green-and-black racing checkers behind the cockpit wrapping onto both inner wing roots, interlocking multi-tongued fiery rear fuselage flames, tail fin flame with green cap, readable left-to-right `13` and `RPX` on both sides, and bold fiery-orange `13` on the port upper wingtip only.
  - Updated `index.html`: removed `p51d` from flat `GFX_RACER_IDS` overlay, included `windshield` in `p51d`'s `cab` regex so windshield eyes lock dead-center on the front windshield pane (`shieldK:{size:1.30, fy:.52}`), shaded Ripslinger's rear `canopy` mesh glossy carbon-black while keeping the front `windshield` white behind his eyes, and switched `CHAR_EYES.p51d` to movie-accurate emerald-green irises under heavy dark-green scowling eyelids.
- **Verification result:** `npm run test:static` passed (0 failures). Visually inspected 4 distinct 3D Chrome angles (3/4 starboard, front 3/4 face close-up, high top-down, and port 3/4) confirming centered windshield eyes, dark rear canopy, unmirrored `13`/`RPX` on both sides, port wingtip `#13`, and balanced carbon-black/green proportions.
- **Risks:** None; no other aircraft were modified in this pass.
- **Next step:** Push to GitHub Pages and await owner sign-off on Ripslinger before applying the 3D-UV baking pipeline to Dusty, Bulldog, Ned & Zed, Echo & Bravo, and the remaining original-roster characters.

## 2026-11-27 — Full 3D-UV movie-reference livery rebuild for all remaining 11 original *Planes* roster characters
- **Goal:** Following owner approval of Ripslinger (`d82d260`), apply the same movie-reference 3D-to-UV baking pipeline to all remaining 11 original *Planes* (2013) roster aircraft (Dusty, Fire Dusty, Bulldog, Ned & Zed, Echo & Bravo, Skipper Riley, El Chupacabra, Ishani, Rochelle, Leadbottom, and Franz), leaving all newer/custom owner aircraft untouched.
- **Files changed:** `tools/uv_baker.py`, `tools/bake_batch_a.py`, `tools/bake_batch_bc.py`, `models/dromader-look{1,2}-t1*.jpg`, `models/dh88-look1-t0*.jpg`, `models/cap10-look1-t0*.jpg`, `models/cap10-zed-t0*.jpg`, `models/f18-look2.json`, `models/f18-look2-t{0,1,2}*.jpg`, `models/f4u-look1.json`, `models/f4u-look1-t{2,3,4}*.jpg`, `models/geebee-look1-t0*.jpg`, `models/longez-look1-t0*.jpg`, `models/bonanza-look1-t0*.jpg`, `models/stearman-look1-t0*.jpg`, `models/aerocar-look1-t0*.jpg`, `index.html`, `docs/WORK_LOG.md`, `docs/handoff/01_PROJECT_STATE.md`, `docs/handoff/07_FILE_MAP.md`, `docs/handoff/08_GIT_HISTORY_SUMMARY.md`.
- **What changed:**
  - Created shared 3D-to-UV baking library `tools/uv_baker.py` and character bakers `tools/bake_batch_a.py` and `tools/bake_batch_bc.py`, grounded in real movie stills and diecast reference photos for every character.
  - **Dusty (`dromader-look1`) & Fire Dusty (`dromader-look2`):** Bright racing-orange upper fuselage/nose/roof/tail/wing leading edges with white lower body/wings, sky-blue swoop stripe, white tail `#7`, and `#7` roundels; Fire Dusty uses deep Fire & Rescue red-orange, black-and-white swoop stripe, and white `07` tail marking.
  - **Bulldog (`dh88-look1`):** Solid glossy British racing-red wings, twin engine nacelles, and spinners; deep Royal Navy Blue fuselage with an authentic British Union Jack flag wrapping across his nose and forward fuselage, silver belly, royal-blue nose cap (`nez`), and `#11` roundels.
  - **Ned & Zed (`cap10-look1` & `cap10-zed`):** Removed bogus cowl checkers and built distinct color-inverted Team RPX twin textures (Ned: bright green nose/spinner/wheel pants + pure white wings; Zed: pure white nose with black racing stripe + bright green wings + black wheel pants), wired in `twinPaint` via `ImageBitmap` width check so both twins display their distinct liveries and matching eyelid colors side-by-side.
  - **Echo & Bravo (`f18-look2`):** Tactical U.S. Navy matte gunship grey fuselage and wings (`t0`/`t1`), dark charcoal radome, `113` nose markings, U.S. Navy star-and-bar, matte jet-black twin vertical tails with bright yellow tips and white Jolly Wrenches skull-and-crossed-wrenches emblems (`t2`), and Echo's signature crimson-red Jolly Wrenches bandana rendered across both the canopy frame and upper windshield brow (`CHAR_EYES.f18`).
  - **Skipper Riley (`f4u-look1`):** Added `f4u` to `LOOKS` and `DEFAULT_LOOK`; WWII Navy sea-blue upper body, pale blue belly, bright yellow vertical tail cap, white Jolly Wrenches skull-and-wrenches emblem, bold white `7`, U.S. Navy star-and-bar, and yellow-tipped prop blades.
  - **El Chupacabra (`geebee-look1`):** Fiery crimson cowl with gold/black ring, pointed red lightning flash with gold star, white mid-body, Mexican green rear spine & eyelids, bold red-and-white scalloped wings and wheel pants, `#5` roundel, and green/gold cape.
  - **Ishani (`longez-look1`):** Smooth golden-yellow to saffron-orange to Indian crimson sunrise gradient, gold lotus/henna filigree ribbons on fuselage and wings, and green `#6` markings.
  - **Rochelle (`bonanza-look1`):** Pearl-white front fuselage and main wings sweeping into a rose-pink rear fuselage and V-tail, crisp red Canadian maple leaves with white outlines, and white `22`.
  - **Leadbottom (`stearman-look1`):** Vintage bronze-olive fuselage with brushed-aluminum nose cowl, yellow/red vintage side stripe, and vibrant golden-yellow biplane wings.
  - **Franz (`aerocar-look1`):** Classic 1950s pastel mint-turquoise body and wings with warm cream lower side panels and chrome trim molding.
  - Retired the temporary flat `GFX_RACER_IDS` overlay set (`new Set([])`) now that all 12 original-roster aircraft use 2048x2048 3D-UV baked textures.
- **Verification result:** `npm run test:static` passed (0 failures). Rendered and visually inspected all 11 newly baked characters in headless Chrome, catching and fixing two wiring defects during QA (Zed's `ImageBitmap` texture swap check and adding `f4u` to `LOOKS`) and re-verifying both renders cleanly.
- **Risks:** None; all custom/new owner aircraft remain untouched.
- **Next step:** Push to GitHub Pages, confirm deploy and CI smoke test pass, and await owner feedback on the full original roster.

## 2026-11-28 — Performance optimization, playbackRate removal, character-first naming, and Age-4 learning/menu cleanup
- **Goal:** Eliminate finish-line stutter and beat v1 performance, remove pitch-warping `playbackRate` stretching and add English VO coverage checks, enforce character-first naming across all pickers/headers, and tune Age-4 learning difficulty and menu clutter behind a Grown-Up toggle.
- **Files changed:** `index.html`, `tools/test/check-static.mjs`, 21 hangar textures (`models/*-look*-t*.jpg` -> 1024x1024), 23 race textures (`models/*-r.jpg` -> 512x512), `docs/WORK_LOG.md`, `docs/handoff/01_PROJECT_STATE.md`, `docs/handoff/06_KNOWN_ISSUES.md`, `docs/handoff/08_GIT_HISTORY_SUMMARY.md`.
- **What changed:**
  - **Audio:** Removed `opt.slow` (0.7x) and `rate: .86` playbackRate stretching, added `?debug` console warning on `deviceSay()` fallback, and added check #4 in `tools/test/check-static.mjs` verifying `vo/index-en.json` packs and core English learning lines.
  - **Performance:** Downscaled baked hangar textures to 1024x1024 and race-copy textures to 512x512 (-4.85 MB disk); reduced `lfGrandstand` to 1 hero finish grandstand; pre-warmed `conf3dEnsure()` on course load with a pre-allocated 140-particle pool; skipped duplicate 2D `drawConfetti` when `CONF3D.on` is active; replaced forced `offsetWidth` reflow in `celebrate()` with `requestAnimationFrame`; added 2-course LRU eviction calling `courseFree()` on `rCourses`.
  - **Character-first naming:** Updated hangar picker cards, `#pickName`/`#pickChar` header, `hangarNames()`, and race-roster picker cards to lead with `def.character` and show `def.short` as secondary subtitle (Build Ruler vocabulary untouched).
  - **Age-4 learning & menu cleanup:** Capped Number Race auto-leveling at Level 8 (Levels 9-12 behind Grown-Up toggle) and bumped streak to 5; updated Letter Race to respect Capitals-only on Level 5, gate Level 8 behind Grown-Up, show words on Levels 7+ until 3 first-try right answers and reveal on 1 miss, and underline target letter slots; restored gentle contrast feedback on Say It misses; moved Control Tower, Radio Out, Sky City, and Spanish behind a Grown-Up Options toggle in the Learn sheet.
- **Verification result:** `npm run test:static` passed (0 failures). Headless Chrome profiling (`v2-after` vs `v1-baseline`): race load 10,726 ms vs 10,981 ms, finish avg frame 1,758.5 ms vs 2,030.5 ms (-13.4%), finish worst/p99 frame 5,399.8 ms vs 6,099.8 ms (-11.5%), GPU geometries 271 vs 351 (-22.8%), GPU textures 62 vs 69 (-10.1%).
- **Risks:** Full neural TTS re-recording of legacy Kokoro teaching packs (`en-lt1..lt5`, `en-words`, `en-wf1..wf6`) at 64-96 kbps / 44.1 kHz and removal of dead `?classic=` builders remain queued for a dedicated follow-up pass.
- **Next step:** Push to `main`, confirm GitHub Pages deployment and CI smoke test pass, and review with owner.

## 2026-12-05 — Imported Otto (Blohm & Voss BV 141) from original repo (`d5041b0`)
- **Goal:** Import the new BV 141 character Otto (procedural 3D model, 8 build steps, 803 EN/ES voice lines, banter, win show, Sky City traffic, and `tools/tts/*`) from `5frctqwvmn-ship-it/planes-hangar@d5041b0` into `planes-hangar-v2` without clobbering any v2 optimizations or audio packs, and review the imported code.
- **Files changed:** `index.html`, `models/field/meta.json`, `tools/content/bv141/*`, `tools/tts/*`, 14 updated `vo/*.mp3` packs, `vo/index.json`, `vo/index-en.json`, `vo/index-es.json`, `docs/WORK_LOG.md`, `docs/handoff/01_PROJECT_STATE.md`, `docs/handoff/08_GIT_HISTORY_SUMMARY.md`.
- **What changed:**
  - Applied `d5041b0` cleanly to `index.html` (+146/-14 lines) with zero conflicts.
  - Copied the 14 updated MP3 packs (zero overlap with v2's `en-wl-nat` or 5 priority character packs) and merged all 4,140 updated clip entries into `vo/index.json`, `vo/index-en.json` (12,038 clips), and `vo/index-es.json` (8,327 clips).
- **Verification result:** `npm run test:static` passed (0 failures, 20,365 total clips across 250 packs). Rendered Otto in headless Chrome confirming clean 3D geometry, window-mounted eyes, and `Otto / BV 141` character-first header.
- **Risks:** Minor visual notes from code review: main wheel tires dip slightly into the hangar floor plane, and the `#h1` info card still leads with `d.name` (`Blohm & Voss BV 141`) while the top-left picker pill leads with `Otto`.
- **Next step:** Push to `main` and deploy to GitHub Pages; await owner decision on whether to tweak Otto's wheel clearance or info-card heading.

## 2026-12-06 — Imported Sir Loops-a-Lot (BAE Systems Hawk T1) from `5c825fe` & upgraded Pixar eyes/mouth on both `bv141` and `hawk`
- **Goal:** Import the Red Arrows BAE Hawk T1 (`hawk`) and all its files/audio from `5frctqwvmn-ship-it/planes-hangar@5c825fe` into `planes-hangar-v2`, visually inspect it, and upgrade both `bv141` (Otto) and `hawk` (Sir Loops-a-Lot) to the v2 `CHAR_EYES` joined Pixar windshield-eye standard.
- **Files changed:** `index.html`, `models/field/meta.json`, `tools/content/hawk/*`, `tools/tts/*`, 16 updated `vo/*.mp3` packs, `vo/index.json`, `vo/index-en.json`, `vo/index-es.json`, `docs/WORK_LOG.md`, `docs/handoff/01_PROJECT_STATE.md`, `docs/handoff/08_GIT_HISTORY_SUMMARY.md`.
- **What changed:**
  - Merged `5c825fe` (`buildHawk`, `gfxHawk` Red Arrows flash/ROYAL AIR FORCE/roundels/Union Flag, 8 build steps, Tornado win show, Angel/Bulldog banter, Sky City traffic) cleanly into `index.html`, keeping `HAWK.name = 'Sir Loops-a-Lot'` per owner's request to hold off on renaming until new voice lines are generated.
  - Copied the 16 updated MP3 packs (zero overlap with v2 packs) and merged all 4,521 updated clip entries into `vo/index.json` (21,144 clips), `vo/index-en.json` (12,436 clips), and `vo/index-es.json` (8,708 clips).
  - Added `bv141` (sage-green lids, emerald irises) and `hawk` (crimson-red lids, blue irises) to `CHAR_EYES` and `DEFAULT_EYEJOIN`, with tuned `shieldK:{size:1.28, fwd:.35, up:.12}` and `mouthK:1.12`.
- **Verification result:** `npm run test:static` passed (0 failures). Visually inspected both Otto (`bv141`) and Sir Loops-a-Lot (`hawk`) in headless Chrome confirming joined Pixar windshield eyes, mouths, and Red Arrows markings.
- **Risks:** None; ready to pull in renamed Red Arrow voice lines whenever the owner generates them.
- **Next step:** Push to `main` and deploy to GitHub Pages.

## 2026-12-06 — Merged Red Arrow rename & re-recorded voice packs (`7f0f6d1`)
- **Goal:** Pull commit `7f0f6d1` from `5frctqwvmn-ship-it/planes-hangar` renaming Sir Loops-a-Lot to Red Arrow along with all re-recorded EN/ES voice packs.
- **Files changed:** `index.html`, `tools/content/hawk/angel.json`, `tools/content/hawk/talk.json`, `tools/tts/lines-hawk.json`, 14 updated `vo/*.mp3` packs, `vo/index.json`, `vo/index-en.json`, `vo/index-es.json`, `docs/WORK_LOG.md`, `docs/handoff/01_PROJECT_STATE.md`, `docs/handoff/08_GIT_HISTORY_SUMMARY.md`.
- **What changed:** Updated `HAWK.name` to `'Red Arrow'`, applied all renamed dialogue lines in `index.html`, copied the 14 re-recorded MP3 packs, and merged all 4,267 updated clip entries into `vo/index.json`, `vo/index-en.json`, and `vo/index-es.json`.
- **Verification result:** `npm run test:static` passed (0 failures, 21,144 total clips across 250 packs, 12,436 English clips).
- **Risks:** None.
- **Next step:** Push to `main` and deploy to GitHub Pages.

## 2026-12-08 — Ported Gunnar Viking (`extra`) and Sun Wing (`jung`) from V1 (`3115a44c`, `63501969`) & upgraded both to V2 Disney *Planes* visual standard
- **Goal:** Port commits `3115a44c` and `63501969` from `5frctqwvmn-ship-it/planes-hangar` into `planes-hangar-v2` (models, build steps, win shows, dialogue, 18 updated voice packs, 1,543 new EN/ES lines) and upgrade Gunnar Viking (`extra`, Sweden #12) and Sun Wing (`jung`, China #8) to V2's procedural livery, opaque painted windshield, and `CHAR_EYES` standard.
- **Files changed:** `index.html`, `models/field/meta.json`, `tools/content/gunnar-sunwing/*`, `tools/tts/README.md`, `tools/tts/lines-gunnar-sunwing.json`, `tools/tts/voices-gunnar-sunwing.json`, 18 updated `vo/*.mp3` packs, `vo/index.json`, `vo/index-en.json`, `vo/index-es.json`, `docs/WORK_LOG.md`, `docs/handoff/01_PROJECT_STATE.md`, `docs/handoff/07_FILE_MAP.md`, `docs/handoff/08_GIT_HISTORY_SUMMARY.md`, `docs/handoff/09_NEXT_AGENT_PROMPT.md`.
- **What changed:**
  - Applied `git diff 7f0f6d12..3115a44c -- index.html` cleanly with 0 rejects, copied all 18 updated MP3 packs (zero overlap with V2-only packs), and merged all 1,543 new lines into `vo/index.json` (22,632 clips / 250 packs), `vo/index-en.json` (13,198 clips / 139 packs / 94 natural Word Launch clips), and `vo/index-es.json` (9,434 clips).
  - Upgraded Gunnar Viking (`extra`, Sweden #12) with rich Swedish yellow base (`0xe6aa06`), royal blue gear/wheel pants (`0x143a82`), sweeping blue/white mid-fuselage stripe, Swedish Nordic cross tail fin, bold `#12` on fuselage & tail, blue/white wingtips & leading edges, opaque windshield, and yellow-lid `CHAR_EYES`.
  - Upgraded Sun Wing (`jung`, China #8) with golden-yellow base (`0xeab008`), crimson radial cowl & struts, dark prop blades, sweeping crimson/gold sunburst stripe, red/black checkered tail fin & wingtips, crimson `#8` in cream roundel on fuselage & wings, opaque windshield, and red-lid feminine `CHAR_EYES`.
- **Verification result:** `npm run test:static` passed (0 failures, exact target clip counts). Verified both `extra` and `jung` in headless Chrome across hangar and Farmfield Classic race views with 0 console/page errors.
- **Risks:** None.
- **Next step:** Confirm GitHub Pages deployment at `https://5frctqwvmn-ship-it.github.io/planes-hangar-v2/`.

## 2026-12-15 06:00 UTC | Recover local history
Add progress.html and update file map. Read only hangar-pgq, summarize first answers and export JSON. Static passed; HTTP Chromium synthetic retry excluded and two events downloaded. Shared origin may mix versions. Next: verify on iPhone before personalization.

## 2026-12-15 06:01 UTC | Preview only
index.html and project state: five-card Word Pilot with recorded prompts, replay and progressive missing letters/building. Optional soft shadows or reduced pixel/shadow budget. Static passed; Chromium 390x844 opened first soft-mode card. No device timing or audio review yet. Next: check play history, benchmark and get approval before promotion.






## 2026-12-15 19:35 UTC | Integration preview, renderer and profiling

- Compared both remote heads. No merge needed. Read 00 through 10, prior log and owner-supplied studio reference. Added tools/test/probe.cjs, tools/test/hawk.cjs, optional CHROME in tools/test/smoke.mjs, evidence in docs/qa and docs/handoff/11_INTEGRATION.md.
- index.html adds Red Arrow physical paint, canopy, rim geometry, corrected seats and contact shadow, with a reversible comparison. Fixed the information heading, saved learning gates and letter event values. Profiled capped physics timing and cache eviction. Added sustained overload response and bounded, shared-resource-aware course retention.
- Static passed with existing translation warning. Inspected both sides, top, front, cockpit, wheels and quarter views. Quarter view rose from 78 calls and 37,507 triangles to 82 and 39,237. Early benchmark simulation median 16.7 ms without drawing vs launch median 1,321.4 ms, frozen shadows 950.7 ms and DPR 0.6 342.3 ms. These are different phases on software GL. Smoke in progress. Next check mobile framing, run controlled repeats and implement local learning history. No device or owner sign-off.

## 2026-12-15 19:41 UTC | Fleet, crew and controls

- Updated index.html and tools/test/{probe,fleet,courses}.cjs. The current aircraft is first in setup even if it was a guest. Keep explicit picks and replace only guests on Random and Surprise Me. Sky City Sprint consumes stage drags without changing the automatic flight path. Its drag prompt is suppressed. The separate city showcase remains available.
- Retuned the existing paintable material path by surface, changed identified windows to opaque, kept white face backing and added lamps and visor detail to the original crew. Added a six-row spectator block per course. One draw per visible block, with eight vehicle variations, course colors and vertex animation. Existing front-row characters remain instanced. Limit pose work when far from the camera.
- First visual sweep identified a French window name, unrelated transparent parts and a shuttle capture outside the building. Matched the extra window names and shortened the test camera path. Tested all 26 entries, all 11 finish blocks, picker randomization, reopen and a Sky City pointer gesture. The city detail shot excludes the city backdrop. Review oblique crowd views and longer runs on a phone.

## 2026-12-15 19:46 UTC | Hangar and local storage

- Updated index.html, added learning.js. Smoothed Red Arrow's canopy and matching frames at hangar detail. Used darker sealed concrete and corrugated metal, added a shared contact texture for ordinary parked planes, retained a dedicated tire pattern for Red Arrow. The Original comparison isolates the Red Arrow finish within the revised environment.
- Updated visuals and timing evidence in docs/qa. A fixed quarter view measured 78 calls and 38,683 triangles with Original and 82 calls and 40,413 triangles with Enhanced. Interleaved interim measurements in repeat.txt show substantial software-renderer variability. A separate whole-build run will follow.
- Replaced the shared queue writer and session upload with a local versioned event journal. Imported legacy records without modifying them. Added per-skill aggregates, visible storage warnings and additive import. Verification covered two backup schemas and malformed data with synthetic sessions. A real device quota failure and large-scale retention remain open.

## 2026-12-15 19:51 UTC | Reading and audio

- Changed index.html, progress.html and learning.js. Added pilot.js, tools/test/learning.cjs and tools/test/teaching.cjs. Replaced the three-answer Word Pilot streak with separate skill histories. Added aircraft assembly, substitution, print matching, listening and short color instructions. A child can replay, skip and leave at any time. Letter Race weights weaker eligible positions. Removed the miss tone from letter and number answers.
- Five-card round and all activity families passed in Chromium, including retries, assisted answers, cancellation, quiet mode, synthetic level changes, additive restore and first-answer counts. Reviewed the parent view and corrected the legacy number label. Confirmed a whole-word clip scheduled from en-words. Checked 17,516 indexed English locations, 4,838 distinct generated teaching strings and 18 slice-vs-whole comparisons. No packs changed. Decoder results do not establish natural pronunciation. Phoneme blending, additional sentence variety and a new voice sample remain open.

## 2026-12-15 19:59 UTC | Review build and mobile measurement

- Added tools/test/{repeat,compare,flight,winner,meter}.cjs, updated tools/test/probe.cjs, docs/handoff/11_INTEGRATION.md, docs/handoff/01_PROJECT_STATE.md and docs/qa. In index.html skip hidden and Word Pilot background rendering and hide the comparison chip during assembly. The optional meter runs only with ?meter. No changes to the normal race frame cap.
- Published a separate owner-only review build with local vendor scripts and all game assets. The first push exceeded the host limit. Staged the same files in smaller batches. Browser reached the sign-in page. The hosted inspection did not cross the account gate. No production deploy.
- npm run test:static passed with the existing 27 untranslated UI keys. npm run test:smoke passed 12 of 12 before the optional meter and chip change. The second round trip added three geometries and no textures. The original winner test invoked a cargo-door hook. Retested via the actual Win show button and verified the active Hawk move. Static recheck and meter startup and quality reset passed. Full-build benchmark and final remote verification follow. No physical iPhone measurements or owner acceptance yet.

## 2026-12-15 20:01 UTC | Evidence and host verification

- Added docs/qa/README.md and capture sheets. Added tools/test/ablate.cjs for isolated draw checks, with results still pending. The owner-only full-asset release including the optional meter returned success. The site bundles the five matching vendor scripts, which the repository ordinarily pulls from CDNs. It uses a different origin from production. No automatic cross-origin transfer of saved settings, aircraft designs or learning records.
- Rechecked local static validation and the meter toggle. Confirm the previous-branch comparison and timer queries separately. Keep the integration branch isolated until owner review.

## 2026-12-15 20:05 UTC | Full-build timings and customization

- tools/test/ablate.cjs now waits for completion at diagnostic batch boundaries when DRAIN=1. Added tools/test/preferences.cjs and recorded docs/qa/{compare,scene,aa,timers}.txt and PERFORMANCE.md. The earlier timer window returned null results. Timed fixed scenes on SwiftShader favored lower internal resolution over removing scenery. Real launch mean fell 18.4% with reduced sharpness. Worst frame rose to 3.71 seconds. The earlier estimate of an order-of-magnitude gain remains unverified.
- Retrieved remote 29b013c and verified the tree against the tested integration. A synthetic color, face, finish toggles, saved quality and livery survived a reload. Saved caps and grown-up overrides passed. Next reproduce long tasks on device and test sustained memory pressure.

## 2026-12-15 20:09 UTC | Listening and teaching format

- Spot listening found leading sounds and weak consonants in some legacy recordings. Updated pilot.js to prefer selected existing teacher takes and keep the same voice on contrasts. Updated tools/test/learning.cjs to verify a preferred letter and actual scheduled teacher pack. The five-card and local data suite passed again.
- Added optional per-pack metadata handling in index.html and tools/test/teaching-format.cjs. A controlled 44.1 kHz MP3 previously decoded at 24 kHz. At 64 and 96 kbps tagged mono inputs now return 11,027 rather than 6,002 samples for 250 ms plus two guard samples. Both had a nonzero test signal with silent lead and tail. This is a synthetic decoder test. No new teaching recording, charge or bulk synthesis. Current packs and manifests are unchanged. Rechecked all generated English prompt groups and 18 slice comparisons. Static passed with the existing translation warning. Retest on iOS before introducing new packs.

## 2026-12-15 20:13 UTC | Final preview checks

- Updated docs/qa/README.md with the separate branch comparison, preference and audio checks and latest resource counts. The final private release including the optional decoder reported success. The deployed page requires owner sign-in. Interactive checks ran locally in Chromium.
- After the decoder changes npm run test:smoke passed all 12 checks in 223 seconds. The second round trip added 26 geometries and one texture, within threshold. Short runs cannot establish sustained memory stability. Next check the preview on iPhone, especially the slower aircraft switch, long launch frames, battery and crowd views, before considering production.

## 2026-12-15 20:52 UTC | Race startup and mobile load

- Reproduced the Sky City opening in the c3830ff preview. The first city audio request preceded return of the first composed frame by 1,853 ms in one 390 by 844 SwiftShader trace. The old loader came down before either pass. Sky City could defer resolution reductions until a camera cut. Only an idle parked aircraft and quiet results deliberately target 15 FPS.
- In index.html, prepare the launch and opening shots through the real scene and wait for GPU completion when supported. Reveal before releasing the race clock and sound. Skip covered work. Limit excess queued frames on touch Auto and Performance, avoid repeated parked shadows, and reduce the pixel and multisample budget. Meter now labels the phase, target and recent intervals.
- Static passed with one translation warning. Initial Sky City trace reached the reveal before both audio requests and a 20-interval launch without an exception. Tests use software rendering. Repeat cancellation, audio, low-power settings, film and graphics checks. Real iOS results remain unknown.

## 2026-12-15 20:55 UTC | Sky City rendering and opening instrumentation

- In index.html, bounds now follow the actual instanced tower segments. Touch Auto and Performance simplify window reflections and room detail on the sprint towers. Keep original fog, skyline, traffic and the garage artwork. Changed model greetings to wait one rendered frame and cancel if selection changes. Added a conditional instrument to tools/test/probe.cjs and tools/test/startup.cjs to check reveal, race clock and cancellation.
- A fixed software launch view at 0.9 pixel ratio was dominated by the city. Removing the city for diagnosis cut an approximately 660 ms frame to 15 ms, removing towers cut it to about 208 ms. Short timing batches with the revised tower path were about 530 ms. Initial six-racer test confirmed the clock and audio gate. Reviewed a portrait capture one second into takeoff. It showed a camera below deck level, hiding the racers. Correct the camera and verify again.

## 2026-12-15 21:02 UTC | Camera, pacing tests and private release

- index.html now films the front row from above the runway, prepares using the correct aspect ratio, resets preparation on context restore and keeps the meter in the fullscreen stage. Raised the race label in meter mode after a portrait capture showed an overlap. Updated tools/test/startup.cjs, added tools/test/pacing.cjs, docs/qa/SKY_START.md and three camera captures. Linked the report from docs/qa/README.md and docs/handoff/11_INTEGRATION.md.
- Reviewed the two and six aircraft captures. Passed the city opening audio order, clock and cancel tests in both layouts. Farmfield also passed startup and cancellation. Simulated pacing passed after fixing a missing raceQualityStart call in the test. Static passed with the existing translation warning. Final npm run test:smoke passed 12 of 12 in 193 seconds. Two race trips stayed inside the memory margin. Recheck over longer play.
- Owner-only deployment succeeded. Confirmed its sign-in screen, ran gameplay checks locally. One isolated Sky City trace had a 363.8 ms median launch interval versus 688.7 ms before. The loading card lasted 1.66 seconds longer while waiting for the picture. See the report for the changed view, reduced resolution, short software sample and limitations. Next check Auto and Performance on real iOS. Production remains untouched.

## 2026-12-15 21:33 UTC | Restore sharpness and refit the Hawk canopy

The owner rejected the pixelation in the touch preview and identified Red Arrow's cockpit as the shape problem. In index.html, separate the GPU queue from quality controls, restore MSAA and full shadow size, and keep Auto and Enhanced at a fixed pixel ratio through low frame rates. Reserve adaptive reductions and simplified tower windows for explicit performance settings. Keep the race warmup and camera fixes. Give the canopy a single crown, fit the rail to the fuselage, inset the cabin floor and locate windshield eyes from the glass tag even when opaque. Before edits, a fresh Enhanced launch put eyes on the nose, and touch Auto drew at 429 by 928 without AA on a simulated 390 by 844 DPR 3 viewport. Verification in progress. Check both launch paths, side seams, face placement and touch cost. Higher GPU load remains a risk.

First cockpit inspection at 21:34 UTC found the joined eye dome clipping through the new crown in the front view. In index.html, project the existing animated eye texture onto the Hawk's own section curve. Keep the other aircraft's placement logic, custom placement and material hooks intact. Inspect a fresh load again before release.

At 21:35 UTC, refine windshield UV proportions and sRGB tint in index.html. Add DPR control in tools/test/probe.cjs and replace the old expected loss of sharpness with assertions in tools/test/pacing.cjs and startup.cjs. Check actual WebGL output as well as simulated overload. Continue testing the opt-in Performance path separately.

At 21:36 UTC, adjusted index.html so the two iris centers follow the curved front pane without stretching over the apex. Use the same sRGB tint on the active racer. Earlier touch capture at DPR 3 reported 780 by 1688 with antialiasing. Recheck after the fit changes.

At 21:38 UTC, investigate unnecessary Sky City Sprint work in index.html. A seeded two-plane portrait launch submitted 17,307 static lights. Test conservative light bounds per city tile and compact the same instanced draw without changing any visible light settings. Include full halo, pixel minimum and depth offset in the bounds. Keep showcase reflections untouched. Expose the running scene through tools/test/probe.cjs only for comparison. Compare pixels separately from timings before retaining this change. Extra tower sorting and depth experiments did not justify production changes.

At 21:39 UTC, tools/test/city-detail.cjs compared a frozen 390 by 844 Sky City launch with and without offscreen light culling. Zero RGBA channels differed. 3,065 of 17,307 fixed lights were submitted. In index.html, replace the parked shadow refresh timer with caster change detection. Retain full updates for moving propellers, transitions and shows. Check matrix updates and context handling and test a pixel match against a fresh shadow. No inference about iPhone speed or power.

## 2026-12-15 21:44 UTC | Full-detail preview verification

- Updated tools/test/hawk-detail.cjs, city-detail.cjs, pacing.cjs, probe.cjs and startup.cjs. Recorded decisions, commands and timing data in docs/qa/DETAIL.md, city-detail.txt and docs/handoff/11_INTEGRATION.md. The image comparison was saved separately for the owner. Linked the correction from the older QA reports.
- Static passed with 27 existing Spanish key warnings. Smoke passed 12/12 in 264 s. The timing-policy VM needed a canvas stub. One old-version capture launched without a local server, failed to load pilot.js and was rerun successfully. Reviewed front, left, right, top, quarter and complete aircraft shots, plus portrait. The stale nose eye placement was reproduced and corrected. Preferences and paint checks passed.
- The high-density hangar rendered at 780 by 1688 with MSAA on a simulated 390 by 844 DPR 3 screen. Shadow reuse matched a fresh draw in both test sizes and a caster toggle triggered a refresh. City light culling gave identical RGBA in both orientations. At fixed settings the small software GPU timer trial averaged 1,088.2 vs 1,048.9 ms. A separate DPR 3 functional launch test held 1.5 with both racers above deck and deferred audio after reveal. Cancel during warmup passed.
- Packaged the separate owner preview from source 55e29d3 and verified the archived index matches the staged game with local vendor scripts. No V1 or public Pages update. Verify the owner's cockpit review and phone performance before promotion. Resolution recovery costs GPU work and the software tests cannot estimate phone FPS, battery life or thermals.

At 21:45 UTC the owner-only preview reached version 6. All 536 staged files matched the tested game or the local copies of the five scripts. Keep comparison images private and use the reproducible browser checks in the repository.

## 2026-12-15 22:45 UTC | Windshield placement
Compared all 26 aircraft head on and at a quarter turn in the previous preview. In index.html, separated windshield identification from transparency, tagged Ozzie's solid glass, and fitted Otto's offset crew pod and Baby Beluga's lower cockpit using the hull sections. Added joined defaults for misplaced pairs, retaining saved overrides. The first diagnostic pass restored the glass targets but still clipped Beluga's pupils. Inspect fitted surfaces and other aircraft at both angles next. Stationary propellers can hide faces at eye level.

## 2026-12-15 22:47 UTC | Recessed cockpit review
The fitted pair renders on Otto's crew pod and under Beluga's hold. The inspection also exposed partially buried lower pupils on several deep windshields. Tuned shield offsets and joined eyelids in index.html. Recheck head-on and at a quarter turn, especially the helicopters and Concorde.

## 2026-12-15 22:47 UTC | Race paddock
index.html now pairs course-specific finish signage with covered grandstands, team garages, hospitality, pit crews' support vans, a timing tower and marked service lanes. Reused the existing animated fan mesh and material. Carrier keeps its own deck and the city uses observation decks below the elevated start. Check clearance, culling and readability from the race camera next.

## 2026-12-15 22:50 UTC | Districts and road networks
Added course-specific villages, stepped courts, marinas and city blocks to index.html. Roads use the existing terrain texture's spare channels, with the shade canvas oriented to the height grid. The runway now has markings through the finish. Early paddock views from Farmfield, Lighthouse Coast and Carrier showed the fans and garages but a bare finish apron. Check the full circuits, placement counts, disposal, GPU load and close passes. Adjusted the small Comet windshield in the same pass.

## 2026-12-15 22:52 UTC | Activity in the passes
Snowcap's villages were hidden from some flight views. Added lift towers, cables, stations and gondolas along the open sides of the passes in index.html. Added one instanced service vehicle draw per eligible course, sharpened terrain masks and differentiated Metro's crossings and sidewalks. Building and road detail uses the current terrain map and existing materials. Verify overhead, coverage, placement and hill clearance on these changes next.

## 2026-12-15 22:54 UTC | Sight lines and spacing
The first integrated build passed all 12 smoke checks. Further visual inspection found sailboats too close to passing vessels, and Lookout resembled the two snowy courses. Updated index.html to respect water reservations and shore depth, use timber observation huts on Lookout, reuse the Sky City crowd at the starting balconies and clear Bristles' stationary nose gear. Recheck the final build and both coastal layouts, including the number of sites successfully placed.

## 2026-12-15 22:56 UTC | Front visibility
Ray checks against the parked aircraft show Otto and Beluga unobstructed, but a low view can look straight into a spinner or a long nose on a taildragger. Set the default hangar elevation relative to gear tilt in index.html where there is no custom view. Kept free orbit and actual geometry intact. Expanded tools/test/courses.cjs to check shared spectator buffers, finite geometry and district placement. Recheck saved choices, manual orbit and the latest smoke run.

## 2026-12-15 22:58 UTC | Reproducible rendering checks
Added tools/test/faces.cjs and tools/test/venue-views.cjs, exposing build and camera references only in tools/test/probe.cjs. Verify the 26 default face meshes, windshield targets and two unobstructed ray samples on the named fitted faces. Capture identical course views with draw and triangle counters before JPEG readback. These are structural checks and images, not frame-time benchmarks. Keep inspection images outside the public repository.

## 2026-12-15 23:01 UTC | Venue review build
Published owner-only preview 7 from Sites source 16ebcb60940d45a47abd61cd7cffbd66acc0b0fe. Compared 536 staged files to the V2 checkout including the five local vendor script substitutions. Updated docs/handoff/11_INTEGRATION.md with camera-specific scene counts, decisions, and reproduction steps. No changes to either production branch, audio, child records or quality settings.

- Static passed with the existing warning for 27 untranslated UI keys. Smoke passed 12/12 on the final build. The second round trip had 9 more geometries and 0 more textures. This short run cannot establish a long-term memory bound.
- The course test loaded all 11 races and verified fan geometry sharing, finite positions and the Sky City pointer behavior. Inspected landscape launch with both racers visible. The warm frames preceded the reveal and audio. Canceling preparation did not emit deferred audio. The six-interval software-rendered Sky City launch sample averaged 1,508 ms per interval under concurrent testing. It is not a device benchmark.
- Captured 26 head-on and 26 angled views. Both fitted faces had clear rays through both sampled pupil positions. Eleven parked-aircraft probes did not have two clear horizontal samples, including propeller, high-nose and twin layouts. The ray test alone cannot grade their expressions. Review these manually on the phone, including the F-18, DH.88 and biplanes. Do not infer all faces are always visible.
- The paired course captures passed at 640 by 360 with no browser errors. More scenery can add work, especially at Metro. No iPhone FPS, thermal or battery claim. Await owner feedback before any production release.

### 2026-12-16T01:06Z | Aircraft expression pass
Goal: keep individual faces readable across cockpit shapes. In index.html, added 26 profile fits, arched lids, iris proportions, lash fans and opposing twin expressions. Preserved the manual face editor, separate eyes and the fitted cockpit surfaces. Captured all 26 prior aircraft first. Pending matched render checks, especially nose occlusion, lash visibility and saved controls. Next inspect and refine those views.

### 2026-12-16T01:09Z | Parked rendering and face review
Goal: eliminate identical frames while keeping interaction and animation live. index.html now checks settled camera, visible state, textures, context and scene changes. Skips empty spray uploads and avoids rebuilding shadows for a constant eye mask. Softened eye glare, lower corners and adjusted lash roots after inspecting 26 paired views. tools/test/parked.cjs counts real submissions on a controlled trace. Baseline had 150 renders for 7 gaze/blink changes. First synchronous test hit a fence limit and was discarded. Added a browser task boundary per tick. Next check cache invalidation and cost on the same trace, plus visual QA.

### 2026-12-16T01:10Z | Race submission cost
Goal: reduce work spent on scenery outside the camera. Profile across Farmfield, Skyline, Mountain and Coast found 47,968 body triangles from five two-instance crew groups repeatedly submitted, plus wide scenery bags and terrain. index.html now bounds crew and animated batches from their actual transforms, clips terrain strips and selects unchanged opaque scenery triangles in order. No LOD, asset, shadow size or pixel-ratio changes. Parked trace passed with 8 draws and all 7 changes. Pending race image comparisons, motion and cache reuse tests. Risk: incorrect bounds or stale selection after camera cuts. Next compare to seeded pre-change frames.

### 2026-12-16T01:12Z | Sky City sprint and monitor
Goal: avoid off-camera work in the city too. Sampled 34,272 tower triangles in a single launch view. Added per-segment frustum clipping and back-face exclusion for single-camera sprint tiles in index.html. Preserved all shader detail. Full multi-pass profiles keep six faces. Zed inherits Ned's reflection strength. Meter identifies reused frames as resting. Moved wake events out of the pacing test fragment after its initial mock listener error. Pacing now passes. tools/test/probe.cjs and sky-work.cjs compare in one frozen GL context. Pending pixel checks and city launch verification. Watch tile pooling and projection changes.

### 2026-12-16T01:15Z | Forward sight lines
Goal: avoid a parked blade sitting across the face. First frontal views revealed vertical blade occlusion on several single-engine aircraft. Set model-specific parked hub angles on the completed aircraft in index.html. Rotation during flight is unchanged. Added tools/test/expressions.cjs for reusable portrait cameras and Zed's second windshield. City tests passed both orientations with zero changed channels. Next inspect the new parked angles and complete regression checks.

### 2026-12-16T01:15Z | Last parked adjustments
Goal: include Gunnar Viking and Sun Wing after front-view review. index.html now aligns their resting three- and two-blade hubs. Kept the resting meter label steady across short blinks and cleared it immediately on input. First five parked angle captures passed inspection. Next run final QA, preserving both touch resolution and the game clock.

### 2026-12-16T01:21Z | Same-scene pixel checks and texture tests
Goal: investigate differences in four Carrier Launch JPEG pairs across separate sessions. tools/test/venue-views.cjs and tools/test/probe.cjs now compare full and clipped geometry in the same GL context using CHECK_RGBA=1. All four Carrier Launch views matched exactly in that test. Separate-session variation remains unexplained. tools/test/eye-canvas.cjs passed 26 distinct open textures, six lash checks, gaze, racer, blinks, twin difference and an unchanged shadow mask (0 differing alpha-test pixels). Preview 8 deployed privately from Sites source 66e4457. Final npm static passed with the existing 27-key translation warning. Smoke passed 12/12 twice, including the final game source. Next finish all same-scene checks and preserve the tested branch tree. No physical power or temperature measurements.

### 2026-12-16T01:22Z | Private review build 8
Goal: document the verified candidate. Updated docs/handoff/11_INTEGRATION.md and docs/qa/EXPRESSIONS_AND_WORK.md alongside index.html and the regression tests. All 40 same-scene outdoor frames (10 courses) and both city launch views matched in every color and alpha channel. Independent outdoor main pass counts fell 26.2% for triangles and 15.1% for calls. Parked submissions were 150 vs 8. Controlled counters only. Reviewed the seven adjusted resting angles. The site preserved its private audience. No changes to V1 or the production branch. Awaiting owner feedback on the eyes and physical iPhone checks for heat, runtime and sustained speed.

### 2026-12-16T23:59Z | Tracking camera
Goal: remove distance pumping around scenery. In index.html, follow the moving plane on a fixed radius, orbit past outdoor scenery, and adjust elevation for Sky City bridges before considering a cut. A seeded 8 ft path sweep on c0a6cb3 showed the Hawk city chase stretching to 220.02 ft and a Farmfield side shot closing to 13.51 ft. Verification of the new path pending. Check visibility, frame jumps and clearance before shipping. No asset or quality change.

### 2026-12-17T00:01Z | Choose the Number Race challenge
Goal: let different players share a device and take smaller steps. In index.html, both race entry points use Counting and Addition with separate saved ranges, an optional fixed level and five independent first tries per advance. Keep the advanced mix gated and the old shared level intact. The camera reruns at 30 simulated steps per second held the city chase at 98.06 ft with zero blocked or hidden samples and the Farmfield side shot at 113.80 ft. Verify the new controls, generated questions and reload behavior before publishing.

### 2026-12-17T00:04Z | Reproducible regression cases
Goal: catch track crossover and camera distance swings. Added tools/test/number-race.cjs for synthetic answer, layout and reload cases, and tools/test/tracking.cjs for a fixed-target path sweep using the game camera. Initial browser checks passed both setup layouts, 720 generated questions and the saved paint/level test. Finish the live card and camera checks. The sweeps isolate shot behavior, with no device frame-rate claim.

### 2026-12-17T00:08Z | Camera and Number Race release checks
Goal: prepare the V2 integration build for normal browser review. Updated docs/handoff/11_INTEGRATION.md with controls, storage, QA, repeat commands and limitations. Static passed (existing 27-key Spanish warning), browser smoke 12/12, saved settings and synthetic Number Race tests passed. Tracking sweeps passed 67,956 samples across 11 portrait and three landscape courses. Confirmed the private preview source matches the game except for its five local script paths. Publish the integration branch and refresh that preview, keeping the main page untouched. No physical iPhone or live-traffic camera guarantee. Next check actual play and the preferred starting step.

### 2026-12-26T18:02Z | Ground equipment import

Adapted ten licensed NVIDIA SimReady models in tools/bake_ground.py and models/ground.glb. Added source attribution in LICENSES/GROUND.md. In ground-crew.js and index.html, batched static items in the hangar and re-used the animated instancing path for spectator forklifts. The mobile pack omits physics and material payloads. Verified the input licenses and geometry counts. Check that cab, tires and lift remain intact after reduction.

### 2026-12-26T18:15Z | Meet the crew

Added crew.html and crew.js with an orbit view, English and Spanish controls, and working forks. The airfield and information cards link to it. Updated index.html to reopen a valid selected plane. Chrome visual review caught a guard in front of the eyes, missing crate faces, a floating side badge and clipped cargo. Corrected the guard, trim, cargo and framing. Rechecked both trucks in 405 by 805 portrait and 844 by 390 landscape. Verify on a physical phone.

### 2026-12-26T18:20Z | Spectator detail

Added a lighter repeated body to the GLB and adapted ground-crew.js. The final file is 920,960 bytes. tools/test/crew.cjs measured 3,912 triangles for a cheering truck and 15,252 in the yard. The hangar uses one additional batch. The two standard static checks for the public and owner builds passed with the existing Spanish UI warning. Added docs/handoff/16_AUDIO_AND_CREW.md and linked from the start and next agent notes. Preserve the separate owner preview audio during future updates. No voice assets are included in this public change.

### 2026-12-26T18:22Z | Release checks

The ground-only page passed static validation and the crew test, including both languages, field buttons and inspection of the reduced race model. The integrated V2 browser suite passed 12 of 12, including two race round trips, Sky City, Letter Race and both cancellation regressions. The targeted test ran on the final crowd mesh and new field link. Moved the optional field screenshot before the paused resize so WebGL redraw is visible. Physical iPhone review is still needed for sustained speed and thermal behavior. Keep the two main branches untouched.
