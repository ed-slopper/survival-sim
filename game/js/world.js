// Authoritative world state. Plain JSON so it saves to saves/save.json and can be
// fed back to the AI each turn. The AI never writes this directly - sim.js does.

export const BODY_PARTS = [
  "head", "eyes", "mouth", "teeth", "throat", "torso", "back",
  "left_arm", "right_arm", "left_hand", "right_hand",
  "left_leg", "right_leg", "feet", "skin",
];

// Things the simulation (never the AI) may bring into the world, with realistic odds (sim.js).
export const PREFABS = {
  debris_bottle: { name: "plastic bottle (empty, capped)", emoji: "🧴", materials: ["plastic"], mass_g: 30, tags: ["container", "float"], desc: "A sun-bleached 1 L plastic bottle drifting past. Cap still on." },
  debris_float:  { name: "foam fishing float", emoji: "🛟", materials: ["foam", "plastic"], mass_g: 80, tags: ["float"], desc: "A small orange fishing float with a frayed bit of nylon cord." },
  debris_net:    { name: "tangle of old fishing net", emoji: "🕸️", materials: ["nylon"], mass_g: 400, tags: ["cordage"], desc: "A clump of nylon ghost net, matted with algae." },
  debris_plank:  { name: "piece of driftwood", emoji: "🪵", materials: ["wood"], mass_g: 900, tags: ["float", "lever"], desc: "A waterlogged plank about 60 cm long." },
  fish_small:    { name: "small fish", emoji: "🐟", materials: ["flesh", "bone", "scales"], mass_g: 350, tags: ["food", "bait"], desc: "A small silvery fish, still twitching.", contents: [{ substance: "raw_fish", amount: 350, unit: "g" }] },
};

export function newWorld(seed = (Math.random() * 2 ** 31) | 0) {
  return {
    version: 1,
    save_format: 1,
    seed,
    rng_state: seed,
    time_min: 6 * 60 + 40, // day 1, 06:40
    env: {
      weather: "clear",       // clear | cloudy | rain | storm
      sea: "calm",
      // Navigation is hidden truth. The player only knows what they can see.
      pos_km: [0, 0],          // boat position relative to start
      // Ocean current ~1 km/h, within +-50 degrees of the atoll direction (varies per game):
      // some games drift toward land, some slide past it.
      drift_kmh: (() => { const a = -0.42 + (((seed >>> 0) % 1000) / 1000 - 0.5) * 1.75; return [+Math.cos(a).toFixed(3), +Math.sin(a).toFixed(3)]; })(),
      nearest_land: { id: "atoll", name: "low coral atoll", pos_km: [310, -140], visible_km: 18 },
      sightings: [],           // things on the horizon the sim has spawned
    },
    player: {
      pos: [0, 0, 0.6],       // boat-local
      hands: { left: null, right: null },
      body: Object.fromEntries(BODY_PARTS.map(p => [p, 100])),
      injuries: [],           // [{part, note, time_min}]
      vitals: { hydration: 82, energy: 75, fatigue: 20, body_temp_c: 36.8, sunburn: 0, nausea: 0, intoxication: 0 },
      alive: true,
      rescued: false,
    },
    entities: {
      boat_01: {
        id: "boat_01", name: "small fiberglass boat", emoji: "🚤", fixed: true,
        materials: ["fiberglass", "wood"], mass_g: 180000, condition: 85,
        place: { kind: "world" },
        desc: "A 4.5 m open fiberglass skiff. Wooden bench seat. No engine, no oars, no gear. Some salt crust, small puddle of seawater at the stern.",
        tags: [],
      },
      bench_01: {
        id: "bench_01", name: "wooden bench seat", emoji: "🪑", fixed: true,
        materials: ["wood"], mass_g: 6000, condition: 80,
        place: { kind: "boat", pos: [0, 0.45, 0.3] },
        desc: "A plank bench bolted across the middle of the boat.", tags: ["surface"],
      },
      bilge_water: {
        id: "bilge_water", name: "puddle of seawater", emoji: "💧", fixed: true,
        materials: ["seawater"], mass_g: 500, condition: 100,
        place: { kind: "boat", pos: [0.2, 0.12, -1.7] },
        desc: "About half a litre of salty water sloshing at the stern.",
        contents: [{ substance: "seawater", amount: 500, unit: "ml" }], tags: [],
      },
      beer_can_01: {
        id: "beer_can_01", name: "beer can", emoji: "🍺", fixed: false,
        materials: ["aluminum"], mass_g: 15, condition: 100,
        place: { kind: "boat", pos: [-0.35, 0.15, 1.1] },
        desc: "A 330 ml aluminum beer can with a pull tab. Opened, about half full of warm beer.",
        contents: [{ substance: "beer", amount: 170, unit: "ml" }],
        parts: ["pull tab (aluminum, ~0.5 g)"], tags: ["container"],
      },
      shirt_01: {
        id: "shirt_01", name: "cotton t-shirt", emoji: "👕", fixed: false,
        materials: ["cotton"], mass_g: 160, condition: 95,
        place: { kind: "worn", slot: "torso" },
        desc: "A grey cotton t-shirt. Stitched hems; the thread is polyester.", tags: ["clothing"],
      },
      jeans_01: {
        id: "jeans_01", name: "denim jeans", emoji: "👖", fixed: false,
        materials: ["cotton", "brass", "polyester"], mass_g: 650, condition: 95,
        place: { kind: "worn", slot: "legs" },
        desc: "Blue jeans with belt loops, brass button and rivets, two front pockets (empty), two back pockets (empty).",
        tags: ["clothing"],
      },
      sneakers_01: {
        id: "sneakers_01", name: "canvas sneakers", emoji: "👟", fixed: false,
        materials: ["canvas", "rubber", "polyester"], mass_g: 700, condition: 90,
        place: { kind: "worn", slot: "feet" },
        desc: "A pair of canvas sneakers with ~120 cm polyester laces each.", tags: ["clothing"],
      },
    },
    discovered: {},   // name -> {emoji, name, desc, how, first_seen}
    log: [],          // [{t, who, text}]
    next_id: 1,
  };
}

// ---- helpers ----------------------------------------------------------------

export function timeLabel(min) {
  const day = Math.floor(min / 1440) + 1;
  const h = Math.floor((min % 1440) / 60), m = Math.floor(min % 60);
  return `Day ${day}, ${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function isDaylight(min) { const h = (min % 1440) / 60; return h > 6 && h < 18.5; }

export function heldIds(w) { return [w.player.hands.left, w.player.hands.right].filter(Boolean); }
export function wornIds(w) { return Object.values(w.entities).filter(e => e.place.kind === "worn").map(e => e.id); }

export function distToPlayer(w, e) {
  e = outermost(w, e);
  if (!e?.place.pos) return e && (e.place.kind === "hand" || e.place.kind === "worn") ? 0 : Infinity;
  const [x, , z] = e.place.pos, [px, , pz] = w.player.pos;
  return Math.hypot(x - px, z - pz);
}

// ---- things inside things: pockets, bags, backpacks, pots. place = { kind: "in", parent: id }
export const childrenOf = (w, id) => Object.values(w.entities).filter(e => e.place.kind === "in" && e.place.parent === id);
export function outermost(w, e) { // the item that actually sits somewhere (in a hand, worn, on the ground)
  for (let i = 0; e && e.place.kind === "in" && i < 20; i++) e = w.entities[e.place.parent];
  return e;
}
export function descendants(w, id, out = []) { for (const c of childrenOf(w, id)) { out.push(c.id); descendants(w, c.id, out); } return out; }
// How many things an item can hold, and how big. Clothes have pockets; bags and packs have room; pots hold a few small things.
export function storageOf(e) {
  if (!e) return null;
  if (e.storage) return e.storage;
  const n = `${e.name} ${e.tags?.includes("clothing") ? "clothing" : ""}`.toLowerCase();
  if (/backpack|rucksack|daypack|\bpack\b|knapsack/.test(n)) return { slots: 18, item_g: 8000, total_g: 16000, label: "pack" };
  if (/jeans|pants|trousers|shorts|cargo/.test(n)) return { slots: 4, item_g: 600, total_g: 1600, label: "pocket", names: ["front left pocket", "front right pocket", "back left pocket", "back right pocket"] };
  if (/jacket|coat|vest|hoodie/.test(n)) return { slots: 2, item_g: 700, total_g: 1400, label: "pocket", names: ["left pocket", "right pocket"] };
  if (/\b(purse|sling|wallet|quiver|holster)\b/.test(n)) return { slots: 1, item_g: 800, total_g: 1200, label: "bag" };
  if (/\b(bag|sack|pouch|satchel|basket|bundle)\b/.test(n)) return { slots: 6, item_g: 3000, total_g: 8000, label: "bag" };
  if (/\b(pot|pan|bucket|bowl|tin|can|box|crate|jar|cup|mug|kettle)\b/.test(n)) return { slots: 3, item_g: 1500, total_g: 3000, label: "inside" };
  return null;
}
export function slotName(w, e) { // "front left pocket of the denim jeans"
  if (e.place.kind !== "in") return "";
  const p = w.entities[e.place.parent], st = storageOf(p);
  const i = e.place.idx ?? childrenOf(w, p?.id).indexOf(e);
  return `${st?.names?.[i] || (st?.label === "pocket" ? "pocket" : "inside")} of the ${p?.name || "?"}`;
}
// Everything on you: in your hands, worn, and whatever is inside those
export function carriedIds(w) { const top = [...heldIds(w), ...wornIds(w)]; return [...top, ...top.flatMap(id => descendants(w, id))]; }
export const fullMass = e => (e?.mass_g || 0) + (e?.contents || []).reduce((s, c) => s + (c.unit === "ml" || c.unit === "g" ? c.amount : 0), 0); // water weighs 1 g per ml
export function carriedMass(w) { return carriedIds(w).reduce((s, id) => s + fullMass(w.entities[id]), 0); }

// Things the player can touch right now. In the desert that is everything within ~3 m (a 6 m circle).
export function reachableIds(w) {
  const out = new Set([...heldIds(w), ...wornIds(w), "boat_01"]);
  const R = w.scenario === "desert" || w.scenario === "island" ? 3 : 1.6;
  for (const e of Object.values(w.entities)) {
    if (e.place.kind === "boat" && distToPlayer(w, e) <= R) out.add(e.id);
    if (e.place.kind === "ocean" && distToPlayer(w, e) <= 1.4) out.add(e.id); // floating right beside the hull
  }
  for (const id of [...out]) for (const c of descendants(w, id)) out.add(c);
  return out;
}

export function discover(w, e, how) {
  if (!w.discovered[e.name]) {
    w.discovered[e.name] = { emoji: e.emoji, name: e.name, desc: e.desc || "", how: how || "found", first_seen: timeLabel(w.time_min), t: w.time_min };
  }
}

export function addLog(w, who, text) {
  w.log.push({ t: w.time_min, who, text });
  if (w.log.length > 300) w.log.shift();
}

// Seeded RNG so outcomes are reproducible from a save.
export function rand(w) {
  let x = w.rng_state | 0;
  x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
  w.rng_state = x;
  return ((x >>> 0) % 1_000_000) / 1_000_000;
}
