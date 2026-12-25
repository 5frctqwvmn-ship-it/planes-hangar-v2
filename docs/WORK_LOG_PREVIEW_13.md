# Preview 13 work log

### 2026-12-25T14:26Z | Little King airframe

Added littleking.js with the independently built six assemblies, shared painted atlas, two propeller blades, a fitted eye surface and lower geometry detail for traffic. Used the provided front and rear toy views. Node syntax check passed. Verify face position, wing markings, normal direction and paint in the preview.

### 2026-12-25T14:27Z | Roster and controls

Registered littleking as the last entry in index.html. Added the six builder groups, engine, two city detail levels, animated joined eyes, hangar preview URL, custom show, bilingual part captions and a parking slot. Preserve saved indices. Next check the rendered geometry, controls and generated voice inventory.

### 2026-12-25T14:32Z | Little King radio and wind chime

Wrote original English exchanges with five returning racers plus race, learning and win calls. Added Spanish support and tagged lookups. Measure the actual recorded line duration for replies. A single short wind chime effect loads during his show, plays at the roll or on a tap and stops on exit. Voice packing and browser checks pending.

### 2026-12-25T14:35Z | Airframe review

Tightened the windshield surround and parked the prop out of the sight line of his eyes. Drew diamond checks on the elevators and rudder, placed the markings farther inside the wingtips, and adjusted the cowl mouth ray and gear fairings. Verifying the edited geometry and field portrait in Chromium.

### 2026-12-25T14:39Z | Voice recordings, field card and replay

Packed 33 approved custom Irish voice calls, 15 partner lines using the existing roles, 13 Spanish character clips and 74 narrator and commentary clips. Added four version 2 mono MP3 sprites and appended 135 keys across the combined and language indexes without modifying old entries. Balanced the standalone chime and shipped a WebP from fieldShoot with metadata. Added an English radio replay to the information card. Checked all character English lines by ear. Browser decoding and gameplay tests next.

### 2026-12-25T14:45Z | Instrumented checks and picker layout

Added tools/test/littleking.cjs with a browser-only harness. Corrected an early initialization failure in the test. The first fully rendered forced exchange timed out waiting for the reply. With drawing suspended only for the conversation, the two speakers, radio, 135 decodes, 30 directed dialogue selections, field membership, assembly, LOD coordinates, tap chime, win voice, and chime cleanup passed. The race and win were rendered. Aligned apron lines to the six first-row slots and removed misleading generic model credits and invented aircraft history from the info panel. Final checks pending.

### 2026-12-25T14:47Z | Front parking row and rendered race

The 405 by 720 field showed overlapping labels on the new six-plane row. Staggered alternate labels on that row. A drawn 405 by 720 Farmfield Classic test confirmed both recorded lines in the triggered Bulldog exchange, and closing the radio cancelled the pending Dusty reply. The second regular smoke pass completed 12 of 12 in 269 s before this small picker and info layout pass. Checking both orientations.

### 2026-12-25T14:49Z | Preview 13 verification and handoff

Rotated the field camera for wider screens and aligned the badge positions with projected parking spaces. Added docs/handoff/15_LITTLE_KING.md and seven Chromium captures. Both field layouts tested without overlapping labels. Selection opened design, paint applied and cleared, solo and race chimes fired. All 22632 prior keys have identical clip locations. Static passed with the existing 27 untranslated keys. Both standard smoke runs passed, targeted check passed and a separate drawn pass logged both speakers. The final field and info edits were tested separately. Private package 50988ec matches all 548 files. Review on an actual phone is still needed. The release supplement keeps the historical log out of the upload.
