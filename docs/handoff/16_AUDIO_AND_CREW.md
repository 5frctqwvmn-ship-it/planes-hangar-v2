# Preview 14 | Ground crew and audio

This update builds on Preview 13 at `fe345da` in V2's `preview/enhanced-engine-and-learning` branch. V1 and both main branches are separate. The public ground crew commit uses the existing English and Spanish packs. Keep the newer audio on the owner preview unless its distribution is explicitly approved. When working on the private preview, start from its latest source. Copying a public build over it would remove that work.

## Try the crew

Choose **Ground crew** at the bottom of the airfield, or open a plane's information card and choose **Meet the ground crew**. The information card keeps a link back to the same plane. A valid roster ID in `index.html?plane=longez` opens that hangar directly. Unknown IDs still open the airfield. The existing comparison and Little King links still work.

* Pip is the red forklift with blue eyes and number 03. Scoot is the smaller teal walk behind stacker with amber eyes and number 07. Both are original designs.
* On `crew.html`, drag the yard to turn the camera, tap the ground or the lift button to raise and lower the pallet, and switch trucks with the two labeled buttons. Arrow keys rotate the view and space moves the lift when the canvas is focused. The information button explains the controls and credits the models.
* Try `crew.html?crew=scoot&lang=es` for Spanish. The viewer has no game save, microphone, or audio dependency.
* The two vehicles and eight props also appear in the hangar. The equipment includes a baggage trolley, hand truck, pallet jack, wheel chock, cone, wooden pallet, crate and strapped bag. Pip waves the forks from ground crew seating in race scenes. The existing two dimensional cargo activity has its own artwork.

## Assets and rendering

See [the asset credits](../../LICENSES/GROUND.md) for the ten NVIDIA SimReady package names, pinned revision, license and changes. The original USD artwork is a build input. Do not serve simulation data. The loader reads a single 920,960 byte GLB. It has ten models plus two lift nodes and a second body for distant forklifts. The game adds faces, cab trim and wheel detail at runtime.

Rebuild in an isolated Python environment with Python 3, usd-core, numpy, scipy and fast-simplification. Run from the repository root.

```sh
python tools/bake_ground.py /path/to/local/simready-cache --download
```

Omit the download flag when the cache already contains the specified packages. The script validates the license, file sizes and available LFS hashes on download. USD can warn about missing simulation and material layers because only visual geometry is needed. Check all ten triangle counts and open the viewer after a rebuild. Mesh reduction may differ across versions.

* `ground-crew.js` builds the atlas and the shared objects. The hangar adds one static batch with 32,479 triangles, including the props. It arrives asynchronously and invalidates the parked frame. The body and forks stay separate in the interactive view and for race instancing.
* With the finished cabin and wheels Pip has 15,252 triangles up close and 3,912 in the stands. Scoot has 7,962. The race reuses the spectator material and draws one instanced body and one instanced fork group per crowd. If the pack is late or missing the original forklift still fits the same seat. The viewer renders on demand.
* The yard and the hangar use a common mesh set. Recheck the driver view and the seat preview after any scale, axis, or material change. Verify that eyes stay above the mast, the pallet follows each set of tines and the badge sits on the body.

## Verification

Run the two standard npm tests. Serve the repo at 127.0.0.1 on port 8811 and run `CHROME=/path/to/chromium node tools/test/crew.cjs`. Set SHOTS to an existing directory for captures. The browser test checks the yard controls in English and Spanish, the field buttons at three widths, finite vertex data and valid indices, and the crowd detail budget. Software rendering and phone viewport tests do not measure iPhone GPU speed.
