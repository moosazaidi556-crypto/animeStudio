/**
 * The channel kit: the recurring cast and sets of the money-stories series. Built once, reused by
 * every episode. Characters are kit 2.5D rigs (12 angles, emotions, lip sync); sets are SVG layers
 * with parallax and marks the director stages on.
 */
import type { ToonDoc } from "@anime-studio/core";
import { type CartoonLook, cartoonCharacter, cartoonInfo } from "@anime-studio/kit";
import type { Kit } from "@anime-studio/director";

export const W = 1920, H = 1080, FPS = 30, GROUND = 940;
const INK = "#23263a";

// ── Cast ─────────────────────────────────────────────────────────────────────────────────────────
// Jay: 24, first job, broke. Priya: the frugal roommate. Marcus: the big-spender friend.
export const LOOKS: Record<string, CartoonLook> = {
  jay: { name: "Jay", build: "man", skin: "#c68a5e", hair: "curtains", hairColor: "#2a1d16", top: "jacket", topColor: "#f2efe6", top2: "#e0a43a", bottom: "pants", bottomColor: "#2f3a56", shoes: "sneakers", shoeColor: "#ffffff" },
  priya: { name: "Priya", build: "woman", female: true, skin: "#a86f4c", hair: "bun", hairColor: "#1c1414", top: "cardigan", topColor: "#ffffff", top2: "#2f8f83", bottom: "pants", bottomColor: "#3a3150", shoes: "canvas", shoeColor: "#e9e2d0", glasses: true },
  marcus: { name: "Marcus", build: "big", skin: "#6f4a33", hair: "buzz", hairColor: "#141010", top: "polo", topColor: "#d6453d", bottom: "shorts", bottomColor: "#3d4a5c", shoes: "sneakers", shoeColor: "#f4c430", hat: "capBack", hatColor: "#1e1e1e", watch: true },
};
const STYLE = "painted" as const; // cel shadows, lines in a dark tone of each colour
export const characters: Record<string, ToonDoc> = Object.fromEntries(
  Object.entries(LOOKS).map(([id, look]) => [id, cartoonCharacter(look, { style: STYLE })]),
);

// ── Sets ─────────────────────────────────────────────────────────────────────────────────────────
const wide = (fill: string, y = -300, h = H + 600) => `<rect x="-600" y="${y}" width="${W + 1200}" height="${h}" fill="${fill}"/>`;
const frame = (x: number, y: number, w: number, h: number, fill: string, rx = 8) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${INK}" stroke-width="5"/>`;

const COUCH_X = 1180, SEAT = 120;
const SUN = "#ffd59a";
const apartment = {
  ground: { near: GROUND },
  bounds: [-400, 0, W + 400, H] as [number, number, number, number],
  lighting: {
    lights: [
      { id: "key", type: "directional", angle: 30, glow: 0, color: "#ffe2b0" },
      { id: "window", type: "point", x: 520, y: 380, radius: 900, glow: 0.35, color: SUN, parallax: 1 },
      { id: "lamp", type: "point", x: 1640, y: 470, radius: 420, glow: 0.3, color: "#ffc977", flicker: { amount: 0.04, speed: 3 } },
    ],
    shading: { light: "key", color: "#5a3f73", opacity: 0.3, rim: "#ffd59a", rimOpacity: 0.7, offset: 7 },
    grade: { color: "#ffb36b", opacity: 0.14, blend: "soft-light" },
    vignette: { color: "#2a1b2e", opacity: 0.32 },
  },
  layers: [
    { id: "sky", parallax: 0.05, art: `<defs><linearGradient id="aSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fc3ec"/><stop offset="1" stop-color="#ffe0b8"/></linearGradient></defs><rect x="-600" y="-300" width="${W + 1200}" height="${H + 600}" fill="url(#aSky)"/>` },
    { id: "city", parallax: 0.18, art: `<g fill="#9bb7d4">${Array.from({ length: 14 }, (_, i) => `<rect x="${i * 180 - 300}" y="${300 - (i % 4) * 55}" width="140" height="700"/>`).join("")}</g><g fill="#fff6d8" opacity="0.7">${Array.from({ length: 40 }, (_, i) => `<rect x="${(i * 97) % 2400 - 280}" y="${330 + ((i * 53) % 260)}" width="14" height="20"/>`).join("")}</g>` },
    {
      id: "wall", art: `<defs><linearGradient id="aWall" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f6e2bd"/><stop offset="0.5" stop-color="#f1d6a8"/><stop offset="1" stop-color="#e3c08f"/></linearGradient></defs>`
        + `<path d="M-600 -300 H${W + 600} V${GROUND - 40} H-600 Z M300 220 h420 v360 h-420 Z" fill="url(#aWall)" fill-rule="evenodd"/>`
        // wall panelling
        + `<g stroke="#d8b886" stroke-width="3" fill="none">${Array.from({ length: 12 }, (_, i) => `<rect x="${-400 + i * 230}" y="${GROUND - 300}" width="180" height="200" rx="6"/>`).join("")}</g>`
        + `<rect x="-600" y="${GROUND - 320}" width="${W + 1200}" height="14" fill="#c99c64"/>`
        // window frame, sill, curtains
        + `<rect x="300" y="220" width="420" height="360" fill="none" stroke="#fffaf0" stroke-width="18"/><rect x="300" y="220" width="420" height="360" fill="none" stroke="${INK}" stroke-width="4"/>`
        + `<path d="M510 220 v360 M300 400 h420" stroke="#fffaf0" stroke-width="10"/><rect x="280" y="578" width="460" height="22" rx="4" fill="#fffaf0" stroke="${INK}" stroke-width="4"/>`
        + `<path d="M250 190 q30 210 -10 430 h70 q-30 -220 10 -430 z" fill="#e76f51" stroke="${INK}" stroke-width="4"/><path d="M770 190 q-30 210 10 430 h-70 q30 -220 -10 -430 z" fill="#e76f51" stroke="${INK}" stroke-width="4"/>`
        + `<rect x="230" y="180" width="560" height="14" rx="7" fill="#6b4a2f"/>`
        + `<circle cx="420" cy="560" r="20" fill="#3f9a5a" stroke="${INK}" stroke-width="3"/><rect x="404" y="560" width="32" height="20" fill="#c06c4d" stroke="${INK}" stroke-width="3"/>`
        // gallery wall
        + frame(1400, 210, 240, 170, "#ffd166") + `<path d="M1430 350 l60 -80 l50 50 l40 -40 l45 70 z" fill="#ef6f6c"/><circle cx="1600" cy="250" r="18" fill="#fff6d8"/>`
        + frame(1670, 240, 130, 160, "#a8dadc") + `<circle cx="1735" cy="300" r="34" fill="#457b9d"/>`
        + frame(1420, 410, 120, 90, "#f4a261")
        // shelf with books and plant
        + `<rect x="860" y="330" width="320" height="16" fill="#8a5a35" stroke="${INK}" stroke-width="4"/>`
        + [["#06d6a0", 880, 60], ["#118ab2", 922, 78], ["#ef476f", 958, 66], ["#ffd166", 990, 72]].map(([c, x, h]) => `<rect x="${x}" y="${330 - +h}" width="30" height="${h}" fill="${c}" stroke="${INK}" stroke-width="3"/>`).join("")
        + `<path d="M1120 330 q-30 -60 -10 -90 M1120 330 q20 -70 40 -80 M1120 330 q0 -50 -40 -60" stroke="#3f7f45" stroke-width="12" fill="none" stroke-linecap="round"/><rect x="1100" y="300" width="40" height="30" fill="#c06c4d" stroke="${INK}" stroke-width="3"/>`
        // floor lamp
        + `<path d="M1640 ${GROUND - 40} v-420" stroke="${INK}" stroke-width="8"/><path d="M1590 ${GROUND - 460} h100 l-25 -80 h-50 z" fill="#ffe8b0" stroke="${INK}" stroke-width="5"/><ellipse cx="1640" cy="${GROUND - 40}" rx="50" ry="10" fill="${INK}"/>`,
    },
    {
      id: "kitchen", art: frame(-280, GROUND - 330, 500, 290, "#cfd6df", 4) + `<rect x="-290" y="${GROUND - 352}" width="520" height="30" rx="4" fill="#efe6d6" stroke="${INK}" stroke-width="5"/>`
        + `<rect x="-230" y="${GROUND - 290}" width="170" height="220" rx="6" fill="#bdc6d2" stroke="${INK}" stroke-width="4"/><rect x="-20" y="${GROUND - 290}" width="170" height="220" rx="6" fill="#bdc6d2" stroke="${INK}" stroke-width="4"/>`
        + `<rect x="-200" y="${GROUND - 430}" width="60" height="78" rx="8" fill="#e63946" stroke="${INK}" stroke-width="4"/><rect x="40" y="${GROUND - 410}" width="90" height="58" rx="8" fill="#457b9d" stroke="${INK}" stroke-width="4"/>`,
    },
    { id: "floor", art: `<defs><linearGradient id="aFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9824f"/><stop offset="1" stop-color="#d8a26b"/></linearGradient></defs><rect x="-600" y="${GROUND - 40}" width="${W + 1200}" height="400" fill="url(#aFloor)"/><g stroke="#a8743f" stroke-width="3">${Array.from({ length: 8 }, (_, i) => `<path d="M-600 ${GROUND - 20 + i * 26} H${W + 600}"/>`).join("")}</g><path d="M-600 ${GROUND - 40} H${W + 600}" stroke="${INK}" stroke-width="5"/>`
      + `<ellipse cx="${COUCH_X - 100}" cy="${GROUND + 40}" rx="520" ry="70" fill="#2a9d8f" stroke="${INK}" stroke-width="4"/><ellipse cx="${COUCH_X - 100}" cy="${GROUND + 40}" rx="440" ry="52" fill="none" stroke="#e9c46a" stroke-width="8"/>`
      // sunbeam patch on the floor
      + `<path d="M260 ${GROUND - 30} L760 ${GROUND - 30} L1060 ${GROUND + 140} L380 ${GROUND + 140} Z" fill="#ffe8b8" opacity="0.45"/>` },
    {
      id: "couch", art: `<g stroke="${INK}" stroke-width="6" stroke-linejoin="round">`
        + `<rect x="${COUCH_X - 300}" y="${GROUND - 260}" width="600" height="160" rx="34" fill="#4f63a8"/>`
        + `<rect x="${COUCH_X - 280}" y="${GROUND - 250}" width="270" height="120" rx="26" fill="#5c72bd"/><rect x="${COUCH_X + 10}" y="${GROUND - 250}" width="270" height="120" rx="26" fill="#5c72bd"/>`
        + `<rect x="${COUCH_X - 290}" y="${GROUND - SEAT - 20}" width="580" height="70" rx="20" fill="#6d82c9"/>`
        + `<rect x="${COUCH_X - 340}" y="${GROUND - 200}" width="74" height="180" rx="26" fill="#4f63a8"/><rect x="${COUCH_X + 266}" y="${GROUND - 200}" width="74" height="180" rx="26" fill="#4f63a8"/>`
        + `<rect x="${COUCH_X + 150}" y="${GROUND - 225}" width="100" height="80" rx="18" fill="#f4a261" transform="rotate(-12 ${COUCH_X + 200} ${GROUND - 185})"/>`
        + `<rect x="${COUCH_X - 250}" y="${GROUND - 50}" width="22" height="50" fill="#3a2a20"/><rect x="${COUCH_X + 228}" y="${GROUND - 50}" width="22" height="50" fill="#3a2a20"/></g>`,
    },
    // sunbeam over everything, soft
    { id: "beam", z: 40, parallax: 1, art: `<defs><linearGradient id="aBeam" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2cc" stop-opacity="0.38"/><stop offset="1" stop-color="#fff2cc" stop-opacity="0"/></linearGradient></defs><path d="M300 220 L720 220 L1300 1080 L420 1080 Z" fill="url(#aBeam)"/>` },
    { id: "foreground", z: 50, parallax: 1.35, art: `<g stroke="${INK}" stroke-width="5"><rect x="1780" y="900" width="120" height="180" rx="10" fill="#c06c4d"/><path d="M1840 900 q-60 -220 -170 -280 M1840 900 q10 -260 100 -330 M1840 900 q-110 -130 -260 -150 M1840 900 q60 -160 180 -200" fill="none" stroke="#2f6b3a" stroke-width="26" stroke-linecap="round"/></g><rect x="-300" y="990" width="520" height="120" rx="20" fill="#6b4a2f" stroke="${INK}" stroke-width="5"/><rect x="-200" y="960" width="80" height="40" rx="6" fill="#ffffff" stroke="${INK}" stroke-width="4"/>` },
  ],
  marks: {
    left: { x: 520 }, center: { x: 820 }, right: { x: 1480 }, door: { x: 2200 }, offLeft: { x: -350 },
    couchL: { x: COUCH_X - 140, seat: SEAT }, couchR: { x: COUCH_X + 140, seat: SEAT },
    window: { x: 510, y: 400 }, phone: { x: 900, y: 500 },
  },
};

const office = {
  ground: { near: GROUND },
  bounds: [-400, 0, W + 400, H] as [number, number, number, number],
  lighting: {
    lights: [
      { id: "key", type: "directional", angle: 70, glow: 0, color: "#eaf4ff" },
      ...[300, 960, 1620].map((x, i) => ({ id: `panel${i}`, type: "point", x, y: 40, radius: 700, glow: 0.22, color: "#f2f8ff" })),
    ],
    shading: { light: "key", color: "#2f3d63", opacity: 0.26, rim: "#dff1ff", rimOpacity: 0.55, offset: 6 },
    grade: { color: "#7fb5d6", opacity: 0.12, blend: "soft-light" },
    vignette: { color: "#141c2c", opacity: 0.3 },
  },
  layers: [
    { id: "outside", parallax: 0.1, art: wide("#bfe3f7") + `<g fill="#8fb8d4">${Array.from({ length: 10 }, (_, i) => `<rect x="${i * 260 - 300}" y="${250 + (i % 3) * 60}" width="200" height="700"/>`).join("")}</g>` },
    {
      id: "wall", art: `<path d="M-600 -300 H${W + 600} V${GROUND - 40} H-600 Z M120 160 h700 v420 h-700 Z" fill="#e3ebf0" fill-rule="evenodd"/>`
        + `<rect x="120" y="160" width="700" height="420" fill="none" stroke="#9aa9b6" stroke-width="16"/><path d="M353 160 v420 M587 160 v420" stroke="#9aa9b6" stroke-width="10"/>`
        + `<rect x="-600" y="-300" width="${W + 1200}" height="330" fill="#f6f9fb"/><g fill="#ffffff" stroke="#c9d3db" stroke-width="4">${[300, 960, 1620].map((x) => `<rect x="${x - 150}" y="0" width="300" height="30" rx="6"/>`).join("")}</g>`
        + `<rect x="-600" y="${GROUND - 170}" width="${W + 1200}" height="130" fill="#c4d3dd"/>`
        + frame(980, 220, 360, 230, "#ffffff") + `<path d="M1010 410 l60 -60 l50 30 l70 -90 l80 50 l40 -40" fill="none" stroke="#06d6a0" stroke-width="10" stroke-linecap="round"/><rect x="1010" y="240" width="140" height="18" rx="4" fill="#cfd8e3"/>`
        + `<circle cx="1560" cy="270" r="60" fill="#ffffff" stroke="${INK}" stroke-width="6"/><path d="M1560 270 v-38 M1560 270 h28" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`
        + `<rect x="1680" y="200" width="200" height="260" rx="6" fill="#f2c14e" stroke="${INK}" stroke-width="5"/>` + [0, 1, 2, 3].map((i) => `<rect x="${1700 + (i % 2) * 90}" y="${220 + Math.floor(i / 2) * 110}" width="70" height="80" fill="${["#ef6f6c", "#a8dadc", "#ffffff", "#06d6a0"][i]}"/>`).join(""),
    },
    // background cubicles: depth
    { id: "cubicles", parallax: 0.75, art: `<g stroke="${INK}" stroke-width="4">${[-200, 260, 720].map((x) => `<rect x="${x}" y="${GROUND - 260}" width="400" height="200" rx="8" fill="#8fa3b8"/><rect x="${x + 120}" y="${GROUND - 330}" width="150" height="90" rx="6" fill="#2b2f3a"/><rect x="${x + 132}" y="${GROUND - 320}" width="126" height="64" fill="#5aa9e6"/>`).join("")}</g>` },
    { id: "floor", art: `<rect x="-600" y="${GROUND - 40}" width="${W + 1200}" height="400" fill="#8e9aa6"/><g stroke="#7f8b97" stroke-width="3">${Array.from({ length: 20 }, (_, i) => `<path d="M${-600 + i * 180} ${GROUND - 40} l-120 400"/>`).join("")}</g><path d="M-600 ${GROUND - 40} H${W + 600}" stroke="${INK}" stroke-width="5"/>` },
    {
      id: "counter", art: frame(1380, GROUND - 300, 520, 260, "#ffffff", 6) + `<rect x="1380" y="${GROUND - 320}" width="520" height="28" fill="#c9915c" stroke="${INK}" stroke-width="5"/>`
        + frame(1460, GROUND - 450, 120, 130, "#3a3a46", 10) + `<rect x="1480" y="${GROUND - 430}" width="80" height="50" fill="#ef6f6c"/><path d="M1500 ${GROUND - 470} q10 -30 0 -50 M1530 ${GROUND - 470} q10 -30 0 -50" stroke="#ffffff" stroke-width="5" fill="none" opacity="0.7"/>`
        + `<rect x="1640" y="${GROUND - 380}" width="46" height="60" rx="6" fill="#ffd166" stroke="${INK}" stroke-width="4"/><rect x="1720" y="${GROUND - 400}" width="120" height="80" rx="10" fill="#bfe3f7" stroke="${INK}" stroke-width="4"/>`,
    },
    { id: "foreground", z: 50, parallax: 1.35, art: `<g stroke="${INK}" stroke-width="5"><rect x="-120" y="880" width="140" height="200" rx="10" fill="#e9ecef"/><path d="M-50 880 q-60 -240 -150 -300 M-50 880 q20 -280 120 -330 M-50 880 q70 -150 190 -180" fill="none" stroke="#2f6b3a" stroke-width="28" stroke-linecap="round"/></g>` },
  ],
  marks: { left: { x: 480 }, center: { x: 880 }, right: { x: 1240 }, door: { x: -300 }, offRight: { x: 2250 } },
};

export const kit: Kit = {
  characters,
  cast: Object.fromEntries(Object.entries(LOOKS).map(([id, look]) => [id, { name: look.name!, scale: 0.95, rig: cartoonInfo(characters[id], look) }])),
  sets: { apartment, office },
  props: {},
  width: W, height: H, fps: FPS,
} as Kit;
