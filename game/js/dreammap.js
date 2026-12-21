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
  const items = (L.items || []).slice(0, 20).map(p => { const [x, y] = inside(p.x, p.y); return { name: String(p.name || "thing").slice(0, 40), emoji: p.emoji || "📦", x, y, stealable: !!p.stealable, weight_kg: Math.max(0, num(p.weight_kg)), seen: false }; });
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
export const findFeature = (L, name) => L.features.find(f => low(f.name) === low(name)) || L.features.find(f => low(name) && (low(f.name).includes(low(name)) || low(name).includes(low(f.name))));
export function findAnything(L, name) {
  if (!name) return null;
  const f = findFeature(L, name); if (f) return { x: f.x + f.w / 2, y: f.y + f.h / 2, f };
  const p = [...L.people, ...L.items].find(p => low(p.name) === low(name)) || [...L.people, ...L.items].find(p => low(p.name).includes(low(name)) || low(name).includes(low(p.name)));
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
const INK = "#3d220b";
const FILL = { building: "rgba(160,110,60,0.5)", stall: "rgba(176,82,48,0.5)", room: "rgba(255,246,222,0.55)", corridor: "rgba(240,228,200,0.55)", door: "rgba(120,50,30,0.85)", stairs: "rgba(150,120,80,0.5)",
  furniture: "rgba(120,78,40,0.55)", container: "rgba(140,90,40,0.6)", tree: "rgba(90,110,50,0.45)", water: "rgba(70,110,140,0.4)", road: "rgba(150,110,60,0.32)", wall: "rgba(60,40,20,0.8)",
  rock: "rgba(120,115,105,0.55)", landmark: "rgba(140,100,60,0.4)", field: "rgba(130,150,70,0.22)", secret: "rgba(150,40,30,0.25)" };
const ORDER = ["field", "water", "road", "corridor", "room", "building", "wall", "stall", "stairs", "door", "furniture", "container", "rock", "tree", "landmark", "secret"];

// returns the view (for clicks): { k, toWorld, hit(px,py) }
export function drawLayer(cv, L, { hover, target, pan = [0, 0], zoom = 1, here = true, facing = null, beyond = null } = {}) {
  const dpr = devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight; if (!W || !H || !L) return null;
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  const g = cv.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  if (paperSize !== W + "x" + H) { paper = paperTexture(W, H); paperSize = W + "x" + H; } g.drawImage(paper, 0, 0, W, H);
  const k = Math.min((W - (beyond ? 110 : 70)) / L.w, (H - (beyond ? 96 : 56)) / L.h) * zoom, ox = W / 2 - L.w * k / 2 + pan[0], oy = H / 2 - L.h * k / 2 + pan[1] + 6;
  const S = (x, y) => [ox + x * k, oy + y * k];
  // the ground of this place, and its grid of squares
  const [gx, gy] = S(0, 0);
  g.fillStyle = L.kind === "cave" ? "rgba(90,70,50,0.18)" : L.kind === "area" ? "rgba(255,248,225,0.22)" : "rgba(255,248,225,0.4)"; g.fillRect(gx, gy, L.w * k, L.h * k);
  g.strokeStyle = "rgba(90,60,25,0.13)"; g.lineWidth = 1; g.beginPath();
  for (let x = 0; x <= L.w + 0.01; x += L.cell) { const [a, b] = S(x, 0); g.moveTo(a, b); g.lineTo(a, b + L.h * k); }
  for (let y = 0; y <= L.h + 0.01; y += L.cell) { const [a, b] = S(0, y); g.moveTo(a, b); g.lineTo(a + L.w * k, b); }
  g.stroke();
  g.strokeStyle = INK; g.lineWidth = L.kind === "area" ? 1.5 : 3.5; g.strokeRect(gx, gy, L.w * k, L.h * k);
  // past the edges: the next place over (its name once you know it), and you can always go there
  if (beyond) for (const side of Object.keys(SIDES)) {
    const known = beyond[side], on = hover?.b === side, [x0, y0] = S(0, 0), [x1, y1] = S(L.w, L.h), cx = clamp((x0 + x1) / 2, 90, W - 90), cy = clamp((y0 + y1) / 2, 60, H - 60), t = 34;
    if (on) { g.fillStyle = "rgba(155,28,18,0.2)"; side === "north" ? g.fillRect(x0, y0 - t, x1 - x0, t) : side === "south" ? g.fillRect(x0, y1, x1 - x0, t) : side === "west" ? g.fillRect(x0 - t, y0, t, y1 - y0) : g.fillRect(x1, y0, t, y1 - y0); }
    g.save(); g.translate(...{ north: [cx, y0 - 16], south: [cx, y1 + 16], west: [x0 - 16, cy], east: [x1 + 16, cy] }[side]); if (side === "west") g.rotate(-Math.PI / 2); if (side === "east") g.rotate(Math.PI / 2);
    g.font = `italic ${known || on ? "bold " : ""}12px Georgia, serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = on ? "#9b1c12" : known ? INK : "rgba(61,34,11,0.6)";
    g.fillText(side === "south" ? `▾ ${known || "unexplored"} ▾` : `▴ ${known || "unexplored"} ▴`, 0, 0, side === "north" || side === "south" ? Math.max(120, x1 - x0) : Math.max(100, y1 - y0)); g.restore();
  }
  // everything in it
  const vis = L.features.filter(f => !f.hidden || f.revealed).sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind) || b.w * b.h - a.w * a.h);
  for (const f of vis) {
    const [x, y] = S(f.x, f.y), w = Math.max(2, f.w * k), h = Math.max(2, f.h * k);
    g.fillStyle = FILL[f.kind] || FILL.landmark; g.strokeStyle = INK; g.lineWidth = 1.2; g.setLineDash([]);
    if (f.kind === "tree" || f.kind === "rock") { g.beginPath(); g.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, 7); g.fill(); g.stroke(); }
    else {
      g.fillRect(x, y, w, h);
      if (["building", "room", "corridor", "stall", "wall"].includes(f.kind)) { g.lineWidth = f.kind === "building" || f.kind === "room" ? 2.2 : 1.4; g.strokeRect(x, y, w, h); }
      if (f.kind === "building") { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.strokeStyle = "rgba(61,34,11,0.25)"; g.lineWidth = 1; g.beginPath(); for (let d = -h; d < w; d += 7) { g.moveTo(x + d, y + h); g.lineTo(x + d + h, y); } g.stroke(); g.restore(); }
      if (f.kind === "stall") { g.strokeStyle = "rgba(255,240,210,0.7)"; g.lineWidth = 2; g.beginPath(); for (let d = 4; d < w; d += 6) { g.moveTo(x + d, y); g.lineTo(x + d, y + h); } g.stroke(); }
      if (f.kind === "stairs") { g.strokeStyle = INK; g.lineWidth = 1; g.beginPath(); for (let d = 3; d < h; d += 4) { g.moveTo(x, y + d); g.lineTo(x + w, y + d); } g.stroke(); }
      if (f.kind === "secret") { g.strokeStyle = "#9b1c12"; g.lineWidth = 2; g.setLineDash([4, 3]); g.strokeRect(x, y, w, h); g.setLineDash([]); }
      if (f.kind === "water") { g.strokeStyle = "rgba(40,70,100,0.5)"; g.lineWidth = 1; g.beginPath(); for (let d = 6; d < h; d += 8) { for (let e = 0; e < w; e += 10) { g.moveTo(x + e, y + d); g.quadraticCurveTo(x + e + 2.5, y + d - 3, x + e + 5, y + d); } } g.stroke(); }
    }
    if (f.enterable) { g.fillStyle = "#9b1c12"; g.font = "bold 11px Georgia, serif"; g.textAlign = "right"; g.textBaseline = "top"; g.fillText("⤵", x + w - 2, y + 1); }
    if (hover?.f === f) { g.strokeStyle = "#9b1c12"; g.lineWidth = 2; g.setLineDash([4, 3]); g.strokeRect(x - 2, y - 2, w + 4, h + 4); g.setLineDash([]); }
  }
  const cw = L.cell * k;
  // names and icons on top
  g.textAlign = "center"; g.textBaseline = "middle";
  for (const f of vis) {
    const [x, y] = S(f.x + f.w / 2, f.y + f.h / 2), w = f.w * k, h = f.h * k, big = w > 46 && h > 16, named = big || ["building", "stall", "room"].includes(f.kind) && w > 14;
    if (ICON[f.kind] && (w < 46 || f.kind !== "building")) { g.font = `${Math.max(10, Math.min(18, Math.min(w, h) * 0.8))}px serif`; g.filter = "sepia(1) saturate(1.5) brightness(0.85)"; g.fillText(ICON[f.kind], x, y - (big ? 7 : 0)); g.filter = "none"; }
    if (named || hover?.f === f) { g.font = `italic ${f.kind === "building" || f.kind === "room" ? "bold " : ""}${big || hover?.f === f ? 12 : 10}px Georgia, serif`; g.fillStyle = INK; g.fillText(f.name, x, big && ICON[f.kind] && f.kind !== "building" ? y + 8 : y, Math.max(w, 90)); }
  }
  // the ways out, at the edges
  for (const e of L.exits) {
    const [x, y] = S(e.x, e.y), a = { north: -Math.PI / 2, south: Math.PI / 2, east: 0, west: Math.PI }[e.side];
    g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = hover?.e === e ? "#9b1c12" : INK; g.beginPath(); g.moveTo(14, 0); g.lineTo(2, -7); g.lineTo(2, 7); g.closePath(); g.fill(); g.restore();
    g.font = "italic 12px Georgia, serif"; g.fillStyle = INK; g.textAlign = e.side === "east" ? "right" : e.side === "west" ? "left" : "center";
    g.fillText(e.name, x + (e.side === "east" ? -6 : e.side === "west" ? 6 : 0), y + (e.side === "north" ? 12 : e.side === "south" ? -12 : -14));
  }
  g.textAlign = "center";
  // people and loose things you have been close enough to see
  for (const p of L.items) if (p.seen) { const [x, y] = S(p.x, p.y); g.font = "15px serif"; g.fillText(p.emoji, x, y); if (p.stealable) { g.strokeStyle = "#ff3b30"; g.lineWidth = 2; g.strokeRect(x - 9, y - 9, 18, 18); } if (hover?.p === p) { g.font = "italic 12px Georgia, serif"; g.fillStyle = INK; g.fillText(p.name, x, y - 15); } }
  for (const p of L.people) if (p.seen) { const [x, y] = S(p.x, p.y); g.fillStyle = "rgba(255,250,235,0.9)"; g.strokeStyle = INK; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); g.stroke();
    g.font = "12px serif"; g.fillStyle = INK; g.fillText("🧑", x, y + 1); g.font = "italic 11px Georgia, serif"; g.fillText(p.name, x, y + 17); }
  // the square under the pointer, and where you chose to go
  if (hover?.cell && !hover.f && !hover.p && !hover.e) { const [a, b] = S(hover.cell[0] * L.cell, hover.cell[1] * L.cell); g.strokeStyle = "rgba(155,28,18,0.7)"; g.lineWidth = 2; g.strokeRect(a, b, cw, cw); }
  if (target) { const [a, b] = S(...target); g.strokeStyle = "#9b1c12"; g.lineWidth = 2; g.setLineDash([4, 3]); g.beginPath(); g.arc(a, b, Math.max(8, cw * 0.6), 0, 7); g.stroke(); g.setLineDash([]);
    if (here) { const [ya, yb] = S(...L.you); g.strokeStyle = "rgba(155,28,18,0.6)"; g.setLineDash([6, 5]); g.beginPath(); g.moveTo(ya, yb); g.lineTo(a, b); g.stroke(); g.setLineDash([]); } }
  // you (on an outer layer: the place you are inside)
  if (facing != null) { const [x, y] = S(...L.you), a = -Math.PI / 2 - facing, r = 46, q = g.createRadialGradient(x, y, 4, x, y, r); q.addColorStop(0, "rgba(155,28,18,0.5)"); q.addColorStop(1, "rgba(155,28,18,0)"); // the way you look in the 3D view
    g.fillStyle = q; g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, a - 0.55, a + 0.55); g.closePath(); g.fill(); }
  { const [x, y] = S(...L.you); g.strokeStyle = "#9b1c12"; g.lineWidth = 3.5; g.beginPath(); g.moveTo(x - 7, y - 7); g.lineTo(x + 7, y + 7); g.moveTo(x + 7, y - 7); g.lineTo(x - 7, y + 7); g.stroke();
    g.font = "bold italic 11px Georgia, serif"; g.fillStyle = "#9b1c12"; g.fillText(here ? "you" : "you're in here", x, y - 14); }
  drawCompass(g, W - 40, 40, 24);
  { const m = niceLen(70 / k); g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(18, H - 20); g.lineTo(18 + m * k, H - 20); g.stroke();
    g.font = "italic 11px Georgia, serif"; g.fillStyle = INK; g.textAlign = "left"; g.fillText(`${m} m · squares of ${L.cell} m`, 18, H - 31); }
  if (L.charting) { g.font = "italic 15px Georgia, serif"; g.fillStyle = INK; g.textAlign = "center"; g.fillText(`charting ${L.name}…`, W / 2, H / 2); }
  const toWorld = (px, py) => [(px - ox) / k, (py - oy) / k];
  return { k, toWorld, toScreen: S, hit: (px, py) => hitTest(L, toWorld(px, py), 10 / k, beyond) };
}
function hitTest(L, [x, y], tol, beyond) {
  const e = L.exits.find(e => Math.hypot(e.x - x, e.y - y) < tol * 2.2); if (e) return { e, x: e.x, y: e.y };
  if (beyond) { const past = [["west", -x], ["east", x - L.w], ["north", -y], ["south", y - L.h]].sort((a, b) => b[1] - a[1])[0]; if (past[1] > tol * 0.3) return { b: past[0], x: clamp(x, 0, L.w), y: clamp(y, 0, L.h) }; }
  if (x < -tol * 2 || y < -tol * 2 || x > L.w + tol * 2 || y > L.h + tol * 2) return null;
  const p = [...L.people, ...L.items].filter(p => p.seen).find(p => Math.hypot(p.x - x, p.y - y) < tol * 1.3); if (p) return { p, x: p.x, y: p.y };
  const fs = L.features.filter(f => (!f.hidden || f.revealed) && !["road", "field"].includes(f.kind) && x >= f.x && x <= f.x + f.w && y >= f.y && y <= f.y + f.h).sort((a, b) => a.w * a.h - b.w * b.h);
  const cx = clamp(Math.floor(x / L.cell), 0, Math.ceil(L.w / L.cell) - 1), cy = clamp(Math.floor(y / L.cell), 0, Math.ceil(L.h / L.cell) - 1);
  return { f: fs[0] || null, cell: [cx, cy], x: clamp((cx + 0.5) * L.cell, 0, L.w), y: clamp((cy + 0.5) * L.cell, 0, L.h), road: L.features.find(f => f.kind === "road" && x >= f.x && x <= f.x + f.w && y >= f.y && y <= f.y + f.h) };
}
const niceLen = v => { const p = 10 ** Math.floor(Math.log10(v)); return [1, 2, 5, 10].map(f => f * p).find(x => x >= v) || v; };
function drawCompass(g, x, y, r) {
  g.save(); g.translate(x, y); g.strokeStyle = "rgba(61,34,11,0.8)"; g.fillStyle = "rgba(61,34,11,0.85)"; g.lineWidth = 1;
  g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, r * 0.75, 0, 7); g.stroke();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, L = i % 2 ? r * 0.55 : r; g.beginPath(); g.moveTo(Math.sin(a) * L, -Math.cos(a) * L); g.lineTo(Math.sin(a + 0.3) * 5, -Math.cos(a + 0.3) * 5); g.lineTo(Math.sin(a - 0.3) * 5, -Math.cos(a - 0.3) * 5); g.closePath(); i === 0 ? g.fill() : g.stroke(); }
  g.font = "bold 11px Georgia, serif"; g.textAlign = "center"; g.fillText("N", 0, -r - 7); g.restore();
}
