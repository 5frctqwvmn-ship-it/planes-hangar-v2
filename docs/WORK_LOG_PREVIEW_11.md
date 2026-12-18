# Work log supplement for Preview 11

### 2026-12-18T01:23Z | Final lap speech memory

Goal is to avoid a second full victory pack on the finish approach. In index.html, gsWarm and gsSing now share voLine for Bulldog and skip the unrelated aircraft sharing his pack. Retain the existing whole decode fallback and song offset. Baseline Chromium Metro Spire with two racers made two requests and held an extra 11.3 MB. The calibrated line matched the full clip length and offset with max sample delta below 0.000036. Next verify both languages in playback, cancellation and the fallback. A memory spike alone does not establish the device failure.

### 2026-12-18T01:23Z | Race playback recovery

Goal is to restore the existing audio graph after an interruption. In index.html added a state listener, throttled resume attempts with immediate gesture retry, and checked currentTime only once per second during play. The original sndBus already requested resume during frames, so the paused test alone cannot explain the incident. Retry a frozen running clock after two unchanged observations. Exclude hidden tabs, intentional mute and listening from clock cycling. Next exercise a simulated stall, a real suspend in Chromium and a restart. Physical iPhone output remains unverified.

### 2026-12-18T01:24Z | Finish camera paint

Goal is to avoid swapping visible finishers to traffic paint. In index.html farFrame now holds the detailed model on the final approach (1200 feet) and immediately after crossing while racing. Keep tiny aircraft on the existing path using 36 and 28 buffer pixels for entry and exit. Baseline trailing Bulldog at 52 pixels lost his markings. Forcing the detailed model added 12 draw calls in that frame. Forced WebGL loss and restoration reproduced identical pixels on the baseline, so a solid black plane still needs device confirmation. Next run the finish regression and check a larger field.

### 2026-12-18T01:26Z | Repeatable regression

Added tools/test/metro-finish.cjs to check the final lap, near and distant paint, user mute, interrupted and stalled audio, restarts, the win show and bilingual clip boundaries. The clock advances in controlled steps. Chromium in the two-plane approach held 16.6 MB of voice data and issued one pack request. The full suite and the larger field are next. This cannot measure phone speakers or heat.

### 2026-12-18T01:26Z | Test instrumentation

The first run used the game's frame meter instead of the test analyser. Scoped the analyser to window._qaMeter in tools/test/metro-finish.cjs and restarted the check. The error was confined to the harness.

### 2026-12-18T01:27Z | Baked livery check

The next test found a harness assumption in tools/test/metro-finish.cjs. Bulldog wears a baked 512 square JPEG in his default race look. He does not require an optional graphics canvas. Check the loaded texture and look instead. Rerun in both orientations.

### 2026-12-18T01:29Z | Color evidence

GLTFLoader in this build wraps ImageBitmaps in CanvasTexture. Filtering all canvas textures falsely excluded the livery. In tools/test/metro-finish.cjs check the real body texture and count colored pixels in a test-only side view isolated from the course. No production readback. The diagnostic sound run passed, including matched clip samples and restart. Run with both assertions enabled next.

### 2026-12-18T01:31Z | QA and handoff

Added docs/handoff/13_METRO_FINISH.md with the reproducible steps and docs/qa/metro-traffic.png and docs/qa/metro-painted.png with the two controlled views. Both Metro Spire tests passed, including leading and trailing aircraft, two audio interruption scenarios, signal through restart, color pixels and both song offsets. Static validation passed with the existing Spanish warning and smoke passed 12 of 12. Standard voice memory fell from 27.3 MB to 16.6 MB in the two racer test. Keeping the detailed mesh cost 12 extra draw calls in a matched finish frame. Physical phone, long session and spontaneous all-black failure remain open. Next verify publication and owner play. The public branch carries these entries as docs/WORK_LOG_PREVIEW_11.md following Preview 10.
