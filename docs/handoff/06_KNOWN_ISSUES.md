# Known Issues (Baseline)

1. `raceAgain0` race condition: clicking Next then Back while `buildCourse` awaits leaves `RACE.on` true with zero racers (recorded as `known` in `tools/test/smoke.mjs`).
2. `showResults` 2600 ms timer: standings narration fires 2.6 s later over the next screen if the results card closes early (recorded as `known` in `tools/test/smoke.mjs`).
3. Word Launch TTS breakdown plays isolated schwa/phoneme clips ("puh" + "lane", "chuh" + "air", "peet" + "suh") before saying the actual word, making words unrecognizable for pronunciation practice.
4. WebGL geometry/texture memory climbs across multiple courses without LRU eviction.
5. `index.html` is 3.05 MB and `vo/index.json` is 1.44 MB.
