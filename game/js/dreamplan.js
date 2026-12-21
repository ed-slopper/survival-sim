// AI RPG: from a map layer (boxes the AI laid out) to a floor plan you can build and walk in.
// The AI's rooms rarely line up exactly and often have no doors, so walls that nearly touch become one wall, doors are
// put into the nearest wall, and any part you couldn't reach on foot gets a doorway.

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const DOOR_W = 1.15, WALL_T = 0.16;
export const shown = f => !f.hidden || f.revealed;

export function floorPlan(L) {
  const rooms = L.features.filter(f => f.kind === "room" && shown(f) && f.w >= 1.2 && f.h >= 1.2);
  // edges closer than 85 cm become one wall: nobody fits through a narrower gap
  const snapper = (max, vals) => { const lines = [0, max]; for (const v of vals.sort((a, b) => a - b)) if (!lines.some(l => Math.abs(l - v) < 0.85)) lines.push(v);
    return v => lines.reduce((a, b) => Math.abs(b - v) < Math.abs(a - v) ? b : a); };
  const sx = snapper(L.w, rooms.flatMap(r => [r.x, r.x + r.w])), sy = snapper(L.h, rooms.flatMap(r => [r.y, r.y + r.h]));

  // inner walls: the rooms' edges, overlapping ones joined. axis "h" runs along x at a fixed y; "v" along y at a fixed x
  const lines = new Map(), add = (axis, at, from, to) => { if (to - from < 0.5) return; const k = axis + at; if (!lines.has(k)) lines.set(k, { axis, at, parts: [] }); lines.get(k).parts.push([from, to]); };
  for (const r of rooms) {
    const x0 = sx(r.x), x1 = sx(r.x + r.w), y0 = sy(r.y), y1 = sy(r.y + r.h);
    for (const y of [y0, y1]) if (y > 0 && y < L.h) add("h", y, x0, x1);
    for (const x of [x0, x1]) if (x > 0 && x < L.w) add("v", x, y0, y1);
  }
  const segs = [];
  for (const l of lines.values()) {
    l.parts.sort((a, b) => a[0] - b[0]); let cur = null;
    for (const [a, b] of l.parts) { if (cur && a <= cur.to + 0.05) cur.to = Math.max(cur.to, b); else segs.push(cur = { axis: l.axis, at: l.at, from: a, to: b, holes: [] }); }
  }

  // doors the AI drew: into the nearest wall; on an outer wall they are a closed door you click
  const outer = [{ side: "north", axis: "h", at: 0, from: 0, to: L.w }, { side: "south", axis: "h", at: L.h, from: 0, to: L.w }, { side: "west", axis: "v", at: 0, from: 0, to: L.h }, { side: "east", axis: "v", at: L.w, from: 0, to: L.h }];
  const nearestWall = (x, y, list) => { let best = null; for (const s of list) { if (s.to - s.from < DOOR_W + 0.3) continue; const along = s.axis === "h" ? x : y, off = s.axis === "h" ? y : x, m = DOOR_W / 2 + 0.12, c = clamp(along, s.from + m, s.to - m), d = Math.hypot(along - c, off - s.at); if (!best || d < best.d) best = { s, c, d }; } return best; };
  const panels = L.exits.map(e => { const s = outer.find(o => o.side === e.side), m = DOOR_W / 2 + 0.2; return { side: e.side, c: clamp(s.axis === "h" ? e.x : e.y, m, s.to - m), exit: e }; });
  for (const f of L.features) if (f.kind === "door" && shown(f)) {
    const w = nearestWall(f.x + f.w / 2, f.y + f.h / 2, [...segs, ...outer]); if (!w) continue;
    if (w.s.side) { if (!panels.some(p => p.side === w.s.side && Math.abs(p.c - w.c) < DOOR_W)) panels.push({ side: w.s.side, c: w.c, f }); }
    else if (!w.s.holes.some(h => Math.abs(h.c - w.c) < DOOR_W + 0.2)) w.s.holes.push({ c: w.c, f });
  }

  // which parts hang together? flood a grid between the walls, then join parts through the doors
  const cs = Math.max(0.5, Math.max(L.w, L.h) / 70), nx = Math.max(1, Math.round(L.w / cs)), ny = Math.max(1, Math.round(L.h / cs)), cw = L.w / nx, ch = L.h / ny;
  const comp = new Int32Array(nx * ny).fill(-1), root = [], size = [];
  const cut = (axis, a, b, along) => segs.some(s => s.axis === axis && s.at > a && s.at <= b && along > s.from && along < s.to);
  for (let i = 0; i < comp.length; i++) {
    if (comp[i] >= 0) continue; const id = root.length; root.push(id); size.push(0); const q = [i]; comp[i] = id;
    while (q.length) { const c = q.pop(), x = c % nx, y = (c / nx) | 0, px = (x + 0.5) * cw, py = (y + 0.5) * ch; size[id] += cw * ch;
      const go = (n, ok) => { if (ok && comp[n] < 0) { comp[n] = id; q.push(n); } };
      go(c + 1, x + 1 < nx && !cut("v", px, px + cw, py)); go(c - 1, x > 0 && !cut("v", px - cw, px, py));
      go(c + nx, y + 1 < ny && !cut("h", py, py + ch, px)); go(c - nx, y > 0 && !cut("h", py - ch, py, px)); }
  }
  const find = i => root[i] === i ? i : root[i] = find(root[i]);
  const at = (x, y) => find(comp[clamp(Math.floor(y / ch), 0, ny - 1) * nx + clamp(Math.floor(x / cw), 0, nx - 1)]);
  const sides = (s, c) => s.axis === "h" ? [at(c, s.at - ch * 0.52), at(c, s.at + ch * 0.52)] : [at(s.at - cw * 0.52, c), at(s.at + cw * 0.52, c)];
  const join = (a, b) => { if (a !== b) { size[a] += size[b]; root[b] = a; } };
  for (const s of segs) for (const h of s.holes) join(...sides(s, h.c));
  const bulky = L.features.filter(f => shown(f) && !["room", "corridor", "door", "road", "field", "water"].includes(f.kind) && !/rug|carpet|window|painting|tapestry/i.test(f.name));
  const behind = (s, c) => { const x = s.axis === "h" ? c : s.at, y = s.axis === "h" ? s.at : c; return bulky.some(f => x > f.x - 0.75 && x < f.x + f.w + 0.75 && y > f.y - 0.75 && y < f.y + f.h + 0.75); };
  for (let n = 0, picky = true; n < 60; n++) { // a doorway where two parts that aren't joined share the longest wall
    let best = null; const home = at(...L.you);
    for (const s of segs) { let run = null;
      for (let c = s.from + DOOR_W / 2 + 0.15; c <= s.to - DOOR_W / 2 - 0.15; c += 0.2) {
        const [a, b] = sides(s, c), ok = a !== b && size[a] > 1.2 && size[b] > 1.2 && !(picky && behind(s, c)), key = a + "," + b;
        if (!ok) { run = null; continue; }
        if (run?.key === key) run.to = c; else run = { s, a, b, key, from: c, to: c };
        const score = run.to - run.from + (a === home || b === home ? 100 : 0); if (!best || score > best.score) best = { ...run, score };
      } }
    if (!best) { if (picky) { picky = false; continue; } break; } // furniture everywhere: better a tight doorway than none
    best.s.holes.push({ c: (best.from + best.to) / 2 }); join(best.a, best.b);
  }

  // the solid pieces between the doorways
  const solids = [], openings = [];
  for (const s of segs) {
    s.holes.sort((a, b) => a.c - b.c); let from = s.from;
    for (const h of s.holes) { if (h.c - DOOR_W / 2 > from) solids.push({ axis: s.axis, at: s.at, from, to: h.c - DOOR_W / 2 }); from = h.c + DOOR_W / 2;
      const [x, y] = s.axis === "h" ? [h.c, s.at] : [s.at, h.c], o = s.axis === "h" ? [0, 0.6] : [0.6, 0];
      const roomAt = (px, py) => rooms.filter(r => px > r.x && px < r.x + r.w && py > r.y && py < r.y + r.h).sort((a, b) => a.w * a.h - b.w * b.h)[0] || null;
      openings.push({ axis: s.axis, x, y, f: h.f || null, low: roomAt(x - o[0], y - o[1]), high: roomAt(x + o[0], y + o[1]) }); }
    if (s.to > from) solids.push({ axis: s.axis, at: s.at, from, to: s.to });
  }
  return { rooms, solids, openings, panels, outer, nearestWall: (x, y) => nearestWall(x, y, [...segs, ...outer]), parts: new Set([...comp].map(find).filter(i => size[i] > 1.2)).size };
}
