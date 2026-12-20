// Dreamwalk: a game whose only output is AI pictures.
// Every key press is an action. The story AI (an Ollama chat model) is the game master: with this scenario's rules
// and the story so far, it decides what that key means here, what happens over the chosen time skip, and what you see
// at the end of it. The image AI (stable-diffusion.cpp through the launcher) then draws that view - grown from the
// previous picture (img2img) so the world stays the same place as you move through it.
const $ = id => document.getElementById(id);

// ------------------------------------------------------------------ worlds (the "pre-prompt" for each scenario)
const PRESETS = {
  temple: { name: "Lost jungle temple", style: "photorealistic, cinematic lighting, lush jungle, volumetric light, highly detailed",
    world: "You are an explorer searching overgrown jungle ruins for a lost temple and its treasure. Stone paths, vines, rivers, crumbling statues, hidden doors, old traps, wild animals, treasure chests with loot. Goal: find the temple's inner chamber and get out alive. Danger is real but fair." },
  town: { name: "Medieval market town", style: "detailed painterly fantasy art, warm light, rich colours",
    world: "A busy medieval market town in a valley: stalls, an inn, a blacksmith, a temple, a castle on the hill. People live their lives and can be talked to; some have work or quests for a stranger. You start at the town gate with a few coins. Goal: make a name for yourself." },
  island: { name: "Deserted island", style: "photorealistic, tropical, golden light, 35mm photo",
    world: "You washed up on a small tropical island after a shipwreck. Beach, palms, jungle hill, a freshwater stream inland, wreckage on the reef. Thirst and the sun matter. Goal: survive and signal a passing ship." },
  station: { name: "Derelict space station", style: "cinematic sci-fi concept art, moody lighting, detailed",
    world: "A research station orbiting a gas giant has gone quiet. You arrive by shuttle. Corridors, labs, a greenhouse, a reactor. Some systems still work, some are dangerous. Goal: restore power and find out what happened to the crew." },
  custom: { name: "Your own world…", style: "", world: "" },
};

// ------------------------------------------------------------------ settings (kept between visits)
const S = Object.assign({ preset: "temple", world: PRESETS.temple.world, style: PRESETS.temple.style, skip: 10, res: 512, cont: 0.55, llm: "" },
  JSON.parse(localStorage.getItem("dream_settings") || "{}"));
const saveSettings = () => localStorage.setItem("dream_settings", JSON.stringify(S));

// ------------------------------------------------------------------ game state
let G = JSON.parse(localStorage.getItem("dream_save") || "null"); // { place, memory, things, inventory, health, status, time_min, events, turn, seed, image, over }
const saveGame = () => { try { localStorage.setItem("dream_save", JSON.stringify(G)); } catch { G.image = null; localStorage.setItem("dream_save", JSON.stringify(G)); } };
function newGame() {
  G = { place: "", memory: "", things: [], inventory: [], health: 100, status: "", time_min: 8 * 60, events: [], turn: 0,
    seed: (Math.random() * 2 ** 31) | 0, image: null, over: false };
}

// ------------------------------------------------------------------ the story AI
const TURN_SCHEMA = { type: "object", properties: {
  narration: { type: "string" }, place: { type: "string" }, scene_memory: { type: "string" },
  image_prompt: { type: "string" }, view: { type: "string", enum: ["same", "moved", "turned", "new_place"] },
  things: { type: "array", items: { type: "object", properties: { name: { type: "string" }, where: { type: "string", enum: ["left", "center", "right"] },
    distance: { type: "string", enum: ["near", "mid", "far"] } }, required: ["name", "where", "distance"] } },
  inventory: { type: "array", items: { type: "string" } }, health: { type: "integer" }, status: { type: "string" },
  minutes_passed: { type: "number" }, game_over: { type: "boolean" } },
  required: ["narration", "place", "scene_memory", "image_prompt", "view", "things", "inventory", "health", "status", "minutes_passed", "game_over"] };

function systemPrompt() {
  return `You are the game master of a first-person adventure game whose ONLY output is a picture of what the player sees, plus one or two sentences of story.
THE WORLD AND ITS RULES:
${S.world || "An open world of your choosing. Make it interesting."}

EVERY TURN you get the state of the game and the player's input: a key they pressed (with what it usually means) or words they typed, and how long it lasts.
1. Work out what the player most likely means here. Pressing "use" while looking at a chest means open it and look inside; at a door, open it; at a person, talk to them; at an item, pick it up. Walking forward follows the path or the way they face.
2. Decide realistically and fairly what happens over that whole time. Things in the world move and act too. Walking for N seconds covers about 1.4 x N metres; after a long walk the view is somewhere new along the way.
3. narration: 1-2 short vivid sentences, second person ("You..."), about what happened. If someone speaks, quote them.
4. image_prompt: what the camera sees RIGHT NOW at the end of the action, first-person eye level. Concrete visual nouns, layout (foreground, middle, background), lighting, time of day, weather. If the player opened or looked into something, show its contents up close. 40-70 words, no story, no "you".
5. view: "same" (nearly the same view), "moved" (walked a little, same area), "turned" (now facing another way), "new_place" (somewhere clearly different, or the first picture).
6. things: up to 6 notable things in the picture, where they are in the frame and how far.
7. place: a short name for where they are. scene_memory: what this area is like and what has been found or changed here (under 80 words) - keep it consistent from turn to turn.
8. inventory: everything the player carries now (only changes when they take, use up or drop things). health 0-100 (only drops if they are hurt). status: a few words (e.g. "tired", "soaked").
9. minutes_passed: game time used. game_over: true only if the player dies or wins.
Never refuse: if something is impossible, say what happens when they try.`;
}

async function askStory(input, seconds) {
  const state = { place: G.place, scene_memory: G.memory, things_in_view: G.things, inventory: G.inventory, health: G.health, status: G.status,
    time: `${String(Math.floor(G.time_min / 60) % 24).padStart(2, "0")}:${String(Math.round(G.time_min % 60)).padStart(2, "0")}, day ${Math.floor(G.time_min / 1440) + 1}`,
    recent_events: G.events.slice(-6) };
  const body = { model: S.llm, stream: false, think: false, format: TURN_SCHEMA, keep_alive: "60m", options: { temperature: 0.75, num_ctx: 8192, num_predict: 700 },
    messages: [{ role: "system", content: systemPrompt() }, { role: "user", content: `STATE:\n${JSON.stringify(state)}\n\nINPUT: ${input}\nDURATION: ${seconds} seconds` }] };
  let r = await fetch("/ollama/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (r.status === 400) { delete body.think; r = await fetch("/ollama/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); }
  const d = await r.json(); if (d.error) throw new Error(d.error);
  return JSON.parse((d.message?.content || "{}").replace(/<think>[\s\S]*?<\/think>/g, "").trim());
}

// ------------------------------------------------------------------ the image AI
let M = null; // /api/models answer
const NEG = "text, words, watermark, signature, blurry, lowres, deformed, distorted, ugly, extra limbs, frame, border, split screen";
async function draw(prompt, view) {
  const info = M?.image?.info || { steps: 1, cfg: 1 };
  const w = S.res, h = Math.max(256, Math.round(w * 0.5625 / 64) * 64);
  const base = { same: 0.38, moved: 0.58, turned: 0.8 }[view];
  const strength = Math.min(0.92, Math.max(0.2, (base ?? 1) + (0.55 - S.cont) * 0.6));
  const useInit = G.image && S.cont > 0 && base != null && strength < 0.9;
  const p = { prompt: `${prompt}, ${S.style}`.replace(/,\s*$/, "") + (info.promptSuffix || ""), negative_prompt: NEG, width: w, height: h,
    cfg_scale: info.cfg, seed: (G.seed + G.turn * 7919) % 2147483647, batch_size: 1, ...(info.sampler ? { sampler_name: info.sampler } : {}) };
  let url = "/sd/sdapi/v1/txt2img";
  p.steps = info.steps;
  if (useInit) { url = "/sd/sdapi/v1/img2img"; p.init_images = [G.image.split(",")[1]]; p.denoising_strength = strength; p.steps = Math.max(2, Math.ceil(info.steps / strength)); }
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(p) });
  const d = await r.json();
  if (!d.images?.[0]) throw new Error(d.error || "the image model returned nothing");
  return "data:image/png;base64," + d.images[0];
}

// ------------------------------------------------------------------ playing a turn
const KEYS = {
  KeyW: { label: "W", motion: "forward", text: s => `[W] walk forward for ${s} seconds (about ${Math.round(s * 1.4)} m), following the path or the way you face` },
  KeyS: { label: "S", motion: "back", text: s => `[S] turn around and walk back the way you came for ${s} seconds` },
  KeyA: { label: "A", motion: "left", text: () => `[A] turn to look left (about 90 degrees)`, secs: 2 },
  KeyD: { label: "D", motion: "right", text: () => `[D] turn to look right (about 90 degrees)`, secs: 2 },
  KeyE: { label: "E", motion: "forward", text: () => `[E] use / interact with what is straight ahead${centerThing() ? ` (the ${centerThing()})` : ""}`, secs: 6 },
  Space: { label: "Space", motion: "up", text: () => `[Space] jump, or climb up onto what is ahead`, secs: 3 },
  KeyF: { label: "F", motion: "forward", text: () => `[F] strike or attack what is ahead${G.inventory.length ? ` with what you hold` : " with your fists"}`, secs: 3 },
  KeyR: { label: "R", motion: "wait", text: s => `[R] stay where you are, rest and watch for ${s} seconds` },
};
const centerThing = () => (G.things || []).filter(t => t.where === "center").sort((a, b) => ["near", "mid", "far"].indexOf(a.distance) - ["near", "mid", "far"].indexOf(b.distance))[0]?.name;

let busy = false, queued = null, held = new Set();
function setBusy(t) { busy = !!t; $("busy").classList.toggle("hidden", !t); if (t) $("busyText").textContent = t; }
const front = () => $("frameA").classList.contains("show") ? $("frameA") : $("frameB");

async function act(input, secs, motion, shown) {
  if (G?.over && !/^The game begins/.test(input)) { say("The story has ended. Open ⚙ and press Start to play again."); return; }
  if (!S.llm) { say("No story AI is available yet: pick or download one in ⚙ (Ollama must be running)."); openPanel(true); return; }
  if (busy) { queued = [input, secs, motion, shown]; return; } // remember the latest press, do it next
  setBusy(`${shown ? shown + " - " : ""}the story AI is deciding…`);
  const f = front(); if (motion) { f.classList.remove("go-forward", "go-back", "go-left", "go-right", "go-up", "go-wait"); void f.offsetWidth; f.classList.add("go-" + motion); }
  try {
    const t = await askStory(input, secs);
    G.turn++;
    G.place = t.place || G.place; G.memory = t.scene_memory || G.memory; G.things = (t.things || []).slice(0, 6);
    G.inventory = Array.isArray(t.inventory) ? t.inventory.slice(0, 30) : G.inventory;
    G.health = Math.max(0, Math.min(100, Number.isFinite(t.health) ? t.health : G.health)); G.status = t.status || "";
    G.time_min += Math.max(secs / 60, Math.min(24 * 60, Number(t.minutes_passed) || 0));
    G.events.push(`${shown || input} -> ${t.narration}`); G.events = G.events.slice(-20);
    G.over = !!t.game_over || G.health <= 0;
    say(t.narration, shown); renderHud();
    if (M?.image?.ready) {
      setBusy("drawing what you see…");
      const img = await draw(t.image_prompt, t.view);
      G.image = img; showImage(img);
    } else say(t.narration + "  (No image AI running - open ⚙ to pick one.)", shown);
    saveGame();
  } catch (e) {
    console.warn(e); say(`Something went wrong: ${e.message}`);
    front().classList.remove("go-forward", "go-back", "go-left", "go-right", "go-up", "go-wait");
  } finally {
    setBusy(false);
    if (queued) { const q = queued; queued = null; act(...q); }
    else { const k = [...held].find(c => KEYS[c]); if (k) pressKey(k); } // still holding the key: keep going
  }
}
function showImage(src) {
  const a = front(), b = a === $("frameA") ? $("frameB") : $("frameA");
  b.classList.remove("go-forward", "go-back", "go-left", "go-right", "go-up", "go-wait");
  b.onload = () => { b.classList.add("show"); a.classList.remove("show"); setTimeout(() => a.classList.remove("go-forward", "go-back", "go-left", "go-right", "go-up", "go-wait"), 700); };
  b.src = src; $("empty").classList.add("hidden");
}
function say(text, you) { $("narr").innerHTML = (you ? `<span class="you">${esc(you)}</span>` : "") + esc(text || ""); }
const esc = s => String(s).replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
function renderHud() {
  if (!G) return;
  const h = Math.floor(G.time_min / 60) % 24, m = Math.round(G.time_min % 60);
  $("place").textContent = G.place || "—";
  $("vitals").textContent = `❤ ${G.health}  ·  🕒 day ${Math.floor(G.time_min / 1440) + 1}, ${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}${G.status ? "  ·  " + G.status : ""}`;
  $("inv").textContent = G.inventory.length ? "🎒 " + G.inventory.join(", ") : "";
}
function pressKey(code) {
  const k = KEYS[code]; if (!k) return;
  const secs = k.secs || S.skip;
  if (!G || !G.turn) return startGame();
  act(k.text(secs), secs, k.motion, `${k.label}${k.secs ? "" : ` · ${fmtSecs(secs)}`}`);
}
function startGame() {
  newGame(); saveGame(); renderHud(); $("narr").textContent = "";
  act(`The game begins. Decide where the player starts in this world and show the first view. Give them a sensible starting inventory for the world.`, 0, null, "▶ start");
}
const fmtSecs = s => s >= 60 ? `${Math.floor(s / 60)} min${s % 60 ? " " + (s % 60) + " s" : ""}` : `${s} s`;

// ------------------------------------------------------------------ input
addEventListener("keydown", ev => {
  if (ev.target.closest("input, textarea, select")) { if (ev.key === "Escape") ev.target.blur(); return; }
  if (ev.code === "Tab") { ev.preventDefault(); openPanel(); return; }
  if (ev.code === "Enter" || ev.code === "KeyT") { ev.preventDefault(); $("cmdInput").focus(); return; }
  if (!KEYS[ev.code]) return;
  ev.preventDefault();
  if (held.has(ev.code)) return; held.add(ev.code);
  pressKey(ev.code);
});
addEventListener("keyup", ev => held.delete(ev.code));
addEventListener("blur", () => held.clear());
$("cmd").addEventListener("submit", ev => {
  ev.preventDefault(); const t = $("cmdInput").value.trim(); if (!t) return;
  $("cmdInput").value = ""; $("cmdInput").blur();
  if (!G || !G.turn) { startGame(); return; }
  act(`[typed] ${t}`, Math.max(5, Math.min(S.skip, 60)), "wait", `“${t}”`);
});
// click a spot in the picture: use / go to whatever is there
$("stage").addEventListener("click", ev => {
  if (!G || !G.turn) return startGame();
  const img = front(); if (!img.naturalWidth) return;
  const r = img.getBoundingClientRect(), k = Math.min(r.width / img.naturalWidth, r.height / img.naturalHeight);
  const w = img.naturalWidth * k, h = img.naturalHeight * k, x = (ev.clientX - r.left - (r.width - w) / 2) / w, y = (ev.clientY - r.top - (r.height - h) / 2) / h;
  if (x < 0 || x > 1 || y < 0 || y > 1) return;
  const where = x < 0.36 ? "left" : x > 0.64 ? "right" : "center", vert = y < 0.36 ? "upper" : y > 0.66 ? "lower" : "middle";
  const thing = (G.things || []).find(t => t.where === where);
  act(`[click] go to and use / interact with ${thing ? `the ${thing.name}` : "whatever is"} at the ${vert} ${where} of the view`, 6, where === "left" ? "left" : where === "right" ? "right" : "forward", `🖱 ${thing ? thing.name : `${vert} ${where}`}`);
});

// ------------------------------------------------------------------ settings panel
function openPanel(force) { $("panel").classList.toggle("hidden", force ? false : !$("panel").classList.contains("hidden")); if (!$("panel").classList.contains("hidden")) refreshModels(); }
$("gear").onclick = () => openPanel();
for (const [id, p] of Object.entries(PRESETS)) $("preset").add(new Option(p.name, id));
$("preset").value = S.preset; $("worldText").value = S.world; $("styleText").value = S.style;
$("preset").onchange = () => { S.preset = $("preset").value; const p = PRESETS[S.preset]; if (p.world || S.preset !== "custom") { S.world = p.world; S.style = p.style; } $("worldText").value = S.world; $("styleText").value = S.style; saveSettings(); };
$("worldText").oninput = () => { S.world = $("worldText").value; saveSettings(); };
$("styleText").oninput = () => { S.style = $("styleText").value; saveSettings(); };
$("startBtn").onclick = () => { openPanel(); startGame(); };
const slider = (id, key, fmt) => { const el = $(id), show = () => $(id + "Val").textContent = fmt(S[key]); el.value = S[key]; show(); el.oninput = () => { S[key] = Number(el.value); show(); saveSettings(); }; };
slider("skip", "skip", fmtSecs);
slider("res", "res", v => `${v}×${Math.max(256, Math.round(v * 0.5625 / 64) * 64)}`);
slider("cont", "cont", v => v === 0 ? "off" : Math.round(v * 100) + "%");

// ------------------------------------------------------------------ models: auto-pick for this PC, or choose / download others
let pollTimer = null, wantImg = null, wantLlm = null;
async function refreshModels() {
  try { M = await (await fetch("/api/models")).json(); } catch { $("hw").textContent = "The launcher isn't answering - start the game with start.bat."; return; }
  const hw = M.hardware || {};
  $("hw").textContent = `Your PC: ${hw.gpus?.[0]?.name || "no graphics card found"}${hw.vramGB ? ` (${hw.vramGB} GB)` : ""}, ${hw.ramGB} GB RAM`;
  // story AI
  const inst = M.llm.installed || [], has = m => inst.includes(m) || inst.includes(m + ":latest");
  const names = [...new Set([...(M.llm.catalog || []).map(c => c.model), ...inst])];
  if (!S.llm || !has(S.llm)) { S.llm = has(M.llm.recommended) ? M.llm.recommended : (M.llm.catalog || []).map(c => c.model).filter(has).pop() || inst[0] || ""; saveSettings(); }
  const sel = $("llm"); sel.innerHTML = "";
  for (const n of names) { const c = (M.llm.catalog || []).find(c => c.model === n);
    sel.add(new Option(`${has(n) ? "" : "⬇ "}${n === M.llm.recommended ? "★ " : ""}${n}${c ? ` - ${c.sizeGB} GB` : ""}`, n)); }
  sel.value = S.llm;
  const pull = wantLlm && M.llm.pulls?.[wantLlm];
  if (pull?.done) { S.llm = wantLlm; wantLlm = null; saveSettings(); sel.value = S.llm; note("llmNote", `Using ${S.llm}.`); }
  else if (pull?.error) { note("llmNote", `${wantLlm}: ${pull.error}`); wantLlm = null; }
  else if (pull) note("llmNote", `Downloading ${wantLlm}… ${pull.pct}% (playing on with ${S.llm || "nothing"} until it's ready)`, pull.pct);
  else note("llmNote", S.llm ? `${(M.llm.catalog || []).find(c => c.model === S.llm)?.why || ""}` : "No chat model downloaded yet - choose one to download it.");
  // image AI
  const isel = $("img"); isel.innerHTML = "";
  for (const t of M.image.tiers) isel.add(new Option(`${t.state === "installed" ? "" : "⬇ "}${t.id === M.image.recommended ? "★ " : ""}${t.id} - ${t.sizeGB} GB${t.minVramGB > (hw.vramGB || 0) ? " (needs a bigger card, slow)" : ""}`, t.id));
  isel.value = wantImg || M.image.active;
  const tw = wantImg && M.image.tiers.find(t => t.id === wantImg);
  if (!M.image.serverInstalled) note("imgNote", "Image generation isn't set up: run start.bat and say yes to it.");
  else if (tw?.state === "downloading") note("imgNote", `Downloading ${tw.id}… ${tw.pct}%`, tw.pct);
  else if (tw?.state === "failed") { note("imgNote", `Download of ${tw.id} failed - see launcher\\imagegen\\download-${tw.id}.log. Choose it again to resume.`); wantImg = null; }
  else if (tw?.state === "installed" && M.image.active !== tw.id) { note("imgNote", `Switching to ${tw.id}…`); await fetch(`/api/models/use?name=${encodeURIComponent(tw.id)}`, { method: "POST" }); }
  else if (wantImg && !M.image.ready) note("imgNote", `Loading ${wantImg} (can take a minute)…`);
  else { if (wantImg && M.image.ready) wantImg = null;
    const cur = M.image.tiers.find(t => t.id === M.image.active), rec = M.image.tiers.find(t => t.id === M.image.recommended);
    note("imgNote", (M.image.ready ? `Using ${M.image.active}: ${cur?.why || ""}` : "The image server isn't running.")
      + (rec && rec.state !== "installed" && rec.id !== M.image.active ? `  ★ Better for your PC: ${rec.id} (${rec.sizeGB} GB) - choose it to download.` : "")); }
  const working = wantImg || wantLlm;
  clearTimeout(pollTimer); if (working) pollTimer = setTimeout(refreshModels, 2000);
}
function note(id, text, pct) { $(id).innerHTML = esc(text) + (pct != null ? `<div class="bar"><i style="width:${pct}%"></i></div>` : ""); }
$("llm").onchange = async () => {
  const n = $("llm").value, inst = M.llm.installed || [];
  if (inst.includes(n) || inst.includes(n + ":latest")) { S.llm = n; saveSettings(); refreshModels(); return; }
  wantLlm = n; await fetch(`/api/models/get?kind=llm&name=${encodeURIComponent(n)}`, { method: "POST" }); refreshModels();
};
$("img").onchange = async () => {
  const id = $("img").value, t = M.image.tiers.find(t => t.id === id); wantImg = id;
  if (t.state !== "installed") await fetch(`/api/models/get?kind=image&name=${encodeURIComponent(id)}`, { method: "POST" });
  else await fetch(`/api/models/use?name=${encodeURIComponent(id)}`, { method: "POST" });
  refreshModels();
};

// ------------------------------------------------------------------ boot
refreshModels();
if (G?.image) { showImage(G.image); renderHud(); say(G.events.at(-1)?.split(" -> ").pop() || ""); }
else if (G?.turn) renderHud();
window.dream = { get G() { return G; }, act, pressKey, refreshModels, get M() { return M; }, S };
