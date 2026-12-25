# Preview 13 | Little King

December 25, 2026. V2 integration branch `preview/enhanced-engine-and-learning`, based on Preview 12 (`80f1dc6`). Keep production and V1 untouched. See [this release's work log](../WORK_LOG_PREVIEW_13.md).

## Try the character

* Open `index.html?plane=littleking`, or use the second parking space from the left in the nearest row on the field. The field normally opens the paint studio. Tap its checkmark to return to the hangar.
* In English, expand the information card and tap **Radio Dusty**. Tap again after the reply to hear the next pilot. The radio cycles Dusty, Bulldog, Red Arrow, Gunnar Viking and Sun Wing. The next cycle reverses who calls first. Close the card or tap Stop radio to interrupt.
* Try Classic with one of those pilots. Actual chatter depends on overtakes, available time and announcer priority. In Number Race, a successful answer can trigger the existing catch-up conversation. The radio is the deterministic way to listen.
* Use **Win show** for a wing wag, loop, snap roll and salute. Listen for the chime at the roll or tap the flying plane during the show. The music slider controls the effect. It is independent of the dialogue volume.

## Changes and constraints

* `littleking.js` defines a procedural model and one lazily drawn 1024 square atlas shared across instances. Geometry is authored in feet then converted for the existing builder. Two simplified traffic variants use the same section curves. The windshield follows the cockpit crown and carries live eyes. The chin sits on the curved cowl. The two owner supplied toy views guided the shape and asymmetrical graphics. Tiny lettering is illustrative, geometry outside the views is inferred and the game scale is an estimate.
* `index.html` appends ID `littleking` to ORDER, preserving all 26 existing indices. It registers the six groups, fixed gear, prop, engine, field, face, paint, traffic, race, show, radio, localized assembly text and recorded line lookup. The field image in `models/field/littleking.webp` and metadata in `models/field/meta.json` come from fieldShoot.
* `vo/en-pv-xm_king-r.mp3` contains 33 new English character clips plus 15 matching calls and replies in the five partners' voice recipes. The original Irish voice is saved privately. Do not put private voice IDs, generation state, or reference photos in Git. Use the existing character keys in PLANE_TALK and kingRivals for future changes. Only character lines use the Little King tag. Shared learning prompts retain existing recordings.
* `vo/es-pv-xm_kings-r.mp3` contains 13 Spanish character cues with a separate Spanish voice. Named conversations and the card radio are English only. The two `vo/*-bl-king.mp3` packs each add 37 UI, build, announcer and results recordings. They use the established Kokoro recipes in tools/tts, including the approximate narrator blend. Numbers in the English results are spoken as ordinals. Build and character packs use the existing 24 kHz mono 32 kbps MP3 path. The 3.35 second `vo/king-chime.mp3` is a separately decoded 44.1 kHz effect. Only one chime can play at a time.
* `vo/index.json`, `vo/index-en.json` and `vo/index-es.json` retain all old clip locations. These are additive packs. Preserve the new supplemental locations on voice rebuilds. The pack names returned by voAllLines are logical groups. Read the manifests for physical locations.
* No remote learning data, recording requirement, new shader pass or global quality change. The 1024 color atlas has a cost of roughly 5.3 MiB including mipmaps when resident. No claim of faster device performance.

## Checks

Run `npm run test:static` and `npm run test:smoke`. For the targeted test serve the repository root at 127.0.0.1 port 8811 and run `CHROME=/path/to/chromium node tools/test/littleking.cjs`. Optional SHOTS points to an existing directory for captures. The harness injects test access only into the served copy. It skips drawing during one forced exchange to keep the browser audio clock and software rendering in sync. It restores rendering for screenshots and accelerates the finish by positioning the racers near the line.


### December 25 review

| Check | Result |
| --- | --- |
| Static, standalone syntax and manifest comparison | Pass. All 22,632 original locations retained. The indexes now have 13,283 English and 9,484 Spanish keys in 254 packs total. Static still warns about the existing 27 untranslated UI keys. |
| Full repository smoke | Two runs passed 12/12, including two race trips, Sky City and both cancellation checks. Second run took 269 s on software GL, before the final field label and info text edits. |
| Targeted Chromium run | Pass. Checked two face meshes, field membership, both traffic variants, all six ruler steps and flight, 135 new decodes, 30 directed race cues, the Dusty recording and reply, forced Bulldog exchange, finish, tapping, sound cleanup and winner calls. |
| Separate manual checks using Chromium and Web Audio | Reviewed both toy views against rendered angles, listened to takes, selected matching voice clips, inspected radio cancellation and recorded calls, confirmed paint uniforms on and off, and verified one untapped chime in the hangar solo show. |
| Field | Rotated the camera and label offsets in landscape to use the wider screen. The final 405 by 720 and 844 by 390 checks measured zero overlapping name rectangles. Both orientations opened Little King from his slot. |
| Issues during QA | A test hook referenced a binding too early, and one field test attempted to open the info card with the paint studio still open. Corrected the test setup. A first drawn forced exchange timed out. A separate drawn 405 by 720 run logged both Bulldog exchange clips on the audio clock. Cause of the first timeout remains unconfirmed. |

See [front quarter](../qa/king-left.jpg), [rear quarter](../qa/king-back.jpg), [portrait field](../qa/king-field.jpg), [landscape field](../qa/king-widefield.jpg), [radio](../qa/king-radiofinal.jpg), [race](../qa/king-race.jpg) and [win](../qa/king-show.jpg). These are real Chromium captures. The close views use a positioned game camera. Course timing in the race captures comes from debug controls.

Pending owner review on iPhone, including accent, partner timing under load, phone audio routing, model proportions and lettering. The ordinary Spanish cues are separate. English partner-specific scripts have no Spanish translations. No physical device, thermal, or frame rate measurements were taken.
