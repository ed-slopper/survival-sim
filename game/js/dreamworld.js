// AI RPG: the rough map of the whole world, drawn at the start of a game: seas, mountain ranges, rivers, lakes, forests, deserts,
// the regions and who lives there, towns and a few old places. The game makes the geography from the seed (so rivers run from
// the mountains to the sea); the story AI names it. The small details of a place are still only made when you go there.
// One cell of this map is 15 km across, and 100 × 100 of the small areas you walk through.
import { paperFor, drawCompass, labelFits, INK, tagText } from "./dreammap.js";

export const CELL_KM = 15, CELL_TILES = 100;
const rngOf = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const hash = (s, x, y) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1103515245); h = Math.imul(h ^ (h >>> 13), 1274126177); h = Math.imul(h ^ (h >>> 15), 2246822519); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const fade = t => t * t * (3 - 2 * t);
function noise(s, x, y) { const i = Math.floor(x), j = Math.floor(y), u = fade(x - i), v = fade(y - j); return (hash(s, i, j) * (1 - u) + hash(s, i + 1, j) * u) * (1 - v) + (hash(s, i, j + 1) * (1 - u) + hash(s, i + 1, j + 1) * u) * v; }
const fbm = (s, x, y, n = 5) => { let a = 0.5, t = 0, m = 0; for (let i = 0; i < n; i++) { t += a * noise(s + i * 101, x, y); m += a; a /= 2; x *= 2.03; y *= 2.03; } return t / m; };
const ranked = v => { const o = [...v.keys()].sort((a, b) => v[a] - v[b]), r = new Float32Array(v.length); o.forEach((i, n) => { r[i] = n / v.length; }); return r; };
function heap() {
  const a = [];
  return { get size() { return a.length; },
    push(p, v) { let i = a.push([p, v]) - 1; while (i) { const q = (i - 1) >> 1; if (a[q][0] <= a[i][0]) break; [a[q], a[i]] = [a[i], a[q]]; i = q; } },
    pop() { const top = a[0], e = a.pop(); if (a.length) { a[0] = e; for (let i = 0; ;) { let c = 2 * i + 1; if (c >= a.length) break; if (c + 1 < a.length && a[c + 1][0] < a[c][0]) c++; if (a[i][0] <= a[c][0]) break; [a[c], a[i]] = [a[i], a[c]]; i = c; } } return top; } };
}

export const BIOME = { "~": "sea", L: "lake", M: "mountains", H: "hills", P: "plains", F: "forest", J: "jungle", D: "desert", S: "snowfields", W: "swamp" };
const worldKind = text => /\b(islands?|archipelago|atoll)\b/i.test(text) ? "isles" : /\bjungle\b/i.test(text) ? "jungle" : /\bdeserts?\b/i.test(text) ? "desert" : /\b(arctic|tundra|winter|frozen|ice age)\b/i.test(text) ? "snow" : "wide";
const MARKS = ["ruins", "tower", "temple", "mine", "graveyard", "battlefield"];

export function makeAtlas(seed, text = "", startLand = "") {
  const W = 150, H = 84, N = W * H, rnd = rngOf(seed), kind = worldKind(text), isles = kind === "isles", s = Math.floor(rnd() * 1e6);
  const at = (x, y) => y * W + x, X = i => i % W, Y = i => (i / W) | 0, cells = [...Array(N).keys()], apart = (i, j) => Math.hypot(X(i) - X(j), Y(i) - Y(j));
  const around = i => { const x = X(i), y = Y(i), r = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && x + dx >= 0 && x + dx < W && y + dy >= 0 && y + dy < H) r.push(at(x + dx, y + dy)); return r; };
  const beside = i => around(i).filter(j => X(j) === X(i) || Y(j) === Y(i));
  // land and sea: on two sides the land goes on past the map
  const sides = ["w", "e", "n", "s"].sort(() => rnd() - 0.5), open = isles ? [] : sides.slice(0, 2), size = isles ? 13 : 30, e = new Float32Array(N);
  for (const i of cells) { const x = X(i), y = Y(i), edge = Math.min(open.includes("w") ? 99 : x, open.includes("e") ? 99 : W - 1 - x, open.includes("n") ? 99 : y, open.includes("s") ? 99 : H - 1 - y); e[i] = fbm(s, x / size, y / size, 6) - 0.45 * Math.max(0, 1 - edge / (isles ? 12 : 17)) ** 2; }
  const sea0 = [...e].sort((a, b) => a - b)[Math.floor(N * (isles ? 0.8 : 0.36))], land = i => e[i] > sea0;
  // mountain ranges: long wandering ridges
  const m = new Float32Array(N), ranges = [];
  for (let go = 0; go < 120 && ranges.length < (isles ? 3 : 5); go++) {
    let x = rnd() * W, y = rnd() * H, a = rnd() * 7; const pts = [], len = isles ? 5 + rnd() * 6 : 20 + rnd() * 28;
    for (let k = 0; k < len; k++) { if (x < 0 || y < 0 || x >= W || y >= H || !land(at(Math.floor(x), Math.floor(y)))) break; pts.push([Math.round(x * 10) / 10, Math.round(y * 10) / 10]); a += (rnd() - 0.5) * 0.7; x += Math.cos(a); y += Math.sin(a) * 0.9; }
    if (pts.length < (isles ? 3 : 14) || ranges.some(r => r.pts.some(p => pts.some(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < 7)))) continue;
    ranges.push({ pts });
    for (const [px, py] of pts) for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) { const cx = Math.floor(px) + dx, cy = Math.floor(py) + dy; if (cx < 0 || cy < 0 || cx >= W || cy >= H) continue; const i = at(cx, cy), d = Math.hypot(cx - px, cy - py) + (noise(s + 7, cx / 3, cy / 3) - 0.5) * 2; m[i] = Math.max(m[i], 1 - d / (isles ? 3 : 5)); }
  }
  // the way water runs: every cell of land knows which neighbour leads down to the sea
  const h = new Float32Array(N); for (const i of cells) h[i] = land(i) ? 0.02 + (e[i] - sea0) * 1.6 + m[i] * 0.6 + noise(s + 31, X(i) / 5, Y(i) / 5) * 0.12 : 0;
  const down = new Int32Array(N).fill(-1), fill = new Float32Array(N), done = new Uint8Array(N), q = heap();
  for (const i of cells) if (!land(i) || !X(i) || !Y(i) || X(i) === W - 1 || Y(i) === H - 1) { done[i] = 1; fill[i] = h[i]; q.push(h[i], i); }
  while (q.size) { const [p, i] = q.pop(); for (const j of around(i)) if (!done[j]) { done[j] = 1; down[j] = i; fill[j] = Math.max(p + 0.0001, h[j]); q.push(fill[j], j); } }
  const b = cells.map(i => land(i) ? "P" : "~");
  // lakes: hollows that fill up before the water can run on
  const hollow = i => land(i) && fill[i] - h[i] > 0.02 && m[i] < 0.5, seen = new Uint8Array(N), hollows = [];
  for (const i of cells) if (!seen[i] && hollow(i)) { const c = [], st = [i]; seen[i] = 1; while (st.length) { const j = st.pop(); c.push(j); for (const n of beside(j)) if (!seen[n] && hollow(n)) { seen[n] = 1; st.push(n); } } if (c.length >= 3 && c.length < 70) hollows.push(c); }
  const lakes = hollows.sort((p, r) => r.length - p.length).slice(0, isles ? 1 : 4); for (const c of lakes) for (const i of c) b[i] = "L";
  // rivers: from the mountains down to the sea
  const rivers = [], wet = new Uint8Array(N), springs = [], jig = (p, n) => Math.round((0.5 + (hash(s, p, n) - 0.5) * 0.7 + (n === 1 ? X(p) : Y(p))) * 10) / 10;
  for (const i of cells.filter(i => land(i) && m[i] > (isles ? 0.2 : 0.45)).sort(() => rnd() - 0.5)) {
    if (rivers.length >= (isles ? 3 : 9)) break; if (springs.some(j => apart(i, j) < (isles ? 5 : 13))) continue;
    const path = []; let j = i; while (j >= 0 && land(j)) { path.push(j); if (wet[j]) break; j = down[j]; } if (path.length < (isles ? 3 : 10)) continue; if (j >= 0 && !land(j)) path.push(j);
    springs.push(i); for (const p of path) wet[p] = 1; rivers.push({ pts: path.map(p => [jig(p, 1), jig(p, 2)]) });
  }
  if (!isles) for (const r of [...rivers].sort((p, c) => c.pts.length - p.pts.length)) { // at least two lakes: rivers widen into them
    if (lakes.length >= 2) break; const [lx, ly] = r.pts[Math.floor(r.pts.length * 0.6)], c = [];
    for (let dy = -2; dy <= 2; dy++) for (let dx = -3; dx <= 3; dx++) { const x = Math.floor(lx) + dx, y = Math.floor(ly) + dy; if (x > 1 && y > 1 && x < W - 2 && y < H - 2 && (dx / 3.2) ** 2 + (dy / 2) ** 2 + (hash(s, x, y) - 0.5) * 0.5 < 0.9 && b[at(x, y)] === "P") c.push(at(x, y)); }
    if (c.length > 4) { for (const i of c) b[i] = "L"; lakes.push(c); }
  }
  // what grows where: cold in the north, hot in the south, wet and dry patches
  const shift = { snow: -0.5, jungle: 0.42, desert: 0.42, isles: 0.45 }[kind] || 0, dry = { desert: -0.32, jungle: 0.22, isles: 0.2 }[kind] || 0;
  const moist = ranked(Float32Array.from(cells, i => fbm(s + 900, X(i) / 17, Y(i) / 17, 4))), bog = ranked(Float32Array.from(cells, i => fbm(s + 1700, X(i) / 9, Y(i) / 9, 3)));
  for (const i of cells) { if (b[i] !== "P") continue; const t = Y(i) / H + shift + (noise(s + 500, X(i) / 14, Y(i) / 14) - 0.5) * 0.3, w = moist[i] + dry;
    b[i] = m[i] > 0.55 ? "M" : m[i] > 0.22 ? "H" : t < 0.13 ? "S" : bog[i] > 0.93 && w > 0.35 ? "W" : t > 0.74 ? (w < 0.42 ? "D" : w > 0.66 ? "J" : "P") : w > 0.56 ? "F" : noise(s + 44, X(i) / 6, Y(i) / 6) > 0.8 ? "H" : "P"; }
  const solid = i => b[i] !== "~" && b[i] !== "L", all = cells.filter(solid);
  // regions grow out from their hearts and like to stop at mountains and rivers
  const hearts = []; for (let k = 0; k < (isles ? 8 : 13); k++) { let best = -1, far = -1; for (let c = 0; c < 40; c++) { const i = all[Math.floor(rnd() * all.length)], d = Math.min(99, ...hearts.map(j => apart(i, j))) * (0.7 + rnd() * 0.3); if (d > far) { far = d; best = i; } } hearts.push(best); }
  const own = new Int16Array(N).fill(-1), cost = new Float32Array(N).fill(1e9), g = heap(); hearts.forEach((i, k) => { cost[i] = 0; own[i] = k; g.push(0, i); });
  while (g.size) { const [p, i] = g.pop(); if (p > cost[i] + 1e-4) continue; for (const j of beside(i)) { const c = p + 1 + (b[j] === "M" ? 4 : b[j] === "~" ? 5 : b[j] === "L" ? 3 : 0) + (wet[j] ? 2.5 : 0) + hash(s, j, 5); if (c < cost[j] - 1e-4) { cost[j] = c; own[j] = own[i]; g.push(c, j); } } }
  const regions = hearts.map((_, k) => { const mine = all.filter(i => own[i] === k); if (mine.length < (isles ? 6 : 40)) return null; const n = {}; for (const i of mine) n[b[i]] = (n[b[i]] || 0) + 1;
    const mx = mine.reduce((a, i) => a + X(i), 0) / mine.length, my = mine.reduce((a, i) => a + Y(i), 0) / mine.length, off = i => Math.hypot(X(i) - mx, Y(i) - my), c = mine.reduce((a, i) => off(i) < off(a) ? i : a), most = Object.entries(n).sort((p, r) => r[1] - p[1]);
    return { cells: mine, x: X(c) + 0.5, y: Y(c) + 0.5, biome: most[0][0], biomes: most.filter(z => z[1] > mine.length * 0.15).map(z => z[0]).join("") }; }).filter(Boolean);
  const r = Array(N).fill("."); regions.forEach((R, k) => { for (const i of R.cells) r[i] = String.fromCharCode(65 + k); });
  for (const i of all) if (r[i] === ".") { let best = 0, d = 1e9; regions.forEach((R, k) => { const z = Math.hypot(X(i) - R.x, Y(i) - R.y); if (z < d) { d = z; best = k; } }); r[i] = String.fromCharCode(65 + best); }
  // towns: by rivers, lakes and the sea, on kinder ground
  const byWater = i => wet[i] || around(i).some(j => !solid(j) || wet[j]), towns = [], inside = (i, n) => X(i) >= n && Y(i) >= n && X(i) < W - n && Y(i) < H - n;
  regions.forEach((R, k) => { let n = 0; for (const [i] of R.cells.filter(i => b[i] !== "M" && inside(i, 2)).map(i => [i, (byWater(i) ? 2 : 0) + (b[i] === "P" ? 1 : "FH".includes(b[i]) ? 0.4 : 0) + rnd() * 1.6]).sort((p, c) => c[1] - p[1])) {
    if (n >= (isles ? 1 : 3)) break; if (towns.some(t => Math.hypot(t.x - X(i), t.y - Y(i)) < 7)) continue; towns.push({ x: X(i), y: Y(i), big: n === 0, r: k }); n++; } });
  const marks = []; for (let go = 0; go < 200 && marks.length < (isles ? 3 : 6); go++) { const i = all[Math.floor(rnd() * all.length)]; if (!inside(i, 3) || [...towns, ...marks].some(t => Math.hypot(t.x - X(i), t.y - Y(i)) < (isles ? 5 : 8))) continue; marks.push({ x: X(i), y: Y(i), kind: MARKS[marks.length % MARKS.length] }); }
  // the widest waters, for their names
  const far = new Int16Array(N).fill(-1); let ring = all; for (const i of ring) far[i] = 0; for (let d = 1; ring.length; d++) { const nx = []; for (const i of ring) for (const j of beside(i)) if (far[j] < 0) { far[j] = d; nx.push(j); } ring = nx; }
  const seas = []; for (const i of cells.filter(i => b[i] === "~" && far[i] > 4 && X(i) > 11 && X(i) < W - 12 && Y(i) > 4 && Y(i) < H - 5).sort((p, c) => far[c] - far[p])) { if (seas.length >= 3) break; if (seas.every(t => Math.hypot(t.x - X(i), t.y - Y(i)) > 38)) seas.push({ x: X(i) + 0.5, y: Y(i) + 0.5 }); }
  // where the game begins: ground that suits the world, not at the very edge
  const inner = i => X(i) > 7 && Y(i) > 6 && X(i) < W - 8 && Y(i) < H - 7, pickBest = list => list.map(i => [i, Math.hypot((X(i) - W / 2) / W, (Y(i) - H / 2) / H) + rnd() * 0.5]).sort((p, c) => p[1] - c[1])[0]?.[0];
  const like = { isles: "JFP", jungle: "J", desert: "D", snow: "S", wide: { forest: "F", hills: "H", swamp: "W", desert: "D", snow: "S" }[startLand] || "P" }[kind];
  let start; if (kind === "wide" && ["town", "road", ""].includes(startLand)) start = pickBest(towns.map(t => at(t.x, t.y)).filter(i => inner(i) && "PFH".includes(b[i])));
  start ??= pickBest(all.filter(i => inner(i) && like.includes(b[i]) && (!isles || around(i).some(j => b[j] === "~")))) ?? pickBest(all.filter(inner)) ?? all[0];
  const mean = (c, f) => c.reduce((a, i) => a + f(i), 0) / c.length + 0.5;
  return { v: 1, w: W, h: H, seed: s, kind, b: b.join(""), r: r.join(""), start: [X(start), Y(start)], name: "", named: false, ranges, rivers, seas, marks, towns,
    lakes: lakes.map(c => ({ x: mean(c, X), y: mean(c, Y) })), regions: regions.map(R => ({ x: R.x, y: R.y, biome: R.biome, biomes: R.biomes, n: R.cells.length })), wet: cells.filter(i => wet[i]) };
}

// ---------------------------------------------------------------- finding your way
const within = (v, n) => Math.max(0, Math.min(n - 1, v));
export const cellOf = (A, [x, y]) => [within(A.start[0] + Math.round(x / CELL_TILES), A.w), within(A.start[1] + Math.round(y / CELL_TILES), A.h)];
export const tileOf = (A, [cx, cy]) => [(cx - A.start[0]) * CELL_TILES, (cy - A.start[1]) * CELL_TILES];
export const biomeAt = (A, [cx, cy]) => A.b[cy * A.w + cx] || "~";
export const regionAt = (A, [cx, cy]) => A.regions[(A.r[cy * A.w + cx] || ".").charCodeAt(0) - 65] || null;
export const riverAt = (A, [cx, cy]) => A.wet.includes(cy * A.w + cx);
export const townAt = (A, [cx, cy]) => A.towns.find(t => t.x === cx && t.y === cy) || null;
export const markAt = (A, [cx, cy]) => A.marks.find(t => t.x === cx && t.y === cy) || null;
export const heading = ([x0, y0], [x1, y1]) => ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"][Math.round(((Math.atan2(x1 - x0, y0 - y1) * 180 / Math.PI) + 360) % 360 / 45) % 8];
// how far this small area is from the middle of its cell, where the town (if any) stands, in areas
export const offCentre = (A, tile) => { const m = tileOf(A, cellOf(A, tile)); return Math.max(Math.abs(tile[0] - m[0]), Math.abs(tile[1] - m[1])); };
// how long it takes to get from one cell to another: on foot about 30 km a day, slower over mountains and through bogs, quicker by ship
export function journey(A, from, to) {
  const d = Math.hypot(to[0] - from[0], to[1] - from[1]), n = Math.max(1, Math.ceil(d * 2)); let days = 0, sea = 0;
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, c = biomeAt(A, [Math.round(from[0] + (to[0] - from[0]) * t), Math.round(from[1] + (to[1] - from[1]) * t)]), km = d * CELL_KM / n; if (c === "~") sea += km; days += km / ({ "~": 110, L: 60, M: 14, W: 17, J: 20, S: 20, H: 25, D: 25, F: 27 }[c] || 32); }
  return { km: Math.round(d * CELL_KM / 5) * 5, days: Math.max(0.5, Math.round(days * 2) / 2), sea: sea > CELL_KM * 1.2, dir: heading(from, to) };
}
// a few words about where you are in the wide world, for the story AI
export function worldNote(A, tile) {
  const c = cellOf(A, tile), R = regionAt(A, c), t = offCentre(A, tile) <= 2 ? townAt(A, c) : null;
  const near = A.towns.filter(z => z !== t).map(z => [z, Math.hypot(z.x - c[0], z.y - c[1])]).sort((p, q) => p[1] - q[1]).slice(0, 3).filter(z => z[1]);
  return { world: A.name, region: R ? `${R.name} (${BIOME[R.biome]}), home of ${R.people}${R.about ? ": " + R.about : ""}` : "at sea", ...(t ? { town: t.name } : {}), towns_far_off: near.map(([z, d]) => `${z.name}, ${Math.round(d * CELL_KM)} km ${heading(c, [z.x, z.y])}`) };
}

// ---------------------------------------------------------------- names: the game has some of its own, the story AI gives better ones
const SYL = [["Al", "Bar", "Cor", "Dun", "El", "Fen", "Gal", "Har", "Ist", "Kel", "Lor", "Mor", "Nor", "Os", "Per", "Quel", "Ren", "Sil", "Tor", "Ul", "Var", "Wen", "Yr", "Zan"], ["a", "e", "i", "o", "an", "en", "or", "ar", "il", "un"], ["dor", "mar", "wyn", "gard", "fell", "ria", "thas", "holm", "vale", "mere", "rok", "wick", "stad", "dell"]];
const FOLK = { P: "farmers and horse people", F: "wood folk", J: "jungle tribes", D: "desert nomads", S: "ice hunters", W: "marsh dwellers", H: "hill clans", M: "mountain miners" };
export function nameAtlas(A, got = {}) {
  const rnd = rngOf(A.seed + 5), pick = a => a[Math.floor(rnd() * a.length)], used = new Set(); let good = 0;
  const own = () => { for (let i = 0; i < 50; i++) { const n = pick(SYL[0]) + (rnd() < 0.55 ? pick(SYL[1]) : "") + pick(SYL[2]); if (!used.has(n.toLowerCase())) return n; } return pick(SYL[0]) + Math.floor(rnd() * 999); };
  const tidy = v => String(v?.name ?? v ?? "").replace(/^\s*\d+\s*[.):-]?\s*/, "").replace(/["*]/g, "").replace(/\s*\(.*\)\s*$/, "").trim(), plain = n => n.toLowerCase().replace(/^the /, "");
  // small AIs sometimes only fill in the form: "Town name 13", "Sea 2"
  const empty = n => /\d/.test(n) || /^(the )?((invented|new|unique|proper|fictional) )?(world|continent|regions?|towns?|city|village|mountains?|range|mountain range|rivers?|lakes?|seas?|ocean|old place|place|ruins|tower|temple|mine|graveyard|battlefield|name|string|unknown|none|unnamed)( names?| [a-z])?$/i.test(n);
  const take = (v, mine) => { let n = tidy(v); if (n.length < 3 || n.length > 34 || !/\p{L}{3}/u.test(n) || empty(n) || used.has(plain(n))) n = mine(); else good++; used.add(plain(n)); return n; }, list = k => Array.isArray(got[k]) ? got[k] : [];
  A.name = take(got.world, own);
  A.regions.forEach((R, i) => { const g = list("regions")[i]; R.name = take(g, own); const who = tidy(g?.people).slice(0, 50); R.people = who && !/\d|^(people|name|race|folk)$/i.test(who) ? who : FOLK[R.biome] || "wanderers"; R.about = tidy(g?.about).slice(0, 90); });
  A.towns.forEach((t, i) => { t.name = take(list("towns")[i], own); });
  A.ranges.forEach((t, i) => { t.name = take(list("mountains")[i], () => `${own()} Mountains`); }); A.rivers.forEach((t, i) => { t.name = take(list("rivers")[i], () => `River ${own()}`); });
  A.lakes.forEach((t, i) => { t.name = take(list("lakes")[i], () => `Lake ${own()}`); }); A.seas.forEach((t, i) => { t.name = take(list("seas")[i], () => `${own()} Sea`); });
  A.marks.forEach((t, i) => { t.name = take(list("old_places")[i], () => ({ ruins: `Ruins of ${own()}`, tower: `Tower of ${own()}`, temple: `Temple of ${own()}`, mine: `${own()} Mine`, graveyard: `Barrows of ${own()}`, battlefield: `Field of ${own()}` })[t.kind]); });
  A.good = good / (1 + ["regions", "towns", "ranges", "rivers", "lakes", "seas", "marks"].reduce((n, k) => n + A[k].length, 0)); // how much of it was really named
  return A;
}
const names = n => ({ type: "array", items: { type: "string" }, minItems: n, maxItems: n });
export function namingTask(A, world, themes) {
  const where = (x, y) => `${y < A.h / 3 ? "north" : y > A.h * 2 / 3 ? "south" : ""}${x < A.w / 3 ? "west" : x > A.w * 2 / 3 ? "east" : ""}` || "middle", n = A.regions.length;
  const props = { world: { type: "string" }, regions: { type: "array", minItems: n, maxItems: n, items: { type: "object", properties: { name: { type: "string" }, people: { type: "string" }, about: { type: "string" } }, required: ["name", "people", "about"] } },
    towns: names(A.towns.length), mountains: names(A.ranges.length), rivers: names(A.rivers.length), lakes: names(A.lakes.length), seas: names(A.seas.length), old_places: names(A.marks.length) };
  return { schema: { type: "object", properties: props, required: Object.keys(props) }, prompt: `Name the places on the map of a whole world, for an adventure game.
THE WORLD: ${world || "an open world"}
THEMES: ${themes}
world: the name of this world or continent.
regions, in this order (${n}): ${A.regions.map((R, i) => `${i + 1}. ${[...R.biomes || R.biome].map(c => BIOME[c]).join(" and ")}, ${where(R.x, R.y)}`).join("; ")}.
 For each: name (1-3 words), people (who lives there: a race, folk or kind of creature that fits this world, 2-5 words, different for most regions), about (4-9 words: what the land is known for).
towns (${A.towns.length}), in order, by the number of their region: ${A.towns.map(t => t.r + 1).join(", ")}. Each name should sound like the people of its region.
mountains (${A.ranges.length} ranges), rivers (${A.rivers.length}), lakes (${A.lakes.length}), seas (${A.seas.length}).
old_places (${A.marks.length}): ${A.marks.map(t => t.kind).join(", ")}.
Every name is new, invented by you and used only once - a real name, never a word with a number like "Town 3"; never from a known book, film or game. Not all alike: different first letters, lengths and sounds. Names only, no numbers.` };
}

// ---------------------------------------------------------------- drawing
const PAINT = { "~": [150, 178, 184], M: [196, 176, 142], H: [206, 190, 140], P: [214, 208, 150], F: [170, 184, 120], J: [150, 178, 104], D: [232, 208, 146], S: [236, 234, 224], W: [166, 172, 132] };
let base = null, baseOf = "";
function ground(A) { // the colours and the coast, painted once
  const key = `${A.seed}/${A.kind}`; if (baseOf === key && base) return base; baseOf = key;
  const Q = 8, w = A.w * Q, h = A.h * Q, c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"), im = g.createImageData(w, h), d = im.data, v = new Float32Array(w * h);
  const B = (x, y) => A.b[within(y, A.h) * A.w + within(x, A.w)], side = ch => ch === "~" || ch === "L" ? -1 : 1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = x / Q - 0.5, t = y / Q - 0.5, i = Math.floor(u), j = Math.floor(t), a = u - i, z = t - j; v[y * w + x] = (side(B(i, j)) * (1 - a) + side(B(i + 1, j)) * a) * (1 - z) + (side(B(i, j + 1)) * (1 - a) + side(B(i + 1, j + 1)) * a) * z + (noise(A.seed + 9, x / 7, y / 7) - 0.5) * 1.1; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const o = y * w + x, wet = v[o] < 0, jx = x + (noise(A.seed + 3, x / 9, y / 9) - 0.5) * 22, jy = y + (noise(A.seed + 4, x / 9, y / 9) - 0.5) * 22; let ch = B(Math.floor(jx / Q), Math.floor(jy / Q));
    if (wet) ch = "~"; else if (side(ch) < 0) { ch = B(Math.floor(x / Q), Math.floor(y / Q)); if (side(ch) < 0) ch = "P"; }
    const edge = !wet && x && y && x < w - 1 && y < h - 1 && (v[o - 1] < 0 || v[o + 1] < 0 || v[o - w] < 0 || v[o + w] < 0), p = PAINT[ch], shore = wet ? Math.max(0, 1 + v[o]) * 22 : 0;
    d[o * 4] = edge ? 70 : p[0] + shore; d[o * 4 + 1] = edge ? 45 : p[1] + shore * 0.7; d[o * 4 + 2] = edge ? 20 : p[2] + shore * 0.4; d[o * 4 + 3] = edge ? 255 : wet ? 165 : 190;
  }
  g.putImageData(im, 0, 0); return base = c;
}
function glyph(g, ch, x, y, s, z) { // one small ink drawing
  g.beginPath();
  if (ch === "M") { const top = y - s * (0.55 + z * 0.35); g.fillStyle = "#e9dcb8"; g.moveTo(x - s * 0.62, y + s * 0.45); g.lineTo(x - s * 0.05, top); g.lineTo(x + s * 0.62, y + s * 0.45); g.fill(); g.stroke(); g.beginPath(); g.fillStyle = "rgba(61,34,11,0.4)"; g.moveTo(x - s * 0.05, top); g.lineTo(x + s * 0.62, y + s * 0.45); g.lineTo(x + s * 0.12, y + s * 0.45); g.fill(); }
  else if (ch === "H") { g.arc(x, y + s * 0.25, s * 0.42, Math.PI * 1.08, Math.PI * 1.92); g.stroke(); }
  else if (ch === "F" || ch === "J") { g.fillStyle = ch === "J" ? "#6f8a3c" : "#7f9152"; if (z > 0.5 || ch === "J") g.arc(x, y - s * 0.08, s * 0.27, 0, 7); else { g.moveTo(x - s * 0.24, y + s * 0.16); g.lineTo(x, y - s * 0.46); g.lineTo(x + s * 0.24, y + s * 0.16); g.closePath(); } g.fill(); g.stroke(); g.beginPath(); g.moveTo(x, y + s * 0.18); g.lineTo(x, y + s * 0.38); g.stroke(); }
  else if (ch === "D") { g.moveTo(x - s * 0.4, y + s * 0.1); g.quadraticCurveTo(x - s * 0.1, y - s * 0.3, x + s * 0.4, y + s * 0.1); g.stroke(); }
  else if (ch === "W") { for (const d of [-0.22, 0, 0.22]) { g.moveTo(x + s * d, y + s * 0.2); g.lineTo(x + s * d * 1.5, y - s * 0.25); } g.moveTo(x - s * 0.4, y + s * 0.25); g.lineTo(x + s * 0.4, y + s * 0.25); g.stroke(); }
  else if (ch === "S") { g.moveTo(x - s * 0.2, y); g.lineTo(x + s * 0.2, y); g.moveTo(x - s * 0.1, y - s * 0.17); g.lineTo(x + s * 0.1, y + s * 0.17); g.moveTo(x + s * 0.1, y - s * 0.17); g.lineTo(x - s * 0.1, y + s * 0.17); g.stroke(); }
}
function curve(g, pts, S) { g.beginPath(); pts.forEach((p, i) => { const [x, y] = S(...p); if (!i) return g.moveTo(x, y); if (!pts[i + 1]) return g.lineTo(x, y); const [a, b] = S(...pts[i + 1]); g.quadraticCurveTo(x, y, (x + a) / 2, (y + b) / 2); }); }
const MARK_ICON = { ruins: "🏛️", tower: "🗼", temple: "⛩️", mine: "⛏️", graveyard: "🪦", battlefield: "⚔️" };
let still = null, stillKey = "";
// sites: places you have been, [{ id, name, cell, here }]. you: your cell. Returns the view (for clicks), like drawLayer
export function drawWorld(cv, A, { pan = [0, 0], zoom = 1, hover = null, sites = [], you = null, target = null } = {}) {
  const dpr = devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return null;
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  const k = Math.min((W - 24) / A.w, (H - 22) / A.h) * zoom, ox = W / 2 - A.w / 2 * k + pan[0], oy = H / 2 - A.h / 2 * k + pan[1], S = (x, y) => [ox + x * k, oy + y * k], mid = c => S(c[0] + 0.5, c[1] + 0.5);
  const key = [W, H, dpr, k, ox, oy, A.seed, A.name, A.regions[0]?.name, sites.map(s => s.name + s.cell + s.here).join()].join("|");
  if (key !== stillKey || !still) {
    stillKey = key; still ||= document.createElement("canvas"); still.width = cv.width; still.height = cv.height; const g = still.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.drawImage(paperFor(W, H), 0, 0, W, H);
    g.save(); g.beginPath(); g.rect(10, 10, W - 20, H - 20); g.clip(); g.drawImage(ground(A), ox, oy, A.w * k, A.h * k); g.lineCap = g.lineJoin = "round";
    g.strokeStyle = "rgba(61,34,11,0.7)"; g.lineWidth = 1.5; g.strokeRect(ox, oy, A.w * k, A.h * k);
    const runs = []; for (const r of A.rivers) { let run = []; for (const p of r.pts) { run.push(p); if (biomeAt(A, [Math.floor(p[0]), Math.floor(p[1])]) === "L") { if (run.length > 1) runs.push(run); run = [p]; } } if (run.length > 1) runs.push(run); } // they stop at a lake and leave it again
    for (const r of runs) { curve(g, r, S); g.strokeStyle = "rgba(58,96,118,0.85)"; g.lineWidth = Math.max(1, Math.min(4, k * 0.22)); g.stroke(); }
    // the borders of the regions
    const x0 = Math.max(0, Math.floor(-ox / k)), x1 = Math.min(A.w - 1, Math.ceil((W - ox) / k)), y0 = Math.max(0, Math.floor(-oy / k)), y1 = Math.min(A.h - 1, Math.ceil((H - oy) / k)), R = (x, y) => A.r[y * A.w + x];
    g.strokeStyle = "rgba(120,50,30,0.55)"; g.lineWidth = 1.1; g.setLineDash([3, 3]); g.beginPath();
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const a = R(x, y); if (a === ".") continue;
      if (x < A.w - 1 && R(x + 1, y) !== "." && R(x + 1, y) !== a) { const [p, q] = S(x + 1, y); g.moveTo(p, q); g.lineTo(p, q + k); } if (y < A.h - 1 && R(x, y + 1) !== "." && R(x, y + 1) !== a) { const [p, q] = S(x, y + 1); g.moveTo(p, q); g.lineTo(p + k, q); } }
    g.stroke(); g.setLineDash([]);
    // mountains, trees and dunes: as many as there is room for
    const step = Math.max(1, Math.ceil(9 / k)), s = Math.min(26, k * step * 1.05); g.strokeStyle = "rgba(61,34,11,0.75)"; g.lineWidth = Math.max(0.7, s / 16);
    for (let y = Math.floor(y0 / step) * step; y <= y1; y += step) for (let x = Math.floor(x0 / step) * step; x <= x1; x += step) {
      const cx = Math.min(A.w - 1, x + (step >> 1)), cy = Math.min(A.h - 1, y + (step >> 1)), ch = A.b[cy * A.w + cx], z = hash(A.seed, cx, cy); if ("~LP".includes(ch) || "DSW".includes(ch) && z > 0.45 || ch === "H" && z > 0.75 || "FJ".includes(ch) && z > 0.86) continue;
      const [px, py] = S(cx + 0.5 + (z - 0.5) * 0.5 * step, cy + 0.5 + (hash(A.seed + 1, cx, cy) - 0.5) * 0.5 * step); glyph(g, ch, px, py, s, z); }
    // names, the big ones first; one that would cover another is left out (come closer, or point at it)
    const labels = []; for (const p of sites) labelFits(labels, ...mid(p.cell), 12, 12);
    const text = (t, x, y, px, style, color, halo = true) => { g.font = `${style} ${px}px Georgia, serif`; const w = g.measureText(t).width; if (x + w / 2 < 14 || x - w / 2 > W - 14 || y < 14 || y > H - 14 || !labelFits(labels, x, y, w, px)) return false; g.textAlign = "center"; g.textBaseline = "middle"; if (halo) { g.lineWidth = 3; g.strokeStyle = "rgba(243,230,196,0.8)"; g.strokeText(t, x, y); } g.fillStyle = color; g.fillText(t, x, y); return true; };
    const rs = Math.round(Math.max(11, Math.min(20, 9 + k * 0.8))), RED = "#6b2413", BLUE = "#2f5468";
    for (const q of [...A.regions].sort((a, b) => b.n - a.n)) { const [x, y] = S(q.x, q.y); for (const dy of [0, -14, 14]) if (text(q.name.toUpperCase(), x, y + dy, rs, "bold", RED)) { if (k > 7) text(q.people, x, y + dy + rs, 11, "italic", RED); break; } }
    for (const q of A.seas) text(q.name, ...S(q.x, q.y), rs + 1, "italic", BLUE, false);
    for (const t of A.towns) if (t.big || k > 3.6) { const [x, y] = S(t.x + 0.5, t.y + 0.5), r = t.big ? 3.4 : 2.4; if (x < 12 || y < 12 || x > W - 12 || y > H - 12) continue; g.fillStyle = RED; g.strokeStyle = "#f3e6c4"; g.lineWidth = 1; g.beginPath(); g.rect(x - r, y - r, r * 2, r * 2); g.fill(); g.stroke();
      if (t.big || k > 5) text(t.name, x, y + 10, t.big ? 11 : 10, t.big ? "bold" : "", INK) || text(t.name, x, y - 10, t.big ? 11 : 10, t.big ? "bold" : "", INK); }
    if (k > 2.6) for (const t of A.ranges) { const [x, y] = S(...t.pts[Math.floor(t.pts.length / 2)]); text(t.name, x, y + 9, 11, "italic bold", "#4a3a26"); }
    if (k > 3) for (const t of A.marks) { const [x, y] = S(t.x + 0.5, t.y + 0.5); g.font = `${Math.min(18, 8 + k)}px serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = INK; g.fillText(MARK_ICON[t.kind] || "✦", x, y); if (k > 5) text(t.name, x, y + 13, 10, "italic", INK); }
    if (k > 4) for (const t of A.lakes) text(t.name, ...S(t.x, t.y), 11, "italic", BLUE);
    if (k > 5) for (const t of A.rivers) text(t.name, ...S(...t.pts[Math.floor(t.pts.length * 0.45)]), 10, "italic", BLUE);
    for (const p of sites) if (!p.here) { const [x, y] = mid(p.cell); g.fillStyle = "#9b1c12"; g.strokeStyle = "#fff6de"; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, 4.5, 0, 7); g.fill(); g.stroke(); if (k > 5) text(p.name, x, y - 12, 11, "italic bold", "#9b1c12"); }
    g.restore(); drawCompass(g, W - 40, 40, 24);
    let km = 25; for (const n of [50, 100, 200, 250, 500]) if (n / CELL_KM * k < 130) km = n; const len = km / CELL_KM * k;
    g.fillStyle = "rgba(243,227,189,0.8)"; g.fillRect(12, H - 40, len + 14, 27); g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(18, H - 20); g.lineTo(18 + len, H - 20); g.stroke(); g.font = "italic 11px Georgia, serif"; g.textAlign = "left"; g.textBaseline = "middle"; g.fillStyle = INK; g.fillText(`${km} km`, 18, H - 31);
  }
  const g = cv.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(still, 0, 0); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.lineCap = "round";
  const me = you && mid(you), ring = c => { const [x, y] = mid(c); g.strokeStyle = "#9b1c12"; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 9, 0, 7); g.stroke(); return [x, y]; };
  if (target) { const t = ring(target); if (me) { g.setLineDash([6, 5]); g.beginPath(); g.moveTo(...me); g.lineTo(...t); g.stroke(); g.setLineDash([]); } }
  if (hover?.world && hover.land) { const [x, y] = ring(hover.cell), n = hover.site?.name || hover.town?.name || hover.mark?.name || hover.region?.name; if (n) tagText(g, n, x, y > 34 ? y - 21 : y + 21); }
  if (me) { const [mx, my] = me, cross = () => { g.beginPath(); g.moveTo(mx - 6, my - 6); g.lineTo(mx + 6, my + 6); g.moveTo(mx + 6, my - 6); g.lineTo(mx - 6, my + 6); g.stroke(); }; g.strokeStyle = "rgba(255,246,222,0.9)"; g.lineWidth = 6; cross(); g.strokeStyle = "#9b1c12"; g.lineWidth = 3.2; cross();
    g.font = "bold italic 11px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 3; g.strokeStyle = "rgba(255,246,222,0.9)"; g.strokeText("you", mx, my - 13); g.fillStyle = "#9b1c12"; g.fillText("you", mx, my - 13); }
  const hit = (px, py) => {
    const x = (px - ox) / k, y = (py - oy) / k; if (x < 0 || y < 0 || x >= A.w || y >= A.h) return null;
    const close = (list, pos, r) => list.map(t => { const [a, b] = mid(pos(t)); return [t, Math.hypot(a - px, b - py)]; }).filter(z => z[1] < r).sort((a, b) => a[1] - b[1])[0]?.[0] || null;
    const site = close(sites, t => t.cell, 9), town = site ? null : close(A.towns.filter(t => t.big || k > 3.6), t => [t.x, t.y], 9), mark = site || town || k <= 3 ? null : close(A.marks, t => [t.x, t.y], 10);
    const spot = town || mark, cell = site ? site.cell : spot ? [spot.x, spot.y] : [Math.floor(x), Math.floor(y)], b = biomeAt(A, cell);
    return { world: true, cell, site, town: town || townAt(A, cell), mark: mark || markAt(A, cell), biome: b, land: b !== "~" && b !== "L", region: regionAt(A, cell) };
  };
  return { k, toScreen: S, hit };
}
