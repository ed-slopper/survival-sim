// The referee. Takes the AI's *proposal* and decides what actually happens.
// Rules here are deterministic (seeded RNG); the AI can only suggest.

import {
  BODY_PARTS, PREFABS, heldIds, wornIds, reachableIds, discover, addLog, rand, isDaylight, timeLabel, distToPlayer,
  childrenOf, outermost, descendants, storageOf, slotName, carriedMass, carriedIds,
} from "./world.js";
import { emojiFor } from "./emoji.js";
import { desertTick, inShade, featuresNear, featureName, materializeAt, FEATURES } from "./desert.js";
// Scenario words: in the desert, the "boat" place is simply the ground around you and there is no sea
const DESERT = w => w.scenario === "desert" || w.scenario === "island"; // the island runs on the desert engine
const DOWN = w => DESERT(w) ? "on the ground" : "in the boat";

const BODY_MATERIALS = ["hair", "blood", "saliva", "skin", "nail", "sweat", "urine", "flesh", "bone", "tooth"];
// Rough masses (g), used when a body part is badly damaged and comes off as an item (amputation, a pulled tooth)
const PART_MASS = { teeth: 30, left_hand: 450, right_hand: 450, left_arm: 3500, right_arm: 3500, left_leg: 11000, right_leg: 11000, feet: 1000, eyes: 15, mouth: 50, skin: 500, head: 5000 };
const ALLOWED_TAGS = new Set([
  "fishing_hook", "fishing_line", "bait", "container", "cutting_tool", "cordage", "shade", "signal",
  "water_source", "food", "bandage", "lever", "fire_tool", "weapon", "float", "clothing", "surface", "reflective", "burning", "embers", "explosive", "hot",
]);
const SUBSTANCES = {
  // per ml / g: hydration, energy, nausea, intoxication
  freshwater: { hyd: 0.04, en: 0, nau: 0, intox: 0 },
  rainwater:  { hyd: 0.04, en: 0, nau: 0, intox: 0 },
  beer:       { hyd: 0.015, en: 0.01, nau: 0, intox: 0.05 },
  seawater:   { hyd: -0.05, en: 0, nau: 0.08, intox: 0 },
  raw_fish:   { hyd: 0.012, en: 0.06, nau: 0, intox: 0 },
  blood:      { hyd: 0.005, en: 0.01, nau: 0.05, intox: 0 },
  urine:      { hyd: -0.02, en: 0, nau: 0.06, intox: 0 },
};
// If the AI's narration mentions one of these and nothing like it exists, the narration is thrown away.
const BIG_CLAIMS = ["island", "land", "shore", "beach", "coast", "ship", "vessel", "plane", "helicopter", "aircraft",
  "gold", "coins", "treasure", "shark", "whale", "dolphin", "rescuers", "coast guard", "supplies", "crate"];

const norm = s => String(s || "").toLowerCase().replace("aluminium", "aluminum").trim();
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const DESC_MAX = 500;

function knownNames(w) {
  return [...Object.values(w.entities).map(e => norm(e.name + " " + (e.desc || ""))),
          ...w.env.sightings.map(s => norm(s.name))].join(" ");
}

function sanitizeNarration(w, text, fallback) {
  const t = norm(text);
  const known = knownNames(w);
  for (const word of BIG_CLAIMS) {
    const re = new RegExp(`(^|[^a-z])((?:\\w+\\s+){0,3})${word}s?([^a-z]|$)`);
    const m = t.match(re);
    if (!m) continue;
    if (/\b(no|not|any|without|nothing|never|none)\b/.test(m[2])) continue; // "no land in sight" is fine
    if (known.includes(word)) continue;
    return { text: fallback || "Nothing like that happens.", flagged: word };
  }
  return { text, flagged: null };
}

// ---------------------------------------------------------------------------
// Body -> abilities. Injuries change what the character can physically do.
// Gear effects: what you wear / hold / carry can change how you move and how your body copes. The AI decides the
// numbers when the thing is made or spawned (see classifyMade); each is a multiplier, 1 = no change.
export const EFFECT_KEYS = ["walk", "sprint", "jump", "carry", "stamina", "water", "heat", "sight"];
export function gearEffects(w) {
  const g = Object.fromEntries(EFFECT_KEYS.map(k => [k, 1]));
  const held = new Set(heldIds(w)), worn = new Set(wornIds(w)), carried = new Set(carriedIds(w));
  for (const e of Object.values(w.entities)) {
    const fx = e.effects; if (!fx) continue;
    const when = fx.when || "worn", on = when === "held" ? held.has(e.id) : when === "carried" ? carried.has(e.id) : worn.has(e.id);
    if (!on) continue;
    for (const k of EFFECT_KEYS) { const v = Number(fx[k]); if (v > 0 && v !== 1) g[k] *= clamp(v, 0.05, 20); }
  }
  for (const k of EFFECT_KEYS) g[k] = +clamp(g[k], 0.05, 30).toFixed(3);
  return g;
}
export function abilities(w) {
  const b = w.player.body;
  const legs = Math.min((b.left_leg + b.right_leg) / 2, b.feet + 20);
  return {
    left_grip: b.left_hand >= 25 && b.left_arm >= 20,
    right_grip: b.right_hand >= 25 && b.right_arm >= 20,
    dexterity: clamp(((b.left_hand + b.right_hand) / 2) / 100, 0.15, 1),  // fine work: knots, bending, hooks
    move_speed: clamp(legs / 100, 0.2, 1) * gearEffects(w).walk,
    sight: clamp(b.eyes / 100 * gearEffects(w).sight, 0.2, 3),
  };
}
export function overallHealth(w) {
  const b = w.player.body;
  const vital = ["head", "torso", "throat"].map(p => b[p]);
  const all = Object.values(b);
  return Math.round(Math.min(...vital) * 0.5 + (all.reduce((s, x) => s + x, 0) / all.length) * 0.5);
}
function canGrip(w, hand) { const a = abilities(w); return hand === "left" ? a.left_grip : a.right_grip; }

// ---------------------------------------------------------------------------
// Direct actions (no AI): pick up / drop by key press
export function pickUp(w, id) {
  const e = w.entities[id];
  if (!e) return "Nothing there.";
  if (e.fixed) return `You can't pick up the ${e.name}. Press T and describe what you do with it.`;
  if (!reachableIds(w).has(id)) return `The ${e.name} is out of reach.`;
  if (e.mass_g > 25000) return `The ${e.name} is too heavy to lift.`;
  const hand = freeHand(w);
  if (!hand) {
    if (!canGrip(w, "left") && !canGrip(w, "right")) return "Your hands are too badly hurt to grip anything.";
    return "Both hands are full. Drop something first (G / H).";
  }
  e.place = { kind: "hand", hand };
  w.player.hands[hand] = id;
  discover(w, e, "picked up");
  w.version++;
  return `You pick up the ${e.name} in your ${hand} hand.`;
}

export function drop(w, hand) {
  const id = w.player.hands[hand];
  if (!id) return `Your ${hand} hand is empty.`;
  const e = w.entities[id];
  const [px, , pz] = w.player.pos;
  e.place = DESERT(w) ? { kind: "boat", pos: [px + (hand === "right" ? 0.35 : -0.35), 0, pz - 0.4] } : { kind: "boat", pos: [clamp(px + (hand === "right" ? 0.25 : -0.25), -0.6, 0.6), 0.15, clamp(pz - 0.3, -1.9, 1.9)] };
  w.player.hands[hand] = null;
  if (w.player.fishing && !fishingGear(w)) w.player.fishing = null;
  w.version++;
  return `You set the ${e.name} down ${DOWN(w)}.`;
}

// The inventory screen moves things directly (no AI): between hands, pockets, a backpack, being worn, and the ground.
const WEAR_SLOT = [[/purse|sling|satchel|shoulder bag|messenger bag|quiver/, "across the body"], [/backpack|rucksack|daypack|\bpack\b|knapsack/, "on your back"], [/\bcap\b|hat\b|bandana|hood\b|helmet|beanie|visor|crown|wig|headband/, "head"], [/sunglass|goggle|glasses|\bmask\b/, "face"],
  [/life ?jacket|lifejacket|life vest|shirt|jacket|coat|hoodie|vest|sweater|poncho|cloak|cape|robe|tunic|dress|blouse|bikini|swimsuit|wetsuit|tank top|t-shirt/, "torso"], [/flip.?flop|thong sandal|slipper|crocs|clog|moccasin|flipflop/, "feet"], [/fanny pack|bum bag|holster|sheath|sarong/, "waist"],
  [/jeans|pants|trousers|shorts|skirt|legging|swim ?trunks/, "legs"], [/sneaker|shoe|boot|sandal/, "feet"], [/sock/, "feet"], [/glove|mitten|gauntlet/, "hands"], [/belt/, "waist"], [/watch|bracelet|bangle|\bring\b/, "wrist"], [/necklace|scarf|pendant|amulet|lei\b/, "neck"]];
export function wearSlotFor(e) { if (e.worn_slot) return e.worn_slot; const n = e.name.toLowerCase(); return (WEAR_SLOT.find(([re]) => re.test(n)) || [0, null])[1]; }
export function directMove(w, id, dest) {
  const e = w.entities[id]; if (!e) return "Nothing there.";
  if (e.fixed) return `The ${e.name} can't be moved.`;
  if (!reachableIds(w).has(id)) return `The ${e.name} is out of reach.`;
  const problems = [];
  if (dest.to === "left_hand" || dest.to === "right_hand") {
    const h = dest.to.split("_")[0];
    if (w.player.hands[h] === id) return "";
    if (w.player.hands[h]) return `Your ${h} hand is full.`;
    if (!canGrip(w, h)) return `Your ${h} hand is too hurt to grip.`;
    if (e.mass_g > 25000) return `The ${e.name} is too heavy to lift.`;
    detach(w, e); e.place = { kind: "hand", hand: h }; w.player.hands[h] = id;
  } else if (dest.to === "inside") {
    const holder = w.entities[dest.container], why = roomFor(w, e, holder, dest.idx);
    if (why) return why;
    detach(w, e); e.place = { kind: "in", parent: holder.id, idx: freeIdx(w, holder, dest.idx) };
  } else if (dest.to === "worn") {
    const slot = wearSlotFor(e);
    if (!slot) return `You can't simply wear the ${e.name}. Press T and describe how you'd carry it on you.`;
    if (wornIds(w).some(i => i !== id && w.entities[i].place.slot === slot && !["torso", "across the body", "waist", "neck"].includes(slot))) return `You're already wearing something on your ${slot.replace("on your ", "")}.`;
    placeEntity(w, e, "worn", slot, problems);
  } else placeEntity(w, e, "boat", "", problems);
  discover(w, e, "handled");
  w.version++;
  return problems[0] || "";
}

// Inventory: clicking an item while carrying another swaps their places (hands, pockets, packs, the ground).
export function swapItems(w, a, b) {
  const A = w.entities[a], B = w.entities[b]; if (!A || !B || a === b) return "Nothing to swap.";
  for (const e of [A, B]) {
    if (e.fixed) return `The ${e.name} can't be moved.`;
    if (!reachableIds(w).has(e.id)) return `The ${e.name} is out of reach.`;
    if (e.place.kind === "worn") return `Take off the ${e.name} first (drop it on the ground or into your hands).`;
  }
  const pa = A.place, pb = B.place;
  const fits = (e, p, other) => {
    if (p.kind === "hand") return e.mass_g > 25000 ? `The ${e.name} is too heavy to lift.` : "";
    if (p.kind !== "in") return "";
    const holder = w.entities[p.parent], st = storageOf(holder);
    if (!st) return "";
    if (holder.id === e.id || descendants(w, e.id).includes(holder.id)) return `The ${e.name} can't go inside itself.`;
    if (e.mass_g > st.item_g) return `The ${e.name} is too big to fit in the ${holder.name}${st.label === "pocket" ? "'s pockets" : ""}.`;
    const total = childrenOf(w, holder.id).filter(c => c.id !== other.id).reduce((s, c) => s + c.mass_g, 0);
    return total + e.mass_g > st.total_g ? `There isn't enough room left in the ${holder.name}.` : "";
  };
  const why = fits(A, pb, B) || fits(B, pa, A); if (why) return why;
  A.place = { ...pb }; B.place = { ...pa };
  if (pa.kind === "hand") w.player.hands[pa.hand] = b;
  if (pb.kind === "hand") w.player.hands[pb.hand] = a;
  discover(w, A, "handled"); discover(w, B, "handled");
  w.version++;
  return "";
}

function freeHand(w, prefer) {
  const ok = h => !w.player.hands[h] && canGrip(w, h);
  if (prefer && ok(prefer)) return prefer;
  return ok("right") ? "right" : ok("left") ? "left" : null;
}

function detach(w, e) {
  if (e.place.kind === "hand") w.player.hands[e.place.hand] = null;
}
// An item leaves the world. Whatever was inside it falls out where it was; a felled / burnt desert feature is gone for good.
export function removeEntity(w, id) {
  const e = w.entities[id]; if (!e) return;
  const root = outermost(w, e);
  for (const c of childrenOf(w, id)) {
    if (e.place.kind === "in") c.place = { ...e.place };
    else if (root?.place.kind === "boat" && root !== e) c.place = { kind: "boat", pos: [...root.place.pos] };
    else if (e.place.kind === "boat") c.place = { kind: "boat", pos: [e.place.pos[0] + (rand(w) - 0.5) * 0.4, e.place.pos[1], e.place.pos[2] + (rand(w) - 0.5) * 0.4] };
    else c.place = boatSpot(w);
  }
  if (e.feature) (w.env.removed ||= {})[e.feature] = 1;
  detach(w, e); delete w.entities[id];
}
// Where something is, in words
export function whereText(w, e) {
  const k = e.place.kind;
  return k === "hand" ? `in your ${e.place.hand} hand` : k === "worn" ? `on you (${e.place.slot})` : k === "ocean" ? "in the water" : k === "in" ? (storageOf(w.entities[e.place.parent])?.label === "pocket" ? `in the ${slotName(w, e)}` : `inside the ${w.entities[e.place.parent]?.name || "?"}`) : DOWN(w);
}

function boatSpot(w) {
  const [px, , pz] = w.player.pos;
  if (DESERT(w)) return { kind: "boat", pos: [px + (rand(w) - 0.5) * 0.6, 0, pz - 0.5] };
  return { kind: "boat", pos: [clamp(px + (rand(w) - 0.5) * 0.4, -0.6, 0.6), 0.15, clamp(pz - 0.3, -1.9, 1.9)] };
}
// Can this go inside that? (pocket, bag, backpack, pot) -> null or the reason it can't
export function roomFor(w, e, holder, idx) {
  const st = storageOf(holder);
  if (!holder || !st) return `The ${holder?.name || "that"} can't hold things.`;
  if (holder.id === e.id || descendants(w, e.id).includes(holder.id)) return `The ${e.name} can't go inside itself.`;
  const inside = childrenOf(w, holder.id).filter(c => c.id !== e.id);
  if (inside.length >= st.slots) return `The ${holder.name} is full (${st.slots} ${st.label === "pocket" ? "pockets" : "spaces"}).`;
  if (e.mass_g > st.item_g) return `The ${e.name} is too big to fit in the ${holder.name}${st.label === "pocket" ? "'s pockets" : ""}.`;
  const total = inside.reduce((s, c) => s + c.mass_g + descendants(w, c.id).reduce((a, d) => a + (w.entities[d]?.mass_g || 0), 0), 0);
  if (total + e.mass_g > st.total_g) return `There isn't enough room left in the ${holder.name}.`;
  if (idx != null && inside.some(c => c.place.idx === idx)) return "That space is taken.";
  return null;
}
function freeIdx(w, holder, want) {
  const used = new Set(childrenOf(w, holder.id).map(c => c.place.idx)), n = storageOf(holder)?.slots || 1;
  if (want != null && want >= 0 && want < n && !used.has(want)) return want;
  for (let i = 0; i < n; i++) if (!used.has(i)) return i;
  return 0;
}

function placeEntity(w, e, put, slot, problems, container) {
  detach(w, e);
  const [px, , pz] = w.player.pos;
  if (put === "inside") {
    const holder = w.entities[container] || w.entities[resolveId(w, container)];
    const why = holder ? roomFor(w, e, holder) : `There's nothing called "${container}" to put it in.`;
    if (!why) { e.place = { kind: "in", parent: holder.id, idx: freeIdx(w, holder, Number.isInteger(slot) ? slot : null) }; return; }
    problems.push(`${why} The ${e.name} goes ${DOWN(w)} instead.`); put = "boat";
  }
  // Too heavy to hold: it lands in the boat, or beside it in the water if it would sink the boat
  if ((put === "left_hand" || put === "right_hand" || put === "worn") && e.mass_g > 25000) {
    problems.push(`The ${e.name} (${(e.mass_g / 1000).toFixed(1)} kg) is far too heavy to hold.`);
    put = e.mass_g > 400000 && !DESERT(w) ? "ocean" : "boat";
  }
  if (put === "ocean" && DESERT(w)) put = "boat";
  if (put === "boat" && e.mass_g > 400000 && !DESERT(w)) { problems.push(`The ${e.name} is far too big for the boat - it ends up in the water beside you.`); put = "ocean"; }
  if (put === "left_hand" || put === "right_hand") {
    const hand = freeHand(w, put.split("_")[0]);
    if (hand) { e.place = { kind: "hand", hand }; w.player.hands[hand] = e.id; return; }
    problems.push(!canGrip(w, "left") || !canGrip(w, "right")
      ? `You can't hold the ${e.name} - an injured hand won't grip. It goes down ${DOWN(w)}.`
      : `Your hands are full, so the ${e.name} goes down ${DOWN(w)}.`);
    put = "boat";
  }
  if (put === "worn") {
    const wornMass = wornIds(w).filter(i => i !== e.id).reduce((s, i) => s + w.entities[i].mass_g + descendants(w, i).reduce((a, d) => a + (w.entities[d]?.mass_g || 0), 0), 0);
    if (/backpack|rucksack|daypack|\bpack\b/i.test(e.name)) slot ||= "on your back";
    if (e.mass_g > 12000) { problems.push(`The ${e.name} (${(e.mass_g / 1000).toFixed(1)} kg) is far too heavy to carry on your body.`); put = "boat"; }
    else if (wornMass + e.mass_g > 45000) { problems.push(`You can't carry any more on your body.`); put = "boat"; }
    else { e.place = { kind: "worn", slot: String(slot || "carried on body").slice(0, 60) }; return; }
  }
  if (put === "ocean") { e.place = { kind: "ocean", pos: [px + 1.2, 0, pz], drift: [0.05, 0.25] }; return; }
  e.place = boatSpot(w);
}

// The model often names things instead of using the exact id ("blood", "fishing_line", "the hook").
// Map such names to a real reachable entity; anything that can't be matched stays and gets rejected.
// Loose words: "the empty pot" finds the "dented aluminium pot", "my left hand item" finds what's in it.
const FILLER = new Set(["the", "my", "your", "a", "an", "some", "that", "this", "those", "these", "empty", "full", "old", "little", "small", "big", "large", "item", "thing", "stuff", "piece", "of", "in", "on", "with", "from", "to", "and", "held", "holding"]);
const stem = s => s.replace(/(ies)$/, "y").replace(/(ches|shes|xes)$/, s => s.slice(0, -2)).replace(/s$/, "");
export function resolveId(w, id) {
  if (!id || id === "player_body" || id === "ocean" || w.entities[id]) return id;
  const q = String(id).toLowerCase().replace(/^(the|my|your)[_ ]/, "").replace(/[_-]/g, " ").replace(/\s+/g, " ").trim();
  // "left hand", "item in my right hand", "held item", "it" -> what is in that hand
  const hand = /\bleft\b/.test(q) && /hand|held|holding|item|thing/.test(q) ? "left" : /\bright\b/.test(q) && /hand|held|holding|item|thing/.test(q) ? "right" : null;
  if (hand && w.player.hands[hand] && !/\b(arm|finger|leg)\b/.test(q)) return w.player.hands[hand];
  const reach = reachableIds(w), held = new Set(heldIds(w));
  const pool = [...reach].map(i => w.entities[i]).filter(Boolean);
  const nameOf = e => e.name.toLowerCase().replace(/aluminium/g, "aluminum");
  const exact = pool.find(e => nameOf(e) === q) || pool.find(e => nameOf(e).includes(q)) || pool.find(e => e.tags?.includes(id));
  if (exact) return exact.id;
  const words = q.replace(/aluminium/g, "aluminum").split(" ").filter(x => x.length > 1 && !FILLER.has(x)).map(stem);
  if (!words.length) return id;
  const head = words[words.length - 1];
  let best = null, bestScore = 0;
  for (const e of pool) {
    const nw = nameOf(e).replace(/[^a-z0-9 ]/g, " ").split(/\s+/).map(stem);
    const extra = `${(e.materials || []).join(" ")} ${e.desc || ""}`.toLowerCase();
    let s = 0;
    for (const wd of words) { if (nw.includes(wd)) s += 2; else if (nw.some(n => n.startsWith(wd) || wd.startsWith(n) && n.length > 2)) s += 1.2; else if (extra.includes(wd)) s += 0.4; }
    if (nw.includes(head)) s += 1.5;
    if (s < 2) continue;
    s += held.has(e.id) ? 0.3 : 0; s -= distToPlayer(w, e) * 0.05;
    if (s > bestScore) { bestScore = s; best = e; }
  }
  return best ? best.id : id;
}
// Materials that are really the same stuff for making things ("nails" from rubble with "rust" in it, "logs" from a "wood" tree)
const MAT_GROUPS = [
  ["iron", "steel", "rust", "metal", "nail", "wire", "tin", "scrap"], ["wood", "timber", "bark", "branch", "twig", "log", "stick", "fibre", "fiber", "plank", "board"],
  ["stone", "rock", "granite", "brick", "gravel", "pebble", "flint", "boulder"], ["cotton", "cloth", "fabric", "denim", "canvas", "thread", "textile"],
  ["plant", "leaf", "leaves", "fibre", "fiber", "cactus", "pulp", "resin", "sap"], ["ash", "charcoal", "coal", "soot", "ember", "carbon"],
  ["aluminum", "aluminium", "metal"], ["plastic", "polyester", "nylon", "polymer"], ["water", "rainwater", "freshwater", "liquid"],
  ["sand", "grit", "dirt", "soil", "dust", "clay"], ["oil", "crude oil", "tar", "bitumen", "asphalt", "petroleum"], ["quartz", "silver", "gold", "ore", "mineral", "hematite"],
];
function materialOK(allowed, m, extraText) {
  const syn = new Set([m, ...MAT_GROUPS.filter(g => g.some(x => m.includes(x) || x.includes(m))).flat()]);
  return allowed.some(a => [...syn].some(s => a.includes(s) || s.includes(a))) || [...syn].some(s => s.length > 2 && extraText.includes(s));
}
// Body parts are not items: "left leg", "my teeth" etc. mean the player's own body.
function bodyPartOf(id) {
  const q = String(id || "").toLowerCase().replace(/^(my|the|your)[_ ]/, "").replace(/[_ ]+/g, "_").replace(/s$/, "");
  const alias = { leg: "left_leg", arm: "left_arm", hand: "left_hand", foot: "feet", feet: "feet", tooth: "teeth", teeth: "teeth", eye: "eyes", finger: "left_hand", toe: "feet" };
  if (BODY_PARTS.includes(q) || BODY_PARTS.includes(q + "s")) return BODY_PARTS.includes(q) ? q : q + "s";
  const m = q.match(/(?:^|_)(left|right)_(leg|arm|hand|finger)/); if (m) return `${m[1]}_${m[2] === "finger" ? "hand" : m[2]}`;
  return alias[q] || null;
}
function resolveProposal(w, p) {
  const r = id => resolveId(w, id);
  for (const x of [...(p.move || []), ...(p.create || [])]) {
    if (x.to === "ground") x.to = "boat"; // desert word for the same place
    if (x.container && !["left_hand", "right_hand", "worn"].includes(x.to)) { x.to = "inside"; x.container = resolveId(w, x.container); }
    if (x.to === "inside" && !x.container) x.to = "boat";
  }
  // References to something this same proposal creates ("move the severed leg to the floor") are not existing items
  const newNames = (p.create || []).map(c => String(c.name || "").toLowerCase());
  const isNew = id => !w.entities[id] && newNames.some(n => n && (n === String(id).toLowerCase().replace(/_/g, " ") || n.includes(String(id).toLowerCase().replace(/_/g, " "))));
  p.consume = (p.consume || []).filter(id => !isNew(id)); p.move = (p.move || []).filter(m => !isNew(m.id)); p.modify = (p.modify || []).filter(m => !isNew(m.id));
  const isPart = id => !w.entities[id] && id !== "player_body" && bodyPartOf(id) && !resolveIdHit(w, id);
  // A body part the model treated as an item: material comes from player_body; consuming/moving it means wrecking it
  const hurt = new Set((p.body || []).map(b => b.part));
  const wreck = id => { const part = bodyPartOf(id); if (!hurt.has(part)) { (p.body ||= []).push({ part, damage: 100, note: "severed" }); hurt.add(part); } };
  p.consume = (p.consume || []).filter(id => isPart(id) ? (wreck(id), false) : true).map(r);
  p.move = (p.move || []).filter(m => isPart(m.id) ? (wreck(m.id), false) : true);
  p.modify = (p.modify || []).filter(m => !isPart(m.id));
  for (const c of p.create || []) c.from = [...new Set((c.from || []).map(id => isPart(id) ? "player_body" : r(id)))];
  for (const m of p.modify || []) m.id = r(m.id);
  for (const m of p.move || []) m.id = r(m.id);
  for (const i of p.ingest || []) i.id = SEA_IDS.test(String(i.id)) && !DESERT(w) ? "ocean" : r(i.id);
  for (const f of p.fill || []) { f.id = r(f.id); f.from = SEA_IDS.test(String(f.from || "ocean")) && !DESERT(w) ? "ocean" : r(f.from); }
}
// "ocean", "sea", "seawater", "the water": the sea around the boat is always within reach
const SEA_IDS = /^(the[_ ])?(ocean|sea|seawater|sea[_ ]water|water|ocean[_ ]water|salt[_ ]water)$/i;
// How much a container holds: "330 ml" in its name/desc, else a guess from what it is
export function capacityMl(e) {
  const m = `${e.name} ${e.desc || ""}`.match(/(\d+(?:\.\d+)?)\s*(ml|l|litre|liter|oz)\b/i);
  if (m) return Math.round(Number(m[1]) * ({ ml: 1, l: 1000, litre: 1000, liter: 1000, oz: 29.6 }[m[2].toLowerCase()]));
  return /bottle/i.test(e.name) ? 500 : /\bcan\b/i.test(e.name) ? 330 : /cup|mug|glass/i.test(e.name) ? 250 : /bucket/i.test(e.name) ? 10000 : /bag/i.test(e.name) ? 1000 : 300;
}
export function canHoldLiquid(e) {
  return !!e && (e.tags?.includes("container") || !!e.contents || /\b(can|bottle|cup|mug|glass|jar|bucket|bowl|bag|jug|flask|canteen|tin|hat|shoe|sneaker|boot|bailer)s?\b/i.test(e.name));
}
function resolveIdHit(w, id) { return !!w.entities[resolveId(w, id)]; }

// ---------------------------------------------------------------------------
// Validate + apply an AI proposal. All-or-nothing: if any hard rule fails, nothing changes.
// opts.cheat (dev console): skip every realism check and allow things from nothing.
export function applyProposal(w, p, playerText, opts = {}) {
  const cheat = !!opts.cheat;
  const out = { ok: false, lines: [], changes: [], flagged: null };
  const where = e => whereText(w, e);
  const verdict = String(p.verdict || "impossible");
  const reason = String(p.reason || "").slice(0, 240);
  let minutes = cheat ? 0 : clamp(Math.round(Number(p.minutes) || 1), 1, 240);

  if (!cheat && (verdict === "impossible" || verdict === "need_more")) {
    out.lines.push(reason || "That isn't possible here.");
    advanceTime(w, 1, out);
    return out;
  }
  resolveProposal(w, p);

  const reach = reachableIds(w);
  const problems = [];
  const exists = id => id === "player_body" || !!w.entities[id];
  const usable = id => id === "player_body" || reach.has(id);

  const ingests = (p.ingest || []).slice(0, 3);
  const fills = (p.fill || []).filter(f => f && f.id).slice(0, 3);
  // Drinking from a can must not destroy the can (small models often list it in consume too)
  // Fixed parts of the boat are never deleted (you can cut a board off the bench, not make the bench vanish)
  // In the desert a whole tree / bush / cactus CAN go: chopped down, burnt, smashed apart (it leaves what the AI creates from it)
  const consume = (p.consume || []).filter(id => id && !ingests.some(i => i.id === id && w.entities[id]?.contents?.length) && (cheat || !w.entities[id]?.fixed || id === "bilge_water" || (DESERT(w) && w.entities[id]?.feature)));
  if (!cheat) noDuplicates(w, p, consume);
  if (!cheat && DESERT(w)) { lightFeatureInstead(w, p, consume); featureRename(w, p); minutes = fellingRules(w, p, consume, minutes, out, String(playerText || "")); takeIntoHands(w, p, String(playerText || "")); }
  // "count" lets the AI make several identical things at once (two laces from two shoes)
  const creates = (p.create || []).flatMap(c => Array(Math.max(1, Math.min(10, Math.round(Number(c?.count) || 1)))).fill(c)).filter(Boolean).slice(0, cheat ? 10 : 6);
  const modifies = (p.modify || []).slice(0, 6);
  const activity = String(p.activity || "none");
  // "move" is the new field; older proposals used modify[].put. Casting a line never throws the gear away.
  const gearIds = new Set([fishingGear(w)?.hook?.id, fishingGear(w)?.line?.id].filter(Boolean));
  const moves = [...(p.move || []), ...modifies.filter(m => m.put).map(m => ({ id: m.id, to: m.put, worn_slot: m.worn_slot }))]
    .filter(m => m && m.id && m.to && !((activity === "fishing" || activity === "reel_in") && gearIds.has(m.id)))
    // shuffling an item between hands just before it is used up / turned into something only clutters the log
    .filter(m => !consume.includes(m.id) && !(/hand/.test(m.to) && creates.some(c => (c.from || []).includes(m.id)))).slice(0, 6);
  // Small models sometimes name things that don't exist ("energy", "the yucca's flames") in places where it doesn't matter:
  // drop those references instead of refusing the whole action. A thing made only from nothing, or drinking / filling from
  // nothing, is still refused below.
  if (!cheat) {
    const ghost = id => id && !exists(id);
    for (let i = consume.length - 1; i >= 0; i--) if (ghost(consume[i])) consume.splice(i, 1);
    for (let i = modifies.length - 1; i >= 0; i--) if (ghost(modifies[i].id)) modifies.splice(i, 1);
    for (let i = moves.length - 1; i >= 0; i--) if (ghost(moves[i].id)) moves.splice(i, 1);
    for (const c of p.create || []) if ((c.from || []).some(exists)) c.from = c.from.filter(exists);
  }
  const refs = new Set([...consume, ...creates.flatMap(c => c.from || []), ...modifies.map(m => m.id), ...ingests.map(i => i.id).filter(id => id !== "ocean"), ...moves.map(m => m.id),
    ...fills.map(f => f.id), ...fills.map(f => f.from).filter(id => id && id !== "ocean")]);

  if (!cheat) {
    for (const id of refs) {
      if (!exists(id)) problems.push(`There is no "${String(id).replace(/_/g, " ")}" here.`);
      else if (!usable(id)) problems.push(`You can't reach the ${w.entities[id].name}.`);
      // (fixed parts of the boat can have material taken off them, but are never deleted - see below)
    }
    for (const m of moves) if (w.entities[m.id]?.fixed) problems.push(`The ${w.entities[m.id].name} can't be moved.`);
    for (const f of fills) {
      const e = w.entities[f.id];
      if (!e) continue; // reported above
      if (!canHoldLiquid(e)) problems.push(`The ${e.name} can't hold water.`);
      if (f.from !== "ocean" && !(w.entities[f.from]?.contents?.length)) problems.push(`There's nothing to pour from the ${w.entities[f.from]?.name || f.from}.`);
    }
    for (const i of ingests) {
      if (i.id === "ocean") continue;
      const e = w.entities[i.id]; if (!e) continue;
      const filledNow = fills.some(f => f.id === i.id);
      const hurts = (p.body || []).some(b => Number(b.damage) > 0) || e.tags.some(t => t === "burning" || t === "embers" || t === "hot");
      if (!filledNow && !e.contents?.length && !e.tags.includes("food") && !e.materials.includes("flesh") && !hurts) problems.push(`The ${e.name.replace(/^empty /i, "")} is empty - there's nothing in it to drink or eat.`);
    }

    // Conservation of matter: every new thing comes out of something that exists.
    const massBudget = {};
    for (const id of refs) if (w.entities[id]) massBudget[id] = w.entities[id].mass_g;
    // Body material: a few grams normally; a whole part if this same action wrecks it (e.g. amputation)
    massBudget.player_body = 5 + (p.body || []).filter(b => Number(b.damage) >= 60).reduce((s, b) => s + (PART_MASS[b.part] || 100), 0);
    for (const c of creates) {
      const from = (c.from || []).filter(exists);
      if (!from.length) { problems.push(`The ${c.name || "item"} can't come from nothing.`); continue; }
      const allowed = from.flatMap(id => id === "player_body" ? BODY_MATERIALS :
        [...w.entities[id].materials, ...(w.entities[id].contents || []).map(x => x.substance)]).map(norm);
      const mats = (c.materials || []).map(norm).filter(Boolean);
      const extraText = from.map(id => id === "player_body" ? "" : `${w.entities[id].name} ${w.entities[id].desc || ""}`).join(" ").toLowerCase();
      // burning things leave ash and charcoal; anything burnt can be smoke/soot
      const burnt = from.some(id => w.entities[id]?.tags?.some(t => t === "burning" || t === "embers"));
      for (const m of mats) {
        if (!materialOK(allowed, m, extraText) && !(burnt && /ash|charcoal|soot|ember|coal|smoke/.test(m))) problems.push(`There's no ${m} to make the ${c.name} from.`);
      }
      let need = Math.max(0.1, Number(c.mass_g) || 1);
      for (const id of from) {
        const take = Math.min(need, massBudget[id] ?? 0);
        massBudget[id] = (massBudget[id] ?? 0) - take; need -= take;
      }
      if (need > 0.5) problems.push(`There isn't enough material to make the ${c.name}.`);
    }
    // the model often says "hands" / "fingers" / "arm": map to real parts instead of refusing the whole action
    const PART_ALIAS = { hands: ["left_hand", "right_hand"], hand: ["right_hand"], fingers: ["right_hand"], finger: ["right_hand"], palms: ["left_hand", "right_hand"], palm: ["right_hand"], knuckles: ["right_hand"], arms: ["left_arm", "right_arm"], arm: ["right_arm"], legs: ["left_leg", "right_leg"], leg: ["right_leg"], foot: ["feet"], toes: ["feet"], face: ["head"], nose: ["head"], lips: ["mouth"], tongue: ["mouth"], chest: ["torso"], stomach: ["torso"], belly: ["torso"], shoulders: ["back"], neck: ["throat"], knee: ["right_leg"], knees: ["left_leg", "right_leg"], eye: ["eyes"] };
    if (p.body?.length) p.body = p.body.flatMap(b => { const k = norm(b.part).replace(/^(left|right) (hand|arm|leg)$/, "$1_$2").replace(/ /g, "_"); return BODY_PARTS.includes(k) ? [{ ...b, part: k }] : (PART_ALIAS[k] || PART_ALIAS[k.replace(/^(left|right)_/, "")])?.map(part => ({ ...b, part })) || [b]; });
    for (const b of (p.body || [])) if (!BODY_PARTS.includes(b.part)) problems.push(`Unknown body part "${b.part}".`);
  }

  if (problems.length) {
    out.lines.push(problems[0]);
    advanceTime(w, 1, out);
    return out;
  }

  // ---- apply ---------------------------------------------------------------
  out.ok = true;
  const narr = cheat ? { text: String(p.narration || reason) } : sanitizeNarration(w, String(p.narration || reason).slice(0, 500), reason);
  out.flagged = narr.flagged;
  if (narr.text) out.lines.push(narr.text);

  // Moves first, so "drop the can and pick up the lace" frees the hand before it's needed
  for (const m of moves) {
    const e = w.entities[m.id]; if (!e || (e.fixed && !cheat)) continue;
    placeEntity(w, e, m.to, m.worn_slot, out.lines, m.container);
    out.changes.push(`${e.emoji} ${e.name} → ${where(e)}`);
    discover(w, e, "handled");
  }
  // Mass leaves the sources. Taking material out of something damages it and is written into its description.
  const startMass = {};
  for (const c of creates) for (const id of c.from || []) if (w.entities[id] && startMass[id] == null) startMass[id] = w.entities[id].mass_g;
  const takenFrom = {};
  if (cheat) creates.forEach(c => { c.from = []; }); // dev spawns come from nothing; never eat existing items
  for (const c of creates) {
    let need = Math.max(0.1, Number(c.mass_g) || 1);
    for (const id of c.from || []) {
      const e = w.entities[id]; if (!e) continue;
      const take = Math.min(need, e.mass_g); e.mass_g = +(e.mass_g - take).toFixed(2); need -= take;
      if (take > 0) (takenFrom[id] ||= new Set()).add(c.name);
    }
  }
  const modifiedIds = new Set(modifies.map(m => m.id));
  for (const [id, names] of Object.entries(takenFrom)) {
    const e = w.entities[id]; if (!e) continue;
    if (id === "ground_sand") { e.mass_g = startMass[id]; continue; } // the desert floor never runs out
    const frac = 1 - e.mass_g / startMass[id];
    if (!e.fixed && (frac >= 0.9 || e.mass_g <= 0.05)) { if (!consume.includes(id)) consume.push(id); continue; } // nothing useful left
    // Big chunks taken: the item is visibly changed - "tattered t-shirt", "remains of the bench"
    if (!modifies.some(m => m.id === id && m.name) && frac >= 0.25) {
      const base = e.name.replace(/^(tattered|remains of( the)?|torn)\s+/i, "");
      e.name = (frac >= 0.55 ? `remains of the ${base}` : `tattered ${base}`).slice(0, 50);
    }
    // Small models copy "consume" from examples: a shoe that only gave up a lace is NOT destroyed
    // (a desert tree / bush the player destroys outright is the exception: felled = gone, the logs are what is left)
    if (frac < 0.5 && consume.includes(id) && !cheat && !(DESERT(w) && e.feature)) consume.splice(consume.indexOf(id), 1);
    e.condition = clamp(Math.round(e.condition - frac * 100), 1, 100);
    const list = [...names].join(", ");
    if (e.parts) e.parts = e.parts.filter(pt => ![...names].some(n => n.toLowerCase().split(" ").some(wd => wd.length > 2 && pt.toLowerCase().includes(wd))));
    if (!modifiedIds.has(id)) {
      e.desc = `${e.desc || ""} Removed from it: ${list}.`.trim().slice(-DESC_MAX);
      if (/pull tab/.test(list.toLowerCase())) e.desc = e.desc.replace(/ with a pull tab/, " (pull tab removed)");
    }
    out.changes.push(`${e.emoji} ${e.name}: ${Math.round(frac * 100)}% of it used, condition ${e.condition}%`);
  }
  // Feeding a fire: whatever burnable thing is used up alongside a fire in this action becomes its fuel
  const fires = [...refs].map(id => w.entities[id]).filter(e => e && (e.tags.includes("burning") || e.tags.includes("embers")));
  if (fires.length && !cheat) for (const id of consume) { const f = w.entities[id]; if (f && !fires.includes(f) && flammability(f) > 0.05) { feedFire(w, fires[0], f); out.changes.push(`🔥 ${fires[0].name}: +${Math.round(burnMinutes(f))} min of fuel`); } }
  const gone = {}; // consumed things, remembered for where their leftovers land
  for (const id of consume) {
    if (w.entities[id]) gone[id] = structuredClone(w.entities[id]);
    const e = w.entities[id]; if (!e) continue;
    out.changes.push(`${e.emoji} ${e.name} → used up`);
    removeEntity(w, id);
  }
  for (const m of modifies) {
    const e = w.entities[m.id]; if (!e) continue;
    if (m.name && (m.name === m.id || /^[a-z]+(_[a-z0-9]+)*_\d+$/.test(m.name))) m.name = ""; // model wrote an id as a name
    if (m.name && m.name !== e.name) { e.name = String(m.name).slice(0, 50); out.changes.push(`${e.emoji} now: ${e.name}`); }
    if (m.desc) e.desc = String(m.desc).slice(0, DESC_MAX);
    if (Number.isFinite(m.condition) && m.condition >= 0) e.condition = clamp(Math.round(m.condition), 0, 100);
    for (const t of (m.add_tags || [])) if (ALLOWED_TAGS.has(t) && !e.tags.includes(t)) { if (t === "burning") ignite(w, e, out); else e.tags.push(t); }
    if (/\b(extinguish|put out|smother|douse|stamp out)/i.test(playerText) && (e.tags.includes("burning") || e.tags.includes("embers"))) extinguish(w, e);
    if (m.emoji && EMOJI_RE.test(m.emoji)) e.emoji = m.emoji.match(EMOJI_RE)[0];
    // (renaming keeps the emoji: "sneakers (no laces)" should stay 👟, not turn into a lace)
    if (e.mass_g <= 0.05) removeEntity(w, e.id);
    else discover(w, e, `changed: ${playerText}`);
  }
  // Injured hands make worse things
  const dex = abilities(w).dexterity;
  for (const c of creates) {
    const id = `item_${w.next_id++}`;
    const tags = (c.tags || []).filter(t => ALLOWED_TAGS.has(t));
    // Fishing tags imply each other's basics: a line is cordage
    if (tags.includes("fishing_line") && !tags.includes("cordage")) tags.push("cordage");
    const mats = (c.materials || []).map(norm).filter(Boolean);
    const e = {
      id, name: String(c.name || "thing").replace(/_/g, " ").replace(/^dig hole$/i, "hole").slice(0, 50),
      emoji: EMOJI_RE.test(c.emoji || "") ? c.emoji.match(EMOJI_RE)[0] : emojiFor([c.name, ...(c.emoji_keywords || [])], "📦"),
      fixed: false, materials: mats.length ? mats : ["mixed"], mass_g: Math.max(0.1, Number(c.mass_g) || 1),
      condition: clamp(Math.round(Number(c.condition) || 100), 1, 100),
      quality: +clamp((Number(c.quality) || 0.3) * (cheat ? 1 : 0.5 + 0.5 * dex), 0, 1).toFixed(2),
      desc: String(c.desc || "").slice(0, DESC_MAX), tags, made_from: (c.from || []).map(f => w.entities[f]?.name || f), place: { kind: "boat" },
    };
    if (cheat && c.fill_substance && Number(c.fill_ml) > 0) { e.contents = [{ substance: String(c.fill_substance).toLowerCase().replace(/\s+/g, "_"), amount: Number(c.fill_ml), unit: "ml" }]; if (!e.tags.includes("container")) e.tags.push("container"); }
    const burningNow = e.tags.includes("burning"); e.tags = e.tags.filter(t => t !== "burning");
    if (Number(c.timer_min) > 0 && !burningNow) e.timer = { left: clamp(Math.round(Number(c.timer_min)), 1, 60 * 24 * 400), then: String(c.after_timer || "").slice(0, 50) };
    // holes, pits, a fire ring dug into the ground, a shelter: they stay where they are made and can't be picked up
    if (!cheat && (c.can_pick_up === false || /\b(hole|pit|trench|ditch|burrow|crater|furrow|foxhole|shelter|lean-to|windbreak|cairn|campsite)s?\b/i.test(e.name))) { e.fixed = true; e.immovable = true; if (c.to !== "boat") c.to = "boat"; }
    w.entities[id] = e;
    placeEntity(w, e, c.to || c.put || "right_hand", c.worn_slot, out.lines, c.container);
    if (e.place.kind === "worn" && c.worn_slot) e.worn_slot = String(c.worn_slot).replace(/_/g, " ").slice(0, 40); // made to be worn: it can be put back on later
    // Made on the ground from something on the ground (logs from a felled tree, a fire on the sand): it's there, not at your feet
    const src = (c.from || []).map(f => w.entities[f] || gone[f]).find(s => s?.place?.kind === "boat" && s.place.pos);
    if (e.place.kind === "boat" && src) e.place.pos = [src.place.pos[0] + (rand(w) - 0.5) * 0.8, src.place.pos[1], src.place.pos[2] + (rand(w) - 0.5) * 0.8];
    if (e.place.kind === "boat" && src && DESERT(w)) { // ...but never out of your reach: it falls on your side of the thing
      const [px, , pz] = w.player.pos, dx = e.place.pos[0] - px, dz = e.place.pos[2] - pz, d = Math.hypot(dx, dz), max = 2.2;
      if (d > max) { e.place.pos[0] = px + dx / d * max; e.place.pos[2] = pz + dz / d * max; }
    }
    if (burningNow) ignite(w, e, out);
    out.changes.push(`${e.emoji} new: ${e.name} → ${where(e)}`);
    discover(w, e, `${cheat ? "spawned (dev)" : "made"}: ${playerText}`);
  }
  for (const f of fills) {
    const e = w.entities[f.id]; if (!e) continue;
    const room = capacityMl(e) - (e.contents || []).reduce((n, c) => n + (c.unit === "ml" ? c.amount : 0), 0);
    let sub = "seawater", amt = clamp(Number(f.ml) || room, 0, room);
    if (f.from !== "ocean") {
      const se = w.entities[f.from], src = se.contents[0];
      sub = src.substance; amt = Math.min(amt, src.amount); src.amount -= amt;
      if (src.amount <= 0.5) { se.contents = se.contents.slice(1); if (!se.contents.length) markEmpty(se, sub, out); }
    }
    if (amt <= 0) { out.lines.push(`The ${e.name} is already full.`); continue; }
    const have = (e.contents ||= []).find(c => c.substance === sub);
    if (have) have.amount += amt; else e.contents.push({ substance: sub, amount: Math.round(amt), unit: "ml" });
    if (!e.tags.includes("container")) e.tags.push("container");
    markFilled(e);
    out.changes.push(`${e.emoji} ${e.name}: filled with ${Math.round(amt)} ml of ${sub.replace(/_/g, " ")}`);
  }
  for (const ing of ingests) {
    if (ing.id === "ocean") { // cupped hands over the side
      const amt = clamp(Number(ing.amount) || 100, 0, 400), s = SUBSTANCES.seawater, v = w.player.vitals;
      v.hydration = clamp(v.hydration + s.hyd * amt, 0, 100); v.nausea = clamp(v.nausea + s.nau * amt, 0, 100);
      out.changes.push(`🌊 drank ${Math.round(amt)} ml of seawater`);
      if (amt > 50) out.lines.push("The salt water burns your throat. You feel thirstier.");
      continue;
    }
    const e = w.entities[ing.id], before = e?.contents?.[0];
    const amt0 = before?.amount ?? e?.mass_g ?? 0, sub = before?.substance || "food";
    ingest(w, ing, out);
    const amt1 = w.entities[ing.id]?.contents?.find(c => c.substance === sub)?.amount ?? (before ? 0 : w.entities[ing.id]?.mass_g ?? 0);
    if (e && amt0 - amt1 > 0) out.changes.push(`${e.emoji} consumed ${Math.round(amt0 - amt1)} ${before?.unit || "g"} of ${sub.replace("_", " ")}`);
  }
  for (const b of (p.body || [])) {
    if (!BODY_PARTS.includes(b.part)) continue;
    // Up to 100: deliberate or catastrophic injuries (a saw through a leg) can destroy a part outright
    const dmg = clamp(Math.round(Number(b.damage) || 0), cheat ? -100 : 0, 100);
    if (!dmg) continue;
    const was = w.player.body[b.part]; w.player.body[b.part] = clamp(was - dmg, 0, 100);
    if (dmg > 0) w.player.injuries.push({ part: b.part, note: String(b.note || "").slice(0, 120), time_min: w.time_min });
    if (dmg > 0 && was > 0 && w.player.body[b.part] === 0) (out.events ||= []).push(`Your ${b.part.replace("_", " ")} is gone or useless now. This is permanent.`);
    if (dmg >= 50) { w.player.vitals.energy = clamp(w.player.vitals.energy - dmg / 4, 0, 100); w.player.vitals.hydration = clamp(w.player.vitals.hydration - dmg / 5, 0, 100); } // shock and blood loss
  }
  if (cheat && p.vitals) for (const [k, v] of Object.entries(p.vitals)) if (k in w.player.vitals && Number.isFinite(v)) w.player.vitals[k] = v;

  if (activity === "fishing") startFishing(w, out);
  if (activity === "reel_in") reelIn(w, out);
  if (activity === "roll_die" || activity === "flip_coin") rollRandom(w, out, activity);
  let mins = minutes;
  if (activity === "urinate") {
    // a bladder empties in under a minute; nobody keeps going for an hour, and not again right away
    const v = w.player.vitals, since = Math.round(w.time_min - (w.player.last_pee ?? -999));
    if (since < 45) { out.lines.length = 0; out.lines.push(`You try, but only a few drops come - you went ${since} minutes ago.`); }
    else { v.hydration = clamp(v.hydration - (v.hydration < 30 ? 1 : 3), 0, 100); w.player.last_pee = w.time_min; }
    if (minutes > 3 && since >= 45) { out.lines.length = 0; out.lines.push("You pee over the side. It's over in under a minute - nobody can keep going for that long."); }
    mins = Math.min(minutes, 2);
  }
  advanceTime(w, mins, out, activity);
  w.version++;
  return out;
}

function ingest(w, ing, out) {
  const e = w.entities[ing.id]; if (!e) return;
  const v = w.player.vitals;
  let src = (e.contents || [])[0];
  if (!src && (e.tags.includes("food") || e.materials.includes("flesh"))) src = { substance: e.materials.includes("blood") ? "blood" : "raw_fish", amount: e.mass_g, unit: "g", whole: true };
  if (e.tags.some(t => t === "burning" || t === "embers" || t === "hot")) { // you CAN try it. It goes badly.
    for (const [part, d] of [["mouth", 30], ["throat", 18], ["teeth", 5]]) { w.player.body[part] = clamp(w.player.body[part] - d, 0, 100); w.player.injuries.push({ part, note: `burnt trying to swallow from the ${e.name}`, time_min: w.time_min }); }
    out.lines.push("Searing heat fills your mouth. You spit and gag - your lips, tongue and throat are badly burnt."); return;
  }
  if (!src) return;
  const amt = clamp(Number(ing.amount) || src.amount, 0, src.amount);
  const s = SUBSTANCES[src.substance] || { hyd: 0, en: 0, nau: 0.02, intox: 0 };
  v.hydration = clamp(v.hydration + s.hyd * amt, 0, 100);
  v.energy = clamp(v.energy + s.en * amt, 0, 100);
  v.nausea = clamp(v.nausea + s.nau * amt, 0, 100);
  v.intoxication = clamp(v.intoxication + s.intox * amt, 0, 100);
  if (src.whole) { e.mass_g -= amt; if (e.mass_g <= 1) { detach(w, e); delete w.entities[e.id]; } }
  else { src.amount -= amt; if (src.amount <= 0.5) { e.contents = e.contents.slice(1); if (!e.contents.length) markEmpty(e, src.substance, out); } }
  if (src.substance === "seawater" && amt > 50) out.lines.push("The salt water burns your throat. You feel thirstier.");
}

// ---------------------------------------------------------------------------
// No duplication: "feed the fire" must not leave the old fire AND a new one. A created thing that is really
// one of its sources in a new state (same words, source not used up) becomes a change to that source.
const EMOJI_RE = /\p{Extended_Pictographic}(\uFE0F|\u200D\p{Extended_Pictographic})*/u;
const sig = n => new Set(String(n || "").toLowerCase().replace(/aluminium/g, "aluminum").replace(/[^a-z ]/g, " ").split(/\s+/).filter(x => x.length > 2 && !FILLER.has(x) && !/^(into|inside|made|makeshift|crude)$/.test(x)).map(stem));
const FIRE_WORDS = /\b(fire|flames?|blaze|campfire|bonfire|embers?|burning|smoldering|smouldering)\b/i;
// "cut a limb off the Joshua tree": small models rename the tree itself to "Joshua tree limb". A tree stays a tree;
// the renamed thing is really a piece taken from it.
function featureRename(w, p) {
  for (const m of p.modify || []) {
    const e = w.entities[m.id]; if (!e?.feature || !e.fixed || !m.name || norm(m.name) === norm(e.name)) continue;
    if (/\b(burnt|burned|charred|scorched|stump|ash|smoldering|smouldering|burning|stripped|damaged|hacked|cut)\b/i.test(m.name) && norm(m.name).includes(norm(e.name).split(" ").pop())) continue;
    (p.create ||= []).push({ name: m.name, emoji: m.emoji || "", emoji_keywords: [], from: [e.id], materials: e.materials, mass_g: 1500, tags: [], quality: 0.5, count: 1, to: "ground",
      worn_slot: "", container: "", desc: `A piece taken from the ${e.name}.`, timer_min: 0, after_timer: "" });
    delete m.name; delete m.desc; delete m.emoji;
  }
}
// "burn the yucca": small models create a new "burning yucca" next to the old one. Light the real plant instead
// (the fire rules then burn it down to embers and ash).
function lightFeatureInstead(w, p, consume) {
  p.create = (p.create || []).filter(c => {
    if (!(c.tags || []).includes("burning")) return true;
    const src = (c.from || []).map(id => w.entities[id]).find(e => e?.feature && e.fixed);
    if (!src || !norm(c.name).includes(norm(src.name).split(" ").pop())) return true;
    (p.modify ||= []).push({ id: src.id, name: "", desc: "", condition: -1, add_tags: ["burning"] });
    if (consume.includes(src.id)) consume.splice(consume.indexOf(src.id), 1);
    return false;
  });
}
// "grab bricks from the pile": what you take from something goes into your hands, not back onto the ground
const TAKE_WORDS = /\b(pick up|pick|grab|take|get|collect|gather|pull|break off|snap off|cut off|hold)\b/i;
function takeIntoHands(w, p, text) {
  if (!TAKE_WORDS.test(text) || /\b(drop|leave|put (it |them )?down|on the ground|pile (it|them) up)\b/i.test(text)) return;
  const free = ["right", "left"].filter(h => !w.player.hands[h]);
  for (const c of p.create || []) {
    if (!free.length) break;
    if (!["ground", "boat", ""].includes(String(c.to || ""))) continue;
    if ((Number(c.mass_g) || 0) > 25000 || /\b(fire|ash|embers|stump|trunk|hole|pit)\b/i.test(c.name || "")) continue;
    c.to = `${free.shift()}_hand`;
  }
}
// A whole tree comes down only with a real tool (or fire), it takes real time, and the wood doesn't vanish.
const FELLING_TOOL = /\b(axe|hatchet|saw|chainsaw|machete|pickaxe|mattock|shovel|spade|crowbar|sledge ?hammer)\b/i;
function fellingRules(w, p, consume, minutes, out, text = "") {
  for (const id of [...consume]) {
    const e = w.entities[id]; if (!e?.feature || e.tags?.includes("burning") || e.tags?.includes("embers")) continue;
    const kg = e.mass_g / 1000;
    if (kg < 30) continue; // a bush or small cactus can be ripped out or smashed with a rock
    const tools = ["left", "right"].map(h => w.entities[w.player.hands[h]]).filter(Boolean);
    if (!tools.some(t => FELLING_TOOL.test(t.name))) {
      consume.splice(consume.indexOf(id), 1);
      if (/\b(fell|chop (it )?down|cut (it )?down|bring (it )?down|whole|entire|all of)\b/i.test(text)) out.lines.push(`(With ${tools.length ? `only the ${tools.map(t => t.name).join(" and the ")}` : "your bare hands"} you can't bring down the whole ${e.name} - that takes an axe or a saw, or fire. You can still cut or break small pieces off it.)`);
      for (const c of p.create || []) if ((c.from || []).includes(id)) c.mass_g = Math.min(Number(c.mass_g) || 0, 1500);
      continue;
    }
    minutes = Math.max(minutes, Math.min(240, Math.round(20 + kg / 8))); // a 600 kg Joshua tree: ~1.5 hours of chopping
    const made = (p.create || []).filter(c => (c.from || []).includes(id)).reduce((s, c) => s + (Number(c.mass_g) || 0) * Math.max(1, Math.round(Number(c.count) || 1)), 0);
    const rest = e.mass_g * 0.85 - made;
    if (rest > e.mass_g * 0.2) (p.create ||= []).push({ name: `felled ${e.name} trunk`.slice(0, 50), emoji: "🪵", emoji_keywords: [], from: [id], materials: e.materials, mass_g: Math.round(rest),
      tags: [], quality: 0.5, count: 1, to: "ground", worn_slot: "", container: "", desc: `The bulk of the cut-down ${e.name}: the heavy trunk with limbs still attached. Far too heavy to carry whole - cut or break pieces off it.`, timer_min: 0, after_timer: "" });
  }
  return minutes;
}
function noDuplicates(w, p, consume) {
  const keep = [];
  for (const c of p.create || []) {
    const srcId = (Number(c?.count) || 1) > 1 ? null : (c?.from || []).find(id => {
      const s = w.entities[id]; if (!s || consume.includes(id)) return false;
      const a = sig(c.name), b = sig(s.name); if (!a.size || !b.size) return false;
      let both = 0; for (const x of a) if (b.has(x)) both++;
      const lit = s.tags.includes("burning") || s.tags.includes("embers");
      return both / (a.size + b.size - both) >= 0.5 || (lit && FIRE_WORDS.test(c.name));
    });
    if (!srcId) { keep.push(c); continue; }
    const src = w.entities[srcId], lit = src.tags.includes("burning") || src.tags.includes("embers");
    (p.modify ||= []).push({ id: srcId, name: c.name, desc: c.desc || "", condition: -1, add_tags: (c.tags || []).filter(t => t !== "burning" || !lit), emoji: c.emoji });
    // the other things went INTO it (fuel on a fire); tools used on it are not used up
    if (lit) for (const id of c.from) if (id !== srcId && w.entities[id] && !consume.includes(id) && !w.entities[id].fixed && flammability(w.entities[id]) > 0.05) consume.push(id);
  }
  p.create = keep;
}

// ---------------------------------------------------------------------------
// FIRE. The AI only says something is set alight (tag "burning"). How long it burns, what catches,
// what explodes and what is left is decided here, from what the things are made of.
const FLAM = [[/gasoline|petrol|kerosene|lighter fluid|alcohol|ethanol|lamp oil|diesel/, 1], [/paper|cardboard|tinder|dry grass|grass|straw|leaves|leaf|resin|creosote|pitch|wax/, 0.9],
  [/crude oil|\boil\b|tar|bitumen|fat|grease/, 0.7], [/hair|fur|feather|cotton|cloth|fabric|denim|canvas|rag|thread|fibre|fiber|rope|twig|bark/, 0.7],
  [/wood|branch|stick|log|timber|plank|charcoal|deadwood/, 0.55], [/foam|polyester|nylon/, 0.5], [/plastic|rubber/, 0.35], [/spines/, 0.3], [/\bcoal\b/, 0.2], [/cactus|pulp|flesh|bone|meat|skin/, 0.06]];
const EXPLOSIVE = /gunpowder|black powder|propane|butane|aerosol|explosive|dynamite|ammunition|\bammo\b|bullet|cartridge|firework|gas canister|fuel can|gas can/;
const flamOf = m => (FLAM.find(([re]) => re.test(m)) || [0, 0])[1];
export function flammability(e) {
  if (!e) return 0;
  const mats = [...(e.materials || []), ...(e.contents || []).map(c => String(c.substance).replace(/_/g, " "))].map(norm);
  if (!mats.length) return 0;
  const hits = mats.map(flamOf), max = Math.max(...hits), avg = hits.reduce((a, b) => a + b, 0) / hits.length;
  return +(max * 0.6 + avg * 0.4).toFixed(2);
}
const isExplosive = e => e.tags?.includes("explosive") || EXPLOSIVE.test(`${e.name} ${(e.materials || []).join(" ")} ${(e.contents || []).map(c => c.substance).join(" ")}`.toLowerCase());
function fuelGrams(e) {
  const mats = (e.materials || []).map(norm), burn = mats.filter(m => flamOf(m) > 0.1).length;
  const liquid = (e.contents || []).filter(c => flamOf(norm(String(c.substance).replace(/_/g, " "))) > 0.1).reduce((s, c) => s + c.amount, 0);
  return (mats.length ? e.mass_g * burn / mats.length : 0) + liquid;
}
// Real burn times: a handful of twigs flares out in a couple of minutes, a 1 kg armful of branches ~30 min,
// a creosote bush flashes up in ~20 min, a Joshua tree smoulders for hours, a coal seam or a tar pit far longer.
export function burnMinutes(e) {
  const kg = fuelGrams(e) / 1000, mats = (e.materials || []).map(norm).join(" ") + " " + (e.contents || []).map(c => c.substance).join(" ");
  const kind = /\bcoal\b/.test(mats) ? 3 : /crude oil|tar|bitumen/.test(mats) ? 2 : /rubber|plastic/.test(mats) ? 1.2 : /charcoal/.test(mats) ? 1.5
    : /resin|creosote|leaves|leaf|grass|paper|tinder|twig|fibre|fiber|cotton|straw/.test(mats) && !/\b(wood|log|timber|branch)\b/.test(mats) ? 0.3 : /fibre|fiber|resin|leaves/.test(mats) ? 0.7 : 1;
  // a standing tree or bush doesn't burn through its whole mass: the dead leaves and branches flare, the trunk chars
  const eff = e.fixed && kg > 20 ? 20 + (kg - 20) * 0.08 : kg;
  return clamp(40 * Math.pow(Math.max(0.005, eff), 0.7) * kind, 1, e.fixed ? 150 : 900);
}
const near = (w, e) => distToPlayer(w, e) < 45;
export function ignite(w, e, out) {
  if (!e || e.tags.includes("burning") || e.id === "ground_sand") return;
  if (isExplosive(e)) return explode(w, e, out);
  if (flammability(e) < 0.05) { if (near(w, e)) (out.events ||= []).push(`The ${e.name} chars and blackens but won't burn.`); return; }
  e.tags = e.tags.filter(t => t !== "embers"); e.tags.push("burning"); delete e.spent;
  const m = Math.round(burnMinutes(e)); e.burn = { left: m, total: m };
}
export function feedFire(w, fire, fuel) {
  const add = burnMinutes(fuel);
  fire.burn ||= { left: 0, total: 0 };
  fire.burn.left += add; fire.burn.total += add; fire.mass_g = +(fire.mass_g + fuelGrams(fuel)).toFixed(1);
  fire.materials = [...new Set([...(fire.materials || []), ...(fuel.materials || []).slice(0, 3)])].slice(0, 8);
  if (fire.tags.includes("embers")) { fire.tags = fire.tags.filter(t => t !== "embers"); fire.tags.push("burning"); fire.name = fire.name.replace(/\b(glowing )?embers\b/i, "fire"); }
}
export function extinguish(w, e) { e.tags = e.tags.filter(t => t !== "burning" && t !== "embers"); delete e.burn; }
function explode(w, e, out) {
  const root = outermost(w, e), pos = root.place.pos || [...w.player.pos], d = root.place.pos ? distToPlayer(w, root) : 0;
  (out.events ||= []).push(`💥 The ${e.name} explodes!`);
  const dmg = d < 1 ? 45 : d < 3 ? 18 : d < 6 ? 5 : 0;
  if (dmg) for (const [part, k] of [["skin", 1], ["torso", 0.6], ["eyes", 0.5], [root.place.kind === "hand" ? `${root.place.hand}_hand` : "head", 0.8]]) {
    w.player.body[part] = clamp(w.player.body[part] - dmg * k, 0, 100); w.player.injuries.push({ part, note: `blast and burns from the exploding ${e.name}`, time_min: w.time_min });
  }
  removeEntity(w, e.id);
  for (const o of Object.values(w.entities)) { const r = outermost(w, o); if (r?.place.pos && Math.hypot(r.place.pos[0] - pos[0], r.place.pos[2] - pos[2]) < 3 && rand(w) < flammability(o)) ignite(w, o, out); }
}
// What is left once the flames are out: hot embers first, then cold ash. A burnt tree or bush is gone, leaving its remains.
function flamesOut(w, e, out) {
  const fuel = fuelGrams(e), solid = Math.max(0, e.mass_g - fuel);
  if (e.feature && e.fixed) { // a desert plant burnt to the ground
    const p = e.place.pos, big = e.mass_g > 100000;
    removeEntity(w, e.id);
    const id = `item_${w.next_id++}`;
    w.entities[id] = { id, name: big ? `charred stump of the ${e.name}` : `smoldering ash where the ${e.name} was`, emoji: big ? "🪵" : "🔥", fixed: big, materials: ["ash", "charcoal", ...(big ? ["wood"] : [])],
      mass_g: Math.round(e.mass_g * (big ? 0.12 : 0.03)), condition: 30, quality: 0.5, tags: ["embers", "fire_tool"], desc: big ? `The blackened trunk of the ${e.name}, still smouldering. Chunks of charcoal break off it.` : "A ring of grey ash and glowing twig ends on the scorched sand.",
      place: { kind: "boat", pos: [...p] }, burn: { left: Math.round(burnMinutes(e) * 0.4), total: Math.round(burnMinutes(e) * 0.4) } };
    if (near(w, e)) (out.events ||= []).push(`The ${e.name} has burnt down.`);
    return;
  }
  e.tags = e.tags.filter(t => t !== "burning"); e.tags.push("embers");
  e.burn = { left: Math.max(3, Math.round(e.burn.total * 0.3)), total: Math.max(3, Math.round(e.burn.total * 0.3)) };
  e.mass_g = +(solid + fuel * 0.12).toFixed(1);
  const inPart = (e.name.match(/\b(?:in|inside) (?:the |a |an )?([a-z' -]+)$/i) || [])[1];
  e.name = FIRE_WORDS.test(e.name) ? `glowing embers${inPart ? ` in the ${inPart}` : ""}` : `smoldering ${e.name.replace(/^(burning|smoldering|smouldering)\s+/i, "")}`;
  e.name = e.name.slice(0, 50);
  if (near(w, e)) (out.events ||= []).push(`🔥 The flames die down. ${e.name[0].toUpperCase() + e.name.slice(1)} remain.`.replace(/remain\.$/, /s$|embers/.test(e.name) ? "remain." : "remains."));
}
function embersOut(w, e, out) {
  e.tags = e.tags.filter(t => t !== "embers"); delete e.burn;
  const solidMats = (e.materials || []).filter(m => flamOf(norm(m)) <= 0.1 && !/ash|charcoal/.test(m));
  const container = e.place.kind === "in" ? null : (e.name.match(/\b(pot|pan|can|tin|bottle|bucket|bowl|cup|jar|kettle)\b/i) || [])[1];
  e.materials = [...new Set([...solidMats, "ash", "charcoal"])];
  e.mass_g = +Math.max(1, e.mass_g * 0.7).toFixed(1);
  const wasFire = /embers/i.test(e.name), base = e.name.replace(/^(smoldering|smouldering|glowing|burning)\s+/i, "");
  e.name = (container ? `${container} full of cold ash` : wasFire || /ash|charcoal/i.test(base) ? "cold ash and charcoal" : `burnt remains of the ${base}`).slice(0, 50);
  e.spent = true; // burnt out: it won't catch again by itself (lighting charcoal on purpose still works)
  e.emoji = container ? e.emoji : "⚫";
  if (!e.tags.includes("fire_tool")) e.tags.push("fire_tool");
  e.desc = `${container ? `A fire-blackened ${container} holding` : "A heap of"} grey ash and black lumps of charcoal, cold now. The charcoal would light again easily.`;
  if (near(w, e)) (out.events ||= []).push(`The embers have gone cold: ${e.name}.`);
}
const TORCHY = /torch|stick|branch|twig|candle|match|lighter|lantern|lamp|brand|log/i;
const CONTAINERY = /\b(pot|pan|can|tin|bottle|bucket|bowl|cup|jar|kettle)\b/i;
// Every game minute: fires burn down, spread to what is close and flammable, hurt you if you hold or wear them
function fireTick(w, out) {
  const lit = Object.values(w.entities).filter(e => e.burn && (e.tags.includes("burning") || e.tags.includes("embers")));
  if (!lit.length) return;
  const wet = w.env.weather === "storm" ? 6 : w.env.weather === "rain" ? 3 : 1;
  for (const e of lit) {
    if (!w.entities[e.id]) continue;
    const flames = e.tags.includes("burning");
    e.burn.left -= wet;
    if (e.burn.left <= 0) { flames ? flamesOut(w, e, out) : embersOut(w, e, out); continue; }
    const root = outermost(w, e), kg = fuelGrams(e) / 1000, heat = flames ? 1 : 0.25;
    // what it is touching: things inside it, the thing it is inside
    for (const c of childrenOf(w, e.id)) if (!c.burn && !c.spent && rand(w) < flammability(c) * 0.3 * heat) { ignite(w, c, out); if (near(w, c)) (out.events ||= []).push(`🔥 The ${c.name} catches fire.`); }
    if (e.place.kind === "in") { const par = w.entities[e.place.parent]; if (par && !par.burn && !CONTAINERY.test(par.name) && rand(w) < flammability(par) * 0.2 * heat) { ignite(w, par, out); (out.events ||= []).push(`🔥 The ${par.name} catches fire!`); } }
    if (root.place.kind === "boat" && root.place.pos) {
      const [x, , z] = root.place.pos, r = 0.7 + Math.min(2.5, Math.cbrt(kg) * 0.9);
      if (DESERT(w)) materializeAt(w, x, z, r + 2.5);
      for (const o of Object.values(w.entities)) {
        if (o === e || o.burn || o.spent || o.place.kind !== "boat" || !o.place.pos) continue;
        const big = o.fixed && o.mass_g > 20000, d = Math.hypot(o.place.pos[0] - x, o.place.pos[2] - z) - (big ? 1.2 : 0);
        if (d > r) continue;
        if (rand(w) < flammability(o) * 0.12 * heat * (d < 0.5 ? 2 : 1) / wet) { if (near(w, o) && !isExplosive(o)) (out.events ||= []).push(`🔥 The fire spreads to the ${o.name}!`); ignite(w, o, out); }
      }
      const dp = Math.hypot(w.player.pos[0] - x, w.player.pos[2] - z);
      if (flames && kg > 1.5 && dp < 0.4 + r * 0.45) { hurt(w, "skin", 0.6); warnOnce(w, out, "heat_" + e.id, `The heat from the ${e.name} scorches your skin - step back.`); }
    } else if (root.place.kind === "hand" || root.place.kind === "worn") {
      if (e.place.kind === "hand" && flames && !TORCHY.test(e.name) && !CONTAINERY.test(e.name)) {
        const hand = e.place.hand; hurt(w, `${hand}_hand`, 6); w.player.injuries.push({ part: `${hand}_hand`, note: `burnt holding the ${e.name}`, time_min: w.time_min });
        e.place = boatSpot(w); w.player.hands[hand] = null;
        (out.events ||= []).push(`🔥 The ${e.name} burns your ${hand} hand - you drop it.`);
      } else if (e.place.kind === "hand" && flames && CONTAINERY.test(e.name)) { hurt(w, `${e.place.hand}_hand`, 0.4); warnOnce(w, out, "hotpot_" + e.id, `The ${e.name} is getting too hot to hold.`); }
      else if (e.place.kind === "worn" || (e.place.kind === "in" && root.place.kind === "worn")) {
        hurt(w, "skin", flames ? 3 : 1); hurt(w, "torso", flames ? 1 : 0.3);
        warnOnce(w, out, "onfire_" + e.id, `🔥 Your ${e.name} is on fire! It's burning you!`);
      }
    }
  }
}
// Things with a clock the AI gave them (ice melting, meat spoiling, glue setting): when it runs out they change or go
// ---------------------------------------------------------------------------
// Growing: a planted thing goes through real stages on its own (the AI only sets the first one when you plant it).
// Days per stage for the plant named, then a generic plant: sprouted/rooted -> young plant -> grown -> (crop) ripe.
const DAY = 1440;
const GROWTH = [
  [/wheat|barley|oat|rye|grass|grain/, { young: 21, grown: 60, ripe: 40, crop: "ripe wheat ready to harvest" }],
  [/corn|maize/, { young: 14, grown: 50, ripe: 30, crop: "ripe corn ready to harvest" }],
  [/bean|pea/, { young: 10, grown: 30, ripe: 20, crop: "bean plant with ripe pods" }],
  [/tomato|pepper|squash|melon/, { young: 14, grown: 45, ripe: 25, crop: "plant with ripe fruit" }],
  [/cactus|cholla|prickly|succulent|agave|yucca/, { young: 90, grown: 365, ripe: 0 }],
  [/joshua|creosote|mesquite|tree|bush|shrub|sapling/, { young: 120, grown: 400, ripe: 0 }],
];
const STAGE = [
  [/\b(seedling|sprout(ed|ing)?|rooted)\b/, "young"],
  [/\byoung\b/, "grown"],
  [/\b(grown|mature)\b/, "ripe"],
];
function growOn(e) {
  const n = e.name.toLowerCase(); if (/\b(dead|dried|withered|ripe|harvest)/.test(n)) return;
  const st = STAGE.find(([re]) => re.test(n)); if (!st) return;
  const [, g] = GROWTH.find(([re]) => re.test(n)) || [null, { young: 30, grown: 120, ripe: 0 }];
  const kind = n.replace(/\b(planted|rooted|seedling|sprouted|sprouting|sprout|young|grown|mature|cutting|seed|starter|plant)\b/g, " ").replace(/\s+/g, " ").trim() || "plant";
  const next = st[1] === "young" ? `young ${kind} plant` : st[1] === "grown" ? `grown ${kind} plant` : g.ripe ? (g.crop || `ripe ${kind}`) : null;
  const days = st[1] === "ripe" ? g.ripe : g[st[1]];
  if (next && days) e.timer = { left: Math.round(days * DAY * (0.85 + Math.random() * 0.3)), then: next, grow: true };
}
function timerTick(w, out) {
  for (const e of Object.values(w.entities)) {
    if (!e.timer || --e.timer.left > 0) continue;
    const then = e.timer.then; delete e.timer;
    if (then) { const old = e.name; e.name = then; growOn(e); e.emoji = emojiFor([then], e.emoji); e.desc = `${e.desc || ""} (It used to be: ${old}.)`.slice(-DESC_MAX); if (near(w, e)) (out.events ||= []).push(`${e.emoji} The ${old} is now ${then}.`); }
    else { if (near(w, e)) (out.events ||= []).push(`The ${e.name} is gone.`); removeEntity(w, e.id); }
  }
}

// ---------------------------------------------------------------------------
// Weight. Light loads barely matter; past ~8 kg each extra kilo costs more (a power curve, not a straight line):
// 15 kg ≈ 95% speed, 20 kg ≈ 87%, 30 kg ≈ 66%, 40 kg ≈ 39%, 50 kg+ you can barely shuffle.
// Water, food and stamina drain faster the more you carry: ×1.25 at 10 kg, ×1.7 at 20 kg, ×3 at 40 kg.
export function loadInfo(w) {
  const kg = carriedMass(w) / 1000 / gearEffects(w).carry;
  const speed = kg <= 8 ? 1 : clamp(1 - 0.55 * Math.pow((kg - 8) / 30, 1.6), 0.08, 1);
  return { kg: +kg.toFixed(1), speed: +speed.toFixed(2), drain: +(1 + Math.pow(kg / 25, 1.5)).toFixed(2) };
}

// ---------------------------------------------------------------------------
// Passive damage: what neglect does to the body over time. One message per threshold.
function warnOnce(w, out, key, msg) {
  w.player.warned ||= {};
  if (w.player.warned[key]) return;
  w.player.warned[key] = true; (out.events ||= []).push(msg);
}
function hurt(w, part, amount) { w.player.body[part] = clamp(w.player.body[part] - amount, 0, 100); }

function passiveBody(w, out, ctx) {
  const v = w.player.vitals, warned = (w.player.warned ||= {});
  // Thirst
  if (v.hydration < 35) { hurt(w, "throat", 0.02); hurt(w, "mouth", 0.02); warnOnce(w, out, "thirst1", "Your lips are cracking and your mouth is sticky. You need water."); }
  if (v.hydration < 20) { hurt(w, "head", 0.03); hurt(w, "eyes", 0.01); warnOnce(w, out, "thirst2", "A pounding headache sets in. Your vision swims when you stand up."); }
  if (v.hydration < 10) { for (const p of ["torso", "throat", "head"]) hurt(w, p, 0.05); warnOnce(w, out, "thirst3", "You're severely dehydrated. Your heart is racing and you feel confused."); }
  // Hunger
  if (v.energy < 25) { hurt(w, "torso", 0.01); warnOnce(w, out, "hunger1", "Your stomach cramps with hunger. You feel weak."); }
  if (v.energy < 10) { for (const p of ["left_arm", "right_arm", "left_leg", "right_leg"]) hurt(w, p, 0.015); warnOnce(w, out, "hunger2", "Your muscles are wasting. Your arms and legs tremble when you use them."); }
  // Sun
  if (ctx.sunny && !ctx.shaded) {
    const exposed = !ctx.shirt;
    if (v.sunburn > 25) { hurt(w, "skin", exposed ? 0.05 : 0.015); if (exposed) hurt(w, "back", 0.03); warnOnce(w, out, "sun1", exposed ? "Your bare shoulders and back are burning red in the sun." : "Your face and arms are getting sunburnt."); }
    if (v.sunburn > 60) { hurt(w, "skin", 0.05); hurt(w, "eyes", 0.01); hurt(w, "head", 0.01); warnOnce(w, out, "sun2", "Your skin is blistering. Squinting into the glare makes your eyes ache."); }
  }
  // Exhaustion
  if (v.fatigue > 85) { hurt(w, "eyes", 0.01); hurt(w, "head", 0.01); warnOnce(w, out, "tired", "You can barely keep your eyes open."); }
  // Slow healing when looked after
  if (v.hydration > 55 && v.energy > 35 && ctx.resting) for (const p of BODY_PARTS) w.player.body[p] = clamp(w.player.body[p] + 0.01, 0, 100);
  // Reset warnings once the cause is gone, so they can fire again later
  if (v.hydration > 45) { delete warned.thirst1; delete warned.thirst2; delete warned.thirst3; }
  if (v.energy > 35) { delete warned.hunger1; delete warned.hunger2; }
  if (v.sunburn < 15) { delete warned.sun1; delete warned.sun2; }
  if (v.fatigue < 60) delete warned.tired;
  // Hands too hurt to hold things drop them
  for (const hand of ["left", "right"]) {
    const id = w.player.hands[hand];
    if (id && !canGrip(w, hand)) {
      const e = w.entities[id]; e.place = boatSpot(w); w.player.hands[hand] = null;
      const msg = `Your ${hand} hand can't grip any more. The ${e.name} slips from your fingers.`;
      (out.events ||= []).push(msg);
    }
  }
}

// ---------------------------------------------------------------------------
// Time, body, environment. Runs in 1-minute steps.
export function advanceTime(w, minutes, out = { lines: [] }, activity = "none") {
  for (let i = 0; i < minutes && w.player.alive && !w.player.rescued; i++) {
    w.time_min++;
    const v = w.player.vitals, day = isDaylight(w.time_min);
    const sunny = day && (w.env.weather === "clear" || w.env.weather === "cloudy" && rand(w) < 0.4);
    const shirt = wornIds(w).some(id => w.entities[id].tags.includes("clothing") && /torso|chest|body/.test(w.entities[id].place.slot || ""));
    const shaded = wornIds(w).some(id => w.entities[id].tags.includes("shade")) || (DESERT(w) && inShade(w));
    const resting = activity === "rest";

    const load = loadInfo(w), gx = gearEffects(w), h0 = v.hydration, f0 = v.fatigue, e0 = v.energy, s0 = v.sunburn;
    if (DESERT(w)) { // desert heat: ~6%/h in the sun (less in shade), more while walking; cold nights cost little water. Carrying more costs more.
      const walkedKm = (w.player.walk_m || 0) / 1000; w.player.walk_m = 0;
      v.hydration = clamp(v.hydration - (sunny ? (shaded ? 0.06 : 0.1) : day ? 0.06 : 0.025) * (resting ? 0.8 : 1) * (1 + (load.drain - 1) * 0.3) - walkedKm * (sunny ? 2.2 : 1.2) * load.drain, 0, 100);
      v.energy = clamp(v.energy - walkedKm * 1.5 * load.drain, 0, 100);
      v.fatigue = clamp(v.fatigue + walkedKm * 6 * load.drain, 0, 100);
    } else
    v.hydration = clamp(v.hydration - (sunny ? 0.065 : 0.035) * (resting ? 0.8 : 1), 0, 100);
    v.energy = clamp(v.energy - 0.025, 0, 100);
    v.fatigue = clamp(v.fatigue + (resting ? -0.15 : (day ? 0.02 : 0.04) * (1 + (load.drain - 1) * 0.5)), 0, 100);
    // gear: water = how fast you lose water, heat = how much of the sun's heat reaches you, stamina = how long you last
    if (v.hydration < h0) v.hydration = clamp(h0 - (h0 - v.hydration) * gx.water * (sunny ? gx.heat : 1), 0, 100);
    if (v.fatigue > f0) v.fatigue = clamp(f0 + (v.fatigue - f0) / gx.stamina, 0, 100);
    if (w.relaxed) { // relaxed survival (default): thirst, hunger, tiredness and sunburn build at half speed
      if (v.hydration < h0) v.hydration = h0 - (h0 - v.hydration) * 0.5; if (v.energy < e0) v.energy = e0 - (e0 - v.energy) * 0.5; if (v.fatigue > f0) v.fatigue = f0 + (v.fatigue - f0) * 0.5; }
    v.nausea = clamp(v.nausea - 0.03, 0, 100);
    v.intoxication = clamp(v.intoxication - 0.05, 0, 100);
    if (sunny && !shaded) v.sunburn = clamp(v.sunburn + (shirt ? 0.015 : 0.06), 0, 100);
    else if (!day) v.sunburn = clamp(v.sunburn - 0.01, 0, 100);
    if (w.relaxed && v.sunburn > s0) v.sunburn = s0 + (v.sunburn - s0) * 0.5;
    v.body_temp_c = DESERT(w) ? +(36.8 + (sunny && !shaded ? 0.9 * gx.heat : 0) - (!day ? 0.6 : 0) + (v.hydration < 25 ? 0.9 : 0)).toFixed(1) : +(36.8 + (sunny ? 0.6 : 0) - (w.env.weather === "storm" ? 0.8 : 0) + (v.hydration < 20 ? 0.7 : 0)).toFixed(1);
    passiveBody(w, out, { sunny, shirt, shaded, resting });
    if (v.hydration <= 0) { w.player.alive = false; out.lines.push("Your body gives out. You have died of dehydration."); }
    else if (overallHealth(w) <= 5) { w.player.alive = false; out.lines.push("Your body gives out. You have died."); }

    // Luck is dice, not the AI
    tickFishing(w, out);
    if (activity === "collect_rain" && (w.env.weather === "rain" || w.env.weather === "storm")) collectRain(w, out);
    if (activity === "signal" && i % 5 === 4) trySignal(w, out);

    fireTick(w, out); timerTick(w, out);
    worldTick(w, out);
  }
  if (activity === "collect_rain" && !(w.env.weather === "rain" || w.env.weather === "storm")) out.lines.push("It isn't raining.");
  if (activity === "signal" && !w.env.sightings.some(s => s.kind === "ship")) out.lines.push("There is no one to signal.");
  return out;
}

// ---------------------------------------------------------------------------
// Fishing: cast (line out) -> bites roll every 15 min, even while idle -> you have to reel in in time.
function hasTag(e, ...tags) { return e && tags.some(t => e.tags.includes(t)); }
export function fishingGear(w) {
  const held = heldIds(w).map(id => w.entities[id]).filter(Boolean);
  const both = held.find(e => hasTag(e, "fishing_hook") && hasTag(e, "fishing_line", "cordage"));
  const hook = both || held.find(e => hasTag(e, "fishing_hook"));
  const line = both || held.find(e => hasTag(e, "fishing_line", "cordage"));
  if (!hook || !line) return null;
  return { hook, line, bait: [...held, ...wornIds(w).map(i => w.entities[i])].find(e => hasTag(e, "bait")) || (hasTag(hook, "bait") ? hook : null) };
}
function startFishing(w, out) {
  const g = fishingGear(w);
  if (!g) { out.lines.push("You need a hook and a line in your hands to fish."); return; }
  w.player.fishing = { since: w.time_min, hooked_at: null };
  out.changes.push(`🎣 line is in the water (${g.hook === g.line ? g.hook.name : `${g.hook.name} on ${g.line.name}`}${g.bait ? ", baited" : ", no bait"})`);
}
function reelIn(w, out) {
  const f = w.player.fishing;
  if (!f) { out.lines.push("Your line isn't in the water."); return; }
  w.player.fishing = null;
  const g = fishingGear(w);
  if (!f.hooked_at || !g) { out.lines.push("You pull the line in. Nothing on it."); return; }
  if (rand(w) < 0.35 * (1 - (g.line.quality ?? 0.3))) {
    out.lines.push("You haul hard - the line snaps and the fish is gone.");
    g.line.condition = Math.max(0, g.line.condition - 60);
    return;
  }
  const e = spawnPrefab(w, "fish_small", { kind: "boat", pos: [w.player.pos[0], 0.15, w.player.pos[2] - 0.3] });
  out.lines.push(`🐟 You pull it in hand over hand: a ${e.name}, flapping on the floor of the boat!`);
  out.changes.push(`🐟 new: ${e.name} → in the boat`);
  discover(w, e, "caught");
  if (g.bait && g.bait.id !== g.hook.id) { g.bait.mass_g -= 2; if (g.bait.mass_g <= 0) { detach(w, g.bait); delete w.entities[g.bait.id]; } }
}
function tickFishing(w, out) {
  const f = w.player.fishing; if (!f) return;
  const g = fishingGear(w);
  if (!g) { w.player.fishing = null; out.lines.push("You're no longer holding the hook and line - the line is out of the water."); return; }
  if (f.hooked_at != null) {
    if (w.time_min - f.hooked_at > 6 && rand(w) < 0.25) {
      f.hooked_at = null; const msg = "The line goes slack. Whatever was on it got away.";
      (out.events ||= []).push(msg);
    }
    return;
  }
  if ((w.time_min - f.since) % 15 !== 14) return;
  const q = (g.hook.quality ?? 0.3) * (g.line.quality ?? 0.3) * (g.hook.condition / 100);
  const chance = 0.02 + 0.12 * q + (g.bait ? 0.06 : 0) + (isDaylight(w.time_min) ? 0.02 : 0);
  if (rand(w) < chance) {
    f.hooked_at = w.time_min;
    const msg = "🎣 The line jerks hard in your hand - something is on it! Reel it in!";
    (out.events ||= []).push(msg);
  }
}

function collectRain(w, out) {
  const c = heldIds(w).map(id => w.entities[id]).find(e => e.tags.includes("container") && e.condition > 30);
  const rate = w.env.weather === "storm" ? 6 : 2.5;
  if (!c) { w.player.vitals.hydration = clamp(w.player.vitals.hydration + 0.03, 0, 100); return; }
  c.contents = c.contents || [];
  const cap = c.capacity_ml || (c.name.includes("can") ? 330 : 500);
  const total = c.contents.reduce((s, x) => s + x.amount, 0);
  if (total >= cap) return;
  const fresh = c.contents.find(x => x.substance === "rainwater");
  const add = Math.min(rate, cap - total);
  if (fresh) fresh.amount += add; else c.contents.push({ substance: "rainwater", amount: add, unit: "ml" });
  if (c.empty_since != null) markFilled(c);
}

function trySignal(w, out) {
  const ship = w.env.sightings.find(s => s.kind === "ship");
  if (!ship) return;
  const mirror = [...heldIds(w), ...wornIds(w)].map(i => w.entities[i]).find(e => hasTag(e, "signal", "reflective"));
  const sun = isDaylight(w.time_min) && w.env.weather === "clear";
  let chance = 0.01;
  if (mirror && sun) chance = 0.04 + 0.12 * (mirror.quality ?? 0.3);
  else if (mirror) chance = 0.03;
  chance *= ship.dist_km < 4 ? 1.5 : 0.6;
  if (rand(w) < chance) {
    w.player.rescued = true;
    out.lines.push("🚢 The ship's horn sounds. It's turning toward you. You've been seen. You are rescued.");
  }
}

export function spawnPrefab(w, key, place) {
  const pf = PREFABS[key];
  const id = `${key}_${w.next_id++}`;
  const e = { id, fixed: false, condition: 100, quality: 0.5, tags: [], ...structuredClone(pf), place };
  w.entities[id] = e;
  return e;
}

export function spawnShip(w) {
  const t = w.time_min;
  const s = { kind: "ship", name: "cargo ship on the horizon", emoji: "🚢", dist_km: +(3 + rand(w) * 8).toFixed(1), bearing: rand(w) * 360, until: t + 40 + Math.floor(rand(w) * 80) };
  w.env.sightings.push(s);
  return s;
}
export function spawnDebris(w, key) {
  const keys = ["debris_bottle", "debris_float", "debris_net", "debris_plank"];
  const k = key || keys[Math.floor(rand(w) * keys.length)];
  const side = rand(w) < 0.5 ? -1 : 1;
  return spawnPrefab(w, k, { kind: "ocean", pos: [side * (0.9 + rand(w) * 3), 0, -30], drift: [0, 0.35] });
}

function worldTick(w, out) {
  if (DESERT(w)) return desertTick(w, out);
  const t = w.time_min;
  // Drift
  w.env.pos_km[0] += w.env.drift_kmh[0] / 60;
  w.env.pos_km[1] += w.env.drift_kmh[1] / 60;

  // Floating things drift past the boat, and eventually away
  for (const e of Object.values(w.entities)) {
    if (e.place.kind !== "ocean") continue;
    const d = e.place.drift || [0, 0.3];
    e.place.pos[0] += d[0]; e.place.pos[2] += d[1];
    if (Math.abs(e.place.pos[2]) > 40 || Math.abs(e.place.pos[0]) > 40) delete w.entities[e.id];
  }

  if (t % 60 === 0) {
    // Weather: simple Markov chain per hour
    const r = rand(w), cur = w.env.weather;
    const next = { clear: [["clear", .85], ["cloudy", .15]], cloudy: [["clear", .25], ["cloudy", .55], ["rain", .18], ["storm", .02]],
      rain: [["cloudy", .45], ["rain", .45], ["storm", .10]], storm: [["rain", .6], ["storm", .4]] }[cur];
    let acc = 0; for (const [k, p] of next) { acc += p; if (r < acc) { w.env.weather = k; break; } }
    if (w.env.weather !== cur) {
      const msg = { clear: "The clouds break up. The sun is out.", cloudy: "Clouds roll in.", rain: "🌧️ It starts to rain.", storm: "⛈️ The wind picks up and the sea gets rough." }[w.env.weather];
      (out.events ||= []).push(msg);
    }
    w.env.sea = w.env.weather === "storm" ? "rough" : w.env.weather === "rain" ? "choppy" : "calm";

    // Ship: open Pacific far from lanes - very rare (~1 sighting per 10 days)
    w.env.sightings = w.env.sightings.filter(s => s.until > t);
    if (!w.env.sightings.some(s => s.kind === "ship") && rand(w) < 0.004) {
      const s = spawnShip(w);
      const msg = `🚢 A ship appears on the horizon, roughly ${s.dist_km} km away.`;
      (out.events ||= []).push(msg);
    }
    // Floating debris drifts past (~1 every day or two)
    if (rand(w) < 0.03) {
      const e = spawnDebris(w);
      const msg = `Something is floating toward the boat: ${e.emoji} ${e.name}.`;
      (out.events ||= []).push(msg);
    }
  }
  // Land: hard-coded geography. Visible only when the drift actually brings you near it.
  const land = w.env.nearest_land;
  const dist = Math.hypot(land.pos_km[0] - w.env.pos_km[0], land.pos_km[1] - w.env.pos_km[1]);
  const seen = w.env.sightings.find(s => s.kind === "land");
  if (dist <= land.visible_km && !seen) {
    w.env.sightings.push({ kind: "land", name: land.name, emoji: "🏝️", dist_km: +dist.toFixed(1), bearing: 30, until: Infinity });
    const msg = `🏝️ A thin line of land is visible on the horizon.`;
    (out.events ||= []).push(msg);
  } else if (seen) seen.dist_km = +dist.toFixed(1);
}

// What the AI is allowed to know (compact, only what the player could perceive).
export function aiContext(w, lookingAt) {
  const ent = id => {
    const e = w.entities[id];
    const o = { id: e.id, name: e.name, materials: e.materials, mass_g: e.mass_g, condition: e.condition };
    if (e.desc) o.desc = e.desc;
    if (e.contents?.length) o.contents = e.contents.map(c => `${Math.round(c.amount)} ${c.unit} ${c.substance}`);
    else if (canHoldLiquid(e) && !e.fixed) o.contents = "EMPTY";
    if (e.parts?.length) o.parts = e.parts;
    if (e.tags?.length) o.tags = e.tags;
    if (e.quality != null) o.quality = e.quality;
    if (e.place.kind === "worn") o.worn_slot = e.place.slot;
    if (e.place.kind === "ocean") o.note = `floating in the water ${distToPlayer(w, e).toFixed(1)} m away`;
    if (e.place.kind === "boat" && DESERT(w)) o.distance_m = +distToPlayer(w, e).toFixed(1);
    if (e.burn) o.fire = e.tags.includes("embers") ? `glowing embers, about ${Math.round(e.burn.left)} min until cold` : `ON FIRE, about ${Math.round(e.burn.left)} min of fuel left`;
    if (e.timer) o.timer = `${e.timer.left >= 2880 ? Math.round(e.timer.left / 1440) + " days" : e.timer.left + " min"} until it ${e.timer.then ? "becomes " + e.timer.then : "is gone"}`;
    const kids = childrenOf(w, e.id), st = storageOf(e);
    if (st) o.can_hold = `${st.slots} ${st.label === "pocket" ? "pockets" : "spaces"} (${st.slots - kids.length} free), things up to ${st.item_g} g each`;
    if (kids.length) o.inside = kids.map(k => ent(k.id));
    return o;
  };
  const reach = reachableIds(w);
  const v = w.player.vitals, a = abilities(w);
  const limits = [];
  if (!a.left_grip) limits.push("left hand too injured to grip");
  if (!a.right_grip) limits.push("right hand too injured to grip");
  if (a.dexterity < 0.6) limits.push("clumsy fingers: fine work (knots, bending small metal) is hard and may fail");
  if (a.move_speed < 0.6) limits.push("legs/feet hurt: moving is slow and painful");
  if (a.sight < 0.6) limits.push("blurred vision");
  if (v.hydration < 20) limits.push("severely dehydrated: weak, dizzy");
  if (v.energy < 15) limits.push("starving: very weak");
  const f = w.player.fishing;
  // Order matters for speed: Ollama reuses the part of the prompt that is the same as last time, up to the first
  // difference. So the things that rarely change come first and the things that change every action (time, vitals,
  // what you look at, the recent log) come last - only that tail has to be read again.
  return {
    scenario: w.scenario || "sea",
    surroundings: DESERT(w) ? "High desert, about 1,100 m up: rolling sandy hills of coarse tan grit, Joshua trees, cholla and barrel cactus, creosote bushes, piles of huge granite boulders. No water anywhere except what is listed. Days are scorching (40 °C), nights cold. Nobody in sight. Things on the ground nearby are in within_reach; there is no sea and no \"ocean\"." : "Open Pacific Ocean. Water in every direction. Deep water, no bottom visible. The seawater is right over the side (id \"ocean\" - containers can be filled from it).",
    player: {
      worn_or_carried_on_body: wornIds(w).map(ent),
      physical_limits: limits,
      body_part_health: Object.fromEntries(Object.entries(w.player.body).map(([k, x]) => [k, Math.round(x)])),
      injuries: w.player.injuries.slice(-6).map(i => `${i.part}: ${i.note}`),
      posture: DESERT(w) ? (w.player.posture && w.player.posture !== "standing" ? "sitting on the ground" : "standing") : { sitting: "sitting on the bench", floor: "sitting on the floor of the boat" }[w.player.posture] || "standing",
      fishing: f ? (f.hooked_at != null ? "line in the water - SOMETHING IS ON THE LINE" : `line in the water for ${w.time_min - f.since} min`) : "not fishing",
      left_hand: w.player.hands.left ? ent(w.player.hands.left) : "empty",
      right_hand: w.player.hands.right ? ent(w.player.hands.right) : "empty",
      carrying_total_kg: loadInfo(w).kg,
    },
    within_reach: [...reach].filter(id => !heldIds(w).includes(id) && !wornIds(w).includes(id) && w.entities[id] && w.entities[id].place.kind !== "in").map(ent),
    ...(DESERT(w) ? { in_view: featuresNear(w.seed, w.player.pos[0], w.player.pos[2], 40).filter(f => !["creosote", "rock"].includes(f.kind)).slice(0, 12).map(f => `${featureName(f)}, ${Math.round(Math.hypot(f.x - w.player.pos[0], f.z - w.player.pos[2]) / 5) * 5} m away`), in_shade: inShade(w) } : {}),
    on_horizon: w.env.sightings.map(s => `${s.name}, ~${s.dist_km} km`),
    weather: w.env.weather, sea: w.env.sea,
    time: timeLabel(w.time_min), daylight: isDaylight(w.time_min),
    vitals: { hydration: Math.round(v.hydration), energy: Math.round(v.energy), fatigue: Math.round(v.fatigue), sunburn: Math.round(v.sunburn), nausea: Math.round(v.nausea), intoxication: Math.round(v.intoxication) },
    looking_at: lookingAt && w.entities[lookingAt] ? lookingAt : null,
    recent: w.log.slice(-8).map(l => `${l.who}: ${l.text}`),
  };
}

// Chance is the referee's job: the AI never picks a number.
function rollRandom(w, out, activity) {
  const pool = [...new Set([...heldIds(w), ...reachableIds(w)])].map(i => w.entities[i]).filter(Boolean);
  if (activity === "flip_coin") {
    const coin = pool.find(e => /coin/i.test(e.name));
    if (!coin) { out.lines.push("You don't have a coin."); return; }
    out.changes.push(`🪙 ${rand(w) < 0.5 ? "Heads" : "Tails"}`);
    return;
  }
  const dice = pool.filter(e => /\b(dice|die|d\d+)\b/i.test(e.name));
  if (!dice.length) { out.lines.push("You don't have any dice."); return; }
  const rolls = [];
  for (const d of dice) {
    const sides = Number((d.name.match(/d(\d+)/i) || [])[1]) || 6;
    const n = /\bdice\b|\bpair\b/i.test(d.name) && !/\bdie\b/i.test(d.name) ? 2 : 1;
    for (let i = 0; i < n; i++) rolls.push(1 + Math.floor(rand(w) * sides));
  }
  out.changes.push(`🎲 You rolled ${rolls.join(" + ")}${rolls.length > 1 ? ` = ${rolls.reduce((a, b) => a + b, 0)}` : ""}`);
}

// A container that runs dry looks and reads as empty; refilling it undoes that.
const DRINK_EMOJI = /[🍺🍻🥤🧃🍷🥛🍶🧋☕🍾🍹🍸🥂🫗]/u;
function markEmpty(e, substance, out) {
  if (/^empty\b/i.test(e.name)) return;
  e.empty_since = Date.now();
  e.full_emoji ||= e.emoji;
  e.name = `empty ${e.name}`.slice(0, 50);
  if (DRINK_EMOJI.test(e.emoji)) e.emoji = /can/i.test(e.name) ? "🥫" : /bottle/i.test(e.name) ? "🍾" : /cup|mug|glass/i.test(e.name) ? "🥛" : "🫙";
  // drop what described the old contents ("about half full of warm beer"), keep the rest
  const kept = String(e.desc || "").split(/(?<=\.)\s+/)
    .map(sn => sn.replace(/,?\s*(about|nearly|almost)?\s*(half|a quarter|three.quarters)?\s*full of [^,.]*/i, ""))
    .filter(sn => sn.replace(/[\s.,]/g, "") && !/\b(contains?|sloshes|sloshing|left in it)\b/i.test(sn)).join(" ");
  e.desc = `${kept} It is empty - only a smell of ${String(substance).replace(/_/g, " ")} left.`.trim().slice(0, 500);
  out?.changes?.push(`${e.emoji} ${e.name}`);
}
function markFilled(e) {
  e.name = e.name.replace(/^empty\s+/i, ""); if (e.full_emoji) e.emoji = e.full_emoji;
  e.desc = String(e.desc || "").replace(/\s*It is empty - only a smell of [^.]*\.?$/, "");
  delete e.empty_since;
}
// Fix up saves from older versions (e.g. a can drunk dry before containers were renamed when empty)
export function migrateWorld(w) {
  for (const e of Object.values(w.entities || {})) if (Array.isArray(e.contents) && !e.contents.length && DRINK_EMOJI.test(e.emoji || "")) markEmpty(e, (e.name.match(/beer|water|juice|soda|milk|wine/i) || ["drink"])[0].toLowerCase());
  // a crafted bag / purse / sling / hat that the model marked "can't pick up": it can be carried
  for (const e of Object.values(w.entities || {})) if (e.fixed && !e.feature && e.made_from && /\b(purse|bag|sling|pouch|satchel|belt|hat|basket|quiver|holster|pack|wallet|strap|cloak|poncho|sandal|shoe|glove)s?\b/i.test(e.name) && !/\b(planted|hole|pit)\b/i.test(e.name)) { e.fixed = false; delete e.immovable; }
  return w;
}

// ---------------------------------------------------------------------------
// Quick actions (left mouse button): fixed, instant actions an item supports - no AI needed.
// An item can list its own in e.actions ([{ label, kind: "drink"|"eat"|"fill", amount }]); otherwise
// they follow from what it is: liquid inside -> sip, food -> bite, empty container -> scoop seawater.
export function quickAction(w, e) {
  if (!e) return null;
  const listed = (e.actions || [])[0];
  const liquid = e.contents?.find(c => c.unit === "ml");
  const kind = listed?.kind || (liquid && !/oil|fuel|petrol|gasoline/i.test(liquid.substance) ? "drink" : (e.tags?.includes("food") || e.materials?.includes("flesh")) && !e.fixed ? "eat" : canHoldLiquid(e) && !e.fixed && !e.contents?.length && !DESERT(w) ? "fill" : null);
  if (!kind) return null;
  const what = (liquid?.substance || "").replace(/_/g, " ");
  if (kind === "drink" && liquid) {
    const amt = Math.min(listed?.amount || 30, liquid.amount);
    return { kind, label: listed?.label || `sip the ${what}`, proposal: { verdict: "success", reason: "", move: [], create: [], consume: [], modify: [], fill: [], body: [], activity: "none", minutes: 1,
      ingest: [{ id: e.id, amount: amt }], narration: `You take a sip of ${what} from the ${e.name}.` } };
  }
  if (kind === "eat") {
    const amt = Math.min(listed?.amount || 30, e.mass_g);
    return { kind, label: listed?.label || `take a bite of the ${e.name}`, proposal: { verdict: "success", reason: "", move: [], create: [], consume: [], modify: [], fill: [], body: [], activity: "none", minutes: 1,
      ingest: [{ id: e.id, amount: amt }], narration: `You bite off a mouthful of the ${e.name} and chew.` } };
  }
  if (kind === "fill") {
    return { kind, label: listed?.label || `fill the ${e.name} with seawater`, proposal: { verdict: "success", reason: "", move: [], create: [], consume: [], modify: [], ingest: [], body: [], activity: "none", minutes: 1,
      fill: [{ id: e.id, from: "ocean", ml: listed?.amount || 0 }], narration: `You lean over the side and dip the ${e.name} into the sea.` } };
  }
  return null;
}
