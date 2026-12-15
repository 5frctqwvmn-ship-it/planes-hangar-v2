# Sky City startup and mobile rendering

The [current cockpit and touch quality checks](DETAIL.md) supersede the earlier resolution settings and include an equal-detail Sky City test.

December 15, 2026. The owner reported an average of about 15 FPS and audio leading the opening. Previous preview c3830ff. The new work is on preview/enhanced-engine-and-learning only.

## Two causes of a frozen opening

In the original trace the game requested city sound 1,853 ms before the first combined frame returned from Three.js. The loader disappeared 1,644 ms before that return. The race now prepares both the takeoff camera and the introduction under the loading card. The clock stays at zero. Sound is released on a later animation callback after the opening is uncovered.

The old launch camera sat 34 feet below the runway deck. It could hide the entire grid even when frames were being submitted. The new camera tracks the front row from above the runway, widening the view for larger aircraft and portrait screens.

[Previous camera](sky-deck.png) · [New portrait camera](sky-grid.png) · [New landscape camera](sky-wide.png)

The captures use the debug shortcut past the intro. The UI and aircraft lineup can vary. The shots document camera visibility only. Their meters include contention with a separate smoke run. The portrait meter overlapped a corner of the race label, so the label was subsequently raised when the meter is active.

## Isolating cost

These are short fixed views on Chromium with SwiftShader, 390 by 844 CSS pixels and touch input. Each WebGL timer batch used one warmup and five timed draws at pixel ratio 1. The driver was allowed to finish between samples. Averages exclude image readback. Antialiasing settings were compared in fresh browser sessions on the prior renderer. They are directional measurements.

| Fixed view | With multisampling | Without multisampling |
| --- | ---: | ---: |
| Red Arrow hangar | 314.2 ms | 119.4 ms |
| Same parked view, reused shadow | 253.8 ms | 90.4 ms |
| Sky City launch | 918.6 ms | 738.4 ms |

The Sky City launch at 0.75 ratio without multisampling averaged 505.4 ms. A separate diagnostic at 0.9 without multisampling used four draws in each condition. The two full batches averaged 662.3 ms together. Hiding the entire city left 15.3 ms. Hiding only the tower tiles left 207.8 ms. Hiding the light, sign and street traffic group left 489.5 ms. These are overlapping costs. No such group is omitted from the game.

After conservative tile bounds and the mobile facade shader, two full batches at the same 0.9 setting averaged 529.0 ms together. This diagnostic predates the camera correction. The mobile shader estimates skyline reflections and reduces per-window detail. The camera correction shows more of the runway. These isolated numbers do not establish a phone speedup.

## Regression checks

1. Serve the repository root at localhost port 8811 with the five vendor scripts in tools/test/vendor, as described in the integration handoff. Set CHROME to the test browser when necessary. Use a new browser context.
2. Run node tools/test/pacing.cjs for simulated 15 and 30 Hz, an isolated hitch, a sustained slowdown before a camera cut, recovery, idle and a pinned ratio. This is deterministic logic coverage only.
3. Run TRIAL_SEED=14 NUM=6 node tools/test/startup.cjs, then TRIAL_SEED=14 WIDE=1 node tools/test/startup.cjs and TRIAL_SEED=14 COURSE=farm node tools/test/startup.cjs. Set SHOT to a path for a capture after timing. A previous HTML file can be inspected with SOURCE and OBSERVE=1.
4. The tests check both covered renders, zero race clock, the order of the first sound requests, launch motion, return to hangar and cancellation before reveal. The city tests also check camera height and a visible full racer. Use the actual device to check audible synchronization, motion, application switching, battery and thermals.

## Opening trace

One separate trace per version in Chromium with software rendering, touch input, 390 by 844, DPR 1 and seed 14. Red Arrow and Extra. The trace sampled 20 hangar intervals and 20 introduction intervals then entered launch directly and recorded 20 launch intervals. It did not capture images until after timing. These short samples are diagnostic. They do not represent a real iPhone, a full lap, a network load or a sustained speedup.

| Metric | c3830ff | Mobile revision |
| --- | ---: | ---: |
| Race request to loading card dismissal | 6,037 ms | 7,700 ms |
| Voice request relative to dismissal | 1 ms before | 16 ms after |
| City sound setup relative to dismissal | 209 ms before | 41 ms after |
| Median launch interval | 688.7 ms | 363.8 ms |
| Longest launch interval | 19,869.6 ms | 486.2 ms |
| End of launch pixel ratio | 1.0 | 0.6 |
| End of launch combined calls | 89 | 82 |
| End of launch triangles | 155,380 | 139,146 |

The loader stays up longer. In the old trace, the first combined submission did not even return until 7,681 ms after the race request. In the revised trace the final opening submission returned at 6,250 ms, then the game waited for GPU completion before dismissal. The old browser could queue draws and pay for them later. Its early introduction and hangar intervals looked artificially fast. In the touch revision long stalls trigger lower resolution even between camera cuts. The camera framing has also changed. The revised software launch still averaged only 2.7 FPS. Do not infer the size of a device improvement from the longest sample.

## Recorded checks

- Static passed, with 27 existing Spanish key gaps. The last full browser suite passed all 12 checks. The second round trip grew by 61 geometries and five textures, within the two-trip test margin. A longer memory test is still needed.
- Passed the opening and cancellation checks on Farmfield and Sky City. Six-racer portrait and two-racer landscape city captures show aircraft on the deck. These fixtures jump past the real countdown. The final timing capture retained the intro title because the shortcut bypassed the normal title dismissal.
- Simulated pacing passed after correcting the fixture to call raceQualityStart like a normal race. Quality switching, saved paint, face and settings checks passed. The meter reset when switching modes.
- The private host reported a successful deployment. The live browser opened the expected owner sign-in screen. Gameplay testing used the repository build locally. Device motion, audible output timing, GPU pressure, thermal behavior and battery use remain unverified.
