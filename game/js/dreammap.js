// Dreamwalk's map: an old parchment chart that grows as you explore.
// Places are nodes in metres (north = up). The story AI names the ways on from where you stand ("exits": a path ahead,
// the inn to the left…); they show as faint marks you can click. Where you have been is inked in.
const DIRS = { ahead: 0, "ahead-right": 45, right: 90, "behind-right": 135, behind: 180, "behind-left": -135, left: -90, "ahead-left": -45 };
export const DIR_NAMES = Object.keys(DIRS);
const ICON = { path: "🥾", building: "🏠", landmark: "⛰️", area: "🌲", door: "🚪", water: "🌊", person: "👤", here: "✖" };
const rad = d => d * Math.PI / 180;

export function newMap() { return { nodes: { n0: { id: "n0", name: "Start", kind: "area", x: 0, y: 0, visited: true } }, edges: [], cur: "n0", heading: 0, next: 1, trail: [] }; }

// where something "ahead-left, 40 m" is, from the current spot and facing
export function placeFrom(map, direction, dist) {
  const c = map.nodes[map.cur], a = map.heading + rad(DIRS[direction] ?? 0), d = Math.max(4, Math.min(2000, Number(dist) || 30));
  return { x: c.x + Math.sin(a) * d, y: c.y - Math.cos(a) * d };
}
const linked = (map, a, b) => map.edges.some(([p, q]) => (p === a && q === b) || (p === b && q === a));
function link(map, a, b) { if (a !== b && !linked(map, a, b)) map.edges.push([a, b]); }
function addNode(map, n) { const id = "n" + map.next++; map.nodes[id] = { id, visited: false, ...n }; return id; }
const near = (map, x, y, r) => Object.values(map.nodes).find(n => Math.hypot(n.x - x, n.y - y) < r);

// the AI's list of ways on from here: replace the old unvisited ones around you
export function setExits(map, exits) {
  const cur = map.cur;
  for (const n of Object.values(map.nodes)) if (!n.visited && n.from === cur) { delete map.nodes[n.id]; map.edges = map.edges.filter(e => !e.includes(n.id)); }
  for (const e of (exits || []).slice(0, 7)) {
    const p = placeFrom(map, e.direction, e.distance_m);
    const same = Object.values(map.nodes).find(n => n.id !== cur && n.name.toLowerCase() === String(e.name).toLowerCase() && Math.hypot(n.x - p.x, n.y - p.y) < 150) || Object.values(map.nodes).find(n => n.id !== cur && Math.hypot(n.x - p.x, n.y - p.y) < Math.min(6, (Number(e.distance_m) || 30) * 0.4));
    if (same) { link(map, cur, same.id); continue; }
    const id = addNode(map, { name: e.name, kind: e.kind || "path", x: p.x, y: p.y, from: cur, dir: e.direction });
    link(map, cur, id);
  }
}
// you arrived somewhere: at a chosen mark, or wherever the story took you
export function arrive(map, { nodeId, place, moved_m, kind }) {
  const prev = map.nodes[map.cur];
  let id = nodeId && map.nodes[nodeId] ? nodeId : null;
  if (!id && moved_m > 5) { const p = placeFrom(map, "ahead", moved_m); const n = near(map, p.x, p.y, 10); id = n ? n.id : addNode(map, { name: place, kind: kind || "area", x: p.x, y: p.y }); }
  if (!id) { if (place) prev.name = place; return; }
  const n = map.nodes[id];
  if (n.x !== prev.x || n.y !== prev.y) map.heading = Math.atan2(n.x - prev.x, -(n.y - prev.y));
  link(map, prev.id, id); n.visited = true; if (place) n.name = place; map.trail.push([prev.x, prev.y, n.x, n.y]); map.cur = id;
}
// a click on open ground: which way, how far
export function directionTo(map, x, y) {
  const c = map.nodes[map.cur], a = Math.atan2(x - c.x, -(y - c.y)) - map.heading;
  let deg = ((a * 180 / Math.PI) % 360 + 540) % 360 - 180;
  const name = Object.entries(DIRS).sort((p, q) => Math.abs(((p[1] - deg + 540) % 360) - 180) - Math.abs(((q[1] - deg + 540) % 360) - 180))[0][0];
  return { direction: name === "ahead" ? "straight ahead" : name.replace("-", " and "), dist: Math.round(Math.hypot(x - c.x, y - c.y)) };
}

// ---------------------------------------------------------------- drawing: an old pirate-style chart
let paper = null;
function paperTexture(w, h) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d");
  const grd = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.2, w / 2, h / 2, Math.max(w, h) * 0.75);
  grd.addColorStop(0, "#efdfb4"); grd.addColorStop(0.6, "#e2c88f"); grd.addColorStop(1, "#a97c45");
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
  for (let i = 0; i < w * h / 60; i++) { g.fillStyle = `rgba(${90 + Math.random() * 60},${60 + Math.random() * 40},20,${Math.random() * 0.06})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2); }
  for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(120,80,30,${0.03 + Math.random() * 0.05})`; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 20 + Math.random() * 70, 0, 7); g.fill(); } // stains
  g.strokeStyle = "rgba(90,60,25,0.12)"; g.lineWidth = 1; // folds
  g.beginPath(); g.moveTo(w / 3, 0); g.lineTo(w / 3 + 4, h); g.moveTo(2 * w / 3, 0); g.lineTo(2 * w / 3 - 3, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2 + 3); g.stroke();
  // burnt, torn edge
  g.globalCompositeOperation = "destination-in"; g.fillStyle = "#000"; g.beginPath();
  const pts = [], m = 7; for (let i = 0; i <= 60; i++) { const t = i / 60; pts.push([t * w, m + Math.random() * 5]); } for (let i = 0; i <= 30; i++) pts.push([w - m - Math.random() * 5, i / 30 * h]);
  for (let i = 60; i >= 0; i--) pts.push([i / 60 * w, h - m - Math.random() * 5]); for (let i = 30; i >= 0; i--) pts.push([m + Math.random() * 5, i / 30 * h]);
  g.moveTo(...pts[0]); for (const p of pts) g.lineTo(...p); g.closePath(); g.fill(); g.globalCompositeOperation = "source-over";
  return c;
}
export function drawMap(cv, map, { pending, hover, pan = [0, 0], zoom = 1 } = {}) {
  const dpr = devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return null;
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); paper = null; }
  const g = cv.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  paper ||= paperTexture(W, H); g.drawImage(paper, 0, 0, W, H);
  // view: fit the places near you
  const c = map.nodes[map.cur], nodes = Object.values(map.nodes).filter(n => Math.hypot(n.x - c.x, n.y - c.y) < 600);
  let dx = 12, dy = 12; for (const n of nodes) { dx = Math.max(dx, Math.abs(n.x - c.x)); dy = Math.max(dy, Math.abs(n.y - c.y)); }
  const nearest = Math.min(...nodes.filter(n => n !== c).map(n => Math.hypot(n.x - c.x, n.y - c.y)), 1e9);
  const k = Math.max(Math.min((W / 2 - 70) / dx, (H / 2 - 40) / dy, 8), Math.min(110 / nearest, 12)) * zoom, ox = W / 2 - c.x * k + pan[0], oy = H / 2 - c.y * k + pan[1];
  const view = { k, ox, oy, toWorld: (px, py) => [(px - ox) / k, (py - oy) / k] }, S = (x, y) => [ox + x * k, oy + y * k];
  // explored ground is clearer; the unknown stays faded
  g.fillStyle = "rgba(255,248,225,0.22)";
  for (const n of Object.values(map.nodes)) if (n.visited) { const [x, y] = S(n.x, n.y); g.beginPath(); g.arc(x, y, Math.max(26, 30 * k), 0, 7); g.fill(); }
  // ink paths
  g.lineCap = "round";
  for (const [a, b] of map.edges) {
    const A = map.nodes[a], B = map.nodes[b]; if (!A || !B) continue;
    const [x1, y1] = S(A.x, A.y), [x2, y2] = S(B.x, B.y), done = A.visited && B.visited;
    g.strokeStyle = done ? "rgba(92,52,18,0.85)" : "rgba(92,52,18,0.45)"; g.lineWidth = done ? 2.4 : 1.6; g.setLineDash(done ? [7, 5] : [3, 6]);
    const mx = (x1 + x2) / 2 + (y2 - y1) * 0.08, my = (y1 + y2) / 2 - (x2 - x1) * 0.08; // a little wobble, hand drawn
    g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo(mx, my, x2, y2); g.stroke();
  }
  g.setLineDash([]);
  // places
  g.textAlign = "center"; g.textBaseline = "middle";
  const hits = [];
  for (const n of Object.values(map.nodes)) {
    const [x, y] = S(n.x, n.y), isCur = n.id === map.cur, sel = pending?.nodeId === n.id, hov = hover === n.id;
    g.globalAlpha = n.visited || isCur ? 1 : 0.75;
    g.filter = "sepia(1) saturate(1.6) brightness(0.85)"; g.font = `${isCur ? 18 : 16}px serif`;
    if (!isCur) g.fillText(ICON[n.kind] || "✦", x, y);
    g.filter = "none";
    if (isCur) { g.strokeStyle = "#9b1c12"; g.lineWidth = 3.5; g.beginPath(); g.moveTo(x - 7, y - 7); g.lineTo(x + 7, y + 7); g.moveTo(x + 7, y - 7); g.lineTo(x - 7, y + 7); g.stroke(); }
    if (sel || hov) { g.strokeStyle = sel ? "#9b1c12" : "rgba(92,52,18,0.8)"; g.lineWidth = 2; g.setLineDash([4, 3]); g.beginPath(); g.arc(x, y, 15, 0, 7); g.stroke(); g.setLineDash([]); }
    g.font = `italic ${isCur ? "bold " : ""}13px Georgia, serif`; g.fillStyle = n.visited || isCur ? "#3d220b" : "rgba(61,34,11,0.7)";
    g.fillText((n.visited || isCur ? n.name : n.name + " ?") + (n.sub ? " ⤵" : ""), x, y + 17);
    g.globalAlpha = 1;
    if (!isCur) hits.push({ id: n.id, x, y });
  }
  // the way you face
  { const [x, y] = S(c.x, c.y); g.strokeStyle = "rgba(155,28,18,0.7)"; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(map.heading) * 26, y - Math.cos(map.heading) * 26); g.stroke(); }
  // the chosen spot on open ground
  if (pending?.ground) { const [x, y] = S(...pending.ground); g.strokeStyle = "#9b1c12"; g.lineWidth = 2; g.setLineDash([4, 3]); g.beginPath(); g.arc(x, y, 10, 0, 7); g.stroke(); g.setLineDash([]); }
  compass(g, W - 44, 44, 28);
  // scale bar
  { const m = niceLen(80 / k); g.strokeStyle = "#3d220b"; g.lineWidth = 2; g.beginPath(); g.moveTo(18, H - 22); g.lineTo(18 + m * k, H - 22); g.stroke();
    g.font = "italic 11px Georgia, serif"; g.fillStyle = "#3d220b"; g.textAlign = "left"; g.fillText(`${m} m`, 18, H - 34); }
  view.hits = hits;
  return view;
}
const niceLen = v => { const p = 10 ** Math.floor(Math.log10(v)); return [1, 2, 5, 10].map(f => f * p).find(x => x >= v) || v; };
function compass(g, x, y, r) {
  g.save(); g.translate(x, y); g.strokeStyle = "rgba(61,34,11,0.8)"; g.fillStyle = "rgba(61,34,11,0.85)"; g.lineWidth = 1;
  g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, r * 0.75, 0, 7); g.stroke();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, L = i % 2 ? r * 0.55 : r; g.beginPath(); g.moveTo(Math.sin(a) * L, -Math.cos(a) * L); g.lineTo(Math.sin(a + 0.3) * 5, -Math.cos(a + 0.3) * 5); g.lineTo(Math.sin(a - 0.3) * 5, -Math.cos(a - 0.3) * 5); g.closePath(); i === 0 ? g.fill() : g.stroke(); }
  g.font = "bold 11px Georgia, serif"; g.textAlign = "center"; g.fillText("N", 0, -r - 7); g.restore();
}
// a place by name on this map (made beside where you stand if it isn't there yet)
export function ensureNode(map, name, kind = "building") {
  const low = String(name).toLowerCase();
  let n = Object.values(map.nodes).find(n => n.name.toLowerCase() === low);
  if (!n) { const p = placeFrom(map, "ahead", 12); n = map.nodes[addNode(map, { name, kind, x: p.x, y: p.y, from: map.cur, dir: "ahead" })]; map.edges.push([map.cur, n.id]); }
  return n;
}
