# 2.5D animation recipe (animeStudio)

What makes a scene look 2.5D instead of flat 2D: characters that turn through real angles, a walk in three-quarter view, a world with depth (parallax), and a camera that moves and focuses. animeStudio already does all four. Most "flat" results come from skipping one of them.

Test scene: `2.5d-test-scene.mp4` (12 s), source `2.5d-test-scene.ts`.

## 1. Build characters on the 2.5D rig
- Use `cartoonCharacter(look, { style: "anime" })` or `humanCharacter(look)`. These are drawn from 3D volumes with 12 angles: `front half q24 profile q50 q64 q77 side q112 away q158 back`.
- Avoid `humanClassic` and hand-drawn SVG imports if you want turns. They only have front and profile, so they always look flat.
- Use anime hairs (`animePonytail`, `animeLong`, `animeSpiky`...). Never guess names; run `toon describe file.toon.json`.

## 2. Turn with a duration, never a cut
- `{ "action": "pose", "control": "view", "value": "back", "duration": 0.6 }` steps through every in-between angle. `duration: 0` snaps and looks 2D.
- Default to `profile` (three-quarter). Use `front` for talking to camera, `side`/`q64` for runs, `back`/`away` for walking off.
- Facing left is `{ "action": "face", "direction": "left" }` (or actor `flip`), not a view.

## 3. Move with walkTo
- `walkTo` matches the stride to the current view, so feet stay planted in three-quarter view. Never fake walks by animating `x`.
- Every actor needs `play idle loop layer -1` at time 0 or it freezes.

## 4. Give the set depth with parallax layers
- Split the background into 4 to 6 layers with `parallax`: sky 0, mountains ~0.15, hills ~0.4, trees ~0.7, ground 1, foreground bushes ~1.3 (in front of actors with `z` > 0).
- Draw parallax-1 layers wider than the frame (overscan) so camera moves never show an edge.
- Parallax only shows when the camera moves, so always move it.

## 5. Move and focus the camera
- `camera follow` with `offset` and `lookAhead` during walks; `frame: [a, b]` for two-shots; `handheld: 3` for life.
- Depth of field: `{ "action": "camera", "blur": 6, "focus": "mika", "focusRange": 0.3 }`, then animate `focus` to a layer id for a rack focus.
- Add `lighting.shading` (cel shadow plus rim light) so bodies read as round.

## 6. Check before the long render
1. `toon validate scene.json` until it shows ✓.
2. Render stills at each key moment and look at them.
3. Render the video with CPU use kept under 75%: set the worker count to 75% of your cores, rounded down (4 cores → `--jobs 3`, 8 cores → `--jobs 6`, 16 → `--jobs 12`), and wrap the run in `nice -n 10` so the rest of the machine stays responsive:
   `nice -n 10 npx tsx skills/animestudio/examples/render-video.ts scene.json --jobs $(( $(nproc) * 3 / 4 )) -o out.mp4`
   For a Remotion render, use `--concurrency` with the same number. Rendering is CPU-only (SVG rasterizing), so the GPU stays idle.
   Speed at that cap: about 3 minutes per 12 s of 1080p30 on 4 cores, so plan 2 to 2.5 hours for a 10-minute episode on a similar machine (roughly half that on 8 cores).

## Known issue
On some machines the `toon render` PNG / `toon video` command crashes in the resvg native module. Workaround: install `rsvg-convert` (librsvg) and render with `skills/animestudio/examples/render-video.ts`, which is what made this test.

## Prompt tip for Claude
When you ask Claude to animate, name the rules: "use cartoonCharacter with style anime, turn with pose view and a duration, walk with walkTo, 5 parallax layers with overscan, camera follow plus depth of field, validate and check stills before rendering." Better yet, install the repo's `skills/animestudio*` folders into `~/.claude/skills/` so Claude reads these rules on its own.
