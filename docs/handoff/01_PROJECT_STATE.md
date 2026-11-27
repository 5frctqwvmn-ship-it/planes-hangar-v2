# Project State

- **Baseline snapshot:** Cloned from `5frctqwvmn-ship-it/planes-hangar@c1e5dfb` on 2026-11-27.
- **GitHub Pages:** Enabled on `main` (`/`).
- **Static checks:** Passing (`npm run test:static`).
- **In progress:**
  1. Runtime bug fixes (`raceAgain0` cancellation guard, `showResults` timer cleanup, `lnTouchTap` layout batching, course GPU memory LRU disposal).
  2. Movie-inspired start/finish grandstands, banners, and 3D confetti bursts across race courses.
  3. English pronunciation breakdown overhaul in Word Launch (natural whole-word-first + clean syllable/onset articulation without distorted isolated schwa clips).
  4. Visual and English voice upgrades for Rochelle (`bonanza`), Ishani (`longez`), Bulldog (`dh88`), El Chupacabra (`geebee`), and Ripslinger (`p51d`).
  5. Asset payload optimizations (splitting `vo/index.json` by language, texture/model compression, modularizing scripts).
