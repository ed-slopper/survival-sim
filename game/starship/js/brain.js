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

async function chat(system, user, schema, temperature = 0.6, maxTokens = 500) {
  const t0 = performance.now();
  const body = { model: modelName, stream: false, think: false, format: schema,
    options: { temperature, num_ctx: 8192, num_predict: maxTokens }, messages: [{ role: "system", content: system }, { role: "user", content: user }] };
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
  "synthesize_cure", "beam_aboard", "crew_go_to", "crew_follow", "crew_stay", "intercom", "status_report"];
export const ROOMS = ["", "bridge", "corridor", "medbay", "engineering", "cargo", "mess", "airlock"];

const ORDER_HELP = `ORDERS (pick exactly one):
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
intercom = shipwide announcement; status_report = ask for a report (answer from STATE only)`;

const EXAMPLES = `EXAMPLES
captain: "scan the ship for anything unusual" -> {"addressee":"science","order":"scan_ship","room":"","override":false,"reply":"Running an internal sweep now, Captain.","vessel_reply":"","vessel_action":"none"}
captain: "comm Ruth, vent the cargo bay" (Ruth = engineer) -> {"addressee":"engineer","order":"vent_room","room":"cargo","override":false,"reply":"Venting cargo. Stand by.","vessel_reply":"","vessel_action":"none"}
captain: "Doctor, come with me" -> {"addressee":"doctor","order":"crew_follow","room":"","override":false,"reply":"Right behind you.","vessel_reply":"","vessel_action":"none"}
captain (ship.channel_open is true): "This is the Halcyon. Identify yourselves." -> {"addressee":"vessel","order":"none","room":"","override":false,"reply":"","vessel_reply":"Halcyon, this is Captain Orrin of the Morrow. We have no quarrel with you.","vessel_action":"none"}  (write YOUR OWN line for the real captain, true to HIDDEN_TRUTH - never copy this one)
captain: "how are you feeling?" (to the helm officer) -> {"addressee":"helm","order":"none","room":"","override":false,"reply":"Tired, sir, but steady.","vessel_reply":"","vessel_action":"none"}`;

export async function interpret(text, ctx) {
  const ids = [...ctx.crew.map(c => c.id), "vessel", "ship"];
  const schema = { type: "object", required: ["addressee", "order", "room", "override", "reply", "vessel_reply", "vessel_action"], properties: {
    addressee: { type: "string", enum: ids }, order: { type: "string", enum: ORDERS }, room: { type: "string", enum: ROOMS }, override: { type: "boolean" },
    reply: { type: "string", maxLength: 300 }, vessel_reply: { type: "string", maxLength: 300 },
    vessel_action: { type: "string", enum: ["none", "comply", "flee", "attack", "send_survivors", "surrender"] } } };
  const system = `You are the crew of the starship Halcyon answering the CAPTAIN (the player). You do NOT decide what happens. You pick ONE order that matches the captain's words, and write the short spoken reply. The ship's computer then carries the order out (or refuses) - so never claim results in the reply ("scanning now" is fine, "the scan shows X" is not, unless X is already in STATE).
${ORDER_HELP}
RULES
- addressee = the crew id being spoken to (match names, first names, roles: "doctor", "Ruth", "helm"). Ship-wide orders with no name: the most fitting bridge officer ("science" for scans, "helm" for course/alerts). "vessel" only when talking to the other ship over an open channel.
- Replies: 1-2 short sentences, in character (background, personality, quirk), only facts in STATE. A crew member may push back on orders that would kill crew, unless the captain says override.
- When ship.channel_open is true, anything the captain says that is not clearly to a named crew member is spoken TO THE OTHER SHIP: addressee "vessel", order "none" (never hail again), and write vessel_reply. Its captain acts according to HIDDEN_TRUTH. When no channel is open: vessel_reply "" and vessel_action "none".
${EXAMPLES}`;
  const user = `STATE:\n${JSON.stringify(ctx)}\n\nCAPTAIN SAYS: "${text}"`;
  return chat(system, user, schema, 0.4);
}
