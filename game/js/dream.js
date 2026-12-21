// AI RPG (was Dreamwalk): a game whose only view is AI pictures, played by clicking.
// Top: the picture, with clickable rings on the things in it. Middle: the story. Bottom: an old parchment map of where
// you have been and the ways on (a map per building or room you go into); click a place or a ring to choose what to do,
// type to add to it or do something else, then ✓. The story AI (an Ollama chat model) is the game master; the image AI
// paints each view (grown from the previous picture so the place stays the same); an optional vision AI looks at the
// picture to place the rings exactly. Left: a character sheet - abilities, level, dice, what you wear and carry, crafting.
import { makeLayer, moveTo, standBy, findFeature, findAnything, surroundings, compass, drawLayer, FEATURE_KINDS, SIDES, OPPOSITE, comeIn, wayBack, worldAround, sketch, tidyArea } from "./dreammap.js";
import { landInName, landInText, landBeyond, noCountry, landIn, mainLand, nameFor, landSays, landSeen, tellsOf, fitLand } from "./dreamland.js";
import { makeAtlas, nameAtlas, namingTask, drawWorld, cellOf, tileOf, biomeAt, regionAt, riverAt, townAt, markAt, offCentre, journey, worldNote, BIOME } from "./dreamworld.js";
import { body, live, hurt, handicap, isAilment, forAI, NEEDS, GRADE } from "./dreambody.js";
import { iconFor, imagePause } from "./imagegen.js";
import { configureVoice, setVoiceEngine, speak, stopSpeaking, voiceEngine, onVoiceStatus, onSpeaking } from "./voice.js";
import { EFFECT_NAMES, BACKGROUNDS, MOODS, playEffects, background, setMood, toggleMusic, musicEnabled, configureAI, duckForVoice } from "./dreamsound.js";
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const clone = o => JSON.parse(JSON.stringify(o));
const postLog = msg => fetch("/api/log", { method: "POST", body: msg }).catch(() => {});
const sleep = ms => new Promise(r => setTimeout(r, ms));

// ------------------------------------------------------------------ worlds (each world's pre-prompt)
const PRESETS = {
  temple: { name: "Lost jungle temple", style: "photorealistic, cinematic lighting, lush jungle, volumetric light, highly detailed",
    world: "You are an explorer searching overgrown jungle ruins for a lost temple and its treasure. Stone paths, vines, rivers, crumbling statues, hidden doors, old traps, wild animals, treasure chests with loot, a rival expedition camp. Goal: find the temple's inner chamber and get out alive. Danger is real but fair." },
  town: { name: "Medieval market town", style: "detailed painterly fantasy art, warm light, rich colours",
    world: "A busy medieval market town in a valley: food stalls, an inn, a blacksmith, a temple, a castle on the hill. People live their lives, haggle, gossip and can be talked to; some have work or quests for a stranger. Coins: copper pennies, silver shillings (12 pennies), gold crowns (20 shillings); a loaf costs 2 pennies, a night at the inn 4. You start at the town gate with a few coins. Goal: make a name for yourself." },
  island: { name: "Deserted island", style: "photorealistic, tropical, golden light, 35mm photo",
    world: "You washed up on a small tropical island after a shipwreck. Beach, palms, a jungle hill, a freshwater stream inland, wreckage on the reef. Thirst and the sun matter. Goal: survive and signal a passing ship." },
  station: { name: "Derelict space station", style: "cinematic sci-fi concept art, moody lighting, detailed",
    world: "A research station orbiting a gas giant has gone quiet. You arrive by shuttle. Corridors, labs, a greenhouse, a reactor. Some systems still work, some are dangerous. Goal: restore power and find out what happened to the crew." },
  custom: { name: "Your own world…", style: "", world: "" },
};
// picture styles to choose from (your own come after these)
const STYLES = [["Painterly fantasy", PRESETS.town.style], ["70s fantasy cartoon", "fantasy art, in the style of lord of the rings 70s cartoon, warm light, rich colours"], ["Jungle photo", PRESETS.temple.style], ["Golden photo", PRESETS.island.style], ["Sci-fi concept art", PRESETS.station.style]];
const worldName = () => S.preset.startsWith("my:") ? S.preset.slice(3) : PRESETS[S.preset]?.name || "Your own world";
const STATS = ["Strength", "Agility", "Endurance", "Wits", "Insight", "Charm"];
const STAT_ICON = { Strength: "💪", Agility: "🤸", Endurance: "🛡️", Wits: "🧠", Insight: "👁️", Charm: "🗣️" };
const mod = v => Math.floor((v - 10) / 2), sgn = n => (n >= 0 ? "+" : "") + n;

// ------------------------------------------------------------------ settings (kept between visits, models included)
const S = Object.assign({ preset: "temple", world: PRESETS.temple.world, style: PRESETS.temple.style, name: "Wanderer", skip: 30, res: 512, cont: 0.55,
  llm: "", vis: "", visChosen: false, img: "", needAccept: true, pics: true, sfx: true, sndAI: "", musAI: "", typeSpeed: 220, voiceLast: "system" }, JSON.parse(localStorage.getItem("dream_settings") || "{}"));
const saveSettings = () => localStorage.setItem("dream_settings", JSON.stringify(S));

// ------------------------------------------------------------------ dice: the computer rolls, never the AI
export function roll(sides) { // uniform 1..sides from the browser's cryptographic random source (no modulo bias)
  const lim = Math.floor(2 ** 32 / sides) * sides, a = new Uint32Array(1);
  do crypto.getRandomValues(a); while (a[0] >= lim);
  return (a[0] % sides) + 1;
}
const rollStat = (rnd = () => roll(6)) => { const r = [rnd(), rnd(), rnd(), rnd()].sort((a, b) => a - b); return r[1] + r[2] + r[3]; }; // 4 dice, best 3
// seeds: the same seed with the same AI models makes the same world (the same start, the same maps, the same pictures)
const mixSeed = (...parts) => { let h = 2166136261; for (const c of parts.join("|")) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) % 2147483647; };
const seededRng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
let salt = 0; // retell / redraw: a fresh variation of the same moment
const THEME_WORDS = "ancient,windswept,crowded,quiet,rich,poor,haunted,festive,flooded,ruined,golden,grey,mossy,smoky,frozen,sunlit,rain-soaked,walled,crooked,grand,humble,secretive,noisy,holy,cursed,merchant,river,hill,forest,marsh,cliff,harbour,mine,orchard,vineyard,quarry,crossroads,bridge,tower,shrine,guild,smugglers,soldiers,pilgrims,nomads,scholars,farmers,fishers,miners,thieves,nobles,witches,wolves,ravens,bees,horses,lanterns,bells,banners,statues,fountains,tunnels,graves,gardens,storms,mist,ash,salt,copper,amber,jade,bone,glass,clay,oak,stone".split(",");
const inspire = (...key) => { const r = seededRng(mixSeed(...key)); return [0, 1, 2, 3].map(() => THEME_WORDS[Math.floor(r() * THEME_WORDS.length)]).join(", "); };
let diceMod = null;
async function showDice(sides, result, text, good) { // the 3D dice; never decides anything, only shows the number
  try { diceMod ||= await import("./dreamdice.js"); await diceMod.showRoll(sides, result, esc(text), good); } catch (e) { console.warn("dice animation:", e.message); }
}

// ------------------------------------------------------------------ pictures of past turns live in IndexedDB (too big for localStorage)
const idb = (() => {
  let dbp; const open = () => dbp ||= new Promise((res, rej) => { const r = indexedDB.open("dreamwalk", 1); r.onupgradeneeded = () => r.result.createObjectStore("img"); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const tx = (mode, fn) => open().then(db => new Promise(res => { const t = db.transaction("img", mode), q = fn(t.objectStore("img")); t.oncomplete = () => res(q?.result ?? null); t.onerror = () => res(null); }));
  return { put: (k, v) => tx("readwrite", s => s.put(v, k)), get: k => tx("readonly", s => s.get(k)), clear: () => tx("readwrite", s => s.clear()) };
})();

// ------------------------------------------------------------------ game state
let G = JSON.parse(localStorage.getItem("dream_save") || "null");
if (G && !G.layers) { delete G.map; delete G.maps; delete G.level; delete G.viewLevel; G.layers = {}; G.lid = null; } // older saves: the map is charted afresh
if (G) { G.hist ||= []; G.viewLid = G.lid; for (const it of Object.values(G.items || {})) it.weight_kg ??= 0.5; }
function saveGame() {
  try { localStorage.setItem("dream_save", JSON.stringify(G)); }
  catch { const g = clone(G); if (g.prev) g.prev.image = g.prev.base = null; if (g.lastDraw) g.lastDraw.init = null; try { localStorage.setItem("dream_save", JSON.stringify(g)); } catch {} }
}
function newGame(seed) {
  seed ??= roll(2 ** 30); const rnd = seededRng(mixSeed(seed, "stats")), d6 = () => 1 + Math.floor(rnd() * 6);
  const stats = Object.fromEntries(STATS.map(s => [s, rollStat(d6)])), maxHp = 10 + mod(stats.Endurance) * 2 + 4;
  G = { place: "", memory: "", things: [], log: [], hist: [], turn: 0, time_min: 8 * 60, status: "", over: false, seed,
    char: { name: S.name || "Wanderer", level: 1, xp: 0, hp: maxHp, maxHp, stats },
    items: {}, slots: Array(27).fill(null), craft: [null, null, null, null], layers: {}, lid: null, viewLid: null,
    image: null, lastDraw: null, prev: null, lastInput: null };
  idb.clear();
}
const curLayer = () => G.layers[G.lid];
const statMod = s => mod(G.char.stats[s]) + handicap(G.char, s); // hunger, tiredness and injuries make rolls harder
const capacity = () => Math.round((8 + 1.5 * G.char.stats.Strength) * 10) / 10;
const load = () => Math.round(Object.values(G.items).reduce((s, i) => s + (Number(i.weight_kg) || 0) * (i.qty || 1), 0) * 10) / 10;

// ------------------------------------------------------------------ talking to the local servers (directly when they allow it)
let OLLAMA = "/ollama", SD = "/sd";
async function probe() {
  try { const r = await fetch("http://127.0.0.1:11434/api/tags", { signal: AbortSignal.timeout(1500) }); if (r.ok) OLLAMA = "http://127.0.0.1:11434"; } catch {}
  try { const r = await fetch("http://127.0.0.1:8767/sdapi/v1/options", { signal: AbortSignal.timeout(1500) }); if (r.ok) SD = "http://127.0.0.1:8767"; } catch {}
}
let lastGen = null;
async function chat(body, signal) {
  body = { stream: false, think: false, keep_alive: "60m", ...body };
  let r = await fetch(OLLAMA + "/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal });
  if (r.status === 400) { delete body.think; r = await fetch(OLLAMA + "/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal }); }
  const d = await r.json(); if (d.error) throw new Error(d.error);
  lastGen = { model: body.model, tokens: d.eval_count || 0, secs: Math.round((d.total_duration || 0) / 1e8) / 10, load: Math.round((d.load_duration || 0) / 1e8) / 10 };
  const text = (d.message?.content || "{}").replace(/<think>[\s\S]*?<\/think>/g, "").trim();
  try { return JSON.parse(text); } catch (e) { const fixed = mendJSON(text); if (fixed) { console.warn("the AI's answer was cut off; kept what was complete"); return fixed; } throw e; }
}
// an answer cut off by the length limit: keep every complete part and close what's open
function mendJSON(s) {
  const stack = []; let inStr = false, esc = false, cut = -1, cutStack = null;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (inStr) { if (esc) esc = false; else if (c === "\\") esc = true; else if (c === '"') inStr = false; continue; }
    if (c === '"') inStr = true; else if (c === "{" || c === "[") stack.push(c);
    else if (c === "}" || c === "]") { stack.pop(); cut = i + 1; cutStack = [...stack]; }
  }
  if (cut < 0) return null;
  const closed = s.slice(0, cut) + cutStack.reverse().map(c => c === "{" ? "}" : "]").join("");
  try { return JSON.parse(closed); } catch { return null; }
}

// ------------------------------------------------------------------ the story AI
const KINDS = ["item", "person", "creature", "container", "door", "building", "path", "feature"];
const TURN_SCHEMA = { type: "object", properties: {
  narration: { type: "string" }, place: { type: "string" }, scene_memory: { type: "string" },
  now_in: { type: "string", enum: ["same", "entered", "left", "new_area"] }, now_in_name: { type: "string" }, at: { type: "string" }, revealed: { type: "array", items: { type: "string" } },
  image_prompt: { type: "string" }, view: { type: "string", enum: ["same", "moved", "turned", "new_place"] },
  things: { type: "array", items: { type: "object", properties: { name: { type: "string" }, kind: { type: "string", enum: KINDS }, x: { type: "number" }, y: { type: "number" }, stealable: { type: "boolean" }, weight_kg: { type: "number" } }, required: ["name", "kind", "x", "y", "stealable", "weight_kg"] } },
  // only what changed in the bag this turn (usually nothing) - far fewer words than the whole list every turn
  gained: { type: "array", items: { type: "object", properties: { name: { type: "string" }, emoji: { type: "string" }, qty: { type: "integer" }, worn: { type: "boolean" }, note: { type: "string" },
    weight_kg: { type: "number" }, value: { type: "string" }, stats: { type: "string" }, condition: { type: "integer" } }, required: ["name", "emoji", "qty", "worn", "note", "weight_kg", "value", "stats", "condition"] } },
  lost: { type: "array", items: { type: "object", properties: { name: { type: "string" }, qty: { type: "integer" } }, required: ["name", "qty"] } },
  changed: { type: "array", items: { type: "object", properties: { name: { type: "string" }, worn: { type: "boolean" }, condition: { type: "integer" } }, required: ["name", "worn", "condition"] } },
  sounds: { type: "array", items: { type: "object", properties: { name: { type: "string", enum: EFFECT_NAMES }, describe: { type: "string" } }, required: ["name", "describe"] } },
  background: { type: "string", enum: BACKGROUNDS }, background_describe: { type: "string" }, music: { type: "string", enum: MOODS }, music_describe: { type: "string" },
  injured: { type: "array", items: { type: "object", properties: { name: { type: "string" }, severity: { type: "string", enum: ["minor", "serious", "severe"] } }, required: ["name", "severity"] } }, healed: { type: "array", items: { type: "string" } },
  food_change: { type: "integer" }, water_change: { type: "integer" }, energy_change: { type: "integer" },
  hp_change: { type: "integer" }, status: { type: "string" }, minutes_passed: { type: "number" },
  xp_gain: { type: "integer" }, level_up: { type: "boolean" }, stat_up: { type: "string", enum: [...STATS, ""] },
  roll_needed: { type: "object", properties: { needed: { type: "boolean" }, die: { type: "string", enum: ["d4", "d6", "d8", "d10", "d12", "d20", "d100"] }, stat: { type: "string", enum: [...STATS, ""] }, difficulty: { type: "integer" }, reason: { type: "string" } }, required: ["needed", "die", "stat", "difficulty", "reason"] },
  game_over: { type: "boolean" } },
  required: ["narration", "place", "scene_memory", "now_in", "now_in_name", "at", "revealed", "image_prompt", "view", "things", "sounds", "background", "background_describe", "music", "music_describe", "gained", "lost", "changed", "injured", "healed", "food_change", "water_change", "energy_change", "hp_change", "status", "minutes_passed", "xp_gain", "level_up", "stat_up", "roll_needed", "game_over"] };

function systemPrompt() {
  return `You are the game master of a first-person adventure game. Its ONLY view is a picture of what the player sees (made from your image_prompt), a map, and one or two sentences of story.
THE WORLD AND ITS RULES:
${S.world || "An open world of your choosing. Make it interesting."}

The player has abilities (${STATS.join(", ")}: 10 is average, each 2 above adds +1), a level, hit points, and what they carry.
EVERY TURN you get the game state and the player's input: where they clicked (a place on the map, a thing in the picture) and/or words they typed.
1. Work out what they mean here. Using a chest = open it and look inside; a door = open it and go through; a person = talk to them; an item = pick it up.
2. Decide realistically and fairly what happens. The world acts too. Walking N metres takes about N/1.4 seconds.
3. ROLLS: when the outcome of a risky or contested action is really uncertain (climbing, sneaking, STEALING, fighting, persuading, lying, spotting something hidden), DON'T decide it: set roll_needed (die d20 usually, the ability that helps, difficulty 5 easy - 10 medium - 15 hard - 20 nearly impossible, and the reason). The game rolls real dice and asks you again with the result. When the input has a ROLL RESULT, the outcome is already decided by real dice: narrate exactly that success or failure, never the opposite, with fitting consequences (a failed theft is noticed: shouting, guards, a fine, a fight). When the input has a PLAYER ROLL, let that number decide how well it goes (1 = disaster, 20 = best possible).
4. narration: 1-2 short vivid sentences, second person, what happened. Quote anyone who speaks.
5. image_prompt: what the camera sees RIGHT NOW, first-person at eye level. Concrete visual nouns, layout (foreground, middle, background), lighting, time of day, weather. If they opened or looked into something, show its contents up close. 40-70 words, no story, no "you".
6. view: "same" (nearly the same view), "moved" (walked a little), "turned" (facing another way), "new_place" (somewhere clearly different, or the first picture).
7. place: a short name for where they stand. scene_memory: one short sentence of what matters here (who is around, what is open, what just changed).
   now_in: "same" = still in the same place on the map (walking around in it); "entered" = went INTO something on the map (a building, a room, a door, a passage, a cave mouth) - put its name from the map in now_in_name; "left" = went back OUT to the place around this one; "new_area" = walked off to a different outdoor area (or the very first turn) - put the name of the WHOLE new area in now_in_name (a town square, a village, a stretch of forest - name the whole place, not just the spot like "the gate").
   THE WORLD NEVER ENDS: past every edge of an area lies another one (STATE.past_the_edges: its name if they have been there). Whoever walks or travels out of the area gets there in the same turn: now_in "new_area", a NEW name of its own for a place not visited yet, and the picture shows the new place.
8. things: 3-6 things in the picture worth clicking (items, people, containers, doors, paths, buildings), each with x,y = where its centre is in the picture (0..1, 0,0 = top left) - place them where your image_prompt puts them. stealable = it belongs to someone else (goods on a stall, someone's tools). weight_kg = what it really weighs (0 for people, buildings, paths).
9. MAP: STATE.map is the map of where they are (made when they arrived): what is near them with distances and compass directions, the people and things they can see, the ways out. Stay consistent with it - things are where the map says, and the picture shows what is in front of them there. at: the name of the map thing or person they are now beside after this turn ("" if they didn't go to anything).
10. revealed: names from STATE.map.hidden_nearby_only_if_found that the player DISCOVERED this turn (by searching, a good look, a roll); usually empty.
11. The player's things (in STATE.inventory) change ONLY when they take, buy, use up, craft, drop, give or lose something - usually nothing changes: leave gained, lost and changed empty. Only list what changed THIS turn:
   gained: new things, each with name in plain words (e.g. "copper pennies", never an emoji), an emoji, qty, worn (true if put on), a short note (what it is), weight_kg (the real weight of ONE), value (in the world's money, or ""), stats (short, what it does: "damage 1d6", "restores 2 HP", "lights 1 hour", or ""), condition 0-100.
   lost: things used up, eaten, dropped, sold, given away, taken - and MONEY SPENT: exact name from STATE.inventory and how many (0 = all of them).
   Example - buying a 2-penny loaf: gained [the loaf], lost [{"name": "copper pennies", "qty": 2}]. Paying always takes the money away.
   changed: things put on or taken off, or damaged/repaired: exact name, worn now, condition now.
   What is in STATE.already_taken_by_player_and_gone is no longer there: never put it in things or image_prompt again, and it can't be taken a second time. If they try, say it is already gone.
   They can carry at most capacity_kg in total: picking up more than that fails (too heavy) unless they drop something.
12. CRAFTING ("craft: make X from ..."): only the named things are used, and only if it makes sense; put what is used up in lost and the result in gained with its real weight and stats. If it can't work, say why and change nothing.
13. THEIR BODY: hp_change: damage as a negative number, healing positive, else 0. injured: a NEW injury or illness from this turn, named by body part ("sprained ankle", "cut left hand", "fever") with its severity; usually []. healed: names from STATE.character.body.injuries that were treated or cured this turn; usually []. An injury, illness, hunger or tiredness is never an item: never put it in gained.
   food_change, water_change, energy_change: how much eating (a snack 15, a meal 40), drinking (20-50) or resting (a short rest 10) gave them this turn, or what great effort cost (-5 to -15 energy); else 0. The game itself makes them hungry, thirsty and tired with time. Let STATE.character.body show: a hurt leg makes them limp, hunger and thirst make them weak. status: a few words. minutes_passed: game time used.
14. xp_gain: 0-50 for real achievements (a discovery, a won fight, a clever solution, a quest step). level_up: true when the player has done something that truly deserves it; stat_up: which ability grew.
15. game_over: only if the player dies or finishes the goal.
16. SOUND: sounds = 0-3 sound effects for what happened this turn ([] if nothing makes a sound): name = the closest one from the list, describe = 5-12 words of exactly what this sound is here: what makes it, what it is made of, how hard or far, the space it echoes in. background = the ambient sound of where they are now (tavern in an inn, market among stalls, forest, cave, dungeon in a cellar, rain or storm in bad weather - "none" only if it is really silent). background_describe = 5-12 words of what you hear in this place right now: the main sound, two or three smaller ones, the weather. music = the mood of the moment; music_describe = 4-10 words: instruments, tempo and style that fit this world and moment (in your own words, never the same twice).
Never refuse: if something is impossible, say what happens when they try.`;
}
const stateForAI = () => ({ place: G.place, scene_memory: G.memory,
  map: curLayer() ? { you_are_in: G.lid, ...surroundings(curLayer()) } : "not charted yet",
  ...(G.atlas ? { wide_world: worldNote(G.atlas, rootOf(curLayer())?.world || [0, 0]) } : {}),
  ...(curLayer() && isArea(curLayer()) ? { past_the_edges: Object.fromEntries(Object.entries(pastEdges(curLayer())).map(([s, n]) => [s, n || "not visited yet - invent it"])) } : {}),
  things_in_view: G.things.map(t => ({ name: t.name, kind: t.kind, stealable: t.stealable, weight_kg: t.weight_kg })),
  character: { name: G.char.name, level: G.char.level, hp: `${G.char.hp}/${G.char.maxHp}`, body: forAI(G.char), abilities: Object.fromEntries(STATS.map(s => [s, `${G.char.stats[s]} (${sgn(statMod(s))})`])) },
  carrying: { load_kg: load(), capacity_kg: capacity() },
  inventory: Object.values(G.items).map(i => ({ name: i.name, emoji: i.emoji, qty: i.qty, worn: i.worn, note: i.note, weight_kg: i.weight_kg, value: i.value, stats: i.stats, condition: i.condition })),
  already_taken_by_player_and_gone: (G.taken || []).filter(e => e.lid !== "*").filter(e => closeBy(e.lid, G.lid) || G.turn - e.turn <= 6).slice(-12).map(e => e.name),
  time: clock(), status: G.status, recent_events: G.log.slice(-8).map(l => l.text) });
const clock = () => `day ${Math.floor(G.time_min / 1440) + 1}, ${String(Math.floor(G.time_min / 60) % 24).padStart(2, "0")}:${String(Math.round(G.time_min % 60)).padStart(2, "0")}`;

async function askStory(input, signal) {
  return chat({ model: LLM(), format: TURN_SCHEMA, options: { temperature: G.turn || salt ? 0.75 : 0, num_ctx: 8192, num_predict: 1400, seed: mixSeed(G.seed, "story", G.turn, input, salt) },
    messages: [{ role: "system", content: systemPrompt() }, { role: "user", content: `STATE:\n${JSON.stringify(stateForAI())}\n\nINPUT: ${input}` }] }, signal);
}
async function askQuestion(q, signal) {
  return chat({ model: LLM(), format: { type: "object", properties: { answer: { type: "string" } }, required: ["answer"] }, options: { temperature: 0.4, num_ctx: 8192, num_predict: 400 },
    messages: [{ role: "system", content: systemPrompt() + "\n\nNOW THE PLAYER IS ASKING YOU, THE GAME MASTER, A QUESTION about the story, the world, the rules or their things. No time passes and nothing changes. Answer helpfully and honestly in 1-4 sentences, from what the world would make obvious to them (prices, what things are worth, who someone is, what they remember)." },
      { role: "user", content: `STATE:\n${JSON.stringify(stateForAI())}\n\nQUESTION: ${q}` }] }, signal);
}

// ------------------------------------------------------------------ the image AI
let M = null; // /api/models answer
const NEG = "text, words, letters, watermark, signature, blurry, lowres, deformed, distorted, ugly, extra limbs, frame, border, split screen, collage";
let drawSeq = 0, paintedFresh = true; // painted new, or grown from the picture before?
async function draw(prompt, view, init, signal) {
  const info = M?.image?.info || { steps: 1, cfg: 1 };
  const w = S.res, h = Math.max(256, Math.round(w * 0.5625 / 64) * 64);
  const base = { same: 0.38, moved: 0.58, turned: 0.8 }[view];
  const strength = Math.min(0.92, Math.max(0.2, (base ?? 1) + (0.55 - S.cont) * 0.6));
  const useInit = init && S.cont > 0 && base != null && strength < 0.9 && !(await isBlank(init)); // never grow a picture out of a blank one
  const p = { prompt: `${prompt}, ${S.style}`.replace(/,\s*$/, "") + (info.promptSuffix || ""), negative_prompt: NEG, width: w, height: h,
    cfg_scale: info.cfg, seed: mixSeed(G.seed, "picture", G.lid, G.turn, salt), batch_size: 1, steps: info.steps, ...(info.sampler ? { sampler_name: info.sampler } : {}) };
  let url = SD + "/sdapi/v1/txt2img";
  if (useInit) { url = SD + "/sdapi/v1/img2img"; p.init_images = [init.split(",")[1]]; p.denoising_strength = strength; p.steps = info.steps === 1 ? 2 : Math.max(2, Math.ceil(info.steps / strength)); } // one-step models (sdxs) paint brown mush with 3 or more steps
  const make = async () => {
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(p), signal }), d = await r.json();
    if (!d.images?.[0]) throw new Error(d.error || "the image model returned nothing");
    return toJpeg("data:image/png;base64," + d.images[0]);
  };
  let img = await make(); paintedFresh = !useInit || info.steps === 1 && strength >= 0.5;
  for (let i = 1; i <= 2 && await isBlank(img); i++) { // came out empty: paint it fresh with another seed
    postLog(`the picture came out blank - painting it again (${i})`);
    url = SD + "/sdapi/v1/txt2img"; delete p.init_images; delete p.denoising_strength; p.steps = info.steps; p.seed = (p.seed + 7919) % 2147483647; img = await make(); paintedFresh = true;
  }
  return img;
}
// a blank picture: hardly any contrast and no detail (a dark cave is dark, but has edges)
async function isBlank(src) {
  try {
    const im = new Image(); im.src = src; await im.decode();
    const W = 64, H = 36, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d"); g.drawImage(im, 0, 0, W, H);
    const d = g.getImageData(0, 0, W, H).data, v = []; for (let i = 0; i < W * H; i++) v.push((d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]) / 3);
    const mean = v.reduce((a, b) => a + b) / v.length, dev = Math.sqrt(v.reduce((a, b) => a + (b - mean) ** 2, 0) / v.length);
    let edge = 0; for (let i = 1; i < v.length; i++) if (i % W) edge += Math.abs(v[i] - v[i - 1]); edge /= v.length;
    return dev < 4 || (mean > 30 && dev < 16 && edge < 4);
  } catch { return false; }
}
const toJpeg = src => new Promise(res => { const im = new Image(); im.onload = () => { const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; c.getContext("2d").drawImage(im, 0, 0); res(c.toDataURL("image/jpeg", 0.9)); }; im.onerror = () => res(src); im.src = src; });
const stopPicture = () => fetch(SD + "/sdapi/v1/interrupt", { method: "POST" }).catch(() => {});

// the vision AI: where exactly are the things in this picture? Qwen-VL style models answer with boxes in the pixels of
// the picture they were given; Ollama rescales pictures to about 896×896, so we hand it exactly that (letterboxed) and map back.
async function locate(img, things, signal) {
  const im = new Image(); im.src = img; await im.decode();
  const S2 = 896, h = Math.round(S2 * im.height / im.width), top = Math.round((S2 - h) / 2), c = document.createElement("canvas"); c.width = c.height = S2;
  const g = c.getContext("2d"); g.fillStyle = "#000"; g.fillRect(0, 0, S2, S2); g.drawImage(im, 0, top, S2, h);
  const r = await fetch(OLLAMA + "/api/chat", { method: "POST", signal, body: JSON.stringify({ model: VIS(), stream: false, keep_alive: "60m", options: { temperature: 0 },
    messages: [{ role: "user", images: [c.toDataURL("image/jpeg", 0.9).split(",")[1]], content: `Locate each of these in the image: ${things.map(t => t.name).join("; ")}. Also add up to 3 other clearly visible things a visitor could walk to, take or use. Leave out anything not visible. Output bounding boxes as JSON: [{"label": ..., "bbox_2d": [x1, y1, x2, y2]}]` }] }) });
  const d = await r.json(); if (d.error) throw new Error(d.error);
  let boxes = []; try { boxes = JSON.parse((d.message?.content || "[]").replace(/```(json)?/g, "").trim()); } catch { return things; }
  const pts = (Array.isArray(boxes) ? boxes : []).filter(b => Array.isArray(b.bbox_2d) && b.bbox_2d.length === 4).map(b => { const [x1, y1, x2, y2] = b.bbox_2d.map(Number);
    return { name: String(b.label || ""), x: (x1 + x2) / 2 / S2, y: ((y1 + y2) / 2 - top) / h }; }).filter(p => p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1);
  const low = s => s.toLowerCase(), used = new Set(), res = [];
  for (const t of things) { const p = pts.find(p => !used.has(p) && low(p.name) === low(t.name)) || pts.find(p => !used.has(p) && (low(p.name).includes(low(t.name).split(" ").pop()) || low(t.name).includes(low(p.name))));
    if (p) used.add(p); res.push(p ? { ...t, x: clamp01(p.x), y: clamp01(p.y) } : t); }
  for (const p of pts) if (!used.has(p) && p.name && !/\b(other|visible|things?|objects?|items?)\b/i.test(p.name) && res.length < 9 && !res.some(t => sameThing(t.name, p.name) || Math.hypot(t.x - p.x, t.y - p.y) < 0.05)) res.push({ name: p.name, kind: "feature", x: clamp01(p.x), y: clamp01(p.y), stealable: false, weight_kg: 0 });
  return res;
}

// ------------------------------------------------------------------ showing what's happening: greyed old picture/story with a spinner on what's being remade
let stage = null, ctrl = null, queued = null;
function setStage(s, text) {
  stage = s; if (!s) left3d = false;
  $("story").classList.toggle("stale", s === "story");
  $("storyLoad").classList.toggle("hidden", !(s === "story" || s === "ask"));
  if (s === "story" || s === "ask") $("storyLoadText").textContent = text || "the story AI is thinking…";
  $("top").classList.toggle("stale", s === "story" || s === "draw" || s === "roll");
  $("picLoad").classList.toggle("hidden", !(s === "draw" || s === "look"));
  if (s === "draw" || s === "look") $("picLoadText").textContent = text || "drawing…";
  lock(s === "story" || s === "ask" || s === "roll" || s === "chart");
  $("mapLoad").classList.toggle("hidden", s !== "chart"); if (s === "chart") $("mapLoadText").textContent = text;
  renderChip(); renderPois(); sync3D();
}
function lock(on) { $("cmd").classList.toggle("locked", on); $("cmdInput").disabled = on; if (on) { $("accept").classList.add("hidden"); } }
const front = () => $("frameA").classList.contains("show") ? $("frameA") : $("frameB");
const MOTIONS = ["go-forward", "go-left", "go-right", "go-wait"];

// ------------------------------------------------------------------ a turn
let retellEntry = null;
async function act(input, label, opts = {}) {
  if (!opts.retell) salt = 0;
  if (!LLM()) { sayNow("No story AI yet: choose or download one in ⚙ (Ollama must be running)."); openPanel(true); return; }
  if (G.over && !opts.start) { sayNow("This story has ended. Open ⚙ and press Start to play again."); return; }
  if (["story", "roll", "ask", "chart"].includes(stage)) { queued = [input, label, opts]; return; }
  if (!opts.edge && !opts.journey && !opts.craft && isArea(curLayer())) { // typed words or a path in the picture that lead out of here: the same as clicking past that edge of the map
    const L = curLayer(), way = leavingBy(L, input) || pathOut(L, opts); if (way) { const side = way.side || freeSide(L), along = way.along; input += "\n" + travelNote(pastEdges(L)[side], landPast(L, side, way.by)); opts = { ...opts, layer: L.id, target: side === "north" ? [along * L.w, 0] : side === "south" ? [along * L.w, L.h] : side === "west" ? [0, along * L.h] : [L.w, along * L.h], edge: { side, along, by: way.by || "" } }; } }
  left3d = !!(opts.edge || opts.journey || opts.layer && opts.layer !== G.lid && !String(opts.layer).startsWith(G.lid + " ›"));
  if (stage) { stopPicture(); drawSeq++; ctrl?.abort(); } // still drawing the last picture: drop it, go on with this
  const myCtrl = ctrl = new AbortController();
  stopSpeaking(); imagePause.set(true);
  setStage("story", `${label ? label + " - " : ""}the story AI is thinking…`);
  const f = front(); f.classList.remove(...MOTIONS); void f.offsetWidth; f.classList.add(opts.motion || "go-forward");
  const before = clone({ ...G, prev: null }), trip = opts.edge || opts.journey, far = opts.journey;
  let t;
  try { t = await askStory(input, myCtrl.signal); if (lastGen) { const m = `story AI ${lastGen.model}: ${lastGen.tokens} tokens in ${lastGen.secs} s${lastGen.load > 1 ? ` (${lastGen.load} s of it loading the model)` : ""}`; console.log(m); postLog(m); } }
  catch (e) { if (myCtrl.signal.aborted) return; failed(e); return; }
  if (myCtrl.signal.aborted) return;
  if (t.roll_needed?.needed && !trip && !/ROLL RESULT|PLAYER ROLL/.test(input)) return autoRoll(t.roll_needed, input, label, opts); // nothing happens until the dice fall
  let stale = false; // small AIs sometimes just repeat an old turn: on the road that would be the wrong place, so the game says it itself
  if (trip) { const A = far ? rootOf(curLayer()) : G.layers[opts.layer], to = far ? G.layers[far.to]?.name || far.name : pastEdges(A)[opts.edge.side], told = String(t.narration || "").trim(), land = far ? far.land : to ? areaAt(...stepTo(A, opts.edge.side))?.land : landPast(A, opts.edge.side, opts.edge.by), about = landInText(told); stale = !told || G.log.some(l => sameWords(l.text, told))
      || (land && land !== "?" && about && about !== land && !tellsOf(land, told)) // a walk through some other kind of country
      || Object.values(G.layers).some(l => isArea(l) && l !== A && l.name !== to && l.name.length > 3 && low(told).includes(low(l.name))); // ...or say you reached some other place you know
    if (stale) { t.narration = far ? `You travel ${far.dir} for ${far.span}${far.sea ? ", part of the way by ship" : ""}. ${landSeen(land, seededRng(mixSeed(G.seed, "seen", G.turn)))}${to ? ` You have reached ${to}.` : ""}` : `You leave ${A.name} behind${opts.edge.by ? ` by ${opts.edge.by}` : ""} and walk ${opts.edge.side}. ${to ? `Before long you reach ${to}.` : landSeen(land, seededRng(mixSeed(G.seed, "seen", G.turn))) || "Before long you reach a place you have never seen before."}`; t.scene_memory = `Just arrived from ${A.name}.`; t.things = []; t.status = G.status = ""; } }
  t.image_prompt = String(t.image_prompt || "").trim() || [t.place || G.place, t.scene_memory, (t.things || []).map(x => x.name).join(", ")].filter(Boolean).join(". "); // never draw from nothing
  G.prev = before; G.lastInput = { input, label, opts: { ...opts, retell: false } };
  const toChart = applyTurn(t, opts, label, input), game = G; G.toChart = toChart;
  saveGame();
  if (toChart) { // somewhere new: the AI draws up the whole of it before you go on
    if (toChart.kind === "area") left3d = true;
    setStage("chart", `charting ${toChart.name}…`);
    landFor(toChart, stale ? {} : t);
    const layer = await chartLayer(toChart, myCtrl.signal); if (G !== game) return; // another game was started meanwhile
    arrive(layer, toChart); if (myCtrl.signal.aborted) return;
  }
  left3d = false; if (trip) { const L = curLayer(); if (Object.values(G.layers).some(l => l !== L && low(l.name) === low(G.place)) || stale) G.place = L.name; if (stale) t.image_prompt = viewOf(L); const h = G.hist.at(-1); if (h) { h.level = G.lid; h.place = G.place; h.vers[h.v].prompt = t.image_prompt; } renderSheet(); }
  if (queued) { const q = queued; queued = null; setStage(null); act(...q); return; } // you already chose the next move: skip this picture
  if (!S.pics || !M?.image?.ready) { setStage(null); imagePause.set(false); if (G.turn % 5 === 0) autoSave(); return; } // pictures off: story and map only
  const seq = ++drawSeq;
  setStage("draw", "drawing what you see… (you can choose your next move)");
  try {
    if (G.lid !== before.lid) t.view = "new_place"; // went in or out: never the old picture again
    const from = before.base || before.image; // grown from the last freshly painted one, so it doesn't get smudgier every turn
    G.lastDraw = { prompt: t.image_prompt, view: t.view, init: from };
    const img = await draw(t.image_prompt, t.view, from, myCtrl.signal);
    if (seq !== drawSeq || myCtrl.signal.aborted) return;
    G.image = img; if (paintedFresh || !G.base) G.base = img; showImage(img); keepImage(img); saveGame();
    if (VIS() && G.things.length) {
      setStage("look", "finding the things you can click…");
      try { const placed = await locate(img, G.things, myCtrl.signal); if (seq === drawSeq) { G.things = stillThere(placed); renderPois(); renderInv(); saveGame(); } } catch (e) { console.warn("vision:", e.message); }
    }
  } catch (e) { if (!myCtrl.signal.aborted) failed(e); }
  finally {
    if (seq === drawSeq && !myCtrl.signal.aborted) { setStage(null); imagePause.set(false); iconsTick(); if (G.turn % 5 === 0) autoSave(); }
    if (queued && !stage) { const q = queued; queued = null; act(...q); }
  }
}
function arrive(layer, meta) { delete G.toChart; left3d = false; worldView = false; afterCharted(layer, meta); renderAll(); saveGame(); }
// what you see when you get somewhere, from its map (when the story has no picture of it)
// small AIs tell the same thing again with a word or two changed
const sameWords = (a, b) => { const W = s => new Set(low(s).match(/[a-z\u00c0-\uffff]{4,}/g) || []), A = W(a), B = W(b); let n = 0; for (const w of B) if (A.has(w)) n++; return Math.min(A.size, B.size) > 3 && n / Math.min(A.size, B.size) >= 0.6; };
const viewOf = L => `${L.name}${L.ground ? ", " + L.ground : ""}: ${L.features.filter(f => shownOnMap(f) && f.kind !== "wall").sort((a, b) => Math.hypot(a.x - L.you[0], a.y - L.you[1]) - Math.hypot(b.x - L.you[0], b.y - L.you[1])).slice(0, 6).map(f => f.name).join(", ")}, seen at eye level from a path, ${G.time_min % 1440 > 1200 || G.time_min % 1440 < 330 ? "night" : "daylight"}`;
const travelNote = (known, land) => `This works without a roll: they walk out of this area and reach ${known ? `${known}, where they have been before` : `the next place beyond it, somewhere new${land ? ` - ${landSays(land)}` : ""}`} this turn. now_in = "new_area", now_in_name = ${known ? `"${known}"` : "a new name of its own that fits this world"}; describe arriving there.`;
function failed(e) { console.warn(e); setStage(null); imagePause.set(false); front().classList.remove(...MOTIONS); sayNow(`Something went wrong: ${e.message}`); if (queued) { const q = queued; queued = null; act(...q); } }

// the AI asked for a roll: there is only one thing to do, so the game rolls at once and shows it
async function autoRoll(req, input, label, opts) {
  setStage("roll"); const s0 = drawSeq;
  const sides = Number(String(req.die).slice(1)) || 20, stat = STATS.includes(req.stat) ? req.stat : "";
  const m = stat ? statMod(stat) : 0, r = roll(sides), total = r + m;
  const ok = (sides === 20 && r === 20) || (!(sides === 20 && r === 1) && total >= req.difficulty);
  const text = `${req.die}${stat ? ` + ${stat}` : ""}: rolled ${r} ${sgn(m)} = ${total} vs ${req.difficulty} - ${ok ? "SUCCESS" : "FAILURE"}${sides === 20 && r === 20 ? " (natural 20!)" : sides === 20 && r === 1 ? " (natural 1!)" : ""}`;
  sayNow(`<span class="roll">🎲 ${esc(req.reason)}</span>`, label, true);
  $("rollOut").textContent = `🎲 ${text}`; postLog(`roll: ${text}`);
  await showDice(sides, r, `${stat ? stat + " " : ""}${r} ${sgn(m)} = ${total} vs ${req.difficulty} · ${ok ? "success" : "failure"}`, ok);
  if (drawSeq !== s0) return; // cancelled
  playSound([ok ? "success" : "failure"]);
  setStage(null);
  act(`ROLL RESULT for "${input}": ${text}. This outcome is decided by real dice - narrate exactly this ${ok ? "success" : "failure"} and its consequences.`,
    `${label || ""}  🎲 ${total} ${ok ? "✓" : "✗"}`, { ...opts, rolled: text });
}

function applyTurn(t, opts, label, input) {
  G.turn++;
  const min = opts.journey ? opts.journey.days * 1440 : Math.max(0.5, Math.min(24 * 60, Number(t.minutes_passed) || 1));
  const felt = live(G.char, t, { min, now: G.time_min + min, input: opts.edge || opts.journey || opts.start ? "" : input, journey: !!opts.journey, dry: rootOf(curLayer())?.land === "desert" }); // before anything lands in the bag: a hurt leg is no item
  G.place = t.place || G.place; const word = v => /^\s*(none|null|n\/a|nothing|unknown|undefined)\.?\s*$/i.test(v || "") ? "" : v || ""; G.memory = word(t.scene_memory) || G.memory; G.status = word(t.status);
  G.things = (t.things || []).slice(0, 8).map(x => ({ name: x.name, kind: KINDS.includes(x.kind) ? x.kind : "feature", x: clamp01(x.x), y: clamp01(x.y), stealable: !!x.stealable, weight_kg: Math.max(0, Number(x.weight_kg) || 0) }));
  handOver(t, opts); takeFromMap(t, opts); noteTaken(t, opts); G.things = stillThere(G.things);
  const toChart = moveOnMap(t, opts, input);
  if (VAGUE.test(G.place)) G.place = toChart?.name || curLayer()?.name || G.place;
  G.viewLid = G.lid; mapPan = [0, 0]; mapZoom = 1; if (G.turn > 1) worldView = false;
  const had = new Map(Object.entries(G.items).map(([n, i]) => [n, { ...i }]));
  syncInventory(changeInventory(t, opts, input));
  if (/\b(drop|put down|set down|throw away|leave behind)\b/i.test(input)) for (const l of t.lost || []) { const n = [...had.keys()].find(k => sameThing(k, l.name)), it = n && had.get(n); if (it && !G.items[n]) layDown(it, it.qty); }
  if (opts.steal) for (const i of Object.values(G.items)) if (!had.has(i.name)) i.stolen = true;
  if (opts.craft) learnRecipe(opts.craft, Object.values(G.items).filter(i => !had.has(i.name)));
  const c = G.char; c.hp = Math.max(0, Math.min(c.maxHp, c.hp + (Number(t.hp_change) || 0)));
  G.time_min += min;
  const lines = [];
  if (t.hp_change) lines.push(t.hp_change < 0 ? `❤ ${t.hp_change} HP` : `❤ +${t.hp_change} HP`);
  const xp = Math.max(0, Math.min(100, Number(t.xp_gain) || 0)); if (xp) { c.xp += xp; lines.push(`✨ +${xp} XP`); }
  lines.push(...felt);
  if (t.level_up || c.xp >= c.level * 100) lines.push(levelUp(t.stat_up));
  G.over = !!t.game_over || c.hp <= 0;
  if (c.hp <= 0) lines.push("💀 You have fallen.");
  G.log.push({ text: `${label || ""} → ${t.narration}`, turn: G.turn }); G.log = G.log.slice(-40);
  // the history of this moment (a retold turn becomes another version of the same moment)
  const ver = { narration: t.narration, extra: lines.join("  ·  "), prompt: t.image_prompt, view: t.view, rolled: opts.rolled || "", models: { story: LLM(), image: M?.image?.active || "", vision: VIS() }, imgs: [], at: Date.now() };
  if (opts.retell && retellEntry) { const e = retellEntry; retellEntry = null; e.vers.push(ver); e.v = e.vers.length - 1; G.hist.push(e); }
  else G.hist.push({ turn: G.turn, label: label || "", input, place: G.place, level: G.lid || "", clock: clock(), vers: [ver], v: 0 });
  sayTyped(t.narration, label, lines.length ? `  <span class="roll">${esc(lines.join("  ·  "))}</span>` : "");
  G.sound = { bg: t.background || G.sound?.bg || "none", bgDesc: t.background_describe || "", mood: t.music || G.sound?.mood || "calm", musDesc: t.music_describe || "" };
  playSound([...(t.sounds || []), ...(lines.some(l => l.startsWith("⬆")) ? ["level_up"] : []), ...(t.hp_change < 0 ? ["hurt"] : [])]);
  renderAll(); return toChart;
}
const where = (level, place) => { const l = level ? level.split(" › ") : []; if (place && l.at(-1)?.toLowerCase() !== String(place).toLowerCase()) l.push(place); return l.join(" › ") || "—"; };
const clamp01 = v => Math.max(0.04, Math.min(0.96, Number(v) || 0.5));
function levelUp(stat) {
  const c = G.char; c.level++; c.xp = Math.max(0, c.xp - (c.level - 1) * 100);
  const s = STATS.includes(stat) ? stat : STATS.slice().sort((a, b) => c.stats[a] - c.stats[b])[0];
  c.stats[s]++; const gain = Math.max(1, roll(8) + mod(c.stats.Endurance)); c.maxHp += gain; c.hp = c.maxHp;
  return `⬆ LEVEL ${c.level}! ${STAT_ICON[s]} ${s} +1, max HP +${gain}`;
}
async function keepImage(img, note = "") {
  const e = G.hist.at(-1); if (!e) return;
  const L = curLayer(); if (L && !e.at) e.at = { lid: L.id, x: L.you[0], y: L.you[1] }; // where on the map this was seen
  const id = `${G.seed}-${G.turn}-${Date.now()}`; await idb.put(id, img);
  e.vers[e.v].imgs.push({ id, model: M?.image?.active || "", at: Date.now(), note }); saveGame(); redrawMap();
}

// ------------------------------------------------------------------ the map's layers: an area, the buildings in it, their rooms, what lies under them…
// The first time you arrive somewhere, the story AI draws up the WHOLE of it at once, so it all exists before you explore it.
const LAYOUT_SCHEMA = { type: "object", properties: {
  name: { type: "string" }, kind: { type: "string", enum: ["area", "building", "room", "cave"] }, width_m: { type: "number" }, height_m: { type: "number" }, ground: { type: "string" },
  start: { type: "object", properties: { x: { type: "number" }, y: { type: "number" } }, required: ["x", "y"] },
  exits: { type: "array", items: { type: "object", properties: { name: { type: "string" }, side: { type: "string", enum: ["north", "south", "east", "west"] }, pos: { type: "number" } }, required: ["name", "side", "pos"] } },
  features: { type: "array", items: { type: "object", properties: { name: { type: "string" }, kind: { type: "string", enum: FEATURE_KINDS }, x: { type: "number" }, y: { type: "number" }, w: { type: "number" }, h: { type: "number" },
    enterable: { type: "boolean" }, hidden: { type: "boolean" }, note: { type: "string" } }, required: ["name", "kind", "x", "y", "w", "h", "enterable", "hidden", "note"] } },
  people: { type: "array", items: { type: "object", properties: { name: { type: "string" }, x: { type: "number" }, y: { type: "number" }, note: { type: "string" } }, required: ["name", "x", "y", "note"] } },
  items: { type: "array", items: { type: "object", properties: { name: { type: "string" }, emoji: { type: "string" }, x: { type: "number" }, y: { type: "number" }, stealable: { type: "boolean" }, weight_kg: { type: "number" } }, required: ["name", "emoji", "x", "y", "stealable", "weight_kg"] } } },
  required: ["name", "kind", "width_m", "height_m", "ground", "start", "features", "people", "items", "exits"] };
const LAYOUT_GUIDE = {
  area: "an OUTDOOR AREA, 60-200 m across. Lay out only what really belongs in this kind of place. Paths are long thin 'road' features, grass and flowers are 'field', bushes are 'tree'. 10-18 features.",
  building: "the INSIDE of a building. width_m/height_m = its footprint. Lay out its whole ground floor: every room (kind 'room', enterable, filling the floor plan without overlapping), corridors, the front door, stairs up/down (enterable, lead to another floor or a cellar), the big furniture. 7-14 features.",
  room: "the INSIDE of one room, 3-20 m across. Lay out every piece of furniture, container (chests, cupboards, barrels, shelves), door, window, fireplace. Maybe ONE secret: a hidden (hidden: true, kind 'secret', enterable) trapdoor, loose panel or passage leading somewhere (a cellar, a tunnel, a cave) - only if it fits. 5-12 features.",
  cave: "a CAVE, TUNNEL, CELLAR or other underground place, 8-150 m. Lay out its chambers (kind 'room'), passages (kind 'corridor'), rocks, water, things lying about, where it leads. 6-14 features.",
};
// the size a new area must have so it lies snugly beside its neighbours: as wide as its column, as high as its row
const tileSize = ([x, y]) => { const all = Object.values(G.layers).filter(l => l.world), m = (list, k) => list.length ? Math.max(...list.map(l => l[k])) : 0; return [m(all.filter(l => l.world[0] === x), "w"), m(all.filter(l => l.world[1] === y), "h")]; };
async function chartLayer(meta, signal) {
  const [tw, th] = meta.kind === "area" && meta.world ? tileSize(meta.world) : [0, 0], enough = meta.kind === "area" ? 5 : 2, usable = L => (L?.features || []).filter(f => num0(f.w) > 0 && num0(f.h) > 0).length;
  let L = null;
  for (let go = 0; go < 2 && usable(L) < enough && !signal.aborted; go++) { // an empty or broken plan: ask once more, then the game draws one itself
    try { let p = await askPlan(meta, tw, th, go, signal); if (meta.kind === "area") p = tidyArea(p, tw, th); if (meta.kind === "area" && !meta.land && !noCountry(S.world || "")) meta.land = landInName(p.name); if (usable(p) >= usable(L)) L = p; } catch (e) { if (signal.aborted) break; console.warn("map:", e); postLog(`map AI failed on ${meta.name}: ${e.message}`); }
  }
  if (meta.kind === "area" && meta.land) { // only what belongs in this kind of country, and enough of it (all of it, if the AI had no plan)
    if (usable(L) < enough) { postLog(`map of ${meta.name}: drawn by the game itself`); L = { name: L?.name || "", width_m: num0(L?.width_m) || tw || 120, height_m: num0(L?.height_m) || th || 90, ground: "", start: { x: 1, y: 1 }, people: L?.people || [], items: L?.items || [], exits: L?.exits || [], features: L?.features || [] }; }
    L = fitLand(L, meta.land, `${meta.name} ${meta.told || ""}`, seededRng(mixSeed(G.seed, "land", meta.id)));
  }
  else if (usable(L) < enough) { const r = seededRng(mixSeed(G.seed, "sketch", meta.id)), via = meta.parent && G.layers[meta.parent]?.features.find(f => f.id === meta.via), plain = meta.kind === "area" && noCountry(S.world || "") ? "building" : meta.kind, own = sketch(plain, tw || (via && meta.kind === "building" ? via.w : meta.kind === "area" ? 110 : meta.kind === "cave" ? 24 : 8), th || (via && meta.kind === "building" ? via.h : meta.kind === "area" ? 80 : meta.kind === "cave" ? 16 : 6), r);
    postLog(`map of ${meta.name}: drawn by the game itself`); L = L && num0(L.width_m) > 0 && num0(L.height_m) > 0 && meta.kind === "area" ? { ...L, features: [...sketch(plain, L.width_m, L.height_m, r).features, ...(L.features || [])] } : own; }
  if (meta.unnamed) { const nm = freeName([nameFor(L.name || "", meta.land)]); if (nm) meta.id = meta.name = nm; }
  if ((meta.side || meta.trip) && L.people) L.people = L.people.filter(p => !livesElsewhere(p.name, meta.name)); // small AIs put the same few people everywhere
  const made = makeLayer({ ...L, name: meta.name, kind: meta.kind }, meta); if (meta.land) made.land = meta.land; return made;
}
const livesElsewhere = (name, here) => Object.values(G.layers).some(l => isArea(l) && l.name !== here && (l.people || []).some(p => low(p.name) === low(name)));
async function askPlan(meta, tw, th, again, signal) {
  const kind = meta.kind, parent = meta.parent && G.layers[meta.parent], via = parent?.features.find(f => f.id === meta.via);
  const prompt = `Draw up the plan of ${meta.name} for a first-person adventure game: ${LAYOUT_GUIDE[kind]}
THE WORLD: ${S.world || "an open world"}
${meta.side ? `It is the next place over, just ${meta.side} of ${G.layers[meta.from].name}${meta.by ? ` (reached by "${meta.by}")` : ""}. The player walked in over its ${OPPOSITE[meta.side]} edge. Make it its own kind of place, different from ${G.layers[meta.from].name}${meta.unnamed ? ", and invent a proper name for it (name)" : ""}.
` : ""}${parent ? `It is inside / under ${parent.name} (${parent.kind})${via ? `, entered through "${via.name}" (${via.kind}${via.note ? ": " + via.note : ""}${kind === "building" ? `, outside size ${Math.round(via.w)}x${Math.round(via.h)} m` : ""})` : ""}.` : ""}
${meta.trip && meta.unnamed ? "Invent a proper name for it (name).\n" : ""}${kind === "area" && G.atlas && meta.world ? `WHERE IN THE WORLD: ${worldNote(G.atlas, meta.world).region}. Its people and names should fit that region.\n` : ""}${kind === "area" && meta.land ? `KIND OF PLACE: ${landSays(meta.land)}.${meta.land === "town" ? "" : " This is NOT a town: no inns, halls, shops, markets or houses unless named here."}
` : ""}THEMES FOR THIS PLACE (let them flavour names, details and layout): ${inspire(G.seed, "map", meta.id)}
RULES: a top-down plan in metres, north up: x goes east 0..width_m, y goes south 0..height_m. Every feature is a box x,y (top-left corner), w,h inside the plan. Big things first. The plan itself is the floor or ground: never list the floor, the outer walls or the sky as features. Names short and specific, invented to fit this world (what it is made of, who it belongs to). note: 0-6 words ("" if obvious). Keep it compact: no long text.
enterable: true for buildings${kind === "area" ? " (sizes: a cottage 8x6, a big building 20x14)" : ""}, rooms, doors and passages you can go into (not for stalls, furniture, trees). hidden: true only for secret things nobody would notice at first.
people: 0-6 who are here now (a name and a role, or a short description; invent fresh names), standing where they would be. items: 2-8 loose things lying about that could be taken (stealable if they belong to someone), not things inside containers.
exits: 1-4 ways out at the edges (side + pos 0..1 along that side): roads leaving the area, the door back outside, a passage onward.
${tw || th ? `SIZE: this area is exactly ${tw ? `width_m ${Math.round(tw)}` : ""}${tw && th ? " and " : ""}${th ? `height_m ${Math.round(th)}` : ""}. ` : ""}${kind === "area" ? "Spread things out over the whole area; buildings never overlap.\n" : ""}start: where the player is standing right now${parent ? " (just inside where they came in)" : ""}.`;
  const L = await chat({ model: LLM(), format: LAYOUT_SCHEMA, options: { ...(again ? { temperature: 0.6 } : { temperature: 0, top_k: 1 }), num_ctx: 8192, num_predict: 3200, seed: mixSeed(G.seed, "map", meta.id) + again }, messages: [{ role: "user", content: prompt }] }, signal);
  if (lastGen) postLog(`map AI ${lastGen.model}: charted ${meta.name}, ${lastGen.tokens} tokens in ${lastGen.secs} s`);
  if (kind === "building" && via && L.width_m > 0 && L.height_m > 0) { // the inside fills the building you saw from outside
    const sx = via.w / L.width_m, sy = via.h / L.height_m, sc = o => o && ({ ...o, x: num0(o.x) * sx, y: num0(o.y) * sy, ...(o.w != null ? { w: num0(o.w) * sx, h: num0(o.h) * sy } : {}) });
    Object.assign(L, { width_m: via.w, height_m: via.h, start: sc(L.start), features: (L.features || []).map(sc), people: (L.people || []).map(sc), items: (L.items || []).map(sc) });
  }
  return L;
}
const num0 = v => Number(v) || 0;
const KID = { area: "building", building: "room", room: "room", cave: "cave" };
function kindFor(f, parent) {
  if (!f) return parent ? KID[parent.kind] || "room" : "area";
  if (f.kind === "secret" || /trap|tunnel|cave|cellar|passage|crypt|sewer|mine|stairs down|vault/i.test(f.name + " " + f.note)) return "cave";
  if (f.kind === "building") return "building";
  return parent?.kind === "area" && f.kind !== "room" ? "building" : "room";
}
// The outdoors goes on forever: every area has a square on a world grid (G.layers[id].world), and past each of its four edges
// lies the next one - charted the first time you go there, the same place whenever you come back.
const isArea = L => !!L && !L.parent && L.kind === "area";
const areaAt = (x, y) => Object.values(G.layers).find(l => l.world && l.world[0] === x && l.world[1] === y);
function worldSpot(L) { // areas from older saves have no square yet: they start a corner of the world of their own
  if (!L.world) { const xs = Object.values(G.layers).filter(l => l.world).map(l => l.world[0]); L.world = [xs.length ? Math.max(...xs) + 1000 : 0, 0]; }
  return L.world;
}
const stepTo = (L, side) => worldSpot(L).map((v, i) => v + SIDES[side][i]);
const pastEdges = L => Object.fromEntries(Object.keys(SIDES).map(s => [s, areaAt(...stepTo(L, s))?.name || ""]));
const rootOf = L => { while (L?.parent && G.layers[L.parent]) L = G.layers[L.parent]; return L; };
const sideIn = text => (/\b(north|south|east|west)(?!-)(?:wards?|ern)?\b/i.exec(text || "") || [])[1]?.toLowerCase() || "";
const VAGUE = /^(the |a )?(somewhere( new| else)?|(new|next|unknown|unexplored) (area|place|region|land)|unknown|unexplored|not visited yet.*|same)$/i; // not a name
function freeName(names, side, from) { // a name nothing on the map has yet
  const taken = n => Object.values(G.layers).some(l => low(l.name) === low(n)) || !!G.layers[n];
  const clean = names.map(n => String(n || "").replace(/›/g, "-").trim().slice(0, 50)).filter(n => n && !VAGUE.test(n)), base = clean.find(n => !taken(n)); if (base || !from && !side) return base || "";
  const far = `${side ? side[0].toUpperCase() + side.slice(1) : "Out"} of ${(from?.name || "here").replace(/^((North|South|East|West|Out) of )+| \d+$/g, "")}`; let n = far; for (let i = 2; taken(n); i++) n = `${far} ${i}`; return n;
}
// what kind of country lies past that edge: what the way there is called, or else what the world has there (the same each time you ask)
const landPast = (A, side, by = "") => noCountry(S.world || "") ? "" : landInName(by) || (G.atlas ? landNear(stepTo(A, side), A.land, seededRng(mixSeed(G.seed, "country", ...stepTo(A, side)))) : "") || landBeyond(S.world || "", A.land || landInName(A.name), seededRng(mixSeed(G.seed, "country", ...stepTo(A, side))));
// the kind of place somewhere new is: its name says it best, then what was planned, then how the story describes it
function landFor(meta, t) {
  const told = `${t.narration || ""} ${t.image_prompt || ""}`; meta.told = told; if (meta.kind !== "area" || noCountry(S.world || "")) return;
  const n = meta.unnamed ? "" : landInName(meta.name); meta.land = meta.trip ? meta.land : meta.side ? n || meta.land || landInText(told) : n && n !== "road" ? n : landInText(told) || landInText(S.world) || n;
}
// the same from the map of the whole world: towns and old places stand in the middle of their square, wild country lies around them
const MARK_LAND = { ruins: "ruins", tower: "ruins", temple: "ruins", mine: "quarry", graveyard: "ruins", battlefield: "meadow" };
function landNear(tile, from, rnd) {
  const A = G.atlas, c = cellOf(A, tile), off = offCentre(A, tile), t = townAt(A, c), m = markAt(A, c); if (t && off <= (t.big ? 1 : 0)) return "town"; if (m && !off) return MARK_LAND[m.kind];
  return landIn(biomeAt(A, c), { river: riverAt(A, c), coast: [[0, 1], [1, 0], [0, -1], [-1, 0]].some(([x, y]) => biomeAt(A, [c[0] + x, c[1] + y]) === "~"), town: t && off <= 4 }, from, rnd);
}
// games from before there was a world map get one too; the story AI names it the first time you look at it
function ensureAtlas() {
  if (G.atlas || noCountry(S.world || "")) return; const L = areaAt(0, 0) || rootOf(curLayer()), land = L && (L.land && L.land !== "?" ? L.land : landInName(L.name)) || landInText(S.world);
  G.atlas = nameAtlas(makeAtlas(mixSeed(G.seed, "atlas"), S.world, land)); homeTown(L); saveGame();
}
// the town you start in is called on the big map what the story calls it
function homeTown(L) { if (!G.atlas || L?.land !== "town") return; const t = townAt(G.atlas, G.atlas.start), n = L?.name.replace(/\s+(town )?(gates?|square|market|cent(re|er)|crossroads|outskirts)$/i, "") || ""; if (t && n.length > 2 && !/^(the |an? )?(town|village|city|market|old|main|busy|medieval|central|north|south|east|west)\b/i.test(n) && !G.atlas.towns.some(x => x !== t && low(x.name) === low(n))) t.name = n; }
let naming = false;
async function nameWorld(signal) {
  const A = G.atlas, game = G, task = namingTask(A, S.world, inspire(G.seed, "atlas"));
  for (const go of [0, 1]) { // a second try if it left most of the form empty
    const got = await chat({ model: LLM(), format: task.schema, options: { temperature: 0.8, num_ctx: 8192, num_predict: 2600, seed: mixSeed(G.seed, "names" + (go || "")) }, messages: [{ role: "user", content: task.prompt }] }, signal);
    if (G !== game && G.atlas?.seed !== A.seed) return; nameAtlas(G.atlas, got); if (G.atlas.good > 0.5) break; }
  G.atlas.named = true; if (lastGen) postLog(`world map: named by ${lastGen.model} in ${lastGen.secs} s`);
}
async function openWorld() {
  if (!G?.atlas) return; worldView = true; $("mapTip").textContent = ""; mapPan = [0, 0]; mapZoom = 1; hover = null; redrawMap();
  if (G.atlas.named || naming || stage || !LLM()) return; naming = true; redrawMap(); try { await nameWorld(); if (G.turn) homeTown(areaAt(0, 0)); saveGame(); } catch (e) { console.warn("naming the world:", e.message); } naming = false; redrawMap();
}
const spanOf = d => d <= 0.5 ? "half a day" : d === 1 ? "a day" : `${d % 1 ? Math.floor(d) + "½" : d} days`;
function goWorld(h) { // travel to a far-off place on the world map: the days pass on the way
  const A = G.atlas, R = rootOf(curLayer()), from = cellOf(A, worldSpot(R)); if (!h.land) return; if (h.cell[0] === from[0] && h.cell[1] === from[1]) return setView(G.lid);
  const tile = tileOf(A, h.cell), known = G.layers[h.site?.id] || areaAt(...tile), j = journey(A, from, h.cell), place = known?.name || h.town?.name || h.mark?.name || "", land = known?.land || (h.town ? "town" : h.mark ? MARK_LAND[h.mark.kind] : mainLand[h.biome]), reg = h.region;
  const to = place ? `${place}${reg && !place.includes(reg.name) ? ` in ${reg.name}` : ""}` : `the ${BIOME[h.biome]} of ${reg?.name || "the far country"}`;
  choose(`set out on a long journey ${j.dir} to ${to}, about ${j.km} km${j.sea ? ", part of it by ship" : ""}; it takes ${spanOf(j.days)}. The journey works without a roll and is over this turn: they arrive. ${known ? `They have been in ${place} before.` : `They have never been there: ${landSays(land)}.`}${reg ? ` ${reg.name} is the home of ${reg.people}${reg.about ? " - " + reg.about : ""}.` : ""} now_in = "new_area", now_in_name = "${place || "a new name of its own that fits the region"}"; tell in a few words how the journey went, then describe arriving.`,
    `🧭 travel to ${to}: ${spanOf(j.days)}${j.sea ? ", by ship" : ""}`, { motion: "go-forward", journey: { ...j, to: known?.id || "", name: place, land, tile, span: spanOf(j.days) } });
}
// go over the edge of area A
function crossEdge(A, side, along, names, by = "") {
  const n = areaAt(...stepTo(A, side)); G.lid = A.id;
  if (n) { G.lid = n.id; comeIn(n, OPPOSITE[side], along); wayBack(n, OPPOSITE[side]); return null; }
  const own = freeName(names), nm = own || freeName([], side, A); // no name from the story: whoever draws the map names it
  return { id: nm, name: nm, kind: "area", parent: null, via: "", from: A.id, side, along, by, world: stepTo(A, side), unnamed: !own, land: landPast(A, side, by) };
}
const alongOf = (L, side, [x, y]) => side === "north" || side === "south" ? x / L.w : y / L.h;
const failedRoll = opts => /FAILURE/.test(opts.rolled || "");
// typed words that mean leaving this area: which edge ("" = whichever is free)
function leavingBy(L, input) {
  const typed = /(?:The player types|The player adds): "([^]*)"/.exec(input)?.[1] || ""; if (!typed) return null;
  const e = /\b(leave|exit|follow|cross|through|travel|out|past|along|down|over|by|via)\b/i.test(typed) && L.exits.find(e => e.name.length > 3 && low(typed).includes(low(e.name))); if (e) return { side: e.side, along: alongOf(L, e.side, [e.x, e.y]), by: e.name };
  const place = "(?:town|area|place|village|city|market|crossroads|forest|woods|region|island|map|here|jungle|valley|camp)", n = low(L.name).replace(/^the /, "").replace(/[^a-z0-9 ]/g, ".");
  if (new RegExp(`\\b(?:leave|exit)(?: (?:this|the))?(?: ${place}|$| (?:by|through|from|via|to|going|and|now|north|south|east|west)\\b)|\\b(?:leave|exit|out of|away from|beyond|past)(?: the)? ${n}\\b|\\b(?:get|go|head|walk|run|wander)(?: right)? (?:out|away|off)(?: of| from)?(?: (?:this|the))? ${place}|\\b(?:travel|journey)\\b|\\b(?:keep|carry on|continue) (?:going|walking|heading|travell?ing)\\b|\\b(?:beyond|past|off) the (?:edge|map|gates?|walls?|outskirts)\\b|\\b(?:unknown|unexplored|uncharted|another|new|next) (?:area|place|lands?|region|territory|town|village|country)\\b|\\binto the (?:unknown|wild)`, "i").test(typed)) return { side: sideIn(typed), along: 0.5, by: "" };
  return null;
}
// a path in the picture that is one of the ways out on the map
function pathOut(L, opts) { const p = opts.poi && G.things.find(x => x.name === opts.poi && x.kind === "path"), e = p && L.exits.find(e => sameThing(e.name, p.name)); return e ? { side: e.side, along: alongOf(L, e.side, [e.x, e.y]), by: e.name } : null; }
const freeSide = L => { const past = pastEdges(L), out = L.exits.map(e => e.side), all = Object.keys(SIDES).filter(s => !past[s]); return out.find(s => !past[s]) || all[0] || out[0] || "north"; };
const WILD = /\b(forest|woods?|woodland|jungle|roads?|trail|fields?|meadows?|hills?|mountains?|valley|shore|beach|coast|river|lake|swamp|marsh|moor|desert|village|town|city|district|quarter|plains?|island|harbou?r|docks|outskirts|countryside|wilderness)\b/i;
const HOUSE = /\b(hut|house|home|cottage|cabin|inn|shop|store|tavern|hall|temple|church|tower|castle|keep|barn|mill|station|ship|boat|room|cave|cellar|tent)\b/i;
// where this turn leaves you on the map; returns what still needs charting (or null)
function moveOnMap(t, opts, input = "") {
  let L = curLayer(); const j = opts.journey;
  if (j) { // a long journey on the world map: you get there, whatever words the story used
    if (G.layers[j.to]) { G.lid = j.to; return null; } const R = rootOf(L), own = freeName(j.name ? [j.name] : [t.now_in_name, t.place]), nm = own || freeName([], j.dir.split("-")[0], R);
    return { id: nm, name: nm, kind: "area", parent: null, via: "", from: R?.id || null, world: j.tile, unnamed: !own, land: j.land, trip: j.dir.split("-")[0] };
  }
  // you chose to go over an edge of the map: you get there, whatever words the story used (unless a roll went against you)
  const A = opts.edge && G.layers[opts.layer]; if (A && !failedRoll(opts) && !t.game_over) { moveTo(A, ...opts.target); return crossEdge(A, opts.edge.side, opts.edge.along, [t.now_in_name, t.place, opts.edge.by], opts.edge.by); }
  const name = String(t.now_in_name || "").trim();
  let go = t.now_in;
  if (!L) go = "new_area";
  else if (opts.target && !opts.edge && !opts.exit && (go === "new_area" || go === "left")) go = opts.enter ? "entered" : "same"; // you clicked something here: that is where you are, not some other place the story names
  else if (opts.exit && go === "new_area" && G.layers[name]) go = "same"; // out of this door, not to a place far away
  // "entered" the place you are already in: you are simply still there (and naming the place around it means you stepped out)
  if (L && !opts.enter && name && (go === "entered" || go === "new_area")) { if (low(name) === low(L.name)) go = "same"; else if (L.parent && low(name) === low(G.layers[L.parent]?.name)) go = "left"; }
  const leaving = isArea(L) && !opts.target && !opts.craft && (go === "same" || go === "new_area") && !failedRoll(opts) ? leavingBy(L, input) : null;
  if (go === "entered" && isArea(L) && !opts.enter && name && !findFeature(L, name) && WILD.test(name) && !HOUSE.test(name)) go = "new_area"; // the woods outside town aren't a room in it
  // you clicked something you can go into and the story says you went in (or doesn't say otherwise): you're inside
  const blocked = /\b(locked|barred|bolted|won't open|will not open|refuses?|refused|(?:can't|cannot|can not|couldn't|unable to) (?:get|go|enter|pass|open|leave|move|reach|cross|squeeze|be opened|budge|force|make it)|blocks? your|blocked|stops? you|turns? you away|too dark to)\b/i.test(t.narration || "");
  if (opts.enter && (opts.layer ?? G.lid) === G.lid && go === "same" && !blocked) go = "entered";
  // you clicked a place on another layer and the story went along with it
  if (opts.layer && opts.layer !== G.lid && G.layers[opts.layer] && (go !== "same" || t.at || !blocked)) { G.lid = opts.layer; L = curLayer(); go = opts.enter && !blocked && !failedRoll(opts) ? "entered" : "same"; }
  // a way out of a building, a room or a cave: back out the door, or on into what lies behind it
  let onward = "";
  if (opts.exit && L && L.id === opts.layer && go === "same" && !blocked && !failedRoll(opts)) { moveTo(L, ...opts.target); if (/\b(out|outside|outdoors|exit|front|main|street|yard|garden|back|entrance|surface|daylight|leave|way in)\b/i.test(opts.exit)) go = "left"; else { go = "entered"; onward = opts.exit; } }
  if (leaving && (go === "new_area" || !blocked)) { const side = leaving.side || freeSide(L); return crossEdge(L, side, leaving.along, [name, t.place, leaving.by], leaving.by); }
  if (go === "left" && L) {
    const p = L.parent && G.layers[L.parent];
    if (p) { const f = p.features.find(f => f.id === L.via); G.lid = p.id; if (f) moveTo(p, ...standBy(p, f.x + f.w / 2, f.y + f.h / 2, f)); L = p; go = "same"; }
    else go = "new_area";
  }
  if (go === "entered" && L) {
    if (onward && !name) t.now_in_name = onward;
    const f = onward ? null : (opts.enter && L.features.find(f => f.id === opts.enter)) || findFeature(L, name) || (name ? null : findFeature(L, t.at));
    if (f?.leadsTo && G.layers[f.leadsTo]) { moveTo(L, ...standBy(L, f.x + f.w / 2, f.y + f.h / 2, f)); G.lid = f.leadsTo; const c = curLayer(); moveTo(c, ...(c.entry || c.you)); return null; }
    const passage = f && ["door", "stairs", "secret"].includes(f.kind) && name && low(name) !== low(f.name);
    const nm = (passage ? name : f?.name) || onward || name || t.place || "Inside";
    const id = `${L.id} › ${nm}`;
    if (f) { moveTo(L, ...standBy(L, f.x + f.w / 2, f.y + f.h / 2, f)); f.revealed = true; }
    if (G.layers[id]) { G.lid = id; const c = curLayer(); moveTo(c, ...(c.entry || c.you)); return null; }
    return { id, name: nm, kind: kindFor(f, L), parent: L.id, via: f?.id || "" };
  }
  if (go === "new_area") {
    const nm = name || t.place || "Somewhere";
    if (G.layers[nm] && G.layers[nm] !== L) { G.lid = nm; return null; }
    const R = rootOf(L); if (!isArea(R)) return { id: nm, name: nm, kind: "area", parent: null, via: "", from: L?.id || null, world: Object.values(G.layers).some(l => l.world) ? null : [0, 0] };
    const said = sideIn(input), side = said || freeSide(R);
    return crossEdge(R, side, 0.5, [nm]);
  }
  // still here: walk to what you went to
  for (const r of t.revealed || []) { const f = findFeature(L, r); if (f) f.revealed = true; }
  // where you clicked wins: the story only decides when you typed where to go
  const clicked = opts.target && (opts.layer ?? G.lid) === G.lid;
  const there = clicked ? clickedOn(L, opts) : findAnything(L, t.at);
  if (there) moveTo(L, ...standBy(L, there.x, there.y, there.f));
  else if (clicked) moveTo(L, ...opts.target);
  return null;
}
function clickedOn(L, opts) { if (!opts.at) return null; const f = opts.fid && L.features.find(f => f.id === opts.fid); return f ? { x: f.x + f.w / 2, y: f.y + f.h / 2, f } : findAnything(L, opts.at, opts.target); }
function afterCharted(layer, meta) {
  if (meta.world) layer.world = meta.world; else if (isArea(layer)) worldSpot(layer);
  if (meta.trip) { layer.seen = {}; for (const p of [...layer.people, ...layer.items]) p.seen = false; comeIn(layer, OPPOSITE[meta.trip], 0.5); }
  if (meta.side) { layer.seen = {}; for (const p of [...layer.people, ...layer.items]) p.seen = false; comeIn(layer, OPPOSITE[meta.side], meta.along); wayBack(layer, OPPOSITE[meta.side]); } // you walk in where the last place ended
  layer.entry = [...layer.you];
  if (isArea(layer) && !Object.values(G.layers).some(isArea)) homeTown(layer);
  G.layers[layer.id] = layer; G.lid = layer.id; G.viewLid = layer.id;
  const via = meta.parent && G.layers[meta.parent]?.features.find(f => f.id === meta.via); if (via) via.leadsTo = layer.id;
  mapPan = [0, 0]; mapZoom = 1;
}
// you took something and it went well, but the story AI forgot to hand it over: the game does
function handOver(t, opts) {
  if (!opts.take || failedRoll(opts) || (t.gained || []).some(g => sameThing(g.name, opts.take) || low(g.name) === low(opts.take))) return;
  if (/\b(caught|catches|grabs? your (hand|wrist|arm)|slaps?|snatch(es)? it back|stops? you|before you can|(can't|cannot|can not|couldn't|unable to|fail to|don't) (take|pick|lift|reach|grab|steal|get)|leave it|too heavy|out of reach|locked)\b/i.test(t.narration || "")) return;
  const L = G.layers[opts.layer] || curLayer(), at = opts.target || L?.you || [0, 0], p = L?.items.filter(p => low(p.name) === low(opts.take)).sort((a, b) => Math.hypot(a.x - at[0], a.y - at[1]) - Math.hypot(b.x - at[0], b.y - at[1]))[0] || G.things.find(x => x.name === opts.take);
  t.gained = [...(t.gained || []), { name: opts.take, emoji: p?.emoji || "📦", qty: 1, weight_kg: p?.weight_kg || 0.1, note: "" }];
}
// things you picked up are no longer lying about on the map
function takeFromMap(t, opts) {
  if (!t.gained?.length) return;
  for (const L of new Set([G.layers[opts.layer], curLayer()])) if (L) for (const g of t.gained) {
    const at = opts.target && G.layers[opts.layer] === L ? opts.target : L.you, near = L.items.filter(p => sameThing(p.name, g.name) || opts.take && low(p.name) === low(opts.take)).sort((a, b) => Math.hypot(a.x - at[0], a.y - at[1]) - Math.hypot(b.x - at[0], b.y - at[1]))[0];
    if (near) { L.items.splice(L.items.indexOf(near), 1); if (near.dropped) Object.assign(g, near.dropped, { worn: !!g.worn }); } // your own thing comes back as it was
  }
}
// What you took stays taken: the story AI forgets and shows it again (in the next picture, the next room…), so the game keeps count.
const words = s => low(s).replace(/[^\p{L}\p{N} ]/gu, " ").split(/\s+/).filter(w => w && !/^(an?|the|some|of|your|small|old|single)$/.test(w));
function sameThing(a, b) { // "lantern" = "old brass lantern", but "golden key" isn't "rusty key" and "lantern oil" isn't "lantern"
  const x = words(a), y = words(b); if (!x.length || !y.length) return low(a) === low(b);
  return x.at(-1) === y.at(-1) && (x.every(w => y.includes(w)) || y.every(w => x.includes(w)));
}
const isMoney = n => /\b(coins?|penn(y|ies)|shillings?|crowns?|money|credits?|gold|silver)\b/i.test(n);
const closeBy = (a, b) => a === b || G.layers[a]?.parent === b || G.layers[b]?.parent === a || !!G.layers[a]?.parent && G.layers[a].parent === G.layers[b]?.parent;
function wasTaken(name, theirs) {
  return (G.taken || []).some(e => { const ago = G.turn - e.turn; if (!sameThing(e.name, name)) return false;
    if (e.lid === "*") return !theirs && !isMoney(name) && Object.keys(G.items).some(n => sameThing(n, e.name)); // what you started with is on you, not lying about
    if (isMoney(name)) return ago <= 6 && e.lid === G.lid;
    return (ago <= 6 || closeBy(e.lid, G.lid)) && (ago <= 15 || Object.keys(G.items).some(n => sameThing(n, e.name))); });
}
const stillThere = things => things.filter(x => x.kind === "person" || x.kind === "creature" || !wasTaken(x.name, x.stealable));
function noteTaken(t, opts) {
  if (opts.craft || !t.gained?.length || t.lost?.length) return; // bought or made: the stall may well have more
  G.taken = [...(G.taken || []), ...[...t.gained.map(g => g.name), ...(opts.take ? [opts.take] : [])].map(name => ({ name, lid: opts.start ? "*" : G.lid, turn: G.turn }))].slice(-80);
}
// ------------------------------------------------------------------ the ground: put things down and pick them up again, no turn needed
const droppedNear = () => { const L = curLayer(); return L ? L.items.filter(p => p.dropped && Math.hypot(p.x - L.you[0], p.y - L.you[1]) <= Math.max(3, L.cell * 1.5)) : []; };
// what lies within reach on the map (a coin on the table you stand at), as well as what the picture shows
const itemsNear = () => { const L = curLayer(); return L ? L.items.filter(p => p.seen && !p.dropped && Math.hypot(p.x - L.you[0], p.y - L.you[1]) <= Math.max(2, L.cell)) : []; };
const lying = name => { const p = itemsNear().find(p => p.name === name); return p ? { name: p.name, kind: "item", emoji: p.emoji, stealable: p.stealable, weight_kg: p.weight_kg, at: [p.x, p.y] } : G.things.find(t => t.name === name); };
const busyStory = () => ["story", "roll", "ask", "chart"].includes(stage);
function layDown(it, n) {
  const L = curLayer(); if (!L) return;
  const pile = droppedNear().find(p => p.name === it.name); G.taken = (G.taken || []).filter(e => !sameThing(e.name, it.name));
  if (pile) { pile.dropped.qty += n; return; }
  const a = L.items.length * 2.4, r = Math.min(1.5, L.cell * 0.8);
  L.items.push({ name: it.name, emoji: it.emoji, x: Math.max(0, Math.min(L.w, L.you[0] + Math.cos(a) * r)), y: Math.max(0, Math.min(L.h, L.you[1] + Math.sin(a) * r)), stealable: false, weight_kg: it.weight_kg, seen: true, dropped: { ...it, qty: n, worn: false } });
}
function putDown(name, one) {
  const it = G.items[name]; if (!it || busyStory()) return;
  const n = one ? 1 : it.qty; layDown(it, n); it.qty -= n;
  if (it.qty <= 0) { delete G.items[name]; G.slots = G.slots.map(s => s === name ? null : s); G.craft = G.craft.map(s => s === name ? null : s); }
  G.log.push({ text: `put the ${name}${n > 1 ? ` (${n})` : ""} down on the ground`, turn: G.turn }); redrawMap();
}
function pickBack(p, at) {
  const L = curLayer(), it = G.items[p.name]; if (busyStory()) return false;
  const kg = p.dropped.weight_kg * p.dropped.qty, room = Math.round((capacity() - load()) * 10) / 10;
  if (kg > room) { sayNow(`The ${p.name} weighs ${Math.round(kg * 10) / 10} kg - you can only carry ${Math.max(0, room)} kg more. Drop something first.`); return false; }
  L.items.splice(L.items.indexOf(p), 1);
  if (it) it.qty += p.dropped.qty; else { G.items[p.name] = { ...p.dropped }; toBag(p.name, at); }
  G.taken = [...(G.taken || []), { name: p.name, lid: G.lid, turn: G.turn }]; G.log.push({ text: `picked the ${p.name} up again`, turn: G.turn }); redrawMap(); return true;
}
const low = s => String(s || "").toLowerCase().trim();

// ------------------------------------------------------------------ inventory: the AI says what you have; you arrange it
// apply this turn's changes (gained / lost / changed) to what you have; returns the whole list for syncInventory
function changeInventory(t, opts = {}, input = "") {
  // the AI sometimes hands over something you already took once: you still have just the one
  const echo = g => !opts.take && !opts.craft && !t.lost?.length && !isMoney(g.name) && (G.taken || []).some(e => e.turn < G.turn && low(e.name) === low(g.name)) && !/\b(another|more|second|extra|next|buy|give|ask|make)\b/i.test(input)
    && !/restor|food|fruit|edible|drink|hunger|thirst|wood|stone|stick/i.test(`${g.name} ${g.note} ${g.stats}`); // a second coconut is fine, a second broken key isn't
  const list = Object.values(G.items).map(i => ({ ...i })), low = s => String(s || "").toLowerCase().trim();
  const find = name => list.find(i => low(i.name) === low(name)) || list.find(i => low(i.name).includes(low(name)) || low(name).includes(low(i.name)));
  for (const l of t.lost || []) { const it = find(l.name); if (!it) continue; const q = Number(l.qty) || 0;
    if (q > 0 && q < it.qty) it.qty -= q; else list.splice(list.indexOf(it), 1); }
  for (const c of t.changed || []) { const it = find(c.name); if (!it) continue; if (typeof c.worn === "boolean") it.worn = c.worn; if (Number.isFinite(Number(c.condition))) it.condition = Number(c.condition); }
  for (const g of t.gained || []) { const it = list.find(i => low(i.name) === low(g.name));
    if (it && echo(g)) continue;
    if (it) { it.qty += Math.max(1, Number(g.qty) || 1); if (g.worn) it.worn = true; } else list.push({ ...g }); }
  if (Array.isArray(t.inventory)) return t.inventory; // an AI that still sends the whole list
  return list;
}
function syncInventory(list) {
  const seen = new Set();
  for (const it of list.slice(0, 40)) {
    let name = String(it.name || "").trim(); if (!/\p{L}/u.test(name)) name = (String(it.note || "").split(/[,.;(]/)[0].trim().slice(0, 30)) || "thing " + (it.emoji || name); if (!name) continue; seen.add(name);
    const old = G.items[name];
    G.items[name] = { name, emoji: (/\p{Extended_Pictographic}/u.test(it.emoji || "") ? it.emoji : "") || old?.emoji || "📦", qty: Math.max(1, Number(it.qty) || 1), worn: !!it.worn, note: it.note || old?.note || "",
      weight_kg: Math.max(0, Number(it.weight_kg ?? old?.weight_kg) || 0), value: it.value ?? old?.value ?? "", stats: it.stats ?? old?.stats ?? "", condition: Math.max(0, Math.min(100, Number(it.condition ?? old?.condition ?? 100))),
      since: old?.since ?? G.turn, icon: old?.icon || false };
  }
  for (const n of Object.keys(G.items)) if (!seen.has(n)) delete G.items[n];
  const keep = n => n && G.items[n] && !G.items[n].worn ? n : null;
  G.craft = G.craft.map(keep); G.slots = G.slots.map(n => keep(n) && !G.craft.includes(n) ? n : null);
  for (const it of Object.values(G.items)) if (!it.worn && !G.slots.includes(it.name) && !G.craft.includes(it.name)) toBag(it.name);
}
function toBag(name, at = -1) { if (at >= 0 && !G.slots[at]) { G.slots[at] = name; return; } const i = G.slots.indexOf(null); if (i >= 0) G.slots[i] = name; else G.slots.push(name); }
// a picture for each thing you have kept for 3 moves (until then its emoji stands in)
const iconUrl = new Map();
function iconsTick() {
  if (!M?.image?.ready) return;
  for (const it of Object.values(G.items)) {
    if (iconUrl.has(it.name) || G.turn - it.since < 3) continue;
    iconUrl.set(it.name, null);
    iconFor(it.name, it.note).then(u => { if (u) { iconUrl.set(it.name, u); if (G.items[it.name]) G.items[it.name].icon = true; renderInv(); } });
  }
}
const thingEmoji = t => t.emoji || ({ item: "📦", person: "🧑", creature: "🐾", container: "🧰", door: "🚪", building: "🏠", path: "🥾", feature: "✨" })[t.kind] || "✨";
const onGround = name => droppedNear().find(p => p.name === name)?.dropped;
function picOf(name, box) { const it = box === "ground" ? onGround(name) : G.items[name]; if (it) return iconUrl.get(name) ? `<img src="${iconUrl.get(name)}" draggable="false">` : esc(it.emoji); const g = lying(name); return g ? thingEmoji(g) : ""; }
function slotHtml(name, box, i) {
  const it = name && (box === "ground" ? onGround(name) : G.items[name]), g = !it && name ? lying(name) : null;
  if (!it && !g) return `<div class="slot" data-box="${box}" data-i="${i}"></div>`;
  return `<div class="slot full${g?.stealable || it?.stolen ? " steal" : ""}" data-box="${box}" data-i="${i}" data-name="${esc(name)}">${picOf(name, box)}${it && it.qty > 1 ? `<span class="q">${it.qty}</span>` : ""}</div>`;
}
const groundThings = () => { const mine = droppedNear().map(p => p.name); for (const p of itemsNear()) if (!mine.includes(p.name)) mine.push(p.name); return [...mine, ...G.things.filter(t => ["item", "container"].includes(t.kind) && !mine.some(n => sameThing(n, t.name))).map(t => t.name)]; };
function renderInv() {
  if (!G) return;
  const worn = Object.values(G.items).filter(i => i.worn).map(i => i.name);
  const pad = (list, n) => [...list, ...Array(Math.max(0, n - list.length)).fill(null)];
  $("wornList").innerHTML = pad(worn, 4).map((n, i) => slotHtml(n, "worn", i)).join(""); $("wornBig").innerHTML = pad(worn, 8).map((n, i) => slotHtml(n, "worn", i)).join("");
  $("carry").innerHTML = G.slots.slice(0, 18).map((n, i) => slotHtml(n, "carry", i)).join("");
  $("carryBig").innerHTML = G.slots.map((n, i) => slotHtml(n, "carry", i)).join("");
  $("ground").innerHTML = pad(groundThings(), 6).map((n, i) => slotHtml(n, "ground", i)).join(""); $("groundBig").innerHTML = pad(groundThings(), 9).map((n, i) => slotHtml(n, "ground", i)).join("");
  const l = load(), cap = capacity();
  $("loadBar").style.width = Math.min(100, 100 * l / cap) + "%"; $("loadBar").parentElement.classList.toggle("over", l > cap);
  $("loadText").textContent = `Load ${l} / ${cap} kg${l > cap ? " - too heavy!" : ""}`; $("loadBig").textContent = `(${l} / ${cap} kg)`;
  renderCraft();
}

// dragging: the thing itself follows the pointer. Rearranging your bag and the crafting grid is yours alone;
// wearing, dropping, picking up and taking are actions (taking what belongs to someone always asks first).
let drag = null;
addEventListener("pointerdown", ev => {
  const s = ev.target.closest?.(".slot.full"); if (!s || ev.button !== 0 || !G) return;
  drag = { el: s, box: s.dataset.box, i: +s.dataset.i, name: s.dataset.name, x: ev.clientX, y: ev.clientY, on: false }; ev.preventDefault();
});
addEventListener("pointermove", ev => {
  if (!drag) return tipFor(ev);
  if (!drag.on) {
    if (Math.hypot(ev.clientX - drag.x, ev.clientY - drag.y) < 5) return;
    drag.on = true; $("tip").classList.add("hidden");
    const gh = document.createElement("div"); gh.id = "dragGhost"; gh.innerHTML = picOf(drag.name, drag.box); document.body.appendChild(gh);
    drag.el.classList.add("lifted"); document.body.classList.add("dragging");
  }
  const gh = $("dragGhost"); gh.style.left = ev.clientX + "px"; gh.style.top = ev.clientY + "px";
  document.querySelectorAll(".slot.over").forEach(x => x.classList.remove("over"));
  document.elementFromPoint(ev.clientX, ev.clientY)?.closest(".slot")?.classList.add("over");
});
addEventListener("pointerup", ev => {
  if (!drag) return; const d = drag; drag = null;
  $("dragGhost")?.remove(); document.body.classList.remove("dragging"); d.el.classList.remove("lifted");
  document.querySelectorAll(".slot.over").forEach(x => x.classList.remove("over"));
  if (!d.on) return;
  const at = document.elementFromPoint(ev.clientX, ev.clientY), s = at?.closest(".slot"), box = s?.dataset.box || at?.closest("[data-box]")?.dataset.box;
  if (box) dropThing(d, box, s ? +s.dataset.i : -1, ev.shiftKey);
});
function dropThing(d, to, i, one) {
  const n = d.name, g = lying(n), spot = g?.at ? { layer: G.lid, target: g.at, at: n } : {}, it = G.items[n], mine = d.box === "ground" && droppedNear().find(p => p.name === n);
  if (mine && to === "ground") return;
  if (mine) { if (pickBack(mine, to === "carry" ? i : -1) && to === "worn") choose(`put on / wear the ${n}`, `👕 wear ${n}`, { motion: "go-wait" }); }
  else
  if (d.box === "carry" && to === "carry") { if (i < 0) return; [G.slots[d.i], G.slots[i]] = [G.slots[i], G.slots[d.i]]; }
  else if ((d.box === "carry" || d.box === "craft") && to === "craft") { // moves into the grid: never in two places
    if (i < 0) i = G.craft.indexOf(null); if (i < 0) return;
    const other = G.craft[i]; G.craft[i] = n;
    if (d.box === "craft") G.craft[d.i] = other; else G.slots[d.i] = other;
  }
  else if (d.box === "craft" && to === "carry") { const other = i >= 0 ? G.slots[i] : null; G.craft[d.i] = other; if (i >= 0) G.slots[i] = n; else toBag(n); }
  else if (d.box === "ground" && (to === "carry" || to === "craft")) {
    const room = Math.round((capacity() - load()) * 10) / 10;
    if (g?.weight_kg > room) { sayNow(`The ${n} weighs about ${g.weight_kg} kg - you can only carry ${Math.max(0, room)} kg more. Drop something first.`); return; }
    if (g?.stealable) choose(`take the ${n} without paying or asking (it belongs to someone else - this is stealing)`, `🖐 steal ${n}`, { ...spot, motion: "go-forward", steal: true, take: n });
    else choose(`pick up the ${n}`, `✋ pick up ${n}`, { ...spot, motion: "go-forward", take: n });
  }
  else if (to === "worn" && d.box !== "worn" && d.box !== "ground") choose(`put on / wear the ${n}`, `👕 wear ${n}`, { motion: "go-wait" });
  else if (to === "worn" && d.box === "ground") choose(g?.stealable ? `take the ${n} (it belongs to someone else - stealing) and put it on` : `pick up the ${n} and put it on`, `👕 ${n}`, { ...spot, motion: "go-forward", steal: !!g?.stealable, take: n });
  else if (d.box === "worn" && to === "carry") choose(`take off the ${n} and carry it`, `take off ${n}`, { motion: "go-wait" });
  else if (to === "ground" && it) { if (curLayer()) putDown(n, one); else choose(`drop the ${n} here`, `⬇ drop ${n}`, { motion: "go-wait" }); }
  saveGame(); renderInv();
}
function tipFor(ev) {
  const s = ev.target.closest?.(".slot.full"), tip = $("tip");
  if (!s) { tip.classList.add("hidden"); return; }
  const it = s.dataset.box === "ground" ? onGround(s.dataset.name) : G.items[s.dataset.name], g = lying(s.dataset.name);
  tip.innerHTML = it ? `<b>${esc(it.name)}</b>${it.stolen ? ` <span style="color:#ff6b60">stolen</span>` : ""}${it.qty > 1 ? ` ×${it.qty}` : ""}${it.note ? `<br>${esc(it.note)}` : ""}<br><span class="st">⚖ ${it.weight_kg} kg${it.qty > 1 ? ` each` : ""}${it.value ? ` · 💰 ${esc(it.value)}` : ""} · ${it.condition}% condition${it.stats ? `<br>${esc(it.stats)}` : ""}</span>`
    : `<b>${esc(g?.name)}</b><br><span class="st">⚖ about ${g?.weight_kg ?? "?"} kg</span>${g?.stealable ? `<br><span class="bad">Belongs to someone: taking it is stealing</span>` : ""}`;
  tip.style.left = ev.clientX + 14 + "px"; tip.style.top = ev.clientY + 12 + "px"; tip.classList.remove("hidden");
}
$("invOpen").onclick = () => { $("invWin").classList.remove("hidden"); renderInv(); };
$("invClose").onclick = () => $("invWin").classList.add("hidden");
$("invWin").addEventListener("mousedown", ev => { if (ev.target === $("invWin")) $("invWin").classList.add("hidden"); });

// ------------------------------------------------------------------ crafting, as in the survival games: a 2×2 grid, "what to make", learned recipes
const RKEY = "dream_recipes";
const recipes = () => JSON.parse(localStorage.getItem(RKEY) || "[]");
const craftKey = names => names.map(n => n.toLowerCase().trim()).sort().join(" + ");
function learnRecipe(c, made) {
  if (!made.length) return;
  const all = recipes().filter(r => !(r.key === c.key && r.outputs[0]?.name === made[0].name));
  all.unshift({ key: c.key, inputs: c.inputs, want: c.want, outputs: made.map(i => ({ name: i.name, emoji: i.emoji })), world: S.preset });
  localStorage.setItem(RKEY, JSON.stringify(all.slice(0, 80)));
  postLog(`learned recipe: ${c.inputs.join(" + ")} -> ${made.map(i => i.name).join(", ")}`);
}
function renderCraft() {
  const parts = G.craft.filter(Boolean), known = parts.length ? recipes().find(r => r.key === craftKey(parts)) : null;
  for (const id of ["craftSmall", "craftBig"]) {
    const el = $(id), want = el.querySelector(".craftWant")?.value || "", bookOpen = el.querySelector(".book") && !el.querySelector(".book").classList.contains("hidden");
    el.innerHTML = `<div class="craft-row"><div class="slots craft" data-box="craft">${G.craft.map((n, i) => slotHtml(n, "craft", i)).join("")}</div><span class="arrow">➜</span>
      <div class="craft-out" title="${known ? "Made before: " + esc(known.outputs.map(o => o.name).join(", ")) : "What comes out is up to the story"}">${known ? esc(known.outputs[0].emoji) : "?"}</div></div>
      <div class="craft-ctl"><input class="craftWant" placeholder="what to make (optional)" value="${esc(want)}"><button class="go craftGo">🔨 Craft</button><button class="craftClear">Clear</button><button class="craftBook">📖 Recipes</button></div>
      <div class="book${bookOpen ? "" : " hidden"}">${bookHtml()}</div>`;
  }
}
function bookHtml() {
  const list = recipes(); if (!list.length) return "<i>Nothing learned yet: things you craft are remembered here.</i>";
  const have = new Set(Object.keys(G.items).map(n => n.toLowerCase()));
  return list.map((r, i) => { const miss = r.inputs.filter(n => !have.has(n.toLowerCase()));
    return `<div data-r="${i}" class="${miss.length ? "missing" : ""}" title="${miss.length ? "You need: " + esc(miss.join(", ")) : "Click to put these in the grid"}">${esc(r.outputs.map(o => o.emoji + " " + o.name).join(", "))} ← ${esc(r.inputs.join(" + "))}</div>`; }).join("");
}
document.addEventListener("click", ev => {
  const area = ev.target.closest(".craft-area"); if (!area || !G) return;
  if (ev.target.closest(".craftClear")) { for (const n of G.craft) if (n) toBag(n); G.craft = [null, null, null, null]; saveGame(); renderInv(); }
  else if (ev.target.closest(".craftBook")) { area.querySelector(".book").classList.toggle("hidden"); }
  else if (ev.target.closest(".book [data-r]")) {
    const r = recipes()[+ev.target.closest("[data-r]").dataset.r]; if (!r) return;
    for (const n of G.craft) if (n) toBag(n); G.craft = [null, null, null, null];
    r.inputs.forEach((want, i) => { const n = Object.keys(G.items).find(k => k.toLowerCase() === want.toLowerCase() && !G.items[k].worn); if (n && i < 4) { G.slots = G.slots.map(s => s === n ? null : s); G.craft[i] = n; } });
    area.querySelector(".craftWant").value = r.want || r.outputs[0].name; const w = area.querySelector(".craftWant").value; renderInv(); document.querySelectorAll(".craftWant").forEach(x => x.value = w);
  }
  else if (ev.target.closest(".craftGo")) {
    const parts = G.craft.filter(Boolean); if (!parts.length) { sayNow("Drag things from your bag into the crafting squares first."); return; }
    const want = area.querySelector(".craftWant").value.trim(), key = craftKey(parts), known = recipes().find(r => r.key === key && (!want || r.outputs.some(o => o.name.toLowerCase().includes(want.toLowerCase()))));
    choose(`craft: make ${want ? "a " + want : "something useful"} from the ${parts.join(", the ")} (crafting with my hands - only these things are used, they are right here)${known ? `. Last time these made: ${known.outputs.map(o => o.name).join(", ")}` : ""}`,
      `🔨 craft ${want || parts.join(" + ")}`, { motion: "go-wait", craft: { key, inputs: parts, want } });
    $("invWin").classList.add("hidden");
  }
});

// ------------------------------------------------------------------ choosing what to do: click, (type), ✓
let pending = null; // { input, label, opts }
function choose(input, label, opts = {}) {
  if (!G?.turn) { startGame(); return; }
  if (["story", "roll", "ask", "chart"].includes(stage)) return;
  pending = { input, label, opts };
  const typed = $("cmdInput").value.trim();
  if (!S.needAccept && !typed && !opts.steal && !opts.journey) return submit(); // a journey of days always asks first
  showAccept();
  $("submit").classList.remove("hidden"); renderPois(); redrawMap();
}
function showAccept() {
  if (!pending) return;
  const v = $("cmdInput").value.trim(), steal = pending.opts.steal;
  $("acceptText").innerHTML = `${esc(pending.label)}${v ? `<br><small>+ “${esc(v)}”</small>` : ""}${steal ? `<div class="warn">This is stealing. If you're caught there will be consequences.</div>` : ""}`;
  $("accept").classList.toggle("steal", !!steal);
  $("accept").classList.toggle("hidden", !(S.needAccept || steal || pending.opts.journey));
}
function clearPending() { pending = null; $("accept").classList.add("hidden"); $("submit").classList.toggle("hidden", !$("cmdInput").value.trim()); renderPois(); redrawMap(); }
let playerRoll = null;
function submit() {
  if (["story", "roll", "ask", "chart"].includes(stage)) return;
  const typed = $("cmdInput").value.trim();
  if (!pending && !typed) return;
  if (!G?.turn) { startGame(); return; }
  if (asking && typed && !pending) { $("cmdInput").value = ""; clearPending(); ask(typed); return; }
  let input = pending ? pending.input : "", label = pending ? pending.label : `“${typed}”`;
  if (typed) { input = input ? `${input}. The player adds: "${typed}"` : `The player types: "${typed}"`; if (pending) label += ` + “${typed}”`; }
  if (playerRoll) { input += `\nPLAYER ROLL: ${playerRoll.text}`; label += `  🎲${playerRoll.total}`; playerRoll = null; $("rollChip").classList.add("hidden"); }
  const opts = pending?.opts || { motion: "go-wait" };
  $("cmdInput").value = ""; setAsk(false); clearPending();
  act(input, label, opts); // locks the box at once
}
$("cmd").addEventListener("submit", ev => { ev.preventDefault(); submit(); });
$("acceptYes").onclick = submit;
$("acceptNo").onclick = clearPending;
$("cmdInput").addEventListener("input", () => {
  const v = $("cmdInput").value.trim();
  $("submit").classList.toggle("hidden", !v && !pending);
  if (!askTouched) setAsk(/\?\s*$/.test(v)); // a question mark: ask the story instead of doing
  if (pending) showAccept();
});
$("cancel").onclick = () => {
  if (pending || $("cmdInput").value) { $("cmdInput").value = ""; clearPending(); if (!stage) return; }
  if (stage) { const wasStory = stage === "story" || stage === "ask"; ctrl?.abort(); stopPicture(); drawSeq++; queued = null; setStage(null); imagePause.set(false); front().classList.remove(...MOTIONS);
    sayNow(wasStory ? "Cancelled - nothing happened." : "Picture cancelled (the story went on). Use ↻ in the model menu to draw it."); postLog("action cancelled"); }
};
// questions to the story (no time passes)
let asking = false, askTouched = false;
function setAsk(on) { asking = on; $("mode").textContent = on ? "Ask ?" : "Do"; $("mode").classList.toggle("ask", on); }
$("mode").onclick = () => { askTouched = true; setAsk(!asking); };
async function ask(q) {
  if (!LLM()) return sayNow("No story AI yet: choose one in ⚙.");
  const drawing = stage === "draw" || stage === "look"; if (stage && !drawing) return sayNow("Wait for this turn to finish, then ask.");
  const spin = on => { $("storyLoad").classList.toggle("hidden", !on); $("story").classList.toggle("stale", on); $("storyLoadText").textContent = "the story AI is answering…"; };
  const c = new AbortController(); if (drawing) spin(true); else { ctrl = c; setStage("ask"); }
  const end = () => { if (stage === "ask") setStage(null); else spin(false); };
  try { const a = await askQuestion(q, c.signal); end(); sayTyped(a.answer, `❓ ${q}`, "", "ans"); G.log.push({ text: `asked "${q}" → ${a.answer}`, turn: G.turn }); saveGame(); }
  catch (e) { end(); if (!c.signal.aborted) sayNow(`Couldn't answer: ${e.message}`); }
  finally { askTouched = false; }
}
// ------------------------------------------------------------------ the picture's rings
function renderPois() {
  const box = $("pois"); box.innerHTML = "";
  const img = front(); if (in3d() || !G?.things?.length || !img.naturalWidth || stage === "story" || stage === "draw") return;
  const r = $("top").getBoundingClientRect(), k = Math.min(r.width / img.naturalWidth, r.height / img.naturalHeight);
  const w = img.naturalWidth * k, h = img.naturalHeight * k, x0 = (r.width - w) / 2, y0 = (r.height - h) / 2;
  for (const t of G.things) {
    const d = document.createElement("div"); d.className = `poi ${t.kind}${t.stealable ? " steal" : ""}${pending?.opts?.poi === t.name ? " sel" : ""}`;
    d.style.left = x0 + t.x * w + "px"; d.style.top = y0 + t.y * h + "px";
    d.innerHTML = `<span>${esc(t.name)}${t.stealable ? " - belongs to someone" : ""}</span>`;
    d.onclick = ev => { ev.stopPropagation(); choose(verbFor(t), `${thingEmoji(t)} ${t.name}`, { poi: t.name, take: t.kind === "item" ? t.name : null, steal: t.stealable && t.kind === "item", motion: t.x < 0.35 ? "go-left" : t.x > 0.65 ? "go-right" : "go-forward" }); };
    box.appendChild(d);
  }
}
const verbFor = t => ({ item: t.stealable ? `take the ${t.name} without paying or asking (it belongs to someone else - this is stealing)` : `pick up the ${t.name}`,
  person: `go up to the ${t.name} and talk to them`, creature: `carefully approach the ${t.name}`, container: `open the ${t.name} and look inside`,
  door: `open the ${t.name} and go through`, building: `go into the ${t.name}`, path: `follow the ${t.name}` })[t.kind] || `go to the ${t.name} and look at it closely`;
$("top").addEventListener("click", ev => {
  if (in3d()) { if (ev.target.closest(".frame")) set3D(false); return; } // the small picture: back to the big one
  if (ev.target.closest(".poi, #accept, #view3d, #enter3d")) return;
  if (!G?.turn) return startGame();
  const img = front(); if (!img.naturalWidth || stage === "story") return;
  const r = img.getBoundingClientRect(), k = Math.min(r.width / img.naturalWidth, r.height / img.naturalHeight);
  const w = img.naturalWidth * k, h = img.naturalHeight * k, x = (ev.clientX - r.left - (r.width - w) / 2) / w, y = (ev.clientY - r.top - (r.height - h) / 2) / h;
  if (x < 0 || x > 1 || y < 0 || y > 1) return;
  const where = x < 0.36 ? "left" : x > 0.64 ? "right" : "centre", vert = y < 0.36 ? "upper" : y > 0.66 ? "lower" : "middle";
  choose(`go to and look closely at whatever is at the ${vert} ${where} of the view`, `🔎 the ${vert} ${where}`, { motion: where === "left" ? "go-left" : where === "right" ? "go-right" : "go-forward" });
});

// ------------------------------------------------------------------ the map: a grid of the place you're in. Click a square, a building, a person or a way out
// to go there; drag to look around, wheel to zoom. ◀ ▶ (top left) step out to the places around this one and back in.
let worldView = false; // the map of the whole world instead of the place you are in
let mapView = null, hover = null, mapPan = [0, 0], mapZoom = 1, mapDrag = null;
const viewLayer = () => G.layers[G.viewLid] || curLayer();
const parentOf = id => G.layers[id]?.parent ?? null;
function childToward(id) { // the layer one step in from id on the way to where you are (or the last one you looked at)
  for (let c = G.lid; c; c = parentOf(c)) if (parentOf(c) === id) return c;
  return G.layers[id]?.lastChild && G.layers[G.layers[id].lastChild] ? G.layers[id].lastChild : null;
}
function setView(id) { if (!G.layers[id]) return; worldView = false; $("mapTip").textContent = ""; const p = parentOf(G.viewLid); if (id === p && G.viewLid) G.layers[id].lastChild = G.viewLid; G.viewLid = id; mapPan = [0, 0]; mapZoom = 1; hover = null; redrawMap(); }
function redrawWorld() {
  const A = G.atlas, cur = rootOf(curLayer()), you = cur ? cellOf(A, worldSpot(cur)) : null, sites = new Map();
  for (const L of Object.values(G.layers).filter(isArea)) { const cell = cellOf(A, worldSpot(L)), here = !!you && cell[0] === you[0] && cell[1] === you[1]; if (!sites.has(cell.join()) || L === cur) sites.set(cell.join(), { id: L.id, name: L.name, cell, here }); }
  mapView = drawWorld($("map"), A, { pan: mapPan, zoom: mapZoom, hover, sites: [...sites.values()], you, target: pending?.opts?.journey ? cellOf(A, pending.opts.journey.tile) : null });
  for (const id of ["mapUp", "mapAll"]) $(id).classList.add("hidden"); $("mapIn").classList.toggle("hidden", !cur); if (cur) $("mapIn").querySelector("span").textContent = cur.name;
  $("mapHere").classList.toggle("hidden", !mapPan[0] && !mapPan[1] && mapZoom === 1); $("mapTitle").textContent = `${A.name}${naming ? " - naming the lands…" : ""}`;
  renderPins(null); sync3D();
}
function redrawMap() {
  if (!G) return;
  if (worldView && G.atlas) return redrawWorld();
  const L = viewLayer(), here = !!L && L.id === G.lid;
  if (!L) { const c = $("map"), g = c.getContext("2d"); g.clearRect(0, 0, c.width, c.height); }
  let t = pending?.opts?.target && (pending.opts.layer ?? G.lid) === L?.id ? pending.opts.target : null, tiles = null, me = null, inside = !here;
  // on an outer layer, "you" are at the thing you went into
  let shown = L;
  if (L && !here) { let c = G.lid; while (c && parentOf(c) !== L.id) c = parentOf(c); const f = c && G.layers[c].via && L.features.find(f => f.id === G.layers[c].via);
    shown = { ...L, you: f ? [f.x + f.w / 2, f.y + f.h / 2] : L.you }; }
  if (isArea(L)) { // outdoors: every place you have explored, joined up, with you wherever you are in it
    const areas = Object.values(G.layers).filter(isArea); areas.forEach(worldSpot); tiles = worldAround(L, areas); shown = L;
    const cur = curLayer(), R = rootOf(cur), my = tiles.find(x => x.L === R); inside = cur !== R;
    if (my) { let c = G.lid; while (c && parentOf(c) && parentOf(c) !== R.id) c = parentOf(c); const f = inside && R.features.find(f => f.id === G.layers[c]?.via), p = f ? [f.x + f.w / 2, f.y + f.h / 2] : R.you; me = [p[0] + my.dx, p[1] + my.dy]; }
    const goal = pending?.opts?.target && tiles.find(x => x.L.id === (pending.opts.layer ?? G.lid)); if (goal) t = [pending.opts.target[0] + goal.dx, pending.opts.target[1] + goal.dy];
  }
  mapView = L ? drawLayer($("map"), shown, { hover, target: t, pan: mapPan, zoom: mapZoom, here: !inside, facing: here && in3d() ? room3d.yaw : null, tiles, me, whole: !!S.wholeMap, past: (A, side) => pastEdges(A)[side] }) : null;
  $("mapAll").classList.toggle("hidden", !tiles || tiles.length < 3); $("mapAll").textContent = S.wholeMap ? "🔍 Closer" : "🗺 All explored";
  const p = L && parentOf(L.id), c = L && childToward(L.id);
  const up = p ? G.layers[p].name : isArea(L) && G.atlas ? `🌍 ${G.atlas.name}` : ""; $("mapUp").classList.toggle("hidden", !up); $("mapUp").querySelector("span").textContent = up;
  $("mapIn").classList.toggle("hidden", !c); if (c) $("mapIn").querySelector("span").textContent = G.layers[c].name;
  $("mapHere").classList.toggle("hidden", !L || here && !mapPan[0] && !mapPan[1] && mapZoom === 1);
  $("mapTitle").textContent = L ? `${L.name}${here ? "" : " (you're not here)"}` : "";
  renderPins(L, tiles, me || shown?.you); sync3D();
}

// ------------------------------------------------------------------ pictures of where you have been, pinned to the map
let pinKey = "", pinGroups = [];
const thumbs = new Map(), picture = async id => { if (!thumbs.has(id)) thumbs.set(id, await idb.get(id) || ""); return thumbs.get(id); };
function spotOn(L, e) { // where on this layer a moment belongs (inside a building: on the building)
  let id = e.at?.lid ?? e.level; if (!G.layers[id]) return null;
  if (id === L.id) return e.at ? [e.at.x, e.at.y] : L.entry || L.you;
  while (id && parentOf(id) !== L.id) id = parentOf(id);
  const f = id && L.features.find(f => f.id === G.layers[id].via); return f ? [f.x + f.w / 2, f.y + f.h / 2, G.layers[id].name] : null;
}
function renderPins(L, tiles, mine) {
  const box = $("mapPins"), on = S.pins !== false; $("pinBtn").classList.toggle("off", !on);
  if (!L || !on || !mapView) { box.innerHTML = ""; pinKey = ""; pinGroups = []; $("pinBtn").classList.toggle("hidden", !L); return; }
  $("pinBtn").classList.remove("hidden"); box.style.height = $("map").clientHeight + "px";
  const groups = [];
  for (const [i, e] of G.hist.entries()) {
    if (!e.vers.some(v => v.imgs.length)) continue;
    const tile = tiles?.find(x => x.L === rootOf(G.layers[e.at?.lid ?? e.level])); if (tiles && !tile) continue;
    const p = spotOn(tile?.L || L, e); if (!p) continue; const s = mapView.toScreen(p[0] + (tile?.dx || 0), p[1] + (tile?.dy || 0));
    const near = groups.find(g => Math.hypot(g.s[0] - s[0], g.s[1] - s[1]) < 46); // close together: one pin with a count
    if (near) { near.list.push(i); near.p = p; near.s = s; } else groups.push({ s, p, list: [i] });
  }
  const key = L.id + "|" + groups.map(g => g.list.map(i => i + ":" + lastPic(G.hist[i])?.id).join(",")).join("|");
  if (key !== pinKey) {
    pinKey = key; box.innerHTML = "";
    groups.forEach((g, n) => { const e = G.hist[g.list.at(-1)], b = document.createElement("button"); b.className = "pin"; b.type = "button";
      b.innerHTML = `<img alt="">${g.list.length > 1 ? `<i>${g.list.length}</i>` : ""}<span>${esc(g.p[2] || e.place || "here")}</span>`;
      picture(lastPic(e).id).then(u => { if (u) b.querySelector("img").src = u; else b.classList.add("gone"); });
      b.onclick = () => openVisits(pinGroups[n]?.list || g.list); box.appendChild(b); });
  }
  pinGroups = groups;
  const me = mapView.toScreen(...mine);
  groups.forEach((g, n) => { const b = box.children[n]; b.style.left = g.s[0] + "px"; const under = g.s[1] < 118, by = Math.hypot(g.s[0] - me[0], g.s[1] - me[1]) < 24; // no room above: hang it below
    b.classList.toggle("under", under); b.style.top = g.s[1] + (under ? (by ? 12 : 4) : by ? -22 : -4) + "px"; });
}
const lastPic = e => e.vers[e.v]?.imgs.at(-1) || e.vers.flatMap(v => v.imgs).at(-1);
$("pinBtn").onclick = () => { S.pins = S.pins === false; saveSettings(); redrawMap(); };
// the viewer: every picture from one spot, newest first shown; arrows to step through, and a way back there
let visits = null;
function openVisits(list) { visits = { list, i: list.length - 1 }; $("visitWin").classList.remove("hidden"); showVisit(); }
async function showVisit() {
  const e = G.hist[visits.list[visits.i]], v = e.vers[e.v], many = visits.list.length > 1, L = G.layers[e.at?.lid];
  $("visitTitle").textContent = where(e.at?.lid || e.level, e.place); $("visitWhen").textContent = `turn ${e.turn} · ${e.clock}${many ? ` · picture ${visits.i + 1} of ${visits.list.length}` : ""}`;
  $("visitText").textContent = v.narration;
  $("visitPrev").classList.toggle("hidden", !many); $("visitNext").classList.toggle("hidden", !many);
  const cur = curLayer(), here = L && cur && L.id === cur.id && Math.hypot(e.at.x - cur.you[0], e.at.y - cur.you[1]) < 1;
  $("visitGo").classList.toggle("hidden", !L || G.over); $("visitGo").disabled = here; $("visitGo").textContent = here ? "You are here" : "🥾 Go back there";
  $("visitImg").src = await picture(lastPic(e).id);
  const st = $("visitStrip"); st.classList.toggle("hidden", !many);
  if (st.dataset.k !== visits.list.join()) { st.dataset.k = visits.list.join(); st.innerHTML = ""; visits.list.forEach((h, k) => { const im = document.createElement("img"); picture(lastPic(G.hist[h]).id).then(u => im.src = u); im.onclick = () => { visits.i = k; showVisit(); }; st.appendChild(im); }); }
  [...st.children].forEach((im, k) => im.classList.toggle("on", k === visits.i)); st.children[visits.i]?.scrollIntoView({ block: "nearest", inline: "center" });
}
const closeVisits = () => { $("visitWin").classList.add("hidden"); $("visitStrip").dataset.k = ""; visits = null; };
const stepVisit = d => { if (!visits) return; visits.i = (visits.i + d + visits.list.length) % visits.list.length; showVisit(); };
$("visitPrev").onclick = () => stepVisit(-1); $("visitNext").onclick = () => stepVisit(1); $("visitClose").onclick = closeVisits;
$("visitWin").addEventListener("mousedown", ev => { if (ev.target === $("visitWin")) closeVisits(); });
addEventListener("keydown", ev => { if (!visits) return; if (ev.key === "Escape") closeVisits(); if (ev.key === "ArrowLeft") stepVisit(-1); if (ev.key === "ArrowRight") stepVisit(1); });
$("visitGo").onclick = () => {
  const e = G.hist[visits.list[visits.i]], L = G.layers[e.at.lid], same = L.id === G.lid; closeVisits(); if (!same) setView(L.id);
  choose(`${same ? "" : `leave ${G.place} and `}go back to ${e.place || L.name}${same ? "" : ` in ${L.name}`}, where I was before`, `🥾 back to ${e.place || L.name}`, { layer: L.id, target: [e.at.x, e.at.y], motion: "go-forward" });
};
$("mapUp").onclick = () => parentOf(G.viewLid) ? setView(parentOf(G.viewLid)) : openWorld();
$("mapIn").onclick = () => setView(worldView ? rootOf(curLayer()).id : childToward(G.viewLid));
$("mapHere").onclick = () => { if (!worldView) return setView(G.lid); mapPan = [0, 0]; mapZoom = 1; redrawMap(); };
$("mapAll").onclick = () => { S.wholeMap = !S.wholeMap; saveSettings(); mapPan = [0, 0]; mapZoom = 1; redrawMap(); };
const spotKey = h => h?.world ? `w${h.cell}${h.site?.id || ""}` : h ? [h.L?.id, h.b, h.e?.name, h.p?.name, h.p?.x, h.f?.id, h.f ? "" : h.cell].join("|") : "";
const mapHit = ev => { const r = $("map").getBoundingClientRect(); return mapView?.hit(ev.clientX - r.left, ev.clientY - r.top) || null; };
$("map").addEventListener("pointerdown", ev => { if (ev.button !== 0) return; mapDrag = { x: ev.clientX, y: ev.clientY, pan: [...mapPan], moved: false }; try { $("map").setPointerCapture(ev.pointerId); } catch {} });
const dropMap = () => { mapDrag = null; $("map").classList.remove("panning"); };
for (const n of ["pointercancel", "lostpointercapture"]) $("map").addEventListener(n, dropMap);
addEventListener("pointerup", ev => { if (ev.target !== $("map")) dropMap(); }); addEventListener("blur", dropMap);
$("map").addEventListener("pointermove", ev => {
  if (!G) return;
  if (mapDrag && !(ev.buttons & 1)) dropMap(); // the button came up somewhere we never heard of it
  if (mapDrag) { const dx = ev.clientX - mapDrag.x, dy = ev.clientY - mapDrag.y;
    if (mapDrag.moved || Math.hypot(dx, dy) > 4) { mapDrag.moved = true; $("map").classList.add("panning"); mapPan = [mapDrag.pan[0] + dx, mapDrag.pan[1] + dy]; redrawMap(); return; } }
  if (worldView) { const h = mapHit(ev); $("mapTip").textContent = worldTip(h); if (spotKey(h) !== spotKey(hover)) { hover = h; redrawMap(); } return; }
  const h = mapHit(ev), L = h?.L || viewLayer(), far = isArea(L) && L !== curLayer();
  $("mapTip").textContent = !h ? "Drag to look around · wheel to zoom" : h.b || h.e && isArea(L) ? travelTip(L, h.b || h.e.side, h.e) : h.e ? `Leave by ${h.e.name}` : h.p ? (h.p.emoji ? `Go to the ${h.p.name}` : `Go over to ${h.p.name}`) + (far ? ` in ${L.name}` : "")
    : h.f ? `${h.f.enterable ? "Go into" : "Go to"} ${h.f.name}${h.f.note ? " - " + h.f.note : ""}${far ? ` in ${L.name}` : ""}` : far ? `Go back to ${L.name}` : `Walk ${compass(L.you, [h.x, h.y]).dir}, ${compass(L.you, [h.x, h.y]).dist} m${h.road ? " along " + h.road.name : ""}`;
  if (spotKey(h) !== spotKey(hover)) { hover = h; redrawMap(); }
});
$("map").addEventListener("pointerup", ev => { const d = mapDrag; dropMap(); if (d && !d.moved) mapClick(ev); });
$("map").addEventListener("mouseleave", () => { hover = null; $("mapTip").textContent = ""; redrawMap(); });
$("map").addEventListener("wheel", ev => {
  ev.preventDefault(); if (!G) return;
  const r = $("map").getBoundingClientRect(), f = Math.exp(-ev.deltaY * 0.0015), z = Math.max(worldView ? 0.8 : isArea(viewLayer()) ? 0.15 : 0.5, Math.min(worldView ? 16 : 12, mapZoom * f)), q = z / mapZoom;
  const sx = ev.clientX - r.left - r.width / 2, sy = ev.clientY - r.top - r.height / 2;
  mapPan = [sx - (sx - mapPan[0]) * q, sy - (sy - mapPan[1]) * q]; mapZoom = z; redrawMap();
}, { passive: false });
function travelTip(L, side, e) { const n = pastEdges(L)[side]; return `${e ? e.name + ": " : ""}${n ? `Go ${side} to ${n}` : `Travel ${side} into the unknown`}`; }
function worldTip(h) {
  if (!h) return "Drag to look around · wheel to come closer"; const A = G.atlas, name = h.site?.name || h.town?.name || h.mark?.name, R = h.region; if (h.biome === "~") return "The open sea"; if (h.biome === "L") return A.lakes.map(l => [l.name, Math.hypot(l.x - h.cell[0], l.y - h.cell[1])]).sort((a, b) => a[1] - b[1])[0]?.[0] || "A lake";
  const cur = rootOf(curLayer()), from = cur && cellOf(A, worldSpot(cur)), j = from && journey(A, from, h.cell), here = from && from[0] === h.cell[0] && from[1] === h.cell[1];
  return `${name ? name + " · " : ""}${R ? `${R.name}, home of ${R.people}` : ""} · ${BIOME[h.biome]}${here ? " · you are here" : j ? ` · ${j.km} km ${j.dir}, ${spanOf(j.days)}` : ""}`;
}
function mapClick(ev) {
  if (!G?.turn) return startGame();
  if (worldView) { const h = mapHit(ev); if (h) goWorld(h); return; }
  const h = mapHit(ev), L = h?.L || viewLayer(); if (h && L) goTo(h, L);
}
function goTo(h, L) { // h: a way out, a person or thing, something on the map, or a square (from the map or the 3D view)
  const here = L.id === G.lid, opts = { layer: L.id, target: [h.x, h.y] }, c = here ? compass(L.you, [h.x, h.y]) : null;
  opts.motion = c && /west/.test(c.dir) ? "go-left" : c && /east/.test(c.dir) ? "go-right" : "go-forward";
  const away = here ? "" : `leave ${G.place}, go back to ${L.name} and `;
  if (isArea(L) && (h.b || h.e)) { // over the edge, to the place next door
    const side = h.b || h.e.side, n = pastEdges(L)[side], by = h.e?.name || "";
    return choose(`${away}leave ${L.name} going ${side}${by ? ` by ${by}` : ""} and keep on until the next place. ${travelNote(n, landPast(L, side, by))}`,
      `🧭 ${side} ${n ? `to ${n}` : by ? `by ${by}` : "into the unknown"}`, { ...opts, motion: side === "west" ? "go-left" : side === "east" ? "go-right" : "go-forward", edge: { side, along: alongOf(L, side, [h.x, h.y]), by } });
  }
  if (h.e) return choose(`${away}leave ${L.name} by ${h.e.name}`, `🗺 ${h.e.name}`, { ...opts, exit: h.e.name });
  if (h.p && !h.p.emoji) return choose(`${away}walk over to ${h.p.name} and talk to them`, `🗺 ${h.p.name}`, { ...opts, at: h.p.name });
  if (h.p) return choose(`${away}walk over to the ${h.p.name} and pick it up`, `🗺 ${h.p.name}`, { ...opts, at: h.p.name, take: h.p.name, steal: h.p.stealable });
  if (h.f) { const f = h.f, verb = f.enterable ? "go into" : f.kind === "container" ? "go to and open" : f.kind === "stall" ? "go to and look over" : "walk to";
    return choose(`${away}${verb} the ${f.name}`, `🗺 ${f.name}`, { ...opts, at: f.name, fid: f.id, enter: f.enterable ? f.id : null }); }
  if (!here) return choose(`${away}walk over there`, `🗺 back to ${L.name}`, opts);
  choose(`walk ${c.dir} about ${c.dist} m${h.road ? " along the " + h.road.name : ""} and see what is there`, `🗺 ${c.dir}, ${c.dist} m`, opts);
}
addEventListener("resize", () => { redrawMap(); renderPois(); });

// ------------------------------------------------------------------ the 3D view of the room you are in, built from its map. You walk about freely;
// clicking a thing there is the same as clicking it on the map. Outdoors there is only the picture.
let room3d = null, loading3d = false, no3d = "", walkMap = 0;
const indoors = () => { const L = curLayer(); return !!L && L.kind !== "area"; };
let left3d = false; // on your way out: the room you were in is closed at once, not when the next place is ready
const in3d = () => !!(S.view3d && room3d && !no3d && !left3d && indoors());
function sync3D() {
  const can = indoors() && !no3d, b = $("view3d"); b.classList.toggle("hidden", !can);
  b.textContent = loading3d ? "building the room…" : S.view3d ? "🖼 Picture" : "🧊 Walk around in 3D";
  if (can && S.view3d && !room3d) load3D();
  const on = in3d(), wait = on && busyStory(); $("top").classList.toggle("in3d", on); $("top").classList.toggle("wait3d", wait);
  if (wait) $("wait3dText").textContent = stage === "chart" ? $("mapLoadText").textContent : stage === "roll" ? "the dice are rolling…" : $("storyLoadText").textContent;
  if (!on) { if (room3d?.on) { room3d.on = false; room3d.hide(); $("tip3d").textContent = ""; $("enter3d").classList.add("hidden"); renderPois(); } return; }
  const L = curLayer(), first = !room3d.on; room3d.on = true; if (first) $("pois").innerHTML = "";
  const last = G.lastInput?.opts, near = last?.at && findAnything(L, last.at);
  try { room3d.show(L, { about: S.world, time: G.time_min % 1440, icon: n => iconUrl.get(n) || null, lookAt: near ? [near.x, near.y] : null,
    paused: () => !!visits || ["invWin", "histWin", "saveWin", "visitWin"].some(id => !$(id).classList.contains("hidden")), lost: () => fail3D(new Error("the graphics card dropped the 3D view")) }); } catch (e) { return fail3D(e); }
  enterHint();
}
function fail3D(e) { console.warn("3D view:", e); postLog(`3D view: ${e.message}`); no3d = e.message; $("top").classList.remove("in3d"); $("view3d").classList.add("hidden"); renderPois(); }
async function load3D() {
  if (loading3d) return; loading3d = true; $("view3d").textContent = "building the room…";
  try {
    const m = await import("./dreamroom3d.js");
    room3d = m.createRoom3D({ host: $("top"), canWalk: () => !busyStory(), onLock: lock3d,
      onPick: h => { const L = curLayer(), was = pending?.opts; if (room3d.locked && was && pick3d === (h.e || h.p || h.f)) return submit(); pick3d = h.e || h.p || h.f; if (h.f) h.f = L.features.find(f => f.id === h.f.id) || h.f; goTo(h, L); },
      onHover: (h, far) => { $("tip3d").textContent = !h ? "" : h.floor ? "" : h.e ? `Leave by ${h.e.name}` : h.p ? (h.p.emoji ? `${h.p.stealable ? "🖐 Steal" : "✋ Pick up"} ${h.p.name}` : `💬 Talk to ${h.p.name}`) : `${h.f.enterable ? "Go into" : h.f.kind === "container" ? "Open" : "Go to"} ${h.f.name}${h.f.note ? " - " + h.f.note : ""}`; $("tip3d").classList.toggle("steal", !!h?.p?.stealable); },
      onWalk: (x, y, yaw, nudge) => { const L = curLayer(); if (!L || busyStory() && !nudge) return; moveTo(L, x, y); if (!nudge) L.facing = yaw; clearTimeout(walkMap); walkMap = setTimeout(() => { redrawMap(); renderInv(); saveGame(); }, 120); } });
  } catch (e) { fail3D(e); }
  loading3d = false; sync3D(); redrawMap();
}
// the mouse is held by the 3D view: E says yes (or goes in), Q says no, Escape gives the mouse back
let pick3d = null;
function lock3d(on) { $("top").classList.toggle("locked3d", on); $("keys3d").textContent = on ? "WASD to walk · Shift to run · click to use · Esc to free the mouse" : "click to look around with the mouse · drag to look · WASD to walk"; }
addEventListener("keydown", ev => { if (!room3d?.locked || ev.ctrlKey || ev.altKey || ev.metaKey) return; const k = ev.key.toLowerCase();
  if (k === "e" || k === "enter") { ev.preventDefault(); if (pending) submit(); else if (!$("enter3d").classList.contains("hidden")) $("enter3d").click(); } else if (k === "q" && pending) { ev.preventDefault(); clearPending(); } });
function set3D(on) { S.view3d = on; saveSettings(); if (!on) $("top").classList.remove("in3d"); redrawMap(); renderPois(); if (in3d()) room3d.canvas.focus({ preventScroll: true }); }
$("view3d").onclick = ev => { ev.stopPropagation(); set3D(!S.view3d); };
// standing in a room that has a map of its own: offer to go in for a closer look
let enterRoom = null;
function enterHint() {
  const L = curLayer(), [x, y] = L.you; enterRoom = L.features.filter(f => f.kind === "room" && f.enterable && shownOnMap(f) && x > f.x && x < f.x + f.w && y > f.y && y < f.y + f.h).sort((a, b) => a.w * a.h - b.w * b.h)[0] || null;
  $("enter3d").classList.toggle("hidden", !enterRoom || !!pending || busyStory()); if (enterRoom) $("enter3d").textContent = `⤵ Look around ${enterRoom.name} properly`;
}
const shownOnMap = f => !f.hidden || f.revealed;
$("enter3d").onclick = ev => { ev.stopPropagation(); if (enterRoom) goTo({ f: enterRoom, x: enterRoom.x + enterRoom.w / 2, y: enterRoom.y + enterRoom.h / 2 }, curLayer()); };

// ------------------------------------------------------------------ dice tray and abilities: roll for your next action
for (const n of [4, 6, 8, 10, 12, 20, 100]) { const b = document.createElement("button"); b.textContent = "d" + n; b.title = `Roll a ${n}-sided die for your next action`; b.onclick = () => playerDie(n); $("dice").appendChild(b); }
function playerDie(n, stat) {
  if (!G) return;
  const r = roll(n), m = stat ? statMod(stat) : 0, total = r + m;
  const nat = n === 20 && r === 20 ? " (natural 20!)" : n === 20 && r === 1 ? " (natural 1!)" : "";
  const text = stat ? `${stat} check: d${n} rolled ${r} ${sgn(m)} = ${total}${nat}` : `d${n} rolled ${r}${nat}`;
  $("rollOut").textContent = `🎲 ${text}`;
  playerRoll = { text, total }; $("rollChip").textContent = `🎲 ${total} ✕`; $("rollChip").classList.remove("hidden");
  $("submit").classList.remove("hidden"); postLog(`dice: ${text}`);
  showDice(n, r, stat ? `${stat} ${r} ${sgn(m)} = ${total}` : `d${n}`, nat ? r === 20 : null);
}
$("rollChip").onclick = () => { playerRoll = null; $("rollChip").classList.add("hidden"); };
// fold any part of the sheet by clicking its heading
const folds = JSON.parse(localStorage.getItem("dream_fold") || "{}");
for (const sec of document.querySelectorAll(".fold")) {
  sec.classList.toggle("closed", !!folds[sec.dataset.fold]);
  sec.querySelector("h4").addEventListener("click", ev => { if (ev.target.closest("button")) return; sec.classList.toggle("closed"); folds[sec.dataset.fold] = sec.classList.contains("closed"); localStorage.setItem("dream_fold", JSON.stringify(folds)); });
}

// ------------------------------------------------------------------ the story text: typed out quickly, and read aloud
let typing = null;
function sayNow(html, you, raw) { finishTyping(); $("narr").innerHTML = (you ? `<span class="you">${esc(you)}</span>` : "") + (raw ? html : esc(html || "")); }
function sayTyped(text, you, extraHtml = "", cls = "") {
  finishTyping(); narrate(text);
  const el = $("narr"); el.innerHTML = (you ? `<span class="you">${esc(you)}</span>` : "") + `<span class="${cls}"></span><span class="caret"></span>`;
  const span = el.querySelector(`span:not(.you):not(.caret)`), cps = Number(S.typeSpeed) || 0;
  const done = () => { span.textContent = text; el.querySelector(".caret")?.remove(); if (extraHtml) span.insertAdjacentHTML("afterend", extraHtml); typing = null; };
  if (!cps) return done();
  let i = 0, last = performance.now();
  typing = { done, timer: setInterval(() => { const now = performance.now(); i = Math.min(text.length, i + Math.max(1, Math.round((now - last) * cps / 1000))); last = now;
    span.textContent = text.slice(0, i); el.scrollTop = el.scrollHeight; if (i >= text.length) { clearInterval(typing.timer); done(); } }, 16) };
}
function finishTyping() { if (typing) { clearInterval(typing.timer); typing.done(); } }
$("narr").addEventListener("click", () => { if (typing) return finishTyping(); if (lastSaid && voiceEngine() !== "off") narrate(lastSaid); }); // click the story again to hear it again

// the narrator: a deep, slow, old British storyteller
const NARRATOR = { voice: "bm_george", playback: 0.86, deep: true, rate: 0.95, sysVoice: /George|Ryan|Thomas|Oliver|Alfie|Elliot|Brian|UK|United Kingdom/i, pitch: 0.55, maxMs: 40000 };
let lastSaid = "";
function narrate(text) { lastSaid = text; $("story").classList.add("said"); if (voiceEngine() !== "off") { stopSpeaking(); speak(text, NARRATOR); } }
configureVoice("dream_voice", "system");
onSpeaking(duckForVoice); // music and sounds step back while the storyteller talks
onVoiceStatus(s => { $("voiceNote").textContent = s; });
function voiceUi() { const e = voiceEngine(); $("voiceSel").value = e; $("voiceBtn").textContent = e === "off" ? "🔇" : "🔊"; $("voiceBtn").classList.toggle("off", e === "off"); $("story").classList.toggle("replay", e !== "off");
  $("voiceNote").textContent = e === "kokoro" ? "AI voice: the deep old British storyteller." : e === "system" ? "Using a Windows voice. ★ The AI voice sounds far better (90 MB, downloaded once)." : ""; }
$("voiceSel").onchange = async () => { const e = await setVoiceEngine($("voiceSel").value); if (e !== "off") S.voiceLast = e; saveSettings(); voiceUi(); if (e !== "off") narrate("Well met, traveller. Your tale awaits."); };
$("voiceBtn").onclick = async () => { const e = voiceEngine() === "off" ? await setVoiceEngine(S.voiceLast || "system") : (stopSpeaking(), await setVoiceEngine("off")); if (e !== "off") S.voiceLast = e; saveSettings(); voiceUi(); };
voiceUi();

// ------------------------------------------------------------------ drawing the screens
function showImage(src) {
  const a = front(), b = a === $("frameA") ? $("frameB") : $("frameA");
  b.classList.remove(...MOTIONS);
  b.onload = () => { b.classList.add("show"); a.classList.remove("show"); setTimeout(() => a.classList.remove(...MOTIONS), 700); renderPois(); };
  b.src = src; $("empty").classList.add("hidden");
}
const healsIn = m => m > 2880 ? `${Math.round(m / 1440)} days` : `${Math.max(1, Math.round(m / 60))} hours`;
// older saves kept hurt legs in the bag: they become injuries
function mendBody() { if (!G) return; body(G.char); for (const n of Object.keys(G.items)) if (isAilment(n)) { hurt(G.char, n, "", G.time_min); delete G.items[n]; G.slots = G.slots.map(s => s === n ? null : s); G.craft = G.craft.map(s => s === n ? null : s); } }
function renderSheet() {
  if (!G) return;
  const c = G.char;
  $("charName").textContent = c.name; $("charLevel").textContent = `level ${c.level}`;
  $("hpBar").style.width = `${100 * c.hp / c.maxHp}%`; $("hpText").textContent = `HP ${c.hp} / ${c.maxHp}`;
  body(c);
  for (const k of Object.keys(NEEDS)) { $(k + "Bar").style.width = `${c[k]}%`; $(k + "Text").textContent = `${NEEDS[k][0]} ${Math.round(c[k])}`; const el = $(k + "Bar").parentElement; el.classList.toggle("low", c[k] < 25); el.title = `${NEEDS[k][1]}: ${Math.round(c[k])}%${c[k] < 25 ? ` - ${c[k] < 10 ? "-2" : "-1"} to every roll` : ""}`; }
  $("hurts").innerHTML = c.injuries.map(i => `<span class="g${i.grade}" title="Heals in about ${healsIn(i.until - G.time_min)}; faster if you rest or have it treated">🩹 ${esc(i.name)} <em>${GRADE[i.grade]}, −${i.grade} ${i.stat}</em></span>`).join("");
  $("xpBar").style.width = `${Math.min(100, 100 * c.xp / (c.level * 100))}%`; $("xpText").textContent = `XP ${c.xp} / ${c.level * 100}`;
  $("statusLine").textContent = `📍 ${where(G.lid, G.place)} · 🕒 ${clock()}${G.status ? " · " + G.status : ""}`;
  $("stats").innerHTML = STATS.map(s => `<div class="stat" data-stat="${s}" title="${s} ${c.stats[s]}: adds ${sgn(statMod(s))} to ${s} rolls${handicap(c, s) ? ` (${handicap(c, s)} from injuries, hunger, thirst or tiredness)` : ""}">${STAT_ICON[s]}<small>${s}</small><b>${c.stats[s]}</b><em class="${handicap(c, s) ? "down" : ""}">${sgn(statMod(s))}</em></div>`).join("");
}
function renderAll() { if (G?.turn && !S.pics && !G.image) $("empty").textContent = "Pictures are off."; renderSheet(); renderInv(); redrawMap(); renderPois(); }
const fmtSecs = s => s >= 60 ? `${Math.floor(s / 60)} min${s % 60 ? " " + (s % 60) + " s" : ""}` : `${s} s`;

async function startGame(seed) {
  if (stage) return;
  if (typeof seed !== "number") seed = undefined; // a click passes its event: not a seed
  if (G?.turn > 2) { stage = "chart"; try { await saveToDisk(`${G.char.name} - ${G.place} (before a new game)`, "before-new-game"); } catch (e) { console.warn("save before new game:", e.message); } stage = null; } // the game you leave is kept
  newGame(seed); worldView = false; thumbs.clear(); $("narr").innerHTML = "";
  if (!noCountry(S.world || "")) { // the rough map of the whole world comes first, and you can look at it while the story begins
    G.atlas = nameAtlas(makeAtlas(mixSeed(G.seed, "atlas"), S.world, landInText(S.world))); worldView = true; mapPan = [0, 0]; mapZoom = 1; }
  saveGame(); renderAll(); showSeed();
  if (G.atlas && LLM()) { const game = G, my = ctrl = new AbortController(); setStage("chart", "naming the lands of the world…"); sayNow("The map of the world is being drawn…");
    try { await nameWorld(my.signal); } catch (e) { console.warn("naming the world:", e.message); postLog(`naming the world failed: ${e.message}`); } if (G !== game) return; setStage(null); saveGame(); renderAll(); }
  const c = G.char, home = G.atlas && townAt(G.atlas, G.atlas.start), country = G.atlas && regionAt(G.atlas, G.atlas.start);
  postLog(`new game: ${PRESETS[S.preset]?.name || "custom world"}, ${STATS.map(s => `${s} ${c.stats[s]}`).join(", ")}`);
  act(`The game begins. Themes for this world: ${inspire(G.seed, "world")}. Decide where ${c.name} starts in this world${home ? ` (in or by the town of ${home.name}, in ${country.name}, unless the world says otherwise)` : country ? ` (in ${country.name}, unless the world says otherwise)` : ""}, put a sensible starting inventory in gained (clothes they wear, and coins if the world uses money), and show the first view.`, "▶ start", { start: true, motion: "go-wait" });
}

// ------------------------------------------------------------------ history of every turn, and save files
$("histBtn").onclick = () => { $("histWin").classList.remove("hidden"); renderHistory(); };
$("histClose").onclick = () => $("histWin").classList.add("hidden");
$("histWin").addEventListener("mousedown", ev => { if (ev.target === $("histWin")) $("histWin").classList.add("hidden"); });
async function renderHistory() {
  const list = $("histList");
  if (!G?.hist?.length) { list.innerHTML = "<p>Nothing yet - play a turn.</p>"; return; }
  list.innerHTML = G.hist.map((e, i) => [e, i]).reverse().map(([e, i]) => { const v = e.vers[e.v];
    return `<div class="h-turn" data-h="${i}"><div class="h-pics"><img class="h-main" alt=""><div class="h-strip"></div></div>
      <div class="h-text"><div class="h-meta"><b>Turn ${e.turn}</b> · ${esc(e.clock)} · ${esc(where(e.level, e.place))}
        ${e.vers.length > 1 ? `<span class="h-ver"><button data-dv="-1">◀</button> version ${e.v + 1} of ${e.vers.length} <button data-dv="1">▶</button></span>` : ""}</div>
        <div class="you">${esc(e.label)}</div>${v.rolled ? `<div class="roll">🎲 ${esc(v.rolled)}</div>` : ""}<div>${esc(v.narration)}${v.extra ? ` <span class="roll">${esc(v.extra)}</span>` : ""}</div>
        <div class="h-meta">🧠 ${esc(v.models.story)} · 🎨 ${esc(v.imgs.map(x => x.model).filter((m, j, a) => a.indexOf(m) === j).join(", ") || v.models.image)} · 👁 ${esc(v.models.vision || "off")}${v.imgs.length > 1 ? ` · ${v.imgs.length} pictures` : ""}</div>
        <div class="h-prompt">${esc(v.prompt)}</div></div></div>`; }).join("");
  for (const row of list.querySelectorAll(".h-turn")) {
    const e = G.hist[+row.dataset.h], v = e.vers[e.v], main = row.querySelector(".h-main"), strip = row.querySelector(".h-strip");
    const show = async j => { const x = v.imgs[j]; if (!x) return; main.src = await idb.get(x.id) || ""; main.dataset.j = j; main.title = `${x.model}${x.note ? " · " + x.note : ""}`; strip.querySelectorAll("img").forEach((im, k) => im.classList.toggle("on", k === j)); };
    if (v.imgs.length > 1) for (const [j, x] of v.imgs.entries()) { const im = document.createElement("img"); im.title = x.model; idb.get(x.id).then(u => im.src = u || ""); im.onclick = () => show(j); strip.appendChild(im); }
    if (v.imgs.length) show(v.imgs.length - 1); else main.remove();
    main.onclick = () => { $("bigPic").querySelector("img").src = main.src; $("bigPic").querySelector("div").textContent = `Turn ${e.turn} · ${main.title} · ${v.prompt}`; $("bigPic").classList.remove("hidden"); };
    row.querySelectorAll("[data-dv]").forEach(b => b.onclick = () => { e.v = (e.v + Number(b.dataset.dv) + e.vers.length) % e.vers.length; saveGame(); renderHistory(); });
  }
}
$("bigPic").onclick = () => $("bigPic").classList.add("hidden");

// ------------------------------------------------------------------ saved games: real files in the game's saves\airpg folder (through the launcher), or a file of your own
async function packSave() {
  const images = {}; for (const e of G.hist) for (const v of e.vers) for (const x of v.imgs) images[x.id] = await idb.get(x.id);
  return JSON.stringify({ format: "dreamwalk-save", version: 1, saved_at: new Date().toISOString(),
    world: { preset: S.preset, world: S.world, style: S.style }, models: { story: LLM(), image: M?.image?.active || "", vision: VIS(), voice: voiceEngine() },
    recipes: recipes(), game: G, images });
}
async function unpackSave(f) {
  await idb.clear(); for (const [k, v] of Object.entries(f.images || {})) if (v) await idb.put(k, v);
  Object.assign(S, f.world || {}); saveSettings();
  if (f.recipes?.length) { const have = recipes(); localStorage.setItem(RKEY, JSON.stringify([...have, ...f.recipes.filter(r => !have.some(h => h.key === r.key))].slice(0, 120))); }
  localStorage.setItem("dream_save", JSON.stringify(f.game)); location.reload();
}
const smallPic = async src => { if (!src) return ""; try { const im = new Image(); im.src = src; await im.decode(); const c = document.createElement("canvas"); c.width = 192; c.height = Math.round(192 * im.height / im.width); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); return c.toDataURL("image/jpeg", 0.7); } catch { return ""; } };
const saveUrl = (id, more = "") => `/api/rpgsaves?id=${encodeURIComponent(id)}${more}`;
async function saveToDisk(name, id) { // the game itself, then a small card for the list
  if (!G?.turn) throw new Error("start a game first");
  id ||= "save-" + Date.now(); const body = await packSave();
  const card = { id, name, place: where(G.lid, G.place), who: G.char.name, level: G.char.level, turn: G.turn, clock: clock(), world: worldName(), at: Date.now(), kb: Math.round(body.length / 1024), pic: await smallPic(G.image) };
  for (const [u, b] of [[saveUrl(id), body], [saveUrl(id, "&card=1"), JSON.stringify(card)]]) { const r = await fetch(u, { method: "POST", body: b }); if (!r.ok) throw new Error(r.status === 404 ? "the launcher is an older one - close its window and run start.bat again" : `the launcher said ${r.status}`); }
  postLog(`saved "${name}" (${card.kb} KB)`);
}
async function autoSave() { try { await saveToDisk("Autosave", "autosave"); } catch (e) { console.warn("autosave:", e.message); } } // your browser also keeps every turn
const saveSay = t => { $("saveNote").textContent = t; };
async function listSaves() {
  let list = []; try { const r = await fetch("/api/rpgsaves"); if (!r.ok) throw 0; list = await r.json(); } catch { saveSay("Saving needs the newest launcher: close its window and run start.bat again. (Save to a file of your own works now.)"); }
  list.sort((a, b) => b.at - a.at);
  $("saveList").innerHTML = list.length ? list.map(s => `<div class="sv" data-id="${esc(s.id)}">${s.pic?.startsWith("data:image/") ? `<img src="${esc(s.pic)}" alt="">` : `<div class="nopic">🗺</div>`}
    <div class="sv-t"><b>${esc(s.name)}</b><br>${esc(s.who)}, level ${esc(s.level)} · ${esc(s.place)}<br><small>${esc(s.world)} · turn ${esc(s.turn)} · ${esc(s.clock)} · saved ${new Date(s.at).toLocaleString()} · ${(s.kb / 1024).toFixed(1)} MB</small></div>
    <div class="sv-b"><button data-do="load" class="ok">▶ Load</button><button data-do="over" title="Save the game you are playing over this one">💾 Overwrite</button><button data-do="del" class="no">🗑 Delete</button></div></div>`).join("") : "<p>No saved games yet.</p>";
}
function openSaves() { $("saveWin").classList.remove("hidden"); $("saveName").value = G?.turn ? `${G.char.name} - ${G.place}` : ""; $("saveNew").disabled = $("saveFile").disabled = !G?.turn; saveSay(""); listSaves(); }
$("saveBtn").onclick = openSaves; $("saveClose").onclick = () => $("saveWin").classList.add("hidden");
$("saveWin").addEventListener("mousedown", ev => { if (ev.target === $("saveWin")) $("saveWin").classList.add("hidden"); });
const midTurn = () => { if (["story", "roll", "chart"].includes(stage)) { saveSay("Wait for this turn to finish first."); return true; } return false; };
$("saveNew").onclick = async () => { if (midTurn()) return; saveSay("Saving…"); try { await saveToDisk($("saveName").value.trim() || G.place || "My game"); saveSay("Saved."); listSaves(); } catch (e) { saveSay("Couldn't save: " + e.message); } };
$("saveList").onclick = async ev => {
  const b = ev.target.closest("[data-do]"), row = b?.closest(".sv"); if (!row) return; const id = row.dataset.id, name = row.querySelector("b").textContent;
  if (!b.classList.contains("sure") && (b.dataset.do !== "load" || G?.turn)) { // one more click to be sure
    $("saveList").querySelectorAll(".sure").forEach(x => { x.classList.remove("sure"); x.textContent = x.dataset.was; });
    b.dataset.was = b.textContent; b.classList.add("sure"); b.textContent = { load: "Leave this game?", over: "Replace it?", del: "Really delete?" }[b.dataset.do]; return; }
  if (b.dataset.do !== "del" && midTurn()) return;
  try {
    if (b.dataset.do === "load") { saveSay("Loading…"); const r = await fetch(saveUrl(id)); if (!r.ok) throw new Error("the file is gone"); const f = await r.json(); if (!f.game) throw new Error("the file is damaged"); if (stage) { ctrl?.abort(); drawSeq++; stopPicture(); } await unpackSave(f); return; }
    if (b.dataset.do === "over") { saveSay("Saving…"); await saveToDisk(name, id); saveSay("Saved."); }
    if (b.dataset.do === "del") { const r = await fetch(saveUrl(id, "&delete=1"), { method: "POST" }); if (!r.ok) throw new Error("it wasn't deleted"); saveSay(`Deleted "${name}".`); }
    listSaves();
  } catch (e) { saveSay("That didn't work: " + e.message); }
};
$("saveFile").onclick = async () => {
  if (!G?.turn || midTurn()) return;
  const text = await packSave(), name = `ai-rpg-${(G.place || "start").replace(/[^\w]+/g, "-").toLowerCase()}-turn${G.turn}-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-")}.json`;
  try {
    if (window.showSaveFilePicker) { const h = await showSaveFilePicker({ suggestedName: name, types: [{ description: "AI RPG save", accept: { "application/json": [".json"] } }] }); const w = await h.createWritable(); await w.write(text); await w.close(); }
    else { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "application/json" })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
    postLog(`saved ${name} (${Math.round(text.length / 1024)} KB)`); saveSay("Saved to your file.");
  } catch (e) { if (e.name !== "AbortError") saveSay("Couldn't save: " + e.message); }
};
$("loadFile").onclick = () => {
  const inp = document.createElement("input"); inp.type = "file"; inp.accept = ".json,application/json";
  inp.onchange = async () => {
    try {
      const f = JSON.parse(await inp.files[0].text());
      if (f.format !== "dreamwalk-save" || !f.game) throw new Error("this isn't an AI RPG save file");
      if (!confirm(`Load "${f.game.place}" (turn ${f.game.turn}, saved ${String(f.saved_at).slice(0, 16).replace("T", " ")})?\nMade with: story ${f.models?.story}, pictures ${f.models?.image}.\nThis replaces the game you have now.`)) return;
      await unpackSave(f);
    } catch (e) { saveSay("Couldn't load: " + e.message); }
  };
  inp.click();
};
// ------------------------------------------------------------------ settings panel
function openPanel(force) { showSeed(); $("panel").classList.toggle("hidden", force ? false : !$("panel").classList.contains("hidden")); $("modelPop").classList.add("hidden"); if (!$("panel").classList.contains("hidden")) refreshModels(); }
$("gear").onclick = () => openPanel();
$("sheetBtn").onclick = () => { document.body.classList.toggle("sheet-open"); localStorage.setItem("dream_sheet", document.body.classList.contains("sheet-open") ? "1" : "0"); setTimeout(() => { redrawMap(); renderPois(); }, 50); };
if (localStorage.getItem("dream_sheet") === "0") document.body.classList.remove("sheet-open");
$("worldText").value = S.world; $("styleText").value = S.style; $("nameText").value = S.name; $("needAccept").checked = S.needAccept;
// your own worlds and picture styles, kept under a name in the two drop-downs
const mineIn = (key, name) => (S[key] ||= []).find(x => x.name === name);
function fillWorlds() {
  const sel = $("preset"); sel.innerHTML = ""; for (const [id, p] of Object.entries(PRESETS)) sel.add(new Option(p.name, id));
  if (S.myWorlds?.length) { const g = document.createElement("optgroup"); g.label = "My worlds"; for (const w of S.myWorlds) g.append(new Option(w.name, "my:" + w.name)); sel.append(g); }
  if (![...sel.options].some(o => o.value === S.preset)) S.preset = "custom"; sel.value = S.preset; if ($("nowWorld")) $("nowWorld").textContent = worldName(); $("worldDel").classList.toggle("hidden", !S.preset.startsWith("my:"));
}
function fillStyles() {
  const sel = $("styleSel"); sel.innerHTML = ""; const now = S.style.trim(); sel.add(new Option("your own words", "")); for (const [n, p] of STYLES) sel.add(new Option(n, p));
  if (S.myStyles?.length) { const g = document.createElement("optgroup"); g.label = "My styles"; for (const s of S.myStyles) g.append(new Option(s.name, s.style)); sel.append(g); }
  const at = [...sel.options].findLastIndex(o => o.value && o.value === now); sel.selectedIndex = Math.max(0, at); $("styleDel").classList.toggle("hidden", !S.myStyles?.some(s => s.style === now));
}
$("preset").onchange = () => { S.preset = $("preset").value; const mine = S.preset.startsWith("my:") && mineIn("myWorlds", S.preset.slice(3)), p = mine || PRESETS[S.preset];
  if (S.preset !== "custom") { S.world = p.world; if (mine ? p.style : !S.style.trim() || Object.values(PRESETS).some(q => q.style === S.style)) S.style = p.style; } // a style you chose yourself stays
  $("worldText").value = S.world; $("styleText").value = S.style; saveSettings(); fillWorlds(); fillStyles(); };
$("worldText").oninput = () => { S.world = $("worldText").value; saveSettings(); };
$("styleText").oninput = () => { S.style = $("styleText").value; saveSettings(); fillStyles(); };
$("styleSel").onchange = () => { if ($("styleSel").value) { S.style = $("styleText").value = $("styleSel").value; saveSettings(); } fillStyles(); };
function saver(what, key, suggest, make, after) { // the save button opens a line for the name; the same name saves over the old one
  const line = $(what + "Name"), box = line.querySelector("input"), done = () => { const name = box.value.trim().slice(0, 40); if (!name) return box.focus(); const list = S[key] ||= [], x = { name, ...make() }, i = list.findIndex(y => y.name.toLowerCase() === name.toLowerCase()); if (i < 0) list.push(x); else list[i] = x; line.classList.add("hidden"); after(name); saveSettings(); fillWorlds(); fillStyles(); };
  $(what + "Save").onclick = () => { if (!line.classList.toggle("hidden")) { box.value = suggest(); box.focus(); box.select(); } };
  line.querySelector("button").onclick = done; box.onkeydown = ev => { if (ev.key === "Enter") { ev.preventDefault(); done(); } if (ev.key === "Escape") line.classList.add("hidden"); };
}
saver("world", "myWorlds", () => S.preset.startsWith("my:") ? S.preset.slice(3) : "", () => ({ world: S.world, style: S.style }), n => { S.preset = "my:" + n; });
saver("style", "myStyles", () => S.myStyles?.find(s => s.style === S.style.trim())?.name || "", () => ({ style: S.style = S.style.trim() }), () => {});
const sureDelete = (id, what, go) => { const b = $(id); b.onclick = () => { if (!b.classList.contains("sure")) { b.classList.add("sure"); b.textContent = "Delete?"; setTimeout(() => { b.classList.remove("sure"); b.textContent = "🗑"; }, 3000); return; } b.classList.remove("sure"); b.textContent = "🗑"; go(); saveSettings(); fillWorlds(); fillStyles(); }; };
sureDelete("worldDel", "world", () => { S.myWorlds = S.myWorlds.filter(w => "my:" + w.name !== S.preset); S.preset = "custom"; }); // its words stay in the box
sureDelete("styleDel", "style", () => { S.myStyles = S.myStyles.filter(s => s.style !== S.style.trim()); });
fillWorlds(); fillStyles();
// ideas for whole worlds: click one to use it (then change it, save it, or start it)
$("worldIdeas").onclick = async () => {
  if (!LLM()) return; const b = $("worldIdeas"); b.disabled = true; b.textContent = "⏳ thinking…"; $("worldList").innerHTML = "";
  try {
    const hint = S.preset === "custom" && S.world.trim() ? `\nThe player has written this so far - make at least three of them grow out of it: ${S.world.slice(0, 600)}` : "";
    const r = await chat({ model: LLM(), format: { type: "object", properties: { worlds: { type: "array", minItems: 6, maxItems: 6, items: { type: "object", properties: { name: { type: "string" }, world: { type: "string" } }, required: ["name", "world"] } } }, required: ["worlds"] },
      options: { temperature: 1, num_predict: 1300, seed: roll(1e9) },
      messages: [{ role: "user", content: `Invent 6 very different worlds to play a first-person adventure game in. Mix times and moods: fantasy, history, science fiction, mystery, survival, something strange. Themes to spark ideas: ${inspire(roll(1e9), "ideas")}.${hint}\nFor each: name (2-4 words) and world (40-70 words, spoken to the player as "you"): what kind of place it is, what is there to find, who lives there, what is dangerous, where you start, and the goal. All invented by you, nothing from known books, films or games.` }] });
    for (const w of (r.worlds || []).filter(w => w.name && w.world).slice(0, 8)) { const c = document.createElement("button"); c.type = "button"; c.className = "styleChip"; c.textContent = w.name; c.title = w.world;
      c.onclick = () => { S.preset = "custom"; S.world = $("worldText").value = w.world; saveSettings(); fillWorlds(); $("worldName").querySelector("input").value = w.name; [...$("worldList").children].forEach(x => x.classList.toggle("on", x === c)); };
      $("worldList").appendChild(c); }
    if (!$("worldList").children.length) $("worldList").textContent = "No ideas came back - try again.";
  } catch (e) { $("worldList").textContent = `Couldn't get ideas: ${e.message}`; }
  b.disabled = false; b.textContent = "✨ Ideas";
};
// picture styles: the story AI suggests some that suit this world; click one to use it
$("styleIdeas").onclick = async () => {
  if (!LLM()) return; const b = $("styleIdeas"); b.disabled = true; b.textContent = "⏳ thinking…"; $("styleList").innerHTML = "";
  try {
    const r = await chat({ model: LLM(), format: { type: "object", properties: { styles: { type: "array", minItems: 6, maxItems: 6, items: { type: "object", properties: { name: { type: "string" }, prompt: { type: "string" } }, required: ["name", "prompt"] } } }, required: ["styles"] },
      options: { temperature: 1, num_predict: 700, seed: roll(1e9) },
      messages: [{ role: "user", content: `Suggest 6 different visual styles for the pictures of an adventure game set in this world: ${S.world}\nMix them: painterly, photographic, illustrated, moody, bright, unusual. For each: name (2-4 words) and prompt (12-25 words of style keywords for an image AI: medium, technique, lighting, colour, mood, detail level - no story, no characters).` }] });
    for (const s of (r.styles || []).slice(0, 8)) { const c = document.createElement("button"); c.type = "button"; c.className = "styleChip"; c.textContent = s.name; c.title = s.prompt;
      c.onclick = () => { S.style = $("styleText").value = s.prompt; saveSettings(); fillStyles(); $("styleName").querySelector("input").value = s.name; [...$("styleList").children].forEach(x => x.classList.toggle("on", x === c)); };
      $("styleList").appendChild(c); }
  } catch (e) { $("styleList").textContent = `Couldn't get ideas: ${e.message}`; }
  b.disabled = false; b.textContent = "✨ Ideas";
};
$("nameText").oninput = () => { S.name = $("nameText").value.trim() || "Wanderer"; saveSettings(); if (G) { G.char.name = S.name; renderSheet(); } };
$("needAccept").onchange = () => { S.needAccept = $("needAccept").checked; saveSettings(); };
$("pics").checked = S.pics; $("pics").onchange = () => { S.pics = $("pics").checked; saveSettings(); renderChip(); };
$("startBtn").onclick = () => { $("panel").classList.add("hidden"); startGame(); };
const slider = (id, key, fmt) => { const el = $(id), show = () => $(id + "Val").textContent = fmt(S[key]); el.value = S[key]; show(); el.oninput = () => { S[key] = Number(el.value); show(); saveSettings(); }; };
slider("skip", "skip", fmtSecs);
slider("typeSpeed", "typeSpeed", v => v ? `${v} letters/s` : "instant");
slider("res", "res", v => `${v}×${Math.max(256, Math.round(v * 0.5625 / 64) * 64)}`);
slider("cont", "cont", v => v === 0 ? "off" : Math.round(v * 100) + "%");

// ------------------------------------------------------------------ models: your choices are remembered; auto-pick only what you never chose
let pollTimer = null, wantImg = null, wantLlm = null, wantVis = null, imgRestored = false, wantSnd = { sndAI: null, musAI: null };
const has = m => (M?.llm?.installed || []).some(n => n === m || n === m + ":latest");
const canSee = m => (M?.llm?.caps?.[m] || M?.llm?.caps?.[m + ":latest"] || []).includes("vision");
const llmFallback = () => has(M?.llm?.recommended) ? M.llm.recommended : (M?.llm?.catalog || []).map(c => c.model).filter(has).pop() || M?.llm?.installed?.[0] || "";
function LLM() { return !M?.llm?.installed?.length || has(S.llm) ? S.llm || llmFallback() : llmFallback(); } // your model; a stand-in only while it isn't installed
function VIS() { return S.vis && (!M?.llm?.installed?.length || has(S.vis)) ? S.vis : ""; }
async function refreshModels() {
  try { M = await (await fetch("/api/models")).json(); } catch { $("hw").textContent = "The launcher isn't answering - start the game with start.bat."; renderChip(); return; }
  const hw = M.hardware || {};
  $("hw").textContent = `Your PC: ${hw.gpus?.[0]?.name || "no graphics card found"}${hw.vramGB ? ` (${hw.vramGB} GB)` : ""}, ${hw.ramGB} GB RAM`;
  const installedKnown = (M.llm.installed || []).length > 0;
  // story AI
  const cat = M.llm.catalog || [], names = [...new Set([...cat.map(c => c.model), ...(M.llm.installed || []), ...(S.llm ? [S.llm] : [])])];
  if (!S.llm && installedKnown) { S.llm = llmFallback(); saveSettings(); }
  fill($("llm"), names.map(n => [n, `${has(n) ? "" : "⬇ "}${n === M.llm.recommended ? "★ " : ""}${n}${cat.find(c => c.model === n) ? ` - ${cat.find(c => c.model === n).sizeGB} GB` : ""}`]), wantLlm || S.llm);
  pullNote("llmNote", wantLlm, n => { S.llm = n; wantLlm = null; saveSettings(); postLog(`story AI is now ${n}`); showModelPop("story"); },
    () => installedKnown && S.llm && !has(S.llm) ? `${S.llm} isn't installed - using ${LLM()} for now. Choose it to download it.` : cat.find(c => c.model === S.llm)?.why || "");
  // vision AI
  const vcat = M.llm.visionCatalog || [], vnames = [...new Set([...(M.llm.installed || []).filter(canSee), ...vcat.map(c => c.model)])];
  const vrec = canSee(S.llm) ? S.llm : "qwen2.5vl:3b";
  if (!S.visChosen && !S.vis) { const auto = vnames.find(n => has(n) && canSee(n)); if (auto) { S.vis = auto; saveSettings(); } }
  fill($("vis"), [["", "off - the story AI guesses where things are"], ...vnames.map(n => [n, `${has(n) ? "" : "⬇ "}${n === vrec ? "★ " : ""}${n}${vcat.find(c => c.model === n) ? ` - ${vcat.find(c => c.model === n).sizeGB} GB` : ""}`])], wantVis || S.vis);
  pullNote("visNote", wantVis, n => { S.vis = n; wantVis = null; saveSettings(); postLog(`vision AI is now ${n}`); },
    () => S.vis ? (vcat.find(c => c.model === S.vis)?.why || "Looks at each picture to place the rings.") : `★ ${vrec} would place the rings exactly - choose it to download it.`);
  // image AI: put back the one you used last time
  if (!imgRestored && S.img && M.image.active !== S.img && !wantImg) { imgRestored = true; const t = M.image.tiers.find(t => t.id === S.img); if (t?.state === "installed") { wantImg = S.img; postLog(`switching back to your image AI ${S.img}`); await fetch(`/api/models/use?name=${encodeURIComponent(S.img)}`, { method: "POST" }); } }
  imgRestored = true;
  if (!S.img && M.image.active && !wantImg) { S.img = M.image.active; saveSettings(); } // remember the image AI in use, so it comes back next time
  fill($("img"), M.image.tiers.map(t => [t.id, `${t.state === "installed" ? "" : "⬇ "}${t.id === M.image.recommended ? "★ " : ""}${t.id} - ${t.sizeGB} GB${t.minVramGB > (hw.vramGB || 0) ? " (needs a bigger card, slow)" : ""}`]), wantImg || M.image.active);
  const tw = wantImg && M.image.tiers.find(t => t.id === wantImg);
  if (!M.image.serverInstalled) note("imgNote", "Image generation isn't set up: run start.bat and say yes to it.");
  else if (tw?.state === "downloading") note("imgNote", `Downloading ${tw.id}… ${tw.pct}%`, tw.pct);
  else if (tw?.state === "failed") { note("imgNote", `Download of ${tw.id} failed - see launcher\\imagegen\\download-${tw.id}.log. Choose it again to resume.`); wantImg = null; }
  else if (tw?.state === "installed" && M.image.active !== tw.id) { note("imgNote", `Switching to ${tw.id}…`); await fetch(`/api/models/use?name=${encodeURIComponent(tw.id)}`, { method: "POST" }); }
  else if (wantImg && !M.image.ready) note("imgNote", `Loading ${wantImg} (can take a minute)…`);
  else {
    if (wantImg && M.image.ready) { const w = wantImg; wantImg = null; S.img = w; saveSettings(); postLog(`image AI ${w} is loaded`); if (G?.lastDraw) showModelPop("image"); }
    const cur = M.image.tiers.find(t => t.id === M.image.active), rec = M.image.tiers.find(t => t.id === M.image.recommended);
    note("imgNote", (M.image.ready ? `Using ${M.image.active}: ${cur?.why || ""}` : "The image server isn't running.")
      + (rec && rec.state !== "installed" && rec.id !== M.image.active ? `  ★ Better for your PC: ${rec.id} (${rec.sizeGB} GB) - choose it to download.` : ""));
  }
  // sound AI: effects and music made from the story's descriptions
  const sm = M.sound?.models || [];
  for (const [sel, kind, key, nid] of [["sndSel", "sfx", "sndAI", "sndNote"], ["musSel", "music", "musAI", "musNote"]]) {
    const list = sm.filter(m => m.kind === kind), want = wantSnd[key], w = want && list.find(m => m.id === want);
    fill($(sel), [["", kind === "sfx" ? "off - built-in sounds" : "off - built-in music"], ...list.map(m => [m.id, `${m.state === "installed" ? "" : "⬇ "}${m.id} - ${m.sizeGB} GB`])], want || S[key]);
    if (w?.state === "installed") { S[key] = want; wantSnd[key] = null; saveSettings(); postLog(`${kind === "sfx" ? "sound effects" : "music"} AI is now ${want}`); note(nid, `Using ${want}: ${w.why}`); }
    else if (w?.state === "failed") { note(nid, `Download of ${want} failed - see launcher\\audiogen. Choose it again to retry.`); wantSnd[key] = null; }
    else if (w) note(nid, `Downloading ${want}… ${w.pct}%${M.sound.serverInstalled ? "" : " (installing the sound program first)"}`, w.pct);
    else { const cur = list.find(m => m.id === S[key]);
      note(nid, cur ? `${cur.why}${cur.state !== "installed" ? " - not downloaded: choose it again." : M.sound.ready ? "" : " - the sound server isn't running: run start.bat."}` : list[0] ? `${list[0].id}: ${list[0].why}. ${list[0].state === "installed" ? "Downloaded - choose it to use it." : "Choose it to download it."}` : "Update the launcher (start.bat) to get sound AI."); }
  }
  const ok = id => !!id && M.sound?.ready && sm.some(m => m.id === id && m.state === "installed");
  configureAI({ sfx: ok(S.sndAI) ? S.sndAI : "", music: ok(S.musAI) ? S.musAI : "" });
  renderChip();
  clearTimeout(pollTimer); if (wantImg || wantLlm || wantVis || wantSnd.sndAI || wantSnd.musAI) pollTimer = setTimeout(refreshModels, 2000);
}
function fill(sel, opts, value) { sel.innerHTML = ""; for (const [v, t] of opts) sel.add(new Option(t, v)); sel.value = value; }
function pullNote(id, want, onDone, idle) {
  const p = want && M.llm.pulls?.[want];
  if (p?.done || (want && has(want))) { onDone(want); note(id, `Using ${want}.`); }
  else if (p?.error) { note(id, `${want}: ${p.error}`); }
  else if (want) note(id, `Downloading ${want}… ${p?.pct || 0}% (playing on with what you had until it's ready)`, p?.pct || 0);
  else note(id, idle());
}
function note(id, text, pct) { $(id).innerHTML = esc(text) + (pct != null ? `<div class="bar"><i style="width:${pct}%"></i></div>` : ""); }
for (const [sel, key] of [["sndSel", "sndAI"], ["musSel", "musAI"]]) $(sel).onchange = async () => {
  const n = $(sel).value, m = M?.sound?.models?.find(x => x.id === n);
  if (!n || m?.state === "installed") { S[key] = n; wantSnd[key] = null; saveSettings(); postLog(`${key === "sndAI" ? "sound effects" : "music"} AI: ${n || "off"}`); refreshModels(); return; }
  wantSnd[key] = n; postLog(`downloading sound AI ${n}`); await fetch(`/api/models/get?kind=sound&name=${encodeURIComponent(n)}`, { method: "POST" }); refreshModels();
};
$("llm").onchange = async () => {
  const n = $("llm").value;
  if (has(n)) { S.llm = n; saveSettings(); postLog(`story AI switched to ${n} (it loads on the next turn)`); showModelPop("story"); refreshModels(); return; }
  wantLlm = n; postLog(`downloading story AI ${n}`); await fetch(`/api/models/get?kind=llm&name=${encodeURIComponent(n)}`, { method: "POST" }); refreshModels();
};
$("vis").onchange = async () => {
  const n = $("vis").value; S.visChosen = true;
  if (!n || has(n)) { S.vis = n; saveSettings(); postLog(n ? `vision AI switched to ${n}` : "vision AI off"); refreshModels(); return; }
  wantVis = n; saveSettings(); postLog(`downloading vision AI ${n}`); await fetch(`/api/models/get?kind=llm&name=${encodeURIComponent(n)}`, { method: "POST" }); refreshModels();
};
$("img").onchange = async () => {
  const id = $("img").value, t = M.image.tiers.find(t => t.id === id); wantImg = id;
  postLog(t.state !== "installed" ? `downloading image AI ${id}` : `switching image AI to ${id}`);
  if (t.state !== "installed") await fetch(`/api/models/get?kind=image&name=${encodeURIComponent(id)}`, { method: "POST" });
  else await fetch(`/api/models/use?name=${encodeURIComponent(id)}`, { method: "POST" });
  refreshModels();
};
// the top-right chip: which models are in use and whether they are loading; click for redraw / retell
function renderChip() {
  if (!M) { $("modelChip").innerHTML = "models…"; return; }
  const story = stage === "story" || stage === "ask" ? `<span class="load">⏳ ${esc(LLM())}</span>` : wantLlm ? `<span class="load">⬇ ${esc(wantLlm)}</span>` : esc(LLM() || "no story AI");
  const img = !S.pics ? "pictures off" : wantImg ? `<span class="load">⏳ ${esc(wantImg)}</span>` : stage === "draw" ? `<span class="load">🖌 ${esc(M.image.active)}</span>` : M.image.ready ? esc(M.image.active) : `<span class="bad">off</span>`;
  const vis = wantVis ? `<span class="load">⬇ ${esc(wantVis)}</span>` : stage === "look" ? `<span class="load">👁 ${esc(VIS())}</span>` : esc(VIS() || "off");
  const snd = [S.sndAI && M.sound?.ready ? S.sndAI : "", S.musAI && M.sound?.ready ? S.musAI : ""].filter(Boolean).join(" + ");
  $("regen").disabled = !G?.lastDraw || !!stage || !M.image.ready; $("regen").textContent = stage === "draw" ? "drawing…" : "🔄 Redraw picture";
  $("modelChip").innerHTML = `🧠 ${story} · 🎨 ${img} · 👁 ${vis}${snd ? ` · 🔊 ${esc(snd)}` : ""}`;
}
$("modelChip").onclick = () => { if ($("modelPop").classList.contains("hidden")) showModelPop(); else $("modelPop").classList.add("hidden"); };
function showModelPop(focus) {
  const p = $("modelPop"); if (!M) return;
  p.innerHTML = `<b>Models</b><br>🧠 story: ${esc(LLM())}<br>🎨 image: ${esc(M.image.active)}${M.image.ready ? "" : " (loading…)"}<br>👁 vision: ${esc(VIS() || "off")}
    ${G?.lastDraw ? `<button id="redrawBtn">↻ Redraw this view with ${esc(M.image.active)}</button>` : ""}
    ${G?.prev && G?.lastInput ? `<button id="retellBtn">↻ Retell the last turn with ${esc(LLM())}</button>` : ""}
    <button id="popSettings" style="background:#3a3f48">⚙ Settings</button>`;
  p.classList.remove("hidden");
  if (focus === "image") $("redrawBtn")?.focus(); if (focus === "story") $("retellBtn")?.focus();
  $("redrawBtn") && ($("redrawBtn").onclick = redraw); $("retellBtn") && ($("retellBtn").onclick = retell); $("popSettings").onclick = () => openPanel(true);
}
async function redraw() { // same moment, same prompt, the image model you just picked; kept in the history beside the first picture
  $("modelPop").classList.add("hidden"); if (stage || !G?.lastDraw) return;
  salt = 1 + roll(1e6);   const seq = ++drawSeq, c = ctrl = new AbortController(); setStage("draw", `redrawing with ${M.image.active}…`); postLog(`redrawing the view with ${M.image.active}`);
  try { const img = await draw(G.lastDraw.prompt, G.lastDraw.view, G.lastDraw.init, c.signal); if (seq === drawSeq) { G.image = img; if (paintedFresh || !G.base) G.base = img; showImage(img); keepImage(img, "redrawn"); saveGame();
    if (VIS() && G.things.length) { setStage("look", "finding the things you can click…"); try { const placed = await locate(img, G.things, c.signal); if (seq === drawSeq) { G.things = stillThere(placed); saveGame(); } } catch (e) { console.warn("vision:", e.message); } } } }
  catch (e) { if (!c.signal.aborted) sayNow(`Redraw failed: ${e.message}`); }
  finally { if (seq === drawSeq) setStage(null); }
}
$("regen").onclick = () => redraw();
function retell() { // undo the last turn and play it again with the story AI you just picked; both versions stay in the history
  $("modelPop").classList.add("hidden"); if (stage || !G?.prev || !G.lastInput) return;
  const { input, label, opts } = G.lastInput; postLog(`retelling the last turn with ${LLM()}`);
  salt = 1 + roll(1e6);   retellEntry = G.hist.at(-1); G = G.prev; G.viewLid = G.lid; renderAll(); if (G.image) showImage(G.image);
  act(input, `${label} (retold by ${LLM()})`, { ...opts, retell: true });
}

// ------------------------------------------------------------------ sound: the effects, background and music the story AI picked
function playSound(effects = []) {
  const s = G?.sound || {};
  try { if (S.sfx) { playEffects(effects); background(s.bg || "none", s.bgDesc); } else background("none"); if (s.mood) setMood(s.mood, s.musDesc, s.bg); } catch (e) { console.warn("sound:", e); }
}
addEventListener("pointerdown", () => { if (G?.sound) playSound(); }, { once: true }); // browsers only allow sound after a click
$("musicBtn").textContent = musicEnabled() ? "🎵" : "🔇"; $("musicBtn").classList.toggle("off", !musicEnabled());
$("musicBtn").onclick = () => { const on = toggleMusic(); $("musicBtn").textContent = on ? "🎵" : "🔇"; $("musicBtn").classList.toggle("off", !on); if (on && G?.sound?.mood) setMood(G.sound.mood, G.sound.musDesc, G.sound.bg); };
$("sfx").checked = S.sfx; $("sfx").onchange = () => { S.sfx = $("sfx").checked; saveSettings(); playSound(); };

// ------------------------------------------------------------------ resizable panels: drag the bars between the picture, the story and the map, and the sheet's edge
const LAY = JSON.parse(localStorage.getItem("dream_layout") || "{}");
function applyLayout() {
  const mainH = $("main").clientHeight || innerHeight;
  if (LAY.top) $("top").style.flex = `0 0 ${Math.max(80, Math.min(LAY.top, mainH - (LAY.story || 92) - 110))}px`; else $("top").style.flex = "";
  if (LAY.story) $("story").style.height = `${Math.max(40, LAY.story)}px`; else $("story").style.height = "";
  document.documentElement.style.setProperty("--sheetW", `${Math.max(220, Math.min(LAY.sheet || 300, innerWidth * 0.6))}px`);
}
function dragBar(bar, rows, move) {
  bar.addEventListener("pointerdown", ev => {
    if (ev.button !== 0) return; ev.preventDefault();
    const start = rows ? ev.clientY : ev.clientX, base = move.begin();
    bar.classList.add("on"); document.body.classList.add("resizing", rows ? "rows" : "cols");
    const mv = e => { if (!(e.buttons & 1)) return up(); move.to(base + ((rows ? e.clientY : e.clientX) - start)); applyLayout(); redrawMap(); renderPois(); };
    const up = () => { bar.classList.remove("on"); document.body.classList.remove("resizing", "rows", "cols"); removeEventListener("pointermove", mv); removeEventListener("pointerup", up);
      localStorage.setItem("dream_layout", JSON.stringify(LAY)); redrawMap(); };
    addEventListener("pointermove", mv); addEventListener("pointerup", up);
  });
  bar.addEventListener("dblclick", () => { move.reset(); applyLayout(); localStorage.setItem("dream_layout", JSON.stringify(LAY)); redrawMap(); renderPois(); });
}
dragBar($("gutTop"), true, { begin: () => $("top").offsetHeight, to: v => { LAY.top = Math.max(80, Math.min(v, $("main").clientHeight - $("story").offsetHeight - 110)); }, reset: () => delete LAY.top });
dragBar($("gutStory"), true, { begin: () => { LAY.top ||= $("top").offsetHeight; return $("story").offsetHeight; }, to: v => { LAY.story = Math.max(40, Math.min(v, $("main").clientHeight - $("top").offsetHeight - 110)); }, reset: () => delete LAY.story });
dragBar($("gutSheet"), false, { begin: () => $("sheet").offsetWidth, to: v => { LAY.sheet = Math.max(220, Math.min(v, innerWidth * 0.6)); }, reset: () => delete LAY.sheet });
applyLayout(); addEventListener("resize", applyLayout);

// ------------------------------------------------------------------ world seeds: share a code, get the same world (with the same AI models)
const SEED_TAG = "AIRPG1-";
function seedCode() {
  if (!G) return "";
  const p = PRESETS[S.preset], w = { s: G.seed, p: S.preset, st: S.style, n: G.char.name, m: { story: LLM(), image: M?.image?.active || S.img || "" } };
  if (!p || p.world !== S.world) w.w = S.world; // only a world of your own needs its text in the code
  return SEED_TAG + btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(w)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function readSeed(code) {
  const b = String(code).trim().replace(SEED_TAG, "").replace(/-/g, "+").replace(/_/g, "/");
  try { const w = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b), c => c.charCodeAt(0)))); if (Number.isFinite(w.s)) return w; } catch {}
  if (/^\d+$/.test(String(code).trim())) return { s: Number(code) }; // a bare number: this world, these models
  return null;
}
function showSeed() { $("seedCode").value = seedCode(); }
$("seedCopy").onclick = async () => { showSeed(); try { await navigator.clipboard.writeText($("seedCode").value); $("seedNote").textContent = "Copied. Whoever plays it with the same AI models gets the same world."; } catch { $("seedCode").select(); } };
$("seedPlay").onclick = async () => {
  const w = readSeed($("seedIn").value); if (!w) { $("seedNote").textContent = "That isn't a seed code."; return; }
  if (w.p && PRESETS[w.p]) { S.preset = w.p; S.world = PRESETS[w.p].world; }
  if (w.w) { S.preset = "custom"; S.world = w.w; }
  if (w.st) S.style = w.st; if (w.n) S.name = w.n;
  const notes = [];
  if (w.m?.story && w.m.story !== LLM()) { if (has(w.m.story)) { S.llm = w.m.story; notes.push(`story AI set to ${w.m.story}`); } else notes.push(`this seed was made with the story AI ${w.m.story}, which you don't have - the world will come out differently (choose it under Models to download it)`); }
  if (w.m?.image && M?.image && w.m.image !== M.image.active) { const t = M.image.tiers.find(t => t.id === w.m.image); if (t?.state === "installed") { notes.push(`image AI set to ${w.m.image}`); wantImg = w.m.image; await fetch(`/api/models/use?name=${encodeURIComponent(w.m.image)}`, { method: "POST" }); } else notes.push(`the pictures were made with ${w.m.image}, which you don't have - they will look different`); }
  saveSettings(); fillWorlds(); fillStyles(); $("worldText").value = S.world; $("styleText").value = S.style; $("nameText").value = S.name;
  $("panel").classList.add("hidden"); startGame(w.s);
  if (notes.length) setTimeout(() => sayNow(`Playing seed ${w.s}: ${notes.join("; ")}.`), 50);
};

// ------------------------------------------------------------------ boot
await probe();
await refreshModels();
if (G?.turn) { if (G.image) showImage(G.image); else if (G.lastDraw && M?.image?.ready) setTimeout(redraw, 300); renderAll(); lastSaid = G.hist.at(-1)?.vers.at(-1)?.narration || ""; sayNow(lastSaid); $("story").classList.toggle("said", !!lastSaid);
  for (const it of Object.values(G.items)) if (it.icon) iconFor(it.name, it.note).then(u => { if (u) { iconUrl.set(it.name, u); renderInv(); } }); }
else { $("empty").innerHTML = `<div>Choose a world in ⚙ (now: <b id="nowWorld">${esc(worldName())}</b>) and press <b>Start</b> - or click here to begin.</div>`; $("empty").onclick = startGame; }
// places charted before the game knew about kinds of land: take the inns and halls out of the meadows (never what you have been inside)
function mendLands() { if (noCountry(S.world || "")) return;
  for (const L of Object.values(G?.layers || {})) { if (!isArea(L) || L.land) continue; let land = landInName(L.name); if (land === "road" && L.world?.join() === "0,0") land = ""; // a crossroads you started at may well be in town
    L.land = land || "?"; if (!land || land === "town") continue;
    const near = f => L.id === rootOf(curLayer())?.id && L.you[0] > f.x && L.you[0] < f.x + f.w && L.you[1] > f.y && L.you[1] < f.y + f.h;
    const people = L.world?.join() === "0,0" ? L.people : L.people.filter(p => !livesElsewhere(p.name, L.name)), r = fitLand({ width_m: L.w, height_m: L.h, features: L.features, people: [] }, land, L.name, seededRng(mixSeed(G.seed, "land", L.id)), { keep: f => !!f.leadsTo || near(f) });
    let n = 0; const ids = new Set(L.features.map(f => f.id)); for (const f of r.features) if (!f.id) { while (ids.has("n" + n)) n++; f.id = "n" + n; ids.add(f.id); f.revealed = false; } L.features = r.features; L.people = people; }
}
mendLands(); mendBody(); if (G?.turn) { ensureAtlas(); renderAll(); }
if (G?.toChart) { const meta = G.toChart, game = G, c = ctrl = new AbortController(); setStage("chart", `charting ${meta.name}…`); chartLayer(meta, c.signal).then(l => { if (G !== game) return; G.place = l.name; arrive(l, meta); if (!c.signal.aborted) setStage(null); if (queued) { const q = queued; queued = null; act(...q); } }); }
setInterval(renderChip, 1000);
window.dream = { get room3d() { return room3d; }, set3D, moveTo, redrawMap, makeLayer, get G() { return G; }, act, choose, submit, roll, refreshModels, get M() { return M; }, S, get stage() { return stage; }, ask, playerDie, showDice, idb, LLM, VIS };
