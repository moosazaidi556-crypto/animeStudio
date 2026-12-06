/**
 * 2.5D recipe demo: an anime character turning through the drawn angles, walking in three-quarter
 * view past parallax layers, a dog running in, and a rack focus. Writes out/*.toon.json and
 * out/demo.scene.json; render with the CLI:
 *
 *   npx tsx examples/demo-25d/build.ts
 *   nice -n 10 npx tsx skills/animestudio/examples/render-video.ts examples/demo-25d/out/demo.scene.json --jobs $(( $(nproc) * 3 / 4 )) -o examples/demo-25d/out/demo.mp4   (CPU kept under 75%)
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { type SceneDoc, validateScene } from "@anime-studio/core";
import { animalCharacter, cartoonCharacter } from "@anime-studio/kit";

const out = join(import.meta.dirname, "out");
mkdirSync(out, { recursive: true });

// 1. Characters from volumes: the anime style gives all twelve angles on one 2.5D skeleton.
const characters = {
  mika: cartoonCharacter(
    { name: "Mika", build: "teen", female: true, skin: "#f6d5bf", hair: "animePonytail", hairColor: "#c2410c",
      eyeColor: "#2f7f6f", top: "jacket", topColor: "#ffffff", top2: "#1f4e79", bottom: "skirt",
      bottomColor: "#3b3b58", shoes: "sneakers", shoeColor: "#f2f2f2" } as any,
    { style: "anime" },
  ),
  pepper: animalCharacter({ name: "Pepper", species: "dog", color: "#d9a066", collar: "#c0392b" } as any),
};
for (const [id, d] of Object.entries(characters)) writeFileSync(join(out, `${id}.toon.json`), JSON.stringify(d));

const W = 1920, H = 1080, GROUND = 900;

// 2. The set: depth comes from parallax (how much each layer follows the camera) + z (draw order).
const layers = [
  { id: "sky", z: -100, parallax: 0, art: `<defs><linearGradient id='s' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#7fb3e8'/><stop offset='1' stop-color='#ffe3c4'/></linearGradient></defs><rect width='${W}' height='${H}' fill='url(#s)'/>` },
  { id: "mountains", z: -90, parallax: 0.15, art: `<path d='M-600 760 L-200 380 L200 700 L600 300 L1100 720 L1500 360 L2000 700 L2500 420 L3200 760 V1200 H-600 Z' fill='#9db4d6'/>` },
  { id: "hills", z: -80, parallax: 0.4, art: `<path d='M-900 820 Q -300 640 300 800 T 1500 780 T 2700 800 T 3900 790 V1300 H-900 Z' fill='#8fc47a'/>` },
  { id: "trees", z: -70, parallax: 0.7, art: `<g>${Array.from({ length: 14 }, (_, i) => { const x = -600 + i * 330; return `<rect x='${x - 12}' y='700' width='24' height='140' fill='#6b4a2f'/><circle cx='${x}' cy='680' r='80' fill='#4f9a5a' stroke='#26402b' stroke-width='3'/>`; }).join("")}</g>` },
  { id: "ground", z: -60, art: `<rect x='-800' y='${GROUND}' width='5200' height='400' fill='#cfa76a'/><path d='M-800 ${GROUND} H4400' stroke='#5a4126' stroke-width='3'/><path d='M-800 960 H4400' stroke='#b88f55' stroke-width='6' stroke-dasharray='60 40'/>` },
  { id: "bushes", z: 50, parallax: 1.35, art: `<g fill='#3f7f45' stroke='#1f3a22' stroke-width='3'>${Array.from({ length: 8 }, (_, i) => `<ellipse cx='${-200 + i * 620}' cy='1060' rx='150' ry='70'/>`).join("")}</g>` },
];

const doc = {
  format: "toon-scene", version: 1, width: W, height: H, fps: 30, duration: 12,
  characters: { mika: "mika.toon.json", pepper: "pepper.toon.json" },
  camera: { x: 640, y: 540, zoom: 1, bounds: [-500, 0, 3600, H] },
  layers,
  actors: [
    { id: "mika", character: "mika", x: 640, y: GROUND, scale: 1.5 },
    { id: "pepper", character: "pepper", x: -800, y: GROUND, scale: 1.2 },
  ],
  lighting: {
    lights: [{ id: "key", type: "directional", angle: 200, glow: 0 }],
    shading: { light: "key", color: "#3b3b6b", opacity: 0.25, rim: "#ffe0b0", rimOpacity: 0.5, offset: 5 },
    vignette: { color: "#1b1b2b", opacity: 0.2 },
  },
  script: [
    { at: 0, actor: "mika", action: "play", clip: "idle", loop: true, layer: -1 },
    { at: 0, actor: "pepper", action: "play", clip: "idle", loop: true, layer: -1 },
    { at: 0, actor: "mika", action: "pose", control: "view", value: "front", duration: 0 },
    { at: 0, action: "camera", handheld: 3 },

    // 3. Turnaround: a view change with a duration steps through the drawn in-betweens.
    { at: 0.8, actor: "mika", action: "pose", control: "view", value: "profile", duration: 0.5 },
    { at: 1.8, actor: "mika", action: "pose", control: "view", value: "side", duration: 0.4 },
    { at: 2.6, actor: "mika", action: "pose", control: "view", value: "back", duration: 0.6 },
    { at: 3.6, actor: "mika", action: "pose", control: "view", value: "profile", duration: 0.6 },
    { at: 3.6, actor: "mika", action: "pose", control: "emotion", value: "happy", duration: 0.3 },

    // 4. Three-quarter walk: walkTo matches the stride to the view, the camera follows,
    //    and the parallax layers slide at their own speeds.
    { at: 4.4, actor: "mika", action: "walkTo", x: 1900, duration: 3.6 },
    { at: 4.4, action: "camera", follow: "mika", offset: [220, 0], deadZone: [60, 0], lookAhead: 0.3 },

    // 5. The dog runs in from behind; she turns to it.
    { at: 6.2, actor: "pepper", action: "walkTo", x: 1550, duration: 2.2, clip: "run" },
    { at: 8.1, actor: "mika", action: "face", direction: "left" },
    { at: 8.3, actor: "mika", action: "fx", type: "surprise", anchor: "head" },
    { at: 8.6, action: "camera", frame: ["mika", "pepper"], padding: 260, maxZoom: 1.4, blend: 0.8 },

    // 6. Depth of field: blur everything except what we focus on, then rack focus.
    { at: 8.6, action: "camera", blur: 6, focus: "mika", focusRange: 0.3 },
    { at: 9.0, actor: "mika", action: "say", text: "Pepper! There you are!", duration: 1.6 },
    { at: 10.6, action: "camera", focus: "trees", duration: 0.8 },
    { at: 11.4, action: "transition", type: "fade", mode: "out", duration: 0.6, color: "#1b1b2b" },
  ],
} as unknown as SceneDoc;

const v = validateScene(doc, { characters } as any);
for (const i of v.issues) console.log(`${i.severity} ${i.path}: ${i.message}`);
writeFileSync(join(out, "demo.scene.json"), JSON.stringify(doc, null, 2));
console.log(v.ok ? "valid" : "INVALID");
