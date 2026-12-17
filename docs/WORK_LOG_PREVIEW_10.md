# Work log supplement for Preview 10

### 2026-12-17T00:15Z | Question layout

Goal: keep the equation clear at the start of a question. A browser run revealed a temporary overlap on the first rendered frame. In index.html, bubbleHer, bubbleFrame and talkBand now use the resting card position. Added a layout regression in tools/test/number-race.cjs. The check failed as expected on the previous revision with 27.98 CSS pixels of overlap in landscape. The fix passed at 844 by 390 and 390 by 844. Static validation passed with an existing Spanish translation warning. Check a cold start on a phone next.

### 2026-12-17T00:17Z | Integration

Goal: document this follow-up without copying historical logs. Added docs/handoff/12_QUESTION_LAYOUT.md and this standalone supplement. Existing log and handoff history remain intact. Verify the published branch and the number card in the browser. Physical device review remains open.
