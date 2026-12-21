// Dreamwalk's map: an old parchment chart of the place you are in, on a grid of squares you click to move.
// Every place is a LAYER: an outdoor area, a building, a room, a cave… When you first arrive the AI lays out the WHOLE
// layer at once (buildings, stalls, roads, trees, rooms, furniture, hidden doors, people, loose things, ways out) in
// metres, north up. Going into a building/room/passage makes a child layer; you can view back out layer by layer.
// Like the survival games, people and loose things only show once you have been close enough to see them.

export const FEATURE_KINDS = ["building", "stall", "room", "corridor", "door", "stairs", "furniture", "container", "tree", "water", "road", "wall", "rock", "landmark", "field", "secret"];
const SIGHT = { area: 24, building: 14, room: 40, cave: 7, other: 16 };
const LIMITS = { area: [30, 300], building: [6, 90], room: [3, 30], cave: [8, 160], other: [5, 120] };
const ICON = { building: "🏠", stall: "⛺", room: "🚪", corridor: "", door: "🚪", stairs: "🪜", furniture: "🪑", container: "🧰", tree: "🌳", water: "", road: "", wall: "", rock: "🪨", landmark: "🗿", field: "", secret: "🕳️" };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const num = (v, d = 0) => Number.isFinite(Number(v)) ? Number(v) : d;
const low = s => String(s || "").toLowerCase().trim();

// ---------------------------------------------------------------- making a layer from the AI's layout
export function makeLayer(L, meta) {
  const kind = ["area", "building", "room", "cave"].includes(L.kind) ? L.kind : meta.kind || "other";
  const [mn, mx] = LIMITS[kind] || LIMITS.other;
  const w = clamp(num(L.width_m, 60), mn, mx), h = clamp(num(L.height_m, 40), mn, mx);
  const cell = Math.max(1, Math.round(Math.max(w, h) / 28));
  const inside = (x, y) => [clamp(num(x, w / 2), 0, w), clamp(num(y, h / 2), 0, h)];
  const others = new Set([...(L.people || []), ...(L.items || [])].map(p => low(p.name)));
  const isOther = f => others.has(low(f.name)) || ["door", "stairs", "furniture", "landmark", "container"].includes(f.kind) && [...others].some(o => o.length > 2 && (low(f.name).includes(o) || o.includes(low(f.name))));
  const features = (L.features || []).filter(f => !isOther(f) && num(f.w) > 0 && num(f.h) > 0).slice(0, 40).map((f, i) => {
    const fw = clamp(num(f.w, cell), 0.4, w), fh = clamp(num(f.h, cell), 0.4, h), x = clamp(num(f.x), 0, w - fw), y = clamp(num(f.y), 0, h - fh);
    return { id: "f" + i, name: String(f.name || f.kind || "thing").slice(0, 40), kind: FEATURE_KINDS.includes(f.kind) ? f.kind : "landmark", x, y, w: fw, h: fh,
      enterable: !!f.enterable, hidden: !!f.hidden, revealed: false, note: String(f.note || "").slice(0, 160) };
  });
  const people = (L.people || []).slice(0, 12).map(p => { const [x, y] = inside(p.x, p.y); return { name: String(p.name || "someone").slice(0, 40), x, y, note: String(p.note || "").slice(0, 160), seen: false }; });
  const items = (L.items || []).slice(0, 20).map(p => { const [x, y] = inside(p.x, p.y); return { name: String(p.name || "thing").slice(0, 40), emoji: /\p{Extended_Pictographic}/u.test(p.emoji || "") ? p.emoji : "📦", x, y, stealable: !!p.stealable, weight_kg: Math.max(0, num(p.weight_kg)), seen: false }; });
  const exits = (L.exits || []).slice(0, 6).map(e => { const side = ["north", "south", "east", "west"].includes(e.side) ? e.side : "north", t = clamp(num(e.pos, 0.5), 0.05, 0.95);
    const [x, y] = side === "north" ? [t * w, 0] : side === "south" ? [t * w, h] : side === "west" ? [0, t * h] : [w, t * h];
    return { name: String(e.name || "a way out").slice(0, 50), side, x, y }; });
  const [sx, sy] = inside(L.start?.x, L.start?.y);
  const layer = { id: meta.id, name: String(L.name || meta.name || "Somewhere").slice(0, 50), kind, parent: meta.parent ?? null, via: meta.via || "", w, h, cell,
    ground: String(L.ground || "").slice(0, 60), features, people, items, exits, you: [sx, sy], seen: {} };
  reveal(layer);
  return layer;
}
// a placeholder while the AI is still drawing the layout
export function blankLayer(meta) { return { ...makeLayer({ name: meta.name, kind: meta.kind, width_m: 40, height_m: 30, start: { x: 20, y: 15 } }, meta), charting: true }; }

// ---------------------------------------------------------------- what you can see from where you stand
export const sight = L => SIGHT[L.kind] || SIGHT.other;
export function reveal(L) {
  const r = sight(L), [px, py] = L.you, c = L.cell;
  for (let cx = Math.floor((px - r) / c); cx <= Math.ceil((px + r) / c); cx++) for (let cy = Math.floor((py - r) / c); cy <= Math.ceil((py + r) / c); cy++) {
    if (cx < 0 || cy < 0 || cx * c > L.w || cy * c > L.h) continue;
    if (Math.hypot((cx + 0.5) * c - px, (cy + 0.5) * c - py) <= r) L.seen[cx + "," + cy] = 1;
  }
  for (const p of [...L.people, ...L.items]) if (Math.hypot(p.x - px, p.y - py) <= r) p.seen = true;
}
const distToRect = (f, x, y) => Math.hypot(Math.max(f.x - x, 0, x - (f.x + f.w)), Math.max(f.y - y, 0, y - (f.y + f.h)));
export function compass(from, to) {
  const dx = to[0] - from[0], dy = to[1] - from[1], d = Math.round(Math.hypot(dx, dy));
  if (d < 1) return { dir: "right here", dist: 0 };
  const names = ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"];
  return { dir: names[Math.round(((Math.atan2(dx, -dy) * 180 / Math.PI) + 360) % 360 / 45) % 8], dist: d };
}
// a short description of the surroundings for the story AI
export function surroundings(L) {
  const you = L.you, r = sight(L) * 1.5, out = { layer: L.name, kind: L.kind, size_m: `${Math.round(L.w)}×${Math.round(L.h)}`, near: [], people_here: [], things_here: [], ways_out: L.exits.map(e => `${e.name} (${e.side} side)`) };
  for (const f of L.features) { if (f.hidden && !f.revealed) continue; const d = distToRect(f, ...you); if (d > r || ["road", "field"].includes(f.kind) && d > 3) continue;
    const c = compass(you, [f.x + f.w / 2, f.y + f.h / 2]); out.near.push(`${f.name} (${f.kind}${f.enterable ? ", can go in" : ""}) ${d < 1.5 ? "right next to you" : `${Math.round(d)} m ${c.dir}`}`); }
  for (const p of L.people) if (p.seen && Math.hypot(p.x - you[0], p.y - you[1]) < r) { const c = compass(you, [p.x, p.y]); out.people_here.push(`${p.name}${p.note ? " - " + p.note : ""} (${c.dist} m ${c.dir})`); }
  for (const p of L.items) if (p.seen && Math.hypot(p.x - you[0], p.y - you[1]) < r) { const c = compass(you, [p.x, p.y]); out.things_here.push(`${p.name}${p.stealable ? " (belongs to someone)" : ""} (${c.dist} m ${c.dir})`); }
  const hidden = L.features.filter(f => f.hidden && !f.revealed && distToRect(f, ...you) < 6).map(f => `${f.name}: ${f.note || f.kind}`);
  if (hidden.length) out.hidden_nearby_only_if_found = hidden; // the story AI knows; the player doesn't until it's found
  return out;
}
// several things can share a name (three "young birches"): the nearest to `near` is meant, else the nearest to you
const nearest = (list, L, near) => { const p = near || L.you || [0, 0], d = o => o.w != null ? distToRect(o, ...p) : Math.hypot(o.x - p[0], o.y - p[1]); return list.length < 2 ? list[0] : list.reduce((a, b) => d(b) < d(a) ? b : a); };
const byName = (list, name, L, near) => nearest(list.filter(o => low(o.name) === low(name)), L, near) || nearest(list.filter(o => low(name) && (low(o.name).includes(low(name)) || low(name).includes(low(o.name)))), L, near);
export const findFeature = (L, name, near) => byName(L.features, name, L, near);
export function findAnything(L, name, near) {
  if (!name) return null;
  const f = findFeature(L, name, near); if (f) return { x: f.x + f.w / 2, y: f.y + f.h / 2, f };
  const p = byName([...L.people, ...L.items], name, L, near);
  return p ? { x: p.x, y: p.y, p } : null;
}
// where you stand when you go to something: beside it, on your side
export function standBy(L, x, y, f) {
  if (!f || ["road", "field", "room", "corridor"].includes(f.kind)) return [clamp(x, 0, L.w), clamp(y, 0, L.h)];
  const [px, py] = L.you, cx = clamp(px, f.x, f.x + f.w), cy = clamp(py, f.y, f.y + f.h);
  if (cx !== px || cy !== py) { const d = Math.hypot(px - cx, py - cy) || 1, s = Math.min(L.cell * 0.7, d); return [cx + (px - cx) / d * s, cy + (py - cy) / d * s]; }
  return [clamp(f.x + f.w / 2, 0, L.w), clamp(f.y + f.h + L.cell * 0.6, 0, L.h)];
}
export function moveTo(L, x, y) { L.you = [clamp(x, 0, L.w), clamp(y, 0, L.h)]; reveal(L); }

// ---------------------------------------------------------------- the edges: areas lie side by side on an endless grid
export const SIDES = { north: [0, -1], south: [0, 1], east: [1, 0], west: [-1, 0] };
export const OPPOSITE = { north: "south", south: "north", east: "west", west: "east" };
// you come into L over its `side` edge, `along` (0..1) of the way down it: a clear spot just inside
export function comeIn(L, side, along = 0.5) {
  const inset = Math.min(L.cell * 1.2, L.w / 4, L.h / 4), flat = side === "north" || side === "south", len = flat ? L.w : L.h;
  const spot = (a, deep = 1) => { const n = Math.min(inset * deep, L.w / 2, L.h / 2); a = clamp(a, inset, len - inset); return flat ? [a, side === "north" ? n : L.h - n] : [side === "west" ? n : L.w - n, a]; };
  const clear = p => !L.features.some(f => ["building", "water", "wall", "rock", "tree"].includes(f.kind) && distToRect(f, ...p) < 0.5);
  for (let deep = 1; deep <= 8; deep++) for (let d = 0; d < len; d += L.cell) for (const s of [1, -1]) { const p = spot(along * len + d * s, deep); if (clear(p)) return moveTo(L, ...p); }
  moveTo(L, ...spot(along * len));
}
// there is always a way back over the edge you came from
export function wayBack(L, side) {
  if (L.exits.some(e => e.side === side)) return;
  L.exits.push({ name: "the way back", side, x: side === "west" ? 0 : side === "east" ? L.w : L.you[0], y: side === "north" ? 0 : side === "south" ? L.h : L.you[1] });
}

// ---------------------------------------------------------------- drawing: an old pirate-style chart with a grid
let paper = null, paperSize = "";
function paperTexture(w, h) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d");
  const grd = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.2, w / 2, h / 2, Math.max(w, h) * 0.75);
  grd.addColorStop(0, "#efdfb4"); grd.addColorStop(0.6, "#e2c88f"); grd.addColorStop(1, "#a97c45");
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
  for (let i = 0; i < w * h / 60; i++) { g.fillStyle = `rgba(${90 + Math.random() * 60},${60 + Math.random() * 40},20,${Math.random() * 0.06})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2); }
  for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(120,80,30,${0.03 + Math.random() * 0.05})`; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 20 + Math.random() * 70, 0, 7); g.fill(); }
  g.strokeStyle = "rgba(90,60,25,0.12)"; g.lineWidth = 1;
  g.beginPath(); g.moveTo(w / 3, 0); g.lineTo(w / 3 + 4, h); g.moveTo(2 * w / 3, 0); g.lineTo(2 * w / 3 - 3, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2 + 3); g.stroke();
  g.globalCompositeOperation = "destination-in"; g.fillStyle = "#000"; g.beginPath();
  const pts = [], m = 7; for (let i = 0; i <= 60; i++) pts.push([i / 60 * w, m + Math.random() * 5]); for (let i = 0; i <= 30; i++) pts.push([w - m - Math.random() * 5, i / 30 * h]);
  for (let i = 60; i >= 0; i--) pts.push([i / 60 * w, h - m - Math.random() * 5]); for (let i = 30; i >= 0; i--) pts.push([m + Math.random() * 5, i / 30 * h]);
  g.moveTo(...pts[0]); for (const p of pts) g.lineTo(...p); g.closePath(); g.fill(); g.globalCompositeOperation = "source-over";
  return c;
}
export const INK = "#3d220b";
export const paperFor = (W, H) => { if (paperSize !== W + "x" + H) { paper = paperTexture(W, H); paperSize = W + "x" + H; } return paper; };
const FILL = { building: "rgba(160,110,60,0.5)", stall: "rgba(176,82,48,0.5)", room: "rgba(255,246,222,0.55)", corridor: "rgba(240,228,200,0.55)", door: "rgba(120,50,30,0.85)", stairs: "rgba(150,120,80,0.5)",
  furniture: "rgba(120,78,40,0.55)", container: "rgba(140,90,40,0.6)", tree: "rgba(90,110,50,0.45)", water: "rgba(70,110,140,0.4)", road: "rgba(150,110,60,0.32)", wall: "rgba(60,40,20,0.8)",
  rock: "rgba(120,115,105,0.55)", landmark: "rgba(140,100,60,0.4)", field: "rgba(130,150,70,0.22)", secret: "rgba(150,40,30,0.25)" };
const ORDER = ["field", "water", "road", "corridor", "room", "building", "wall", "stall", "stairs", "door", "furniture", "container", "rock", "tree", "landmark", "secret"];

// little pictures for things, tinted like old ink (kept, because tinting is slow)
const icons = new Map();
function inkIcon(ch, size) {
  size = Math.round(size); const key = ch + size; if (icons.has(key)) return icons.get(key);
  const c = document.createElement("canvas"), n = size * 3; c.width = c.height = n * 2; const g = c.getContext("2d"); g.scale(2, 2);
  g.font = `${size}px serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.filter = "sepia(1) saturate(1.5) brightness(0.85)"; g.fillText(ch, n / 2, n / 2); icons.set(key, c); return c;
}
const putIcon = (g, ch, size, x, y) => { const c = inkIcon(ch, size), n = c.width / 2; g.drawImage(c, x - n / 2, y - n / 2, n, n); };

// where every explored area lies around L on the endless map: columns and rows of the world grid, as wide and high as their biggest area
export function worldAround(L, areas) {
  const near = [L], col = {}, row = {}; // only what hangs together: a place many days away is on the map of the world instead
  for (const a of near) for (const b of areas) if (!near.includes(b) && Math.max(Math.abs(a.world[0] - b.world[0]), Math.abs(a.world[1] - b.world[1])) < 3) near.push(b);
  for (const a of near) { col[a.world[0]] = Math.max(col[a.world[0]] || 0, a.w); row[a.world[1]] = Math.max(row[a.world[1]] || 0, a.h); }
  const start = (sizes, i) => { let s = 0; for (let k = 0; k < i; k++) s += sizes[k] || 100; for (let k = -1; k >= i; k--) s -= sizes[k] || 100; return s; };
  const at = a => [start(col, a.world[0]) + (col[a.world[0]] - a.w) / 2, start(row, a.world[1]) + (row[a.world[1]] - a.h) / 2], [ox, oy] = at(L);
  return near.map(a => { const [x, y] = at(a); return { L: a, dx: x - ox, dy: y - oy }; });
}

const box = (labels, x, y, w, h) => { const r = [x - w / 2 - 2, y - h / 2, x + w / 2 + 2, y + h / 2]; if (labels.some(b => r[0] < b[2] && r[2] > b[0] && r[1] < b[3] && r[3] > b[1])) return false; labels.push(r); return true; };
export const labelFits = box;
// one place: its ground, squares and everything in it. labels: the names written so far (a name that would cover another is left out; pointing at the thing shows it)
function paintPlace(g, L, S, k, labels, { main = true, title = false } = {}) {
  const [gx, gy] = S(0, 0), gw = L.w * k, gh = L.h * k, tiny = title && gw < 150; // from far away: only its name and the shapes
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = L.kind === "cave" ? "rgba(90,70,50,0.18)" : L.kind === "area" ? "rgba(255,248,225,0.22)" : "rgba(255,248,225,0.4)"; g.fillRect(gx, gy, gw, gh);
  if (L.cell * k > 4) { g.strokeStyle = "rgba(90,60,25,0.13)"; g.lineWidth = 1; g.beginPath();
    for (let x = 0; x <= L.w + 0.01; x += L.cell) { const [a, b] = S(x, 0); g.moveTo(a, b); g.lineTo(a, b + gh); }
    for (let y = 0; y <= L.h + 0.01; y += L.cell) { const [a, b] = S(0, y); g.moveTo(a, b); g.lineTo(a + gw, b); } g.stroke(); }
  g.strokeStyle = INK; g.lineWidth = L.kind === "area" ? (title && main ? 2.5 : 1.2) : 3.5; g.strokeRect(gx, gy, gw, gh);
  const nameIt = () => { g.font = `italic bold ${tiny ? 10 : main ? 14 : 12}px Georgia, serif`; const w = Math.min(g.measureText(L.name).width, Math.max(gw - 8, 40)), x = gx + gw / 2, y = gy + 10; box(labels, x, y, w, 16); g.fillStyle = "rgba(243,227,189,0.85)"; g.fillRect(x - w / 2 - 4, y - 8, w + 8, 16); g.fillStyle = main ? "#9b1c12" : INK; g.fillText(L.name, x, y + 1, Math.max(gw - 8, 40)); };
  const vis = L.features.filter(f => !f.hidden || f.revealed).sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind) || b.w * b.h - a.w * a.h);
  for (const f of vis) {
    const [x, y] = S(f.x, f.y), w = Math.max(2, f.w * k), h = Math.max(2, f.h * k), ring = f.kind === "wall" && Math.min(f.w, f.h) > 5; // a wall AROUND something: only its line
    g.fillStyle = FILL[f.kind] || FILL.landmark; g.strokeStyle = INK; g.lineWidth = 1.2; g.setLineDash([]);
    if (f.kind === "tree" || f.kind === "rock") { g.beginPath(); g.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, 7); g.fill(); g.stroke(); }
    else {
      if (!ring) g.fillRect(x, y, w, h);
      if (["building", "room", "corridor", "stall", "wall"].includes(f.kind)) { g.lineWidth = tiny ? 0.8 : ring ? 3 : f.kind === "building" || f.kind === "room" ? 2.2 : 1.4; g.strokeRect(x, y, w, h); }
      if (f.kind === "building") { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.strokeStyle = "rgba(61,34,11,0.25)"; g.lineWidth = 1; g.beginPath(); for (let d = -h; d < w; d += 7) { g.moveTo(x + d, y + h); g.lineTo(x + d + h, y); } g.stroke(); g.restore(); }
      if (f.kind === "stall") { g.strokeStyle = "rgba(255,240,210,0.7)"; g.lineWidth = 2; g.beginPath(); for (let d = 4; d < w; d += 6) { g.moveTo(x + d, y); g.lineTo(x + d, y + h); } g.stroke(); }
      if (f.kind === "stairs") { g.strokeStyle = INK; g.lineWidth = 1; g.beginPath(); for (let d = 3; d < h; d += 4) { g.moveTo(x, y + d); g.lineTo(x + w, y + d); } g.stroke(); }
      if (f.kind === "secret") { g.strokeStyle = "#9b1c12"; g.lineWidth = 2; g.setLineDash([4, 3]); g.strokeRect(x, y, w, h); g.setLineDash([]); }
      if (f.kind === "water") { g.strokeStyle = "rgba(40,70,100,0.5)"; g.lineWidth = 1; g.beginPath(); for (let d = 6; d < h; d += 8) for (let e = 2; e < w - 5; e += 10) { g.moveTo(x + e, y + d); g.quadraticCurveTo(x + e + 2.5, y + d - 3, x + e + 5, y + d); } g.stroke(); }
    }
    if (f.enterable && w > 9 && !tiny) { g.fillStyle = "#9b1c12"; g.font = "bold 11px Georgia, serif"; g.textAlign = "right"; g.textBaseline = "top"; g.fillText("⤵", x + w - 2, y + 1); g.textAlign = "center"; g.textBaseline = "middle"; }
  }
  if (title) nameIt(); if (tiny) { if (main) for (const e of L.exits) arrow(g, ...S(e.x, e.y), e.side, INK); return; }
  // icons, then names: the big and important ones first
  for (const f of vis) { const w = f.w * k, h = f.h * k; if (ICON[f.kind] && (w < 46 || f.kind !== "building") && k > 0.5) { const [x, y] = S(f.x + f.w / 2, f.y + f.h / 2); putIcon(g, ICON[f.kind], Math.max(9, Math.min(18, Math.min(w, h) * 0.8)), x, y - (w > 46 && h > 16 ? 7 : 0)); } }
  if (main) for (const e of L.exits) { // the ways out, at the edges
    const [x, y] = S(e.x, e.y); arrow(g, x, y, e.side, INK);
    g.font = "italic 12px Georgia, serif"; g.fillStyle = INK; const w = g.measureText(e.name).width, tx = x + (e.side === "east" ? -8 - w / 2 : e.side === "west" ? 8 + w / 2 : 0), ty = y + (e.side === "north" ? (title ? 27 : 12) : e.side === "south" ? -12 : -12);
    if (box(labels, tx, ty, w, 13)) g.fillText(e.name, tx, ty);
  }
  for (const f of [...vis].sort((a, b) => ["building", "room"].includes(b.kind) - ["building", "room"].includes(a.kind) || b.w * b.h - a.w * a.h)) {
    const [x, y] = S(f.x + f.w / 2, f.y + f.h / 2), w = f.w * k, h = f.h * k, big = w > 46 && h > 16, bold = f.kind === "building" || f.kind === "room"; if (!big && !(["building", "stall", "room"].includes(f.kind) && w > 14)) continue;
    g.font = `italic ${bold ? "bold " : ""}${big ? 12 : 10}px Georgia, serif`; const mw = Math.max(w, 90), tw = Math.min(g.measureText(f.name).width, mw);
    for (const ty of big && ICON[f.kind] && f.kind !== "building" ? [y + 8] : [y, y + h / 2 + 7, y - h / 2 - 7]) if (box(labels, x, ty, tw, 12)) { g.fillStyle = INK; g.fillText(f.name, x, ty, mw); break; }
  }
  if (title) nameIt(); // on top of any trees
  // people and loose things you have been close enough to see
  if (k > 0.5) for (const p of L.items) if (p.seen) { const [x, y] = S(p.x, p.y); g.fillStyle = INK; g.font = "15px serif"; g.fillText(p.emoji, x, y); if (p.stealable) { g.strokeStyle = "#ff3b30"; g.lineWidth = 2; g.strokeRect(x - 9, y - 9, 18, 18); } }
  if (k > 0.5) for (const p of L.people) if (p.seen) { const [x, y] = S(p.x, p.y); g.fillStyle = "rgba(255,250,235,0.9)"; g.strokeStyle = INK; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); g.stroke();
    g.font = "12px serif"; g.fillStyle = INK; g.fillText("🧑", x, y + 1); g.font = "italic 11px Georgia, serif"; if (box(labels, x, y + 17, g.measureText(p.name).width, 11)) g.fillText(p.name, x, y + 17); }
}
const ANGLE = { north: -Math.PI / 2, south: Math.PI / 2, east: 0, west: Math.PI };
function arrow(g, x, y, side, color) { g.save(); g.translate(x, y); g.rotate(ANGLE[side]); g.fillStyle = color; g.beginPath(); g.moveTo(14, 0); g.lineTo(2, -7); g.lineTo(2, 7); g.closePath(); g.fill(); g.restore(); }
export function tagText(g, text, x, y) { g.font = "bold italic 13px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle"; const w = g.measureText(text).width; g.fillStyle = "rgba(255,246,222,0.95)"; g.strokeStyle = "#9b1c12"; g.lineWidth = 1; g.beginPath(); g.roundRect(x - w / 2 - 6, y - 10, w + 12, 20, 5); g.fill(); g.stroke(); g.fillStyle = "#9b1c12"; g.fillText(text, x, y + 1); }

let still = null, stillKey = ""; // the map without the pointer's marks, kept while nothing changes
const stamp = L => L.id + L.features.filter(f => f.revealed).length + "/" + L.features.length + "," + L.items.map(p => p.seen ? p.name + p.x + "," + p.y : "").join() + L.people.map(p => p.seen ? p.x + "," + p.y : "").join() + L.exits.length;
// returns the view (for clicks): { k, toScreen, hit(px,py) }.
// tiles: the explored areas round L, L included (worldAround); they are all drawn, side by side. past(area, side): the name of the area over that edge, or "".
// me: where you are, in L's metres. whole: fit everything explored; otherwise L stays a good size and the others lie around it.
export function drawLayer(cv, L, { hover, target, pan = [0, 0], zoom = 1, here = true, facing = null, tiles = null, past = null, me = null, whole = false } = {}) {
  const dpr = devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight; if (!W || !H || !L) return null;
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  me ||= L.you;
  const all = tiles || [{ L, dx: 0, dy: 0 }], fit = (w, h) => Math.min((W - (tiles ? 110 : 70)) / w, (H - (tiles ? 84 : 56)) / h);
  const x0 = Math.min(...all.map(t => t.dx)), y0 = Math.min(...all.map(t => t.dy)), x1 = Math.max(...all.map(t => t.dx + t.L.w)), y1 = Math.max(...all.map(t => t.dy + t.L.h));
  const solo = fit(L.w, L.h), every = fit(x1 - x0, y1 - y0), k0 = whole ? every : Math.max(every, solo * 0.6), k = k0 * zoom, onAll = whole || every >= solo * 0.6;
  const cx = onAll ? (x0 + x1) / 2 : L.w / 2, cy = onAll ? (y0 + y1) / 2 : L.h / 2, ox = W / 2 - cx * k + pan[0], oy = H / 2 - cy * k + pan[1] + 6;
  const S = (x, y) => [ox + x * k, oy + y * k], at = t => (x, y) => S(x + t.dx, y + t.dy);
  const key = [W, H, dpr, k, ox, oy, L.id, L.charting ? 1 : 0, ...all.map(t => stamp(t.L))].join("|");
  if (key !== stillKey || !still) {
    stillKey = key; still ||= document.createElement("canvas"); still.width = cv.width; still.height = cv.height;
    const g = still.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    g.drawImage(paperFor(W, H), 0, 0, W, H);
    const labels = [], title = !!tiles && all.length > 1;
    const seen = all.filter(t => { const [a, b] = at(t)(0, 0), [c, d] = at(t)(t.L.w, t.L.h); return c > 0 && d > 0 && a < W && b < H; }).sort((a, b) => (b.L === L) - (a.L === L));
    for (const t of seen) paintPlace(g, t.L, at(t), k, labels, { main: t.L === L, title });
    // past the edges of the area you're looking at: country nobody has charted yet
    if (tiles) for (const side of Object.keys(SIDES)) { if (past(L, side)) continue;
      const [a, b] = S(0, 0), [c, d] = S(L.w, L.h); if ((side === "east" || side === "west" ? d - b : c - a) < 80) continue; const mx = (a + c) / 2, my = (b + d) / 2; g.save(); g.translate(...{ north: [mx, b - 16], south: [mx, d + 16], west: [a - 16, my], east: [c + 16, my] }[side]); if (side === "west") g.rotate(-Math.PI / 2); if (side === "east") g.rotate(Math.PI / 2);
      g.font = "italic 12px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "rgba(61,34,11,0.65)"; g.fillText(side === "south" ? "▾ unexplored ▾" : "▴ unexplored ▴", 0, 0); g.restore(); }
    drawCompass(g, W - 40, 40, 24);
    const m = niceLen(70 / k); g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(18, H - 20); g.lineTo(18 + m * k, H - 20); g.stroke();
    g.font = "italic 11px Georgia, serif"; g.fillStyle = INK; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText(`${m} m · squares of ${L.cell} m`, 18, H - 31);
    if (L.charting) { g.font = "italic 15px Georgia, serif"; g.textAlign = "center"; g.fillText(`charting ${L.name}…`, W / 2, H / 2); }
  }
  const g = cv.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(still, 0, 0); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  // what the pointer is on
  const ht = hover && all.find(t => t.L === (hover.L || L));
  let name = null;
  if (ht) { const T = at(ht), M = ht.L; g.strokeStyle = "#9b1c12"; g.lineWidth = 2;
    if (hover.b) { const [a, b] = T(0, 0), [c, d] = T(M.w, M.h), t = 34; g.fillStyle = "rgba(155,28,18,0.22)"; hover.b === "north" ? g.fillRect(a, b - t, c - a, t) : hover.b === "south" ? g.fillRect(a, d, c - a, t) : hover.b === "west" ? g.fillRect(a - t, b, t, d - b) : g.fillRect(c, b, t, d - b); }
    else if (hover.e) arrow(g, ...T(hover.e.x, hover.e.y), hover.e.side, "#9b1c12");
    else if (hover.p) { const [x, y] = T(hover.p.x, hover.p.y); g.beginPath(); g.arc(x, y, 12, 0, 7); g.stroke(); name = [hover.p.name, x, y - 24]; }
    else if (hover.f) { const f = hover.f, [x, y] = T(f.x, f.y); g.setLineDash([4, 3]); g.strokeRect(x - 2, y - 2, f.w * k + 4, f.h * k + 4); g.setLineDash([]); name = [f.name, x + f.w * k / 2, y - 14 > 12 ? y - 14 : y + f.h * k + 14]; }
    else if (hover.cell && M.cell * k > 3) { const [a, b] = T(hover.cell[0] * M.cell, hover.cell[1] * M.cell); g.strokeRect(a, b, M.cell * k, M.cell * k); } }
  // where you chose to go
  if (target) { const [a, b] = S(...target); g.strokeStyle = "#9b1c12"; g.lineWidth = 2; g.setLineDash([4, 3]); g.beginPath(); g.arc(a, b, Math.max(8, L.cell * k * 0.6), 0, 7); g.stroke();
    const [ya, yb] = S(...me); g.strokeStyle = "rgba(155,28,18,0.6)"; g.setLineDash([6, 5]); g.beginPath(); g.moveTo(ya, yb); g.lineTo(a, b); g.stroke(); g.setLineDash([]); }
  // you (seen from outside: at the place you are inside)
  const [mx, my] = S(...me);
  if (facing != null) { const a = -Math.PI / 2 - facing, r = 46, q = g.createRadialGradient(mx, my, 4, mx, my, r); q.addColorStop(0, "rgba(155,28,18,0.5)"); q.addColorStop(1, "rgba(155,28,18,0)"); // the way you look in the 3D view
    g.fillStyle = q; g.beginPath(); g.moveTo(mx, my); g.arc(mx, my, r, a - 0.55, a + 0.55); g.closePath(); g.fill(); }
  g.lineWidth = 6; g.strokeStyle = "rgba(255,246,222,0.8)"; const cross = () => { g.beginPath(); g.moveTo(mx - 7, my - 7); g.lineTo(mx + 7, my + 7); g.moveTo(mx + 7, my - 7); g.lineTo(mx - 7, my + 7); g.stroke(); }; cross(); g.lineWidth = 3.5; g.strokeStyle = "#9b1c12"; cross();
  g.font = "bold italic 11px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 3; g.strokeStyle = "rgba(255,246,222,0.85)"; g.strokeText(here ? "you" : "you're in here", mx, my - 14); g.fillStyle = "#9b1c12"; g.fillText(here ? "you" : "you're in here", mx, my - 14);
  if (name) tagText(g, ...name);
  const hit = (px, py) => {
    const x = (px - ox) / k, y = (py - oy) / k, tol = 10 / k; if (!tiles) return hitTest(L, [x, y], tol);
    const e = L.exits.find(e => Math.hypot(e.x - x, e.y - y) < tol * 1.7); if (e) return { e, x: e.x, y: e.y, L };
    const on = all.find(t => x >= t.dx && y >= t.dy && x <= t.dx + t.L.w && y <= t.dy + t.L.h);
    if (on) { const h = hitTest(on.L, [x - on.dx, y - on.dy], tol, false); return h && { ...h, L: on.L }; }
    // off every charted area: over the nearest edge
    const near = all.map(t => { const a = x - t.dx, b = y - t.dy, over = [["west", -a], ["east", a - t.L.w], ["north", -b], ["south", b - t.L.h]].sort((p, q) => q[1] - p[1])[0]; return { t, a, b, side: over[0], d: Math.hypot(Math.max(0, -a, a - t.L.w), Math.max(0, -b, b - t.L.h)) }; }).sort((p, q) => p.d - q.d)[0];
    if (near.d > Math.max(near.t.L.w, near.t.L.h) * 0.5 && near.d * k > 45) return null;
    return { b: near.side, L: near.t.L, x: clamp(near.a, 0, near.t.L.w), y: clamp(near.b, 0, near.t.L.h) };
  };
  return { k, toScreen: S, hit };
}
function hitTest(L, [x, y], tol, exits = true) {
  if (x < -tol * 2 || y < -tol * 2 || x > L.w + tol * 2 || y > L.h + tol * 2) return null;
  const e = exits && L.exits.find(e => Math.hypot(e.x - x, e.y - y) < tol * 2.2); if (e) return { e, x: e.x, y: e.y };
  const p = [...L.people, ...L.items].filter(p => p.seen).find(p => Math.hypot(p.x - x, p.y - y) < tol * 1.3); if (p) return { p, x: p.x, y: p.y };
  const fs = L.features.filter(f => (!f.hidden || f.revealed) && !["road", "field"].includes(f.kind) && !(f.kind === "wall" && Math.min(f.w, f.h) > 5) && x >= f.x && x <= f.x + f.w && y >= f.y && y <= f.y + f.h).sort((a, b) => a.w * a.h - b.w * b.h);
  const cx = clamp(Math.floor(x / L.cell), 0, Math.ceil(L.w / L.cell) - 1), cy = clamp(Math.floor(y / L.cell), 0, Math.ceil(L.h / L.cell) - 1);
  return { f: fs[0] || null, cell: [cx, cy], x: clamp((cx + 0.5) * L.cell, 0, L.w), y: clamp((cy + 0.5) * L.cell, 0, L.h), road: L.features.find(f => f.kind === "road" && x >= f.x && x <= f.x + f.w && y >= f.y && y <= f.y + f.h) };
}

// ---------------------------------------------------------------- a map without the AI: when its plan comes back empty or never comes, you still get a real place
const SKETCH = { area: ["old cottage", "stone hut", "farmhouse", "abandoned house", "small barn"], building: ["main room", "back room", "store room"] };
export function sketch(kind, w, h, rnd = Math.random) {
  const R = (a, b) => a + rnd() * (b - a), pick = a => a[Math.floor(rnd() * a.length)], f = [], put = (name, kind, x, y, fw, fh, more = {}) => f.push({ name, kind, x, y, w: fw, h: fh, enterable: false, hidden: false, note: "", ...more });
  let exits = [{ name: "the way back", side: "south", pos: 0.5 }];
  if (kind === "area") {
    const ry = R(0.35, 0.65) * h, rx = R(0.35, 0.65) * w; put("old road", "road", 0, ry - 2, w, 4); put("narrow path", "road", rx - 1.5, 0, 3, h);
    exits = [{ name: "old road west", side: "west", pos: ry / h }, { name: "old road east", side: "east", pos: ry / h }, { name: "path north", side: "north", pos: rx / w }, { name: "path south", side: "south", pos: rx / w }];
    const names = [...SKETCH.area].sort(() => rnd() - 0.5); for (let i = 0; i < 3; i++) { const bw = R(8, 14), bh = R(6, 11), left = i % 2, top = i < 2; put(names[i], "building", left ? R(4, Math.max(5, rx - bw - 5)) : R(rx + 5, Math.max(rx + 6, w - bw - 4)), top ? Math.max(3, ry - bh - R(4, 12)) : Math.min(h - bh - 3, ry + R(4, 12)), bw, bh, { enterable: true }); }
    put("pond", "water", R(0.05, 0.7) * w, R(0.72, 0.8) * h, R(0.12, 0.22) * w, R(0.1, 0.16) * h); put("wild meadow", "field", R(0.05, 0.6) * w, R(0.05, 0.12) * h, 0.3 * w, 0.18 * h); put("old well", "landmark", rx + 4, ry + 4, 2, 2);
    for (let i = 0; i < 9; i++) { const s = R(4, 8); put(pick(["oak tree", "pine tree", "birch tree", "thorn bush"]), "tree", R(0.02, 0.92) * w, (i % 2 ? R(0.02, 0.28) : R(0.68, 0.9)) * h, s, s); } for (let i = 0; i < 3; i++) put("mossy boulder", "rock", R(0.05, 0.9) * w, R(0.1, 0.9) * h, 3, 2.5);
  } else if (kind === "cave") { put("dark pool", "water", 0.55 * w, 0.2 * h, 0.3 * w, 0.25 * h); for (let i = 0; i < 6; i++) put(pick(["rubble", "stalagmites", "boulder"]), "rock", R(0.05, 0.85) * w, R(0.05, 0.85) * h, R(0.6, 1.8), R(0.6, 1.6)); }
  else { put("wooden table", "furniture", 0.4 * w, 0.4 * h, Math.min(2, w * 0.3), Math.min(1, h * 0.2)); put("old chest", "container", 0.06 * w, 0.08 * h, 1, 0.6); put("shelf", "furniture", 0.55 * w, 0.02 * h, Math.min(2, w * 0.3), 0.4); put("fireplace", "furniture", 0.02 * w, 0.4 * h, 0.6, Math.min(1.5, h * 0.3)); put("bench", "furniture", 0.6 * w, 0.8 * h, Math.min(1.6, w * 0.3), 0.4); }
  return { name: "", kind, width_m: w, height_m: h, ground: "", start: { x: w / 2, y: h * 0.85 }, features: f, people: [], items: kind === "area" ? [{ name: "fallen branch", emoji: "🪵", x: 0.5 * w, y: 0.3 * h, stealable: false, weight_kg: 1.5 }, { name: "wild berries", emoji: "🫐", x: 0.25 * w, y: 0.7 * h, stealable: false, weight_kg: 0.1 }] : [], exits };
}
// tidy the AI's plan of an outdoor area: made w × h if the map needs that, no "ground" lying over everything, buildings not piled on top of each other
export function tidyArea(L, w, h) {
  const n = v => Number(v) || 0, W = n(L.width_m) || w || 100, H = n(L.height_m) || h || 80, sx = (w || W) / W, sy = (h || H) / H, wide = new Set(["road", "water", "field", "wall"]);
  const mv = o => ({ ...o, x: n(o.x) * sx, y: n(o.y) * sy }), TW = w || W, TH = h || H;
  const fs = (L.features || []).filter(f => n(f.w) > 0 && n(f.h) > 0).map(f => wide.has(f.kind) ? { ...mv(f), w: n(f.w) * sx, h: n(f.h) * sy } : { ...mv(f), w: Math.min(n(f.w), TW * 0.4), h: Math.min(n(f.h), TH * 0.4) }).filter(f => f.w * f.h < TW * TH * (f.kind === "water" || f.kind === "field" ? 0.8 : 0.5));
  const solid = fs.filter(f => ["building", "stall", "container", "landmark", "tree", "rock"].includes(f.kind)).sort((a, b) => b.w * b.h - a.w * a.h), done = [];
  const hits = (f, x, y) => done.some(o => x < o.x + o.w + 0.5 && x + f.w + 0.5 > o.x && y < o.y + o.h + 0.5 && y + f.h + 0.5 > o.y);
  for (const f of solid) { const inside = (x, y) => x >= 0 && y >= 0 && x + f.w <= TW && y + f.h <= TH;
    f.x = clamp(f.x, 0, TW - f.w); f.y = clamp(f.y, 0, TH - f.h); look: if (hits(f, f.x, f.y)) for (let r = 3; r < Math.max(TW, TH); r += 3) for (let i = 0; i < 12; i++) { const x = f.x + Math.cos(i * Math.PI / 6) * r, y = f.y + Math.sin(i * Math.PI / 6) * r; if (inside(x, y) && !hits(f, x, y)) { f.x = x; f.y = y; break look; } }
    done.push(f); }
  return { ...L, width_m: TW, height_m: TH, features: fs, people: (L.people || []).map(mv), items: (L.items || []).map(mv), start: mv(L.start || {}) };
}
const niceLen = v => { const p = 10 ** Math.floor(Math.log10(v)); return [1, 2, 5, 10].map(f => f * p).find(x => x >= v) || v; };
export function drawCompass(g, x, y, r) {
  g.save(); g.translate(x, y); g.strokeStyle = "rgba(61,34,11,0.8)"; g.fillStyle = "rgba(61,34,11,0.85)"; g.lineWidth = 1;
  g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, r * 0.75, 0, 7); g.stroke();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, L = i % 2 ? r * 0.55 : r; g.beginPath(); g.moveTo(Math.sin(a) * L, -Math.cos(a) * L); g.lineTo(Math.sin(a + 0.3) * 5, -Math.cos(a + 0.3) * 5); g.lineTo(Math.sin(a - 0.3) * 5, -Math.cos(a - 0.3) * 5); g.closePath(); i === 0 ? g.fill() : g.stroke(); }
  g.font = "bold 11px Georgia, serif"; g.textAlign = "center"; g.fillText("N", 0, -r - 7); g.restore();
}
