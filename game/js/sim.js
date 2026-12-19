// The referee. Takes the AI's *proposal* and decides what actually happens.
// Rules here are deterministic (seeded RNG); the AI can only suggest.

import {
  BODY_PARTS, PREFABS, heldIds, wornIds, reachableIds, discover, addLog, rand, isDaylight, timeLabel, distToPlayer,
} from "./world.js";
import { emojiFor } from "./emoji.js";
import { desertTick, inShade, featuresNear, featureName } from "./desert.js";
// Scenario words: in the desert, the "boat" place is simply the ground around you and there is no sea
const DESERT = w => w.scenario === "desert";
const DOWN = w => DESERT(w) ? "on the ground" : "in the boat";

const BODY_MATERIALS = ["hair", "blood", "saliva", "skin", "nail", "sweat", "urine", "flesh", "bone", "tooth"];
// Rough masses (g), used when a body part is badly damaged and comes off as an item (amputation, a pulled tooth)
const PART_MASS = { teeth: 30, left_hand: 450, right_hand: 450, left_arm: 3500, right_arm: 3500, left_leg: 11000, right_leg: 11000, feet: 1000, eyes: 15, mouth: 50, skin: 500, head: 5000 };
const ALLOWED_TAGS = new Set([
  "fishing_hook", "fishing_line", "bait", "container", "cutting_tool", "cordage", "shade", "signal",
  "water_source", "food", "bandage", "lever", "fire_tool", "weapon", "float", "clothing", "surface", "reflective",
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
export function abilities(w) {
  const b = w.player.body;
  const legs = Math.min((b.left_leg + b.right_leg) / 2, b.feet + 20);
  return {
    left_grip: b.left_hand >= 25 && b.left_arm >= 20,
    right_grip: b.right_hand >= 25 && b.right_arm >= 20,
    dexterity: clamp(((b.left_hand + b.right_hand) / 2) / 100, 0.15, 1),  // fine work: knots, bending, hooks
    move_speed: clamp(legs / 100, 0.2, 1),
    sight: clamp(b.eyes / 100, 0.2, 1),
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

function freeHand(w, prefer) {
  const ok = h => !w.player.hands[h] && canGrip(w, h);
  if (prefer && ok(prefer)) return prefer;
  return ok("right") ? "right" : ok("left") ? "left" : null;
}

function detach(w, e) {
  if (e.place.kind === "hand") w.player.hands[e.place.hand] = null;
}

function boatSpot(w) {
  const [px, , pz] = w.player.pos;
  if (DESERT(w)) return { kind: "boat", pos: [px + (rand(w) - 0.5) * 0.6, 0, pz - 0.5] };
  return { kind: "boat", pos: [clamp(px + (rand(w) - 0.5) * 0.4, -0.6, 0.6), 0.15, clamp(pz - 0.3, -1.9, 1.9)] };
}

function placeEntity(w, e, put, slot, problems) {
  detach(w, e);
  const [px, , pz] = w.player.pos;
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
    const wornMass = wornIds(w).filter(i => i !== e.id).reduce((s, i) => s + w.entities[i].mass_g, 0);
    if (e.mass_g > 12000) { problems.push(`The ${e.name} (${(e.mass_g / 1000).toFixed(1)} kg) is far too heavy to carry on your body.`); put = "boat"; }
    else if (wornMass + e.mass_g > 20000) { problems.push(`You can't carry any more on your body.`); put = "boat"; }
    else { e.place = { kind: "worn", slot: String(slot || "carried on body").slice(0, 60) }; return; }
  }
  if (put === "ocean") { e.place = { kind: "ocean", pos: [px + 1.2, 0, pz], drift: [0.05, 0.25] }; return; }
  e.place = boatSpot(w);
}

// The model often names things instead of using the exact id ("blood", "fishing_line", "the hook").
// Map such names to a real reachable entity; anything that can't be matched stays and gets rejected.
function resolveId(w, id) {
  if (!id || id === "player_body" || w.entities[id]) return id;
  const q = String(id).toLowerCase().replace(/^the[_ ]/, "").replace(/_/g, " ").trim();
  const pool = [...heldIds(w), ...wornIds(w), ...reachableIds(w)].map(i => w.entities[i]).filter(Boolean);
  const words = q.split(/\s+/).filter(x => x.length > 2);
  return (
    pool.find(e => e.name.toLowerCase() === q) ||
    pool.find(e => e.name.toLowerCase().replace(/_/g, " ").includes(q)) ||
    pool.find(e => e.tags?.includes(id)) ||
    pool.find(e => words.length && words.every(wd => e.name.toLowerCase().includes(wd.replace(/s$/, "")))) ||
    { id }
  ).id;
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
  for (const x of [...(p.move || []), ...(p.create || [])]) if (x.to === "ground") x.to = "boat"; // desert word for the same place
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
  const where = e => e.place.kind === "hand" ? `in your ${e.place.hand} hand` : e.place.kind === "worn" ? `on you (${e.place.slot})` : e.place.kind === "ocean" ? "in the water" : "in the boat";
  const verdict = String(p.verdict || "impossible");
  const reason = String(p.reason || "").slice(0, 240);
  const minutes = cheat ? 0 : clamp(Math.round(Number(p.minutes) || 1), 1, 240);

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
  const consume = (p.consume || []).filter(id => id && !ingests.some(i => i.id === id && w.entities[id]?.contents?.length) && (cheat || !w.entities[id]?.fixed || id === "bilge_water"));
  // "count" lets the AI make several identical things at once (two laces from two shoes)
  const creates = (p.create || []).flatMap(c => Array(Math.max(1, Math.min(10, Math.round(Number(c?.count) || 1)))).fill(c)).filter(Boolean).slice(0, cheat ? 10 : 6);
  const modifies = (p.modify || []).slice(0, 6);
  const activity = String(p.activity || "none");
  // "move" is the new field; older proposals used modify[].put. Casting a line never throws the gear away.
  const gearIds = new Set([fishingGear(w)?.hook?.id, fishingGear(w)?.line?.id].filter(Boolean));
  const moves = [...(p.move || []), ...modifies.filter(m => m.put).map(m => ({ id: m.id, to: m.put, worn_slot: m.worn_slot }))]
    .filter(m => m && m.id && m.to && !((activity === "fishing" || activity === "reel_in") && gearIds.has(m.id))).slice(0, 6);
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
      if (!filledNow && !e.contents?.length && !e.tags.includes("food") && !e.materials.includes("flesh")) problems.push(`The ${e.name.replace(/^empty /i, "")} is empty - there's nothing in it to drink or eat.`);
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
      for (const m of mats) {
        if (!allowed.some(a => a.includes(m) || m.includes(a))) problems.push(`There's no ${m} to make the ${c.name} from.`);
      }
      let need = Math.max(0.1, Number(c.mass_g) || 1);
      for (const id of from) {
        const take = Math.min(need, massBudget[id] ?? 0);
        massBudget[id] = (massBudget[id] ?? 0) - take; need -= take;
      }
      if (need > 0.5) problems.push(`There isn't enough material to make the ${c.name}.`);
    }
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
    placeEntity(w, e, m.to, m.worn_slot, out.lines);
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
    const frac = 1 - e.mass_g / startMass[id];
    if (!e.fixed && (frac >= 0.9 || e.mass_g <= 0.05)) { if (!consume.includes(id)) consume.push(id); continue; } // nothing useful left
    // Big chunks taken: the item is visibly changed - "tattered t-shirt", "remains of the bench"
    if (!modifies.some(m => m.id === id && m.name) && frac >= 0.25) {
      const base = e.name.replace(/^(tattered|remains of( the)?|torn)\s+/i, "");
      e.name = (frac >= 0.55 ? `remains of the ${base}` : `tattered ${base}`).slice(0, 50);
    }
    // Small models copy "consume" from examples: a shoe that only gave up a lace is NOT destroyed
    if (frac < 0.5 && consume.includes(id) && !cheat) consume.splice(consume.indexOf(id), 1);
    e.condition = clamp(Math.round(e.condition - frac * 100), 1, 100);
    const list = [...names].join(", ");
    if (e.parts) e.parts = e.parts.filter(pt => ![...names].some(n => n.toLowerCase().split(" ").some(wd => wd.length > 2 && pt.toLowerCase().includes(wd))));
    if (!modifiedIds.has(id)) {
      e.desc = `${e.desc || ""} Removed from it: ${list}.`.trim().slice(-DESC_MAX);
      if (/pull tab/.test(list.toLowerCase())) e.desc = e.desc.replace(/ with a pull tab/, " (pull tab removed)");
    }
    out.changes.push(`${e.emoji} ${e.name}: ${Math.round(frac * 100)}% of it used, condition ${e.condition}%`);
  }
  for (const id of consume) {
    const e = w.entities[id]; if (!e) continue;
    out.changes.push(`${e.emoji} ${e.name} → used up`);
    detach(w, e); delete w.entities[id];
  }
  for (const m of modifies) {
    const e = w.entities[m.id]; if (!e) continue;
    if (m.name && (m.name === m.id || /^[a-z]+(_[a-z0-9]+)*_\d+$/.test(m.name))) m.name = ""; // model wrote an id as a name
    if (m.name && m.name !== e.name) { e.name = String(m.name).slice(0, 50); out.changes.push(`${e.emoji} now: ${e.name}`); }
    if (m.desc) e.desc = String(m.desc).slice(0, DESC_MAX);
    if (Number.isFinite(m.condition) && m.condition >= 0) e.condition = clamp(Math.round(m.condition), 0, 100);
    for (const t of (m.add_tags || [])) if (ALLOWED_TAGS.has(t) && !e.tags.includes(t)) e.tags.push(t);
    // (renaming keeps the emoji: "sneakers (no laces)" should stay 👟, not turn into a lace)
    if (e.mass_g <= 0.05) { detach(w, e); delete w.entities[e.id]; }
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
      id, name: String(c.name || "thing").slice(0, 50),
      emoji: emojiFor([c.name, ...(c.emoji_keywords || [])], "📦"),
      fixed: false, materials: mats.length ? mats : ["mixed"], mass_g: Math.max(0.1, Number(c.mass_g) || 1),
      condition: clamp(Math.round(Number(c.condition) || 100), 1, 100),
      quality: +clamp((Number(c.quality) || 0.3) * (cheat ? 1 : 0.5 + 0.5 * dex), 0, 1).toFixed(2),
      desc: String(c.desc || "").slice(0, DESC_MAX), tags, made_from: (c.from || []).map(f => w.entities[f]?.name || f), place: { kind: "boat" },
    };
    if (cheat && c.fill_substance && Number(c.fill_ml) > 0) { e.contents = [{ substance: String(c.fill_substance).toLowerCase().replace(/\s+/g, "_"), amount: Number(c.fill_ml), unit: "ml" }]; if (!e.tags.includes("container")) e.tags.push("container"); }
    w.entities[id] = e;
    placeEntity(w, e, c.to || c.put || "right_hand", c.worn_slot, out.lines);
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
    w.player.body[b.part] = clamp(w.player.body[b.part] - dmg, 0, 100);
    if (dmg > 0) w.player.injuries.push({ part: b.part, note: String(b.note || "").slice(0, 120), time_min: w.time_min });
    if (dmg > 0 && w.player.body[b.part] === 0) (out.events ||= []).push(`Your ${b.part.replace("_", " ")} is gone or useless now. This is permanent.`);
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
  if (!src) { out.lines.push(`There's nothing in the ${e.name} to eat or drink.`); return; }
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

    if (DESERT(w)) { // desert heat: ~6%/h in the sun (less in shade), more while walking; cold nights cost little water
      const walkedKm = (w.player.walk_m || 0) / 1000; w.player.walk_m = 0;
      v.hydration = clamp(v.hydration - (sunny ? (shaded ? 0.06 : 0.1) : day ? 0.06 : 0.025) * (resting ? 0.8 : 1) - walkedKm * (sunny ? 2.2 : 1.2), 0, 100);
      v.energy = clamp(v.energy - walkedKm * 1.5, 0, 100);
    } else
    v.hydration = clamp(v.hydration - (sunny ? 0.065 : 0.035) * (resting ? 0.8 : 1), 0, 100);
    v.energy = clamp(v.energy - 0.025, 0, 100);
    v.fatigue = clamp(v.fatigue + (resting ? -0.15 : day ? 0.02 : 0.04), 0, 100);
    v.nausea = clamp(v.nausea - 0.03, 0, 100);
    v.intoxication = clamp(v.intoxication - 0.05, 0, 100);
    if (sunny && !shaded) v.sunburn = clamp(v.sunburn + (shirt ? 0.015 : 0.06), 0, 100);
    else if (!day) v.sunburn = clamp(v.sunburn - 0.01, 0, 100);
    v.body_temp_c = DESERT(w) ? +(36.8 + (sunny && !shaded ? 0.9 : 0) - (!day ? 0.6 : 0) + (v.hydration < 25 ? 0.9 : 0)).toFixed(1) : +(36.8 + (sunny ? 0.6 : 0) - (w.env.weather === "storm" ? 0.8 : 0) + (v.hydration < 20 ? 0.7 : 0)).toFixed(1);
    passiveBody(w, out, { sunny, shirt, shaded, resting });
    if (v.hydration <= 0) { w.player.alive = false; out.lines.push("Your body gives out. You have died of dehydration."); }
    else if (overallHealth(w) <= 5) { w.player.alive = false; out.lines.push("Your body gives out. You have died."); }

    // Luck is dice, not the AI
    tickFishing(w, out);
    if (activity === "collect_rain" && (w.env.weather === "rain" || w.env.weather === "storm")) collectRain(w, out);
    if (activity === "signal" && i % 5 === 4) trySignal(w, out);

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
  return {
    scenario: w.scenario || "sea", time: timeLabel(w.time_min), daylight: isDaylight(w.time_min),
    weather: w.env.weather, sea: w.env.sea,
    surroundings: DESERT(w) ? "High desert, about 1,100 m up: rolling sandy hills of coarse tan grit, Joshua trees, cholla and barrel cactus, creosote bushes, piles of huge granite boulders. No water anywhere except what is listed. Days are scorching (40 °C), nights cold. Nobody in sight. Things on the ground nearby are in within_reach; there is no sea and no \"ocean\"." : "Open Pacific Ocean. Water in every direction. Deep water, no bottom visible. The seawater is right over the side (id \"ocean\" - containers can be filled from it).",
    ...(DESERT(w) ? { in_view: featuresNear(w.seed, w.player.pos[0], w.player.pos[2], 40).filter(f => !["creosote", "rock"].includes(f.kind)).slice(0, 12).map(f => `${featureName(f)}, ${Math.round(Math.hypot(f.x - w.player.pos[0], f.z - w.player.pos[2]))} m away`), in_shade: inShade(w) } : {}),
    on_horizon: w.env.sightings.map(s => `${s.name}, ~${s.dist_km} km`),
    player: {
      left_hand: w.player.hands.left ? ent(w.player.hands.left) : "empty",
      right_hand: w.player.hands.right ? ent(w.player.hands.right) : "empty",
      worn_or_carried_on_body: wornIds(w).map(ent),
      body_part_health: Object.fromEntries(Object.entries(w.player.body).map(([k, x]) => [k, Math.round(x)])),
      physical_limits: limits,
      injuries: w.player.injuries.slice(-6).map(i => `${i.part}: ${i.note}`),
      vitals: { hydration: Math.round(v.hydration), energy: Math.round(v.energy), fatigue: Math.round(v.fatigue), sunburn: Math.round(v.sunburn), nausea: Math.round(v.nausea), intoxication: Math.round(v.intoxication) },
      posture: DESERT(w) ? (w.player.posture && w.player.posture !== "standing" ? "sitting on the ground" : "standing") : { sitting: "sitting on the bench", floor: "sitting on the floor of the boat" }[w.player.posture] || "standing",
      fishing: f ? (f.hooked_at != null ? "line in the water - SOMETHING IS ON THE LINE" : `line in the water for ${w.time_min - f.since} min`) : "not fishing",
    },
    within_reach: [...reach].filter(id => !heldIds(w).includes(id) && !wornIds(w).includes(id) && w.entities[id]).map(ent),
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
