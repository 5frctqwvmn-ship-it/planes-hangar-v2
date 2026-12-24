# Preview 12 | Load the Cargo

December 24, 2026. Continue on preview/enhanced-engine-and-learning from Preview 11 (a09c2bb). Production V2 and V1 remain unchanged. Await phone review. See the [Preview 12 work log](../WORK_LOG_PREVIEW_12.md).

## How to play

Open cargo.html and tap Play, or open Learn and choose Load the Cargo in the English game. Choose a level at the top. The current flight has three different orders. Each tap on a matching piece sends it to the forks and the hold. Rapid taps on different pieces queue, and tapping the same piece again has no effect. The pilot can load a mixed order in either sequence. Tap the speech bubble to hear the instruction again. Misses keep the order in place, and two misses on a step reveal a hint.

1. Match a shape in any color.
2. Match both shape and color.
3. Count two of the requested shape and color.
4. Count three.
5. Compare two sizes of the same shape and color.
6. Fill a mixed order of three pieces.

Complete three orders and tap Take off. Two or more orders without misses or manual replay advance the next flight one level, capped at 6. Otherwise repeat the level. No loss of a star for a miss. This is a game pacing choice. Manual level changes start a new flight. Switching from Cargo does not affect Number Race levels.

## Code and data

* cargo.html is a direct entry with no dependency on the 3D renderer. index.html uses the same installCargo implementation in a modal view. The underlying game is inert and frameStep skips its drawing while this view is open. Learn remains underneath. Back or Escape closes the picker first.
* cargo-art.js, cargo.css and cargo.js define an original SVG airfield, shape pieces, animation, audio and the activity state. Nested SVG groups keep the payload attached to the fork. The layout switches to two panes in landscape. No race assets, character voices or graphics options changed.
* vo/en-cargo.json contains 26 English prompts plus seven short count and reward recordings generated with Sound, encoded as independent mono 80 kbps MP3 clips at 44.1 kHz. The bank loads only when speech is needed. The game retains at most five decoded clips between requests. It uses the existing voice level in the hangar. New wording must match an audio key and the supported shape vocabulary. Do not add these to the legacy sprite offsets.
* learning.js and progress.html count the first selection for each piece, not an entire order. Cargo events have their own local session, level, prompt index, step, attempt and assistance flag. A miss or replay marks subsequent answers in that order assisted. Manual changes on an open order record a skip. Explicit exit on an unfinished order records abandonment. System eviction can prevent a final event. No microphone or remote progress reporting.
* v2-cargo-v1 stores level, completed order IDs for the flight, unaided order count, completed flights and mute. Only completed orders earn persistent stars. A partial order restarts after reload. Journal events are part of the usual dashboard export. Device settings and the live flight checkpoint stay local to each browser origin. No legacy records rewritten.

## Verification

Use the local vendor scripts in tools/test/README.md. Serve the repository root with `python3 -m http.server 8811` and run `node tools/test/cargo.cjs`. Set CHROME to a Chromium executable if needed. Optional SHOTS points to a screenshot directory. Synthetic inputs only.

* Chromium passed 18 orders, six takeoffs, promotion, the level cap, accepting mixed items in reverse, ignoring duplicate taps, hints and replays, muting, two misses then success, cancellation during transport, saved progress, malformed settings, assisted first attempts and dashboard grouping. Verified Learn entry, renderer frame count pause and resume, browser Back, Escape and reentry. No new page errors during these tests.
* Reviewed final audio, decoded all 33 clips, inspected the Learn tile, loading, hatch and takeoff. An extra sweep of all 26 prompts across eight viewport sizes from 320 by 568 to 1024 by 768 passed control bounds and matching checks. Repeated the rotation, play and takeoff test after fixing toolbar scroll. See [counting](../qa/cargo-count.png) and [takeoff](../qa/cargo-takeoff.png).
* Static validation passed with the existing 27 Spanish UI key warning. The standard smoke suite passed 12 of 12 on both runs (246 and 280 seconds). The cargo-specific checks ran again after layout changes.
* Check sound routing, interruptions, safe areas, thermal behavior and touch pacing on a physical iPhone. Chromium with software GL cannot verify those. Review the difficulty ramp and voice before expanding the prompt library.
