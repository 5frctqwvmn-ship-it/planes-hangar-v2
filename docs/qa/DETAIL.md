# Red Arrow and touch image quality

December 15, 2026. Review branch only. The owner reported a deformed cockpit and rejected the pixelated graphics of 4e6cbdc. That preview reduced resolution and disabled antialiasing on touch devices. Its softer image invalidates a direct speed comparison at equal quality.

The owner has the private side, three-quarter and front comparison sheet. Reproduce the six views per build with the commands below.

The comparison uses game renders from the same three cameras at 920 by 530 with antialiasing and full shadows. Previous shows 4e6cbdc opened directly in Enhanced. Revised shows Auto on WebGL2 with the Enhanced finish. The game was paused for the camera checks. Both sides retain the game environment. Eye and blink timing can differ. The live comparison chip changes materials on the current geometry. Use the pictures above for the shape change.

The original frame dipped just aft of the windscreen. The bottom rail left the cabin floor visible outside the glass. An opaque canopy also failed the transparent mesh test for placing the eyes. In a fresh browser this put the face on the nose. Red Arrow now uses one continuous crown, a skirt fitted into each fuselage section, narrower interior floor, recessed rear headrest and a curved surface for the existing joined eye texture. The original compare option intentionally shows clear glass. Tile detail, paint hooks, aircraft assembly groups and the original character voice are preserved.

## Quality checks

| Check | Previous touch Auto | Revised touch Auto |
| --- | --- | --- |
| Antialiasing requested | Off | On |
| Hangar ratio on a 3x screen | 1.35 maximum, could drop to 0.8 | 2 fixed |
| Standard race ratio | 1.1 maximum, could drop to 0.6 | 1.5 fixed |
| Sky City Sprint ratio | 0.9 maximum, could drop to 0.6 | 1.5 fixed |
| Hangar and standard race shadows | 1024 | 2048 |
| Sprint windows | Simplified mobile facade | Existing desktop race shader |

A 390 by 844 CSS pixel viewport with simulated touch and DPR 3 previously reported a 429 by 928 drawing buffer at the observed frame. Revised reported 780 by 1688. These are internal drawing pixels. Ratios are capped at device density. Performance remains an explicit lower-resolution choice. The city showcase has its own Fast option.

Review covered both sides, front, three-quarter, top and whole aircraft. The 2048 parked shadow matched a fresh render byte for byte in the 920 by 530 and 780 by 1688 buffers. Removing a caster and adding it back both refreshed the shadow. Moving props, builds in progress and live shows do not use this shortcut. Browser checks covered paint persistence, mode changes and the opaque windshield. The high-density Sky City launch kept MSAA and ratio 1.5 through ten slow intervals. Both aircraft were visible above the deck. The two covered frames and zero race clock preceded reveal and audio calls. This checks call ordering, not sound at the speakers.

## Equal-detail experiment

The two render paths use the same city, camera, time, shader, antialiasing, resolution and light data. Only the list of static lights submitted to WebGL changes. Padded bounds include each tile's tallest mast, billboard extent, minimum pixel size, halo and camera offset. Testing a tower depth pass, an extra depth box under the deck and alternative tile sorting did not establish enough benefit to include them.

| Frozen portrait Sky City launch | All fixed lights | With offscreen tiles omitted |
| --- | ---: | ---: |
| Submitted fixed lights | 17,307 | 3,065 |
| Draw calls | 82 | 82 |
| Triangles, both scenes combined | 141,320 | 112,836 |
| Mean GPU timer, ms | 1,088.2 | 1,048.9 |
| Median GPU timer, ms | 1,086.5 | 1,053.3 |
| Mean wall time per draw, ms | 1,090.3 | 1,050.0 |

Chromium with SwiftShader software graphics, 390 by 844, DPR 1, two racers, seed 371. Four batches in ABBA order, one untimed warmup then six timed frames per batch. Image readbacks were separate. All RGBA bytes matched between paths in portrait and in a separate 844 by 390 landscape run (6,189 of 17,626 lights submitted). The timer reduction of about 3.6% is small compared with variation between frames. This isolates drawing work and excludes movement and repacking. It does not show a whole-game speedup. See [raw trial output](city-detail.txt).

Higher resolution increases GPU cost relative to the rejected mobile build. The test machine still rendered the high-density launch very slowly. No iPhone, battery or temperature results are available. On a phone, check the first race, camera cuts at night, a second course and a return to the hangar, and record frame times with the same settings.

## Reproducing

Serve the repository on localhost port 8811 with tools/test/vendor populated per the integration notes. Specify CHROME if needed. Camera outputs go under /tmp. Run from the repository root.

```sh
git show 4e6cbdc:index.html >/tmp/old-index.html
SOURCE=/tmp/old-index.html OBSERVE=1 MODE=enhanced node tools/test/hawk-detail.cjs
node tools/test/hawk-detail.cjs
DPR=3 node tools/test/hawk-detail.cjs
node tools/test/pacing.cjs
node tools/test/preferences.cjs
node tools/test/city-detail.cjs
WIDE=1 N=0 node tools/test/city-detail.cjs
DPR=3 N=10 node tools/test/startup.cjs
```

## Regression results

- npm run test:static passed with the existing 27 Spanish UI keys falling back to English. It found 22,632 indexed clips and 250 packs.
- npm run test:smoke passed all 12 steps in 264 seconds. Checks covered boot, memory baseline, switching, assembly, studio, city showcase, two classic races, memory margin, a Letter Race answer and exit, narration cancellation and leaving during a course change. The second classic round added three geometries and no textures. This short check cannot establish long-term stability.
- The timing-policy test passed sustained 15 FPS and transient hitch simulations, fixed normal quality, explicit Performance recovery, idle and debug overrides. Its initial VM lacked the canvas stub needed by the new restore listener. The corrected harness passed.
- The separate high-density Sprint startup check passed launch visibility, sound ordering and leaving during preparation. The average launch interval over ten frames was 1,086 ms on SwiftShader with other QA running. This is a functional stress check only.
- One previous-build comparison job started without its asset server. That invocation failed to load pilot.js and timed out. A clean rerun with a local server produced all six previous-build captures.
