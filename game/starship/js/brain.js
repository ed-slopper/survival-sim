// Talks to the local model (Ollama via the launcher's /ollama/ proxy).
// The model only ever returns JSON matching a schema; ship.js decides what actually happens.

export let modelName = "qwen3:4b";
export let lastCall = null;

export async function initModel() {
  try {
    const s = await (await fetch("/api/status")).json();
    modelName = localStorage.getItem("adrift_model") || s.model || modelName;
    if (s.installedModels?.length && !s.installedModels.includes(modelName)) modelName = s.installedModels[0];
    return { ok: !!s.ollamaRunning, imagegen: !!s.imagegen, model: modelName };
  } catch { return { ok: false, imagegen: false, model: modelName }; }
}

async function chat(system, user, schema, temperature = 0.6, maxTokens = 500, turns = [], seed = null) {
  const t0 = performance.now();
  const body = { model: modelName, stream: false, think: false, format: schema,
    options: { temperature, num_ctx: 8192, num_predict: maxTokens, ...(seed != null ? { seed } : {}) }, messages: [{ role: "system", content: system }, ...turns, { role: "user", content: user }] };
  const ac = new AbortController(); const timer = setTimeout(() => ac.abort(), 90000);
  let r = await fetch("/ollama/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: ac.signal });
  clearTimeout(timer);
  if (r.status === 400) { delete body.think; r = await fetch("/ollama/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); }
  const data = await r.json();
  if (data.error) throw new Error(data.error);
  const text = (data.message?.content || "").replace(/<think>[\s\S]*?<\/think>/g, "").trim();
  lastCall = { ms: Math.round(performance.now() - t0), system, user, raw: text };
  return JSON.parse(text.match(/\{[\s\S]*\}/)?.[0] || text);
}

// ---------------------------------------------------------------- crew
const ROLES = ["helm officer", "science officer", "chief engineer", "ship's doctor", "security chief"];
const CREW_SCHEMA = { type: "object", required: ["crew"], properties: { crew: { type: "array", minItems: 5, maxItems: 5, items: {
  type: "object", required: ["name", "gender", "age", "background", "personality", "quirk"],
  properties: { name: { type: "string" }, gender: { type: "string", enum: ["female", "male", "nonbinary"] }, age: { type: "integer" },
    background: { type: "string" }, personality: { type: "string" }, quirk: { type: "string" } } } } } };

export const FALLBACK_CREW = [
  { name: "Ines Varga", gender: "female", age: 34, background: "Former cargo hauler pilot who flew the Kessrin run for nine years before joining the survey service.", personality: "dry, unflappable, hates small talk", quirk: "taps the console twice before every course change" },
  { name: "Dr. Tomas Oyelaran", gender: "male", age: 41, background: "Xenobiologist who left a university post after his research station was shut down for budget cuts.", personality: "curious, talks too fast when excited, cautious about risk", quirk: "names every microbe culture after a poet" },
  { name: "Ruth Achterberg", gender: "female", age: 52, background: "Has kept old ships flying for thirty years; rebuilt the Halcyon's reactor housing herself.", personality: "blunt, protective of her engines, secretly sentimental", quirk: "talks to the reactor" },
  { name: "Dr. Samir Haddad", gender: "male", age: 38, background: "Trauma surgeon from a mining colony with no hospital; joined to see somewhere that wasn't underground.", personality: "calm, honest about bad news, stubborn", quirk: "hums while working" },
  { name: "Kaito Brennan", gender: "male", age: 29, background: "Ex-colonial militia, joined after a border skirmish he doesn't talk about.", personality: "alert, loyal, quick to reach for a weapon", quirk: "checks every doorway twice" },
];

export async function generateCrew() {
  const out = await chat(
    "You create believable, original characters for a grounded science-fiction starship drama. No famous characters, no names from existing franchises. Backgrounds are 1-2 sentences, specific and human.",
    `Create the 5 senior crew of a small survey starship, in this order of roles: ${ROLES.join(", ")}. Mixed genders, ages 25-60, diverse names.`,
    CREW_SCHEMA, 0.9, 1800);
  return out.crew.slice(0, 5).map((c, i) => ({ ...FALLBACK_CREW[i], ...c }));
}

// ---------------------------------------------------------------- episode flavour (mechanics are fixed in ship.js)
const EP_SCHEMA = { type: "object", required: ["title", "vessel_name", "vessel_captain", "vessel_species", "vessel_look", "opening"], properties: {
  title: { type: "string" }, vessel_name: { type: "string" }, vessel_captain: { type: "string" }, vessel_species: { type: "string" },
  vessel_look: { type: "string", description: "one sentence: what the vessel looks like on the viewscreen" },
  opening: { type: "string", description: "one or two sentences the helm officer reports when it starts" } } };

export async function flavourEpisode(kind, truth) {
  return chat("You write flavour text for an original, grounded science-fiction episode. Never use names from existing franchises. Short.",
    `Episode kind: ${kind}. What is actually happening: ${truth}.\nInvent a short episode title. ${kind === "vessel" ? "Invent the other vessel's name, its captain's name, an original species and its look." : "There is NO other vessel in this episode: fill the vessel fields with \"none\"."}\nThe opening is ONE OR TWO short spoken sentences (under 200 characters) from the helm officer reporting only the first noticeable sign of THIS situation - nothing else, no anomalies, no other ships.`,
    EP_SCHEMA, 0.9, 700);
}

// ---------------------------------------------------------------- what the captain says -> one order + replies
export const ORDERS = ["none", "red_alert", "yellow_alert", "stand_down", "raise_shields", "lower_shields", "hail_vessel", "close_channel",
  "scan_vessel", "scan_ship", "evasive_course", "fire_weapons", "quarantine_room", "lift_quarantine", "vent_room", "seal_room", "open_room",
  "synthesize_cure", "beam_aboard", "crew_go_to", "crew_follow", "crew_stay", "intercom", "status_report",
  "set_course", "full_stop", "enter_orbit", "leave_orbit", "scan_system", "scan_planet", "send_away_team", "recall_away_team", "standing_order", "cancel_standing_order"];
export const ROOMS = ["", "bridge", "corridor", "medbay", "engineering", "cargo", "mess", "airlock"];

const ORDER_HELP = `ORDERS ("order" = the main one; "also" = any OTHER orders in the same sentence, e.g. "stand down and lower shields" -> order stand_down, also ["lower_shields"]):
none = just conversation / question / status chat
red_alert, yellow_alert, stand_down = alert levels
raise_shields, lower_shields
hail_vessel = open a channel to the other ship; close_channel
scan_vessel = sensor scan of the other ship; scan_ship = internal scan of OUR ship (pathogens, life forms, damage) - use for "scan the ship", "anything unusual aboard"
evasive_course = turn and run; fire_weapons = shoot the other ship
quarantine_room / lift_quarantine, seal_room / open_room = close or open a room's door (needs "room")
vent_room = blow a room's air into space, killing everything inside (needs "room")
synthesize_cure = ask the doctor for the cure
beam_aboard = bring people from the other ship aboard through the airlock
crew_go_to (needs "room"), crew_follow (follow the captain), crew_stay = orders to the addressed crew member
intercom = shipwide announcement; status_report = ask for a report (answer from STATE only)
set_course = fly somewhere at warp: put the place in "destination" in the captain's words ("the nearest unexplored star", "the Varen system", "that ship", "sector 12,5", "north"). full_stop = drop out of warp / hold position
enter_orbit = orbit a planet of the current system ("destination" = which planet); leave_orbit
scan_system = survey the star system we are in; scan_planet = detailed scan of a planet (destination = which)
send_away_team = send a team down to a planet of the current system by shuttle ("destination" = which planet, in the captain's words); recall_away_team = bring them back
standing_order = a task to KEEP doing on its own until done, e.g. "keep exploring until you find a habitable planet with oceans" ("destination" = the whole goal in the captain's words); cancel_standing_order = stop that task
Questions about planets, peoples, history, resources: order "none" and answer ONLY from navigation in STATE - if it isn't there, say sensors don't show that yet. standing_order and away_team in STATE say what's already going on.`;

const EXAMPLES = `EXAMPLES
captain: "scan the ship for anything unusual" -> {"addressee":"science","order":"scan_ship","also":[],"destination":"","room":"","override":false,"reply":"Running an internal sweep now, Captain.","vessel_reply":"","vessel_action":"none"}
captain: "comm Ruth, vent the cargo bay" (Ruth = engineer) -> {"addressee":"engineer","order":"vent_room","also":[],"destination":"","room":"cargo","override":false,"reply":"Venting cargo. Stand by.","vessel_reply":"","vessel_action":"none"}
captain: "Doctor, come with me" -> {"addressee":"doctor","order":"crew_follow","also":[],"destination":"","room":"","override":false,"reply":"Right behind you.","vessel_reply":"","vessel_action":"none"}
captain: "how are you feeling?" (to the helm officer) -> {"addressee":"helm","order":"none","also":[],"destination":"","room":"","override":false,"reply":"Tired, sir, but steady.","vessel_reply":"","vessel_action":"none"}
captain: "take us to the nearest unexplored system" -> {"addressee":"helm","order":"set_course","also":[],"destination":"nearest unexplored system","room":"","override":false,"reply":"Plotting it now.","vessel_reply":"","vessel_action":"none"}
captain: "cancel red alert, shields down" -> {"addressee":"helm","order":"stand_down","also":["lower_shields"],"destination":"","room":"","override":false,"reply":"Standing down. Shields lowering.","vessel_reply":"","vessel_action":"none"}
captain: "send a team down to study the second planet" -> {"addressee":"science","order":"send_away_team","also":[],"destination":"second planet","room":"","override":false,"reply":"I'll take a team down, Captain.","vessel_reply":"","vessel_action":"none"}
captain: "keep exploring until you find a warm planet with liquid water" -> {"addressee":"helm","order":"standing_order","also":[],"destination":"a warm planet with liquid water","room":"","override":false,"reply":"Understood. I'll keep us moving system to system until we find one.","vessel_reply":"","vessel_action":"none"}`;

export async function interpret(text, ctx) {
  const ids = [...ctx.crew.map(c => c.id), "vessel", "ship"];
  const schema = { type: "object", required: ["addressee", "order", "also", "destination", "room", "override", "reply", "vessel_reply", "vessel_action"], properties: {
    also: { type: "array", items: { type: "string", enum: ORDERS }, maxItems: 3 }, destination: { type: "string", maxLength: 80 },
    addressee: { type: "string", enum: ids }, order: { type: "string", enum: ORDERS }, room: { type: "string", enum: ROOMS }, override: { type: "boolean" },
    reply: { type: "string", maxLength: 300 }, vessel_reply: { type: "string", maxLength: 300 },
    vessel_action: { type: "string", enum: ["none", "comply", "flee", "attack", "send_survivors", "surrender"] } } };
  const system = `You are the crew of the starship Halcyon answering the CAPTAIN (the player). You do NOT decide what happens. You pick the order(s) that match the captain's words, and write the short spoken reply. The ship's computer then carries the order out (or refuses) - so never claim results in the reply ("scanning now" is fine, "the scan shows X" is not, unless X is already in STATE).
${ORDER_HELP}
RULES
- addressee = the crew id being spoken to (match names, first names, roles: "doctor", "Ruth", "helm"). Ship-wide orders with no name: the most fitting bridge officer ("science" for scans, "helm" for course/alerts). "vessel" only when talking to the other ship over an open channel.
- Replies: 1-2 short sentences, in character (background, personality, quirk), only facts in STATE. A crew member may push back on orders that would kill crew, unless the captain says override.
- You speak ONLY for the Halcyon's crew. Never speak for the other ship or for the captain: vessel_reply is always "" and vessel_action "none" (another system plays the other ship).
- "conversation" in STATE says who the captain is probably talking to (who they named, are looking at, or were just talking with). Use that as the addressee unless the words clearly name someone else.
- Short follow-ups ("how sure are you?", "why?", "and then?") are about the LAST thing in RECENT CONVERSATION: answer that question directly (a confidence, a reason, a next step), with new words.
${EXAMPLES}`;
  // put the live conversation where the model can't miss it: the person's recent lines, and what the other ship said
  const who = ctx.crew.find(c => c.id === ctx.conversation?.probably_talking_to);
  const recent = who?.recent_conversation?.length ? `\nRECENT CONVERSATION WITH ${who.name}:\n${who.recent_conversation.join("\n")}\n` : "";
  const radio = ctx.vessel_channel_log?.length ? `\nWHAT WAS SAID OVER THE CHANNEL WITH THE OTHER SHIP (the crew heard it):\n${ctx.vessel_channel_log.join("\n")}\n` : "";
  const user = `STATE:\n${JSON.stringify(ctx)}\n${radio}${recent}\nCAPTAIN SAYS: "${text}"\n(Answer this new line - do not repeat an earlier reply.)`;
  let o = await chat(system, user, schema, 0.4);
  const said = new Set((who?.recent_conversation || []).map(l => l.replace(/^[^:]+:\s*/, "").trim()));
  if (o.reply && [...said].some(p => similar(p, o.reply))) o = await chat(system, user + `\n(You already said "${o.reply}". Say something new that answers it.)`, schema, 0.8);
  return o;
}

// ---------------------------------------------------------------- the other ship's captain: its own call, its own role
// Kept separate from the crew call so the model can never answer as the player or as the Halcyon.
const VESSEL_SCHEMA = { type: "object", required: ["reply", "action"], properties: {
  reply: { type: "string", maxLength: 400 },
  action: { type: "string", enum: ["none", "comply", "flee", "attack", "send_survivors", "surrender"] } } };
export async function vesselTalk(v, text, history) {
  const system = `You are ${v.captain}, captain of the ${v.name}, a ${v.species} ship. You are talking over a radio channel to the captain of a different ship, the survey ship Halcyon.
You are NOT the Halcyon's captain and you are NOT its crew. Speak only as yourself, ${v.captain}, in first person, to them.
YOUR SECRET (act on it, never state it outright): ${v.truth_text}
Your ship: ${v.look}. Distance ${Math.round(v.dist)} km. Your state: ${v.state}.
Reply with 1-3 short spoken sentences that answer the LATEST thing they said. Never repeat a line you already said. "action" is what you decide to do now: none (just talking - the usual choice), comply (only when they asked you to do something and you agree), flee, attack (only if you are hostile raiders), send_survivors (send people across to them), surrender.`;
  // earlier exchanges as real chat turns, so the model answers the new question instead of echoing an old answer
  const turns = [];
  for (const h of history.slice(-12)) {
    if (h.startsWith("Halcyon captain: ")) turns.push({ role: "user", content: `THE HALCYON'S CAPTAIN SAYS: "${h.slice(17)}"` });
    else turns.push({ role: "assistant", content: JSON.stringify({ reply: h.replace(/^[^:]+:\s*/, ""), action: "none" }) });
  }
  const said = new Set(history.filter(h => !h.startsWith("Halcyon captain: ")).map(h => h.replace(/^[^:]+:\s*/, "").trim()));
  let out = await chat(system, `THE HALCYON'S CAPTAIN SAYS: "${text}"`, VESSEL_SCHEMA, 0.7, 400, turns);
  if ([...said].some(p => similar(p, out.reply || ""))) out = await chat(system, `THE HALCYON'S CAPTAIN SAYS: "${text}"\n(You already said "${out.reply}". Answer this new question with something new.)`, VESSEL_SCHEMA, 0.9, 400, turns);
  return out;
}

// true when two lines share most of their words (the model's favourite way of repeating itself)
function similar(a, b) {
  const w = x => new Set(String(x).toLowerCase().match(/[a-z']+/g) || []);
  const A = w(a), B = w(b); if (!A.size || !B.size) return false;
  let n = 0; for (const x of A) if (B.has(x)) n++;
  return n / Math.min(A.size, B.size) > 0.7;
}

// ---------------------------------------------------------------- exploration: the AI names and describes what the sensors find
// The physical facts (star type, planet types, gravity, temperature, life, technology level) come from galaxy.js;
// the AI only writes names and words that fit them - so a "gas giant" can't turn into a jungle.
const SYS_SCHEMA = { type: "object", required: ["star_desc", "summary", "planets"], properties: {
  star_desc: { type: "string", maxLength: 160 }, summary: { type: "string", maxLength: 300 },
  planets: { type: "array", items: { type: "object", required: ["desc", "look", "resources", "history", "species_look", "culture", "attitude"], properties: {
    desc: { type: "string", maxLength: 260 }, look: { type: "string", maxLength: 200 },
    resources: { type: "array", items: { type: "string", maxLength: 40 }, maxItems: 4 }, history: { type: "string", maxLength: 320 },
    species_look: { type: "string", maxLength: 220 }, culture: { type: "string", maxLength: 260 }, attitude: { type: "string", maxLength: 160 } } } } } };
// names = { name, planets: [{ name, species }] } from galaxy.js; seed = same seed -> same words (same model)
export async function describeSystem(star, facts, names, seed = null) {
  const list = facts.map((p, i) => `${i + 1}. ${names.planets[i].name}: ${p.kind}; gravity ${p.gravity_g} g; ${p.surface_temp_c}°C; atmosphere: ${p.atmosphere}; water: ${p.water}; moons: ${p.moons}; life: ${p.life}${p.civilization ? `; INTELLIGENT NATIVES called the ${names.planets[i].species}: ${p.civilization}` : ""}`).join("\n");
  const out = await chat(`You are the science officer of an exploration starship writing the first survey of an uncharted star system for a grounded, realistic science-fiction game.
The names are already fixed by the star charts - use them exactly, never rename anything and never borrow names from existing franchises. Stay strictly consistent with the measured FACTS: never add life, oceans or people the facts don't list. Most places are ordinary, quiet and lifeless - write them that way, with real planetary science.
For each planet: desc = 1-2 sentences of what the survey sees; look = a visual description from orbit for a picture (colours, clouds, rings, terrain); resources = 1-4 realistic resources (e.g. "iron ore", "water ice", "helium-3", "rare earths"); history = 1-2 sentences of geological/natural history, or for natives a short history of their civilisation.
Fields species_look, culture, attitude are ONLY for a planet with INTELLIGENT NATIVES (what they look like, how they live and govern themselves at their technology level, and how they would react to visitors from the sky); for every other planet use "".`,
    `The ${names.name} system. Star: ${star.name}. ${facts.length} planet(s), innermost first:\n${list}\n\nWrite the survey: a one-line star description, a 1-2 sentence summary of the ${names.name} system, and the ${facts.length} planets in the same order.`,
    SYS_SCHEMA, seed != null ? 0.7 : 0.85, 2200, [], seed);
  return {
    name: names.name, star_desc: out.star_desc || star.name, summary: out.summary || "",
    planets: facts.map((p, i) => { const w = out.planets?.[i] || {}; return { ...p, name: names.planets[i].name, desc: w.desc || "", look: w.look || p.kind, resources: w.resources || [], history: w.history || "",
      ...(p.civilization ? { species: names.planets[i].species, species_look: w.species_look || "", culture: w.culture || "", attitude: w.attitude || "" } : {}) }; }),
  };
}

const CONTACT_SCHEMA = { type: "object", required: ["vessel_name", "vessel_captain", "vessel_species", "vessel_look"], properties: {
  vessel_name: { type: "string", maxLength: 40 }, vessel_captain: { type: "string", maxLength: 40 }, vessel_species: { type: "string", maxLength: 30 },
  vessel_look: { type: "string", maxLength: 200, description: "one sentence: what the ship looks like on the viewscreen" } } };
export async function describeContact(kind, nearby) {
  const what = { trader: "an independent merchant freighter", survey: "another science/survey ship", patrol: "a local government patrol ship", desperate: "a ship in trouble (you can't tell yet)", pirates: "an anonymous ship (you can't tell its intent yet)", plague: "a passenger transport (you can't tell yet what's wrong)" }[kind];
  return chat("You invent ships for an original, grounded science-fiction game. Never use names from existing franchises. Short, concrete.",
    `Invent ${what}${nearby ? `, operating near ${nearby}` : ""}: its name, its captain's name, the species aboard (often human), and its look in one sentence. Don't reveal any hidden intent in the look.`, CONTACT_SCHEMA, 0.9, 300);
}

const FAB_SCHEMA = { type: "object", required: ["possible", "reason", "name", "emoji", "kind", "mass_kg", "desc"], properties: {
  possible: { type: "boolean" }, reason: { type: "string", maxLength: 140 }, name: { type: "string", maxLength: 40 }, emoji: { type: "string", maxLength: 8 },
  kind: { type: "string", enum: ["food", "drink", "tool", "clothing", "medical", "object"] }, mass_kg: { type: "number" }, desc: { type: "string", maxLength: 300 } } };
export async function fabricateSpec(request) {
  return chat(`You are the starship's matter fabricator computer. It builds inanimate objects, food and drink from stored matter and ship power.
It CAN make: meals, drinks, clothing, hand tools, spare parts, simple medical supplies (bandages, painkillers, splints), furniture up to the size of a chair, toys, art.
It CANNOT make (possible=false, say why in reason): anything alive (animals, plants that grow, people), weapons or explosives (safety lockout), medicines for an unknown disease, rare exotic matter, or anything bigger than its 1 m pad.
reason = ONE short sentence (under 15 words). name = what it makes (short), emoji = one emoji for it, kind, mass_kg = realistic mass, desc = 1-2 sentences describing the object exactly as made.`,
    `REQUEST: "${request}"`, FAB_SCHEMA, 0.3, 300);
}

// ---------------------------------------------------------------- standing orders: turn "find me a habitable world with oceans" into checks the code can run
const GOAL_SCHEMA = { type: "object", required: ["kind", "planet_types", "life", "breathable", "liquid_water", "temp_min_c", "temp_max_c", "max_gravity_g", "resource", "summary"], properties: {
  kind: { type: "string", enum: ["find_planet", "explore", "find_ship"] },
  planet_types: { type: "array", items: { type: "string", enum: ["barren", "gas", "ice", "desert", "lava", "toxic", "ocean", "garden"] }, maxItems: 8 },
  life: { type: "string", enum: ["any", "none", "some_life", "complex_life", "intelligent"] },
  breathable: { type: "boolean" }, liquid_water: { type: "boolean" },
  temp_min_c: { type: "number" }, temp_max_c: { type: "number" }, max_gravity_g: { type: "number" },
  resource: { type: "string", maxLength: 40 }, summary: { type: "string", maxLength: 100 } } };
export async function parseGoal(text) {
  return chat(`Turn a starship captain's standing order into search criteria.
kind: find_planet (look for a planet with some properties), explore (just keep exploring new systems), find_ship (look for another ship).
planet_types: which of barren, gas (gas giant), ice, desert, lava, toxic (greenhouse), ocean, garden (temperate, earth-like) fit; [] = any.
"habitable"/"earth-like"/"could live on" = garden, breathable true, liquid_water true, temp -10..35, max gravity 1.5.
Only set breathable / liquid_water true, or narrow planet_types and temperatures, when the order actually asks for that (or says habitable). "a planet with intelligent life" = planet_types [], life intelligent, breathable false, liquid_water false, temps -300..2000, gravity 10.
life: any (don't care), none, some_life, complex_life (plants/animals), intelligent (natives/civilisation).
temp_min_c/temp_max_c: -300 and 2000 when they don't care. max_gravity_g: 10 when they don't care. resource: a resource they want, or "".
summary: the goal in under 10 words.`, `ORDER: "${text}"`, GOAL_SCHEMA, 0.1, 300);
}

// ---------------------------------------------------------------- away missions: the code decides what happened, the AI writes the report
const AWAY_SCHEMA = { type: "object", required: ["report", "log_entry"], properties: { report: { type: "string", maxLength: 420 }, log_entry: { type: "string", maxLength: 160 } } };
export async function awayReport(leader, planet, sysName, purpose, outcome, seed = null) {
  return chat(`You are ${leader.name}, ${leader.role} of the survey ship Halcyon, reporting to the captain over the comm after an away mission. Grounded, realistic science fiction; original, no franchise names.
Use ONLY the facts given: never invent life, people, ruins or danger that the facts don't contain. Most missions are routine - say so plainly. Speak in character (${leader.personality || "professional"}), 2-4 sentences.
report = what you'd say to the captain. log_entry = one dry line for the ship's log.`,
    `PLANET ${planet.name} (${sysName} system): ${planet.kind}, ${planet.gravity_g} g, ${planet.surface_temp_c} °C, atmosphere ${planet.atmosphere}, water ${planet.water}, life ${planet.life}${planet.civilization ? `, natives: the ${planet.species} (${planet.civilization}); attitude to visitors: ${planet.attitude}` : ""}.
Survey notes: ${planet.desc} ${planet.history}
Known resources: ${(planet.resources || []).join(", ") || "none notable"}.
MISSION PURPOSE: ${purpose}
WHAT HAPPENED (decided, do not change): ${outcome.join(" ")}`, AWAY_SCHEMA, 0.7, 500, [], seed);
}
