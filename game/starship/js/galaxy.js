// The galaxy: a fixed grid of sectors. WHERE stars are, what kind they are and what their planets physically are
// is decided here by the seed (code = the facts). Names, descriptions, history and peoples are written by the AI
// the first time the ship gets close (brain.js describeSystem) - nothing is written before you go there.
// Unvisited space stays fogged; sensors reveal ~1.6 sectors around the ship.

export const GRID = { w: 40, h: 28 }; // only the default zoom-out view now: the galaxy itself has no edge
export const NAV_VERSION = 3;       // bump when the galaxy layout changes (old saves get a fresh galaxy)
export const WARP_SPEED = 1 / 30;  // sectors per second at warp (a neighbouring star is a minute or two away)
export const SENSOR_RANGE = 1.4;   // sectors: stars only show up when you're fairly close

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
// Whether a sector has a star, and what kind, depends only on the galaxy seed and the sector
export function starAt(seed, x, y) {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  if (h01(seed, x, y, 1) > 0.15) return null; // stars are far apart: ~1 sector in 7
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
    const s = starAt(seed, dx, dy); if (s && s.planetCount >= 2) start = s;
  }
  const nav = { v: NAV_VERSION, pos: [...start.pos], course: null, plan: [], trail: [[...start.pos]], revealed: {}, visited: { [start.key]: true }, systems: {}, contacts: [], orbit: null, at: start.key, jumps: 0 };
  reveal(nav, nav.pos);
  return nav;
}
export function reveal(nav, pos, r = SENSOR_RANGE) {
  for (let x = Math.floor(pos[0] - r); x <= pos[0] + r; x++) for (let y = Math.floor(pos[1] - r); y <= pos[1] + r; y++) {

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
  const ang = r(1) * Math.PI * 2, d = 0.9 + r(2) * 0.9; // inside sensor range, so it shows on the map
  const pos = [nav.pos[0] + Math.cos(ang) * d, nav.pos[1] + Math.sin(ang) * d];
  const c = { id: "ct" + Math.floor(r(3) * 1e9), pos, kind: weighted(r(4), CONTACT_KINDS), name: null, captain: null, species: null, look: null, scanned: false, met: false, born: s.t, drift: [Math.cos(r(5) * 6.28) * 0.01, Math.sin(r(5) * 6.28) * 0.01] };
  nav.contacts.push(c);
  return c;
}

export function navTick(s, seed, dt, ev) {
  const nav = s.nav; if (!nav) return;
  // intercepting a ship: steer for where it is NOW, every tick, and drop out of warp right beside it
  if (nav.course?.contact) {
    const ct = nav.contacts.find(k => k.id === nav.course.contact);
    if (ct && !ct.met) {
      nav.course.to = [...ct.pos];
      if (Math.hypot(ct.pos[0] - nav.pos[0], ct.pos[1] - nav.pos[1]) < 0.12) {
        nav.course = null; nav.at = null; nav.orbit = null; nav.trail.push([...nav.pos]); nav.jumps++;
        if (!s.vessel) { ct.met = true; ev.encounter = ct; }
      }
    } else if (!ct) { nav.course = null; nav.trail.push([...nav.pos]); ev.lostContact = true; }
  }
  if (nav.course) {
    const c = nav.course, d = Math.hypot(c.to[0] - nav.pos[0], c.to[1] - nav.pos[1]), step = WARP_SPEED * dt;
    ev.warp = true;
    if (d <= step && c.route?.length) { // a plotted course: on to the next waypoint
      nav.pos = [...c.to]; nav.trail.push([...nav.pos]);
      const next = c.route.shift(); c.to = next; c.key = keyOf(Math.floor(next[0]), Math.floor(next[1]));
      if (!c.route.length) c.name = c.finalName || "the end of the plotted course";
      ev.waypoint = true;
    } else if (d <= step) {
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
    if (!c.met) { c.pos[0] += c.drift[0] * dt; c.pos[1] += c.drift[1] * dt; }
    if (!c.met && s.t - c.born > 900 && nav.course?.contact !== c.id) { nav.contacts.splice(nav.contacts.indexOf(c), 1); continue; }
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
  // (whole names first, the system we're in first; a partial word only counts if it points to exactly one place)
  const entries = Object.entries(nav.systems).filter(([, v]) => v?.name).sort(([a], [b]) => (b === nav.at) - (a === nav.at));
  const go = k => { const [x, y] = k.split(",").map(Number); const st = starAt(seed, x, y); return st && { to: [...st.pos], key: k, name: nav.systems[k].name }; };
  const whole = entries.find(([, sys]) => [sys.name, ...(sys.planets || []).map(p => p.name)].some(n => n && new RegExp(`\\b${n.toLowerCase().replace(/[^a-z0-9 ]/g, ".")}\\b`).test(t)));
  if (whole) return go(whole[0]);
  const partial = entries.filter(([, sys]) => [sys.name, ...(sys.planets || []).map(p => p.name)].some(n => n && n.toLowerCase().split(/\s+/).some(w => w.length > 3 && new RegExp(`\\b${w.replace(/[^a-z0-9]/g, ".")}\\b`).test(t))));
  if (partial.length === 1) return go(partial[0][0]);
  // a ship
  const named = nav.contacts.find(c => c.name && t.includes(c.name.toLowerCase()));
  if (named || /\b(contact|ship|vessel|signal|them|that blip|intercept)\b/.test(t)) {
    const c = named || near(nav.contacts.filter(c => !c.met))[0];
    if (c) return { to: [...c.pos], key: c.id, name: c.name || "the unknown contact", contact: c.id };
  }
  // sector coordinates "12, 5" / "sector 12 5"
  const m = t.match(/(-?\d{1,4})\s*[, ]\s*(-?\d{1,4})/);
  if (m) { const x = +m[1], y = +m[2], st = starAt(seed, x, y); return st ? { to: [...st.pos], key: st.key, name: nav.systems[st.key]?.name || `the ${st.name} in sector ${x},${y}` } : { to: [x + 0.5, y + 0.5], key: keyOf(x, y), name: `sector ${x},${y}` }; }
  // a heading: "head north", "bearing 045", "go north-east" -> keep flying that way until told to stop (or the map's edge)
  const dirs = { "north-east": 45, northeast: 45, "south-east": 135, southeast: 135, "south-west": 225, southwest: 225, "north-west": 315, northwest: 315, north: 0, up: 0, east: 90, right: 90, south: 180, down: 180, west: 270, left: 270, spinward: 0, coreward: 90, rimward: 270 };
  let bearing = null, label = "";
  const num = t.match(/\b(?:heading|bearing|course)\s*(\d{1,3})\b/);
  if (num) { bearing = +num[1] % 360; label = `bearing ${String(bearing).padStart(3, "0")}`; }
  else for (const [w, b] of Object.entries(dirs)) if (new RegExp(`\\b${w}\\b`).test(t)) { bearing = b; label = `heading ${w}`; break; }
  if (bearing != null) return headingDest(nav, bearing, label);
  // "straight ahead" / "keep going": the way we were last going
  if (/\b(straight ahead|keep going|continue on|same heading)\b/.test(t) && nav.trail.length > 1) {
    const a = nav.trail[nav.trail.length - 2], b = nav.pos; return headingDest(nav, (Math.atan2(b[0] - a[0], -(b[1] - a[1])) * 180 / Math.PI + 360) % 360, "on our current heading");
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

// A heading is a course to the edge of the map along a bearing (0 = up/north, clockwise)
export function headingDest(nav, bearing, label) {
  const r = bearing * Math.PI / 180, dx = Math.sin(r), dy = -Math.cos(r);
  let k = 1e9;
  k = 5000; // no edge: a heading goes on until you call a stop

  k = Math.max(0, k);
  const to = [nav.pos[0] + dx * k, nav.pos[1] + dy * k];
  return { to, key: keyOf(Math.floor(to[0]), Math.floor(to[1])), name: label || `bearing ${Math.round(bearing)}`, heading: bearing };
}
// A plotted course through the waypoints the captain marked on the map
export function routeDest(nav, plan) {
  if (!plan?.length) return null;
  const pts = plan.map(p => [...p]);
  return { to: pts[0], route: pts.slice(1), key: keyOf(Math.floor(pts[0][0]), Math.floor(pts[0][1])), name: pts.length > 1 ? `waypoint 1 of ${pts.length}` : "the plotted point", finalName: "the end of the plotted course", total: pts.length };
}
// Course length along all its legs
export function courseSeconds(nav, course) {
  let d = Math.hypot(course.to[0] - nav.pos[0], course.to[1] - nav.pos[1]), prev = course.to;
  for (const p of course.route || []) { d += Math.hypot(p[0] - prev[0], p[1] - prev[1]); prev = p; }
  return Math.round(d / WARP_SPEED);
}

// ---------------------------------------------------------------- names: from the seed, unique across the whole galaxy
// Every system, planet and native people gets its name here, not from the AI - so the same seed always gives the same
// names (anyone flying this seed sees "Veloran III" in the same place) and no two places ever share one.
const SYL_A = ["ka", "ve", "lo", "ser", "tha", "mi", "ra", "dun", "el", "or", "qui", "zan", "bel", "cor", "ish", "ny", "ta", "vor", "al", "en", "ys", "pra", "go", "hal", "ke", "mor", "sa", "tri", "ul", "wen", "xi", "do"];
const SYL_B = ["ra", "lan", "dis", "mor", "the", "nos", "ri", "vex", "lia", "ton", "ca", "ren", "sha", "dor", "phe", "ka", "ne", "lus", "gar", "mi", "sol", "tar", "ven", "the", "ro", "nix", "da", "lor", "sei", "bra", "qua", "zul"];
const END = ["", "", "", "a", "is", "on", "ar", "ex", "ia", "us", "en", "or", "ae", "ix"];
const cap = s => s[0].toUpperCase() + s.slice(1);
function makeName(seed, salt, ...k) {
  const r = i => h01(seed, ...k, salt, i);
  const n = 2 + (r(0) < 0.3 ? 1 : 0);
  let w = SYL_A[Math.floor(r(1) * SYL_A.length)];
  for (let i = 1; i < n; i++) w += SYL_B[Math.floor(r(1 + i) * SYL_B.length)];
  w = (w + END[Math.floor(r(9) * END.length)]).replace(/([aeiouy])\1+/g, "$1").replace(/([aeiouy]{2})[aeiouy]+/g, "$1").replace(/([^aeiouy])\1+/g, "$1").replace(/(..)\1/g, "$1");
  return cap(w);
}
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII"];
// Names for one star's system. The galaxy has no edge, so there's no master list: names come from the seed and the
// sector, so they're the same for everyone on this seed. Within a system every name differs; if two far-apart systems
// ever roll the same name, the game adds a suffix when the second is surveyed (main.js ensureSystem).
export function systemNames(seed, key) {
  const [x, y] = String(key).split(",").map(Number), st = starAt(seed, x, y); if (!st) return null;
  const used = new Set();
  const unique = (salt, ...k) => { for (let tries = 0; tries < 40; tries++) { const n = makeName(seed, salt + tries * 7, ...k); if (n.length >= 4 && !used.has(n.toLowerCase())) { used.add(n.toLowerCase()); return n; } } return `${makeName(seed, salt, ...k)}-${Math.abs(x)}${Math.abs(y)}`; };
  const sysName = unique(11, x, y);
  const planets = planetsFor(seed, st).map((p, i) => {
    const own = p.civilization || h01(seed, x, y, 900 + i) < 0.5;
    return { name: own ? unique(23 + i, x, y) : `${sysName} ${ROMAN[i]}`, species: p.civilization ? unique(41 + i, x, y, 5) : null };
  });
  return { name: sysName, planets };
}
// a small number for "same seed = same words": the AI is asked with this seed so it writes the same text each time
export const textSeed = (seed, key) => Math.floor(h01(seed, ...String(key).split(",").map(Number), 4242) * 2147483647);
