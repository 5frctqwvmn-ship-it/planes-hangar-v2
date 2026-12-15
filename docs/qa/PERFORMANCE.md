# Performance review, December 15

The [current cockpit and touch quality checks](DETAIL.md) supersede the earlier resolution settings and include an equal-detail Sky City test.

## Two-aircraft Farmfield launch

The preview spent less time per frame on average. The longest frame and the number of long tasks both regressed. The current evidence supports a resolution governor on overloaded hardware. It does not establish a 10x or 50x speedup, lower iPhone battery drain, or an iPhone frame rate.

| Measurement | Reading prototype 6c97967 | Integration 29b013c |
| --- | ---: | ---: |
| Boot to debug ready | 7,326 ms | 7,334 ms |
| Aircraft switch | 3,477 ms | 4,439 ms |
| Race request to intro | 6,143 ms | 5,062 ms |
| Mean launch frame | 554.94 ms | 452.60 ms |
| Frames per second from mean time | 1.80 | 2.21 |
| Mean of run medians | 503.0 ms | 391.6 ms |
| Mean of run p95 values | 1,256.4 ms | 1,148.9 ms |
| Slowest frame across both runs | 2,518.4 ms | 3,711.0 ms |
| Mean JS outside renderer | 1.51 ms | 22.51 ms |
| Mean renderer CPU submission | 20.23 ms | 30.05 ms |
| Long tasks across both windows | 6 | 13 |
| Ending internal pixel ratio | 1.0 | 0.6 |
| Ending draw calls by run | 65, 87 | 76, 85 |
| Ending triangles by run | 199,085 and 275,937 | 164,161 and 198,437 |
| Ending shader programs by run | 38, 40 | 41, 42 |
| Ending geometries by run | 187, 209 | 186, 218 |
| Ending textures by run | 54, 55 | 57, 60 |
| Mean ending JS heap | 77.84 MB | 78.51 MB |

[Raw output](compare.txt) comes from tools/test/compare.cjs. Both pilots used the same two aircraft, course and launch shot. The processing order was prototype, preview, preview, prototype with one random seed per pair. Each run used a fresh Chromium browser at 405 by 720, DPR 1, intercepted local game files and SwiftShader. Two 50-frame windows per build exclude the first few frames, JPEG encoding and readback. P99 is the maximum for each window. Frame percentiles in the table are means of the two run summaries, not pooled percentiles. JS includes resize and driver stalls and the submission value is not GPU execution time. Long-task counts include the short lead-in. Scene counts are snapshots. Identical seeds cannot force identical timing, camera interpolation or draw lists. File packaging and repository uploads overlapped parts of the experiment. The later teaching-audio selection and decoder changes are outside this measured build.

The mean reduction of 18.4% corresponds to about 1.23 times the throughput, with a sharpness tradeoff. The race request to intro fell about 17.6% in these samples. Two runs do not establish repeatable load-time gains. Investigate the switch slowdown and the 3.71 second outlier before promotion. Do not infer a cause from this sample. Instrument shader compile and the timing of each resize separately on a device.

## Controlled drawing cost

The [baseline](baseline.txt) used an earlier, short moving scene. Typical simulation without drawing was far cheaper than launch rendering. The [interim mode test](repeat.txt) compared two governor settings on the same running build. Its larger difference does not represent the net gain after all changes.

For a second test the camera and simulation were stopped within the Farmfield launch. The command used N=10 DRAIN=1 TRIAL_SEED=14 node tools/test/ablate.cjs on the same local server. WebGL timer queries were collected across two ten-draw batches per condition, then averaged. Fences at batch boundaries allow the software driver to finish queued work. The driver is SwiftShader. These values do not describe a mobile GPU.

| Fixed scene | Timer mean | Draw calls | Triangles |
| --- | ---: | ---: | ---: |
| Full scene, DPR 1 | 529.85 ms | 110 | 206,797 |
| Full scene, DPR 0.6 | 273.25 ms | 110 | 206,797 |
| Without the life scenery group, DPR 1 | 467.55 ms | 85 | 102,987 |

[Timer results](timers.txt) support prioritizing pixel cost. Reducing resolution lowered measured draw time by 48.4% with the same geometry. Removing the entire scenery detail group cut roughly half the triangles but just 11.8% of draw time. It is a diagnostic only. The group stays in the game. Material images represented about 57.2 MiB assuming RGBA8 and mip levels where enabled. This is an estimate for the observed material images only and excludes render targets, shadow maps, compressed formats and driver overhead.

[Initial fixed-scene tests](scene.txt) and [antialiasing disabled](aa.txt) returned no timer samples before the queue drained. Short wall-clock intervals include deferred driver work from previous conditions. The wall medians from the fenced run also exclude queued completion until the end of the batch. Use the timer mean above. Do not rank the shadow sizes, unlit material, antialiasing or stand-only ablations using these logs. The extra terrace was outside the diagnostic launch view.

## Pending

Device tests should measure a cold and cached HTTPS boot, comparison switches, actual play and re-entry, 6 to 8 racers, camera movement, sustained runs through the city and multiple finishes. Record battery use, device warmth and resets over the same session length. The optional ?meter view reports recent rendered frame intervals only. In-browser GPU memory, garbage collection, per-asset network transfer and decode work, individual face, LOD and particle costs have not been isolated comprehensively. Keep the production renderer unchanged until review.
