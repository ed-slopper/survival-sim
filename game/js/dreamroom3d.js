// AI RPG: the inside of a place in 3D, built from its map layer (the same metres, walls, furniture, people and things).
// You walk about freely (no turn passes); clicking a thing hands it back to the game, exactly like clicking it on the map.
// It only draws when something changes, so the graphics card stays free for the AIs.
import * as THREE from "three";
import { floorPlan, shown, DOOR_W, WALL_T } from "./dreamplan.js";

const EYE = 1.6, DOOR_H = 2.1, RADIUS = 0.27;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

// ------------------------------------------------------------------ surfaces, painted once
const texCache = new Map();
function surface(kind) {
  if (texCache.has(kind)) return texCache.get(kind);
  const N = 256, c = document.createElement("canvas"); c.width = c.height = N; const g = c.getContext("2d"), r = rng(hash(kind));
  const speck = (n, a) => { for (let i = 0; i < n; i++) { const v = r() < 0.5 ? 0 : 255; g.fillStyle = `rgba(${v},${v},${v},${r() * a})`; g.fillRect(r() * N, r() * N, 1 + r() * 2, 1 + r() * 2); } };
  const fill = col => { g.fillStyle = col; g.fillRect(0, 0, N, N); };
  if (kind === "planks") { fill("#7a5533"); for (let i = 0; i < 6; i++) { const y = i * N / 6, v = 0.85 + r() * 0.3; g.fillStyle = `rgb(${118 * v},${82 * v},${50 * v})`; g.fillRect(0, y, N, N / 6 - 2); g.fillStyle = "#3a2614"; g.fillRect(0, y + N / 6 - 2, N, 2); g.fillRect(r() * N, y, 2, N / 6);
    for (let k = 0; k < 9; k++) { g.strokeStyle = `rgba(50,28,10,${0.1 + r() * 0.15})`; g.beginPath(); const yy = y + r() * 38; g.moveTo(0, yy); g.bezierCurveTo(80, yy + r() * 8 - 4, 170, yy + r() * 8 - 4, N, yy); g.stroke(); } } speck(900, 0.08); }
  else if (kind === "flagstone" || kind === "brick") { fill("#4b4844"); const rows = kind === "brick" ? 8 : 4, cols = kind === "brick" ? 4 : 3; for (let y = 0; y < rows; y++) for (let x = -1; x < cols; x++) { const w = N / cols, h = N / rows, v = 0.8 + r() * 0.35, b = kind === "brick" ? [128, 122, 112] : [120, 114, 104]; g.fillStyle = `rgb(${b[0] * v},${b[1] * v},${b[2] * v})`; g.beginPath(); g.roundRect((x + (y % 2) / 2) * w + 2, y * h + 2, w - 4, h - 4, 5); g.fill(); if (x === -1 && y % 2) { g.beginPath(); g.roundRect((cols - 0.5) * w + 2, y * h + 2, w - 4, h - 4, 5); g.fill(); } } speck(3500, 0.12); }
  else if (kind === "metal") { fill("#6d767e"); for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { const v = 0.93 + r() * 0.12; g.fillStyle = `rgb(${112 * v},${122 * v},${131 * v})`; g.fillRect(x * 128 + 2, y * 128 + 2, 124, 124); g.fillStyle = "#3e464d"; for (const [a, b] of [[8, 8], [118, 8], [8, 118], [118, 118]]) { g.beginPath(); g.arc(x * 128 + a, y * 128 + b, 2.5, 0, 7); g.fill(); } } speck(700, 0.05); }
  else if (kind === "tile") { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? "#cfc4ae" : "#8a5a44"; g.fillRect(x * 64, y * 64, 64, 64); g.strokeStyle = "#4b3a2c"; g.strokeRect(x * 64, y * 64, 64, 64); } speck(1200, 0.08); }
  else if (kind === "plaster") { fill("#cbb996"); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "90,70,40" : "255,245,220"},0.05)`; g.beginPath(); g.arc(r() * N, r() * N, 10 + r() * 40, 0, 7); g.fill(); } speck(1500, 0.06); }
  else if (kind === "carpet") { fill("#7b2f2f"); speck(6000, 0.14); }
  else { const base = { dirt: "#6b5238", rock: "#6a645c", sand: "#c9b078", grass: "#5d7a3a", ice: "#b8d2dd" }[kind] || "#777"; fill(base); for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(${r() < 0.55 ? "0,0,0" : "255,240,210"},${0.03 + r() * 0.07})`; g.beginPath(); g.ellipse(r() * N, r() * N, 6 + r() * 26, 4 + r() * 16, r() * 3, 0, 7); g.fill(); } speck(4000, 0.14); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; texCache.set(kind, t); return t;
}
const SIZE = { planks: 1.6, flagstone: 2.2, brick: 1.8, metal: 2, tile: 1.6, plaster: 3, carpet: 1.5 }; // metres one tile covers
const mats = new Map(), keep = m => { m.userData.keep = true; return m; };
const surfMat = (kind, tint = "#ffffff") => { const k = kind + tint; if (!mats.has(k)) mats.set(k, keep(new THREE.MeshStandardMaterial({ map: surface(kind), color: tint, roughness: kind === "metal" ? 0.5 : 0.92, metalness: kind === "metal" ? 0.35 : 0 }))); return mats.get(k); };
const col = (c, o = {}) => { const k = c + JSON.stringify(o); if (!mats.has(k)) mats.set(k, keep(new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, ...o }))); return mats.get(k); };
const glow = (c, i = 1.6) => col(c, { emissive: c, emissiveIntensity: i });
const WOOD = "#7a5230", DARK = "#4a2f1a", STONE = "#8d877c", IRON = "#3d4146", BRASS = "#b8903a", CLOTH = ["#8a3030", "#34548a", "#3f6b3c", "#7a6030", "#5d3f76", "#2f6b6b"];

function boxGeo(w, h, d, s) { // a box whose surface keeps its real size however long it is
  const g = new THREE.BoxGeometry(w, h, d); if (!s) return g;
  const uv = g.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let i = 0; i < uv.count; i++) { const [a, b] = dims[(i / 4) | 0]; uv.setXY(i, uv.getX(i) * a / s, uv.getY(i) * b / s); } return g;
}

// ------------------------------------------------------------------ furniture: simple shapes, chosen by name, sized by the map
// each is built with its back to -z, W wide and D deep, and returns the height things can stand on (0 = on the floor)
function builder(g, r) {
  const put = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, typeof m === "string" ? col(m) : m); o.position.set(x, y, z); g.add(o); return o; };
  const box = (w, h, d, x, y, z, m = WOOD) => put(new THREE.BoxGeometry(Math.max(0.01, w), h, Math.max(0.01, d)), m, x, y + h / 2, z);
  const cyl = (r1, r2, h, x, y, z, m = WOOD, n = 14) => put(new THREE.CylinderGeometry(r1, r2, h, n), m, x, y + h / 2, z);
  const ball = (rad, x, y, z, m = WOOD) => put(new THREE.SphereGeometry(rad, 14, 10), m, x, y, z);
  return { put, box, cyl, ball, r };
}
const many = (W, D, w, d, max, fn) => { const nx = clamp(Math.floor(W / w), 1, max), nz = clamp(Math.floor(D / d), 1, max); for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) fn((i + 0.5) * W / nx - W / 2, (k + 0.5) * D / nz - D / 2, i + k); };
function flame(b, x, y, z, s = 1) { b.put(new THREE.ConeGeometry(0.09 * s, 0.3 * s, 8), glow("#ff9a2e", 2.4), x, y + 0.13 * s, z); b.put(new THREE.ConeGeometry(0.05 * s, 0.2 * s, 8), glow("#ffe08a", 3), x, y + 0.1 * s, z); }
function oneTable(b, W, D, x, z, h = 0.76) { b.box(W, 0.07, D, x, h - 0.07, z, "#80572f"); const a = W / 2 - 0.09, c = D / 2 - 0.09; for (const i of [-1, 1]) for (const k of [-1, 1]) b.box(0.08, h - 0.07, 0.08, x + a * i, 0, z + c * k, DARK); }
function stool(b, x, z) { b.cyl(0.18, 0.18, 0.05, x, 0.43, z, "#8a6038"); for (let i = 0; i < 3; i++) { const a = i * 2.1; b.cyl(0.02, 0.03, 0.43, x + Math.cos(a) * 0.12, 0, z + Math.sin(a) * 0.12, DARK, 6); } }
const MODELS = [
  [/chandelier/, (b, W, D, H) => { b.cyl(0.015, 0.015, 0.7, 0, H - 0.7, 0, IRON, 6); b.put(new THREE.TorusGeometry(0.45, 0.03, 6, 20), IRON, 0, H - 0.7, 0).rotation.x = Math.PI / 2; for (let i = 0; i < 6; i++) flame(b, Math.cos(i * 1.047) * 0.45, H - 0.68, Math.sin(i * 1.047) * 0.45, 0.6); return { top: 0, light: H - 0.8, flat: true }; }],
  [/fire|hearth|oven|forge|furnace|stove|kiln/, (b, W, D, H) => { const w = clamp(W, 1, 2.4), d = Math.max(0.6, Math.min(D, 1.2)), z = -D / 2 + d / 2; b.box(0.28, 1.25, d, -w / 2 + 0.14, 0, z, STONE); b.box(0.28, 1.25, d, w / 2 - 0.14, 0, z, STONE); b.box(w, 1.25, 0.12, 0, 0, z - d / 2 + 0.06, "#2c2622"); b.box(w + 0.16, 0.16, d + 0.12, 0, 1.25, z, "#6e5236"); b.box(w * 0.62, H - 1.41, d * 0.7, 0, 1.41, z - d * 0.12, STONE); b.box(w, 0.08, d + 0.3, 0, 0, z + 0.15, "#5a5650");
    for (const i of [-1, 1]) { const l = b.cyl(0.07, 0.07, w * 0.5, 0, 0.1, z + i * 0.08, DARK, 8); l.rotation.z = Math.PI / 2; l.position.y = 0.17; } for (let i = -1; i <= 1; i++) flame(b, i * w * 0.14, 0.2, z, 1.3 + (i === 0 ? 0.6 : 0)); return { top: 1.41, light: 0.7, z: z + d / 2 + 0.25, power: 2.2 }; }],
  [/bookca|book ?shel|shel(f|ves)|rack|library/, (b, W, D) => { const d = Math.min(D, 0.45), z = -D / 2 + d / 2, h = 1.95; b.box(W, h, 0.04, 0, 0, z - d / 2 + 0.02, DARK); for (const i of [-1, 1]) b.box(0.05, h, d, i * (W / 2 - 0.025), 0, z, WOOD); for (let s = 0; s < 5; s++) { const y = 0.06 + s * 0.46; b.box(W, 0.04, d, 0, y, z, WOOD); if (s < 4) for (let x = -W / 2 + 0.1; x < W / 2 - 0.12;) { const w = 0.05 + b.r() * 0.13, t = 0.18 + b.r() * 0.15; if (b.r() < 0.8) b.box(w, t, d * 0.6, x + w / 2, y + 0.04, z, CLOTH[(b.r() * 6) | 0]); x += w + 0.015; } } return { top: 0.96, z: z + d * 0.1 }; }],
  [/wardrobe|cupboard|cabinet|locker|closet|dresser|pantry|larder/, (b, W, D) => { const d = Math.min(D, 0.7), z = -D / 2 + d / 2, low = /dresser/.test(b.name), h = low ? 1 : 1.95; b.box(W, h, d, 0, 0, z, WOOD); b.box(W + 0.08, 0.06, d + 0.06, 0, h, z, DARK); const n = Math.max(2, Math.round(W / 0.55)); for (let i = 0; i < n; i++) { const x = (i + 0.5) * W / n - W / 2; b.box(W / n - 0.06, h - 0.16, 0.03, x, 0.08, z + d / 2, "#8a6038"); b.ball(0.025, x + (i % 2 ? -1 : 1) * (W / n / 2 - 0.09), h * 0.5, z + d / 2 + 0.035, BRASS); } return { top: h + 0.06, z }; }],
  [/\b(bed|beds|bunk|bunks|cot|cots|mattress|straw pile|hammock)\b/, (b, W, D) => { many(W, D, W > 2.6 ? 1.5 : 9, D > 4 ? 2.2 : 9, 4, (x, z) => { const w = Math.min(W, W > 2.6 ? 1.1 : 2), d = Math.min(D, 2.1), c = CLOTH[(b.r() * 6) | 0]; b.box(w, 0.3, d, x, 0, z, WOOD); b.box(w, 0.85, 0.08, x, 0, z - d / 2 + 0.04, DARK); b.box(w - 0.1, 0.18, d - 0.14, x, 0.3, z + 0.03, "#e0d8c4"); b.box(w - 0.04, 0.09, d * 0.62, x, 0.42, z + d * 0.17, c); b.box(w * 0.7, 0.12, 0.32, x, 0.48, z - d / 2 + 0.3, "#f2ece0"); }); return { top: 0.52 }; }],
  [/counter|\bbar\b|reception/, (b, W, D) => { const d = Math.min(D, 0.8); b.box(W, 1, d, 0, 0, 0, "#6b4526"); b.box(W + 0.12, 0.07, d + 0.16, 0, 1, 0, "#91643a"); for (let x = -W / 2 + 0.3; x < W / 2; x += 0.6) b.box(0.04, 0.9, 0.03, x, 0.05, d / 2 + 0.01, DARK); for (let i = 0; i < W * 1.2; i++) { const x = (b.r() - 0.5) * (W - 0.3), z = (b.r() - 0.5) * d * 0.7; b.r() < 0.5 ? b.cyl(0.045, 0.04, 0.13, x, 1.07, z, "#a98c5c", 10) : b.cyl(0.04, 0.05, 0.24, x, 1.07, z, "#3f6b45", 10); } return { top: 1.07 }; }],
  [/desk|workbench|work ?table|table/, (b, W, D) => { if (W > 3 && D > 3 || /tables/.test(b.name)) { many(W, D, 2.1, 2.1, 4, (x, z) => { oneTable(b, 1.3, 0.8, x, z); stool(b, x - 0.3, z + 0.65); stool(b, x + 0.35, z - 0.65); b.cyl(0.045, 0.04, 0.12, x + 0.2, 0.76, z, "#a98c5c", 10); }); return { top: 0.76, open: true }; } oneTable(b, W, D, 0, 0); if (/desk/.test(b.name)) for (const i of [-1, 1]) b.box(W * 0.26, 0.62, D * 0.85, i * W * 0.35, 0.05, 0, WOOD); else if (W > 1.3 && D < 2 && !/work/.test(b.name)) for (let x = -W / 2 + 0.4; x < W / 2 - 0.2; x += 0.8) { stool(b, x, D / 2 + 0.3); stool(b, x, -D / 2 - 0.3); } return { top: 0.76 }; }],
  [/bench|pew|settle/, (b, W, D) => { many(W, D, 9, 1, 8, (x, z) => { const d = Math.min(0.4, D); b.box(W, 0.06, d, x, 0.42, z, "#80572f"); for (const i of [-1, 1]) b.box(0.07, 0.42, d, i * (W / 2 - 0.15), 0, z, DARK); if (/pew|settle/.test(b.name)) b.box(W, 0.5, 0.05, x, 0.45, z - d / 2, WOOD); }); return { top: 0.48 }; }],
  [/sofa|couch|throne|armchair/, (b, W, D) => { const t = /throne/.test(b.name), d = Math.min(D, 0.95), c = t ? "#8a2430" : CLOTH[(b.r() * 6) | 0], f = t ? BRASS : DARK; b.box(W, 0.42, d, 0, 0, 0, f); b.box(W - 0.24, 0.1, d - 0.1, 0, 0.42, 0.04, c); b.box(W, t ? 1.7 : 0.95, 0.12, 0, 0, -d / 2 + 0.06, f); b.box(W - 0.2, t ? 1 : 0.4, 0.05, 0, 0.52, -d / 2 + 0.13, c); for (const i of [-1, 1]) b.box(0.12, 0.68, d, i * (W / 2 - 0.06), 0, 0, f); return { top: 0.52 }; }],
  [/chair|stool|seat/, (b, W, D) => { many(W, D, 0.8, 0.8, 5, (x, z) => { if (/stool/.test(b.name)) return stool(b, x, z); b.box(0.44, 0.05, 0.42, x, 0.43, z, "#80572f"); for (const i of [-1, 1]) for (const k of [-1, 1]) b.box(0.045, 0.43, 0.045, x + i * 0.19, 0, z + k * 0.18, DARK); b.box(0.44, 0.5, 0.04, x, 0.5, z - 0.19, WOOD); }); return { top: 0.48 }; }],
  [/barrel|keg|cask|drum|\bvat\b/, (b, W, D) => { const s = clamp(Math.min(W, D), 0.4, 0.75); many(W, D, s + 0.05, s + 0.05, 4, (x, z) => { const h = s * 1.35, p = [[0.8, 0], [0.96, 0.25], [1, 0.5], [0.96, 0.75], [0.8, 1]].map(([a, y]) => new THREE.Vector2(a * s / 2, y * h)); b.put(new THREE.LatheGeometry(p, 16), "#86592f", x, 0, z); b.cyl(s * 0.39, s * 0.39, 0.02, x, h - 0.03, z, WOOD); for (const y of [0.18, 0.8]) b.cyl(s * 0.49, s * 0.49, 0.04, x, h * y, z, IRON, 16); }); return { top: s * 1.35 }; }],
  [/chest|trunk|coffer|strongbox|footlocker/, (b, W, D) => { const w = Math.min(W, 1.2), d = Math.min(D, 0.7); b.box(w, 0.4, d, 0, 0, 0, "#80552c"); const lid = b.put(new THREE.CylinderGeometry(d / 2, d / 2, w, 14, 1, false, 0, Math.PI), "#8f6234", 0, 0.4, 0); lid.rotation.z = Math.PI / 2; lid.scale.x = 0.55; for (const i of [-0.36, 0.36]) b.box(0.05, 0.42, d + 0.02, i * w, 0, 0, IRON); b.box(0.12, 0.14, 0.03, 0, 0.32, d / 2 + 0.01, BRASS); return { top: 0.6 }; }],
  [/altar|shrine|sarcophagus|tomb|coffin|crypt/, (b, W, D) => { b.box(W, 0.85, D, 0, 0, 0, STONE); b.box(W + 0.14, 0.12, D + 0.14, 0, 0.85, 0, "#a29b8e"); if (/altar|shrine/.test(b.name)) { b.box(W * 0.45, 0.02, D + 0.17, 0, 0.965, 0, "#8a2430"); b.box(W * 0.45, 0.5, 0.015, 0, 0.46, D / 2 + 0.085, "#8a2430"); for (const i of [-1, 1]) { b.cyl(0.035, 0.035, 0.22, i * W * 0.38, 0.97, 0, "#efe6cc", 8); flame(b, i * W * 0.38, 1.19, 0, 0.45); } return { top: 0.98, light: 1.5 }; } return { top: 0.97 }; }],
  [/statue|idol|sculpture|bust|figure/, (b, W, D, H) => { const s = clamp(Math.min(W, D), 0.5, 1.4), k = Math.min(1.25, (H - 0.6) / 1.8); b.box(s, 0.45, s, 0, 0, 0, STONE); person(b, { stone: true, k, y: 0.45 }); return { top: 0.45 }; }],
  [/console|computer|terminal|control|monitor|screen|server|reactor|generator|machine|instrument/, (b, W, D, H) => { const d = Math.min(D, 1.2); if (/reactor|generator/.test(b.name)) { const s = Math.min(W, D) / 2; b.cyl(s, s * 1.05, 0.4, 0, 0, 0, col(IRON, { metalness: 0.5 }), 24); b.cyl(s * 0.6, s * 0.6, H - 0.8, 0, 0.4, 0, glow("#4fd8ff", 1.1), 24); b.cyl(s, s * 0.7, 0.4, 0, H - 0.4, 0, col(IRON, { metalness: 0.5 }), 24); return { top: 0.4, light: 1.5, cold: true }; }
    b.box(W, 0.85, d, 0, 0, 0, col("#59636c", { metalness: 0.4, roughness: 0.5 })); const n = Math.max(1, Math.round(W / 0.8)); for (let i = 0; i < n; i++) { const x = (i + 0.5) * W / n - W / 2; b.box(W / n - 0.1, 0.45, 0.05, x, 0.95, -d / 2 + 0.12, "#20262b"); b.box(W / n - 0.18, 0.37, 0.02, x, 0.99, -d / 2 + 0.15, glow(["#3fb6e8", "#58e08a", "#e8a13f"][i % 3], 0.8)); for (let k = 0; k < 6; k++) b.box(0.05, 0.02, 0.05, x + (k % 3 - 1) * 0.1, 0.85, 0.05 + ((k / 3) | 0) * 0.1, glow(["#e85050", "#58e08a", "#e8d23f"][k % 3], 0.7)); } return { top: 0.86, light: 1.2, cold: true, power: 0.5 }; }],
  [/rug|carpet|\bmat\b/, (b, W, D) => { b.box(W, 0.015, D, 0, 0, 0, "#7d2c2c"); b.box(W * 0.86, 0.018, D * 0.8, 0, 0, 0, "#b08a4a"); b.box(W * 0.78, 0.021, D * 0.7, 0, 0, 0, "#6d2630"); return { top: 0.02, flat: true }; }],
  [/torch|candle|lantern|lamp|brazier|light|sconce/, (b) => { if (/brazier/.test(b.name)) { b.cyl(0.05, 0.12, 0.75, 0, 0, 0, IRON); b.cyl(0.32, 0.16, 0.22, 0, 0.75, 0, IRON); for (let i = 0; i < 4; i++) flame(b, Math.cos(i * 1.6) * 0.12, 0.92, Math.sin(i * 1.6) * 0.12, 1.2); return { top: 0, light: 1.3, power: 1.5 }; } b.cyl(0.03, 0.14, 1.3, 0, 0, 0, IRON, 10); b.cyl(0.1, 0.04, 0.06, 0, 1.3, 0, IRON, 10); b.cyl(0.03, 0.03, 0.12, 0, 1.36, 0, "#efe6cc", 8); flame(b, 0, 1.48, 0, 0.5); return { top: 0, light: 1.6 }; }],
  [/cauldron|\bpot\b|kettle|basin|bath|\btub\b|fountain|\bwell\b|font|trough|sink/, (b, W, D) => { const big = /bath|tub|trough|fountain|well/.test(b.name), s = clamp(Math.min(W, D), 0.4, big ? 2.4 : 0.9), h = big ? 0.65 : 0.7, m = /cauldron|pot|kettle/.test(b.name) ? IRON : STONE; b.cyl(s / 2, s * 0.4, h, 0, 0, 0, m, 20); b.cyl(s * 0.43, s * 0.43, 0.02, 0, h, 0, col(/cauldron/.test(b.name) ? "#4d6b2c" : "#3d7391", { roughness: 0.15 }), 20); if (/well/.test(b.name)) { for (const i of [-1, 1]) b.box(0.1, 1.5, 0.1, i * s * 0.45, h, 0, WOOD); b.box(s * 1.1, 0.1, 0.1, 0, h + 1.45, 0, DARK); } return { top: 0 }; }],
  [/pillar|column|\bpost\b/, (b, W, D, H) => { const s = clamp(Math.min(W, D), 0.25, 1.2); b.box(s * 1.25, 0.2, s * 1.25, 0, 0, 0, STONE); b.cyl(s / 2, s / 2, H - 0.4, 0, 0.2, 0, "#9b9487", 18); b.box(s * 1.25, 0.2, s * 1.25, 0, H - 0.2, 0, STONE); return { top: 0 }; }],
  [/cage|\bcell\b|bars|\bgate\b/, (b, W, D) => { for (let x = -W / 2; x <= W / 2 + 0.01; x += 0.16) for (const z of D > 0.6 ? [-D / 2, D / 2] : [0]) b.cyl(0.015, 0.015, 2, x, 0, z, IRON, 6); if (D > 0.6) for (let z = -D / 2; z <= D / 2 + 0.01; z += 0.16) for (const x of [-W / 2, W / 2]) b.cyl(0.015, 0.015, 2, x, 0, z, IRON, 6); b.box(W, 0.05, Math.max(0.05, D), 0, 2, 0, IRON); return { top: 0 }; }],
  [/plant|tree|bush|fern|flower|vine|herb|root|mushroom|fung/, (b, W, D, H) => { const s = clamp(Math.min(W, D), 0.4, 2); if (/mushroom|fung/.test(b.name)) { for (let i = 0; i < 7; i++) { const x = (b.r() - 0.5) * W * 0.8, z = (b.r() - 0.5) * D * 0.8, h = 0.12 + b.r() * 0.4; b.cyl(0.03, 0.05, h, x, 0, z, "#d8cdb4", 8); const c = b.ball(h * 0.45, x, h, z, glow("#5a8fd0", 0.35)); c.scale.y = 0.5; } return { top: 0 }; } const tree = /tree/.test(b.name), h = tree ? H * 0.55 : 0.35; tree ? b.cyl(s * 0.08, s * 0.12, h, 0, 0, 0, DARK, 9) : b.cyl(s * 0.3, s * 0.22, h, 0, 0, 0, "#8d5236", 14); for (let i = 0; i < 9; i++) { const l = b.put(new THREE.IcosahedronGeometry(s * (0.16 + b.r() * 0.14), 0), ["#4c7a38", "#5c8d42", "#3d6530"][i % 3], (b.r() - 0.5) * s * 0.7, h + s * 0.15 + b.r() * s * 0.45, (b.r() - 0.5) * s * 0.7); l.rotation.set(b.r() * 3, b.r() * 3, 0); } return { top: 0 }; }],
  [/rock|boulder|rubble|stalag|debris|bones|skeleton|pile|heap|crystal|ore|vein/, (b, W, D, H) => { const st = /stalag/.test(b.name), cr = /crystal/.test(b.name), bo = /bones|skeleton/.test(b.name), n = clamp(Math.round(W * D * 2), 4, 14); for (let i = 0; i < n; i++) { const x = (b.r() - 0.5) * W * 0.85, z = (b.r() - 0.5) * D * 0.85, s = 0.15 + b.r() * Math.min(W, D) * 0.25; if (bo) { const l = b.cyl(0.025, 0.025, 0.2 + b.r() * 0.3, x, 0.02, z, "#e2dac4", 6); l.rotation.set(Math.PI / 2, 0, b.r() * 3); if (i < 2) b.ball(0.11, x, 0.1, z + 0.1, "#e2dac4"); } else if (st || cr) { const o = b.put(new THREE.ConeGeometry(s * 0.4, s * 2.4, cr ? 5 : 8), cr ? glow("#7ad0e8", 0.5) : "#7d766b", x, s * 1.2, z); if (cr) o.rotation.z = (b.r() - 0.5) * 0.6; } else { const o = b.put(new THREE.DodecahedronGeometry(s, 0), i % 2 ? "#6d675f" : "#7f786d", x, s * 0.55, z); o.rotation.set(b.r() * 3, b.r() * 3, b.r() * 3); o.scale.y = 0.75; } } return { top: 0, light: cr ? 0.8 : 0, cold: cr, power: 0.6 }; }],
  [/crate|box|sack|bag|basket|parcel|cargo|supplies/, (b, W, D) => { if (/sack|bag/.test(b.name)) { many(W, D, 0.55, 0.5, 4, (x, z) => { const s = b.ball(0.27, x, 0.24, z, "#b39a68"); s.scale.y = 1.05; b.cyl(0.05, 0.1, 0.12, x, 0.48, z, "#a08858", 8); }); return { top: 0.5 }; } const s = clamp(Math.min(W, D), 0.35, 0.62); many(W, D, s + 0.04, s + 0.04, 4, (x, z) => { b.box(s, s, s, x, 0, z, "#96703f"); for (const y of [0, s - 0.07]) b.box(s + 0.03, 0.07, s + 0.03, x, y, z, "#6f4e29"); }); return { top: s }; }],
];
const WALL_HUNG = /window|porthole|painting|portrait|mirror|tapestry|banner|picture|map on|notice|poster|sconce|wall torch|\bsign\b|curtain/;

function person(b, { stone, k = 1, y = 0, seed = 1, text = "" } = {}) {
  const r = rng(seed), pick = a => stone ? "#9a9388" : a[(r() * a.length) | 0], up = v => y + v * k;
  const skin = pick(["#f0c8a0", "#d9a577", "#a8724a", "#7a4d30", "#eab58c"]), hair = pick(["#2a1c12", "#5a3a1e", "#8a5a2a", "#a89a88", "#1a1414", "#b0763a"]), top = pick(["#5c4630", "#6b3030", "#35507a", "#40603a", "#6d5d3a", "#56406a"]), leg = pick(["#3a3026", "#2e3238", "#4a3a28"]);
  const robe = !stone && (/\b(priest|priestess|monk|nun|witch|wizard|mage|scholar|lady|noble|healer)\b/i.test(text) || r() < 0.25 && !/guard|soldier|knight|captain|smith|sailor/i.test(text)), P = (geo, m, x, yy, z) => { const o = b.put(geo, m, x * k, up(yy), z * k); o.scale.multiplyScalar(k); return o; };
  if (robe) P(new THREE.CylinderGeometry(0.17, 0.3, 0.9, 16), top, 0, 0.45, 0);
  else for (const i of [-1, 1]) { P(new THREE.CylinderGeometry(0.075, 0.065, 0.8, 10), leg, i * 0.1, 0.42, 0); P(new THREE.BoxGeometry(0.11, 0.08, 0.25), "#2a2018", i * 0.1, 0.04, 0.04); }
  const body = P(new THREE.CapsuleGeometry(0.185, 0.34, 6, 16), top, 0, 1.12, 0); body.scale.z *= 0.75;
  P(new THREE.CylinderGeometry(0.19, 0.19, 0.06, 16), "#3a2616", 0, 0.88, 0).scale.z *= 0.8;
  for (const i of [-1, 1]) { const a = P(new THREE.CapsuleGeometry(0.052, 0.46, 4, 10), top, i * 0.245, 1.08, 0.01); a.rotation.z = i * 0.09; P(new THREE.SphereGeometry(0.055, 10, 8), skin, i * 0.275, 0.79, 0.02); }
  P(new THREE.CylinderGeometry(0.055, 0.06, 0.12, 10), skin, 0, 1.42, 0);
  const head = P(new THREE.SphereGeometry(0.125, 20, 16), skin, 0, 1.56, 0); head.scale.y *= 1.18;
  if (stone) return;
  const h = P(new THREE.SphereGeometry(0.135, 18, 12, 0, 7, 0, 1.75), hair, 0, 1.585, -0.018); h.scale.y *= 1.12; h.rotation.x = -0.35;
  for (const i of [-1, 1]) { P(new THREE.SphereGeometry(0.017, 8, 6), "#fbf7ee", i * 0.045, 1.575, 0.112); P(new THREE.SphereGeometry(0.0095, 8, 6), "#1c1410", i * 0.045, 1.575, 0.126); }
  P(new THREE.ConeGeometry(0.018, 0.05, 8), skin, 0, 1.545, 0.128); P(new THREE.BoxGeometry(0.05, 0.008, 0.01), "#8a4a3c", 0, 1.49, 0.117);
  if (/guard|soldier|knight|captain|watch|sergeant/i.test(text)) { P(new THREE.SphereGeometry(0.15, 18, 10, 0, 7, 0, 1.45), col("#8b939b", { metalness: 0.6, roughness: 0.35 }), 0, 1.6, 0); P(new THREE.CylinderGeometry(0.018, 0.018, 1.9, 8), WOOD, 0.36, 0.95, 0.08); P(new THREE.ConeGeometry(0.045, 0.2, 8), col("#8b939b", { metalness: 0.6, roughness: 0.35 }), 0.36, 2, 0.08); }
  if (/keeper|bartender|cook|baker|smith|butcher|barkeep|maid|servant/i.test(text)) { P(new THREE.BoxGeometry(0.28, 0.62, 0.02), "#e6dcc6", 0, 0.92, 0.15); }
  if (/\b(old|elder|elderly|sage|wizard|hermit|dwarf)\b/i.test(text)) P(new THREE.ConeGeometry(0.085, 0.24, 10), "#c9c2b4", 0, 1.41, 0.085).rotation.x = Math.PI;
}

// ------------------------------------------------------------------ words in the room: name tags and signs
function tag(text, { size = 0.2, bg = "rgba(20,14,8,0.78)", fg = "#ffe9bf" } = {}) {
  const c = document.createElement("canvas"), g = c.getContext("2d"), f = "600 40px Georgia, serif"; g.font = f; const w = Math.min(620, g.measureText(text).width) + 44; c.width = w; c.height = 64; g.font = f;
  g.fillStyle = bg; g.beginPath(); g.roundRect(0, 0, w, 64, 16); g.fill(); g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, w / 2, 34, 620);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.scale.set(size * w / 64, size, 1); return s;
}
function sign(text, o) { // the same words on a flat board, for walls
  const s = tag(text, o), m = new THREE.Mesh(new THREE.PlaneGeometry(s.scale.x, s.scale.y), new THREE.MeshBasicMaterial({ map: s.material.map, transparent: true, depthWrite: false })); s.material.map = null; s.material.dispose(); return m;
}
function emojiSprite(emoji, img, size) {
  const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"); g.font = "92px serif"; g.textAlign = "center"; g.textBaseline = "middle"; if (!img) g.fillText(emoji || "📦", 64, 70);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, alphaTest: 0.1 })); s.scale.set(size, size, 1);
  if (img) { const i = new Image(); i.onload = () => { g.drawImage(i, 6, 6, 116, 116); t.needsUpdate = true; s.userData.redraw?.(); }; i.src = img; } return s;
}
let blobTex = null;
function blob(w, d) { if (!blobTex) { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), q = g.createRadialGradient(32, 32, 12, 32, 32, 32); q.addColorStop(0, "rgba(0,0,0,0.55)"); q.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = q; g.fillRect(0, 0, 64, 64); blobTex = new THREE.CanvasTexture(c); }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mats.get("blob") || (mats.set("blob", keep(new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }))), mats.get("blob"))); m.rotation.x = -Math.PI / 2; m.position.y = 0.012; m.userData.ghost = true; return m; }

// what the place is made of, from the words the AI used for it
function themeOf(L, about) {
  const g = L.ground.toLowerCase(), t = (L.name + " " + g + " " + about).toLowerCase(), has = (re, s = t) => re.test(s), under = L.kind === "cave";
  const space = has(/space ?(ship|station|craft)|starship|orbital|airlock/) || has(/metal|steel|deck/, g) && !under, dug = under && !has(/cellar|crypt|dungeon|vault|sewer|basement|tomb/, (L.name + " " + g).toLowerCase());
  const floor = has(/wood|plank|board|timber|oak|pine/, g) ? "planks" : has(/tile|marble|mosaic/, g) ? "tile" : has(/carpet|rug/, g) ? "carpet" : has(/metal|steel|deck|grat|iron/, g) ? "metal" : has(/sand/, g) ? "sand" : has(/grass|moss/, g) ? "grass" : has(/ice|snow/, g) ? "ice"
    : has(/dirt|earth|mud|soil|straw/, g) ? "dirt" : has(/stone|flag|cobble|brick|slab|rock/, g) ? (dug ? "rock" : "flagstone") : space ? "metal" : dug ? "rock" : under ? "flagstone" : "planks";
  const wall = dug ? "rock" : space || floor === "metal" ? "metal" : under || has(/castle|temple|dungeon|tower|stone|keep|church|chapel|ruin|crypt|vault|fort/, (L.name + " " + g).toLowerCase()) ? "brick" : "plaster";
  return { floor, wall, dug, space, under, beams: wall === "plaster" };
}

// ------------------------------------------------------------------ the view
export function createRoom3D({ host, onPick, onWalk, onHover, canWalk, onLock = () => {} }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5)); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  const cv = renderer.domElement; cv.id = "room3d"; cv.tabIndex = 0; host.prepend(cv);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(68, 1, 0.05, 220); cam.rotation.order = "YXZ";
  const hemi = new THREE.HemisphereLight("#fff2dc", "#5a4a3a", 1), torch = new THREE.PointLight("#ffe2b8", 3, 14, 1.6); scene.add(hemi, torch, cam);
  let root = null, L = null, opts = {}, plan = null, sig = "", solids = [], blocks = [], active = false, dirty = true, yaw = 0, pitch = -0.05, glide = null, H = 2.8, hoverObj = null, last = 0, raf = 0;
  const pos = new THREE.Vector2(), keys = new Set(), outline = new THREE.Box3Helper(new THREE.Box3(), "#ffd34d"); outline.visible = false; outline.raycast = () => {}; scene.add(outline);
  const poke = () => { dirty = true; if (active && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };

  const signature = l => [l.id, l.features.filter(shown).map(f => f.id).join(), l.items.filter(p => p.seen).map(p => p.name + p.x.toFixed(1) + (opts.icon?.(p.name) ? "i" : "")).join(), l.people.filter(p => p.seen).map(p => p.name + p.x.toFixed(1) + "," + p.y.toFixed(1)).join(), Math.floor((opts.time || 0) / 60)].join("|");

  function build() {
    if (root) { scene.remove(root); root.traverse(o => { o.geometry?.dispose(); if (o.material && !o.material.userData.keep) { o.material.map?.dispose(); o.material.dispose(); } }); }
    root = new THREE.Group(); scene.add(root); solids = []; blocks = []; outline.visible = false; hoverObj = null; onHover(null);
    plan = floorPlan(L); const T = themeOf(L, opts.about || ""), area = L.w * L.h, big = Math.max(L.w, L.h);
    H = T.dug ? clamp(2.6 + big * 0.03, 2.8, 5) : clamp(2.6 + Math.sqrt(area) * 0.05, 2.7, 4.6);
    const mesh = (geo, m, x, y, z, parent = root) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); parent.add(o); return o; };
    const flat = (w, d, kind, x, y, z, down, tint) => { const g = new THREE.PlaneGeometry(w, d), uv = g.attributes.uv, s = SIZE[kind] || 3; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / s, uv.getY(i) * d / s); const o = mesh(g, surfMat(kind, tint), x, y, z); o.rotation.x = down ? Math.PI / 2 : -Math.PI / 2; return o; };
    // floor, ceiling
    flat(L.w, L.h, T.floor, L.w / 2, 0, L.h / 2).userData.floor = true;
    flat(L.w, L.h, T.dug ? "rock" : T.space ? "metal" : T.under ? "brick" : "planks", L.w / 2, H, L.h / 2, true, "#8a8078");
    if (T.beams) for (let x = 1.6; x < L.w; x += 2.4) mesh(new THREE.BoxGeometry(0.2, 0.22, L.h), col(DARK), x, H - 0.11, L.h / 2);
    if (T.space) for (let x = 1.5; x < L.w; x += 3.5) for (let z = 1.5; z < L.h; z += 3.5) mesh(new THREE.BoxGeometry(1.1, 0.04, 0.25), glow("#dff2ff", 1.3), x, H - 0.03, z);
    // walls: outer ones all round, inner ones between the doorways
    const wm = surfMat(T.wall), ws = SIZE[T.wall] || 3, wall = (s, out = 0, y = 0, h = H) => { const len = s.to - s.from, mid = (s.from + s.to) / 2, t = s.side ? 0.3 : WALL_T, at = s.at + out;
      const o = mesh(boxGeo(s.axis === "h" ? len : t, h, s.axis === "h" ? t : len, ws), wm, s.axis === "h" ? mid : at, y + h / 2, s.axis === "h" ? at : mid); o.userData.wall = true; return o; };
    for (const s of plan.outer) wall({ ...s, from: s.from - 0.3, to: s.to + 0.3 }, ["north", "west"].includes(s.side) ? -0.15 : 0.15);
    for (const s of plan.solids) { wall(s); solids.push(s.axis === "h" ? [s.from, s.at - WALL_T / 2, s.to, s.at + WALL_T / 2] : [s.at - WALL_T / 2, s.from, s.at + WALL_T / 2, s.to]);
      if (!T.dug) mesh(new THREE.BoxGeometry(s.axis === "h" ? s.to - s.from : WALL_T + 0.05, 0.12, s.axis === "h" ? WALL_T + 0.05 : s.to - s.from), col(T.space ? IRON : DARK), s.axis === "h" ? (s.from + s.to) / 2 : s.at, 0.06, s.axis === "h" ? s.at : (s.from + s.to) / 2); }
    if (T.dug) { const r = rng(hash(L.id)); // a cave has no straight walls: boulders along them
      for (const s of [...plan.outer, ...plan.solids]) for (let c = s.from; c < s.to; c += 0.45 + r() * 0.35) { const q = (s.side ? 0.5 : 0.24) + r() * (s.side ? 0.45 : 0.14), o = mesh(new THREE.DodecahedronGeometry(q, 0), surfMat("rock", ["#ffffff", "#d8d0c4", "#bdb4a8"][(r() * 3) | 0]), s.axis === "h" ? c : s.at, r() * H, s.axis === "h" ? s.at : c); o.rotation.set(r() * 3, r() * 3, r() * 3); o.scale.y = 1.3; o.userData.wall = true; } }
    // doorways between rooms: a frame, and a sign for the room you'd be going into
    for (const o of plan.openings) {
      const h = o.axis === "h", g = new THREE.Group(); g.position.set(o.x, 0, o.y); if (!h) g.rotation.y = Math.PI / 2; root.add(g); const fm = col(T.space ? IRON : T.dug ? "#5e574e" : DARK);
      mesh(boxGeo(DOOR_W, H - DOOR_H, WALL_T, ws), wm, 0, (H + DOOR_H) / 2, 0, g); for (const i of [-1, 1]) mesh(new THREE.BoxGeometry(0.09, DOOR_H, WALL_T + 0.08), fm, i * (DOOR_W / 2 - 0.045), DOOR_H / 2, 0, g); mesh(new THREE.BoxGeometry(DOOR_W, 0.09, WALL_T + 0.08), fm, 0, DOOR_H, 0, g);
      if (o.f) g.userData.pick = { f: o.f };
      for (const [room, z] of [[o.high, -1], [o.low, 1]]) if (room && room !== (z < 0 ? o.low : o.high)) { const s = sign(room.name + (room.enterable ? "  ⤵" : ""), { size: 0.19 }), p = h ? [o.x, o.y + z * 0.13] : [o.x + z * 0.13, o.y]; s.position.set(p[0], DOOR_H + 0.2, p[1]); s.rotation.y = h ? (z > 0 ? 0 : Math.PI) : z * Math.PI / 2; s.userData.pick = { f: room }; root.add(s); }
    }
    // doors on the outer walls: the ways out
    const face = { north: [0, 0], south: [L.h, Math.PI], west: [0, Math.PI / 2], east: [L.w, -Math.PI / 2] };
    const onWall = (side, c, off = 0.03) => { const g = new THREE.Group(), [at, a] = face[side], h = side === "north" || side === "south", k = side === "north" || side === "west" ? off : -off; g.position.set(h ? c : at + k, 0, h ? at + k : c); g.rotation.y = a; root.add(g); return g; }; // +z of the group points into the room
    for (const p of plan.panels) { const g = onWall(p.side, p.c), b = builder(g, rng(1)); g.userData.pick = p.exit ? { e: p.exit } : { f: p.f };
      if (T.dug) { b.box(DOOR_W + 0.3, DOOR_H + 0.2, 0.1, 0, 0, 0, "#0c0a09"); }
      else { b.box(DOOR_W + 0.2, DOOR_H + 0.1, 0.06, 0, 0, 0, T.space ? IRON : DARK); if (T.space) { for (const i of [-1, 1]) b.box(DOOR_W / 2 - 0.02, DOOR_H, 0.1, i * DOOR_W / 4, 0, 0, col("#8894a0", { metalness: 0.4, roughness: 0.45 })); b.box(0.14, 0.05, 0.02, 0, DOOR_H + 0.12, 0.05, glow("#58e08a", 1)); }
        else { for (let i = 0; i < 5; i++) b.box(DOOR_W / 5 - 0.015, DOOR_H, 0.09, (i - 2) * DOOR_W / 5, 0, 0, i % 2 ? "#7d5430" : "#74491f"); for (const y of [0.35, 1.65]) b.box(DOOR_W * 0.85, 0.07, 0.02, -0.05, y, 0.055, IRON); b.ball(0.04, DOOR_W * 0.38, 1, 0.08, BRASS); } }
      const s = sign((p.exit || p.f).name, { size: 0.19, bg: "rgba(90,20,14,0.9)" }); s.position.set(0, DOOR_H + 0.27, 0.05); g.add(s); }
    // windows: where the AI put them, and along a building's outside
    const day = clamp(Math.sin(((opts.time ?? 720) / 60 - 6) / 12 * Math.PI) * 1.6, 0, 1), sky = new THREE.Color("#0d1730").lerp(new THREE.Color(T.space ? "#0a0f1e" : "#cfe6ff"), T.space ? 0 : day);
    const window3 = (g, w = 1) => { const b = builder(g, rng(1)); b.box(w + 0.16, 1.16, 0.05, 0, 0.92, 0, T.space ? IRON : DARK); const p = mesh(new THREE.PlaneGeometry(w, 1), new THREE.MeshBasicMaterial({ color: sky }), 0, 1.5, 0.03, g); p.material.toneMapped = false; b.box(0.05, 1, 0.03, 0, 1, 0.035, T.space ? IRON : DARK); b.box(w, 0.05, 0.03, 0, 1.48, 0.035, T.space ? IRON : DARK); };
    const lights = [];
    const hung = L.features.filter(f => shown(f) && !["room", "door", "stairs", "corridor", "secret"].includes(f.kind) && WALL_HUNG.test(f.name.toLowerCase()));
    const places = [...plan.panels.map(p => ({ side: p.side, c: p.c }))];
    for (const f of hung) { const x = f.x + f.w / 2, y = f.y + f.h / 2, w = plan.nearestWall(x, y); if (!w) continue; let g;
      if (w.s.side) { g = onWall(w.s.side, w.c); places.push({ side: w.s.side, c: w.c }); }
      else { g = new THREE.Group(); const h = w.s.axis === "h", side = (h ? y : x) >= w.s.at ? 1 : -1; g.position.set(h ? w.c : w.s.at + side * 0.11, 0, h ? w.s.at + side * 0.11 : w.c); g.rotation.y = h ? (side > 0 ? 0 : Math.PI) : side * Math.PI / 2; root.add(g); }
      const n = f.name.toLowerCase(), b = builder(g, rng(hash(f.name))), wide = clamp(Math.max(f.w, f.h), 0.5, 2.2); g.userData.pick = { f };
      if (/window|porthole/.test(n)) window3(g, Math.min(wide, 1.6)); else if (/torch|sconce/.test(n)) { b.cyl(0.03, 0.05, 0.4, 0, 1.45, 0.1, DARK, 8); flame(b, 0, 1.85, 0.1, 0.9); lights.push({ o: g, y: 1.95, p: 1 }); }
      else if (/tapestry|banner|curtain/.test(n)) { b.box(wide, 1.5, 0.03, 0, 0.75, 0.02, CLOTH[hash(n) % 6]); b.box(wide * 0.5, 0.5, 0.035, 0, 1.3, 0.022, BRASS); b.box(wide + 0.15, 0.05, 0.06, 0, 2.23, 0.03, DARK); }
      else { b.box(Math.min(wide, 1.3) + 0.12, 0.92, 0.04, 0, 1.1, 0, BRASS); b.box(Math.min(wide, 1.3), 0.8, 0.045, 0, 1.16, 0, /mirror/.test(n) ? col("#b9ccd6", { metalness: 0.9, roughness: 0.12 }) : /notice|poster|map/.test(n) ? "#dcc998" : CLOTH[hash(n) % 6]); } }
    // the big things standing about
    const tops = [];
    for (const f of L.features) {
      if (!shown(f) || ["room", "door"].includes(f.kind) || hung.includes(f)) continue;
      const cx = f.x + f.w / 2, cy = f.y + f.h / 2, n = f.name.toLowerCase();
      if (["corridor", "road", "field", "water"].includes(f.kind)) { const o = f.kind === "water" ? mesh(new THREE.PlaneGeometry(f.w, f.h), col("#2f6480", { roughness: 0.08, metalness: 0.3 }), cx, 0.025, cy) : flat(f.w, f.h, f.kind === "field" ? "grass" : T.floor, cx, 0.006, cy, false, "#c8bca8"); o.rotation.x = -Math.PI / 2; o.userData[f.kind === "water" ? "pick" : "floor"] = f.kind === "water" ? { f } : true; continue; }
      const g = new THREE.Group(); g.position.set(cx, 0, cy); g.userData.pick = { f }; root.add(g);
      // its back to the nearest wall
      const d = { north: f.y, south: L.h - f.y - f.h, west: f.x, east: L.w - f.x - f.w }; for (const s of plan.solids) if (s.axis === "h" ? cx > s.from && cx < s.to : cy > s.from && cy < s.to) { if (s.axis === "h") { if (s.at <= f.y + 0.3) d.north = Math.min(d.north, f.y - s.at); if (s.at >= f.y + f.h - 0.3) d.south = Math.min(d.south, s.at - f.y - f.h); } else { if (s.at <= f.x + 0.3) d.west = Math.min(d.west, f.x - s.at); if (s.at >= f.x + f.w - 0.3) d.east = Math.min(d.east, s.at - f.x - f.w); } }
      const long = f.w >= f.h ? ["north", "south"] : ["west", "east"], near = Object.entries(d).filter(([, v]) => v < 0.9).sort((a, b) => (a[1] - (long.includes(a[0]) ? 0.5 : 0)) - (b[1] - (long.includes(b[0]) ? 0.5 : 0)))[0];
      const back = near ? near[0] : long[0], turned = back === "west" || back === "east", W = turned ? f.h : f.w, D = turned ? f.w : f.h; g.rotation.y = { north: 0, south: Math.PI, west: Math.PI / 2, east: -Math.PI / 2 }[back];
      const b = builder(g, rng(hash(f.name + f.id))); b.name = n; let res;
      if (f.kind === "stairs" || /stair|ladder|steps/.test(n)) { const down = /down|cellar|basement|below|trap|descend|under/.test(n + " " + f.note.toLowerCase()), w = clamp(W, 0.8, 2.2), l = clamp(D, 1, 3.5);
        if (down) { b.box(w + 0.16, 0.05, l + 0.16, 0, 0, 0, DARK); b.box(w, 0.055, l, 0, 0, 0, "#070504"); for (let i = 0; i < 4; i++) b.box(w, 0.012, 0.05, 0, 0.05, -l / 2 + (i + 0.6) * l / 5, ["#7a5a38", "#5c4329", "#3d2c1b", "#22180f"][i]); res = { top: 0, flat: true }; }
        else if (/ladder/.test(n)) { for (const i of [-1, 1]) b.box(0.06, H, 0.06, i * 0.22, 0, 0, WOOD); for (let y = 0.3; y < H; y += 0.32) b.box(0.44, 0.04, 0.05, 0, y, 0, WOOD); res = { top: 0 }; }
        else { const k = Math.round(H / 0.2); for (let i = 0; i < k; i++) b.box(w, 0.2, l / k + 0.02, 0, i * 0.2, l / 2 - (i + 0.5) * l / k, T.space ? IRON : i % 2 ? "#80572f" : "#775029"); res = { top: 0 }; } }
      else if (f.kind === "secret") { b.box(Math.min(W, 1.2), 0.04, Math.min(D, 1.2), 0, 0, 0, "#5a3c20"); b.put(new THREE.TorusGeometry(0.08, 0.015, 6, 14), IRON, 0.3, 0.06, 0).rotation.x = Math.PI / 2; res = { top: 0, flat: true }; }
      else if (f.kind === "wall") { b.put(boxGeo(W, H, Math.max(0.12, D), ws), wm, 0, H / 2, 0); res = { top: 0 }; }
      else { const m = MODELS.find(([re]) => re.test(n)); const byKind = { container: /crate/, tree: /tree/, rock: /rock/, stall: /counter/, landmark: /statue/, building: /cupboard/, furniture: /table/ }[f.kind]; res = (m || MODELS.find(([re]) => String(re).includes(byKind ? byKind.source : "table")))[1](b, W, D, H); }
      const solid = new THREE.Box3(), part = new THREE.Box3(); g.updateWorldMatrix(true, true); g.traverse(c => { if (c.isMesh) solid.union(part.setFromObject(c)); }); // what is really there, which can be less than its box on the map
      if (!res.flat) { const s = blob(W * 1.25 + 0.2, D * 1.25 + 0.2); g.add(s); if (!res.open && !plan.openings.some(o => o.x > f.x - 0.8 && o.x < f.x + f.w + 0.8 && o.y > f.y - 0.8 && o.y < f.y + f.h + 0.8)) blocks.push([Math.max(f.x, solid.min.x) + 0.04, Math.max(f.y, solid.min.z) + 0.04, Math.min(f.x + f.w, solid.max.x) - 0.04, Math.min(f.y + f.h, solid.max.z) - 0.04]); }
      if (res.top) tops.push({ f, top: res.top }); if (res.light) lights.push({ o: g, y: res.light, z: res.z || 0, p: res.power || 1, cold: res.cold });
      const u = tag(f.name, { size: 0.13 }); u.position.set(0, Math.min(H - 0.25, (new THREE.Box3().setFromObject(g).max.y || 1) + 0.22), 0); u.visible = false; g.add(u); g.userData.tag = u;
    }
    // windows along a building's outside walls, where nothing else is
    if (L.kind === "building" && !T.under) for (const s of plan.outer) for (let c = 2; c < s.to - 1.4; c += 3.6) { const h = s.axis === "h", x = h ? c : s.at, y = h ? s.at : c;
      if (places.some(p => p.side === s.side && Math.abs(p.c - c) < 1.5) || plan.solids.some(w => w.axis !== s.axis && Math.abs(w.at - c) < 0.75) || L.features.some(f => shown(f) && /shel|book|fire|hearth|wardrobe|cupboard|cabinet|oven|forge|locker|stair/i.test(f.name + f.kind) && x > f.x - 0.7 && x < f.x + f.w + 0.7 && y > f.y - 0.7 && y < f.y + f.h + 0.7)) continue; window3(onWall(s.side, c), 1); }
    // people, and loose things (on the table if that's where they are)
    for (const p of L.people) if (p.seen) { [p.x, p.y] = stand(p.x, p.y, [p.x, p.y], p); const g = new THREE.Group(), text = p.name + " " + p.note, kid = /child|boy|girl|kid|urchin/i.test(text), b = builder(g, rng(1)); g.position.set(p.x, 0, p.y); person(b, { seed: hash(p.name), text, k: (kid ? 0.68 : 0.97) + (hash(p.name) % 9) / 100 }); g.rotation.y = Math.atan2(L.you[0] - p.x, L.you[1] - p.y); g.add(blob(0.9, 0.9)); const s = tag(p.name, { size: 0.15 }); s.position.y = kid ? 1.45 : 2.02; g.add(s); g.userData.pick = { p }; g.userData.person = true; root.add(g); blocks.push([p.x - 0.25, p.y - 0.25, p.x + 0.25, p.y + 0.25]); }
    for (const p of L.items) if (p.seen) { const t = tops.filter(({ f }) => p.x > f.x - 0.15 && p.x < f.x + f.w + 0.15 && p.y > f.y - 0.15 && p.y < f.y + f.h + 0.15).pop(), size = clamp(0.24 + Math.cbrt(p.weight_kg || 0.2) * 0.12, 0.26, 0.6), y = t?.top || 0.02;
      const x = t ? clamp(p.x, t.f.x + 0.12, t.f.x + t.f.w - 0.12) : p.x, z = t ? clamp(p.y, t.f.y + 0.12, t.f.y + t.f.h - 0.12) : p.y, g = new THREE.Group(); g.position.set(x, y, z);
      const s = emojiSprite(p.emoji, opts.icon?.(p.name), size); s.position.y = size / 2; s.userData.redraw = poke; g.add(s); const ring = mesh(new THREE.RingGeometry(size * 0.5, size * 0.62, 24), new THREE.MeshBasicMaterial({ color: p.stealable ? "#ff3b30" : "#ffd34d", transparent: true, opacity: 0.8, side: THREE.DoubleSide }), 0, 0.015, 0, g); ring.rotation.x = -Math.PI / 2; g.userData.pick = { p }; root.add(g); }
    // light: daylight through the windows, fires and lamps (the strongest few), and a little around you
    const out = L.kind === "building" || /window/i.test(L.features.map(f => f.name).join()), base = T.space ? 1.3 : T.dug ? 0.35 : T.under ? 0.5 : out ? 0.6 + day * 1.1 : 0.85;
    hemi.intensity = base; hemi.color.set(T.space ? "#dcecff" : day > 0.3 && out ? "#fff4e2" : "#ffd9a8"); hemi.groundColor.set(T.dug ? "#2a2622" : "#6a5644"); torch.intensity = T.dug ? 9 : 4.5; torch.distance = T.dug ? 16 : 12;
    lights.sort((a, b) => b.p - a.p); if (!lights.length && !T.space && !T.dug) for (const r of (plan.rooms.length ? plan.rooms : [{ x: 0, y: 0, w: L.w, h: L.h }]).slice(0, 5)) { const g = new THREE.Group(); g.position.set(r.x + r.w / 2, 0, r.y + r.h / 2); root.add(g); const b = builder(g, rng(1)); b.cyl(0.01, 0.01, 0.5, 0, H - 0.5, 0, IRON, 6); b.cyl(0.1, 0.13, 0.2, 0, H - 0.7, 0, glow("#ffc870", 1.6), 10); lights.push({ o: g, y: H - 0.75, p: 1 }); }
    for (const l of lights.slice(0, 7)) { const p = new THREE.PointLight(l.cold ? "#8fdcff" : "#ffb35c", 8 * l.p, 11, 1.5); p.position.set(0, l.y, l.z || 0); l.o.add(p); }
    const fog = T.dug ? "#0b0908" : "#1a130c"; scene.background = new THREE.Color(fog); scene.fog = new THREE.Fog(fog, T.dug ? 6 : 24, T.dug ? 26 : 90);
    torchLimits();
  }
  const torchLimits = () => { cam.far = Math.max(60, L.w + L.h); cam.updateProjectionMatrix(); };

  // ---- walking: slide along walls and furniture; if you start inside something you can always get out of it
  const inBox = ([a, b, c, d], x, y, r) => x > a - r && x < c + r && y > b - r && y < d + r;
  function free(x, y) {
    if (x < RADIUS || y < RADIUS || x > L.w - RADIUS || y > L.h - RADIUS) return false;
    return !solids.some(b => inBox(b, x, y, RADIUS) && !inBox(b, pos.x, pos.y, RADIUS - 0.02)) && !blocks.some(b => inBox(b, x, y, RADIUS - 0.06) && !inBox(b, pos.x, pos.y, RADIUS - 0.08));
  }
  // the map says where you are; in the room that means beside the table, not in it, and not nose to nose with someone
  function stand(x, y, from, who) {
    const ok = (a, b) => a > RADIUS && b > RADIUS && a < L.w - RADIUS && b < L.h - RADIUS && !solids.some(s => inBox(s, a, b, RADIUS)) && !blocks.some(s => inBox(s, a, b, RADIUS - 0.04)) && !L.people.some(p => p !== who && p.seen && Math.hypot(p.x - a, p.y - b) < (who ? 0.5 : 1.15));
    x = clamp(x, RADIUS + 0.01, L.w - RADIUS - 0.01); y = clamp(y, RADIUS + 0.01, L.h - RADIUS - 0.01); if (ok(x, y)) return [x, y];
    const wall = (a, b) => solids.some(s => { for (let t = 0.1; t < 1; t += 0.1) if (inBox(s, x + (a - x) * t, y + (b - y) * t, 0)) return true; return false; }); // stay on this side of the wall
    let best = null; for (let r = 0.2; r < 3.2; r += 0.2) for (let i = 0; i < 20; i++) { const a = x + Math.cos(i * 0.314) * r, b = y + Math.sin(i * 0.314) * r; if (!ok(a, b) || wall(a, b)) continue; const s = r + Math.hypot(a - from[0], b - from[1]) * 0.25; if (!best || s < best.s) best = { a, b, s }; }
    return best ? [best.a, best.b] : [x, y];
  }
  function step(dx, dy) { const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 0.08)); let moved = false; for (let i = 0; i < n; i++) { if (free(pos.x + dx / n, pos.y)) { pos.x += dx / n; moved = true; } if (free(pos.x, pos.y + dy / n)) { pos.y += dy / n; moved = true; } } return moved; }
  let told = [0, 0, 0];
  function tell(force) { if (force || Math.hypot(pos.x - told[0], pos.y - told[1]) > 0.35 || locked() && Math.abs(yaw - told[2]) > 0.12) { told = [pos.x, pos.y, yaw]; onWalk(pos.x, pos.y, yaw); } }
  function tick(now) {
    raf = 0; if (!active) return; const dt = Math.min(0.05, (now - last) / 1000); last = now; let busy = false;
    const still = !canWalk(); if (still && glide && !glide.fast) glide = null; // the story is busy: you stand still, and so does the view
    if (keys.size && !still) { const f = (keys.has("w") ? 1 : 0) - (keys.has("s") ? 1 : 0), s = (keys.has("d") ? 1 : 0) - (keys.has("a") ? 1 : 0), t = (keys.has("left") ? 1 : 0) - (keys.has("right") ? 1 : 0), v = (keys.has("shift") ? 4.2 : 2.2) * dt / (Math.hypot(f, s) || 1);
      if (t) { yaw += t * 2.1 * dt; dirty = true; } if (f || s) { glide = null; if (step((-Math.sin(yaw) * f + Math.cos(yaw) * s) * v, (-Math.cos(yaw) * f - Math.sin(yaw) * s) * v)) { dirty = true; tell(); } } busy = true; }
    if (glide) { const dx = glide.x - pos.x, dy = glide.y - pos.y, d = Math.hypot(dx, dy), v = Math.min(d, (glide.fast ? Math.max(3, d * 3) : 2.6) * dt);
      if (glide.yaw != null) { let a = ((glide.yaw - yaw + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; yaw += a * Math.min(1, dt * 6); if (Math.abs(a) < 0.01) glide.yaw = null; }
      if (d > 0.03) { if (glide.fast) { pos.x += dx / d * v; pos.y += dy / d * v; } else { const x = pos.x, y = pos.y; step(dx / d * v, dy / d * v); glide.stuck = Math.hypot(pos.x - x, pos.y - y) < v * 0.3 ? (glide.stuck || 0) + 1 : 0; tell(); if (glide.stuck > 6) glide.x = pos.x, glide.y = pos.y; } }
      else if (glide.yaw == null) { const quiet = glide.fast; glide = null; if (!quiet) tell(true); else told = [pos.x, pos.y, yaw]; } dirty = true; busy = !!glide; }
    if (dirty) { draw(); if (locked()) { const h = hitCentre(), key = !h ? "" : h.obj ? h.obj.uuid : "floor"; if (key !== aimed) { aimed = key; hover(h); } } }
    if (busy) raf = requestAnimationFrame(tick);
  }
  function draw() {
    dirty = false; cam.position.set(pos.x, EYE, pos.y); cam.rotation.set(pitch, yaw, 0); torch.position.set(pos.x, 1.9, pos.y);
    for (const o of root.children) if (o.userData.person) o.rotation.y = Math.atan2(pos.x - o.position.x, pos.y - o.position.z); // people turn to you
    renderer.render(scene, cam);
  }

  // ---- looking, pointing, clicking
  const ray = new THREE.Raycaster(), m = new THREE.Vector2();
  function hitAt(ev) {
    const r = cv.getBoundingClientRect(); m.set((ev.clientX - r.left) / r.width * 2 - 1, 1 - (ev.clientY - r.top) / r.height * 2); ray.setFromCamera(m, cam);
    for (const h of ray.intersectObjects(root.children, true)) { let o = h.object; if (o.userData.ghost || !o.visible) continue; while (o && o !== root && !o.userData.pick && !o.userData.floor) o = o.parent;
      const x = clamp(h.point.x, 0, L.w), y = clamp(h.point.z, 0, L.h);
      if (o && o !== root && o.userData.pick) return { ...o.userData.pick, x, y, obj: o }; if (o && o !== root) return { x, y, floor: true }; return null; } return null;
  }
  // the mouse can be locked into the view: moving it looks around, what is under the cross in the middle is what you click
  const locked = () => document.pointerLockElement === cv;
  let aimed = null;
  const hitCentre = () => { const r = cv.getBoundingClientRect(); return hitAt({ clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }); };
  const lockMouse = async () => { try { await cv.requestPointerLock(); } catch { return false; } return true; };
  const freeMouse = () => { if (locked()) document.exitPointerLock(); };
  const use = h => { if (!h || !canWalk()) return; if (h.floor) { if (canWalk()) { glide = { x: h.x, y: h.y }; poke(); } } else onPick(h); };
  document.addEventListener("pointerlockchange", () => { const on = locked(); if (on === wasLocked) return; wasLocked = on; aimed = null; drag = null; keys.clear(); if (!on) hover(null); if (active) tell(true); onLock(on); poke(); });
  let wasLocked = false;
  function hover(h) {
    const o = h?.obj || null; cv.style.cursor = h ? "pointer" : "grab"; onHover(h, h ? Math.hypot(h.x - pos.x, h.y - pos.y) : 0); if (o === hoverObj) return;
    if (hoverObj?.userData.tag) hoverObj.userData.tag.visible = false; outline.visible = false; hoverObj = o; if (o) { if (!o.isSprite) { outline.box.makeEmpty(); const solo = !!o.userData.pick.p && !o.userData.person, q = new THREE.Box3(); o.updateWorldMatrix(true, true); o.traverse(c => { if ((c.isMesh || solo && c.isSprite) && !c.userData.ghost) outline.box.union(q.setFromObject(c)); }); outline.visible = !outline.box.isEmpty(); } if (o.userData.tag) o.userData.tag.visible = true; } poke();
  }
  let drag = null;
  cv.addEventListener("pointerdown", ev => { if (ev.button) return; ev.preventDefault(); cv.focus({ preventScroll: true }); if (locked()) return use(hitCentre()); drag = { x: ev.clientX, y: ev.clientY, yaw, pitch, moved: false }; try { cv.setPointerCapture(ev.pointerId); } catch {} });
  cv.addEventListener("pointermove", ev => {
    if (locked()) { const dx = clamp(ev.movementX, -200, 200), dy = clamp(ev.movementY, -200, 200); if (!dx && !dy || opts.paused?.() || !canWalk()) return; if (glide) glide.yaw = null; yaw -= dx * 0.0024; pitch = clamp(pitch - dy * 0.0022, -1.35, 1.35); poke(); tell(); return; }
    if (drag && !(ev.buttons & 1)) { drag = null; cv.style.cursor = "grab"; } if (!canWalk()) return;
    if (!drag) return hover(hitAt(ev)); const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y; if (!drag.moved && Math.hypot(dx, dy) < 5) return;
    if (!drag.moved) { drag.moved = true; hover(null); cv.style.cursor = "grabbing"; } if (glide) glide.yaw = null; yaw = drag.yaw + dx * 0.0045; pitch = clamp(drag.pitch + dy * 0.004, -1.2, 1.1); poke();
  });
  cv.addEventListener("pointerup", async ev => { const d = drag; drag = null; if (!d) return; if (d.moved) { cv.style.cursor = "grab"; tell(true); return; }
    const h = hitAt(ev); if (ev.pointerType !== "touch" && await lockMouse()) return; use(h); }); // a click locks the mouse in; where that isn't possible it uses what you clicked
  cv.addEventListener("pointerleave", () => { if (!drag && !locked()) hover(null); }); cv.addEventListener("pointercancel", () => drag = null);
  cv.addEventListener("click", ev => ev.stopPropagation()); // the picture under it isn't clicked too
  const KEY = { w: "w", a: "a", s: "s", d: "d", arrowup: "w", arrowdown: "s", arrowleft: "left", arrowright: "right", shift: "shift" };
  addEventListener("keydown", ev => { if (!active || ev.ctrlKey || ev.metaKey || ev.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) || opts.paused?.()) return; const k = KEY[ev.key.toLowerCase()]; if (k) { ev.preventDefault(); if (canWalk()) { keys.add(k); poke(); } } });
  addEventListener("keyup", ev => { const k = KEY[ev.key.toLowerCase()]; if (k && keys.delete(k) && active && !keys.size) tell(true); }); addEventListener("blur", () => keys.clear());
  const fit = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h < 1.1 ? 80 : 66; cam.updateProjectionMatrix(); if (active && root) draw(); }; new ResizeObserver(() => active && fit()).observe(host);
  cv.addEventListener("webglcontextlost", ev => { ev.preventDefault(); active = false; opts.lost?.(); });

  const aim = (x, y) => Math.atan2(-(x - pos.x), -(y - pos.y));
  const middleOf = l => { const r = l.features.filter(f => f.kind === "room" && l.you[0] >= f.x && l.you[0] <= f.x + f.w && l.you[1] >= f.y && l.you[1] <= f.y + f.h).sort((a, b) => a.w * a.h - b.w * b.h)[0]; return r ? [r.x + r.w / 2, r.y + r.h / 2] : [l.w / 2, l.h / 2]; };
  return {
    canvas: cv, get locked() { return locked(); }, freeMouse, get yaw() { return yaw; }, get at() { return [pos.x, pos.y]; }, get plan() { return plan; }, get scene() { return scene; }, renderer,
    // show this layer, or catch up with what changed in it (cheap when nothing did)
    show(layer, o) {
      opts = o; const fresh = !L || L.id !== layer.id || !active; L = layer; active = true; const s = signature(L);
      if (fresh) { sig = s; pos.set(...L.you); glide = null; keys.clear(); fit(); build(); pos.set(...stand(L.you[0], L.you[1], middleOf(L))); if (Math.hypot(pos.x - L.you[0], pos.y - L.you[1]) > 0.05) onWalk(pos.x, pos.y, L.facing ?? 0, true); told = [...L.you, yaw]; const c = middleOf(L); yaw = L.facing ?? (Math.hypot(c[0] - pos.x, c[1] - pos.y) > 0.4 ? aim(...c) : 0); pitch = -0.08; draw(); return; }
      if (s !== sig) { sig = s; build(); poke(); }
      if (!keys.size && !drag && Math.hypot(L.you[0] - told[0], L.you[1] - told[1]) > 0.05) { const t = o.lookAt, [x, y] = stand(L.you[0], L.you[1], [pos.x, pos.y]); told = [x, y, yaw]; if (Math.hypot(x - L.you[0], y - L.you[1]) > 0.05) onWalk(x, y, yaw, true); glide = { x, y, fast: true, yaw: t && Math.hypot(t[0] - x, t[1] - y) > 0.2 ? Math.atan2(-(t[0] - x), -(t[1] - y)) : null }; poke(); }
    },
    hide() { active = false; freeMouse(); keys.clear(); glide = null; drag = null; if (raf) cancelAnimationFrame(raf); raf = 0; hover(null); },
    // everywhere you can get to on foot from here, as a test: is this spot reachable?
    walkable() { const c = 0.2, seen = new Set(), q = [[Math.round(pos.x / c), Math.round(pos.y / c)]]; while (q.length) { const [i, k] = q.pop(), key = i + "," + k; if (seen.has(key) || seen.size && !free(i * c, k * c)) continue; seen.add(key); q.push([i + 1, k], [i - 1, k], [i, k + 1], [i, k - 1]); } return (x, y, r = 0.5) => { for (const s of seen) { const [i, k] = s.split(","); if (Math.hypot(i * c - x, k * c - y) < r) return true; } return false; }; },
    walkTo(x, y) { glide = { x, y }; poke(); }, step: n => { for (let i = 0; i < n; i++) { last = 0; tick(50); if (raf) cancelAnimationFrame(raf); raf = 0; } }, hold: k => { keys.clear(); if (k) keys.add(k); }, turn(y, p = pitch) { yaw = y; pitch = p; poke(); }, draw, hitAt,
  };
}
