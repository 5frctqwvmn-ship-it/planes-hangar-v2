# Voice tools (Kokoro)

How the game's recorded lines are made and added. Rebuilt on 2026-10-30 after the first generator was lost, and used again on
2026-12-03 for Otto (the BV 141). The scripts hold the paths of the machine they were last run on (`/home/claude/...`): change
`REPO`, `HERE` and the model paths at the top of each before running.

Setup: `pip install kokoro-onnx soundfile librosa` and the two model files `kokoro-v1.0.onnx` and `voices-v1.0.bin` from
github.com/thewh1teagle/kokoro-onnx (release `model-files-v1.0`) in `model/`. `sing.py` also needs `pyworld` (only to sing).

- `say.py`: one line in a plane's own voice (reads `PLANE_VOICE` in `index.html`).
- `pack.py`: appends clips to a pack (`vo/<pack>.mp3`) and to `vo/index.json`. `--base <git rev>` takes the pack's audio from
  that revision, so a rerun does not re-encode the old lines twice.
- `record_lines.py synth|check|pack`: a whole batch. `lines-bv141.json` is the batch for Otto (`{pack: [key, ...]}`, 803 lines),
  `voices-bv141.json` the voice, language and speed of each pack. `check` listens to every clip with a speech recogniser
  (sherpa-onnx, Whisper base) and lists the ones it does not hear as written; short names and one-word lines are often listed
  without being wrong, so read the list.
- `match_voice.py <pack> <n lines> <voice or blend> ...`: how close a voice or a blend (`0.5*af_nova+0.5*af_jessica`) is to a
  pack's recorded lines (MFCC distance after alignment; about 60 to 70 is the same voice after the MP3 encoding, 85 and up is not).

To get the list of lines a new plane needs: `window.__hangar.voLines()` (with `?debug`) before and after adding it; the
difference, less the lines the index already has, is the batch.

## Voices (measured against the packs on 2026-12-03; the first generator's own table is lost)

| pack | who | voice | speed |
|---|---|---|---|
| `en-ui`, `en-<plane>`, `en-race` | the narrator | about .5 af_nova + .3 af_jessica + .2 bf_lily (close, not exact) | 1.0 (race: 1.2) |
| `es-ui`, `es-<plane>`, `es-race` | the narrator | ef_dora | 1.0 |
| `en-bl`, `en-*-q` | the blimp, and her questions | .301 af_aoede + .177 bf_lily + .184 af_alloy + .209 af_kore + .129 af_sky | 1.15 |
| `es-bl`, `es-*-q` | the same in Spanish | .365 ef_dora + .378 af_nova + .105 af_aoede + .102 bf_lily + .016 ff_siwis + .023 if_sara + .012 af_bella | 1.1 |
| `en-ann` | the announcer | am_michael | 1.0 |
| `es-ann` | the announcer | em_alex | 1.0 |
| `en-annq` | Barnaby | .5 am_michael + .5 am_eric | 1.0 |
| `es-annq` | Barnaby | em_alex | .88 |
| planes | each its own | `PLANE_VOICE` in `index.html`; Otto: bm_lewis (read as British English), in Spanish .6 em_santa + .4 bm_lewis; Red Arrow: .6 bm_lewis + .4 am_puck (British English), in Spanish .6 em_alex + .4 bm_lewis (`lines-hawk.json`, `voices-hawk.json`) | .9; Gunnar Viking: .6 am_adam + .4 bm_george, in Spanish .6 em_alex + .4 am_onyx; Sun Wing: .6 af_kore + .4 af_heart, in Spanish .6 ef_dora + .4 af_kore (`lines-gunnar-sunwing.json`, `voices-gunnar-sunwing.json`) |

Planes' lines are recorded at speed .9 and normal pitch; the game plays them at the plane's rate.
