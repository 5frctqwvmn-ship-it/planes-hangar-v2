# Preview 8 | Windshield expressions and rendering work

December 15, 2026 (Chicago). Reference build 9e4def3. Owner review pending.

## What the measurements mean

Chromium using SwiftShader in the development environment. These counts describe submitted work, not throughput, physical GPU time, energy, temperature or thermal throttling. No test here establishes a 10x improvement during active play. The GPU still shades visible pixels, renders moving aircraft and uses the current quality settings. The new CPU checks and partial index uploads have a cost. No asset files were changed. No changes to mobile resolution, antialiasing, lighting quality, shadow resolution, animation timing or target frame rate were used to obtain the differences.

### Hangar

Enhanced, settled Red Arrow, 240 by 160, pixel ratio 1, MSAA on. An injected sequence advances the normal parked logic 150 times at 15 Hz. The game limits simulation steps to 50 ms. The setup advances 190 ticks with drawing stubbed out to isolate a settled camera. Both measured traces use the actual renderer. The test drains the queue and yields between ticks, so elapsed time is intentionally excluded. A first synchronous attempt blocked browser fence progress and was discarded.

| Counter | Preview 7 | Preview 8 |
|---|---:|---:|
| Renderer submissions | 150 | 8 |
| Main pass draw calls | 15,750 | 832 |
| Main pass triangles | 5,651,100 | 301,392 |
| Changes of the eye animation key | 7 | 7 |
| Changes without a draw | 0 | 0 |

The new path issued one initial draw and one for each eye change. This is 18.75 times fewer submitted frames for this idle trace only. Both traces redrew on camera movement and page resume. Active animation, the editor and races bypass reuse. The frame meter reports resting on a held image. The first shadow pass can vary with warm-up and is excluded from main pass counts.

### Outdoor courses

Four matched course cameras for each venue at 640 by 360, one near the stands and three along the route. Counts are sums of main pass submissions for the environment in each set, excluding racers and UI. Seed 34 with the same loading order in each pair of runs. Image readback is used for comparisons only.

| Course ID | Calls before | Triangles before | Calls after | Triangles after | Triangle reduction |
|---|---:|---:|---:|---:|---:|
| farm | 430 | 1,145,970 | 365 | 818,852 | 28.5% |
| skyline | 590 | 1,383,402 | 504 | 1,041,434 | 24.7% |
| mountain | 484 | 1,287,934 | 405 | 950,150 | 26.2% |
| coast | 540 | 1,289,653 | 457 | 959,545 | 25.6% |
| canyon | 518 | 904,750 | 444 | 604,068 | 33.2% |
| glacier | 566 | 1,144,135 | 476 | 819,019 | 28.4% |
| pyramid | 568 | 1,436,162 | 481 | 1,135,486 | 20.9% |
| lookout | 520 | 1,242,488 | 453 | 976,396 | 21.4% |
| armada | 564 | 913,992 | 492 | 659,036 | 27.9% |
| carrier | 399 | 1,049,914 | 320 | 748,310 | 28.7% |
| All 40 views | 5,179 | 11,798,400 | 4,397 | 8,712,296 | 26.2% |

The scene profiler found that five ground crew bodies contributed 47,968 triangles even in views away from the finish. Broad scenery batches and terrain tiles also stayed in the draw list. The changes reduced main pass draw calls by 15.1% on this camera set.

36 of 40 JPEG pairs from separate runs matched byte for byte. The four Carrier Launch files differed. Their root cause across independent runs was not established. For that reason a stronger check compares the full and culled versions of one frozen scene without reloading, including all RGBA channels. All 40 controlled comparisons matched, including all four Carrier Launch views.

### Sky City Sprint

Two racers, Red Arrow and Gunnar Viking. Compared the same frozen launch frame in one WebGL context, once with the entire tower batch and twice with visible segments and front-facing directions. No GL errors or changed RGBA channels. Preserved MSAA. These are specific views, independent of the outdoor course totals.

| View | Calls before and after | Triangles before | Triangles after |
|---|---:|---:|---:|
| 390 by 844 | 85 | 114,144 | 88,264 |
| 844 by 390 | 97 | 147,400 | 113,604 |

## QA and limits

- Static test passed. The existing warning covers 27 English UI keys without Spanish counterparts. 22,632 clip references and 250 pack files were present. This does not check every clip by ear.
- Smoke on the final game source passed all 12 checks in 233 seconds. Covered boot, initial memory, switching aircraft, construction, studio, free city, two classic race round trips, memory margin, Letter Race, results narration cancellation and course change cancellation. Renderer counts on the final two round trips went from 265 geometries and 62 textures to 266 and 62. No extended soak claim.
- Eye canvas test passed all 26 profiles, gaze changes, racer style, closed lids, six lash masks and a distinct second twin. The open and closed alpha tests had zero silhouette differences. Reviewed front and oblique game captures for all entries, including a separate oblique view of Zed. Seven parked blade angles adjusted after reviewing the first frontal captures. An arbitrary low camera can still put a nose, wing or moving propeller in the way.
- Pacing and frame meter checks passed. The meter test verifies labeling and resets only. The device is a software renderer and cannot reproduce the owner's battery or thermal experience.
- The phone follow-up should compare the same brightness, orientation, aircraft, quality and route from similar battery and temperature conditions. Check warm and cold launches, identical race intervals and low battery behavior. Separate idle, active orbit and racing results. Confirm the eye fit at phone size and after reloading saved placements.

## Reproduction

Use the normal Playwright and local vendor setup with CHROME pointing to Chromium. Run the following from the repository root with an HTTP server on 127.0.0.1 port 8811. All data in these tests is synthetic. The same-scene test writes its captures to the current output directory, so retain any independent JPEG comparisons first.

```sh
git show 9e4def3:index.html > /tmp/preview7.html
npm run test:static
npm run test:smoke
node tools/test/pacing.cjs
node tools/test/meter.cjs
node tools/test/eye-canvas.cjs
SOURCE=/tmp/preview7.html BASELINE=1 node tools/test/expressions.cjs
node tools/test/expressions.cjs
SOURCE=/tmp/preview7.html node tools/test/parked.cjs
node tools/test/parked.cjs
for legs in 'farm skyline mountain coast' 'canyon glacier pyramid lookout armada carrier'
do
  LEGS="$legs" SOURCE=/tmp/preview7.html BASELINE=1 node tools/test/venue-views.cjs
  LEGS="$legs" node tools/test/venue-views.cjs
done
CHECK_RGBA=1 LEGS='carrier farm skyline mountain coast canyon glacier pyramid lookout armada' node tools/test/venue-views.cjs
node tools/test/sky-work.cjs
WIDE=1 node tools/test/sky-work.cjs
```
