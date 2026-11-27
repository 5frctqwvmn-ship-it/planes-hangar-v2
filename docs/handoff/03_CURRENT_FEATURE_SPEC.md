# Current Feature Spec

1. **Bug Fixes & Runtime Optimizations:**
   - Guard `raceAgain0` with a monotonic race-run ID incremented on `endRace()` so cancelling during `await buildCourse()` never leaves `RACE.on === true` with zero racers.
   - Track and clear the 2600 ms `setTimeout` in `showResults` on card close / `endRace()`.
   - Batch DOM reads before writes in `lnTouchTap`.
   - Cap cached course geometries/textures (LRU disposal) to curb WebGL memory growth.
   - Split `vo/index.json` into language-scoped manifests (`vo/index-en.json`, `vo/index-es.json`) while maintaining backward compatibility for `check-static.mjs`.
2. **Movie-Inspired Race Grandstands & Start/Finish Confetti:**
   - Add paired start/finish grandstands, festive pennant lines, overhead start/finish gantry banners, and 3D confetti cannon bursts on race start (GO!) and race finish across courses, themed to Wings Around the Globe locations (NYC/Metro Spire, Iceland/Glacier Bay, Himalayas/Snowcap Pass, Propwash/Farmfield, Red Rock Canyon, Sun Temple/Mexico, Lighthouse Coast, Lookout Ridge, Armada/Carrier).
3. **English Pronunciation / Word Breakdown Overhaul:**
   - Eliminate unnatural isolated schwa/consonant fragments ("puh-lane", "kuh-lim", "chuh-air", "peet-suh", "or-kiss-truh") in Word Launch.
   - Model the real whole word clearly FIRST, then play a natural, recognizable breakdown (clean spoken syllables for multi-syllable words; crisp onset/word articulation without fake "-uh" vowels for single-syllable cluster words), then blend back into the whole word.
4. **Priority Original-Roster Character Upgrades (English only):**
   - Rochelle (`bonanza`), Ishani (`longez`), Bulldog (`dh88`), El Chupacabra (`geebee`), Ripslinger (`p51d`).
   - Do NOT alter custom/new characters added by the owner.
   - Upgrade character liveries/details/faces (verified via top/left/right rendered views) and add richer, character-distinct English voice lines and tuned character voices.
