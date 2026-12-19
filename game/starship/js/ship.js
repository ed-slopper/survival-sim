import { newNav, navTick, findDestination, etaSeconds, currentStar, planetsFor, planetByWords, starAt, knownStars, GRID, NAV_VERSION, routeDest, headingDest, courseSeconds, keyOf, isRevealed } from "./galaxy.js";
// The ship simulation: the referee. Everything that "happens" happens here, in code, in real time.
// The AI (brain.js) only picks orders and writes dialogue; applyOrder() decides whether an order is possible.

export const ROOMS = {
  corridor:    { name: "Corridor",    x0: -22, x1: 22, z0: -1.5, z1: 1.5,  light: 0x8899aa },
  bridge:      { name: "Bridge",      x0: -7,  x1: 7,  z0: -13, z1: -1.5, door: [0, -1.5],   light: 0xa0b8ff },
  cargo:       { name: "Cargo bay",   x0: -22, x1: -10, z0: -12, z1: -1.5, door: [-16, -1.5], light: 0xffd6a0 },
  airlock:     { name: "Airlock",     x0: 10,  x1: 22, z0: -10, z1: -1.5, door: [16, -1.5],  light: 0xc0ffd0 },
  medbay:      { name: "Medbay",      x0: -22, x1: -10, z0: 1.5, z1: 12,   door: [-16, 1.5],  light: 0xe0f4ff },
  mess:        { name: "Mess",        x0: -6,  x1: 6,  z0: 1.5, z1: 10,   door: [0, 1.5],    light: 0xffe8c0 },
  engineering: { name: "Engineering", x0: 10,  x1: 22, z0: 1.5, z1: 13,   door: [16, 1.5],   light: 0xffb070 },
};
const M = 0.35; // keep this far from walls

export function roomAt(x, z) {
  if (inRect(ROOMS.corridor, x, z, 0)) return "corridor";
  for (const [id, r] of Object.entries(ROOMS)) if (id !== "corridor" && inRect(r, x, z, 0)) return id;
  return null;
}
function inRect(r, x, z, m) { return x > r.x0 + m && x < r.x1 - m && z > r.z0 + m && z < r.z1 - m; }
export function walkable(s, x, z) {
  for (const [id, r] of Object.entries(ROOMS)) {
    if (r.door && Math.abs(x - r.door[0]) < 0.85 && Math.abs(z - r.door[1]) < 0.6) return !s.ship.sealed[id];
  }
  for (const r of Object.values(ROOMS)) if (inRect(r, x, z, M)) return true;
  return false;
}
export function roomCenter(id) { const r = ROOMS[id]; return [(r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2]; }
// Path between rooms goes through doors and the corridor
export function route(from, toRoom, toPoint) {
  const a = roomAt(from[0], from[1]) || "corridor", pts = [];
  if (a !== "corridor") { const d = ROOMS[a].door; pts.push([d[0], d[1] + (d[1] < 0 ? -1 : 1)], [d[0], d[1] + (d[1] < 0 ? 1.2 : -1.2)]); }
  if (toRoom !== "corridor") { const d = ROOMS[toRoom].door; pts.push([d[0], 0], [d[0], d[1] + (d[1] < 0 ? -1.2 : 1.2)]); }
  pts.push(toPoint || roomCenter(toRoom));
  if (a === toRoom) return [toPoint || roomCenter(toRoom)];
  return pts;
}

const STATIONS = [
  { key: "helm", role: "Helm officer", room: "bridge", spot: [-2.5, -9.5], emoji: "🧑‍✈️" },
  { key: "science", role: "Science officer", room: "bridge", spot: [3, -8], emoji: "🧑‍🔬" },
  { key: "engineer", role: "Chief engineer", room: "engineering", spot: [16, 8], emoji: "🧑‍🔧" },
  { key: "doctor", role: "Doctor", room: "medbay", spot: [-16, 7], emoji: "🧑‍⚕️" },
  { key: "security", role: "Security chief", room: "corridor", spot: [-5, 0], emoji: "💂" },
];

let rngState = 1;
export function rand() { rngState ^= rngState << 13; rngState ^= rngState >>> 17; rngState ^= rngState << 5; return ((rngState >>> 0) % 1e6) / 1e6; }
const pick = a => a[Math.floor(rand() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

export function newState(crewBios, seed = Date.now() % 1e9) {
  rngState = seed | 1;
  const crew = STATIONS.map((st, i) => ({
    id: st.key, role: st.role, station: st.room, spot: st.spot, emoji: st.emoji, ...crewBios[i],
    pos: [...st.spot], path: [], health: 100, infection: 0, immune: false, stunned: 0, dead: false,
    mode: "station", gotoRoom: null, memory: [], voice: i,
  }));
  return {
    version: 1, seed, t: 0, crew, creatures: [], items: [], facts: [], log: [],
    player: { pos: [0, -5], health: 100, infection: 0, immune: false, dead: false, phaser: { charge: 100, mode: "stun" }, hypos: 0 },
    ship: { alert: "normal", shields: false, power: 100, hull: 100, sealed: {}, vented: {}, cargoFood: 100, channel: false },
    vessel: null, episode: null, next_ep_at: null, ep_count: 0, nav: newNav(seed), inventory: [], fabricated: [],
  };
}

export function people(s) { return [{ ref: s.player, id: "captain", name: "you" }, ...s.crew.map(c => ({ ref: c, id: c.id, name: c.name }))].filter(p => !p.ref.dead); }
export function crewById(s, id) {
  if (!id) return null;
  const q = String(id).toLowerCase();
  return s.crew.find(c => c.id === q || c.name.toLowerCase() === q) || s.crew.find(c => c.name.toLowerCase().split(/\s+/).some(w => w.length > 2 && q.includes(w.replace(/[^a-z]/g, "")))) || s.crew.find(c => q.includes(c.id) || q.includes(c.role.toLowerCase().split(" ")[0]));
}
export function log(s, who, text) { s.log.push({ t: s.t, who, text }); if (s.log.length > 200) s.log.shift(); }
function fact(s, text) { s.facts.push(`[${clock(s.t)}] ${text}`); if (s.facts.length > 14) s.facts.shift(); }
export function clock(t) { const m = Math.floor(t / 60), sec = Math.floor(t % 60); return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`; }

// ---------------------------------------------------------------- episodes (mechanics are fixed; brain.js only adds names and words)
export const EPISODES = {
  contagion: { truth: () => "a crew member picked up an airborne pathogen from a sample; it spreads between people who share a room", },
  infestation: { truth: () => "a pair of small, fast-breeding creatures got into the cargo bay food stores in the last supply load" },
  vessel: { truth: () => pick(["desperate", "pirates", "plague"]) },
};
// Ordinary ships are most of what you meet out here; only some encounters are trouble
export const ROUTINE = new Set(["trader", "survey", "patrol"]);
export function startEpisode(s, kind, flavour) {
  const truth = EPISODES[kind].truth();
  s.ep_count++;
  s.episode = { kind, truth, title: flavour?.title || ({ contagion: "Close Quarters", infestation: "Small Mouths", vessel: "Strangers" })[kind], started: s.t, done: false, outcome: "", cure: 0, sampled: false };
  s.facts = [];
  if (kind === "contagion") {
    const zero = pick(s.crew.filter(c => c.id !== "doctor" && !c.dead));
    zero.infection = 0.22;
  }
  if (kind === "infestation") { for (let i = 0; i < 2; i++) spawnCreature(s, [-18 + rand() * 4, -8 + rand() * 4]); }
  if (kind === "vessel") {
    s.vessel = { name: flavour?.vessel_name || "unregistered freighter", captain: flavour?.vessel_captain || "its captain", species: flavour?.vessel_species || "human",
      look: flavour?.vessel_look || "a battered, slab-sided freighter with one flickering running light", truth, hp: 100, dist: 40, state: "approaching", hostile: truth === "pirates", scanned: false, agreed: false, fire_cd: 10, boarded: false };
    s.ship.alert = "yellow";
  }
  const opening = flavour?.opening || ({ contagion: "Captain, the doctor wants a word - someone's been coughing since yesterday's sample run.",
    infestation: "Captain, the cargo sensors are picking up movement in the food stores. Something small. Several somethings.",
    vessel: "Captain, unknown vessel dropping out of the dust cloud off our bow. They haven't hailed." })[kind];
  log(s, "ep", `— ${s.episode.title} —`);
  log(s, "helm", opening);
  fact(s, opening);
  return opening;
}
// A contact from the star map is now close enough to see. Ordinary ships just sit there; trouble comes closer.
export function startEncounter(s, ct, fl) {
  const truth = ct.kind, routine = ROUTINE.has(truth);
  Object.assign(ct, { name: ct.name || fl?.vessel_name || "unregistered ship", captain: ct.captain || fl?.vessel_captain || "its captain", species: ct.species || fl?.vessel_species || "human", look: ct.look || fl?.vessel_look || "a plain, boxy hull with running lights" });
  s.ep_count++;
  s.episode = { kind: "vessel", truth, title: routine ? `Contact: ${ct.name}` : (fl?.title || `Contact: ${ct.name}`), routine, started: s.t, done: false, outcome: "", cure: 0, sampled: false };
  s.facts = [];
  s.vessel = { contact: ct.id, name: ct.name, captain: ct.captain, species: ct.species, look: ct.look, truth, hp: 100, dist: routine ? 25 : 40, state: routine ? "holding" : "approaching",
    hostile: truth === "pirates", scanned: ct.scanned, agreed: false, fire_cd: 10, boarded: false, memory: [] };
  if (!routine) s.ship.alert = "yellow";
  const opening = fl?.opening || (routine ? `Captain, we've come up on the ${ct.name}. ${/^human$/i.test(ct.species) ? "A human" : `A ${ct.species}`} ship, holding position.` : `Captain, the ${ct.name} is on our screen. They're closing.`);
  log(s, "ep", `— ${s.episode.title} —`); log(s, "helm", opening); fact(s, opening);
  return opening;
}
function endEpisode(s, outcome, good) {
  if (!s.episode || s.episode.done) return;
  s.episode.done = true; s.episode.outcome = outcome;
  log(s, good ? "good" : "bad", `Episode over: ${outcome}`);
  s.ship.alert = "normal"; s.ship.channel = false;
  s.next_ep_at = s.t + 45;
}
function spawnCreature(s, pos) { s.creatures.push({ id: "c" + Math.floor(rand() * 1e9), pos: [...pos], breed: 25 + rand() * 20, dir: rand() * 6.28, bite: 0 }); }

// ---------------------------------------------------------------- real-time tick
export function tick(s, dt, ev) {
  if (s.player.dead) return;
  s.t += dt;
  const P = s.player;
  // free roam: nothing is scheduled. Things happen because of where you go and what you do (galaxy.js)
  if (!s.nav || s.nav.v !== NAV_VERSION) { s.nav = newNav(s.seed); log(s, "sys", "(The star charts were redrawn - a new region of space to explore.)"); }
  navTick(s, s.seed, dt, ev);
  awayTick(s, ev);

  // crew movement
  for (const c of s.crew) {
    if (c.dead || c.away) continue;
    if (c.stunned > 0) { c.stunned -= dt; if (c.stunned <= 0) log(s, "sys", `${c.name} comes round, groggy.`); continue; }
    if (c.infection >= 1) continue; // collapsed
    let goal = null, goalRoom = null;
    if (c.mode === "follow") { if (dist(c.pos, P.pos) > 2.2) { goal = P.pos; goalRoom = roomAt(...P.pos); } }
    else if (c.mode === "goto" && c.gotoRoom) { goalRoom = c.gotoRoom; goal = c.gotoPoint || roomCenter(goalRoom); }
    else if (c.mode === "station") { goalRoom = c.station; goal = c.spot; }
    // the doctor goes to treat collapsed people in the medbay; security hunts creatures nearby
    if (c.id === "security" && s.creatures.length && c.mode === "station") {
      const tgt = s.creatures.find(k => roomAt(...k.pos) === roomAt(...c.pos)) || s.creatures.find(k => !s.ship.sealed[roomAt(...k.pos)]);
      if (tgt) { goal = tgt.pos; goalRoom = roomAt(...tgt.pos); }
    }
    if (goal && goalRoom) {
      const here = roomAt(...c.pos);
      if (!c.path.length || c._goalRoom !== goalRoom || (c.mode === "follow" && rand() < dt)) { c.path = route(c.pos, goalRoom, [...goal]); c._goalRoom = goalRoom; }
      const wp = c.path[0];
      if (wp) {
        const d = dist(c.pos, wp), sp = (c.infection > 0.6 ? 1.2 : 2.6) * dt;
        if (d < 0.25) c.path.shift();
        else {
          const nx = c.pos[0] + (wp[0] - c.pos[0]) / d * Math.min(sp, d), nz = c.pos[1] + (wp[1] - c.pos[1]) / d * Math.min(sp, d);
          if (walkable(s, nx, nz)) { c.pos[0] = nx; c.pos[1] = nz; }
          else if (here !== goalRoom && s.ship.sealed[goalRoom] && !c._toldSealed) { c._toldSealed = true; log(s, c.id, `${c.name}: The ${ROOMS[goalRoom].name.toLowerCase()} door is sealed, Captain.`); c.path = []; c.mode = "stay"; }
        }
      }
    }
  }

  // infection: spreads between people sharing a room, by distance and time
  const ppl = people(s);
  for (const a of ppl) {
    const A = a.ref;
    if (A.infection > 0 && A.infection < 1.2) {
      A.infection += dt / 300; // ~5 minutes from exposure to collapse, untreated
      if (A.infection > 0.35 && !A._symp) { A._symp = true; log(s, "sys", a.id === "captain" ? "Your throat is raw and your chest feels tight. You're sick." : `${a.name} is coughing hard and looks grey.`); fact(s, `${a.name} is visibly sick (coughing, grey skin).`); }
      if (A.infection > 0.6) A.health -= dt * 0.25;
      if (A.infection >= 1) { if (!A._coll) { A._coll = true; log(s, "bad", a.id === "captain" ? "Your legs give out." : `${a.name} collapses.`); fact(s, `${a.name} has collapsed.`); } A.health -= dt * 0.8; }
      if (A.infection > 0.15) for (const b of ppl) {
        const B = b.ref; if (B === A || B.infection > 0 || B.immune) continue;
        const ra = roomAt(...A.pos), d = dist(A.pos, B.pos);
        if (ra !== roomAt(...B.pos) || d > 4.5) continue;
        if (rand() < dt * 0.02 * (1 - d / 4.5) * (A.infection > 0.35 ? 2 : 1)) { B.infection = 0.01; }
      }
    }
  }
  // the doctor works on a cure in the medbay: needs a sample (been near a sick person) and to be able to work
  const doc = s.crew.find(c => c.id === "doctor");
  const sick = ppl.filter(p => p.ref.infection > 0);
  if (doc && !doc.dead && s.episode && !s.episode.cure_done && sick.length) {
    if (!s.episode.sampled && sick.some(p => p.ref !== doc && dist(p.ref.pos, doc.pos) < 3)) { s.episode.sampled = true; log(s, "doctor", `${doc.name}: I've got a sample. Give me time in the medbay and I'll find out what this is.`); fact(s, "The doctor has a sample of the pathogen and is researching a cure in the medbay."); }
    if (s.episode.sampled && roomAt(...doc.pos) === "medbay" && doc.stunned <= 0 && doc.infection < 0.6) {
      s.episode.cure += dt * 100 / 150;
      if (s.episode.cure >= 100) { s.episode.cure_done = true; for (let i = 0; i < 3; i++) s.items.push({ id: "hypo" + i + Math.floor(s.t), kind: "hypo", pos: [-13.5 - i * 0.6, 4] }); log(s, "doctor", `${doc.name}: Captain - I have a treatment. Three hyposprays on the medbay bench. Pick one up and use it on anyone sick. I'll keep making more.`); fact(s, "Cure ready: hyposprays are on the medbay bench."); }
    }
  }
  if (s.episode?.cure_done && sick.length) { s.episode.batch = (s.episode.batch || 0) + dt; if (s.episode.batch > 60 && s.items.filter(i => i.kind === "hypo").length < 4) { s.episode.batch = 0; s.items.push({ id: "hypo" + Math.floor(s.t), kind: "hypo", pos: [-13.5, 5] }); } }
  // the doctor treats sick people near them if a dose is lying in the medbay
  if (doc && !doc.dead && doc.stunned <= 0 && doc.infection < 0.6) {
    const patient = sick.find(p => dist(p.ref.pos, doc.pos) < 2.2 && p.ref !== s.player);
    const dose = s.items.find(i => i.kind === "hypo" && roomAt(...i.pos) === roomAt(...doc.pos));
    if (patient && dose) { s.items.splice(s.items.indexOf(dose), 1); cure(s, patient.ref, patient.name, doc.name); }
  }

  // creatures: breed on food, wander, chase people, bite
  for (const k of [...s.creatures]) {
    const r = roomAt(...k.pos);
    k.breed -= dt * (r === "cargo" && s.ship.cargoFood > 0 ? 1 : 0.35);
    if (k.breed <= 0 && s.creatures.length < 80 && !s.ship.vented[r]) { k.breed = 25 + rand() * 25; if (r === "cargo") s.ship.cargoFood = Math.max(0, s.ship.cargoFood - 2); spawnCreature(s, [k.pos[0] + rand() - 0.5, k.pos[1] + rand() - 0.5]); }
    const prey = ppl.filter(p => roomAt(...p.ref.pos) === r && dist(p.ref.pos, k.pos) < 7).sort((a, b) => dist(a.ref.pos, k.pos) - dist(b.ref.pos, k.pos))[0];
    if (prey) k.dir = Math.atan2(prey.ref.pos[1] - k.pos[1], prey.ref.pos[0] - k.pos[0]) + (rand() - 0.5) * 0.8;
    else if (rand() < dt) k.dir += (rand() - 0.5) * 2.5;
    const sp = (prey ? 2.2 : 1.1) * dt, nx = k.pos[0] + Math.cos(k.dir) * sp, nz = k.pos[1] + Math.sin(k.dir) * sp;
    if (walkable(s, nx, nz)) { k.pos[0] = nx; k.pos[1] = nz; } else k.dir += Math.PI * (0.5 + rand());
    k.bite -= dt;
    if (prey && dist(prey.ref.pos, k.pos) < 0.8 && k.bite <= 0) {
      k.bite = 1; prey.ref.health -= 3;
      if (prey.id === "captain") ev.bitten = true;
      else if (!prey.ref._bitLog || s.t - prey.ref._bitLog > 15) { prey.ref._bitLog = s.t; log(s, "bad", `${prey.name} is being bitten!`); }
    }
  }
  if (s.episode?.kind === "infestation" && !s.episode.done) {
    if (s.creatures.length === 0) endEpisode(s, "the creatures are gone.", true);
    else if (!s.episode._n || s.creatures.length >= s.episode._n * 2) { s.episode._n = s.creatures.length; if (s.creatures.length > 3) { log(s, "sys", `Internal sensors: ${s.creatures.length} small life forms aboard.`); fact(s, `Internal sensors count ${s.creatures.length} small creatures aboard.`); } }
  }

  // security chief shoots creatures in the same room
  const sec = s.crew.find(c => c.id === "security");
  if (sec && !sec.dead && sec.stunned <= 0 && sec.infection < 1) {
    sec._cd = (sec._cd || 0) - dt;
    const k = s.creatures.find(k => roomAt(...k.pos) === roomAt(...sec.pos) && dist(k.pos, sec.pos) < 8);
    if (k && sec._cd <= 0) { sec._cd = 1.6; if (rand() < 0.6) { s.creatures.splice(s.creatures.indexOf(k), 1); ev.shots = (ev.shots || []).concat([[sec.pos, k.pos]]); } }
  }

  // vessel
  const V = s.vessel;
  if (V && V.state !== "gone") {
    if (V.state === "approaching") { V.dist = Math.max(8, V.dist - dt * 0.5); }
    // we warped away: they're left behind
    if (s.nav?.course && V.state !== "destroyed") { V.state = "gone"; log(s, "helm", `We've left the ${V.name} behind.`); endVessel(s); }
    if (V.state === "fleeing") { V.dist += dt * 2; if (V.dist > 90) { V.state = "gone"; log(s, "helm", "They're out of sensor range."); endVessel(s); } }
    if (V.hostile && V.state !== "fleeing" && V.dist < 25) {
      V.fire_cd -= dt;
      if (V.fire_cd <= 0) {
        V.fire_cd = 7 + rand() * 4; ev.hit = true;
        if (s.ship.shields && s.ship.power > 10) { s.ship.power -= 9; log(s, "sys", `Impact on the shields. Power ${Math.round(s.ship.power)}%.`); }
        else { s.ship.hull -= 12; const victim = pick(people(s)); victim.ref.health -= 15; log(s, "bad", `Hull hit! Hull ${Math.round(s.ship.hull)}%. ${victim.id === "captain" ? "You're thrown into a bulkhead." : victim.name + " is hurt."}`); }
        fact(s, `${V.name} is firing on us.`);
      }
    }
  }
  if (s.ship.shields) s.ship.power = Math.max(0, s.ship.power - dt * 0.05);
  else s.ship.power = Math.min(100, s.ship.power + dt * 0.3);
  if (s.ship.power <= 0 && s.ship.shields) { s.ship.shields = false; log(s, "bad", "Shields down - no power."); }
  if (s.player.phaser.charge < 100 && roomAt(...P.pos) === "engineering") s.player.phaser.charge = Math.min(100, P.phaser.charge + dt * 8);
  for (const r of Object.keys(s.ship.vented)) { s.ship.vented[r] -= dt; if (s.ship.vented[r] <= 0) { delete s.ship.vented[r]; log(s, "sys", `${ROOMS[r].name} repressurised.`); } }

  // deaths
  for (const p of people(s)) if (p.ref.health <= 0) {
    p.ref.dead = true; p.ref.health = 0;
    if (p.id === "captain") { log(s, "bad", "You die. The Halcyon goes on without its captain."); ev.dead = true; }
    else { log(s, "bad", `${p.name} is dead.`); fact(s, `${p.name} died.`); }
  }
  if (s.ship.hull <= 0) { s.player.dead = true; log(s, "bad", "The hull fails. The Halcyon breaks apart."); ev.dead = true; }
  if (s.episode?.kind === "contagion" && !s.episode.done && s.t - s.episode.started > 20 && !people(s).some(p => p.ref.infection > 0)) endEpisode(s, "no one aboard is infected any more.", true);
}

function cure(s, ref, name, by) { ref.infection = 0; ref.immune = true; ref._symp = ref._coll = false; log(s, "good", `${by} injects ${name}. ${name === "you" ? "Your breathing eases within a minute." : name + "'s breathing eases."}`); fact(s, `${name} has been treated and is recovering.`); }
function endVessel(s) {
  const V = s.vessel;
  if (s.episode?.kind !== "vessel" || s.episode.done) return;
  const sickAboard = people(s).some(p => p.ref.infection > 0);
  const ct = s.nav?.contacts.find(c => c.id === V.contact);
  if (ct) s.nav.contacts.splice(s.nav.contacts.indexOf(ct), 1); // met and done: off the map
  if (s.episode.routine) { endEpisode(s, V.state === "destroyed" ? `you destroyed the ${V.name}, a ${V.truth === "patrol" ? "patrol ship" : V.truth === "trader" ? "trading ship" : "survey ship"} that meant no harm.` : `we parted ways with the ${V.name}.`, V.state !== "destroyed"); return; }
  if (V.state === "destroyed") endEpisode(s, V.truth === "pirates" ? "the raider is destroyed." : `you destroyed a ship full of ${V.truth === "plague" ? "sick refugees" : "desperate people"}. ${V.truth === "plague" ? "" : "They were never a threat."}`, V.truth === "pirates");
  else if (sickAboard) { s.episode.kind = "contagion"; s.episode.title += " (aftermath)"; s.episode.started = s.t; log(s, "doctor", "The survivors brought something with them, Captain."); }
  else endEpisode(s, V.state === "helped" ? "the survivors are safe aboard." : V.state === "gone" ? "the other ship is gone." : "the standoff is over.", V.state !== "gone" || V.truth === "pirates");
}

// ---------------------------------------------------------------- the phaser and hyposprays (real items)
export function firePhaser(s, hit) {
  const ph = s.player.phaser, cost = ph.mode === "kill" ? 10 : 5;
  if (ph.charge < cost) return { msg: "Click. The phaser is drained - recharge it in engineering." };
  ph.charge -= cost;
  if (!hit) return { msg: null };
  if (hit.kind === "creature") { const i = s.creatures.findIndex(k => k.id === hit.id); if (i >= 0) s.creatures.splice(i, 1); return { msg: null }; }
  if (hit.kind === "crew") {
    const c = s.crew.find(c => c.id === hit.id); if (!c || c.dead) return { msg: null };
    if (ph.mode === "kill") { c.dead = true; c.health = 0; log(s, "bad", `You shot ${c.name} with the phaser on kill. They're dead.`); fact(s, `The captain shot and killed ${c.name}.`); }
    else { c.stunned = 30; log(s, "bad", `You stun ${c.name}. They drop to the deck.`); fact(s, `The captain stunned ${c.name} with a phaser.`); }
    return { msg: null };
  }
  return { msg: null };
}
// Bodies can be searched (E next to them): what each person carried is decided by their job
const LOOT = {
  security: [{ name: "phaser power cell", emoji: "🔋", kind: "tool", use: "phaser_cell", mass_kg: 0.3, desc: "A spare sidearm power cell. Snaps into your phaser for a full charge." }],
  doctor: [{ name: "field medkit", emoji: "🩹", kind: "medical", mass_kg: 1.2, desc: "Dressings, a splint and painkillers." }, { hypos: 2 }],
  engineer: [{ name: "multitool", emoji: "🔧", kind: "tool", mass_kg: 0.4, desc: "A worn engineer's multitool with a dozen bits." }],
  science: [{ name: "handheld scanner", emoji: "📟", kind: "tool", mass_kg: 0.5, desc: "A palm-sized sensor unit. Still logging." }],
  helm: [{ name: "ration bar", emoji: "🍫", kind: "food", mass_kg: 0.1, desc: "A dense, dull-tasting emergency ration." }],
};
function lootBody(s, c) {
  c.looted = true;
  const got = [];
  for (const it of [...(LOOT[c.id] || [{ name: "ration bar", emoji: "🍫", kind: "food", mass_kg: 0.1, desc: "A dense, dull-tasting emergency ration." }]), { name: `${c.name.split(" ")[0]}'s comm badge`, emoji: "📛", kind: "object", mass_kg: 0.02, desc: `${c.name}'s communicator badge. Still warm.` }]) {
    if (it.hypos) { s.player.hypos += it.hypos; got.push(`${it.hypos} hyposprays`); continue; }
    (s.inventory ||= []).push({ ...it, id: "loot" + Math.floor(rand() * 1e9) }); got.push(`${it.emoji} ${it.name}`);
  }
  return `You search ${c.name}'s body and take: ${got.join(", ")}. (I for your inventory)`;
}
export function pickUpItem(s) {
  const it = s.items.find(i => dist(i.pos, s.player.pos) < 1.6);
  if (!it) { const body = s.crew.find(c => c.dead && !c.looted && !c.away && dist(c.pos, s.player.pos) < 1.8); if (body) return lootBody(s, body); return s.crew.some(c => c.dead && c.looted && dist(c.pos, s.player.pos) < 1.8) ? "You've already searched this body." : "Nothing to pick up here."; }
  s.items.splice(s.items.indexOf(it), 1);
  if (it.kind === "fab") { (s.inventory ||= []).push(it.item); return `You take the ${it.item.name}. (I for your inventory)`; }
  s.player.hypos++;
  return `You take a hypospray (${s.player.hypos} carried). Press F with it on someone (Q to inject yourself).`;
}

// ---------------------------------------------------------------- the fabricator (mess hall): turns ship power into objects
export const FABRICATOR = { pos: [4.6, 9.3], pad: [3.4, 9.0] };
const FAB_BANNED = /\b(alive|living|live (animal|creature)|animal|pet|person|people|human|baby|child|clone|crew ?member|organ(s)? for transplant|antimatter|explosive|bomb|grenade|warhead|nuke|nuclear|gun|rifle|pistol|phaser|weapon|poison|toxin|cure|vaccine|antidote)\b/i;
export function nearFabricator(s, at) { const p = at?.pos || s.player.pos; return dist(p, FABRICATOR.pos) < 3.2; }
// spec comes from the AI (brain.fabricateSpec); the limits are checked here
export function fabricate(s, spec, request) {
  if (!spec?.possible) return { ok: false, msg: `Fabricator: unable to comply. ${(String(spec?.reason || "").match(/^[^.!?]*[.!?]/) || [""])[0]}`.trim() };
  const text = `${request} ${spec.name} ${spec.desc}`;
  if (FAB_BANNED.test(request) || FAB_BANNED.test(spec.name)) return { ok: false, msg: "Fabricator: unable to comply. Living things, weapons, explosives and medicines for unknown illnesses are locked out by safety protocols." };
  const kg = Math.max(0.01, Number(spec.mass_kg) || 0.5);
  if (kg > 40) return { ok: false, msg: `Fabricator: unable to comply. The ${spec.name} (${Math.round(kg)} kg) is too large for the fabricator pad.` };
  const cost = Math.round(1 + kg * 1.2);
  if (s.ship.power - cost < 10) return { ok: false, msg: `Fabricator: insufficient power (needs ${cost}%).` };
  s.ship.power -= cost;
  const item = { id: "fab" + Math.floor(s.t * 1000), name: String(spec.name).slice(0, 40), emoji: spec.emoji || "📦", kind: spec.kind || "object", desc: String(spec.desc || "").slice(0, 300), mass_kg: kg };
  s.items.push({ id: item.id, kind: "fab", pos: [...FABRICATOR.pad], item });
  fact(s, `The captain fabricated ${item.name}.`);
  return { ok: true, msg: `The fabricator hums. ${item.emoji} ${item.name} materialises on the pad. (${cost}% power)`, item, text };
}
export function useInventoryItem(s, idx) {
  const it = (s.inventory || [])[idx]; if (!it) return null;
  const P = s.player;
  if (it.use === "phaser_cell") { s.inventory.splice(idx, 1); P.phaser.charge = 100; return "You snap the cell into your phaser. Fully charged."; }
  if (it.kind === "food" || it.kind === "drink") { s.inventory.splice(idx, 1); P.health = Math.min(100, P.health + 3); return `You ${it.kind === "drink" ? "drink" : "eat"} the ${it.name}.`; }
  if (it.kind === "medical") { s.inventory.splice(idx, 1); P.health = Math.min(100, P.health + 20); return `You use the ${it.name}. ${P.infection > 0 ? "It eases the pain, but it does nothing for the sickness." : "You feel better."}`; }
  return `You turn the ${it.name} over in your hands. ${it.desc}`;
}
export function dropInventoryItem(s, idx) {
  const it = (s.inventory || [])[idx]; if (!it) return null;
  s.inventory.splice(idx, 1); s.items.push({ id: it.id, kind: "fab", pos: [s.player.pos[0] + 0.5, s.player.pos[1]], item: it });
  return `You put down the ${it.name}.`;
}
export function useHypo(s, crewId) {
  if (s.player.hypos <= 0) return null;
  if (crewId === "self") { s.player.hypos--; cure(s, s.player, "you", "You"); return "done"; }
  const c = s.crew.find(c => c.id === crewId); if (!c || c.dead) return null;
  s.player.hypos--; cure(s, c, c.name, "You"); return "done";
}

// ---------------------------------------------------------------- orders: the AI proposes, this decides
const SHIP_ORDERS = ["red_alert", "yellow_alert", "stand_down", "raise_shields", "lower_shields", "hail_vessel", "close_channel", "scan_vessel", "scan_ship", "evasive_course", "fire_weapons", "quarantine_room", "lift_quarantine", "vent_room", "seal_room", "open_room", "intercom", "beam_aboard"];
export const NAV_ORDERS = new Set(["set_course", "full_stop", "enter_orbit", "leave_orbit", "scan_system", "scan_planet", "send_away_team", "recall_away_team", "standing_order", "cancel_standing_order"]);
for (const n of NAV_ORDERS) SHIP_ORDERS.push(n);
export const ORDER_SET = new Set(["none", ...SHIP_ORDERS, "synthesize_cure", "crew_go_to", "crew_follow", "crew_stay", "status_report"]);

// Flying the ship. The AI only names a destination in words; where that is, is worked out here.
function navOrder(s, order, o, text) {
  const out = [], say = (who, line) => out.push({ who, line }), nav = s.nav;
  const star = currentStar(s.seed, nav), sys = star && nav.systems[star.key];
  const words = `${o.destination || ""} ${text || ""}`;
  switch (order) {
    case "set_course": {
      if (s.ship.power < 15) { say("engineer", "We haven't got the power for warp, Captain. Give me time to recharge."); break; }
      if (s.away && !s.away.done) { say("helm", `The away team is still down on ${s.away.planet}, Captain. We'd have to recall them first.`); break; }
      if (/\b(plotted|plot|waypoints?|marked|drawn)\b/.test(String(text).toLowerCase()) && nav.plan?.length) { out.push(...flyPlan(s)); break; }
      const d = findDestination(s, s.seed, o.destination || text, o.destKey);
      if (!d) { say("helm", "Where to, Captain? I don't have anything on long-range sensors to aim for."); break; }
      if (Math.hypot(d.to[0] - nav.pos[0], d.to[1] - nav.pos[1]) < 0.05) { say("helm", "We're already there, Captain."); break; }
      setCourse(s, d);
      const eta = courseSeconds(nav, nav.course);
      say("helm", d.heading != null ? `Coming about to ${d.name}. We'll hold this heading until you say otherwise - full stop when you want to drop out.` : `Course laid in for ${d.name}. Engaging - about ${fmtEta(eta)} at warp.`);
      fact(s, `Heading for ${d.name}.`);
      break; }
    case "full_stop":
      if (s.goal) { s.goal = null; say("helm", "Search suspended."); }
      if (!nav.course) { say("helm", "We're already holding position."); break; }
      nav.course = null; nav.trail.push([...nav.pos]); say("helm", "Dropping out of warp. All stop."); break;
    case "enter_orbit": {
      if (nav.course) { say("helm", "We're at warp, Captain - we need to arrive first."); break; }
      if (!star) { say("helm", "There's nothing to orbit out here - we're between systems."); break; }
      if (!sys?.planets?.length) { say("helm", sys ? "There are no planets in this system." : "Sensors are still mapping the system, Captain. Give it a moment."); break; }
      const p = planetByWords(sys, words);
      nav.orbit = p.i; say("helm", `Entering standard orbit of ${p.name}.`); fact(s, `In orbit of ${p.name}.`);
      // an away sample or a visit to a living world now and then brings something back - rarely
      if (p.life !== "none" && !s.pendingIncident && Math.random() < 0.05) s.pendingIncident = { kind: Math.random() < 0.5 ? "contagion" : "infestation", at: s.t + 60 + Math.random() * 120 };
      break; }
    case "send_away_team": {
      if (nav.course) { say("helm", "We're at warp, Captain - we need to arrive first."); break; }
      if (!sys?.planets?.length) { say("science", star ? "There's nothing here to land on yet, Captain." : "There's nothing out here to land on, Captain."); break; }
      const explicit = /\b(first|second|third|fourth|fifth|sixth)\b/.test(words.toLowerCase()) || sys.planets.some(q => words.toLowerCase().includes(q.name.toLowerCase()));
      const p = nav.orbit != null && !explicit ? sys.planets[nav.orbit] : planetByWords(sys, words);
      out.push(...startAway(s, sys, p, text || o.destination)); break; }
    case "recall_away_team": out.push(...recallAway(s)); break;
    case "standing_order": {
      const goalText = String(o.destination || text).trim();
      s.goal = { text: goalText, crit: null, checked: {}, jumps: 0, started: s.t };
      say("helm", `Standing order logged: ${goalText}. I'll keep us going system to system until it's done - say "cancel the search" to stop.`);
      fact(s, `Standing order: ${goalText}.`); break; }
    case "cancel_standing_order":
      if (!s.goal) say("helm", "There's no standing order to cancel, Captain."); else { s.goal = null; say("helm", "Search called off. Holding here."); } break;
    case "leave_orbit": if (nav.orbit == null) say("helm", "We're not in orbit."); else { nav.orbit = null; say("helm", "Breaking orbit."); } break;
    case "scan_system": case "scan_planet": {
      if (!star) { const st = knownStars(s.seed, nav).length; say("science", `Deep space. Long-range sensors show ${st} star system${st === 1 ? "" : "s"} within range${nav.contacts.length ? ` and ${nav.contacts.length} other ship${nav.contacts.length > 1 ? "s" : ""}` : ""}.`); break; }
      if (!sys) { say("science", "Still compiling the sensor data on this system, Captain."); break; }
      const p = order === "scan_planet" || nav.orbit != null ? (nav.orbit != null && !/\b(first|second|third|fourth|fifth)\b/.test(words) ? sys.planets[nav.orbit] : planetByWords(sys, words)) : null;
      const msg = p ? `${p.name}: ${p.kind}, ${p.gravity_g} g, ${p.surface_temp_c}°C, atmosphere ${p.atmosphere}. ${p.life === "none" ? "No life signs." : p.civilization ? `Life signs - an intelligent species, ${p.civilization}.` : `Life signs: ${p.life}.`} Resources: ${(p.resources || []).join(", ") || "nothing notable"}.`
        : `${sys.name}: a ${star.name} with ${sys.planets.length} planet${sys.planets.length === 1 ? "" : "s"}: ${sys.planets.map(q => `${q.name} (${q.kind}${q.civilization ? ", inhabited" : q.life !== "none" ? ", life" : ""})`).join(", ")}.`;
      if (p) p.scanned = true;
      fact(s, msg); say("science", msg); break; }
  }
  return out;
}

// "at" = where the captain was standing when they spoke (they may have walked off while the AI was thinking)
export function canHear(s, c, viaComm, at) {
  if (!c || c.dead || c.stunned > 0 || c.infection >= 1) return false;
  if (c.away) return !!viaComm;
  const p = at?.pos || s.player.pos;
  return viaComm || (roomAt(...c.pos) === roomAt(...p) && dist(c.pos, p) < 9);
}
// Orders the captain's words clearly contain, whatever the AI picked ("stand down and drop shields" = two orders)
export function ordersInText(text) {
  const t = String(text).toLowerCase(), out = [];
  const off = "(stand down|cancel|disable|end|turn off|stop|deactivate|drop|secure|clear|kill|switch off|no more|lift)";
  if (new RegExp(`${off}\\b[^.]*\\balert|\\balert\\b[^.]*\\b(off|over|cancel|cancelled|down)\\b|\\bstand(ing)? down\\b`).test(t)) out.push("stand_down");
  else if (/\bred alert\b/.test(t)) out.push("red_alert");
  else if (/\byellow alert\b/.test(t)) out.push("yellow_alert");
  if (/\b(lower|drop|disable|deactivate|turn off|take down|power down|switch off|kill)\b[^.]*\bshields?\b|\bshields?\b[^.]*\b(down|off)\b/.test(t)) out.push("lower_shields");
  else if (/\b(raise|activate|turn on|put up|bring up|energi[sz]e|switch on)\b[^.]*\bshields?\b|\bshields?\b[^.]*\bup\b/.test(t)) out.push("raise_shields");
  if (/\b(recall|beam (them|the team) up|bring (them|the team|the away team|everyone) (back|up|home))\b/.test(t)) out.push("recall_away_team");
  else if (/\b(away team|landing party|convoy|shuttle (down|to)|send (a |the )?(team|party|people|crew|shuttle|convoy) (down|to|over)|go down to|land on)\b/.test(t)) out.push("send_away_team");
  if (/\b(cancel|stop|abort|call off|end)\b[^.]*\b(search|standing order|exploring|looking)\b/.test(t)) out.push("cancel_standing_order");
  else if (/\b(keep (exploring|searching|looking)|until (you|we) find|don'?t stop until|search (for|until)|look for (a|an|another)\b|find (me |us )?(a|an)\b[^.]*\b(planet|world|system|ship))\b/.test(t)) out.push("standing_order");
  if (/\b(all stop|full stop|drop out of warp|stop the ship|halt the ship|stop here)\b/.test(t)) out.push("full_stop");
  else if (/\b(standard )?orbit\b/.test(t) && !/\b(leave|break)\b/.test(t) && !out.includes("send_away_team")) out.push("enter_orbit");
  else if (!out.includes("standing_order") && /\b(intercept|set (a )?course|lay in a course|take us (to|toward)|head (for|to|toward)|fly (us )?to|warp to|go to warp)\b/.test(t) && !/\b(bridge|medbay|sickbay|engineering|cargo|mess|airlock|corridor)\b/.test(t)) out.push("set_course");
  return out;
}
const CONFLICT = { set_course: ["evasive_course", "full_stop"], enter_orbit: ["set_course"], standing_order: ["set_course", "full_stop", "cancel_standing_order"], send_away_team: ["enter_orbit", "recall_away_team"], recall_away_team: ["send_away_team"], cancel_standing_order: ["standing_order", "full_stop"], stand_down: ["red_alert", "yellow_alert"], red_alert: ["stand_down", "yellow_alert"], yellow_alert: ["stand_down", "red_alert"], lower_shields: ["raise_shields"], raise_shields: ["lower_shields"] };
export function applyOrder(s, o, viaComm, text, at) {
  const out = [];
  const say = (who, line) => out.push({ who, line });
  const P = s.player, onBridge = roomAt(...(at?.pos || P.pos)) === "bridge";
  const bridgeCrew = s.crew.filter(c => c.station === "bridge" && !c.dead && c.stunned <= 0 && c.infection < 1 && roomAt(...c.pos) === "bridge");
  const addressee = crewById(s, o.addressee);
  const heard = addressee && canHear(s, addressee, viaComm, at);
  // every order in the sentence; what the words plainly say beats a contradicting AI pick
  const fromText = ordersInText(text);
  let list = [o.order || "none", ...(o.also || []), ...fromText].filter(x => x && x !== "none" && ORDER_SET.has(x));
  for (const x of fromText) list = list.filter(y => !(CONFLICT[x] || []).includes(y));
  if (fromText.includes("full_stop") && !/alert|stand(ing)? down/i.test(text)) list = list.filter(x => x !== "stand_down");
  list = [...new Set(list)];
  if (!list.length) list = ["none"];
  const room = o.room && ROOMS[o.room] ? o.room : null;
  const V = s.vessel;
  let toldNotBridge = false;
  for (const order of list) {
  if (SHIP_ORDERS.includes(order) && !onBridge && !(viaComm && bridgeCrew.length) && !(addressee && heard && order.match(/room|quarantine/))) {
    if (!toldNotBridge) say("sys", viaComm ? "Nobody on the bridge can carry that out." : "You're not on the bridge - use your communicator (start with \"comm\") or go there.");
    toldNotBridge = true; continue;
  }
  switch (order) {
    case "red_alert": s.ship.alert = "red"; say("sys", "Red alert."); break;
    case "yellow_alert": s.ship.alert = "yellow"; say("sys", "Yellow alert."); break;
    case "stand_down": s.ship.alert = "normal"; say("sys", "Standing down from alert."); break;
    case "raise_shields": if (s.ship.power < 10) say("sys", "Not enough power for shields."); else { s.ship.shields = true; say("sys", "Shields up."); } break;
    case "lower_shields": s.ship.shields = false; say("sys", "Shields down."); break;
    case "hail_vessel": if (s.ship.channel) break; if (!V || V.state === "gone" || V.state === "destroyed") say("sys", "There's no one out there to hail."); else { s.ship.channel = true; say("sys", `Channel open to the ${V.name}.`); } break;
    case "close_channel": s.ship.channel = false; say("sys", "Channel closed."); break;
    case "scan_vessel":
      if (!V || V.state === "gone" || V.state === "destroyed") { say("sys", "Nothing on long-range sensors."); break; }
      V.scanned = true;
      { const clue = { trader: "Cargo holds full - mostly metals and foodstuffs. Light defensive weapons, unpowered. Eight life signs.", survey: "Science vessel. Big sensor arrays, no weapons to speak of. Twenty life signs.", patrol: "Armed patrol craft, weapons on standby, not targeting us. Thirty life signs, all healthy.", pirates: "Weapons charged and hidden behind sensor baffles. Hull ID filed off. About forty life signs, all healthy.", desperate: "Their reactor is failing - maybe nine hours of life support left. Twelve life signs.", plague: "Reactor's fine. Fifteen life signs, nine of them weak and feverish. There's a biohazard signature in their air." }[V.truth];
        fact(s, `Scan of ${V.name}: ${clue}`); say("science", clue); }
      break;
    case "scan_ship": {
      const inf = people(s).filter(p => p.ref.infection > 0).map(p => p.name), k = s.creatures.length;
      const msg = `Internal scan: ${inf.length ? `pathogen detected in ${inf.join(", ")}.` : "no pathogens."} ${k ? `${k} small life forms, mostly in the ${ROOMS[roomAt(...s.creatures[0].pos)]?.name.toLowerCase() || "ship"}.` : "No stowaways."} Hull ${Math.round(s.ship.hull)}%, power ${Math.round(s.ship.power)}%.`;
      fact(s, msg); say("science", msg); if (inf.length) s.episode && (s.episode.sampled ||= s.crew.find(c => c.id === "doctor")?.dead === false); break; }
    case "evasive_course": if (V && V.state !== "gone") { V.state = "fleeing"; say("helm", "Coming about. Full burn."); } else say("helm", "Evasive pattern - from what, Captain?"); break;
    case "fire_weapons":
      if (!V || V.state === "gone" || V.state === "destroyed") { say("sys", "No target."); break; }
      if (s.ship.alert !== "red") { s.ship.alert = "red"; }
      if (/warning|across (their|the) bow|\bmiss/i.test(text || "")) { // a warning shot is aimed to miss
        say("sys", `A warning shot flashes past the ${V.name}'s bow.`); fact(s, `We fired a warning shot at ${V.name}.`);
        if (V.truth === "pirates") V.hostile = true;
        break;
      }
      V.hp -= 35; V.hostile = V.hostile || V.truth === "pirates" || V.truth === "patrol"; say("sys", `Weapons fire hits the ${V.name}.`); fact(s, `We fired on ${V.name}.`);
      if (V.hp <= 0) { V.state = "destroyed"; say("bad", `The ${V.name} breaks apart.`); endVessel(s); }
      else if (V.truth === "patrol") { V.state = "attacking"; say("bad", `The ${V.name} returns fire!`); }
      else if (V.truth !== "pirates") { V.state = "fleeing"; say("sys", `The ${V.name} turns and runs.`); }
      break;
    case "beam_aboard":
      if (!V || V.state === "gone" || V.state === "destroyed") { say("sys", "No one to bring aboard."); break; }
      if (V.truth === "pirates") { say("sys", `The ${V.name} refuses to send anyone.`); break; }
      if (ROUTINE.has(V.truth)) { say("sys", `The ${V.name} has no one who needs to come aboard.`); break; }
      if (V.dist > 15) { say("helm", "We need to be closer to dock - they're still out of range."); break; }
      { const n = V.truth === "plague" ? 3 : 2;
        for (let i = 0; i < n; i++) s.crew.push({ id: "guest" + i, role: `survivor from the ${V.name}`, station: "airlock", spot: [13 + i * 2, -6], emoji: "🧑", name: `${V.species === "human" ? "Survivor" : V.species} ${i + 1}`, background: `A survivor from the ${V.name}.`, personality: "exhausted, frightened", quirk: "", gender: "nonbinary", age: 30,
          pos: [13 + i * 2, -6], path: [], health: 70, infection: V.truth === "plague" ? 0.3 + i * 0.1 : 0, immune: false, stunned: 0, dead: false, mode: "station", memory: [], voice: 5 + i, guest: true });
        V.state = "helped"; V.boarded = true; say("sys", `${n} survivors come through the airlock.`); fact(s, `${n} survivors from the ${V.name} are in our airlock.`); endVessel(s); }
      break;
    case "quarantine_room": case "seal_room":
      if (!room || room === "corridor") { say("sys", "Which room?"); break; }
      s.ship.sealed[room] = true; say("sys", `${ROOMS[room].name} door sealed.`); fact(s, `${ROOMS[room].name} is sealed.`); break;
    case "lift_quarantine": case "open_room":
      if (!room) { say("sys", "Which room?"); break; }
      delete s.ship.sealed[room]; say("sys", `${ROOMS[room].name} door open.`); break;
    case "vent_room": {
      if (!room || room === "corridor" || room === "bridge") { say("sys", "That section can't be vented."); break; }
      const inside = people(s).filter(p => roomAt(...p.ref.pos) === room);
      if (inside.length && !o.override) { say("engineer", `There ${inside.length > 1 ? "are" : "is"} ${inside.map(p => p.name).join(", ")} in there. I won't do that without a direct override, Captain.`); break; }
      s.ship.sealed[room] = true; s.ship.vented[room] = 40;
      const before = s.creatures.length; s.creatures = s.creatures.filter(k => roomAt(...k.pos) !== room);
      for (const p of inside) { p.ref.health = 0; }
      if (room === "cargo") s.ship.cargoFood = 0;
      say("sys", `${ROOMS[room].name} vented to space.${before - s.creatures.length ? ` ${before - s.creatures.length} creatures blown out.` : ""}${inside.length ? ` ${inside.map(p => p.name).join(", ")} ${inside.length > 1 ? "were" : "was"} inside.` : ""}`);
      fact(s, `${ROOMS[room].name} was vented to space.`);
      break; }
    case "synthesize_cure":
      if (!s.episode?.sampled) say("doctor", "I can't make a cure for something I haven't got a sample of.");
      else if (!s.episode.cure_done) say("doctor", `I'm ${Math.round(s.episode.cure)}% of the way there. I need to be in the medbay to work.`);
      break;
    case "crew_go_to": if (addressee && heard && room) { addressee.mode = "goto"; addressee.gotoRoom = room; addressee.gotoPoint = null; addressee.path = []; addressee._toldSealed = false; } break;
    case "crew_follow": if (addressee && heard) { addressee.mode = "follow"; addressee.path = []; } break;
    case "crew_stay": if (addressee && heard) { addressee.mode = "stay"; addressee.path = []; } break;
    case "intercom": say("sys", `Shipwide: "${String(text).replace(/^(comm|intercom|all hands)[,: ]*/i, "").slice(0, 160)}"`); break;
    default: if (NAV_ORDERS.has(order)) out.push(...navOrder(s, order, o, text)); break;
  }
  }
  // the other vessel's reaction (only if the channel is open)
  if (V && s.ship.channel && (o.addressee === "vessel" || o.vessel_reply)) {
    if (o.vessel_reply) out.push({ who: "vessel", line: `${V.captain}: ${o.vessel_reply}` });
    const a = o.vessel_action;
    if (a === "attack" && V.truth === "pirates") { V.hostile = true; V.state = "attacking"; }
    if (a === "flee" || a === "surrender") { if (V.truth === "pirates" && a === "flee") V.state = "fleeing"; if (a === "surrender") { V.hostile = false; V.state = "surrendered"; endVessel(s); } }
    if ((a === "send_survivors" || a === "comply") && V.truth !== "pirates") { V.agreed = true; V.dist = Math.min(V.dist, 12); }
  }
  return out;
}

// Where the ship is and what's known about it, for the crew to talk about (only what sensors have actually found)
export function navContext(s) {
  const nav = s.nav; if (!nav) return null;
  const star = currentStar(s.seed, nav), sys = star && nav.systems[star.key];
  const c = {
    location: nav.course ? `at warp, heading for ${nav.course.name}` : star ? (sys ? `in the ${sys.name} system (${star.name})` : `at an unexplored ${star.name}, sensors still mapping it`) : "holding position in deep space between star systems",
    sector: `${Math.floor(nav.pos[0])},${Math.floor(nav.pos[1])} (space goes on in every direction)`,
    systems_visited: Object.keys(nav.visited).length,
  };
  if (nav.course) c.eta_seconds = etaSeconds(nav, nav.course.to);
  if (sys) c.this_system = { name: sys.name, star: sys.star_desc || star.name, about: sys.summary,
    planets: sys.planets.map(p => ({ name: p.name, kind: p.kind, gravity_g: p.gravity_g, surface_temp_c: p.surface_temp_c, atmosphere: p.atmosphere, water: p.water, moons: p.moons, life: p.life, civilization: p.civilization, resources: p.resources, about: p.desc })) };
  if (sys && nav.orbit != null) { const p = sys.planets[nav.orbit]; c.orbiting = { name: p.name, history: p.history, ...(p.species ? { people: { species: p.species, look: p.species_look, culture: p.culture, attitude_to_visitors: p.attitude } } : {}) }; }
  const near = nav.contacts.filter(k => !k.met).map(k => ({ ship: k.name || "unidentified contact", distance_sectors: +Math.hypot(k.pos[0] - nav.pos[0], k.pos[1] - nav.pos[1]).toFixed(1) }));
  if (near.length) c.ships_on_long_range_sensors = near;
  const others = Object.entries(nav.systems).filter(([k, v]) => v?.name && k !== star?.key).map(([, v]) => v.name);
  if (others.length) c.charted_systems = others.slice(-10);
  return c;
}

export function aiContext(s, viaComm, at) {
  const pr = roomAt(...(at?.pos || s.player.pos));
  const ctx = {
    episode: s.episode && !s.episode.done ? s.episode.title : "routine exploration",
    navigation: navContext(s),
    inventory: (s.inventory || []).map(i => i.name),
    captain: { room: pr, health: Math.round(s.player.health), visibly_sick: s.player.infection > 0.35, using_communicator: !!viaComm },
    ship: { alert: s.ship.alert, shields: s.ship.shields, power: Math.round(s.ship.power), hull: Math.round(s.ship.hull), sealed_rooms: Object.keys(s.ship.sealed), channel_open: s.ship.channel },
    crew: s.crew.map(c => ({ id: c.id, name: c.name, role: c.role, room: c.away ? `away team on ${c.away}` : roomAt(...c.pos), can_hear_captain: canHear(s, c, viaComm, at),
      status: c.dead ? "dead" : c.stunned > 0 ? "unconscious" : c.infection >= 1 ? "collapsed" : c.infection > 0.35 ? "sick (coughing)" : "fine",
      background: c.background, personality: c.personality, quirk: c.quirk, recent_conversation: c.memory.slice(-4) })),
    known_facts: s.facts.slice(-10),
    rooms: Object.keys(ROOMS),
  };
  if (s.goal) ctx.standing_order = { goal: s.goal.text, systems_checked: Object.keys(s.goal.checked).length, criteria: s.goal.crit ? s.goal.crit.summary : "being worked out" };
  else if (s.lastGoal) ctx.last_standing_order = s.lastGoal;
  if (s.away && !s.away.done) ctx.away_team = { planet: s.away.planet, purpose: s.away.purpose, members: s.away.crew.map(id => s.crew.find(c => c.id === id)?.name), back_in_seconds: Math.max(0, Math.round(s.away.end - s.t)), note: "they can only be reached by comm" };
  const V = s.vessel;
  if (V && V.state !== "gone" && V.state !== "destroyed") {
    ctx.vessel = { name: V.name, captain: V.captain, species: V.species, distance_km: Math.round(V.dist), state: V.state, scanned: V.scanned };
    // the crew never sees the hidden truth; only the vessel captain call does (brain.vesselTalk)
    if (V.memory?.length) ctx.vessel_channel_log = V.memory.slice(-6);
  }
  return ctx;
}

// What the other captain secretly knows (fed only to brain.vesselTalk)
export function vesselTruthText(V) {
  return {
    trader: "You are an ordinary merchant crew on a long haul. Friendly but businesslike: you'll swap news, gossip about nearby systems and offer to trade. Nothing dramatic is going on.",
    survey: "You are scientists on a long survey mission, like the Halcyon. Curious, friendly, happy to compare star charts and talk about what you've found. Nothing dramatic is going on.",
    patrol: "You patrol this region for the local government. Polite but firm: you ask who they are, where they're headed and their business. You're lawful, not hostile, unless fired upon.", desperate: "Your reactor is dying and life support will fail within hours. You are honest and desperate for rescue; you will gladly send your people across.",
    pirates: "You are raiders pretending to be a damaged freighter. You want the Halcyon to come close or lower its shields so you can board and loot it. You lie smoothly; if they see through you or threaten you, you may attack.",
    plague: "Half your crew is sick with a contagious fever. You badly want to send your people aboard the Halcyon and you downplay the sickness ('just exhaustion', 'a mild flu') if asked." }[V.truth];
}

// ---------------------------------------------------------------- courses: a place, a heading, or the captain's plotted waypoints
const fmtEta = sec => sec < 90 ? `${sec} seconds` : `${Math.round(sec / 60)} minutes`;
function setCourse(s, d) { s.nav.course = { ...d, contact: d.contact || null, t0: s.t }; s.nav.orbit = null; }
export function flyPlan(s) {
  const nav = s.nav, out = [];
  if (!nav.plan?.length) return [{ who: "helm", line: "There's no course plotted on the map, Captain." }];
  if (s.ship.power < 15) return [{ who: "engineer", line: "We haven't got the power for warp, Captain." }];
  if (s.away && !s.away.done) return [{ who: "helm", line: `The away team is still down on ${s.away.planet}. We'd have to recall them first.` }];
  setCourse(s, routeDest(nav, nav.plan)); nav.plan = [];
  out.push({ who: "helm", line: `Following the plotted course - ${nav.course.total} waypoint${nav.course.total > 1 ? "s" : ""}, about ${fmtEta(courseSeconds(nav, nav.course))} in all.` });
  fact(s, "Following a plotted course."); return out;
}
export function flyHeading(s, point) {
  const nav = s.nav;
  if (s.ship.power < 15) return [{ who: "engineer", line: "We haven't got the power for warp, Captain." }];
  if (s.away && !s.away.done) return [{ who: "helm", line: `The away team is still down on ${s.away.planet}.` }];
  const b = (Math.atan2(point[0] - nav.pos[0], -(point[1] - nav.pos[1])) * 180 / Math.PI + 360) % 360;
  setCourse(s, headingDest(nav, b, `bearing ${String(Math.round(b)).padStart(3, "0")}`));
  return [{ who: "helm", line: `Coming about to bearing ${String(Math.round(b)).padStart(3, "0")}. Holding this heading until you call a stop.` }];
}

// ---------------------------------------------------------------- away missions: a shuttle team goes down; the code decides what happens
const AWAY_HAZARDS = { barren: ["slipped on loose scree and wrenched a knee", "tore a suit glove on sharp rock"], ice: ["went through thin ice into a crevasse - pulled out with a broken wrist", "got frostbite when a suit heater failed"],
  desert: ["was caught in a dust storm and cracked a rib in a fall", "collapsed from heat exhaustion"], ocean: ["was knocked off the shoreline rocks by a wave", "was stung by something in the shallows"],
  garden: ["was bitten by an animal in the undergrowth", "fell down a ravine bank and broke an ankle"] };
export function startAway(s, sys, p, purpose) {
  const say = (who, line) => [{ who, line }];
  if (s.away && !s.away.done) return say("science", `The team is still down on ${s.away.planet}, Captain.`);
  if (p.type === "gas") return say("science", `${p.name} is a gas giant - there's no surface to land on. The shuttle would be crushed long before it found anything solid.`);
  if (p.type === "lava" || p.type === "toxic" || p.surface_temp_c > 150 || p.surface_temp_c < -200) return say("science", `Nobody's going down to ${p.name}, Captain. At ${p.surface_temp_c} °C with ${p.atmosphere}, the surface would kill a team in minutes.`);
  if (p.gravity_g > 1.8) return say("science", `${p.gravity_g} g is too much, Captain. The shuttle couldn't climb back out and the team couldn't stand.`);
  const ok = c => !c.dead && c.stunned <= 0 && c.infection < 0.35 && !c.away && !c.id.startsWith("guest") && c.health > 50;
  const pick = ["science", "security", "doctor", "engineer"].map(id => s.crew.find(c => c.id === id)).filter(c => c && ok(c)).slice(0, 2);
  if (!pick.length) return say("sys", "There's nobody fit to send.");
  const suits = !/breathable|^nitrogen-oxygen$/.test(p.atmosphere) || p.surface_temp_c < -30 || p.surface_temp_c > 45;
  const dur = Math.round(110 + rand() * 80);
  s.nav.orbit = p.i;
  const cargo = roomCenter("cargo");
  pick.forEach((c, i) => { c.away = p.name; c.pos = [500 + i * 3, 500]; c.path = []; c._cargo = [cargo[0] + i, cargo[1]]; });
  s.away = { sysKey: s.nav.at, i: p.i, planet: p.name, crew: pick.map(c => c.id), purpose: String(purpose || "survey"), start: s.t, end: s.t + dur, suits, done: false };
  p.away = pick.map(c => c.id);
  fact(s, `Away team (${pick.map(c => c.name).join(", ")}) on ${p.name}.`);
  return [{ who: pick[0].id, line: `Shuttle away from the cargo bay. ${pick.map(c => c.name.split(" ")[0]).join(" and ")} heading down to ${p.name}${suits ? " in environment suits" : ""}. We'll report in about ${fmtEta(dur)}.` }];
}
export function recallAway(s) {
  if (!s.away || s.away.done) return [{ who: "sys", line: "There's no team on the surface." }];
  s.away.end = Math.min(s.away.end, s.t + 15); s.away.recalled = true;
  return [{ who: s.away.crew[0], line: "Packing up now, Captain. Shuttle back up in a few moments." }];
}
// called by tick: brings the team back and decides how it went (the AI then writes the report)
function awayTick(s, ev) {
  const A = s.away; if (!A || A.done || s.t < A.end) return;
  A.done = true;
  const [x, y] = A.sysKey.split(",").map(Number), sys = s.nav.systems[A.sysKey], p = sys?.planets[A.i];
  const team = A.crew.map(id => s.crew.find(c => c.id === id)).filter(Boolean);
  const out = [], frac = Math.min(1, (s.t - A.start) / Math.max(1, A.end - A.start + (A.recalled ? 60 : 0)));
  if (p) {
    const hostile = /hostile|wary|suspicious|fear|aggress|territorial|violent|distrust/i.test(p.attitude || "");
    let risk = 0.04 + (["plants and animals", "sea life"].includes(p.life) ? 0.06 : 0) + (p.civilization ? (hostile ? 0.15 : 0.04) : 0) + (A.suits ? 0.03 : 0) + (p.gravity_g > 1.3 ? 0.03 : 0);
    risk *= frac;
    const res = (p.resources || []).slice(0, 1 + Math.floor(rand() * 2));
    out.push(res.length ? `They brought back samples of ${res.join(" and ")}.` : "They brought back rock and soil samples.");
    out.push(p.life === "none" ? "No sign of life anywhere they looked." : p.life === "microbial" ? "Microbial life confirmed in the samples." : p.life === "intelligent" ? "" : `Confirmed: ${p.life}.`);
    if (p.civilization) {
      const meet = /\b(contact|meet|talk|greet|natives|people|speak|introduc|first contact|diplomac)\b/i.test(A.purpose);
      if (meet && hostile && rand() < 0.5) { out.push(`They tried to make contact with the ${p.species}, who drove them off.`); risk += 0.1; }
      else if (meet) out.push(`They made first contact with the ${p.species}. It went peacefully, if warily.`);
      else out.push(rand() < 0.2 ? `A group of ${p.species} spotted them; the team withdrew before it became a problem.` : `They watched the ${p.species} from cover without being seen.`);
    }
    if (rand() < risk && team.length) {
      const hurt = team[Math.floor(rand() * team.length)], why = (AWAY_HAZARDS[p.type] || AWAY_HAZARDS.barren)[Math.floor(rand() * 2)];
      if (rand() < 0.08) { hurt.dead = true; hurt.health = 0; out.push(`${hurt.name} ${why} and didn't survive.`); }
      else { hurt.health = Math.max(15, hurt.health - 35 - rand() * 20); out.push(`${hurt.name} ${why}. Hurt, but alive.`); }
    } else out.push("Nobody was hurt.");
    if (A.recalled) out.push("The mission was cut short by the captain's recall.");
    if (p.life !== "none" && !s.pendingIncident && rand() < 0.04) s.pendingIncident = { kind: "contagion", at: s.t + 40 + rand() * 90 }; // nobody knows yet
    p.away = []; p.visited_by_team = true;
  }
  team.forEach((c, i) => { c.away = null; c.pos = [...(c._cargo || roomCenter("cargo"))]; c.path = []; if (c.mode !== "stay") c.mode = "station"; });
  const lead = team.find(c => !c.dead) || team[0];
  ev.awayBack = { planet: p, sysName: sys?.name, purpose: A.purpose, outcome: out.filter(Boolean), leader: lead?.id };
  fact(s, `Away team back from ${A.planet}. ${out.filter(Boolean).join(" ")}`);
}

// ---------------------------------------------------------------- standing orders: keep going system to system until the goal is met
export function guessGoal(text) { // used if the AI isn't available
  const t = String(text).toLowerCase(), hab = /\b(habitable|earth-?like|liveable|livable|could live|breathable|temperate)\b/.test(t);
  return { kind: /\b(ship|vessel|contact)\b/.test(t) ? "find_ship" : hab || /\bplanet|world\b/.test(t) ? "find_planet" : "explore",
    planet_types: hab ? ["garden"] : /\bocean|water\b/.test(t) ? ["ocean", "garden"] : /\bice\b/.test(t) ? ["ice"] : /\bgas giant\b/.test(t) ? ["gas"] : /\bdesert\b/.test(t) ? ["desert"] : [],
    life: /\b(natives|civili[sz]ation|intelligent|people|aliens)\b/.test(t) ? "intelligent" : /\blife\b/.test(t) ? "some_life" : "any",
    breathable: hab, liquid_water: hab || /\bwater\b/.test(t), temp_min_c: hab ? -10 : -300, temp_max_c: hab ? 35 : 2000, max_gravity_g: hab ? 1.5 : 10, resource: "", summary: text.slice(0, 60) };
}
export function matchPlanet(p, c) {
  if (!c) return false;
  if (c.planet_types?.length && !c.planet_types.includes(p.type)) return false;
  if (c.life === "none" && p.life !== "none") return false;
  if (c.life === "some_life" && p.life === "none") return false;
  if (c.life === "complex_life" && !["plants and animals", "sea life", "intelligent"].includes(p.life)) return false;
  if (c.life === "intelligent" && !p.civilization) return false;
  if (c.breathable && !/breathable|^nitrogen-oxygen$/.test(p.atmosphere)) return false;
  if (c.liquid_water && !["global ocean", "oceans and rivers"].includes(p.water)) return false;
  if (p.surface_temp_c < (c.temp_min_c ?? -300) || p.surface_temp_c > (c.temp_max_c ?? 2000)) return false;
  if (p.gravity_g > (c.max_gravity_g || 10)) return false;
  if (c.resource && !(p.resources || []).some(r => r.toLowerCase().includes(c.resource.toLowerCase().split(/\s+/).pop()))) return false;
  return true;
}
// One step of a standing order, run when the ship is idle. Returns spoken lines.
export function goalStep(s) {
  const g = s.goal, nav = s.nav; if (!g?.crit || nav.course || (s.away && !s.away.done)) return [];
  const out = [], say = (who, line) => out.push({ who, line });
  if (nav.at && !g.checked[nav.at]) {
    const sys = nav.systems[nav.at]; if (!sys) return []; // still surveying
    g.checked[nav.at] = true;
    if (g.crit.kind === "find_planet") {
      const hit = sys.planets.find(p => matchPlanet(p, g.crit));
      if (hit) {
        s.goal = null; s.lastGoal = { text: g.text, found: `${hit.name} (${sys.name})` };
        say("science", `Captain - ${hit.name} in the ${sys.name} system fits the standing order: ${hit.kind}, ${hit.surface_temp_c} °C, ${hit.gravity_g} g, ${hit.atmosphere}, water: ${hit.water}${hit.life !== "none" ? `, life: ${hit.life}` : ""}. Search complete.`);
        fact(s, `Standing order complete: ${hit.name} in ${sys.name} matches "${g.text}".`); return out;
      }
      if (Object.keys(g.checked).length > 1) say("science", `Nothing in ${sys.name} fits. Moving on.`);
    }
  }
  if (g.crit.kind === "find_ship") {
    const c = nav.contacts.find(c => !c.met && isRevealed(nav, Math.floor(c.pos[0]), Math.floor(c.pos[1])));
    if (c) { s.goal = null; setCourse(s, { to: [...c.pos], key: c.id, name: c.name || "the unknown contact", contact: c.id }); say("helm", "Contact on long-range sensors, Captain. Moving to intercept - that completes the search."); return out; }
  }
  if (s.ship.power < 20) { if (!g.waitPower) { g.waitPower = true; say("engineer", "We'll have to sit while the warp core recharges, then carry on."); } return out; }
  g.waitPower = false;
  if (++g.jumps > 40) { s.goal = null; say("helm", `We've searched ${Object.keys(g.checked).length} systems without finding it, Captain. Calling off the search.`); return out; }
  const near = list => list.sort((a, b) => Math.hypot(a.pos[0] - nav.pos[0], a.pos[1] - nav.pos[1]) - Math.hypot(b.pos[0] - nav.pos[0], b.pos[1] - nav.pos[1]));
  const st = near(knownStars(s.seed, nav).filter(st => !g.checked[st.key] && !(g.crit.kind === "explore" && nav.visited[st.key]) && st.key !== nav.at))[0];
  if (st) { setCourse(s, { to: [...st.pos], key: st.key, name: nav.systems[st.key]?.name || `the ${st.name} in sector ${st.key}` }); say("helm", `Continuing the search - heading for ${s.nav.course.name}, about ${fmtEta(courseSeconds(nav, nav.course))}.`); return out; }
  // nothing on sensors: push into the nearest fog
  let best = null, bd = 1e9;
  const cx0 = Math.floor(nav.pos[0]), cy0 = Math.floor(nav.pos[1]);
  for (let x = cx0 - 12; x <= cx0 + 12; x++) for (let y = cy0 - 12; y <= cy0 + 12; y++) if (!isRevealed(nav, x, y)) { const d = Math.hypot(x + 0.5 - nav.pos[0], y + 0.5 - nav.pos[1]); if (d < bd) { bd = d; best = [x + 0.5, y + 0.5]; } }
  if (!best) { s.goal = null; say("helm", "We've charted every sector there is, Captain. Search over."); return out; }
  setCourse(s, { to: best, key: keyOf(Math.floor(best[0]), Math.floor(best[1])), name: `uncharted sector ${Math.floor(best[0])},${Math.floor(best[1])}` });
  say("helm", `No stars on sensors. Pushing out into ${s.nav.course.name} to look.`);
  return out;
}
