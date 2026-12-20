// Dreamwalk: a game whose only view is AI pictures, played by clicking.
// Top screen: the picture, with clickable rings on the things in it. Bottom screen: an old parchment map of where you
// have been and the ways on; click a place (or a ring) to choose where to go or what to do, type to add to it or do
// something else, then ✓. The story AI (an Ollama chat model) is the game master: with this world's rules and the story
// so far it decides what happens and what you see. The image AI paints that view (grown from the previous picture so
// the place stays the same); an optional vision AI looks at the picture to place the rings exactly.
// Left: a character sheet - abilities, level, a dice tray (truly random), what you wear and carry, crafting.
import { newMap, setExits, arrive, directionTo, drawMap, DIR_NAMES } from "./dreammap.js";
import { iconFor, imagePause } from "./imagegen.js";
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const clone = o => JSON.parse(JSON.stringify(o));
const postLog = msg => fetch("/api/log", { method: "POST", body: msg }).catch(() => {});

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
const STATS = ["Strength", "Agility", "Endurance", "Wits", "Insight", "Charm"];
const STAT_ICON = { Strength: "💪", Agility: "🤸", Endurance: "🛡️", Wits: "🧠", Insight: "👁️", Charm: "🗣️" };
const mod = v => Math.floor((v - 10) / 2), sgn = n => (n >= 0 ? "+" : "") + n;

// ------------------------------------------------------------------ settings (kept between visits)
const S = Object.assign({ preset: "temple", world: PRESETS.temple.world, style: PRESETS.temple.style, name: "Wanderer", skip: 30, res: 512, cont: 0.55, llm: "", vis: "", needAccept: true },
  JSON.parse(localStorage.getItem("dream_settings") || "{}"));
const saveSettings = () => localStorage.setItem("dream_settings", JSON.stringify(S));

// ------------------------------------------------------------------ dice: the computer rolls, never the AI
export function roll(sides) { // uniform 1..sides from the browser's cryptographic random source (no modulo bias)
  const lim = Math.floor(2 ** 32 / sides) * sides, a = new Uint32Array(1);
  do crypto.getRandomValues(a); while (a[0] >= lim);
  return (a[0] % sides) + 1;
}
const rollStat = () => { const r = [roll(6), roll(6), roll(6), roll(6)].sort((a, b) => a - b); return r[1] + r[2] + r[3]; }; // 4 dice, best 3

// ------------------------------------------------------------------ game state
let G = JSON.parse(localStorage.getItem("dream_save") || "null");
function saveGame() {
  const out = JSON.stringify(G);
  try { localStorage.setItem("dream_save", out); } catch { const g = clone(G); if (g.prev) g.prev.image = null; try { localStorage.setItem("dream_save", JSON.stringify(g)); } catch {} }
}
function newGame() {
  const stats = Object.fromEntries(STATS.map(s => [s, rollStat()])), maxHp = 10 + mod(stats.Endurance) * 2 + 4;
  G = { place: "", memory: "", things: [], log: [], turn: 0, time_min: 8 * 60, status: "", over: false, seed: roll(2 ** 30),
    char: { name: S.name || "Wanderer", level: 1, xp: 0, hp: maxHp, maxHp, stats },
    items: {}, slots: Array(27).fill(null), craft: [null, null, null, null], map: newMap(), image: null, lastDraw: null, prev: null, lastInput: null };
  G.map.nodes.n0.name = "Start";
}

// ------------------------------------------------------------------ talking to the local servers (directly when they allow it, so pictures and the story can overlap)
let OLLAMA = "/ollama", SD = "/sd";
async function probe() {
  try { const r = await fetch("http://127.0.0.1:11434/api/tags", { signal: AbortSignal.timeout(1500) }); if (r.ok) OLLAMA = "http://127.0.0.1:11434"; } catch {}
  try { const r = await fetch("http://127.0.0.1:8767/sdapi/v1/options", { signal: AbortSignal.timeout(1500) }); if (r.ok) SD = "http://127.0.0.1:8767"; } catch {}
}
async function chat(body, signal) {
  body = { stream: false, think: false, keep_alive: "60m", ...body };
  let r = await fetch(OLLAMA + "/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal });
  if (r.status === 400) { delete body.think; r = await fetch(OLLAMA + "/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal }); }
  const d = await r.json(); if (d.error) throw new Error(d.error);
  return JSON.parse((d.message?.content || "{}").replace(/<think>[\s\S]*?<\/think>/g, "").trim());
}

// ------------------------------------------------------------------ the story AI
const KINDS = ["item", "person", "creature", "container", "door", "building", "path", "feature"];
const TURN_SCHEMA = { type: "object", properties: {
  narration: { type: "string" }, place: { type: "string" }, scene_memory: { type: "string" },
  image_prompt: { type: "string" }, view: { type: "string", enum: ["same", "moved", "turned", "new_place"] },
  things: { type: "array", items: { type: "object", properties: { name: { type: "string" }, kind: { type: "string", enum: KINDS }, x: { type: "number" }, y: { type: "number" }, stealable: { type: "boolean" } }, required: ["name", "kind", "x", "y", "stealable"] } },
  exits: { type: "array", items: { type: "object", properties: { name: { type: "string" }, kind: { type: "string", enum: ["path", "building", "landmark", "area", "door", "water"] },
    direction: { type: "string", enum: DIR_NAMES }, distance_m: { type: "number" } }, required: ["name", "kind", "direction", "distance_m"] } },
  moved_m: { type: "number" },
  inventory: { type: "array", items: { type: "object", properties: { name: { type: "string" }, emoji: { type: "string" }, qty: { type: "integer" }, worn: { type: "boolean" }, note: { type: "string" } }, required: ["name", "emoji", "qty", "worn", "note"] } },
  hp_change: { type: "integer" }, status: { type: "string" }, minutes_passed: { type: "number" },
  xp_gain: { type: "integer" }, level_up: { type: "boolean" }, stat_up: { type: "string", enum: [...STATS, ""] },
  roll_needed: { type: "object", properties: { needed: { type: "boolean" }, die: { type: "string", enum: ["d4", "d6", "d8", "d10", "d12", "d20", "d100"] }, stat: { type: "string", enum: [...STATS, ""] }, difficulty: { type: "integer" }, reason: { type: "string" } }, required: ["needed", "die", "stat", "difficulty", "reason"] },
  game_over: { type: "boolean" } },
  required: ["narration", "place", "scene_memory", "image_prompt", "view", "things", "exits", "moved_m", "inventory", "hp_change", "status", "minutes_passed", "xp_gain", "level_up", "stat_up", "roll_needed", "game_over"] };

function systemPrompt() {
  return `You are the game master of a first-person adventure game. Its ONLY view is a picture of what the player sees (made from your image_prompt), a map, and one or two sentences of story.
THE WORLD AND ITS RULES:
${S.world || "An open world of your choosing. Make it interesting."}

The player has abilities (${STATS.join(", ")}: 10 is average, each 2 above adds +1), a level, hit points, and what they carry.
EVERY TURN you get the game state and the player's input: where they clicked (a place on the map, a thing in the picture) and/or words they typed.
1. Work out what they mean here. Using a chest = open it and look inside; a door = open it and go through; a person = talk to them; an item = pick it up.
2. Decide realistically and fairly what happens. The world acts too. Walking N metres takes about N/1.4 seconds.
3. ROLLS: when the outcome of a risky or contested action is really uncertain (climbing, sneaking, stealing, fighting, persuading, lying, spotting something hidden), DON'T decide it: set roll_needed (die d20 usually, the ability that helps, difficulty 5 easy - 10 medium - 15 hard - 20 nearly impossible, and the reason), narrate only the attempt, and change nothing else yet. When the input has a ROLL RESULT, the outcome is already decided by real dice: narrate exactly that success or failure, never the opposite. When the input has a PLAYER ROLL, let that number decide how well it goes (1 = disaster, 20 = best possible).
4. narration: 1-2 short vivid sentences, second person, what happened. Quote anyone who speaks.
5. image_prompt: what the camera sees RIGHT NOW, first-person at eye level. Concrete visual nouns, layout (foreground, middle, background), lighting, time of day, weather. If they opened or looked into something, show its contents up close. 40-70 words, no story, no "you".
6. view: "same" (nearly the same view), "moved" (walked a little), "turned" (facing another way), "new_place" (somewhere clearly different, or the first picture).
7. things: 3-7 things in the picture worth clicking (items, people, containers, doors, paths, buildings), each with x,y = where its centre is in the picture (0..1, 0,0 = top left) - place them where your image_prompt puts them. stealable = it belongs to someone else.
8. exits: 2-6 ways on from where the player now stands: paths, roads, buildings, doors, landmarks, with direction relative to the way they face and rough distance in metres. Always include the way forward along any path.
9. moved_m: how far the player moved this turn (0 if they stayed).
10. inventory: EVERYTHING they carry or wear now, each with name in plain words (e.g. "copper pennies", never an emoji), an emoji, qty, worn true if worn, and a short note (what it is, its value). It only changes when they take, buy, use up, craft, drop or lose things.
11. hp_change: damage as a negative number, healing positive, else 0. status: a few words. minutes_passed: game time used.
12. xp_gain: 0-50 for real achievements (a discovery, a won fight, a clever solution, a quest step). level_up: true when the player has done something that truly deserves it; stat_up: which ability grew.
13. game_over: only if the player dies or finishes the goal.
Never refuse: if something is impossible, say what happens when they try.`;
}
const stateForAI = () => ({ place: G.place, scene_memory: G.memory, things_in_view: G.things.map(t => ({ name: t.name, kind: t.kind, stealable: t.stealable })),
  map_here: G.map.nodes[G.map.cur]?.name, ways_on: Object.values(G.map.nodes).filter(n => !n.visited && n.from === G.map.cur).map(n => `${n.name} (${n.dir})`),
  character: { name: G.char.name, level: G.char.level, hp: `${G.char.hp}/${G.char.maxHp}`, abilities: Object.fromEntries(STATS.map(s => [s, `${G.char.stats[s]} (${sgn(mod(G.char.stats[s]))})`])) },
  inventory: Object.values(G.items).map(i => ({ name: i.name, emoji: i.emoji, qty: i.qty, worn: i.worn, note: i.note })),
  time: clock(), status: G.status, recent_events: G.log.slice(-8).map(l => l.text) });
const clock = () => `day ${Math.floor(G.time_min / 1440) + 1}, ${String(Math.floor(G.time_min / 60) % 24).padStart(2, "0")}:${String(Math.round(G.time_min % 60)).padStart(2, "0")}`;

async function askStory(input, signal) {
  return chat({ model: S.llm, format: TURN_SCHEMA, options: { temperature: 0.75, num_ctx: 8192, num_predict: 1200 },
    messages: [{ role: "system", content: systemPrompt() }, { role: "user", content: `STATE:\n${JSON.stringify(stateForAI())}\n\nINPUT: ${input}` }] }, signal);
}
async function askQuestion(q, signal) {
  return chat({ model: S.llm, format: { type: "object", properties: { answer: { type: "string" } }, required: ["answer"] }, options: { temperature: 0.4, num_ctx: 8192, num_predict: 400 },
    messages: [{ role: "system", content: systemPrompt() + "\n\nNOW THE PLAYER IS ASKING YOU, THE GAME MASTER, A QUESTION about the story, the world, the rules or their things. No time passes and nothing changes. Answer helpfully and honestly in 1-4 sentences, from what the world would make obvious to them (prices, what things are worth, who someone is, what they remember)." },
      { role: "user", content: `STATE:\n${JSON.stringify(stateForAI())}\n\nQUESTION: ${q}` }] }, signal);
}

// ------------------------------------------------------------------ the image AI
let M = null; // /api/models answer
const NEG = "text, words, letters, watermark, signature, blurry, lowres, deformed, distorted, ugly, extra limbs, frame, border, split screen, collage";
let drawSeq = 0;
async function draw(prompt, view, init, signal) {
  const info = M?.image?.info || { steps: 1, cfg: 1 };
  const w = S.res, h = Math.max(256, Math.round(w * 0.5625 / 64) * 64);
  const base = { same: 0.38, moved: 0.58, turned: 0.8 }[view];
  const strength = Math.min(0.92, Math.max(0.2, (base ?? 1) + (0.55 - S.cont) * 0.6));
  const useInit = init && S.cont > 0 && base != null && strength < 0.9;
  const p = { prompt: `${prompt}, ${S.style}`.replace(/,\s*$/, "") + (info.promptSuffix || ""), negative_prompt: NEG, width: w, height: h,
    cfg_scale: info.cfg, seed: (G.seed + G.turn * 7919) % 2147483647, batch_size: 1, steps: info.steps, ...(info.sampler ? { sampler_name: info.sampler } : {}) };
  let url = SD + "/sdapi/v1/txt2img";
  if (useInit) { url = SD + "/sdapi/v1/img2img"; p.init_images = [init.split(",")[1]]; p.denoising_strength = strength; p.steps = Math.max(2, Math.ceil(info.steps / strength)); }
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(p), signal });
  const d = await r.json();
  if (!d.images?.[0]) throw new Error(d.error || "the image model returned nothing");
  return toJpeg("data:image/png;base64," + d.images[0]);
}
const toJpeg = src => new Promise(res => { const im = new Image(); im.onload = () => { const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; c.getContext("2d").drawImage(im, 0, 0); res(c.toDataURL("image/jpeg", 0.9)); }; im.onerror = () => res(src); im.src = src; });
const stopPicture = () => fetch(SD + "/sdapi/v1/interrupt", { method: "POST" }).catch(() => {});

// the vision AI: where exactly are the things in this picture?
async function locate(img, things, signal) {
  if (!S.vis) return things;
  const out = await chat({ model: S.vis, options: { temperature: 0.1, num_ctx: 4096 },
    format: { type: "object", properties: { points: { type: "array", items: { type: "object", properties: { name: { type: "string" }, x: { type: "number" }, y: { type: "number" }, visible: { type: "boolean" } }, required: ["name", "x", "y", "visible"] } } }, required: ["points"] },
    messages: [{ role: "user", images: [img.split(",")[1]], content: `Find these things in the picture: ${things.map(t => t.name).join("; ")}. For each, give x and y of its centre from 0 to 1000 (0,0 = top left corner, 1000,1000 = bottom right) and whether it is really visible. Then add up to 3 other clearly visible things someone exploring might click on.` }] }, signal);
  const pts = out.points || [], res = [];
  for (const t of things) { const p = pts.find(p => p.name.toLowerCase() === t.name.toLowerCase()) || pts.find(p => p.name.toLowerCase().includes(t.name.toLowerCase().split(" ").pop()));
    res.push(p ? { ...t, x: p.x / 1000, y: p.y / 1000 } : t); }
  for (const p of pts) if (!things.some(t => t.name.toLowerCase() === p.name.toLowerCase()) && p.visible && res.length < 9) res.push({ name: p.name, kind: "feature", x: p.x / 1000, y: p.y / 1000, stealable: false });
  return res;
}

// ------------------------------------------------------------------ a turn
let stage = null, ctrl = null, queued = null;
function setBusy(t) { $("busy").classList.toggle("hidden", !t); if (t) $("busyText").textContent = t; renderChip(); }
const front = () => $("frameA").classList.contains("show") ? $("frameA") : $("frameB");
const MOTIONS = ["go-forward", "go-left", "go-right", "go-wait"];

async function act(input, label, opts = {}) {
  if (!S.llm) { say("No story AI yet: choose or download one in ⚙ (Ollama must be running)."); openPanel(true); return; }
  if (G.over && !opts.start) { say("This story has ended. Open ⚙ and press Start to play again."); return; }
  if (stage === "story") { queued = [input, label, opts]; setBusy("the story AI is still deciding - your next choice is waiting…"); return; }
  if (stage) { stopPicture(); drawSeq++; ctrl?.abort(); } // still drawing the last picture: drop it, go on with this
  const myCtrl = ctrl = new AbortController(); stage = "story"; imagePause.set(true);
  setBusy(`${label ? label + " - " : ""}the story AI is deciding…`);
  const f = front(); f.classList.remove(...MOTIONS); void f.offsetWidth; f.classList.add(opts.motion || "go-forward");
  const before = clone({ ...G, prev: null });
  let t;
  try { t = await askStory(input, myCtrl.signal); }
  catch (e) { if (myCtrl.signal.aborted) return; failed(e); return; }
  finally { if (ctrl === myCtrl && stage === "story") stage = null; }
  if (myCtrl.signal.aborted) return;
  if (t.roll_needed?.needed && !/ROLL RESULT|PLAYER ROLL/.test(input)) { // the AI wants dice: nothing happens until they fall
    G.pendingRoll = { ...t.roll_needed, input, label, opts }; showRollAsk();
    say(`${esc(label || "")} - <span class="roll">this needs a roll: ${esc(t.roll_needed.reason)}</span>`, null, true);
    stage = null; setBusy(false); front().classList.remove(...MOTIONS); imagePause.set(false); saveGame(); return;
  }
  G.prev = before; G.lastInput = { input, label, opts };
  applyTurn(t, opts, label);
  saveGame();
  if (queued) { stage = null; setBusy(false); const q = queued; queued = null; act(...q); return; } // you already chose the next move: skip this picture
  if (!M?.image?.ready) { say(t.narration + "  (No image AI running - open ⚙ to choose one.)", label); stage = null; setBusy(false); imagePause.set(false); return; }
  stage = "draw"; const seq = ++drawSeq;
  setBusy("drawing what you see… (choose your next move any time)");
  try {
    G.lastDraw = { prompt: t.image_prompt, view: t.view, init: before.image };
    const img = await draw(t.image_prompt, t.view, before.image, myCtrl.signal);
    if (seq !== drawSeq || myCtrl.signal.aborted) return;
    G.image = img; showImage(img); saveGame();
    if (S.vis && G.things.length) {
      stage = "look"; setBusy("finding the things you can click…");
      try { const placed = await locate(img, G.things, myCtrl.signal); if (seq === drawSeq) { G.things = placed; renderPois(); saveGame(); } } catch (e) { console.warn("vision:", e.message); }
    }
  } catch (e) { if (!myCtrl.signal.aborted) failed(e); }
  finally {
    if (seq === drawSeq) { stage = null; setBusy(false); imagePause.set(false); iconsTick(); }
    if (queued && !stage) { const q = queued; queued = null; act(...q); }
  }
}
function failed(e) { console.warn(e); stage = null; setBusy(false); imagePause.set(false); front().classList.remove(...MOTIONS); say(`Something went wrong: ${e.message}`); if (queued) { const q = queued; queued = null; act(...q); } }

function applyTurn(t, opts, label) {
  G.turn++;
  G.place = t.place || G.place; G.memory = t.scene_memory || G.memory; G.status = t.status || "";
  G.things = (t.things || []).slice(0, 8).map(x => ({ name: x.name, kind: KINDS.includes(x.kind) ? x.kind : "feature", x: clamp01(x.x), y: clamp01(x.y), stealable: !!x.stealable }));
  arrive(G.map, { nodeId: opts.nodeId, place: G.place, moved_m: Number(t.moved_m) || 0 });
  setExits(G.map, (t.exits || []).length ? t.exits : [{ name: "the way ahead", kind: "path", direction: "ahead", distance_m: 40 }, { name: "back the way you came", kind: "path", direction: "behind", distance_m: 30 }]);
  syncInventory(t.inventory || []);
  const c = G.char; c.hp = Math.max(0, Math.min(c.maxHp, c.hp + (Number(t.hp_change) || 0)));
  G.time_min += Math.max(0.5, Math.min(24 * 60, Number(t.minutes_passed) || 1));
  const lines = [];
  if (t.hp_change) lines.push(t.hp_change < 0 ? `❤ ${t.hp_change} HP` : `❤ +${t.hp_change} HP`);
  const xp = Math.max(0, Math.min(100, Number(t.xp_gain) || 0)); if (xp) { c.xp += xp; lines.push(`✨ +${xp} XP`); }
  if (t.level_up || c.xp >= c.level * 100) lines.push(levelUp(t.stat_up));
  G.over = !!t.game_over || c.hp <= 0;
  if (c.hp <= 0) lines.push("💀 You have fallen.");
  G.log.push({ text: `${label || ""} → ${t.narration}`, turn: G.turn }); G.log = G.log.slice(-40);
  say(esc(t.narration) + (lines.length ? `  <span class="roll">${esc(lines.join("  ·  "))}</span>` : ""), label, true);
  renderAll();
}
const clamp01 = v => Math.max(0.04, Math.min(0.96, Number(v) || 0.5));
function levelUp(stat) {
  const c = G.char; c.level++; c.xp = Math.max(0, c.xp - (c.level - 1) * 100);
  const s = STATS.includes(stat) ? stat : STATS.slice().sort((a, b) => c.stats[a] - c.stats[b])[0];
  c.stats[s]++; const gain = Math.max(1, roll(8) + mod(c.stats.Endurance)); c.maxHp += gain; c.hp = c.maxHp;
  return `⬆ LEVEL ${c.level}! ${STAT_ICON[s]} ${s} +1, max HP +${gain}`;
}

// ------------------------------------------------------------------ inventory: the AI says what you have; you arrange it
function syncInventory(list) {
  const seen = new Set();
  for (const it of list.slice(0, 40)) {
    let name = String(it.name || "").trim(); if (!/\p{L}/u.test(name)) name = (String(it.note || "").split(/[,.;(]/)[0].trim().slice(0, 30)) || "thing " + (it.emoji || name); if (!name) continue; seen.add(name);
    const old = G.items[name];
    G.items[name] = { name, emoji: it.emoji || old?.emoji || "📦", qty: Math.max(1, Number(it.qty) || 1), worn: !!it.worn, note: it.note || old?.note || "", since: old?.since ?? G.turn, icon: old?.icon || false };
  }
  for (const n of Object.keys(G.items)) if (!seen.has(n)) delete G.items[n];
  G.slots = G.slots.map(n => n && G.items[n] && !G.items[n].worn ? n : null);
  for (const it of Object.values(G.items)) if (!it.worn && !G.slots.includes(it.name)) { const i = G.slots.indexOf(null); if (i >= 0) G.slots[i] = it.name; else G.slots.push(it.name); }
  G.craft = G.craft.map(n => n && G.items[n] ? n : null);
}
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
function slotHtml(name, src, i, extra = "") {
  const it = name && G.items[name], g = !it && name ? G.things.find(t => t.name === name) : null;
  if (!it && !g) return `<div class="slot" data-src="${src}" data-i="${i}" ${extra}></div>`;
  const pic = it && iconUrl.get(name) ? `<img src="${iconUrl.get(name)}">` : (it ? it.emoji : thingEmoji(g));
  return `<div class="slot full${g?.stealable ? " steal" : ""}" draggable="true" data-src="${src}" data-i="${i}" data-name="${esc(name)}" ${extra}>${pic}${it && it.qty > 1 ? `<span class="q">${it.qty}</span>` : ""}</div>`;
}
const thingEmoji = t => ({ item: "📦", person: "🧑", creature: "🐾", container: "🧰", door: "🚪", building: "🏠", path: "🥾", feature: "✨" })[t.kind] || "✨";
function renderInv() {
  if (!G) return;
  const worn = Object.values(G.items).filter(i => i.worn).map(i => i.name), ground = G.things.filter(t => ["item", "container"].includes(t.kind)).map(t => t.name);
  const wornHtml = big => [...worn, ...Array(Math.max(0, (big ? 8 : 4) - worn.length)).fill(null)].map((n, i) => slotHtml(n, "worn", i)).join("");
  $("wornList").innerHTML = wornHtml(false); $("wornBig").innerHTML = wornHtml(true);
  $("carry").innerHTML = G.slots.slice(0, 18).map((n, i) => slotHtml(n, "carry", i)).join("");
  $("carryBig").innerHTML = G.slots.map((n, i) => slotHtml(n, "carry", i)).join("");
  const gHtml = n => [...ground, ...Array(Math.max(0, n - ground.length)).fill(null)].map((x, i) => slotHtml(x, "ground", i)).join("");
  $("ground").innerHTML = gHtml(6); $("groundBig").innerHTML = gHtml(9);
  $("craftGrid").innerHTML = G.craft.map((n, i) => slotHtml(n, "craft", i)).join("");
}
// drag and drop: moving things around your bag is yours alone; wearing, dropping, picking up and taking are actions
let drag = null;
addEventListener("dragstart", ev => { const s = ev.target.closest?.(".slot.full"); if (!s) return; drag = { src: s.dataset.src, i: +s.dataset.i, name: s.dataset.name }; ev.dataTransfer.setData("text/plain", s.dataset.name); });
addEventListener("dragover", ev => { const s = ev.target.closest?.(".slot, .slots"); if (s && drag) { ev.preventDefault(); document.querySelectorAll(".slot.over").forEach(x => x.classList.remove("over")); ev.target.closest(".slot")?.classList.add("over"); } });
addEventListener("drop", ev => {
  const s = ev.target.closest?.(".slot"), box = ev.target.closest?.(".slots"); document.querySelectorAll(".slot.over").forEach(x => x.classList.remove("over"));
  if (!drag || !box) return; ev.preventDefault();
  const to = s?.dataset.src || (box.classList.contains("worn") ? "worn" : box.classList.contains("ground") ? "ground" : box.classList.contains("craft") ? "craft" : "carry"), i = s ? +s.dataset.i : -1, d = drag; drag = null;
  const g = G.things.find(t => t.name === d.name);
  if (to === "carry" && d.src === "carry" && i >= 0) { [G.slots[d.i], G.slots[i]] = [G.slots[i], G.slots[d.i]]; }
  else if (to === "carry" && d.src === "craft") G.craft[d.i] = null;
  else if (to === "craft" && (d.src === "carry" || d.src === "craft")) { if (d.src === "craft") G.craft[d.i] = null; G.craft[i >= 0 ? i : G.craft.indexOf(null)] = d.name; }
  else if ((to === "carry" || to === "craft") && d.src === "ground") choose(g?.stealable ? `try to take the ${d.name} without being noticed (it belongs to someone)` : `pick up the ${d.name}`, `${g?.stealable ? "🖐 take" : "✋ pick up"} ${d.name}`, { motion: "go-forward" });
  else if (to === "worn" && d.src !== "worn") choose(`put on / wear the ${d.name}`, `👕 wear ${d.name}`, { motion: "go-wait" });
  else if (to === "carry" && d.src === "worn") choose(`take off the ${d.name} and carry it`, `take off ${d.name}`, { motion: "go-wait" });
  else if (to === "ground" && (d.src === "carry" || d.src === "worn")) choose(`drop the ${d.name} here`, `⬇ drop ${d.name}`, { motion: "go-wait" });
  saveGame(); renderInv();
});
addEventListener("dragend", () => { drag = null; document.querySelectorAll(".slot.over").forEach(x => x.classList.remove("over")); });
addEventListener("mousemove", ev => {
  const s = ev.target.closest?.(".slot.full"), tip = $("tip");
  if (!s) { tip.classList.add("hidden"); return; }
  const it = G.items[s.dataset.name], g = G.things.find(t => t.name === s.dataset.name);
  tip.innerHTML = `<b>${esc(s.dataset.name)}</b>${it?.qty > 1 ? ` ×${it.qty}` : ""}${it?.note ? `<br>${esc(it.note)}` : ""}${g?.stealable ? "<br>🖐 belongs to someone" : ""}`;
  tip.style.left = ev.clientX + 14 + "px"; tip.style.top = ev.clientY + 12 + "px"; tip.classList.remove("hidden");
});
$("craftBtn").onclick = () => {
  const parts = G.craft.filter(Boolean); if (!parts.length) { say("Drag things into the crafting squares first."); return; }
  const want = $("craftWant").value.trim();
  choose(`craft: try to make ${want || "something useful"} from ${parts.join(" + ")}`, `🔨 craft ${want || parts.join(" + ")}`, { motion: "go-wait", craft: true });
  $("craftWant").value = ""; $("invWin").classList.add("hidden");
};
$("invOpen").onclick = () => { $("invWin").classList.remove("hidden"); renderInv(); };
$("invClose").onclick = () => $("invWin").classList.add("hidden");
$("invWin").addEventListener("mousedown", ev => { if (ev.target === $("invWin")) $("invWin").classList.add("hidden"); });

// ------------------------------------------------------------------ choosing what to do: click, (type), ✓
let pending = null; // { input, label, opts }
function choose(input, label, opts = {}) {
  if (!G?.turn) { startGame(); return; }
  pending = { input, label, opts };
  const typed = $("cmdInput").value.trim();
  if (!S.needAccept && !typed) return submit();
  $("acceptText").innerHTML = `${esc(label)}${typed ? `<br><small>+ “${esc(typed)}”</small>` : ""}`;
  $("accept").classList.toggle("hidden", !S.needAccept);
  $("submit").classList.remove("hidden"); renderPois(); redrawMap();
}
function clearPending() { pending = null; $("accept").classList.add("hidden"); $("submit").classList.toggle("hidden", !$("cmdInput").value.trim()); renderPois(); redrawMap(); }
let playerRoll = null;
function submit() {
  const typed = $("cmdInput").value.trim();
  if (!pending && !typed) return;
  if (!G?.turn) { startGame(); return; }
  if (asking && typed && !pending) { $("cmdInput").value = ""; clearPending(); ask(typed); return; }
  let input = pending ? pending.input : "", label = pending ? pending.label : `“${typed}”`;
  if (typed) { input = input ? `${input}. The player adds: "${typed}"` : `The player types: "${typed}"`; if (pending) label += ` + “${typed}”`; }
  if (playerRoll) { input += `\nPLAYER ROLL: ${playerRoll.text}`; label += `  🎲${playerRoll.total}`; playerRoll = null; $("rollChip").classList.add("hidden"); }
  const opts = pending?.opts || { motion: "go-wait" };
  $("cmdInput").value = ""; setAsk(false); clearPending();
  if (opts.craft) G.craft = [null, null, null, null];
  act(input, label, opts);
}
$("cmd").addEventListener("submit", ev => { ev.preventDefault(); submit(); });
$("acceptYes").onclick = submit;
$("acceptNo").onclick = clearPending;
$("cmdInput").addEventListener("input", () => {
  const v = $("cmdInput").value.trim();
  $("submit").classList.toggle("hidden", !v && !pending);
  if (!askTouched) setAsk(/\?\s*$/.test(v)); // a question mark: ask the story instead of doing
  if (pending && S.needAccept) $("acceptText").innerHTML = `${esc(pending.label)}${v ? `<br><small>+ “${esc(v)}”</small>` : ""}`;
});
$("cancel").onclick = () => {
  if (pending || $("cmdInput").value) { $("cmdInput").value = ""; clearPending(); if (!stage) return; }
  if (stage) { const wasStory = stage === "story"; ctrl?.abort(); stopPicture(); drawSeq++; stage = null; queued = null; setBusy(false); imagePause.set(false); front().classList.remove(...MOTIONS);
    say(wasStory ? "Cancelled - nothing happened." : "Picture cancelled (the story went on). ⓘ Use ↻ in the model menu to draw it."); postLog("action cancelled"); }
  $("rollAsk").classList.add("hidden"); if (G) G.pendingRoll = null;
};
// questions to the story (no time passes)
let asking = false, askTouched = false;
function setAsk(on) { asking = on; $("mode").textContent = on ? "Ask ?" : "Do"; $("mode").classList.toggle("ask", on); }
$("mode").onclick = () => { askTouched = true; setAsk(!asking); };
async function ask(q) {
  if (!S.llm) return say("No story AI yet: choose one in ⚙.");
  setBusy("the story AI is answering…");
  try { const a = await askQuestion(q); say(`<span class="ans">${esc(a.answer)}</span>`, `❓ ${q}`, true); G.log.push({ text: `asked "${q}" → ${a.answer}`, turn: G.turn }); saveGame(); }
  catch (e) { say(`Couldn't answer: ${e.message}`); }
  finally { setBusy(false); askTouched = false; }
}

// ------------------------------------------------------------------ the picture's rings
function renderPois() {
  const box = $("pois"); box.innerHTML = "";
  const img = front(); if (!G?.things?.length || !img.naturalWidth || stage === "story") return;
  const r = $("top").getBoundingClientRect(), k = Math.min(r.width / img.naturalWidth, r.height / img.naturalHeight);
  const w = img.naturalWidth * k, h = img.naturalHeight * k, x0 = (r.width - w) / 2, y0 = (r.height - h) / 2;
  for (const t of G.things) {
    const d = document.createElement("div"); d.className = `poi ${t.kind}${t.stealable ? " steal" : ""}${pending?.opts?.poi === t.name ? " sel" : ""}`;
    d.style.left = x0 + t.x * w + "px"; d.style.top = y0 + t.y * h + "px";
    d.innerHTML = `<span>${esc(t.name)}${t.stealable ? " 🖐" : ""}</span>`;
    d.onclick = ev => { ev.stopPropagation(); choose(verbFor(t), `${thingEmoji(t)} ${t.name}`, { poi: t.name, motion: t.x < 0.35 ? "go-left" : t.x > 0.65 ? "go-right" : "go-forward" }); };
    box.appendChild(d);
  }
}
const verbFor = t => ({ item: t.stealable ? `try to take the ${t.name} without being noticed (it belongs to someone)` : `pick up the ${t.name}`,
  person: `go up to the ${t.name} and talk to them`, creature: `carefully approach the ${t.name}`, container: `open the ${t.name} and look inside`,
  door: `open the ${t.name} and go through`, building: `go into the ${t.name}`, path: `follow the ${t.name}` })[t.kind] || `go to the ${t.name} and look at it closely`;
// a click on an empty part of the picture: whatever is there
$("top").addEventListener("click", ev => {
  if (ev.target.closest(".poi, #accept, #rollAsk, #narr")) return;
  if (!G?.turn) return startGame();
  const img = front(); if (!img.naturalWidth) return;
  const r = img.getBoundingClientRect(), k = Math.min(r.width / img.naturalWidth, r.height / img.naturalHeight);
  const w = img.naturalWidth * k, h = img.naturalHeight * k, x = (ev.clientX - r.left - (r.width - w) / 2) / w, y = (ev.clientY - r.top - (r.height - h) / 2) / h;
  if (x < 0 || x > 1 || y < 0 || y > 1) return;
  const where = x < 0.36 ? "left" : x > 0.64 ? "right" : "centre", vert = y < 0.36 ? "upper" : y > 0.66 ? "lower" : "middle";
  choose(`go to and look closely at whatever is at the ${vert} ${where} of the view`, `🔎 the ${vert} ${where}`, { motion: where === "left" ? "go-left" : where === "right" ? "go-right" : "go-forward" });
});

// ------------------------------------------------------------------ the map
let mapView = null, hoverNode = null;
function redrawMap() { if (G) mapView = drawMap($("map"), G.map, { pending: pending?.opts, hover: hoverNode }); }
const mapHit = ev => { const r = $("map").getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
  return { x, y, node: mapView?.hits.filter(h => Math.hypot(h.x - x, h.y - y) < 20).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0] }; };
$("map").addEventListener("mousemove", ev => { if (!G) return; const h = mapHit(ev), id = h.node?.id || null;
  $("mapTip").textContent = id ? `${G.map.nodes[id].visited ? "Go back to" : "Go to"} ${G.map.nodes[id].name}` : "Click a place, a path, or open ground to head that way";
  if (id !== hoverNode) { hoverNode = id; redrawMap(); } });
$("map").addEventListener("mouseleave", () => { hoverNode = null; $("mapTip").textContent = ""; redrawMap(); });
$("map").addEventListener("click", ev => {
  if (!G?.turn) return startGame();
  const h = mapHit(ev);
  if (h.node) { const n = G.map.nodes[h.node.id];
    const input = n.kind === "path" && !n.visited ? `follow the ${n.name} for about ${fmtSecs(S.skip)} (about ${Math.round(S.skip * 1.4)} m)` : `go to the ${n.name}${n.visited ? " (back where you were before)" : ""}`;
    choose(input, `🗺 ${n.name}`, { nodeId: n.id, motion: /left/.test(n.dir) ? "go-left" : /right/.test(n.dir) ? "go-right" : "go-forward" }); return; }
  const [wx, wy] = mapView.toWorld(h.x, h.y), d = directionTo(G.map, wx, wy);
  choose(`walk ${d.direction} for about ${d.dist} m and see what is there`, `🗺 ${d.direction}, ${d.dist} m`, { ground: [wx, wy], motion: /left/.test(d.direction) ? "go-left" : /right/.test(d.direction) ? "go-right" : "go-forward" });
});
addEventListener("resize", () => { redrawMap(); renderPois(); });

// ------------------------------------------------------------------ dice tray, abilities, rolls the AI asks for
for (const n of [4, 6, 8, 10, 12, 20, 100]) { const b = document.createElement("button"); b.textContent = "d" + n; b.title = `Roll a ${n}-sided die and add it to your next action`; b.onclick = () => playerDie(n); $("dice").appendChild(b); }
function playerDie(n, stat) {
  const r = roll(n), m = stat ? mod(G.char.stats[stat]) : 0, total = r + m;
  const text = stat ? `${stat} check: d${n} rolled ${r} ${sgn(m)} = ${total}${r === n ? " (natural max!)" : r === 1 ? " (natural 1!)" : ""}` : `d${n} rolled ${r}${n === 20 && r === 20 ? " (natural 20!)" : n === 20 && r === 1 ? " (natural 1!)" : ""}`;
  $("rollOut").textContent = `🎲 ${text}`;
  playerRoll = { text, total }; $("rollChip").textContent = `🎲 ${total} ✕`; $("rollChip").classList.remove("hidden");
  $("submit").classList.remove("hidden"); postLog(`dice: ${text}`);
}
$("rollChip").onclick = () => { playerRoll = null; $("rollChip").classList.add("hidden"); };
function showRollAsk() {
  const p = G.pendingRoll; if (!p) return;
  const m = p.stat ? mod(G.char.stats[p.stat]) : 0;
  $("rollAskText").innerHTML = `🎲 <b>Roll ${esc(p.die)}${p.stat ? ` + ${esc(p.stat)} (${sgn(m)})` : ""}</b> - need ${p.difficulty} or more<br><small>${esc(p.reason)}</small>`;
  $("rollAsk").classList.remove("hidden");
}
$("rollAskBtn").onclick = () => {
  const p = G.pendingRoll; if (!p) return; G.pendingRoll = null; $("rollAsk").classList.add("hidden");
  const sides = Number(String(p.die).slice(1)) || 20, r = roll(sides), m = p.stat ? mod(G.char.stats[p.stat]) : 0, total = r + m;
  const ok = (sides === 20 && r === 20) || (!(sides === 20 && r === 1) && total >= p.difficulty);
  const text = `${p.die} rolled ${r} ${sgn(m)} = ${total} vs ${p.difficulty}: ${ok ? "SUCCESS" : "FAILURE"}${sides === 20 && r === 20 ? " (natural 20 - a great success)" : sides === 20 && r === 1 ? " (natural 1 - a bad failure)" : ""}`;
  $("rollOut").textContent = `🎲 ${text}`; postLog(`roll: ${text}`);
  act(`ROLL RESULT for "${p.input}": ${text}. This outcome is decided by real dice - narrate exactly this ${ok ? "success" : "failure"} and its consequences.`,
    `🎲 ${r}${sgn(m)} = ${total} ${ok ? "✓" : "✗"}`, { ...p.opts, motion: p.opts?.motion || "go-forward" });
};

// ------------------------------------------------------------------ drawing the screens
function showImage(src) {
  const a = front(), b = a === $("frameA") ? $("frameB") : $("frameA");
  b.classList.remove(...MOTIONS);
  b.onload = () => { b.classList.add("show"); a.classList.remove("show"); setTimeout(() => a.classList.remove(...MOTIONS), 700); renderPois(); };
  b.src = src; $("empty").classList.add("hidden");
}
function say(html, you, raw) { $("narr").innerHTML = (you ? `<span class="you">${esc(you)}</span>` : "") + (raw ? html : esc(html || "")); }
function renderSheet() {
  if (!G) return;
  const c = G.char;
  $("charName").textContent = c.name; $("charLevel").textContent = `level ${c.level}`;
  $("hpBar").style.width = `${100 * c.hp / c.maxHp}%`; $("hpText").textContent = `HP ${c.hp} / ${c.maxHp}`;
  $("xpBar").style.width = `${Math.min(100, 100 * c.xp / (c.level * 100))}%`; $("xpText").textContent = `XP ${c.xp} / ${c.level * 100}`;
  $("statusLine").textContent = `📍 ${G.place || "—"} · 🕒 ${clock()}${G.status ? " · " + G.status : ""}`;
  $("stats").innerHTML = STATS.map(s => `<div class="stat" data-stat="${s}" title="Click: roll a ${s} check (d20 ${sgn(mod(c.stats[s]))}) for your next action">${STAT_ICON[s]}<small>${s}</small><b>${c.stats[s]}</b><em>${sgn(mod(c.stats[s]))}</em></div>`).join("");
}
$("stats").addEventListener("click", ev => { const s = ev.target.closest(".stat"); if (s && G) playerDie(20, s.dataset.stat); });
function renderAll() { renderSheet(); renderInv(); redrawMap(); renderPois(); }
const fmtSecs = s => s >= 60 ? `${Math.floor(s / 60)} min${s % 60 ? " " + (s % 60) + " s" : ""}` : `${s} s`;

function startGame() {
  if (stage) return;
  newGame(); saveGame(); $("narr").innerHTML = ""; renderAll();
  const c = G.char;
  postLog(`new game: ${PRESETS[S.preset]?.name || "custom world"}, ${STATS.map(s => `${s} ${c.stats[s]}`).join(", ")}`);
  act(`The game begins. Decide where ${c.name} starts in this world, give a sensible starting inventory for it (with coins if the world uses money), and show the first view.`, "▶ start", { start: true, motion: "go-wait" });
}

// ------------------------------------------------------------------ settings panel
function openPanel(force) { $("panel").classList.toggle("hidden", force ? false : !$("panel").classList.contains("hidden")); $("modelPop").classList.add("hidden"); if (!$("panel").classList.contains("hidden")) refreshModels(); }
$("gear").onclick = () => openPanel();
$("sheetBtn").onclick = () => { document.body.classList.toggle("sheet-open"); localStorage.setItem("dream_sheet", document.body.classList.contains("sheet-open") ? "1" : "0"); setTimeout(() => { redrawMap(); renderPois(); }, 50); };
if (localStorage.getItem("dream_sheet") === "0") document.body.classList.remove("sheet-open");
for (const [id, p] of Object.entries(PRESETS)) $("preset").add(new Option(p.name, id));
$("preset").value = S.preset; $("worldText").value = S.world; $("styleText").value = S.style; $("nameText").value = S.name; $("needAccept").checked = S.needAccept;
$("preset").onchange = () => { S.preset = $("preset").value; const p = PRESETS[S.preset]; if (S.preset !== "custom") { S.world = p.world; S.style = p.style; } $("worldText").value = S.world; $("styleText").value = S.style; saveSettings(); };
$("worldText").oninput = () => { S.world = $("worldText").value; saveSettings(); };
$("styleText").oninput = () => { S.style = $("styleText").value; saveSettings(); };
$("nameText").oninput = () => { S.name = $("nameText").value.trim() || "Wanderer"; saveSettings(); if (G) { G.char.name = S.name; renderSheet(); } };
$("needAccept").onchange = () => { S.needAccept = $("needAccept").checked; saveSettings(); };
$("startBtn").onclick = () => { $("panel").classList.add("hidden"); startGame(); };
const slider = (id, key, fmt) => { const el = $(id), show = () => $(id + "Val").textContent = fmt(S[key]); el.value = S[key]; show(); el.oninput = () => { S[key] = Number(el.value); show(); saveSettings(); }; };
slider("skip", "skip", fmtSecs);
slider("res", "res", v => `${v}×${Math.max(256, Math.round(v * 0.5625 / 64) * 64)}`);
slider("cont", "cont", v => v === 0 ? "off" : Math.round(v * 100) + "%");

// ------------------------------------------------------------------ models: auto-pick for this PC; switch, download, compare
let pollTimer = null, wantImg = null, wantLlm = null, wantVis = null, compare = null; // compare: "image" | "story" after a switch
const has = m => (M?.llm?.installed || []).some(n => n === m || n === m + ":latest");
const canSee = m => (M?.llm?.caps?.[m] || M?.llm?.caps?.[m + ":latest"] || []).includes("vision");
async function refreshModels() {
  try { M = await (await fetch("/api/models")).json(); } catch { $("hw").textContent = "The launcher isn't answering - start the game with start.bat."; renderChip(); return; }
  const hw = M.hardware || {};
  $("hw").textContent = `Your PC: ${hw.gpus?.[0]?.name || "no graphics card found"}${hw.vramGB ? ` (${hw.vramGB} GB)` : ""}, ${hw.ramGB} GB RAM`;
  // story AI
  const cat = M.llm.catalog || [], names = [...new Set([...cat.map(c => c.model), ...(M.llm.installed || [])])];
  if (!S.llm || !has(S.llm)) { S.llm = has(M.llm.recommended) ? M.llm.recommended : cat.map(c => c.model).filter(has).pop() || M.llm.installed?.[0] || ""; saveSettings(); }
  fill($("llm"), names.map(n => [n, `${has(n) ? "" : "⬇ "}${n === M.llm.recommended ? "★ " : ""}${n}${cat.find(c => c.model === n) ? ` - ${cat.find(c => c.model === n).sizeGB} GB` : ""}`]), wantLlm || S.llm);
  pullNote("llmNote", wantLlm, n => { S.llm = n; wantLlm = null; saveSettings(); postLog(`story AI is now ${n}`); compare = "story"; showModelPop(); },
    () => cat.find(c => c.model === S.llm)?.why || "");
  // vision AI
  const vcat = M.llm.visionCatalog || [], vnames = [...new Set([...(M.llm.installed || []).filter(canSee), ...vcat.map(c => c.model)])];
  const vrec = canSee(S.llm) ? S.llm : "qwen2.5vl:3b";
  if (S.vis && !has(S.vis) && !wantVis) { S.vis = ""; saveSettings(); }
  if (!S.vis && !localStorage.getItem("dream_vis_chosen")) { const auto = vnames.find(n => has(n) && canSee(n)); if (auto) { S.vis = auto; saveSettings(); } }
  fill($("vis"), [["", "off - the story AI guesses where things are"], ...vnames.map(n => [n, `${has(n) ? "" : "⬇ "}${n === vrec ? "★ " : ""}${n}${vcat.find(c => c.model === n) ? ` - ${vcat.find(c => c.model === n).sizeGB} GB` : ""}`])], wantVis || S.vis);
  pullNote("visNote", wantVis, n => { S.vis = n; wantVis = null; saveSettings(); postLog(`vision AI is now ${n}`); },
    () => S.vis ? (vcat.find(c => c.model === S.vis)?.why || "Looks at each picture to place the rings.") : `★ ${vrec} would place the rings exactly - choose it to download it.`);
  // image AI
  fill($("img"), M.image.tiers.map(t => [t.id, `${t.state === "installed" ? "" : "⬇ "}${t.id === M.image.recommended ? "★ " : ""}${t.id} - ${t.sizeGB} GB${t.minVramGB > (hw.vramGB || 0) ? " (needs a bigger card, slow)" : ""}`]), wantImg || M.image.active);
  const tw = wantImg && M.image.tiers.find(t => t.id === wantImg);
  if (!M.image.serverInstalled) note("imgNote", "Image generation isn't set up: run start.bat and say yes to it.");
  else if (tw?.state === "downloading") note("imgNote", `Downloading ${tw.id}… ${tw.pct}%`, tw.pct);
  else if (tw?.state === "failed") { note("imgNote", `Download of ${tw.id} failed - see launcher\\imagegen\\download-${tw.id}.log. Choose it again to resume.`); wantImg = null; }
  else if (tw?.state === "installed" && M.image.active !== tw.id) { note("imgNote", `Switching to ${tw.id}…`); await fetch(`/api/models/use?name=${encodeURIComponent(tw.id)}`, { method: "POST" }); }
  else if (wantImg && !M.image.ready) note("imgNote", `Loading ${wantImg} (can take a minute)…`);
  else {
    if (wantImg && M.image.ready) { postLog(`image AI ${wantImg} is loaded`); wantImg = null; compare = "image"; showModelPop(); }
    const cur = M.image.tiers.find(t => t.id === M.image.active), rec = M.image.tiers.find(t => t.id === M.image.recommended);
    note("imgNote", (M.image.ready ? `Using ${M.image.active}: ${cur?.why || ""}` : "The image server isn't running.")
      + (rec && rec.state !== "installed" && rec.id !== M.image.active ? `  ★ Better for your PC: ${rec.id} (${rec.sizeGB} GB) - choose it to download.` : ""));
  }
  renderChip();
  clearTimeout(pollTimer); if (wantImg || wantLlm || wantVis) pollTimer = setTimeout(refreshModels, 2000);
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
$("llm").onchange = async () => {
  const n = $("llm").value;
  if (has(n)) { S.llm = n; saveSettings(); postLog(`story AI switched to ${n} (it loads on the next turn)`); compare = "story"; showModelPop(); refreshModels(); return; }
  wantLlm = n; postLog(`downloading story AI ${n}`); await fetch(`/api/models/get?kind=llm&name=${encodeURIComponent(n)}`, { method: "POST" }); refreshModels();
};
$("vis").onchange = async () => {
  const n = $("vis").value; localStorage.setItem("dream_vis_chosen", "1");
  if (!n || has(n)) { S.vis = n; saveSettings(); postLog(n ? `vision AI switched to ${n}` : "vision AI off"); refreshModels(); return; }
  wantVis = n; postLog(`downloading vision AI ${n}`); await fetch(`/api/models/get?kind=llm&name=${encodeURIComponent(n)}`, { method: "POST" }); refreshModels();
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
  const story = stage === "story" ? `<span class="load">⏳ ${esc(S.llm)}</span>` : wantLlm ? `<span class="load">⬇ ${esc(wantLlm)}</span>` : esc(S.llm || "no story AI");
  const img = wantImg ? `<span class="load">⏳ ${esc(wantImg)}</span>` : stage === "draw" ? `<span class="load">🖌 ${esc(M.image.active)}</span>` : M.image.ready ? esc(M.image.active) : `<span class="bad">off</span>`;
  const vis = wantVis ? `<span class="load">⬇ ${esc(wantVis)}</span>` : stage === "look" ? `<span class="load">👁 ${esc(S.vis)}</span>` : esc(S.vis || "off");
  $("modelChip").innerHTML = `🧠 ${story} · 🎨 ${img} · 👁 ${vis}`;
}
$("modelChip").onclick = () => { if ($("modelPop").classList.contains("hidden")) showModelPop(); else $("modelPop").classList.add("hidden"); };
function showModelPop() {
  const p = $("modelPop"); if (!M) return;
  p.innerHTML = `<b>Models</b><br>🧠 story: ${esc(S.llm)}<br>🎨 image: ${esc(M.image.active)}${M.image.ready ? "" : " (loading…)"}<br>👁 vision: ${esc(S.vis || "off")}
    ${G?.lastDraw ? `<button id="redrawBtn">↻ Redraw this view with ${esc(M.image.active)}</button>` : ""}
    ${G?.prev && G?.lastInput ? `<button id="retellBtn">↻ Retell the last turn with ${esc(S.llm)}</button>` : ""}
    <button id="popSettings" style="background:#3a3f48">⚙ Settings</button>`;
  p.classList.remove("hidden");
  if (compare === "image") $("redrawBtn")?.focus(); if (compare === "story") $("retellBtn")?.focus();
  $("redrawBtn") && ($("redrawBtn").onclick = redraw); $("retellBtn") && ($("retellBtn").onclick = retell); $("popSettings").onclick = () => openPanel(true);
}
async function redraw() { // same moment, same prompt, the image model you just picked
  $("modelPop").classList.add("hidden"); if (stage || !G?.lastDraw) return;
  stage = "draw"; const seq = ++drawSeq, c = ctrl = new AbortController(); setBusy(`redrawing with ${M.image.active}…`); postLog(`redrawing the view with ${M.image.active}`);
  try { const img = await draw(G.lastDraw.prompt, G.lastDraw.view, G.lastDraw.init, c.signal); if (seq === drawSeq) { G.image = img; showImage(img); saveGame(); } }
  catch (e) { if (!c.signal.aborted) say(`Redraw failed: ${e.message}`); }
  finally { if (seq === drawSeq) { stage = null; setBusy(false); } }
}
function retell() { // undo the last turn and play it again with the story AI you just picked
  $("modelPop").classList.add("hidden"); if (stage || !G?.prev || !G.lastInput) return;
  const { input, label, opts } = G.lastInput; postLog(`retelling the last turn with ${S.llm}`);
  G = G.prev; renderAll(); if (G.image) showImage(G.image);
  act(input, `${label} (retold by ${S.llm})`, opts);
}

// ------------------------------------------------------------------ boot
await probe();
await refreshModels();
if (G?.turn) { if (G.image) showImage(G.image); else if (G.lastDraw && M?.image?.ready) setTimeout(redraw, 300); renderAll(); say(G.log.at(-1)?.text.split(" → ").pop() || ""); if (G.pendingRoll) showRollAsk();
  for (const it of Object.values(G.items)) if (it.icon) iconFor(it.name, it.note).then(u => { if (u) { iconUrl.set(it.name, u); renderInv(); } }); }
else { $("empty").innerHTML = `<div>Choose a world in ⚙ (now: <b>${esc(PRESETS[S.preset]?.name || "your own")}</b>) and press <b>Start</b> - or click here to begin.</div>`; $("empty").onclick = startGame; }
setInterval(renderChip, 1000);
window.dream = { get G() { return G; }, act, choose, submit, roll, refreshModels, get M() { return M; }, S, get stage() { return stage; }, ask, rollAsk: () => $("rollAskBtn").click() };
