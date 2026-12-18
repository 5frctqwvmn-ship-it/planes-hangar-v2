# Preview 11 | Metro Spire finish, December 17, 2026 (Chicago)

This follows [Preview 10](12_QUESTION_LAYOUT.md). The report concerns persistent silence and a black aircraft before the final finish on Metro Spire Circuit (skyline). Race type unknown. Tests use Classic. Keep production and V1 unchanged. [Work log](../WORK_LOG_PREVIEW_11.md).

## What changed

* raceThrill preloads voice packs for the first two racers. Red Arrow shares Bulldog's race pack. Either used to cause gsWarm to separately fetch and decode that entire recording for one song. gsSong now prepares just the actual singer's 6.355 second clip through the existing voLine cache. The band, lead, skip, voice settings, cancellation tokens and fallback decoder remain in use.
* A tap, visible page return or audio state change can resume the same graph. The engine bus already called audio() each frame. Resume requests are now rate limited, with immediate retry on a tap. During active playback, two unchanged one second clock observations despite a running state trigger a suspend and resume cycle, with a 15 second cooldown. No timer runs when race frames stop. This check leaves muted settings and microphone listening alone.
* A wide shot could put trailing racers on their distant traffic models even at the gate. finishDetail preserves full paint in the last 1200 feet and for 1.5 seconds after crossing during the race, entering at 36 buffer pixels and leaving below 28. The original focus rules and Sky City path remain intact. No resolution, texture or lighting reduction.

These are real failure modes and mitigations. We could not reproduce a spontaneous permanent loss of sound or an entirely black Bulldog. A common device cause is unproven. In the old build a suspended context stayed stopped with frames paused. With frames running, the old engine bus already attempted to resume it.

## Visual inspection

The following controlled inspection holds the same pose and lighting in the actual course and moves the camera closer after freezing the model choice. It shows the two available meshes at readable scale. The unmodified finish camera saw Bulldog at 52 buffer pixels. These pictures do not show an iPhone failure.

| Distant mesh previously selected | Detailed mesh retained |
| --- | --- |
| ![Traffic copy missing markings](../qa/metro-traffic.png) | ![Detailed paint with stripes and number](../qa/metro-painted.png) |

## QA

Controlled two racer run with Red Arrow leading and Bulldog trailing, 390 by 844, Chromium SwiftShader, Enhanced, against 4a2b032. Memory is the game's estimate for voice data only, excluding decoder temporaries. Draws are from a single corresponding finish frame, with no FPS or battery inference.

| Metric | Previous | Preview 11 |
| --- | ---: | ---: |
| Requests for shared English pack | 2 | 1 |
| Extra full decode retained (MB) | 11.3 | 0 |
| Song slice retained (MB) | 0 | 0.61 |
| Total final lap voice memory (MB) | 27.3 | 16.6 |
| Draw calls | 138 | 150 |

* Static checks passed with the existing 27 Spanish UI key warning. Smoke passed 12 of 12 in 199 seconds.
* Run a static server at 127.0.0.1 port 8811 from the repository root, with local vendor scripts per [testing notes](../../tools/test/README.md). Run `node tools/test/metro-finish.cjs` and `LARGE=1 LANDSCAPE=1 DPR=2 node tools/test/metro-finish.cjs`. Set CHROME to a Chromium executable when needed.
* Both controlled two lap runs passed in Chromium, two aircraft portrait and six landscape. The harness advances time to selected moments. It renders the finish, tests a trailing and a winning Bulldog, checks the body map and samples a separate isolated side view. Red, blue and white pixel counts were 222, 63, 50 and 220, 63, 41. The readback is test only.
* Both runs measured advancing audio time and nonzero output before and after forced suspension, simulated falsely running clock, results, restart and anthem. Mute respected during the suspension test. Song skipped zero seconds. English and Spanish clips matched full decode lengths (152523 samples) and offsets, maximum absolute sample delta under 0.00004. Separately checked slices disabled, zero voice setting, repeat cache hits and the extracted English audio.
* Forced WebGL loss and restore in a separate frozen pose returned identical pixels before and after restoration on each build. This test deliberately triggers a graphics reset. No such reset occurred in the regular test.
* Check the same last lap and a rematch on the original phone, including any device audio interruption. Confirm that voices, engines, music and markings persist. A system denial of audio playback may still need a user gesture. Hardware thermals, iOS audio routing and prolonged playback remain unverified.
