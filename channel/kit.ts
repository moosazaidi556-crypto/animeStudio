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
const STYLE = "modern" as const;
export const characters: Record<string, ToonDoc> = Object.fromEntries(
  Object.entries(LOOKS).map(([id, look]) => [id, cartoonCharacter(look, { style: STYLE })]),
);

// ── Sets ─────────────────────────────────────────────────────────────────────────────────────────
const wide = (fill: string, y = -300, h = H + 600) => `<rect x="-600" y="${y}" width="${W + 1200}" height="${h}" fill="${fill}"/>`;
const frame = (x: number, y: number, w: number, h: number, fill: string, rx = 8) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${INK}" stroke-width="5"/>`;

const COUCH_X = 1180, SEAT = 120;
const apartment = {
  ground: { near: GROUND },
  bounds: [-400, 0, W + 400, H] as [number, number, number, number],
  layers: [
    { id: "city", parallax: 0.2, art: wide("#9fd0ee") + `<g fill="#7fa9c9">${Array.from({ length: 12 }, (_, i) => `<rect x="${i * 210 - 300}" y="${330 - (i % 3) * 70}" width="150" height="600"/>`).join("")}</g>` },
    {
      id: "wall", art: `<path d="M-600 -300 H${W + 600} V${GROUND - 40} H-600 Z M300 240 h420 v330 h-420 Z" fill="#f3e3c3" fill-rule="evenodd"/>`
        + `<rect x="300" y="240" width="420" height="330" fill="none" stroke="${INK}" stroke-width="10"/><path d="M510 240 v330 M300 405 h420" stroke="${INK}" stroke-width="6"/>`
        + `<rect x="-600" y="${GROUND - 140}" width="${W + 1200}" height="100" fill="#e6cfa4"/>`
        // framed poster + shelf
        + frame(1420, 230, 260, 190, "#ffd166") + `<path d="M1460 380 l60 -80 l50 50 l40 -40 l50 70 z" fill="#ef6f6c"/>`
        + `<rect x="860" y="330" width="300" height="16" fill="#8a5a35" stroke="${INK}" stroke-width="4"/>`
        + `<rect x="880" y="270" width="40" height="60" fill="#06d6a0" stroke="${INK}" stroke-width="4"/><rect x="935" y="250" width="34" height="80" fill="#118ab2" stroke="${INK}" stroke-width="4"/><circle cx="1110" cy="300" r="28" fill="#4f9a5a" stroke="${INK}" stroke-width="4"/>`,
    },
    {
      id: "kitchen", art: frame(-260, GROUND - 330, 480, 290, "#d9dde4", 4) + `<rect x="-260" y="${GROUND - 350}" width="480" height="30" fill="#b9c0cc" stroke="${INK}" stroke-width="5"/>`
        + `<rect x="-200" y="${GROUND - 280}" width="160" height="200" fill="#c4cad4" stroke="${INK}" stroke-width="4"/><rect x="0" y="${GROUND - 280}" width="160" height="200" fill="#c4cad4" stroke="${INK}" stroke-width="4"/>`,
    },
    { id: "floor", art: `<rect x="-600" y="${GROUND - 40}" width="${W + 1200}" height="400" fill="#c9915c"/><path d="M-600 ${GROUND - 40} H${W + 600}" stroke="${INK}" stroke-width="5"/>` },
    {
      id: "couch", art: `<g stroke="${INK}" stroke-width="6" stroke-linejoin="round">`
        + `<rect x="${COUCH_X - 300}" y="${GROUND - 250}" width="600" height="150" rx="30" fill="#5b6fb5"/>`
        + `<rect x="${COUCH_X - 290}" y="${GROUND - SEAT - 20}" width="580" height="70" rx="20" fill="#6d82c9"/>`
        + `<rect x="${COUCH_X - 340}" y="${GROUND - 190}" width="70" height="170" rx="24" fill="#5b6fb5"/><rect x="${COUCH_X + 270}" y="${GROUND - 190}" width="70" height="170" rx="24" fill="#5b6fb5"/>`
        + `<rect x="${COUCH_X - 250}" y="${GROUND - 50}" width="22" height="50" fill="#3a2a20"/><rect x="${COUCH_X + 228}" y="${GROUND - 50}" width="22" height="50" fill="#3a2a20"/></g>`,
    },
    { id: "plant", parallax: 1.3, art: `<g stroke="${INK}" stroke-width="5"><path d="M1850 1080 q-40 -200 -120 -260 M1850 1080 q20 -230 90 -300 M1850 1080 q-90 -120 -220 -140" fill="none" stroke="#3f7f45" stroke-width="22"/></g>` },
  ],
  marks: {
    left: { x: 520 }, center: { x: 900 }, right: { x: 1480 }, door: { x: 2150 },
    couchL: { x: COUCH_X - 140, seat: SEAT }, couchR: { x: COUCH_X + 140, seat: SEAT },
    window: { x: 510, y: 400 }, phone: { x: 900, y: 500 },
  },
};

const office = {
  ground: { near: GROUND },
  bounds: [-400, 0, W + 400, H] as [number, number, number, number],
  layers: [
    {
      id: "wall", art: wide("#dfe8ee") + `<rect x="-600" y="${GROUND - 160}" width="${W + 1200}" height="120" fill="#c4d3dd"/>`
        + frame(180, 200, 560, 340, "#bfe3f7", 6) + `<path d="M460 200 v340" stroke="${INK}" stroke-width="6"/>`
        + `<g fill="#9cc7e0">${[0, 1, 2].map((i) => `<rect x="${220 + i * 170}" y="${300 + (i % 2) * 40}" width="90" height="240"/>`).join("")}</g>`
        + frame(1000, 260, 340, 220, "#ffffff") + `<path d="M1040 430 l60 -60 l50 30 l70 -90 l80 50" fill="none" stroke="#06d6a0" stroke-width="10" stroke-linecap="round"/>`
        + `<circle cx="1600" cy="300" r="60" fill="#ffffff" stroke="${INK}" stroke-width="6"/><path d="M1600 300 v-38 M1600 300 h28" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`,
    },
    { id: "floor", art: `<rect x="-600" y="${GROUND - 40}" width="${W + 1200}" height="400" fill="#9aa5b1"/><path d="M-600 ${GROUND - 40} H${W + 600}" stroke="${INK}" stroke-width="5"/>` },
    {
      id: "counter", art: frame(1380, GROUND - 300, 520, 260, "#ffffff", 6) + `<rect x="1380" y="${GROUND - 320}" width="520" height="28" fill="#c9915c" stroke="${INK}" stroke-width="5"/>`
        + frame(1460, GROUND - 440, 120, 120, "#3a3a46", 10) + `<rect x="1480" y="${GROUND - 420}" width="80" height="50" fill="#ef6f6c"/>` // coffee machine
        + `<rect x="1660" y="${GROUND - 380}" width="46" height="60" rx="6" fill="#ffd166" stroke="${INK}" stroke-width="4"/>`,
    },
  ],
  marks: { left: { x: 480 }, center: { x: 900 }, right: { x: 1320 }, door: { x: -250 }, offRight: { x: 2200 } },
};

export const kit: Kit = {
  characters,
  cast: Object.fromEntries(Object.entries(LOOKS).map(([id, look]) => [id, { name: look.name!, scale: 0.95, rig: cartoonInfo(characters[id], look) }])),
  sets: { apartment, office },
  props: {},
  width: W, height: H, fps: FPS,
} as Kit;
