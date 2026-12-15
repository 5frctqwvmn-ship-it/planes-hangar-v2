# V2 preview evidence

The [current cockpit and touch quality checks](DETAIL.md) supersede the earlier resolution settings and include an equal-detail Sky City test.

Captured in headless Chromium with SwiftShader. These are renders of the game with the original game assets, including procedural geometry. No composited reference images. Review the private build in the owner's account. The public GitHub Pages build is unchanged.

The [mobile startup report](SKY_START.md) covers the later changes to touch Auto, race audio, rendering and Sky City.

Read the [whole-build comparison and fixed-camera measurements](PERFORMANCE.md) first for timings and regressions. The earlier mode experiments below predate the spectator changes.

## Pictures

- [Matched Red Arrow finishes](comparison.jpg) shows the same camera and environment for each row. Both columns have the corrected seats and new hangar. Original restores clear glass to show the interior. Enhanced uses an opaque blue canopy, clearcoat, wheel rims and ground shading. The older individual JPEGs in this directory predate the fleet pass.
- [Other views](views.jpg) covers front, sides and overhead. [All 26 entries](fleet.jpg) uses an inspection camera and a still per selection. The shuttle camera was shortened after the initial diagnostic camera intersected the roof. These are a first visual sweep, not an exhaustive animation or customization test.
- [Flight sequence](flight.jpg) includes assembly, race launch, chase, the two sides of Farmfield's finish, an accelerated finish and the active Red Arrow win routine. The comparison chip was subsequently hidden during assembly. The diagnostic jumps race time and uses a forced winner. There is no claim that a still proves motion or sound.
- [Eleven spectator blocks](stands.jpg) looks at the new vehicle terraces. Finish pylons remain in the foreground. Sky City renders a second scene in normal play which the close-up test does not draw. Review the full skyline in the game. The added rows are cutouts in 3D terraces. Check side angles on the phone.

## Tests and limits

| Check | Observed result |
| --- | --- |
| Static | Passed. 27 pre-existing English UI keys have no Spanish counterpart. Both languages' pack files remain in place. |
| Chromium smoke | 12 passed. Boot, memory baseline, three switches, ruler steps, studio, Sky City, two completed classic races, memory threshold, Letter Race, narration cleanup, Next and Back cancellation. |
| Memory | 76 geometries and 37 textures initially. After first race 206 and 57. After second 232 and 58. The second trip grew by 26 geometries and one texture. This passed the threshold but two trips cannot rule out a leak. |
| Race setup | Red Arrow stayed first and out of the guest set across Random, Surprise Me, Random, closing and reopening. Eight unique racers. Explicit deselection remains possible. |
| Course routing | 11 starts. Each added a spectator mesh. Sky City pointer drag left flight control null and no hint visible. |
| Win show | The cargo-door test hook returned false on the Hawk. The solo button is the correct entry point. Verified the active maneuver was Hawk with no error banner. |
| Reading | Synthetic five-card round and all eight kinds, first miss recorded immediately, two misses, double tap, replay, correct with help, skip, leave, quiet listening, build sequence, profile changes and saved journal reload passed. |
| Dashboard | Synthetic migration, export, two schema versions, repeated import, corrupt file rejection, malformed queue warning and unchanged legacy raw data passed. Physical storage exhaustion, native sharing and real data remain unverified. |
| Audio | [Results](teaching.txt) cover generated strings, pack bounds and sample decoding. 18 comparisons across six packs, each sampled at beginning, middle and end. Slice differences remained below the test tolerance of 0.01 in normalized amplitude. No new voice generated. Listen to phoneme clarity and boundaries separately. |
| Mobile meter | Optional ?meter startup and reset with a quality change passed at 390 by 844. This was a separate check after the smoke pass. |
| Preferences | Verified custom paint, quality switch, face and opaque canopy, reload, Capitals Only and adult level overrides. |
| Teaching format | Tagged 44.1 kHz mono test audio at 64 and 96 kbps retained the source rate and boundaries. These are test tones. The production library is unchanged. |

## Performance

[Starting measurements](baseline.txt) include paced and unpaced hangar, loaded race, simulation without drawing, frozen shadows, reduced resolution, finish and repeated course loads. [Interleaved controls](repeat.txt) are interim mode comparisons from a single browser. Both use 405 by 720 and exclude screenshots. The first measurements used short windows, some with concurrent jobs. Wall time, JS outside renderer and CPU submission time are distinct. Never infer device speed or battery life from these samples. One cold start and one intercepted reload do not establish network caching.

Two 50-frame samples per mode in the interim test averaged 235.94 ms in the Original hangar and 254.99 ms with Enhanced. For race launch the original governor averaged 534.00 ms versus 294.12 ms with Auto. DPR fell from 1 to 0.6 in the overloaded software renderer. These runs predate the final crew pass. Use the separate branch comparison for the net result.

## Open checks

- Physical iPhone Chrome in portrait and landscape, visual inspection of moving parts and high-speed camera cuts, battery use, thermal behavior, background and return, storage quota and long-session stability.
- Full customization matrix, all actor voices and clarity, vehicle silhouettes from all viewpoints, close-up material tuning across the roster and the rest of the environment.
- Additional reading tasks, recorded phoneme models, larger vocabulary and sentence sets, effect of assistance and integration into more races. The preview profiles use game evidence only.
