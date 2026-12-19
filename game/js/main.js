import * as THREE from "three";
import { newWorld, timeLabel, isDaylight, reachableIds, addLog, wornIds, childrenOf, storageOf, outermost, distToPlayer } from "./world.js";
import { applyProposal, advanceTime, pickUp, drop, aiContext, abilities, overallHealth, spawnShip, spawnDebris, migrateWorld, quickAction, directMove, loadInfo, whereText, wearSlotFor } from "./sim.js";
import { propose, devPropose, getStatus, setModel, modelName, looksEmpty, LOOK_ONLY, aiSettings, lastCall, aiAbort } from "./ai.js";
import { loadEmojiIndex } from "./emoji.js";
import { iconFor, imageStatus } from "./imagegen.js";
import { audio, ambience, music, sfx } from "./sound.js";
import { speak as sayLine, setVoiceEngine, voiceEngine, onVoiceStatus, configureVoice } from "./voice.js";
import { newDesertWorld, DesertView, desertStep, heightAt, initDesertMap, openDesertMap, closeDesertMap, desertMapOpen, drawDesertMap, roadDistance } from "./desert.js";
// Which situation this page is: the sea (index.html) or the desert (desert.html). Same rules, same referee.
const DESERT = document.body.dataset.scenario === "desert";
const SAVE_KEY = DESERT ? "desert_save" : "adrift_save";
let desertView = null, desertT = 9;

const $ = id => document.getElementById(id);
let world = null;
let busy = false;
let lastVersion = -1;

// ------------------------------------------------------------------ renderer / scene
const renderer = new THREE.WebGLRenderer({ canvas: $("view"), antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x9cc6e6, 60, 900);
const camera = new THREE.PerspectiveCamera(70, 1, 0.05, 2000);
const hemi = new THREE.HemisphereLight(0xcfe8ff, 0x1a3550, 1.0);
const sun = new THREE.DirectionalLight(0xffffff, 1.6);
sun.position.set(40, 80, 20);
scene.add(hemi, sun);

function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
addEventListener("resize", resize); resize();

// Ocean: one big plane, waves in a cheap vertex shader
const oceanMat = new THREE.ShaderMaterial({
  uniforms: { uTime: { value: 0 }, uDeep: { value: new THREE.Color(0x0b3a5c) }, uShallow: { value: new THREE.Color(0x2a7fa8) },
    uFog: { value: new THREE.Color(0x9cc6e6) }, uRough: { value: 1 } },
  vertexShader: `uniform float uTime; uniform float uRough; varying float vH; varying float vDist;
    void main(){ vec3 p = position;
      float h = sin(p.x*0.18+uTime*0.9)*0.18 + sin(p.y*0.23-uTime*1.1)*0.14 + sin((p.x+p.y)*0.6+uTime*1.7)*0.05;
      p.z += h*uRough; vH = h;
      vec4 mv = modelViewMatrix*vec4(p,1.0); vDist = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `uniform vec3 uDeep; uniform vec3 uShallow; uniform vec3 uFog; varying float vH; varying float vDist;
    void main(){ vec3 c = mix(uDeep, uShallow, clamp(vH*1.8+0.45,0.,1.));
      c = mix(c, uFog, clamp(vDist/900.0,0.,1.)); gl_FragColor = vec4(c,1.0); }`,
});
const ocean = new THREE.Mesh(new THREE.PlaneGeometry(2000, 2000, 200, 200), oceanMat);
ocean.rotation.x = -Math.PI / 2;
if (!DESERT) scene.add(ocean);

// Boat: a few boxes. Boat-local coordinates: x across (-0.75..0.75), z along (-2.2 bow .. 2.2 stern), floor y=0.1
const boat = new THREE.Group();
if (!DESERT) scene.add(boat);
const hullMat = new THREE.MeshLambertMaterial({ color: 0xf2f2ee });
const woodMat = new THREE.MeshLambertMaterial({ color: 0x8a5a33 });
const box = (w, h, d, x, y, z, mat = hullMat, ry = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.rotation.y = ry; boat.add(m); return m; };
box(1.5, 0.1, 3.8, 0, 0.05, 0.3);                               // floor
box(0.08, 0.6, 3.8, -0.76, 0.3, 0.3); box(0.08, 0.6, 3.8, 0.76, 0.3, 0.3); // sides
box(1.6, 0.6, 0.08, 0, 0.3, 2.2);                               // transom
box(0.08, 0.6, 1.25, -0.4, 0.3, -2.05, hullMat, -0.65);         // bow
box(0.08, 0.6, 1.25, 0.4, 0.3, -2.05, hullMat, 0.65);
box(1.0, 0.1, 0.9, 0, 0.05, -2.0);
box(1.5, 0.06, 0.35, 0, 0.45, 0.3, woodMat);                    // bench
box(1.66, 0.06, 3.9, 0, -0.1, 0.3, new THREE.MeshLambertMaterial({ color: 0x1d4f73 })); // waterline stripe

const rig = new THREE.Object3D();   // player position (boat-local)
(DESERT ? scene : boat).add(rig);
rig.add(camera);
camera.position.y = 1.55;

// ------------------------------------------------------------------ emoji sprites
const texCache = new Map();
function emojiTexture(emoji) {
  if (texCache.has(emoji)) return texCache.get(emoji);
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const g = c.getContext("2d");
  g.font = "100px 'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif";
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(emoji, 64, 72);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  texCache.set(emoji, t); return t;
}
function makeSprite(emoji, size) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: emojiTexture(emoji), transparent: true, depthWrite: false }));
  s.scale.setScalar(size); return s;
}
// Generated item icons (local image model) replace emoji once they are ready
const iconUrls = new Map(), iconTex = new Map();
function wantIcon(e) {
  if (!e || iconUrls.has(e.name)) return;
  iconUrls.set(e.name, null);
  iconFor(e.name, e.desc).then(u => { if (u) { iconUrls.set(e.name, u); lastVersion = -1; } });
}
const look = e => iconUrls.get(e.name) || e.emoji;
function spriteFor(e, size) {
  const url = iconUrls.get(e.name); if (!url) return makeSprite(e.emoji, size);
  if (!iconTex.has(url)) { const t = new THREE.TextureLoader().load(url); t.colorSpace = THREE.SRGBColorSpace; iconTex.set(url, t); }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: iconTex.get(url), transparent: true, depthWrite: false })); s.scale.setScalar(size); return s;
}
const iconHtml = e => iconUrls.get(e.name) ? `<img src="${iconUrls.get(e.name)}" alt="">` : e.emoji;
const sprites = new Map();          // entity id -> sprite
const sightingSprites = new Map();  // sighting name -> sprite
const handSprites = { left: null, right: null };
const pickables = [];

function sizeFor(e) { return Math.min(0.9, Math.max(0.18, Math.cbrt(e.mass_g) * 0.04)); }

function syncScene() {
  pickables.length = 0;
  const seen = new Set();
  for (const e of Object.values(world.entities)) {
    if (!(e.place.kind === "boat" || e.place.kind === "ocean") || e.id === "bench_01") continue;
    seen.add(e.id);
    let s = sprites.get(e.id);
    wantIcon(e);
    if (!s || s.userData.emoji !== look(e)) {
      if (s) s.removeFromParent();
      s = spriteFor(e, sizeFor(e)); s.userData = { id: e.id, emoji: look(e) }; sprites.set(e.id, s);
    }
    const parent = e.place.kind === "boat" && !DESERT ? boat : scene;
    if (s.parent !== parent) parent.add(s);
    const [x, y, z] = e.place.pos;
    if (DESERT && e.feature && e.fixed) { s.material.opacity = 0; s.scale.setScalar(1.6); s.position.set(x, heightAt(world.seed, x, z) + 0.9, z); } // the 3D model shows it; this just makes it pointable
    else s.position.set(x, e.place.kind === "ocean" ? 0.15 : DESERT ? heightAt(world.seed, x, z) + sizeFor(e) / 2 : y + sizeFor(e) / 2, z);
    pickables.push(s);
  }
  for (const [id, s] of sprites) if (!seen.has(id)) { s.removeFromParent(); sprites.delete(id); }
  syncFires();

  // horizon sightings (sim-spawned only)
  const names = new Set(world.env.sightings.map(x => x.name));
  for (const sg of DESERT ? [] : world.env.sightings) {
    if (sightingSprites.has(sg.name)) continue;
    const s = makeSprite(sg.emoji, sg.kind === "land" ? 60 : 25);
    const a = THREE.MathUtils.degToRad(sg.bearing), d = 700;
    s.position.set(Math.sin(a) * d, sg.kind === "land" ? 12 : 8, -Math.cos(a) * d);
    scene.add(s); sightingSprites.set(sg.name, s);
  }
  for (const [n, s] of sightingSprites) if (!names.has(n)) { s.removeFromParent(); sightingSprites.delete(n); }

  // held items float in front of the camera
  for (const hand of ["left", "right"]) {
    const id = world.player.hands[hand], e = id && world.entities[id];
    if (e) wantIcon(e);
    const want = e ? look(e) : null;
    if (handSprites[hand]?.userData.emoji !== want) {
      handSprites[hand]?.removeFromParent(); handSprites[hand] = null;
      if (e) { const s = spriteFor(e, 0.22); s.userData.emoji = want; s.position.set(hand === "left" ? -0.32 : 0.32, -0.28, -0.6); camera.add(s); handSprites[hand] = s; }
    }
  }
  updateHud();
}

// ------------------------------------------------------------------ fire: flames on anything burning, glow at night
const fireSprites = new Map(); // entity id -> sprite
const fireLights = [0, 1, 2].map(() => { const l = new THREE.PointLight(0xff8a30, 0, 14, 1.6); (DESERT ? scene : boat).add(l); return l; });
function syncFires() {
  const lit = new Set();
  for (const e of Object.values(world.entities)) {
    if (!e.burn || !(e.tags.includes("burning") || e.tags.includes("embers"))) continue;
    const root = outermost(world, e); if (!root || root.place.kind !== "boat" || !root.place.pos) continue;
    lit.add(e.id);
    let s = fireSprites.get(e.id);
    if (!s) { s = makeSprite("🔥", 1); s.material.depthWrite = false; fireSprites.set(e.id, s); (DESERT ? scene : boat).add(s); }
    const [x, y, z] = root.place.pos, embers = e.tags.includes("embers");
    const size = embers ? 0.3 : Math.min(3.8, 0.35 + Math.cbrt(e.mass_g / 1000) * 0.55);
    s.userData = { base: size, embers, x, z, y: DESERT ? heightAt(world.seed, x, z) : y };
    s.material.color.set(embers ? 0xff6030 : 0xffffff); s.material.opacity = embers ? 0.75 : 1;
  }
  for (const [id, s] of fireSprites) if (!lit.has(id)) { s.removeFromParent(); fireSprites.delete(id); }
}
function animateFires(t) {
  const list = [...fireSprites.values()];
  for (const [i, s] of list.entries()) {
    const u = s.userData, f = 1 + Math.sin(t * 9 + i) * 0.06 + Math.sin(t * 23 + i * 3) * 0.04;
    s.scale.set(u.base * (2 - f), u.base * f, 1); s.position.set(u.x, u.y + u.base * f * 0.45, u.z);
  }
  // the three nearest fires light the scene (orange, flickering)
  const me = rig.position, near = list.filter(s => !s.userData.embers).sort((a, b) => a.position.distanceToSquared(me) - b.position.distanceToSquared(me));
  fireLights.forEach((l, i) => { const s = near[i]; l.intensity = s ? (4 + Math.sin(t * 13 + i) * 0.8) * Math.min(2.5, s.userData.base) : 0; if (s) l.position.set(s.userData.x, s.userData.y + 0.8, s.userData.z); });
}

// ------------------------------------------------------------------ controls
let yaw = 0, pitch = 0;
const keys = {};
const canvas = $("view");
canvas.addEventListener("click", () => { if (!typing() && document.pointerLockElement !== canvas) canvas.requestPointerLock(); startSound(); });
// left mouse button while looking around = the quick action (sip, bite, scoop, pick up)
canvas.addEventListener("mousedown", ev => { if (ev.button === 0 && document.pointerLockElement === canvas) interact(); });
document.addEventListener("mousemove", ev => {
  if (document.pointerLockElement !== canvas) return;
  yaw -= ev.movementX * 0.0022; pitch -= ev.movementY * 0.0022;
  pitch = Math.max(-1.45, Math.min(1.45, pitch));
});
const typing = () => ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName);
addEventListener("keydown", ev => {
  if (ev.code === "Backquote") { ev.preventDefault(); toggleDev(); return; }
  if (ev.code === "F3") { ev.preventDefault(); toggleDebug(); return; }
  if (DESERT && ev.key === "Escape" && desertMapOpen()) { closeDesertMap(); return; }
  if (invOpen()) { if (["Escape", "KeyE", "KeyI", "Tab"].includes(ev.code)) { ev.preventDefault(); closeInv(); } return; }
  if (typing() || devOpen()) { if (ev.key === "Escape") { $("cmdInput").blur(); if (devOpen()) toggleDev(); } return; }
  keys[ev.code] = true;
  if (ev.code === "KeyT" || ev.code === "Enter") { ev.preventDefault(); document.exitPointerLock(); $("cmdInput").focus(); }
  if (ev.code === "KeyE") { const t = target && world.entities[target]; if (t && !t.fixed) say("sys", pickUp(world, target), true); else openInv(); }
  if (ev.code === "KeyI" || ev.code === "Tab") { ev.preventDefault(); openInv(); }
  if (ev.code === "KeyG") say("sys", drop(world, "right"), true);
  if (ev.code === "KeyH") say("sys", drop(world, "left"), true);
  if (ev.code === "KeyV" && !ev.repeat) startVoice();
  if (ev.code === "KeyC") toggleSit();
  if (ev.code === "KeyM" && DESERT) { desertMapOpen() ? closeDesertMap() : openDesertMap(); }
});
addEventListener("keyup", ev => { keys[ev.code] = false; if (ev.code === "KeyV") stopVoice(); });

let target = null;
const ray = new THREE.Raycaster();
function updateTarget() {
  ray.setFromCamera({ x: 0, y: 0 }, camera);
  ray.far = 3;
  const hit = ray.intersectObjects(pickables, false)[0];
  target = hit ? hit.object.userData.id : null;
  const e = target && world.entities[target];
  if (!e) { const u = heldAction(); $("target").textContent = u ? `🖱 click: ${u.a.label}` : ""; $("targetDesc").textContent = ""; return; }
  const can = reachableIds(world).has(e.id);
  const qa = can && quickAction(world, e), u = heldAction();
  $("target").textContent = `${e.emoji} ${e.name}${!can ? "  ·  out of reach" : u ? `  ·  🖱 ${u.a.label}` : qa ? `  ·  🖱 ${qa.label}` : ""}${e.fixed || !can ? "" : "  ·  E to pick up"}`;
  $("targetDesc").textContent = describe(e);
}

// The quick action of what's in your hands (right hand first)
function heldAction() {
  for (const hand of ["right", "left"]) {
    const e = world.entities[world.player.hands[hand]], a = quickAction(world, e);
    if (a) return { hand, e, a };
  }
  return null;
}
// Left click: use what you hold (sip, bite, scoop), else the thing you look at (sip from it, or pick it up)
function interact() {
  if (busy || !world.player.alive || world.player.rescued) return;
  let use = heldAction();
  const t = target && world.entities[target];
  if (!use && t && reachableIds(world).has(t.id)) {
    const a = quickAction(world, t);
    if (a && a.kind !== "fill") use = { hand: null, e: t, a };
    else if (!t.fixed) { say("sys", pickUp(world, t.id), true); return; }
  }
  if (!use) return;
  const res = applyProposal(world, structuredClone(use.a.proposal), use.a.label);
  for (const line of res.lines) addLog(world, "ai", line);
  for (const line of res.events || []) addLog(world, "world", line);
  if (res.changes?.length) addLog(world, "chg", res.changes.join("   ·   "));
  if (res.ok && use.a.kind !== "fill") playUseAnim(use.hand || "right", use.a.kind === "drink" ? "drink" : "eat");
  if (res.ok && use.a.kind === "fill") sfx("splash");
  world.version++; renderLog(); persist(); checkEnd();
}

// ------------------------------------------------------------------ log / hud
function say(who, text, save) {
  if (!text) return;
  addLog(world, who, text);
  renderLog();
  if (save) { world.version++; persist(); }
}
function renderLog() {
  const el = $("log");
  el.innerHTML = world.log.slice(-40).map(l =>
    `<div class="${l.who}"><span class="t">${timeLabel(l.t).split(", ")[1]}</span>${l.who === "you" ? "▶ " : ""}${escapeHtml(l.text)}</div>`).join("")
    + (busy ? `<div class="thinking">…considering whether that's possible</div>` : "");
  el.scrollTop = el.scrollHeight;
}
const escapeHtml = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

function updateHud() {
  $("clock").textContent = timeLabel(world.time_min);
  $("weather").textContent = { clear: isDaylight(world.time_min) ? "☀️" : "🌙", cloudy: "☁️", rain: "🌧️", storm: "⛈️" }[world.env.weather];
  for (const [hand, el] of [["left", "handL"], ["right", "handR"]]) {
    const e = world.entities[world.player.hands[hand]];
    $(el).querySelector(".e").innerHTML = e ? iconHtml(e) : "✋";
    $(el).querySelector(".n").textContent = e ? e.name : (abilities(world)[hand + "_grip"] ? `${hand} hand` : `${hand} hand (injured)`);
    $(el).title = e ? `${e.name}\n${describe(e)}` : "";
  }
  if (!$("menu").classList.contains("hidden")) renderMenu();
  renderInv();
}

// ------------------------------------------------------------------ actions
$("cmd").addEventListener("submit", ev => { ev.preventDefault(); submit($("cmdInput").value); });

async function submit(text) {
  text = text.trim();
  if (!text || busy || !world.player.alive || world.player.rescued) return;
  $("cmdInput").value = "";
  $("cmdInput").blur();
  say("you", text);
  // "combine them" / "put these together": say which two things, so the AI never has to guess
  const hl = world.entities[world.player.hands.left], hr = world.entities[world.player.hands.right];
  if (/\b(combine|merge|join|attach|put together|tie together|stick together|mix)\b/i.test(text) && hl && hr && !/\b(with|to|and|into)\b.*\w{3}/i.test(text.replace(/\b(them|these|both|together|items|things)\b/gi, ""))) text = `${text} (the ${hr.name} in my right hand and the ${hl.name} in my left hand)`;
  busy = true; renderLog();
  currentAbort = new AbortController(); aiAbort.signal = currentAbort.signal; setBusyUI();
  const tr = { text, time: timeLabel(world.time_min), steps: [], t0: performance.now() };
  traces.unshift(tr); if (traces.length > 15) traces.pop();
  const step = (kind, data) => { tr.steps.push({ kind, ...(lastCall && kind !== "audit" && kind !== "final" ? { ms: lastCall.ms, thinking: lastCall.thinking } : {}), data }); renderDebug(); };
  try {
    const ctx = aiContext(world, target);
    tr.context = ctx;
    let proposal = repair(await propose(ctx, text), text);
    step("proposal", proposal);
    // Dry-run on a copy: does the result match what the AI says happened? Up to two correction rounds.
    // If it still doesn't add up, nothing happens - better than applying a wrong change.
    let complaint = audit(proposal, text);
    for (let round = 0; complaint && round < 2; round++) {
      step("audit", complaint);
      try {
        const fixed = repair(await propose(ctx, text, { previous: proposal, complaint }), text);
        step("correction", fixed);
        proposal = fixed; complaint = audit(fixed, text);
      } catch { break; }
    }
    if (currentAbort?.signal.aborted) throw new DOMException("cancelled", "AbortError");
    if (complaint && !looksEmpty(proposal)) {
      step("audit", "still inconsistent - rejected: " + complaint);
      proposal = { verdict: "need_more", reason: "I couldn't work out exactly what that changes. Try one step at a time, e.g. \"pull the lace out of my left sneaker\".", minutes: 1 };
    }
    const noChange = looksEmpty(proposal);
    const heldBefore = { ...world.player.hands };
    const res = applyProposal(world, proposal, text);
    step("final", { applied: res.ok, lines: res.lines, changes: res.changes, events: res.events || [] });
    if (res.ok && (proposal.ingest || []).length) {
      const id = proposal.ingest[0].id, hand = Object.keys(heldBefore).find(h => heldBefore[h] === id || world.player.hands[h] === id);
      playUseAnim(hand || "right", /drink|sip|gulp/i.test(text) || world.entities[id]?.contents?.length ? "drink" : "eat");
    }
    for (const line of res.lines) { addLog(world, "ai", line); sayLine(line, { voice: "bm_george", gender: "male", rate: 1.0 }); }
    for (const line of res.events || []) addLog(world, "world", line);
    if (res.changes?.some(c => /in the water/.test(c))) sfx("splash");
    if (res.changes?.length) addLog(world, "chg", res.changes.join("   ·   "));
    if (noChange && res.ok) addLog(world, "sys", "(Nothing in the world changed. Try saying it more directly, e.g. \"hold the X in my right hand\".)");
  } catch (err) {
    step("error", err.message);
    if (err.name === "AbortError") { addLog(world, "sys", "(Cancelled - nothing happened.)"); } else
    addLog(world, "sys", `AI error: ${err.message}. Is Ollama running and the model downloaded? (see the launcher window)`);
  }
  tr.total_ms = Math.round(performance.now() - tr.t0);
  renderDebug();
  busy = false; currentAbort = null; aiAbort.signal = null; setBusyUI();
  world.version++;
  renderLog(); persist(); checkEnd();
}

// ------------------------------------------------------------------ F3: see what the AI was given and what it said
const traces = [];
function renderDebug() {
  if ($("debug").classList.contains("hidden")) return;
  const j = o => escapeHtml(typeof o === "string" ? o : JSON.stringify(o, null, 1));
  $("debugBody").innerHTML = traces.map((tr, i) => `
    <details ${i === 0 ? "open" : ""}><summary><b>${escapeHtml(tr.text)}</b> <span class="dim">${tr.time} · ${tr.total_ms ? tr.total_ms + " ms total" : "thinking…"}</span></summary>
      ${tr.steps.map(s => `<div class="dstep d-${s.kind}"><b>${s.kind}</b>${s.ms ? ` <span class="dim">${s.ms} ms</span>` : ""}
        ${s.thinking ? `<details><summary>model's reasoning</summary><pre>${j(s.thinking)}</pre></details>` : ""}
        <pre>${j(s.data)}</pre></div>`).join("")}
      <details><summary>what the AI was told (state)</summary><pre>${j(tr.context || {})}</pre></details>
    </details>`).join("") || `<p class="dim">Do something and the AI's work shows up here.</p>`;
}
function toggleDebug() { $("debug").classList.toggle("hidden"); renderDebug(); }
$("thinkToggle").checked = aiSettings.think;
$("thinkToggle").onchange = ev => { aiSettings.think = ev.target.checked; localStorage.setItem("adrift_think", ev.target.checked ? "1" : "0"); };

// Item words the AI might claim exist. Aliases cover the player's / AI's everyday words.
const ITEM_NOUNS = { lace: ["lace"], shoelace: ["lace"], hook: ["hook"], tab: ["tab"], thread: ["thread", "line"], string: ["string", "line", "lace", "thread"],
  rope: ["rope", "cord", "lace", "line"], cord: ["cord", "lace", "line"], strip: ["strip"], rag: ["rag", "strip", "cloth"], bandage: ["bandage", "strip"],
  bottle: ["bottle"], cup: ["cup"], bowl: ["bowl"], blade: ["blade", "shard", "knife"], knife: ["knife", "blade"], shard: ["shard", "blade", "piece"],
  spear: ["spear"], hat: ["hat"], mirror: ["mirror", "reflect"], bait: ["bait"], plank: ["plank", "wood"], stick: ["stick"], net: ["net"],
  pouch: ["pouch", "bag"], bag: ["bag", "pouch"], sling: ["sling"], jeans: ["jeans"], pants: ["jeans", "pants"], shirt: ["shirt"],
  sneaker: ["sneaker", "shoe"], shoe: ["sneaker", "shoe"], belt: ["belt"], sock: ["sock"], button: ["button"], rivet: ["rivet"],
  wire: ["wire"], paddle: ["paddle"], oar: ["oar"], sail: ["sail"], lens: ["lens"] };

// Deterministic clean-up before auditing: things small models reliably get wrong that the game can fix itself.
function repair(p, text) {
  if (!p || !Array.isArray(p.move)) return p;
  // Tools used AS tools survive: only consume things that became something (a "from" source), were eaten, or the player destroyed
  if (Array.isArray(p.consume) && !/\b(destroy|break|smash|burn|throw|toss|eat|use up|dump|sink|crush|wreck|ruin|discard|feed|fuel|add|chop|fell|cut down|hack|uproot|pull up|melt|cook|light|ignite)\b/i.test(text)) {
    const fromIds = new Set((p.create || []).flatMap(c => c.from || []));
    const ingested = new Set((p.ingest || []).map(i => i.id));
    p.consume = p.consume.filter(id => fromIds.has(id) || ingested.has(id) || !world.entities[id] || world.entities[id].tags?.includes("food"));
  }
  // "take the laces out of my sneakers": drop any move of the sneakers (the part is created from them instead)
  const src = String(text).toLowerCase().match(/\b(\w+)\s+(?:out of|off of|from|off)\s+(?:(?:my|the|your|a|an|both|his|her|each|one)\s+)*([a-z]+)/);
  const VERBS = /^(take|took|pull|pulled|get|got|rip|tear|kick|slip|peel|strip|yank|step|climb|jump|fall|throw|come|it|them|that|this)$/;
  if (src && !VERBS.test(src[1])) {
    const word = src[2].replace(/s$/, "");
    const alias = ITEM_NOUNS[word] || ITEM_NOUNS[src[2]] || [word];
    const isSrc = id => { const e = world.entities[id]; return e && alias.some(a => e.name.toLowerCase().includes(a)); };
    const usedAsSource = (p.create || []).some(c => (c.from || []).some(isSrc));
    if (usedAsSource) {
      p.move = p.move.filter(m => !isSrc(m.id));
      p.consume = (p.consume || []).filter(id => !isSrc(id));
    }
  }
  return p;
}

function audit(p, text) {
  if (!p) return null;
  if (looksEmpty(p) && !LOOK_ONLY.test(text)) {
    return `Your narration says "${p.narration}" but you listed NO changes (move/create/consume/modify/ingest are all empty), so nothing would happen in the game. If it really happened, add the matching entries. If nothing physically changes, keep them empty.`;
  }
  if (p.verdict !== "success" && p.verdict !== "partial") return null;
  // "take the laces OUT OF my sneakers": the sneakers must not be the thing that moves
  const src = String(text).toLowerCase().match(/\b(\w+)\s+(?:out of|off of|from|off)\s+(?:(?:my|the|your|a|an|both|his|her|each|one)\s+)*([a-z]+)/);
  const VERBS = /^(take|took|pull|pulled|get|got|rip|tear|kick|slip|peel|strip|yank|step|climb|jump|fall|throw|come|it|them|that|this)$/;
  if (src && !VERBS.test(src[1])) {
    for (const m of p.move || []) {
      const e = world.entities[m.id]; if (!e) continue;
      const word = src[2].replace(/s$/, "");
      const alias = ITEM_NOUNS[word] || ITEM_NOUNS[src[2]] || [word];
      if (alias.some(a => e.name.toLowerCase().includes(a))) {
        return `The player is taking ${src[1]} OUT OF / OFF the ${e.name}. Do NOT move the ${e.name} itself. Instead CREATE the ${src[1]} with "from": ["${e.id}"] (use "count" if there are several) and leave the ${e.name} where it is.`;
      }
    }
  }
  const copy = structuredClone(world);
  const res = applyProposal(copy, structuredClone(p), text);
  if (!res.ok) return null; // the referee rejects it anyway; the player sees the real reason
  // "sneakers (no laces)" must not count as laces existing
  const names = Object.values(copy.entities).map(e => e.name.toLowerCase().replace(/\b(no|without|minus)\s+[a-z]+/g, "")).join(" | ")
    + " | " + (p.create || []).map(c => `${c.desc || ""} ${(c.materials || []).join(" ")}`.toLowerCase()).join(" | "); // "the stick" now part of a new tool is fine
  const words = String(p.narration || "").toLowerCase().replace(/[^a-z\s]/g, " ").split(/\s+/);
  for (let i = 0; i < words.length; i++) {
    const word = [words[i], words[i].replace(/s$/, ""), words[i].replace(/es$/, "")].find(c => c in ITEM_NOUNS);
    const alias = word && ITEM_NOUNS[word];
    if (!alias) continue;
    if (/^(no|not|without|any|none)$/.test(words[i - 1] || "") || /^(no|not|without)$/.test(words[i - 2] || "")) continue;
    if (alias.some(a => names.includes(a))) continue;
    return `Your narration mentions "${words[i]}", but after your changes no such item exists in the game, so the player would not have it. If it was made, add it to "create" with "from" set to the item it came from (and "count" if there are several). If you meant an existing item, use its exact id. Do not move other items instead.`;
  }
  // "one in each hand" / "in both hands": both hands must hold that kind of item
  const nar = String(p.narration || "").toLowerCase();
  if (/(each hand|both hands|one in each)/.test(nar)) {
    const noun = nar.replace(/[^a-z\s]/g, " ").split(/\s+/).map(x => [x, x.replace(/s$/, ""), x.replace(/es$/, "")].find(c => c in ITEM_NOUNS)).find(Boolean);
    const ok = h => { const e = copy.entities[copy.player.hands[h]]; return e && ITEM_NOUNS[noun].some(a => e.name.toLowerCase().includes(a)); };
    if (noun && !(ok("left") && ok("right"))) {
      return `Your narration says there is a ${noun} in each hand, but after your changes the left hand holds ${copy.entities[copy.player.hands.left]?.name || "nothing"} and the right hand holds ${copy.entities[copy.player.hands.right]?.name || "nothing"}. Create the items (use "count") or move them so each hand really holds one.`;
    }
  }
  // "tie it around your head" / "over your shoulder" means something is worn
  if (/\b(around|on|over|onto|across) your (head|waist|neck|shoulders?|wrists?|arms?|feet|foot|back|chest|belt)\b/.test(nar) && /\b(tie|ties|tied|wear|wears|put|wrap|wraps|wrapped|sling|slings|slung|hang|hangs|drape|knot)\b/.test(nar)
      && ![...(p.move || []), ...(p.create || [])].some(x => x.to === "worn")) {
    return `Your narration says something is put on the player's body, but no "move" or "create" has to "worn" (with a worn_slot like "tied around head"), so in the game it is not on the body. Fix it.`;
  }
  // Narration says it's in a hand, but the hand would hold something else
  for (const hand of ["left", "right"]) {
    const m = String(p.narration || "").toLowerCase().match(new RegExp(`(\\w+)s? in your ${hand} hand`));
    const held = copy.entities[copy.player.hands[hand]];
    if (m && ITEM_NOUNS[m[1]] && !(held && ITEM_NOUNS[m[1]].some(a => held.name.toLowerCase().includes(a)))) {
      return `Your narration says the ${m[1]} is in the ${hand} hand, but after your changes the ${hand} hand holds ${held ? held.name : "nothing"}. Fix "move"/"create" "to" so it matches (each hand holds one item; if both hands are full, put things in the "boat").`;
    }
  }
  return null;
}

function checkEnd() {
  if (!world.player.alive) showOverlay(`You died.\n${timeLabel(world.time_min)}`, "New game", newGame);
  else if (world.player.rescued) showOverlay(`Rescued after ${timeLabel(world.time_min)}.`, "New game", newGame);
}
function showOverlay(text, btn, fn) {
  $("overlayText").textContent = text; $("overlayBtn").textContent = btn;
  $("overlayBtn").onclick = () => { $("overlay").classList.add("hidden"); fn?.(); };
  $("overlay").classList.remove("hidden"); document.exitPointerLock();
}

// ------------------------------------------------------------------ voice (Web Speech API)
// Hold V (or click the mic) to record; release to send. The browser ends recognition on its
// own after pauses, so while V is still held we quietly restart it and keep the text so far.
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec = null, voiceOn = false, voiceText = "", sessionFinal = "", sessionInterim = "";
// ---- Offline voice: record raw audio, encode 16 kHz WAV, transcribe with local whisper.cpp (via launcher proxy)
let whisperAvailable = false;
const local = { ctx: null, stream: null, node: null, chunks: [], rate: 48000, on: false };
async function startLocalVoice() {
  if (local.on || busy) return;
  local.on = true; local.chunks = []; cancelVoice = false; setBusyUI();
  $("mic").classList.add("on"); $("cmdInput").value = ""; $("cmdInput").placeholder = "🎤 listening… release V to send";
  try {
    local.stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } });
    local.ctx = new AudioContext();
    local.rate = local.ctx.sampleRate;
    const src = local.ctx.createMediaStreamSource(local.stream);
    local.node = local.ctx.createScriptProcessor(4096, 1, 1);
    local.node.onaudioprocess = e => { if (local.on) local.chunks.push(new Float32Array(e.inputBuffer.getChannelData(0))); };
    src.connect(local.node); local.node.connect(local.ctx.destination);
    if (!local.on) stopLocalVoice(); // released before the mic opened
  } catch (err) {
    local.on = false; $("mic").classList.remove("on"); resetPlaceholder();
    say("sys", `Microphone unavailable: ${err.message}`);
  }
}
function resetPlaceholder() { $("cmdInput").placeholder = "Press T (or Enter) and type what you try to do…"; }
async function stopLocalVoice() {
  if (!local.on && !local.ctx) return;
  local.on = false;
  $("mic").classList.remove("on");
  local.node?.disconnect(); local.stream?.getTracks().forEach(t => t.stop());
  const rate = local.rate; await local.ctx?.close(); local.ctx = null;
  const total = local.chunks.reduce((s, c) => s + c.length, 0);
  setBusyUI();
  if (total < rate * 0.3 || cancelVoice) { cancelVoice = false; resetPlaceholder(); return; } // too short, or cancelled
  const pcm = new Float32Array(total); let o = 0; for (const c of local.chunks) { pcm.set(c, o); o += c.length; }
  $("cmdInput").placeholder = "📝 transcribing…";
  try {
    const fd = new FormData();
    fd.append("file", new Blob([wav16k(pcm, rate)], { type: "audio/wav" }), "speech.wav");
    fd.append("response_format", "json"); fd.append("temperature", "0");
    transcribing = true; transcribeAbort = new AbortController(); setBusyUI();
    const r = await fetch("/whisper/inference", { method: "POST", body: fd, signal: transcribeAbort.signal });
    const j = await r.json();
    const text = String(j.text || "").replace(/\[[^\]]*\]|\([^)]*\)/g, " ").replace(/\s+/g, " ").trim();
    resetPlaceholder();
    if (text) submit(text); else say("sys", "Didn't catch that.");
  } catch (err) { resetPlaceholder(); if (err.name !== "AbortError") say("sys", `Voice transcription failed: ${err.message}`); else say("sys", "(Cancelled.)"); }
  finally { transcribing = false; transcribeAbort = null; setBusyUI(); }
}
function wav16k(pcm, rate) {
  const ratio = rate / 16000, n = Math.floor(pcm.length / ratio), buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
  const str = (off, s) => [...s].forEach((ch, i) => v.setUint8(off + i, ch.charCodeAt(0)));
  str(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); str(8, "WAVE"); str(12, "fmt "); v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 16000, true); v.setUint32(28, 32000, true);
  v.setUint16(32, 2, true); v.setUint16(34, 16, true); str(36, "data"); v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) {
    // average the samples that fall into this output sample (simple low-pass + resample)
    const a = Math.floor(i * ratio), b = Math.min(pcm.length, Math.floor((i + 1) * ratio));
    let s = 0; for (let k = a; k < b; k++) s += pcm[k]; s /= Math.max(1, b - a);
    v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, s)) * 0x7fff, true);
  }
  return buf;
}

function startVoice() {
  if (whisperAvailable) return startLocalVoice();
  if (!SR) { say("sys", "Voice input needs Chrome or Edge."); return; }
  if (voiceOn || busy) return;
  voiceOn = true; voiceText = ""; cancelVoice = false; setBusyUI();
  $("cmdInput").value = ""; $("mic").classList.add("on");
  beginRecognition();
}
function beginRecognition() {
  sessionFinal = ""; sessionInterim = "";
  rec = new SR(); rec.lang = "en-US"; rec.interimResults = true; rec.continuous = true;
  rec.onresult = ev => {
    sessionFinal = ""; sessionInterim = "";
    for (let i = 0; i < ev.results.length; i++) {
      if (ev.results[i].isFinal) sessionFinal += ev.results[i][0].transcript + " ";
      else sessionInterim += ev.results[i][0].transcript + " ";
    }
    $("cmdInput").value = (voiceText + sessionFinal + sessionInterim).trim();
  };
  rec.onerror = ev => {
    if (ev.error === "no-speech" || ev.error === "aborted") return; // harmless, we restart
    const why = { "not-allowed": "microphone permission was blocked (click the 🔒 in the address bar to allow it)",
      "network": "this browser's online speech service isn't reachable. Restart start.bat and say yes to offline voice",
      "audio-capture": "no microphone found" }[ev.error] || ev.error;
    say("sys", `Voice input stopped: ${why}.`);
    voiceOn = false;
  };
  rec.onend = () => {
    voiceText += sessionFinal + sessionInterim; // keep anything heard, even if not finalised
    rec = null;
    if (voiceOn) { try { beginRecognition(); } catch { finishVoice(); } }
    else finishVoice();
  };
  rec.start();
}
function stopVoice() {
  if (whisperAvailable) return stopLocalVoice();
  if (!voiceOn) return;
  voiceOn = false;
  if (rec) rec.stop(); else finishVoice(); // onend -> finishVoice
}
function finishVoice() {
  $("mic").classList.remove("on");
  const text = cancelVoice ? "" : voiceText.trim(); cancelVoice = false; setBusyUI();
  voiceText = "";
  if (text) submit(text);
}
$("mic").addEventListener("click", () => (voiceOn || local.on) ? stopVoice() : startVoice());

// ------------------------------------------------------------------ inventory (E with nothing to pick up, I, or Tab)
// Like a block game's inventory, but only what you'd really have: two hands, the pockets of what you wear, a pack if
// you find one, the things you wear, and the ground around you. Click an item to lift it, click a slot to put it there.
// Right-click anything that holds things to look inside it.
const inv = { held: null, open: new Set() };
document.body.insertAdjacentHTML("beforeend", `<div id="inv" class="hidden"><div class="invhead"><b>🎒 Inventory</b>
  <span class="dim">click an item to lift it · click a slot to put it there · right-click a bag / pot to look inside · E, I or Esc closes</span><button id="invClose">✕</button></div>
  <div id="invBody"></div><div id="invMsg"></div></div><div id="invCursor"></div><div id="invTip" class="hidden"></div>`);
const invOpen = () => !$("inv").classList.contains("hidden");
function openInv() { inv.held = null; inv.open.clear(); $("inv").classList.remove("hidden"); $("invMsg").textContent = ""; document.exitPointerLock(); renderInv(); }
function closeInv() { inv.held = null; $("inv").classList.add("hidden"); $("invCursor").innerHTML = ""; $("invTip").classList.add("hidden"); }
$("invClose").onclick = closeInv;
function slotHtml(e, dest, label = "") {
  const d = Object.entries(dest).map(([k, v]) => `data-${k}="${escapeHtml(String(v))}"`).join(" ");
  if (!e) return `<div class="slot empty" ${d}>${label ? `<span class="lbl">${escapeHtml(label)}</span>` : ""}</div>`;
  wantIcon(e);
  const kids = childrenOf(world, e.id).length, lit = e.tags?.includes("burning") || e.tags?.includes("embers");
  return `<div class="slot${lit ? " fire" : ""}${inv.open.has(e.id) ? " open" : ""}${inv.held === e.id ? " empty" : ""}" data-id="${e.id}" ${d}>${inv.held === e.id ? "" : iconHtml(e)}${kids ? `<span class="cnt">${kids}</span>` : ""}<span class="lbl">${escapeHtml(label || e.name)}</span></div>`;
}
function renderInv() {
  if (!invOpen()) return;
  const W = world, E = id => W.entities[id], html = [];
  html.push(`<h5>✋ Hands</h5><div class="row">${["left", "right"].map(h => slotHtml(E(W.player.hands[h]), { to: `${h}_hand` }, `${h} hand`)).join("")}</div>`);
  // everything that holds things and is on you (pockets, packs, a pot in your hand), plus anything you opened
  const holders = [...wornIds(W), W.player.hands.left, W.player.hands.right].map(E).filter(e => e && storageOf(e));
  for (const id of inv.open) if (E(id) && storageOf(E(id)) && !holders.includes(E(id)) && reachableIds(W).has(id)) holders.push(E(id));
  for (const h of holders) {
    const st = storageOf(h), kids = childrenOf(W, h.id), cells = [];
    for (let i = 0; i < st.slots; i++) cells.push(slotHtml(kids.find(k => k.place.idx === i) || (kids.every(k => k.place.idx == null) ? kids[i] : null), { to: "inside", container: h.id, idx: i }, st.names?.[i] || ""));
    html.push(`<h5>${h.emoji} ${escapeHtml(h.name)} · ${st.label === "pocket" ? "pockets" : "inside"} <span class="dim">(up to ${st.item_g >= 1000 ? st.item_g / 1000 + " kg" : st.item_g + " g"} each)</span></h5><div class="row">${cells.join("")}</div>`);
  }
  const worn = wornIds(W).map(E);
  html.push(`<h5>👕 Wearing</h5><div class="row">${worn.map(e => slotHtml(e, { to: "worn" }, e.place.slot)).join("")}${slotHtml(null, { to: "worn" }, "wear")}</div>`);
  const ground = [...reachableIds(W)].map(E).filter(e => e && e.place.kind === "boat" && !e.fixed).sort((a, b) => distToPlayer(W, a) - distToPlayer(W, b)).slice(0, 26);
  html.push(`<h5>⬇️ ${DESERT ? "On the ground around you" : "In the boat"}</h5><div class="row">${ground.map(e => slotHtml(e, { to: "boat" })).join("")}${slotHtml(null, { to: "boat" }, DESERT ? "drop" : "put down")}</div>`);
  const ld = loadInfo(W);
  html.push(`<p class="dim">Carrying ${ld.kg} kg${ld.speed < 1 ? ` · walking at ${Math.round(ld.speed * 100)}% speed` : ""}${ld.drain > 1.3 ? ` · tiring ${Math.round((ld.drain - 1) * 100)}% faster` : ""}</p>`);
  $("invBody").innerHTML = html.join("");
  const held = E(inv.held);
  $("invCursor").innerHTML = held ? iconHtml(held) : "";
}
function invMove(id, dest) {
  const msg = directMove(world, id, dest);
  $("invMsg").textContent = msg;
  persist(); syncScene(); renderInv();
  return !msg || !/can't|full|too |taken|isn't|out of reach|already/i.test(msg);
}
$("inv").addEventListener("click", ev => {
  const s = ev.target.closest(".slot"); if (!s) return;
  const id = s.dataset.id, dest = { to: s.dataset.to, container: s.dataset.container, idx: s.dataset.idx != null ? Number(s.dataset.idx) : undefined };
  if (!inv.held) { if (id) { inv.held = id; $("invMsg").textContent = ""; renderInv(); } return; }
  if (id === inv.held) { inv.held = null; renderInv(); return; }
  // dropping onto something that holds things puts it inside; onto anything else, the slot's own place
  const target = id && world.entities[id];
  const to = target && storageOf(target) && dest.to !== "inside" ? { to: "inside", container: target.id } : id && dest.to === "inside" ? { to: "inside", container: dest.container } : dest;
  if (id && dest.to !== "boat" && dest.to !== "worn" && !(target && storageOf(target))) { $("invMsg").textContent = "That space is taken."; return; }
  if (invMove(inv.held, to)) inv.held = null;
  renderInv();
});
$("inv").addEventListener("contextmenu", ev => {
  ev.preventDefault();
  const s = ev.target.closest(".slot"), e = s && world.entities[s.dataset.id]; if (!e) return;
  if (!storageOf(e)) { $("invMsg").textContent = `The ${e.name} can't hold anything.`; return; }
  inv.open.has(e.id) ? inv.open.delete(e.id) : inv.open.add(e.id); renderInv();
});
addEventListener("mousemove", ev => {
  if (!invOpen()) return;
  const c = $("invCursor"); c.style.left = ev.clientX + "px"; c.style.top = ev.clientY + "px";
  const s = ev.target.closest?.(".slot"), e = s && world.entities[s.dataset.id], tip = $("invTip");
  if (e && !inv.held) { tip.innerHTML = `<b>${e.emoji} ${escapeHtml(e.name)}</b><br><span class="d">${escapeHtml(whereText(world, e))} · ${escapeHtml(describe(e))}</span>`; tip.classList.remove("hidden"); tip.style.left = Math.min(innerWidth - 310, ev.clientX + 16) + "px"; tip.style.top = ev.clientY + 16 + "px"; }
  else tip.classList.add("hidden");
});

// ------------------------------------------------------------------ chat log: collapse with the button top-left
document.body.insertAdjacentHTML("beforeend", `<button id="logBtn" title="Show / hide the log">☰<span class="badge hidden">0</span></button>`);
let logUnread = 0;
function setLogHidden(h) { $("log").classList.toggle("hidden", h); localStorage.setItem("adrift_log_hidden", h ? "1" : "0"); if (!h) { logUnread = 0; $("logBtn").querySelector(".badge").classList.add("hidden"); } }
$("logBtn").onclick = () => setLogHidden(!$("log").classList.contains("hidden"));
setLogHidden(localStorage.getItem("adrift_log_hidden") === "1");

// ------------------------------------------------------------------ cancel what you just said / typed
let currentAbort = null;
function setBusyUI() {
  const btn = $("cmd").querySelector("button:last-of-type"); // the Try button (doubles as Cancel)
  const working = busy || local.on || voiceOn || transcribing;
  btn.textContent = working ? "✕ Cancel" : "Try"; btn.id = working ? "cancelBtn" : ""; btn.type = working ? "button" : "submit";
}
$("cmd").addEventListener("click", ev => { if (ev.target.id === "cancelBtn") { ev.preventDefault(); cancelAll(); } });
function cancelAll() {
  if (local.on || voiceOn) { cancelVoice = true; stopVoice(); }
  if (transcribeAbort) transcribeAbort.abort();
  if (currentAbort) currentAbort.abort();
}
let cancelVoice = false, transcribing = false, transcribeAbort = null;

// ------------------------------------------------------------------ menu
let tab = "status";
$("menuBtn").onclick = () => { $("menu").classList.toggle("hidden"); renderMenu(); document.exitPointerLock(); };
$("menuClose").onclick = () => $("menu").classList.add("hidden");
document.querySelectorAll("#menu .tabs button[data-tab]").forEach(b => b.onclick = () => {
  tab = b.dataset.tab;
  document.querySelectorAll("#menu .tabs button[data-tab]").forEach(x => x.classList.toggle("on", x === b));
  document.querySelectorAll("#menu .tab").forEach(t => t.classList.toggle("hidden", t.id !== "tab-" + tab));
  renderMenu();
});
function itemRow(emoji, name, desc) {
  return `<div class="item" data-name="${escapeHtml(name)}"><div class="e">${emoji}</div><div><div class="n">${escapeHtml(name)}</div><div class="d">${escapeHtml(desc)}</div></div></div>`;
}
function renderMenu() {
  if (tab === "discovered") {
    const list = Object.values(world.discovered);
    $("tab-discovered").innerHTML = `<p class="dim">Click an item to put its name in your command.</p>` +
      (list.length ? list.map(d => itemRow(iconUrls.get(d.name) ? `<img src="${iconUrls.get(d.name)}" alt="">` : d.emoji, d.name, `${d.desc} — ${d.how} (${d.first_seen})`)).join("") : `<p class="dim">Nothing yet. Pick things up and make things.</p>`);
  }
  if (tab === "carrying") {
    const rows = [];
    const tree = e => { wantIcon(e); const kids = childrenOf(world, e.id), row = itemRow(iconHtml(e), e.name, `${whereText(world, e)} · ${describe(e)}`);
      return kids.length ? `<details class="nest"><summary>${row}</summary>${kids.map(tree).join("")}</details>` : row; };
    for (const h of ["left", "right"]) { const e = world.entities[world.player.hands[h]]; if (e) rows.push(tree(e)); }
    for (const id of wornIds(world)) rows.push(tree(world.entities[id]));
    const ld = loadInfo(world); rows.push(`<p class="dim">Total carried: ${ld.kg} kg${ld.speed < 1 ? ` · walking at ${Math.round(ld.speed * 100)}% speed` : ""}. Press E (looking at nothing), I or Tab for the inventory.</p>`);
    $("tab-carrying").innerHTML = rows.join("") || `<p class="dim">Nothing.</p>`;
  }
  if (tab === "status") $("tab-status").innerHTML = renderStatus();
  if (tab === "history") $("tab-history").innerHTML = world.log.map(l => `<div class="dim">${timeLabel(l.t)} — ${l.who}: ${escapeHtml(l.text)}</div>`).join("");
  if (tab === "settings") $("bodyDump").textContent = JSON.stringify({ body: world.player.body, vitals: world.player.vitals, injuries: world.player.injuries }, null, 1);
  document.querySelectorAll("#menu .item").forEach(r => r.onclick = () => {
    const inp = $("cmdInput"); inp.value = (inp.value ? inp.value + " " : "") + r.dataset.name; inp.focus();
  });
}
$("newGame").onclick = () => { if (confirm("Start over? Current save is replaced.")) newGame(); };
$("exportSave").onclick = () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(world, null, 2)], { type: "application/json" }));
  a.download = "adrift-save.json"; a.click();
};
$("modelSel").onchange = ev => setModel(ev.target.value);

// ------------------------------------------------------------------ save / load
let saveTimer = 0;
function persist() {
  localStorage.setItem(SAVE_KEY, JSON.stringify(world));
  if (DESERT) return; // the desert keeps its save in the browser; saves/save.json is the sea game's
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => fetch("/api/save", { method: "POST", body: JSON.stringify(world, null, 2) }).catch(() => {}), 500);
}
async function loadSave() {
  if (!DESERT) try { const r = await fetch("/api/load"); if (r.ok) { const w = await r.json(); if (w.save_format === 1) return w; } } catch {}
  try { const w = JSON.parse(localStorage.getItem(SAVE_KEY)); if (w?.save_format === 1 && (w.scenario === "desert") === DESERT) return w; } catch {}
  return null;
}
function newGame() {
  for (const s of sprites.values()) s.removeFromParent(); sprites.clear();
  if (desertView) { desertView.dispose?.(); }
  world = DESERT ? newDesertWorld() : newWorld();
  if (DESERT) { for (const ch of desertView?.chunks.values() || []) { scene.remove(ch.mesh); if (ch.feats) scene.remove(ch.feats); } if (desertView?.road) scene.remove(desertView.road); desertView = null; }
  addLog(world, "world", DESERT ? "You wake up face-down in hot sand. Your head pounds. Rolling desert in every direction - Joshua trees, cactus, rocks. No car, no road, no one. Someone left you here. A crumpled water bottle lies beside you. (📜 / M: your map)" : "You wake up in a small boat. Water in every direction. You don't remember how you got here. Your mouth is dry.");
  lastVersion = -1; persist(); renderLog();
}

// ------------------------------------------------------------------ loop
const clock = new THREE.Clock();
const loadCache = {};
let idleAcc = 0;
const REAL_SECONDS_PER_GAME_MINUTE = 4;
const skyDay = new THREE.Color(DESERT ? 0xc9dbe8 : 0x9cc6e6), skyNight = new THREE.Color(0x05080f), skyStorm = new THREE.Color(0x4a5560);

function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), 0.1), t = clock.elapsedTime;
  if (!world) return;

  if (!(t - (loadCache.t ?? -9) < 0.5)) { loadCache.t = t; loadCache.v = loadInfo(world); } // carried weight slows you (checked twice a second)
  // walk inside the boat
  const speed = 1.4 * dt * abilities(world).move_speed * (loadCache.v?.speed ?? 1), fwd = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0), side = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0);
  if (!typing() && (fwd || side) && world.player.posture && world.player.posture !== "standing") { world.player.posture = "standing"; say("sys", "You stand up."); }
  if (!typing() && !invOpen() && (fwd || side) && !(DESERT && desertMapOpen())) {
    const p = world.player.pos;
    if (DESERT) { // walk the desert: no edge. Shift = hurry (costs more water)

      const len = Math.hypot(fwd, side) || 1, sp = (keys.ShiftLeft ? 3.2 : 1.5) * dt * abilities(world).move_speed * loadCache.v.speed;
      const dx = (Math.cos(yaw) * side - Math.sin(yaw) * fwd) / len * sp, dz = (-Math.sin(yaw) * side - Math.cos(yaw) * fwd) / len * sp;
      p[0] += dx; p[2] += dz; world.player.walk_m = (world.player.walk_m || 0) + Math.hypot(dx, dz) * (keys.ShiftLeft ? 1.8 : 1);
    } else {
      p[0] += (Math.cos(yaw) * side - Math.sin(yaw) * fwd) * speed;
      p[2] += (-Math.sin(yaw) * side - Math.cos(yaw) * fwd) * speed;
      p[0] = Math.max(-0.55, Math.min(0.55, p[0])); p[2] = Math.max(-1.7, Math.min(1.9, p[2]));
    }
  }
  if (DESERT) {
    rig.position.set(world.player.pos[0], heightAt(world.seed, world.player.pos[0], world.player.pos[2]), world.player.pos[2]);
    desertT += dt;
    if (desertT > 0.4) {
      desertT = 0;
      if (!desertView) desertView = new DesertView(scene, world.seed);
      desertView.update(world.player.pos[0], world.player.pos[2], world);
      if (desertStep(world)) world.version++;
      drawDesertMap(yaw || 0.0001);
    }
  } else
  rig.position.set(world.player.pos[0], 0.1, world.player.pos[2]);
  const eyeY = { sitting: 1.0, floor: 0.75 }[world.player.posture] ?? 1.55;
  camera.position.y += (eyeY - camera.position.y) * Math.min(1, dt * 8);
  animateUse(dt); animateFires(t);
  camera.rotation.set(pitch, yaw, 0, "YXZ");

  // waves and bobbing
  const rough = { clear: 1, cloudy: 1.3, rain: 1.8, storm: 3.2 }[world.env.weather];
  oceanMat.uniforms.uTime.value = t; oceanMat.uniforms.uRough.value = rough;
  if (!DESERT) boat.position.y = Math.sin(t * 0.9) * 0.06 * rough;
  boat.rotation.z = Math.sin(t * 0.7) * 0.025 * rough;
  boat.rotation.x = Math.sin(t * 0.55 + 1) * 0.02 * rough;

  // day / night
  const h = (world.time_min % 1440) / 60;
  const dayAmt = THREE.MathUtils.clamp(Math.sin(((h - 6) / 12.5) * Math.PI) * 1.5, 0, 1);
  const sky = skyNight.clone().lerp(world.env.weather === "storm" || world.env.weather === "rain" ? skyStorm : skyDay, dayAmt);
  scene.background = sky; scene.fog.color.copy(sky); oceanMat.uniforms.uFog.value.copy(sky);
  scene.fog.far = (DESERT ? 230 : 900) * abilities(world).sight; scene.fog.near = (DESERT ? 40 : 60) * abilities(world).sight;
  sun.intensity = 0.1 + 1.5 * dayAmt; hemi.intensity = 0.15 + 0.85 * dayAmt;
  desertView?.setLight(dayAmt);

  // time passes while you sit there
  if (!busy && world.player.alive && !world.player.rescued) {
    idleAcc += dt;
    if (idleAcc >= REAL_SECONDS_PER_GAME_MINUTE) {
      idleAcc = 0;
      const out = advanceTime(world, 1);
      const lines = [...out.lines, ...(out.events || [])];
      for (const l of lines) addLog(world, "world", l);
      if (lines.length) { renderLog(); persist(); checkEnd(); }
      world.version++;
      if (world.time_min % 5 === 0) persist();
    }
  }
  if (world.version !== lastVersion) { lastVersion = world.version; syncScene(); }
  updateTarget();
  renderer.render(scene, camera);
}

// ------------------------------------------------------------------ item descriptions (hover / look)
function describe(e) {
  const bits = [];
  if (e.desc) bits.push(e.desc);
  if (e.contents?.length) bits.push("Contains: " + e.contents.map(c => `${Math.round(c.amount)} ${c.unit} ${c.substance.replace("_", " ")}`).join(", ") + ".");
  else if (e.tags?.includes("container")) bits.push("Empty.");
  const cond = e.condition >= 90 ? "good" : e.condition >= 60 ? "worn" : e.condition >= 30 ? "damaged" : "badly damaged";
  bits.push(`Condition: ${cond} (${e.condition}%) · ${e.mass_g < 10 ? e.mass_g : Math.round(e.mass_g)} g` +
    (e.quality != null && e.made_from ? ` · works ${e.quality >= 0.7 ? "well" : e.quality >= 0.4 ? "okay" : "poorly"}` : ""));
  return bits.join(" ");
}

// ------------------------------------------------------------------ status tab
function bar(label, value, invert = false, note = "") {
  const v = Math.round(value), good = invert ? 100 - v : v;
  const color = good >= 60 ? "#5c5" : good >= 30 ? "#db3" : "#d44";
  return `<div class="stat"><span class="sl">${label}</span><span class="sb"><span style="width:${v}%;background:${color}"></span></span><span class="sv">${v}%${note}</span></div>`;
}
function renderStatus() {
  const v = world.player.vitals, b = world.player.body, a = abilities(world);
  const limits = [];
  if (!a.left_grip) limits.push("left hand can't grip");
  if (!a.right_grip) limits.push("right hand can't grip");
  if (a.dexterity < 0.6) limits.push("clumsy fingers (worse crafting)");
  if (a.move_speed < 0.8) limits.push(`walking at ${Math.round(a.move_speed * 100)}% speed`);
  if (a.sight < 0.8) limits.push("blurred vision");
  const f = world.player.fishing;
  return `
    ${bar("❤️ Health", overallHealth(world))}
    ${bar("💧 Thirst", 100 - v.hydration, true)}
    ${bar("🍖 Hunger", 100 - v.energy, true)}
    ${bar("😴 Tiredness", v.fatigue, true)}
    ${bar("☀️ Sunburn", v.sunburn, true)}
    ${v.nausea > 5 ? bar("🤢 Nausea", v.nausea, true) : ""}
    ${v.intoxication > 5 ? bar("🍺 Drunk", v.intoxication, true) : ""}
    <p class="dim">🎒 Carrying ${loadInfo(world).kg} kg${loadInfo(world).speed < 1 ? ` (walking at ${Math.round(loadInfo(world).speed * 100)}% speed)` : ""}</p>
    <p class="dim">Body temp ${v.body_temp_c} °C${f ? ` · 🎣 line in the water${f.hooked_at != null ? " - SOMETHING'S ON IT" : ""}` : ""}</p>
    ${limits.length ? `<p class="warn">⚠️ ${limits.join(" · ")}</p>` : ""}
    <h4>Body</h4>
    ${Object.entries(b).map(([k, x]) => bar(k.replace("_", " "), x)).join("")}
    <h4>Injuries</h4>
    ${world.player.injuries.slice(-12).reverse().map(i => `<div class="dim">${timeLabel(i.time_min)} — ${i.part.replace("_", " ")}: ${escapeHtml(i.note)}</div>`).join("") || `<p class="dim">None.</p>`}`;
}

// ------------------------------------------------------------------ dev console (~)
const devOpen = () => !$("dev").classList.contains("hidden");
function toggleDev() {
  $("dev").classList.toggle("hidden");
  if (devOpen()) { document.exitPointerLock(); setTimeout(() => $("devInput").focus(), 0); } else $("devInput").blur();
}
function devLog(t) { const el = $("devOut"); el.textContent += t + "\n"; el.scrollTop = el.scrollHeight; }
$("devForm").addEventListener("submit", async ev => {
  ev.preventDefault();
  const text = $("devInput").value.trim(); if (!text) return;
  $("devInput").value = "";
  devLog("> " + text);
  const [cmd, ...rest] = text.split(/\s+/), arg = rest.join(" ");
  const v = world.player.vitals;
  const quick = {
    help: () => "Quick commands: heal · water · food · rest · time <+minutes> · weather <clear|cloudy|rain|storm> · ship · debris · island · god · kill · clear\nAnything else goes to the AI with NO realism check, e.g. 'give me a knife', 'spawn a fishing rod in the boat', 'hurt my left hand badly'.",
    heal: () => { for (const k in world.player.body) world.player.body[k] = 100; world.player.injuries = []; v.sunburn = 0; v.nausea = 0; return "Body fully healed."; },
    water: () => { v.hydration = 100; return "Hydration 100."; },
    food: () => { v.energy = 100; return "Energy 100."; },
    rest: () => { v.fatigue = 0; return "Fatigue 0."; },
    god: () => { quick.heal(); quick.water(); quick.food(); quick.rest(); return "Everything maxed."; },
    kill: () => { world.player.alive = false; checkEnd(); return "Dead."; },
    time: () => { const m = parseInt(arg, 10) || 60; const out = advanceTime(world, m); [...out.lines, ...(out.events || [])].forEach(l => addLog(world, "world", l)); return `Advanced ${m} min.`; },
    weather: () => { if (!["clear", "cloudy", "rain", "storm"].includes(arg)) return "weather clear|cloudy|rain|storm"; world.env.weather = arg; return `Weather: ${arg}.`; },
    ship: () => { const s = spawnShip(world); addLog(world, "world", `🚢 A ship appears on the horizon, roughly ${s.dist_km} km away.`); return "Ship spawned."; },
    debris: () => { const e = spawnDebris(world); addLog(world, "world", `Something is floating toward the boat: ${e.emoji} ${e.name}.`); return "Debris spawned."; },
    road: () => { if (!DESERT) return "Desert only."; const r = world.env.road; world.player.pos = [r.nx * (r.d - 60), 0, r.nz * (r.d - 60)]; return "Moved to 60 m from the road."; },
    island: () => { const l = world.env.nearest_land; world.env.pos_km = [l.pos_km[0] - l.visible_km + 1, l.pos_km[1]]; advanceTime(world, 1); return "Drifted within sight of the atoll."; },
    clear: () => { $("devOut").textContent = ""; return ""; },
  };
  try {
    if (quick[cmd.toLowerCase()]) { const r = quick[cmd.toLowerCase()](); if (r) devLog(r); }
    else {
      devLog("…asking the AI (no realism checks)");
      const p = await devPropose(aiContext(world, target), text);
      const res = applyProposal(world, p, text, { cheat: true });
      devLog([...res.lines, ...res.changes].join("\n") || "(nothing changed)");
      addLog(world, "sys", `[dev] ${text}`);
      if (res.changes.length) addLog(world, "chg", res.changes.join("   ·   "));
    }
  } catch (err) { devLog("error: " + err.message); }
  world.version++; renderLog(); persist();
});

// ------------------------------------------------------------------ sitting (C)
function toggleSit() {
  const p = world.player;
  if (p.posture && p.posture !== "standing") { p.posture = "standing"; say("sys", "You stand up."); return; }
  const seat = Object.values(world.entities).find(e => /bench|seat|chair|stool/i.test(e.name) && e.place.kind === "boat" && Math.abs(e.place.pos[2] - p.pos[2]) < 1.2);
  if (seat) { p.pos[2] = seat.place.pos[2]; p.posture = "sitting"; say("sys", `You sit down on the ${seat.name}. (C or walk to stand)`); }
  else { p.posture = "floor"; say("sys", DESERT ? "You sit down on the hot sand. (C or walk to stand)" : "You sit down on the floor of the boat. (C or walk to stand)"); }
}

// ------------------------------------------------------------------ eat / drink animation (Minecraft-style: item to mouth, bob)
let useAnim = null;
function playUseAnim(hand, kind) { useAnim = { hand, kind, t: 0, dur: kind === "drink" ? 1.6 : 1.3 }; sfx(kind === "drink" ? "gulp" : "crunch"); }
function animateUse(dt) {
  for (const hand of ["left", "right"]) {
    const s = handSprites[hand]; if (!s) continue;
    const home = [hand === "left" ? -0.32 : 0.32, -0.28, -0.6];
    if (useAnim && useAnim.hand === hand) {
      useAnim.t += dt;
      const k = Math.min(1, useAnim.t / 0.25) * Math.min(1, Math.max(0, (useAnim.dur - useAnim.t) / 0.25));
      const bob = useAnim.kind === "eat" ? Math.abs(Math.sin(useAnim.t * 18)) * 0.03 : Math.sin(useAnim.t * 6) * 0.01;
      s.position.set(home[0] * (1 - k) + 0.0 * k, home[1] * (1 - k) + (-0.16 + bob) * k, home[2] * (1 - k) + (-0.32) * k);
      s.material.rotation = useAnim.kind === "drink" ? -0.9 * k : Math.sin(useAnim.t * 18) * 0.15 * k;
      if (useAnim.kind === "eat" && Math.floor(useAnim.t * 9) !== Math.floor((useAnim.t - dt) * 9)) crumb(s);
      if (useAnim.t >= useAnim.dur) { useAnim = null; s.position.set(...home); s.material.rotation = 0; }
    }
  }
}
function crumb(s) { // tiny particle so eating reads as eating
  const c = makeSprite("🟫", 0.025); c.position.copy(s.position); camera.add(c);
  const v = [(Math.random() - 0.5) * 0.3, 0.2, 0]; let life = 0.5;
  const step = () => { life -= 0.016; c.position.x += v[0] * 0.016; c.position.y += (v[1] -= 0.02) * 0.016; if (life > 0) requestAnimationFrame(step); else c.removeFromParent(); };
  step();
}

// Dev console hook: adrift.world, adrift.look(yaw, pitch)
window.adrift = { get world() { return world; }, set world(w) { world = w; lastVersion = -1; }, look(y, p) { yaw = y; pitch = p; }, submit, audit, traces };

// ------------------------------------------------------------------ boot
(async function boot() {
  loadEmojiIndex();
  if (DESERT) { initDesertMap(() => world); $("mapBtn").onclick = () => openDesertMap(); }
  world = await loadSave();
  if (world) migrateWorld(world);
  if (!world) newGame();
  renderLog(); syncScene(); checkEnd();
  frame();
  try {
    const s = await getStatus();
    const hw = s.hardware;
    $("hwInfo").textContent = `${hw.cpu} · ${hw.ramGB} GB RAM · ${(hw.gpus || []).map(g => `${g.name} ${g.vramGB} GB`).join(", ") || "no GPU"} → recommended: ${s.model} (${s.modelWhy})`;
    whisperAvailable = !!s.whisper;
    $("mic").title = whisperAvailable ? "Hold V or click to talk (offline voice)" : "Hold V or click to talk (browser voice: Chrome/Edge, online)";
    const models = s.installedModels || [];
    $("modelSel").innerHTML = [...new Set([modelName, ...models])].map(m => `<option ${m === modelName ? "selected" : ""}>${m}</option>`).join("");
    if (!s.ollamaRunning) $("aistatus").textContent = "⚠️ Ollama not running";
    else if (!models.some(m => m === modelName || m === modelName + ":latest")) $("aistatus").textContent = `⚠️ ${modelName} not downloaded`;
    else $("aistatus").textContent = `🧠 ${modelName}`;
  } catch {
    $("aistatus").textContent = "⚠️ start the game with start.bat";
  }
})();

// Narrator voice (settings tab). Off by default in this scenario.
configureVoice("voice_engine_sea", "off");
$("voiceSel").value = voiceEngine();
$("voiceSel").onchange = async ev => { ev.target.value = await setVoiceEngine(ev.target.value); };
onVoiceStatus(t => { $("voiceStatus").textContent = t; });

// Sound: surf ambience + music that follows how things are going (your own tracks in game/music/sea/ win over the generated score)
let soundOn = false, seaMood = "";
function startSound() { if (soundOn) return; soundOn = true; audio(); ambience(DESERT ? "wind" : "sea"); updateSeaMusic(); setInterval(updateSeaMusic, 5000); }
function updateSeaMusic() {
  const p = world.player, v = p.vitals;
  const mood = !p.alive ? "sad" : p.rescued || world.env.sightings.length ? "hope" : v.hydration < 30 || overallHealth(world) < 40 ? "danger"
    : v.hydration < 50 || v.energy < 30 ? "tense" : isDaylight(world.time_min) ? "calm" : "sad";
  if (mood !== seaMood) { seaMood = mood; music(DESERT ? "desert" : "sea", mood); }
}
