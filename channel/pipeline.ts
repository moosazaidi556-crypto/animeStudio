/**
 * Episode pipeline: script lines + staging → director → scenes + sequence → video with captions
 * and money call-outs.
 *
 *   episode.lines  : [speaker, text, pauseBefore?]  — speakers are cast ids or "narrator"
 *   episode.staging: director blocks / beats (relative to line numbers)
 *   episode.callouts: [line, text] big on-screen numbers ("Rent: $700")
 *
 * Without a voice track, word timings are estimated from the text; with ElevenLabs (or any TTS
 * with timestamps) replace `timeLines` by the real timings and add the audio to the sequence.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { cpus } from "node:os";
import { join } from "node:path";
import type { SceneDoc } from "@anime-studio/core";
import { type Line, type Staging, check, direct } from "@anime-studio/director";
import { FPS, H, W, characters, kit } from "./kit";

export interface Episode {
  id: string;
  title: string;
  lines: [string, string, number?][];
  staging: Staging;
  callouts?: [number, string][];
}

/** Estimated word timings (~0.12 s + 45 ms a letter, pauses after punctuation). */
export function timeLines(raw: Episode["lines"], start = 0.6): Line[] {
  let t = start;
  return raw.map(([speaker, text, pause = 0.12], i) => {
    t += i === 0 ? 0 : pause;
    const s = +t.toFixed(2);
    const words = text.split(/\s+/).map((w) => {
      const d = 0.1 + 0.042 * w.replace(/[^\p{L}\p{N}]/gu, "").length;
      const word = { w, s: +t.toFixed(2), e: +(t + d).toFixed(2) };
      t += d + (/[,.!?…]$/.test(w) ? 0.14 : 0.03);
      return word;
    });
    t += 0.15;
    return { i, speaker, text, s, e: +t.toFixed(2), words };
  });
}

const assTime = (t: number) => {
  const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
  return `${h}:${String(m).padStart(2, "0")}:${s.toFixed(2).padStart(5, "0")}`;
};

/** ASS subtitles: 1–3 word caption chunks at the bottom, call-outs big at the top. */
function subtitles(lines: Line[], callouts: [number, string][] = [], title?: string): string {
  const head = `[Script Info]\nScriptType: v4.00+\nPlayResX: ${W}\nPlayResY: ${H}\n\n[V4+ Styles]\n`
    + "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n"
    + "Style: Cap,Inter ExtraBold,78,&H00FFFFFF,&H00FFFFFF,&H002B1B1B,&H64000000,-1,0,0,0,100,100,0,0,1,7,3,2,60,60,90,1\n"
    + "Style: Narr,Inter ExtraBold,78,&H0066D9FF,&H00FFFFFF,&H002B1B1B,&H64000000,-1,0,0,0,100,100,0,0,1,7,3,2,60,60,90,1\n"
    + "Style: Call,Inter ExtraBold,110,&H0040C4F4,&H00FFFFFF,&H002B1B1B,&H96000000,-1,0,0,0,100,100,0,0,1,9,5,8,60,60,70,1\n"
    + "Style: Title,Inter ExtraBold,96,&H00FFFFFF,&H00FFFFFF,&H002B1B1B,&H96000000,-1,0,0,0,100,100,0,0,1,9,5,5,60,60,60,1\n\n"
    + "[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n";
  const ev: string[] = [];
  if (title) ev.push(`Dialogue: 1,${assTime(0)},${assTime(0.55)},Title,,0,0,0,,{\\fad(0,150)}${title}`);
  for (const l of lines) {
    const style = l.speaker === "narrator" ? "Narr" : "Cap";
    const words = l.words ?? [];
    for (let i = 0; i < words.length; ) {
      // chunk: up to 3 words, break after punctuation
      const chunk = [words[i]];
      while (chunk.length < 3 && i + chunk.length < words.length && !/[,.!?…]$/.test(chunk.at(-1)!.w)) chunk.push(words[i + chunk.length]);
      i += chunk.length;
      const end = i < words.length ? words[i].s : l.e;
      ev.push(`Dialogue: 0,${assTime(chunk[0].s)},${assTime(end)},${style},,0,0,0,,{\\fscx92\\fscy92\\t(0,90,\\fscx100\\fscy100)}${chunk.map((w) => w.w).join(" ")}`);
    }
  }
  for (const [li, text] of callouts) {
    const l = lines[li];
    ev.push(`Dialogue: 2,${assTime(l.s)},${assTime(Math.max(l.e, l.s + 2.2))},Call,,0,0,0,,{\\fad(120,200)\\fscx70\\fscy70\\t(0,160,\\fscx108\\fscy108)\\t(160,260,\\fscx100\\fscy100)}${text}`);
  }
  return head + ev.join("\n") + "\n";
}

export async function produce(ep: Episode, opts: { render?: boolean; frames?: number } = {}) {
  const dir = join(import.meta.dirname, "out", ep.id);
  mkdirSync(join(dir, "characters"), { recursive: true });
  const lines = timeLines(ep.lines);
  const staging = { ...ep.staging } as Staging;

  const issues = check(staging, lines, kit);
  for (const i of issues) console.log(`[${i.severity}] ${i.where}: ${i.message}`);
  if (issues.some((i) => i.severity === "error")) throw new Error("staging has errors");

  const { sequence, scenes } = direct(staging, lines, kit);
  for (const [id, doc] of Object.entries(characters)) writeFileSync(join(dir, "characters", `${id}.toon.json`), JSON.stringify(doc));
  for (const [id, scene] of Object.entries(scenes)) {
    const sc = scene as any;
    sc.script = [
      { at: 0, action: "camera", blur: 7, focus: 1, focusRange: 0.18 },
      { at: 0, action: "camera", handheld: 4 },
      ...sc.script,
    ];
    const doc: SceneDoc = { ...scene, characters: Object.fromEntries(Object.keys(scene.characters).map((c) => [c, `./characters/${c}.toon.json`])) };
    writeFileSync(join(dir, `${id}.scene.json`), JSON.stringify(doc));
  }
  const seqPath = join(dir, "episode.sequence.json");
  writeFileSync(seqPath, JSON.stringify({ ...sequence, scenes: Object.fromEntries(Object.keys(sequence.scenes).map((id) => [id, `./${id}.scene.json`])) }));
  writeFileSync(join(dir, "captions.ass"), subtitles(lines, ep.callouts, ep.title));
  const total = sequence.shots.reduce((a, s) => a + (s.duration ?? 0), 0);
  console.log(`${ep.id}: ${lines.length} lines, ${sequence.shots.length} shots, ${total.toFixed(1)} s`);
  if (!opts.render) return { dir, seqPath, lines, total };

  // Render frames with CPU kept under 75 %: workers = 75 % of the cores.
  const jobs = Math.max(1, Math.floor(cpus().length * 0.75));
  const raw = join(dir, "raw.mp4");
  const root = join(import.meta.dirname, "..");
  execFileSync("nice", ["-n", "10", "npx", "tsx", join(root, "skills/animestudio/examples/render-video.ts"), seqPath,
    "--jobs", String(jobs), "-o", raw, ...(opts.frames ? ["--frames", String(opts.frames)] : [])], { stdio: "inherit", cwd: root });
  const final = join(dir, `${ep.id}.mp4`);
  execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", raw, "-vf", `ass=${join(dir, "captions.ass")}`,
    "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", "-threads", String(jobs), "-c:a", "copy", final], { stdio: "inherit" });
  console.log("wrote", final, "fps", FPS);
  return { dir, seqPath, lines, total, final };
}
