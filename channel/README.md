# Money-stories channel pipeline

Script in, finished video out. 2D / 2.5D cartoon characters (12 drawn angles, emotions, lip sync) staged by the animeStudio director, with captions and money call-outs burned in.

```
channel/
  kit.ts            the recurring cast (Jay, Priya, Marcus) and sets (apartment, office)
  pipeline.ts       timings → director → scenes + sequence → render → captions
  episodes/ep01.ts  one file per episode: lines, staging, call-outs
  out/<episode>/    generated files and the final mp4 (git-ignored)
```

## Weekly workflow

1. **Script** (with Claude): 8 to 12 minutes, one money scenario, hook in the first 15 seconds. The youtube-agent-skill repo's `/yt-script` helps with hooks.
2. **Episode file**: copy `episodes/ep01.ts`. Fill in:
   - `lines`: `[speaker, text, pauseBefore?]`, speakers are cast ids or `"narrator"`.
   - `staging.blocks`: one block per location (`set`, line range, who is there and where), plus `beats` for acting: `emotion` (`value`), `gesture` (`clip`), `take`, `sit`, `camera` (`type`: `push-in`, `close`, `two-shot`, `crash`...), `fx`.
   - `callouts`: `[line, "RENT: -$700"]` big numbers on screen.
3. **Check**: `npx tsx channel/episodes/ep01.ts` stages it and lists every problem (an unknown emotion, a speaker out of frame...).
4. **Render**: `npx tsx channel/episodes/ep01.ts --render`. CPU is capped at 75% of the cores. Add `--frames 300` for a quick test.
5. **Voice**: today timings are estimated from the text. With ElevenLabs, generate each line with timestamps, put the real word timings in `lines`, and add the audio; lip sync then follows the voice exactly.
6. **Title and thumbnail**: run the youtube-agent-skill title/thumbnail check before upload.

## Adding to the kit
- New character: add a look to `LOOKS` in `kit.ts` (fields in `skills/animestudio-characters/references/look-options.md`).
- New set: SVG layers with `parallax` for depth, a `ground`, and named `marks` where people stand or sit.

## Render requirements
- `rsvg-convert` (librsvg) and `ffmpeg` with libass. The bundled `toon video` crashes on some machines (resvg native module); the pipeline uses `rsvg-convert` instead.
- Speed here: about 1.5 s per frame on 3 of 4 cores with lighting and background blur (0.5 s without), so a 10-minute episode takes about 7 hours on this machine. An 8 to 16 core PC cuts that to roughly 1.5 to 3 hours.
