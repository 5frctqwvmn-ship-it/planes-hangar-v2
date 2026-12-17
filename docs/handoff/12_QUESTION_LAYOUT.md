# Preview 10, December 16, 2026 (Chicago)

This follows [Preview 9](11_INTEGRATION.md). The correction applies to the positioning of the question card, speech bubble and camera framing. Keep the speech bubble and the question cards in the same HUD positioning context. Use the card's layout position even when the CSS slide is in progress. This keeps the first equation legible while retaining the animation.

Run `node tools/test/number-race.cjs` with the server and browser in the integration notes. The added test holds the first camera update across a 40 CSS pixel slide and checks that the bubble stays 10 to 14 pixels above the card. See the [follow-up log](../WORK_LOG_PREVIEW_10.md). Check again on a physical phone.
