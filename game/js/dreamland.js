// AI RPG: what kind of land an area is, and what belongs in it. The story AI (small ones above all) puts an inn and a hall in every
// place it plans; here a meadow stays a meadow. A plan loses what doesn't fit, and gets the grass, trees and stones it should have.

const T = (names, kind, n, w, h = w) => ({ names: names.split("|"), kind, n, w, h }); // names to choose from, how many, sizes in metres [least, most]
const ANYWHERE = "ruins?|shrine|graves?|tomb|standing stones?|camp|tent|hermit\\w*|cave|well|tunnel|crypt|altar|statue|wreck\\w*";
// words: how a place name gives it away. houses: how many buildings at most. ok: which ones. has: what it is made of.
const LANDS = {
  meadow: { words: "meadows?|fields?|grasslands?|plains?|prairie|glade|clearing|pastures?|heath|downs|green|valleys?|vales?|dale|glen", houses: 1, ok: "hut|shed|barn|shepherd\\w*|cottage|windmill", say: "open grassland: tall grass, wildflowers, a few lone trees, a stream or pond, boulders, bushes, a footpath",
    has: [T("wildflowers|tall grass|clover patch", "field", 3, [18, 34], [12, 22]), T("lone oak|birch tree|hawthorn bush|bramble bush|wild apple tree", "tree", 7, [4, 9]), T("mossy boulder|flat stone", "rock", 3, [2, 4]), T("small pond|marshy pool", "water", 1, [14, 24], [9, 15]), T("fallen log|old fence post|rabbit warren|beehive", "landmark", 2, [2, 4], [1, 2])] },
  forest: { words: "forest|woods?|woodlands?|jungle|grove|thicket|copse|trees|pines?|oaks?|weald|undergrowth|canopy|hollow", houses: 1, ok: "hut|cabin|lodge|shack|cottage|treehouse|temple", say: "dense woodland: many trees, fallen logs, ferns and undergrowth, mushrooms, rocks, a stream, a narrow trail, a small clearing",
    has: [T("old oak|tall pine|twisted beech|hollow tree|ash tree|young birches", "tree", 16, [6, 12]), T("ferns|undergrowth|mushroom patch|small clearing", "field", 3, [12, 22], [9, 16]), T("mossy rock|boulder", "rock", 3, [2, 5]), T("forest stream|dark pool", "water", 1, [22, 40], [4, 7]), T("fallen trunk|tree stump|animal den|spider webs", "landmark", 3, [2, 6], [1, 3])] },
  hills: { words: "hills?|mountains?|cliffs?|peaks?|ridge|crags?|slopes?|pass|highlands?|canyon|gorge|ravine|bluffs?|rocks", houses: 1, ok: "hut|watchtower|tower|mine|cabin|monastery|castle", say: "high rocky country: cliffs, boulders, scree, a few wind-bent trees, a spring, a steep path, a cave mouth or lookout",
    has: [T("cliff face|rock wall|steep outcrop", "rock", 4, [14, 30], [5, 10]), T("boulder|scree|leaning rock", "rock", 7, [3, 7]), T("wind-bent pine|thorn bush|dwarf birch", "tree", 5, [4, 7]), T("rough grass|heather", "field", 2, [18, 30], [12, 18]), T("mountain spring", "water", 1, [6, 10]), T("cairn|lookout ledge|eagle's nest", "landmark", 2, [2, 4])] },
  water: { words: "rivers?|riverbank|riverside|streams?|lake|lakeside|shore|ponds?|ford|falls|waterfall|banks?|creek|brook|floodplain|flooded", houses: 1, ok: "hut|mill|watermill|boathouse|ferry\\w*|fisher\\w*|bridge\\w*", say: "land by the water: a wide river or lake, reeds, willows, muddy banks, stepping stones, driftwood, a path along the bank",
    has: [T("wide river|lake", "water", 1, [70, 110], [18, 28]), T("reeds|muddy bank|wet grass", "field", 4, [14, 26], [6, 10]), T("willow|alder tree|elder bush", "tree", 7, [5, 9]), T("river stones|smooth boulder", "rock", 4, [2, 4]), T("driftwood|old jetty|otter den", "landmark", 2, [3, 6], [1, 3])] },
  coast: { words: "beach|coast|seashore|bay|cove|dunes?|reef|sands|headland|lagoon", houses: 1, ok: "hut|shack|lighthouse|boathouse|fisher\\w*", say: "the coast: sea along one side, sand, dunes, rock pools, driftwood, shells, palms or tough grass",
    has: [T("the sea", "water", 1, [80, 120], [20, 30]), T("dune grass|soft sand|seaweed", "field", 4, [16, 28], [8, 14]), T("rock pool|sea rock", "rock", 5, [3, 7]), T("bent palm|sea pine|salt bush", "tree", 5, [4, 7]), T("driftwood|washed-up crate|heap of shells", "landmark", 3, [2, 5], [1, 2])] },
  swamp: { words: "swamp|marsh\\w*|bog|fens?|moors?|mire|wetlands?|moorland", houses: 1, ok: "hut|stilt\\w*|shack|witch\\w*", say: "wet ground: pools of dark water, reeds, dead trees, mud, mist, a path of planks",
    has: [T("dark pool|bog water|murky pond", "water", 5, [12, 24], [8, 15]), T("reeds|sucking mud|cotton grass", "field", 4, [14, 24], [8, 14]), T("dead tree|crooked willow|drowned stump", "tree", 8, [4, 8]), T("rotting log|will-o'-wisp|old plank path", "landmark", 2, [3, 7], [1, 2])] },
  desert: { words: "desert|wastes?|wastelands?|badlands|oasis|barrens|steppe", houses: 1, ok: "hut|mudbrick\\w*|caravan\\w*|temple|pyramid", say: "dry open land: dunes, sun-bleached rocks, cacti or thorn bushes, bones, a dry riverbed, perhaps a waterhole",
    has: [T("sand dune|cracked earth|dry riverbed", "field", 5, [20, 36], [10, 18]), T("sandstone rock|sun-bleached boulder", "rock", 6, [3, 9]), T("cactus|thorn bush|dead acacia", "tree", 6, [3, 5]), T("waterhole", "water", 1, [8, 13]), T("animal bones|half-buried pillar", "landmark", 2, [2, 4])] },
  snow: { words: "snow\\w*|ice|icy|glacier|tundra|frozen|frost\\w*", houses: 1, ok: "hut|cabin|lodge|igloo", say: "frozen land: snowdrifts, ice, dark pines, bare rocks, animal tracks",
    has: [T("snowdrift|deep snow", "field", 5, [18, 32], [10, 18]), T("snowy pine|bare birch", "tree", 9, [5, 9]), T("icy boulder", "rock", 4, [3, 7]), T("frozen pond", "water", 1, [16, 26], [10, 16]), T("animal tracks|frozen carcass", "landmark", 2, [2, 4])] },
  farm: { words: "farm\\w*|orchards?|vineyards?|croft|homestead|ranch|barley|wheat", houses: 3, ok: "farm\\w*|barn|shed|stable|cottage|mill|windmill|granary|coop|dairy", say: "a farm: one farmhouse, a barn, crop fields, an orchard, fences, animals, a cart track",
    has: [T("wheat field|vegetable field|ploughed field|cabbage field", "field", 4, [24, 40], [14, 22]), T("apple tree|pear tree|hedge", "tree", 7, [4, 7]), T("haystack|scarecrow|wooden cart|water trough", "landmark", 4, [2, 4])], build: ["farmhouse", "old barn"] },
  road: { words: "roads?|trail|path|crossroads|track|way|bridge|fork|milestone", houses: 1, ok: "inn|tavern|toll\\w*|stable|cottage|hut|waystation", say: "country beside a road: the road itself, hedges, trees, a milestone or signpost, open fields, a ditch",
    has: [T("grass verge|open field|heather", "field", 3, [20, 34], [12, 20]), T("roadside oak|hedge|bramble bush", "tree", 9, [4, 8]), T("milestone|signpost|broken cart wheel", "landmark", 3, [1, 3]), T("boulder", "rock", 3, [2, 4])] },
  ruins: { words: "ruins?|temple|graveyard|cemetery|tombs?|barrows?|necropolis|shrine|remains|monastery|abbey|battlefield", houses: 3, ok: "temple|chapel|crypt|tomb|mausoleum|tower|gatehouse|chamber|monastery|abbey|hall|vault", say: "an old, abandoned place: broken walls, fallen pillars, statues, graves or an altar, one or two crumbling buildings, everything overgrown",
    has: [T("broken wall|crumbled wall", "wall", 5, [8, 18], [1, 2]), T("fallen pillar|cracked statue|carved stone|sunken grave", "landmark", 6, [2, 4], [1, 3]), T("ivy-covered tree|gnarled yew|thorn bush", "tree", 7, [4, 9]), T("weeds|overgrown courtyard", "field", 2, [18, 30], [12, 20]), T("rubble", "rock", 4, [2, 5])], build: ["crumbling chapel"] },
  camp: { words: "camp\\w*|encampment|outpost", houses: 2, ok: "tent|hut|supply\\w*|barracks|command\\w*|watchtower|palisade", say: "a camp: a few tents, a campfire, crates and barrels, a rough fence, trampled ground, trees around it",
    has: [T("small tent|patched tent|big tent", "stall", 4, [4, 6], [3, 5]), T("campfire|weapon rack|log bench", "landmark", 3, [1, 3]), T("supply crates|water barrel", "container", 3, [1, 2]), T("pine|thorn bush", "tree", 8, [4, 8]), T("trampled grass", "field", 1, [24, 36], [16, 24])] },
  quarry: { words: "mines?|quarry|pit|diggings|excavation", houses: 2, ok: "hut|shed|office|mine\\w*|smelter|lodge|shaft", say: "a mine or quarry: cut rock faces, spoil heaps, a mine entrance, carts and tools, a worker's hut",
    has: [T("cut rock face|spoil heap", "rock", 5, [10, 22], [5, 10]), T("ore cart|broken crane|pile of planks", "landmark", 4, [2, 4]), T("rubble", "rock", 5, [2, 5]), T("flooded pit", "water", 1, [12, 20], [8, 14]), T("scrub bush", "tree", 4, [3, 5])], build: ["worker's hut"] },
  town: { words: "towns?|village|hamlet|city|market\\w*|bazaar|square|plaza|streets?|alley|lane|district|quarter|harbou?r|port|docks?|settlement|borough|suburbs?|gate|courtyard|bailey", houses: 99, ok: ".", say: "a place where people live and work: buildings along streets, each with its own purpose and name, a square or well, trees, carts. Choose the buildings that suit THIS place: no two places should have the same ones",
    has: [T("shade tree|garden hedge", "tree", 5, [3, 6]), T("stone well|hand cart|notice post", "landmark", 3, [2, 3]), T("vegetable garden", "field", 2, [8, 14], [6, 10])], build: ["thatched cottage", "stone house", "weaver's house", "carpenter's workshop"] },
};
export const landNames = Object.keys(LANDS);
const RX = Object.fromEntries(Object.entries(LANDS).map(([k, l]) => [k, new RegExp(`\\b(?:${l.words})\\b`, "gi")]));
export const landSays = k => LANDS[k]?.say || "";
export const isTown = k => k === "town";

// the land a name gives away: its last telling word ("Oak Hill Market" is a market); "" if it says nothing
export function landInName(name) {
  let best = "", at = -1; for (const k of landNames) for (const m of String(name || "").matchAll(RX[k])) { const end = m.index + m[0].length; if (end > at) { at = end; best = k; } } return best;
}
// does a text name this kind of land at all?
export const tellsOf = (k, text) => [...String(text || "").matchAll(RX[k] || /$^/g)].length > 0;
// what you see as you get there, for when the story AI has nothing (new) to say
const SEEN = {
  meadow: "The land opens into wide grass, dotted with wildflowers and a few lone trees.|Tall grass sways around you, and insects hum over the flowers.",
  forest: "The trees close in overhead and the light turns green and dim.|Old trunks rise on every side, and dead leaves rustle underfoot.",
  hills: "The ground climbs, bare rock breaks through the grass and the wind picks up.|Steep slopes and grey boulders rise ahead of you.",
  water: "You hear the water before you see it, sliding past reeds and willows.|The path comes down to a broad, slow stretch of water.",
  coast: "The air tastes of salt, and waves roll in over the sand.|Dunes give way to the open sea.",
  swamp: "The ground turns soft and wet, and mist hangs over dark pools.|Mud pulls at your feet among reeds and dead trees.",
  desert: "The land turns dry and bare, and heat shivers above the ground.|Sand and sun-bleached rock stretch away before you.",
  snow: "Snow lies deep here, and your breath hangs white in the air.|Everything is white and still, and ice creaks somewhere near.",
  farm: "Ploughed fields and fences begin, and you smell hay and animals.|Rows of crops lead towards a farmhouse.",
  road: "A worn road runs on between hedges and open fields.|Cart ruts lead past a weathered milestone.",
  ruins: "Broken walls stand among the weeds, and nothing moves.|Fallen stones lie everywhere, half swallowed by ivy.",
  camp: "Smoke drifts from a campfire between a handful of tents.|Trampled ground and stacked crates show that people are staying here.",
  quarry: "The hillside has been cut open, and heaps of broken stone lie about.|Carts and old tools stand beside a wall of raw rock.",
  town: "Roofs and chimneys come into view, and you hear voices.|Houses line the way, and people look up as you pass.",
};
export const landSeen = (k, rnd) => { const a = (SEEN[k] || "").split("|"); return a[Math.floor(rnd() * a.length)]; };
// a name that says another kind of land gets the right word: "Quiet Meadow" in the hills is "Quiet Hills"
const NOUN = { meadow: "Meadow", forest: "Woods", hills: "Hills", water: "Riverside", coast: "Shore", swamp: "Marsh", desert: "Wastes", snow: "Snowfields", farm: "Farm", road: "Road", ruins: "Ruins", camp: "Camp", quarry: "Quarry", town: "Village" };
export function nameFor(name, land) {
  const is = landInName(name); if (!NOUN[land] || !is || is === land) return name;
  const m = [...name.matchAll(RX[is])].pop(), rest = name.slice(0, m.index).trim(); return rest && !/\b(of|the|in|at|near|by)$/i.test(rest) ? `${rest} ${NOUN[land]}` : name.replace(m[0], NOUN[land]);
}
// the land some sentences are mostly about
export function landInText(text) {
  let best = "", most = 0; for (const k of landNames) { const n = [...String(text || "").matchAll(RX[k])].length * (["road", "water"].includes(k) ? 0.5 : 1); if (n > most) { most = n; best = k; } } return best;
}
// what lies over the next hill when nothing says so: mostly wild country, now and then a village, never the same as next door
const OUT = "meadow meadow forest forest forest hills hills water farm ruins swamp road camp quarry town town".split(" ");
export const noCountry = world => /\b(space station|starship|spaceship|spacecraft|orbit\w*|submarine)\b/i.test(world); // no countryside out there
// the same with a map of the whole world: what the country there is made of (biome: a letter of dreamworld.js)
const COUNTRY = { P: "meadow meadow meadow farm farm forest road water town hills", F: "forest forest forest forest forest meadow water ruins hills camp", J: "forest forest forest forest forest ruins water swamp hills camp", D: "desert desert desert desert desert hills ruins camp town", S: "snow snow snow snow snow hills forest camp",
  W: "swamp swamp swamp swamp swamp water meadow forest ruins", M: "hills hills hills hills hills forest quarry meadow ruins snow", H: "hills hills hills hills meadow meadow forest farm quarry road water", "~": "coast coast coast water", L: "water water water meadow" };
export const mainLand = { P: "meadow", F: "forest", J: "forest", D: "desert", S: "snow", W: "swamp", M: "hills", H: "hills", L: "water", "~": "coast" };
export function landIn(biome, { river, coast, town }, from, rnd) {
  const list = `${COUNTRY[biome] || COUNTRY.P}${river ? " water water" : ""}${coast ? " coast coast" : ""}${town ? " farm farm road" : ""}`.split(" ").filter(k => k !== from || !["town", "ruins", "camp", "quarry", "road", "farm"].includes(k));
  return list[Math.floor(rnd() * list.length)];
}
export function landBeyond(world, from, rnd) {
  if (noCountry(world)) return "";
  const list = /\bisland\b/i.test(world) ? "coast coast forest forest hills water swamp ruins".split(" ") : /\bjungle\b/i.test(world) ? "forest forest forest ruins ruins water swamp hills camp".split(" ") : /\bdesert\b/i.test(world) ? "desert desert desert hills ruins town camp".split(" ") : /\b(arctic|tundra|winter|frozen)\b/i.test(world) ? "snow snow snow forest hills town ruins".split(" ") : /\b(city|metropolis|cyberpunk)\b/i.test(world) ? "town town town town road water ruins".split(" ") : OUT;
  const other = list.filter(k => k !== from); return other[Math.floor(rnd() * other.length)];
}

const TOWNY = /\b(inns?|taverns?|pubs?|hall|market\w*|shops?|stores?|\w*smith\w*|forge|castle|keep|guild\w*|baker\w*|stables?|barracks|church|cathedral|manor|librar\w*|school|town\w*|palace|warehouse|bank|stalls?|houses?|homes?|cottage|tower|temple|brewery|tannery|apothecary|square|plaza|street|courthouse|prison|jail)\b/i;
const TRADE = /\b(inn ?keep\w*|bar(?:tend|keep)\w*|bar ?maid|merchants?|shop ?keep\w*|\w*smith|vendors?|sellers?|bakers?|nobles?|town\w*|guards?|clerks?|tailors?|butchers?|cooks?)\b/i;
const area = f => f.w * f.h, over = (a, b, gap = 0) => a.x < b.x + b.w + gap && b.x < a.x + a.w + gap && a.y < b.y + b.h + gap && b.y < a.y + a.h + gap;
// make a plan fit its land. L: { width_m, height_m, features, people… } in metres; told: the area's name and what the story said about it (things named there may stay)
export function fitLand(L, land, told, rnd, { keep = () => false } = {}) {
  const def = LANDS[land]; if (!def) return L;
  const W = L.width_m, H = L.height_m, ok = new RegExp(`\\b(?:${def.ok}|${ANYWHERE})\\b`, "i"), said = String(told || "").toLowerCase(), named = f => { const n = String(f.name || "").toLowerCase(); return n.length > 3 && said.includes(n); };
  const R = ([a, b]) => a + rnd() * (b - a), pick = a => a[Math.floor(rnd() * a.length)];
  let houses = 0, fs = L.features || [];
  if (land !== "town") {
    fs = fs.filter(f => { if (keep(f)) { if (f.kind === "building") houses++; return true; }
      const built = ["building", "stall", "room"].includes(f.kind) || f.enterable && !["secret", "door", "stairs"].includes(f.kind); if (!built) return !(TOWNY.test(f.name) && !["road", "field", "water", "tree", "rock"].includes(f.kind)) || ok.test(f.name) || named(f);
      if (!(ok.test(f.name) || named(f)) || houses >= def.houses) return false; houses++; return true; });
    L.people = (L.people || []).filter(p => !TRADE.test(p.name + " " + (p.note || "")) || land === "road" || land === "farm" || land === "camp").slice(0, def.houses > 1 ? 4 : 2);
  }
  // a path is long and thin, never half the map
  fs = fs.map(f => { if (f.kind !== "road" || Math.min(f.w, f.h) <= 8) return f; const t = land === "town" ? 5 : 3; return f.w >= f.h ? { ...f, y: f.y + (f.h - t) / 2, h: t } : { ...f, x: f.x + (f.w - t) / 2, w: t }; });
  const solid = () => fs.filter(f => !["road", "field", "water"].includes(f.kind) && area(f) < W * H * 0.3); // a wall around it all is no obstacle
  const put = (name, kind, w, h, more = {}) => { w = Math.min(w, W * 0.9); h = Math.min(h, H * 0.5); for (let i = 0; i < 25; i++) { const f = { name, kind, x: rnd() * (W - w), y: rnd() * (H - h), w, h, enterable: false, hidden: false, note: "", ...more };
    const wet = kind !== "water" && fs.some(o => o.kind === "water" && over(f, o)), onRoad = kind !== "field" && fs.some(o => o.kind === "road" && over(f, o)); if (kind === "field" ? !fs.some(o => ["field", "water"].includes(o.kind) && over(f, o)) : !wet && !onRoad && !solid().some(o => over(f, o, kind === "tree" ? 0 : 1))) { fs.push(f); return true; } } return false; };
  // a way through it, if the plan has none
  if (!fs.some(f => f.kind === "road")) { const y = H * (0.3 + rnd() * 0.4), n = { forest: "narrow trail", hills: "steep path", swamp: "plank path", desert: "camel track", road: "old road", town: "main street", farm: "cart track" }[land] || "footpath", w = land === "road" || land === "town" ? 5 : 2.5;
    fs.push({ name: n, kind: "road", x: 0, y, w: W, h: w, enterable: false, hidden: false, note: "" }); }
  if (def.build && houses < 1 && !fs.some(f => f.kind === "building")) for (const n of def.build) put(n, "building", R([7, 12]), R([6, 9]), { enterable: true });
  const size = Math.max(0.4, Math.min(2, W * H / 12000));
  for (const t of def.has) { const want = Math.max(1, Math.round(t.n * (t.kind === "water" ? 1 : size))), names = new RegExp(t.names.map(n => n.split(" ").pop()).join("|"), "i"); // what it already has of this counts
    let n = fs.filter(f => f.kind === t.kind && (t.kind !== "landmark" && t.kind !== "rock" || names.test(f.name))).length; for (; n < want; n++) put(pick(t.names), t.kind, R(t.w), R(t.h)); }
  return { ...L, features: fs.sort((a, b) => area(b) - area(a)).slice(0, 40) };
}
