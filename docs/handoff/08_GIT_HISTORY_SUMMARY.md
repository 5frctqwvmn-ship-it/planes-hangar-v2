# Git History Summary

- `495ca25` (2026-11-27): Initial snapshot copied from `5frctqwvmn-ship-it/planes-hangar@c1e5dfb` into `planes-hangar-v2`.
- `71dc218` (2026-11-27): Bootstrapped `AGENTS.md`, `docs/handoff/*`, and `docs/WORK_LOG.md`.
- `39311cf` (2026-11-27): Runtime bug fixes, paired start/finish grandstands + 3D confetti, natural English Word Launch pronunciation overhaul, language-split VO manifests, and livery + English voice upgrades for Rochelle, Ishani, Bulldog, El Chupacabra, and Ripslinger.
- `77dc4d9` (2026-11-27): Opaque windshields, joined windshield eyes, `groups.cab` raycast fix, and movie-accurate procedural graphics for the 5 priority racers.
- `c6e3265` (2026-11-27): Bespoke `CHAR_EYES` Pixar-style sculpted windshield eyes and custom procedural liveries across all 12 original *Planes* (2013) roster aircraft.
- `d82d260` (2026-11-27): Custom 3D-to-UV baked 1:1 movie replica for Ripslinger (`p51d`) with `tools/bake_ripslinger.py`, carbon-black rear canopy/wings/gear, racing green nose & spinner, flames, checkers, `#13`/`RPX`, port wingtip `#13`, and centered emerald-green windshield eyes.
- `eda17cc` (2026-11-27): Completed 3D-to-UV movie-reference livery rebuild for all remaining 11 original *Planes* roster aircraft (Dusty, Fire Dusty, Bulldog Union Jack, distinct Ned & Zed twins, Echo & Bravo with Jolly Wrenches tails & red bandana, Skipper, El Chupacabra, Ishani, Rochelle, Leadbottom, Franz).
- `2eebb24` (2026-11-28): Performance optimization pass (beating v1 on race load, finish-line frame times, and GPU memory), playbackRate removal + English VO coverage check, character-first naming everywhere, and Age-4 learning + Grown-Up menu cleanup.
- `65956cf` (2026-12-05): Imported Otto (Blohm & Voss BV 141) from `planes-hangar@d5041b0` with merged EN/ES VO manifests and code review.
- `b619f3c` (2026-12-06): Imported Sir Loops-a-Lot (BAE Systems Hawk T1) from `planes-hangar@5c825fe` and upgraded both `bv141` and `hawk` to v2 `CHAR_EYES` joined Pixar windshield eyes and mouths.
- `9becb2a` (2026-12-06): Merged Red Arrow rename and re-recorded EN/ES voice packs from `planes-hangar@7f0f6d1`.
- Current commit (2026-12-08): Ported Gunnar Viking (`extra`) and Sun Wing (`jung`) from `planes-hangar@3115a44c` & `63501969` (1,543 EN/ES voice lines) and upgraded both to V2 Disney *Planes* (2013) procedural liveries, opaque windshields, and `CHAR_EYES`.
