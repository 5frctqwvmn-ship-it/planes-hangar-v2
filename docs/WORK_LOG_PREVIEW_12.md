# Work log supplement for Preview 12

### 2026-12-24T16:33Z | Load the Cargo voice cues

Goal is clear spoken directions without loading a long recording into memory. Added vo/en-cargo.json, 26 new English instructions and seven count or reward cues in separate mono 44.1 kHz 80 kbps MP3 segments. Reviewed the source recording. Check segment boundaries and cancellation in the browser next. Existing voice indexes and character assignments are unchanged.

### 2026-12-24T16:34Z | Cargo apron

Added cargo-art.js with an original cargo plane, ramp crew forklift, movable forks, hatch, gear, airfield buildings and scenery. Existing aircraft assets are untouched. Node syntax checked. Next align the pallet delivery with the hatch, check the art on narrow screens and avoid background 3D draws.

### 2026-12-24T16:36Z | Cargo touch layout and motion

Added cargo.css for the responsive apron, large touch targets, position cues, lift, flight reward, level picker and reduced motion. Layout pending playtest on both orientations including safe areas. No change to render quality.

### 2026-12-24T16:41Z | Playable cargo loop

Implemented cargo.html, cargo.js, cargo.css and integration with the English Learn menu in index.html. Added levels, mixed orders, any-order touch queue, replay and hints, saved stars, takeoff and session logging. learning.js and progress.html include cargo picks and neutral replay labels. Node syntax passes. Verify visual alignment, audio and browser history during gameplay next.

### 2026-12-24T16:42Z | Phone layout review

Chromium screenshots showed an overwide mixed order and a wing partially covering the hatch. Constrained the prompt grid and moved the wing, added sample cargo to the title, and attached the payload to the actual fork group in cargo-art.js, cargo.css and cargo.js. Recheck mixed orders, docking and orientation changes.

### 2026-12-24T16:43Z | Voice pacing

Listened to the final 33 encoded cues. Increased the reduced motion gap in cargo.js to fit the recorded counts, included a spoken count for single cargo, and stopped prompt audio while choosing levels. Mixed order and forklift screenshots now fit at 390 by 844. Next verify sound on/off behavior and queued touches.

### 2026-12-24T16:45Z | Cargo regression checks and Learn menu sizing

Added tools/test/cargo.cjs. First run passed all six flights, including assistance, history, cancellation, saved progress, 33 decodes, reduced motion and a paused renderer. Static passed with the preexisting 27-key warning. The full V2 suite passed 12 of 12. At 390 px a long Number Race card ran into the next row. Set index.html Learn grid rows to fit their content and prevented the level picker from voicing an old prompt on a level change in cargo.js. Rerun both suites against the final files.

### 2026-12-24T16:47Z | Orientation and touch focus

Verified all 26 order sets and 208 viewport combinations for control bounds. Added dashboard and Learn overflow assertions in tools/test/cargo.cjs. An additional high DPI tap after repeated rotations scrolled the toolbar off the screen. Set overflow clip on the outer game in cargo.css, retaining a separately scrolling level sheet. Added a scroll regression and will rerun the rotation and takeoff sequence.

### 2026-12-24T16:49Z | Preview 12 review

Added docs/handoff/14_LOAD_THE_CARGO.md, docs/qa/cargo-count.png and docs/qa/cargo-takeoff.png. Rechecked tools/test/cargo.cjs, including a forced scroll, interrupted delivery, dashboard grouping, resumed drawing and six flights. Repeated the 208 control bounds checks and animated takeoff at device scale 2. The toolbar stayed visible. Static still reports only the existing Spanish warning. Verify branch and hosted assets, then seek physical iPhone feedback.

### 2026-12-24T16:50Z | Final regression run and review build

The full smoke rerun passed 12 of 12 in 280 seconds. The owner-only preview deployed successfully from Sites source e151cc49e5f6967da03074f63487c6c3ea54ad9f. Verified all 541 packaged application files against this V2 build, including the five local vendor script substitutions. Updated docs/handoff/14_LOAD_THE_CARGO.md. The game is ready for device review. iPhone audio routing and battery impact remain unmeasured.
