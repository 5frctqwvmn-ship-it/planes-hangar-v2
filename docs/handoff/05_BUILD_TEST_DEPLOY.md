# Build, Test, and Deploy

- **Build:** None (static files served directly by GitHub Pages).
- **Static check:** `npm run test:static`
- **Smoke test:** `npm run test:smoke` (requires Playwright Chromium).
- **Deploy:** Push to `main`; GitHub Pages automatically deploys to `https://5frctqwvmn-ship-it.github.io/planes-hangar-v2/`.

## V2 browser preview

[Play the preview](https://5frctqwvmn-ship-it.github.io/planes-hangar-v2/preview/). The site root serves the existing comparison game. The preview directory has a separate static copy of the game and its relative assets. Git reuses identical files by their content. Keep the root game in place when updating the preview. Both paths share an origin and may see the same local game data. Use a fresh browser profile for tests.

Choose Learn, Number race, Addition and +1. After the first picture, count the whole group, tap + and count the second group. The choices unlock after the equation finishes. On a device with a local English voice, the prompt ends with “equals”. Without one, the existing English question and word clips say the expression followed by “is”. The public preview uses the same English audio files as revision 771175c. Keep the local vendor scripts, the seven compressed geometry files and the notices in LICENSES with the preview.

For a local check, run `python3 -m http.server 8000 --bind 127.0.0.1` from the repository root and open `http://127.0.0.1:8000/preview/`. Test the hangar, a race, the two ground crew controls and the addition sequence. Verify that early taps on the second group or a choice have no effect during guided counting. Run the root test commands separately for the comparison build.
