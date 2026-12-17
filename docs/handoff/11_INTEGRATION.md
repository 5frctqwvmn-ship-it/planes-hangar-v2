# Preview engineering

Start with [image quality and cockpit QA](../qa/DETAIL.md). It supersedes the touch quality tradeoffs in [the previous startup experiment](../qa/SKY_START.md). Keep the two-frame startup and sound sequencing. The owner rejected the reduced detail.

## Preview 9, December 16, 2026 (Chicago)

Continue from c0a6cb3 on preview/enhanced-engine-and-learning. Changes are limited to the camera, Number Race and their tests. V1 and V2 production are separate. The normal browser preview uses this page with five local Three.js script paths. The GitHub game keeps the existing CDN paths. Browser storage is origin specific.

### Number Race

- Open Learn > Number race, or select Number race in Pick your racers. Counting has ranges 1–3, 1–5, 1–7 and 1–10. The first range offers two answer buttons. Addition begins with 1 + 1 through 4 + 1, then positive pairs with totals up to 5, 7 and 10. There are three choices after the introductory counting step. Equations, spoken questions, replay and tap counting are retained. Grown-Up Options exposes More math, with the existing mixed challenges including larger sums and subtraction.
- The V2-only local key `hangar-v2-numbers-1` holds the active track and its per-track level, run and fixed flag. No player names. `hangar-mathlvl` is a read-only fallback. Its grade numbers now index new content, so use the event's track and actual question type for comparisons with old events. An older advanced grade remains capped at 8 with adult controls off. A new track defaults to its first step.
- Keep this level disables both automatic changes. When unlocked, five correct independent first attempts in a row move one step up in that track, across races. Three independent first-attempt misses within a race move one step down. A correct independent answer clears the miss counter. Help, replay, retries and spaced reviews do not change the grade. Track boundaries are hard stops. A new grade clears the old review queue. Number events retain the level of the question even if an answer changes the next grade.
- Run `node tools/test/number-race.cjs` and `node tools/test/preferences.cjs` with the same server and browser as the camera suite. The former exercises both menus, separate saves, 60 synthetic questions per level, a real Farmfield card and synthetic taps. No personal play records were used.

### Camera checks

The old outdoor obstacle response could mirror a view across the plane or shorten it in discrete steps. The eased camera then passed close to the fuselage. Sky City could hold a fixed point while the plane flew away. In index.html, lifeTrack checks nearby scenery and orbits around the moving subject. shotCamera restores the follow radius after easing. crTrack makes room for the lens at bridges and tries other clear views at the same distance. Terrain and last-resort collision handling remain authoritative. The director can still switch subjects, show the questioner or frame a flyby.

On localhost port 8811 with Playwright and Chromium, run `node tools/test/tracking.cjs` and repeat with `WIDE=1`. Set `COURSES=mountain,coast,glacier,skyline,pyramid,lookout,armada,carrier` for the other outdoor routes. Set SOURCE to an earlier index.html and BASELINE=1 to inspect the old path without the new assertions. These deterministic sweeps hold the target and shot constant, stepping about 8 game feet at 1/30 s. They isolate distance changes from director cuts, live traffic and device frame rate.

| Portrait Hawk path | c0a6cb3 min to max, ft | Preview 9 min to max, ft |
| --- | ---: | ---: |
| Sky City chase | 97.37 to 220.02 | 98.06 to 98.06 |
| Farmfield side | 13.51 to 113.94 | 113.80 to 113.80 |
| Red Rock Canyon front | 21.92 to 123.25 | 123.25 to 123.25 |

Passed 55,118 portrait samples across all 11 courses and 12,838 landscape samples across Sky City, Farmfield and Red Rock Canyon. No sampled target center left the view. No blocked city camera or hidden city target in these sweeps. The largest single-step distance change was 0.913 ft on Lighthouse Coast. Outdoor projection checks cannot rule out every mesh occlusion. The tests do not establish an iPhone frame rate or cover every aircraft or camera cut. Next, check a full Red Arrow race with traffic and questions on the phone.

Static validation passed with the existing 27 Spanish key warning. All 12 smoke checks, saved settings and number tests passed with local Three.js r128 scripts. Visually inspected the portrait and landscape setup and a 1 + 2 card. Phone review remains open.

## Preview 8, December 15, 2026 (Chicago)

Read [the parked, race and expression tests](../qa/EXPRESSIONS_AND_WORK.md). This pass continues 9e4def3 on the integration branch. The owner-only preview uses the same inline game with local script dependencies. V1 and V2 main are unchanged. Owner and physical iPhone review remain open.

- Keep the original aircraft definitions, decals, opaque glazing, saved scale and manual anchors. EYE_FIT defines each windshield's proportions and eyelid controls. CHAR_EYES owns colors, lash eligibility and the existing bandana. buildFace0 adjusts only the automatic anchor shapes. Custom positions keep their geometry. drawEyesJoined paints the lids above the iris inside a fixed outline. The six existing female profiles use tapered lash fans. The second cap10 texture has its own gaze and blink. Distant traffic and saved split-eye choices still have separate paths.
- The completed hangar step parks seven propeller models with a gap across the eyes. The spin rates and relative phase of the Mustang's two rows are unchanged. On biplanes, an upper wing can still cover a sight line as the camera moves.
- reuseParked skips submission on an unchanged completed parked model. Simulation, input and blinks still run. When adding time-driven shader effects, exclude them or invalidate the cache. Do not reuse the fixed shadow mask if the outer silhouette starts changing. A resting label in the optional frame meter means cached display.
- clipCourse keeps the shared terrain vertex buffers. It selects contiguous row ranges and refreshes bounds of animated batches from instance matrices. Only static, opaque, non-shadow-casting LF.mat batches use compact indices. Preserve world-space geometry for those batches. The restricted single-camera city sprint additionally filters tower instances and box directions in crTowers. Keep the free city and reflection passes independent.
- This is a reduction in submitted work. Neither a 10x active performance improvement nor battery savings have been verified. Test extended play, thermal behavior and scrolling on the owner's device before release. No changes to quality tiers, pixel ratios, caps, educational logic, audio packs, history or saves.

## Venue and face review, 15 December 2026

Compare the integration branch against 064593d. Preserve the routes and original aircraft. The pass is awaiting owner and device review. Image quality settings are the same as the preceding preview.

- In index.html, prepareGLB tags identified windows before making them opaque. computeExtras uses this tag for both glass targeting and filtering. Ozzie's solid window opts in. crewWindshield projects the existing animated canvas onto Otto's asymmetric crew pod or Baby Beluga's lower fuselage. It avoids the hinged upper door. It only takes over for joined windshield eyes. The face editor and stored overrides still take precedence. The parked opening view accounts for a nose-high stance without changing the manual orbit.
- VENUE sets the palette for the finish sign, pit wall, garages and outlying structures. venuePits uses a single solid batch plus two copies of the existing animated spectator geometry sharing the atlas and uniforms. The carrier keeps its deck clear. The separate Sky City builder has its own deck platforms, reused fan geometry and course banner. No new driving input or gameplay changes.
- venueDistricts adds farmyards, cliff settlements, alpine stations, lookout huts, temples and waterfronts. Metro aligns the towers with the roads. The terrain shade texture now stores shade, paving and verge in RGB and has flipY disabled to match world Z. Keep the existing red channel when adding anything to the map. The tower grid uses the fourth component of uExt. No additional terrain texture sampling. Objects belong to lifeFree or crFree. Keep dynamic boats' reservations and the flight corridor clear.
- Run tools/test/faces.cjs, courses.cjs and venue-views.cjs under Node using the setup below. Comparison captures accept SOURCE pointing at an exported 064593d index.html and BASELINE=1. Use a fresh profile. Inspect both angles since a mesh can exist while its pupils are hidden. The face tester requires the two named fitted surfaces to be clear and prints obstruction diagnostics for every plane. A level ray can meet blades, a cowl or a high nose before it meets the eyes. F-18 and the small twins also need visual review at phone scale. Do not render eyes through opaque surfaces.

### Measured scene cost

Chromium with software WebGL, 640 by 360, Enhanced, trial seed 34, no racers. The four images use the same camera coordinates across builds. Counts are whole visible scenes from renderer.info.render before image readback. Random scenery can vary when earlier course generation consumes different numbers of random values. Use these as workload examples, not as timing results.

| Camera | Old calls | New calls | Old triangles | New triangles |
| --- | ---: | ---: | ---: | ---: |
| Farmfield finish | 181 | 186 | 458,554 | 476,874 |
| Metro at 45% | 146 | 151 | 284,786 | 339,082 |
| Snowcap at 45% | 86 | 81 | 247,272 | 237,762 |
| Coast at 45% | 121 | 126 | 262,493 | 267,111 |

Next check sustained race timing on an actual phone with the meter, especially Metro and the two alpine routes. Inspect camera clearance during cutaways, moving boats and parked front views with custom paint. The fixed overview does not establish phone performance. Keep production untouched pending review.

## Current phone rendering

- Auto and Enhanced use antialiasing, fixed hangar and race ratios up to 2 and 1.5 respectively and 2048 shadows where enabled. This includes Sky City Sprint at 1.5 with its regular race facade shader. Keep changes to the touch GPU queue separate from resolution. Performance and the standalone showcase's Fast option are explicit opt-ins to lower resolution.
- Check the real Red Arrow using ?compare&quality=auto. Add &meter for timing. hawkSection defines the curved canopy and fitted eye surface. hawkWindshield wraps the animated joined eyes. Find the windshield via the canopy role even when opaque. Custom eye positions still use the existing path. The comparison chip toggles materials only.
- Parked shadows use the r128 scene hook after world updates, then restore the previous hook and shadow flag. Verify the light and shadow assumptions if introducing new moving lights or deforming geometry. crLightTiles conservatively bounds static lights in the sprint. Update its padding when changing SC_GLOW_V. Preserve all showcase lights for reflection passes.
- Run the additional checks in DETAIL.md. Inspect real iPhone sharpness, startup, sustained play and energy use before promotion. Do not count lowering resolution or changing caps as engine gains.

Use preview/enhanced-engine-and-learning. Parent 6c97967 includes main 2a615d5. Do not promote without owner review.

## Red Arrow

Open ?compare&quality=enhanced for the real hangar. Tap the mode chip to switch finishes, or Learn > Grown-Up Options for a saved preference. The chip does not persist. The existing paintPatch runs after material construction. Both modes use corrected seat heights. Only the hangar builds rim geometry and a single contact quad. The race and traffic use standard materials. No whole-screen filter, extra camera or mirror in the game. The source studio prototype used a darker floor and lighting environment. The subsequent fleet pass was requested separately. The full physical paint path remains specific to Red Arrow pending review.

## Performance

From project root serve localhost port 8811, populate ignored tools/test/vendor with the five CDN scripts listed in index.html. Run node tools/test/probe.cjs or node tools/test/hawk.cjs with CHROME pointing at a Playwright-compatible browser if needed. The probe instruments only the HTTP response. SOURCE overrides the HTML. N sets most sample lengths. Images go to /tmp. Timings exclude these captures. The baseline in docs/qa/baseline.txt used N=45, 405x720 DPR 1 Chromium SwiftShader. Frame times are wall clock, js excludes renderer submission, submit is CPU time inside renderer, memory counters come from Three. P99 for short samples is the maximum. Local reload with interception is not a genuine cache-warm network test. Do not treat ablations as speedups or infer iPhone FPS. Concurrent processes, random camera cuts, GPU queueing and shader warmup add noise. A controlled mobile run is still needed.

Performance limits shadows to 1024 and DPR to 1. Auto, Enhanced and Original retain their full drawing buffer through stalls. Cache hits update recency. Before building, drop a spare, then retain two ordinary courses only with reported 8+ GB memory outside Performance, or for solo selection. Unknown-memory phones keep a single ordinary course. Eviction checks live shared resources. Retest memory and restore on iOS.

## Carryover corrections

Saved math and letter levels respect parent limits. Capitals-only skips level five in selection and restore. Letter events record strings and chosen words. Spanish is no longer silently reset by opening Learn. See the local journal and reading sections below.

## Current review build

Start at the preview root to use the regular picker. Open ?compare&quality=enhanced for Red Arrow. Tap the chip on the assembled plane to toggle the surface treatment. The query takes precedence over preferences on reload. Both sides use corrected seats, smoother glass geometry and the new hangar. Explicit Original restores a translucent Hawk canopy for this comparison. Normal preview profiles use opaque glazing. The hand-painted eye surfaces, decal hooks, livery and drawing uniforms remain in place. The profile uses the existing environment map. It does not re-render a reflection scene.

Other aircraft share a low-cost finish policy in prepareGLB. Keep the original livery and geometry. Windows use part and object names, including VTN, vitre and verre. Remaining transparent nose details and a beacon should stay separate from the cabin. Mixed aircraft assets still vary in detail. Contact shadows are disabled on the paired aircraft. Review the three-quarter sheet and verify close shots before claiming parity across every mesh.

The supplementary grandstand has 162 vehicle spectators per ordinary course and 180 at Sky City. These use a single texture and stepped geometry with a small shader animation, alongside existing detailed vehicles. The new block has no shadow pass. The building, track and crew are original assets. City Sprint retains its traffic AI and no longer takes flight controls from drag gestures. City showcase is separate. Race setup promotes the aircraft on screen and fills around explicit picks, including when a previous random slot becomes the new lead. An intentional deselection is still respected within the picker.

## Local journal and reading

- learning.js owns IndexedDB hangar-v2-local v1. V2 events carry source, sequence and schema 2. IndexedDB keys combine session ID and sequence, or original serialized legacy event plus occurrence number. An identical import is idempotent. Legacy origins can include V1. Never clear hangar-pgq. Do not assume events crossing origins are available in a separate preview.
- progress.html reads without starting a game. The period picker filters activity and first picks. The suggestions are all-date recent windows. Export includes all dates in version 2. Versions 1 and 2 merge additively. Browser-only storage is subject to eviction. No audio recordings, remote learning uploads or real histories belong here. Protect backup files. The journal currently reads the full event store into memory. Exercise multi-year volume, concurrent tabs and quota failure before calling it durable under all conditions.
- pilot.js uses separate Beginning, Ending, Middle, Build, Change, Read, Listen and Sentence records. The most recent 24 first tries per skill count. Require at least 10 tries, 2 sessions and 4 words. Only unassisted correct first choices with at least 3 options count toward the score. Thresholds of 95, 85, 70 and 50 percent are game tuning. Retry events are separate and correct intermediate letters are part events. Optional support is interleaved with fresh attempts to allow recovery. The scheduler mixes practice, challenges and previously missed or older examples. It does not implement a fixed percentage curriculum.
- Read and Sentence show print before optional speech. Sentence currently tests jet colors. Help plays recorded words in sequence. Build attaches illustrated aircraft components and triggers takeoff, separate from the 3D Build Ruler. The sound target is a letter preference. Contrast cards use recorded whole words. This remains a small English prototype. It does not establish independent reading, use ASR, or model phoneme blending. No individual learning data was used. Advanced math and Letter Race caps depend on Grown-Up Options. The existing races retain their level structure.
- Audio still uses voParse for eligible MPEG-2 Layer III frames and whole-pack fallback for other encodings. The English prompt inventory includes generated forms and question variants. Letter packs found are lt1, lt3, lt4 and lt5 plus their -q variants. No lt2 assumption. No new recordings or voice transformations. Future work should validate a small natural voice sample, including 44.1 kHz playback, before any large generation run.

## Reproducible checks

Use npm run test:static and npm run test:smoke. Also run node --check for learning.js and pilot.js. Serve on port 8811 with the vendor scripts described above. From the repo root run node tools/test/NAME.cjs, using each test name below.

| Name | Coverage |
| --- | --- |
| hawk | Matched cameras, two finishes, orientation change |
| fleet | Roster, guest preservation and model captures |
| courses | Eleven courses, placement detail views, city pointer and hint |
| flight and winner | Ruler, solo button, race and forced finish, active winner maneuver |
| learning | Synthetic round, replay, assistance, missed answers, abandonment, promotion and local backup |
| teaching | Generated prompt presence, English offset bounds and sample decoding vs whole packs |
| repeat | Interleaved controls on a single initialized course |
| compare | Separate previous and preview browsers, launch shot and fixed seeds. First export the previous index as directed in the file |
| meter | Mobile layout and meter reset on quality toggle |

For phone measurements open ?compare&meter in Chrome on iOS. The optional display samples intervals between observed rendered frames, up to 120, resetting when sections or modes change. Ignore the initial small sample. Record device, orientation, quality, racer count, course and phase. Use identical routes for comparison. This meter sends no data and does not measure battery, GPU execution or temperature. Timing probes run separately from screenshot capture.

See [review evidence](../qa/README.md). No owner approval, real iPhone check or long-duration stability result has been recorded.

## Follow-up checks and audio

- [Performance results](../qa/PERFORMANCE.md) distinguish the branch comparison from the isolated component experiments. Use DRAIN=1 with tools/test/ablate.cjs for timer queries. The GPU extension was available on SwiftShader but results arrived later than the original polling window.
- tools/test/preferences.cjs uses a fresh browser and checks a synthetic custom paint color, the material toggle and face, saved quality and livery after reload, restored level caps and parental overrides.
- pilot.js favors the reviewed teaching takes on selected words and matched voices on listening pairs. The pilot uses CAT and HAT for one contrast because both have clearer matching takes than the current CAP variants. The original clip collection remains intact. Some old recordings have audible lead-ins, weak consonants and a letter sound with a trailing vowel. Record cleaner utterances before rolling out phoneme-level instruction.
- The optional manifest map packFormats is keyed by pack basename, with objects such as {"version":1,"sampleRate":44100,"channels":1,"codec":"mp3"}. Load metadata before requesting that pack. Tagged files bypass the 576-sample MPEG-2 parser. They use a separate 44.1 kHz OfflineAudioContext with normal audio context fallback. Keep high-rate packs small since this path decodes the whole file. Existing 24 kHz packs keep their prior path. No production manifest opts in yet. tools/test/teaching-format.cjs generates short mono test tones with ffmpeg and routes a synthetic manifest in memory. It does not exercise speech quality.

## December 15 mobile follow-up

- The owner observed about 15 FPS both in the hangar and during play. Sky City sound preceded a frozen start. No iPhone trace is available. Review the [timings, camera evidence and repeat steps](../qa/SKY_START.md).
- index.html uses RACE.prime for normal races, retries and course changes. Existing solo routines and Radio Out have distinct entry points. The internal phase stays intro. The debug state reports warming until reveal. Prepare the launch and greeting in order with zero race time. The blimp greeting now returns its speech callback. Only the active run can release it. Check that other paths cannot start music before this point. Cancel via endRace. Check context restoration on iOS.
- The two draw stages poll WebGL2 fences with an eight-second escape per stage. Browsers without sync support wait for separate display callbacks. The loading card can be visible longer. No mandatory GPU readback. The extra frame after reveal lets the browser present before the audio request. Do not infer actual speaker output timestamps from it.
- The normal 30 FPS race cap remains. An untouched parked aircraft can still idle at 15 after 15 seconds. The optional meter lives on the fullscreen stage. It shows phase, observed draw intervals, target or active state, p95 and resolution. It keeps up to 120 intervals over roughly 2.5 seconds and at least three when available. It counts observed render frames, not physical display scan-outs. Boot and warmup are excluded.
- The touch quality reductions in 4e6cbdc were rejected. See the current phone section above and the earlier startup report for the historical comparison.
- Keep using ?compare&meter&quality=auto or ?compare&meter&quality=performance for isolated checks. A query override wins over the saved preference. The separate showcase still has its own controls. The monitor is local and sends nothing.
