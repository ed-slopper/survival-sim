// The desert scenario: endless rolling high desert (Joshua trees, cholla, yucca, granite boulder piles), generated from
// the world seed so it is the same every time you load. The code decides what is where; the survival referee (sim.js +
// the AI) decides what you can do with it. Things become real game items only when you walk up to them.
// Also: the explored-area map (📜 / M) - the desert stays clouded until you have been near it.
import * as THREE from "three";
import { makeIslandSea, makeBirds, addSway, WIND } from "./islandfx.js";
import { newWorld } from "./world.js";
import { spriteImage, cachedScene, regenSprite } from "./imagegen.js";
import { dist as fmtDist, units } from "./units.js";

export const CELL = 16;      // feature cell size (m)
const CHUNK = 64;            // terrain chunk (m)
const EXPLORE_CELL = 8;      // map resolution (m)
export const SIGHT = 32;     // how far around you the map uncovers (m)
const TERRAIN_R = 3, FEATURE_R = 2; // chunks around the player that are built

// ---------------------------------------------------------------- deterministic noise
function h01(seed, ...k) { let h = 2166136261 ^ seed; for (const n of k) { h = Math.imul(h ^ (n | 0), 16777619); h ^= h >>> 13; } h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; return (h >>> 0) / 4294967296; }
const smooth = t => t * t * (3 - 2 * t);
function vnoise(seed, x, z, salt) {
  const xi = Math.floor(x), zi = Math.floor(z), fx = smooth(x - xi), fz = smooth(z - zi);
  const a = h01(seed, xi, zi, salt), b = h01(seed, xi + 1, zi, salt), c = h01(seed, xi, zi + 1, salt), d = h01(seed, xi + 1, zi + 1, salt);
  return (a + (b - a) * fx) * (1 - fz) + (c + (d - c) * fx) * fz;
}
// Which world the generator makes: the desert, or the deserted island (same engine, different ground and plants)
export let BIOME = "desert";
export function setBiome(b) { BIOME = b; }
export const ISLAND_R = 260; // rough radius of the island (m); the sea beyond
// The island: a beach ring around a jungle-covered hill, then the sea floor dropping away. Sea level is y = 0.
function islandHeight(seed, x, z) {
  const ang = Math.atan2(z, x), wob = 0.78 + vnoise(seed, Math.cos(ang) * 2 + 9, Math.sin(ang) * 2 + 9, 4) * 0.42;
  const s = 1 - Math.hypot(x, z) / (ISLAND_R * wob); // 1 at the middle, 0 at the waterline
  const hills = (vnoise(seed, x / 70, z / 70, 2) - 0.5) * 9 + (vnoise(seed, x / 18, z / 18, 3) - 0.5) * 1.2;
  if (s <= 0) return Math.max(-14, s * 40 + 0.2); // under the sea, getting deeper
  if (s < 0.17) return 0.15 + s * 7.5 + (vnoise(seed, x / 9, z / 9, 5) - 0.5) * 0.15; // a wide, flat golden beach
  return 1.42 + Math.pow(s - 0.17, 1.2) * 30 + 0.5 * Math.min(1, (s - 0.17) * 25) + hills * Math.min(1, (s - 0.17) * 6); // a low bank, then the jungle
}
export function heightAt(seed, x, z) {
  if (BIOME === "island") return islandHeight(seed, x, z);
  return (vnoise(seed, x / 160, z / 160, 1) - 0.5) * 16 + (vnoise(seed, x / 48, z / 48, 2) - 0.5) * 4.5 + (vnoise(seed, x / 11, z / 11, 3) - 0.5) * 0.5;
}

// ---------------------------------------------------------------- what can be out there
// weight = chance per slot (3 slots per 16 m cell). loose = can be picked up (an ordinary item once you reach it).
const TRASH = [
  { name: "rusted tin can", emoji: "🥫", materials: ["steel", "rust"], mass_g: 60, tags: ["container"], desc: "A 400 ml food can, label long gone, rusted orange. The lid is still attached by a strip of metal - sharp edged." },
  { name: "empty glass bottle", emoji: "🍾", materials: ["glass"], mass_g: 350, tags: ["container"], desc: "A brown 750 ml glass bottle, sand-scoured, no cap. Intact." },
  { name: "tangle of barbed wire", emoji: "➰", materials: ["steel", "rust"], mass_g: 400, tags: ["cordage"], desc: "About 2 m of rusty barbed wire from an old fence, stiff and springy. The barbs are still sharp." },
  { name: "shredded plastic bag", emoji: "🛍️", materials: ["plastic"], mass_g: 10, tags: [], desc: "A sun-rotted supermarket bag caught on a shrub. Brittle, with a few holes, but most of it holds together." },
  { name: "broken mirror shard", emoji: "🪞", materials: ["glass", "silver"], mass_g: 40, tags: ["reflective", "cutting_tool"], desc: "A hand-sized triangle of broken mirror, edges razor sharp. The silvering is still bright." },
  { name: "old car tire", emoji: "🛞", materials: ["rubber", "steel"], mass_g: 9000, tags: ["fire_tool"], desc: "A bald, sun-cracked car tire half buried in sand. Rubber burns with thick black smoke." },
  { name: "dented aluminium pot", emoji: "🍲", materials: ["aluminium"], mass_g: 300, tags: ["container"], desc: "A small camping pot, about 1 litre, dented on one side, no handle. Sound, no holes." },
];
const MONUMENTS = [
  { name: "stone survey cairn", emoji: "🗿", materials: ["granite"], desc: "A waist-high pile of stacked stones with a rusted iron survey pin hammered into the top. Someone built it on purpose, long ago." },
  { name: "abandoned mine headframe", emoji: "⛏️", materials: ["wood", "steel"], desc: "A weathered timber A-frame over a boarded, partly collapsed mine shaft. Rusted pulley up top, loose planks, old nails." },
  { name: "ruined miner's cabin", emoji: "🏚️", materials: ["stone", "wood", "tin"], desc: "Four low stone walls and no roof. Inside: a collapsed bed frame, broken bottles, sheets of rusted corrugated tin." },
  { name: "rusted-out car", emoji: "🚗", materials: ["steel", "glass", "rubber"], desc: "A stripped 1950s sedan sunk to its axles. No wheels or engine. Cracked glass, torn seat springs, a jammed trunk lid." },
];
export const FEATURES = {
  creosote: { w: 0.20, name: "creosote bush", emoji: "🌿", color: "#7d8a3c", materials: ["wood", "resin"], mass_g: 15000, tags: ["fire_tool"], desc: "A waist-high, olive-green bush with small sticky leaves that smell of rain and tar. Dead twigs at the base snap easily and burn well." },
  joshua: { w: 0.10, name: "Joshua tree", emoji: "🌴", color: "#4f6b2f", materials: ["wood", "fibre"], mass_g: 600000, tags: ["shade"], desc: "A shaggy Joshua tree about 4 m tall: a fibrous trunk splitting into crooked arms, each ending in a cluster of stiff, dagger-sharp leaves. Dead leaves hang down like a skirt. Its shade is thin but real." },
  yucca: { w: 0.06, name: "Mojave yucca", emoji: "🌱", color: "#6f8f5a", materials: ["fibre"], mass_g: 25000, tags: ["cordage"], desc: "A clump of stiff blue-green leaves, each ending in a needle point. The leaf fibres can be stripped and twisted into strong cord." },
  cholla: { w: 0.06, name: "teddy-bear cholla", emoji: "🌵", color: "#c9c07a", materials: ["cactus", "spines"], mass_g: 20000, tags: [], desc: "A metre-tall cactus so densely covered in silvery spines it looks soft. The joints break off at a touch and the barbed spines hook deep into skin." },
  barrel: { w: 0.04, name: "barrel cactus", emoji: "🌵", color: "#5c8a3a", materials: ["cactus", "spines"], mass_g: 40000, tags: [], desc: "A squat, ribbed cactus the size of a bucket with thick hooked red spines. The pulp inside is wet but bitter and alkaline - eating it can cause vomiting and diarrhoea." },
  boulder: { w: 0.07, name: "granite boulder pile", emoji: "🪨", color: "#bba383", materials: ["granite"], mass_g: 9000000, tags: ["shade"], desc: "A heap of huge rounded tan boulders, some as big as a car. Deep shade in the gaps between them; loose flakes of granite at the base." },
  rock: { w: 0.04, loose: true, name: "fist-sized rock", emoji: "🪨", color: "#8f8576", materials: ["granite"], mass_g: 700, tags: ["lever"], desc: "A rough, fist-sized lump of granite with one sharp edge. Good for hammering; it could be knapped against another rock." },
  deadwood: { w: 0.03, loose: true, name: "dry dead branch", emoji: "🪵", color: "#9a8466", materials: ["wood"], mass_g: 800, tags: ["lever", "fire_tool"], desc: "A grey, sun-dried branch about 1 m long from a dead Joshua tree. Light, fibrous, bone dry - it would burn fast." },
  trash: { w: 0.008, loose: true, name: "trash", emoji: "🗑️", color: "#a0a0a0" },
  bones: { w: 0.005, loose: true, name: "bleached animal bones", emoji: "🦴", color: "#e8e2d0", materials: ["bone"], mass_g: 600, tags: [], desc: "The sun-whitened leg bones and jaw of a coyote. Dry and light. A long bone could be broken to a sharp point." },
  rubble: { w: 0.003, name: "pile of rubble", emoji: "🧱", color: "#9a6a52", materials: ["brick", "stone", "rust"], mass_g: 400000, tags: [], desc: "The broken foundation of some old building: chunks of brick, flat stones, a few square nails and scraps of rusted tin in the sand." },
  iron: { w: 0.002, name: "iron ore outcrop", emoji: "🟤", color: "#8a4a32", ore: true, materials: ["hematite", "rock"], mass_g: 5000000, tags: [], desc: "A rust-red, unusually heavy band of rock streaked with dark hematite. Chips of it leave a red-brown smear." },
  coal: { w: 0.001, name: "coal seam", emoji: "⚫", color: "#2a2a2a", ore: true, materials: ["coal", "shale"], mass_g: 3000000, tags: ["fire_tool"], desc: "A black, crumbly seam of low-grade coal exposed in a cut bank. Lumps break off by hand and blacken your fingers. It burns, slowly and hot." },
  silver: { w: 0.0006, name: "silver-bearing quartz vein", emoji: "⚪", color: "#c8ccd4", ore: true, materials: ["quartz", "silver ore"], mass_g: 2000000, tags: [], desc: "A white quartz vein in dark rock with grey, metallic streaks of silver sulphide that tarnish black." },
  gold: { w: 0.0003, name: "gold-flecked quartz vein", emoji: "🟡", color: "#e0b84a", ore: true, materials: ["quartz", "gold"], mass_g: 2000000, tags: [], desc: "A milky quartz vein with tiny yellow flecks of native gold that glint and don't tarnish. There is very little of it." },
  oil: { w: 0.0006, name: "oil seep", emoji: "🛢️", color: "#111111", materials: ["crude oil", "sand"], mass_g: 50000, tags: ["fire_tool"], contents: [{ substance: "crude oil", amount: 20000, unit: "ml" }], desc: "Black, sticky tar oozing from cracked ground into a shallow pool. Smells of asphalt. It burns with a smoky orange flame. Not drinkable." },
  tinaja: { w: 0.003, name: "rock water pocket", emoji: "💧", color: "#3a8aa0", materials: ["granite", "rainwater"], mass_g: 6000, tags: ["water_source"], contents: [{ substance: "rainwater", amount: 6000, unit: "ml" }], desc: "A natural basin worn into the granite, shaded by an overhang, holding stagnant rainwater. Green at the edges, a few drowned insects. Drinkable, if risky." },
  monument: { w: 0.002, name: "landmark", emoji: "🗿", color: "#d8d0b0" },
  pack: { w: 0.0012, loose: true, name: "old canvas daypack", emoji: "🎒", color: "#6a6a3a", materials: ["canvas", "nylon", "plastic"], mass_g: 700, tags: ["clothing"], desc: "A faded olive canvas daypack half buried in the sand. One shoulder strap is frayed but holds; the zip still works. Empty inside, about 20 litres." },
};
// What washes up on the island's beaches (the island's "trash")
const FLOTSAM = [
  { name: "washed-up plastic bottle", emoji: "🧴", materials: ["plastic"], mass_g: 30, tags: ["container"], desc: "A 1.5 litre plastic bottle, sun-faded and scratched, with its cap. Empty. It holds water." },
  { name: "tangle of fishing net", emoji: "🕸️", materials: ["nylon"], mass_g: 900, tags: ["cordage"], desc: "A knotted mass of green nylon fishing net with a few plastic floats. The twine can be cut free and used as cord." },
  { name: "length of frayed rope", emoji: "🪢", materials: ["polypropylene"], mass_g: 400, tags: ["cordage"], desc: "About 3 m of blue ship's rope, frayed at both ends, crusted with salt. Still strong." },
  { name: "orange fishing buoy", emoji: "🟠", materials: ["plastic"], mass_g: 600, tags: ["container"], desc: "A hard orange plastic float the size of a football with a rope eye. Hollow." },
  { name: "broken plank", emoji: "🪵", materials: ["wood"], mass_g: 2500, tags: ["lever"], desc: "A 1 m length of painted boat plank, splintered at one end, with two rusty nails still in it." },
  { name: "glass fishing float", emoji: "🔮", materials: ["glass"], mass_g: 350, tags: ["container", "reflective"], desc: "A green blown-glass float, the size of a grapefruit, in a rotten rope net. It catches the sun." },
  { name: "rubber flip-flop", emoji: "🩴", materials: ["rubber"], mass_g: 120, tags: ["clothing"], worn_slot: "feet", desc: "A single faded rubber sandal, washed up. The strap still holds." },
];
// the island's own things; weights and where on the island they grow / wash up
const ISLAND_FEATURES = {
  palm: { w: 0.2, zone: "jungle", name: "coconut palm", emoji: "🌴", color: "#4f7a2f", materials: ["wood", "fibre"], mass_g: 350000, tags: ["shade"], desc: "A tall, leaning coconut palm, about 12 m, its ringed grey trunk curving toward the sea. A cluster of green and brown coconuts hangs under the fronds far above. Dead fronds and husk fibre lie around the base." },
  coconut: { w: 0.03, zone: "beach", loose: true, name: "fallen coconut", emoji: "🥥", color: "#7a5a32", materials: ["coconut husk", "coconut"], mass_g: 1400, tags: ["container"], contents: [{ substance: "coconut water", amount: 300, unit: "ml" }], desc: "A brown coconut in its fibrous husk, fallen from a palm. It sloshes - there is coconut water inside, and white flesh. The husk has to be torn or cut off first." },
  driftwood: { w: 0.05, zone: "beach", loose: true, name: "piece of driftwood", emoji: "🪵", color: "#b8a88a", materials: ["wood"], mass_g: 1800, tags: ["lever", "fire_tool"], desc: "A silver-grey, sea-smoothed branch about 1.2 m long, dry on top. Salt makes it crackle in a fire." },
  shell: { w: 0.03, zone: "beach", loose: true, name: "large clam shell", emoji: "🐚", color: "#efe6d8", materials: ["shell"], mass_g: 150, tags: ["container", "cutting_tool"], desc: "A palm-sized ridged clam shell, white inside. It holds a little water and the edge can be ground sharp." },
  seaweed: { w: 0.025, zone: "beach", loose: true, name: "clump of seaweed", emoji: "🌿", color: "#3a4a22", materials: ["seaweed"], mass_g: 400, tags: [], desc: "A wet, salty tangle of brown kelp-like seaweed washed up at the tide line. Edible in small amounts, very salty." },
  jbush: { w: 0.24, zone: "jungle", name: "jungle scrub", emoji: "🌿", color: "#3d6b2a", materials: ["wood", "leaves"], mass_g: 30000, tags: ["shade"], desc: "Dense, glossy-leaved tropical scrub as tall as you, laced with vines. The vines can be pulled free as rough cord; the leaves are big enough to thatch with." },
  bamboo: { w: 0.05, zone: "inland", name: "bamboo clump", emoji: "🎋", color: "#8aa84a", materials: ["bamboo"], mass_g: 120000, tags: [], desc: "A thick clump of green bamboo, the canes 4-6 m tall and as thick as your wrist. Hollow between the joints - each section can hold water." },
  banana: { w: 0.03, zone: "inland", name: "wild banana plant", emoji: "🍌", color: "#5f8f3a", materials: ["plant fibre"], mass_g: 60000, tags: ["shade"], desc: "A wild banana plant with huge ragged leaves and a hanging bunch of small green bananas. The leaves make good plates, wraps and roofing." },
  beachrock: { w: 0.025, zone: "inland", name: "volcanic rock outcrop", emoji: "🪨", color: "#4a4440", materials: ["basalt"], mass_g: 6000000, tags: ["shade"], desc: "A heap of black, pitted volcanic rock, sharp-edged and hot in the sun. Loose chunks lie at the base; some break with a glassy edge." },
  rock: { w: 0.03, zone: "jungle", loose: true, name: "lump of basalt", emoji: "🪨", color: "#4a4440", materials: ["basalt"], mass_g: 800, tags: ["lever"], desc: "A fist-sized lump of dark volcanic basalt with one sharp edge. Good for hammering." },
  deadwood: { w: 0.03, zone: "inland", loose: true, name: "dry fallen branch", emoji: "🪵", color: "#8a7458", materials: ["wood"], mass_g: 900, tags: ["lever", "fire_tool"], desc: "A dead branch from the jungle, about 1 m long, dry under the bark. Burns well once it catches." },
  trash: { w: 0.012, zone: "beach", loose: true, name: "flotsam", emoji: "🧴", color: "#a0a0a0" },
  spring: { w: 0.004, zone: "inland", name: "freshwater seep", emoji: "💧", color: "#3a8aa0", materials: ["rock", "fresh water"], mass_g: 8000, tags: ["water_source"], contents: [{ substance: "fresh water", amount: 8000, unit: "ml" }], desc: "A trickle of fresh water seeping out of mossy rock into a small clear pool. It refills slowly. Probably safe, but boiling is safer." },
  crab: { w: 0.006, zone: "beach", name: "crab burrow", emoji: "🦀", color: "#c0603a", materials: ["sand"], mass_g: 5000, tags: [], desc: "A round hole in the wet sand with scuttle tracks around it. A crab lives down there - fast, with a strong pinch." },
};
for (const [k, v] of Object.entries(ISLAND_FEATURES)) FEATURES[`i_${k}`] = { ...v, island: true };
const KINDS = Object.keys(FEATURES).filter(k => !FEATURES[k].island), I_KINDS = Object.keys(FEATURES).filter(k => FEATURES[k].island);
function pickKind(r) { let x = r; for (const k of BIOME === "island" ? I_KINDS : KINDS) { if ((x -= FEATURES[k].w) < 0) return k; } return null; }

const isTrash = k => k === "trash" || k === "i_trash", trashOf = f => f.kind === "i_trash" ? FLOTSAM[f.v % FLOTSAM.length] : TRASH[f.v % TRASH.length];
// Features in one 16 m cell, the same for a given seed
export function featuresInCell(seed, cx, cz) {
  const out = [];
  for (let slot = 0, n = BIOME === "island" ? 6 : 3; slot < n; slot++) { // the island's jungle is thick
    const kind = pickKind(h01(seed, cx, cz, 10 + slot)); if (!kind) continue;
    const x = (cx + 0.1 + h01(seed, cx, cz, 20 + slot) * 0.8) * CELL, z = (cz + 0.1 + h01(seed, cx, cz, 30 + slot) * 0.8) * CELL;
    if (Math.hypot(x, z) < 4) continue; // keep the start clear
    if (BIOME === "island") { const h = heightAt(seed, x, z), zone = FEATURES[kind].zone; if (h < 0.15 || (zone === "beach" && h > 1.5) || (zone === "inland" && h < 1.9) || (zone === "jungle" && h < 1.45)) continue; }
    out.push({ id: `f${cx}_${cz}_${slot}`, kind, x, z, rot: h01(seed, cx, cz, 40 + slot) * 6.283, s: 0.75 + h01(seed, cx, cz, 50 + slot) * 0.6, v: Math.floor(h01(seed, cx, cz, 60 + slot) * 1000) });
  }
  return out;
}
export function featuresNear(seed, x, z, r) {
  const out = [];
  for (let cx = Math.floor((x - r) / CELL); cx <= Math.floor((x + r) / CELL); cx++) for (let cz = Math.floor((z - r) / CELL); cz <= Math.floor((z + r) / CELL); cz++)
    for (const f of featuresInCell(seed, cx, cz)) if (Math.hypot(f.x - x, f.z - z) <= r) out.push(f);
  return out;
}
// The item a feature becomes when you reach it
export function featureItem(f) {
  const d = FEATURES[f.kind];
  const t = isTrash(f.kind) ? trashOf(f) : f.kind === "monument" ? { ...MONUMENTS[f.v % MONUMENTS.length], mass_g: 2000000, tags: ["shade"] } : d;
  return { name: t.name, emoji: t.emoji, materials: [...(t.materials || [])], mass_g: t.mass_g, tags: [...(t.tags || [])], desc: t.desc, ...(t.worn_slot ? { worn_slot: t.worn_slot } : {}), ...(t.contents ? { contents: structuredClone(t.contents) } : {}), fixed: !d.loose && !(isTrash(f.kind) && t.mass_g < 20000) };
}
export const featureName = f => isTrash(f.kind) ? trashOf(f).name : f.kind === "monument" ? MONUMENTS[f.v % MONUMENTS.length].name : FEATURES[f.kind].name;
export const featureEmoji = f => isTrash(f.kind) ? trashOf(f).emoji : f.kind === "monument" ? MONUMENTS[f.v % MONUMENTS.length].emoji : FEATURES[f.kind].emoji;

// ---------------------------------------------------------------- the world
export function newDesertWorld(seed = (Math.random() * 2 ** 31) | 0) {
  const w = newWorld(seed);
  w.scenario = "desert";
  w.time_min = 7 * 60 + 10;
  const a = h01(seed, 7, 7, 7) * Math.PI * 2;
  w.env = { weather: "clear", sea: "none", pos_km: [0, 0], drift_kmh: [0, 0], sightings: [], explored: {}, spawned: {},
    // the way out: a straight two-lane highway somewhere 1.6-3 km away. Nobody tells you which way.
    road: { nx: +Math.cos(a).toFixed(4), nz: +Math.sin(a).toFixed(4), d: Math.round(1600 + h01(seed, 8, 8, 8) * 1400) },
    nearest_land: { id: "none", name: "", pos_km: [0, 0], visible_km: 0 } };
  w.player.pos = [0, 0, 0];
  w.player.vitals.hydration = 70;
  for (const id of ["boat_01", "bench_01", "bilge_water", "beer_can_01"]) delete w.entities[id];
  w.entities.bottle_01 = { id: "bottle_01", name: "plastic water bottle", emoji: "🧴", fixed: false, materials: ["plastic"], mass_g: 25, condition: 90,
    place: { kind: "boat", pos: [0.4, 0, -0.8] }, desc: "A crumpled 1 litre plastic water bottle with a screw cap. About a fifth full of warm water.",
    contents: [{ substance: "water", amount: 200, unit: "ml" }], tags: ["container"] };
  w.entities.cap_01 = { id: "cap_01", name: "baseball cap", emoji: "🧢", fixed: false, materials: ["cotton", "plastic"], mass_g: 90, condition: 85,
    place: { kind: "worn", slot: "head" }, desc: "A faded black baseball cap with a curved brim. Keeps the sun off your face, not your neck.", tags: ["clothing", "shade"] };
  if (BIOME === "island") {
    w.scenario = "island"; w.time_min = 7 * 60 + 45; w.env.weather = "cloudy"; // soft tropical cloud over the sea
    w.env.road = { nx: 1, nz: 0, d: 1e7 }; // no road out here
    // wake up at the waterline, facing inland
    let r = ISLAND_R * 1.4; while (r > 5 && heightAt(seed, Math.cos(a) * r, Math.sin(a) * r) < 0.55) r -= 1;
    w.player.pos = [Math.cos(a) * r, 0, Math.sin(a) * r];
    w.player.vitals.hydration = 64; w.player.vitals.fatigue = 45;
    delete w.entities.cap_01; delete w.entities.bottle_01;
    const [px, , pz] = w.player.pos;
    w.entities.vest_01 = { id: "vest_01", name: "torn orange life jacket", emoji: "🦺", fixed: false, materials: ["nylon", "foam"], mass_g: 600, condition: 60,
      place: { kind: "worn", slot: "torso" }, desc: "A ship's foam life jacket, one strap torn, still soaked. It kept you afloat. It floats, and the orange shows up from far away.", tags: ["clothing"] };
    w.entities.bottle_01 = { id: "bottle_01", name: "washed-up plastic bottle", emoji: "🧴", fixed: false, materials: ["plastic"], mass_g: 30, condition: 85,
      place: { kind: "boat", pos: [px + 0.6, 0, pz + 0.4] }, desc: "A 1.5 litre plastic bottle with its cap, sun-faded, lying at the tide line. Empty.", contents: [], tags: ["container"] };
    // the life raft you came ashore in, beached a few steps along the sand: the first thing you see, and a little to salvage
    const tx = -Math.sin(a), tz = Math.cos(a); let rr = r + 3;
    while (rr > 5 && heightAt(seed, Math.cos(a) * rr + tx * 7, Math.sin(a) * rr + tz * 7) < 0.3) rr -= 0.5;
    const rx = Math.cos(a) * rr + tx * 7, rz = Math.sin(a) * rr + tz * 7, at = (dx, dz) => ({ kind: "boat", pos: [rx + dx, 0, rz + dz] });
    w.entities.raft_01 = { id: "raft_01", name: "torn orange life raft", emoji: "🛟", fixed: false, materials: ["rubber", "nylon"], mass_g: 26000, condition: 35,
      place: at(0, 0), desc: "A four-person inflatable life raft, bright orange, one tube burst and flat, the other still half full of air. The canopy is ripped but there is plenty of orange fabric, a few metres of grab line round the side, and it can be seen from far out at sea.",
      tags: ["shelter", "container"], contents: [] };
    w.entities.rope_01 = { id: "rope_01", name: "coil of yellow nylon rope", emoji: "🪢", fixed: false, materials: ["nylon"], mass_g: 450, condition: 90,
      place: at(1.2, -0.6), desc: "About 8 metres of 8 mm yellow polypropylene rope, tangled with a little seaweed. Floats.", tags: ["cordage"] };
    for (const [i, d] of [[1, [-1, 0.8]], [2, [0.6, 1.3]]]) w.entities[`pouch_0${i}`] = { id: `pouch_0${i}`, name: "emergency drinking water pouch", emoji: "💧", fixed: false, materials: ["plastic"], mass_g: 130, condition: 100,
      place: at(...d), desc: "A sealed 125 ml foil pouch of drinking water from the raft's kit. Tear the corner to drink.", contents: [{ substance: "water", amount: 125, unit: "ml" }], tags: ["container", "food"] };
  }
  return w;
}
const markExplored = (w, x, z) => { for (let ix = Math.floor((x - SIGHT) / EXPLORE_CELL); ix <= Math.floor((x + SIGHT) / EXPLORE_CELL); ix++) for (let iz = Math.floor((z - SIGHT) / EXPLORE_CELL); iz <= Math.floor((z + SIGHT) / EXPLORE_CELL); iz++)
  if (Math.hypot((ix + 0.5) * EXPLORE_CELL - x, (iz + 0.5) * EXPLORE_CELL - z) <= SIGHT) w.env.explored[`${ix},${iz}`] = 1; };
const isExplored = (w, x, z) => !!w.env.explored[`${Math.floor(x / EXPLORE_CELL)},${Math.floor(z / EXPLORE_CELL)}`];

// Called every half second or so: uncover the map, and turn features within reach into real items
// Turn the generated features around (x, z) into real game items (once each). Used around you, and around a fire.
export function materializeAt(w, x, z, r) {
  let changed = false;
  for (const f of featuresNear(w.seed, x, z, r)) {
    if (w.env.spawned[f.id]) continue;
    w.env.spawned[f.id] = 1;
    const it = featureItem(f), id = `${f.kind}_${w.next_id++}`;
    w.entities[id] = { id, condition: 100, quality: 0.5, ...it, feature: f.id, place: { kind: "boat", pos: [f.x, heightAt(w.seed, f.x, f.z), f.z] } };
    changed = true;
  }
  return changed;
}
export function desertStep(w) {
  const [px, , pz] = w.player.pos;
  markExplored(w, px, pz);
  // the ground itself, always underfoot: dig it, scoop it, pile it up, bury things in it
  const g = (w.entities.ground_sand ||= { id: "ground_sand", name: "sand (the ground)", emoji: "🏜️", fixed: true, materials: ["sand", "gravel", "soil"], mass_g: 1e12, condition: 100, quality: 0.5, tags: ["ground"],
    desc: "Coarse, sun-baked granite sand and fine gravel underfoot, everywhere you look. A hand's depth down it is cooler and slightly damp. Easy to dig with hands or a flat tool.", place: { kind: "boat", pos: [px, 0, pz] } });
  g.place = { kind: "boat", pos: [px, 0, pz] };
  if (BIOME === "island") {
    if (/granite/.test(g.desc)) g.desc = "Soft pale sand near the water, packed and damp below the tide line; inland it turns to dark leaf litter over red soil. Easy to dig - water seeps into a hole dug near the sea.";
    // the sea, when you are at the water's edge: a water source (salt water) you can wade into, fill from, fish in
    let shore = null;
    for (let k = 0; k < 9 && !shore; k++) { const a = k / 8 * 6.283, d = k ? 2.5 : 0, x = px + Math.cos(a) * d, z = pz + Math.sin(a) * d; if (heightAt(w.seed, x, z) < 0.05) shore = [x, 0, z]; }
    const s = (w.entities.sea ||= { id: "sea", name: "the sea", emoji: "🌊", fixed: true, immovable: true, feature: "sea", materials: ["seawater"], mass_g: 1e15, condition: 100, quality: 0.5, tags: ["water_source"],
      contents: [], desc: "Warm, clear turquoise water over white sand, deepening to dark blue past the reef. Salt water - drinking it makes thirst worse. Small fish dart in the shallows.", place: { kind: "boat", pos: [0, -50, 0] } });
    s.place = { kind: "boat", pos: shore || [px + 9999, -50, pz] }; s.contents = [{ substance: "seawater", amount: 1e12, unit: "ml" }];
  }
  return materializeAt(w, px, pz, 5);
}
export const roadDistance = w => { const r = w.env.road, [px, , pz] = w.player.pos; return Math.abs(px * r.nx + pz * r.nz - r.d); };
export function inShade(w) { const [px, , pz] = w.player.pos; return featuresNear(w.seed, px, pz, 2.2).some(f => !w.env.removed?.[f.id] && featureItem(f).tags.includes("shade")); }

// Each game minute (sim.js calls this instead of the ocean's world tick)
export function desertTick(w, out) {
  const t = w.time_min;
  if (t % 60 === 0) {
    const r = h01(w.seed, t, 99), cur = w.env.weather;
    const next = { clear: [["clear", .93], ["cloudy", .07]], cloudy: [["clear", .5], ["cloudy", .42], ["rain", .08]], rain: [["cloudy", .7], ["rain", .3]], storm: [["rain", 1]] }[cur] || [["clear", 1]];
    let acc = 0; for (const [k, p] of next) { acc += p; if (r < acc) { w.env.weather = k; break; } }
    if (w.env.weather !== cur) (out.events ||= []).push({ clear: "The clouds burn off. The sun is merciless again.", cloudy: "High clouds drift over. A little relief from the sun.", rain: "🌧️ Fat drops of rain hiss on the hot sand." }[w.env.weather]);
  }
  if (BIOME === "island") { islandTick(w, out); return; }
  const d = roadDistance(w), seen = w.env.sightings.find(s => s.kind === "road");
  if (d < 280 && !seen) { w.env.sightings.push({ kind: "road", name: "a road (a straight grey line across the desert)", emoji: "🛣️", dist_km: +(d / 1000).toFixed(2), bearing: 0, until: Infinity }); (out.events ||= []).push("🛣️ Ahead, a straight grey line cuts across the desert. A road."); }
  if (seen) seen.dist_km = +(d / 1000).toFixed(2);
  if (d < 6) {
    const h = (t % 1440) / 60, day = h > 6 && h < 20;
    if (!w.env.onRoad) { w.env.onRoad = true; (out.events ||= []).push("You're standing on cracked asphalt. A highway. Now you wait for a car."); }
    if (h01(w.seed, t, 123) < (day ? 0.025 : 0.006)) { w.player.rescued = true; out.lines.push("🚙 A dusty pickup slows, then stops. The driver stares at you, then reaches for a water bottle. You've been found. You are rescued."); }
  } else w.env.onRoad = false;
}

// ---------------------------------------------------------------- the 3D desert
const M = {
  trunk: new THREE.MeshLambertMaterial({ color: 0x6e6252 }), jleaf: new THREE.MeshLambertMaterial({ color: 0x5e7a34, flatShading: true }),
  cactus: new THREE.MeshLambertMaterial({ color: 0x5c8a3a, flatShading: true }), cholla: new THREE.MeshLambertMaterial({ color: 0xd2c98a, flatShading: true }),
  yucca: new THREE.MeshLambertMaterial({ color: 0x7c9a6a, flatShading: true }), bush: new THREE.MeshLambertMaterial({ color: 0x77843a, flatShading: true }),
  granite: new THREE.MeshLambertMaterial({ color: 0xc4ab88, flatShading: true }), grey: new THREE.MeshLambertMaterial({ color: 0x8f8576, flatShading: true }),
  wood: new THREE.MeshLambertMaterial({ color: 0x8a7458 }), brick: new THREE.MeshLambertMaterial({ color: 0x9a6a52, flatShading: true }),
  bone: new THREE.MeshLambertMaterial({ color: 0xece6d4 }), rust: new THREE.MeshLambertMaterial({ color: 0x8a4a2a, flatShading: true }),
  iron: new THREE.MeshStandardMaterial({ color: 0x8a4a32, roughness: 0.9, flatShading: true }), coal: new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.6, flatShading: true }),
  silver: new THREE.MeshStandardMaterial({ color: 0xc8ccd4, metalness: 0.6, roughness: 0.35, flatShading: true }), gold: new THREE.MeshStandardMaterial({ color: 0xe0c060, metalness: 0.7, roughness: 0.35, flatShading: true }),
  quartz: new THREE.MeshLambertMaterial({ color: 0xeeeeea, flatShading: true }), tar: new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.1, metalness: 0.3 }),
  palmTrunk: new THREE.MeshLambertMaterial({ color: 0x8a7a66 }), palmLeaf: new THREE.MeshLambertMaterial({ color: 0x4f8a2f, flatShading: true, side: THREE.DoubleSide }),
  coconut: new THREE.MeshLambertMaterial({ color: 0x6a4a2a, flatShading: true }), drift: new THREE.MeshLambertMaterial({ color: 0xbab0a0 }), kelp: new THREE.MeshLambertMaterial({ color: 0x3a3a1a }),
  jungle: new THREE.MeshLambertMaterial({ color: 0x2f6a2a, flatShading: true, side: THREE.DoubleSide }), bamboo: new THREE.MeshLambertMaterial({ color: 0x9ab04a }), bananaTrunk: new THREE.MeshLambertMaterial({ color: 0x7a8a4a }),
  basalt: new THREE.MeshLambertMaterial({ color: 0x5e5650, flatShading: true }), buoy: new THREE.MeshLambertMaterial({ color: 0xe06a20 }),
  water: new THREE.MeshStandardMaterial({ color: 0x3a7a80, roughness: 0.15 }), asphalt: new THREE.MeshLambertMaterial({ color: 0x3a3a3c }), line: new THREE.MeshBasicMaterial({ color: 0xd8c050 }),
};
addSway(M.palmLeaf, 0.2); addSway(M.jungle, 0.07); // leaves move in the trade wind
const G = { cyl: new THREE.CylinderGeometry(1, 1, 1, 8), cylLo: new THREE.CylinderGeometry(1, 1, 1, 6), ico: new THREE.IcosahedronGeometry(1, 0), dode: new THREE.DodecahedronGeometry(1, 0), box: new THREE.BoxGeometry(1, 1, 1), cone: new THREE.ConeGeometry(1, 1, 4) };
function part(g, geo, mat, [x, y, z], [sx, sy, sz], [rx = 0, ry = 0, rz = 0] = []) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(rx, ry, rz); g.add(m); return m; }
function model(f) {
  const g = new THREE.Group(), r = k => h01(f.v, k, 3);
  switch (f.kind) {
    case "joshua": {
      const H = 2.2 + r(1) * 1.6; part(g, G.cyl, M.trunk, [0, H / 2, 0], [0.22, H, 0.22]);
      const arms = 2 + Math.floor(r(2) * 3);
      for (let i = 0; i < arms; i++) { const a = i / arms * 6.28 + r(3), L = 0.9 + r(4 + i) * 0.9, tilt = 0.6 + r(9 + i) * 0.4, y0 = H * (0.7 + r(12 + i) * 0.25);
        const ex = Math.cos(a) * Math.sin(tilt) * L, ez = Math.sin(a) * Math.sin(tilt) * L, ey = Math.cos(tilt) * L;
        const arm = part(g, G.cyl, M.trunk, [ex / 2, y0 + ey / 2, ez / 2], [0.12, L, 0.12]); arm.lookAt(ex, y0 + ey + 10, ez); arm.rotation.x += Math.PI / 2;
        arm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(ex, ey, ez).normalize());
        part(g, G.ico, M.jleaf, [ex, y0 + ey + 0.15, ez], [0.42, 0.38, 0.42]); }
      part(g, G.ico, M.jleaf, [0, H + 0.2, 0], [0.45, 0.4, 0.45]);
      part(g, G.cyl, M.wood, [0, H * 0.55, 0], [0.3, H * 0.35, 0.3]); // the dead-leaf skirt
      break; }
    case "cholla": for (let i = 0; i < 4; i++) part(g, G.cylLo, M.cholla, [(r(i) - 0.5) * 0.5, 0.4 + r(i + 5) * 0.3, (r(i + 9) - 0.5) * 0.5], [0.13, 0.8 + r(i + 2) * 0.4, 0.13], [(r(i + 3) - 0.5) * 0.6, 0, (r(i + 4) - 0.5) * 0.6]); break;
    case "barrel": part(g, G.cyl, M.cactus, [0, 0.35, 0], [0.38, 0.7, 0.38]); part(g, G.ico, M.cactus, [0, 0.7, 0], [0.33, 0.12, 0.33]); break;
    case "yucca": for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; part(g, G.cone, M.yucca, [Math.cos(a) * 0.15, 0.45, Math.sin(a) * 0.15], [0.05, 0.95, 0.05], [Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5]); } break;
    case "creosote": for (let i = 0; i < 3; i++) part(g, G.ico, M.bush, [(r(i) - 0.5) * 0.9, 0.35 + r(i + 4) * 0.2, (r(i + 7) - 0.5) * 0.9], [0.45, 0.4, 0.45]); break;
    case "boulder": for (let i = 0; i < 4; i++) { const s = 0.8 + r(i) * 1.6; part(g, G.dode, M.granite, [(r(i + 3) - 0.5) * 3, s * 0.6 + (i === 3 ? 1.2 : 0), (r(i + 6) - 0.5) * 3], [s, s * 0.8, s * 1.1], [r(i + 9) * 3, r(i + 1) * 3, 0]); } break;
    case "rubble": for (let i = 0; i < 9; i++) part(g, G.box, i % 3 ? M.brick : M.grey, [(r(i) - 0.5) * 3, 0.1, (r(i + 10) - 0.5) * 3], [0.4 + r(i + 1) * 0.5, 0.2, 0.3], [0, r(i + 2) * 3, r(i + 3) * 0.4]); break;
    case "iron": case "coal": case "silver": case "gold":
      part(g, G.dode, f.kind === "silver" || f.kind === "gold" ? M.quartz : M.grey, [0, 0.4, 0], [1.3, 0.8, 1.0], [r(1), r(2), 0]);
      for (let i = 0; i < 5; i++) part(g, G.dode, M[f.kind], [(r(i + 3) - 0.5) * 1.6, 0.35 + r(i + 8) * 0.5, (r(i + 13) - 0.5) * 1.2], [0.35, 0.25, 0.3], [r(i), r(i + 1), 0]);
      break;
    case "oil": part(g, G.cyl, M.tar, [0, 0.03, 0], [1.4, 0.05, 1.1]); break;
    case "tinaja": part(g, G.dode, M.granite, [0, 0.5, 0], [1.6, 0.6, 1.3]); part(g, G.cyl, M.water, [0, 1.05, 0], [0.8, 0.04, 0.6]); break;
    case "monument": {
      const v = f.v % 4;
      if (v === 0) for (let i = 0; i < 5; i++) part(g, G.dode, M.grey, [0, 0.25 + i * 0.3, 0], [0.5 - i * 0.07, 0.2, 0.5 - i * 0.07], [0, r(i) * 3, 0]);
      if (v === 1) { for (const s of [-1, 1]) for (const t of [-1, 1]) part(g, G.box, M.wood, [s * 0.9, 2.5, t * 0.9], [0.2, 5.2, 0.2], [t * 0.17, 0, -s * 0.17]); part(g, G.box, M.wood, [0, 0.1, 0], [2.4, 0.2, 2.4]); part(g, G.cyl, M.rust, [0, 5.0, 0], [0.4, 0.1, 0.4], [Math.PI / 2, 0, 0]); }
      if (v === 2) { for (const [x, z, w2, d2] of [[0, -2, 5, 0.4], [0, 2, 5, 0.4], [-2.5, 0, 0.4, 4], [2.5, 0, 0.4, 4]]) part(g, G.box, M.grey, [x, 0.6, z], [w2, 1.2 - r(x + z + 5) * 0.5, d2]); part(g, G.box, M.rust, [1, 0.05, 0.5], [1.6, 0.05, 1.0], [0, 0.4, 0]); }
      if (v === 3) { part(g, G.box, M.rust, [0, 0.55, 0], [1.9, 0.7, 4.6]); part(g, G.box, M.rust, [0, 1.1, -0.2], [1.7, 0.5, 2.2]); }
      break; }
    // loose things are shown by the item itself once reached; until then, something small to spot from a distance
    case "rock": part(g, G.dode, M.grey, [0, 0.08, 0], [0.13, 0.09, 0.11]); break;
    case "deadwood": part(g, G.cylLo, M.wood, [0, 0.05, 0], [0.04, 1.0, 0.04], [Math.PI / 2, 0, 0]); break;
    case "bones": for (let i = 0; i < 3; i++) part(g, G.cylLo, M.bone, [(i - 1) * 0.15, 0.03, 0], [0.025, 0.35, 0.025], [Math.PI / 2, i * 0.5, 0]); break;
    case "trash": part(g, G.box, M.rust, [0, 0.06, 0], [0.12, 0.12, 0.12]); break;
    case "pack": part(g, G.box, M.wood, [0, 0.12, 0], [0.32, 0.22, 0.42], [0.3, 0, 0.2]); break;
    // ---- the island
    case "i_palm": {
      const H = 7 + r(1) * 4, lean = 0.12 + r(2) * 0.18, segs = 6; let x = 0, y = 0;
      for (let i = 0; i < segs; i++) { const L = H / segs, a = lean * (i / segs) * 2.2; const nx = x + Math.sin(a) * L, ny = y + Math.cos(a) * L;
        const s = part(g, G.cylLo, M.palmTrunk, [(x + nx) / 2, (y + ny) / 2, 0], [0.17 - i * 0.012, L * 1.04, 0.17 - i * 0.012]); s.rotation.z = -a; x = nx; y = ny; }
      for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + r(3), d = new THREE.Vector3(Math.cos(a), -0.45 - r(20 + i) * 0.3, Math.sin(a)).normalize(), L = 2.6 + r(30 + i) * 0.8;
        const f = part(g, G.cone, M.palmLeaf, [x + d.x * L / 2, y + d.y * L / 2 + 0.1, d.z * L / 2], [0.32, L, 0.07]); f.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); }
      for (let i = 0; i < 4; i++) part(g, G.ico, M.coconut, [x + (r(5 + i) - 0.5) * 0.4, y - 0.35, (r(9 + i) - 0.5) * 0.4], [0.13, 0.15, 0.13]);
      break; }
    case "i_coconut": part(g, G.ico, M.coconut, [0, 0.1, 0], [0.13, 0.11, 0.12]); break;
    case "i_driftwood": case "i_deadwood": part(g, G.cylLo, f.kind === "i_driftwood" ? M.drift : M.wood, [0, 0.05, 0], [0.06, 1.2, 0.06], [Math.PI / 2, 0, 0]); break;
    case "i_shell": part(g, G.ico, M.bone, [0, 0.03, 0], [0.08, 0.03, 0.07]); break;
    case "i_seaweed": for (let i = 0; i < 4; i++) part(g, G.ico, M.kelp, [(r(i) - 0.5) * 0.6, 0.03, (r(i + 4) - 0.5) * 0.6], [0.25, 0.04, 0.15], [0, r(i + 8) * 3, 0]); break;
    case "i_jbush": for (let i = 0; i < 7; i++) part(g, G.ico, M.jungle, [(r(i) - 0.5) * 2.4, 0.6 + r(i + 4) * 1.4, (r(i + 7) - 0.5) * 2.4], [1.0, 0.95, 1.0]); break;
    case "i_bamboo": for (let i = 0; i < 9; i++) { const H = 3.5 + r(i) * 2.5; part(g, G.cylLo, M.bamboo, [(r(i + 3) - 0.5) * 1.1, H / 2, (r(i + 6) - 0.5) * 1.1], [0.05, H, 0.05], [(r(i + 9) - 0.5) * 0.15, 0, (r(i + 12) - 0.5) * 0.15]); } break;
    case "i_banana": { part(g, G.cyl, M.bananaTrunk, [0, 1.1, 0], [0.16, 2.2, 0.16]); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; const l = part(g, G.box, M.jungle, [Math.cos(a) * 0.8, 2.3, Math.sin(a) * 0.8], [1.6, 0.03, 0.45]); l.rotation.set(0, -a, -0.35); } part(g, G.ico, M.palmLeaf, [0.2, 1.8, 0], [0.18, 0.3, 0.18]); break; }
    case "i_beachrock": for (let i = 0; i < 4; i++) { const s = 0.7 + r(i) * 1.3; part(g, G.dode, M.basalt, [(r(i + 3) - 0.5) * 2.6, s * 0.5, (r(i + 6) - 0.5) * 2.6], [s, s * 0.7, s * 1.1], [r(i + 9) * 3, r(i + 1) * 3, 0]); } break;
    case "i_rock": part(g, G.dode, M.basalt, [0, 0.08, 0], [0.13, 0.09, 0.11]); break;
    case "i_trash": part(g, G.box, M.buoy, [0, 0.06, 0], [0.14, 0.12, 0.12]); break;
    case "i_spring": part(g, G.dode, M.basalt, [0, 0.3, 0], [1.4, 0.5, 1.1]); part(g, G.cyl, M.water, [0, 0.62, 0], [0.7, 0.04, 0.5]); break;
    case "i_crab": part(g, G.cyl, M.basalt, [0, 0.01, 0], [0.1, 0.02, 0.1]); break;
  }
  g.rotation.y = f.rot; g.scale.setScalar(["joshua", "boulder", "creosote", "cholla", "yucca", "i_palm", "i_jbush", "i_bamboo", "i_beachrock"].includes(f.kind) ? f.s : 1);
  return g;
}

// Sand: a tiling texture made here (grain, pebbles, wind ripples), replaced by a locally generated photo texture when the
// image model is running. Vertex colours on top give the big, slow light/dark patches across the hills.
function sandTexture() {
  const S = 512, c = document.createElement("canvas"); c.width = c.height = S;
  const g = c.getContext("2d"), img = g.createImageData(S, S), d = img.data, TAU = Math.PI * 2;
  let seed = 12345; const rnd = () => ((seed = Math.imul(seed ^ (seed >>> 15), 2246822507) + 0x9e3779b9 | 0) >>> 0) / 4294967296;
  // periodic (tileable) wave mix for ripples and patches: integer frequencies wrap seamlessly
  const waves = Array.from({ length: 7 }, (_, i) => ({ fx: 1 + Math.floor(rnd() * 4), fy: Math.floor(rnd() * 3), ph: rnd() * TAU, a: 0.5 / (i + 1) }));
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S;
    let warp = 0; for (const w of waves) warp += Math.sin(TAU * (w.fx * u + w.fy * v) + w.ph) * w.a;
    const ripple = Math.sin(TAU * (9 * v + 2 * u) + warp * 3) * 0.5 + 0.5;           // wind ripples
    const grain = rnd(), coarse = rnd() < 0.05 ? rnd() * 0.6 : 0;                      // individual grains, the odd darker grit
    const l = 0.82 + ripple * 0.1 + (grain - 0.5) * 0.16 - coarse * 0.35 + warp * 0.05;
    const o = (y * S + x) * 4; d[o] = 222 * l; d[o + 1] = 186 * l; d[o + 2] = 136 * l; d[o + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  for (let i = 0; i < 700; i++) { // pebbles, drawn wrapped so the tile stays seamless
    const x = rnd() * S, y = rnd() * S, r = 0.8 + rnd() * rnd() * 4, k = 90 + rnd() * 90;
    g.fillStyle = `rgb(${k + 20},${k + 8},${k - 10})`;
    for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { g.beginPath(); g.ellipse(x + ox, y + oy, r, r * (0.6 + rnd() * 0.4), rnd() * 3, 0, 7); g.fill(); }
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
// Lay a generated sand photo over the drawn sand. The photo is first made seamless (blended with a half-shifted copy of
// itself, so its edges vanish) and kept at half strength, so it adds real grit without odd repeating shapes.
function blendPhotoSand(tex, img) {
  const S = tex.image.width, c = document.createElement("canvas"); c.width = c.height = S;
  const g = c.getContext("2d"); g.drawImage(img, 0, 0, S, S);
  const a = g.getImageData(0, 0, S, S).data, out = g.createImageData(S, S), o = out.data, h = S / 2;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const wa = Math.min(1, Math.min(x, S - 1 - x, y, S - 1 - y) / (S * 0.25)), k = wa * wa * (3 - 2 * wa);
    const i = (y * S + x) * 4, j = (((y + h) % S) * S + (x + h) % S) * 4;
    for (let ch = 0; ch < 3; ch++) o[i + ch] = a[i + ch] * k + a[j + ch] * (1 - k);
    o[i + 3] = 255;
  }
  g.putImageData(out, 0, 0);
  const tg = tex.image.getContext("2d"); tg.globalAlpha = 0.5; tg.globalCompositeOperation = "overlay"; tg.drawImage(c, 0, 0); tg.globalAlpha = 1; tg.globalCompositeOperation = "source-over";
  tex.needsUpdate = true;
}
const BILLBOARD = new THREE.PlaneGeometry(1, 1).translate(0, 0.48, 0); // bottom edge just below the ground line
// waypoints: a smoke signal - a column of grey puffs rising from a small fire, leaning with the wind and spreading as it climbs
const SMOKE_N = 110, SMOKE_LIFE = 70; // puffs per column, seconds each puff takes to rise
const SMOKE_TEX = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.45, "rgba(255,255,255,.55)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const SMOKE_MAT = new THREE.ShaderMaterial({
  uniforms: { uTex: { value: SMOKE_TEX }, uScale: { value: 600 } }, transparent: true, depthWrite: false, fog: false,
  vertexShader: `attribute float aSize; attribute float aAlpha; attribute float aShade; varying float vA; varying float vS;
    uniform float uScale; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(aSize * uScale / -mv.z, 1.5, 400.0); vA = aAlpha; vS = aShade; }`,
  fragmentShader: `uniform sampler2D uTex; varying float vA; varying float vS; void main() { vec4 t = texture2D(uTex, gl_PointCoord); gl_FragColor = vec4(vec3(vS), t.a * vA); if (gl_FragColor.a < 0.01) discard; }`,
});
function makeSmoke(x, y, z) {
  const geo = new THREE.BufferGeometry(), pos = new Float32Array(SMOKE_N * 3), size = new Float32Array(SMOKE_N), alpha = new Float32Array(SMOKE_N), shade = new Float32Array(SMOKE_N), seed = new Float32Array(SMOKE_N);
  for (let i = 0; i < SMOKE_N; i++) { seed[i] = Math.random(); shade[i] = 0.55 + Math.random() * 0.25; }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
  geo.setAttribute("aAlpha", new THREE.BufferAttribute(alpha, 1)); geo.setAttribute("aShade", new THREE.BufferAttribute(shade, 1));
  const pts = new THREE.Points(geo, SMOKE_MAT); pts.frustumCulled = false; pts.position.set(x, y, z); pts.userData.seed = seed;
  const fire = new THREE.PointLight(0xff8a3a, 2, 12); fire.position.set(0, 0.4, 0); pts.add(fire);
  return pts;
}
function stepSmoke(pts, t, wind) {
  const g = pts.geometry, pos = g.attributes.position.array, size = g.attributes.aSize.array, alpha = g.attributes.aAlpha.array, seed = pts.userData.seed;
  for (let i = 0; i < SMOKE_N; i++) {
    const a = ((t / SMOKE_LIFE + i / SMOKE_N) % 1), h = a * 140, s = seed[i];   // age 0..1, height up to 140 m
    const lean = a * a * 55, wob = Math.sin(t * 0.7 + s * 40 + a * 6) * (1 + a * 10);
    pos[i * 3] = wind[0] * lean + wob; pos[i * 3 + 1] = h; pos[i * 3 + 2] = wind[1] * lean + Math.cos(t * 0.5 + s * 30) * (1 + a * 8);
    size[i] = 1.2 + a * 22 + s * 3;
    alpha[i] = Math.min(1, a * 25) * (1 - a) * 0.8;
  }
  g.attributes.position.needsUpdate = g.attributes.aSize.needsUpdate = g.attributes.aAlpha.needsUpdate = true;
}

// Generated pictures for the big things: each kind has a few variants (same picture for the same variant, every game)
const SPRITES = {
  joshua: { h: 4.4, n: 3, p: "a single Joshua tree from the Mojave desert, shaggy fibrous trunk, crooked arms ending in clusters of spiky leaves" },
  cholla: { h: 1.2, n: 2, p: "a single teddy-bear cholla cactus, dense silvery spines" },
  barrel: { h: 0.85, n: 2, p: "a single barrel cactus with red hooked spines" },
  yucca: { h: 1.3, n: 2, p: "a single Mojave yucca plant, a clump of stiff blue-green dagger leaves" },
  creosote: { h: 1.2, n: 3, p: "a single creosote bush, an olive-green desert shrub with small leaves" },
  boulder: { h: 3.2, n: 3, p: "a pile of huge rounded tan granite boulders, Joshua Tree style rock formation" },
  iron: { h: 1.1, n: 1, p: "a rust-red iron ore rock outcrop streaked with dark hematite" },
  coal: { h: 0.9, n: 1, p: "a crumbly black coal rock outcrop" },
  silver: { h: 0.9, n: 1, p: "a white quartz rock with grey metallic silver ore veins" },
  gold: { h: 0.9, n: 1, p: "a milky white quartz rock with small flecks of gold" },
  rock: { h: 0.22, n: 2, p: "a fist-sized rough grey granite rock" },
  deadwood: { h: 0.35, n: 2, p: "a dry grey dead tree branch lying flat" },
  bones: { h: 0.3, n: 1, p: "a few sun-bleached coyote bones" },
  pack: { h: 0.45, n: 1, p: "an old faded olive canvas backpack" },
  i_palm: { h: 11, n: 3, p: "a single tall leaning coconut palm tree with green fronds and coconuts, tropical beach" },
  i_jbush: { h: 1.9, n: 3, p: "a dense tropical jungle shrub with big glossy green leaves and vines" },
  i_bamboo: { h: 5, n: 2, p: "a clump of tall green bamboo canes" },
  i_banana: { h: 3, n: 2, p: "a wild banana plant with huge ragged leaves and a bunch of green bananas" },
  i_coconut: { h: 0.28, n: 1, p: "a single brown coconut in its husk lying on sand" },
  i_driftwood: { h: 0.3, n: 2, p: "a silver grey piece of driftwood lying flat" },
  i_shell: { h: 0.12, n: 1, p: "a white ridged clam shell" },
  i_seaweed: { h: 0.18, n: 1, p: "a wet clump of brown seaweed" },
  i_rock: { h: 0.22, n: 1, p: "a fist-sized dark grey volcanic basalt rock" },
  i_deadwood: { h: 0.35, n: 1, p: "a dry dead tree branch lying flat" },
  i_spring: { h: 1, n: 1, p: "a small clear freshwater pool among mossy dark rocks" },
  "monument:0": { h: 1.6, n: 1, p: "a waist-high pile of stacked stones, a survey cairn" },
  "monument:1": { h: 6, n: 1, p: "an abandoned weathered timber mine headframe tower" },
  "monument:2": { h: 2.2, n: 1, p: "the roofless ruined stone walls of an old miner's cabin" },
  "monument:3": { h: 1.7, n: 1, p: "a rusted-out abandoned 1950s sedan car with no wheels" },
};
const spriteKey = f => f.kind === "monument" ? `monument:${f.v % 4}` : f.kind;
// the world-sprite keys that show a thing of this name (the Joshua tree item -> the "joshua" sprites)
export function spriteKeysFor(name) {
  const n = String(name).toLowerCase().trim();
  return Object.keys(SPRITES).filter(k => (k.startsWith("monument:") ? MONUMENTS[Number(k.slice(9))]?.name : FEATURES[k]?.name)?.toLowerCase() === n);
}



export class DesertView {
  constructor(scene, seed) {
    this.scene = scene; this.seed = seed; this.chunks = new Map(); this.light = 1;
    this.sand = sandTexture();
    this.ground = new THREE.MeshLambertMaterial({ vertexColors: true, map: this.sand });
    this.spriteMats = new Map(); // "joshua#1" -> { mat, aspect } once its picture exists
    this.asked = new Set(); this.bills = new Set();
    if (BIOME === "island") { // the sea all around, at y = 0: shaded by depth, with surf on the sand
      this.sea = makeIslandSea((x, z) => heightAt(seed, x, z)); this.sea.position.y = 0.02; scene.add(this.sea);
      this.birds = makeBirds(); scene.add(this.birds);
    }
    cachedScene(BIOME === "island" ? "island-sand-ground-v1" : "desert-sand-ground-v1", BIOME === "island" ? "seamless top-down photograph of fine pale tropical beach sand with tiny shell fragments, even lighting, no shadows" : "seamless top-down photograph of coarse tan desert sand and fine gravel, Mojave desert ground texture, even lighting, no shadows, no plants", 512, 512)
      .then(url => { if (!url) return; const img = new Image(); img.onload = () => { blendPhotoSand(this.sand, img); this.photoSand = true; }; img.src = url; })
      .catch(() => {});
  }
  height(x, z) { return heightAt(this.seed, x, z); }
  terrain(cx, cz) {
    const N = 32, geo = new THREE.PlaneGeometry(CHUNK, CHUNK, N, N); geo.rotateX(-Math.PI / 2);
    const p = geo.attributes.position, uv = geo.attributes.uv, col = new Float32Array(p.count * 3), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) + (cx + 0.5) * CHUNK, z = p.getZ(i) + (cz + 0.5) * CHUNK, y = this.height(x, z); p.setY(i, y);
      uv.setXY(i, x / 6, z / 6); // a 6 m texture tile, in world space so chunks line up
      const n = vnoise(this.seed, x / 6, z / 6, 9), m = vnoise(this.seed, x / 40, z / 40, 8), r = vnoise(this.seed, x / 90, z / 90, 7);
      c.setRGB(1.02 + n * 0.08 - m * 0.12 + r * 0.06, 0.98 + n * 0.07 - m * 0.1, 0.92 + n * 0.05 - m * 0.1 - r * 0.05);
      if (BIOME === "island") { const g = Math.max(0, Math.min(1, (y - 1.45) / 0.6)), wet = y < 0.45 && y > 0.12 ? 1 - (y - 0.12) / 0.33 : 0, foam = Math.max(0, 1 - Math.abs(y - 0.06) / 0.16); // jungle floor, wet sand, white surf
        c.setRGB(c.r * 1.13, c.g * 1.05, c.b * 0.8); // golden
        c.setRGB(c.r * (1 - g * 0.72) * (1 - wet * 0.3), c.g * (1 - g * 0.35) * (1 - wet * 0.25), c.b * (1 - g * 0.75) * (1 - wet * 0.15));
        c.lerp(new THREE.Color(1.25, 1.25, 1.22), foam * 0.85); }
      col.set([c.r, c.g, c.b], i * 3);
    }
    geo.setAttribute("color", new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, this.ground); mesh.position.set((cx + 0.5) * CHUNK, 0, (cz + 0.5) * CHUNK);
    return mesh;
  }
  // make new pictures for every variant of these sprites and swap them in on the spot (trees already standing included)
  async regenSprites(keys) {
    let done = 0;
    for (const key of keys) for (let i = 0; i < SPRITES[key].n; i++) {
      const vkey = `${key}#${i}`, url = await regenSprite(`desert-${vkey}`, SPRITES[key].p);
      await new Promise(res => new THREE.TextureLoader().load(url, t => {
        t.colorSpace = THREE.SRGBColorSpace;
        const old = this.spriteMats.get(vkey);
        if (old) { old.mat.map?.dispose(); old.mat.map = t; old.mat.needsUpdate = true; old.aspect = t.image.width / t.image.height; }
        else { const mat = new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.35, depthWrite: true, side: THREE.DoubleSide }); mat.color.setScalar(this.light); this.spriteMats.set(vkey, { mat, aspect: t.image.width / t.image.height, h: SPRITES[key].h }); this.asked.add(vkey); }
        // the billboards keep their height; their width follows the new picture's shape
        for (const b of this.bills) if (b.material === this.spriteMats.get(vkey).mat) b.scale.x = b.scale.y * this.spriteMats.get(vkey).aspect;
        done++; res();
      }, undefined, res));
    }
    return done;
  }
  // the picture for a feature, if it exists yet (asks for it the first time)
  spriteFor(f) {
    const key = spriteKey(f), s = SPRITES[key]; if (!s) return null;
    const vkey = `${key}#${f.v % s.n}`;
    const got = this.spriteMats.get(vkey); if (got) return got;
    if (!this.asked.has(vkey)) {
      this.asked.add(vkey);
      spriteImage(`desert-${vkey}`, s.p).then(url => { if (!url) return; new THREE.TextureLoader().load(url, t => {
        t.colorSpace = THREE.SRGBColorSpace;
        const mat = new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.35, depthWrite: true, side: THREE.DoubleSide });
        mat.color.setScalar(this.light);
        this.spriteMats.set(vkey, { mat, aspect: t.image.width / t.image.height, h: s.h });
      }); }).catch(() => {});
    }
    return null;
  }
  // turn every picture to face the camera around its upright axis only
  faceCamera(p) {
    if (this.sea) { const t = performance.now() / 1000, u = this.sea.material.uniforms;
      this.sea.position.y = 0.02 + Math.sin(t * 0.9) * 0.05 + Math.sin(t * 0.37) * 0.04; // the water laps up and down the sand
      u.uTime.value = t; u.uLevel.value = this.sea.position.y; WIND.value = t;
      const fog = this.scene.fog; if (fog) { u.uFog.value.copy(fog.color); u.uFogNear.value = fog.near; u.uFogFar.value = fog.far; }
      if (this.scene.background?.isColor) u.uSky.value.copy(this.scene.background).lerp(new THREE.Color(0xd8ecf4), 0.5 * this.light);
      u.uDay.value = this.light; this.birds?.userData.step(t, p, this.light); }
    for (const b of this.bills) b.rotation.y = Math.atan2(p.x - b.position.x, p.z - b.position.z);
    const t = performance.now() / 1000, wind = [Math.cos(this.seedAng ??= Math.random() * 6.28), Math.sin(this.seedAng)];
    for (const s of this.beams || []) stepSmoke(s, t, wind);
  }
  setLight(k) { k = 0.25 + 0.75 * k; if (Math.abs(k - this.light) < 0.01) return; this.light = k; for (const v of this.spriteMats.values()) v.mat.color.setScalar(k); }
  // build what's around the player, drop what's far away
  update(px, pz, w) {
    if (this.sea) this.sea.position.set(px, this.sea.position.y, pz);
    const ccx = Math.floor(px / CHUNK), ccz = Math.floor(pz / CHUNK), want = new Set(), removed = w.env.removed || {};
    for (let dx = -TERRAIN_R; dx <= TERRAIN_R; dx++) for (let dz = -TERRAIN_R; dz <= TERRAIN_R; dz++) {
      const key = `${ccx + dx},${ccz + dz}`; want.add(key);
      let ch = this.chunks.get(key);
      if (!ch) { ch = { mesh: this.terrain(ccx + dx, ccz + dz), feats: null }; this.scene.add(ch.mesh); this.chunks.set(key, ch); }
      const nearF = Math.abs(dx) <= FEATURE_R && Math.abs(dz) <= FEATURE_R;
      if (nearF && !ch.feats) {
        ch.feats = new THREE.Group(); ch.models = [];
        const c0x = (ccx + dx) * CHUNK / CELL, c0z = (ccz + dz) * CHUNK / CELL;
        for (let i = 0; i < CHUNK / CELL; i++) for (let j = 0; j < CHUNK / CELL; j++) for (const f of featuresInCell(this.seed, c0x + i, c0z + j)) {
          const m = model(f); m.position.set(f.x, this.height(f.x, f.z), f.z); m.userData.f = f; ch.feats.add(m); ch.models.push(m);
        }
        this.scene.add(ch.feats);
      } else if (!nearF && ch.feats) { this.scene.remove(ch.feats); for (const m of ch.models) this.bills.delete(m.userData.sprite); ch.feats = null; }
      if (!ch.feats) continue;
      for (const m of ch.models) {
        const f = m.userData.f, loose = FEATURES[f.kind].loose || isTrash(f.kind);
        // gone for good (chopped, burnt), or picked up / reached: a loose thing is a real item with its own picture now
        const show = !removed[f.id] && !(loose && w.env.spawned[f.id]);
        let sp = m.userData.sprite;
        if (show && !sp) { const s = this.spriteFor(f); if (s) {
          const size = SPRITES[spriteKey(f)].h * (["joshua", "boulder", "creosote", "cholla", "yucca", "i_palm", "i_jbush", "i_bamboo", "i_beachrock"].includes(f.kind) ? f.s : 1);
          // stands upright and only turns to face you (a flat sprite would tip over and balloon when you look up at it)
          sp = new THREE.Mesh(BILLBOARD, s.mat); sp.scale.set(size * s.aspect, size, 1); sp.userData.bill = true; this.bills.add(sp);
          sp.position.copy(m.position); sp.position.y -= 0.05; ch.feats.add(sp); m.userData.sprite = sp;
        } }
        m.visible = show && !sp; if (sp) sp.visible = show;
      }
    }
    for (const [k, ch] of this.chunks) if (!want.has(k)) { this.scene.remove(ch.mesh); ch.mesh.geometry.dispose(); if (ch.feats) { this.scene.remove(ch.feats); for (const m of ch.models) this.bills.delete(m.userData.sprite); } this.chunks.delete(k); }
    if (!this.road && BIOME !== "island") this.buildRoad(w);
    this.syncWaypoints(w);
  }
  // waypoints from the map: a smoke signal you can see from far off (it shows through the haze)
  syncWaypoints(w) {
    const wps = w.env.waypoints || [], key = wps.map(p => `${p.n}:${p.x}:${p.z}`).join("|");
    if (key === this.wpKey) return; this.wpKey = key;
    for (const b of this.beams || []) this.scene.remove(b);
    this.beams = wps.map(p => { const b = makeSmoke(p.x, this.height(p.x, p.z), p.z); this.scene.add(b); return b; });
  }
  buildRoad(w) { // a straight highway, draped over the hills
    const r = w.env.road, ux = -r.nz, uz = r.nx, cx = r.nx * r.d, cz = r.nz * r.d, L = 6000, SEG = 600;
    const pos = [], idx = [];
    for (let i = 0; i <= SEG; i++) { const t = (i / SEG - 0.5) * L; for (const s of [-3.5, 3.5]) { const x = cx + ux * t + r.nx * s, z = cz + uz * t + r.nz * s; pos.push(x, this.height(x, z) + 0.06, z); } if (i) { const a = (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    this.road = new THREE.Mesh(geo, M.asphalt); this.road.material.side = THREE.DoubleSide; this.scene.add(this.road);
  }
}

// ---------------------------------------------------------------- 📜 the explored-area map
let mapUI = null;
export function initDesertMap(getWorld) {
  const cv = document.getElementById("mapCanvas"), $ = id => document.getElementById(id);
  mapUI = { getWorld, view: null, drag: null, hover: null };
  const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
  cv.addEventListener("mousedown", e => { if (e.button !== 0) return; const [x, y] = at(e); mapUI.drag = { x, y, cx: mapUI.view.cx, cz: mapUI.view.cz }; });
  // a click (not a drag) drops a waypoint; right-click one to delete it
  addEventListener("mouseup", e => {
    const d = mapUI.drag; mapUI.drag = null;
    if (!d || e.button !== 0 || e.target !== cv) return;
    const [x, y] = at(e); if (Math.hypot(x - d.x, y - d.y) > 4) return;
    const v = mapUI.view, w = getWorld(), wps = (w.env.waypoints ||= []);
    const n = (wps.reduce((m, p) => Math.max(m, p.n), 0) || 0) + 1;
    wps.push({ x: +(v.cx + (x - cv.width / 2) / v.ppm).toFixed(1), z: +(v.cz + (y - cv.height / 2) / v.ppm).toFixed(1), n }); w.version++; drawDesertMap();
  });
  cv.addEventListener("contextmenu", e => {
    e.preventDefault(); const [x, y] = at(e), v = mapUI.view, w = getWorld(), wps = w.env.waypoints || [];
    const X = p => cv.width / 2 + (p.x - v.cx) * v.ppm, Z = p => cv.height / 2 + (p.z - v.cz) * v.ppm;
    const near = wps.map((p, i) => [Math.hypot(X(p) - x, Z(p) - y), i]).sort((a, b) => a[0] - b[0])[0];
    if (near && near[0] < 16) { wps.splice(near[1], 1); w.version++; drawDesertMap(); }
  });
  cv.addEventListener("mousemove", e => {
    const [x, y] = at(e), v = mapUI.view;
    if (mapUI.drag) { v.cx = mapUI.drag.cx - (x - mapUI.drag.x) / v.ppm; v.cz = mapUI.drag.cz - (y - mapUI.drag.y) / v.ppm; drawDesertMap(); return; }
    const w = getWorld(), wx = v.cx + (x - cv.width / 2) / v.ppm, wz = v.cz + (y - cv.height / 2) / v.ppm;
    const f = featuresNear(w.seed, wx, wz, Math.max(2, 12 / v.ppm)).filter(f => isExplored(w, f.x, f.z) && f.kind !== "creosote")[0];
    const tip = $("mapTip");
    if (f) { const d = FEATURES[f.kind], it = featureItem(f), known = w.env.identified?.[f.id]; tip.innerHTML = known ? `<b>${featureEmoji(f)} ${featureName(f)}</b><br><span class=dim>${it.desc}</span>` : `<b>${featureEmoji(f)} ?</b><br><span class=dim>You saw it from a distance. Go and look at it to find out what it is.</span>`; tip.classList.remove("hidden"); tip.style.left = Math.min(innerWidth - 280, e.clientX + 14) + "px"; tip.style.top = e.clientY + 14 + "px"; }
    else tip.classList.add("hidden");
  });
  cv.addEventListener("mouseleave", () => $("mapTip").classList.add("hidden"));
  cv.addEventListener("wheel", e => { e.preventDefault(); const v = mapUI.view, [x, y] = at(e), wx = v.cx + (x - cv.width / 2) / v.ppm, wz = v.cz + (y - cv.height / 2) / v.ppm;
    v.ppm = Math.max(0.15, Math.min(12, v.ppm * Math.pow(1.0015, -e.deltaY))); v.cx = wx - (x - cv.width / 2) / v.ppm; v.cz = wz - (y - cv.height / 2) / v.ppm; drawDesertMap(); }, { passive: false });
  $("mapIn").onclick = () => { mapUI.view.ppm = Math.min(12, mapUI.view.ppm * 1.5); drawDesertMap(); };
  $("mapOut").onclick = () => { mapUI.view.ppm = Math.max(0.15, mapUI.view.ppm / 1.5); drawDesertMap(); };
  $("mapMe").onclick = () => { const p = getWorld().player.pos; mapUI.view.cx = p[0]; mapUI.view.cz = p[2]; drawDesertMap(); };
  $("mapClose").onclick = closeDesertMap;
}
export const desertMapOpen = () => !document.getElementById("mapPanel").classList.contains("hidden");
export function openDesertMap() {
  const p = mapUI.getWorld().player.pos;
  document.getElementById("mapPanel").classList.remove("hidden"); document.exitPointerLock();
  mapUI.view = { cx: p[0], cz: p[2], ppm: mapUI.view?.ppm || 2.5 };
  drawDesertMap();
}
export function closeDesertMap() { document.getElementById("mapPanel").classList.add("hidden"); document.getElementById("mapTip").classList.add("hidden"); }
export function drawDesertMap(yaw = mapUI?.yaw || 0) {
  if (!mapUI || !desertMapOpen()) return;
  if (yaw) mapUI.yaw = yaw;
  const w = mapUI.getWorld(), cv = document.getElementById("mapCanvas"), r = cv.getBoundingClientRect();
  if (cv.width !== Math.round(r.width) || cv.height !== Math.round(r.height)) { cv.width = Math.round(r.width) || 800; cv.height = Math.round(r.height) || 600; }
  const g = cv.getContext("2d"), W = cv.width, H = cv.height, v = mapUI.view, E = EXPLORE_CELL;
  const X = x => W / 2 + (x - v.cx) * v.ppm, Z = z => H / 2 + (z - v.cz) * v.ppm;
  const x0 = v.cx - W / 2 / v.ppm, x1 = v.cx + W / 2 / v.ppm, z0 = v.cz - H / 2 / v.ppm, z1 = v.cz + H / 2 / v.ppm;
  // ground, shaded by height (like an old survey map)
  g.fillStyle = "#d9c49a"; g.fillRect(0, 0, W, H);
  const step = Math.max(E, 4 / v.ppm);
  for (let x = Math.floor(x0 / step) * step; x < x1; x += step) for (let z = Math.floor(z0 / step) * step; z < z1; z += step) {
    const h = heightAt(w.seed, x + step / 2, z + step / 2), k = Math.max(0, Math.min(1, (h + 10) / 20));
    g.fillStyle = BIOME !== "island" ? `rgb(${200 + k * 40},${176 + k * 36},${128 + k * 30})` : h < 0 ? `rgb(${40 + Math.max(0, 14 + h) * 4},${110 + Math.max(0, 14 + h) * 6},${150 + Math.max(0, 14 + h) * 5})` : h < 1.6 ? "#e8d9a8" : `rgb(${70 - Math.min(40, h)},${120 + Math.min(40, h) * 1.5},${60})`;
    g.fillRect(X(x), Z(z), step * v.ppm + 1, step * v.ppm + 1);
  }
  // the road (only where you've seen it - the fog covers the rest)
  const rd = w.env.road, ux = -rd.nz, uz = rd.nx; if (BIOME !== "island") {
  g.strokeStyle = "#444"; g.lineWidth = Math.max(2, 7 * v.ppm); g.beginPath(); g.moveTo(X(rd.nx * rd.d - ux * 5000), Z(rd.nz * rd.d - uz * 5000)); g.lineTo(X(rd.nx * rd.d + ux * 5000), Z(rd.nz * rd.d + uz * 5000)); g.stroke(); }
  // things you've seen
  const fs = [];
  for (let cx = Math.floor(x0 / CELL); cx <= Math.floor(x1 / CELL); cx++) for (let cz = Math.floor(z0 / CELL); cz <= Math.floor(z1 / CELL); cz++) for (const f of featuresInCell(w.seed, cx, cz)) if (isExplored(w, f.x, f.z) && !w.env.removed?.[f.id]) fs.push(f);
  const big = v.ppm >= 1.6;
  g.textAlign = "center"; g.textBaseline = "middle";
  for (const f of fs) {
    const d = FEATURES[f.kind], important = d.ore || ["oil", "tinaja", "monument", "rubble", "joshua", "boulder", "pack", "i_spring", "i_beachrock", "i_palm", "i_bamboo"].includes(f.kind);
    if (!big && !important) continue;
    if (big || important && v.ppm > 0.5) { g.font = `${Math.max(10, Math.min(22, (important ? 9 : 6) * v.ppm))}px 'Segoe UI Emoji',sans-serif`; g.globalAlpha = w.env.spawned[f.id] && (d.loose || f.kind === "trash") ? 0.25 : 1;
      g.fillText(featureEmoji(f), X(f.x), Z(f.z)); // the icon always shows; its name and description only once you have looked at it (see the hover tip)
      g.globalAlpha = 1; }
    else { g.fillStyle = d.color; g.beginPath(); g.arc(X(f.x), Z(f.z), 2.5, 0, 7); g.fill(); }
  }
  // fog: one pixel per map cell, scaled up smoothly so the edge is soft cloud
  const cols = Math.ceil((x1 - x0) / E) + 2, rows = Math.ceil((z1 - z0) / E) + 2, fx0 = Math.floor(x0 / E), fz0 = Math.floor(z0 / E);
  if (cols * rows < 400000) {
    const fog = document.createElement("canvas"); fog.width = cols; fog.height = rows; const fg = fog.getContext("2d"), img = fg.createImageData(cols, rows);
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const o = (j * cols + i) * 4, ex = w.env.explored[`${fx0 + i},${fz0 + j}`], n = h01(w.seed, fx0 + i, fz0 + j, 5);
      img.data[o] = 120 + n * 25; img.data[o + 1] = 108 + n * 22; img.data[o + 2] = 92 + n * 18; img.data[o + 3] = ex ? 0 : 245; }
    fg.putImageData(img, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(fog, X(fx0 * E), Z(fz0 * E), cols * E * v.ppm, rows * E * v.ppm);
  }
  // your waypoints: numbered flags with how far they are
  for (const p of w.env.waypoints || []) {
    const d = Math.hypot(p.x - w.player.pos[0], p.z - w.player.pos[2]);
    g.fillStyle = "#d22"; g.strokeStyle = "#fff"; g.lineWidth = 2; g.beginPath(); g.arc(X(p.x), Z(p.z), 7, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "#fff"; g.font = "bold 10px system-ui"; g.textAlign = "center"; g.fillText(String(p.n), X(p.x), Z(p.z) + 0.5);
    g.fillStyle = "#5a1010"; g.font = "bold 12px system-ui"; g.fillText(fmtDist(d), X(p.x), Z(p.z) - 15);
  }
  // where you started, and where you are (arrow = the way you face)
  g.fillStyle = "#a33"; g.font = "bold 13px system-ui"; g.fillText("✕ start", X(0), Z(0));
  const [px, , pz] = w.player.pos, a = -(mapUI.yaw || 0);
  g.save(); g.translate(X(px), Z(pz)); g.rotate(a); g.fillStyle = "#1a5fd0"; g.strokeStyle = "#fff"; g.lineWidth = 2;
  g.beginPath(); g.moveTo(0, -11); g.lineTo(7, 8); g.lineTo(0, 4); g.lineTo(-7, 8); g.closePath(); g.fill(); g.stroke(); g.restore();
  // scale bar
  // scale bar in round numbers of the units shown (feet / miles, or metres)
  const steps = units.imperial ? [25, 50, 100, 250, 500, 1000, 2500].map(ft => ft * 0.3048).concat([0.5, 1].map(mi => mi * 1609.34)) : [10, 25, 50, 100, 250, 500, 1000];
  const m = steps.find(m => m * v.ppm > 60) || steps[steps.length - 1];
  g.fillStyle = "#3a2a10"; g.fillRect(16, H - 22, m * v.ppm, 4); g.font = "12px system-ui"; g.textAlign = "left"; g.fillText(fmtDist(m).replace(/^(\d+(\.\d+)?) mi$/, (s, n) => `${+n} mi`).replace(/^(\d+) ft$/, (s, n) => `${Math.round(n / 5) * 5} ft`), 16, H - 32);
  { const km2 = Object.keys(w.env.explored).length * E * E / 1e6; g.fillText(`Explored: ${units.imperial ? (km2 * 0.3861).toFixed(2) + " sq mi" : km2.toFixed(2) + " km²"}`, 16, 20); }
}

// The island's way out: now and then a ship passes far offshore. A signal fire (smoke by day, flames by night) near the
// beach, or a mirror / anything shiny flashed in the sun, can get you seen.
function islandTick(w, out) {
  const t = w.time_min, h = (t % 1440) / 60, day = h > 6 && h < 19.5;
  let ship = w.env.sightings.find(s => s.kind === "ship");
  if (ship && t > ship.until) { w.env.sightings = w.env.sightings.filter(s => s !== ship); (out.events ||= []).push("The ship slides over the horizon and is gone."); ship = null; }
  if (!ship && t % 60 === 0 && h01(w.seed, t, 321) < 0.022) {
    ship = { kind: "ship", name: "a ship far out on the horizon", emoji: "🚢", dist_km: +(5 + h01(w.seed, t, 322) * 9).toFixed(1), bearing: Math.round(h01(w.seed, t, 323) * 360), until: t + 70 + Math.round(h01(w.seed, t, 324) * 60) };
    w.env.sightings.push(ship); (out.events ||= []).push(`🚢 A ship! Far out on the horizon, about ${ship.dist_km} km off. It isn't turning.`);
  }
  if (!ship) return;
  const [px, , pz] = w.player.pos, nearShore = heightAt(w.seed, px, pz) < 4;
  const fire = Object.values(w.entities).some(e => e.place.kind === "boat" && (e.tags || []).includes("burning") && Math.hypot(e.place.pos[0] - px, e.place.pos[2] - pz) < 25);
  const shiny = [w.player.hands.left, w.player.hands.right].map(id => w.entities[id]).some(e => e && (e.tags || []).some(x => x === "reflective" || x === "signal"));
  let chance = 0.002;
  if (fire && nearShore) chance = day ? 0.03 : 0.045;
  if (shiny && day && w.env.weather === "clear") chance += 0.02;
  chance *= ship.dist_km < 8 ? 1.4 : 0.7;
  if (h01(w.seed, t, 325) < chance) { w.player.rescued = true; out.lines.push("🚢 The ship's horn booms across the water. It's turning. A boat is lowered. You've been seen - you are rescued."); }
}
