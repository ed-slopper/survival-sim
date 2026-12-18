// The galaxy: a fixed grid of sectors. WHERE stars are, what kind they are and what their planets physically are
// is decided here by the seed (code = the facts). Names, descriptions, history and peoples are written by the AI
// the first time the ship gets close (brain.js describeSystem) - nothing is written before you go there.
// Unvisited space stays fogged; sensors reveal ~1.6 sectors around the ship.

export const GRID = { w: 28, h: 18 };
export const WARP_SPEED = 1 / 9;   // sectors per second at warp
export const SENSOR_RANGE = 2.2;   // sectors

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function h01(seed, ...k) { let h = 2166136261 ^ seed; for (const n of k) { h = Math.imul(h ^ (n | 0), 16777619); h ^= h >>> 13; } h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; return (h >>> 0) / 4294967296; }
function weighted(r, table) { let t = 0; for (const [, w] of table) t += w; let x = r * t; for (const [v, w] of table) { if ((x -= w) < 0) return v; } return table[table.length - 1][0]; }
export const keyOf = (x, y) => `${x},${y}`;
export const cellOf = p => [Math.floor(p[0]), Math.floor(p[1])];

const STAR_TYPES = [
  [{ cls: "M", name: "red dwarf", color: "#ff8a6a", warm: 0.4 }, 45], [{ cls: "K", name: "orange dwarf", color: "#ffb36a", warm: 0.75 }, 18],
  [{ cls: "G", name: "yellow dwarf", color: "#fff0a0", warm: 1 }, 12], [{ cls: "F", name: "yellow-white star", color: "#fffbe0", warm: 1.2 }, 7],
  [{ cls: "A", name: "white star", color: "#e8f0ff", warm: 1.5 }, 4], [{ cls: "B", name: "blue giant", color: "#9cc4ff", warm: 2.2 }, 1],
  [{ cls: "D", name: "white dwarf", color: "#dfe8ff", warm: 0.3 }, 6], [{ cls: "L", name: "brown dwarf", color: "#b0603a", warm: 0.15 }, 4],
  [{ cls: "binary", name: "binary pair (orange and red dwarfs)", color: "#ffc080", warm: 0.9 }, 3],
];
// A star exists in ~1 of 3 sectors
export function starAt(seed, x, y) {
  if (x < 0 || y < 0 || x >= GRID.w || y >= GRID.h) return null;
  if (h01(seed, x, y, 1) > 0.34) return null;
  const t = weighted(h01(seed, x, y, 2), STAR_TYPES);
  return { key: keyOf(x, y), x, y, pos: [x + 0.2 + h01(seed, x, y, 3) * 0.6, y + 0.2 + h01(seed, x, y, 4) * 0.6], ...t, planetCount: t.cls === "L" ? 1 + Math.floor(h01(seed, x, y, 5) * 2) : Math.floor(h01(seed, x, y, 5) * 5) + (t.cls === "D" ? 0 : 1) };
}

// ---------------------------------------------------------------- planets: physical facts from the seed
const PTYPES = {
  barren:   { name: "barren rock", g: [0.1, 0.9], t: [-170, 120], atm: ["none", "trace"], water: "none" },
  gas:      { name: "gas giant", g: [1.1, 3.2], t: [-200, -80], atm: ["hydrogen-helium"], water: "none" },
  ice:      { name: "ice world", g: [0.2, 1.1], t: [-220, -40], atm: ["thin nitrogen", "none", "thin methane"], water: "frozen" },
  desert:   { name: "desert world", g: [0.4, 1.3], t: [10, 70], atm: ["thin carbon dioxide", "thin nitrogen-oxygen"], water: "scarce" },
  lava:     { name: "molten world", g: [0.5, 1.6], t: [400, 1400], atm: ["sulphur vapour", "none"], water: "none" },
  toxic:    { name: "greenhouse world", g: [0.7, 1.2], t: [300, 480], atm: ["crushing carbon dioxide with acid clouds"], water: "none" },
  ocean:    { name: "ocean world", g: [0.8, 1.6], t: [2, 40], atm: ["nitrogen-oxygen", "thick nitrogen"], water: "global ocean" },
  garden:   { name: "temperate world", g: [0.7, 1.3], t: [-5, 32], atm: ["breathable nitrogen-oxygen"], water: "oceans and rivers" },
};
const TECH = [["stone age hunter-gatherers", 28], ["bronze age city-states", 20], ["early industrial nations", 22], ["information age, pre-warp", 18], ["spacefaring, warp-capable", 12]];
export function planetsFor(seed, star) {
  if (!star) return [];
  const out = [];
  for (let i = 0; i < star.planetCount; i++) {
    const r = k => h01(seed, star.x, star.y, 100 + i * 10 + k);
    const zone = (i + 0.5) / star.planetCount * 2.2 / star.warm; // <0.7 hot, 0.7-1.4 temperate, >1.4 cold
    const table = zone < 0.6 ? [["lava", 4], ["barren", 4], ["toxic", 3]] : zone < 1.45 ? [["garden", star.warm >= 0.7 && star.warm <= 1.3 ? 3 : 0.5], ["ocean", 3], ["desert", 4], ["barren", 3], ["toxic", 2]] : [["gas", 5], ["ice", 5], ["barren", 2]];
    const type = weighted(r(1), table), T = PTYPES[type];
    let life = "none";
    if (type === "garden") life = weighted(r(2), [["plants and animals", 6], ["microbial", 2], ["intelligent", 2.2]]);
    else if (type === "ocean") life = weighted(r(2), [["none", 3], ["microbial", 3], ["sea life", 3], ["intelligent", 0.6]]);
    else if (type === "ice" || type === "desert") life = r(2) < 0.15 ? "microbial" : "none";
    out.push({
      i, type, kind: T.name,
      gravity_g: +(T.g[0] + r(3) * (T.g[1] - T.g[0])).toFixed(2),
      surface_temp_c: Math.round(T.t[0] + r(4) * (T.t[1] - T.t[0])),
      atmosphere: T.atm[Math.floor(r(5) * T.atm.length)], water: T.water,
      moons: type === "gas" ? 2 + Math.floor(r(6) * 30) : Math.floor(r(6) * 3),
      life, civilization: life === "intelligent" ? weighted(r(7), TECH) : null,
    });
  }
  return out;
}

// ---------------------------------------------------------------- navigation state
export function newNav(seed) {
  // start near the middle, at a star
  let start = null;
  for (let rr = 0; rr < 12 && !start; rr++) for (let dx = -rr; dx <= rr && !start; dx++) for (let dy = -rr; dy <= rr && !start; dy++) {
    const s = starAt(seed, (GRID.w >> 1) + dx, (GRID.h >> 1) + dy); if (s && s.planetCount >= 2) start = s;
  }
  const nav = { pos: [...start.pos], course: null, trail: [[...start.pos]], revealed: {}, visited: { [start.key]: true }, systems: {}, contacts: [], orbit: null, at: start.key, jumps: 0 };
  reveal(nav, nav.pos);
  return nav;
}
export function reveal(nav, pos, r = SENSOR_RANGE) {
  for (let x = Math.floor(pos[0] - r); x <= pos[0] + r; x++) for (let y = Math.floor(pos[1] - r); y <= pos[1] + r; y++) {
    if (x < 0 || y < 0 || x >= GRID.w || y >= GRID.h) continue;
    if (Math.hypot(x + 0.5 - pos[0], y + 0.5 - pos[1]) <= r + 0.5) nav.revealed[keyOf(x, y)] = 1;
  }
}
export const isRevealed = (nav, x, y) => !!nav.revealed[keyOf(x, y)];
export function currentStar(seed, nav) { if (!nav.at) return null; const [x, y] = nav.at.split(",").map(Number); return starAt(seed, x, y); }
export function knownStars(seed, nav) {
  const out = [];
  for (const k of Object.keys(nav.revealed)) { const [x, y] = k.split(",").map(Number); const s = starAt(seed, x, y); if (s) out.push(s); }
  return out;
}

// ---------------------------------------------------------------- contacts: other ships out there (rare; most are ordinary)
const CONTACT_KINDS = [["trader", 30], ["survey", 18], ["patrol", 16], ["desperate", 12], ["pirates", 12], ["plague", 8]];
function spawnContact(s, seed) {
  const nav = s.nav, r = k => h01(seed, nav.jumps, 700 + k, Math.floor(s.t));
  const ang = r(1) * Math.PI * 2, d = 1.3 + r(2) * 1.6;
  const pos = [clamp(nav.pos[0] + Math.cos(ang) * d, 0.3, GRID.w - 0.3), clamp(nav.pos[1] + Math.sin(ang) * d, 0.3, GRID.h - 0.3)];
  const c = { id: "ct" + Math.floor(r(3) * 1e9), pos, kind: weighted(r(4), CONTACT_KINDS), name: null, captain: null, species: null, look: null, scanned: false, met: false, born: s.t, drift: [Math.cos(r(5) * 6.28) * 0.01, Math.sin(r(5) * 6.28) * 0.01] };
  nav.contacts.push(c);
  return c;
}

export function navTick(s, seed, dt, ev) {
  const nav = s.nav; if (!nav) return;
  if (nav.course) {
    const c = nav.course, d = Math.hypot(c.to[0] - nav.pos[0], c.to[1] - nav.pos[1]), step = WARP_SPEED * dt;
    ev.warp = true;
    if (d <= step) {
      nav.pos = [...c.to]; nav.course = null; nav.jumps++;
      const [x, y] = cellOf(nav.pos), star = starAt(seed, x, y);
      nav.at = star && Math.hypot(star.pos[0] - nav.pos[0], star.pos[1] - nav.pos[1]) < 0.3 ? star.key : null;
      if (nav.at) { nav.visited[nav.at] = true; ev.arrived = nav.at; }
      else if (!c.contact) ev.arrivedEmpty = true;
      nav.trail.push([...nav.pos]); if (nav.trail.length > 400) nav.trail.shift();
      // now and then another ship shows up on long-range sensors
      if (h01(seed, nav.jumps, 991) < 0.3) ev.newContact = spawnContact(s, seed);
    } else {
      nav.pos[0] += (c.to[0] - nav.pos[0]) / d * step; nav.pos[1] += (c.to[1] - nav.pos[1]) / d * step;
      nav.at = null; nav.orbit = null;
      const last = nav.trail[nav.trail.length - 1];
      if (Math.hypot(last[0] - nav.pos[0], last[1] - nav.pos[1]) > 0.35) nav.trail.push([...nav.pos]);
    }
    reveal(nav, nav.pos);
  }
  // contacts drift; they leave after a while if you never go near them; meeting one = it's on the viewscreen
  for (const c of [...nav.contacts]) {
    if (!c.met) { c.pos[0] = clamp(c.pos[0] + c.drift[0] * dt, 0.2, GRID.w - 0.2); c.pos[1] = clamp(c.pos[1] + c.drift[1] * dt, 0.2, GRID.h - 0.2); }
    if (!c.met && s.t - c.born > 900) { nav.contacts.splice(nav.contacts.indexOf(c), 1); continue; }
    if (!c.met && !nav.course && Math.hypot(c.pos[0] - nav.pos[0], c.pos[1] - nav.pos[1]) < 0.45 && !s.vessel) { c.met = true; ev.encounter = c; }
  }
  // a quiet incident that was set in motion earlier (an away sample, cargo from a trader)
  if (s.pendingIncident && s.t >= s.pendingIncident.at && (!s.episode || s.episode.done)) { ev.incident = s.pendingIncident.kind; s.pendingIncident = null; }
}

// ---------------------------------------------------------------- resolving "where to"
export function findDestination(s, seed, words, destKey) {
  const nav = s.nav, t = String(words || "").toLowerCase();
  const near = list => list.sort((a, b) => Math.hypot(a.pos[0] - nav.pos[0], a.pos[1] - nav.pos[1]) - Math.hypot(b.pos[0] - nav.pos[0], b.pos[1] - nav.pos[1]));
  if (destKey) {
    const ct = nav.contacts.find(c => c.id === destKey); if (ct) return { to: [...ct.pos], key: ct.id, name: ct.name || "the unknown contact", contact: ct.id };
    const [x, y] = destKey.split(",").map(Number), st = starAt(seed, x, y);
    return st ? { to: [...st.pos], key: st.key, name: nav.systems[st.key]?.name || `the ${st.name} at sector ${st.key}` } : { to: [x + 0.5, y + 0.5], key: destKey, name: `sector ${destKey}` };
  }
  // a named system or planet we know
  for (const [k, sys] of Object.entries(nav.systems)) {
    if (!sys?.name) continue;
    const names = [sys.name, ...(sys.planets || []).map(p => p.name)].filter(Boolean).map(n => n.toLowerCase());
    if (names.some(n => t.includes(n) || n.split(/\s+/).some(w => w.length > 3 && t.includes(w)))) { const [x, y] = k.split(",").map(Number); const st = starAt(seed, x, y); return { to: [...st.pos], key: k, name: sys.name }; }
  }
  // a ship
  const named = nav.contacts.find(c => c.name && t.includes(c.name.toLowerCase()));
  if (named || /\b(contact|ship|vessel|signal|them|that blip|intercept)\b/.test(t)) {
    const c = named || near(nav.contacts.filter(c => !c.met))[0];
    if (c) return { to: [...c.pos], key: c.id, name: c.name || "the unknown contact", contact: c.id };
  }
  // sector coordinates "12, 5" / "sector 12 5"
  const m = t.match(/(\d{1,2})\s*[, ]\s*(\d{1,2})/);
  if (m) { const x = clamp(+m[1], 0, GRID.w - 1), y = clamp(+m[2], 0, GRID.h - 1), st = starAt(seed, x, y); return st ? { to: [...st.pos], key: st.key, name: nav.systems[st.key]?.name || `the ${st.name} in sector ${x},${y}` } : { to: [x + 0.5, y + 0.5], key: keyOf(x, y), name: `sector ${x},${y}` }; }
  // a direction: "head north", "go spinward"
  const dir = { north: [0, -1], up: [0, -1], south: [0, 1], down: [0, 1], east: [1, 0], right: [1, 0], west: [-1, 0], left: [-1, 0], coreward: [1, 0], spinward: [0, -1], rimward: [-1, 0] };
  for (const [w, [dx, dy]] of Object.entries(dir)) if (new RegExp(`\\b${w}\\b`).test(t)) {
    const x = clamp(Math.floor(nav.pos[0]) + dx * 3, 0, GRID.w - 1), y = clamp(Math.floor(nav.pos[1]) + dy * 3, 0, GRID.h - 1), st = starAt(seed, x, y);
    return st ? { to: [...st.pos], key: st.key, name: `the ${st.name} ${w}` } : { to: [x + 0.5, y + 0.5], key: keyOf(x, y), name: `deep space to the ${w}` };
  }
  // default: the nearest star we can see but haven't been to (or, failing that, the nearest star at all)
  const stars = knownStars(seed, nav).filter(st => st.key !== nav.at);
  const pick = near(stars.filter(st => !nav.visited[st.key]))[0] || near(stars)[0];
  return pick ? { to: [...pick.pos], key: pick.key, name: nav.systems[pick.key]?.name || `the unexplored ${pick.name} in sector ${pick.key}`, guess: true } : null;
}
export const etaSeconds = (nav, to) => Math.round(Math.hypot(to[0] - nav.pos[0], to[1] - nav.pos[1]) / WARP_SPEED);

export function planetByWords(sys, words) {
  if (!sys?.planets?.length) return null;
  const t = String(words || "").toLowerCase();
  const ord = ["first", "second", "third", "fourth", "fifth", "sixth"].findIndex(o => t.includes(o));
  return sys.planets.find(p => p.name && t.includes(p.name.toLowerCase()))
    || (ord >= 0 ? sys.planets[ord] : null)
    || sys.planets.find(p => t.includes(p.type) || t.includes(p.kind) || (p.type === "garden" && /\b(habitable|green|earth|temperate|inhabited|life)\b/.test(t)) || (p.civilization && /\b(inhabited|civili[sz]ation|natives|people|city|cities)\b/.test(t)))
    || [...sys.planets].sort((a, b) => (b.life !== "none") - (a.life !== "none"))[0];
}
